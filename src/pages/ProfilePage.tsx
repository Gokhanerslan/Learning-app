import { Copy, Download, FileUp, Moon, Sun, Trash2, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRef, useState } from 'react'
import { Page } from '../components/Layout'
import { GENERATOR_PROMPT } from '../data/generatorPrompt'
import {
  deleteImportedCourse, isBuiltin, normalizeCourse, saveImportedCourse, useCourses,
} from '../store/courses'
import { resetProgress } from '../store/progress'
import { applyTheme, settingsStore } from '../store/settings'
import type { Course } from '../types'

function downloadJson(course: Course) {
  const { source: _source, ...rest } = course
  const blob = new Blob([JSON.stringify(rest, null, 2)], { type: 'application/json' })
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

  const importText = (text: string) => {
    try {
      // Yapay zekâ cevabı ```json ... ``` içinde gelirse çitleri temizle
      const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '')
      const course = normalizeCourse(JSON.parse(cleaned))
      if (isBuiltin(course.id)) course.id = `${course.id}-2`
      saveImportedCourse(course)
      setMsg({ ok: true, text: `“${course.title}” eklendi (${course.units.length} ünite).` })
      setPaste('')
    } catch (e) {
      setMsg({ ok: false, text: e instanceof SyntaxError ? 'Geçerli bir JSON değil: ' + e.message : (e as Error).message })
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
      <Link to="/pdf-ders" className="list-item">
        <span className="tile-icon"><FileUp size={24} /></span>
        <span className="grow">
          <span className="li-title">PDF'ten ders oluştur</span>
          <span className="li-sub">PDF'i yükleyin, Claude API ile otomatik hazırlansın</span>
        </span>
        <span className="chev">›</span>
      </Link>
      <div className="card stack">
        <h3>Elle ekleme (API anahtarı olmadan)</h3>
        <p className="small">
          Aşağıdaki talimatı kopyalayın, PDF ile birlikte Claude sohbetine gönderin, gelen cevabı kutuya yapıştırın.
        </p>
        <button className="btn" onClick={async () => {
          await navigator.clipboard.writeText(GENERATOR_PROMPT)
          setCopied(true); setTimeout(() => setCopied(false), 2000)
        }}>
          <Copy size={18} /> {copied ? 'Kopyalandı' : 'Talimatı kopyala'}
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
              <span className="li-sub">{c.units.length} ünite · {c.source === 'builtin' ? 'örnek ders' : 'eklediğiniz ders'}</span>
            </span>
            <button className="icon-btn small" aria-label="Dışa aktar" title="JSON olarak indir" onClick={() => downloadJson(c)}><Download size={20} /></button>
            {c.source !== 'builtin' && (
              <button className="icon-btn small" aria-label="Sil" title="Sil" onClick={() => {
                if (confirm(`“${c.title}” silinsin mi?`)) deleteImportedCourse(c.id)
              }}><Trash2 size={20} /></button>
            )}
          </div>
        ))}
      </div>

      <h2 className="section-title">Veriler</h2>
      <div className="card stack">
        <p className="muted small">İlerlemeniz, notlarınız ve eklediğiniz dersler bu cihazın tarayıcısında saklanır.</p>
        <button className="btn bad" onClick={() => { if (confirm('Tüm çalışma geçmişi ve tekrar listesi silinsin mi?')) resetProgress() }}>
          <Trash2 size={18} /> Çalışma geçmişini sıfırla
        </button>
      </div>
    </Page>
  )
}
