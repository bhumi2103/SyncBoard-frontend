import { useCallback, useEffect, useState } from 'react'


export function useCooldown() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  const start = useCallback((s) => setSeconds(Math.max(0, Math.ceil(Number(s) || 0))), [])
  return [seconds, start]
}
