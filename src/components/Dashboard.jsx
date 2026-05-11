import { useEffect, useRef, useCallback, useState } from 'react'
import { useTimerWorker } from '../hooks/useTimerWorker'
import { useStreak } from '../hooks/useStreak'
import { useSettings } from '../hooks/useSettings'
import { useSystemAwareness } from '../hooks/useSystemAwareness'
import { useDailyMetrics } from '../hooks/useDailyMetrics'
import ProgressCircle from './ProgressCircle'
import BreakOverlay from './BreakOverlay'
import IdleOverlay from './IdleOverlay'
import {
  requestPermission,
  sendWorkCompleteNotification,
  sendBreakCompleteNotification,
  playChime,
  setMuted,
} from '../lib/notifications'

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m === 0) return `${s}s`
  return `${m}m ${s}s`
}

export default function Dashboard() {
  const {
    remaining, total, mode, status,
    start, pause, resume, reset, extend,
    smartPause, smartResume, timeSavedCount,
  } = useTimerWorker()
  const prevMode = useRef(mode)
  const streak = useStreak(mode, prevMode)
  const { muted, toggleMute } = useSettings()
  const isUserActive = useSystemAwareness()
  const { workSeconds, breakSeconds } = useDailyMetrics(mode, status)

  const prevActive = useRef(isUserActive)
  const idleStartedAt = useRef(null)
  const [showTimeSaved, setShowTimeSaved] = useState(false)
  const [welcomeMsg, setWelcomeMsg] = useState(null)

  useEffect(() => {
    setMuted(muted)
  }, [muted])

  useEffect(() => {
    if (prevMode.current === 'work' && mode === 'break') {
      playChime()
      sendWorkCompleteNotification()
    }
    if (prevMode.current === 'break' && mode === 'work') {
      playChime()
      sendBreakCompleteNotification()
    }
    prevMode.current = mode
  }, [mode])

  // System awareness: smart pause / resume
  useEffect(() => {
    if (prevActive.current === isUserActive) return

    if (!isUserActive) {
      idleStartedAt.current = Date.now()
      smartPause()
    } else if (idleStartedAt.current) {
      const idleSeconds = Math.floor((Date.now() - idleStartedAt.current) / 1000)
      idleStartedAt.current = null
      smartResume(idleSeconds)

      const label = idleSeconds >= 20 * 60
        ? 'Welcome back! Your timer was reset since you were away long enough.'
        : 'Welcome back! Resuming your focus session.'
      setWelcomeMsg(label)
      const t = setTimeout(() => setWelcomeMsg(null), 4000)
      // Ensure cleanup doesn't clear the time-saved timeout
      return () => clearTimeout(t)
    }

    prevActive.current = isUserActive
  }, [isUserActive, smartPause, smartResume])

  // Show time-saved toast when the event fires
  useEffect(() => {
    if (timeSavedCount > 0) {
      setShowTimeSaved(true)
      const t = setTimeout(() => setShowTimeSaved(false), 5000)
      return () => clearTimeout(t)
    }
  }, [timeSavedCount])

  const isIdle = status === 'idle'
  const isRunning = status === 'running'
  const isPaused = status === 'paused'
  const isBreak = mode === 'break'

  const handleStart = useCallback(() => {
    requestPermission()
    start()
  }, [start])

  const maxMetric = Math.max(workSeconds + breakSeconds, 1)
  const workRatio = workSeconds / maxMetric

  return (
    <>
      {isBreak && <BreakOverlay remaining={remaining} />}
      {!isUserActive && !isBreak && <IdleOverlay />}

      {/* Welcome-back toast */}
      {welcomeMsg && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 animate-[fadeInUp_0.3s_ease-out] rounded-xl bg-white/90 px-5 py-3 shadow-lg shadow-calm-200/50 backdrop-blur-sm">
          <p className="whitespace-nowrap text-sm font-medium text-calm-700">{welcomeMsg}</p>
        </div>
      )}

      <div className={`mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 transition-all duration-700 ${!isUserActive ? 'opacity-30' : ''}`}>
      <div className="w-full rounded-3xl bg-white/70 px-8 pb-10 pt-12 shadow-lg shadow-calm-200/50 backdrop-blur-sm">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-light tracking-wider text-calm-700">
            20-20-20
          </h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-sm text-calm-500">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" />
              </svg>
              <span className="font-medium tabular-nums">{streak}</span>
            </div>
            <button
              onClick={toggleMute}
              className="rounded-lg p-1.5 text-calm-400 transition hover:bg-calm-100 hover:text-calm-600"
              title={muted ? 'Unmute sounds' : 'Mute sounds'}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.531V19.94a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.506-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.395C2.806 8.757 3.63 8.25 4.51 8.25H6.75z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.531v19.94a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.506-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.395C2.806 8.757 3.63 8.25 4.51 8.25H6.75z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="flex justify-center">
          <ProgressCircle remaining={remaining} total={total} mode={mode} status={status} />
        </div>

        <div className="mt-10 space-y-3">
          {isIdle && (
            <button
              onClick={handleStart}
              className="w-full rounded-xl bg-calm-500 px-6 py-3 text-lg font-medium text-white shadow-md shadow-calm-200 transition hover:bg-calm-600 active:scale-[0.98]"
            >
              Start Focus
            </button>
          )}

          {isRunning && (
            <button
              onClick={pause}
              className="w-full rounded-xl bg-amber-100 px-6 py-3 text-lg font-medium text-amber-700 shadow-sm transition hover:bg-amber-200 active:scale-[0.98]"
            >
              Pause
            </button>
          )}

          {isPaused && (
            <div className="flex gap-3">
              <button
                onClick={resume}
                className="flex-1 rounded-xl bg-calm-500 px-6 py-3 text-lg font-medium text-white shadow-md shadow-calm-200 transition hover:bg-calm-600 active:scale-[0.98]"
              >
                Resume
              </button>
              <button
                onClick={reset}
                className="flex-1 rounded-xl bg-gray-100 px-6 py-3 text-lg font-medium text-gray-600 shadow-sm transition hover:bg-gray-200 active:scale-[0.98]"
              >
                Reset
              </button>
            </div>
          )}

          <button
            onClick={() => extend(30 * 60)}
            disabled={isIdle}
            className="w-full rounded-xl border border-calm-200 bg-calm-50/50 px-6 py-2.5 text-sm font-medium text-calm-600 transition hover:bg-calm-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Meeting Mode (+30 min)
          </button>
        </div>

        {/* Daily eye-health balance */}
        <div className="mt-8 space-y-2">
          <div className="flex items-center justify-between text-xs text-calm-500">
            <span>Focus &nbsp; {formatDuration(workSeconds)}</span>
            <span>Rest &nbsp; {formatDuration(breakSeconds)}</span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-calm-100">
            <div
              className="rounded-l-full bg-calm-400 transition-all duration-1000"
              style={{ width: `${workRatio * 100}%` }}
            />
            <div
              className={`rounded-r-full bg-sky-400 transition-all duration-1000 ${workRatio > 0.99 ? 'rounded-l-full' : ''}`}
              style={{ width: `${(breakSeconds / maxMetric) * 100}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-calm-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-calm-300" />
          20 min focus &middot; 20 sec rest
        </div>

        {showTimeSaved && (
          <div className="mt-4 animate-pulse rounded-xl bg-calm-100 px-4 py-2.5 text-center text-sm font-medium text-calm-700">
            You were away — timer reset. Eyes rested!
          </div>
        )}
      </div>
    </div>
    </>
  )
}
