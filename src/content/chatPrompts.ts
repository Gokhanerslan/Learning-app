// Herhangi bir yapay zekâ sohbetine (Claude, ChatGPT, Gemini...) veya Claude Code'a verilecek
// talimatlar. Cevaplar src/content/sanitize.ts ile okunur.
import type { Course } from '../types'

const RULES = `Kurallar:
- Dil Türkçe. Teknik terimlerin İngilizcesini ilk geçtiği yerde parantez içinde ver, örn. "değişken (variable)".
- Bilgiler ekteki PDF'e dayansın; PDF'te olmayan bir bilgiyi gerçekmiş gibi ekleme. Anlatımı kolaylaştıran örnek ve benzetmeler serbest.
- Ezberden çok anlamayı hedefle: neden-sonuç ilişkileri, kavram farkları, pratikte nerede kullanıldığı.
- Programlama/otomasyon gibi uygulamalı konularda kısa ve doğru kod örnekleri ver (metin içinde \`\`\` blokları ile).
- Sorular net olsun; çeldiriciler mantıklı ama açıkça yanlış, doğru cevap tartışmasız olsun.
- Cevabın YALNIZCA geçerli bir JSON nesnesi olsun (istersen \`\`\`json bloğu içinde). JSON dışında açıklama yazma.`

/** Etkinlik alanları: örnek yapı + hedef sayı. İki kısma bölünebilir (uzun cevaplar kesilmesin diye). */
const FIELDS = {
  reading: ['{ "text": "## Başlık\\nKonu anlatımı. Paragraflar, - maddeler, `kod`, **kalın** ve ``` kod blokları kullanılabilir." }', 'PDF\'teki ilgili bölümü atlamadan, daha anlaşılır anlatan konu anlatımı'],
  video: ['{ "summary": "..." }', 'konuyu 1-2 dakikada anlatan sözlü özet (video seslendirme metni gibi)'],
  glossary: ['[{ "term": "Kavram", "definition": "Tanım" }]', '8-12 kavram'],
  keyPoints: ['["Temel nokta"]', '6-10 madde'],
  podcast: ['{ "script": [{ "speaker": "Ayşe", "text": "..." }, { "speaker": "Mert", "text": "..." }] }', 'Ayşe ve Mert\'in konuyu sohbetle anlattığı 10-16 replik; sesli okunacağı için kod sembollerini sözle anlat'],
  flashcards: ['[{ "front": "Soru/kavram", "back": "Cevap" }]', '10-15 kart'],
  causeEffect: ['[{ "cause": "Sebep", "effect": "Sonuç", "explanation": "Neden?" }]', '4-6'],
  metaphors: ['[{ "concept": "Kavram", "metaphor": "Benzetme", "explanation": "Açıklama" }]', '3-5'],
  dailyLife: ['[{ "concept": "Kavram", "example": "Günlük hayattan örnek" }]', '4-6'],
  fillBlanks: ['[{ "text": "Boşluk ___ ile gösterilir.", "answer": "doğru cevap", "options": ["doğru cevap", "çeldirici", "çeldirici", "çeldirici"], "explanation": "Kısa açıklama" }]', '8-10; her cümlede tam bir "___", 4 seçenek, cevap seçeneklerden biriyle birebir aynı'],
  trueFalse: ['[{ "statement": "İfade", "answer": true, "explanation": "Neden?" }]', '10-12; doğru ve yanlış yaklaşık eşit; answer true/false'],
  matching: ['[{ "left": "Kavram", "right": "Karşılığı" }]', '6-8 çift'],
  shortAnswer: ['[{ "question": "Soru", "answer": "Örnek cevap" }]', '5-6'],
  comparison: ['[{ "title": "X ve Y", "subjects": ["X", "Y"], "rows": [{ "criterion": "Ölçüt", "values": ["X için", "Y için"] }] }]', '1-2 tablo'],
  prosCons: ['[{ "topic": "Konu", "pros": ["Artı"], "cons": ["Eksi"] }]', '1-2'],
  discussion: ['[{ "question": "Tartışma sorusu", "points": ["Değinilebilecek nokta"] }]', '3-4'],
  criticalThinking: ['[{ "scenario": "Gerçekçi durum", "question": "Ne yapardınız, neden?", "guidance": "İyi bir cevapta olması gerekenler" }]', '2-3 senaryo'],
} as const

type FieldKey = keyof typeof FIELDS
const PART_1: FieldKey[] = ['reading', 'video', 'glossary', 'keyPoints', 'podcast', 'flashcards', 'causeEffect', 'metaphors', 'dailyLife']
const PART_2: FieldKey[] = ['fillBlanks', 'trueFalse', 'matching', 'shortAnswer', 'comparison', 'prosCons', 'discussion', 'criticalThinking']
export type UnitPart = 'all' | 'part1' | 'part2'

function contentSpec(keys: FieldKey[]) {
  const shape = '{\n' + keys.map((k) => `  "${k}": ${FIELDS[k][0]}`).join(',\n') + '\n}'
  const targets = keys.map((k) => `- ${k}: ${FIELDS[k][1]}`).join('\n')
  return `JSON yapısı:\n${shape}\n\nHedefler:\n${targets}`
}

const OUTLINE_SHAPE = `{
  "id": "kisa-ders-kimligi",
  "title": "Ders adı",
  "description": "Dersin 1-2 cümlelik tanımı",
  "units": [
    { "number": 1, "title": "Ünite başlığı", "examScope": "all", "focus": "Kapsadığı konular ve PDF'teki yeri (bölüm / sayfa aralığı)" }
  ]
}`

const note = (extra: string) => (extra.trim() ? `\nNotum: ${extra.trim()}\n` : '')

/** 1. adım: ünite planı */
export function outlineChatPrompt(extra: string) {
  return `Ekteki PDF'i bir öğretmen gibi baştan sona incele ve bu dersi bana ünite ünite öğretmek için bir plan çıkar.

- PDF bölümlere ayrılmışsa onun yapısını kullan; ayrılmamışsa konuları mantıklı ve birbirine yakın büyüklükte ünitelere böl.
- "focus" alanına ünitenin kapsadığı konuları ve PDF'teki yerini yaz; sonraki mesajlarda her üniteyi bu bilgiyle ayrı ayrı hazırlayacağız.
- "id": küçük harf, Türkçe karaktersiz, tireli. "examScope": vizeye giren üniteler "all", vize hariç olanlar "final" (bilmiyorsan hepsi "all").
${note(extra)}
Bu adımda sadece planı ver, içerik yazma. Cevabın YALNIZCA şu yapıda bir JSON olsun:
${OUTLINE_SHAPE}`
}

/** 2. adım: bir ünitenin içeriği (tamamı veya iki kısımdan biri) */
export function unitChatPrompt(course: Course, unitIndex: number, part: UnitPart, extra = '') {
  const u = course.units[unitIndex]
  const keys = part === 'part1' ? PART_1 : part === 'part2' ? PART_2 : [...PART_1, ...PART_2]
  const partLabel = part === 'part1' ? ' (1. kısım: anlatım ve alıştırmalar)' : part === 'part2' ? ' (2. kısım: değerlendirme ve yansıtıcı etkinlikler)' : ''
  const list = course.units.map((x) => `${x.number}. ${x.title}`).join('\n')
  return `Ders: ${course.title}
Üniteler:
${list}

Şimdi ekteki PDF'e göre yalnızca ${u.number}. ünite için çalışma içeriği hazırla${partLabel}: "${u.title}"
${u.focus ? `Kapsam: ${u.focus}\n` : ''}Diğer ünitelerin konularını tekrar etme.
${note(extra)}
${RULES}

${contentSpec(keys)}`
}

/** Küçük PDF'ler için tek seferde bütün ders */
export function fullCourseChatPrompt(extra = '') {
  return `Ekteki PDF'i bir öğretmen gibi incele, ünitelere böl ve her ünite için çalışma içeriği hazırla.
${note(extra)}
${RULES}

JSON yapısı:
{
  "id": "kisa-ders-kimligi",
  "title": "Ders adı",
  "description": "Dersin 1-2 cümlelik tanımı",
  "units": [
    { "number": 1, "title": "Ünite başlığı", "examScope": "all", "content": { ...aşağıdaki alanlar... } }
  ]
}

Her ünitenin "content" alanı:
${contentSpec([...PART_1, ...PART_2])}

Not: Cevap çok uzun olacaksa tek seferde yazmaya çalışma; bunun yerine yalnızca ünite planını ver, ben üniteleri tek tek isteyeceğim.`
}
