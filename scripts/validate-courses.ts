// dersler/ klasöründeki ders dosyalarını kontrol eder: npm run dersleri-dogrula
// Node 22.18+ TypeScript dosyalarını doğrudan çalıştırır.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { normalizeCourse } from '../src/content/sanitize.ts'

const ACTIVITIES = [
  'reading', 'video', 'glossary', 'keyPoints', 'podcast', 'flashcards', 'causeEffect', 'metaphors',
  'dailyLife', 'fillBlanks', 'trueFalse', 'matching', 'shortAnswer', 'comparison', 'prosCons',
  'discussion', 'criticalThinking',
]

const dir = 'dersler'
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
let failed = false

for (const f of files) {
  const path = join(dir, f)
  try {
    const raw = JSON.parse(readFileSync(path, 'utf8'))
    const stats = { dropped: 0 }
    const course = normalizeCourse(raw, stats)
    console.log(`✓ ${path}: "${course.title}", ${course.units.length} ünite`)
    if (raw.id && raw.id !== course.id) console.log(`  ! id "${raw.id}" → "${course.id}" olarak kullanılacak (küçük harf, tireli olmalı)`)
    if (stats.dropped) console.log(`  ! ${stats.dropped} madde eksik/hatalı olduğu için atlanacak`)
    const empty: number[] = []
    for (const u of course.units) {
      if (u.lang) {
        // Dil ünitesi: etkinlikler kelime/cümlelerden türetilir; asıl içerik bunlardır
        if (u.lang.vocab.length < 6) console.log(`  ! Ünite ${u.number}: en az 6 kelime önerilir (${u.lang.vocab.length})`)
        if (u.lang.sentences.length < 4) console.log(`  ! Ünite ${u.number}: en az 4 cümle önerilir (${u.lang.sentences.length})`)
        continue
      }
      if (Object.keys(u.content).length === 0) { empty.push(u.number); continue }
      const missing = ACTIVITIES.filter((k) => !(k in u.content))
      if (missing.length) console.log(`  ! Ünite ${u.number} (${u.title}): eksik etkinlikler: ${missing.join(', ')}`)
    }
    if (empty.length) console.log(`  · ${empty.length} ünite henüz boş (${empty.join(', ')})`)
  } catch (e) {
    failed = true
    console.log(`✗ ${path}: ${(e as Error).message}`)
  }
}
if (!files.length) console.log('dersler/ klasöründe .json dosyası yok.')
process.exit(failed ? 1 : 0)
