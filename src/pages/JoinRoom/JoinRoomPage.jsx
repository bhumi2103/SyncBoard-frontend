import { useState } from 'react'
import { ArrowLeftIcon, PlusLargeIcon, UsersIcon, HashIcon, ArrowRightIcon } from '../../home/icons.jsx'
import { api } from '../../lib/api.js'
import { normalizeRoomCode, EXAMPLE_ROOM_CODE } from '../../utils/roomCode.js'
import { useAuth } from '../../context/AuthContext.jsx'
import './JoinRoomPage.css'

export default function JoinRoomPage() {
  const { user, logout } = useAuth()
  const [roomName, setRoomName] = useState('')
  const [joinId, setJoinId] = useState('')
  const [creating, setCreating] = useState(false)
  const [joining, setJoining] = useState(false)
  const [createError, setCreateError] = useState('')
  const [joinError, setJoinError] = useState('')

  const handleCreate = async (e) => {
    e.preventDefault()
    setCreateError('')
    setCreating(true)
    try {
      const { room } = await api.createRoom(roomName.trim())
      window.location.hash = `#/board?room=${encodeURIComponent(room.code)}`
    } catch (err) {
      setCreateError(err.message)
      setCreating(false)
    }
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    setJoinError('')
    const code = normalizeRoomCode(joinId)
    if (!code) {
      setJoinError('Enter a valid room ID, like RTW-8K2F.')
      return
    }
    setJoining(true)
    try {
      await api.getRoom(code) 
      window.location.hash = `#/board?room=${encodeURIComponent(code)}`
    } catch (err) {
      setJoinError(err.message)
      setJoining(false)
    }
  }

  return (
    <div className="join-page">
      <header className="join-page__header">
        <div className="join-page__brand">
          <span>syncBoard</span>
        </div>
        <div className="join-page__actions">
          {user && (
            <button
              type="button"
              className="join-page__logout"
              onClick={() => {
                logout()
                window.location.hash = '#/'
              }}
            >
              Log out ({user.name})
            </button>
          )}
          <a className="join-page__home" href="#/">
            <ArrowLeftIcon />
            Home
          </a>
        </div>
      </header>

      <main className="join-page__main">
        <p className="join-page__eyebrow">Your room, your canvas</p>
        <h1 className="join-page__title">Start Collaborating</h1>
        <p className="join-page__subtitle">Share the room ID with your teammates and start drawing together.</p>

        <div className="join-card">
          <form className="join-card__panel" onSubmit={handleCreate}>
            <span className="join-card__icon join-card__icon--filled">
              <PlusLargeIcon />
            </span>
            <h2 className="join-card__title">Create a New Room</h2>
            <p className="join-card__description">Name your workspace and invite people when you are ready.</p>

            <label className="join-card__label" htmlFor="room-name">
              Room name
            </label>
            <input
              id="room-name"
              className="join-card__input"
              type="text"
              placeholder="e.g. Product sprint"
              value={roomName}
              maxLength={60}
              onChange={(e) => setRoomName(e.target.value)}
            />
            {createError && <p className="join-card__error">{createError}</p>}

            <button type="submit" className="btn btn--primary join-card__submit" disabled={creating}>
              {creating ? 'Creating…' : 'Create Room'}
              {!creating && <ArrowRightIcon />}
            </button>
          </form>

          <form className="join-card__panel" onSubmit={handleJoin}>
            <span className="join-card__icon join-card__icon--outline">
              <UsersIcon />
            </span>
            <h2 className="join-card__title">Join an Existing Room</h2>
            <p className="join-card__description">Enter the room ID shared by your teammate.</p>

            <label className="join-card__label" htmlFor="room-id">
              Room ID
            </label>
            <div className="join-card__input join-card__input--icon">
              <HashIcon />
              <input
                id="room-id"
                type="text"
                placeholder={EXAMPLE_ROOM_CODE}
                value={joinId}
                onChange={(e) => setJoinId(e.target.value)}
              />
            </div>
            {joinError && <p className="join-card__error">{joinError}</p>}

            <button type="submit" className="btn btn--secondary join-card__submit" disabled={joining}>
              {joining ? 'Checking…' : 'Join Room'}
              {!joining && <ArrowRightIcon />}
            </button>
          </form>
        </div>

        <p className="join-page__preview">
          Room IDs look like <strong>{EXAMPLE_ROOM_CODE}</strong>
        </p>
      </main>
    </div>
  )
}
