import { Check, RotateCcw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { inlineText } from '../components/RichText'
import { ProgressBar } from '../components/ui'
import { getAllCourses } from '../store/courses'
import { recordAnswer } from '../store/progress'
import type { FillBlank, QuestionRef, ShortAnswer, TrueFalse } from '../types'
import { normalizeAnswer, percent, shuffle } from '../util'

type Resolved =
  | { ref: QuestionRef; kind: 'trueFalse'; item: TrueFalse; source: string }
  | { ref: QuestionRef; kind: 'fillBlanks'; item: FillBlank; source: string }
  | { ref: QuestionRef; kind: 'shortAnswer'; item: ShortAnswer; source: string }

export function resolveQuestions(refs: QuestionRef[]): Resolved[] {
  const courses = getAllCourses()
  const out: Resolved[] = []
  for (const ref of refs) {
    const course = courses.find((c) => c.id === ref.courseId)
    const unit = course?.units.find((u) => u.id === ref.unitId)
    const item = unit?.content[ref.kind]?.[ref.index]
    if (!course || !unit || !item) continue
    const source = `${course.title} · Ünite ${unit.number}`
    out.push({ ref, kind: ref.kind, item, source } as Resolved)
  }
  return out
}

/** Bir ünitedeki belirli türdeki tüm soruların referansları */
export function unitRefs(courseId: string, unitId: string, kind: QuestionRef['kind'], count: number): QuestionRef[] {
  return Array.from({ length: count }, (_, index) => ({ courseId, unitId, kind, index }))
}

interface Props {
  refs: QuestionRef[]
  onFinish?: (correct: number, total: number) => void
  showSource?: boolean
}

export function QuizRunner({ refs, onFinish, showSource }: Props) {
  const [round, setRound] = useState(0)
  const [activeRefs, setActiveRefs] = useState(refs)
  const questions = useMemo(() => resolveQuestions(activeRefs), [activeRefs])
  const [pos, setPos] = useState(0)
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [results, setResults] = useState<{ ref: QuestionRef; ok: boolean }[]>([])

  if (questions.length === 0) return <p className="muted">Bu bölümde soru yok.</p>

  const finished = pos >= questions.length
  if (finished) {
    const correct = results.filter((r) => r.ok).length
    const wrong = results.filter((r) => !r.ok).map((r) => r.ref)
    return (
      <div className="card result">
        <div className="score">{percent(correct, results.length)}%</div>
        <p>{results.length} sorudan <b>{correct}</b> doğru, <b>{wrong.length}</b> yanlış.</p>
        <p className="muted small">Yanlışlarınız Ana Sayfa'daki <b>Hızlı Tekrar</b> listesine eklendi.</p>
        <div className="row gap">
          {wrong.length > 0 && (
            <button className="btn" onClick={() => {
              setActiveRefs(wrong); setPos(0); setResults([]); setAnswered(null); setRound(round + 1)
            }}>
              <RotateCcw size={18} /> Yanlışları tekrar et
            </button>
          )}
          <button className="btn ghost" onClick={() => {
            setActiveRefs(shuffle(refs)); setPos(0); setResults([]); setAnswered(null); setRound(round + 1)
          }}>
            Baştan başla
          </button>
        </div>
      </div>
    )
  }

  const q = questions[pos]
  const answer = (ok: boolean) => {
    if (answered !== null) return
    setAnswered(ok)
    recordAnswer(q.ref, ok)
    setResults((r) => [...r, { ref: q.ref, ok }])
  }
  const next = () => {
    const nextPos = pos + 1
    if (nextPos >= questions.length) {
      const all = [...results]
      onFinish?.(all.filter((r) => r.ok).length, all.length)
    }
    setPos(nextPos)
    setAnswered(null)
  }

  return (
    <div className="quiz">
      <div className="quiz-top">
        <span className="muted small">Soru {pos + 1} / {questions.length}</span>
        <ProgressBar value={pos} max={questions.length} />
      </div>
      {showSource && <p className="muted small">{q.source}</p>}
      <div className="card question" key={`${round}-${pos}`}>
        {q.kind === 'trueFalse' && <TrueFalseQ item={q.item} answered={answered} onAnswer={answer} />}
        {q.kind === 'fillBlanks' && <FillBlankQ item={q.item} answered={answered} onAnswer={answer} />}
        {q.kind === 'shortAnswer' && <ShortAnswerQ item={q.item} answered={answered} onAnswer={answer} />}
      </div>
      {answered !== null && (
        <button className="btn wide" onClick={next}>
          {pos + 1 < questions.length ? 'Sonraki soru' : 'Sonucu gör'}
        </button>
      )}
    </div>
  )
}

interface QProps<T> { item: T; answered: boolean | null; onAnswer: (ok: boolean) => void }

function Feedback({ ok, children }: { ok: boolean; children?: React.ReactNode }) {
  return (
    <div className={`feedback ${ok ? 'ok' : 'bad'}`}>
      <b>{ok ? <><Check size={18} /> Doğru!</> : <><X size={18} /> Yanlış</>}</b>
      {children && <div>{children}</div>}
    </div>
  )
}

function TrueFalseQ({ item, answered, onAnswer }: QProps<TrueFalse>) {
  const [picked, setPicked] = useState<boolean | null>(null)
  const pick = (v: boolean) => { setPicked(v); onAnswer(v === item.answer) }
  const cls = (v: boolean) =>
    answered === null ? '' : v === item.answer ? 'correct' : v === picked ? 'wrong' : 'dim'
  return (
    <>
      <p className="q-text">{inlineText(item.statement)}</p>
      <div className="choices two">
        <button className={`choice ${cls(true)}`} disabled={answered !== null} onClick={() => pick(true)}>Doğru</button>
        <button className={`choice ${cls(false)}`} disabled={answered !== null} onClick={() => pick(false)}>Yanlış</button>
      </div>
      {answered !== null && (
        <Feedback ok={answered}>
          {!answered && <>Doğru cevap: <b>{item.answer ? 'Doğru' : 'Yanlış'}</b>. </>}
          {item.explanation}
        </Feedback>
      )}
    </>
  )
}

function FillBlankQ({ item, answered, onAnswer }: QProps<FillBlank>) {
  const [value, setValue] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const options = useMemo(() => (item.options?.length ? shuffle(item.options) : null), [item])
  const [before, ...rest] = item.text.split('___')
  const after = rest.join('___')
  const shown = answered === null ? (picked ?? value) || '\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0' : picked ?? value
  const check = (v: string) => onAnswer(normalizeAnswer(v) === normalizeAnswer(item.answer))

  return (
    <>
      <p className="q-text">
        {inlineText(before)}
        <span className={`blank ${answered === null ? '' : answered ? 'ok' : 'bad'}`}>{shown}</span>
        {inlineText(after)}
      </p>
      {options ? (
        <div className="choices">
          {options.map((o) => (
            <button
              key={o}
              disabled={answered !== null}
              className={`choice ${answered === null ? '' : o === item.answer ? 'correct' : o === picked ? 'wrong' : 'dim'}`}
              onClick={() => { setPicked(o); check(o) }}
            >
              {o}
            </button>
          ))}
        </div>
      ) : (
        <form className="row gap" onSubmit={(e) => { e.preventDefault(); if (value.trim()) check(value) }}>
          <input
            className="input"
            value={value}
            disabled={answered !== null}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Boşluğa gelecek ifade"
            autoFocus
          />
          <button className="btn" disabled={answered !== null || !value.trim()}>Kontrol</button>
        </form>
      )}
      {answered !== null && (
        <Feedback ok={answered}>
          {!answered && <>Doğru cevap: <b>{item.answer}</b>. </>}
          {item.explanation}
        </Feedback>
      )}
    </>
  )
}

function ShortAnswerQ({ item, answered, onAnswer }: QProps<ShortAnswer>) {
  const [value, setValue] = useState('')
  const [revealed, setRevealed] = useState(false)
  return (
    <>
      <p className="q-text">{inlineText(item.question)}</p>
      <textarea
        className="input"
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Cevabınızı kendi cümlelerinizle yazın…"
        disabled={revealed}
      />
      {!revealed ? (
        <button className="btn" onClick={() => setRevealed(true)}>Örnek cevabı göster</button>
      ) : (
        <>
          <div className="model-answer"><span className="muted small">Örnek cevap</span><p>{inlineText(item.answer)}</p></div>
          {answered === null ? (
            <div className="row gap">
              <span className="muted small grow">Cevabınız örnekle örtüşüyor mu?</span>
              <button className="btn ok" onClick={() => onAnswer(true)}><Check size={18} /> Bildim</button>
              <button className="btn bad" onClick={() => onAnswer(false)}><X size={18} /> Bilemedim</button>
            </div>
          ) : (
            <Feedback ok={answered} />
          )}
        </>
      )}
    </>
  )
}
