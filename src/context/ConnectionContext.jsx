import { createContext, useCallback, useContext, useRef, useState } from 'react'


const ConnectionContext = createContext(null)

export function ConnectionProvider({ children }) {
  const [toast, setToast] = useState(null) // { status: 'success' | 'error' | 'info', message }
  const timeoutRef = useRef(null)

  const notify = useCallback((status, message, duration = 3500) => {
    clearTimeout(timeoutRef.current)
    setToast({ status, message })
    if (duration) timeoutRef.current = setTimeout(() => setToast(null), duration)
  }, [])

  const dismiss = useCallback(() => {
    clearTimeout(timeoutRef.current)
    setToast(null)
  }, [])

  return <ConnectionContext.Provider value={{ toast, notify, dismiss }}>{children}</ConnectionContext.Provider>
}

export function useConnection() {
  const ctx = useContext(ConnectionContext)
  if (!ctx) throw new Error('useConnection must be used inside ConnectionProvider')
  return ctx
}
