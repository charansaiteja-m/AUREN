# AUREN with Supabase

## Redesigned edition
Black storefront, edge-to-edge portrait tiles, standalone product and cart views, separate multi-select filter drawer, search overlay, and local favourites. The existing 132-style catalogue, 660 variants, auth and checkout remain intact.

## Run on Windows
1. Extract the entire ZIP. Open PowerShell in the folder containing package.json.
2. With Node.js 22.13 or newer, double-click `START_AUREN.bat` (or run `npm start` in the project directory).
3. Open http://127.0.0.1:4176. Create an account, confirm your email if prompted, then sign in. Keep the terminal open while shopping.

Create a local `.env` beside `package.json` and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or copy the local `.env` from your existing AUREN installation). Do not commit `.env`. The storefront needs internet access. Node serves the storefront; Supabase stores the accounts, catalogue, inventory and orders.

## Customer accounts
Browse and fill the shopping bag as a guest. Choose Sign in, then Create an account for the registration page. Name and phone are saved as contact details in Supabase Auth user metadata. Phone verification is not used. With Confirm email switched off in Supabase Auth, registration signs the shopper in immediately.

## Admin access
The project owner assigns admin access to the intended account UUID in the Supabase SQL Editor after verifying the account independently. Use supabase/admin.sql. An email address entered at registration does not grant admin access.

## Browse your database
Open your project in the Supabase dashboard, then Table Editor. The public schema contains hm_products, hm_variants and hm_orders. User accounts appear under Authentication → Users. Shopper permissions restrict order history to the signed-in buyer.

## Demo
Buy the last ivory medium knit. Reopen the item to see the medium sold out while other sizes stay available. The checkout function records the sale and reduces stock in one transaction. Repeating the same checkout request returns the original order.

## SQL files
The database is already initialized. For a fresh project run supabase/schema.sql once, then supabase/seed.sql and supabase/catalogue.sql. Configure the new project URL and publishable key in .env and restart the server. To customize the signup confirmation destination in Supabase, add http://127.0.0.1:4176 to Authentication → URL Configuration → Redirect URLs.

Payments are simulated.

## Database compatibility
The existing department (`category`), `product_type`, `price`, `colour`, `size`, and `stock` columns already supply the new filters. No destructive migrations or reseeding are necessary. Existing product images are reused; no fictional discounts or unavailable departments are shown. Favourites are stored in this browser, not in Supabase.

## Separate AUREN edition
AUREN uses port 4176; the previous H&M and Urban Loom editions remain at 4173 and 4175. No database schema or catalogue data changes were made. All three storefronts share the same Supabase project, so orders and stock changes are shared. Browser sessions, favourites and guest bags are separate by origin and storage namespace. Add the new origin to Supabase Auth redirect URLs if email confirmation is enabled; keep the previous origins.

## Monogram-only branding
Header, footer and account pages display the gold A symbol without the adjacent wordmark. AUREN remains in text labels and browser titles. Port 4176 and database settings are unchanged.

## Email confirmation and login recovery
Keep email confirmation enabled. In Supabase **Authentication → URL Configuration**, add `http://127.0.0.1:4176` and `http://localhost:4176` to Redirect URLs, retaining the other storefront URLs. If you use Codespaces, add its exact forwarded HTTPS origin as well. The app requests the current origin; the default confirmation template must use the Supabase confirmation link (`{{ .ConfirmationURL }}`). Do not point the link directly at the storefront without verification. Run AUREN before opening the newest email link. Confirmation now validates and stores the returned session, signs you in, and removes tokens from the address bar. Use the Sign in page to resend confirmation or request a password reset. Do not reuse an expired or previously consumed link. If a link opens a different storefront, correct the redirect allowlist and request a new link. If your email is already confirmed and password authentication still fails, use Forgot password. No accounts, orders, catalogue, or RLS policies are changed.
