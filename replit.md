# Union Jiu Jitsu Kiosk

A wall-mounted public member information display and protected coach workspace for Union Jiu Jitsu in North Bend, Oregon.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/union-kiosk run dev` — run the web kiosk app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from `lib/api-spec/openapi.yaml`
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, Clerk auth keys (`CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`), and App Storage keys (`DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PRIVATE_OBJECT_DIR`, `PUBLIC_OBJECT_SEARCH_PATHS`)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + Wouter + TanStack Query + Clerk Auth (`@clerk/react`)
- API: Express 5 + `@clerk/express` + `@google-cloud/storage` (App Storage)
- DB: PostgreSQL + Drizzle ORM
- Validation & Codegen: OpenAPI 3.1 + Orval (`@workspace/api-zod`, `@workspace/api-client-react`)

## Where things live

- `artifacts/union-kiosk/src/pages/kiosk.tsx` — Public Event Marquee kiosk display (`/`)
- `artifacts/union-kiosk/src/pages/coach.tsx` — Protected Coach Desk (`/coach`)
- `artifacts/union-kiosk/src/App.tsx` — Wouter + Clerk provider, sign-in/sign-up routes, and cache invalidation
- `artifacts/api-server/src/routes/` — Express route handlers (`kiosk.ts`, `classes.ts`, `events.ts`, `photos.ts`, `settings.ts`, `socialImports.ts`, `storage.ts`)
- `lib/db/src/schema/` — Drizzle schema (`gymClasses.ts`, `gymEvents.ts`, `kioskPhotos.ts`, `kioskSettings.ts`, `socialImports.ts`)
- `lib/api-spec/openapi.yaml` — Source-of-truth OpenAPI contract

## Architecture decisions

- Public kiosk `/` is always accessible without signing in and polls `/api/kiosk/public` every 30 seconds so coach updates appear automatically.
- Coach write endpoints and the social review queue require Clerk authentication via `requireAuth` (`@clerk/express`), and uploaded gym photos go directly to App Storage via presigned URLs.
- Facebook and Instagram OAuth integrations are not connected yet; the coach social review queue supports manual post entry, coach review, and one-click promotion into the photo carousel, upcoming events, or marquee announcement.
