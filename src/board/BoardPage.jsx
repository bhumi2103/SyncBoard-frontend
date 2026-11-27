import { useEffect, useRef, useState } from 'react'
import BoardHeader from './BoardHeader.jsx'
import Toolbar from './Toolbar.jsx'
import ToolOptions from './ToolOptions.jsx'
import Canvas from './Canvas.jsx'
import ZoomControls from './ZoomControls.jsx'
import CollaboratorCursors from './CollaboratorCursors.jsx'
import PresenceDock from './PresenceDock.jsx'
import ChatPanel from './ChatPanel.jsx'
import SettingsPanel from './SettingsPanel.jsx'
import { useWhiteboard } from './useWhiteboard.js'
import { useRoomSocket } from './useRoomSocket.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useConnection } from '../context/ConnectionContext.jsx'
import { normalizeRoomCode } from '../utils/roomCode.js'
import { copyText } from '../utils/clipboard.js'
import './BoardPage.css'

export default function BoardPage({ code }) {
  const { user, logout } = useAuth()
  const { notify } = useConnection()
  const roomCode = normalizeRoomCode(code) || code

  // The socket hook delivers other people's changes to whatever is in
  // handlersRef; the whiteboard hook provides those handlers and sends ours
  // through `sync`.
  const handlersRef = useRef({})
  const room = useRoomSocket(roomCode, handlersRef)
  const board = useWhiteboard({ sync: room.sync })
  handlersRef.current = board.remote

  const [chatOpen, setChatOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [seenCount, setSeenCount] = useState(0)

  useEffect(() => {
    if (chatOpen) setSeenCount(room.messages.length)
  }, [chatOpen, room.messages.length])

  const unread = chatOpen ? 0 : room.messages.slice(seenCount).filter((m) => m.userId !== user.id).length
  const link = `${window.location.origin}${window.location.pathname}#/board?room=${roomCode}`

  const copy = async (text, successMessage) => {
    const ok = await copyText(text)
    notify(ok ? 'success' : 'error', ok ? successMessage : 'Could not copy. Copy it manually instead.')
  }

  const handleSave = async () => {
    setSaving(true)
    const res = await room.save()
    setSaving(false)
    notify(res.ok ? 'success' : 'error', res.ok ? 'Board saved.' : res.error || 'Could not save the board.')
  }

  const handleRename = async (name) => {
    const res = await room.rename(name)
    notify(res.ok ? 'success' : 'error', res.ok ? 'Board renamed.' : res.error || 'Could not rename the board.')
  }

  const title = room.room?.name || 'Joining…'

  return (
    <div className="board-page">
      <BoardHeader
        title={title}
        roomCode={roomCode}
        status={room.status}
        users={room.users}
        saving={saving}
        onShare={() => copy(link, 'Invite link copied.')}
        onSave={handleSave}
        onSettings={() => setSettingsOpen((v) => !v)}
      />

      <div className="board-page__body">
        <Canvas board={board}>
          <Toolbar board={board} />
          <ToolOptions board={board} />
          <ZoomControls zoomPercent={board.zoomPercent} onZoom={board.setZoomPercent} onReset={board.resetView} />
          <CollaboratorCursors cursors={room.cursors} drafts={board.remoteDrafts} view={board.view} />
          <PresenceDock
            status={room.status}
            unread={unread}
            chatOpen={chatOpen}
            onToggleChat={() => setChatOpen((v) => !v)}
          />

          {chatOpen && (
            <ChatPanel
              messages={room.messages}
              meId={user.id}
              onSend={room.sendChat}
              onClose={() => setChatOpen(false)}
            />
          )}
          {settingsOpen && room.room && (
            <SettingsPanel
              room={room.room}
              link={link}
              onRename={handleRename}
              onCopy={copy}
              onClose={() => setSettingsOpen(false)}
            />
          )}

          {room.status === 'disconnected' && room.room && (
            <div className="board-banner">Connection lost. Reconnecting… changes you make now won&apos;t reach others.</div>
          )}
        </Canvas>

        {room.status === 'connecting' && !room.room && (
          <div className="board-overlay">
            <p>Joining room {roomCode}…</p>
          </div>
        )}

        {room.status === 'error' && (
          <div className="board-overlay">
            <div className="board-overlay__card">
              <h2>Can&apos;t open this board</h2>
              <p>{room.error}</p>
              <div className="board-overlay__actions">
                <a className="btn btn--primary" href="#/rooms">
                  Back to rooms
                </a>
                {/session/i.test(room.error) && (
                  <button className="btn btn--secondary" onClick={logout}>
                    Log in again
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
