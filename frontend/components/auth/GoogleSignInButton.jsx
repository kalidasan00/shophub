'use client'

import { useEffect, useRef, useState } from 'react'
import { authAPI } from '@/lib/api'
import useAuthStore from '@/store/useAuthStore'

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client'

// Load Google's sign-in script once, however many buttons are on the page
let scriptPromise = null
function loadGoogleScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = GOOGLE_SCRIPT
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      script.onerror = () => {
        scriptPromise = null
        reject(new Error('Google script failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

/**
 * "Continue with Google" button.
 * Google gives the browser a signed token; we send it to our backend
 * (POST /api/auth/google), which checks it and sets our normal login cookie.
 *
 * Props:
 *  - onSuccess(user): called after a successful sign-in
 *  - text: 'continue_with' | 'signin_with' | 'signup_with'
 */
export default function GoogleSignInButton({ onSuccess, text = 'continue_with' }) {
  const containerRef = useRef(null)
  const onSuccessRef = useRef(onSuccess)
  onSuccessRef.current = onSuccess

  const setUser = useAuthStore((state) => state.setUser)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

  useEffect(() => {
    if (!clientId) return
    let cancelled = false

    loadGoogleScript()
      .then(() => {
        if (cancelled || !containerRef.current) return

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            setError('')
            setBusy(true)
            try {
              const res = await authAPI.google(credential)
              const user = res.data.user
              setUser(user)
              onSuccessRef.current?.(user)
            } catch (err) {
              setError(err.response?.data?.message || 'Google sign-in failed. Please try again.')
            } finally {
              setBusy(false)
            }
          },
        })

        // Google needs a pixel width (200 to 400)
        const width = Math.min(400, Math.max(200, Math.floor(containerRef.current.offsetWidth || 320)))
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text,
          logo_alignment: 'center',
          width,
        })
      })
      .catch(() => {
        if (!cancelled) setError('Google sign-in could not load. Check your connection and refresh the page.')
      })

    return () => { cancelled = true }
  }, [clientId, text])

  if (!clientId) {
    // Shown only to developers when the .env value is missing
    if (process.env.NODE_ENV !== 'production') {
      return (
        <p style={{ fontSize: '12px', color: '#B45309', textAlign: 'center', margin: 0 }}>
          Google sign-in is off: add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env.local and restart.
        </p>
      )
    }
    return null
  }

  return (
    <div>
      <div
        ref={containerRef}
        aria-busy={busy}
        style={{
          display: 'flex',
          justifyContent: 'center',
          minHeight: '44px',
          opacity: busy ? 0.6 : 1,
          pointerEvents: busy ? 'none' : 'auto',
        }}
      />
      {busy && (
        <p style={{ fontSize: '12.5px', color: '#6B7280', textAlign: 'center', margin: '8px 0 0' }}>
          Signing you in…
        </p>
      )}
      {error && (
        <p role="alert" style={{ fontSize: '12.5px', color: '#EF4444', textAlign: 'center', margin: '8px 0 0' }}>
          {error}
        </p>
      )}
    </div>
  )
}