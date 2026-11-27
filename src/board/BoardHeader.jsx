import { ShareIcon, SaveIcon, SettingsIcon } from '../home/icons.jsx'
import './BoardHeader.css'

const STATUS_LABEL = {
  connected: 'Connected',
  connecting: 'Connecting…',
  disconnected: 'Reconnecting…',
  error: 'Disconnected',
}

const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export default function BoardHeader({ title, roomCode, status, users, saving, onShare, onSave, onSettings }) {
  const shown = users.slice(0, 4)
  const extra = users.length - shown.length

  return (
    <header className="board-header">
      <div className="board-header__left">
        <a className="board-header__back" href="#/rooms" title="Back to rooms">
          syncBoard
        </a>
        <span className="board-header__divider" />
        <div className="board-header__titles">
          <h1 className="board-header__title">{title}</h1>
          <p className="board-header__room">Room {roomCode}</p>
        </div>
        <span className={`board-header__status board-header__status--${status}`}>
          <span className="board-header__status-dot" />
          {STATUS_LABEL[status] || 'Disconnected'}
        </span>
      </div>

      <div className="board-header__right">
        <div className="board-header__avatars">
          {shown.map((u) => (
            <span className="avatar" key={u.id} style={{ backgroundColor: u.color }} title={u.name}>
              {initials(u.name)}
            </span>
          ))}
          {extra > 0 && <span className="avatar avatar--more">+{extra}</span>}
        </div>
        <span className="board-header__online">{users.length} online</span>
        <button className="btn btn--secondary btn--sm" onClick={onShare}>
          <ShareIcon />
          <span>Share</span>
        </button>
        <button className="btn btn--primary btn--sm" onClick={onSave} disabled={saving}>
          <SaveIcon />
          <span>{saving ? 'Saving…' : 'Save'}</span>
        </button>
        <button className="board-header__icon-btn" aria-label="Settings" onClick={onSettings}>
          <SettingsIcon />
        </button>
      </div>
    </header>
  )
}
