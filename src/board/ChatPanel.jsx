import { useEffect, useRef, useState } from 'react'
import { CloseIcon } from '../home/icons.jsx'
import './ChatPanel.css'

const timeOf = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function ChatPanel({ messages, meId, onSend, onClose }) {
  const [text, setText] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length])

  const submit = async (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    setText('')
    await onSend(value)
  }

  return (
    <section className="chat-panel" aria-label="Room chat">
      <header className="chat-panel__header">
        <h3>Room chat</h3>
        <button type="button" onClick={onClose} aria-label="Close chat">
          <CloseIcon width={18} height={18} />
        </button>
      </header>

      <div className="chat-panel__list" ref={listRef}>
        {messages.length === 0 && <p className="chat-panel__empty">No messages yet. Say hi 👋</p>}
        {messages.map((m) => (
          <div key={m.id} className={`chat-msg ${m.userId === meId ? 'chat-msg--me' : ''}`}>
            <span className="chat-msg__meta">
              <strong style={{ color: m.color }}>{m.userId === meId ? 'You' : m.name}</strong> · {timeOf(m.createdAt)}
            </span>
            <span className="chat-msg__text">{m.text}</span>
          </div>
        ))}
      </div>

      <form className="chat-panel__form" onSubmit={submit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message…"
          maxLength={500}
          autoFocus
        />
        <button type="submit" className="btn btn--primary btn--sm" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </section>
  )
}
