// APIMart 网关（VIDEO_PROVIDER=apimart）：https://api.apimart.ai/v1
// 文档：https://docs.apimart.ai/cn/api-reference/videos/seedance-2-0/generation
// 统一入口 POST /v1/videos/generations 提交，GET /v1/tasks/{task_id} 轮询。
// 模型是 Seedance 2.0 Mini（最多 3 段参考视频 + 9 张参考图）：场景/运镜跟随参考视频，人物取自参考图。
// 计费 = (参考视频时长 + 输出时长) × 分辨率单价，所以估算成本要加上模板源视频的秒数。
// 结果链接只保留 72 小时，jobs.ts 在 completed 后立刻把成片下载进 R2。
// 注意：APIMart 没有幂等键，提交请求若在服务端已受理后断线可能重复计费（与 tryallapi 同样的取舍）。
import { site } from '#/config/site'
import { cleanSecret } from '../util'
import type { VideoProvider, VideoStatus } from './types'
import { VideoProviderError } from './types'

const BASE = 'https://api.apimart.ai/v1'

interface ApimartError {
  code?: string | number
  message?: string
  type?: string
}

interface ApimartEnvelope<T> {
  code?: number
  data?: T
  message?: string
  error?: ApimartError | null
}

interface ApimartTaskData {
  id?: string
  status?: string
  /** 本次任务扣费金额（USD） */
  cost?: number
  result?: { videos?: Array<{ url?: string[] | string }> }
  error?: ApimartError | null
}

export function createApimartProvider(env: Env): VideoProvider {
  const key = cleanSecret(env.APIMART_API_KEY)
  const headers = (extra: Record<string, string> = {}) => {
    if (!key) throw new VideoProviderError('provider_not_configured', 'APIMART_API_KEY missing', false)
    return { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...extra }
  }

  return {
    id: 'apimart',

    async submit(input) {
      const { model, prompt, resolution, size, generateAudio, nsfwCheck } = site.video.apimart
      const body: Record<string, unknown> = {
        model,
        prompt,
        image_urls: [input.imageUrl],
        video_urls: [input.sourceVideoUrl],
        size,
        resolution,
        duration: input.durationSeconds,
        generate_audio: generateAudio,
      }
      if (nsfwCheck) body.nsfw_check = true
      const response = await fetch(`${BASE}/videos/generations`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(body),
      })
      const payload = (await response.json().catch(() => null)) as ApimartEnvelope<
        Array<{ task_id?: string; status?: string }> | { task_id?: string }
      > | null
      // 正常返回 data: [{ status: 'submitted', task_id: 'task_xxx' }]；个别渠道给对象，一并兼容
      const entry = Array.isArray(payload?.data) ? payload.data[0] : payload?.data
      if (!response.ok || !entry?.task_id) throw requestError('submit', response, payload)
      return { requestId: entry.task_id, meta: {} }
    },

    async status(requestId): Promise<VideoStatus> {
      const response = await fetch(`${BASE}/tasks/${encodeURIComponent(requestId)}`, { headers: headers() })
      const payload = (await response.json().catch(() => null)) as ApimartEnvelope<ApimartTaskData> | null
      if (!response.ok || !payload?.data) throw requestError('status', response, payload)
      const task = payload.data
      const state = (task.status ?? '').toLowerCase()
      if (state === 'failed' || state === 'cancelled') {
        const code = task.error?.code !== undefined ? `apimart_${task.error.code}` : `apimart_${state}`
        return { state: 'failed', code, message: (describeError(task.error) ?? `apimart task ${state}`).slice(0, 500) }
      }
      if (state !== 'completed') return { state: 'pending' }
      const url = task.result?.videos?.[0]?.url
      const videoUrl = Array.isArray(url) ? url[0] : url
      if (!videoUrl) return { state: 'failed', code: 'apimart_no_video', message: 'apimart task completed without a video url' }
      return { state: 'completed', output: { url: videoUrl }, costCents: settledCents(task) }
    },

    costCents: apimartCostCents,
  }
}

// 估算：APIMart Seedance 带参考视频时按 (参考时长 + 输出时长) 计费，参考视频就是模板源视频（时长固定）
export function apimartCostCents(durationSeconds: number) {
  return Math.round((durationSeconds + site.template.fullSeconds) * site.video.apimart.costCentsPerSecond)
}

// data.cost 是本次扣费（USD 小数）；没有或为 0 时返回 undefined，由 costCents() 估算
function settledCents(task: ApimartTaskData) {
  const usd = Number(task.cost)
  return Number.isFinite(usd) && usd > 0 ? Math.round(Number((usd * 100).toFixed(6))) : undefined
}

function describeError(error: ApimartError | null | undefined) {
  if (!error) return undefined
  return [error.message, error.type].filter(Boolean).join(' | ') || undefined
}

// 400/401/402/403 是参数、密钥或余额问题，重试没意义；408/429/5xx 交给队列重投
function requestError(stage: 'submit' | 'status', response: Response, payload: ApimartEnvelope<unknown> | null) {
  const error = payload?.error
  const detail = describeError(error) ?? payload?.message ?? ''
  const retryable = response.status === 408 || response.status === 429 || response.status >= 500
  const code = error?.code !== undefined && error?.code !== '' ? `apimart_${error.code}` : `apimart_${stage}_${response.status}`
  return new VideoProviderError(code, `apimart ${stage} failed (HTTP ${response.status}): ${detail}`.slice(0, 500), retryable)
}
