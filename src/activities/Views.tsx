import { ArrowDown, ExternalLink, Minus, Pause, Play, Plus, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { RichText, inlineText } from '../components/RichText'
import type {
  CauseEffect, Comparison, CriticalThinking, DailyLifeExample, Discussion, GlossaryItem, Metaphor,
  PodcastLine, ProsCons, UnitContent,
} from '../types'

export function Reading({ reading }: { reading: NonNullable<UnitContent['reading']> }) {
  return (
    <div className="stack">
      {reading.url && (
        <div className="card">
          <div className="row gap">
            <span className="grow">Ünite PDF dosyası</span>
            <a className="btn" href={reading.url} target="_blank" rel="noreferrer">
              <ExternalLink size={18} /> Aç
            </a>
          </div>
          <iframe className="pdf-frame" src={reading.url} title="PDF" />
        </div>
      )}
      {reading.text && <div className="card"><RichText text={reading.text} /></div>}
    </div>
  )
}

function youtubeEmbed(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null
}

export function Video({ video }: { video: NonNullable<UnitContent['video']> }) {
  const yt = video.url ? youtubeEmbed(video.url) : null
  return (
    <div className="stack">
      {yt && <iframe className="video" src={yt} title="Özet video" allowFullScreen />}
      {video.url && !yt && <video className="video" src={video.url} controls />}
      {video.summary && (
        <div className="card">
          {!video.url && <p className="muted small">Bu ünitenin videosu yok; aşağıda video özet metni var.</p>}
          <RichText text={video.summary} />
        </div>
      )}
    </div>
  )
}

export function Glossary({ items }: { items: GlossaryItem[] }) {
  const [q, setQ] = useState('')
  const f = q.toLocaleLowerCase('tr')
  const list = items.filter(
    (i) => i.term.toLocaleLowerCase('tr').includes(f) || i.definition.toLocaleLowerCase('tr').includes(f),
  )
  return (
    <div className="stack">
      <label className="search">
        <Search size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kavram ara…" />
      </label>
      {list.map((i) => (
        <div className="card" key={i.term}>
          <h3 className="term">{i.term}</h3>
          <p>{inlineText(i.definition)}</p>
        </div>
      ))}
      {list.length === 0 && <p className="muted">Eşleşen kavram yok.</p>}
    </div>
  )
}

export function KeyPoints({ points }: { points: string[] }) {
  return (
    <ol className="keypoints">
      {points.map((p, i) => (
        <li key={i} className="card"><span className="kp-num">{i + 1}</span><p>{inlineText(p)}</p></li>
      ))}
    </ol>
  )
}

/** Ses dosyası varsa çalar; yoksa podcast metnini tarayıcının sesli okuma özelliğiyle okur. */
export function Podcast({ podcast }: { podcast: NonNullable<UnitContent['podcast']> }) {
  const script = podcast.script ?? []
  const [playing, setPlaying] = useState(false)
  const [line, setLine] = useState(-1)
  const [rate, setRate] = useState(1)
  const cancelled = useRef(false)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => { cancelled.current = true; if (canSpeak) speechSynthesis.cancel() }, [canSpeak])

  const speakFrom = (start: number) => {
    if (!canSpeak) return
    speechSynthesis.cancel()
    cancelled.current = false
    const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('tr'))
    const speakers = [...new Set(script.map((l) => l.speaker))]
    const say = (i: number) => {
      if (cancelled.current || i >= script.length) { setPlaying(false); setLine(-1); return }
      const l: PodcastLine = script[i]
      const u = new SpeechSynthesisUtterance(l.text.replace(/`/g, ''))
      u.lang = 'tr-TR'
      u.rate = rate
      const si = speakers.indexOf(l.speaker)
      if (voices.length) u.voice = voices[si % voices.length]
      u.pitch = si % 2 === 0 ? 1 : 1.25
      u.onend = () => say(i + 1)
      setLine(i)
      speechSynthesis.speak(u)
    }
    setPlaying(true)
    say(start)
  }
  const stop = () => { cancelled.current = true; speechSynthesis.cancel(); setPlaying(false) }

  return (
    <div className="stack">
      {podcast.audioUrl && <audio className="audio" src={podcast.audioUrl} controls />}
      {script.length > 0 && (
        <>
          {canSpeak && (
            <div className="card row gap">
              <button className="btn" onClick={() => (playing ? stop() : speakFrom(line >= 0 ? line : 0))}>
                {playing ? <><Pause size={18} /> Durdur</> : <><Play size={18} /> Sesli dinle</>}
              </button>
              <span className="grow muted small">Hız {rate.toFixed(2)}x</span>
              <button className="icon-btn small" aria-label="Yavaş" onClick={() => setRate(Math.max(0.5, rate - 0.25))}><Minus size={18} /></button>
              <button className="icon-btn small" aria-label="Hızlı" onClick={() => setRate(Math.min(2, rate + 0.25))}><Plus size={18} /></button>
            </div>
          )}
          <div className="dialog">
            {script.map((l, i) => (
              <button
                key={i}
                className={`bubble ${i === line ? 'active' : ''} ${l.speaker === script[0].speaker ? 'a' : 'b'}`}
                onClick={() => speakFrom(i)}
              >
                <span className="speaker">{l.speaker}</span>
                {inlineText(l.text)}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Reveal({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return open ? <div className="reveal">{children}</div> : (
    <button className="btn ghost small" onClick={() => setOpen(true)}>{label}</button>
  )
}

export function CauseEffectView({ items }: { items: CauseEffect[] }) {
  return (
    <div className="stack">
      <p className="muted small">Önce sebebi okuyun ve sonucunu tahmin edin, sonra açın.</p>
      {items.map((c, i) => (
        <div className="card ce" key={i}>
          <div className="ce-box cause"><span className="label">Sebep</span>{inlineText(c.cause)}</div>
          <ArrowDown className="ce-arrow" size={20} />
          <Reveal label="Sonucu göster">
            <div className="ce-box effect"><span className="label">Sonuç</span>{inlineText(c.effect)}</div>
            {c.explanation && <p className="muted small">{inlineText(c.explanation)}</p>}
          </Reveal>
        </div>
      ))}
    </div>
  )
}

export function MetaphorsView({ items }: { items: Metaphor[] }) {
  return (
    <div className="stack">
      {items.map((m, i) => (
        <div className="card" key={i}>
          <span className="chip">{m.concept}</span>
          <h3 className="metaphor">“{m.metaphor}”</h3>
          <p>{inlineText(m.explanation)}</p>
        </div>
      ))}
    </div>
  )
}

export function DailyLifeView({ items }: { items: DailyLifeExample[] }) {
  return (
    <div className="stack">
      {items.map((d, i) => (
        <div className="card" key={i}>
          <span className="chip">{d.concept}</span>
          <p>{inlineText(d.example)}</p>
        </div>
      ))}
    </div>
  )
}

export function ComparisonView({ items }: { items: Comparison[] }) {
  return (
    <div className="stack">
      {items.map((c, i) => (
        <div className="card" key={i}>
          <h3>{c.title}</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th />{c.subjects.map((s) => <th key={s}>{s}</th>)}</tr>
              </thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.criterion}>
                    <th>{r.criterion}</th>
                    {r.values.map((v, k) => <td key={k}>{inlineText(v)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ProsConsView({ items }: { items: ProsCons[] }) {
  return (
    <div className="stack">
      {items.map((p, i) => (
        <div className="card" key={i}>
          <h3>{p.topic}</h3>
          <div className="proscons">
            <div className="pros"><span className="label">Artılar</span><ul>{p.pros.map((x, k) => <li key={k}>{inlineText(x)}</li>)}</ul></div>
            <div className="cons"><span className="label">Eksiler</span><ul>{p.cons.map((x, k) => <li key={k}>{inlineText(x)}</li>)}</ul></div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Kullanıcının yazdığı cevaplar cihazda saklanır */
function NoteBox({ storageKey, placeholder }: { storageKey: string; placeholder: string }) {
  const key = `la.note.${storageKey}`
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? '')
  return (
    <textarea
      className="input"
      rows={4}
      value={value}
      placeholder={placeholder}
      onChange={(e) => { setValue(e.target.value); localStorage.setItem(key, e.target.value) }}
    />
  )
}

export function DiscussionView({ items, noteKey }: { items: Discussion[]; noteKey: string }) {
  return (
    <div className="stack">
      {items.map((d, i) => (
        <div className="card stack" key={i}>
          <h3>{i + 1}. {inlineText(d.question)}</h3>
          <NoteBox storageKey={`${noteKey}.d${i}`} placeholder="Düşüncelerinizi yazın (cihazınıza kaydedilir)…" />
          {d.points && d.points.length > 0 && (
            <Reveal label="Değinilebilecek noktalar">
              <ul>{d.points.map((p, k) => <li key={k}>{inlineText(p)}</li>)}</ul>
            </Reveal>
          )}
        </div>
      ))}
    </div>
  )
}

export function CriticalThinkingView({ items, noteKey }: { items: CriticalThinking[]; noteKey: string }) {
  return (
    <div className="stack">
      {items.map((c, i) => (
        <div className="card stack" key={i}>
          <div className="scenario"><span className="label">Senaryo</span>{inlineText(c.scenario)}</div>
          <h3>{inlineText(c.question)}</h3>
          <NoteBox storageKey={`${noteKey}.c${i}`} placeholder="Gerekçenizle birlikte cevaplayın…" />
          {c.guidance && <Reveal label="Değerlendirme rehberi"><p>{inlineText(c.guidance)}</p></Reveal>}
        </div>
      ))}
    </div>
  )
}
