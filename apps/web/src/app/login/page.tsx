'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ShieldCheck,
  Headphones,
  ArrowRight,
  CheckCircle2,
  MailCheck,
  ArrowLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import { useRole } from '@/lib/roles'

export default function LoginPage() {
  const { token, isReady } = useAuth()
  const { isAdmin, isAgent, ready: roleReady } = useRole()
  const router = useRouter()

  // Already signed in → redirect based on server role
  useEffect(() => {
    if (isReady && roleReady && token) {
      router.replace(isAdmin ? '/dashboard' : '/agent')
    }
  }, [isReady, roleReady, token, isAdmin, router])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9FF] p-4 sm:p-8 relative overflow-hidden text-slate-900">
      {/* Background Glow */}
      <div className="absolute -top-40 -left-40 size-96 rounded-full bg-purple-300/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

      {/* Header Logo & Navigation */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-8 z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#6C5CE7] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to TeleCRM Home
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-[#6C5CE7] text-white font-black text-sm shadow-md shadow-indigo-500/30">
            T
          </div>
          <span className="font-extrabold text-sm text-slate-900">OpenTeleCRM</span>
        </div>
      </div>

      <div className="w-full max-w-4xl space-y-6 z-10">
        {/* Title */}
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Choose Your Login Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Select your organization role below to access the dedicated login portal.
          </p>
        </div>

        {/* 2-Card Selection Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* CARD 1: Admin / Business Owner */}
          <div className="bg-white rounded-3xl border-2 border-indigo-100 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl hover:shadow-2xl hover:border-[#6C5CE7] transition-all duration-300 relative group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="size-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-[#6C5CE7] shadow-inner group-hover:scale-105 transition-transform">
                  <ShieldCheck className="size-6" />
                </div>
                <span className="bg-indigo-50 text-[#6C5CE7] border border-indigo-200/60 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                  Self-serve or Sales Onboarding
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Admin / Business Owner
                </h2>
                <p className="text-xs text-slate-600 font-medium pt-1.5 leading-relaxed">
                  Uses the public <span className="font-bold text-[#6C5CE7]">/signup</span> page to register their Company / Workspace and create the primary admin credentials.
                </p>
              </div>

              {/* Scope & Permissions */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Included Access
                </span>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                    <span>Workforce &amp; Telecaller Team Management</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                    <span>App Store (Meta Ads &amp; WhatsApp Cloud API)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                    <span>Live Leaderboards, Minutes &amp; Billing</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/login/admin" className="w-full block">
                <Button
                  type="button"
                  className="w-full bg-[#6C5CE7] hover:bg-[#5A4AD4] text-white font-extrabold py-6 rounded-2xl text-xs shadow-lg shadow-indigo-500/25 transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>Login as Admin / Business Owner</span>
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* CARD 2: Telecaller / Sales Agent */}
          <div className="bg-white rounded-3xl border-2 border-cyan-100 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl hover:shadow-2xl hover:border-cyan-500 transition-all duration-300 relative group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="size-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600 shadow-inner group-hover:scale-105 transition-transform">
                  <Headphones className="size-6" />
                </div>
                <span className="bg-cyan-50 text-cyan-700 border border-cyan-200/60 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                  Invited by the Admin
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Telecaller / Sales Agent
                </h2>
                <p className="text-xs text-slate-600 font-medium pt-1.5 leading-relaxed">
                  Never signs up publicly. The Admin invites them via email from the workforce dashboard, which sends them an activation link (<span className="font-bold text-cyan-700">/accept-invite?token=...</span>).
                </p>
              </div>

              {/* Scope & Permissions */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Included Access
                </span>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-cyan-500 shrink-0" />
                    <span>Action-First Calling Queue &amp; 1-Click Dialer</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-cyan-500 shrink-0" />
                    <span>My Assigned Leads Pipeline &amp; Follow-up Alarms</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-cyan-500 shrink-0" />
                    <span>Shift Progress, Talk Time &amp; EOD Wrap-Up</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Link href="/login/agent" className="w-full block">
                <Button
                  type="button"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-6 rounded-2xl text-xs shadow-lg shadow-slate-900/20 transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>Login to Telecaller Desk</span>
                  <ArrowRight className="size-4" />
                </Button>
              </Link>

              <div className="text-center">
                <Link
                  href="/accept-invite"
                  className="text-[11px] font-bold text-cyan-700 hover:underline inline-flex items-center gap-1"
                >
                  <MailCheck className="size-3" />
                  <span>Accept Invite Token (/accept-invite) →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
