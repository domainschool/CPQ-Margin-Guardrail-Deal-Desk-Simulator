import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Compass,
  Copy,
  Database,
  DollarSign,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { VIBE_CODING_PROMPTS } from '../data/aboutPrompts';

type SlideId =
  | 'problem'
  | 'domain'
  | 'architecture'
  | 'stakeholders'
  | 'valuations'
  | 'career'
  | 'prompts'
  | 'enhancements';

interface SlideMeta {
  id: SlideId;
  number: number;
  label: string;
  icon: typeof Compass;
}

const SLIDES: readonly SlideMeta[] = [
  { id: 'problem', number: 1, label: 'Problem & Core Concept', icon: Compass },
  { id: 'domain', number: 2, label: 'Required Domain Knowledge', icon: Award },
  { id: 'architecture', number: 3, label: 'Data Flow & Architecture', icon: Database },
  { id: 'stakeholders', number: 4, label: 'Stakeholders & Personas', icon: Users },
  { id: 'valuations', number: 5, label: 'Commercial Valuations', icon: DollarSign },
  { id: 'career', number: 6, label: 'College & Resume Strategy', icon: Briefcase },
  { id: 'prompts', number: 7, label: 'AI Vibe-Coding Prompts', icon: Code2 },
  { id: 'enhancements', number: 8, label: 'Further Enhancements', icon: Sparkles },
] as const;

const RESUME_BULLETS = [
  'Engineered a deterministic-first B2B SaaS CPQ & Deal-Desk Simulator in React/TypeScript that computes real-time ACV, TCV, sticky COGS, and Gross Margin % (<16ms latency) while enforcing ASC 606 revenue recognition guardrails.',
  'Architected a multi-dimensional Deal Desk governance matrix and automated Give-Get restructuring engine that eliminates 48-hour CFO approval bottlenecks and prevents 2%–5% end-of-quarter EBITDA margin leakage.',
  'Designed a hybrid AI-advisory architecture decoupling probabilistic LLM coaching from auditable financial math, paired with a high-density institutional terminal UI.',
];

export function AboutPage() {
  const [activeSlideId, setActiveSlideId] = useState<SlideId>('problem');
  const [expandedPromptId, setExpandedPromptId] = useState<string>('1.1');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeIndex = SLIDES.findIndex((s) => s.id === activeSlideId);
  const currentSlide = SLIDES[activeIndex];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 lg:h-[calc(100vh-44px)] lg:overflow-hidden">
      {/* Left Sidebar: Slide Navigation Tabs (3 cols) */}
      <nav
        aria-label="About Page Slides"
        className="lg:col-span-3 flex flex-col gap-1.5 rounded-md border border-white/10 bg-[#0B1120] p-2.5 lg:overflow-y-auto"
      >
        <div className="px-1.5 pb-1.5 mb-1 border-b border-white/10 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
            LEARNING DECK
          </span>
          <span className="font-mono text-[10px] tabular-nums text-[#64748B]">
            {currentSlide.number} / {SLIDES.length}
          </span>
        </div>

        <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
          {SLIDES.map((slide) => {
            const Icon = slide.icon;
            const isActive = slide.id === activeSlideId;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlideId(slide.id)}
                className={`terminal-focus shrink-0 lg:shrink flex items-center gap-2 rounded-md border px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? 'border-[#3B82F6]/60 bg-[#3B82F6]/15 text-[#F8FAFC]'
                    : 'border-white/8 bg-[#111827] text-[#94A3B8] hover:border-white/15 hover:bg-[#1E293B] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-[#3B82F6]' : 'text-[#64748B]'
                  }`}
                  strokeWidth={1.5}
                />
                <span className="text-[12px] font-medium whitespace-nowrap lg:whitespace-normal">
                  <span className="font-mono text-[11px] mr-1 opacity-75">
                    {slide.number}.
                  </span>
                  {slide.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Slide Progress Footer */}
        <div className="hidden lg:flex items-center justify-between gap-2 mt-auto pt-2.5 border-t border-white/10">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveSlideId(SLIDES[activeIndex - 1].id)}
            className="terminal-focus inline-flex items-center gap-1 h-7 rounded-md border border-white/10 bg-[#111827] px-2 text-[11px] font-medium text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Prev
          </button>
          <button
            type="button"
            disabled={activeIndex === SLIDES.length - 1}
            onClick={() => setActiveSlideId(SLIDES[activeIndex + 1].id)}
            className="terminal-focus inline-flex items-center gap-1 h-7 rounded-md border border-white/10 bg-[#111827] px-2 text-[11px] font-medium text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </nav>

      {/* Right Content Panel: Active Slide (9 cols) */}
      <article className="lg:col-span-9 rounded-md border border-white/10 bg-[#0B1120] p-4 lg:p-5 lg:overflow-y-auto">
        {activeSlideId === 'problem' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Compass className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                The Business Problem: Stopping the End-of-Quarter Discount Spiral
              </h2>
            </div>

            <p className="text-[13px] text-[#94A3B8] leading-relaxed">
              In B2B SaaS, the final 72 hours of every quarter trigger an expensive breakdown:
              Account Executives build ad-hoc quotes in disconnected spreadsheets—stacking 30–40%
              discounts, waiving implementation fees, and granting Net-90 terms—with zero live
              visibility into unit economics or corporate governance floors.
            </p>

            {/* Problem Flow */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8] mb-2.5">
                The Problem Flow
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                <div className="md:col-span-1 rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-2 text-center">
                  <div className="font-mono text-[11px] font-semibold text-[#F59E0B]">
                    EOQ Panic Quote
                  </div>
                  <div className="text-[11px] text-[#94A3B8] mt-0.5">
                    35% off + Free Impl + Net-90
                  </div>
                </div>
                <div className="hidden md:flex justify-center text-[#64748B]">
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="md:col-span-1 rounded-md border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-2.5 py-2 text-center">
                  <div className="font-mono text-[11px] font-semibold text-[#F43F5E]">
                    Sticky COGS Collapse
                  </div>
                  <div className="text-[11px] text-[#94A3B8] mt-0.5">
                    Gross Margin drops 72.8% → 54.1%
                  </div>
                </div>
                <div className="hidden md:flex justify-center text-[#64748B]">
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="md:col-span-1 rounded-md border border-[#A855F7]/40 bg-[#A855F7]/10 px-2.5 py-2 text-center">
                  <div className="font-mono text-[11px] font-semibold text-[#A855F7]">
                    Deal Desk Bottleneck
                  </div>
                  <div className="text-[11px] text-[#94A3B8] mt-0.5">
                    48h CFO Block + ASC 606 Flag
                  </div>
                </div>
              </div>
            </div>

            {/* Worked Example Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-md border border-[#10B981]/30 bg-[#111827] p-3">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#10B981] mb-1">
                  At List Price (100 Seats + AI + Impl)
                </div>
                <div className="font-mono text-[12px] tabular-nums space-y-1 text-[#94A3B8]">
                  <div className="flex justify-between">
                    <span>Net Revenue:</span>
                    <span className="text-[#F8FAFC]">$171,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Sticky COGS:</span>
                    <span className="text-[#F8FAFC]">$46,500</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-1">
                    <span>Gross Margin %:</span>
                    <span className="font-semibold text-[#10B981]">72.81% (AUTO)</span>
                  </div>
                </div>
              </div>
              <div className="rounded-md border border-[#F43F5E]/30 bg-[#111827] p-3">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#F43F5E] mb-1">
                  EOQ Panic Quote (35% Off + Waived Impl)
                </div>
                <div className="font-mono text-[12px] tabular-nums space-y-1 text-[#94A3B8]">
                  <div className="flex justify-between">
                    <span>Net Revenue:</span>
                    <span className="text-[#F8FAFC]">$101,400</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Sticky COGS (Unchanged!):</span>
                    <span className="text-[#F43F5E]">$46,500</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-1">
                    <span>Gross Margin %:</span>
                    <span className="font-semibold text-[#F43F5E]">54.14% (CFO 48H)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-md border border-[#3B82F6]/30 bg-[#3B82F6]/10 p-3 text-[13px] text-[#F8FAFC]">
              <span className="font-semibold text-[#3B82F6]">The Solution:</span> Give Sales
              and Finance a shared, zero-latency CPQ cockpit. Reps see exact Gross Margin %,
              ASC 606 flags, and approval SLAs as they drag sliders—and can apply 1-click
              &ldquo;Give-Get&rdquo; trades before submitting a quote.
            </div>
          </div>
        )}

        {activeSlideId === 'domain' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Award className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                Required Domain Knowledge: RevOps, Unit Economics & Governance
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                {
                  term: 'Sticky COGS & Gross Margin %',
                  badge: 'UNIT ECONOMICS',
                  color: '#10B981',
                  desc: 'Discounting a SKU lowers Net Revenue, NEVER Unit COGS (AWS hosting, LLM inference tokens, and SE labor remain fixed). Formula: ((Total Net Revenue − Total COGS) / Total Net Revenue) × 100.',
                },
                {
                  term: 'ASC 606 / IFRS 15 Revenue Allocation',
                  badge: 'ACCOUNTING',
                  color: '#A855F7',
                  desc: 'Under US GAAP, you cannot waive a $15K implementation fee for free without consequence. Auditors force Finance to carve out Standalone Selling Price (SSP) from software revenue, reducing reported ARR.',
                },
                {
                  term: 'ACV vs. TCV vs. Multi-Year Ramps',
                  badge: 'SAAS METRICS',
                  color: '#3B82F6',
                  desc: 'ACV is Annual Contract Value (recurring software annualized); TCV is Total Contract Value across all years plus one-time services. Ramp deals (e.g., 50 → 100 → 150 seats + 5% annual uplift) protect long-term margin.',
                },
                {
                  term: 'Deal Desk Approval Matrix',
                  badge: 'GOVERNANCE',
                  color: '#F59E0B',
                  desc: 'Multi-dimensional routing governed by the strictest breach: Auto-Approve (GM >= 72%, Disc <= 15%, Net-30), Sales Director (4h SLA), or VP Finance / CFO (48h SLA for GM < 68%, Net-60/90, or ASC 606).',
                },
                {
                  term: 'CPQ SKU Dependencies',
                  badge: 'CATALOG LOGIC',
                  color: '#F43F5E',
                  desc: 'Enterprise catalogs enforce bundle integrity—for example, ADDON-AI (high-COGS LLM Copilot) and ADDON-SSO require CORE-ENT as a parent SKU.',
                },
                {
                  term: 'The "Give-Get" Framework',
                  badge: 'NEGOTIATION',
                  color: '#818CF8',
                  desc: 'Never give a concession without getting value back: trade a 2-year non-cancellable term or Annual Upfront payment to unlock extra discount buffer without triggering CFO review.',
                },
              ].map((item) => (
                <div
                  key={item.term}
                  className="rounded-md border border-white/10 bg-[#111827] p-3"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="text-[13px] font-semibold text-[#F8FAFC]">
                      {item.term}
                    </h3>
                    <span
                      className="rounded-sm px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase"
                      style={{
                        backgroundColor: `${item.color}1A`,
                        color: item.color,
                      }}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#94A3B8] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSlideId === 'architecture' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Database className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                Data Flow & Hybrid Deterministic-First Architecture
              </h2>
            </div>

            <div className="rounded-md border border-[#F43F5E]/35 bg-[#F43F5E]/10 p-3 text-[12px] text-[#F8FAFC]">
              <span className="font-mono font-semibold text-[#F43F5E] mr-1.5">
                [CRITICAL RULE]
              </span>
              Never use an LLM to calculate ACV, TCV, COGS, Gross Margin %, or Approval Tiers.
              LLMs are probabilistic; financial math and compliance gates must be 100%
              deterministic, auditable TypeScript.
            </div>

            {/* 3-Layer Data Flow */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3 space-y-2">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                Execution Pipeline (&lt;16ms Latency)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="rounded-md border border-white/10 bg-[#020617] p-2.5">
                  <div className="font-mono text-[11px] font-semibold text-[#3B82F6] mb-1">
                    1. Interactive CPQ UI
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">
                    GuardrailSlider, Term/Payment controls, SKU Ledger, and Multi-Year Ramp
                    table mutate a strict <code className="text-[#F8FAFC]">QuoteState</code>.
                  </p>
                </div>
                <div className="rounded-md border border-[#10B981]/35 bg-[#020617] p-2.5">
                  <div className="font-mono text-[11px] font-semibold text-[#10B981] mb-1">
                    2. Deterministic Rules Engine
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">
                    <code className="text-[#F8FAFC]">cpqEngine.ts</code> reads{' '}
                    <code className="text-[#F8FAFC]">skuPriceBook</code> &amp;{' '}
                    <code className="text-[#F8FAFC]">approvalMatrix</code> to compute exact
                    margins, breaches, and ASC 606 flags.
                  </p>
                </div>
                <div className="rounded-md border border-[#818CF8]/35 bg-[#020617] p-2.5">
                  <div className="font-mono text-[11px] font-semibold text-[#818CF8] mb-1">
                    3. Give-Get Advisory Layer
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">
                    Reads the deterministic <code className="text-[#F8FAFC]">QuoteEvaluation</code>{' '}
                    JSON + Deal Desk Playbook to suggest 1-click patches and draft Slack/CRM
                    memos.
                  </p>
                </div>
              </div>
            </div>

            {/* Prototype vs Enterprise Data */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8] mb-2">
                Prototype Data vs. Enterprise Production Systems
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[#64748B]">
                      <th className="py-1.5 pr-3">Domain Dataset</th>
                      <th className="py-1.5 pr-3">Tier 1 Prototype</th>
                      <th className="py-1.5">Enterprise Production</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-[#94A3B8]">
                    <tr>
                      <td className="py-1.5 pr-3 text-[#F8FAFC]">Product Catalog &amp; Quotes</td>
                      <td className="py-1.5 pr-3">skuPriceBook.ts</td>
                      <td className="py-1.5">Salesforce CPQ / DealHub / HubSpot</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-3 text-[#F8FAFC]">Unit COGS &amp; ASC 606 SSP</td>
                      <td className="py-1.5 pr-3">skuPriceBook.ts</td>
                      <td className="py-1.5">NetSuite / SAP S/4HANA / Workday</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-3 text-[#F8FAFC]">Billing &amp; Payment Terms</td>
                      <td className="py-1.5 pr-3">approvalMatrix.ts</td>
                      <td className="py-1.5">Stripe Billing / Zuora / Chargebee</td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-3 text-[#F8FAFC]">Deal Desk Playbook</td>
                      <td className="py-1.5 pr-3">dealDeskPlaybook.md</td>
                      <td className="py-1.5">Confluence / Notion / Vector Store</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeSlideId === 'stakeholders' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Users className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                Stakeholders, Users & Daily Workflows
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                {
                  role: 'Enterprise Account Executive (AE)',
                  goal: 'Close deals fast before quarter-end without getting stuck in 48h approval queues.',
                  usage:
                    'Models customer counter-offers live with GuardrailSlider, applies 1-click Give-Get patches to stay Auto-Approved, and copies Slack-ready memos.',
                },
                {
                  role: 'Deal Desk Manager',
                  goal: 'Enforce consistent pricing governance and eliminate ad-hoc Excel back-and-forth.',
                  usage:
                    'Reviews standardized quotes with pre-calculated sticky COGS, verifies Give-Get concessions, and approves/rejects in minutes instead of days.',
                },
                {
                  role: 'VP Finance & Revenue Accounting',
                  goal: 'Protect 70%+ SaaS Gross Margin, working capital (Net-30), and ASC 606 compliance.',
                  usage:
                    'Sets corporate margin floors and ASC 606 thresholds; only gets escalated when a strategic deal genuinely breaches CFO guardrails.',
                },
                {
                  role: 'Revenue Operations (RevOps) Analyst',
                  goal: 'Maintain SKU price books, volume tiers, and multi-year uplift policies.',
                  usage:
                    'Updates SKU unit COGS (especially high-inference AI add-ons), tunes volume brackets, and audits historical discount leakage.',
                },
              ].map((p) => (
                <div
                  key={p.role}
                  className="rounded-md border border-white/10 bg-[#111827] p-3 space-y-1.5"
                >
                  <h3 className="text-[13px] font-semibold text-[#F8FAFC]">
                    {p.role}
                  </h3>
                  <div className="text-[12px] text-[#94A3B8]">
                    <span className="font-mono text-[10px] uppercase text-[#3B82F6] mr-1.5">
                      Goal:
                    </span>
                    {p.goal}
                  </div>
                  <div className="text-[12px] text-[#94A3B8]">
                    <span className="font-mono text-[10px] uppercase text-[#10B981] mr-1.5">
                      How they use it:
                    </span>
                    {p.usage}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSlideId === 'valuations' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <DollarSign className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                Commercial Valuation: Consulting Agency Build Cost vs. ROI
              </h2>
            </div>

            <p className="text-[13px] text-[#94A3B8] leading-relaxed">
              An external enterprise consulting firm or B2B product studio (e.g., Accenture,
              Slalom, or a boutique RevOps engineering agency) typically quotes{' '}
              <span className="font-mono font-semibold text-[#F8FAFC]">$135,000 – $260,000</span>{' '}
              over <span className="font-mono font-semibold text-[#F8FAFC]">12–16 weeks</span> to
              design, build, integrate, and deploy a production CPQ Guardrail &amp; Deal-Desk
              application.
            </p>

            <div className="rounded-md border border-white/10 bg-[#111827] overflow-hidden">
              <table className="w-full text-left font-mono text-[11px] tabular-nums">
                <thead>
                  <tr className="border-b border-white/10 bg-[#020617] text-[#64748B]">
                    <th className="p-2.5">Phase</th>
                    <th className="p-2.5">Timeline</th>
                    <th className="p-2.5">Est. Agency Cost</th>
                    <th className="p-2.5">Key Deliverables</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#94A3B8]">
                  <tr>
                    <td className="p-2.5 text-[#F8FAFC]">1. RevOps Discovery &amp; Spec</td>
                    <td className="p-2.5">2–3 wks</td>
                    <td className="p-2.5 text-[#10B981]">$20K – $35K</td>
                    <td className="p-2.5">SKU COGS audit, approval matrix, ASC 606 rules</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-[#F8FAFC]">2. Precision Terminal UI/UX</td>
                    <td className="p-2.5">2–3 wks</td>
                    <td className="p-2.5 text-[#10B981]">$25K – $45K</td>
                    <td className="p-2.5">Design system, interactive CPQ prototypes</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-[#F8FAFC]">3. Engine + Full-Stack + AI</td>
                    <td className="p-2.5">5–6 wks</td>
                    <td className="p-2.5 text-[#10B981]">$60K – $115K</td>
                    <td className="p-2.5">Deterministic math, LLM Copilot, RBAC, DB</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-[#F8FAFC]">4. CRM/ERP Sync, QA &amp; Deploy</td>
                    <td className="p-2.5">3–4 wks</td>
                    <td className="p-2.5 text-[#10B981]">$30K – $65K</td>
                    <td className="p-2.5">Salesforce/NetSuite webhooks, SOC 2, UAT</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-md border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-[12px] text-[#F8FAFC]">
              <span className="font-mono font-semibold text-[#10B981] mr-1.5">
                [ENTERPRISE ROI]
              </span>
              For a $50M ARR SaaS company, stopping just 2% of unforced EOQ discounting saves
              $1M/year in pure EBITDA—worth $10M in enterprise value at a 10x SaaS multiple.
            </div>
          </div>
        )}

        {activeSlideId === 'career' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Briefcase className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                College Application & Resume Differentiation Strategy
              </h2>
            </div>

            <p className="text-[13px] text-[#94A3B8] leading-relaxed">
              Most student portfolios feature to-do apps, weather clones, or generic AI wrappers.
              Building a <span className="text-[#F8FAFC] font-medium">CPQ Margin-Guardrail Simulator</span>{' '}
              proves you understand how real B2B companies make money, protect EBITDA, and
              architect safe AI systems.
            </p>

            {/* Copyable Resume Bullets */}
            <div className="rounded-md border border-white/10 bg-[#111827] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94A3B8]">
                  Copy-Ready Resume Bullet Points
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('resume-all', RESUME_BULLETS.join('\n• '))}
                  className="terminal-focus inline-flex items-center gap-1 rounded-sm border border-white/15 bg-[#020617] px-2 py-0.5 font-mono text-[10px] text-[#F8FAFC] hover:bg-[#1E293B]"
                >
                  {copiedKey === 'resume-all' ? (
                    <>
                      <Check className="w-3 h-3 text-[#10B981]" strokeWidth={1.5} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" strokeWidth={1.5} />
                      Copy All
                    </>
                  )}
                </button>
              </div>
              <ul className="space-y-1.5 text-[12px] text-[#94A3B8] list-disc pl-4">
                {RESUME_BULLETS.map((bullet) => (
                  <li key={bullet} className="leading-relaxed">
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-md border border-white/10 bg-[#111827] p-3">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#3B82F6] mb-1">
                  College Essay / Admissions Angle
                </div>
                <p className="text-[12px] text-[#94A3B8] leading-relaxed">
                  Highlight interdisciplinary curiosity: bridging Computer Science, Corporate
                  Finance (ASC 606), and Behavioral Economics (Give-Get negotiation) to solve a
                  real $100K+ operational bottleneck.
                </p>
              </div>
              <div className="rounded-md border border-white/10 bg-[#111827] p-3">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#818CF8] mb-1">
                  SWE / PM Interview Talking Point
                </div>
                <p className="text-[12px] text-[#94A3B8] leading-relaxed">
                  Explain why you kept financial math deterministic in pure TypeScript while
                  restricting the LLM to advisory Give-Get coaching—a hallmark of senior
                  AI systems engineering.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSlideId === 'prompts' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#818CF8]" strokeWidth={1.5} />
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                  AI Vibe-Coding Prompt Runway (Tier 1 → Tier 3)
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#64748B]">
                {VIBE_CODING_PROMPTS.length} SEQUENTIAL PROMPTS
              </span>
            </div>

            <p className="text-[12px] text-[#94A3B8]">
              Click any prompt block below to inspect or copy the exact instructions used to
              build this simulator from scratch.
            </p>

            <div className="space-y-2">
              {VIBE_CODING_PROMPTS.map((item) => {
                const isOpen = expandedPromptId === item.id;
                const isCopied = copiedKey === `prompt-${item.id}`;
                const tierColor =
                  item.tier === 'Tier 1'
                    ? '#10B981'
                    : item.tier === 'Tier 2'
                      ? '#818CF8'
                      : '#3B82F6';

                return (
                  <div
                    key={item.id}
                    className="rounded-md border border-white/10 bg-[#111827] overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPromptId(isOpen ? '' : item.id)
                        }
                        className="flex items-center gap-2 min-w-0 flex-1 text-left"
                      >
                        <span
                          className="shrink-0 rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                          style={{
                            backgroundColor: `${tierColor}1A`,
                            color: tierColor,
                          }}
                        >
                          {item.id}
                        </span>
                        <span className="text-[12px] font-semibold text-[#F8FAFC] truncate">
                          Prompt {item.id}: {item.title}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(`prompt-${item.id}`, item.prompt)
                          }
                          title="Copy prompt"
                          className="terminal-focus inline-flex items-center gap-1 rounded-sm border border-white/10 bg-[#020617] px-2 py-1 font-mono text-[10px] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-white/20"
                        >
                          {isCopied ? (
                            <>
                              <Check
                                className="w-3 h-3 text-[#10B981]"
                                strokeWidth={1.5}
                              />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" strokeWidth={1.5} />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPromptId(isOpen ? '' : item.id)
                          }
                          aria-label={isOpen ? 'Collapse prompt' : 'Expand prompt'}
                          className="p-1 text-[#64748B] hover:text-[#F8FAFC]"
                        >
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="border-t border-white/10 bg-[#020617] p-3">
                        <pre className="font-mono text-[11px] leading-relaxed text-[#E2E8F0] whitespace-pre-wrap">
                          {item.prompt}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeSlideId === 'enhancements' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Sparkles className="w-4 h-4 text-[#818CF8]" strokeWidth={1.5} />
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                Further Enhancements & Enterprise Roadmap
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-md border border-[#818CF8]/35 bg-[#111827] p-3 space-y-2">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#818CF8]">
                  Tier 2: AI & Async APIs
                </div>
                <ul className="space-y-1.5 text-[12px] text-[#94A3B8] list-disc pl-4">
                  <li>Gemini AI Give-Get Copilot grounded on corporate playbook</li>
                  <li>Streaming SSE Executive Approval Memo generator</li>
                  <li>Live multi-currency FX rates (USD, EUR, GBP, CAD) with cache</li>
                </ul>
              </div>

              <div className="rounded-md border border-[#3B82F6]/35 bg-[#111827] p-3 space-y-2">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#3B82F6]">
                  Tier 3: Enterprise Platform
                </div>
                <ul className="space-y-1.5 text-[12px] text-[#94A3B8] list-disc pl-4">
                  <li>Supabase Postgres + Row-Level Security (AE vs. VP Finance)</li>
                  <li>Role-based Deal Desk Approval Queue &amp; Audit Trail drawer</li>
                  <li>Recharts Margin Waterfall &amp; 3-Year Ramp Trajectory charts</li>
                </ul>
              </div>

              <div className="rounded-md border border-[#10B981]/35 bg-[#111827] p-3 space-y-2">
                <div className="font-mono text-[10px] font-semibold uppercase text-[#10B981]">
                  Production Integrations
                </div>
                <ul className="space-y-1.5 text-[12px] text-[#94A3B8] list-disc pl-4">
                  <li>Bidirectional Salesforce / HubSpot Opportunity sync</li>
                  <li>Live NetSuite / SAP COGS &amp; ASC 606 SSP table webhooks</li>
                  <li>Interactive Slack approval bot &amp; DocuSign CLM dispatch</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

