# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (bcryptjs + jsonwebtoken)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (Node.js backend)
│   └── marketplace/        # React + Vite frontend (marketplace website)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Architecture

### Marketplace Hub

Full-stack marketplace platform with:

**Frontend** (artifacts/marketplace):
- Home page with hero, categories, featured products
- Product listing and detail pages
- Shopping cart with coupon validation
- Checkout with payment selection
- Buyer dashboard (orders)
- Vendor dashboard (manage products, coupons)
- Admin panel (manage orders, vendors, categories)
- Notifications
- Support tickets

**Backend** (artifacts/api-server):
Routes at `/api/*`:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login, returns JWT
- `GET/PUT /api/auth/profile` - User profile
- `GET/POST /api/products` - List/create products
- `GET/PUT/DELETE /api/products/:slug` - Product CRUD
- `GET/POST /api/categories` - Categories
- `GET /api/vendors` - List approved vendors
- `POST /api/vendors/register` - Register as vendor
- `PATCH /api/vendors/:id/approve` - Admin approve vendor
- `GET/POST /api/orders` - User orders
- `GET /api/orders/all` - Admin all orders
- `PATCH /api/orders/:id/status` - Update order status
- `POST /api/payments/create` - Create payment (razorpay/cashfree/cod)
- `POST /api/payments/verify` - Verify payment
- `GET /api/payments/logs` - Payment history
- `GET/POST /api/coupons` - Coupon management
- `POST /api/coupons/validate` - Validate coupon
- `GET/PATCH /api/notifications` - Notifications
- `GET/POST /api/support/tickets` - Support tickets
- `GET/POST /api/support/tickets/:id/messages` - Ticket messages

## Database Schema

Tables: users, profiles, user_roles, vendors, categories, products, reviews, orders, order_items, coupons, payment_gateway_config, payment_logs, notifications, support_tickets, support_ticket_messages

Roles: buyer, vendor, admin

## Test Accounts

- Admin: admin@test.com / admin123
- Vendor: vendor2@test.com / vendor123

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes in `src/routes/`, middleware in `src/middleware/`.

- Entry: `src/index.ts` — reads PORT, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON parsing, routes at /api
- Auth: JWT-based, middleware in `src/middleware/auth.ts`

### `artifacts/marketplace` (`@workspace/marketplace`)

React + Vite frontend.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- `src/schema/index.ts` — All table definitions with relations
- `drizzle.config.ts` — Drizzle Kit config

Push schema: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and Orval config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
