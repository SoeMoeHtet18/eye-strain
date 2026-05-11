import { useState, useEffect } from 'react'
import { getStreak, recordBreak } from '../lib/db'

export function useStreak(mode, prevMode) {
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    getStreak().then((s) => setStreak(s.count))
  }, [])

  useEffect(() => {
    if (prevMode.current === 'work' && mode === 'break') {
      recordBreak().then((s) => setStreak(s.count))
    }
  }, [mode, prevMode])

  return streak
}
