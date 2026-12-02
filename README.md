# AUREN with Supabase

## Redesigned edition
Black storefront, edge-to-edge portrait tiles, standalone product and cart views, separate multi-select filter drawer, search overlay, and local favourites. The existing 132-style catalogue, 660 variants, auth and checkout remain intact.

## Run on Windows
1. Extract the entire ZIP. Open PowerShell in the folder containing package.json.
2. With Node.js 22.13 or newer, double-click `START_AUREN.bat` (or run `npm start` in the project directory).
3. Open http://127.0.0.1:4176. Create an account and start shopping immediately, or sign in with your existing email and password. Keep the terminal open while shopping.

Create a local `.env` beside `package.json` and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or copy the local `.env` from your existing AUREN installation). Do not commit `.env`. The storefront needs internet access. Node serves the storefront; Supabase stores the accounts, catalogue, inventory and orders.

## Customer accounts
Browse and fill the shopping bag as a guest. Choose Sign in, then Create an account for the registration page. Name and phone are saved as contact details in Supabase Auth user metadata. Phone verification is not used. Registration signs the shopper in immediately. Supabase Auth stores hashed passwords and handles sessions. Email ownership and phone ownership are not verified.

## Admin access
The project owner assigns admin access to the intended account UUID in the Supabase SQL Editor after verifying the account independently. Use supabase/admin.sql. An email address entered at registration does not grant admin access.

## Browse your database
Open your project in the Supabase dashboard, then Table Editor. The public schema contains hm_products, hm_variants and hm_orders. User accounts appear under Authentication → Users. Shopper permissions restrict order history to the signed-in buyer.

## Demo
Buy the last ivory medium knit. Reopen the item to see the medium sold out while other sizes stay available. The checkout function records the sale and reduces stock in one transaction. Repeating the same checkout request returns the original order.

## SQL files
The database is already initialized. For a fresh project run supabase/schema.sql once, then supabase/seed.sql and supabase/catalogue.sql. Configure the new project URL and publishable key in .env and restart the server. In Authentication → Sign In / Providers → User Signups, keep Allow new users to sign up ON and Confirm email OFF.

Payments are simulated.

## Database compatibility
The existing department (`category`), `product_type`, `price`, `colour`, `size`, and `stock` columns already supply the new filters. No destructive migrations or reseeding are necessary. Existing product images are reused; no fictional discounts or unavailable departments are shown. Favourites are stored in this browser, not in Supabase.

## Separate AUREN edition
AUREN uses port 4176; the previous H&M and Urban Loom editions remain at 4173 and 4175. No database schema or catalogue data changes were made. All three storefronts share the same Supabase project, so orders and stock changes are shared. Browser sessions, favourites and guest bags are separate by origin and storage namespace.

## Monogram-only branding
Header, footer and account pages display the gold A symbol without the adjacent wordmark. AUREN remains in text labels and browser titles. Port 4176 and database settings are unchanged.

## Simple account flow
Create an account using name, phone, email and password. Sign in with email and password. No confirmation messages, resend links, email OTP or password-reset email flow are part of the storefront. Existing confirmed accounts remain usable. If an older account is inactive or a password is forgotten, contact the project administrator; do not manually store plaintext passwords. The project owner independently verifies any account before assigning admin permissions. Email ownership is unverified for new registrations, so do not trust email addresses as proof of identity.

## Authentication tests
Run `node --test tests/auth.test.mjs` from the project directory. Tests mock Supabase responses for signup, sign-in and failures.
