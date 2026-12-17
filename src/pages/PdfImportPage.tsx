import { Check, CircleAlert, FileUp, KeyRound, LoaderCircle, Square } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MAX_PDF_BYTES, aiSettingsStore, canResume, cancelGeneration, jobStore, resetJob, resumeGeneration,
  startGeneration, testApiKey, type UnitStatus,
} from '../ai/generator'
import { Page } from '../components/Layout'
import { BackHeader } from '../components/ui'

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`

function ApiKeyCard() {
  const settings = aiSettingsStore.use()
  const [editing, setEditing] = useState(!settings.apiKey)
  const [value, setValue] = useState('')
  const [test, setTest] = useState<string | null>(null)

  const save = async () => {
    aiSettingsStore.set({ ...settings, apiKey: value.trim() })
    setEditing(false)
    setValue('')
    setTest('Kontrol ediliyor…')
    setTest(await testApiKey())
  }

  return (
    <div className="card stack">
      <div className="row gap">
        <span className="tile-icon"><KeyRound size={22} /></span>
        <div className="grow">
          <h3>Claude API anahtarı</h3>
          <p className="muted small">
            {settings.apiKey ? `Kayıtlı: ${settings.apiKey.slice(0, 10)}…${settings.apiKey.slice(-4)}` : 'Henüz girilmedi'}
          </p>
        </div>
      </div>
      {editing ? (
        <>
          <p className="small muted">
            Anahtarı <b>console.anthropic.com</b> → API Keys sayfasından oluşturabilirsiniz. Ücret, kullandığınız kadar
            Anthropic hesabınızdan düşülür. Anahtar yalnızca bu cihazda saklanır ve yalnızca Anthropic'e gönderilir.
          </p>
          <form className="row gap" onSubmit={(e) => { e.preventDefault(); if (value.trim()) save() }}>
            <input className="input mono" type="password" autoComplete="off" value={value}
              onChange={(e) => setValue(e.target.value)} placeholder="sk-ant-…" />
            <button className="btn" disabled={!value.trim()}>Kaydet</button>
          </form>
          {settings.apiKey && <button className="btn ghost small" onClick={() => setEditing(false)}>Vazgeç</button>}
        </>
      ) : (
        <div className="row gap wrap">
          <button className="btn ghost small" onClick={() => setEditing(true)}>Değiştir</button>
          <button className="btn ghost small" onClick={async () => { setTest('Kontrol ediliyor…'); setTest(await testApiKey()) }}>Test et</button>
          <button className="btn ghost small" onClick={() => { aiSettingsStore.set({ ...settings, apiKey: '' }); setEditing(true); setTest(null) }}>Sil</button>
        </div>
      )}
      {test && (
        <div className={`feedback ${test === 'ok' ? 'ok' : test.endsWith('…') ? '' : 'bad'}`}>
          {test === 'ok' ? 'Anahtar çalışıyor.' : test}
        </div>
      )}
      <div className="row gap">
        <span className="grow small">Kalite</span>
        <button className={`btn small ${settings.effort === 'medium' ? '' : 'ghost'}`}
          onClick={() => aiSettingsStore.set({ ...settings, effort: 'medium' })}>Normal</button>
        <button className={`btn small ${settings.effort === 'high' ? '' : 'ghost'}`}
          onClick={() => aiSettingsStore.set({ ...settings, effort: 'high' })}>Yüksek</button>
      </div>
      <p className="muted small">"Yüksek" daha derin düşünür; daha yavaş ve biraz daha pahalıdır.</p>
    </div>
  )
}

function StatusIcon({ s }: { s: UnitStatus }) {
  if (s === 'done') return <Check size={18} className="st-done" />
  if (s === 'running') return <LoaderCircle size={18} className="spin" />
  if (s === 'error') return <CircleAlert size={18} className="st-error" />
  return <span className="st-pending" />
}

function JobCard() {
  const job = jobStore.use()
  if (job.status === 'idle') return null
  const done = job.units.filter((u) => u.status === 'done').length
  return (
    <div className="card stack">
      <div className="row gap">
        <h3 className="grow">{job.fileName}</h3>
        {job.status === 'running' && (
          <button className="btn bad small" onClick={cancelGeneration}><Square size={14} /> İptal</button>
        )}
      </div>
      {job.phase && (
        <p className="row gap">
          {job.status === 'running' && <LoaderCircle size={18} className="spin" />}
          <span className="grow">{job.phase}</span>
        </p>
      )}
      {job.status === 'running' && job.chars > 0 && (
        <p className="muted small">Yazılan: ~{(job.chars / 1000).toFixed(1)} bin karakter</p>
      )}
      {job.units.length > 0 && (
        <>
          <p className="muted small">{done} / {job.units.length} ünite hazır. Hazır olan üniteleri hemen çalışabilirsiniz.</p>
          <ul className="unit-status">
            {job.units.map((u, i) => (
              <li key={i} className={u.status}><StatusIcon s={u.status} /> <span>{u.title}</span></li>
            ))}
          </ul>
        </>
      )}
      <p className="muted small">Bu işlemin tahmini maliyeti: <b>${job.costUsd.toFixed(2)}</b></p>
      {job.error && <div className="feedback bad">{job.error}</div>}
      <div className="row gap wrap">
        {job.courseId && done > 0 && <Link className="btn" to={`/ders/${job.courseId}`}>Derse git</Link>}
        {(job.status === 'error' || job.status === 'cancelled') && canResume() && done < job.units.length && (
          <button className="btn" onClick={resumeGeneration}>Kaldığı yerden devam et</button>
        )}
        {job.status !== 'running' && <button className="btn ghost" onClick={resetJob}>Yeni PDF</button>}
      </div>
    </div>
  )
}

function UploadForm() {
  const job = jobStore.use()
  const { apiKey } = aiSettingsStore.use()
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [extra, setExtra] = useState('')
  const [error, setError] = useState<string | null>(null)
  if (job.status !== 'idle') return null

  const tooBig = file ? file.size > MAX_PDF_BYTES : false
  return (
    <div className="card stack">
      <h3>PDF yükle</h3>
      <button className="dropzone" onClick={() => fileRef.current?.click()}>
        <FileUp size={30} />
        {file ? <><b>{file.name}</b><span className="muted small">{mb(file.size)}</span></> : <span>PDF dosyası seçin</span>}
      </button>
      <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden
        onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(null) }} />
      {tooBig && <div className="feedback bad">Dosya {mb(file!.size)}; en fazla {mb(MAX_PDF_BYTES)} olabilir. PDF'i parçalara bölün.</div>}
      <label className="field">
        <span className="small">Not (isteğe bağlı)</span>
        <textarea className="input" rows={3} value={extra} onChange={(e) => setExtra(e.target.value)}
          placeholder="Örn. Vize ilk 7 üniteyi kapsıyor. / Sadece 3-5. bölümleri hazırla. / Örnekler Siemens S7 üzerinden olsun." />
      </label>
      <p className="muted small">
        Claude önce PDF'i inceleyip üniteleri belirler, sonra her üniteyi tek tek hazırlar. Her ünite birkaç dakika
        sürebilir. Maliyet sayfa ve ünite sayısına göre değişir; işlem sırasında anlık olarak gösterilir.
      </p>
      {error && <div className="feedback bad">{error}</div>}
      <button className="btn wide" disabled={!file || tooBig || !apiKey}
        onClick={() => file && startGeneration(file, extra).catch((e) => setError((e as Error).message))}>
        {apiKey ? 'Dersi oluştur' : 'Önce API anahtarını girin'}
      </button>
    </div>
  )
}

export function PdfImportPage() {
  return (
    <Page header={<BackHeader title="PDF'ten Ders Oluştur" subtitle="Claude PDF'inizi analiz edip öğretir" />}>
      <JobCard />
      <UploadForm />
      <ApiKeyCard />
      <p className="muted small">
        API anahtarınız yoksa PDF'i <Link to="/profil" className="link">Profil</Link> ekranındaki talimatla Claude
        sohbetinde de derse dönüştürebilirsiniz.
      </p>
    </Page>
  )
}
