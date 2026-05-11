import { useEffect, useRef, useState, useCallback } from 'react'

const initialState = {
  remaining: 20 * 60,
  total: 20 * 60,
  mode: 'work',
  status: 'idle',
}

export function useTimerWorker() {
  const [state, setState] = useState(initialState)
  const [timeSavedCount, setTimeSavedCount] = useState(0)
  const workerRef = useRef(null)

  useEffect(() => {
    const worker = new Worker('/timer.worker.js')
    workerRef.current = worker

    worker.onmessage = (e) => {
      const { type, remaining, total, mode } = e.data

      switch (type) {
        case 'tick':
          setState({ remaining, total, mode, status: 'running' })
          break
        case 'phase':
          setState({ remaining, total, mode, status: 'running' })
          break
        case 'paused':
          setState({ remaining, total, mode, status: 'paused' })
          break
        case 'reset':
          setState({ remaining, total, mode, status: 'idle' })
          break
        case 'extended':
          setState({ remaining, total, mode, status: 'running' })
          break
        case 'complete':
          setState({ ...initialState, status: 'idle' })
          break
        case 'smartPaused':
          setState({ remaining, total, mode, status: 'paused' })
          break
        case 'resumed':
          setState({ remaining, total, mode, status: 'running' })
          break
        case 'timeSaved':
          setState({ remaining, total, mode, status: 'running' })
          setTimeSavedCount((c) => c + 1)
          break
      }
    }

    return () => {
      worker.terminate()
    }
  }, [])

  const start = useCallback(() => {
    workerRef.current?.postMessage({ command: 'start' })
  }, [])

  const pause = useCallback(() => {
    workerRef.current?.postMessage({ command: 'pause' })
  }, [])

  const resume = useCallback(() => {
    workerRef.current?.postMessage({ command: 'resume' })
  }, [])

  const reset = useCallback(() => {
    workerRef.current?.postMessage({ command: 'reset' })
  }, [])

  const extend = useCallback((seconds) => {
    workerRef.current?.postMessage({ command: 'extend', seconds })
  }, [])

  const smartPause = useCallback(() => {
    workerRef.current?.postMessage({ command: 'smartPause' })
  }, [])

  const smartResume = useCallback((idleSeconds) => {
    workerRef.current?.postMessage({ command: 'smartResume', seconds: idleSeconds })
  }, [])

  return { ...state, start, pause, resume, reset, extend, smartPause, smartResume, timeSavedCount }
}
