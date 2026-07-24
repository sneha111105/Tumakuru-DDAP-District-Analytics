# Tumakuru District Development Analytics Platform

A government data intelligence platform for monitoring development KPIs across education, agriculture, healthcare, employment, and infrastructure for the Tumakuru district.

## Run & Operate

- `artifacts/api-server: API Server` workflow — FastAPI backend (port 8080, path `/api`)
- `artifacts/tumakuru-dashboard: web` workflow — React+Vite frontend (path `/`)
- `pnpm --filter @workspace/api-spec run codegen` — regenerate React Query hooks from OpenAPI spec

## Stack

- **Frontend:** React 19 + TypeScript + Tailwind CSS + Wouter (routing) + React Query
- **Backend:** FastAPI (Python 3.11) + Uvicorn
- **Database:** PostgreSQL + SQLAlchemy ORM (Python)
- **Auth:** JWT (python-jose + passlib/bcrypt)
- **API Codegen:** Orval (OpenAPI → React Query hooks)
- **Charts (planned):** Plotly
- **Maps (planned):** Leaflet

## Where things live

- `backend/` — FastAPI Python application (workspace root)
  - `backend/main.py` — app entry point, CORS, router mounting
  - `backend/models.py` — SQLAlchemy models
  - `backend/schemas.py` — Pydantic schemas
  - `backend/auth_utils.py` — JWT encode/decode, bcrypt hashing
  - `backend/database.py` — SQLAlchemy engine + session
  - `backend/routers/auth.py` — /api/auth/* endpoints
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `artifacts/tumakuru-dashboard/src/` — React frontend
  - `src/context/AuthContext.tsx` — JWT auth context + localStorage
  - `src/components/ProtectedRoute.tsx` — auth guard
  - `src/pages/` — Login, Register, Dashboard

## Architecture decisions

- FastAPI runs under the existing `artifacts/api-server` artifact (path `/api`) — its `artifact.toml` run command uses `cd /home/runner/workspace && uvicorn backend.main:app`
- SQLAlchemy creates tables automatically on startup (`Base.metadata.create_all`)
- OpenAPI spec drives React Query codegen (Orval); always run codegen after spec changes
- JWT stored in localStorage; `Authorization: Bearer <token>` header injected via custom fetch
- `SESSION_SECRET` env var used as JWT signing key

## Milestones completed

1. **Authentication** — Login, Register, protected routes, JWT, FastAPI backend, users table

## Milestones planned

2. District Overview · 3. Education · 4. Agriculture · 5. Healthcare · 6. Employment · 7. Infrastructure · 8. Environment · 9. Crime · 10. Tourism · 11. Government Schemes · 12. ETL Pipeline · 13. ML · 14. AI Insights · 15. Deployment

## User preferences

- Generate only one milestone at a time
- Do not regenerate existing files
- Keep explanations under 5 lines
- Return only files that changed

## Gotchas

- Run codegen after every OpenAPI spec change: `pnpm --filter @workspace/api-spec run codegen`
- Do not use `format: email` in OpenAPI spec — Zod v3 doesn't support `zod.email()`
- FastAPI backend must be started from workspace root (not `artifacts/api-server/`); `cd /home/runner/workspace` is baked into the workflow command
- Avoid `uvicorn --workers` in dev (reload + workers conflict); use `--reload` for dev, `--workers 4` for prod
