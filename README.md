# CRAVELY

A Pakistani multi-restaurant food ordering marketplace: React + Vite frontend, Express + Prisma + PostgreSQL backend, real cart, checkout, orders, reviews, role-based dashboards and a procedural 3D burger hero.

- **Frontend:** React 19, Vite, React Router, plain CSS design system, GSAP + React Three Fiber for the 3D hero
- **Backend:** Node.js, Express 5, Prisma 6, PostgreSQL, JWT auth, Zod validation, bcrypt
- **Live frontend:** https://cravely-nine.vercel.app

---

## 1. Repository layout

```
backend/
  prisma/
    schema.prisma            # full marketplace schema (money = DECIMAL)
    migrations/              # init + additive marketplace expansion
    seed.js                  # seeds CRAVELY Kitchen menu (idempotent)
  src/
    app.js                   # express app: helmet, cors, rate limit, routes
    server.js                # bootstrap + graceful shutdown
    config/env.js            # env parsing + production guards
    lib/prisma.js            # single PrismaClient
    middleware/              # auth, validation, rate limits, error handler
    services/                # business logic (auth, cart, order, owner, admin…)
    controllers/             # thin HTTP layer
    routes/                  # REST routers
    validators/schemas.js    # all Zod schemas
    utils/                   # API errors, JWT, money serialisers, access control
  scripts/api-smoke.mjs      # end-to-end API smoke test

frontend/
  src/
    App.jsx                  # routes + layout
    lib/api.js               # fetch client with bearer token + typed errors
    context/                 # AuthContext, CartContext (guest cart merge)
    components/              # nav, footer, cart drawer, 3D hero, UI primitives
    pages/                   # home, restaurants, detail, checkout, account, dashboards
    styles/marketplace.css   # design system (keeps the original black/orange identity)
```

## 2. Local setup

### Backend

```bash
cd backend
npm install
cp .env.example .env        # then set DATABASE_URL + JWT_SECRET
npx prisma generate
npx prisma migrate deploy   # applies ALL migrations, never resets data
npm run seed                # optional CRAVELY Kitchen menu seed (idempotent)
npm run dev                 # http://localhost:5000
```

`.env` keys:

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | API port (default 5000) |
| `CORS_ORIGINS` | comma-separated allowed browser origins |
| `JWT_SECRET` | HS256 signing secret (32+ chars in production) |
| `JWT_EXPIRES_IN` | token lifetime (default `7d`) |
| `PLATFORM_COMMISSION_PERCENT` | shown in payment metadata |

### Frontend

```bash
cd frontend
npm install
npm run dev                 # http://127.0.0.1:5173
```

In development Vite proxies `/api` to `http://127.0.0.1:5000`, so no CORS setup is needed. For a different API port:

```bash
VITE_PROXY_TARGET=http://127.0.0.1:5055 npm run dev
```

## 3. Migrations — important

The initial schema created `User.role`/`Order.status` as text and stored `MenuItem.category`,
`Order.createdAt` and `Order.totalAmount`. The new migration
`20261203120000_marketplace_expansion`:

- converts `role` and `status` to PostgreSQL enums **preserving values**
- copies `MenuItem.category` into `MenuCategory` rows and `categoryId` before dropping the old column
- copies `Order.totalAmount` into `subtotal`/`total` and `createdAt` into `placedAt`
- backfills `Restaurant.slug` and `Order.orderNumber` from existing data
- marks already-active restaurants as approved so they stay visible

It never truncates or deletes rows. Apply to production with:

```bash
npx prisma migrate deploy
```

Do **not** run `prisma migrate reset` on a database that holds real data.

## 4. Demo accounts (CRAVELY Kitchen)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `umer.waseem15483@gmail.com` | `umer12@34` |
| Owner (CRAVELY Kitchen) | `owner@cravely.pk` | `Owner@12345` |
| Customer | `customer@cravely.pk` | `Customer@12345` |

Change or delete these before a public launch. To rotate any password from the backend folder:

```bash
node scripts/set-password.js umer.waseem15483@gmail.com
```

The script generates a strong password and prints it once.

## 5. API surface

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Profile | `PATCH /api/users/me`, `PATCH /api/users/me/password`, address CRUD under `/api/users/me/addresses` |
| Restaurants | `GET /api/restaurants` (search, city, category, rating, fee, price, sort, page), `/cities`, `/categories`, `/search`, `/:idOrSlug`, `/:idOrSlug/menu`, `/:idOrSlug/reviews` |
| Menu | `GET /api/menu-items/:id` |
| Cart | `GET/POST/PATCH/DELETE /api/cart…`, `POST /api/cart/merge` |
| Orders | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/cancel`, `PATCH /api/orders/:id/status`, `GET /api/orders/meta/payment-methods`, `POST /api/orders/meta/validate-coupon` |
| Reviews | `POST /api/restaurants/:id/reviews`, `DELETE /api/reviews/:id` |
| Favourites | `GET /api/favorites`, `POST /api/favorites/toggle`, `DELETE /api/favorites/:id` |
| Owner | `/api/owner/context`, `/stats`, `/restaurants/:id`, `/restaurants/:id/categories`, `/categories/:id`, `/restaurants/:id/menu`, `/menu/:itemId`, `/orders`, `/orders/:id/status` |
| Admin | `/api/admin/stats`, `/users`, `/restaurants`, `/orders`, `/reviews`, `/coupons`, `/settings` |

Every write is validated with Zod, authorised on the **server** (role + ownership), and priced
from the database — the client can never send a price or total.

## 6. Business rules implemented

- **Cart:** one restaurant at a time, required add-on groups enforced, quantity 1–30, live prices.
- **Checkout:** server recomputes subtotal, delivery fee (standard/express/pickup), coupon discount and total inside a transaction; cart clears only when the order succeeds.
- **Orders:** state machine `PENDING → CONFIRMED → PREPARING → READY → OUT_FOR_DELIVERY → DELIVERED`; cancellation only before preparation; every change writes `OrderStatusHistory` + a notification.
- **Payments:** cash on delivery only. Card/JazzCash/Easypaisa are stored as schema-ready enums but the API **refuses** them with a clear message until real provider credentials exist — no fake successes.
- **Reviews:** require a delivered order at that restaurant; duplicates blocked; restaurant rating is recomputed from visible reviews.
- **Ownership:** restaurant owners can only read/edit their own restaurant, menu and orders (verified server-side); admins bypass by role.

## 7. Testing

```bash
cd backend
npm run dev            # API on :5000
node scripts/api-smoke.mjs
```

The smoke test covers public browsing for CRAVELY Kitchen, auth (incl. wrong password +
validation), cart pricing with add-ons, checkout totals, invalid coupon rejection, payment
refusal, owner order transitions, reviews, favourites, admin stats and CORS.
Pass `API_URL` to point at another instance.

## 8. Deployment

The frontend deploy does **not** deploy the backend or database.

### 8.1 PostgreSQL

Use a managed Postgres (Neon, Supabase, Railway, Render). Copy its connection string with
`?sslmode=require`.

### 8.2 Backend (Render / Railway / Fly — any long-running Node host)

1. Root directory: `backend`
2. Build: `npm install && npx prisma generate`
3. Start: `npx prisma migrate deploy && npm start`
4. Environment:
   ```
   NODE_ENV=production
   PORT=<host provided>
   HOST=0.0.0.0
   TRUST_PROXY=1
   DATABASE_URL=postgresql://…?sslmode=require
   JWT_SECRET=<openssl rand -hex 32>
   CORS_ORIGINS=https://cravely-nine.vercel.app,https://your-domain.pk
   ```
5. Health check: `GET /api/health`
6. Seed once (optional): `npm run seed`

### 8.3 Frontend (Vercel)

1. Root directory: `frontend`
2. Build: `npm run build`, output `dist`
3. Environment: `VITE_API_URL=https://<backend-host>` (no trailing slash)
4. Redeploy — Vite env vars are baked in at build time, so changing the variable alone does nothing until a new build runs.
5. Add the Vercel domain to `CORS_ORIGINS` on the backend. Only exact origins listed in
   `CORS_ORIGINS` are accepted. Preview deployments need their own origin added explicitly.

### 8.4 Post-deploy checklist

- `GET /api/health` returns 200
- home page shows CRAVELY Kitchen (not "No restaurants available")
- register → add to cart → checkout → order appears in PostgreSQL
- owner account sees only its own orders; admin account sees platform stats
- browser console has no CORS or 401 loops

## 9. Security notes

- Passwords hashed with bcrypt (cost 12); hashes are never serialised.
- JWT bearer tokens are stored in `localStorage`; all private endpoints verify the user and
  re-check `isActive` on every request. For a stricter XSS posture, move to httpOnly cookies at
  the cost of cross-site cookie configuration.
- `helmet` (including CSP), strict CORS allow-list, `express-rate-limit` (300 req/min global,
  25/15min on auth, 5/15min on contact, 20/min on chat), Zod validation, centralised error
  handling and generic 5xx messages. Server error details are not returned to clients.
- The API binds to `127.0.0.1` in development and `0.0.0.0` in production. `TRUST_PROXY`
  controls how many reverse-proxy hops are trusted.
- Admin accounts cannot be modified through the admin users endpoint, and settings only
  accept known fields.
- Secrets live only in environment variables (`.env` is git-ignored); never commit them.

## 10. Known limitations

- No live GPS tracking — status updates come from the restaurant, which the UI states honestly.
- Online payments are intentionally disabled until merchant credentials exist.
- Image uploads use URLs; there is no S3/R2 upload endpoint yet.
- Dashboards cover the flows in this brief; refunds and payout settlement are schema-only.
