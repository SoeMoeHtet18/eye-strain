const worker = new Worker('timer.worker.js')

worker.onmessage = (e) => {
  const { type, remaining, mode } = e.data

  switch (type) {
    case 'tick':
      console.log(`[${mode}] ${remaining}s remaining`)
      // update UI here
      break

    case 'phase':
      console.log(`Switched to ${mode} phase`)
      break

    case 'paused':
      console.log(`Paused at ${remaining}s (${mode})`)
      break

    case 'reset':
      console.log(`Reset to ${mode} timer (${remaining}s)`)
      break

    case 'complete':
      console.log('Work/Break cycle complete')
      break
  }
}

worker.postMessage({ command: 'start' })

// worker.postMessage({ command: 'pause' })
// worker.postMessage({ command: 'resume' })
// worker.postMessage({ command: 'reset' })
