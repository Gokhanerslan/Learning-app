import {
  ArrowRight, ArrowRightLeft, BookOpen, BookOpenText, BrainCog, CircleCheck, CirclePlay,
  Columns2, Equal, GalleryVerticalEnd, Headphones, Lightbulb, MessagesSquare, Pencil, PenLine,
  Pin, Scale, type LucideIcon,
} from 'lucide-react'
import type { ActivityKey, UnitContent } from '../types'

export interface ActivityMeta {
  key: ActivityKey
  title: string
  icon: LucideIcon
  section: string
}

export const SECTIONS = [
  'Genel',
  'Multimedya',
  'Alıştırma ve uygulama',
  'Değerlendirme',
  'Yansıtıcı etkinlikler',
] as const

export const ACTIVITIES: ActivityMeta[] = [
  { key: 'reading', title: 'İçerik (PDF)', icon: BookOpenText, section: 'Genel' },
  { key: 'video', title: 'Özet Video', icon: CirclePlay, section: 'Multimedya' },
  { key: 'glossary', title: 'Kavram Sözlüğü', icon: BookOpen, section: 'Multimedya' },
  { key: 'keyPoints', title: 'Temel Noktalar', icon: Pin, section: 'Multimedya' },
  { key: 'podcast', title: 'Podcast', icon: Headphones, section: 'Multimedya' },
  { key: 'flashcards', title: 'Hafıza Kartları', icon: GalleryVerticalEnd, section: 'Alıştırma ve uygulama' },
  { key: 'causeEffect', title: 'Sebep-Sonuç', icon: ArrowRight, section: 'Alıştırma ve uygulama' },
  { key: 'metaphors', title: 'Metaforlar', icon: Pencil, section: 'Alıştırma ve uygulama' },
  { key: 'dailyLife', title: 'Günlük Hayat Örnekleri', icon: Lightbulb, section: 'Alıştırma ve uygulama' },
  { key: 'fillBlanks', title: 'Boşluk Doldurma', icon: PenLine, section: 'Değerlendirme' },
  { key: 'trueFalse', title: 'Doğru / Yanlış', icon: CircleCheck, section: 'Değerlendirme' },
  { key: 'matching', title: 'Eşleştirme', icon: ArrowRightLeft, section: 'Değerlendirme' },
  { key: 'shortAnswer', title: 'Kısa Cevap', icon: Equal, section: 'Değerlendirme' },
  { key: 'comparison', title: 'Karşılaştırma', icon: Columns2, section: 'Yansıtıcı etkinlikler' },
  { key: 'prosCons', title: 'Artılar ve Eksiler', icon: Scale, section: 'Yansıtıcı etkinlikler' },
  { key: 'discussion', title: 'Tartışma Soruları', icon: MessagesSquare, section: 'Yansıtıcı etkinlikler' },
  { key: 'criticalThinking', title: 'Eleştirel Düşünme', icon: BrainCog, section: 'Yansıtıcı etkinlikler' },
]

export const activityMeta = (key: string) => ACTIVITIES.find((a) => a.key === key)

/** Ünitede içeriği gerçekten olan etkinlikler */
export function hasContent(content: UnitContent, key: ActivityKey): boolean {
  const v = content[key]
  if (!v) return false
  if (Array.isArray(v)) return v.length > 0
  return Object.values(v).some((x) => (Array.isArray(x) ? x.length > 0 : Boolean(x)))
}
