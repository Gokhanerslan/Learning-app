// İçerik modeli. Elle yazılan dersler, içe aktarılan JSON dosyaları ve ileride
// PDF'ten otomatik üretilecek içerik aynı yapıyı kullanır (bkz. docs/ICERIK_FORMATI.md).

/** "all": vize dahil her sınavda sorulur. "final": vize hariç (final, bütünleme...). */
export type ExamScope = 'all' | 'final'

export interface Course {
  id: string
  title: string
  description?: string
  /** repo: depodaki dersler/ klasöründen gelir. imported: kullanıcının bu cihazda eklediği ders */
  source?: 'repo' | 'imported'
  /** Ders kodu, örn. BİL2007 */
  code?: string
  /** Dönem bilgisi, örn. "2. Sınıf · Güz (III. Yarıyıl)"; ders listesinde gruplama için */
  term?: string
  /** Dil dersiyse öğretilen dil (seslendirme için), örn. { code: 'en-US', name: 'İngilizce' } */
  language?: { code: string; name: string }
  units: Unit[]
}

export interface Unit {
  id: string
  number: number
  title: string
  examScope?: ExamScope
  /** Ünitenin kapsamı (konular, PDF'teki sayfa aralığı). Yapay zekâ talimatlarında kullanılır. */
  focus?: string
  content: UnitContent
  /** Dil dersi ünitesi: kelimeler, cümleler ve dilbilgisi notu (Dil Antrenmanı modu bunları kullanır) */
  lang?: LanguageUnit
}

export interface VocabItem {
  /** Öğrenilen dildeki kelime/ifade */
  en: string
  /** Türkçe karşılığı */
  tr: string
  /** Görsel ipucu (emoji) */
  emoji?: string
  /** Kabul edilen diğer yazımlar */
  alt?: string[]
  example?: string
  exampleTr?: string
}

export interface SentenceItem { en: string; tr: string }

export interface LanguageUnit {
  vocab: VocabItem[]
  sentences: SentenceItem[]
  /** Dilbilgisi notu (## başlık, - madde, `kod` biçiminde) */
  grammar?: string
}

export interface GlossaryItem { term: string; definition: string }
export interface PodcastLine { speaker: string; text: string }
export interface Flashcard { front: string; back: string }
export interface CauseEffect { cause: string; effect: string; explanation?: string }
export interface Metaphor { concept: string; metaphor: string; explanation: string }
export interface DailyLifeExample { concept: string; example: string }
export interface FillBlank {
  /** Boşluk "___" ile gösterilir */
  text: string
  answer: string
  options?: string[]
  explanation?: string
}
export interface TrueFalse { statement: string; answer: boolean; explanation?: string }
export interface MatchPair { left: string; right: string }
export interface ShortAnswer { question: string; answer: string }
export interface Comparison {
  title: string
  subjects: string[]
  rows: { criterion: string; values: string[] }[]
}
export interface ProsCons { topic: string; pros: string[]; cons: string[] }
export interface Discussion { question: string; points?: string[] }
export interface CriticalThinking { scenario: string; question: string; guidance?: string }

export interface UnitContent {
  /** url: PDF bağlantısı. text: okunabilir konu anlatımı (## başlık, - madde, ``` kod) */
  reading?: { url?: string; text?: string }
  video?: { url?: string; summary?: string }
  glossary?: GlossaryItem[]
  keyPoints?: string[]
  podcast?: { audioUrl?: string; script?: PodcastLine[] }
  flashcards?: Flashcard[]
  causeEffect?: CauseEffect[]
  metaphors?: Metaphor[]
  dailyLife?: DailyLifeExample[]
  fillBlanks?: FillBlank[]
  trueFalse?: TrueFalse[]
  matching?: MatchPair[]
  shortAnswer?: ShortAnswer[]
  comparison?: Comparison[]
  prosCons?: ProsCons[]
  discussion?: Discussion[]
  criticalThinking?: CriticalThinking[]
}

export type ActivityKey = keyof UnitContent

/** Sınav ve tekrar modlarında kullanılabilen soru türleri */
export type QuestionKind = 'trueFalse' | 'fillBlanks' | 'shortAnswer'

export interface QuestionRef {
  courseId: string
  unitId: string
  kind: QuestionKind
  index: number
}
