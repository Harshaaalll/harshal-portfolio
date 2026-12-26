// On/off switch for the kitten that follows the pointer. Remembered per browser; on by default.
import { useSyncExternalStore } from 'react'

const KEY = 'kitten'
const EVENT = 'kittenchange'
let fallback = null // used when storage is unavailable

/** True unless the visitor sent the kitten away. */
export function kittenOn() {
  if (fallback !== null) return fallback
  try {
    return window.localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setKittenOn(on) {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    fallback = on // Private mode or no storage: the choice lasts until the page closes.
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(cb) {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

export function useKittenOn() {
  return useSyncExternalStore(subscribe, kittenOn, () => true)
}
