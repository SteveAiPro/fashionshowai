import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApimartProvider } from '#/server/video/apimart'
import { VideoProviderError } from '#/server/video/types'

// APIMart 网关契约：https://docs.apimart.ai/cn/api-reference/videos/kling-v2-6/kling-v2-6-motion-control-generation
const env = (vars: Record<string, string> = {}) =>
  ({ APP_ENV: 'production', SITE_URL: 'https://fashionshowai.online', SESSION_SECRET: 'a'.repeat(64), APIMART_API_KEY: 'apimart_test', ...vars }) as unknown as Env

const input = {
  generationId: 'gen_1',
  durationSeconds: 10,
  imageUrl: 'https://fashionshowai.online/media/uploads/upl_1?exp=1&sig=s',
  sourceVideoUrl: 'https://fashionshowai.online/media/templates/ai-fashion-show-v2-10s.mp4',
  sourceVideoKey: 'templates/ai-fashion-show-v2-10s.mp4',
  webhookUrl: 'https://fashionshowai.online/api/webhooks/apimart?gen=gen_1&token=t',
  meta: {},
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function stubFetch(routes: Record<string, () => Response>) {
  const calls: Array<{ url: string; init?: RequestInit }> = []
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    calls.push({ url, init })
    const path = new URL(url).pathname
    const route = routes[path]
    if (!route) throw new Error(`unexpected fetch ${path}`)
    return route()
  })
  return calls
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('apimart provider：提交', () => {
  it('照片和源视频提交给 kling motion control，时长/尺寸不传（跟随参考视频）', async () => {
    const calls = stubFetch({ '/v1/videos/generations': () => json(200, { code: 200, data: [{ status: 'submitted', task_id: 'task_1' }] }) })
    const provider = createApimartProvider(env())
    expect(await provider.submit(input)).toEqual({ requestId: 'task_1', meta: {} })
    expect(calls[0]!.url).toBe('https://api.apimart.ai/v1/videos/generations')
    expect(calls[0]!.init!.method).toBe('POST')
    expect(calls[0]!.init!.headers).toMatchObject({ Authorization: 'Bearer apimart_test' })
    const body = JSON.parse(String(calls[0]!.init!.body))
    expect(body).toMatchObject({
      model: 'kling-v2-6-motion-control',
      image_url: input.imageUrl,
      video_url: input.sourceVideoUrl,
      character_orientation: 'image',
      mode: 'std',
      keep_original_sound: 'no',
      watermark_info: { enabled: false },
    })
    expect(body.prompt).toContain('Replace the woman seated in the centre')
    expect(body).not.toHaveProperty('duration')
    expect(body).not.toHaveProperty('nsfw_check')
  })

  it('没配 APIMART_API_KEY：不发请求，直接不可重试', async () => {
    const calls = stubFetch({})
    const error = await createApimartProvider(env({ APIMART_API_KEY: '' })).submit(input).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(VideoProviderError)
    expect((error as VideoProviderError).code).toBe('provider_not_configured')
    expect((error as VideoProviderError).retryable).toBe(false)
    expect(calls).toHaveLength(0)
  })

  it('402 余额不足 / 401 密钥错误不可重试；429、5xx 可重试', async () => {
    for (const [status, retryable] of [[402, false], [401, false], [400, false], [429, true], [502, true]] as const) {
      stubFetch({ '/v1/videos/generations': () => json(status, { error: { code: '', message: 'boom', type: 'apimart_error' } }) })
      const error = await createApimartProvider(env()).submit(input).catch((e: unknown) => e)
      expect(error).toBeInstanceOf(VideoProviderError)
      expect((error as VideoProviderError).retryable, `HTTP ${status}`).toBe(retryable)
      expect((error as VideoProviderError).message).toContain(`HTTP ${status}`)
    }
  })
})

describe('apimart provider：轮询', () => {
  it('排队/处理中都是 pending', async () => {
    for (const status of ['pending', 'processing']) {
      stubFetch({ '/v1/tasks/task_1': () => json(200, { code: 200, data: { id: 'task_1', status } }) })
      expect(await createApimartProvider(env()).status('task_1', {})).toEqual({ state: 'pending' })
    }
  })

  it('completed：取 result.videos[0].url[0]，并把 cost（USD）换成美分', async () => {
    stubFetch({
      '/v1/tasks/task_1': () =>
        json(200, { code: 200, data: { id: 'task_1', status: 'completed', cost: 0.5712, result: { videos: [{ url: ['https://upload.apimart.ai/f/video/out.mp4'] }] } } }),
    })
    expect(await createApimartProvider(env()).status('task_1', {})).toEqual({
      state: 'completed',
      output: { url: 'https://upload.apimart.ai/f/video/out.mp4' },
      costCents: 57,
    })
  })

  it('completed 但没给 cost：costCents 为 undefined，由估算兜底', async () => {
    stubFetch({ '/v1/tasks/task_1': () => json(200, { code: 200, data: { status: 'completed', result: { videos: [{ url: ['https://x/out.mp4'] }] } } }) })
    const status = await createApimartProvider(env()).status('task_1', {})
    expect(status).toMatchObject({ state: 'completed' })
    expect(status.state === 'completed' && status.costCents).toBeUndefined()
  })

  it('completed 但没有视频地址：判失败', async () => {
    stubFetch({ '/v1/tasks/task_1': () => json(200, { code: 200, data: { status: 'completed', result: {} } }) })
    expect(await createApimartProvider(env()).status('task_1', {})).toMatchObject({ state: 'failed', code: 'apimart_no_video' })
  })

  it('failed：带出平台错误码和文案', async () => {
    stubFetch({ '/v1/tasks/task_1': () => json(200, { code: 200, data: { status: 'failed', error: { code: 1301, message: 'content moderation rejected' } } }) })
    expect(await createApimartProvider(env()).status('task_1', {})).toEqual({
      state: 'failed',
      code: 'apimart_1301',
      message: 'content moderation rejected',
    })
  })

  it('轮询接口 5xx 抛可重试错误', async () => {
    stubFetch({ '/v1/tasks/task_1': () => json(503, { error: { message: 'upstream busy' } }) })
    const error = await createApimartProvider(env()).status('task_1', {}).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(VideoProviderError)
    expect((error as VideoProviderError).retryable).toBe(true)
  })
})
