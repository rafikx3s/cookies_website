# Crave Cookies

## Local development

Run `npm install` and `npm run dev`. Open the URL printed by Vite.
The owner dashboard is available at `/admin` and from the storefront footer.

On first start, the server prints a randomly generated owner password once.
To generate a new password, run `npm run admin:password` and save the printed password securely.
Changing the password invalidates existing owner sessions.

## Catalog management

The dashboard manages cookies, dough ingredients, chocolates and toppings.
Changes are saved to `.data/catalog.json` and appear when the storefront is reloaded.
The initial menu comes from `data/catalog-seed.json` when no saved catalog exists.
Owner password hashes are stored in `.data/owner.json`. Keep the `.data` directory private and back it up.

## Production

Run `npm run build`, then `npm start`. The default address is `http://127.0.0.1:4173`.
Set `PORT` and `HOST` to change the listening address.
For an HTTPS deployment, terminate TLS at a trusted reverse proxy and set `CRAVE_SECURE_COOKIE=1`.
Use a persistent private disk for `.data` and run a single server instance, since sessions and catalog writes are managed by that process.

## Vercel deployment

The Vercel deployment uses Node.js Functions for the API and a **private Vercel Blob store** for the catalog, orders, sessions and request limits. The storefront and admin page use the same API paths as local development. No external login service is required.

1. In the Vercel project, open **Storage**, create a Blob store with **Private** access and connect it to the project. Ensure its `BLOB_READ_WRITE_TOKEN` is available to the deployment. Keep the token private.
2. On a trusted computer, run `npm run vercel:credentials`. Save the generated owner password in a password manager. Add the two generated variables, `CRAVE_OWNER_PASSWORD_HASH` and `CRAVE_SESSION_SECRET`, to the Vercel project's server-side Environment Variables. Do not put them in Git or prefix them with `VITE_`.
3. Deploy with the Vite preset. The included configuration builds `dist` and routes `/admin` to the app. Open `/admin` over HTTPS and sign in with the generated password.
4. Configure Production and Preview separately. Use separate private stores and secrets so preview deployments cannot alter production data. Changes to environment variables require a new deployment.

To choose a new owner password, run `npm run vercel:password` in an interactive terminal. Enter and confirm it when prompted. Copy the generated value after `CRAVE_OWNER_PASSWORD_HASH=` into that Vercel environment variable and redeploy. Keep the existing session secret unless you intend to rotate it.

The initial catalog comes from `data/catalog-seed.json`. To transfer an existing local catalog and orders, back up `.data` first. After the local server has completed any catalog migrations, set `BLOB_READ_WRITE_TOKEN` securely in your local environment for the intended private store and run `npm run vercel:import -- --confirm-production-import`. The importer refuses to overwrite existing records. If one record imports and a later one fails, inspect the destination before retrying. The local owner password is not imported.

### Security

The server verifies the owner password using scrypt and a constant-time comparison. Sessions use random tokens in secure, HTTP-only, same-site cookies, with private server-side records and an eight-hour expiry. Logout revokes the session. Rotating either security variable invalidates existing sessions. Mutating requests require a same-origin HTTPS request with JSON. Login and order attempts are limited across instances using private storage. Prices are calculated on the server. Conditional writes protect against concurrent updates.

For additional protection, configure Vercel Firewall rate limits for the login and order endpoints if available on your plan. Store secrets as sensitive environment variables and restrict project access. Blob storage is suitable for this small catalog and order volume. The orders are stored as one JSON record, so move to a transactional database if order volume grows. Review retention and backups for customer names, phone numbers and addresses.

The server-side checks validate access and order data. They do not verify a customer's identity or criminal history. Any real-world background screening requires an appropriate lawful process and consent.

### Verification

Run `npm test` for API tests and `npm run build` for the storefront build. The tests use an in-memory store. A live Vercel deployment and connected private Blob store are needed to verify the actual storage integration.

### Desktop order alerts

Sign in to the admin page on the owner's PC, select **Enable alerts**, and allow browser notifications. Use **Test alert** to check the browser and operating system settings. Keep the signed-in admin page open. It checks for new orders about every 30 seconds while visible and every 60 seconds while in the background, subject to browser throttling. Alerts contain no customer details and open the Orders section when clicked. Alerts stop when the page is closed or the session expires.
