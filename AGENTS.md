# KisanSetu Frontend — Non-Negotiable Engineering & Honesty Rules

This file governs every human contributor and coding agent working in this repository.

## 1. Zero Fabricated Scheme Data
- Never invent real scheme records, benefits, eligibility rules, links, helplines, or statistics.
- Production starts empty. All development sample records MUST live strictly under `fixtures/`.
- Every fixture scheme title MUST begin with `"[SAMPLE] "` and carry `fixtures: true`.
- Whenever `NEXT_PUBLIC_API_MODE=mock` is active, the UI MUST display a persistent `"Sample data - not real schemes"` banner.
- Production builds (`API_MODE=http` / `NEXT_PUBLIC_API_MODE=http`) MUST NOT import anything from `fixtures/`. `scripts/check-no-fixtures.mjs` enforces this and fails the build if violated.

## 2. Five Trust Classes Are a Type System
- Every scheme-derived payload carries a `Trust` object with one of:
  - `VERIFIED` — Confirmed by a human steward against an official source with date and URL.
  - `PRELIMINARY` — Rule-engine match based on farmer-provided inputs.
  - `ESTIMATE` — Benefit calculation from verified formulas and assumptions.
  - `SELF_REPORTED` — Farmer-entered application stage, checklist state, or notes.
  - `LIVE_CONFIRMED` — Live status fetched from an authorized government API with fetch timestamp.
- Render scheme facts through `<TrustBadge>` (always icon + text label + colour, never colour alone) paired with `<SourceDrawer>`.
- NEVER use trust-class colours on clickable action buttons. Filled shapes = actions; tinted outlined badges with an icon = trust.
- NEVER write copy claiming `"you are eligible"`, `"approved"`, or `"guaranteed"`.
- Always show: `"Preliminary result. The department decides final eligibility."`

## 3. Verification State Evaluation Rules
- Only `VERIFIED` and `STALE` schemes are evaluated by the eligibility rule engine.
- `STALE` evaluation results MUST carry a visible stale-data warning with the last verification date.
- `UNVERIFIED`, `UNDER_REVIEW`, and `WITHDRAWN` schemes are NEVER evaluated and appear in discovery only behind an explicit `"Not yet verified"` banner.

## 4. Strict Privacy & Zero Sensitive Credential Collection
- NEVER ask for or store Aadhaar numbers, bank account numbers, bank passwords/PINs, or government-portal OTPs anywhere in code, schemas, forms, or UI.
- Only ask whether the farmer has a bank account / Aadhaar-seeded account (`YES` | `NO` | `UNSURE`).
- Sensitive optional profile fields (social category, gender, income band) must explain why they are asked and remain skippable.

## 5. Self-Reported Progress Labeling
- Every farmer-entered application status and checklist readiness status MUST be labelled `"Self-reported by you"`.

## 6. Official Links & Anti-Fraud Protection
- Every external official portal link MUST pass through `<ExternalOfficialLink>`, which validates the URL against the configured domain allowlist (`gov.in`, `nic.in`, plus `NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST`), displays a leaving-site interstitial notice, and surfaces the anti-fraud warning: `"No official scheme asks you to pay an agent"`.

## 7. Code Quality, Tokens & Localization
- TypeScript `strict` mode is mandatory. Never use `any` without a justified inline comment.
- Never hard-code user-facing copy in components; all text must come from `messages/{en,hi,mr}.json` via `next-intl`. Mark `hi` and `mr` strings `"DRAFT - NEEDS REVIEW"` in metadata until steward sign-off.
- Never use raw colour hex values in components; always reference design tokens (`src/styles/tokens.css` / `src/lib/tokens.ts`).
- `src/lib/rule-engine` MUST remain pure TypeScript with zero DOM, React, UI, or Node-only imports.
- Pages must never call `fetch` directly; all data flows through `ApiClient` in `src/lib/api`.
- Environment variables are validated via Zod in `src/lib/env.ts`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
