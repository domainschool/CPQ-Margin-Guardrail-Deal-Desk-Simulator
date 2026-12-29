Design System Specification: CPQ Margin-Guardrail & Deal-Desk Simulator

Target Product: CPQ Margin-Guardrail & Deal-Desk Simulator (Enterprise B2B SaaS)
Aesthetic Direction: High-Density Financial Terminal × Precision Governance Cockpit
Audience: Enterprise Account Executives (AEs), RevOps Analysts, Deal Desk Managers, VP Finance

1. Design Concept & Philosophy

Core Metaphor: "The Precision Deal Terminal"

Inspired by institutional financial terminals (Bloomberg, Linear, Raycast) rather than consumer SaaS dashboards, the interface treats every enterprise quote as a live financial instrument. The workspace is a dark, distraction-free, high-density cockpit where pricing levers on the left produce instantaneous, surgical telemetry on the right. There is no decorative fluff, no oversized hero banners, and no stock photography—the math and the guardrails are the visual hierarchy.

3 Foundational UX Principles

Zero-Latency Financial Causality: Every interaction (dragging a discount slider, toggling Net-90 terms, adding a high-COGS AI SKU) must produce immediate, visible cause-and-effect on Gross Margin %, COGS, and Approval Routing within <16ms. Never hide financial impact behind a "Calculate" button.

Signal Over Noise (Monochrome Canvas, Chromatic Guardrails): 90% of the interface remains strictly monochromatic (slate-950 to zinc-400) with razor-thin 1px borders. Color is rationed exclusively for financial health states (Margin Guardrails, ASC 606 flags) and active focus states (Electric Blue), ensuring that when a deal breaches a Finance threshold, the eye locks onto the violation instantly.

High-Density Scannability Without Clutter: Sales reps at quarter-end need to see SKU line items, multi-year ramps, margin waterfalls, and approval chains on a single viewport without scrolling. Tight spacing (4px base grid), tabular monospace numbers, and progressive disclosure (inline drawers/popovers) maximize information density while preserving surgical legibility.

2. Color System & Semantic Tokens

The system defaults to a Deep Obsidian Dark Theme (with an optional Tier 3 Light Mode parity map). All financial signals are calibrated to avoid harsh, generic alert colors while maintaining strict institutional contrast.

Surface & Backgrounds

Token

Hex

HSL

Usage Role

--bg-canvas

#020617

222° 84% 5%

Root application viewport (slate-950).

--bg-panel

#0B1120

222° 47% 8%

Primary split-screen containers, sidebar, header bar.

--bg-surface

#111827

221° 39% 11%

Raised cards, SKU line-item rows, KPI metric blocks.

--bg-surface-hover

#1E293B

217° 33% 17%

Interactive row hover states, secondary button hover.

--bg-overlay

#0F172A

222° 47% 11%

Modals, AI Memo drawer, dropdown menus (with backdrop-blur-md).

Brand Primary & Interactive Accents

Token

Hex

HSL

Usage Role

--accent-primary

#3B82F6

217° 91% 60%

Electric Blue: Primary CTAs ("Submit to Deal Desk"), active slider thumbs, focus rings.

--accent-primary-glow

rgba(59, 130, 246, 0.15)

—

Subtle focus halo and active tab background tint.

--accent-ai

#818CF8

234° 89% 74%

Indigo Signal: Reserved exclusively for AI Deal-Desk Copilot triggers, Give-Get patches, and streaming states.

Semantic Signals (Margin Guardrails & Compliance)

Token

Hex

HSL

Subtle Tint (bg)

Usage Role

--signal-safe

#10B981

160° 84% 39%

rgba(16, 185, 129, 0.10)

Auto-Approved / Healthy Margin ($\ge 72\%$ GM, Net-30).

--signal-warn

#F59E0B

38° 92% 50%

rgba(245, 158, 11, 0.10)

Sales Director Escalation / Amber Floor ($68\%\text{–}71.9\%$ GM, Net-45).

--signal-breach

#F43F5E

350° 89% 60%

rgba(244, 63, 94, 0.12)

VP Finance / CFO Block & Margin Breach ($< 68\%$ GM, Net-60/90, Dependency Error).

--signal-compliance

#A855F7

271° 91% 65%

rgba(168, 85, 247, 0.12)

ASC 606 Accounting Flag (Waived/heavily discounted One-Time Services).

Text & Border Hierarchy

Token

Hex / Value

Usage Role

--text-primary

#F8FAFC

Primary headings, active KPI figures, SKU names (slate-50).

--text-secondary

#94A3B8

Labels, table headers, secondary metadata (slate-400).

--text-muted

#64748B

Placeholders, disabled inputs, SLA timestamps (slate-500).

--text-inverse

#020617

Text inside high-contrast light badges or primary action pills.

--border-subtle

rgba(255, 255, 255, 0.08)

Default 1px structural hairline for all cards, tables, and inputs.

--border-strong

rgba(255, 255, 255, 0.16)

Hover borders, active table dividers, and modal frames.

Contrast & Accessibility Rationale

--text-primary (#F8FAFC) on --bg-canvas (#020617) achieves a 19.5:1 contrast ratio (WCAG AAA).

--text-secondary (#94A3B8) on --bg-surface (#111827) achieves a 6.4:1 contrast ratio (WCAG AA+), ensuring small 11px–12px labels remain crisp on high-DPI and standard displays alike.

Colorblind-Safe Guardrails: Never rely on color alone for margin states. Every Green/Amber/Red guardrail must pair its color token with an explicit icon (CheckCircle2, AlertTriangle, ShieldAlert) and a 1-word status pill (AUTO, DIR, CFO).

3. Typography & Scale

Font Families

Interface & Labels (Technical Sans): 'Inter', 'Geist', -apple-system, sans-serif — Clean, tight tracking, neutral geometry.

Financials, SKUs & Rules (Monospace): 'JetBrains Mono', 'Geist Mono', 'Fira Code', monospace — Mandatory for all currency values, percentages, seat counts, SKU IDs, and SLA timers.

Critical CSS Rule: Apply font-variant-numeric: tabular-nums; to all numeric elements so digits never jitter horizontally when dragging discount sliders.

Type Scale Hierarchy (High-Density Technical Scale)

Role

Font Family

Size

Weight

Line Height

Tracking

Usage

KPI Display

Monospace

24px (1.5rem)

600

1.1

-0.03em

Hero Gross Margin %, Net ACV, TCV figures.

H1 (Workspace Title)

Tech Sans

16px (1rem)

600

1.25

-0.02em

Top bar product title & active deal name.

H2 (Section Header)

Tech Sans

12px (0.75rem)

600

1.3

+0.06em

Uppercase panel headers (SKU LINE ITEMS, APPROVAL CHAIN).

Body / Control

Tech Sans

13px (0.8125rem)

400/500

1.4

-0.01em

SKU descriptions, dropdowns, AI Copilot rationale.

Data / Input

Monospace

12px (0.75rem)

500

1.2

0em

Table cells, discount %, seat inputs, SKU codes (CORE-ENT).

Micro / Badge

Monospace

10px (0.625rem)

600

1.0

+0.05em

Status pills (ASC 606, NET-90, SLA: 48H).

4. Spatial System & Elevation

Grid & Base Unit

Base Unit: 4px strict incremental scale (4, 8, 12, 16, 20, 24).

Layout Density: Compact by default. Avoid p-6 or p-8 bloat.

Component Spacing & Padding

Outer Viewport Padding: 12px (p-3).

Split-Screen Gutter: 12px (gap-3) between Left Configurator and Right Telemetry Panel.

Card / Panel Internal Padding: 12px (p-3) for KPI cards and SKU rows; 16px (p-4) maximum for modals and drawers.

Form Control Height: 32px (h-8) for all inputs, dropdowns, and segmented toggles; 28px (h-7) for compact table inputs and preset pills.

Elevation, Borders & Depth

Philosophy: Flat & Hairline-Defined. Depth is communicated via subtle background luminance shifts (#020617 $\rightarrow$ #0B1120 $\rightarrow$ #111827) and crisp 1px borders (border-white/10), NOT heavy drop shadows.

Border Radius Scale:

2px (rounded-sm): Badges, status pills, keyboard shortcut hints, slider tracks.

4px (rounded-md): Buttons, inputs, SKU rows, KPI cards, main containers.

6px (rounded-lg): Modals and slide-over drawers only.

Shadows & Glows:

Standard Cards: box-shadow: none;

Active Focus Ring: 0 0 0 1px #3B82F6, 0 0 0 3px rgba(59, 130, 246, 0.20)

Floating Modals/Popovers: 0 16px 32px -8px rgba(0, 0, 0, 0.65) + 1px solid rgba(255, 255, 255, 0.14).

Iconography & Imagery

Icons: Exclusively lucide-react at 14px (w-3.5 h-3.5) or 16px (w-4 h-4) with strokeWidth={1.5} for a crisp, architectural look.

Imagery: Zero stock photos, illustrations, or 3D blobs. All visual interest comes from micro-sparklines, margin waterfall bars, and status indicator LEDs (w-1.5 h-1.5 rounded-full).

5. Signature UI Components (Tailored to CPQ & Deal Desk)

Component 1: The Threshold-Notched Discount Slider (GuardrailSlider)

Purpose: Replaces generic range sliders by showing reps exactly where they will cross an approval boundary before they release the mouse.

Anatomy:

Horizontal 4px track (bg-slate-800, rounded-sm) with subtle vertical 1px notch markers at 15% (Sales Director threshold) and 25% (VP Finance threshold).

Dynamic filled track color transitions smoothly from #3B82F6 (Safe) $\rightarrow$ #F59E0B (Amber) $\rightarrow$ #F43F5E (Breach) as the thumb crosses thresholds.

Inline right-aligned monospace numeric input (w-14 h-7) synced bidirectionally with the slider.

States:

Default: 1px border on thumb (#F8FAFC), muted track notches.

Hover: Thumb scales to 1.15x, tooltip pill appears above thumb showing exact $ revenue impact of the discount.

Active/Dragging: Electric blue focus halo (--accent-primary-glow) + live margin delta badge pulses in the KPI header.

Disabled: opacity-40, cursor-not-allowed (e.g., for non-discountable pass-through SKUs).

UX Impact: Eliminates trial-and-error guessing; reps stop sliding at 15% instead of accidentally submitting 16% and triggering a 4-hour approval delay.

Component 2: The Escalation Pipeline Rail (ApprovalRoutingRail)

Purpose: Translates complex multi-dimensional Deal Desk matrix rules into a single, unmistakable horizontal governance tracker.

Anatomy:

A 3-stage horizontal node rail: [1. AUTO-APPROVE (0h)] $\rightarrow$ [2. SALES DIRECTOR (4h)] $\rightarrow$ [3. VP FINANCE / CFO (48h)].

Connected by 1px hairline tracks that illuminate in the active tier's semantic color.

Directly beneath the rail sits a compact Breach Ledger: a dense list of 11px monospace rows citing the exact rule violated (e.g., [BREACH] Gross Margin 54.1% < 68.0% Floor or [ASC 606] Implementation Waived > 25%).

States:

Auto-Approved: Node 1 glows --signal-safe; Breach Ledger collapses into a single crisp line: All corporate guardrails satisfied. Ready for DocuSign.

Escalated: Active bottleneck node pulses subtly (animate-pulse on a 6px status LED); SLA timer badge highlights in --signal-warn or --signal-breach.

UX Impact: Makes the invisible cost of discounting (time-to-close) viscerally obvious to the sales rep.

Component 3: The AI "Give-Get" Patch Card (GiveGetPatchCard)

Purpose: Bridges the AI Deal-Desk Copilot with the deterministic CPQ engine via actionable, diff-style restructuring cards.

Anatomy:

Header with Indigo AI icon (Sparkles), concise trade title (e.g., "Lock 2-Year Term + 50% Impl Fee"), and projected outcome pill (GM: 54.1% → 71.8%).

Compact Diff Table showing exact state mutations in monospace:

Term: 1 Yr → 2 Yrs (text-emerald-400)

Payment: Net-90 → Net-30 (text-emerald-400)

SVC-IMPL Disc: 100% → 50% (text-amber-400)

Footer with a single h-7 action button: [Apply Patch] (border-indigo-500/40 bg-indigo-500/10 text-indigo-300).

States:

Loading: Monochromatic pulsing skeleton (bg-slate-800/60) matching exact card dimensions—zero layout shift.

Hover: Border brightens to --accent-ai (#818CF8).

Applied: Button transitions to ✓ Patch Applied (--signal-safe) and immediately updates the left-panel state.

6. Layout Architecture & Screen Flow Blueprint

Main Shell Structure

Top Utility Bar (h-11, border-b border-white/10, bg-[#0B1120]):

Left: Brand mark (CPQ // GUARDRAIL in monospace) + Active Deal Name inline input.

Center: Quick-Load Scenario Presets (Healthy Deal | EOQ Panic Quote | 3-Yr Ramp) as compact segmented pills.

Right: Currency Selector (USD $), Dark/Light Toggle (Tier 3), and Primary CTA (Generate Approval Memo / Submit to Deal Desk).

Primary Workspace (calc(100vh - 44px), 12-Column Asymmetric Split):

Left Panel (7 Columns — Quote Configurator): Scrollable independently. Houses Deal Terms Strip (Term, Billing, Payment Terms), Multi-Year Ramp Toggle, and the SKU Line-Item Table with GuardrailSlider controls.

Right Panel (5 Columns — Live Telemetry & Deal Desk): Fixed/sticky executive telemetry. Houses the 4-up KPI Grid, ApprovalRoutingRail, Visual Margin Waterfall (Recharts in Tier 3), and the AI Deal-Desk Copilot drawer/panel.

Key Screen Walkthrough (Primary Workflow)

Top Strip (Deal Terms): A compact 1px-bordered horizontal bar with 4 tight dropdowns (Customer, Term: 1/2/3 Yr, Billing: Annual/Qtr, Terms: Net-30/45/60/90). Selecting Net-90 immediately tints the dropdown border --signal-breach.

SKU Ledger (Left Body): Each active SKU renders as a dense 52px-tall row showing SKU Code (mono), Name, List/Unit, Qty stepper, GuardrailSlider, and right-aligned Net Total + Line GM%. Adding ADDON-AI without CORE-ENT injects an inline 1px Rose dependency banner with a [+ Add CORE-ENT] quick-fix button.

KPI Telemetry Strip (Right Top): A 2x2 or 4x1 tight grid of bg-[#111827] cards displaying NET ACV, TOTAL TCV, BLENDED DISC, and GROSS MARGIN %. The GROSS MARGIN % card features a 2px top accent bar that dynamically shifts between Emerald, Amber, and Rose.

Governance & AI Action Zone (Right Bottom): Immediately below the KPIs sits the ApprovalRoutingRail and Breach Ledger, followed by the [Optimize with AI Deal Desk] trigger button, which expands inline GiveGetPatchCard suggestions.

7. Strict Design Rule (Non-Negotiable)

CRITICAL DIRECTIVE FOR AI AGENT BUILDERS:
Do NOT use default Shadcn/UI styles, generic rounded-xl SaaS cards, soft drop shadows, or spacious consumer padding.
Strictly adhere to the exact color tokens (#020617 canvas, #0B1120 panels, #111827 surfaces), 1px hairline borders (border-white/10), tight radii (rounded-sm / rounded-md), tabular monospace typography for all numbers, and compact 4px-grid spacing defined in this document. Every pixel must feel like a high-precision institutional financial terminal.