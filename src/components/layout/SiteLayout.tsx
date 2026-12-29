import { BasketToast } from '@/components/catalogue/BasketToast'
import { SeoHead } from '@/components/common/SeoHead'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MainNav } from '@/components/layout/MainNav'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import { useAccountSync } from '@/hooks/useAccountSync'
import { useRouteSeo } from '@/hooks/useRouteSeo'
import { useAppDispatch } from '@/store'
import { fetchSiteConfig } from '@/store/cmsSlice'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

const ENTITY_DETAIL_PREFIXES = ['/category/', '/listing/', '/web-card/', '/business/', '/daily-brag/']

export function SiteLayout() {
  const { pathname } = useLocation()
  const dispatch = useAppDispatch()
  const isEntityDetail = ENTITY_DETAIL_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  const routeSeo = useRouteSeo({ skip: isEntityDetail })

  useEffect(() => {
    dispatch(fetchSiteConfig())
  }, [dispatch])

  // Syncs the shared Basket and Wishlist, wherever sign-in happened.
  useAccountSync()

  // Start each page at the top, as a server-rendered site would.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="bg-canvas flex min-h-screen flex-col">
      <SeoHead seo={routeSeo} />
      <Header />
      <MainNav />

      <main className="flex-1">
        <Outlet />
      </main>

      {/*
        Website only. The app view ends at the bottom navigation instead, so
        the footer's columns are not stacked above it.
      */}
      <div className="max-lg:hidden">
        <Footer />
      </div>

      {/* Brags | Wishlist | SHNOUP | Basket | You — mobile web only. */}
      <MobileBottomNav />

      {/* Confirms an add from anywhere in the app. */}
      <BasketToast />
    </div>
  )
}
