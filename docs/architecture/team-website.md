# Design: team-website

**Date:** 2026-11-30
**Status:** accepted
**Stack:** TypeScript 5.x (strict) + Next.js 15 (App Router) + React 19 + Tailwind CSS + Zod + Vitest + Docker

## Problem
External visitors (partners, recruiters, prospective clients) need a single fast, professional web application to understand the 4-person team (`PM`, `BA`, `FE`, `BE`), browse and filter member cards, inspect detailed member profiles (experience, highlight projects, contact links), and do so reliably across desktop and mobile without hardcoded UI profile data.

## Design
A modular monolith in Next.js App Router separating **typed contracts**, **backend data/service layer**, **REST API handlers**, and **frontend UI components**:

```mermaid
flowchart LR
  Browser["Browser (Desktop 1440px / Mobile 375px)"] --> UI["Next.js React UI (Hero, Filter, Cards, Detail Modal)"]
  UI -->|"Typed fetch + Zod parse"| API["Next.js Route Handlers (/api/members, /api/members/:id)"]
  API --> Service["MemberService (filter, lookup, validation)"]
  Service --> Repo["FileSeedMemberRepository"]
  Repo --> Seed["data/members.seed.json (4 members: PM, BA, FE, BE)"]
```

### Components
1. **Contracts (`src/contracts/member.ts`)** — Single source of truth for `MemberRole`, `MemberSummary`, `MemberDetail`, `ApiError`, and response envelopes, authored in Zod with inferred TypeScript types. Every server output and client fetch response is parsed through these schemas.
2. **Data & Repository (`data/members.seed.json`, `src/server/members-repository.ts`)** — Structured JSON seed store containing the 4 team members (`PM`, `BA`, `FE`, `BE`). The repository reads and validates the seed file at runtime (configurable via `MEMBERS_SEED_PATH`), so editing the seed reflects immediately in the API without modifying frontend code.
3. **REST API (`src/app/api/members/route.ts`, `src/app/api/members/[id]/route.ts`)** — Exposes:
   - `GET /api/members` (200) and `GET /api/members?role=PM|BA|FE|BE` (200, or 400 `INVALID_ROLE` on invalid role).
   - `GET /api/members/:id` (200 full profile, or 404 `MEMBER_NOT_FOUND` on unknown ID).
4. **Typed API Client (`src/lib/members-client.ts`)** — Client-side fetcher that validates every HTTP payload with the shared Zod schemas and returns typed errors for clean UI recovery.
5. **Frontend UI (`src/components/*`, `src/app/page.tsx`)** — Responsive sections:
   - `HeroSection`: team name, slogan, mission, smooth-scroll CTA (`#team-members`).
   - `RoleFilter`: `All`, `PM`, `BA`, `FE`, `BE` toggle buttons with `aria-pressed` and active indicator.
   - `MemberCard` + `TeamSection`: responsive grid (1 col mobile, 2 cols tablet, 4 cols desktop), dynamic API fetch, loading skeletons, and friendly error banner with Retry button.
   - `MemberDetailModal`: fetches `GET /api/members/:id`, displays experience, highlight projects, clickable LinkedIn/GitHub/`mailto:` links, loading/error states, `Esc` and close-button dismissal.
6. **Container & CI (`Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`)** — Multi-stage Node 22 Alpine container image + GitHub Actions running `npm run typecheck`, `npm test`, and `npm run build` on every push/PR.

## Language choices
| Component | Language | Why this one | Type gate in CI |
| :--- | :--- | :--- | :--- |
| Frontend UI (`src/app`, `src/components`) | TypeScript | Required for browser/Next.js + React + Tailwind | `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) |
| Shared Contracts (`src/contracts`) | TypeScript + Zod | Single schema source of truth shared between server and browser without drift | `tsc --noEmit` + Zod runtime parse tests |
| Backend API & Seed Repository (`src/app/api`, `src/server`) | TypeScript (Node ESM) | IO-bound BFF/API serving JSON directly to the Next.js frontend; keeps one build/CI lane and shares Zod types directly | `tsc --noEmit` + Vitest contract tests |

## Contracts
- **Source of truth:** `src/contracts/member.ts` (Zod schemas + exported inferred TS types).
- **Endpoints:**
  - `GET /api/members[?role=PM|BA|FE|BE]` → `200 { data: MemberSummary[] }` | `400 { error: { code: "INVALID_ROLE", message: string } }` | `500 { error: { code: "INTERNAL_ERROR", message: string } }`
  - `GET /api/members/:id` → `200 { data: MemberDetail }` | `404 { error: { code: "MEMBER_NOT_FOUND", message: string } }`
- **Client consumption:** `src/lib/members-client.ts` parses responses with `MemberListResponseSchema.parse(...)` and `MemberDetailResponseSchema.parse(...)` — never raw `as` casts.

## Test strategy
1. **Unit & Seed Tests (`tests/members-repository.test.ts`):**
   - Verifies default seed loads exactly 4 members covering `PM`, `BA`, `FE`, `BE` (1 per role) and passes Zod validation.
   - Verifies updating a temporary seed file returns updated data without changing code.
   - Verifies role filtering and unknown ID handling.
2. **API Contract Tests (`tests/api-members.test.ts`):**
   - Calls route handlers directly (`GET /api/members`, `GET /api/members?role=FE`, invalid `?role=CTO` → 400, valid `/api/members/:id` → 200, missing `/api/members/unknown` → 404).
   - Validates every response against the shared Zod contract schemas.
3. **Frontend Component Tests (`tests/team-showcase.test.tsx`):**
   - Uses Vitest + `@testing-library/react` + mocked `fetch`.
   - Verifies Hero + CTA rendering, loading skeleton while request is pending, rendering 4 member cards, filtering by `PM`/`BA`/`FE`/`BE`/`All` with active state, opening & closing member detail modal with experience/projects/links, and friendly error state + Retry recovery.
4. **E2E Happy-Path Proof (`e2e/E2E-REPORT.md`):**
   - Runs against live local server across Desktop (`1440x900`) and Mobile (`375x812`) with real screenshots at every step of the core journey.

## Delivery slices
1. **Slice 0 (Contract + Seed — S1):** `src/contracts/member.ts` + `data/members.seed.json` + `src/server/members-repository.ts` + unit tests. *(Contract-first unblocker)*
2. **Slice 1 (API — S2):** `GET /api/members` & `GET /api/members/[id]` + contract tests. *(Blocked by S1)*
3. **Slice 2 (Hero/About — S3):** `HeroSection` with CTA + responsive tests. *(Runs in parallel with S1/S2)*
4. **Slice 3 (Member Cards — S4):** `TeamSection` + `MemberCard` responsive grid fetching from API. *(Blocked by S2)*
5. **Slice 4 (Member Detail — S5):** `MemberDetailModal` fetching `/api/members/:id`. *(Blocked by S2, S4)*
6. **Slice 5 (Role Filter — S6):** `RoleFilter` (`All|PM|BA|FE|BE`) wired to API query. *(Blocked by S2, S4)*
7. **Slice 6 (Loading & Error — S7):** Skeleton loaders, friendly error UI, Retry button, mock tests. *(Blocked by S2, S4)*

**Remaining dependency chain:** `S1 → S2 → S4 → S5` (length 4 including contract-first `S1`; `S3`, `S6`, `S7` fan out in parallel).

## Deviations from the default stack
- **Backend in TypeScript (Next.js Route Handlers + Zod) instead of Go + Protobuf/grpc-gateway:**
  - *Justification:* Go toolchain is not installed on the target development environment (`node v26`, `npm 11`, `docker 29` are present), and this MVP is a read-only 2-endpoint showcase BFF with 4 seeded records. Using TypeScript + Zod across Next.js UI and API keeps one sanctioned language, one CI lane, and zero schema drift while strictly enforcing runtime validation at the HTTP boundary.
  - *Containment boundary:* Data access is isolated behind `MemberRepository` (`src/server/members-repository.ts`) and HTTP contracts live in `src/contracts/member.ts`. At 10× scale (e.g., Admin CMS, multi-team directory, high concurrency), the repository swaps to Postgres/SQLite or a standalone Go/gRPC service without changing UI components.

## Rejected alternatives
1. **Go + grpc-gateway + separate Next.js container:** Rejected for MVP because Go is unavailable locally and two separate services add unnecessary operational overhead for 2 read-only endpoints over 4 seeded records.
2. **Hardcoded JSON imported directly into React components:** Rejected because AC4 explicitly requires dynamic Backend API data fetching and loading/error handling so profiles update independently of UI code.
