import { useEffect, useRef, useState } from 'react'
import { getDailyMetrics, saveDailyMetrics } from '../lib/db'

export function useDailyMetrics(mode, status) {
  const [workSeconds, setWorkSeconds] = useState(0)
  const [breakSeconds, setBreakSeconds] = useState(0)
  const workRef = useRef(0)
  const breakRef = useRef(0)

  useEffect(() => {
    getDailyMetrics().then((m) => {
      workRef.current = m.workSeconds
      breakRef.current = m.breakSeconds
      setWorkSeconds(m.workSeconds)
      setBreakSeconds(m.breakSeconds)
    })
  }, [])

  useEffect(() => {
    if (status !== 'running') return

    const interval = setInterval(() => {
      if (mode === 'work') {
        workRef.current += 1
        setWorkSeconds(workRef.current)
      } else {
        breakRef.current += 1
        setBreakSeconds(breakRef.current)
      }

      if ((workRef.current + breakRef.current) % 30 === 0) {
        saveDailyMetrics(workRef.current, breakRef.current)
      }
    }, 1000)

    return () => {
      clearInterval(interval)
      saveDailyMetrics(workRef.current, breakRef.current)
    }
  }, [mode, status])

  return { workSeconds, breakSeconds }
}
