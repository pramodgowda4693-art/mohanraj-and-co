# Production verification

Tested on Windows with Node 26.14.0, Next.js 16.5.3, Playwright with installed Chrome, and Lighthouse 13.9.1. All form and administrator testing used an isolated loopback instance with throwaway credentials and a separate SQLite database. The test database and temporary credentials were removed afterwards. No customer messages were sent.

## Final results

|Check|Observed result|
|---|---|
|Production compile and TypeScript|Passed with npm run build and tsc --noEmit|
|Public routes|25 returned HTTP 200 with one H1, unique page titles and descriptions, matching canonicals, JSON-LD and Open Graph images|
|Responsive layout|275 page and width combinations passed. Tested 320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels|
|Internal navigation|All 25 distinct public page paths discovered. Tested site links against sitemap paths, drawer links, touch interaction, menu focus and Escape|
|Interactive content|16 guided paths, 41 FAQ and scenario toggles, service index accordions, edit, restart, print layout, download text, callback transfer, search, empty state and topic selection passed|
|WhatsApp|114 link instances checked for destination and prepared text, including article shares to the WhatsApp recipient chooser. No actual sending tested|
|Consultations|19 forms exercised with inline validation and successful committed references. Tested local and +91 phone formats, error and retry state, sensitive input patterns, honeypot, duplicates and throttling|
|Access control|Unauthenticated private operations rejected. Wrong password, cross-origin request and logged-out session rejected|
|Dashboard|Sign-in, storage, status changes, follow-up date, note persistence, reload, CSV formula escaping, draft publication, unpublishing, deletion confirmation and sign-out passed|
|Resilience|Checked homepage with JavaScript off, missing architectural image and throttled connection. Confirmed first-visit animation, session skip and landscape layout|
|Browser diagnostics|No page errors or console errors in the final 25-page automation run|
|Clean preview|Home, DSC, admin, robots and sitemap responded on localhost. Clean database had zero enquiries|

## Visual review

Inspected homepage screenshots, the service directory and the mobile finder, DSC introduction, consultation form, comparison table and knowledge listing. Revised desktop headline wrapping, compact button labels and alignment, image cropping, logo compression and narrow comparison rows. The main mobile image now uses a 36 KB AVIF. The form validation module loads on interaction.

## Mobile homepage lab measurement

The first run gave 83 performance with 4.1 s LCP. After image and code-loading changes the final local run gave **99 performance, 100 accessibility, 100 best practices and 100 SEO**. Largest contentful paint measured 1.74 s, cumulative layout shift 0 and total blocking time 90 ms. See qa-output/lighthouse.json in the working directory. This is a single simulated mobile run on the local production build. Scores vary with machine load. It does not measure real-user INP, mobile hardware performance, deployed latency or all-page accessibility.

## Release checks still needed

Verify behaviour on physical Android and iOS devices, validate public TLS and proxy settings, confirm professional wording and content, set the administrator password and test live delivery if notifications are enabled. No DNS changes, external deployment, real WhatsApp exchange, email delivery or Search Console verification were attempted.
