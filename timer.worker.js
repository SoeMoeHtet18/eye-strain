let remaining = 0
let total = 0
let intervalId = null
let isRunning = false
let mode = 'work'
let savedRemaining = 0
let savedTotal = 0

const WORK_SECONDS = 20 * 60
const BREAK_SECONDS = 20
const MEETING_EXTRA = 30 * 60

function tick() {
  remaining--
  postMessage({ type: 'tick', remaining, total, mode })

  if (remaining <= 0) {
    clearInterval(intervalId)
    intervalId = null
    isRunning = false

    if (mode === 'work') {
      mode = 'break'
      remaining = BREAK_SECONDS
      total = BREAK_SECONDS
      postMessage({ type: 'phase', mode: 'break', total: BREAK_SECONDS })
      startInterval()
    } else {
      mode = 'work'
      total = WORK_SECONDS
      postMessage({ type: 'phase', mode: 'work', total: WORK_SECONDS })
      postMessage({ type: 'complete' })
    }
  }
}

function startInterval() {
  if (intervalId) clearInterval(intervalId)
  intervalId = setInterval(tick, 1000)
  isRunning = true
}

self.onmessage = (e) => {
  const { command, seconds } = e.data

  switch (command) {
    case 'start':
      mode = 'work'
      remaining = WORK_SECONDS
      total = WORK_SECONDS
      postMessage({ type: 'phase', mode: 'work', total: WORK_SECONDS })
      startInterval()
      break

    case 'pause':
      if (intervalId) {
        clearInterval(intervalId)
        intervalId = null
        isRunning = false
        postMessage({ type: 'paused', remaining, total, mode })
      }
      break

    case 'resume':
      if (!isRunning && remaining > 0) {
        startInterval()
      }
      break

    case 'reset':
      if (intervalId) {
        clearInterval(intervalId)
        intervalId = null
      }
      isRunning = false
      mode = 'work'
      remaining = WORK_SECONDS
      total = WORK_SECONDS
      postMessage({ type: 'reset', remaining, total, mode })
      break

    case 'extend':
      remaining += seconds || MEETING_EXTRA
      total += seconds || MEETING_EXTRA
      postMessage({ type: 'extended', remaining, total, mode })
      break

    case 'smartPause':
      if (intervalId && mode === 'work') {
        clearInterval(intervalId)
        intervalId = null
        isRunning = false
        savedRemaining = remaining
        savedTotal = total
        postMessage({ type: 'smartPaused', remaining, total, mode })
      }
      break

    case 'smartResume':
      if (isRunning || mode !== 'work' || savedRemaining <= 0) break
      if (seconds >= WORK_SECONDS) {
        remaining = WORK_SECONDS
        total = WORK_SECONDS
        savedRemaining = 0
        savedTotal = 0
        postMessage({ type: 'timeSaved', remaining, total, mode })
      } else {
        remaining = savedRemaining
        total = savedTotal
        savedRemaining = 0
        savedTotal = 0
        postMessage({ type: 'resumed', remaining, total, mode })
      }
      startInterval()
      break
  }
}
