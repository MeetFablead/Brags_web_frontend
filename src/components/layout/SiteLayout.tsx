import { BasketToast } from '@/components/catalogue/BasketToast'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MainNav } from '@/components/layout/MainNav'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import { useAccountSync } from '@/hooks/useAccountSync'
import { useAppDispatch } from '@/store'
import { fetchSiteConfig } from '@/store/cmsSlice'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

export function SiteLayout() {
  const { pathname } = useLocation()
  const dispatch = useAppDispatch()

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
      <Header />
      <MainNav />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      {/* Brags | Wishlist | SHNOUP | Basket | You — mobile web only. */}
      <MobileBottomNav />

      {/* Confirms an add from anywhere in the app. */}
      <BasketToast />
    </div>
  )
}
