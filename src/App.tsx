import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ActivityPage } from './pages/ActivityPage'
import { ExamRunPage, ExamsPage } from './pages/ExamPages'
import { HomePage, QuickReviewPage, SearchPage, SummaryPage } from './pages/HomePages'
import { CoursePage, LearnPage, UnitPage } from './pages/LearnPages'
import { LanguageLessonPage, LanguageReviewPage } from './pages/LanguagePages'
import { ProfilePage } from './pages/ProfilePage'
import { WizardCoursePage, WizardStartPage } from './pages/WizardPage'
import { ScrollToTop } from './components/ScrollToTop'

// Claude SDK'sı yalnızca bu ekran açıldığında yüklenir
const PdfImportPage = lazy(() => import('./pages/PdfImportPage').then((m) => ({ default: m.PdfImportPage })))

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="dil/:courseId/tekrar" element={<LanguageReviewPage />} />
        <Route path="dil/:courseId/:unitId" element={<LanguageLessonPage />} />
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="tekrar" element={<QuickReviewPage />} />
          <Route path="ozet" element={<SummaryPage />} />
          <Route path="ara" element={<SearchPage />} />
          <Route path="ogrenme" element={<LearnPage />} />
          <Route path="ders/:courseId" element={<CoursePage />} />
          <Route path="ders/:courseId/unite/:unitId" element={<UnitPage />} />
          <Route path="ders/:courseId/unite/:unitId/:activity" element={<ActivityPage />} />
          <Route path="sinavlar" element={<ExamsPage />} />
          <Route path="sinav/:courseId/:type" element={<ExamRunPage />} />
          <Route path="profil" element={<ProfilePage />} />
          <Route path="sihirbaz" element={<WizardStartPage />} />
          <Route path="sihirbaz/:courseId" element={<WizardCoursePage />} />
          <Route path="pdf-ders" element={<Suspense fallback={null}><PdfImportPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
