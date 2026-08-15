# PRAHAAR

**Predictive Tourist Risk Assessment & Intelligent Emergency Response Platform**

> Predict Risk. Prevent Incidents. Respond Faster.

PRAHAAR is a tourist safety portal foundation. Phase 2 adds the first functional workflow: fictional trip planning, backend route comparison, explainable safety assessments, and one-active-trip protection.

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
    pages/         Landing, login, role dashboards, trip planner, not-found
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
- `FUTURE_API_KEY` — reserved for later integrations; unused in Phase 2

## Demo login accounts

No real passwords are used in the demo. Choose one of these email addresses on the demo sign-in screen:

- `tourist@prahaar.demo` — Tourist
- `responder@prahaar.demo` — Responder
- `admin@prahaar.demo` — Admin

## Database tables

- `users`
- `tourist_profiles`
- `responders`
- `routes`
- `route_safety_factors`
- `trips`

The API seeds one demo user per role, the related tourist/responder profile rows, and three fictional route profiles with ten weighted safety factors per route on server start.

## APIs

- `GET /api/healthz` — health check
- `GET /api/demo-users` — available demo accounts
- `POST /api/demo-login` — validates a demo email and returns its dashboard route
- `GET /api/overview` — foundation metrics used by the landing page and dashboards
- `POST /api/trips/plan` — creates a trip plan and returns three assessed route options
- `POST /api/trips/select` — selects a route for a planned trip
- `POST /api/trips/start` — starts the selected trip
- `GET /api/trips/current?touristUserId=...` — returns the active trip state
- `GET /api/routes/{routeId}/safety` — returns the detailed route safety assessment

## Safety scoring

The route safety service calculates a normalized 0–100 risk score from centralized weighted factors:

- Historical incident frequency — 25%
- Emergency service accessibility — 15%
- Weather condition — 15%
- Current incidents — 10%
- Time of day — 10%
- Crowd density — 5%
- Network availability — 5%
- Route isolation — 5%
- Road accessibility — 5%
- Nearby safety infrastructure — 5%

Risk thresholds are centralized in the backend:

- 0–20: `SAFE`
- 21–40: `LOW`
- 41–60: `MODERATE`
- 61–80: `HIGH`
- 81–100: `CRITICAL`

In this Phase 2 demo, lower scores represent lower risk exposure.

## Current Phase 2 limitations

The following are intentionally out of scope: ML prediction, real route calculation, external maps, live weather integrations, SOS workflows, incident management, responder dispatch, geofencing, analytics, WebSockets, and an AI chatbot. Routes and factors are fictional seeded data designed to be replaced by later services.