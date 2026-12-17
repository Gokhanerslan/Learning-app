import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AddCourseLinks } from '../components/AddCourseLinks'
import { Page } from '../components/Layout'
import { fullCourseChatPrompt } from '../content/chatPrompts'
import { extractJson, normalizeCourse } from '../content/sanitize'
import { deleteImportedCourse, findCourseById, isRepoCourse, saveImportedCourse, useCourses } from '../store/courses'
import { resetProgress } from '../store/progress'
import { applyTheme, settingsStore } from '../store/settings'
import type { Course } from '../types'
import { copyText } from '../util'

function downloadJson(course: Course) {
  const { source: _source, ...rest } = course
  const blob = new Blob([JSON.stringify(rest, null, 2) + '\n'], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${course.id}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function ProfilePage() {
  const settings = settingsStore.use()
  const courses = useCourses()
  const fileRef = useRef<HTMLInputElement>(null)
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const { hash } = useLocation()
  const importRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (hash === '#ice-aktar') importRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  const importText = (text: string) => {
    try {
      const stats = { dropped: 0 }
      const course = normalizeCourse(extractJson(text), stats)
      if (findCourseById(course.id) && !confirm(`"${course.title}" zaten var. Üzerine yazılsın mı?`)) return
      saveImportedCourse(course)
      setMsg({ ok: true, text: `“${course.title}” eklendi (${course.units.length} ünite).` + (stats.dropped ? ` ${stats.dropped} hatalı madde atlandı.` : '') })
      setPaste('')
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message })
    }
  }

  const setTheme = (theme: 'dark' | 'light') => {
    settingsStore.set({ ...settings, theme })
    applyTheme(theme)
  }

  return (
    <Page header={<div className="plain-header"><h1>Profil</h1></div>}>
      <div className="card stack">
        <label className="field">
          <span>Adınız</span>
          <input className="input" value={settings.name} onChange={(e) => settingsStore.set({ ...settings, name: e.target.value })} />
        </label>
        <div className="row gap">
          <span className="grow">Tema</span>
          <button className={`btn small ${settings.theme === 'dark' ? '' : 'ghost'}`} onClick={() => setTheme('dark')}><Moon size={16} /> Koyu</button>
          <button className={`btn small ${settings.theme === 'light' ? '' : 'ghost'}`} onClick={() => setTheme('light')}><Sun size={16} /> Açık</button>
        </div>
      </div>

      <h2 className="section-title">Ders ekle</h2>
      <AddCourseLinks />
      <div className="card stack">
        <h3 ref={importRef}>Ders dosyası içe aktar / tek seferde yapıştır</h3>
        <p className="small">
          Claude Code'un veya başka bir cihazın ürettiği .json dosyasını seçin ya da içeriğini yapıştırın. Küçük bir PDF
          için yapay zekâdan bütün dersi tek seferde de isteyebilirsiniz:
        </p>
        <button className="btn ghost" onClick={async () => {
          if (await copyText(fullCourseChatPrompt())) { setCopied(true); setTimeout(() => setCopied(false), 2000) }
        }}>
          {copied ? 'Kopyalandı' : 'Tek seferde ders talimatını kopyala'}
        </button>
        <textarea
          className="input mono"
          rows={5}
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder='{"title": "...", "units": [...]}'
        />
        <div className="row gap wrap">
          <button className="btn" disabled={!paste.trim()} onClick={() => importText(paste)}>Yapıştırılanı ekle</button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}><Upload size={18} /> JSON dosyası seç</button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (f) importText(await f.text())
              e.target.value = ''
            }}
          />
        </div>
        {msg && <div className={`feedback ${msg.ok ? 'ok' : 'bad'}`}>{msg.text}</div>}
      </div>

      <h2 className="section-title">Derslerim</h2>
      <div className="stack">
        {courses.map((c) => (
          <div key={c.id} className="card row gap">
            <span className="grow">
              <span className="li-title">{c.title}</span>
              <span className="li-sub">{c.units.length} ünite · {c.source === 'repo' ? 'dersler klasöründen' : isRepoCourse(c.id) ? 'bu cihazda değiştirildi' : 'bu cihazda eklendi'}</span>
            </span>
            <button className="icon-btn small" aria-label="Dışa aktar" title="JSON olarak indir" onClick={() => downloadJson(c)}><Download size={20} /></button>
            {c.source === 'imported' && (
              <button className="icon-btn small" aria-label="Sil" title={isRepoCourse(c.id) ? 'Değişiklikleri geri al' : 'Sil'} onClick={() => {
                const q = isRepoCourse(c.id) ? `“${c.title}” için bu cihazdaki değişiklikler silinip orijinal hâline dönülsün mü?` : `“${c.title}” silinsin mi?`
                if (confirm(q)) deleteImportedCourse(c.id)
              }}><Trash2 size={20} /></button>
            )}
          </div>
        ))}
      </div>

      <h2 className="section-title">Veriler</h2>
      <div className="card stack">
        <p className="muted small">
          İlerlemeniz, notlarınız ve bu cihazda eklediğiniz dersler bu tarayıcıda saklanır. Bir dersi başka cihaza
          taşımak için ⤓ ile indirip orada içe aktarın; kalıcı olması için dosyayı depodaki <code>dersler/</code> klasörüne koyun.
        </p>
        <button className="btn bad" onClick={() => { if (confirm('Tüm çalışma geçmişi ve tekrar listesi silinsin mi?')) resetProgress() }}>
          <Trash2 size={18} /> Çalışma geçmişini sıfırla
        </button>
      </div>
    </Page>
  )
}
