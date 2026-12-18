import { ClipboardList } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QuizRunner } from '../activities/QuizRunner'
import { Page } from '../components/Layout'
import { BackHeader, Empty } from '../components/ui'
import { getAllCourses, useCourses } from '../store/courses'
import { recordSession } from '../store/progress'
import type { Course, QuestionKind, QuestionRef } from '../types'
import { shuffle } from '../util'

const EXAM_SIZE = 20
const EXAM_KINDS: QuestionKind[] = ['trueFalse', 'fillBlanks']

const EXAM_TYPES = {
  vize: { label: 'Vize', desc: 'Vize kapsamındaki üniteler', scope: (s: string) => s !== 'final' },
  final: { label: 'Final / Bütünleme', desc: 'Tüm üniteler', scope: () => true },
} as const
type ExamType = keyof typeof EXAM_TYPES

function examRefs(course: Course, type: ExamType): QuestionRef[] {
  const refs: QuestionRef[] = []
  for (const u of course.units) {
    if (!EXAM_TYPES[type].scope(u.examScope ?? 'all')) continue
    for (const kind of EXAM_KINDS)
      (u.content[kind] ?? []).forEach((_, index) => refs.push({ courseId: course.id, unitId: u.id, kind, index }))
  }
  return refs
}

export function ExamsPage() {
  const courses = useCourses()
  return (
    <Page header={<div className="plain-header"><h1>Sınavlar</h1><p className="muted">Deneme sınavları: Doğru/Yanlış ve Boşluk Doldurma sorularından rastgele {EXAM_SIZE} soru</p></div>}>
      <div className="stack">
        {courses.filter((c) => examRefs(c, 'final').length > 0).map((c) => {
          const hasFinal = c.units.some((u) => u.examScope === 'final')
          const types: ExamType[] = hasFinal ? (['vize', 'final'] as ExamType[]).filter((t) => examRefs(c, t).length > 0) : ['final']
          return (
            <div key={c.id} className="card">
              <div className="row gap">
                <span className="tile-icon"><ClipboardList size={22} /></span>
                <h3 className="grow">{c.title}</h3>
              </div>
              <div className="row gap wrap">
                {types.map((t) => {
                  const n = examRefs(c, t).length
                  return (
                    <Link key={t} to={`/sinav/${c.id}/${t}`} className={`btn ${n ? '' : 'disabled'}`}>
                      {hasFinal ? EXAM_TYPES[t].label : 'Deneme sınavı'} <span className="muted small">({Math.min(n, EXAM_SIZE)} soru)</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </Page>
  )
}

export function ExamRunPage() {
  const { courseId, type } = useParams()
  const [refs] = useState(() => {
    const course = getAllCourses().find((c) => c.id === courseId)
    if (!course || !(type && type in EXAM_TYPES)) return null
    return { course, refs: shuffle(examRefs(course, type as ExamType)).slice(0, EXAM_SIZE) }
  })
  if (!refs) return <Page header={<BackHeader title="Sınav bulunamadı" to="/sinavlar" />}><Empty>Bu sınav yok.</Empty></Page>
  const t = EXAM_TYPES[type as ExamType]
  return (
    <Page header={<BackHeader title={`${t.label} denemesi`} subtitle={refs.course.title} to="/sinavlar" />}>
      {refs.refs.length === 0 ? (
        <Empty>Bu kapsamda soru yok.</Empty>
      ) : (
        <QuizRunner
          refs={refs.refs}
          showSource
          onFinish={(correct, total) => recordSession({ courseId: refs.course.id, activity: 'exam', correct, total })}
        />
      )}
    </Page>
  )
}
