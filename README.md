# PRAHAAR

**Predictive Tourist Risk Assessment & Intelligent Emergency Response Platform**

> Predict Risk. Prevent Incidents. Respond Faster.

PRAHAAR is a tourist safety portal foundation. Phase 1 establishes the product shell, role-based demo access, a shared REST contract, and the first PostgreSQL models without pretending that later response features already exist.

## Architecture

```text
React + TypeScript + Vite
          ↓ REST
Shared API server (Express 5)
          ↓
Service routes + validation
          ↓
PostgreSQL via Drizzle ORM
```

The frontend and backend are separate workspace packages. The OpenAPI document in `lib/api-spec/openapi.yaml` is the source of truth for the REST contract; generated React Query hooks and Zod schemas are kept in the shared client libraries.

The workspace runtime uses the existing shared Express API service so the application can run with the configured workflows. Its REST boundary is intentionally small and can support a FastAPI service in a later phase without changing the frontend contract.

## Tech stack

- React, TypeScript, Vite, Tailwind CSS
- Express 5 REST API with structured logging
- PostgreSQL and Drizzle ORM
- OpenAPI, Orval-generated React Query hooks and Zod schemas
- Wouter for route handling

## Folder structure

```text
artifacts/prahaar/
  src/
    components/    Shared brand and UI components
    pages/         Landing, login, dashboards, not-found
    lib/           Session helpers
lib/api-spec/      REST contract
lib/api-client-react/  Generated frontend hooks
lib/api-zod/       Generated server validation schemas
lib/db/src/schema/ PostgreSQL table definitions
artifacts/api-server/
  src/routes/      Modular REST routes
  src/lib/         Seed and server utilities
```

## Local development

Install dependencies with pnpm, then use the configured workflows or run:

```bash
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/prahaar run dev
```

The frontend runs at the root preview path and the API is available under `/api`.

After changing `lib/api-spec/openapi.yaml`, regenerate the typed clients:

```bash
pnpm --filter @workspace/api-spec run codegen
```

For a full check:

```bash
pnpm run typecheck
```

## Environment variables

Copy `.env.example` to `.env` when running locally. The managed database supplies `DATABASE_URL` in the Replit environment.

- `DATABASE_URL` — PostgreSQL connection string
- `VITE_API_BASE_URL` — optional frontend API prefix; defaults to `/api` through the generated client
- `FUTURE_API_KEY` — reserved for later integrations; unused in Phase 1

## Demo login accounts

No real passwords are used in Phase 1. Choose one of these email addresses on the demo sign-in screen:

- `tourist@prahaar.demo` — Tourist
- `responder@prahaar.demo` — Responder
- `admin@prahaar.demo` — Admin

## Phase 1 database tables

- `users`
- `tourist_profiles`
- `responders`

The API seeds one demo user per role and the related tourist/responder profile rows on server start.

## Phase 1 APIs

- `GET /api/healthz` — health check
- `GET /api/demo-users` — available demo accounts
- `POST /api/demo-login` — validates a demo email and returns its dashboard route
- `GET /api/overview` — foundation metrics used by the landing page and dashboards

## Current Phase 1 limitations

The following are intentionally out of scope: ML prediction, route calculation, maps, weather integrations, SOS workflows, incident management, responder dispatch, geofencing, analytics, WebSockets, and an AI chatbot. The dashboards are honest placeholders for those later modules.