# SaaS Frontend Dashboard

A production-grade Next.js 15 dashboard for the SaaS Backend API. Dark/light mode, real API integration, JWT auth with automatic refresh, full analytics charts, subscription management, and API key management.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui primitives |
| State | Zustand (client), TanStack Query (server) |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| HTTP | Axios with interceptors |
| Auth | JWT + refresh token rotation |
| Theme | next-themes (dark/light/system) |
| Toasts | Sonner |
| Tests | Vitest + Testing Library |
| Deploy | Docker (standalone Next.js output) |

---

## Getting started

### Prerequisites
- Node 20+
- The backend running at `http://127.0.0.1:8001`

### Local dev

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### With Docker

```bash
docker compose up --build
```

---

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL, e.g. `http://127.0.0.1:8001/api/v1` |
| `NEXT_PUBLIC_APP_URL` | Frontend origin, e.g. `http://localhost:3000` |

---

## Application routes

### Public
| Path | Description |
|---|---|
| `/` | Landing page |
| `/pricing` | Pricing tiers |
| `/login` | Login |
| `/register` | Register |
| `/forgot-password` | Request password reset |
| `/reset-password?token=…` | Confirm password reset |
| `/verify-email?token=…` | Email verification (auto-submits) |

### Dashboard (authenticated)
| Path | Description |
|---|---|
| `/dashboard` | Overview: stats, chart, recent requests |
| `/analytics` | Full analytics: area, bar, pie charts |
| `/subscriptions` | Current plan, pricing cards, upgrade/cancel |
| `/api-keys` | Create, revoke, rotate API keys |
| `/profile` | Edit name, view account info |
| `/security` | Change password, manage sessions |
| `/settings` | Theme toggle, API connection info |

### Admin (admin/staff role only)
| Path | Description |
|---|---|
| `/admin/users` | Paginated user table with search |
| `/admin/subscriptions` | Plan catalog overview |
| `/admin/analytics` | System-level charts |

---

## Architecture

```
src/
├── app/                   Next.js App Router pages
│   ├── (public)/          Landing, pricing (no auth)
│   ├── (auth)/            Login, register, reset, verify
│   ├── (dashboard)/       Protected user dashboard
│   └── (admin)/           Admin-only pages
├── components/
│   ├── ui/                Reusable primitives (Button, Card, Badge…)
│   └── layout/            Sidebar, Navbar, DashboardShell, Guards
├── features/              (reserved for future feature-module expansion)
├── hooks/                 TanStack Query hooks, one per entity
├── services/              Typed Axios service functions
├── store/                 Zustand stores (auth, ui)
├── lib/
│   ├── api-client.ts      Axios instance + interceptors + token refresh queue
│   ├── utils.ts           cn(), formatters, color helpers
│   └── validations.ts     Zod schemas for all forms
├── providers/             QueryClient, ThemeProvider, AuthProvider
└── types/                 Shared TypeScript types matching backend shapes
```

### Key architectural decisions

**Token refresh queue** — `api-client.ts` queues all concurrent 401 responses while a single refresh call is in flight, preventing duplicate refresh attempts. Standard SaaS pattern.

**Three-layer data flow** — Services (pure Axios calls) → Hooks (TanStack Query caching/loading) → Components (consume hooks, render UI). Components never call `axios` directly.

**Route groups** — `(public)`, `(auth)`, `(dashboard)`, `(admin)` cleanly separate page layouts and guards without polluting the URL.

**Zustand for client state, TanStack Query for server state** — user session lives in Zustand (persisted to localStorage). API data lives in Query (cached, stale-while-revalidate).

**AuthGuard + GuestGuard** — role-aware guards wrap every protected page. Admin routes check `roles={["admin", "staff"]}`.

---

## Running tests

```bash
npm run test
```

---

## Project structure summary

```
saas_frontend/
├── src/
│   ├── app/            All pages (19 pages across 4 route groups)
│   ├── components/     UI + layout components
│   ├── hooks/          All TanStack Query hooks
│   ├── lib/            API client, utils, validations
│   ├── providers/      App providers
│   ├── services/       API service functions
│   ├── store/          Zustand stores
│   ├── tests/          Vitest tests
│   └── types/          TypeScript types
├── Dockerfile
├── docker-compose.yml
├── next.config.mjs
├── tailwind.config.js
├── package.json
└── .env.example
```
