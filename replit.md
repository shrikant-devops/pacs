# Enterprise PACS

A production-ready healthcare Picture Archiving and Communication System with multi-role access, DICOM study management, radiology reporting, worklist, analytics, and hospital administration.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/pacs run dev` — run the frontend (Vite, uses `PORT` from env)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + shadcn/ui + Recharts + TanStack Query (teal/navy medical theme)
- API: Express 5 + pino logging
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (bcryptjs for password hashing, stored in localStorage as `pacs_token`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (ESM bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/src/generated/api.ts` — generated hooks (do not edit manually)
- `lib/api-client-react/src/custom-fetch.ts` — fetch wrapper with auth token injection
- `lib/db/src/schema/` — Drizzle ORM table definitions (hospitals, users, patients, studies, reports, audit_logs)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, hospitals, users, patients, studies, reports, worklist, analytics, audit-logs)
- `artifacts/pacs/src/pages/` — React page components (Login, Dashboard, Studies, Patients, Reports, Worklist, Analytics, Users, Hospitals, AuditLogs, Settings)

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives Orval codegen; all frontend data-fetching uses generated TanStack Query hooks.
- **JWT auth in localStorage**: Token stored as `pacs_token`, injected into every fetch via `setAuthTokenGetter` called in `main.tsx`. Auth middleware (`verifyToken`) is in `auth.ts` and shared across routes.
- **bcryptjs (pure JS)**: Used instead of native `bcrypt` to avoid native build compilation issues in the Replit environment.
- **Route-level auth**: Each route handler manually calls `verifyToken` from `auth.ts` — no global middleware, giving per-route flexibility.
- **Analytics via raw SQL**: Dashboard stats aggregate from multiple tables using Drizzle's `sql` template tag for complex queries.

## Product

**7 user roles**: super_admin, hospital_admin, radiologist, referring_doctor, technician, receptionist, patient.

**Key modules**:
- **Dashboard** — system-wide KPIs (studies today, pending, critical findings, storage)
- **Worklist** — prioritised study queue for radiologists (STAT / Urgent / Routine / Emergency)
- **Studies** — full DICOM study management with modality, body part, status, priority
- **Patients** — patient demographics, UHID, insurance, hospital assignment
- **Reports** — radiology report drafting, signing, versioning, critical findings flag
- **Analytics** — daily volume, modality utilisation, turnaround stats (Recharts)
- **Users** — user management with role assignment and hospital scoping
- **Hospitals** — multi-tenant hospital/diagnostic centre management
- **Audit Logs** — immutable action trail across all resources
- **Settings** — profile, preferences, system configuration

## Demo credentials

| Username | Password | Role |
|---|---|---|
| admin | admin123 | super_admin |
| radiologist | rad123 | radiologist |
| technician | tech123 | technician |
| dr.patel | rad123 | radiologist (Neuroradiology) |
| dr.morgan | tech123 | referring_doctor |
| reception1 | tech123 | receptionist |
| hadmin | tech123 | hospital_admin |

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- **bcryptjs not bcrypt**: The native `bcrypt` package exists in node_modules but its build scripts are blocked by pnpm security policy. Always import from `bcryptjs` in server code.
- **Rebuild required**: The API server bundles via esbuild at startup (`pnpm run build`). After any route change, restart the `API Server` workflow to pick up the new bundle.
- **`setAuthTokenGetter` must be called before any API hook fires**: It is configured in `artifacts/pacs/src/main.tsx`. If queries return 401, check that this call is present.
- **Analytics endpoint is `/api/analytics/dashboard`** — not `/overview`. Other paths: `/study-volume`, `/modality-utilization`, `/turnaround`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
