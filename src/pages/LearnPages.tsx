import { BookOpenText, ClipboardCheck, Info, ListChecks, Sparkles } from 'lucide-react'
import { AddCourseLinks } from '../components/AddCourseLinks'
import { LanguageUnitHero } from './LanguagePages'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ACTIVITIES, SECTIONS, hasContent } from '../activities/registry'
import { Page } from '../components/Layout'
import { BackHeader, Empty, Tile } from '../components/ui'
import { examScopeLabel, findUnit, readyUnitCount, termOrder, unitReady, useCourse, useCourses } from '../store/courses'
import { progressStore } from '../store/progress'
import type { Course } from '../types'

export function CourseList({ courses }: { courses: Course[] }) {
  return (
    <div className="stack">
      {courses.map((c) => {
        const ready = readyUnitCount(c)
        return (
          <Link key={c.id} to={`/ders/${c.id}`} className={`list-item ${ready ? '' : 'not-ready'}`}>
            <span className="tile-icon"><BookOpenText size={24} /></span>
            <span className="grow">
              <span className="li-title">{c.title}</span>
              <span className="li-sub">
                {c.code ? `${c.code} · ` : ''}{ready === c.units.length ? `${c.units.length} ünite` : `${ready} / ${c.units.length} ünite hazır`}
                {c.source === 'imported' ? ' · bu cihazda' : ''}
              </span>
            </span>
            <span className="chev">›</span>
          </Link>
        )
      })}
    </div>
  )
}

/** Dersleri dönemlerine göre gruplar (1. yarıyıl → 4. yarıyıl, dönemsizler en sonda) */
export function groupByTerm(courses: Course[]) {
  const groups = new Map<string, Course[]>()
  for (const c of [...courses].sort((a, b) => termOrder(a.term) - termOrder(b.term) || a.title.localeCompare(b.title, 'tr'))) {
    const key = c.term ?? 'Ek dersler'
    groups.set(key, [...(groups.get(key) ?? []), c])
  }
  return [...groups.entries()]
}

export function LearnPage() {
  const courses = useCourses()
  const [onlyReady, setOnlyReady] = useState(false)
  const shown = onlyReady ? courses.filter((c) => readyUnitCount(c) > 0) : courses
  return (
    <Page header={<div className="plain-header"><h1>Öğrenme</h1></div>}>
      <div className="row gap">
        <h2 className="section-title grow">Dersler</h2>
        <button className={`btn small ${onlyReady ? '' : 'ghost'}`} onClick={() => setOnlyReady(!onlyReady)}>
          {onlyReady ? 'Hazır olanlar' : 'Tümü'}
        </button>
      </div>
      {groupByTerm(shown).map(([term, list]) => (
        <details key={term} className="term-group" open={onlyReady || list.some((c) => readyUnitCount(c) > 0)}>
          <summary>
            <span className="grow">{term}</span>
            <span className="muted small">{list.length} ders</span>
          </summary>
          <CourseList courses={list} />
        </details>
      ))}
      <h2 className="section-title">Ders ekle</h2>
      <AddCourseLinks />
    </Page>
  )
}

export function CoursePage() {
  const { courseId } = useParams()
  const course = useCourse(courseId)
  const [showInfo, setShowInfo] = useState(false)
  if (!course) return <Page header={<BackHeader title="Ders bulunamadı" to="/ogrenme" />}><Empty>Bu ders yok.</Empty></Page>

  const midterm = course.units.filter((u) => u.examScope !== 'final')
  const finalOnly = course.units.filter((u) => u.examScope === 'final')
  const range = (a: typeof midterm) =>
    a.length === 0 ? '' : a.length === 1 ? `Ünite ${a[0].number}` : `Ünite ${a[0].number}–${a[a.length - 1].number}`

  const grid = (units: typeof midterm, tone: 'green' | 'orange') => (
    <div className="grid four">
      {units.map((u) => (
        <Link key={u.id} to={`/ders/${course.id}/unite/${u.id}`} className={`unit-tile ${tone} ${unitReady(u) ? '' : 'not-ready'}`} title={u.title}>
          <span className="tile-icon"><BookOpenText size={22} /></span>
          <span className="muted small">Ünite</span>
          <span className="unit-num">{u.number}</span>
        </Link>
      ))}
    </div>
  )

  return (
    <Page
      header={
        <BackHeader
          title={course.title}
          subtitle={examScopeLabel(course)}
          to="/ogrenme"
          right={<button className="icon-btn" aria-label="Bilgi" onClick={() => setShowInfo(!showInfo)}><Info size={24} /></button>}
        />
      }
    >
      {showInfo && course.description && <div className="card">{course.description}</div>}
      {finalOnly.length > 0 && midterm.length > 0 && (
        <div className="card legend">
          <span><i className="dot green" /> Tüm sınavlar</span>
          <span><i className="dot orange" /> Vize hariç</span>
        </div>
      )}
      {midterm.length > 0 && (
        <>
          <div className="group-head">
            <span className="tile-icon green"><ListChecks size={22} /></span>
            <div>
              <h2>{finalOnly.length ? 'Tüm sınavlarda' : 'Üniteler'}</h2>
              <p className="muted small">{range(midterm)}{finalOnly.length ? ' · Vize dahil her sınavda sorulur' : ''}</p>
            </div>
          </div>
          {grid(midterm, 'green')}
        </>
      )}
      {finalOnly.length > 0 && (
        <>
          <div className="group-head">
            <span className="tile-icon orange"><ClipboardCheck size={22} /></span>
            <div>
              <h2>Vize hariç tüm sınavlarda</h2>
              <p className="muted small">{range(finalOnly)} · Final, Bütünleme, Yaz Okulu</p>
            </div>
          </div>
          {grid(finalOnly, 'orange')}
        </>
      )}
      <Link to={`/sihirbaz/${course.id}`} className="list-item dashed">
        <span className="tile-icon"><Sparkles size={22} /></span>
        <span className="grow">
          <span className="li-title">İçerik ekle / güncelle</span>
          <span className="li-sub">Ünite içeriklerini bir yapay zekâ sohbetiyle hazırlayın</span>
        </span>
        <span className="chev">›</span>
      </Link>
    </Page>
  )
}

export function UnitPage() {
  const { courseId, unitId } = useParams()
  const course = useCourse(courseId)
  const unit = findUnit(course, unitId)
  const { visited } = progressStore.use()
  if (!course || !unit) return <Page header={<BackHeader title="Ünite bulunamadı" />}><Empty>Bu ünite yok.</Empty></Page>

  const available = ACTIVITIES.filter((a) => hasContent(unit.content, a.key))
  return (
    <Page header={<BackHeader badge={unit.number} title={`Ünite ${unit.number}`} subtitle={course.title} to={`/ders/${course.id}`} />}>
      <p className="unit-title">{unit.title}</p>
      <LanguageUnitHero course={course} unitId={unit.id} />
      {available.length === 0 && (
        <Empty>
          Bu ünite için henüz içerik eklenmemiş.{' '}
          <Link className="link" to={`/sihirbaz/${course.id}`}>Yapay zekâ ile hazırlayın</Link>
        </Empty>
      )}
      {SECTIONS.map((section) => {
        const items = available.filter((a) => a.section === section)
        if (!items.length) return null
        return (
          <section key={section}>
            <h2 className="section-title">{section}</h2>
            <div className="grid three">
              {items.map((a) => (
                <Tile
                  key={a.key}
                  to={`/ders/${course.id}/unite/${unit.id}/${a.key}`}
                  icon={a.icon}
                  title={a.title}
                  done={Boolean(visited[`${course.id}|${unit.id}|${a.key}`])}
                />
              ))}
            </div>
          </section>
        )
      })}
    </Page>
  )
}
