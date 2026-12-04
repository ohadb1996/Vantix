import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootLayout } from '../layouts/RootLayout'
import { AppLayout } from '../layouts/AppLayout'
import { HomePage } from '../screens/home/HomePage'
import { LandingPage } from '../screens/landing/LandingPage'
import { isNativeMobile } from '../lib/native'
import { RestaurantsPage } from '../screens/restaurants/RestaurantsPage'
import { RestaurantMenuPage } from '../screens/restaurants/RestaurantMenuPage'
import { SearchPage } from '../screens/search/SearchPage'
import { OrderHistoryPage } from '../screens/orders/OrderHistoryPage'
import { OrderTrackingPage } from '../screens/orders/OrderTrackingPage'
import { CryptoPaymentPage } from '../screens/orders/CryptoPaymentPage'
import { ProfilePage } from '../screens/profile/ProfilePage'
import { WalletPage } from '../screens/wallet/WalletPage'
import { RegisteredGuard } from '../components/auth/RegisteredGuard'
import { AuthSheetOpener } from '../components/auth/AuthSheetOpener'
import { AuthGuard } from '../components/auth/AuthGuard'
import { GuestOnlyGuard } from '../components/auth/GuestOnlyGuard'
import { NotFoundPage } from '../screens/errors/NotFoundPage'
import { RouteErrorPage } from '../screens/errors/RouteErrorPage'
import { ROUTES } from '../constants/app'

/**
 * "/" באתר (ווב): דף נחיתה עצמאי (SEO) מחוץ ל-AppLayout — בלי תפריט תחתון.
 * הסרגל העליון מגיע מ-MainNav (אותו רכיב כמו בשאר האפליקציה) דרך LandingPage.
 * חייב להופיע לפני ראוט ה-AppLayout (בשוויון ניקוד הראשון מנצח). משתמש מחובר מופנה למסעדות.
 * באפליקציה הנייטיבית (Capacitor) נשאר מסך הבית הקיים בתוך AppLayout, בדיוק כמו קודם.
 */
const isNative = isNativeMobile()

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
  ...(isNative ? [] : [{ path: '/', element: <LandingPage /> }]),
  {
    path: '/live',
    element: <Navigate to={ROUTES.RESTAURANTS} replace />,
  },
  {
    path: '/experiences',
    element: <Navigate to={ROUTES.RESTAURANTS} replace />,
  },
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      // Web "/" is the SEO landing. The previous in-app home (PartnersCarousel
      // etc.) stays available at /home, which ROUTES.HOME points at. Native
      // still also serves HomePage at the index route "/".
      {
        path: 'home',
        element: (
          <GuestOnlyGuard>
            <HomePage />
          </GuestOnlyGuard>
        ),
      },
      ...(isNative
        ? [
            {
              index: true as const,
              element: (
                <GuestOnlyGuard>
                  <HomePage />
                </GuestOnlyGuard>
              ),
            },
          ]
        : []),
      {
        // גלישה חופשית ללא התחברות — ההתחברות נדרשת רק בשלב התשלום (checkout).
        path: 'restaurants',
        element: <RestaurantsPage />,
      },
      {
        path: 'restaurants/:businessId',
        element: <RestaurantMenuPage />,
      },
      {
        path: 'search',
        element: <SearchPage />,
      },
      {
        path: 'orders',
        element: <OrderHistoryPage />,
      },
      {
        path: 'orders/:orderId',
        element: <AuthGuard><OrderTrackingPage /></AuthGuard>,
      },
      {
        path: 'orders/:orderId/crypto-pay',
        element: <AuthGuard><CryptoPaymentPage /></AuthGuard>,
      },
      {
        path: 'profile',
        element: <AuthGuard><ProfilePage /></AuthGuard>,
      },
      {
        path: 'wallet',
        element: <RegisteredGuard><WalletPage /></RegisteredGuard>,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
  {
    path: '/auth/login',
    element: <AuthSheetOpener mode="login" />,
  },
  {
    path: '/auth/register',
    element: <AuthSheetOpener mode="register" />,
  },
  {
    path: '/auth',
    element: <Navigate to={ROUTES.AUTH_LOGIN} replace />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
    ],
  },
])

