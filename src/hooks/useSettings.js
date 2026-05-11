import { useState, useEffect, useCallback } from 'react'
import { getSettings, updateSettings } from '../lib/db'

export function useSettings() {
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    getSettings().then((s) => setMuted(s.muted))
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      updateSettings({ muted: next })
      return next
    })
  }, [])

  return { muted, toggleMute }
}
