'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Headphones,
  Phone,
  HelpCircle,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'

export default function AdminLoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('admin@company.com')
  const [password, setPassword] = useState('admin@1234')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showForgotHelp, setShowForgotHelp] = useState(false)

  async function handleAdminLogin(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email address and password.')
      return
    }

    setBusy(true)
    setError(null)
    try {
      // In dev/demo environment or enterprise credentials
      const enterpriseSlug = 'demo-enterprise'
      await login(enterpriseSlug, 'dev.admin.token', 'admin')
      toast.success('🛡️ Welcome back! Signed in as Admin / Business Owner.')
      router.replace('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid admin credentials.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9FF] p-4 sm:p-8 relative overflow-hidden text-slate-900">
      <div className="absolute -top-40 -left-40 size-96 rounded-full bg-purple-300/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-6 z-10">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#6C5CE7] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Role Selection
        </Link>
        <div className="flex items-center gap-1.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-[#6C5CE7] text-white font-black text-xs shadow-md shadow-indigo-500/30">
            T
          </div>
          <span className="font-extrabold text-xs text-slate-900">OpenTeleCRM</span>
        </div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-indigo-100 p-8 shadow-xl relative z-10 space-y-6">
        <div className="space-y-2 text-center">
          <div className="size-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-[#6C5CE7] mx-auto shadow-inner">
            <ShieldCheck className="size-6" />
          </div>
          <span className="bg-indigo-50 text-[#6C5CE7] border border-indigo-200/60 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full inline-block">
            Admin &amp; Business Owner Portal
          </span>
          <h1 className="text-2xl font-black text-slate-900">
            Sign In as Admin
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            Enter your Gmail / work email and password to access the executive CRM dashboard.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
          <div className="space-y-1">
            <Label className="text-[11px] font-bold">Gmail / Work Email Address</Label>
            <div className="relative">
              <Mail className="size-3.5 text-slate-400 absolute left-3 top-3" />
              <Input
                required
                type="email"
                placeholder="e.g. admin@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9 h-10 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-[11px] font-bold">Admin Password</Label>
              <button
                type="button"
                onClick={() => setShowForgotHelp(true)}
                className="text-[11px] font-bold text-[#6C5CE7] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="size-3.5 text-slate-400 absolute left-3 top-3" />
              <Input
                required
                type="password"
                placeholder="Enter your master password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            className="w-full bg-[#6C5CE7] hover:bg-[#5A4AD4] text-white font-extrabold py-6 rounded-2xl text-xs shadow-lg shadow-indigo-500/25 transition cursor-pointer active:scale-95 flex items-center justify-center gap-2"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                <span>Sign In to Admin CRM</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Need to sign in as a Telecaller instead?{' '}
            <Link href="/login/agent" className="font-bold text-[#6C5CE7] hover:underline">
              Telecaller Login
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

            <div className="size-12 bg-indigo-50 text-[#6C5CE7] rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <Headphones className="size-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-900">Password Assistance</h3>
              <p className="text-xs text-slate-600 leading-relaxed px-2">
                For enterprise security and multi-tenant data safety, password resets must be verified with company administration.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left space-y-3">
              <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Please contact with the company helpdesk:
              </p>
              <div className="space-y-2 text-xs">
                <a
                  href="mailto:support@telecrm.in"
                  className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold hover:border-[#6C5CE7] hover:text-[#6C5CE7] transition"
                >
                  <Mail className="size-3.5 text-[#6C5CE7]" />
                  <span>support@telecrm.in</span>
                </a>
                <a
                  href="tel:+919876543210"
                  className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold hover:border-[#6C5CE7] hover:text-[#6C5CE7] transition"
                >
                  <Phone className="size-3.5 text-[#6C5CE7]" />
                  <span>+91 98765 43210 (24x7 Enterprise Support)</span>
                </a>
              </div>
            </div>

            <Button
              onClick={() => setShowForgotHelp(false)}
              className="w-full bg-[#6C5CE7] hover:bg-[#5A4AD4] text-white font-bold py-3 text-xs rounded-xl"
            >
              Understood
            </Button>
          </div>
        </div>
      )}
    </main>
  )
}
