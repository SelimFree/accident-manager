import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import RootLayout from '@/components/layout/RootLayout'
import MapLayout from '@/components/layout/MapLayout'
import PageLoader from '@/components/layout/PageLoader'
import GlobalCrashPage from '@/components/layout/GlobalCrashPage'

const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const ServerErrorPage = lazy(() => import('@/pages/ServerErrorPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const AccidentsTablePage = lazy(() => import('@/pages/AccidentsTablePage'))
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage'))

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <GlobalCrashPage />,
    children: [
      {
        path: '/',
        element: <MapLayout />,
        children: [
          {
            index: true,
            element: null,
          },
          {
            path: 'accidents',
            element: (
              <Suspense fallback={<PageLoader />}>
                <AccidentsTablePage />
              </Suspense>
            ),
          },
          {
            element: <ProtectedRoute requireAdmin={true} />,
            children: [
              {
                path: 'analytics',
                element: (
                  <Suspense fallback={<PageLoader />}>
                    <AnalyticsPage />
                  </Suspense>
                ),
              },
            ],
          },
        ],
      },
      {
        path: '/login',
        element: (
          <Suspense fallback={<PageLoader />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: '/register',
        element: (
          <Suspense fallback={<PageLoader />}>
            <RegisterPage />
          </Suspense>
        ),
      },
      {
        path: '/500',
        element: (
          <Suspense fallback={<PageLoader />}>
            <ServerErrorPage />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<PageLoader />}>
            <NotFoundPage />
          </Suspense>
        ),
      },
    ],
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}