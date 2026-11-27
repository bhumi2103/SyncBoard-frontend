import { ArrowLeftIcon } from '../../home/icons.jsx'
import './AuthLayout.css'

export default function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-panel">
        <div className="auth-panel__brand">
          <span>syncBoard</span>
        </div>

        <div className="auth-panel__copy">
          <p className="auth-panel__eyebrow">Shared thinking, made visible</p>
          <h1 className="auth-panel__title">A clear space for ideas to meet.</h1>
          <p className="auth-panel__subtitle">
            Sketch, explain, and shape decisions with your team on one live canvas.
          </p>
        </div>

        <div className="auth-preview">
          <p className="auth-preview__label">4 people collaborating</p>
          <div className="auth-preview__canvas">
            <div className="auth-preview__rect" />
            <svg className="auth-preview__line" width="200" height="20" viewBox="0 0 200 20">
              <path d="M4 16 190 8" stroke="var(--color-teal)" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div className="auth-preview__circle" />
          </div>
        </div>
      </aside>

      <main className="auth-form-panel">
        <a className="auth-form-panel__home" href="#/">
          <ArrowLeftIcon />
          Home
        </a>
        <div className="auth-form-panel__inner">{children}</div>
      </main>
    </div>
  )
}
