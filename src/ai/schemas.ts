// Claude'un yapılandırılmış çıktısı (structured outputs) için JSON şemaları.
// Şema, src/types.ts içindeki UnitContent yapısıyla birebir aynıdır; böylece gelen cevap
// doğrudan uygulamaya eklenebilir. Not: structured outputs her nesnede
// additionalProperties:false ister ve min/max gibi kısıtları desteklemez.

type Schema = Record<string, unknown>

const str = (description?: string): Schema => (description ? { type: 'string', description } : { type: 'string' })
const bool: Schema = { type: 'boolean' }
const arr = (items: Schema, description?: string): Schema =>
  description ? { type: 'array', items, description } : { type: 'array', items }
const obj = (properties: Record<string, Schema>, description?: string): Schema => ({
  type: 'object',
  ...(description ? { description } : {}),
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})

export const outlineSchema = obj({
  id: str('Küçük harf, Türkçe karaktersiz, tireli kısa kimlik. Örn. "plc-temelleri"'),
  title: str('Dersin adı'),
  description: str('Dersin 1-2 cümlelik tanımı'),
  units: arr(
    obj({
      number: { type: 'integer' },
      title: str('Ünite başlığı'),
      examScope: { type: 'string', enum: ['all', 'final'] },
      focus: str('Bu ünitenin kapsadığı konular ve PDF\'teki yeri (bölüm adı / sayfa aralığı)'),
    }),
  ),
})

export const unitContentSchema = obj({
  reading: obj({ text: str('Konu anlatımı. ## başlık, - madde, 1. madde, `kod`, **kalın** ve ``` kod blokları kullanılabilir.') }),
  video: obj({ summary: str('1-2 dakikalık sözlü özet metni') }),
  glossary: arr(obj({ term: str(), definition: str() })),
  keyPoints: arr(str()),
  podcast: obj({ script: arr(obj({ speaker: str(), text: str() }), 'İki kişilik sohbet') }),
  flashcards: arr(obj({ front: str(), back: str() })),
  causeEffect: arr(obj({ cause: str(), effect: str(), explanation: str() })),
  metaphors: arr(obj({ concept: str(), metaphor: str(), explanation: str() })),
  dailyLife: arr(obj({ concept: str(), example: str() })),
  fillBlanks: arr(
    obj({
      text: str('Boşluk tam olarak bir kez "___" ile gösterilir'),
      answer: str(),
      options: arr(str(), 'Doğru cevap dahil 4 seçenek'),
      explanation: str(),
    }),
  ),
  trueFalse: arr(obj({ statement: str(), answer: bool, explanation: str() })),
  matching: arr(obj({ left: str(), right: str() })),
  shortAnswer: arr(obj({ question: str(), answer: str() })),
  comparison: arr(
    obj({
      title: str(),
      subjects: arr(str()),
      rows: arr(obj({ criterion: str(), values: arr(str(), 'subjects ile aynı sırada ve sayıda') })),
    }),
  ),
  prosCons: arr(obj({ topic: str(), pros: arr(str()), cons: arr(str()) })),
  discussion: arr(obj({ question: str(), points: arr(str()) })),
  criticalThinking: arr(obj({ scenario: str(), question: str(), guidance: str() })),
})

export interface Outline {
  id: string
  title: string
  description: string
  units: { number: number; title: string; examScope: 'all' | 'final'; focus: string }[]
}
