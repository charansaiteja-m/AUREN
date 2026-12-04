# AUREN

AUREN is a clothing storefront with a Node.js server and a Supabase database. The supplied catalogue contains 132 styles and 660 variants. Shoppers can filter by department, product type, size and colour, save favourites, and place a simulated order that updates stock.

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
