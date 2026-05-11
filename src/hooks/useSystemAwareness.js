import { useEffect, useRef, useState } from 'react'

const THRESHOLD_MS = 60_000

export function useSystemAwareness() {
  const [systemActive, setSystemActive] = useState(true)
  const [mediaPlaying, setMediaPlaying] = useState(false)

  const wakeLockRef = useRef(null)
  const fallbackTimer = useRef(null)
  const aborterRef = useRef(null)
  const apiSupported = typeof IdleDetector !== 'undefined'

  const isUserActive = systemActive || mediaPlaying

  // --- Idle detection ---
  useEffect(() => {
    if (apiSupported) {
      aborterRef.current = new AbortController()

      navigator.permissions.query({ name: 'idle-detection' }).then((perm) => {
        if (perm.state === 'denied') return startFallback()

        if (perm.state === 'prompt') {
          IdleDetector.requestPermission().then((status) => {
            if (status === 'granted') tryStart()
            else startFallback()
          }).catch(() => startFallback())
        } else {
          tryStart()
        }
      }).catch(() => startFallback())

      function tryStart() {
        const detector = new IdleDetector()
        detector.addEventListener('change', () => {
          setSystemActive(detector.userState === 'active')
        })
        detector.start({
          threshold: THRESHOLD_MS,
          signal: aborterRef.current.signal,
        }).catch(() => startFallback())
      }

      return () => {
        aborterRef.current?.abort()
        aborterRef.current = null
        clearTimeout(fallbackTimer.current)
        fallbackTimer.current = null
        window.removeEventListener('mousemove', handleActivity)
        window.removeEventListener('keydown', handleActivity)
        window.removeEventListener('click', handleActivity)
        document.removeEventListener('visibilitychange', onVisibilityChange)
      }
    }

    startFallback()

    function handleActivity() {
      setSystemActive(true)
      clearTimeout(fallbackTimer.current)
      fallbackTimer.current = setTimeout(() => {
        setSystemActive(false)
      }, THRESHOLD_MS)
    }

    function onVisibilityChange() {
      if (document.hidden) {
        clearTimeout(fallbackTimer.current)
        setSystemActive(false)
      } else {
        clearTimeout(fallbackTimer.current)
        fallbackTimer.current = setTimeout(() => {
          setSystemActive(false)
        }, THRESHOLD_MS)
        setSystemActive(true)
      }
    }

    function startFallback() {
      handleActivity()
      window.addEventListener('mousemove', handleActivity)
      window.addEventListener('keydown', handleActivity)
      window.addEventListener('click', handleActivity)
      document.addEventListener('visibilitychange', onVisibilityChange)
    }

    return () => {
      clearTimeout(fallbackTimer.current)
      fallbackTimer.current = null
      window.removeEventListener('mousemove', handleActivity)
      window.removeEventListener('keydown', handleActivity)
      window.removeEventListener('click', handleActivity)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [apiSupported])

  // --- Media playback detection ---
  useEffect(() => {
    function check() {
      const els = document.querySelectorAll('video, audio')
      const localPlaying = Array.from(els).some((el) => !el.paused)
      const sessionPlaying = navigator.mediaSession?.playbackState === 'playing'
      setMediaPlaying(localPlaying || sessionPlaying)
    }

    check()
    const interval = setInterval(check, 5000)
    document.addEventListener('play', check, true)
    document.addEventListener('pause', check, true)

    return () => {
      clearInterval(interval)
      document.removeEventListener('play', check, true)
      document.removeEventListener('pause', check, true)
    }
  }, [])

  // --- Screen Wake Lock: keep screen on while user is actively focused ---
  useEffect(() => {
    if (!navigator.wakeLock) return

    if (isUserActive) {
      navigator.wakeLock.request('screen').then((lock) => {
        wakeLockRef.current = lock
        lock.addEventListener('release', () => {
          wakeLockRef.current = null
        })
      }).catch(() => {})
    } else if (wakeLockRef.current) {
      wakeLockRef.current.release()
      wakeLockRef.current = null
    }

    return () => {
      wakeLockRef.current?.release()
      wakeLockRef.current = null
    }
  }, [isUserActive])

  return isUserActive
}
