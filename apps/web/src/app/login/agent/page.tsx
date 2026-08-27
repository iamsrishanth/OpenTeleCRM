'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Headphones,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Phone,
  HelpCircle,
  X,
  MailCheck,
  Building,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'

export default function AgentLoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [enterpriseId, setEnterpriseId] = useState('')
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showForgotHelp, setShowForgotHelp] = useState(false)

  async function handleAgentLogin(e: FormEvent) {
    e.preventDefault()
    if (!enterpriseId.trim() || !secret.trim()) {
      setError('Please enter both your Enterprise ID and password/token.')
      return
    }

    setBusy(true)
    setError(null)
    try {
      // Authenticate via backend exchange
      await login(enterpriseId, secret, 'agent')
      toast.success('🎧 Welcome back! Signed in to Telecaller Calling Desk.')
      router.replace('/agent')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid Enterprise ID or telecaller secret.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDemoAgentLogin() {
    setBusy(true)
    setError(null)
    try {
      // Explicitly unprivileged demo sandbox (no admin privileges)
      await login('demo-enterprise', 'dev.agent.token', 'agent')
      toast.info('🎧 Signed in with Telecaller Sandbox Demo Session.')
      router.replace('/agent')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to launch demo session.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9FF] p-4 sm:p-8 relative overflow-hidden text-slate-900">
      <div className="absolute -top-40 -left-40 size-96 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-6 z-10">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-cyan-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Role Selection
        </Link>
        <div className="flex items-center gap-1.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-slate-900 text-white font-black text-xs shadow-md">
            T
          </div>
          <span className="font-extrabold text-xs text-slate-900">OpenTeleCRM</span>
        </div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-cyan-100 p-8 shadow-xl relative z-10 space-y-6">
        <div className="space-y-2 text-center">
          <div className="size-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600 mx-auto shadow-inner">
            <Headphones className="size-6" />
          </div>
          <span className="bg-cyan-50 text-cyan-700 border border-cyan-200/60 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full inline-block">
            Telecaller &amp; Sales Desk Portal
          </span>
          <h1 className="text-2xl font-black text-slate-900">
            Sign In to Calling Desk
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            Enter your Gmail / caller email and password to access today&apos;s calling queue.
          </p>
        </div>

        <form onSubmit={handleAgentLogin} className="space-y-4 text-xs">
          <div className="space-y-1">
            <Label className="text-[11px] font-bold">Enterprise Tenant ID (UUID or slug)</Label>
            <div className="relative">
              <Building className="size-3.5 text-slate-400 absolute left-3 top-3" />
              <Input
                required
                type="text"
                placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000 or enterprise-slug"
                value={enterpriseId}
                onChange={(e) => setEnterpriseId(e.target.value)}
                className="pl-9 h-10 text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-[11px] font-bold">Agent Password or Direct Token</Label>
              <button
                type="button"
                onClick={() => setShowForgotHelp(true)}
                className="text-[11px] font-bold text-cyan-700 hover:underline cursor-pointer"
              >
                Forgot Credentials?
              </button>
            </div>
            <div className="relative">
              <Lock className="size-3.5 text-slate-400 absolute left-3 top-3" />
              <Input
                required
                type="password"
                placeholder="Enter caller password or token"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                className="pl-9 h-10 text-xs font-mono"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-[11px] text-red-600 font-medium">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-6 rounded-2xl text-xs shadow-lg shadow-slate-900/20 transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                <span>Launch Calling Desk</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          <div className="relative py-2 flex items-center justify-center">
            <div className="border-t border-slate-200 w-full absolute" />
            <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider relative">
              OR EXPLORE DEMO
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={handleDemoAgentLogin}
            className="w-full border-cyan-200 text-cyan-700 hover:bg-cyan-50/70 font-bold py-5 rounded-2xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Launch 1-Click Telecaller Demo Desk (Agent Only)</span>
            <Headphones className="size-3.5" />
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100 space-y-2">
          <p className="text-xs text-slate-500">
            Have an activation invite?{' '}
            <Link href="/accept-invite" className="font-bold text-cyan-700 hover:underline">
              Accept Activation Token →
            </Link>
          </p>
          <p className="text-xs text-slate-500">
            Admin or Business Owner?{' '}
            <Link href="/login/admin" className="font-bold text-slate-700 hover:underline">
              Admin Login
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Help Modal */}
      {showForgotHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md p-6 sm:p-8 relative space-y-4 text-center">
            <button
              onClick={() => setShowForgotHelp(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 transition cursor-pointer p-1 rounded-full hover:bg-slate-100"
            >
              <X className="size-5" />
            </button>

            <div className="size-12 bg-cyan-50 text-cyan-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <Building className="size-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-900">Telecaller Password Reset</h3>
              <p className="text-xs text-slate-600 leading-relaxed px-2">
                Telecaller accounts are provisioned and managed directly by your organization.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left space-y-3">
              <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Please contact with your company:
              </p>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-800">1. Contact Company Administrator / Team Lead</p>
                  <p className="text-[11px]">Your Team Leader can reset your password or re-generate an activation invite token directly from the Admin Team Dashboard.</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-800">2. TeleCRM Enterprise Helpdesk</p>
                  <p className="text-[11px] font-semibold text-cyan-700">support@telecrm.in • +91 98765 43210</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setShowForgotHelp(false)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 text-xs rounded-xl"
            >
              Understood
            </Button>
          </div>
        </div>
      )}
    </main>
  )
}
