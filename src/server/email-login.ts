import { DEFAULT_LOCALE, isLocale, type Locale } from '#/config/site'
import { emailConfig, sendEmails } from './email'
import { ApiError, constantTimeEqual, createId, nowIso, sha256Hex } from './util'

// 邮箱验证码登录（免密码）：6 位数字，10 分钟有效，一次性使用。
// 只存 sha256(id + code + SESSION_SECRET)，库被读走也拿不到明文验证码。
export const EMAIL_CODE_TTL_MINUTES = 10
const CODE_MAX_ATTEMPTS = 5
const RESEND_COOLDOWN_SECONDS = 60
const MAX_CODES_PER_HOUR = 6

export function normalizeLoginEmail(raw: unknown): string {
  const email = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new ApiError(400, 'invalid_email')
  return email
}

export function normalizeLoginLocale(raw: unknown): Locale {
  return typeof raw === 'string' && isLocale(raw) ? raw : DEFAULT_LOCALE
}

async function hashCode(env: Env, id: string, code: string) {
  return sha256Hex(`${id}:${code}:${env.SESSION_SECRET ?? ''}`)
}

function sixDigitCode() {
  const value = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000
  return String(value).padStart(6, '0')
}

export async function issueLoginCode(env: Env, email: string, locale: Locale, ip: string | null) {
  if (!emailConfig(env)) throw new ApiError(503, 'email_not_configured')
  const db = env.DB
  const now = Date.now()
  const recent = await db
    .prepare('SELECT created_at FROM arv_email_codes WHERE email = ? ORDER BY created_at DESC LIMIT 1')
    .bind(email)
    .first<{ created_at: string }>()
  if (recent && now - Date.parse(recent.created_at) < RESEND_COOLDOWN_SECONDS * 1000) {
    throw new ApiError(429, 'rate_limited')
  }
  const hourAgo = new Date(now - 3600_000).toISOString()
  const hourly = await db
    .prepare('SELECT COUNT(*) AS n FROM arv_email_codes WHERE email = ? AND created_at > ?')
    .bind(email, hourAgo)
    .first<{ n: number }>()
  if ((hourly?.n ?? 0) >= MAX_CODES_PER_HOUR) throw new ApiError(429, 'rate_limited')

  const id = createId('elc')
  const code = sixDigitCode()
  const nowIsoStr = new Date(now).toISOString()
  await db
    .prepare(
      `INSERT INTO arv_email_codes (id, email, code_hash, ip, attempts, expires_at, created_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
    )
    .bind(id, email, await hashCode(env, id, code), ip, new Date(now + EMAIL_CODE_TTL_MINUTES * 60_000).toISOString(), nowIsoStr)
    .run()
  // 清掉这个邮箱已过期的旧验证码，表不会无限增长（保留最近 1 小时内的记录供限频计数）
  await db.prepare('DELETE FROM arv_email_codes WHERE email = ? AND expires_at < ? AND created_at < ?').bind(email, nowIsoStr, hourAgo).run()

  await sendEmails(env, [
    {
      key: `login-code:${id}`,
      template: 'login_code',
      to: email,
      params: { code, minutes: EMAIL_CODE_TTL_MINUTES },
      locale,
    },
  ])
}

export async function consumeLoginCode(env: Env, email: string, rawCode: unknown) {
  const code = typeof rawCode === 'string' ? rawCode.trim().replace(/\s+/g, '') : ''
  if (!/^\d{6}$/.test(code)) throw new ApiError(400, 'login_code_invalid')
  const db = env.DB
  const now = nowIso()
  const row = await db
    .prepare(
      `SELECT * FROM arv_email_codes WHERE email = ? AND consumed_at IS NULL AND expires_at > ?
       ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(email, now)
    .first<{ id: string; code_hash: string; attempts: number }>()
  if (!row || row.attempts >= CODE_MAX_ATTEMPTS) throw new ApiError(400, 'login_code_invalid')
  const ok = constantTimeEqual(await hashCode(env, row.id, code), row.code_hash)
  if (!ok) {
    await db.prepare('UPDATE arv_email_codes SET attempts = attempts + 1 WHERE id = ?').bind(row.id).run()
    throw new ApiError(400, 'login_code_invalid')
  }
  await db.prepare('UPDATE arv_email_codes SET consumed_at = ? WHERE id = ?').bind(now, row.id).run()
  // 同一邮箱其它未用的验证码一并作废
  await db.prepare('UPDATE arv_email_codes SET consumed_at = ? WHERE email = ? AND consumed_at IS NULL').bind(now, email).run()
}
