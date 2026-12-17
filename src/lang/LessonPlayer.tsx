import { Check, Mic, Volume2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ProgressBar } from '../components/ui'
import { recordSession } from '../store/progress'
import type { VocabItem } from '../types'
import { shuffle } from '../util'
import type { Exercise } from './session'
import { tokenize } from './session'
import { canSpeak, listenOnce, normText, similarity, speak } from './speech'
import { addXp, langStore, markSeen, recordWord, streak, wordKey } from './store'

const XP_PER_CORRECT = 10

interface Feedback { ok: boolean; answer?: string; speakText?: string; note?: string }

function levenshtein(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

function SpeakButton({ text, lang, big }: { text: string; lang: string; big?: boolean }) {
  if (!canSpeak()) return null
  return (
    <button className={`speak-btn ${big ? 'big' : ''}`} aria-label="Dinle" onClick={(e) => { e.stopPropagation(); speak(text, lang) }}>
      <Volume2 size={big ? 34 : 20} />
    </button>
  )
}

interface Props {
  courseId: string
  lang: string
  /** Dilin Türkçe adı, örn. İngilizce */
  langName: string
  exercises: Exercise[]
  onExit: () => void
  onRestart?: () => void
}

export function LessonPlayer({ courseId, lang, langName, exercises, onExit, onRestart }: Props) {
  const [queue, setQueue] = useState(exercises)
  const [pos, setPos] = useState(0)
  const [fb, setFb] = useState<Feedback | null>(null)
  const attempted = useRef(new Set<string>())
  const requeued = useRef(new Set<string>())
  const [stats, setStats] = useState({ correct: 0, total: 0 })
  const [finished, setFinished] = useState(false)
  const ex = queue[pos]

  const key = (w: VocabItem) => wordKey(courseId, w.en)

  const answer = (ok: boolean, f: Omit<Feedback, 'ok'> = {}, words: VocabItem[] = []) => {
    if (fb) return
    setFb({ ok, ...f })
    if (!attempted.current.has(ex.id)) {
      attempted.current.add(ex.id)
      setStats((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
      for (const w of words) recordWord(key(w), ok)
    }
    if (!ok && !requeued.current.has(ex.id)) {
      requeued.current.add(ex.id)
      setQueue((q) => [...q, ex])
    }
  }

  const next = () => {
    setFb(null)
    if (pos + 1 >= queue.length) {
      addXp(stats.correct * XP_PER_CORRECT + 5)
      recordSession({ courseId, activity: 'lesson', correct: stats.correct, total: stats.total })
      setFinished(true)
    } else setPos(pos + 1)
  }

  // Enter: devam
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && fb) { e.preventDefault(); next() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (finished || !ex) {
    const s = langStore.get()
    const xp = stats.correct * XP_PER_CORRECT + 5
    const acc = stats.total ? Math.round((stats.correct / stats.total) * 100) : 100
    return (
      <div className="lesson-done">
        <div className="done-emoji">{acc >= 80 ? '🎉' : acc >= 50 ? '💪' : '🌱'}</div>
        <h2>{acc >= 80 ? 'Harika iş!' : acc >= 50 ? 'İyi gidiyorsun!' : 'Pratik yaptıkça gelişeceksin!'}</h2>
        <div className="grid three stats">
          <div className="card stat"><b>+{xp}</b><span>XP</span></div>
          <div className="card stat"><b>%{acc}</b><span>doğruluk</span></div>
          <div className="card stat"><b>🔥 {streak(s.xp)}</b><span>gün seri</span></div>
        </div>
        <p className="muted small">Yanlış yaptığın kelimeler yakında tekrar karşına çıkacak; bildiklerin daha seyrek sorulacak.</p>
        <div className="row gap wrap center">
          {onRestart && <button className="btn" onClick={onRestart}>Yeni ders</button>}
          <button className="btn ghost" onClick={onExit}>Bitir</button>
        </div>
      </div>
    )
  }

  const needsCheck = ex.type === 'type' || ex.type === 'build' || ex.type === 'speak'
  return (
    <div className="lesson">
      <div className="lesson-top">
        <button className="icon-btn small" aria-label="Çık" onClick={onExit}><X size={20} /></button>
        <div className="grow"><ProgressBar value={pos} max={queue.length} /></div>
      </div>
      <div className="lesson-body" key={ex.id + ':' + pos}>
        {ex.type === 'intro' && <Intro word={ex.word} lang={lang} onSeen={() => markSeen(key(ex.word))} onNext={next} />}
        {ex.type === 'choose' && <Choose ex={ex} lang={lang} langName={langName} fb={fb} onAnswer={answer} />}
        {ex.type === 'type' && <TypeIt word={ex.word} lang={lang} langName={langName} fb={fb} onAnswer={answer} />}
        {ex.type === 'build' && <Build ex={ex} lang={lang} langName={langName} fb={fb} onAnswer={answer} />}
        {ex.type === 'pairs' && <Pairs words={ex.words} lang={lang} courseId={courseId} onAnswer={answer} />}
        {ex.type === 'speak' && <Speak ex={ex} lang={lang} fb={fb} onAnswer={answer} onSkip={next} />}
      </div>
      {fb && (
        <div className={`lesson-feedback ${fb.ok ? 'ok' : 'bad'}`}>
          <div className="grow">
            <b>{fb.ok ? <><Check size={20} /> {fb.note ?? 'Doğru!'}</> : <><X size={20} /> Doğru cevap:</>}</b>
            {!fb.ok && fb.answer && <p className="fb-answer">{fb.answer}</p>}
            {fb.ok && fb.answer && <p className="fb-answer small">{fb.answer}</p>}
          </div>
          {fb.speakText && <SpeakButton text={fb.speakText} lang={lang} />}
          <button className={`btn ${fb.ok ? 'ok' : 'bad'}`} onClick={next} autoFocus>Devam</button>
        </div>
      )}
      {!fb && needsCheck && <div className="lesson-spacer" />}
    </div>
  )
}

function Intro({ word, lang, onSeen, onNext }: { word: VocabItem; lang: string; onSeen: () => void; onNext: () => void }) {
  useEffect(() => { onSeen(); speak(word.en, lang) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ex intro">
      <span className="ex-label">Yeni kelime</span>
      {word.emoji && <div className="big-emoji">{word.emoji}</div>}
      <div className="row gap center"><h2 className="ex-word">{word.en}</h2><SpeakButton text={word.en} lang={lang} /></div>
      <p className="ex-tr">{word.tr}</p>
      {word.example && (
        <div className="example">
          <div className="row gap"><span className="grow">{word.example}</span><SpeakButton text={word.example} lang={lang} /></div>
          {word.exampleTr && <span className="muted small">{word.exampleTr}</span>}
        </div>
      )}
      <button className="btn wide" onClick={onNext} autoFocus>Anladım, devam</button>
    </div>
  )
}

type AnswerFn = (ok: boolean, f?: Omit<Feedback, 'ok'>, words?: VocabItem[]) => void

function Choose({ ex, lang, langName, fb, onAnswer }: { ex: Extract<Exercise, { type: 'choose' }>; lang: string; langName: string; fb: Feedback | null; onAnswer: AnswerFn }) {
  const { word, mode, options } = ex
  const correct = mode === 'en-tr' ? word.tr : word.en
  const [picked, setPicked] = useState<string | null>(null)
  useEffect(() => { if (mode === 'en-tr' || mode === 'listen') speak(word.en, lang) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (o: string) => {
    if (fb) return
    setPicked(o)
    if (mode !== 'en-tr') speak(o, lang)
    onAnswer(o === correct, { answer: `${word.en} = ${word.tr}`, speakText: word.en }, [word])
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= options.length) pick(options[n - 1]) }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div className="ex">
      <span className="ex-label">
        {mode === 'en-tr' ? 'Bu kelimenin anlamı ne?' : mode === 'tr-en' ? `${langName} karşılığı hangisi?` : mode === 'picture' ? 'Bu resim hangi kelime?' : 'Duyduğun kelimeyi seç'}
      </span>
      {mode === 'en-tr' && <div className="row gap center"><h2 className="ex-word">{word.en}</h2><SpeakButton text={word.en} lang={lang} /></div>}
      {mode === 'tr-en' && <h2 className="ex-word">{word.emoji ? word.emoji + ' ' : ''}{word.tr}</h2>}
      {mode === 'picture' && <div className="big-emoji">{word.emoji}</div>}
      {mode === 'listen' && <div className="row center"><SpeakButton text={word.en} lang={lang} big /></div>}
      <div className="options">
        {options.map((o, i) => (
          <button key={o} disabled={!!fb}
            className={`option ${fb ? (o === correct ? 'correct' : o === picked ? 'wrong' : 'dim') : ''}`}
            onClick={() => pick(o)}>
            <span className="opt-key">{i + 1}</span>{o}
          </button>
        ))}
      </div>
    </div>
  )
}

function TypeIt({ word, lang, langName, fb, onAnswer }: { word: VocabItem; lang: string; langName: string; fb: Feedback | null; onAnswer: AnswerFn }) {
  const [value, setValue] = useState('')
  const check = () => {
    const v = normText(value)
    const targets = [word.en, ...(word.alt ?? [])].map(normText)
    if (targets.includes(v)) return onAnswer(true, { speakText: word.en }, [word])
    const close = targets.some((t) => t.length >= 5 && levenshtein(v, t) === 1)
    if (close) return onAnswer(true, { note: 'Doğru! Küçük bir yazım hatası var:', answer: word.en, speakText: word.en }, [word])
    onAnswer(false, { answer: word.en, speakText: word.en }, [word])
  }
  return (
    <div className="ex">
      <span className="ex-label">{langName} karşılığını yaz</span>
      {word.emoji && <div className="big-emoji small">{word.emoji}</div>}
      <h2 className="ex-word">{word.tr}</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (!fb && value.trim()) check() }}>
        <input className="input big" value={value} onChange={(e) => setValue(e.target.value)} disabled={!!fb}
          autoFocus autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="Yaz…" />
        {!fb && <button className="btn wide" disabled={!value.trim()}>Kontrol et</button>}
      </form>
      {fb && <SpeakButton text={word.en} lang={lang} />}
    </div>
  )
}

function Build({ ex, lang, langName, fb, onAnswer }: { ex: Extract<Exercise, { type: 'build' }>; lang: string; langName: string; fb: Feedback | null; onAnswer: AnswerFn }) {
  const tiles = useMemo(() => ex.tiles.map((t, i) => ({ t, i })), [ex])
  const [chosen, setChosen] = useState<number[]>([])
  useEffect(() => { if (ex.listen) speak(ex.sentence.en, lang) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const check = () => {
    const said = chosen.map((i) => tiles[i].t).join(' ')
    const ok = normText(said) === normText(tokenize(ex.sentence.en).join(' '))
    onAnswer(ok, { answer: ok ? ex.sentence.tr : `${ex.sentence.en} (${ex.sentence.tr})`, speakText: ex.sentence.en })
    if (ok) speak(ex.sentence.en, lang)
  }
  return (
    <div className="ex">
      <span className="ex-label">{ex.listen ? 'Duyduğun cümleyi kur' : `Bu cümleyi ${langName} olarak kur`}</span>
      {ex.listen
        ? <div className="row center"><SpeakButton text={ex.sentence.en} lang={lang} big /></div>
        : <h2 className="ex-sentence">{ex.sentence.tr}</h2>}
      <div className="answer-line">
        {chosen.map((i) => (
          <button key={i} className="tile-word" disabled={!!fb} onClick={() => setChosen(chosen.filter((c) => c !== i))}>{tiles[i].t}</button>
        ))}
      </div>
      <div className="word-bank">
        {tiles.map(({ t, i }) => (
          <button key={i} className={`tile-word ${chosen.includes(i) ? 'used' : ''}`} disabled={!!fb || chosen.includes(i)}
            onClick={() => setChosen([...chosen, i])}>{t}</button>
        ))}
      </div>
      {!fb && <button className="btn wide" disabled={!chosen.length} onClick={check}>Kontrol et</button>}
    </div>
  )
}

function Pairs({ words, lang, courseId, onAnswer }: { words: VocabItem[]; lang: string; courseId: string; onAnswer: AnswerFn }) {
  const left = useMemo(() => shuffle(words), [words])
  const right = useMemo(() => shuffle(words), [words])
  const [sel, setSel] = useState<VocabItem | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [wrongFlash, setWrongFlash] = useState<string | null>(null)
  const missed = useRef(new Set<string>())

  const pickRight = (w: VocabItem) => {
    if (!sel || done.has(w.en)) return
    if (w.en === sel.en) {
      const d = new Set(done).add(w.en)
      setDone(d)
      setSel(null)
      if (d.size === words.length) {
        for (const x of words) recordWord(wordKey(courseId, x.en), !missed.current.has(x.en))
        onAnswer(missed.current.size === 0, { note: missed.current.size ? undefined : 'Hepsi doğru!' })
      }
    } else {
      missed.current.add(sel.en)
      setWrongFlash(w.en)
      setTimeout(() => setWrongFlash(null), 450)
    }
  }
  return (
    <div className="ex">
      <span className="ex-label">Eşleri bul</span>
      <div className="match">
        <div className="col">
          {left.map((w) => (
            <button key={w.en} disabled={done.has(w.en)}
              className={`option ${done.has(w.en) ? 'correct' : sel?.en === w.en ? 'selected' : ''}`}
              onClick={() => { setSel(w); speak(w.en, lang) }}>{w.en}</button>
          ))}
        </div>
        <div className="col">
          {right.map((w) => (
            <button key={w.en} disabled={done.has(w.en)}
              className={`option ${done.has(w.en) ? 'correct' : wrongFlash === w.en ? 'wrong' : ''}`}
              onClick={() => pickRight(w)}>{w.tr}</button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Speak({ ex, lang, fb, onAnswer, onSkip }: { ex: Extract<Exercise, { type: 'speak' }>; lang: string; fb: Feedback | null; onAnswer: AnswerFn; onSkip: () => void }) {
  const [state, setState] = useState<'idle' | 'listening'>('idle')
  const [msg, setMsg] = useState<string | null>(null)
  const start = async () => {
    setState('listening'); setMsg(null)
    try {
      const alts = await listenOnce(lang)
      const best = Math.max(...alts.map((a) => similarity(a, ex.sentence.en)))
      setState('idle')
      if (best >= 0.8) onAnswer(true, { note: 'Harika telaffuz!', answer: `Duyulan: "${alts[0]}"`, speakText: ex.sentence.en })
      else setMsg(`Duyulan: "${alts[0] ?? ''}". Tekrar dene ya da cümleyi dinleyip öyle söyle.`)
    } catch (e) {
      setState('idle'); setMsg((e as Error).message)
    }
  }
  return (
    <div className="ex">
      <span className="ex-label">Bu cümleyi sesli söyle</span>
      <div className="row gap center"><h2 className="ex-sentence">{ex.sentence.en}</h2><SpeakButton text={ex.sentence.en} lang={lang} /></div>
      <p className="ex-tr">{ex.sentence.tr}</p>
      {!fb && (
        <>
          <button className={`mic-btn ${state}`} onClick={start} disabled={state === 'listening'}>
            <Mic size={34} /><span>{state === 'listening' ? 'Dinliyorum…' : 'Konuşmak için dokun'}</span>
          </button>
          {msg && <p className="muted small center-text">{msg}</p>}
          <button className="btn ghost small" onClick={onSkip}>Şimdi konuşamıyorum</button>
        </>
      )}
    </div>
  )
}
