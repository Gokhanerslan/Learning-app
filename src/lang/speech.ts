// Tarayıcının yerleşik seslendirme (speechSynthesis) ve konuşma tanıma (SpeechRecognition) özellikleri.
// İkisi de isteğe bağlıdır; desteklenmeyen tarayıcılarda ilgili alıştırmalar atlanır.

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text: string, lang = 'en-US', rate = 0.9) {
  if (!canSpeak()) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = rate
  const prefix = lang.slice(0, 2)
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(prefix))
  if (voice) u.voice = voice
  speechSynthesis.speak(u)
}

type RecognitionCtor = new () => {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as RecognitionCtor | undefined
}

export const canListen = () => !!recognitionCtor()

/** Bir kez dinler; söylenen metnin olası yazımlarını döndürür. */
export function listenOnce(lang = 'en-US'): Promise<string[]> {
  const Ctor = recognitionCtor()
  if (!Ctor) return Promise.reject(new Error('Bu tarayıcı konuşma tanımayı desteklemiyor.'))
  return new Promise((resolve, reject) => {
    const r = new Ctor()
    r.lang = lang
    r.interimResults = false
    r.maxAlternatives = 3
    let done = false
    r.onresult = (e) => {
      done = true
      const alts = Array.from(e.results[0] ?? []).map((a) => a.transcript)
      resolve(alts)
    }
    r.onerror = (e) => {
      done = true
      reject(new Error(e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses anlaşılamadı, tekrar deneyin.'))
    }
    r.onend = () => { if (!done) reject(new Error('Ses algılanmadı.')) }
    r.start()
  })
}

/** Karşılaştırma için: küçük harf, noktalama ve fazla boşluk temizlenir */
export const normText = (s: string) =>
  s.toLocaleLowerCase('en').replace(/[’']/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim()

/** İki cümlenin kelime bazında benzerliği (0–1) */
export function similarity(a: string, b: string) {
  const x = normText(a).split(' ')
  const y = normText(b).split(' ')
  const pool = [...y]
  let hit = 0
  for (const w of x) {
    const i = pool.indexOf(w)
    if (i !== -1) { hit++; pool.splice(i, 1) }
  }
  return hit / Math.max(x.length, y.length)
}
