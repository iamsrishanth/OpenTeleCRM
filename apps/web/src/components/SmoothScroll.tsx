'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    // Enable smooth scrolling on the html root
    const root = document.documentElement
    const originalBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = 'smooth'

    // Handle hash links when navigating or on initial page mount
    const handleHashScroll = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash) {
        const element = document.getElementById(hash)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    }

    // Intercept click on internal hash links for smooth jump
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a')
      if (!target) return
      const href = target.getAttribute('href')
      if (href && href.startsWith('#')) {
        const id = href.replace('#', '')
        const element = document.getElementById(id)
        if (element) {
          e.preventDefault()
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          window.history.pushState(null, '', href)
        }
      }
    }

    handleHashScroll()
    window.addEventListener('hashchange', handleHashScroll)
    document.addEventListener('click', handleAnchorClick)

    return () => {
      root.style.scrollBehavior = originalBehavior
      window.removeEventListener('hashchange', handleHashScroll)
      document.removeEventListener('click', handleAnchorClick)
    }
  }, [pathname])

  return null
}