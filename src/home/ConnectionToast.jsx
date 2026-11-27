import { useConnection } from '../context/ConnectionContext.jsx'
import './ConnectionToast.css'

export default function ConnectionToast() {
  const { toast, dismiss } = useConnection()
  if (!toast) return null

  return (
    <div className={`toast toast--${toast.status}`} role="status">
      <span className="toast__dot" aria-hidden="true" />
      <span className="toast__message">{toast.message}</span>
      <button className="toast__link" onClick={dismiss}>
        Dismiss
      </button>
    </div>
  )
}
