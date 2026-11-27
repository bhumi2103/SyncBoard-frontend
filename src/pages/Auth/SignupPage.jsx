import { useState } from 'react'
import AuthLayout from './AuthLayout.jsx'
import OtpStep from './OtpStep.jsx'
import { useCooldown } from './useCooldown.js'
import { MailIcon, UserIcon } from '../../home/icons.jsx'
import { api } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import './AuthForm.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignupPage() {
  const { login } = useAuth()
  const [step, setStep] = useState('details') // 'details' | 'otp'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [expiresMinutes, setExpiresMinutes] = useState(10)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, startCooldown] = useCooldown()

  // The code is delivered by email only. This page never receives or shows it.
  const sendOtp = async (e) => {
    e?.preventDefault()
    if (!name.trim()) {
      setError('Enter your name.')
      return
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await api.sendOtp({ email: email.trim(), name: name.trim(), purpose: 'signup' })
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
      <p className="auth-form__eyebrow">Create your workspace</p>
      <h2 className="auth-form__title">Create an account</h2>
      <p className="auth-form__subtitle">Start a shared board in less than a minute.</p>

      {step === 'details' ? (
        <form onSubmit={sendOtp} noValidate>
          <div className="auth-form__field">
            <label htmlFor="signup-name">Name</label>
            <div className="auth-form__input">
              <UserIcon />
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                autoFocus
              />
            </div>
          </div>

          <div className="auth-form__field">
            <label htmlFor="signup-email">Email</label>
            <div className="auth-form__input">
              <MailIcon />
              <input
                id="signup-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
          submitLabel="Verify & Create Account"
          onSubmit={verify}
          onBack={() => {
            setStep('details')
            setError('')
            setOtp('')
          }}
          backLabel="Edit details"
          onResend={sendOtp}
          cooldown={cooldown}
        />
      )}

      <p className="auth-form__footer">
        Already have an account? <a href="#/login">Log in</a>
      </p>
    </AuthLayout>
  )
}
