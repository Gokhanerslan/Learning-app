import { Flame, Languages, RotateCcw, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../components/Layout'
import { BackHeader, Empty, ProgressBar } from '../components/ui'
import { LessonPlayer } from '../lang/LessonPlayer'
import { buildReview, buildUnitLesson, dueCount, unitProgress } from '../lang/session'
import { canListen, canSpeak } from '../lang/speech'
import { langStore, setDailyGoal, streak, today } from '../lang/store'
import { findUnit, useCourse, useCourses } from '../store/courses'
import type { Course } from '../types'

const caps = () => ({ tts: canSpeak(), mic: canListen() })

/** /dil/:courseId/:unitId — bir ünitenin dersi */
export function LanguageLessonPage() {
  const { courseId, unitId } = useParams()
  const navigate = useNavigate()
  const course = useCourse(courseId)
  const unit = findUnit(course, unitId)
  const [round, setRound] = useState(0)
  const exercises = useMemo(
    () => (course && unit ? buildUnitLesson(course, unit, caps()) : []),
    [course, unit, round], // eslint-disable-line react-hooks/exhaustive-deps
  )
  if (!course || !unit?.lang) return <Page header={<BackHeader title="Bulunamadı" />}><Empty>Bu ünitede dil dersi yok.</Empty></Page>
  const back = `/ders/${course.id}/unite/${unit.id}`
  return (
    <div className="lesson-page">
      <LessonPlayer key={round} courseId={course.id} lang={course.language?.code ?? 'en-US'} langName={course.language?.name ?? 'İngilizce'} exercises={exercises}
        onExit={() => navigate(back)} onRestart={() => setRound(round + 1)} />
    </div>
  )
}

/** /dil/:courseId/tekrar — aralıklı tekrar oturumu */
export function LanguageReviewPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const course = useCourse(courseId)
  const [round, setRound] = useState(0)
  const exercises = useMemo(() => (course ? buildReview(course, caps()) : []), [course, round]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!course) return <Page header={<BackHeader title="Bulunamadı" />}><Empty>Ders bulunamadı.</Empty></Page>
  if (!exercises.length)
    return (
      <Page header={<BackHeader title="Kelime tekrarı" subtitle={course.title} />}>
        <Empty>Henüz öğrendiğin kelime yok. Önce bir üniteden ders yap.</Empty>
      </Page>
    )
  return (
    <div className="lesson-page">
      <LessonPlayer key={round} courseId={course.id} lang={course.language?.code ?? 'en-US'} langName={course.language?.name ?? 'İngilizce'} exercises={exercises}
        onExit={() => navigate(`/ders/${course.id}`)} onRestart={() => setRound(round + 1)} />
    </div>
  )
}

/** Ana sayfadaki dil kartı: seri, günlük hedef, tekrar bekleyen kelimeler */
export function LanguageHomeCard() {
  const courses = useCourses().filter((c) => c.language && c.units.some((u) => u.lang))
  const s = langStore.use()
  if (!courses.length) return null
  const xpToday = s.xp[today()] ?? 0
  const st = streak(s.xp)
  return (
    <div className="card lang-card">
      <div className="row gap">
        <span className="tile-icon"><Languages size={24} /></span>
        <h3 className="grow">Dil Antrenmanı</h3>
        <span className="streak"><Flame size={18} /> {st} gün</span>
      </div>
      <div className="row gap">
        <Target size={16} className="muted" />
        <span className="small grow">Günlük hedef: {Math.min(xpToday, s.dailyGoal)} / {s.dailyGoal} XP</span>
        <select className="input mini" value={s.dailyGoal} onChange={(e) => setDailyGoal(Number(e.target.value))} aria-label="Günlük hedef">
          {[20, 50, 100, 150].map((g) => <option key={g} value={g}>{g} XP</option>)}
        </select>
      </div>
      <ProgressBar value={Math.min(xpToday, s.dailyGoal)} max={s.dailyGoal} />
      {courses.map((c) => <CourseLangRow key={c.id} course={c} />)}
    </div>
  )
}

function CourseLangRow({ course }: { course: Course }) {
  const { words } = langStore.use()
  const due = dueCount(course, words)
  const next = course.units.find((u) => {
    const p = unitProgress(course, u, words)
    return u.lang && p.seen < p.total
  }) ?? course.units.find((u) => u.lang)
  return (
    <div className="row gap wrap">
      <span className="grow small"><b>{course.title}</b></span>
      {due > 0 && <Link className="btn small" to={`/dil/${course.id}/tekrar`}><RotateCcw size={16} /> {due} kelime tekrarı</Link>}
      {next && <Link className="btn small ghost" to={`/dil/${course.id}/${next.id}`}>Ünite {next.number} dersine devam</Link>}
    </div>
  )
}

/** Ünite sayfasının üstünde: dil dersini başlat + ilerleme */
export function LanguageUnitHero({ course, unitId }: { course: Course; unitId: string }) {
  const { words } = langStore.use()
  const unit = findUnit(course, unitId)
  if (!unit?.lang) return null
  const p = unitProgress(course, unit, words)
  return (
    <div className="card lang-hero">
      <div className="row gap">
        <span className="hero-emoji">{unit.lang.vocab[0]?.emoji ?? '🗣️'}</span>
        <div className="grow">
          <h3>Dil Antrenmanı</h3>
          <p className="small muted">{p.seen} / {p.total} kelime görüldü · {p.learned} kelime kalıcı öğrenildi</p>
        </div>
      </div>
      <ProgressBar value={p.seen + p.learned} max={p.total * 2} />
      <div className="row gap wrap">
        <Link className="btn grow" to={`/dil/${course.id}/${unit.id}`}>{p.seen === 0 ? 'Derse başla' : p.seen < p.total ? 'Derse devam et' : 'Pratik yap'}</Link>
        {dueCount(course, words) > 0 && <Link className="btn ghost" to={`/dil/${course.id}/tekrar`}><RotateCcw size={16} /> Tekrar</Link>}
      </div>
    </div>
  )
}
