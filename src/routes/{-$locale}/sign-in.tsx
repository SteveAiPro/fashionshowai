import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorText, GoogleIcon, LocalLink, LogoMark, Spinner } from '#/components/ui'
import { api, errorCode } from '#/lib/api'
import { getContent, localeFromParam, pageHead, useContent, useLocale, useLocalePath } from '#/lib/i18n'
import { safeRedirectPath } from '#/lib/redirect'
import { useSession } from '#/lib/session'

type Search = { redirect?: string; error?: string }

export const Route = createFileRoute('/{-$locale}/sign-in')({
  validateSearch: (search: Record<string, unknown>): Search => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
    error: typeof search.error === 'string' ? search.error : undefined,
  }),
  head: ({ params }) => {
    const locale = localeFromParam(params.locale)
    const c = getContent(locale)
    const head = pageHead(locale, '/sign-in', c.meta.signInTitle, c.signIn.body)
    return { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex' }] }
  },
  component: SignInPage,
})

function SignInPage() {
  const c = useContent()
  const t = c.signIn
  const lp = useLocalePath()
  const locale = useLocale()
  const search = Route.useSearch()
  const navigate = useNavigate()
  const { user, config, loading, refresh } = useSession()
  const redirect = safeRedirectPath(search.redirect, lp('/dashboard'))
  const [email, setEmail] = useState('demo@example.com')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(search.error ?? null)
  // 邮箱验证码登录：先填邮箱收发验证码，再输 6 位码登录
  const [loginEmail, setLoginEmail] = useState('')
  const [loginCode, setLoginCode] = useState('')
  const [emailStep, setEmailStep] = useState<'email' | 'code'>('email')
  const [emailPending, setEmailPending] = useState(false)

  useEffect(() => {
    if (user) void navigate({ href: redirect })
  }, [user, redirect, navigate])

  async function devLogin(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await api('/api/auth/dev-login', { json: { email } })
      await refresh()
    } catch (err) {
      setError(errorCode(err))
    } finally {
      setPending(false)
    }
  }

  async function sendEmailCode(event?: FormEvent) {
    event?.preventDefault()
    setEmailPending(true)
    setError(null)
    try {
      await api('/api/auth/email/start', { json: { email: loginEmail, locale } })
      setEmailStep('code')
    } catch (err) {
      setError(errorCode(err))
    } finally {
      setEmailPending(false)
    }
  }

  async function verifyEmailCode(event: FormEvent) {
    event.preventDefault()
    setEmailPending(true)
    setError(null)
    try {
      await api('/api/auth/email/verify', { json: { email: loginEmail, code: loginCode } })
      await refresh()
    } catch (err) {
      setError(errorCode(err))
    } finally {
      setEmailPending(false)
    }
  }

  const hasGoogle = Boolean(config?.googleClientId)
  const hasEmail = Boolean(config?.emailLogin)

  return (
    <div className="container-page grid max-w-md place-items-center py-20">
      <div className="card w-full space-y-6 p-8 text-center">
        <LogoMark className="mx-auto size-12 text-base" />
        <div className="space-y-2">
          <h1 className="font-display text-3xl">{t.title}</h1>
          <p className="text-sm text-muted">{t.body}</p>
        </div>
        {loading ? (
          <Spinner className="mx-auto size-5" />
        ) : (
          <>
            {hasGoogle ? (
              <a href={`/api/auth/google/start?redirect=${encodeURIComponent(redirect)}`} className="btn-primary w-full py-3.5">
                <GoogleIcon /> {t.google}
              </a>
            ) : null}
            {hasGoogle && hasEmail ? (
              <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-muted">
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
                {t.or}
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
              </div>
            ) : null}
            {hasEmail ? (
              emailStep === 'email' ? (
                <form onSubmit={sendEmailCode} className="space-y-3 border-t border-line pt-6 text-left" data-testid="email-login-form">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">{t.emailHeading}</p>
                  <label className="block space-y-1.5 text-sm">
                    <span>{t.emailLabel}</span>
                    <input
                      className="input"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={t.emailPlaceholder}
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      data-testid="email-login-email"
                    />
                  </label>
                  <button type="submit" className={hasGoogle ? 'btn-ghost w-full' : 'btn-primary w-full'} disabled={emailPending} data-testid="email-login-send">
                    {emailPending ? <Spinner /> : null} {emailPending ? t.sending : t.sendCode}
                  </button>
                </form>
              ) : (
                <form onSubmit={verifyEmailCode} className="space-y-3 border-t border-line pt-6 text-left" data-testid="email-login-verify-form">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">{t.emailHeading}</p>
                  <p className="text-sm text-muted">{t.codeSent(loginEmail)}</p>
                  <label className="block space-y-1.5 text-sm">
                    <span>{t.codeLabel}</span>
                    <input
                      className="input tracking-[0.3em]"
                      type="text"
                      required
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      pattern="\d{6}"
                      placeholder={t.codePlaceholder}
                      value={loginCode}
                      onChange={(e) => setLoginCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      data-testid="email-login-code"
                    />
                  </label>
                  <button type="submit" className="btn-primary w-full" disabled={emailPending || loginCode.length !== 6} data-testid="email-login-verify">
                    {emailPending ? <Spinner /> : null} {emailPending ? t.verifying : t.verify}
                  </button>
                  <div className="flex items-center justify-between text-xs text-muted">
                    <button type="button" className="underline disabled:opacity-50" onClick={() => void sendEmailCode()} disabled={emailPending} data-testid="email-login-resend">
                      {t.resend}
                    </button>
                    <button
                      type="button"
                      className="underline"
                      onClick={() => {
                        setEmailStep('email')
                        setLoginCode('')
                        setError(null)
                      }}
                      data-testid="email-login-change"
                    >
                      {t.changeEmail}
                    </button>
                  </div>
                </form>
              )
            ) : null}
            {!hasGoogle && !hasEmail ? <p className="text-sm text-muted">{t.notConfigured}</p> : null}
          </>
        )}
        {config?.devLogin ? (
          <form onSubmit={devLogin} className="space-y-3 border-t border-line pt-6 text-left">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">{t.devTitle}</p>
            <label className="block space-y-1.5 text-sm">
              <span>{t.devEmail}</span>
              <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="dev-email" />
            </label>
            <button type="submit" className="btn-ghost w-full" disabled={pending} data-testid="dev-login">
              {pending ? <Spinner /> : null} {t.devSubmit}
            </button>
          </form>
        ) : null}
        <ErrorText code={error} />
        <p className="text-xs text-muted">
          <LocalLink to="/terms-of-service" className="underline">
            {t.legal}
          </LocalLink>
        </p>
      </div>
    </div>
  )
}
