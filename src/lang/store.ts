import { createStore } from '../store/storage'

/**
 * Dil Antrenmanı ilerlemesi.
 * Aralıklı tekrar (Leitner kutuları): doğru cevap kelimeyi bir üst kutuya taşır ve bir sonraki
 * tekrarı daha ileri bir tarihe atar; yanlış cevap kelimeyi 1. kutuya geri gönderir.
 */
export interface WordState {
  /** 0 = yeni görüldü, 1–5 = öğrenme kutuları */
  box: number
  /** Bir sonraki tekrar zamanı (ms) */
  due: number
  right: number
  wrong: number
}

interface LangState {
  words: Record<string, WordState>
  /** Gün (YYYY-MM-DD) → kazanılan XP */
  xp: Record<string, number>
  dailyGoal: number
}

export const langStore = createStore<LangState>('la.lang', { words: {}, xp: {}, dailyGoal: 50 })

const DAY = 24 * 60 * 60 * 1000
/** Kutuya göre bir sonraki tekrar aralığı */
const INTERVALS = [0, 1 * DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY]

export const wordKey = (courseId: string, en: string) => `${courseId}|${en.toLocaleLowerCase('en')}`

export function today(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function markSeen(key: string) {
  langStore.set((s) => (s.words[key] ? s : { ...s, words: { ...s.words, [key]: { box: 0, due: Date.now(), right: 0, wrong: 0 } } }))
}

export function recordWord(key: string, correct: boolean) {
  langStore.set((s) => {
    const w = s.words[key] ?? { box: 0, due: 0, right: 0, wrong: 0 }
    const box = correct ? Math.min(w.box + 1, 5) : 1
    const due = Date.now() + (correct ? INTERVALS[box] : 10 * 60 * 1000)
    return {
      ...s,
      words: { ...s.words, [key]: { box, due, right: w.right + (correct ? 1 : 0), wrong: w.wrong + (correct ? 0 : 1) } },
    }
  })
}

export function addXp(amount: number) {
  const d = today()
  langStore.set((s) => ({ ...s, xp: { ...s.xp, [d]: (s.xp[d] ?? 0) + amount } }))
}

export function setDailyGoal(goal: number) {
  langStore.set((s) => ({ ...s, dailyGoal: goal }))
}

/** Bugün veya dünden geriye kesintisiz XP kazanılan gün sayısı */
export function streak(xp: Record<string, number>) {
  const d = new Date()
  if (!xp[today(d)]) d.setDate(d.getDate() - 1)
  let n = 0
  while (xp[today(d)]) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** Kutu 3 ve üstü: kalıcı öğrenilmiş sayılır (en az 7 günlük aralığa ulaşmış) */
export const isLearned = (w?: WordState) => !!w && w.box >= 3
export const isDue = (w?: WordState, now = Date.now()) => !!w && w.box > 0 && w.due <= now
