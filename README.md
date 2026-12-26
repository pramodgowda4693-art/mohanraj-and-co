# Mohanraj & Co.

This is a self-hosted Next.js App Router site. It uses TypeScript, React, locally served variable fonts, Lucide icons, CSS motion and a SQLite database on persistent disk. Its visual system is custom. It does not require WordPress or an Astra installation.

## Run locally

Use Node 24 LTS with node:sqlite enabled or the tested Node 26.14.0. Run all commands in the project directory. On Windows use npm.cmd in PowerShell if script execution is restricted.

1. Install the locked dependencies with `npm ci` on a new machine.
2. Copy `.env.example` to `.env.local` only if no local file exists. Use the owner's initial admin email from the private brief for ADMIN_EMAIL. It is already configured in this workspace.
3. Run `npm run admin` in a terminal to set a private password of 16–160 characters. The command writes a salted scrypt verifier to the local environment file. No password is shipped. Restart the server after setting or changing credentials. Admin sign-in fails closed while the verifier is blank.
4. Run `npm run build` then `npm start -- -H 127.0.0.1`. Open [the local site](http://localhost:3000/) using localhost to match APP_ORIGIN. During development use `npm run dev`. Stop the production server before rebuilding in the same directory.
5. Read [the dashboard guide](ADMIN_GUIDE.md), [brand standards](BRAND_GUIDELINES.md), [source notes](RESEARCH.md) and [QA report](TEST_RESULTS.md).

## Architecture

- The optional catch-all in app renders the public route catalogue, breadcrumbs, JSON-LD and page metadata on the server. Public queries exclude unpublished entries. The service discovery list has plain links for script-free browsing.
- lib/main.ts and lib/other.ts hold the confirmed catalogue. lib/services.ts contains the initial settings, references and future services. lib/articles.ts and lib/drafts.ts hold the publication queue. Database overrides replace individual entries by slug. Code changes to seed entries do not overwrite saved edits.
- The forms and finders use explicit actions. A callback transfers the selected service and answer summary to an editable form in the same page. The server validates submissions, applies request limits and confirms a committed row before returning a reference. Email is optional.
- Public assets are ready to use. scripts/assets.mjs uses the original PNG and the two private working photographs in work/ to regenerate optimised derivatives. The website build does not depend on these working images. Keep them private. The supplied PDFs, chat photos, video and private brief are outside public/.
- The runtime loads migrations/001-initial.sql on first database use. It checks PRAGMA user_version and creates the tables inside an immediate transaction. Future migrations must increment the version and be applied in sequence. Never overwrite an existing database with a test copy.

## Deploy on Netlify

For Netlify, connect main and keep the included netlify.toml. Use Node 24 for build and Functions. The Netlify build selects site-wide Netlify Blobs instead of a local file. No DB_PATH is required. The default allowed browser origin is the production URL from the build. If necessary set APP_ORIGIN to the exact public HTTPS origin without a trailing slash. Set ADMIN_EMAIL and ADMIN_HASH as private Functions variables and redeploy to enable admin access. Never commit these values. Local records do not migrate automatically.

This low-volume configuration uses a single private records-v1 snapshot in the mr-private store with conditional writes. Concurrent edits may require retrying. Restrict access to deployments and do not run untrusted previews against the production store. Plan backups and migrate to a managed transactional database as traffic or record counts grow. Public pages fall back to the bundled catalogue on storage errors. Check Functions logs if saved content is missing. Run node tests/blobs.mjs after building locally to exercise the emulator.

## Deploy to a single persistent server

Use a supported Node host with durable local disk and a single application instance. An ephemeral filesystem, multiple independent replicas or a static-only host would lose or fragment data. For horizontal scaling, move the persistence layer, rate limits and sessions to a shared transactional database first.

1. Deploy only app/, lib/, public/, migrations/, the package files, tsconfig.json, global.d.ts and next.config.mjs. Include scripts/admin.mjs only where credentials are provisioned. Use a clean directory for each release. Keep private originals, QA output, .env files, source notes, private brief, SQLite and exports outside any public web root.
2. Provision an unprivileged service account. Set DB_PATH to an absolute path such as `/var/lib/mohanraj/site.sqlite` in an owner-only directory on encrypted persistent storage. The process needs permission to create WAL and SHM files. Take encrypted scheduled backups with the SQLite backup API or a coordinated offline snapshot and test restoration. Confirm retention and deletion procedures with the owner.
3. Store ADMIN_EMAIL and ADMIN_HASH in server secrets. Use the verifier created locally by `npm run admin` over a private channel. Set APP_ORIGIN to `https://mohanrajandco.com` with no trailing slash. Enforce HTTPS and redirect alternate hostnames at the reverse proxy. Limit the request body to 60 KB, forward the original Host header and never cache private pages or API responses. Block direct external access to the Node port.
4. Have the trusted edge overwrite X-Real-IP with the actual client IP, removing client-supplied values. Only then enable TRUST_PROXY=1. With the default 0 all requests share a process-wide database bucket. The form allows 12 attempts per 10 minutes and sign-in allows 6 per 15 minutes per bucket. Add edge abuse protection and monitor availability.
5. Run `npm ci`, `npm run build` and `npm start -- -H 127.0.0.1` under a supervised process with automatic restart. Ensure migrations/ is in its working directory. Test the exact public origin, TLS, cookie flags, callbacks, consent, admin access and a backup restore on a private staging instance before exposing traffic. To roll back, restore the previous build with a compatible database. Do not roll back customer records casually.
6. Optional notifications use Resend via its HTTPS API. Supply RESEND_API_KEY, an approved NOTIFY_FROM sender and a private NOTIFY_TO inbox. Delivery is unconfigured here. Check a controlled staging enquiry and the provider log before relying on alerts. The email includes only the reference and dashboard URL. Failure leaves the stored enquiry available.
7. Confirm that all professional claims, fee wording, locality, legal pages, privacy retention, imagery and public drafts have owner approval. If operating as a CA practice, obtain a current ICAI review of the firm name, advertising, consultation calls to action and website content before release. The free initial offer is intentionally disabled pending approval. Confirm the current local authority for each municipal request. No external publication or DNS change is part of this build.

## Search and measurement

After owner-approved deployment verify the domain property in Google Search Console with the owner's chosen verification method. Submit `https://mohanrajandco.com/sitemap.xml`, inspect the home page, DSC page and one article, and monitor indexing and mobile Core Web Vitals. The sitemap updates from published entries. Check /robots.txt and canonical URLs after host redirects. Never submit admin URLs.

Optional counts are off by default. The visitor can opt in at /cookies/. The event endpoint accepts only six defined event names. The dashboard aggregates daily counts. No external analytics script, visitor cookie, form content or answer values are sent. Measure real interaction latency and field performance separately after launch.

## Repeat QA

Build once. Start `node tests/server.mjs` in a separate terminal on an isolated test machine. It binds to loopback port 3127 with disposable credentials, an empty notification key and a dedicated database under qa-output/. Never point this test suite at live data. It creates and deletes dummy enquiries, tests publication and edits statuses. In another terminal run `npm test`, `node tests/edges.mjs`, `node tests/screens.mjs` and `node tests/inspect.mjs`. These use installed Chrome. Stop the QA server and clear its disposable credentials and test database afterwards.
