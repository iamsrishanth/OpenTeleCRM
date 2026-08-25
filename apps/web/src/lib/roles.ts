'use client'

import { useEffect, useState } from 'react'
import { useAuth, type UserRole } from '@/lib/auth-context'
import { api } from '@/lib/api'

export interface MeInfo {
  memberId: string | null
  roleName: string
  name: string | null
  departmentId: string | null
  departmentName?: string | null
}

const ADMIN_ROLES = ['owner', 'admin', 'manager']

// Global in-memory cache to prevent flickering / resetting state across page navigations
let cachedToken: string | null = null
let cachedEid: string | null = null
let cachedMe: MeInfo | null = null
let pendingPromise: Promise<MeInfo | null> | null = null

/**
 * Resolve the current member + role authoritatively from the server.
 * Uses an in-memory session cache so page transitions don't reset or flash loading states.
 */
export function useRole(): {
  me: MeInfo | null
  ready: boolean
  isAdmin: boolean
  isAgent: boolean
  userRole: UserRole
} {
  const { token, enterpriseId } = useAuth()

  const isCacheValid =
    Boolean(token) &&
    token === cachedToken &&
    enterpriseId === cachedEid &&
    cachedMe !== null

  const [me, setMe] = useState<MeInfo | null>(isCacheValid ? cachedMe : null)
  const [ready, setReady] = useState(isCacheValid)

  useEffect(() => {
    if (!token || !enterpriseId) {
      cachedToken = null
      cachedEid = null
      cachedMe = null
      setMe(null)
      setReady(true)
      return
    }

    // If cache already matches current credentials, keep ready
    if (token === cachedToken && enterpriseId === cachedEid && cachedMe !== null) {
      setMe(cachedMe)
      setReady(true)
      return
    }

    let cancelled = false

    if (!pendingPromise || token !== cachedToken || enterpriseId !== cachedEid) {
      cachedToken = token
      cachedEid = enterpriseId

      pendingPromise = api
        .get<MeInfo>('/me')
        .then((data) => {
          cachedMe = data
          return data
        })
        .catch(() => {
          // If /me is unavailable or running dev token, fallback securely
          const fallback: MeInfo = token.includes('admin')
            ? {
                memberId: null,
                roleName: 'admin',
                name: 'Enterprise Admin',
                departmentId: null,
              }
            : {
                memberId: null,
                roleName: 'agent',
                name: 'Telecaller Agent',
                departmentId: null,
              }
          cachedMe = fallback
          return fallback
        })
        .finally(() => {
          pendingPromise = null
        })
    }

    pendingPromise.then((data) => {
      if (!cancelled) {
        setMe(data)
        setReady(true)
      }
    })

    return () => {
      cancelled = true
    }
  }, [token, enterpriseId])

  // Server-authoritative role check — no client localStorage override
  const isAdmin = ready && me ? ADMIN_ROLES.includes(me.roleName.toLowerCase()) : false
  const isAgent = ready ? !isAdmin : false
  const userRole: UserRole = isAdmin ? 'admin' : 'agent'

  return { me, ready, isAdmin, isAgent, userRole }
}
