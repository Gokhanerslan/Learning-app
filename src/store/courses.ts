import { useMemo } from 'react'
import { sampleCourses } from '../data/sampleCourses'
import type { Course, Unit } from '../types'
import { createStore } from './storage'

const importedStore = createStore<{ courses: Course[] }>('la.courses', { courses: [] })

export function useCourses(): Course[] {
  const { courses } = importedStore.use()
  return useMemo(() => [...courses, ...sampleCourses], [courses])
}

export function useCourse(courseId?: string) {
  const courses = useCourses()
  return courses.find((c) => c.id === courseId)
}

export function findUnit(course: Course | undefined, unitId?: string): Unit | undefined {
  return course?.units.find((u) => u.id === unitId)
}

export function getAllCourses(): Course[] {
  return [...importedStore.get().courses, ...sampleCourses]
}

function slug(s: string) {
  return (
    s
      .toLocaleLowerCase('tr')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
      .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'ders'
  )
}

/** JSON'dan gelen dersi doğrular, eksik alanları tamamlar. Hata varsa açıklayıcı mesaj fırlatır. */
export function normalizeCourse(input: unknown): Course {
  if (!input || typeof input !== 'object') throw new Error('Dosya bir ders nesnesi içermiyor.')
  const c = input as Partial<Course>
  if (!c.title || typeof c.title !== 'string') throw new Error('Dersin "title" alanı eksik.')
  if (!Array.isArray(c.units) || c.units.length === 0)
    throw new Error('Dersin en az bir ünitesi ("units") olmalı.')
  const units: Unit[] = c.units.map((u, i) => {
    if (!u || typeof u !== 'object') throw new Error(`${i + 1}. ünite geçersiz.`)
    const number = typeof u.number === 'number' ? u.number : i + 1
    return {
      id: u.id ? String(u.id) : `u${number}`,
      number,
      title: u.title ? String(u.title) : `Ünite ${number}`,
      examScope: u.examScope === 'final' ? 'final' : 'all',
      content: u.content && typeof u.content === 'object' ? u.content : {},
    }
  })
  return {
    id: c.id ? String(c.id) : slug(c.title),
    title: c.title,
    description: c.description,
    source: 'imported',
    units,
  }
}

export function saveImportedCourse(course: Course) {
  importedStore.set((s) => ({
    courses: [course, ...s.courses.filter((c) => c.id !== course.id)],
  }))
}

export function deleteImportedCourse(id: string) {
  importedStore.set((s) => ({ courses: s.courses.filter((c) => c.id !== id) }))
}

export function isBuiltin(id: string) {
  return sampleCourses.some((c) => c.id === id)
}

/** "Vize: Ünite 1–7 · Diğerleri: 1–14" gibi kısa sınav kapsamı metni */
export function examScopeLabel(course: Course) {
  const nums = (f: (u: Unit) => boolean) => course.units.filter(f).map((u) => u.number)
  const range = (n: number[]) =>
    n.length === 0 ? '—' : n.length === 1 ? `${n[0]}` : `${Math.min(...n)}–${Math.max(...n)}`
  const midterm = nums((u) => u.examScope !== 'final')
  const all = nums(() => true)
  if (midterm.length === all.length) return `Tüm sınavlar: Ünite ${range(all)}`
  return `Vize: Ünite ${range(midterm)} · Diğerleri: ${range(all)}`
}

export function findCourseById(id: string): Course | undefined {
  return getAllCourses().find((c) => c.id === id)
}
