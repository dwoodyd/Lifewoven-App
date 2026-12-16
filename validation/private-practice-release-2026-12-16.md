# Private-practice release verification — 2026-12-16

Scope: `app.lifewoven.click` only. Implements `/home/ubuntu/upload/brief-lifewoven-APP-builder.md` and the owner's additional request for the actual Lifewoven browser-tab icon. The marketing site was not changed.

## Changed

- Added a shared session-resolving boundary for State, Story, Standards, Strategy, and Stewardship. Signed-out visitors receive the thread name, one-line definition, short teaser, authentication actions, and legal/service context. Member interiors do not mount during session loading or for guests.
- Applied the same boundary to dashboard, pathway/:slug, weave, dimensions, first-honest-week, and seven Ground practice routes. Legacy habits/journal/ground-check aliases land on protected canonical pages. The anonymous survey and its signup draft/claim flow remain public.
- Anonymous article readers render no sections, quotes, supporting lists, coda, or PDF action. Course overviews, short excerpts, and title outlines remain public; lesson teaching/reflections/practices require authentication. Existing member content and tier behavior are retained.
- Corrected misleading beta presentation: absent/inactive countdowns are null, not zero; an expired old beta does not show an expiry prompt when current paid/admin access remains; stale presentation clears on sign-out/restored access.
- Browser and PWA icon references now use committed copies/resizes of the actual existing mark, with versioned favicon links. No replacement artwork was generated.
- Added the missing migrated-project Docker deployment contract, a page-route manifest, and an explicit browser-safe runtime configuration endpoint so image compilation does not require runtime credentials.
- Applied targeted compatible security patches; see the audit limits below.

## Checked and left as-is

The five original module source files, schema/migrations, paid order/store/product code, and account data were not changed. PayPal remains the payment platform; private download and tenant-authorization policies remain. Eager page imports, immediate PWA autoUpdate/skipWaiting/clientsClaim, missing-JavaScript 404 behavior, inline legal/Manus context, pricing-tier return intent, $9 Seeker pricing, disabled push, and zoom behavior remain.

The new boundary protects rendered UI, not extraction of content from client-delivered JavaScript. It is not DRM. Existing protected server procedures remain responsible for personal data and paid operations.

## Beta behavior established

A read-only direct owner-account check found role `admin`, membershipTier `oracle`, betaEndDate null, and no beta_access row. No identity, email, or credentials are recorded here. The old hook returned hasAccess true plus daysLeft zero, causing a false `0d beta` badge. The owner was not locked out. The display fix does not change entitlements or extend any account.

For ordinary free beta users, expiry is authoritative in beta_access.expiresAt. Standard free beta is 30 days; invitation default is 45 days. Expired Explorer accounts lose beta-included library access, unlimited Oracle (returns to 3/month), Oracle insights, Ground Guide, and weekly AI reflection. Sign-in, free practice tools, and saved reflections remain; the reminder is dismissible. Paid/admin exemptions remain unchanged.

## Actual-brand evidence

Source: existing `/manus-storage/lifewoven-original-mark_811eea16.png`, inspected as an actual image asset, not a screenshot. Its byte-identical committed copy is `client/public/brand/lifewoven-mark.png`.

SHA256: `6335e0657690be14bbc9b3e657d41be272b676b5a55263b1ad367e8d84a4fdcf`.

Same-artwork 32/180/192/512 PNGs and a 16/32/48 ICO were produced. Favicon URLs use `?v=20261216`; PWA icons use local brand paths.

## Automated and browser validation

After dependency patches, pinned pnpm10.4.1 frozen installation succeeded and ignored-builds reported none. The existing esbuild/@tailwindcss/oxide build permissions were mirrored into package.json because the pinned manager did not honor their workspace-only declaration. Existing overrides and Wouter patch hash were preserved.

- Full suite: 44 test files passed, 1 intentional Redis-config file skipped; 377 tests passed, 1 skipped.
- TypeScript: passed.
- Production build: passed. Local entry `/assets/index-Cgt-nAqD.js`. Existing oversized-chunk and stale Browserslist-data advisories remain.
- Generated worker contains skipWaiting and clientsClaim; diff whitespace check passed.
- Phone-sized Chromium (390x844, not a physical phone): 22 practice/alias routes and 8 article/course routes passed signed-out checks. All five member-page fixtures passed; survey entry through Question 1 remained usable; all icon requests returned image responses; no page errors or horizontal overflow on module tests.
- Member tests intercept all tRPC responses with synthetic isolated data. They are not real authentication or owner-account validation. Guest tests block POSTs; no shared-data write was tested.
- Compiled production server was started with cron jobs explicitly disabled. `/api/health` returned 200 / DB connected; missing hashed JavaScript returned 404 text/plain; favicon returned 200 image/png; runtime configuration returned 200 JavaScript.

One development readiness request returned 503 during validation, followed by a successful DB-connected response. No database/connection policy change was made.

## Dependency audit: improved, not clean

Targeted updates: compression1.8.2, DOMPurify3.5.0, multer2.5.0, zod4.6.6, proxy-addr2.0.8, follow-redirects1.16.2, body-parser2.4.0, ip-address10.7.4, qs6.16.1, fast-xml-parser5.12.1. No framework replacement or blanket dependency update.

Production audit after patches: **0 critical, 0 high, 0 moderate, 2 low**. It still exits 1. Both low findings concern installed KaTeX versions under one advisory: https://github.com/advisories/GHSA-238p-pmpm-9mq7. Its exploit prerequisites include separately existing prototype pollution and unsafe insertion of renderer output. The patch floor 0.18.2 crosses the installed pre-1.0 compatibility minor; no exploitability clearance is claimed.

Unfiltered audit including development tooling: **5 critical, 76 high, 54 moderate, 9 low**. A separate reviewed tooling upgrade remains necessary; this release is not a full security-clearance claim. The existing server statically imports Vite helpers/configuration, so development packages cannot be blindly pruned from its runtime image without separating that path first.

## Deployment evidence and remaining checks

Before publication, the real signed-out built-in browser was on `/story`, controlled by `https://app.lifewoven.click/sw.js`, using `/assets/index-CwwiERYu.js`, and visibly exposing Belief Rewrite Lab. This establishes an actual old-shell browser for a post-publication hard-refresh test; its browser storage has not been cleared.

At this record's checkpoint, publication/live acceptance is pending. A successful canonical checkpoint is not itself proof of deployment. Existing auto-publish is enabled; only one publication should be triggered for the release. Verify actual live bundle/content and old controlled-browser refresh afterward, then append the observed results.

Physical-phone signed-out/signed-in checks and a real signed-in owner session have not been performed. Do not describe emulation or fixtures as those checks.

## Outside this release

No database migrations ran. Read-only inspection found only the baseline migration-ledger row while seven 0041 indexes already exist; reconcile that history before future migrations. Docker startup deliberately runs no migration commands.

Redis retains its invalid/non-TLS configuration and process-memory fallback; provisioning was not changed. No live payment test was performed. The 24 retired watermarked storage objects were not deleted. No marketing-site changes, customer-account updates, beta extensions, or new push enablement occurred.
