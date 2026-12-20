'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Topnav } from '@/components/topnav'
import { useAuth, type UserRole } from '@/lib/auth-context'
import { useRole } from '@/lib/roles'
import { LoadingScreen } from '@/components/loading'
import { ShieldAlert, Headphones } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface AppShellProps {
  children: ReactNode
  requiredRole?: UserRole
}

export function AppShell({ children, requiredRole }: AppShellProps) {
  const { isReady, token, enterpriseId } = useAuth()
  const { isAdmin, ready: roleReady } = useRole()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    if (!isReady) return
    if (!token || !enterpriseId) {
      router.replace('/login')
    }
  }, [isReady, token, enterpriseId, router])

  // Close the mobile drawer whenever the route changes; Escape closes it too.
  useEffect(() => {
    setMobileNavOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileNavOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileNavOpen])

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    if (!mobileNavOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileNavOpen])

  if (!isReady || !roleReady) {
    return <LoadingScreen label="Checking session & permissions…" />
  }

  if (!token || !enterpriseId) {
    return <LoadingScreen label="Redirecting to login…" />
  }

  // Mobile: slide-in drawer + backdrop. Hidden from md up, where the static sidebar shows.
  const mobileNav = (
    <>
      <div
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 md:hidden ${
          mobileNavOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        aria-hidden={!mobileNavOpen}
        inert={!mobileNavOpen}
        style={{ transform: mobileNavOpen ? 'translateX(0)' : 'translateX(-100%)' }}
        className="fixed inset-y-0 left-0 z-50 flex flex-col transition-transform duration-200 ease-out md:hidden"
      >
        <Sidebar
          className="h-full shadow-2xl"
          onNavigate={() => setMobileNavOpen(false)}
        />
      </div>
    </>
  )

  // Server-authoritative Role Gate: If page requires admin and user is not an admin
  if (requiredRole === 'admin' && !isAdmin) {
    return (
      <div className="flex h-dvh overflow-hidden bg-background text-foreground">
        <Sidebar className="hidden md:flex" />
        {mobileNav}
        <div className="flex min-w-0 flex-1 flex-col">
          <Topnav
            onMenuClick={() => setMobileNavOpen((v) => !v)}
            menuOpen={mobileNavOpen}
          />
          <main className="flex flex-1 items-center justify-center overflow-y-auto p-4 sm:p-6">
            <Card className="w-full max-w-md border-border shadow-md">
              <CardHeader className="pb-3 text-center">
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-500">
                  <ShieldAlert className="size-6" />
                </div>
                <CardTitle className="text-lg font-bold">Admin Permission Required</CardTitle>
                <CardDescription className="text-xs">
                  You are currently logged in as a <strong>Telecaller Agent</strong>. This administrative section is restricted to Admins &amp; Sales Managers.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Button
                  onClick={() => router.push('/agent')}
                  className="w-full gap-2 font-bold bg-primary text-primary-foreground"
                >
                  <Headphones className="size-4" /> Go to Telecaller Calling Hub
                </Button>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <Sidebar className="hidden md:flex" />
      {mobileNav}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topnav
          onMenuClick={() => setMobileNavOpen((v) => !v)}
          menuOpen={mobileNavOpen}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
