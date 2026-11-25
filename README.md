# KisanSetu — Frontend Web Application

KisanSetu ("Farmer's Bridge") is a mobile-first, multilingual Next.js App Router frontend helping Indian farmers discover schemes, understand requirements, check preliminary eligibility (online or offline), estimate benefits, prepare documents, apply safely on official government portals, and track their own application progress.

> **Frontend only.** No backend server, database, or scraping runs here. All data flows through `src/lib/api` (`ApiClient`) backed either by MSW + clearly flagged sample fixtures (`mock` mode) or your real backend (`http` mode).

---

## 1. Windows Setup & Running Locally

**Prerequisites:**
- Node.js `>= 24 < 27` (`.nvmrc` pins `26`)
- `pnpm` `12.19.0` (`npm install -g pnpm@12.19.0` if not activated)

```powershell
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). By default `NEXT_PUBLIC_API_MODE=mock`, displaying a persistent **"Sample data — not real schemes"** banner.

### Useful Commands (all cross-platform Node scripts)
- `pnpm typecheck` — strict TypeScript check (`tsc --noEmit`)
- `pnpm lint` — ESLint + forbidden-wording scanner + raw-hex-color check
- `pnpm test` — Vitest unit tests (pure-TS rule engine, benefit calculator, MSW + HTTP `ApiClient`)
- `pnpm test:e2e` — Playwright smoke test (`Home -> wizard -> results -> scheme detail -> checklist -> apply guide -> track application`)
- `pnpm gen:api` — regenerate `src/lib/api/generated/schema.d.ts` from `openapi/openapi.yaml`
- `pnpm build` — fixture-import guard + `next build` + HTTP fixture-leak scan + Workbox `public/sw.js` generation + home JS bundle size report

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` when connecting a live backend:

| Variable | Values | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_MODE` | `mock` (default) \| `http` | Switches between MSW sample fixtures and live HTTP `fetch` |
| `NEXT_PUBLIC_API_BASE_URL` | e.g. `https://api.example.in/api/v1` | Required when `NEXT_PUBLIC_API_MODE=http` |
| `NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST` | Comma-separated domains | Extends base `gov.in,nic.in` allowlist for `ExternalOfficialLink` |

### Production HTTP Build (Zero Fixtures)
```powershell
$env:NEXT_PUBLIC_API_MODE="http"
$env:NEXT_PUBLIC_API_BASE_URL="https://api.kisansetu.example/api/v1"
$env:API_MODE="http"
pnpm build
```
`next.config.ts` aliases mock/fixture modules out during `http` builds, and `scripts/check-no-fixtures.mjs` scans `.next/` and fails the build if any fixture content leaks into production artifacts.

---

## 3. Implementing the Backend Against OpenAPI

1. The full contract lives in [`openapi/openapi.yaml`](openapi/openapi.yaml) (OpenAPI 3.1.0, base `/api/v1`).
2. Every scheme-derived payload MUST include the `Trust` envelope (`class`, `verificationState`, `sources`, etc.).
3. Errors MUST use RFC 9457 `application/problem+json` (`ProblemDetails`) with stable `code` and `traceId`.
4. `POST /eligibility/evaluate` NEVER returns an `eligible` boolean; return enumerated `outcome` (`LIKELY | MAYBE | ALMOST | NOT_ELIGIBLE | CANNOT_TELL`), `reasons[]`, `missing[]`, `nextStep`, `estimatedBenefit`, and `trust` (`class: "PRELIMINARY"`).
5. When changing `openapi/openapi.yaml`, run `pnpm gen:api` to regenerate `src/lib/api/generated/schema.d.ts`.

---

## 4. How Mock Data Is Flagged

- All sample records live exclusively in [`fixtures/`](fixtures/).
- Every fixture file exports `FIXTURES_ARE_NOT_REAL = true`.
- Every sample scheme title starts with `"[SAMPLE] "` and sets `fixtures: true`.
- ESLint (`no-restricted-imports`) and `scripts/check-no-fixtures.mjs` forbid importing `fixtures/` from pages or UI components.
- Whenever `NEXT_PUBLIC_API_MODE=mock`, the UI displays a persistent top warning banner: **"Sample data — not real schemes."**
- Hindi (`messages/hi.json`) and Marathi (`messages/mr.json`) UI strings carry `"_meta": { "status": "DRAFT - NEEDS REVIEW" }` and display a `"DRAFT - NEEDS REVIEW"` badge in the language picker until reviewed by a steward.
