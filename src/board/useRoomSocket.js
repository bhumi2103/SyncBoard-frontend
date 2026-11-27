import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { API_URL, getToken } from '../lib/api.js'

export function useRoomSocket(code, handlersRef) {
  const [status, setStatus] = useState('connecting') 
  const [error, setError] = useState('')
  const [room, setRoom] = useState(null) 
  const [users, setUsers] = useState([])
  const [messages, setMessages] = useState([])
  const [cursors, setCursors] = useState({})

  const socketRef = useRef(null)
  const joinedRef = useRef(false)

  useEffect(() => {
    setStatus('connecting')
    setError('')
    setRoom(null)
    setUsers([])
    setMessages([])
    setCursors({})
    joinedRef.current = false

    const socket = io(API_URL, { auth: { token: getToken() }, transports: ['websocket'] })
    socketRef.current = socket
    const h = () => handlersRef.current || {}

    const join = () => {
      socket.emit('room:join', { code }, (res) => {
        if (!res?.ok) {
          joinedRef.current = false
          setStatus('error')
          setError(res?.error || 'Could not join this room.')
          socket.disconnect()
          return
        }
        joinedRef.current = true
        setRoom(res.room)
        setUsers(res.users)
        setMessages(res.messages)
        h().loadShapes?.(res.shapes)
        setStatus('connected')
      })
    }

    socket.on('connect', join) 

    socket.on('disconnect', (reason) => {
      joinedRef.current = false
      setCursors({})
      h().clearDrafts?.()
      if (reason !== 'io client disconnect') setStatus((s) => (s === 'error' ? s : 'disconnected'))
    })

    socket.on('connect_error', (err) => {
      if (err?.message === 'unauthorized') {
        setStatus('error')
        setError('Your session has expired. Please log in again.')
        socket.disconnect()
      } else {
        setStatus((s) => (s === 'error' ? s : 'disconnected'))
      }
    })

    socket.on('shape:add', ({ shape, by }) => {
      h().add?.(shape)
      h().setDraft?.(by, null)
    })
    socket.on('shape:update', ({ shape }) => h().update?.(shape))
    socket.on('shape:remove', ({ id }) => h().remove?.(id))
    socket.on('draft:update', ({ id, shape }) => h().setDraft?.(id, shape))
    socket.on('draft:end', ({ id }) => h().setDraft?.(id, null))

    socket.on('cursor:move', (c) => setCursors((prev) => ({ ...prev, [c.id]: c })))
    socket.on('cursor:leave', ({ id }) => {
      setCursors((prev) => {
        if (!(id in prev)) return prev
        const next = { ...prev }
        delete next[id]
        return next
      })
    })

    socket.on('presence:update', ({ users }) => setUsers(users))
    socket.on('chat:message', (m) => setMessages((prev) => [...prev.slice(-199), m]))
    socket.on('room:renamed', ({ name }) => setRoom((r) => (r ? { ...r, name } : r)))

    return () => {
      joinedRef.current = false
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
    }
  }, [code, handlersRef])

  
  const sync = useMemo(() => {
    const ready = () => {
      const s = socketRef.current
      return s && s.connected && joinedRef.current ? s : null
    }
    const last = { cursor: 0, draft: 0, live: 0 }
    const allow = (key, ms) => {
      const t = performance.now()
      if (t - last[key] < ms) return false
      last[key] = t
      return true
    }
    return {
      add: (shape) => ready()?.emit('shape:add', shape),
      update: (shape) => ready()?.emit('shape:update', shape),
      updateLive: (shape) => {
        if (allow('live', 40)) ready()?.emit('shape:update', shape)
      },
      remove: (id) => ready()?.emit('shape:remove', { id }),
      draft: (shape) => {
        if (allow('draft', 50)) ready()?.volatile.emit('draft:update', shape)
      },
      draftEnd: () => ready()?.emit('draft:end'),
      cursor: (x, y) => {
        if (allow('cursor', 30)) ready()?.volatile.emit('cursor:move', { x, y })
      },
      cursorLeave: () => ready()?.emit('cursor:leave'),
    }
  }, [])

  const request = useCallback(
    (event, payload) =>
      new Promise((resolve) => {
        const s = socketRef.current
        if (!s || !s.connected || !joinedRef.current) return resolve({ ok: false, error: 'You are offline. Reconnecting…' })
        const args = payload === undefined ? [] : [payload]
        s.timeout(5000).emit(event, ...args, (err, res) => {
          resolve(err ? { ok: false, error: 'The server took too long to respond.' } : res)
        })
      }),
    [],
  )

  const save = useCallback(() => request('board:save'), [request])
  const rename = useCallback((name) => request('room:rename', { name }), [request])
  const sendChat = useCallback((text) => request('chat:message', { text }), [request])

  return { status, error, room, users, messages, cursors, sync, save, rename, sendChat }
}
