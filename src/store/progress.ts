import type { ActivityKey, QuestionRef } from '../types'
import { createStore } from './storage'

export interface StudyEvent {
  /** ISO zaman */
  at: string
  courseId: string
  unitId?: string
  activity: ActivityKey | 'exam' | 'review' | 'lesson'
  correct: number
  total: number
}

interface ProgressState {
  events: StudyEvent[]
  /** Yanlış yapılan sorular → Hızlı Tekrar listesi */
  mistakes: Record<string, QuestionRef>
  /** Açılan etkinlikler: "kurs|ünite|etkinlik" */
  visited: Record<string, string>
}

export const progressStore = createStore<ProgressState>('la.progress', {
  events: [],
  mistakes: {},
  visited: {},
})

export const refKey = (r: QuestionRef) => `${r.courseId}|${r.unitId}|${r.kind}|${r.index}`

export function recordAnswer(ref: QuestionRef, correct: boolean) {
  progressStore.set((s) => {
    const mistakes = { ...s.mistakes }
    const k = refKey(ref)
    if (correct) delete mistakes[k]
    else mistakes[k] = ref
    return { ...s, mistakes }
  })
}

export function recordSession(e: Omit<StudyEvent, 'at'>) {
  if (e.total <= 0) return
  progressStore.set((s) => ({
    ...s,
    events: [...s.events, { ...e, at: new Date().toISOString() }].slice(-2000),
  }))
}

export function markVisited(courseId: string, unitId: string, activity: string) {
  progressStore.set((s) => ({
    ...s,
    visited: { ...s.visited, [`${courseId}|${unitId}|${activity}`]: new Date().toISOString() },
  }))
}

export function resetProgress() {
  progressStore.set({ events: [], mistakes: {}, visited: {} })
}

/** Haftanın başı (Pazartesi 00:00) */
export function startOfWeek(d = new Date()) {
  const x = new Date(d)
  const day = (x.getDay() + 6) % 7
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - day)
  return x
}
