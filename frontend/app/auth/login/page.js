'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, ChevronLeft, Eye, EyeOff } from 'lucide-react'
import useAuthStore from '@/store/useAuthStore'
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import { colors, font } from '@/lib/styles'

// Only allow redirects to pages on this site (blocks ?redirect=https://other-site.com)
const safeRedirect = (value) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : '/'

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const [step, setStep] = useState('choose') // 'choose' | 'email'
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const { login, loading, error, clearError, user } = useAuthStore()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = safeRedirect(searchParams.get('redirect'))

  // Keep the redirect when moving to the sign-up page
  const registerHref = redirectTo !== '/'
    ? `/auth/register?redirect=${encodeURIComponent(redirectTo)}`
    : '/auth/register'

  useEffect(() => {
    if (user) router.push(redirectTo)
  }, [user])

  const goTo = (next) => {
    clearError()
    setFormError('')
    setStep(next)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    clearError()
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      setFormError('Enter your email and password to sign in.')
      return
    }
    const result = await login(form.email, form.password)
    if (result.success) router.push(redirectTo)
  }

  const message = error || formError

  return (
    <div className="auth-page">
      <style>{`
        .auth-page {
          display: flex; justify-content: center;
          padding: clamp(3rem, 16vh, 7rem) 1.25rem 3rem;
          background: #FFFFFF;
          font-family: ${font.family};
        }
        .auth-wrap { width: 100%; max-width: 360px; }

        /* Visually hidden, still read by screen readers */
        .sr-only {
          position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
        }

        .auth-stack { display: flex; flex-direction: column; gap: 12px; }

        /* Matches the look of Google's own button so the two read as a pair */
        .auth-option {
          width: 100%; height: 44px; border-radius: 999px;
          border: 1px solid #DADCE0; background: #fff; color: #1F1F1F;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          font-size: 14px; font-weight: 500; font-family: inherit;
          cursor: pointer; text-decoration: none;
          transition: background-color 0.15s, border-color 0.15s;
        }
        .auth-option:hover { background: #F8FAFC; border-color: #C4C7CC; }

        .auth-divider {
          display: flex; align-items: center; gap: 12px;
          margin: 1.75rem 0 1rem; color: #64748B; font-size: 13px;
        }
        .auth-divider::before, .auth-divider::after {
          content: ''; flex: 1; height: 1px; background: #E2E8F0;
        }

        .auth-create {
          width: 100%; height: 44px; border-radius: 999px;
          background: #0F172A; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 600; text-decoration: none;
          transition: opacity 0.15s;
        }
        .auth-create:hover { opacity: 0.9; }

        .auth-back {
          display: inline-flex; align-items: center; gap: 4px;
          background: none; border: none; padding: 0; margin: 0 0 1.25rem;
          color: #475569; font-size: 13.5px; font-weight: 500; font-family: inherit;
          cursor: pointer; min-height: 32px;
        }
        .auth-back:hover { color: #0F172A; }

        .auth-label { display: block; font-size: 13px; font-weight: 600; color: #0F172A; margin-bottom: 6px; }
        .auth-input {
          width: 100%; height: 46px; box-sizing: border-box;
          border: 1px solid #CBD5E1; border-radius: 12px;
          padding: 0 14px; font-size: 16px; font-family: inherit; color: #0F172A;
          background: #fff; outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .auth-input:focus { border-color: ${colors.primary}; box-shadow: 0 0 0 3px ${colors.primary}22; }

        .auth-submit {
          width: 100%; height: 46px; border: none; border-radius: 999px;
          background: #0F172A; color: #fff;
          font-size: 15px; font-weight: 600; font-family: inherit;
          cursor: pointer; margin-top: 4px;
        }
        .auth-submit:disabled { opacity: 0.6; cursor: not-allowed; }

        .auth-error {
          background: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px;
          padding: 10px 14px; font-size: 13px; color: #B91C1C; margin-bottom: 1rem;
        }

        .auth-link { color: ${colors.primary}; font-weight: 600; text-decoration: none; }
        .auth-link:hover { text-decoration: underline; }

        .auth-option:focus-visible, .auth-create:focus-visible, .auth-submit:focus-visible,
        .auth-back:focus-visible, .auth-link:focus-visible {
          outline: 2px solid ${colors.primary}; outline-offset: 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .auth-option, .auth-create, .auth-input { transition: none; }
        }
      `}</style>

      <div className="auth-wrap">
        {step === 'choose' ? (
          <>
            <h1 className="sr-only">Sign in to Everlay</h1>

            <div className="auth-stack">
              <GoogleSignInButton text="continue_with" onSuccess={() => router.push(redirectTo)} />

              <button type="button" className="auth-option" onClick={() => goTo('email')}>
                <Mail size={18} strokeWidth={1.75} />
                Continue with email
              </button>
            </div>

            <div className="auth-divider">New to Everlay?</div>

            <Link href={registerHref} className="auth-create">
              Create new account
            </Link>
          </>
        ) : (
          <>
            <button type="button" className="auth-back" onClick={() => goTo('choose')}>
              <ChevronLeft size={16} strokeWidth={2} /> All sign-in options
            </button>

            <h1 className="sr-only">Sign in with email</h1>

            {message && <div className="auth-error" role="alert">{message}</div>}

            <form onSubmit={handleSubmit} className="auth-stack" style={{ gap: '1rem' }} noValidate>
              <div>
                <label htmlFor="login-email" className="auth-label">Email address</label>
                <input
                  id="login-email"
                  className="auth-input"
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  autoFocus
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <label htmlFor="login-password" className="auth-label">Password</label>
                  {/* TODO: /auth/forgot needs a backend password-reset route before it can work */}
                  <Link href="/auth/forgot" className="auth-link" style={{ fontSize: '12.5px' }}>Forgot password?</Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    className="auth-input"
                    style={{ paddingRight: '46px' }}
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', width: '38px', height: '38px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: '13.5px', color: '#475569', marginTop: '1.5rem' }}>
              New to Everlay? <Link href={registerHref} className="auth-link">Create new account</Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}