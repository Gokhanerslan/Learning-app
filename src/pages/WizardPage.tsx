import { Check, CircleDashed, Copy, MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ACTIVITIES, hasContent } from '../activities/registry'
import { Page } from '../components/Layout'
import { BackHeader, Empty } from '../components/ui'
import { languageUnitChatPrompt, outlineChatPrompt, unitChatPrompt, type UnitPart } from '../content/chatPrompts'
import { extractJson, findUnitContent, normalizeCourse, sanitizeContent, sanitizeLanguageUnit } from '../content/sanitize'
import { findCourseById, mergeUnitContent, saveImportedCourse, setUnitLanguage, useCourse, useCourses } from '../store/courses'
import type { Course, Unit } from '../types'
import { copyText } from '../util'

const filled = (u: Unit) => ACTIVITIES.filter((a) => hasContent(u.content, a.key)).length
const TOTAL = ACTIVITIES.length

/** Kopyala düğmesi; pano kullanılamazsa talimatı seçilebilir kutuda gösterir */
function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  return (
    <>
      <button className="btn" onClick={async () => {
        const ok = await copyText(text)
        setState(ok ? 'ok' : 'fail')
        if (ok) setTimeout(() => setState('idle'), 2000)
      }}>
        {state === 'ok' ? <><Check size={18} /> Kopyalandı</> : <><Copy size={18} /> {label}</>}
      </button>
      {state === 'fail' && (
        <>
          <p className="small muted">Otomatik kopyalanamadı. Aşağıdaki metni seçip kopyalayın:</p>
          <textarea className="input mono" rows={6} readOnly value={text} onFocus={(e) => e.target.select()} />
        </>
      )}
    </>
  )
}

const AI_HELP = (
  <p className="small muted">
    PDF yüklenebilen herhangi bir yapay zekâ sohbeti olur: <b>claude.ai</b>, ChatGPT, Gemini… Hepsinde aynı
    sohbette devam edin ki PDF yüklü kalsın. Cevapları ne kadar uzun olursa olsun tamamını kopyalayın.
  </p>
)

/** /sihirbaz — yeni ders: 1. adım ünite planı */
export function WizardStartPage() {
  const navigate = useNavigate()
  const courses = useCourses()
  const [extra, setExtra] = useState('')
  const [paste, setPaste] = useState('')
  const [error, setError] = useState<string | null>(null)
  const incomplete = courses.filter((c) => c.units.some((u) => filled(u) < TOTAL))

  const save = () => {
    try {
      const stats = { dropped: 0 }
      const course = normalizeCourse(extractJson(paste), stats)
      if (findCourseById(course.id) && !confirm(`"${course.id}" kimlikli bir ders zaten var. Üzerine yazılsın mı?`)) return
      saveImportedCourse(course)
      const complete = course.units.every((u) => filled(u) > 0)
      navigate(complete ? `/ders/${course.id}` : `/sihirbaz/${course.id}`)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <Page header={<BackHeader title="Sohbetle Ders Oluştur" subtitle="Claude, ChatGPT, Gemini… ile adım adım" />}>
      <div className="card stack">
        <h3>1. Ünite planı</h3>
        {AI_HELP}
        <ol className="steps">
          <li>Yapay zekâ sohbetinde yeni bir sohbet açın ve PDF'inizi ekleyin.</li>
          <li>Aşağıdaki talimatı kopyalayıp PDF ile birlikte gönderin.</li>
          <li>Gelen cevabı (ünite planı) aşağıdaki kutuya yapıştırın.</li>
        </ol>
        <label className="field">
          <span className="small">Not (isteğe bağlı)</span>
          <input className="input" value={extra} onChange={(e) => setExtra(e.target.value)}
            placeholder="Örn. Vize ilk 7 üniteyi kapsıyor." />
        </label>
        <CopyButton text={outlineChatPrompt(extra)} label="Talimatı kopyala" />
        <textarea className="input mono" rows={5} value={paste} onChange={(e) => { setPaste(e.target.value); setError(null) }}
          placeholder="Yapay zekânın cevabını buraya yapıştırın…" />
        {error && <div className="feedback bad">{error}</div>}
        <button className="btn wide" disabled={!paste.trim()} onClick={save}>Planı kaydet ve ünitelere geç</button>
        <p className="small muted">Yapay zekâ ünite içerikleriyle birlikte tam bir ders verdiyse de buraya yapıştırabilirsiniz.</p>
      </div>
      {incomplete.length > 0 && (
        <>
          <h2 className="section-title">Yarım kalan dersler</h2>
          <div className="stack">
            {incomplete.map((c) => (
              <Link key={c.id} to={`/sihirbaz/${c.id}`} className="list-item">
                <span className="grow">
                  <span className="li-title">{c.title}</span>
                  <span className="li-sub">{c.units.filter((u) => filled(u) === TOTAL).length} / {c.units.length} ünite tamam</span>
                </span>
                <span className="chev">›</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </Page>
  )
}

function UnitStep({ course, index, open, onOpen, onSaved }: {
  course: Course; index: number; open: boolean; onOpen: () => void; onSaved: () => void
}) {
  const unit = course.units[index]
  const isLang = !!course.language
  // Resmî ders programından gelen derslerde PDF genelde yok: varsayılan olarak konu başlığından hazırlat
  const [noPdf, setNoPdf] = useState(!!course.code)
  const [part, setPart] = useState<UnitPart | 'lang'>(isLang ? 'lang' : 'all')
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const n = filled(unit)

  const save = () => {
    try {
      const stats = { dropped: 0 }
      if (part === 'lang') {
        const data = extractJson(paste) as Record<string, unknown>
        const lang = sanitizeLanguageUnit(data && typeof data === 'object' && 'lang' in data ? data.lang : data, stats)
        if (!lang || !lang.vocab.length) throw new Error('Cevapta kelime listesi ("vocab") bulunamadı. Dil talimatının tamamını gönderdiğinizden emin olun.')
        setUnitLanguage(course.id, unit.id, lang)
        setPaste('')
        setMsg({ ok: true, text: `${lang.vocab.length} kelime ve ${lang.sentences.length} cümle kaydedildi. Dil Antrenmanı hazır.` + (stats.dropped ? ` ${stats.dropped} madde atlandı.` : '') })
        return
      }
      const content = sanitizeContent(findUnitContent(extractJson(paste)), stats)
      const count = Object.keys(content).length
      if (count === 0) throw new Error('Cevapta bu uygulamanın tanıdığı bir etkinlik bulunamadı. Talimatın tamamını gönderdiğinizden emin olun.')
      mergeUnitContent(course.id, unit.id, content)
      setPaste('')
      setMsg({ ok: true, text: `${count} etkinlik kaydedildi.` + (stats.dropped ? ` ${stats.dropped} madde eksik/hatalı olduğu için atlandı.` : '') })
      if (part !== 'part1') onSaved()
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message })
    }
  }

  return (
    <div className={`card stack wizard-unit ${open ? 'open' : ''}`}>
      <button className="row gap wizard-head" onClick={onOpen}>
        {n === TOTAL ? <Check size={20} className="st-done" /> : <CircleDashed size={20} className={n ? 'st-part' : 'muted'} />}
        <span className="grow">
          <span className="li-title">{unit.number}. {unit.title}</span>
          <span className="li-sub">{n === 0 ? 'Henüz içerik yok' : `${n} / ${TOTAL} etkinlik`}</span>
        </span>
      </button>
      {open && (
        <>
          <div className="row gap wrap">
            {([...(isLang ? ['lang'] : []), 'all', 'part1', 'part2'] as const).map((p) => (
              <button key={p} className={`btn small ${part === p ? '' : 'ghost'}`} onClick={() => setPart(p as UnitPart | 'lang')}>
                {p === 'lang' ? 'Dil antrenmanı' : p === 'all' ? 'Tamamı' : p === 'part1' ? '1. kısım' : '2. kısım'}
              </button>
            ))}
          </div>
          <p className="small muted">
            {part === 'lang'
              ? 'Kelimeler (emoji, örnek cümle), cümle kurma alıştırmaları ve dilbilgisi notu. Sözlük, kartlar ve eşleştirme bunlardan otomatik oluşur.'
              : part === 'all'
              ? 'Cevap yarıda kesilirse (özellikle ChatGPT/Gemini) iki kısım hâlinde isteyin.'
              : part === 'part1' ? 'Anlatım, sözlük, podcast, kartlar ve alıştırmalar.' : 'Sorular ve yansıtıcı etkinlikler.'}
          </p>
          <label className="row gap small check">
            <input type="checkbox" checked={noPdf} onChange={(e) => setNoPdf(e.target.checked)} />
            <span>PDF'im yok, konu başlığından hazırlat</span>
          </label>
          <CopyButton text={part === 'lang' ? languageUnitChatPrompt(course, index, '', noPdf) : unitChatPrompt(course, index, part, '', noPdf)} label={`Ünite ${unit.number} talimatını kopyala`} />
          <textarea className="input mono" rows={5} value={paste} onChange={(e) => { setPaste(e.target.value); setMsg(null) }}
            placeholder="Cevabı buraya yapıştırın…" />
          <button className="btn" disabled={!paste.trim()} onClick={save}>Kaydet</button>
          {msg && <div className={`feedback ${msg.ok ? 'ok' : 'bad'}`}>{msg.text}</div>}
          {n > 0 && <Link className="link small" to={`/ders/${course.id}/unite/${unit.id}`}>Üniteyi aç →</Link>}
        </>
      )}
    </div>
  )
}

/** /sihirbaz/:courseId — 2. adım: üniteleri tek tek doldurma */
export function WizardCoursePage() {
  const { courseId } = useParams()
  const course = useCourse(courseId)
  const firstIncomplete = course ? Math.max(0, course.units.findIndex((u) => filled(u) < TOTAL)) : 0
  const [open, setOpen] = useState(firstIncomplete)
  if (!course) return <Page header={<BackHeader title="Ders bulunamadı" to="/sihirbaz" />}><Empty>Bu ders yok.</Empty></Page>

  const done = course.units.filter((u) => filled(u) === TOTAL).length
  return (
    <Page header={<BackHeader title={course.title} subtitle={`İçerik ekle · ${done}/${course.units.length} ünite tamam`} to={`/ders/${course.id}`} />}>
      <div className="card stack">
        <div className="row gap">
          <span className="tile-icon"><MessageSquareText size={22} /></span>
          <h3 className="grow">2. Üniteleri tek tek hazırlatın</h3>
        </div>
        {AI_HELP}
        <p className="small muted">Yeni bir sohbete geçerseniz PDF'i tekrar ekleyin. PDF'iniz yoksa ünitede "PDF'im yok" seçeneğini işaretleyin; yapay zekâ ünite başlığından hazırlar (bu durumda içeriği kitabınızla karşılaştırarak çalışın). Kaydedilen üniteleri hemen çalışabilirsiniz.</p>
      </div>
      {course.units.map((_, i) => (
        <UnitStep key={course.units[i].id} course={course} index={i} open={open === i}
          onOpen={() => setOpen(open === i ? -1 : i)}
          onSaved={() => {
            const next = course.units.findIndex((u, k) => k > i && filled(u) < TOTAL)
            if (next !== -1) setTimeout(() => setOpen(next), 1200)
          }} />
      ))}
      <Link className="btn ghost wide" to={`/ders/${course.id}`}>Derse git</Link>
    </Page>
  )
}
