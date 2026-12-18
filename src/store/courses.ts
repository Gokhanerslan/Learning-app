import { useMemo } from 'react'
import { deriveLanguageContent, normalizeCourse } from '../content/sanitize'
import type { Course, LanguageUnit, Unit, UnitContent } from '../types'
import { createStore } from './storage'

/**
 * Depodaki dersler/ klasöründeki tüm .json dosyaları derleme sırasında uygulamaya gömülür.
 * Claude Code ile (veya elle) yeni bir ders dosyası eklemek için o klasöre koymanız yeterli.
 */
const repoFiles = import.meta.glob('/dersler/*.json', { eager: true, import: 'default' })
const repoCourses: Course[] = Object.entries(repoFiles)
  .flatMap(([path, data]) => {
    try {
      return [{ ...normalizeCourse(data), source: 'repo' as const }]
    } catch (e) {
      console.error(`${path} okunamadı:`, e)
      return []
    }
  })
  .sort((a, b) => a.title.localeCompare(b.title, 'tr'))

/** Bu cihazda eklenen/değiştirilen dersler. Aynı kimlikli bir depo dersinin yerine geçer. */
const importedStore = createStore<{ courses: Course[] }>('la.courses', { courses: [] })

function merge(imported: Course[]): Course[] {
  const ids = new Set(imported.map((c) => c.id))
  return [...imported, ...repoCourses.filter((c) => !ids.has(c.id))]
}

export function useCourses(): Course[] {
  const { courses } = importedStore.use()
  return useMemo(() => merge(courses), [courses])
}

export function useCourse(courseId?: string) {
  return useCourses().find((c) => c.id === courseId)
}

export function findUnit(course: Course | undefined, unitId?: string): Unit | undefined {
  return course?.units.find((u) => u.id === unitId)
}

export function getAllCourses(): Course[] {
  return merge(importedStore.get().courses)
}

export function findCourseById(id: string): Course | undefined {
  return getAllCourses().find((c) => c.id === id)
}

export function saveImportedCourse(course: Course) {
  const c: Course = { ...course, source: 'imported' }
  importedStore.set((s) => ({ courses: [c, ...s.courses.filter((x) => x.id !== c.id)] }))
}

/** Bir ünitenin içeriğini günceller (mevcut alanların üzerine yazar, diğerlerini korur). */
export function mergeUnitContent(courseId: string, unitId: string, content: UnitContent) {
  const course = findCourseById(courseId)
  if (!course) return
  saveImportedCourse({
    ...course,
    units: course.units.map((u) => (u.id === unitId ? { ...u, content: { ...u.content, ...content } } : u)),
  })
}

/** Bir ünitenin dil içeriğini kaydeder ve etkinlikleri (sözlük, kartlar...) yeniden türetir. */
export function setUnitLanguage(courseId: string, unitId: string, lang: LanguageUnit, language?: Course['language']) {
  const course = findCourseById(courseId)
  if (!course) return
  saveImportedCourse({
    ...course,
    language: course.language ?? language ?? { code: 'en-US', name: 'İngilizce' },
    units: course.units.map((u) => (u.id === unitId ? { ...u, lang, content: deriveLanguageContent(lang, u.content) } : u)),
  })
}

export function deleteImportedCourse(id: string) {
  importedStore.set((s) => ({ courses: s.courses.filter((c) => c.id !== id) }))
}

export const isRepoCourse = (id: string) => repoCourses.some((c) => c.id === id)

/** "Vize: Ünite 1–7 · Diğerleri: 1–14" gibi kısa sınav kapsamı metni */
export function examScopeLabel(course: Course) {
  const nums = (f: (u: Unit) => boolean) => course.units.filter(f).map((u) => u.number)
  const range = (n: number[]) =>
    n.length === 0 ? '—' : n.length === 1 ? `${n[0]}` : `${Math.min(...n)}–${Math.max(...n)}`
  const midterm = nums((u) => u.examScope !== 'final')
  const all = nums(() => true)
  if (midterm.length === all.length) return `Tüm sınavlar: Ünite ${range(all)}`
  if (midterm.length === 0) return `Vize hariç sınavlar: Ünite ${range(all)}`
  return `Vize: Ünite ${range(midterm)} · Diğerleri: ${range(all)}`
}

/** Ünitede çalışılabilir içerik var mı? */
export const unitReady = (u: Unit) => Object.keys(u.content).length > 0 || !!u.lang

export const readyUnitCount = (c: Course) => c.units.filter(unitReady).length

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8 }
/** "(III. Yarıyıl)" → 3; dönemsiz dersler en sona */
export function termOrder(term?: string) {
  const m = term?.match(/\((I{1,3}|IV|V|VI{0,3})\.\s*Yarıyıl\)/)
  return m ? ROMAN[m[1]] : 99
}
