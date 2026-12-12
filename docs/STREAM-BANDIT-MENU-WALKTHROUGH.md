# Stream Bandit menu walkthrough queue

9 December 2026. Companion to the [one master delivery plan](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md), not a second priority list. The [owner handoff](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md#01-what-to-build-and-test-next--9-december-owner-handoff) governs the execution order; this page records routes and the final menu pass.

## Source pass and owner scan

- Start at the actual [header menu source](../stream-bandit-header-shell-v7-12-156.js) on [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). Parsed all **52 named menu entries, 51 distinct page paths, 10 groups**. Opened all 51 destination files at that exact commit and recorded the page title. No missing destination file in this static check; no claim that all pages render or pass signed-in workflows in production. Settings Hub and Platform Control Centre share one destination.
- Owner path: **Admin Centre → Current Routes Registry → Scan All + Supabase Proof**. See the [scanner source](../all-pages-version-registry-v7-12-122-current-routes-test.html). Save only safe Issues lines or failed route names in handoffs; no account details, keys, signed asset links or full debug export. Scan results show the surface and context tested; they are not proof that real user workflows, access rules or deployment are correct.
- **Working order:** Web Builder (one added page with existing playlist/channel layout) → Chatternet Social (Gallery, then News Feed) → Stream Bandit Watch, Browse and Group Play (navigation and polish) → remaining Settings, Policy, Creator and protected Admin/Owner routes. Compare the owner scan when supplied; then record exact test identity, role, desktop/phone result and rollback in the master queue. Keep the current site, permissions and working features in place.
- **Manic follow-up:** [Platform Entry](../index.html) and the [newer shared route registry](../stream-bandit-route-registry-v7-13-001.js) list [Manic Records](../manic-records.html) and [Manic Studio](../manic-studio.html); the header menu and older Current Routes Registry do not list them. Source also exists for [Manic DJ Studio](../manic-dj.html). The launcher still describes Manic as staged. Check Music in its own slice and report which links actually appear and work before changing menus; no automatic exposure or promotion.
- **Web Builder child routes:** the main menu provides the Hub doorway; use the [Web Builder owned route list](../WEB-BUILDER-MANIFEST-V7-12-252.md) as the next-level checklist. Public Watch must not link visitors to a protected owned preview. Maintain the separate Chatternet and Music identities without changing their backing services.

## Final navigation pass — owner direction, 9 December 2026

Finish the sections and establish their canonical routes first. The production menu is the last shared-shell change, not a shortcut to fixing the pages. Keep the live menu unchanged until that pass; this is a placement plan, not an access change.

| Destination | Purpose in the smaller menu |
| --- | --- |
| **Watch** | The free viewer area: Home, viewer Library and discovery. Reach Details and players from the content they belong to. Keep personal history and saved lists reachable within the viewer area under their existing access rules. |
| **Creator** | Video submission and Studio/Web Builder for eligible creators; keep page tools inside their owner-only hub rather than listing every editor separately. |
| **Admin Centre → Media** | One protected doorway to **Supabase Library Editor** (catalogue placement, visibility and organization) and **Mux Manager** (media preparation and publishing). They are distinct steps, not two viewer libraries. Check the actual Mux-to-catalogue handoff and use the existing Admin Centre Media route; remove the duplicate editor link from Browse navigation only after verification. |
| **Chatternet** | A separate doorway when its route is ready. Its profile, news feed and social tools belong inside Chatternet, not the Stream Bandit viewer menu. |
| **Pricing Matrix / Coming later** | Keep intentional read-only pricing or future-feature information easy to find and clearly labelled Preview or Coming later. Do not add checkout or promise activation. |

Remove read-only diagnostics, proofs, registries and duplicated route entries from the main menu, not from the codebase; keep them in their protected homes. Preserve required policies via appropriate footer or help links, and keep contextual help where a person needs it. Before release, confirm the free viewer sees the intended Watch destinations, eligible creators reach only their existing tools, and the owner still reaches both Mux Manager and the catalogue editor. Check phone, desktop, deep links, Back, and saved viewing state. Keep old URLs and permissions. No new sign-up or payments.

## Owner scan received: 9 December 2026, 08:58 UTC

**Read-only registry run, V7.13.017:** 69/69 unique targets fetched, 16/16 protected file checks passed, and 31/31 configured Supabase table reads passed (36/36 including connection and profile checks). No route/file failure or scan blocker. The result is for the signed-in scan context only, not anonymous access, rendering, permissions enforcement, uploads, or publication. Raw export is not stored here.

- The two unclassified tokens are **scanner coverage**, not observed failures. Read-only backend metadata confirms the Social Gallery table exists; it was not in the scanner's 31-table proof. The Mux Manager source uses its flagged saved movie ID as a local asset field and queries the movies table separately. The Channels and Mux Manager channel-assignment function exists; it was not invoked in this review. Other warnings are recognised prefixes, references, or browser-cache names.
- Keep Manic Records and Manic Studio in the separate Music audit: their absence from this scanner is unchanged. Keep [Chatternet #596](https://github.com/trevieisking/stream-bandit/pull/596) and [Mux Manager #597](https://github.com/trevieisking/stream-bandit/pull/597) held until their exact UI checks; the scan does not exercise draft code.
- Follow-up scanner improvement: classify the existing Gallery table and local movie-ID field accurately, without widening reads or permissions. Keep the next Web Builder, Chatternet and Watch checks in menu order.

## Main menu, page by page

| Group | Menu destination | Title found in GitHub source | Runtime check still to do |
| --- | --- | --- | --- |
| Watch | [Home](../home-global-helpers-v7-4-4-test.html) | Stream Bandit Home V7.12.159 | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Library](../library-global-helpers-v7-4-8-test.html) | Stream Bandit Library V7.12.173 | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Details](../details-clean-machine-v7-12-38-test.html) | Stream Bandit Details V7.12.174 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Player 1](../player-one-global-helpers-v7-3-3-test.html) | Stream Bandit Player 1 V7.13.006 Buffer Ahead Recovery | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Continue Watching](../continue-watching-global-helpers-v7-3-9-test.html) | Stream Bandit Continue Watching V7.12.231 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Watch History](../watch-history-global-helpers-v7-4-0-test.html) | Stream Bandit Watch History V7.12.227 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Watchlist](../watchlist-clean-machine-v7-12-43-test.html) | Stream Bandit Watchlist V7.12.160 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Favourites](../favourites-clean-machine-v7-12-41-test.html) | Stream Bandit Favourites V7.12.160 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Likes](../likes-clean-machine-v7-12-42-test.html) | Stream Bandit Likes V7.12.159 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Watch | [Accessibility](../accessibility-clean-machine-v7-12-44-test.html) | Stream Bandit Accessibility V7.12.229 Auth Gate Test | Open from menu; verify existing playback, history or saved state where applicable. |
| Browse | [Supabase Library Editor](../supabase-library-home-header-form-fix-v7-12-34-test.html) | Stream Bandit Supabase Library Editor V7.12.279 Auth Gate Test | Verify correct search or listing; do not run editor writes in a smoke test. |
| Browse | [Genres](../genres-clean-machine-v7-12-45-test.html) | Stream Bandit Genres V7.12.283 Auth Gate Test | Verify correct search or listing; do not run editor writes in a smoke test. |
| Browse | [Global Search](../global-search-global-helpers-v7-4-9-test.html) | Stream Bandit Global Search V7.12.284 Auth Gate Test | Verify correct search or listing; do not run editor writes in a smoke test. |
| Browse | [About](../about-global-helpers-v7-4-7-test.html) | Stream Bandit About V7.12.285 Auth Gate Test | Verify correct search or listing; do not run editor writes in a smoke test. |
| Creator | [Submit Video](../submit-video-clean-machine-v7-12-79-test.html) | Stream Bandit Submit Video V7.12.289 Auth Gate Test | Check role-appropriate navigation and preview only; do not submit or publish. |
| Creator | [Rules](../rules-clean-machine-v7-12-82-test.html) | Stream Bandit Creator Rules V7.12.291 Auth Gate Test | Check role-appropriate navigation and preview only; do not submit or publish. |
| Creator | [Review Queue](../review-queue-clean-machine-v7-12-80-publish-test.html) | Stream Bandit Review Queue V7.12.290 Auth Gate Test | Check role-appropriate navigation and preview only; do not submit or publish. |
| Group Play | [Playlists](../playlists-global-helpers-v7-5-2-test.html) | Stream Bandit Playlists V7.12.292 Auth Gate Test | Verify existing owned/public selection and current queue handoff; no test publish. |
| Group Play | [Channels](../channels-global-helpers-v7-5-3-test.html) | Stream Bandit Channels V7.12.293 Auth Gate Test | Verify existing owned/public selection and current queue handoff; no test publish. |
| Group Play | [My Channel](../my-channel-clean-machine-v7-12-47-test.html) | Stream Bandit My Channel V7.12.294 Auth Gate Test | Verify existing owned/public selection and current queue handoff; no test publish. |
| Group Play | [Collections](../collections-clean-machine-v7-12-51-test.html) | Stream Bandit Collections V7.12.295 Auth Gate Test | Verify existing owned/public selection and current queue handoff; no test publish. |
| Group Play | [Player 2](../player-2-clean-machine-v7-12-58-test.html) | Stream Bandit Player 2 V7.12.296 Auth Gate Test | Verify existing owned/public selection and current queue handoff; no test publish. |
| Social | [Social Profile](../profile-social-v7-13-001-test.html) | Stream Bandit Social Profile V7.13.010 TEST | Check Gallery fit in #596 only after exact preview is available. |
| Social | [Friends](../friends-social-v7-13-001-test.html) | Stream Bandit Friends V7.13.002 TEST | Check intended audience, mobile layout and navigation without posting or exposing private data. |
| Social | [News Feed](../news-feed-social-v7-13-001-test.html) | Stream Bandit News Feed V7.13.003 TEST | Check playback and fallback in #594 independently of Gallery. |
| Social | [Groups](../groups-social-v7-13-001-test.html) | Stream Bandit Groups V7.13.002 TEST | Check intended audience, mobile layout and navigation without posting or exposing private data. |
| Settings | [Settings Hub](../settings-platform-control-hub-v7-12-85-test.html) | Stream Bandit Settings Hub V7.13.031 | Verify account or builder is the correct destination and preserves account preferences. |
| Settings | [Theme Studio](../web-builder-theme-studio-controls-v7-8-9-test.html) | Stream Bandit Theme Studio V7.13.035 Safe Loader Gate | Verify account or builder is the correct destination and preserves account preferences. |
| Settings | [Account Settings](../profile-settings-live-ready-v7-12-90-test.html) | Stream Bandit Account Settings V7.12.300.26 AUTH GATE | Verify account or builder is the correct destination and preserves account preferences. |
| Settings | [Web Builder](../web-builder-account-control-hub-v7-12-263-test.html) | Web Builder Account Control Hub V7.13.003 TEST | Verify existing Hub > owned editor > preview; stage playlist/channel sections separately. |
| Policy | [Policy Documents](../policy-documents-centre-v7-12-119-test.html) | Stream Bandit Policy Documents Centre V7.12.296.4 | Check the intended policy text or protected editor; do not edit or republish. |
| Policy | [Policy Proof](../policy-reader-v7-12-119-test.html?policy=terms) | Stream Bandit Policy Reader V7.12.296.5 | Check the intended policy text or protected editor; do not edit or republish. |
| Policy | [Policy Admin Editor](../policy-admin-documents-v7-12-120-test.html?policy=terms) | Stream Bandit Policy Admin Editor Centre V7.12.296.7 | Check the intended policy text or protected editor; do not edit or republish. |
| Admin | [Admin Centre](../admin-centre-command-deck-v7-12-121-test.html) | Stream Bandit Admin Centre V7.12.300.4 | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Admin | [Live Readiness](../live-readiness-global-helpers-v7-10-2-test.html) | Stream Bandit Live Readiness V7.12.300.5 | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Admin | [Current Routes Registry](../all-pages-version-registry-v7-12-122-current-routes-test.html) | Stream Bandit Current Routes Registry V7.13.017 | Run the owner read-only machine and reconcile Issues, not the pass total alone. |
| Admin | [Test Checklist](../test-checklist-global-helpers-v7-10-5-test.html) | Stream Bandit Test Checklist V7.12.300.8 | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Admin | [Tools](../tools-page-original-global-pass-v7-12-136-test.html) | Stream Bandit Tools V7.12.301 Maestro Link Helper | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Admin | [Health Check](../health-check-global-helpers-v7-10-6-test.html) | Stream Bandit Health Check V7.12.300.10 | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Admin | [Mux Manager](../mux-manager-global-helpers-v7-10-7-test.html) | Stream Bandit Mux Manager V7.12.308 Stale ID Recovery + Collection Attach | Check Admin Centre > Mux Manager and #597 tabs/overlays, without an upload. |
| Admin | [Storage Prep](../storage-prep-global-helpers-v7-10-8-test.html) | Stream Bandit Storage Prep V7.12.300.12 | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Admin | [Backup / Safety](../backup-safety-global-helpers-v7-10-9-test.html) | Stream Bandit Backup / Safety V7.12.300.13 | Owner-only read-only route smoke; do not trigger upload, writes or promotion. |
| Owner | [Form Inbox](../web-builder-form-submissions-v7-12-94-test.html?page=test-page) | Stream Bandit Form Inbox V7.13.054 Safe Loader | Confirm legacy Safe Loader reaches the intended protected owner Inbox; do not reclassify or access private submissions. |
| Owner | [One Machine](../stream-bandit-one-machine-v7-12-73-test.html) | Stream Bandit One Machine V7.12.198 | Verify owner route, distinction from public routes and read-only evidence before using actions. |
| Owner | [Platform Control Centre](../settings-platform-control-hub-v7-12-85-test.html) | Stream Bandit Settings Hub V7.13.031 | Verify owner route, distinction from public routes and read-only evidence before using actions. |
| Owner | [Final Shell Navigation](../stream-bandit-global-helper-shell-v7-12-126-test.html) | Stream Bandit Final Shell Navigation V7.12.200 | Verify owner route, distinction from public routes and read-only evidence before using actions. |
| Owner | [Brand / App Icons](../settings-brand-icons-promoted-v7-12-21-test.html) | Stream Bandit Brand / App Icons V7.12.236 | Verify owner route, distinction from public routes and read-only evidence before using actions. |
| Owner | [Brand Image Helper](../brand-logo-helper-responsive-v7-12-20-test.html) | Stream Bandit Brand Image Helper V7.12.185 | Verify owner route, distinction from public routes and read-only evidence before using actions. |
| Owner | [Favicon / App Icon Builder](../favicon-app-icon-builder-v7-12-15-test.html) | Stream Bandit Favicon / App Icon Builder V7.12.224 | Verify owner route, distinction from public routes and read-only evidence before using actions. |
| User Management | [User Dashboard](../user-management-dashboard-v7-11-2-test.html) | Stream Bandit Owner Admin Hub V7.12.300.22 TEST | Check read access or pricing preview only; no account, price or permission change. |
| User Management | [Pricing Matrix](../plans-pricing-feature-shop-v7-11-3-test.html) | Stream Bandit Feature Shop / Pricing V7.12.300.28 Candidate | Preview, not checkout; keep plan values and access unchanged. |
| User Management | [Permissions Matrix](../permissions-matrix-user-management-v7-11-4-test.html) | Stream Bandit Permissions Inspector V7.12.300.29 TEST | Check read access or pricing preview only; no account, price or permission change. |
