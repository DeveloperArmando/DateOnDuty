import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import TodayPage from '@/features/today/components/TodayPage'
import { Lazy } from '@/app/PageLoader'
import { ErrorPage } from '@/app/components/ErrorPage'
import { RoadShell } from '@/app/components/RoadShell'

// Rutas secundarias — lazy loaded para mantener el bundle inicial pequeño
const MonthPage = lazy(() => import('@/features/month/components/MonthPage'))
const FindDatePage = lazy(() => import('@/features/search/components/FindDatePage'))
const MyShiftPage = lazy(() => import('@/features/my-shift/components/MyShiftPage'))
const EditShiftPage = lazy(() => import('@/features/my-shift/components/EditShiftPage'))
const ChooseShiftPage = lazy(() => import('@/features/my-shift/components/ChooseShiftPage'))
const SharePage = lazy(() => import('@/features/sharing/components/SharePage'))
const FeedbackPage = lazy(() => import('@/features/feedback/components/FeedbackPage'))
const PrivacyPage = lazy(() => import('@/features/legal/components/PrivacyPage'))

const page = (path: string, Page: React.ComponentType) => ({
  path,
  element: (
    <Lazy>
      <Page />
    </Lazy>
  ),
})

// Las pantallas de varias personas (`features/calendar`, `features/config`) siguen en el
// código sin ruta: vuelven en una versión posterior (D-051).
export const router = createBrowserRouter([
  {
    element: <RoadShell />,
    errorElement: <ErrorPage />,
    children: [
      // Ruta principal: carga eagerly y procesa el enlace compartido
      { path: '/', element: <TodayPage /> },
      page('/month', MonthPage),
      page('/search', FindDatePage),
      page('/config', MyShiftPage),
      page('/config/edit', EditShiftPage),
      page('/config/choose', ChooseShiftPage),
      page('/share', SharePage),
      page('/feedback', FeedbackPage),
      // Términos y privacidad son una sola página (D-055)
      { path: '/terms', element: <Navigate to="/privacy" replace /> },
      page('/privacy', PrivacyPage),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
