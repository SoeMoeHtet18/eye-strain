const DB_NAME = 'EyeStrainDB'
const DB_VERSION = 2

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('streak')) {
        db.createObjectStore('streak', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('metrics')) {
        db.createObjectStore('metrics', { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function get(store, id) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly')
      const req = tx.objectStore(store).get(id)
      req.onsuccess = () => {
        resolve(req.result || null)
        db.close()
      }
      req.onerror = () => {
        reject(req.error)
        db.close()
      }
    })
  })
}

function put(store, value) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite')
      const req = tx.objectStore(store).put(value)
      req.onsuccess = () => {
        resolve()
        db.close()
      }
      req.onerror = () => {
        reject(req.error)
        db.close()
      }
    })
  })
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export async function getStreak() {
  const record = await get('streak', 'daily')
  return record || { id: 'daily', count: 0, lastDate: null }
}

export async function recordBreak() {
  const now = today()
  const record = await getStreak()

  if (record.lastDate === now) return record

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const count = record.lastDate === yesterday ? record.count + 1 : 1
  const updated = { id: 'daily', count, lastDate: now }
  await put('streak', updated)
  return updated
}

export async function getSettings() {
  const record = await get('settings', 'prefs')
  return record || { id: 'prefs', muted: false }
}

export async function updateSettings(partial) {
  const current = await getSettings()
  const updated = { ...current, ...partial }
  await put('settings', updated)
  return updated
}

export async function getDailyMetrics() {
  const id = today()
  const record = await get('metrics', id)
  return record || { id, workSeconds: 0, breakSeconds: 0 }
}

export async function saveDailyMetrics(workSeconds, breakSeconds) {
  const id = today()
  await put('metrics', { id, workSeconds, breakSeconds })
}
