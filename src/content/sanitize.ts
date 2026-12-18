// Farklı yapay zekâlardan (Claude, ChatGPT, Gemini...) veya elle yazılmış dosyalardan gelen
// içeriği uygulamanın formatına getirir. Yalnızca "import type" kullanır; böylece Node ile
// doğrudan çalıştırılabilir (scripts/validate-courses.ts).
import type { Course, ExamScope, LanguageUnit, Unit, UnitContent } from '../types'

type Any = Record<string, unknown>

/** Metin içinden JSON nesnesini çıkarır: ```json çitleri, öndeki/arkadaki açıklamalar, sondaki virgüller */
export function extractJson(text: string): unknown {
  let t = text.trim().replace(/^\uFEFF/, '')
  const fence = t.match(/```(?:json|JSON)?\s*([\s\S]*?)```/)
  if (fence && fence[1].includes('{')) t = fence[1]
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start === -1) throw new Error('Yapıştırılan metinde JSON bulunamadı. Yapay zekânın cevabının tamamını kopyalayın.')
  if (end < start) throw new Error(truncatedMsg)
  const candidate = t.slice(start, end + 1)
  try {
    return JSON.parse(candidate)
  } catch {
    const fixed = candidate
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/,\s*([}\]])/g, '$1')
    try {
      return JSON.parse(fixed)
    } catch (e) {
      if (!balanced(candidate)) throw new Error(truncatedMsg)
      throw new Error('JSON okunamadı: ' + (e as Error).message)
    }
  }
}

const truncatedMsg =
  'Cevap yarıda kesilmiş görünüyor. Yapay zekâdan bu üniteyi iki parça hâlinde isteyin ("1. kısım" ve "2. kısım" talimatları).'

function balanced(s: string) {
  let depth = 0
  let inStr = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (inStr) {
      if (c === '\\') i++
      else if (c === '"') inStr = false
    } else if (c === '"') inStr = true
    else if (c === '{' || c === '[') depth++
    else if (c === '}' || c === ']') depth--
  }
  return depth === 0 && !inStr
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '')
const isObj = (v: unknown): v is Any => !!v && typeof v === 'object' && !Array.isArray(v)

function bool(v: unknown): boolean | null {
  if (typeof v === 'boolean') return v
  const s = str(v).toLocaleLowerCase('tr')
  if (['true', 'doğru', 'dogru', 'd', 'evet', '1'].includes(s)) return true
  if (['false', 'yanlış', 'yanlis', 'y', 'hayır', 'hayir', '0'].includes(s)) return false
  return null
}

const strList = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : [])

/** Bir dizideki her öğeyi dönüştürür; geçersiz olanları atar ve sayar */
function list<T>(v: unknown, f: (x: Any) => T | null, stats: Stats): T[] | undefined {
  if (!Array.isArray(v)) return undefined
  const out: T[] = []
  for (const x of v) {
    const r = isObj(x) ? f(x) : null
    if (r) out.push(r)
    else stats.dropped++
  }
  return out.length ? out : undefined
}

export interface Stats { dropped: number }

/** Ünite içeriğini temizler. Bilinmeyen alanlar yok sayılır, eksik alanlar boş kalır. */
export function sanitizeContent(input: unknown, stats: Stats = { dropped: 0 }): UnitContent {
  if (!isObj(input)) return {}
  const c = input
  const out: UnitContent = {}

  if (isObj(c.reading) || typeof c.reading === 'string') {
    const r = typeof c.reading === 'string' ? { text: c.reading } : (c.reading as Any)
    const text = str(r.text)
    const url = str(r.url)
    if (text || url) out.reading = { ...(text && { text }), ...(url && { url }) }
  }
  if (isObj(c.video) || typeof c.video === 'string') {
    const v = typeof c.video === 'string' ? { summary: c.video } : (c.video as Any)
    const summary = str(v.summary)
    const url = str(v.url)
    if (summary || url) out.video = { ...(summary && { summary }), ...(url && { url }) }
  }
  out.glossary = list(c.glossary, (x) => {
    const term = str(x.term), definition = str(x.definition)
    return term && definition ? { term, definition } : null
  }, stats)
  const kp = strList(c.keyPoints)
  if (kp.length) out.keyPoints = kp
  if (isObj(c.podcast)) {
    const script = list(c.podcast.script, (x) => {
      const speaker = str(x.speaker) || 'Anlatıcı', text = str(x.text)
      return text ? { speaker, text } : null
    }, stats)
    const audioUrl = str(c.podcast.audioUrl)
    if (script || audioUrl) out.podcast = { ...(script && { script }), ...(audioUrl && { audioUrl }) }
  }
  out.flashcards = list(c.flashcards, (x) => {
    const front = str(x.front), back = str(x.back)
    return front && back ? { front, back } : null
  }, stats)
  out.causeEffect = list(c.causeEffect, (x) => {
    const cause = str(x.cause), effect = str(x.effect), explanation = str(x.explanation)
    return cause && effect ? { cause, effect, ...(explanation && { explanation }) } : null
  }, stats)
  out.metaphors = list(c.metaphors, (x) => {
    const concept = str(x.concept), metaphor = str(x.metaphor), explanation = str(x.explanation)
    return concept && metaphor ? { concept, metaphor, explanation } : null
  }, stats)
  out.dailyLife = list(c.dailyLife, (x) => {
    const concept = str(x.concept), example = str(x.example)
    return concept && example ? { concept, example } : null
  }, stats)
  out.fillBlanks = list(c.fillBlanks, (x) => {
    let text = str(x.text).replace(/_{2,}|\.{4,}|…{2,}/g, '___')
    const answer = str(x.answer)
    if (!text || !answer) return null
    if (!text.includes('___')) {
      if (!text.includes(answer)) return null
      text = text.replace(answer, '___')
    }
    let options = strList(x.options)
    if (options.length && !options.includes(answer)) options = [answer, ...options.slice(0, 3)]
    const explanation = str(x.explanation)
    return { text, answer, ...(options.length > 1 && { options }), ...(explanation && { explanation }) }
  }, stats)
  out.trueFalse = list(c.trueFalse, (x) => {
    const statement = str(x.statement), answer = bool(x.answer), explanation = str(x.explanation)
    return statement && answer !== null ? { statement, answer, ...(explanation && { explanation }) } : null
  }, stats)
  const matching = list(c.matching, (x) => {
    const left = str(x.left), right = str(x.right)
    return left && right ? { left, right } : null
  }, stats)
  if (matching && matching.length >= 2) out.matching = matching
  out.shortAnswer = list(c.shortAnswer, (x) => {
    const question = str(x.question), answer = str(x.answer)
    return question && answer ? { question, answer } : null
  }, stats)
  out.comparison = list(c.comparison, (x) => {
    const title = str(x.title), subjects = strList(x.subjects)
    if (!title || subjects.length < 2 || !Array.isArray(x.rows)) return null
    const rows = (x.rows as unknown[]).filter(isObj).map((r) => {
      const values = Array.isArray(r.values) ? r.values.map(str) : []
      while (values.length < subjects.length) values.push('—')
      return { criterion: str(r.criterion), values: values.slice(0, subjects.length) }
    }).filter((r) => r.criterion)
    return rows.length ? { title, subjects, rows } : null
  }, stats)
  out.prosCons = list(c.prosCons, (x) => {
    const topic = str(x.topic), pros = strList(x.pros), cons = strList(x.cons)
    return topic && (pros.length || cons.length) ? { topic, pros, cons } : null
  }, stats)
  out.discussion = list(c.discussion, (x) => {
    const question = str(x.question), points = strList(x.points)
    return question ? { question, ...(points.length && { points }) } : null
  }, stats)
  out.criticalThinking = list(c.criticalThinking, (x) => {
    const scenario = str(x.scenario), question = str(x.question), guidance = str(x.guidance)
    return scenario && question ? { scenario, question, ...(guidance && { guidance }) } : null
  }, stats)

  for (const k of Object.keys(out) as (keyof UnitContent)[]) if (out[k] === undefined) delete out[k]
  return out
}

/** Yapıştırılan bir ünite cevabındaki içerik nesnesini bulur: {content:{...}}, {units:[{content}]} veya doğrudan içerik */
export function findUnitContent(data: unknown): unknown {
  if (!isObj(data)) return data
  if (isObj(data.content)) return data.content
  if (Array.isArray(data.units) && data.units.length === 1 && isObj(data.units[0]) && isObj(data.units[0].content))
    return data.units[0].content
  return data
}

function slug(s: string) {
  return (
    s.toLocaleLowerCase('tr')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
      .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'ders'
  )
}

/** Dil ünitesini temizler: kelimeler (en, tr zorunlu), cümleler ve dilbilgisi notu */
export function sanitizeLanguageUnit(input: unknown, stats: Stats = { dropped: 0 }): LanguageUnit | undefined {
  if (!isObj(input)) return undefined
  const vocab = list(input.vocab, (x) => {
    const en = str(x.en), tr = str(x.tr)
    if (!en || !tr) return null
    const emoji = str(x.emoji), example = str(x.example), exampleTr = str(x.exampleTr), alt = strList(x.alt)
    return { en, tr, ...(emoji && { emoji }), ...(alt.length && { alt }), ...(example && { example }), ...(exampleTr && { exampleTr }) }
  }, stats) ?? []
  const sentences = list(input.sentences, (x) => {
    const en = str(x.en), tr = str(x.tr)
    return en && tr ? { en, tr } : null
  }, stats) ?? []
  const grammar = str(input.grammar)
  if (!vocab.length && !sentences.length && !grammar) return undefined
  return { vocab, sentences, ...(grammar && { grammar }) }
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Dil ünitesinin kelime ve cümlelerinden standart etkinlikleri üretir (yalnızca içerikte o alan yoksa):
 * konu anlatımı, kavram sözlüğü, hafıza kartları, eşleştirme ve boşluk doldurma.
 */
export function deriveLanguageContent(lang: LanguageUnit, content: UnitContent): UnitContent {
  const out: UnitContent = { ...content }
  const { vocab, sentences, grammar } = lang
  if (!out.reading && (grammar || vocab.length)) {
    const words = vocab.map((v) => `- ${v.emoji ? v.emoji + ' ' : ''}**${v.en}** — ${v.tr}${v.example ? ` · ${v.example}` : ''}`)
    out.reading = { text: [grammar ?? '', vocab.length ? '## Kelimeler\n' + words.join('\n') : ''].filter(Boolean).join('\n\n') }
  }
  if (!out.glossary && vocab.length)
    out.glossary = vocab.map((v) => ({ term: v.en, definition: v.tr + (v.example ? ` — ${v.example}${v.exampleTr ? ` (${v.exampleTr})` : ''}` : '') }))
  if (!out.flashcards && vocab.length)
    out.flashcards = vocab.map((v) => ({ front: `${v.emoji ? v.emoji + ' ' : ''}${v.en}`, back: v.tr + (v.example ? `\n${v.example}` : '') }))
  if (!out.matching && vocab.length >= 2) {
    const seenL = new Set<string>(), seenR = new Set<string>()
    out.matching = vocab.filter((v) => !seenL.has(v.en) && !seenR.has(v.tr) && seenL.add(v.en) && seenR.add(v.tr))
      .slice(0, 8).map((v) => ({ left: v.en, right: v.tr }))
  }
  if (!out.fillBlanks && sentences.length && vocab.length >= 4) {
    const fills: NonNullable<UnitContent['fillBlanks']> = []
    for (const s of sentences) {
      const hit = vocab.find((v) => !v.en.includes(' ') && new RegExp(`\\b${escapeRe(v.en)}\\b`, 'i').test(s.en))
      if (!hit) continue
      const others = vocab.filter((v) => v.en !== hit.en && !v.en.includes(' ')).map((v) => v.en)
      const opts = [hit.en, ...others.sort(() => 0.5 - Math.random()).slice(0, 3)]
      if (opts.length < 2) continue
      fills.push({
        // Türkçesi de verilir ki boşluğa birden çok seçenek uymasın
        text: `${s.en.replace(new RegExp(`\\b${escapeRe(hit.en)}\\b`, 'i'), '___')} (${s.tr})`,
        answer: hit.en,
        options: opts,
      })
    }
    if (fills.length) out.fillBlanks = fills
  }
  return out
}

/** Ders JSON'unu doğrular ve temizler. Ders kullanılamayacak durumdaysa açıklayıcı hata fırlatır. */
export function normalizeCourse(input: unknown, stats: Stats = { dropped: 0 }): Course {
  if (!isObj(input)) throw new Error('Dosya bir ders nesnesi içermiyor.')
  const title = str(input.title)
  if (!title) throw new Error('Dersin "title" (ders adı) alanı eksik.')
  if (!Array.isArray(input.units) || input.units.length === 0)
    throw new Error('Dersin en az bir ünitesi ("units") olmalı.')
  const units: Unit[] = input.units.map((u: unknown, i: number) => {
    if (!isObj(u)) throw new Error(`${i + 1}. ünite geçersiz.`)
    const number = typeof u.number === 'number' ? u.number : Number(u.number) || i + 1
    const focus = str(u.focus)
    const lang = sanitizeLanguageUnit(u.lang, stats)
    const content = sanitizeContent(u.content, stats)
    return {
      id: str(u.id) || `u${number}`,
      number,
      title: str(u.title) || `Ünite ${number}`,
      examScope: (u.examScope === 'final' ? 'final' : 'all') as ExamScope,
      ...(focus && { focus }),
      content: lang ? deriveLanguageContent(lang, content) : content,
      ...(lang && { lang }),
    }
  })
  const ids = new Set<string>()
  for (const u of units) {
    if (ids.has(u.id)) u.id = `u${u.number}-${ids.size}`
    ids.add(u.id)
  }
  const language = isObj(input.language) && str(input.language.code)
    ? { code: str(input.language.code), name: str(input.language.name) || str(input.language.code) }
    : undefined
  return {
    id: slug(str(input.id) || title),
    title,
    ...(str(input.description) && { description: str(input.description) }),
    ...(str(input.code) && { code: str(input.code) }),
    ...(str(input.term) && { term: str(input.term) }),
    ...(language && { language }),
    units,
  }
}
