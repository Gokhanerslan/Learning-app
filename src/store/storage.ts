import { useSyncExternalStore } from 'react'

/** localStorage üzerinde tutulan, React bileşenlerinin abone olabildiği küçük depo. */
export function createStore<T>(key: string, initial: T) {
  let value: T = initial
  try {
    const raw = localStorage.getItem(key)
    if (raw) value = { ...initial, ...JSON.parse(raw) }
  } catch {
    /* bozuk veri: varsayılanla devam */
  }
  const listeners = new Set<() => void>()

  const get = () => value
  const set = (next: T | ((prev: T) => T)) => {
    value = typeof next === 'function' ? (next as (p: T) => T)(value) : next
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* depolama dolu ya da kapalı */
    }
    listeners.forEach((l) => l())
  }
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }
  const use = () => useSyncExternalStore(subscribe, get, get)

  return { get, set, use }
}
