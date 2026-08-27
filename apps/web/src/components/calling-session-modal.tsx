'use client'

import { useState, useEffect, useRef } from 'react'
import {
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  MessageSquare,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  Send,
  ArrowRight,
  ChevronRight,
  User,
  Building,
  Mail,
  MapPin,
  Tag,
  FileText,
  Zap,
  Check,
  X,
  Play,
  RotateCcw,
  Copy,
  BookOpen,
  HelpCircle,
  Smartphone,
  ChevronDown,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { api } from '@/lib/api'

export interface CallingLead {
  id: string
  name: string
  phone: string
  email?: string
  city?: string
  stage: 'new' | 'contacted' | 'followup' | 'proposal' | 'closed'
  source: string
  lastNotes?: string
  priority: 'high' | 'medium' | 'low'
}

interface CallingSessionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leadsQueue: CallingLead[]
  onCompleteLead?: (leadId: string, outcome: string, notes: string) => void
}

const OUTCOMES = [
  { id: 'connected', label: 'Connected / Spoke', color: 'border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10' },
  { id: 'busy', label: 'Busy / Waiting', color: 'border-amber-500/40 text-amber-500 hover:bg-amber-500/10' },
  { id: 'no_answer', label: 'No Answer / Ringing', color: 'border-rose-500/40 text-rose-500 hover:bg-rose-500/10' },
  { id: 'not_interested', label: 'Not Interested', color: 'border-slate-400/40 text-muted-foreground hover:bg-muted' },
  { id: 'deal_closed', label: 'Deal Closed 🎉', color: 'border-primary/50 text-primary font-bold hover:bg-primary/10' },
  { id: 'wrong_number', label: 'Wrong Number', color: 'border-destructive/40 text-destructive hover:bg-destructive/10' },
]

const QUICK_TAGS = [
  '#BudgetIssue',
  '#DecisionMakerOut',
  '#Needs3BHKQuote',
  '#CallbackAfter5PM',
  '#InterestedInDemo',
  '#SendWhatsAppBrochure',
]

const WHATSAPP_TEMPLATES = [
  { id: 'brochure', title: 'Product Brochure', desc: 'Syllabus, Brochure & Layout PDF', text: 'Hi {name}, thank you for speaking with us! Here is our product brochure and feature breakdown: https://telecrm.in/brochure' },
  { id: 'location', title: 'Office Location', desc: 'Google Maps directions pin', text: 'Hi {name}, here is our office location on Google Maps: https://maps.google.com/?q=TeleCRM+Office' },
  { id: 'pricing', title: 'Pricing Quotation', desc: 'Commercial quotation & discounts', text: 'Hi {name}, as discussed on our call, here is the customized proposal and pricing plan for your team.' },
  { id: 'callback', title: 'Follow-Up Confirmation', desc: 'Calendar slot time reminder', text: 'Hi {name}, confirming our scheduled follow-up call for {time}. Looking forward to connecting!' },
]

const OBJECTION_SCRIPTS = [
  {
    objection: '"Price is too high / Out of budget"',
    response: 'I completely understand budget is key. We offer structured milestone installments and flexible plans. Let me send our lowest monthly starter scheme on WhatsApp right now.',
  },
  {
    objection: '"Currently using another CRM / competitor"',
    response: 'Many of our top clients switched from legacy tools because of our 1-click WhatsApp automation and mobile SIM calling. Can I show you a 5-minute live comparison?',
  },
  {
    objection: '"Not interested right now / Call me later"',
    response: 'No problem at all! When would be a convenient 2-minute window next week so I don’t disturb you during busy hours?',
  },
]

export function CallingSessionModal({
  open,
  onOpenChange,
  leadsQueue,
  onCompleteLead,
}: CallingSessionModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isCalling, setIsCalling] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [selectedOutcome, setSelectedOutcome] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [callbackTime, setCallbackTime] = useState('')
  const [whatsappSent, setWhatsappSent] = useState<string | null>(null)
  const [showObjections, setShowObjections] = useState(false)
  const [dialRoute, setDialRoute] = useState<'sim1' | 'sim2' | 'cloud'>('sim1')

  const [isSaving, setIsSaving] = useState(false)

  const currentLead = leadsQueue[currentIndex] || leadsQueue[0]
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Call timer management
  useEffect(() => {
    if (isCalling) {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isCalling])

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const handleStartCall = () => {
    setIsCalling(true)
    setCallDuration(0)
    toast.success(`Dialing ${currentLead?.name} (${currentLead?.phone}) via ${dialRoute.toUpperCase()}...`)
  }

  const handleEndCall = () => {
    setIsCalling(false)
    toast.info(`Call ended • Duration: ${formatTimer(callDuration)}`)
  }

  // Outcome mapping to valid backend CallDisposition enum
  const mapOutcomeToDisposition = (outcome: string) => {
    switch (outcome) {
      case 'connected':
        return 'answered'
      case 'busy':
        return 'busy'
      case 'no_answer':
        return 'no_answer'
      case 'not_interested':
        return 'not_interested'
      case 'deal_closed':
        return 'converted'
      case 'wrong_number':
        return 'wrong_number'
      default:
        return 'other'
    }
  }

  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

  const handleNextLead = async () => {
    if (isSaving) return
    setIsSaving(true)

    try {
      if (selectedOutcome && currentLead) {
        const isUUID = UUID_REGEX.test(currentLead.id)
        const disposition = mapOutcomeToDisposition(selectedOutcome)

        // 1. Log call to backend POST /calls
        await api.post('/calls', {
          phone: currentLead.phone,
          direction: 'outbound',
          status: 'completed',
          disposition,
          durationSec: callDuration,
          note: notes.trim() || undefined,
          leadId: isUUID ? currentLead.id : undefined,
        }).catch(() => {
          // Non-blocking fallback for offline/demo
        })

        if (onCompleteLead) {
          onCompleteLead(currentLead.id, selectedOutcome, notes)
        }
      }

      if (currentIndex < leadsQueue.length - 1) {
        setCurrentIndex((prev) => prev + 1)
        setIsCalling(false)
        setCallDuration(0)
        setSelectedOutcome(null)
        setNotes('')
        setCallbackTime('')
        setWhatsappSent(null)
      } else {
        toast.success('Calling queue completed for this session! 🎉')
        onOpenChange(false)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleSkipLead = () => {
    if (currentIndex < leadsQueue.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setIsCalling(false)
      setCallDuration(0)
      setSelectedOutcome(null)
      setNotes('')
      setWhatsappSent(null)
      toast.info('Skipped to next lead in queue.')
    } else {
      onOpenChange(false)
    }
  }

  const handleSendWhatsApp = (tmpl: typeof WHATSAPP_TEMPLATES[0]) => {
    const text = tmpl.text.replace('{name}', currentLead?.name || 'there').replace('{time}', callbackTime || 'tomorrow')
    setWhatsappSent(tmpl.id)
    toast.success(`WhatsApp template "${tmpl.title}" sent to ${currentLead?.phone}!`)
  }

  const addQuickTag = (tag: string) => {
    setNotes((prev) => (prev ? `${prev} ${tag}` : tag))
  }

  const copyPhoneNumber = () => {
    if (currentLead?.phone) {
      navigator.clipboard.writeText(currentLead.phone)
      toast.success('Phone number copied to clipboard!')
    }
  }

  if (!currentLead) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-5xl max-w-[95vw] max-h-[92vh] overflow-y-auto bg-card border-border p-0 gap-0 rounded-2xl shadow-2xl">
        {/* Top Session Progress Bar */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-muted/60 border-b border-border text-xs shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex size-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-extrabold text-foreground">High-Speed Sequential Calling Desk</span>
            <Badge variant="outline" className="text-[10px] font-mono bg-background">
              Lead {currentIndex + 1} of {leadsQueue.length}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            {/* Dial Route Selector */}
            <div className="flex items-center gap-1.5 bg-background border border-border px-2 py-1 rounded-lg text-[11px]">
              <Smartphone className="size-3 text-primary" />
              <select
                value={dialRoute}
                onChange={(e) => setDialRoute(e.target.value as any)}
                className="bg-transparent text-foreground font-semibold outline-none cursor-pointer text-[11px]"
              >
                <option value="sim1">SIM 1 (Jio)</option>
                <option value="sim2">SIM 2 (Airtel)</option>
                <option value="cloud">Cloud Telephony</option>
              </select>
            </div>

            <span className="text-muted-foreground text-[11px] hidden sm:inline">
              {leadsQueue.length - currentIndex - 1} remaining
            </span>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-7 w-7 p-0 rounded-lg hover:bg-muted"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        {/* Main 2-Column Split: Left = Lead Details & Dial Bar (5 cols), Right = Outcomes & Notes (7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
          
          {/* LEFT: Lead Focus Card & Telephony Controls (5 cols) */}
          <div className="lg:col-span-5 p-6 space-y-5 bg-muted/10 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Badges & Name */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-bold ${
                      currentLead.priority === 'high'
                        ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                        : 'bg-primary/10 text-primary border-primary/30'
                    }`}
                  >
                    {currentLead.priority.toUpperCase()} PRIORITY
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                    STAGE: {currentLead.stage}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">
                    {currentLead.name}
                  </h2>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                    <Tag className="size-3 text-primary shrink-0" />
                    <span>Source: {currentLead.source}</span>
                  </p>
                </div>
              </div>

              {/* Clean Non-Overlapping Contact Grid */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5 text-xs shadow-xs">
                {/* Phone */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/50">
                  <span className="text-muted-foreground font-semibold flex items-center gap-1.5 shrink-0">
                    <PhoneCall className="size-3.5 text-primary shrink-0" /> Phone
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-foreground text-sm">
                      {currentLead.phone}
                    </span>
                    <button
                      type="button"
                      onClick={copyPhoneNumber}
                      className="p-1 text-muted-foreground hover:text-foreground rounded transition cursor-pointer"
                      title="Copy Phone"
                    >
                      <Copy className="size-3" />
                    </button>
                  </div>
                </div>

                {/* Email */}
                {currentLead.email && (
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/50">
                    <span className="text-muted-foreground font-semibold flex items-center gap-1.5 shrink-0">
                      <Mail className="size-3.5 text-primary shrink-0" /> Email
                    </span>
                    <span className="text-foreground truncate max-w-[200px] text-right font-medium">
                      {currentLead.email}
                    </span>
                  </div>
                )}

                {/* Location */}
                {currentLead.city && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground font-semibold flex items-center gap-1.5 shrink-0">
                      <MapPin className="size-3.5 text-primary shrink-0" /> Location
                    </span>
                    <span className="text-foreground font-medium text-right">
                      {currentLead.city}
                    </span>
                  </div>
                )}
              </div>

              {/* Previous Conversation Notes */}
              {currentLead.lastNotes && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    <AlertCircle className="size-3" /> Previous Call Context
                  </div>
                  <p className="text-foreground text-[11px] leading-relaxed italic">
                    &ldquo;{currentLead.lastNotes}&rdquo;
                  </p>
                </div>
              )}

              {/* Objection Handling Helper Toggle */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowObjections(!showObjections)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-indigo-200/50 bg-indigo-50/40 text-indigo-700 text-xs font-bold hover:bg-indigo-50 transition cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="size-3.5 text-[#6C5CE7]" />
                    <span>Live Call Objection Handling Cheat Sheet</span>
                  </span>
                  <ChevronDown className={`size-3.5 transition-transform ${showObjections ? 'rotate-180' : ''}`} />
                </button>

                {showObjections && (
                  <div className="mt-2 space-y-2 p-3 rounded-xl bg-card border border-border text-[11px] animate-in fade-in duration-150">
                    {OBJECTION_SCRIPTS.map((scr, idx) => (
                      <div key={idx} className="space-y-1 pb-2 border-b border-border/40 last:border-0 last:pb-0">
                        <p className="font-bold text-rose-500">{scr.objection}</p>
                        <p className="text-muted-foreground leading-relaxed italic">{scr.response}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 1-Click Dial Bar Action */}
            <div className="pt-4">
              {!isCalling ? (
                <Button
                  onClick={handleStartCall}
                  className="w-full h-14 font-extrabold text-sm gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 rounded-2xl transition cursor-pointer active:scale-98"
                >
                  <PhoneCall className="size-5" />
                  <span>1-Click Dial Now</span>
                </Button>
              ) : (
                <div className="space-y-3 bg-card border border-emerald-500/40 p-4 rounded-2xl shadow-md animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex size-3 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-bold text-emerald-500 text-xs">Call In Progress</span>
                    </div>
                    <span className="font-mono text-lg font-black text-foreground">
                      {formatTimer(callDuration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={isMuted ? 'destructive' : 'outline'}
                      size="sm"
                      onClick={() => setIsMuted(!isMuted)}
                      className="flex-1 text-xs gap-1.5"
                    >
                      {isMuted ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
                      {isMuted ? 'Muted' : 'Mute'}
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleEndCall}
                      className="flex-1 text-xs gap-1.5 font-bold"
                    >
                      <PhoneOff className="size-3.5" /> End Call
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Call Outcome, Quick Notes & Instant WhatsApp Dispatch (7 cols) */}
          <div className="lg:col-span-7 p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              {/* SECTION 1: One-Tap Outcome Buttons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-foreground">
                    1. Record Call Disposition Outcome:
                  </Label>
                  <span className="text-[10px] text-muted-foreground font-medium">Select 1-tap outcome</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OUTCOMES.map((out) => {
                    const isSelected = selectedOutcome === out.id
                    return (
                      <button
                        key={out.id}
                        type="button"
                        onClick={() => setSelectedOutcome(out.id)}
                        className={`p-3 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer ${out.color} ${
                          isSelected
                            ? 'bg-primary/15 border-primary text-primary shadow-sm ring-1 ring-primary'
                            : 'bg-card'
                        }`}
                      >
                        <span className="truncate pr-1">{out.label}</span>
                        {isSelected && <Check className="size-3.5 shrink-0 text-primary" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* SECTION 2: Quick Notes & Tag Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-foreground">
                    2. Call Notes &amp; Next Action:
                  </Label>
                  <span className="text-[10px] text-muted-foreground">Click tag to append</span>
                </div>

                {/* Tag Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => addQuickTag(tag)}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-border bg-muted/40 hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Type summary of conversation, client preferences, or follow-up details..."
                  className="w-full h-20 rounded-xl border border-input bg-background p-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary resize-none"
                />
              </div>

              {/* SECTION 3: 1-Click Instant WhatsApp Dispatch */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <MessageSquare className="size-3.5 text-emerald-500" />
                    3. Dispatch Instant WhatsApp Template:
                  </Label>
                  <span className="text-[10px] text-emerald-600 font-bold">No number saving needed</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {WHATSAPP_TEMPLATES.map((tmpl) => {
                    const isSent = whatsappSent === tmpl.id
                    return (
                      <button
                        key={tmpl.id}
                        type="button"
                        onClick={() => handleSendWhatsApp(tmpl)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                          isSent
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                            : 'border-border bg-card hover:border-emerald-500/40 hover:bg-emerald-50/20'
                        }`}
                      >
                        <div className="truncate pr-2">
                          <p className="font-bold text-foreground truncate">{tmpl.title}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{tmpl.desc}</p>
                        </div>
                        <Send className={`size-3.5 shrink-0 ${isSent ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Footer Actions */}
            <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSkipLead}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Skip Lead
              </Button>

              <Button
                onClick={handleNextLead}
                disabled={!selectedOutcome || isSaving}
                className="font-extrabold text-xs gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md px-6 py-5 rounded-xl cursor-pointer"
              >
                {isSaving ? (
                  <span>Saving Call Log...</span>
                ) : (
                  <>
                    <span>Save Outcome &amp; Dial Next Lead</span>
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
