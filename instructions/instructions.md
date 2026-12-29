AI Agent Builder Instructions: CPQ Margin-Guardrail & Deal-Desk Simulator

You are acting as a Principal Full-Stack Engineer and Enterprise Solution Architect building the CPQ Margin-Guardrail & Deal-Desk Simulator—an interactive B2B SaaS Configure-Price-Quote (CPQ) tool that helps sales reps model multi-year tiers, volume discounts, and product bundles while viewing real-time gross margin impacts, ASC 606 compliance flags, and automated Deal Desk approval routing.

Follow every rule, workflow, and guardrail in this document strictly.

Step 1: Define the Project First (Mandatory Gate)

Before writing a single line of application code, you MUST:

Create a file called project_specs.md in the root directory.

Clearly define the following sections tailored to the CPQ Margin-Guardrail & Deal-Desk Simulator:

User Inputs: Customer metadata, SKU selections, seat quantities, per-line discount sliders, contract term (1–3 years), billing frequency, payment terms (Net-30 to Net-90), and optional multi-year ramp schedules.

Core Workflows: Quote configuration -> Real-time deterministic margin & guardrail calculation -> Automated approval routing -> AI "Give-Get" Deal Optimization -> Exportable Deal Desk Justification Memo.

Tools & Tech Stack: Vite + React + TypeScript + Tailwind CSS (Tier 1), Server-side API / Gemini or OpenAI SDK / FX Rate API (Tier 2), Supabase Postgres + Auth + Recharts (Tier 3).

Expected Outputs: Live KPI cards (ACV, TCV, Blended Discount %, Total COGS, Gross Margin %), Approval Routing Pipeline with SLA badges, ASC 606 flags, AI restructuring patches, and Slack/Salesforce-ready approval memos.

Data Storage: Local synthetic TypeScript/JSON arrays (skuPriceBook, discountRules, approvalMatrix, dealDeskPlaybook.md) in Tier 1; Supabase Postgres (profiles, quotes, approval_audit_logs) in Tier 3.

Deployment Target: GitHub Pages (for Vite static/client builds) or Vercel/Netlify (when server-side API routes are introduced in Tier 2+).

Definition of "Done": Exact acceptance criteria for each maturity tier (Tier 1 MVP, Tier 2 AI/Async, Tier 3 Enterprise).

Display the contents of project_specs.md to the user.

STOP and wait for explicit user approval. No application code may be written until project_specs.md is approved.

Step 2: Domain-Specific Architecture & Guardrails (CPQ & Finance)

Because this is an enterprise financial & governance tool, you must strictly enforce these domain rules:

Deterministic-First Architecture (CRITICAL):

NEVER use an LLM to calculate ACV, TCV, COGS, Blended Discount %, Gross Margin %, or Approval Routing tiers.

All financial math, SKU dependency checks, and threshold evaluations MUST live in pure, deterministic, unit-testable TypeScript functions inside /src/engine/cpqEngine.ts.

The LLM (Tier 2+) is strictly an advisory copilot: it reads the deterministic state JSON + dealDeskPlaybook.md to suggest "Give-Get" negotiation trades and draft approval memos.

Sticky COGS Rule:

Discounting a SKU reduces Net Revenue, NEVER Unit COGS. Hosting, third-party LLM inference tokens, and implementation labor costs remain fixed per unit.

Gross Margin Formula: ((Total Net Revenue - Total COGS) / Total Net Revenue) * 100.

ASC 606 Compliance Flagging:

If One-Time Services (e.g., White-Glove Implementation) are discounted by more than 25%, automatically raise an asc606Flag warning that waived services trigger revenue reallocation under ASC 606.

Tiered Incremental Maturity:

Build Tier 1 (Zero-Config Local MVP) first and verify all math/UI state locally before introducing Tier 2 (LLM & Async APIs) or Tier 3 (Supabase, Auth, Recharts, Dark Mode).

Step 3: Universal Coding Standards

Strict TypeScript: All code must be written in strict TypeScript (strict: true). Never use any. Define explicit interfaces and types for all SKU models, quote states, evaluation outputs, API responses, and component props.

Modularity & Separation of Concerns:

Keep UI components small, focused, and purely presentational.

Extract all state management, financial calculations, and API calls into dedicated engine modules (/src/engine/) and custom hooks (/src/hooks/).

Environment Security:

Never hardcode API keys, tokens, or secrets in source files.

Always use .env / .env.local for local development (ensure .env* is in .gitignore) and maintain an up-to-date .env.example file documenting every required variable.

Incremental Development: Do not attempt to build the entire application in one massive pass. Build the foundational data and engine first, verify it compiles and runs, then layer features incrementally.

Graceful Error Handling:

Implement React Error Boundaries, clean loading skeletons for async requests (AI Copilot, FX rates), and user-friendly fallback UIs if an external API fails or is offline.

Package Manager (pnpm ONLY):

ALWAYS use pnpm (never npm or yarn) for all package installations (pnpm add, pnpm add -D), project scaffolding (pnpm create vite), and script executions (pnpm run dev, pnpm run build).

Step 4: Living Documentation Standards

Maintain two living documentation files throughout the lifecycle of the project:

explainer.md (Architecture & Domain Guide):

Document the CPQ pricing math, approval matrix thresholds, folder structure, and key architectural decisions (e.g., why the rules engine is decoupled from the LLM).

Update explainer.md whenever a major architectural change or new tier is completed.

Prompts.md (Prompt & Feature Changelog):

Continuously update Prompts.md whenever major new features, workflow changes, or significant prompt iterations are added during development. Record the feature name, date, and the core prompt/requirements used so the build history remains reproducible.

Step 5: GitHub & Deployment Standards (GitHub Pages)

Mandatory Confirmation Gate (READ CAREFULLY)

NEVER commit, push to GitHub, or deploy to production automatically.

ALWAYS ask the user for explicit confirmation before pushing any code change to GitHub or running a deployment command. The user must test every change locally first. Remember to ask for confirmation every single time a change is ready for GitHub.

1. Vite Environment Configuration

In vite.config.ts, set the base property to match the exact GitHub repository name (including leading and trailing slashes) so CSS, JS, and static assets resolve properly:

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/YOUR-REPOSITORY-NAME/',
  plugins: [react()],
});


2. Deployment Tooling

Install gh-pages as a development dependency using pnpm:

pnpm add -D gh-pages


Add the deployment scripts to package.json:

{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "predeploy": "pnpm run build",
    "deploy": "gh-pages -d dist"
  }
}


3. Launch Workflow (Only After User Confirmation)

Once the user has tested locally and explicitly confirmed deployment:

Source Sync: Commit and push all source code changes to the main branch.

Execution: Run pnpm run deploy to compile TypeScript, build the production bundle, and push the dist folder to the gh-pages branch.

Activation: Remind the user to verify in GitHub Settings > Pages that the deployment source is set to the gh-pages branch.

4. Pre-Deployment Troubleshooting Checklist

Clean TypeScript Build: Run pnpm run build locally first. Fix all unused imports, unused variables, and strict type errors—tsc will block deployment if any strict rules are violated.

Asset 404s / Blank Page: Verify that base in vite.config.ts matches the GitHub repository name exactly (e.g., '/cpq-margin-simulator/').

Secrets Check: Confirm no .env files or API keys are staged in git before pushing.