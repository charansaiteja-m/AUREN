# AUREN

AUREN is a clothing storefront with a Node.js server and a Supabase database. The supplied catalogue contains 132 styles and 660 variants. Shoppers can filter by department, product type, size and colour, save favourites, and place a simulated order that updates stock.

**Project category:** Full Stack Web-Based Project

## Problem statement

A fashion storefront needs a unified product catalogue, authenticated checkout and consistent inventory management rather than disconnected static pages.

## Objectives and project features

Responsive shopping interface, product and variant filters, registration, login, favourites, shopping bag, order history, simulated checkout and stock management. Authorized administrators can add products and update inventory and order status.

## Technology stack and architecture

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS and JavaScript |
| Backend | Node.js 22.13+, native HTTP server |
| Online database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Data access | Supabase REST and PostgreSQL RPC |
| Testing | Node.js test runner |

```mermaid
flowchart LR
 B[Browser] --> N[Node.js server]
 N -->|Assets and public config| B
 B --> A[Supabase Auth]
 B --> R[Supabase REST and RPC]
 R --> P[(PostgreSQL)]
 A --> P
```

### Frontend architecture
The `public/` directory contains the storefront and assets. The browser handles navigation, filtering and shopping interactions.

### Backend architecture
`server.mjs` serves the frontend and public configuration. Supabase provides the online application API and transactional business logic. Checkout validation and inventory updates execute in PostgreSQL, not a custom Node API proxy.

## Supabase integration and database schema

| Table | Purpose |
|---|---|
| `hm_products` | Product ID, name, category, price, description, product type |
| `hm_variants` | Product FK, colour, size, stock and image |
| `hm_orders` | Buyer UUID, items, total, status, timestamp and retry key |
| `auth.users` | Supabase-managed account identities |
| `hm_private.admins` | Authorized admin identities |

[Database schema](supabase/schema.sql) defines constraints and row-level security. Checkout locks stock, validates quantities, calculates totals and creates an order atomically. Browser storage is used for favourites and bags, not as a replacement for the database.

## Authentication and authorization

Supabase manages email/password authentication and sessions. Guests can browse but checkout requires an account. RLS restricts order access to the buyer or administrator. Admin-only policies restrict inventory and order updates. Enable email verification for production rather than relying on the classroom demo configuration.

## API endpoints and documentation

| Method/interface | Purpose |
|---|---|
| GET `/` | Storefront |
| GET `/config.json` | Public database configuration |
| Supabase Auth | Registration, login and sessions |
| Supabase REST | Read catalogue/orders and authorized writes |
| RPC `hm_checkout(bag, retry_key)` | Checkout |
| RPC `hm_is_admin()` | Admin authorization |
| RPC `hm_add_product(item)` | Product and variant creation |

General product/order deletion is not exposed. Checkout is simulated, not a real payment service.

## AI integration

Not applicable — full-stack web project.

## Project folder structure

```text
AUREN/
├── public/
├── supabase/
│   ├── schema.sql
│   ├── seed.sql
│   ├── catalogue.sql
│   └── admin.sql
├── tests/auth.test.mjs
├── server.mjs
├── package.json
├── START_AUREN.bat
└── README.md
```

## Installation and environment variables

Follow the Run locally instructions below. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in local `.env`. Optional `PORT` overrides 4176. Never commit credentials or service-role keys.

## Application screenshots

Suggested evaluation captures: storefront, filters, registration/login, checkout, order history and Supabase tables. Actual screenshots have not been added in this documentation revision.

## Deployment details

Source is hosted on GitHub. The server binds to localhost; public hosting requires separate deployment configuration. Live Supabase connectivity and account functionality must be verified using the configured project.

## Future enhancements

Production hosting, verified emails, payment integration, order tracking, inventory analytics and additional integration tests.

## References and documentation

- [Node.js](https://nodejs.org/docs/latest/api/)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase REST](https://supabase.com/docs/guides/api)
- [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [PostgreSQL](https://www.postgresql.org/docs/)

## Run locally

You need Node.js **22.13 or newer** and a Supabase project. Run the commands from the folder containing `package.json`.

1. For a fresh Supabase project, run [schema.sql](supabase/schema.sql), [seed.sql](supabase/seed.sql) and [catalogue.sql](supabase/catalogue.sql), in that order, in the SQL Editor. An existing AUREN database can be reused as configured.
2. For the demo's immediate sign-in flow, enable email/password signups and turn off **Confirm email** in the project's Auth settings. This allows shoppers to register without proving ownership of an email address.
3. Create a local `.env` file beside `package.json` with your project URL and **publishable** key. The storefront exposes this key to the browser through `/config.json`. Keep service-role and secret keys out of this file.

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

4. Run `npm start` and open [the local storefront](http://127.0.0.1:4176/). On Windows, double-click `START_AUREN.bat` to start the server and open the browser. Keep the terminal running.

## Try a checkout

On a freshly seeded database, open the **Rib-knit jumper**, choose **Ivory / M**, and add it to your bag. Sign in or create an account, complete the simulated checkout, then reopen the item. That variant starts with one unit and should now show as sold out. The database records the order and stock change together.

## Accounts and data

- Guests can browse and fill a bag. Account creation takes a name, phone number, email and password. Returning shoppers sign in with email and password. Supabase Auth manages credentials and sessions.
- Favourites and bags use browser storage. Supabase stores products, variants and orders in `hm_products`, `hm_variants` and `hm_orders`. Shoppers can read their own orders.
- For admin access, independently verify the intended owner, get their account UUID from **Authentication → Users**, and use [admin.sql](supabase/admin.sql). Anyone running multiple storefronts against the same project shares its inventory and orders.

## Test the account flow

Run `node --test tests/auth.test.mjs` from the repository root. The tests use mocked Supabase responses for registration, password sign-in and error handling.
