# Project Specifications: CPQ Margin-Guardrail & Deal-Desk Simulator

## 1. Product Overview
**Product Name:** CPQ Margin-Guardrail & Deal-Desk Simulator  
**Target Audience:** Enterprise Account Executives (AEs), Revenue Operations (RevOps) Analysts, Deal Desk Managers, and VP Finance.  
**Core Purpose:** An interactive B2B SaaS Configure-Price-Quote (CPQ) terminal that allows sales reps to model multi-year tiers, volume discounts, and product bundles while viewing real-time deterministic gross margin impacts, ASC 606 compliance flags, and automated Deal Desk approval routing.

---

## 2. User Inputs
* **Customer & Deal Metadata:** Customer / Deal Name, Contract Term (`1`, `2`, or `3` Years), Billing Frequency (`Annual Upfront`, `Quarterly`, `Monthly`), Payment Terms (`Net-30`, `Net-45`, `Net-60`, `Net-90`), and Currency (`USD` in Tier 1; multi-currency `EUR`/`GBP`/`CAD` in Tier 2).
* **SKU Line-Item Selections:** Add/remove SKUs from the enterprise price book (`CORE-ENT`, `CORE-PRO`, `ADDON-AI`, `ADDON-SSO`, `SVC-IMPL`, `SVC-TRAIN`), configure seat/unit quantities, and adjust per-line discount sliders (`0%–50%` for software, `0%–100%` for services).
* **Multi-Year Ramp Schedule (Optional, Term > 1 Year):** Year 1 / Year 2 / Year 3 seat progression and Annual Price Uplift % (default `5%`).
* **Quick-Load Presets:** One-click scenarios (*Healthy Standard Deal*, *EOQ Panic Quote*, *3-Year Enterprise Expansion*).

---

## 3. Core Workflows
1. **Quote Configuration:** Rep selects customer terms, SKUs, quantities, per-line discounts, and optional multi-year ramp.
2. **Real-Time Deterministic Calculation (<16ms):** Pure TypeScript engine (`src/engine/cpqEngine.ts`) computes List ACV, Net ACV, TCV, One-Time Services Revenue, Sticky Total COGS, Blended Discount %, Exact Gross Margin %, and SKU dependency checks.
3. **Automated Approval Routing:** Evaluates `approvalMatrix.ts` to determine the strictest required approval tier (`Auto-Approved` 0h, `Sales Director` 4h, `VP Finance / CFO` 48h), exact Breach Ledger entries, and `asc606Flag`.
4. **Give-Get Deal Optimization:** Deterministic Give-Get tradeoff patches in Tier 1 (upgraded to Gemini AI Deal-Desk Copilot in Tier 2) with 1-click `[Apply Patch]` to move a quote from Red/Amber to Green.
5. **Deal Desk Justification Memo:** Copyable executive summary for Slack/Salesforce (deterministic template in Tier 1; streaming LLM memo in Tier 2).

---

## 4. Tools & Tech Stack
* **Tier 1 (Zero-Config Local MVP):** Vite + React + TypeScript (`strict: true`, zero `any`) + Tailwind CSS + `lucide-react` + `pnpm`.
* **Tier 2 (AI & Async):** Server-side API routes, `@google/genai` (Gemini API) for Give-Get Copilot & streaming memo, live FX Rate API with caching.
* **Tier 3 (Enterprise Scale):** Supabase Postgres (`profiles`, `quotes`, `approval_audit_logs`) with RLS, `@supabase/ssr` auth, Recharts financial visualizations, and unified Dark/Light mode.

---

## 5. Expected Outputs
* **4-Up Live KPI Telemetry Strip:** Net ACV, Total TCV, Blended Discount %, and Live Gross Margin % (color-coded Emerald `>= 72%`, Amber `68%–71.9%`, Rose `< 68%`).
* **Approval Routing Pipeline (`ApprovalRoutingRail`):** 3-stage horizontal node rail with SLA badges and compact Breach Ledger.
* **ASC 606 Compliance Flag:** Automatic Purple (`#A855F7`) warning when One-Time Services are discounted `> 25%`.
* **Give-Get Patch Cards (`GiveGetPatchCard`):** Diff-style restructuring recommendations with 1-click apply.
* **Deal Desk Memo:** Ready-to-copy Slack/Salesforce executive justification summary.

---

## 6. Data Storage
* **Tier 1:** Local strictly typed TypeScript data modules in `/src/data/` (`skuPriceBook.ts`, `discountRules.ts`, `approvalMatrix.ts`, `presets.ts`).
* **Tier 2:** Adds `/src/data/dealDeskPlaybook.md` for AI grounding and server-side FX cache.
* **Tier 3:** Supabase Postgres (`profiles`, `quotes`, `approval_audit_logs`).

---

## 7. Deployment Target
* **Tier 1:** GitHub Pages (via `pnpm run deploy` / `gh-pages -d dist`, only after explicit user confirmation).
* **Tier 2+:** Vercel or Netlify (for server-side API routes and environment secret management).

---

## 8. Definition of "Done"
* **Tier 1 MVP:** All 6 SKUs, deterministic sticky-COGS margin math, multi-year ramp schedule, SKU dependency validation, 3-tier approval routing + ASC 606 flag, Give-Get 1-click patches, Slack/Salesforce memo copy, strict `design.md` Precision Terminal UI, and clean `pnpm run build` (`tsc -b && vite build`).
* **Tier 2:** Server-side Gemini AI Give-Get Copilot, streaming Approval Memo modal, and live FX currency switcher with loading skeletons and offline fallback.
* **Tier 3:** Persistent Supabase quotes & audit logs with RLS, role-based `/deal-desk` queue, Recharts Margin Waterfall & Ramp Trajectory charts, and Dark/Light theme toggle.

