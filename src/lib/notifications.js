const CHIME_URL = 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm.ogg'

let permissionGranted = false
let muted = false

export function setMuted(val) {
  muted = val
}

export function isMuted() {
  return muted
}

export function requestPermission() {
  if (!('Notification' in window)) return
  if (Notification.permission === 'granted') {
    permissionGranted = true
    return
  }
  if (Notification.permission === 'denied') return
  Notification.requestPermission().then((result) => {
    permissionGranted = result === 'granted'
  })
}

export function sendWorkCompleteNotification() {
  if (!permissionGranted && Notification.permission !== 'granted') return

  const notification = new Notification('Time for a break!', {
    body: 'Your 20-minute focus session is up. Look away for 20 seconds.',
    icon: '/favicon.svg',
    tag: 'eyestrain-break',
    requireInteraction: true,
    actions: [{ action: 'start-break', title: 'Start 20s Break' }],
  })

  notification.onclick = () => {
    window.focus()
    notification.close()
  }
}

export function sendBreakCompleteNotification() {
  if (!permissionGranted && Notification.permission !== 'granted') return

  const notification = new Notification('Ready to focus!', {
    body: 'Your 20-second rest is over. Time to get back to work.',
    icon: '/favicon.svg',
    tag: 'eyestrain-work',
    requireInteraction: true,
    actions: [{ action: 'start-work', title: 'Start 20min Focus' }],
  })

  notification.onclick = () => {
    window.focus()
    notification.close()
  }
}

export function playChime() {
  if (muted) return
  try {
    const audio = new Audio(CHIME_URL)
    audio.volume = 0.5
    audio.play().catch(() => {
      /* autoplay blocked — user will see the notification instead */
    })
  } catch {
    /* audio not supported */
  }
}
