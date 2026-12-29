# Vibe-Coding Prompt Playbook: CPQ Margin-Guardrail & Deal-Desk Simulator

Feed these prompts **sequentially** into your AI coding agent (Cursor, Lovable, Claude, Bolt, Antigravity, etc.). Verify the UI and logic after each prompt before moving to the next.

---

## Tier 1: MVP 1 — Zero-Config Interactive Prototype

*Goal: Build a fast, client-side interactive CPQ simulator using local mock data arrays and pure deterministic state. No backend, no API keys, zero setup friction.*

### Prompt 1.1: Project Scaffold & Synthetic Data Architecture

```text
Initialize a modern React + TypeScript + Tailwind CSS application (using Vite or Next.js App Router) for an enterprise B2B SaaS tool called "CPQ Margin-Guardrail & Deal-Desk Simulator".

Create a `/src/data/` folder with three strongly typed local mock data files (no backend or database yet):
1. `skuPriceBook.ts`: An array of 6 realistic enterprise SKUs:
   - CORE-ENT: Core Platform (Enterprise) | $100/seat/mo | Unit COGS: $18/seat/mo | Min Qty: 25 | Category: Recurring_Software
   - CORE-PRO: Core Platform (Pro) | $65/seat/mo | Unit COGS: $12/seat/mo | Min Qty: 10 | Category: Recurring_Software
   - ADDON-AI: AI Forecasting & Copilot | $30/seat/mo | Unit COGS: $12/seat/mo (high LLM inference cost) | Min Qty: 25 | Requires: CORE-ENT | Category: Recurring_AI
   - ADDON-SSO: Enterprise SSO & Audit Logs | $15/seat/mo | Unit COGS: $2/seat/mo | Min Qty: 25 | Requires: CORE-ENT | Category: Recurring_Software
   - SVC-IMPL: White-Glove Implementation | $15,000 flat | Unit COGS: $10,500 | Min Qty: 1 | Category: One_Time_Services
   - SVC-TRAIN: Dedicated Executive Training | $5,000 flat | Unit COGS: $3,200 | Min Qty: 1 | Category: One_Time_Services
2. `discountRules.ts`: Volume tier brackets (100–249 seats = 10% standard volume discount, 250+ seats = 15%) and multi-year term allowances (2-Year = +5% discretionary buffer, 3-Year = +8%).
3. `approvalMatrix.ts`: Threshold rules mapping breaches to approvers and SLAs:
   - Green (Auto-Approve, 0h SLA): Blended Discount <= 15%, Gross Margin >= 72%, Payment Terms = Net-30, Services Discount <= 10%.
   - Amber (Sales Director, 4h SLA): Blended Discount 16%–25%, Gross Margin 68%–71.9%, Payment Terms = Net-45, Services Discount 11%–25%.
   - Red (VP Finance / CFO, 48h SLA): Blended Discount > 25%, Gross Margin < 68%, Payment Terms >= Net-60, or Services Discount > 25% (triggers ASC 606 Revenue Accounting Flag).

Keep everything strictly typed in TypeScript. Do not build the UI yet—just confirm the types and mock data arrays are cleanly structured.

```

### Prompt 1.2: Deterministic Pricing, COGS & Approval Rules Engine

```text
Create a pure, deterministic calculation engine in `/src/engine/cpqEngine.ts` that takes a `QuoteState` object (selected SKUs with quantities and per-line discount %, contract term in years [1, 2, 3], billing frequency [Annual Upfront, Quarterly, Monthly], and payment terms [Net-30, Net-45, Net-60, Net-90]) and returns a `QuoteEvaluation` object in real time.

The engine must strictly compute:
1. List ACV, Net ACV, Total Contract Value (TCV), and One-Time Services Revenue.
2. Total COGS (remember: discounting a SKU reduces Net Revenue, NEVER Unit COGS).
3. Blended Discount % and Exact Gross Margin % = ((Total Net Revenue - Total COGS) / Total Net Revenue) * 100.
4. Product Dependency Validation (e.g., flag an error if `ADDON-AI` or `ADDON-SSO` is selected without `CORE-ENT`).
5. Approval Routing Evaluation: Check all rules in `approvalMatrix.ts` and return the list of triggered breaches, the highest required approval tier (`Auto-Approved`, `Sales Director`, `VP Finance / CFO`), estimated SLA hours, and a boolean `asc606Flag` if One-Time Services are discounted > 25%.

Write unit-testable pure functions with zero side effects or external dependencies.

```

### Prompt 1.3: Split-Screen CPQ Configurator & Live Guardrail Dashboard

```text
Build a clean, executive-grade split-screen workspace in the main page using Tailwind CSS and Lucide icons:

Left Panel ("Quote Configurator"):
- Deal Header Controls: Customer Name input, Contract Term selector (1, 2, 3 Years), Billing Frequency toggle (Annual Upfront, Quarterly, Monthly), and Payment Terms dropdown (Net-30, Net-45, Net-60, Net-90).
- SKU Line-Item Builder: Users can add/remove SKUs from `skuPriceBook.ts`, adjust seat quantities, and drag a 0%–50% discount slider per line item. Display inline dependency warnings if a required parent SKU is missing.
- Quick-Load Scenario Presets at the top: "Healthy Standard Deal", "EOQ Panic Quote (35% off + Free Impl)", and "3-Year Enterprise Expansion" so users can test immediate state changes with one click.

Right Panel ("Live Margin Guardrails & Deal Desk Routing"):
- 4 KPI Summary Cards: Net ACV, Total TCV, Blended Discount %, and Live Gross Margin % (dynamically color-coded Emerald >= 72%, Amber 68–71.9%, Rose < 68%).
- Approval Routing Pipeline: Visual step-badges showing the exact approval chain triggered (`Auto-Approved` -> `Sales Director (4h)` -> `VP Finance / CFO (48h)`) along with a clear list of every specific rule breached (e.g., "Gross Margin 54.1% is below 68% floor", "ASC 606 Alert: Waived Implementation Services").

Ensure all calculations update instantaneously as sliders or dropdowns change.

```

### Prompt 1.4: Multi-Year Ramp Deals & Give-Get Simulator

```text
Enhance the Left Panel with an optional "Enable Multi-Year Ramp" toggle (available when Contract Term > 1 Year):
- When toggled on, render a compact Year 1 / Year 2 / Year 3 seat progression table (e.g., Y1: 50 seats, Y2: 100 seats, Y3: 150 seats) with an Annual Price Uplift % input (default 5%).
- Update `cpqEngine.ts` so TCV, Average ACV, and Blended 3-Year Gross Margin dynamically recalculate based on the ramp schedule.
- Add a static "Give-Get Tradeoff Helper" card on the Right Panel that shows deterministic tips (e.g., "Switch from Net-60 to Net-30 to remove Treasury escalation").

```

---

## Tier 2: MVP 2 — Server-Side Runtime, Async Streams & LLM Copilot

*Goal: Transition from a pure client-side toy to a full-stack app with secure server-side API routes, `.env.local` secret management, loading skeletons, and an AI Deal-Desk Copilot powered by Gemini or OpenAI.*

### Prompt 2.1: Server-Side API Routes & Secure Environment Setup

```text
Upgrade the project to use secure server-side API routes (Next.js App Router `/api/*` route handlers or an Express/Fastify backend).
1. Create a `.env.example` file documenting required server-side secrets:
   - `GEMINI_API_KEY` (or `OPENAI_API_KEY`)
   - `EXCHANGE_RATE_API_URL` (for live FX currency conversion)
2. Install the official Google GenAI SDK (`npm install @google/genai`) (or `openai` SDK if preferred). Ensure API keys are NEVER exposed to client components.
3. Create a server-side policy file `/src/data/dealDeskPlaybook.md` containing a 1-page corporate Deal Desk policy covering approved "Give-Get" trades, margin floors, ASC 606 service bundling rules, and multi-year escalator guidelines.

```

### Prompt 2.2: AI Deal-Desk Copilot ("Give-Get" Optimizer)

```text
Build a server-side endpoint `POST /api/optimize-deal` that integrates with the Gemini API (`@google/genai`) using structured JSON output.

Important Architectural Rule: Do NOT let the LLM recalculate math. Pass the deterministic `QuoteState`, the `QuoteEvaluation` (including exact breached guardrails), and the contents of `dealDeskPlaybook.md` into the prompt.

Instruct the LLM to return a strict JSON object with:
- `diagnosis`: A 2-sentence plain-English explanation of why Finance/Deal Desk will block this quote.
- `recommendations`: An array of 2–3 concrete "Give-Get" restructuring options. Each option must include a `title`, `rationale`, and a `patch` object (e.g., `{ termYears: 2, paymentTerms: "Net-30", servicesDiscount: 10 }`) that can be applied directly to `QuoteState`.

In the UI, add an "Optimize with AI Deal Desk" button on the Right Panel:
- Show a polished, pulsing Tailwind loading skeleton while awaiting the async response.
- Render each AI recommendation as a card with a "1-Click Apply Tradeoff" button that patches the local quote state and immediately runs `cpqEngine.ts` so the user watches the deal turn from Red to Green in real time.

```

### Prompt 2.3: Streaming Executive Approval Memo Generator

```text
Add a second server-side endpoint `POST /api/generate-memo` that streams a formatted "Deal Desk Justification Memo" (ready to paste into Slack or Salesforce) using Server-Sent Events (SSE) or ReadableStream.

The memo should include:
- Executive Deal Summary (Customer, ACV, TCV, Gross Margin %, Approval Tier).
- Explicit Breaches & ASC 606 Accounting Notes.
- Business Justification & Give-Get Concessions Secured.

Add a "Generate Approval Memo" modal in the UI that renders the streamed Markdown live as tokens arrive, with a "Copy for Slack" button and clean error/retry states if the API call fails.

```

### Prompt 2.4: Live Currency & Async Market Data Stream

```text
Add a Multi-Currency selector (USD, EUR, GBP, CAD) to the Deal Header.
- Create an async server-side route `GET /api/fx-rates` that fetches live exchange rates from a free public API (e.g., Frankfurter API `https://api.frankfurter.app/latest?from=USD`) with a 1-hour server-side cache and a graceful fallback to cached rates if offline.
- Display subtle skeleton loaders on the KPI currency figures during rate switches, and show the live FX conversion rate badge in the footer of the Right Panel.

```

---

## Tier 3: Scaling for Enterprises — Database, Auth, Charts & Enterprise UX

*Goal: Productionize the simulator with persistent Postgres storage, role-based middleware route guards, interactive Recharts financial visualizations, and unified Dark Mode.*

### Prompt 3.1: Supabase Postgres Schema, Auth & Row-Level Security (RLS)

```text
Integrate Supabase (`@supabase/supabase-js` and `@supabase/ssr`) to replace in-memory quote state with a persistent Postgres database.

1. Write a SQL migration script (`/supabase/migrations/001_init.sql`) creating:
   - `profiles`: `id` (UUID, references `auth.users`), `full_name`, `role` (`'ae' | 'sales_director' | 'vp_finance' | 'admin'`).
   - `quotes`: `id`, `user_id`, `customer_name`, `quote_state_json` (JSONB), `evaluation_json` (JSONB), `status` (`'draft' | 'pending_approval' | 'approved' | 'rejected'`), `created_at`, `updated_at`.
   - `approval_audit_logs`: `id`, `quote_id`, `actor_id`, `action`, `comment`, `created_at`.
2. Enable Row-Level Security (RLS) policies so Account Executives (`ae`) can only view/edit their own quotes, while `sales_director` and `vp_finance` roles can view and approve all pending quotes.
3. Add "Save Draft" and "Submit to Deal Desk" buttons to the configurator, persisting records directly to Supabase.

```

### Prompt 3.2: Secure Middleware Route Guards & Role-Based Deal Desk Queue

```text
Implement cookie-based SSR authentication using `@supabase/ssr`:
1. Create a Next.js middleware/proxy file that refreshes auth sessions and validates JWTs securely on the server using `supabase.auth.getClaims()` (do not rely on unverified client-side session checks).
2. Protect routes by role:
   - `/simulator`: Accessible to all authenticated users.
   - `/deal-desk`: Restricted to `sales_director`, `vp_finance`, and `admin` roles; redirect unauthorized users to `/simulator` with a toast notification.
3. Build the `/deal-desk` Approval Queue page where Finance/Sales leaders can see all `pending_approval` quotes sorted by SLA urgency, inspect the exact margin breakdown, and click "Approve" or "Request Revision" (which logs to `approval_audit_logs` and updates the quote status).

```

### Prompt 3.3: Interactive Financial Visualizations with Recharts

```text
Install `recharts` (`npm install recharts`) and add a responsive "Visual Economics" tab to the Right Panel featuring two interactive charts:
1. Margin Waterfall Chart (Composed/Bar Chart): Visually breaks down the deal from `Gross List Price` -> minus `Volume Discount` -> minus `Discretionary Discount` -> equals `Net Revenue` -> minus `Total COGS` -> equals `Gross Profit ($)`. Include rich hover tooltips formatted in the active currency.
2. Multi-Year Ramp & Margin Trajectory Chart (Area + Line Composed Chart): When Multi-Year Ramp is active, plot Year 1, Year 2, and Year 3 Net Revenue bars alongside a Gross Margin % trend line with a dashed horizontal reference line at the 70% corporate margin floor.

Ensure both charts use `<ResponsiveContainer width="100%" height={280}>` so they scale cleanly across desktop and tablet viewports.

```

### Prompt 3.4: Enterprise UX Polish (Unified Dark Mode, Audit Drawer & Export)

```text
Apply final enterprise-grade UX polish across the entire application:
1. Unified Dark Mode Toggle: Implement a persistent Light/Dark theme switcher (using `next-themes` or Tailwind `class` dark mode) that cleanly themes all panels, KPI cards, Recharts axes/tooltips, and modals with high-contrast slate/zinc palettes.
2. Quote Version History & Audit Drawer: Add a slide-over drawer on saved quotes showing the chronological `approval_audit_logs` (who submitted, who approved/rejected, and timestamps).
3. Clean PDF / CSV Export: Add an "Export Quote Sheet (CSV)" button and a print-optimized `@media print` stylesheet so reps can export a clean, executive-ready summary without UI clutter.

```