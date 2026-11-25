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
- `pnpm test` — Vitest unit tests (rule engine, benefit calculator, helper WebCrypto vault, MSW + HTTP `ApiClient`, guardrail negative tests)
- `pnpm test:contract` — HTTP contract test running `httpApiClient` against a live Stoplight Prism OpenAPI 3.1 mock server (`openapi/openapi.yaml`)
- `pnpm test:e2e` — Playwright smoke, WCAG 2.2 AA `axe-core` accessibility audit (`/`, `/schemes`, `/schemes/[slug]`, `/check`, `/check/results`, `/me`), and offline wizard test across `mobile-360` (`360x800`) and `desktop-1280` (`1280x800`)
- `pnpm gen:api` — regenerate `src/lib/api/generated/schema.d.ts` from `openapi/openapi.yaml`
- `pnpm build` — fixture-import guard + `next build` + HTTP fixture/OTP-leak scan + Workbox `public/sw.js` generation + home JS bundle size report

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` when connecting a live backend:

| Variable | Values | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_MODE` | `mock` (default) \| `http` | Switches between MSW sample fixtures and live HTTP `fetch` |
| `NEXT_PUBLIC_API_BASE_URL` | e.g. `https://api.example.in/api/v1` | Required when `NEXT_PUBLIC_API_MODE=http` |
| `NEXT_PUBLIC_OFFICIAL_DOMAIN_ALLOWLIST` | Comma-separated domains | Extends base `gov.in,nic.in` allowlist for `ExternalOfficialLink` |
| `NEXT_PUBLIC_HELPER_TTL_HOURS` | Positive number (default `24`) | Auto-expiry window for encrypted Helper Mode records |

### Production HTTP Build (Zero Fixtures or Mock Secrets)
```powershell
$env:NEXT_PUBLIC_API_MODE="http"
$env:NEXT_PUBLIC_API_BASE_URL="https://api.kisansetu.example/api/v1"
$env:API_MODE="http"
pnpm build
```
`next.config.ts` aliases mock/fixture/mock-hint modules out during `http` builds, and `scripts/check-no-fixtures.mjs` scans `.next/static` and `.next/server` for `FIXTURES_ARE_NOT_REAL`, `[SAMPLE]`, and `123456`, failing the build if any token leaks.

---

## 3. Implementing the Backend Against OpenAPI

1. The full contract lives in [`openapi/openapi.yaml`](openapi/openapi.yaml) (OpenAPI 3.1.0, base `/api/v1`).
2. Every scheme-derived payload MUST include the `Trust` envelope (`class`, `verificationState`, `sources`, etc.).
3. Errors MUST use RFC 9457 `application/problem+json` (`ProblemDetails`) with stable `code` and `traceId`.
4. `POST /eligibility/evaluate` NEVER returns an `eligible` boolean; return enumerated `outcome` (`LIKELY | MAYBE | ALMOST | NOT_ELIGIBLE | CANNOT_TELL`), `reasons[]`, `missing[]`, `nextStep`, `estimatedBenefit`, and `trust` (`class: "PRELIMINARY"`).
5. Callback requests use the dedicated `POST /callback-requests` endpoint (`phone`, `preferredLanguage`, `topic`, `consentGiven: true`, with 14-day retention policy in the OpenAPI schema description), NOT `/reports`.
6. Application receipt proof uploads use `POST /me/applications/{applicationId}/attachments` (signed PUT URL, images/PDF `< 5 MB`) followed by `POST /me/applications/{applicationId}/attachments/{attachmentId}/confirm`.
7. When changing `openapi/openapi.yaml`, run `pnpm gen:api` to regenerate `src/lib/api/generated/schema.d.ts` and `pnpm test:contract` to validate against Prism.

---

## 4. Data Integrity, Helper Vault & Mock Flagging

- **States & Districts (`src/lib/data/indian-states.ts`)**: Contains all **28 States + 8 Union Territories (36 total)** with official LGD state codes. No `/data/lgd/` district file is bundled, so the nested `districts` list is explicitly labeled **`incomplete, not official`** (`DISTRICTS_COMPLETE = false`) and remains optional in the eligibility wizard. Place an official LGD CSV/JSON file in `data/lgd/` and run `pnpm import:lgd` when available.
- **Helper Mode Vault (`src/lib/offline/helper-vault.ts` & `src/lib/offline/db.ts`)**: Stores only minimum fields (`label`, `stateCode`, `tenure`, `landRange`, `hasBankAccount`) with a per-farmer consent record, encrypts IndexedDB (`helperFarmers`) rows at rest via WebCrypto `AES-GCM` when `crypto.subtle` is available, auto-expires records after `NEXT_PUBLIC_HELPER_TTL_HOURS` (default `24h`), and wipes all helper records and keys on logout.
- **Mock Fixtures (`fixtures/`)**: Every file exports `FIXTURES_ARE_NOT_REAL = true`, every sample scheme title starts with `"[SAMPLE] "` and sets `fixtures: true`, and `NEXT_PUBLIC_API_MODE=mock` displays a persistent **"Sample data — not real schemes."** banner. `scripts/check-no-fixtures.mjs` only blocks `http`-mode builds (`API_MODE=http` / `NEXT_PUBLIC_API_MODE=http`).
- **Draft Locales & Review Export**: Hindi (`messages/hi.json`) and Marathi (`messages/mr.json`) carry `"_meta": { "status": "DRAFT - NEEDS REVIEW" }` and display `"Draft translation"` next to both in the language switcher. Export all strings with `pnpm export:translations` to `docs/translations-review.csv`.

---

## 5. Deploying Demo Preview on Vercel

`vercel.json` pins `"buildCommand": "pnpm build"`, `NEXT_PUBLIC_API_MODE="mock"`, and `package.json` `engines.node` matches `.nvmrc` (`26`).
```powershell
npx vercel login
npx vercel
```
The preview deployment keeps the persistent **"Sample data — not real schemes"** banner active because `NEXT_PUBLIC_API_MODE=mock` and fixture-leak checks only block `http`-mode builds.
