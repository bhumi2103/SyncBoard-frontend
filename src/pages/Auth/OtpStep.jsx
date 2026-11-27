import OtpInput from './OtpInput.jsx'


export default function OtpStep({
  email,
  expiresMinutes,
  otp,
  onOtpChange,
  error,
  loading,
  submitLabel,
  onSubmit,
  onBack,
  backLabel,
  onResend,
  cooldown,
}) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <p className="auth-form__helper">
        Check your inbox. If <strong>{email}</strong> can be used here, a 6-digit code is on its way. It expires in{' '}
        {expiresMinutes} minutes. Can&apos;t find it? Look in your spam folder.
      </p>

      <div className="auth-form__field">
        <label id="otp-label">Enter code</label>
        <OtpInput value={otp} onChange={onOtpChange} labelledBy="otp-label" />
      </div>

      {error && (
        <p className="auth-form__error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn--primary auth-form__submit" disabled={loading}>
        {loading ? 'Verifying…' : submitLabel}
      </button>

      <div className="auth-form__links">
        <button type="button" className="auth-form__link" onClick={onBack}>
          {backLabel}
        </button>
        <button type="button" className="auth-form__link" onClick={onResend} disabled={loading || cooldown > 0}>
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
        </button>
      </div>
    </form>
  )
}
