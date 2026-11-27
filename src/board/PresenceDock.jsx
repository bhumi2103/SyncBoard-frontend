import { WifiIcon, ChatIcon } from '../home/icons.jsx'
import './PresenceDock.css'

const LABELS = { connected: 'Live', connecting: 'Connecting', disconnected: 'Offline', error: 'Offline' }

export default function PresenceDock({ status, unread, chatOpen, onToggleChat }) {
  return (
    <div className="presence-dock">
      <span className={`presence-dock__item presence-dock__item--${status}`}>
        <WifiIcon />
        <span>{LABELS[status] || 'Offline'}</span>
      </span>
      <button
        type="button"
        className={`presence-dock__item ${chatOpen ? 'presence-dock__item--active' : ''}`}
        onClick={onToggleChat}
        aria-label="Toggle chat"
      >
        <ChatIcon />
        <span>Chat</span>
        {unread > 0 && <span className="presence-dock__badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
    </div>
  )
}
