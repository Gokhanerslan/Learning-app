import Anthropic from '@anthropic-ai/sdk'
import { sanitizeContent } from '../content/sanitize'
import { findCourseById, saveImportedCourse } from '../store/courses'
import { createStore } from '../store/storage'
import type { Course, UnitContent } from '../types'
import { SYSTEM_PROMPT, outlinePrompt, unitPrompt } from './prompts'
import { outlineSchema, unitContentSchema, type Outline } from './schemas'

export const MODEL = 'claude-opus-5-5'
/** Claude Opus 5.5 fiyatları (USD / 1M token): girdi, çıktı, önbellek okuma, önbellek yazma (5 dk) */
const PRICE = { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 }
/** API isteği en fazla 32 MB olabilir; base64 kodlama dosyayı ~%33 büyütür */
export const MAX_PDF_BYTES = 23 * 1024 * 1024

// ---- Ayarlar (cihazda saklanır) ----
export interface AiSettings {
  apiKey: string
  effort: 'medium' | 'high'
}
export const aiSettingsStore = createStore<AiSettings>('la.ai', { apiKey: '', effort: 'medium' })

// ---- Üretim işi (yalnızca bellekte; sayfa değişse de sürer) ----
export type UnitStatus = 'pending' | 'running' | 'done' | 'error'
export interface Job {
  status: 'idle' | 'running' | 'done' | 'error' | 'cancelled'
  fileName: string
  phase: string
  units: { title: string; status: UnitStatus }[]
  /** Şu an üretilen cevabın karakter sayısı (canlı ilerleme için) */
  chars: number
  costUsd: number
  courseId?: string
  error?: string
}
const emptyJob: Job = { status: 'idle', fileName: '', phase: '', units: [], chars: 0, costUsd: 0 }
export const jobStore = createStore<Job>('la.job', emptyJob, false)

let ctx: {
  pdfBase64: string
  extra: string
  outline?: Outline
  controller?: AbortController
} | null = null

const patch = (p: Partial<Job>) => jobStore.set((j) => ({ ...j, ...p }))
const setUnit = (i: number, status: UnitStatus) =>
  jobStore.set((j) => ({ ...j, units: j.units.map((u, k) => (k === i ? { ...u, status } : u)) }))

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result).split(',')[1] ?? '')
    r.onerror = () => reject(new Error('Dosya okunamadı.'))
    r.readAsDataURL(file)
  })
}

function addCost(usage: Anthropic.Beta.BetaUsage) {
  const cost =
    (usage.input_tokens * PRICE.input +
      usage.output_tokens * PRICE.output +
      (usage.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
      (usage.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite) /
    1_000_000
  jobStore.set((j) => ({ ...j, costUsd: j.costUsd + cost }))
}

/**
 * Tek bir yapılandırılmış istek. PDF her istekte aynı ön ekte (system + belge) gönderilir ve
 * önbelleğe alınır; böylece ünite istekleri PDF'i tekrar tam fiyattan okumaz.
 */
async function ask<T>(client: Anthropic, task: string, schema: Record<string, unknown>, maxTokens: number): Promise<T> {
  if (!ctx) throw new Error('Üretim başlatılmadı.')
  const { effort } = aiSettingsStore.get()
  patch({ chars: 0 })

  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: maxTokens,
      system: SYSTEM_PROMPT,
      output_config: { effort, format: { type: 'json_schema', schema } },
      // Güvenlik sınıflandırıcısı isteği reddederse sunucu uygun bir modelle yeniden dener
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'document',
              source: { type: 'base64', media_type: 'application/pdf', data: ctx.pdfBase64 },
              cache_control: { type: 'ephemeral' },
            },
            { type: 'text', text: task },
          ],
        },
      ],
    },
    { signal: ctx.controller?.signal },
  )

  let chars = 0
  let lastUpdate = 0
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      chars += event.delta.text.length
      const now = Date.now()
      if (now - lastUpdate > 250) { patch({ chars }); lastUpdate = now }
    }
  }
  const message = await stream.finalMessage()
  addCost(message.usage)
  patch({ chars })

  if (message.stop_reason === 'refusal') {
    throw new Error('Claude bu içerik için yanıt vermeyi reddetti' +
      (message.stop_details?.explanation ? `: ${message.stop_details.explanation}` : '.'))
  }
  if (message.stop_reason === 'max_tokens') {
    throw new Error('Yanıt uzunluk sınırına takıldı. Ünite çok büyük olabilir; PDF\'i bölerek ya da notla kapsamı daraltarak deneyin.')
  }
  const text = message.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error('Claude\'un yanıtı okunamadı (geçersiz JSON).')
  }
}

function friendlyError(e: unknown): string {
  if (e instanceof Anthropic.APIUserAbortError) return 'İptal edildi.'
  if (e instanceof Anthropic.AuthenticationError) return 'API anahtarı geçersiz. Profil → PDF\'ten ders oluştur bölümünden kontrol edin.'
  if (e instanceof Anthropic.PermissionDeniedError) return 'Bu API anahtarının bu modele erişim izni yok.'
  if (e instanceof Anthropic.RateLimitError) return 'Kullanım sınırına ulaşıldı. Birkaç dakika sonra "Kaldığı yerden devam et" ile sürdürün.'
  if (e instanceof Anthropic.BadRequestError) {
    if (/credit balance/i.test(e.message)) return 'Anthropic hesabınızda yeterli kredi yok (Console → Billing).'
    return `İstek reddedildi: ${e.message}`
  }
  if (e instanceof Anthropic.APIConnectionError) return 'Anthropic API\'ye bağlanılamadı. İnternet bağlantınızı kontrol edin.'
  if (e instanceof Anthropic.APIError) return `API hatası (${e.status}): ${e.message}`
  return e instanceof Error ? e.message : String(e)
}

function makeClient() {
  const { apiKey } = aiSettingsStore.get()
  if (!apiKey.trim()) throw new Error('Önce Claude API anahtarınızı girin.')
  // Anahtar kullanıcının kendi cihazında saklanıyor ve yalnızca api.anthropic.com'a gönderiliyor.
  return new Anthropic({ apiKey: apiKey.trim(), dangerouslyAllowBrowser: true, maxRetries: 3 })
}

function uniqueId(base: string) {
  let id = base || 'ders'
  let n = 2
  while (findCourseById(id)) id = `${base}-${n++}`
  return id
}

/** Ünite ünite üretir; her ünite bittiğinde ders kaydedilir, böylece hemen çalışılabilir. */
async function runUnits(client: Anthropic) {
  if (!ctx?.outline) return
  const outline = ctx.outline
  const { courseId } = jobStore.get()
  for (let i = 0; i < outline.units.length; i++) {
    if (jobStore.get().units[i]?.status === 'done') continue
    const u = outline.units[i]
    setUnit(i, 'running')
    patch({ phase: `Ünite ${u.number} hazırlanıyor: ${u.title}` })
    try {
      const content = sanitizeContent(await ask<UnitContent>(client, unitPrompt(outline, i, ctx.extra), unitContentSchema, 64000))
      const course = findCourseById(courseId!)
      if (course) {
        saveImportedCourse({
          ...course,
          units: course.units.map((x, k) => (k === i ? { ...x, content } : x)),
        })
      }
      setUnit(i, 'done')
    } catch (e) {
      setUnit(i, 'error')
      throw e
    }
  }
}

export async function startGeneration(file: File, extra: string) {
  if (jobStore.get().status === 'running') return
  if (file.size > MAX_PDF_BYTES) throw new Error('PDF en fazla 23 MB olabilir. Daha küçük parçalara bölün.')
  jobStore.set({ ...emptyJob, status: 'running', fileName: file.name, phase: 'PDF okunuyor…' })
  try {
    const client = makeClient()
    ctx = { pdfBase64: await readFileAsBase64(file), extra, controller: new AbortController() }

    patch({ phase: 'PDF inceleniyor, üniteler belirleniyor…' })
    const outline = await ask<Outline>(client, outlinePrompt(extra), outlineSchema, 16000)
    if (!outline.units?.length) throw new Error('PDF\'te ünite bulunamadı.')
    ctx.outline = outline

    const course: Course = {
      id: uniqueId(outline.id),
      title: outline.title,
      description: `${outline.description} (Kaynak: ${file.name})`,
      source: 'imported',
      units: outline.units.map((u, i) => ({
        id: `u${i + 1}`,
        number: u.number || i + 1,
        title: u.title,
        examScope: u.examScope === 'final' ? 'final' : 'all',
        focus: u.focus,
        content: {},
      })),
    }
    saveImportedCourse(course)
    patch({ courseId: course.id, units: outline.units.map((u) => ({ title: `${u.number}. ${u.title}`, status: 'pending' as const })) })

    await runUnits(client)
    patch({ status: 'done', phase: 'Ders hazır!' })
  } catch (e) {
    const cancelled = e instanceof Anthropic.APIUserAbortError
    patch({ status: cancelled ? 'cancelled' : 'error', error: friendlyError(e), phase: '' })
  }
}

/** Hata/iptal sonrası, tamamlanmamış ünitelerle devam eder (PDF bellekte olduğu sürece). */
export async function resumeGeneration() {
  if (!ctx?.outline || jobStore.get().status === 'running') return
  ctx.controller = new AbortController()
  patch({ status: 'running', error: undefined })
  try {
    await runUnits(makeClient())
    patch({ status: 'done', phase: 'Ders hazır!' })
  } catch (e) {
    const cancelled = e instanceof Anthropic.APIUserAbortError
    patch({ status: cancelled ? 'cancelled' : 'error', error: friendlyError(e), phase: '' })
  }
}

export const canResume = () => Boolean(ctx?.outline)

export function cancelGeneration() {
  ctx?.controller?.abort()
}

export function resetJob() {
  if (jobStore.get().status === 'running') return
  ctx = null
  jobStore.set(emptyJob)
}

/** API anahtarını küçük bir istekle doğrular */
export async function testApiKey(): Promise<string> {
  try {
    const client = makeClient()
    await client.models.retrieve(MODEL)
    return 'ok'
  } catch (e) {
    return friendlyError(e)
  }
}
