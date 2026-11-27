import { useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import OtpStep from './OtpStep.jsx'
import { useCooldown } from './useCooldown.js'
import { MailIcon } from '../../home/icons.jsx'
import { api } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import './AuthForm.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const { login } = useAuth()
  const [step, setStep] = useState('email') // 'email' | 'otp'
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [expiresMinutes, setExpiresMinutes] = useState(10)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, startCooldown] = useCooldown()

  // The code is delivered by email only. This page never receives or shows it.
  const sendOtp = async (e) => {
    e?.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await api.sendOtp({ email: email.trim(), purpose: 'login' })
      setExpiresMinutes(Math.max(1, Math.round((res?.expiresInSeconds || 600) / 60)))
      setOtp('')
      startCooldown(30)
      setStep('otp')
    } catch (err) {
      if (err.data?.retryAfter) startCooldown(err.data.retryAfter)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const verify = async (e) => {
    e.preventDefault()
    if (otp.length !== 6) {
      setError('Enter the full 6-digit code.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const { token, user } = await api.verifyOtp({ email: email.trim(), code: otp })
      login(token, user) 
    } catch (err) {
      setError(err.message)
      setOtp('') 
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <p className="auth-form__eyebrow">Welcome back</p>
      <h2 className="auth-form__title">Log in to continue</h2>
      <p className="auth-form__subtitle">Return to your boards and active rooms.</p>

      {step === 'email' ? (
        <form onSubmit={sendOtp} noValidate>
          <div className="auth-form__field">
            <label htmlFor="login-email">Email</label>
            <div className="auth-form__input">
              <MailIcon />
              <input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--primary auth-form__submit" disabled={loading}>
            {loading ? 'Sending code…' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <OtpStep
          email={email.trim()}
          expiresMinutes={expiresMinutes}
          otp={otp}
          onOtpChange={setOtp}
          error={error}
          loading={loading}
          submitLabel="Verify & Continue"
          onSubmit={verify}
          onBack={() => {
            setStep('email')
            setError('')
            setOtp('')
          }}
          backLabel="Change email"
          onResend={sendOtp}
          cooldown={cooldown}
        />
      )}

      <p className="auth-form__footer">
        Don&apos;t have an account? <a href="#/signup">Sign up</a>
      </p>
    </AuthLayout>
  )
}
