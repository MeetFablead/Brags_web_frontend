import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MainNav } from '@/components/layout/MainNav'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

export function SiteLayout() {
  const { pathname } = useLocation()

  // Start each page at the top, as a server-rendered site would.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <MainNav />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
