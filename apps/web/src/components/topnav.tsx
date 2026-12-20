'use client'

import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ThemeToggle } from '@/components/theme'

const TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/agent': 'Agent Calling Hub',
  '/agent/leads': 'My Assigned Leads',
  '/agent/inbox': 'Agent Messaging Inbox',
  '/dashboard': 'Dashboard',
  '/leads': 'Leads',
  '/inbox': 'Inbox',
  '/dialer': 'Auto Dialer',
  '/integrations': 'Integrations & App Store',
  '/automations': 'Automations',
  '/sequences': 'Sequences',
  '/templates': 'Templates',
  '/broadcasts': 'Broadcasts',
  '/callbacks': 'Callbacks',
  '/webhooks': 'Webhooks',
  '/billing': 'Billing & Subscription Usage',
  '/settings': 'Settings',
  '/login': 'Sign in',
  '/attendance': 'Attendance',
  '/eod': 'EOD Reports',
  '/tasks': 'Tasks',
  '/reports': 'Reports',
  '/admin/departments': 'Departments',
  '/admin/team': 'Team & Telecaller Roles',
}

export function Topnav({
  onMenuClick,
  menuOpen = false,
}: {
  onMenuClick?: () => void
  menuOpen?: boolean
}) {
  const pathname = usePathname()

  let title = TITLES[pathname] ?? 'OpenTeleCRM'
  if (pathname.startsWith('/leads/')) title = 'Lead Detail'

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-3 sm:gap-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
        className="-ml-1 flex size-9 shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted md:hidden"
      >
        {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      <h1 className="truncate text-base font-semibold tracking-tight">{title}</h1>
      <div className="relative ml-auto hidden w-64 sm:block">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search…" className="h-9 bg-muted/40 pl-8" />
      </div>
      <ThemeToggle />
    </header>
  )
}
