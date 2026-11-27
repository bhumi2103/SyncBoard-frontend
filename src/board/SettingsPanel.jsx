import { useEffect, useState } from 'react'
import { CloseIcon } from '../home/icons.jsx'
import './SettingsPanel.css'

export default function SettingsPanel({ room, link, onRename, onCopy, onClose }) {
  const [name, setName] = useState(room.name)
  const [busy, setBusy] = useState(false)

  useEffect(() => setName(room.name), [room.name])

  const dirty = name.trim() && name.trim() !== room.name

  const submit = async (e) => {
    e.preventDefault()
    if (!dirty || !room.isOwner) return
    setBusy(true)
    await onRename(name.trim())
    setBusy(false)
  }

  return (
    <section className="settings-panel" aria-label="Board settings">
      <header className="settings-panel__header">
        <h3>Board settings</h3>
        <button type="button" onClick={onClose} aria-label="Close settings">
          <CloseIcon width={18} height={18} />
        </button>
      </header>

      <form className="settings-panel__section" onSubmit={submit}>
        <label htmlFor="board-name">Board name</label>
        <div className="settings-panel__row">
          <input
            id="board-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            disabled={!room.isOwner}
          />
          {room.isOwner && (
            <button type="submit" className="btn btn--primary btn--sm" disabled={!dirty || busy}>
              {busy ? 'Saving…' : 'Rename'}
            </button>
          )}
        </div>
        {!room.isOwner && <p className="settings-panel__note">Only the room owner can rename this board.</p>}
      </form>

      <div className="settings-panel__section">
        <label>Room ID</label>
        <div className="settings-panel__row">
          <code>{room.code}</code>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onCopy(room.code, 'Room ID copied.')}>
            Copy
          </button>
        </div>
      </div>

      <div className="settings-panel__section">
        <label>Invite link</label>
        <div className="settings-panel__row">
          <code className="settings-panel__link">{link}</code>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onCopy(link, 'Invite link copied.')}>
            Copy
          </button>
        </div>
      </div>

      <a className="btn btn--secondary settings-panel__leave" href="#/rooms">
        Leave room
      </a>
    </section>
  )
}
