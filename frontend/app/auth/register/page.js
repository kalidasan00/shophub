'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff, Check } from 'lucide-react'
import useAuthStore from '@/store/useAuthStore'
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import { colors, font } from '@/lib/styles'

// Only allow redirects to pages on this site
const safeRedirect = (value) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : '/'

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  )
}

function RegisterForm() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const { register, loading, error, clearError, user } = useAuthStore()
  const router = useRouter()
  const searchParams = useSearchParams()

  // Fix: sign-up always went to the home page, so a shopper who signed up
  // from checkout lost their place. It now returns them to where they were.
  const redirectTo = safeRedirect(searchParams.get('redirect'))
  const loginHref = redirectTo !== '/'
    ? `/auth/login?redirect=${encodeURIComponent(redirectTo)}`
    : '/auth/login'

  useEffect(() => {
    if (user) router.push(redirectTo)
  }, [user])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    clearError()
    setFormError('')
  }

  const hasLetter = /[a-zA-Z]/.test(form.password)
  const hasNumber = /[0-9]/.test(form.password)
  const isStrong = form.password.length >= 8 && hasLetter && hasNumber

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setFormError('Enter your name, email and a password to create your account.')
      return
    }
    if (form.password.length < 6) {
      setFormError('Your password needs at least 6 characters.')
      return
    }
    const result = await register(form.name.trim(), form.email.trim(), form.password)
    if (result.success) router.push(redirectTo)
  }

  const message = error || formError

  return (
    <div className="auth-page">
      <style>{`
        .auth-page {
          display: flex; justify-content: center;
          padding: clamp(2.5rem, 10vh, 5rem) 1.25rem 3rem;
          background: #FFFFFF;
          font-family: ${font.family};
        }
        .auth-wrap { width: 100%; max-width: 360px; }

        .sr-only {
          position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
        }

        .auth-stack { display: flex; flex-direction: column; gap: 1rem; }

        .auth-divider {
          display: flex; align-items: center; gap: 12px;
          margin: 1.5rem 0; color: #64748B; font-size: 13px;
        }
        .auth-divider::before, .auth-divider::after {
          content: ''; flex: 1; height: 1px; background: #E2E8F0;
        }

        .auth-label { display: block; font-size: 13px; font-weight: 600; color: #0F172A; margin-bottom: 6px; }
        .auth-input {
          width: 100%; height: 46px; box-sizing: border-box;
          border: 1px solid #CBD5E1; border-radius: 12px;
          padding: 0 14px; font-size: 16px; font-family: inherit; color: #0F172A;
          background: #fff; outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .auth-input:focus { border-color: ${colors.primary}; box-shadow: 0 0 0 3px ${colors.primary}22; }

        .auth-hint { font-size: 12px; margin: 6px 0 0; display: flex; align-items: center; gap: 4px; }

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

        .auth-terms { font-size: 12px; color: #64748B; line-height: 1.5; text-align: center; margin: 1rem 0 0; }

        .auth-link { color: ${colors.primary}; font-weight: 600; text-decoration: none; }
        .auth-link:hover { text-decoration: underline; }

        .auth-submit:focus-visible, .auth-link:focus-visible {
          outline: 2px solid ${colors.primary}; outline-offset: 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .auth-input { transition: none; }
        }
      `}</style>

      <div className="auth-wrap">
        <h1 className="sr-only">Create your Everlay account</h1>

        <GoogleSignInButton text="signup_with" onSuccess={() => router.push(redirectTo)} />

        <div className="auth-divider">or sign up with email</div>

        {message && <div className="auth-error" role="alert">{message}</div>}

        <form onSubmit={handleSubmit} className="auth-stack" noValidate>
          <div>
            <label htmlFor="reg-name" className="auth-label">Full name</label>
            <input
              id="reg-name" className="auth-input"
              type="text" name="name" autoComplete="name"
              value={form.name} onChange={handleChange}
              placeholder="Your name"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="auth-label">Email address</label>
            <input
              id="reg-email" className="auth-input"
              type="email" name="email" autoComplete="email" inputMode="email"
              value={form.email} onChange={handleChange}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="auth-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password" className="auth-input"
                style={{ paddingRight: '46px' }}
                type={showPassword ? 'text' : 'password'}
                name="password" autoComplete="new-password"
                value={form.password} onChange={handleChange}
                placeholder="At least 8 characters"
                aria-describedby="reg-password-hint"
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
            <p
              id="reg-password-hint"
              className="auth-hint"
              style={{ color: !form.password ? '#64748B' : isStrong ? '#15803D' : '#B45309' }}
            >
              {isStrong && <Check size={13} strokeWidth={3} />}
              {isStrong ? 'Strong password' : 'Use 8+ characters with letters and numbers'}
            </p>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {/* TODO: /terms and /privacy pages must exist before launch (Google also requires a privacy policy link) */}
        <p className="auth-terms">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="auth-link" style={{ fontWeight: 500 }}>Terms</Link> and{' '}
          <Link href="/privacy" className="auth-link" style={{ fontWeight: 500 }}>Privacy Policy</Link>.
        </p>

        <p style={{ textAlign: 'center', fontSize: '13.5px', color: '#475569', marginTop: '1.5rem' }}>
          Already have an account? <Link href={loginHref} className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  )
}