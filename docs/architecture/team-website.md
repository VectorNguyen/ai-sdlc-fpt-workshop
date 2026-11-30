# Design: team-website

**Date:** 2026-11-30
**Status:** accepted
**Stack:** Monorepo (`BE/` + `FE/`, npm workspaces) · TypeScript 5.x (strict) + Node.js HTTP REST API + Zod (BE) · Next.js 15 + React 19 + Tailwind CSS (FE) · Vitest + Docker Compose

## Problem
External visitors (partners, recruiters, prospective clients) need a single fast, professional web application to understand the 4-person team (`PM`, `BA`, `FE`, `BE`), browse and filter member cards, inspect detailed member profiles, view featured team projects, submit direct inquiries, and let admins update profiles cleanly without hardcoded UI data.

## Design
Clear separation between **Backend (`BE/`)** and **Frontend (`FE/`)** deployables:

```mermaid
flowchart LR
  Browser["Browser (Desktop 1440px / Mobile 375px)"] --> FE["FE: Next.js 15 + React 19 + Tailwind (Port 3000)"]
  FE -->|"Same-origin proxy /api/* -> BACKEND_URL"| BE["BE: Node.js REST API + Zod + HMAC Auth (Port 4000)"]
  BE --> Data["BE/data/*.json (members.seed.json, projects.seed.json, contact-messages.json)"]
```

### Directory Boundaries
- **`BE/` (Backend Service — Port 4000):**
  - `BE/src/contracts/` — Zod schemas (`member.ts`, `project.ts`, `contact.ts`).
  - `BE/src/repositories/` — `FileSeedMemberRepository`, `FileSeedProjectRepository`, `FileContactRepository`.
  - `BE/src/middleware/admin-auth.ts` — HMAC-SHA256 signed `HttpOnly` session cookies (`ADMIN_PASSWORD` env var).
  - `BE/src/app.ts` & `BE/src/server.ts` — REST API endpoints (`/api/health`, `/api/members`, `/api/members/:id`, `/api/projects`, `/api/contact`, `/api/admin/*`).
  - `BE/Dockerfile` — Standalone Node 22 Alpine container image.
- **`FE/` (Frontend App — Port 3000):**
  - `FE/src/app/` — App Router pages (`/` and `/admin`).
  - `FE/src/components/` — `Navbar`, `HeroSection`, `RoleFilter`, `MemberCard`, `MemberCardSkeleton`, `MemberDetailModal`, `TeamShowcase`, `TeamProjectsSection`, `ContactSection`, `AdminDashboard`, `Footer`.
  - `FE/src/lib/` — Zod-validated API clients (`members-client.ts`, `projects-client.ts`, `contact-client.ts`).
  - `FE/next.config.ts` — Rewrites `/api/:path*` → `${BACKEND_URL}/api/:path*` so browser requests & `HttpOnly` cookies stay same-origin.
  - `FE/Dockerfile` — Standalone Next.js multi-stage container image.

## Language choices
| Component | Language | Why this one | Type gate in CI |
| :--- | :--- | :--- | :--- |
| `BE/` REST API & Data Store | TypeScript (Node ESM) | IO-bound JSON REST API sharing identical Zod contract shapes with `FE/`; zero Go toolchain required locally | `npm run typecheck:be` (`tsc --noEmit`, `strict: true`, `noUncheckedIndexedAccess: true`) |
| `FE/` Web UI | TypeScript + React | Required for Next.js + Tailwind browser app with runtime Zod parsing on API responses | `npm run typecheck:fe` (`tsc --noEmit`, `strict: true`, `noUncheckedIndexedAccess: true`) |

## Contracts
- `GET /api/health` → `200 { status: "ok", service: "team-website-be" }`
- `GET /api/members[?role=PM|BA|FE|BE]` → `200 { data: MemberSummary[] }` | `400 INVALID_ROLE`
- `GET /api/members/:id` → `200 { data: MemberDetail }` | `404 MEMBER_NOT_FOUND`
- `PUT /api/members/:id` *(Admin cookie required)* → `200 { data: MemberDetail }` | `401` | `400` | `404`
- `GET /api/projects` → `200 { data: TeamProject[] }`
- `POST /api/contact` → `201 { data: ContactMessage }` | `400 VALIDATION_ERROR`
- `GET /api/contact` *(Admin cookie required)* → `200 { data: ContactMessage[] }` | `401`
- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`

## Test strategy
- **BE (`BE/tests/api.test.ts`):** Launches `createBeServer()` on an ephemeral random port (`port 0`) and tests every endpoint (`health`, `members`, `role` filter, `400/404`, seed reload, `projects`, `contact` 201/400/401/200, `admin` login/session/PUT persistence) against real HTTP + Zod schemas.
- **FE (`FE/tests/team-showcase.test.tsx`):** Vitest + React Testing Library verifying Hero/CTA, loading skeletons, 4 member cards, role filtering, detail modal open/close, error + Retry recovery, Team Projects section, and Contact Form submission.
- **CI (`.github/workflows/ci.yml`):** Two independent quality gates (`be-quality-gate` and `fe-quality-gate`) running `typecheck`, `test`, and `build`.

## Deviations from the default stack
- **TypeScript + Node HTTP + Zod in `BE/` instead of Go + Protobuf/grpc-gateway:** Go is unavailable on the local workstation and the service is a lightweight JSON API. The repository boundary (`BE/src/repositories/`) and standalone `BE/` service allow replacing `BE/` with Go/gRPC or PostgreSQL at 10× scale without modifying `FE/`.
