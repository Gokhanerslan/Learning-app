import { BarChart3, GraduationCap, Moon, RotateCcw, Search, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { QuizRunner } from '../activities/QuizRunner'
import { activityMeta } from '../activities/registry'
import { Page } from '../components/Layout'
import { BackHeader, Empty } from '../components/ui'
import { readyUnitCount, useCourses } from '../store/courses'
import { progressStore, recordSession, startOfWeek } from '../store/progress'
import { applyTheme, settingsStore } from '../store/settings'
import type { QuestionKind, QuestionRef } from '../types'
import { percent, shuffle } from '../util'
import { LanguageHomeCard } from './LanguagePages'
import { CourseList } from './LearnPages'

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'İyi geceler'
  if (h < 12) return 'Günaydın'
  if (h < 18) return 'İyi günler'
  return 'İyi akşamlar'
}

export function HomePage() {
  const settings = settingsStore.use()
  const { mistakes, events } = progressStore.use()
  const courses = useCourses()
  const mistakeCount = Object.keys(mistakes).length
  const weekStart = startOfWeek()
  const weekCount = events.filter((e) => new Date(e.at) >= weekStart).length

  const toggleTheme = () => {
    const theme = settings.theme === 'dark' ? 'light' : 'dark'
    settingsStore.set({ ...settings, theme })
    applyTheme(theme)
  }

  return (
    <Page
      header={
        <div className="home-header">
          <span className="avatar"><GraduationCap size={30} /></span>
          <div className="grow">
            <p className="muted">{greeting()} 👋</p>
            <h1>{settings.name}</h1>
          </div>
          <button className="icon-btn" aria-label="Tema" onClick={toggleTheme}>
            {settings.theme === 'dark' ? <Sun size={26} /> : <Moon size={26} />}
          </button>
          <Link to="/ara" className="icon-btn round" aria-label="Ara"><Search size={24} /></Link>
        </div>
      }
    >
      <div className="grid two">
        <Link to="/tekrar" className="big-card">
          <span className="tile-icon"><RotateCcw size={26} /></span>
          <span className="tile-title">Hızlı Tekrar</span>
          <span className="pill">{mistakeCount ? `${mistakeCount} soru` : 'Karışık'}</span>
        </Link>
        <Link to="/ozet" className="big-card">
          <span className="tile-icon"><BarChart3 size={26} /></span>
          <span className="tile-title">Çalışma Özeti</span>
          <span className="pill">{weekCount ? `Bu hafta ${weekCount}` : 'Bu hafta'}</span>
        </Link>
      </div>
      <LanguageHomeCard />
      <div className="row gap">
        <h2 className="section-title grow">Çalışmaya hazır dersler</h2>
        <Link to="/ogrenme" className="link small">Tüm dersler →</Link>
      </div>
      <CourseList courses={courses.filter((c) => readyUnitCount(c) > 0)} />
    </Page>
  )
}

const QUIZ_KINDS: QuestionKind[] = ['trueFalse', 'fillBlanks', 'shortAnswer']

function useAllQuestionRefs(filter?: (courseId: string, unitScope: string) => boolean) {
  const courses = useCourses()
  return useMemo(() => {
    const refs: QuestionRef[] = []
    for (const c of courses)
      for (const u of c.units) {
        if (filter && !filter(c.id, u.examScope ?? 'all')) continue
        for (const kind of QUIZ_KINDS)
          (u.content[kind] ?? []).forEach((_, index) => refs.push({ courseId: c.id, unitId: u.id, kind, index }))
      }
    return refs
  }, [courses, filter])
}

export function QuickReviewPage() {
  const { mistakes } = progressStore.use()
  const all = useAllQuestionRefs()
  // Oturum başında listeyi sabitle; doğru cevaplananlar listeden düşse de sınav devam etsin
  const [refs] = useState(() => {
    const m = Object.values(mistakes)
    return m.length ? shuffle(m) : shuffle(all).slice(0, 15)
  })
  const fromMistakes = Object.keys(mistakes).length > 0
  return (
    <Page header={<BackHeader title="Hızlı Tekrar" subtitle={fromMistakes ? 'Yanlış yaptığınız sorular' : 'Tüm derslerden karışık sorular'} to="/" />}>
      {refs.length === 0 ? (
        <Empty>Henüz soru yok.</Empty>
      ) : (
        <QuizRunner
          refs={refs}
          showSource
          onFinish={(correct, total) => recordSession({ courseId: 'karisik', activity: 'review', correct, total })}
        />
      )}
    </Page>
  )
}

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function SummaryPage() {
  const { events, visited, mistakes } = progressStore.use()
  const courses = useCourses()
  const weekStart = startOfWeek()
  const week = events.filter((e) => new Date(e.at) >= weekStart)
  const correct = week.reduce((s, e) => s + e.correct, 0)
  const total = week.reduce((s, e) => s + e.total, 0)
  const perDay = DAYS.map((_, i) =>
    week.filter((e) => (new Date(e.at).getDay() + 6) % 7 === i).reduce((s, e) => s + e.total, 0),
  )
  const max = Math.max(1, ...perDay)
  const today = (new Date().getDay() + 6) % 7
  const visitedThisWeek = Object.values(visited).filter((d) => new Date(d) >= weekStart).length
  const title = (id: string) => courses.find((c) => c.id === id)?.title ?? 'Karışık tekrar'

  return (
    <Page header={<BackHeader title="Çalışma Özeti" subtitle="Bu hafta" to="/" />}>
      <div className="grid three stats">
        <div className="card stat"><b>{total}</b><span>soru / kart</span></div>
        <div className="card stat"><b>%{percent(correct, total)}</b><span>başarı</span></div>
        <div className="card stat"><b>{visitedThisWeek}</b><span>etkinlik açıldı</span></div>
      </div>
      <div className="card">
        <h3>Günlük çalışma</h3>
        <div className="bars">
          {perDay.map((v, i) => (
            <div key={i} className={`bar ${i === today ? 'today' : ''}`}>
              <span className="bar-val">{v || ''}</span>
              <div style={{ height: `${(v / max) * 100}%` }} />
              <span className="bar-label">{DAYS[i]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Son çalışmalar</h3>
        {week.length === 0 && <p className="muted">Bu hafta henüz alıştırma çözmediniz.</p>}
        <ul className="history">
          {[...week].reverse().slice(0, 15).map((e, i) => (
            <li key={i}>
              <span className="grow">
                {e.activity === 'exam' ? 'Deneme sınavı' : e.activity === 'review' ? 'Hızlı tekrar' : e.activity === 'lesson' ? 'Dil antrenmanı' : activityMeta(e.activity)?.title}
                <span className="muted small"> · {title(e.courseId)}</span>
              </span>
              <b>{e.correct}/{e.total}</b>
            </li>
          ))}
        </ul>
      </div>
      <p className="muted small">Hızlı Tekrar listesinde {Object.keys(mistakes).length} soru bekliyor.</p>
    </Page>
  )
}

export function SearchPage() {
  const courses = useCourses()
  const [q, setQ] = useState('')
  const f = q.trim().toLocaleLowerCase('tr')
  const results = useMemo(() => {
    if (f.length < 2) return []
    const out: { to: string; title: string; sub: string }[] = []
    const has = (s?: string) => s?.toLocaleLowerCase('tr').includes(f)
    for (const c of courses) {
      if (has(c.title)) out.push({ to: `/ders/${c.id}`, title: c.title, sub: 'Ders' })
      for (const u of c.units) {
        if (has(u.title)) out.push({ to: `/ders/${c.id}/unite/${u.id}`, title: u.title, sub: `${c.title} · Ünite ${u.number}` })
        for (const g of u.content.glossary ?? [])
          if (has(g.term) || has(g.definition))
            out.push({ to: `/ders/${c.id}/unite/${u.id}/glossary`, title: g.term, sub: `Kavram · ${c.title} · Ünite ${u.number}` })
      }
    }
    return out.slice(0, 50)
  }, [courses, f])

  return (
    <Page header={<BackHeader title="Ara" subtitle="Ders, ünite ve kavramlar" />}>
      <label className="search">
        <Search size={18} />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Örn. değişken, pointer…" />
      </label>
      <div className="stack">
        {results.map((r, i) => (
          <Link key={i} to={r.to} className="list-item">
            <span className="grow"><span className="li-title">{r.title}</span><span className="li-sub">{r.sub}</span></span>
            <span className="chev">›</span>
          </Link>
        ))}
        {f.length >= 2 && results.length === 0 && <p className="muted">Sonuç yok.</p>}
      </div>
    </Page>
  )
}
