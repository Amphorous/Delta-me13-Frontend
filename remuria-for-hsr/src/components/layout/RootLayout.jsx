import React, { Suspense, lazy } from 'react'
import Header from './Header'
import { Outlet, useLocation } from 'react-router'
import Footer from './Footer'
import { useSelector } from 'react-redux'
import { selectBackgroundImageKey, selectBgBlur } from '../../store/settingsSlice'
import { backgroundImages } from '../../assets/backgroundImages'
import { wallpaperInfo } from '../../assets/wallpapers'
import { useIsPhone } from '../useIsPhone'
import ThemeManager from '../ThemeManager'
import TranslationWarningBanner from '../TranslationWarningBanner'
import SilentErrorBoundary from '../SilentErrorBoundary'

// Lazy + isolated: ad blockers (Brave Shields' "block cookie consent
// notices") specifically target things shaped like this, and a bare static
// import puts it in the same bundle/failure domain as everything else. If
// this chunk fails to load or throws, SilentErrorBoundary below swallows it
// instead of letting it bubble up to the root route's errorElement, which
// would otherwise replace this ENTIRE layout (Header/Footer included).
const CookieNotice = lazy(() => import('../CookieNotice'))

const BG_BLUR_VALUES = {
  none: '0px',
  low: '1px',
  medium: '3px',
  high: '8px',
};

// Stronger on a phone, so the sharp picture on the ticket stands out
const PHONE_BLUR_VALUES = {
  none: '0px',
  low: '4px',
  medium: '8px',
  high: '14px',
};

function RootLayout() {
  const backgroundImageKey = useSelector(selectBackgroundImageKey);
  const bgBlur = useSelector(selectBgBlur);
  const bgUrl = (backgroundImages.find(b => b.key === backgroundImageKey) ?? backgroundImages[0])?.url;
  const blurValue = BG_BLUR_VALUES[bgBlur] ?? BG_BLUR_VALUES.medium;

  // Home and the dashboard have their own phone layout, with their own top bar. Other pages keep the header.
  const { pathname } = useLocation();
  const phonePage = useIsPhone() && /^\/(home|dashboard)(\/|$)/.test(pathname);

  return (
    <div className={`relative ${phonePage ? 'min-h-dvh' : 'min-h-screen'} flex flex-col overflow-hidden bg-black`}>
      <ThemeManager />

      {phonePage ? <>
        <div
          className="absolute -inset-5 z-0 bg-cover"
          style={{ backgroundImage: `url('${bgUrl}')`, backgroundPosition: `${wallpaperInfo(backgroundImageKey).position} 50%`, filter: `blur(${PHONE_BLUR_VALUES[bgBlur] ?? PHONE_BLUR_VALUES.medium})` }}
        />
        {/* keeps white text readable on bright wallpapers */}
        <div className="absolute inset-0 z-0" style={{ background: 'linear-gradient(#000000b8, #00000073 12%, #00000040 30%, #0000008c)' }} />
      </> : <div
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${bgUrl}')`, filter: `blur(${blurValue})` }}
      />}

      <div className={`relative z-10 flex flex-col ${phonePage ? 'h-dvh' : 'h-screen'}`}>
        {!phonePage && <Header />}
        <TranslationWarningBanner />

        <div className="flex-1 min-h-0 flex overflow-hidden">
          <Outlet />
        </div>
        
        {!phonePage && <Footer />}
      </div>

      <SilentErrorBoundary>
        <Suspense fallback={null}>
          <CookieNotice />
        </Suspense>
      </SilentErrorBoundary>
    </div>
  )
}

export default RootLayout
