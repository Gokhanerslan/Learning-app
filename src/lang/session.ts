import type { Course, SentenceItem, Unit, VocabItem } from '../types'
import { shuffle } from '../util'
import { isDue, langStore, wordKey, type WordState } from './store'

export type Exercise =
  | { id: string; type: 'intro'; word: VocabItem }
  /** en-tr: İngilizce gösterilir, Türkçe seçilir. tr-en: tersi. picture: emoji gösterilir. listen: yalnızca ses. */
  | { id: string; type: 'choose'; mode: 'en-tr' | 'tr-en' | 'picture' | 'listen'; word: VocabItem; options: string[] }
  | { id: string; type: 'type'; word: VocabItem }
  /** listen: Türkçe yerine cümle seslendirilir */
  | { id: string; type: 'build'; sentence: SentenceItem; listen: boolean; tiles: string[] }
  | { id: string; type: 'pairs'; words: VocabItem[] }
  | { id: string; type: 'speak'; sentence: SentenceItem }

export interface Capabilities { tts: boolean; mic: boolean }

let seq = 0
const id = () => `ex${++seq}`

/** Cümleyi kelime kartlarına böler (sondaki noktalama atılır) */
export const tokenize = (s: string) => s.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean)

const allVocab = (course: Course) => course.units.flatMap((u) => u.lang?.vocab ?? [])

function chooseOptions(word: VocabItem, pool: VocabItem[], field: 'en' | 'tr') {
  const answer = word[field]
  // Doğru cevapla karışabilecek çeldiricileri dışarıda bırak: aynı kelime, aynı anlam, aynı emoji
  const others = shuffle(pool.filter((v) =>
    v[field] !== answer && v.en.toLowerCase() !== word.en.toLowerCase() && v.tr !== word.tr &&
    !(word.emoji && v.emoji === word.emoji)))
  const opts = [answer]
  for (const o of others) {
    if (opts.length >= 4) break
    if (!opts.includes(o[field])) opts.push(o[field])
  }
  return shuffle(opts)
}

function chooseEx(word: VocabItem, pool: VocabItem[], mode: 'en-tr' | 'tr-en' | 'picture' | 'listen'): Exercise {
  return { id: id(), type: 'choose', mode, word, options: chooseOptions(word, pool, mode === 'en-tr' ? 'tr' : 'en') }
}

function buildEx(sentence: SentenceItem, listen: boolean, pool: VocabItem[]): Exercise {
  const tokens = tokenize(sentence.en)
  const lower = new Set(tokens.map((t) => t.toLowerCase()))
  const distractors = shuffle(pool.map((v) => v.en).filter((w) => !w.includes(' ') && !lower.has(w.toLowerCase()))).slice(0, 2)
  return { id: id(), type: 'build', sentence, listen, tiles: shuffle([...tokens, ...distractors]) }
}

/** Kelime için tanıtım dışında rastgele bir alıştırma türü seçer */
function practiceEx(word: VocabItem, pool: VocabItem[], caps: Capabilities, prefer?: 'easy'): Exercise {
  const modes: ('en-tr' | 'tr-en' | 'picture' | 'listen' | 'type')[] =
    prefer === 'easy' ? ['en-tr', 'tr-en'] : ['en-tr', 'tr-en', 'type']
  if (word.emoji) modes.push('picture')
  if (caps.tts && prefer !== 'easy') modes.push('listen')
  const m = modes[Math.floor(Math.random() * modes.length)]
  return m === 'type' ? { id: id(), type: 'type', word } : chooseEx(word, pool, m)
}

function sentencesFor(words: VocabItem[], sentences: SentenceItem[], count: number) {
  const hits = sentences.filter((s) => words.some((w) => s.en.toLowerCase().includes(w.en.toLowerCase())))
  const rest = sentences.filter((s) => !hits.includes(s))
  return [...shuffle(hits), ...shuffle(rest)].slice(0, count)
}

/** Bir ünite dersi: en fazla 4 yeni kelime + tekrar zamanı gelen / zayıf kelimeler + cümleler */
export function buildUnitLesson(course: Course, unit: Unit, caps: Capabilities): Exercise[] {
  const lang = unit.lang
  if (!lang) return []
  const { words: states } = langStore.get()
  const st = (v: VocabItem) => states[wordKey(course.id, v.en)]
  const pool = allVocab(course)

  const fresh = lang.vocab.filter((v) => !st(v)).slice(0, 4)
  const known = lang.vocab.filter((v) => st(v))
  const score = (w?: WordState) => (isDue(w) ? -1000 : 0) + (w?.box ?? 0) * 10 - (w?.wrong ?? 0)
  const review = known.sort((a, b) => score(st(a)) - score(st(b))).slice(0, fresh.length ? 4 : 7)

  const head: Exercise[] = []
  const mixed: Exercise[] = []
  for (const w of fresh) {
    head.push({ id: id(), type: 'intro', word: w })
    head.push(practiceEx(w, pool, caps, 'easy'))
    mixed.push(practiceEx(w, pool, caps))
  }
  for (const w of review) mixed.push(practiceEx(w, pool, caps))

  const practiced = [...fresh, ...review]
  const sents = sentencesFor(practiced, lang.sentences, 3)
  sents.forEach((s, i) => mixed.push(buildEx(s, caps.tts && i === 2, pool)))
  const pairWords = shuffle(practiced.length >= 4 ? practiced : lang.vocab).slice(0, 5)
  if (pairWords.length >= 3) mixed.push({ id: id(), type: 'pairs', words: pairWords })
  if (caps.mic && sents[0]) mixed.push({ id: id(), type: 'speak', sentence: sents[0] })

  return [...head, ...shuffle(mixed)]
}

/** Dersin tamamından aralıklı tekrar oturumu: zamanı gelen kelimeler, yoksa en zayıflar */
export function buildReview(course: Course, caps: Capabilities): Exercise[] {
  const { words: states } = langStore.get()
  const pool = allVocab(course)
  const seen = pool.filter((v) => states[wordKey(course.id, v.en)])
  if (seen.length === 0) return []
  const now = Date.now()
  const due = seen
    .filter((v) => isDue(states[wordKey(course.id, v.en)], now))
    .sort((a, b) => states[wordKey(course.id, a.en)].due - states[wordKey(course.id, b.en)].due)
  const chosen = (due.length ? due : [...seen].sort((a, b) => {
    const x = states[wordKey(course.id, a.en)], y = states[wordKey(course.id, b.en)]
    return x.box - y.box || y.wrong - x.wrong
  })).slice(0, 10)

  const exs: Exercise[] = chosen.map((w) => practiceEx(w, pool, caps))
  const sentences = course.units.flatMap((u) => u.lang?.sentences ?? [])
  sentencesFor(chosen, sentences, 2).forEach((s) => exs.push(buildEx(s, false, pool)))
  if (chosen.length >= 4) exs.push({ id: id(), type: 'pairs', words: shuffle(chosen).slice(0, 5) })
  return shuffle(exs)
}

/** Tekrar zamanı gelmiş kelime sayısı */
export function dueCount(course: Course, states = langStore.get().words) {
  const now = Date.now()
  return allVocab(course).filter((v) => isDue(states[wordKey(course.id, v.en)], now)).length
}

/** Ünitedeki kelimelerin kaçı görüldü / öğrenildi */
export function unitProgress(course: Course, unit: Unit, states = langStore.get().words) {
  const vocab = unit.lang?.vocab ?? []
  const s = vocab.map((v) => states[wordKey(course.id, v.en)])
  return { total: vocab.length, seen: s.filter(Boolean).length, learned: s.filter((w) => w && w.box >= 3).length }
}
