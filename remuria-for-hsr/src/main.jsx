import { createRoot } from 'react-dom/client'
import { Suspense, lazy } from 'react'
import './index.css'
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router'
import RootLayout from './components/layout/RootLayout'
import Home from './components/layout/home screen/Home'
import { Provider } from 'react-redux'
import store from './store/store'
import './utils/maintenance'
import Empty from './components/Empty'
import NotFound from './components/layout/NotFound'
import ErrorPage from './components/layout/ErrorPage'
import IsolatedRouteFallback from './components/layout/IsolatedRouteFallback'
import AppErrorBoundary from './components/AppErrorBoundary'

// Lazy + its own errorElement below: same ad-block-target reasoning as
// CookieNotice (see RootLayout.jsx). A per-route errorElement only replaces
// what this route would have rendered in place of RootLayout's <Outlet />,
// so a failure here can never take out Header/Footer/the rest of the app —
// unlike the root "/" route's own errorElement (ErrorPage), which would.
const Dashboard = lazy(() => import('./components/layout/user screens/Dashboard'))
const DashboardsRelics = lazy(() => import('./components/layout/user screens/dashboard children/DashboardsRelics'))
const DashboardBuilds = lazy(() => import('./components/layout/user screens/dashboard children/builds/DashboardBuilds'))
const Validate = lazy(() => import('./components/layout/user screens/dashboard children/Validate'))
const DashboardHome = lazy(() => import('./components/layout/user screens/dashboard children/DashboardHome'))
const Settings = lazy(() => import('./components/layout/Settings'))
const Leaderboards = lazy(() => import('./components/layout/Leaderboards'))
const PullCalc = lazy(() => import('./components/layout/PullCalc'))

// Pages are loaded when they are opened, so the home page does not wait for all of them
// eslint-disable-next-line react-refresh/only-export-components -- the start file has nothing to export
const Page = ({ children }) => <Suspense fallback={null}>{children}</Suspense>

const PrivacyPolicy = lazy(() => import('./components/layout/PrivacyPolicy'))

const browserRouterObject = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "home",
        element: <Home />,
        handle: { crumb: () => 'Home' },
        children: [
          {
            path: "empty",
            element: <Empty />,
            handle: { crumb: () => 'Empty' }
          }
        ]
      },
      {
        path: "",
        element: <Navigate to="home" replace />
      },
      {
        path: "settings",
        element: <Page><Settings /></Page>,
        handle: { crumb: () => 'Settings' }
      },
      {
        path: "leaderboards",
        element: <Page><Leaderboards /></Page>,
        handle: { crumb: () => 'Leaderboards' }
      },
      {
        path: "pull-calc",
        element: <Page><PullCalc /></Page>,
        handle: { crumb: () => 'Pull Calc' }
      },
      {
        // Not "/privacy" — ad-block filter lists (EasyPrivacy etc.) broadly
        // block URL paths containing "privacy" since third-party consent
        // management trackers commonly host scripts at such paths. Same
        // page/content, just a route name that doesn't collide with that.
        path: "legal-notice",
        element: (
          <Suspense fallback={null}>
            <PrivacyPolicy />
          </Suspense>
        ),
        errorElement: <IsolatedRouteFallback />,
        handle: { crumb: () => 'Privacy Policy' }
      },
      {
        path: "dashboard/:uid",
        element: <Page><Dashboard /></Page>,
        handle: { crumb: () => 'Dashboard' },
        children: [
          {
            path: "relics",
            element: <Page><DashboardsRelics /></Page>,
            handle: { crumb: () => 'Relics' }
          },
          {
            path: "home",
            element: <Page><DashboardHome /></Page>,
            handle: { crumb: () => 'Home' }
          },
          {
            path: "builds",
            element: <Page><DashboardBuilds /></Page>,
            handle: { crumb: () => 'Builds' }
          },
          {
            path: "validate",
            element: <Page><Validate /></Page>,
            handle: { crumb: () => 'User Validation' }
          },
          {
            path: "",
            element: <Navigate to="home" replace />
          },
        ]
      },
      {
        path: "*",
        element: <NotFound />
      }
    ]
  }
])

createRoot(document.getElementById('root')).render(

  <AppErrorBoundary>
    <Provider store={store}>
      <RouterProvider router = {browserRouterObject} />
    </Provider>
  </AppErrorBoundary>
  ,
)
