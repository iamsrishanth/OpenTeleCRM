"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Shield,
  ShieldCheck,
  Lock,
  Key,
  Server,
  Eye,
  FileCheck,
  CheckCircle2,
  Database,
  Cloud,
  Layers,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  PhoneCall,
  UserCheck,
  AlertTriangle,
  FileText,
  Clock,
  ChevronDown,
  Building2Icon,
  Phone,
  Mail,
  X,
  CheckCircle,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SECURITY_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Lead Anti-Theft & Number Masking",
    badge: "PROPRIETARY DATA PROTECTION",
    description:
      "Prevent telecallers and sales agents from saving client phone numbers to personal address books or exporting customer lists. Restrict CSV downloads exclusively to authorized Super Admins.",
    points: [
      "Dynamic Phone Number Masking on Telecaller screens",
      "Strict CSV & Excel Bulk Export permission locks",
      "Watermarked lead view protection & screenshot alerts",
      "Instant 1-click agent access revocation on offboarding",
    ],
  },
  {
    icon: Lock,
    title: "End-to-End Encrypted Call Recordings",
    badge: "AES-256 CLOUD AUDIO VAULT",
    description:
      "All outbound and inbound telephony audio streams are encrypted at rest with military-grade AES-256 and encrypted in transit over TLS 1.3 cryptographic tunnels.",
    points: [
      "256-bit encryption for all stored voice call audio files",
      "Role-gated playback permissions for Quality Audit supervisors",
      "Automated retention schedules with custom archiving rules",
      "HMAC-SHA256 signature verification on all telephony webhooks",
    ],
  },
  {
    icon: Database,
    title: "Row-Level Security (RLS) Tenant Isolation",
    badge: "ZERO CROSS-TENANT DATA LEAKAGE",
    description:
      "Every SQL query, lead search, and analytics aggregate is strictly bounded by Postgres Row-Level Security policies tied to your distinct Enterprise ID.",
    points: [
      "Cryptographically isolated database partitions per workspace",
      "Zero shared memory or leaky multi-tenant cache states",
      "Automated automated penetration testing every quarter",
      "SSRF-safe webhook dispatchers with RFC 1918 private IP blocking",
    ],
  },
  {
    icon: Eye,
    title: "Immutable Real-Time Audit Logs",
    badge: "FORENSIC COMPLIANCE TRAIL",
    description:
      "Every contact view, call dial, lead reassignment, WhatsApp template dispatch, and login attempt is logged with IP address, device fingerprints, and UTC timestamps.",
    points: [
      "Tamper-proof audit event ledger stored on write-once cloud storage",
      "Real-time alerts for suspicious bulk contact viewing spikes",
      "Granular user session management and automatic idle timeouts",
      "Exportable compliance logs for external ISO & SOC2 audits",
    ],
  },
  {
    icon: UserCheck,
    title: "Granular Role-Based Access Control (RBAC)",
    badge: "LEAST PRIVILEGE ARCHITECTURE",
    description:
      "Define exact operational boundaries between Organization Owners, Department Managers, Telecallers, and QA Auditors. Restrict field visibility by team.",
    points: [
      "Server-authoritative role enforcement (no client override risk)",
      "Department-level lead routing and pipeline view boundaries",
      "Custom field masking (e.g. hide deal value or email from calling reps)",
      "Strict separation between Admin configuration and Agent dialer",
    ],
  },
  {
    icon: Server,
    title: "99.99% Telephony Uptime & Disaster Recovery",
    badge: "HIGH AVAILABILITY INFRASTRUCTURE",
    description:
      "Built on geo-redundant AWS Mumbai and Cloudflare global edge networks with real-time replication, multi-carrier SIM routing, and continuous automated health checks.",
    points: [
      "Multi-carrier SIM & Cloud telephony automatic failovers",
      "Hourly encrypted database snapshots with 15-minute point-in-time recovery",
      "DDoS mitigation and enterprise Web Application Firewall (WAF)",
      "Zero-downtime rolling deployments across all service clusters",
    ],
  },
];

const COMPLIANCE_STANDARDS = [
  {
    name: "ISO 27001:2022",
    tag: "Certified Information Security",
    desc: "Adheres to international standards for establishing, implementing, and maintaining an Information Security Management System (ISMS).",
  },
  {
    name: "SOC 2 Type II",
    tag: "Audited & Verified",
    desc: "Rigorous independent verification of security, availability, confidentiality, and privacy controls across all cloud operations.",
  },
  {
    name: "DPDP Act 2023 (India)",
    tag: "Data Protection Compliant",
    desc: "Fully aligned with India's Digital Personal Data Protection Act with localized data residency inside AWS Mumbai data centers.",
  },
  {
    name: "GDPR & HIPAA Ready",
    tag: "Global Privacy Framework",
    desc: "Built with privacy-by-design principles, right-to-be-forgotten APIs, and secure patient call logging safeguards.",
  },
];

const SECURITY_FAQS = [
  {
    q: "Can our telecallers download or export our customer database?",
    a: "No. In TeleCRM, all bulk CSV/Excel exports are restricted exclusively to verified Super Admins. Calling agents cannot export leads, cannot bulk copy numbers, and phone numbers can be masked to prevent saving to personal address books.",
  },
  {
    q: "Where is our customer data and call recordings stored?",
    a: "All CRM data, customer records, and call audio recordings are stored securely in AWS Mumbai data centers with 256-bit AES encryption at rest and TLS 1.3 in transit, fully complying with Indian data localization requirements.",
  },
  {
    q: "How does TeleCRM prevent cross-tenant data leakage?",
    a: "We enforce PostgreSQL Row-Level Security (RLS) policies at the database kernel layer. Every single database query is locked to your specific Enterprise Tenant ID, making it impossible for another organization to access your records.",
  },
  {
    q: "What happens to recorded calls when an agent leaves the company?",
    a: "Call recordings and customer interaction logs are tied permanently to your company workspace, not the individual agent's phone. When you deactivate an agent from the Workforce Team dashboard, their access is revoked instantly within seconds.",
  },
  {
    q: "Is webhook and API communication protected against SSRF and replay attacks?",
    a: "Yes. All incoming webhooks are validated using HMAC-SHA256 signatures with replay timestamp window verification, and outgoing webhooks strictly block private IP ranges (RFC 1918) to prevent SSRF vulnerabilities.",
  },
];

const TEAM_SIZES = ["1 - 5 members", "6 - 15 members", "16 - 50 members", "50+ members"];

export default function SecurityPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Security Consultation Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<1 | 2 | 3>(1);
  const [teamSize, setTeamSize] = useState("");
  const [formData, setFormData] = useState({
    companyName: "",
    email: "",
    phone: "",
  });

  const openDemoModal = () => {
    setTeamSize("");
    setFormData({ companyName: "", email: "", phone: "" });
    setModalStep(1);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleTeamSizeSelect = (size: string) => {
    setTeamSize(size);
    setModalStep(2);
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.companyName && formData.email && formData.phone) {
      setModalStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FF] text-slate-900 font-sans relative">
      <Navbar />

      {/* Hero Header Section */}
      <section className="pt-16 pb-12 px-6 max-w-7xl mx-auto text-center space-y-6 relative">
        <div className="flex items-center justify-center gap-2 text-xs font-black text-[#6C5CE7] bg-indigo-50 border border-indigo-200/80 py-1.5 px-4 rounded-full w-fit mx-auto uppercase tracking-widest">
          <Shield className="w-3.5 h-3.5" /> Enterprise Security &amp; Trust Center
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
          Bank-Grade Security, Lead Anti-Theft &amp; Data Privacy by Design
        </h1>

        <p className="text-slate-600 text-sm sm:text-base font-medium max-w-3xl mx-auto leading-relaxed">
          TeleCRM protects your business from lead leakage, data theft, and unauthorized customer exports with military-grade 256-bit encryption, strict Row-Level database isolation, and automated forensic audit logging.
        </p>

        {/* Key Trust Certificates Row */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <div className="bg-white border border-indigo-100 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>256-Bit TLS &amp; AES Encryption</span>
          </div>
          <div className="bg-white border border-indigo-100 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Anti-Export Lead Protection</span>
          </div>
          <div className="bg-white border border-indigo-100 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Postgres Row-Level Security (RLS)</span>
          </div>
          <div className="bg-white border border-indigo-100 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Indian Data Localization (AWS Mumbai)</span>
          </div>
        </div>
      </section>

      {/* 6 Core Enterprise Security Pillars */}
      <section className="max-w-7xl mx-auto px-6 py-12 space-y-10">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            How TeleCRM Safeguards Your Sales Assets
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Engineered from the ground up to prevent data theft and maintain continuous compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SECURITY_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl hover:border-[#6C5CE7]/60 transition-all duration-300 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-[#6C5CE7] shadow-inner">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-[#6C5CE7] bg-indigo-50/60 border border-indigo-100 px-2.5 py-1 rounded-full">
                      {pillar.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium pt-1.5 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Security Safeguards
                  </span>
                  <ul className="space-y-2 text-xs text-slate-700 font-semibold">
                    {pillar.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compliance & Regulatory Frameworks */}
      <section className="max-w-6xl mx-auto px-6 py-12 space-y-8">
        <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl space-y-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
              REGULATORY ALIGNMENT
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Compliant with Global &amp; National Standards
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              We continually audit our infrastructure against rigorous international data privacy frameworks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {COMPLIANCE_STANDARDS.map((comp, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-2 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white">{comp.name}</h4>
                  <FileCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-[10px] font-bold text-indigo-300 block">
                  {comp.tag}
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {comp.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Architecture Pipeline Visual */}
      <section className="max-w-5xl mx-auto px-6 py-12 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Multi-Layer Defense Architecture
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            How customer inquiries and call streams flow securely across our perimeter
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center text-xs">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#6C5CE7] flex items-center justify-center mx-auto">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900">1. Edge &amp; Client Layer</h4>
            <p className="text-slate-500 text-[11px]">
              Mobile SIM Dialer &amp; Web Desktop with number masking and tokenized session state.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#6C5CE7] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900">2. TLS 1.3 Transport &amp; WAF</h4>
            <p className="text-slate-500 text-[11px]">
              DDoS mitigation, rate limiting, and HMAC signature authentication on all endpoints.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900">3. RLS Tenant Firewall</h4>
            <p className="text-slate-500 text-[11px]">
              Postgres Row-Level Security policies isolate organization records with zero cross-tenant bleed.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Database className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900">4. AES-256 Vault</h4>
            <p className="text-slate-500 text-[11px]">
              Encrypted cloud audio archives and daily multi-region snapshot backups in AWS Mumbai.
            </p>
          </div>
        </div>
      </section>

      {/* Security FAQs */}
      <section className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Security &amp; Privacy Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Clear answers to your organization&apos;s data governance and security queries.
          </p>
        </div>

        <div className="space-y-3">
          {SECURITY_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 hover:text-[#6C5CE7] transition cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#6C5CE7]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 px-6 max-w-5xl mx-auto text-center space-y-6">
        <div className="bg-gradient-to-tr from-[#1A0B3E] to-[#2B1055] rounded-3xl p-10 sm:p-14 text-white shadow-2xl space-y-6">
          <span className="text-xs font-black uppercase tracking-widest text-indigo-300">
            ENTERPRISE SECURITY REVIEWS
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight max-w-2xl mx-auto">
            Need a custom vendor security assessment or NDA?
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Our security and compliance team is available to complete your organization&apos;s IT risk questionnaires, provide SOC 2 reports, and review data processing agreements.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={openDemoModal}
              className="bg-[#6C5CE7] hover:bg-[#5A4AD4] text-white font-extrabold py-4 px-8 rounded-2xl text-sm shadow-xl shadow-indigo-500/20 transition cursor-pointer active:scale-95"
            >
              Request Security Consultation
            </button>
            <Link
              href="/pricing"
              className="bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-6 rounded-2xl text-sm border border-white/15 transition flex items-center gap-2"
            >
              <span>Explore Enterprise Plans</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />

      {/* POP-UP SECURITY CONSULTATION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md p-6 sm:p-8 relative overflow-hidden transition-all">
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 transition cursor-pointer p-1 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* STEP 1: Team Size Selection */}
            {modalStep === 1 && (
              <div className="space-y-6 text-center animate-in slide-in-from-bottom-2 duration-300">
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold tracking-widest text-[#6C5CE7] uppercase">
                    Security &amp; IT Consultation
                  </span>
                  <h3 className="text-xl font-black text-slate-900">
                    How many members are in your team?
                  </h3>
                  <p className="text-xs text-slate-500">
                    We&apos;ll prepare custom compliance reports tailored to your deployment scale.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 pt-2">
                  {TEAM_SIZES.map((size) => (
                    <button
                      key={size}
                      onClick={() => handleTeamSizeSelect(size)}
                      className="w-full py-3 px-4 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold hover:border-[#6C5CE7] hover:bg-indigo-50/50 hover:text-[#6C5CE7] transition cursor-pointer text-left flex justify-between items-center group"
                    >
                      <span>{size}</span>
                      <Users className="w-4 h-4 text-slate-400 group-hover:text-[#6C5CE7] transition" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Organization & Contact Info */}
            {modalStep === 2 && (
              <div className="space-y-5 animate-in slide-in-from-right duration-300">
                <div className="text-center space-y-1">
                  <span className="text-[10px] font-extrabold tracking-widest text-[#6C5CE7] uppercase">
                    Step 2 of 2 • Enterprise Security Review
                  </span>
                  <h3 className="text-xl font-black text-slate-900">
                    Tell us about your organization
                  </h3>
                  <p className="text-xs text-slate-500">
                    Our compliance engineering lead will connect with you.
                  </p>
                </div>

                <form onSubmit={handleDetailsSubmit} className="space-y-3.5 pt-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                      <Building2Icon className="w-3.5 h-3.5 text-[#6C5CE7]" />
                      Organization / Company Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Financial Group"
                      value={formData.companyName}
                      onChange={(e) =>
                        setFormData({ ...formData, companyName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C5CE7] focus:ring-1 focus:ring-[#6C5CE7]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#6C5CE7]" />
                      Official Work Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. security@company.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C5CE7] focus:ring-1 focus:ring-[#6C5CE7]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#6C5CE7]" />
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6C5CE7] focus:ring-1 focus:ring-[#6C5CE7]"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setModalStep(1)}
                      className="w-1/3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="w-2/3 bg-[#6C5CE7] hover:bg-[#5A4AD4] text-white font-bold py-2.5 rounded-xl text-xs transition shadow-md cursor-pointer active:scale-95"
                    >
                      Submit Request
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 3: Success Confirmation */}
            {modalStep === 3 && (
              <div className="space-y-5 text-center py-4 animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">
                    Consultation Requested!
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
                    Thank you! Our compliance engineering team will send our SOC2 &amp; ISO whitepaper to{" "}
                    <span className="font-bold text-slate-800">{formData.email}</span> shortly.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={closeModal}
                    className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-xs hover:bg-slate-800 transition cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
