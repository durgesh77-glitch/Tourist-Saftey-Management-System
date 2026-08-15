# PRAHAAR

PRAHAAR is a tourist safety portal foundation for proactive risk awareness, role-based coordination, and future emergency response workflows.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/prahaar` — React/Vite frontend with landing, login, role dashboards, and tourist trip planning
- `artifacts/api-server` — shared REST API server and modular route handlers
- `lib/api-spec/openapi.yaml` — source-of-truth API contract
- `lib/db/src/schema` — users, tourist profiles, responders, routes, route factors, and trips tables
- `README.md` — product overview and Phase 1 runbook

## Architecture decisions

- Demo sessions are stored in browser session storage; no real passwords or local authentication system are used in Phase 1.
- API inputs and outputs are validated with generated Zod schemas from the OpenAPI contract.
- The app uses the workspace's shared Express API service and Drizzle PostgreSQL layer so the managed workflows remain runnable.
- Future risk, maps, incident, and dispatch capabilities are intentionally represented as honest placeholders.

## Product

The Phase 2 product adds fictional trip planning, three backend-assessed route options, explainable factor breakdowns, route selection, trip start, and one-active-trip protection for the tourist role.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run API codegen after every OpenAPI change.
- The API server seeds demo users and route factors at startup, so the database schema must be pushed before first run.
- Phase 2 risk thresholds are backend-owned; the frontend must display the returned score and risk label rather than recompute them.
- Artifact workflows provide `PORT` and `BASE_PATH`; do not start the frontend with a root-level dev command.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
