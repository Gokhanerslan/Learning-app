import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Flashcards, Matching } from '../activities/Interactive'
import { QuizRunner, unitRefs } from '../activities/QuizRunner'
import { activityMeta, hasContent } from '../activities/registry'
import {
  CauseEffectView, ComparisonView, CriticalThinkingView, DailyLifeView, DiscussionView, Glossary,
  KeyPoints, MetaphorsView, Podcast, ProsConsView, Reading, Video,
} from '../activities/Views'
import { Page } from '../components/Layout'
import { BackHeader, Empty } from '../components/ui'
import { findUnit, useCourse } from '../store/courses'
import { markVisited, recordSession } from '../store/progress'
import type { ActivityKey, Course, Unit } from '../types'

export function ActivityPage() {
  const { courseId, unitId, activity } = useParams()
  const course = useCourse(courseId)
  const unit = findUnit(course, unitId)
  const meta = activityMeta(activity ?? '')

  useEffect(() => {
    if (course && unit && meta) markVisited(course.id, unit.id, meta.key)
  }, [course, unit, meta])

  if (!course || !unit || !meta) {
    return <Page header={<BackHeader title="Bulunamadı" />}><Empty>Etkinlik bulunamadı.</Empty></Page>
  }

  return (
    <Page header={<BackHeader title={meta.title} subtitle={`${course.title} · Ünite ${unit.number}`} />}>
      {hasContent(unit.content, meta.key)
        ? <ActivityBody course={course} unit={unit} k={meta.key} />
        : <Empty>Bu ünitede “{meta.title}” içeriği henüz yok.</Empty>}
    </Page>
  )
}

function ActivityBody({ course, unit, k }: { course: Course; unit: Unit; k: ActivityKey }) {
  const c = unit.content
  const finish = (correct: number, total: number) =>
    recordSession({ courseId: course.id, unitId: unit.id, activity: k, correct, total })
  const noteKey = `${course.id}.${unit.id}.${k}`

  switch (k) {
    case 'reading': return <Reading reading={c.reading!} />
    case 'video': return <Video video={c.video!} />
    case 'glossary': return <Glossary items={c.glossary!} />
    case 'keyPoints': return <KeyPoints points={c.keyPoints!} />
    case 'podcast': return <Podcast podcast={c.podcast!} />
    case 'flashcards': return <Flashcards cards={c.flashcards!} onFinish={finish} />
    case 'causeEffect': return <CauseEffectView items={c.causeEffect!} />
    case 'metaphors': return <MetaphorsView items={c.metaphors!} />
    case 'dailyLife': return <DailyLifeView items={c.dailyLife!} />
    case 'matching': return <Matching pairs={c.matching!} onFinish={finish} />
    case 'trueFalse':
    case 'fillBlanks':
    case 'shortAnswer':
      return <QuizRunner refs={unitRefs(course.id, unit.id, k, c[k]!.length)} onFinish={finish} />
    case 'comparison': return <ComparisonView items={c.comparison!} />
    case 'prosCons': return <ProsConsView items={c.prosCons!} />
    case 'discussion': return <DiscussionView items={c.discussion!} noteKey={noteKey} />
    case 'criticalThinking': return <CriticalThinkingView items={c.criticalThinking!} noteKey={noteKey} />
  }
}
