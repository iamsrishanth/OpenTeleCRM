'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { setApiCtx } from './api'
import { getApiBase } from './config'

const TOKEN_KEY = 'opentelecrm.token'
const EID_KEY = 'opentelecrm.enterpriseId'

export type UserRole = 'admin' | 'agent'

interface AuthState {
  token: string | null
  enterpriseId: string | null
  userRole: UserRole
  isAdmin: boolean
  isAgent: boolean
  /** True once localStorage has been hydrated on mount. */
  isReady: boolean
  login: (enterpriseId: string, secret: string, role?: UserRole) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [enterpriseId, setEnterpriseId] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const t = localStorage.getItem(TOKEN_KEY)
      const e = localStorage.getItem(EID_KEY)
      if (t && e) {
        setToken(t)
        setEnterpriseId(e)
        setApiCtx({ token: t, enterpriseId: e })
      }
    } catch {
      // localStorage unavailable (private mode etc) — stay logged out.
    }
    setIsReady(true)
  }, [])

  const login = useCallback(async (eid: string, secret: string, preferredRole: UserRole = 'agent') => {
    const trimmedEid = eid.trim()
    const trimmedSecret = secret.trim()

    if (!trimmedEid || !trimmedSecret) {
      throw new Error('Enterprise ID and credentials are required.')
    }

    let finalToken = trimmedSecret

    // Only exact recognized token shapes (e.g. telekrm_ API tokens or 3-part JWTs) are treated as direct tokens
    const isDirectToken =
      trimmedSecret.startsWith('telekrm_') ||
      trimmedSecret.split('.').length === 3

    if (!isDirectToken) {
      // Must exchange enterprise secret with backend
      try {
        const res = await fetch(`${getApiBase()}/enterprise/${trimmedEid}/auth/exchange`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ secret: trimmedSecret }),
        })

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}))
          throw new Error(errData?.error?.message || 'Invalid enterprise ID or credentials.')
        }

        const body = (await res.json()) as { data?: { rawToken?: string }; token?: string }
        const receivedToken = body.data?.rawToken || body.token
        if (!receivedToken) {
          throw new Error('Authentication exchange returned no token.')
        }
        finalToken = receivedToken
      } catch (err) {
        throw err instanceof Error ? err : new Error('Authentication failed.')
      }
    }

    // Only write to localStorage after successful token validation / exchange
    try {
      localStorage.setItem(TOKEN_KEY, finalToken)
      localStorage.setItem(EID_KEY, trimmedEid)
    } catch {
      // ignore storage failure
    }

    setToken(finalToken)
    setEnterpriseId(trimmedEid)
    setApiCtx({ token: finalToken, enterpriseId: trimmedEid })
  }, [])

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(EID_KEY)
    } catch {
      // ignore
    }
    setToken(null)
    setEnterpriseId(null)
    setApiCtx(null)
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      token,
      enterpriseId,
      userRole: 'agent', // Authoritative role is resolved via useRole() and /me endpoint
      isAdmin: false,
      isAgent: true,
      isReady,
      login,
      logout,
    }),
    [token, enterpriseId, isReady, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
