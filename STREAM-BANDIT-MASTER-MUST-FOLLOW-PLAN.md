# Stream Bandit Master Must-Follow Plan V7.13.101

Date: 2026-06-22

Status: MASTER GOVERNING PLAN / WATCH GROUP AUTH GATE FULL PASS / BROWSE GROUP AUTH GATE FULL PASS / CREATOR GROUP AUTH GATE FULL PASS / GROUP PLAY AUTH GATE FULL PASS / COLLECTIONS SOURCE FORMATTING CORRECTED / MUX MANAGER LIVE CANDIDATE PASS / SUPABASE LIBRARY PUBLISH PASSED / PLAYLIST CHANNEL COLLECTION ATTACH PASSED / INDEX PROMOTED TO GROUP PLAY FINAL ROLLBACK POINT / GROUP PLAY FINAL ROLLBACK CHECKPOINT CREATED / VIDEO OUTPUT CHANNEL PLACEMENT LOCK LOGGED FOR FUTURE DEDICATED PASS / GROUP PLAY PAGE ORGANIZATION POLISH LOGGED FOR FUTURE PASS / NEWS FEED MEDIA DISPLAY ISSUE LOGGED FOR LATER / HEADER SHELL MASS AUTH GATE NOT APPROVED / MUST FOLLOW BEFORE FUTURE PAGE OR SCHEMA WORK

Purpose: this document is the project-level source plan for Stream Bandit. It records what is locked, what passed, what is pending, what stays separate, and what must happen before future page, shell, registry, Web Builder, Owner, Admin, Social, User Management, storage, payment, database, authentication-gate or shell-bridge work.

## 0.0 Current direction: simplify the product, keep the capability (10 December 2026)

This owner decision controls placement and rebuild order wherever the older checklists below disagree. This is not approval to delete data or change permissions. The earlier live-page checklist is an inventory, not a voting exercise: Buddy owns the placement decisions. See the [feature-by-feature placement register and source checklist](docs/STREAM-BANDIT-FEATURE-PLACEMENT.md) for exact starting files and each route's intended home. This master plan is the only execution queue.

**First priority: account for the code, not just the pages.** The [code disposition ledger](docs/STREAM-BANDIT-CODE-DISPOSITION.md) is mandatory before rebuilding any Stream Bandit slice. Trace each meaningful component, handler, inline block, shared helper, stylesheet, data function and non-menu caller to its verified source and purpose. Decide where it stays, is reused, merges, moves or is archived, with owning role, data effects, dependencies, replacement test and rollback. Keep undocumented and dormant code until its value and callers are understood; do not treat duplicate pages, hidden blocks or raw output as permission to remove their functions. The first complete source-coverage pass is the shared footer/Inbox, not the rest of the repo. Put the compact tray/real Watch preview after its own source-accounting pass. Proceed one accounted feature at a time and never tick a page off instead of its slices.

### Source audit freeze: finish both inventories before rebuilding (owner, 10 December)

**Active order: source audit only.** No live site, runtime code, menu, routes, sign-in, records, Supabase, release or reconstruction changes for Stream Bandit or Chatternet while the audit is open. Documentation-only drafts and read-only source inspection are the work. Keep Atlas, its address and its separate release queue out of this audit. This overrides older build/preview/promotion directions below, including the next-build note, until both products' source coverage reconciles. Completing the audit does not itself authorize a launch.

- Stream Bandit baseline main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`: **1,899 tracked files, 609 HTML files**. [HTML index](docs/STREAM-BANDIT-SOURCE-AUDIT-HTML-INDEX.tsv) identifies all 609 by blob and separates 68 earlier checked page files from the unclassified and adjacent product source. Script/style tag counts are discovery only, not proof of review or deployment.
- Source disposition: [footer & Inbox ledger](docs/STREAM-BANDIT-CODE-DISPOSITION.md) is linked to the [four Watch catalogue pages](docs/STREAM-BANDIT-SOURCE-AUDIT-WATCH-01.md). [Both players and the shared saves module](docs/STREAM-BANDIT-SOURCE-AUDIT-PLAYBACK-02.md) now have source disposition too. Imported helpers, the remaining pages, data sources and live serving parity are not covered by those range decisions. [Saved, Continue Watching and History](docs/STREAM-BANDIT-SOURCE-AUDIT-SAVED-03.md) are now traced, including both local player helpers and the badge module's separate owner-menu responsibilities. The [four current queue producers](docs/STREAM-BANDIT-SOURCE-AUDIT-QUEUE-04.md) are now traced. [Legacy queue pass](docs/STREAM-BANDIT-SOURCE-AUDIT-LEGACY-QUEUE-05.md) indexes 40 tracked literal-key references and identifies the current protected Library Editor as a fifth producer. Remaining work includes confirming legacy callers and code outside those key sites. [Shared menu and access pass](docs/STREAM-BANDIT-SOURCE-AUDIT-SHARED-06.md) maps nine files and keeps presentation, sign-in, route decisions and roles separate. [Shared helper consumer pass](docs/STREAM-BANDIT-SOURCE-AUDIT-CONSUMERS-07.md) now inventories all 609 HTML and traces several direct, nested and inline contracts; deployed parity remains unverified. [Studio ownership and Preview pass](docs/STREAM-BANDIT-SOURCE-AUDIT-STUDIO-08.md) traces Hub, Pages Manager, the Editor wrapper, Owned Preview and its projector. Explicit preview form submissions can write; do not use live Preview to test them. [Editor engine and generated wrapper pass](docs/STREAM-BANDIT-SOURCE-AUDIT-ENGINE-09.md) pins both sources, confirms six literal anchors, and records why matching block counts do not verify saved contents. [Mux Manager and Studio media pass](docs/STREAM-BANDIT-SOURCE-AUDIT-MUX-10.md) maps seven files across main and draft #598, separating browser-local save, protected catalogue actions and the eligible picker. [Builder tools and Forms pass](docs/STREAM-BANDIT-SOURCE-AUDIT-BUILDER-TOOLS-11.md) traces seven current routes and four historical implementations, including actual write boundaries. Keep Design, Assets and owned Forms together in Studio, but separate local rehearsal, explicit per-page or multi-page settings saves, storage operations and real submissions. [Builder planning and Admin Centre pass](docs/STREAM-BANDIT-SOURCE-AUDIT-ADMIN-12.md) covers seven routes, including the Admin-linked Studio handoff. Keep diagnostic maps in protected support; they do not prove working features. [Policy, account and Admin support pass](docs/STREAM-BANDIT-SOURCE-AUDIT-POLICY-SUPPORT-13.md) traces eight files. Keep policy loading distinct from unpublished results, and do not run the combined live-data scanner during the source freeze. [Remaining support and settings pass](docs/STREAM-BANDIT-SOURCE-AUDIT-SUPPORT-14.md) covers nine files, including Theme Studio’s pinned implementation. Keep a safety report distinct from a restorable backup and pricing preview separate from checkout. **Trev clarified Theme Studio is account-scoped** (ordinary user, owner or platform-builder account appearance only), not a whole-site theme control. The old shared settings write is a mismatch to review, not a behaviour to carry forward; preserve existing public styling and verify that neither other accounts nor the public site change. No runtime fix during the audit. [Current route reconciliation and public entry pass](docs/STREAM-BANDIT-SOURCE-AUDIT-COVERAGE-15.md) records **56 of 68** previously checked route files with source-disposition notes, not runtime parity. The [current-route closeout](docs/STREAM-BANDIT-SOURCE-AUDIT-CURRENT-CLOSEOUT-16.md) records the remaining 12 and four linked implementations. All 68 of the earlier routes now have source notes; none are marked runtime-verified by this work. [Legacy reference and shell pass](docs/STREAM-BANDIT-SOURCE-AUDIT-LEGACY-17.md) scans 770 selected source files and identifies 12 older HTML paths directly referenced or named by the earlier routes. It also traces Shell, registry, Theme Projector and the older Media Editor. [Legacy handoff and restore pass](docs/STREAM-BANDIT-SOURCE-AUDIT-LEGACY-18.md) classifies those 10 references and a pinned Collections implementation. Some are redirects, some load older source, and one Collections-named file is actually a Builder Preview. [Watch history pass](docs/STREAM-BANDIT-SOURCE-AUDIT-WATCH-HISTORY-19.md) classifies 35 pinned HTML versions across six Watch families. An older Player 2 version includes a database progress write that is separate from the current browser-local path. Preserve source and verify consumers, not automatic carry-forward. [Historical Watch helpers and Creator pass](docs/STREAM-BANDIT-SOURCE-AUDIT-HISTORICAL-CREATOR-20.md) maps eight older helpers and classifies 30 Creator-route variants. Trev confirmed that deliberate submission deletion is intended as a separate protected Admin/owner helper, not a replacement for Archive. Before any later implementation, verify eligibility, protected authority, retention and linked data; no deletion or live change during the audit. [Historical Builder spine pass](docs/STREAM-BANDIT-SOURCE-AUDIT-HISTORICAL-BUILDER-21.md) classifies 27 HTML routes, separating browser-local planners/previews, actual hosted page actions and compatibility redirects. [Older Forms and Workflow pass](docs/STREAM-BANDIT-SOURCE-AUDIT-BUILDER-FORMS-22.md) classifies 21 routes. The Form Flow Lab can write submissions and private messages despite its test label; keep a genuinely no-write rehearsal separate. [Historical Builder tools and renderers](docs/STREAM-BANDIT-SOURCE-AUDIT-BUILDER-TOOLS-HISTORY-23.md) classifies 47 additional routes. All 95 Builder-prefix/Studio-wrapper HTML now have a primary role documented, not exhaustive nested helper or runtime proof. Older local Publish, stored-page Publish and diagnostic test-draft writes remain distinct. [Historical Media and Mux pass](docs/STREAM-BANDIT-SOURCE-AUDIT-MEDIA-HISTORY-24.md) classifies 30 routes. Carry forward the useful focused-edit and confirmed-readback ideas, not every old write path. [Historical Admin, Policy and Account pass](docs/STREAM-BANDIT-SOURCE-AUDIT-ADMIN-HISTORY-25.md) classifies 42 routes. Keep one maintainer handover map per product, with safe checks and last working release/rollback but no private data or credentials. [Group Play and Genres history pass](docs/STREAM-BANDIT-SOURCE-AUDIT-GROUPPLAY-HISTORY-26.md) classifies 45 routes. Keep removing links or genre tags distinct from deleting media, and preserve the creator’s own vs selected-channel queue choices. [Saved lists, progress and Comfort history pass](docs/STREAM-BANDIT-SOURCE-AUDIT-SAVED-HISTORY-27.md) traces 26 pinned routes, including current comparison anchors. Keep Resume separate from the History log; keep Watchlist, Favourites and Likes distinct; keep Comfort preview, browser saving and reset separate. [Historical support pass](docs/STREAM-BANDIT-SOURCE-AUDIT-SUPPORT-HISTORY-28.md) records 45 pinned route files, including earlier comparison anchors. Reuse working tools in protected tabs while distinguishing local checklists, health checks, actual uploads and recovery reports. Preserve historical source and fallbacks until dependencies are known; no broad live rewrite. [Legacy JSON recovery pass](docs/STREAM-BANDIT-SOURCE-AUDIT-JSON-RESTORE-29.md) recovered historical source for preview and explicit browser-data restore. Preserve that capability separately from safety reports, Lite export, code rollback and database or media recovery. The exact test file and incident are unverified; no restore performed. [Source recovery checkpoints pass](docs/STREAM-BANDIT-SOURCE-AUDIT-RECOVERY-CHECKPOINTS-30.md) verifies 19 source files and distinguishes saved launchers, individual file blobs, whole source checkpoints and legacy browser-data JSON. Preserve the full source checkpoint and route dependencies; verify hosted database and media recovery separately. [Builder dependencies pass](docs/STREAM-BANDIT-SOURCE-AUDIT-BUILDER-DEPENDENCIES-31.md) traces 12 sources. Keep the shared editor engine, source inspection and forms helpers distinct; confirm draft saves cannot silently become publication in the eventual rebuild. [Media handoffs pass](docs/STREAM-BANDIT-SOURCE-AUDIT-MEDIA-HANDOFFS-32.md) checked 14 sources. Keep Mux upload, catalogue publication and playlist/channel/collection membership distinct. Watch playback does not prove Builder Preview playback; preserve the provider handling and verify both later. [Hidden route chains pass](docs/STREAM-BANDIT-SOURCE-AUDIT-HIDDEN-ROUTES-33.md) verifies 14 sources, distinguishing an actual loaded dependency from a redirect, a saved launcher or a text mention. Preserve the Studio entry, player deep links and required historical source while reconciling the reference inventory. [Cross-pass coverage index](docs/STREAM-BANDIT-SOURCE-AUDIT-COVERAGE-INDEX-34.md) reconciles 609 HTML files against 33 linked notes: 364 appear by individual filename and 245 need a named evidence check. The latter includes grouped work already done and separate Code Labs/TCG lanes, not 245 unused pages. [Platform Control and Settings Studio pass](docs/STREAM-BANDIT-SOURCE-AUDIT-CONTROL-SETTINGS-35.md) pinned 26 files. Separate personal appearance, public branding, route diagnostics and actual admin changes. Old draft toggles do not prove permissions were applied. [Shell, policy and settings bridge pass](docs/STREAM-BANDIT-SOURCE-AUDIT-SHELL-POLICY-36.md) records 30 HTML files, four helpers and exact names for the 11 already-checked launcher snapshots. Keep editable draft, read-only preview and published policy distinct. Shared settings writes or logo uploads belong only in the appropriate Admin workflow, not personal themes. [Alternate entrance and account pass](docs/STREAM-BANDIT-SOURCE-AUDIT-ENTRANCE-ACCOUNT-37.md) records 21 pinned pages and the presence of 36 script dependencies across V5 indexes. Keep old launchers as references, internal tools out of viewer navigation, and one approved sign-in/return path without altering locks or signup. [Legacy player and saved-list helpers pass](docs/STREAM-BANDIT-SOURCE-AUDIT-LEGACY-PLAYER-HELPERS-38.md) records 12 HTML files and five helpers. Preserve queue display, remembered position and selected tab without confusing queue state with viewing progress. Older test routes can write actual saved lists or playback progress; do not run them as diagnostics. [Platform Builder and branding pass](docs/STREAM-BANDIT-SOURCE-AUDIT-PLATFORM-BRAND-39.md) checks 18 HTML files and refreshes filename coverage to 478 of 609. Keep Studio editing, platform inspection and brand asset preview distinct. The 131 paths not yet named are not removal candidates; 42 belong to the separate Code Labs directory. [Account and support pass](docs/STREAM-BANDIT-SOURCE-AUDIT-ACCOUNT-SUPPORT-40.md) records 18 pinned pages. Keep ordinary profile editing, protected account actions and read-only navigation checks separate. Historical route names alone cannot establish the current destination. [Cross-product link pass](docs/STREAM-BANDIT-SOURCE-AUDIT-PRODUCT-LINKS-41.md) verifies 16 sources and reconciles the existing Chatternet fallback. Keep Watch/Studio, Social, Manic, Code Labs/TCG and Atlas as separate destinations. Preserve the existing Feed links and any eligible Manic shares until replacement links, access and rollback are verified. [Historical data support pass](docs/STREAM-BANDIT-SOURCE-AUDIT-DATA-SUPPORT-42.md) checked 12 pinned pages and five historical standalone sources still named by old routes. Keep Manager preview, health checks, migration planning and storage inspection separate from catalogue saves, uploads and any real transfer. [Legacy launcher and shell pass](docs/STREAM-BANDIT-SOURCE-AUDIT-LAUNCH-SHELLS-43.md) pins 17 files and refreshes named evidence to 529 of 609. Route Pointer aliases can lead to Builder Assets, and nominal Settings entry points have distinct destinations; verify actual links rather than relying on old labels. [Root-page closeout pass](docs/STREAM-BANDIT-SOURCE-AUDIT-ROOT-RECONCILIATION-44.md) checks the last 15 general Stream Bandit paths in the filename queue. Named coverage is 544 of 609; the remaining 65 are Code Labs or TCG. Keep proof pages and account-changing actions out of public navigation; no Writer Proof invocation. [Code Labs lane pass](docs/STREAM-BANDIT-SOURCE-AUDIT-CODE-LABS-LANE-45.md) checks the remaining 41 Code Labs pages against the shared navigation registry, marks stale step labels, and keeps full-file preparation, testing, review and protected actions distinct. Named evidence is 585 of 609. **TCG on hold (11 December, Trev):** leave the game, art, PRs and remaining 24 TCG paths untouched until he explicitly resumes it. Keep those paths deferred, not marked complete. [Shared Inbox and sharing audit](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/b2491abe061f4789f50bd49d4ebf47353140e000/docs/CHATTERNET-SHARED-INBOX-AND-SHARE-AUDIT.md) traces seven pinned sources across the legacy Social pages, footer and Studio. Preserve targeted messaging and the drawer experience, but keep Studio form submissions in Stream Bandit. [Shared identity and media audit](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/13183dc890e9225749bc2e83eb06fd3ebaf1e3fd/docs/CHATTERNET-SHARED-IDENTITY-AND-MEDIA-AUDIT.md) pins nine sources. Preserve existing identities and gallery item/object references; separate profile visibility, gallery item audience and media access, including signed playback. [Form destinations pass](docs/STREAM-BANDIT-SOURCE-AUDIT-FORM-DESTINATIONS-48.md) records ten sources. Presets can describe several destinations, but owned Preview's inline path saves a submission while the Lab can also create private messages or prepare an email draft. Separate rehearsal, actual submission and optional notifications; keep website form answers in Studio. [Private media playback pass](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/98a742ecc334fdac172b2d04cbb5d5c45e0d3b24/docs/CHATTERNET-MEDIA-PLAYBACK-BOUNDARIES-AUDIT.md) compares 11 pinned sources across both products. Keep private gallery playback distinct from public Watch; fictional previews do not prove attachment, authorisation, or signed-playback parity. [Joint verification queue](docs/STREAM-BANDIT-CHATTERNET-VERIFICATION-QUEUE-50.md) orders the remaining shared access, social Inbox and gallery, Studio forms and hosting questions without authorising runtime checks. [Shared access pass](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/1200325b2e8e2d9d6acc0fe078c196618263a176/docs/CHATTERNET-SHARED-ACCESS-ROUTES-AUDIT.md) compares 11 live-source helpers and three candidate files without testing live behavior. Keep account display, route gates, product-specific permissions and authorised data access separate. [Feed and Groups caller pass](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/fd45ba846a381f1c5f7e0ddcb428b4c2e65cf987/docs/CHATTERNET-GROUP-LINKS-AND-RETURN-AUDIT.md) compares 12 pinned files. The candidate demo reaches a Groups tab, but selected-group links, refresh and return context remain unverified. Keep legacy fallback and stable IDs intact. [Membership, events and moderation pass](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/2330b62e0c2079445eeed116cdb58fc25e3612f8/docs/CHATTERNET-MEMBERSHIP-EVENTS-MODERATION-AUDIT.md) compares 11 sources. Preserve active/pending group distinctions, scoped RSVPs and distinct moderation decisions. The isolated moderation pilot and fictional Admin preview are not proof of moderation on existing shared posts. [Chatternet hosting and fallback pass](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/5156957dc17e4288f119d2096ec2024a7b2b3cbb/docs/CHATTERNET-HOSTING-AND-ROLLBACK-AUDIT.md) compares nine candidate files. Root-relative deployment assumptions are not proof of the intended nested URL; verify entry, assets, direct links, refresh and rollback before changing the current Social links. [Chatternet recovery build order](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/9671cd367bf25c4f6bed260788e9876105019d45/docs/CHATTERNET-RECOVERY-BUILD-ORDER.md) makes the core private-pilot acceptance checklist and the retained optional feature backlog explicit. Keep Stream Bandit fallback and existing records intact. [Stream Bandit rebuild acceptance order](docs/STREAM-BANDIT-REBUILD-ACCEPTANCE-ORDER.md) plans exact source/rollback baseline, Watch, Mux/library, Studio/forms, Admin, then menu consolidation. First proposed private proof is the Watch route from Home through Library/Search to Details and playback, using one recent and one older title plus a saved item, after authorisation. [Watch route acceptance pass](docs/STREAM-BANDIT-SOURCE-AUDIT-WATCH-ACCEPTANCE-57.md) pins eight source files and two open candidate heads. Search and Details have different catalogue limits; prove an older selected title opens by exact identity, with correct unavailable behavior and return paths. [Watch return and selected-title pass](docs/STREAM-BANDIT-SOURCE-AUDIT-WATCH-RETURN-58.md) traces 11 pinned files and two exact #605 files. Keep selected IDs and deep-link state; distinguish a normal same-site Back from a direct-open fallback. No-history fallbacks differ across Browse and queues; keep #605 restricted to Playlists/Channels and verify the other choices separately. The [first private Watch acceptance checklist](docs/STREAM-BANDIT-REBUILD-ACCEPTANCE-ORDER.md#first-watch-acceptance-run-expected-results) specifies direct-open, in-site Back, exact older-title selection, queue return and saved-item continuity. Source comparison confirms #605 is only the two no-history substitutions. HOLD for signed-in exact-build phone/desktop proof and authorisation; no runtime check during the audit. Next source pass: map the saved-item continuity cases to the shared saves helper and its callers. No Protected Writer use or live changes. The no-live-change freeze remains. Trevor confirmed Sativa has the originals for her independent Chatternet review; verified findings only will be incorporated. Trev is forwarding the original Chatternet review lane to Sativa; Buddy will verify any evidence when it appears in the plan and isn't waiting on it. Preserve all originals.
- Chatternet: see the [separate recovery plan and source ledger](https://github.com/trevieisking/Chatterfriends-Chatternet/pull/7). Standalone main contains documentation only; the runnable draft, Stream Bandit Social fallback and recovered legacy uploads are different baselines, each with its own coverage. Keep all three separate in the register.
- **Optional Sativa review lane:** Trev can hand Sativa the [recovered Chatternet originals audit](https://github.com/trevieisking/Chatterfriends-Chatternet/pull/7). Independently check the older feature pages (Events, Blogs, Polls, Market, Dating, Music and Media) for missing behaviour and shared assets or handlers. Buddy remains responsible for adjudicating placements, the shared platform/Watch/Studio/Admin code, the Chatternet draft and live-fallback source, and for finishing both queues even if this handoff never happens. Share exact file/symbol evidence in the existing plan; no deploy, edits to runtime, real accounts or copies of secret-bearing config.
- **Done means:** reconcile every in-scope path to a source version and its purpose, including meaningful inline blocks, helper dependencies and dormant/obsolete variants; record ownership, current callers, data effects, placement, and evidence still needed. Group byte-identical duplicates or generated dependencies by provenance only after verifying the relationship. Differences, uncertainty, unreachable source and secret-bearing files remain explicitly tracked and preserved. No source rebuild or live replacement while any in-scope purpose remains unresolved.

### What Stream Bandit should feel like

- A small left tray: **Watch, Studio, Account, Help** for the appropriate roles, and **Admin** only for those who already have access. Desktop collapses to recognisable, labelled icons; opening adds text. Phone uses a dismissible drawer that does not crowd playback. No duplicate footer mega-menu: keep policy and help links and relevant quick actions. Preserve keyboard focus, visible current section, ordinary Back and old bookmarks; hiding a link never changes access.
- Keep the approved colourful, light design and exact Stream Bandit logo. Start with distinct accents for Watch (blue), Studio (purple), and Media (green), with consistent labels and contrast. Black behind the actual player, not across the rest of the site. Preserve theme settings and accessibility/comfort controls.
- **Make it a page only if people need a link, a sustained workspace, or a genuinely separate access boundary.** Use tabs for related workflows with different subviews, contextual buttons for a single action, and drawers for quick tasks without leaving the page. Reuse one implementation for the same behaviour when contracts match. Separate UI, data access and permission enforcement; never combine code just because two screens look alike.
- **Lose clutter, not capability.** Replace machine-output boxes and scan dumps with a plain-language status and one clear next action. Keep necessary developer diagnostics in an existing protected support area. In User Management, use user cards, Copy user ID and permission controls only where already allowed; preserve distinct admin/owner privileges and existing evidence. In Web Builder, keep existing advanced authoring compatibility (where actually used) behind a deliberate protected route; don't delete saved code or render it as raw output in ordinary workflows.
- Three inboxes are not interchangeable. **Private messages and their notifications** belong to Chatternet after parity. Until then, retain the existing footer overlay; Inbox in transitional Stream Bandit opens over the current screen, not a competing page. **Creator form submissions** open inside the selected site's Studio as an owned drawer, with an authorised deep-link fallback. **Platform contact/support** is a separate Help workflow; current Contact Us is a mail link, not a working ticket system. Preserve it until a tested contact form exists, with restricted staff access and clear reporting.
- **One Studio, two modes:** Website only (works without Mux) and Website + Video (existing eligible Mux workflow). Place Mux preparation, video library selection, playlists/channels/collections, and site pages in the same creator workflow, not in duplicate admin pages. Keep viewer catalogue and protected media administration distinct; reuse only the eligible picker where the same restrictions hold. Use the read-only Pricing Matrix as the catalogue of ideas, not as current permissions, price approval or a checkout.
- **Separate products:** Chatterfriends is the landing hub. Chatternet gets its own repo and uses the existing Supabase identities and social data after tested parity, with no copies or resets. Manic Records (Records, Studio and DJ) gets its own repo, after a dependency and project-recovery check; keep existing working links and projects until the new destination passes. Atlas stays at its existing address with its own release queue, data and progress. Code Labs remains protected and separate; no Protected Writer. TCG has its own queue. No new spend, public signup, Stripe or changes to current login, roles or locks.

### Chatterfriends product layout — owner direction (10 December)

**One family, separate products.** Chatterfriends should be the front door with clear service cards and links, not a combined app, sign-in gate or database migration. Keep the existing service addresses and working deep links until a checked handoff is approved. Treat the organisation below as the design destination, not as a release or permission change.

| Destination | What belongs there | What stays separate |
| --- | --- | --- |
| **Chatterfriends** | One compact landing page linking to Stream Bandit, Chatternet, Atlas and other separately verified products when ready. | No duplicate video library, social feed, user administration or streaming menu. |
| **Stream Bandit** | A colourful streaming service: Watch, Browse and saved lists; Studio with the existing Web Builder, one Website-only and one Website + Video path through the same Editor; Account, Help/Contact/Policies, and role-gated Admin. Media prep, the eligible Mux picker, Playlists and Channels keep the separate actions and roles the audit identified. | Keep working capabilities and links, not every old menu item. Use a page for a sustained workspace or linkable destination, tabs for related work, and a drawer for short contextual tasks. No change to current account/role rules or Theme Studio's intended personal scope. |
| **Chatternet** | Restore the original Render-era experience from the audited pages, keeping familiar social navigation and the useful original features. Use Stream Bandit's existing Supabase identities and social records in place. | Same shared back end does not mean combined menus, duplicated accounts, resetting credentials or making drafts/private posts public. Leave existing Social available until a controlled, verified handoff. |
| **Atlas and separate products** | Atlas remains independent as it is. Manic Records can become its own product with preserved projects and proven dependencies. | Do not change Atlas or move Manic during the source audit. |

**Delivery order after the source freeze is cleared:** verify audiences and working flows against the recorded source; test the slimmer navigation privately using the existing pages, accounts and role rules; then switch one verified entry point at a time with its old link and rollback accounted for. Keep the old implementation wherever replacement evidence is incomplete. No live changes, signup, checkout, payments, data copy or ownership changes authorized by this note.

### Visual rehearsal direction — the colourful video shop

- **Watch:** make it feel like opening a bright indie video shop. Lead with one illustrated entrance, then use short shelves such as Continue Watching, Channels and Playlists that connect to the real eligible catalogue. Keep the existing Stream Bandit logo and one compact left tray. Black stays behind the actual player, not on every page.
- **Studio:** make it feel like a different room without building another app. One page list at left, the page preview in the middle, and contextual editing tools to the side or in a phone drawer. Let the selected page tell the user whether they are editing a draft, previewing or deliberately publishing it. Small payoff: a channel can have a distinctive colour and artwork in browsing while the playback controls and video colours stay unchanged.
- **Admin:** calm, readable workspace with colour used for status and grouping, not as the sole signal. Rights and roles remain separate. **Chatternet:** keep the familiar structure from the recovered pages rather than giving it the Watch layout. Prototype later with synthetic data first, on phone and desktop, using the existing brand and focus/contrast conventions. This is a design direction only; no build or live changes while the audit is open.

### Working checklist (tick only with evidence)

- [x] **SB-R0 · Agree the layout and assign existing surfaces.** Prior live-page inventory, owner decisions, and feature placements are recorded; source references are not claims of runtime parity.
- [ ] **SB-R1 · Baseline each feature before moving it.** Record exact head and serving versions, old and new entry, triggers, owned state, reads/writes, helper imports, role, accessibility, deep links and rollback. Start with Watch data, Footer Inbox and Builder's Mux picker. Follow the register through shared scripts, inline handlers, dynamic calls, styles, Edge Functions and test/legacy-only code. Count unresolved items explicitly. Approve no removal without a replacement and evidence that no active caller still needs it.
- [ ] **SB-R2 · Preview the tray and real Watch.** Work in an isolated preview with the existing viewer catalogue, not mock videos or an admin library. Use authorised, already-published media: one recent title and one outside Home's latest 15. Preserve Library and Global Search as broader sources (current code asks for up to 250 and 500 respectively, before its own filters). Verify Search → Details → Player 1 → Back with the same title, existing save/resume, and queue playback via Player 2. No change to visibility, private URLs, media data or user records. Learn from the tray preview now; switch the production menu last, one section at a time.
- [ ] **SB-R3 · Join Studio and media.** Reuse the protected Mux picker in Studio (start from #598 after checking its exact head), organise media into a playlist/channel/collection, then add a page or subpage, edit navigation/header/footer and open private Preview. Prove draft/reopen and separate deliberate Publish with isolated data first. Prove Website only makes zero Mux calls. Keep Media admin's publish/review decisions and existing placement rights separate. Do not use a live Save + Publish button to simulate a draft.
- [ ] **SB-R4 · Simplify support, account and protected Admin.** One account settings surface; one Admin command centre with nested Users, Media, Policy and Tools; hide routine raw code output behind a restricted support path. Implement scoped Inbox/Contact placement without leaving the current screen; settings, reports, moderation, messages and submissions keep their current permissions. Use fixtures for writes or notification tests; preserve the missing/empty/loading/error distinctions and give people plain-language instructions.
- [ ] **SB-R5 · Split Chatternet and Manic without losing anything.** Continue Chatternet-first in its own preview lane; verify sign-in continuity, intended posts/groups/profile/gallery/messages, and ordinary-role privacy before replacing any Stream Bandit social entry. For Manic, inventory music metadata/storage, theme/shell imports and browser-local saved beats; copy the necessary code to its own repo only with existing access intact. Privately verify create/save/reopen/export and authorised playback; keep old paths and original projects until rollback is proven. Add verified product links on Chatterfriends, not as core Stream Bandit menu items.
- [ ] **SB-R6 · Release small checked slices, then switch navigation.** Test actual signed-out, viewer, eligible creator, admin and owner paths as applicable, phone/desktop, using intended sign-in. Verify theme, keyboard/focus, playback, data isolation, Back, deep links and old URLs. Record exact branch/CI, served version, a candidate preview link and prior known-good release; link one shipped result at a time. Keep admin locks and signup/payment freeze. If evidence is incomplete, hold that slice; do not replace the site wholesale.

**First build slice after the source-audit freeze:** read-only real Watch preview with the compact tray. Start on the existing catalogue contracts and verified access paths; do not claim demo playback as a release. A smaller menu is not evidence that a feature has been migrated.

## 0. One delivery plan for Stream Bandit (9 December 2026)

### Owner decision: product home, shared database and website-only Builder

- **Chatterfriends is the front door.** Keep each independently maintained product in its own repo and link to its verified site from the Chatterfriends hub. Keep Atlas independent. Label work still in development honestly; a hub card is not release or payment approval.
- **Stream Bandit stays focused on streaming.** Mux Manager and Web Builder remain one joined creator workflow within Stream Bandit. The Builder also needs a lower-cost **website-only** option: build and publish pages with no included Mux upload, live streaming or managed video delivery. Test website-only drafts and publishing with zero Mux calls; users with video entitlements use the same Builder and can select eligible Mux videos. No prices or limits are approved by this decision; model the website-only hosting and support costs separately.
- **Chatternet gets its own frontend and repo, not another database.** Reuse the existing Supabase Auth and social records/functions after verifying access and privacy. Switch the old Social entry points only after verified parity and rollback; keep shared data intact. No new database, extra spend, Stripe, checkout, public registration or changes to admin privileges.

**Product direction:** a branded, Maestro-style streaming service with built-in Web Builder, one viewer-facing **Watch** entrance, one **Edit** entrance for eligible creators, and Trev's existing **Admin Centre** as the control centre. Trev's first feature priorities are the Mux-connected streaming-page editor and [Chatternet long-video posts](docs/CHATTERNET-LONG-VIDEO-PLAN.md). Preserve existing Social functions and finish separately staged repairs; don't expand scope just to imitate another platform. This is one delivery queue, not one page, one shared shell or one access level. The page plans below remain as implementation and rollback records; new cross-page priorities and status belong here. Lumiose Atlas and future guides stay independent of Stream Bandit, Chatternet and Code Labs. Our World remains separate too.

**Use this plan from every route.** Use the [main menu walkthrough](docs/STREAM-BANDIT-MENU-WALKTHROUGH.md) to audit what users actually open, expand the owned Web Builder sub-menu separately, and reconcile owner scan output without trusting it as release proof. Start with the [evidence index and standing upkeep checklist](docs/STREAM-BANDIT-EVIDENCE-INDEX.md), which separates current records, old evidence and release blockers. Identify the current owner in the [route-family audit](STREAM-BANDIT-PHASE-1-MASTER-AUDIT-SHEET-V7-13-019.md) and [current app manifest](CURRENT-APP-MANIFEST-V7-12-180.md), then read the exact current page/PR and its latest applicable checkpoint. Historical proposals, test pages and old aliases are not the live route or release proof. If sources disagree, record the discrepancy here and verify the exact route instead of changing it by guesswork. Keep old support pages out of normal navigation, not silently deleted.

| Workstream | Page plans and boundaries to carry forward | Next step and release evidence |
| --- | --- | --- |
| **1. Watch, Browse and Group Play** | [Current App Manifest](CURRENT-APP-MANIFEST-V7-12-180.md), [page audit](STREAM-BANDIT-PHASE-1-MASTER-AUDIT-SHEET-V7-13-019.md) and sections 5–13 below. Covers Platform Entry, Home, search, library, details, Players 1/2, history, saved lists, playlists, channels, My Channel and collections. | First shared preview: one already-public video → its verified channel → one designated published creator page → back to video. Keep Home and launcher distinct. Test playback, captions where available, audio controls, progress, Back and existing queue behaviour. |
| **2. Creator tools and Web Builder** | [Web Builder manifest](WEB-BUILDER-MANIFEST-V7-12-252.md) plus [creator-site decisions and source inventory](docs/STREAM-BANDIT-CREATOR-SITES-ROADMAP.md). Covers Hub, Pages Manager, editor, owned preview, menu, header/footer, forms/inbox, assets and diagnostics. Creator publishing still uses the appropriate submission, review and library routes. | One **Edit** entry for eligible creators using the owned route. Verify role, account and page ownership on real mobile/desktop preview; do not guess a slug or show drafts publicly. Keep [controls draft #593](https://github.com/trevieisking/stream-bandit/pull/593) separately gated. |
| **3. Admin, Owner, accounts, permissions, pricing and policy** | [Admin Centre source](admin-centre-command-deck-v7-12-121-test.html), [route audit](STREAM-BANDIT-PHASE-1-MASTER-AUDIT-SHEET-V7-13-019.md), [pricing checkpoint](CHECKPOINT-PRICING-FEATURE-SHOP-RESEARCH-PRESERVED-PASS-V7-12-203.md) and [Supabase ledger](STREAM-BANDIT-SUPABASE-LEDGER.md). Covers review, Mux, library, tools and diagnostics, account/settings/theme, moderation, user management and policy editor/reader. | Keep existing protected Admin Centre; group links, not privileges. Compare signed-out, viewer, creator, admin and platform owner. Keep eight preview plans and 24 add-ons unchanged; reconcile price labels with access keys before commerce. No tier may grant admin/owner powers. No checkout or pricing/access change in the first preview. |
| **4. Chatternet (Social)** | [Product boundaries and all registered routes](docs/STREAM-BANDIT-PRODUCT-BOUNDARIES.md); [Social audit](STREAM-BANDIT-PHASE-1-MASTER-AUDIT-SHEET-V7-13-019.md#7-current-social-audit): profile, friends, news feed, groups/events and related messaging. | Recheck [playback draft #594](https://github.com/trevieisking/stream-bandit/pull/594) in signed-in phone and desktop views. Preserve post ownership, comments, reactions and fallback links. Give Social its own entrance and stage full-image gallery fit separately. Don't bundle either with the creator-site pilot. |
| **5. Code Labs** | [Code Labz planning history](CODE-LABZ-FUN-TIME-PLAN.md) and [exact candidate draft #592](https://github.com/trevieisking/stream-bandit/pull/592). | Validate Frame Breaker and Canvas independently with intended sign-in and workspace. Frame Breaker stays local. Use Buddy Canvas for complete-file review and local tests; never invoke Protected Writer, including when working on repairs to Writer itself. Development tooling is not part of the public Watch route. |
| **6. TCG** | [TCG progress](tcg-master-plan-progress-v2.4.45.md), [checklist](tcg-master-plan-checklist-v2.4.45.md) and [candidate draft #591](https://github.com/trevieisking/stream-bandit/pull/591). | Verify the exact build in a real two-device match before promotion. Keep Astral readability and missing-art gates before canonical Ember/Ashrush production; keep privately drafted original creature concepts separate from approved cards. |
| **7. Manic Records (music)** | Existing source on `main`: [Manic Records](manic-records.html) for listening and sharing; [Manic Studio](manic-studio.html) for making beats; [Manic DJ](manic-dj.html) for mixing. The current platform entry links Records and Studio, but the source and links alone do not verify deployment or working features. | First audit the three existing pages and their dependencies. Then prove one creator workflow in a private test using owned sample audio: make a beat in Studio → save or export it → bring it into Records as a private draft → play it back. Identify missing handoffs rather than assuming they work. Check desktop and phone, authorisation, private/public visibility and recovery. Trev confirms the beat maker works, but the instruments do not sound realistic enough. After the private handoff test, compare a small optional recorded-instrument kit (drums, bass and keys) against the existing sounds. Reuse existing audio only where its rights allow redistribution, keep the sequencer and saved beats intact, and test sound, volume and load time on phone and desktop. Audit DJ separately. Keep existing pages, recordings, drafts and access rules intact; no new spend or publication while testing. Add a Chatterfriends hub link only after a stable destination is verified. |

### Manic Studio: music and video editing plan (owner, 10 December)

[Full Studio plan](docs/MANIC-STUDIO-MUSIC-AND-VIDEO-PLAN.md): keep the existing music tools, add cleared recorded instruments, and add local video trim, crop, thumbnail and filename controls with deliberate export. Keep original files and prior projects untouched, and add cloud handoff only after local editing passes. This is planning only while the source audit continues.

### Manic Studio: three private rehearsal checks (10 December)

1. **Editable beat:** [Draft #604](https://github.com/trevieisking/stream-bandit/pull/604) at `04df3c3380f3d3cae74d53d2a2d899096403dbbf` fixes pending import assignment, not persistence of completed audio. An isolated replay of the exact loader and playback functions showed Beat B playing Beat A's completed sample after opening B in the same tab. Add an A → B regression checking both the sound and filename, and an A → fresh tab regression checking that the right sample is restored or that Studio explicitly asks to reattach it. Preserve existing project files, stock presets and patterns. No personal samples should upload as part of opening or saving a beat.
2. **Rendered mix:** Play one short original mix locally on desktop and phone. Test the recorder's actual container and MIME type against the filename and the Records picker; Studio currently names downloads `.webm` regardless of the recorder's Blob type, and Records' picker and committed audio storage configuration omit `audio/webm`. This is a source finding, not a live-bucket or browser playback result. Do not merely rename the file extension.
3. **Private Records playback:** Start with a known-good WAV in the approved isolated environment to separate playback from export. Records currently defaults to Public; explicitly choose **Private · only me** before the test write, then verify playback by the intended viewer and no public listing. If the environment or visibility cannot be verified, do not upload. No live writes, format allowlist changes, account changes or costs as part of this rehearsal.

After those checks, compare the same short beat at matched volume with stock sounds and an optional recorded kit. Keep old sounds as defaults. The publisher-labelled CC0 candidates still need exact file/licence provenance before use: [drums](https://versilian-studios.com/virtuosity-drums/), [electric bass](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html), [piano](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) (CC0 bank only). This does not delay the existing Mux and Web Builder priority.

**Product separation (owner decision, 9 December):** Work through Stream Bandit one section at a time, starting with the existing Watch, Creator and Builder workflows. Give Chatternet its own product and entry point in a separate release after verifying its existing Social flows. Do not rename, move private data, change sign-in or remove working URLs as part of the separation. Each guide remains its own site and release queue, including Atlas, without streaming or developer tools in its navigation.

**Complete-file review:** Start with a non-sensitive file in the existing File Lab / Buddy Canvas path. Bind the exact repository, ref, path and source identity, then compare the complete text against the repository version before editing. A clipped paste, display preview or summary is not a full file. If the verified full file cannot fit in Canvas, use an exact repository checkout or verified repository file reads instead; do not replace any source with a fragment. Test Canvas on desktop using disposable files before making it the routine editor. Use normal draft GitHub branches and independent release checks; no Protected Writer preparation, queueing, invocation or gate changes. Record current failures separately and repair them only with focused, reversible changes.

**Payment boundary (owner decision, 9 December):** Keep a usable free viewer tier, with a clearly disclosed usage allowance; free does not mean unlimited. A small optional paid viewer tier is a proposal to model, not a launched price or approval to charge. The creator/hosting tier pays for publishing tools and the delivery it generates. Chatternet’s core stays free; its long-video economics are separate. Atlas and other game guides remain separate, with no new paywall or subscription approved. Keep Stripe, checkout, payments and plan assignment inactive until the intended viewer, creator and admin flows work, safety and costs are proven, and Trevor separately approves launch. This freeze does not hold back unrelated fixes that pass their own checks.

#### Creator catalogue, paywalls and policy (owner direction, 9 December)

- **Catalogue and media rights:** The intended public catalogue is creator-led, not a Stream Bandit-supplied movie/TV library. Public upload and private storage both require the rights or permissions applicable to the copy and use. For distribution, confirm medium, territories, term and, when applicable, the right to charge; original or licensed content only. The UK’s former blanket private-copying exception was [quashed](https://www.legislation.gov.uk/ukpga/1988/48/part/I/chapter/III/crossheading/general/2021-11-03). Private, no revenue and bought a copy are not substitutes for checking permission for an upload or copy. Keep any authorised personal media behind verified owner-only storage/playback, with no public preview, discovery or direct public playback URL. Plan a separate inventory and explicit cutover for existing assets, preserving originals and identifying links first; do not change visibility, remove or delete anything as part of this plan.
- **Viewing allowance and fair pricing:** Define the free viewer allowance in measurable terms, give clear notice before the cap and offer a genuine optional upgrade; no surprise charge or forced trial. A viewer cap does not bound the bill from many viewers, so also prove creator-level allowances and a platform-wide cost control, including anonymous starts, metering lag, and busy streams. Test with synthetic usage first; alerts are not enforcement. Keep the current pricing matrix read-only. Treat any future guide supporter offer as a separate decision.
- **Creator-controlled paywalls:** Add a future **Site owner → Monetisation** area in Web Builder (site owner role only, never Stream Bandit platform admin). Owners choose a site-wide default or selected eligible pages; preview the exact scope, list affected pages, show who gets paid, and publish explicitly. Exempt public policy, help, report and cancellation routes so a paywall cannot hide them. Use a verified onboarding flow such as [Stripe-hosted Connect onboarding](https://docs.stripe.com/connect/hosted-onboarding) if appropriate after deciding who sells, receives funds and handles refunds, disputes and taxes. Do not accept pasted API secrets, scripts or untrusted checkout code. Verify buyer entitlements and protected playback separately from checkout. Default off; no Stripe work or activation now.
- **Terms and review:** Reuse the existing Policy Centre and editor. Put licensing, acceptable use, reports, suspension/termination and appeals in the Terms or Acceptable Use Policy. Put data purposes, recipients, retention and user rights in the [Privacy Notice](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/), not the copyright rules. Give creators separate Terms and Privacy fields with preview, manual review, version history and approval before publication. Creator policies cannot override platform rules or applicable law. Define review/takedown, notice and challenge, repeat and serious violations, and distinguish lawful/required reporting from automatically reporting every breach. Follow [ICO guidance on disclosures to authorities](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/sharing-personal-data-with-law-enforcement-authorities/). Check [Ofcom’s Online Safety Act scope](https://www.ofcom.org.uk/os-toolkit/regulation-checker/regulation-checker) and obtain UK legal review before public uploads; terms alone do not discharge applicable obligations.

**Draft clause for review, not ready to publish:** “Upload, store or make available only content you have the rights and permissions to use in that way. We may restrict access to or remove content, suspend or terminate accounts for serious or repeated breaches, and report or disclose information when required or otherwise lawfully appropriate. Our reporting and complaints process explains how to notify us and challenge decisions.”

#### Hosting economics before Stripe (owner direction, 9 December)

A capped free viewer tier stays available; a paid viewer option is only a proposal. The eight entries and 24 add-ons in the [Pricing Feature Shop](plans-pricing-feature-shop-v7-11-3-test.html) are placeholders, not subscriptions, promises or approved entitlements. Free Viewer is not free to operate: budget its share of viewing against the supplying creator tier or a fixed platform budget. Viewer Plus must not make normal playback paid. **Platform Owner is an internal role, not a product: no payment can grant it or admin access.** No price, add-on, role, checkout, signup, Mux account, upload limit or runtime change in this draft.

**Use the actual Mux bill, not the plan name.** [Mux pricing](https://www.mux.com/pricing) and [unit rates](https://www.mux.com/docs/pricing/overview) distinguish ingest, stored minutes per month, and delivered minutes by resolution/quality. Basic on-demand input is free; Plus live input is billable, including streaming to an empty room. Live recordings also consume retained storage and later playback. The shared monthly delivery allowance and any PAYG/prepay credits belong to the business account; never grant each creator that allowance or depend upon credits for margin. Verify actual account terms, eligible discounts, taxes and invoiced currency from [Mux billing breakdown](https://www.mux.com/docs/pricing/report-on-mux-costs) before deciding whether to change providers or plans. Higher customer tiers increase allowed usage, not automatically the Mux subscription.

**Illustrative stress test, not sale prices or quotas.** The existing creator prices shown below are unapproved. Test at simultaneous full usage, no free minutes, no free/paid credits, no cold storage or volume discount, base Basic/Plus rates, and an illustrative adverse exchange input of **£0.85 per US$1**, not a current quote. On-demand uploads are Basic. Live is Plus at 1080p, with any retained recordings counted inside the stored inventory. For 720p use $0.0024 stored / $0.0008 delivered per minute; for 1080p use $0.003 stored / $0.001 delivered / $0.03125 live input per minute. No optional add-ons or Premium/4K. Compute fees before display rounding; sample UK standard card [Stripe Payments](https://stripe.com/gb/payments/pricing) plus pay-as-you-go [Stripe Billing](https://stripe.com/gb/billing/subscriptions/pricing): 2.2% of gross plus £0.20. Use actual card mix, refund/dispute costs, taxes and FX for sign-off. Last column is sensitivity at a hypothetical 20% collected tax, not tax advice or a determination of liability.

| Creator tier | Old preview price/month | Ceiling | Stored inventory min | Delivered min/month | Live input min/month | Mux estimate | Other-cost room at 30% contribution, no sales tax | Same at 20% collected tax |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Starter | £9.99 | 720p | 120 | 3,000 | 0 | £2.28 | £4.29 | £3.12 |
| Growth | £19.99 | 1080p | 480 | 8,000 | 0 | £8.02 | £5.33 | £3.00 |
| Pro | £39.99 | 1080p | 780 | 12,000 | 180 | £16.97 | £9.94 | £5.28 |
| Studio | £79.99 | 1080p | 1800 | 24,000 | 480 | £37.74 | £16.29 | £6.96 |
| Network | £149.99 | 1080p | 3600 | 50,000 | 900 | £75.59 | £25.91 | £8.41 |

Margin room = 70% of net revenue after collected tax, less Stripe fees and Mux. Remaining costs to measure are allocated platform/owner catalogue and free viewing, Supabase plus other hosting, email, moderation, support, refunds, disputes, payment FX and a spike reserve. This measures contribution, not profit after fixed overhead. Price floor for a hypothetical single tax rate t, gross variable payment fee f and fixed fee a: gross price >= (all non-payment costs in GBP + a) / ((1 - target margin)/(1 + t) - f); reject a non-positive denominator. Validate using actual invoices at the full-cap account mix, a viral title (one hour delivered to 1,000 concurrent viewers = 60,000 minutes), live with no viewers, retained recordings, refunds and adverse FX. Price increased resolution and simulcast separately if supported; price 4K VOD only after a bounded test, never imply 4K live.

**Launch gate:** Only ship a hosting tier when it pays its own way at full enforceable usage and the portfolio still covers its fixed costs. Reconcile each plan and add-on with measured, server-enforced delivered-minute, stored-minute, session, resolution and optional-feature limits; review how public playback and concurrent starts are safely handled when a host nears quota. Set clear warnings before caps; keep any paid top-up opt-in with a hard spend ceiling, never automatic. Cap new uploads/live sessions before costs run away and preserve existing media; never silently delete footage or unexpectedly charge viewers. Do not publish any quota that cannot be measured and limited. Test threshold, burst, metering lag, and failure behavior off production. Keep pricing/Stripe last, inactive until all approved user/admin flows work and Trev separately authorizes launch.

**Pricing history and market check (9 December):** There are two price ladders, not one. The [3 June preserved, researched shop](https://github.com/trevieisking/stream-bandit/blob/dbae900d65fc9057814267aca5c6b5e954a09342/plans-pricing-feature-shop-v7-11-3-test.html) has Creator Starter **£24**, Growth **£79**, Pro **£149** and Studio **£299** per month, plus managed Mux **£29/£69** and Live/Events **£39** packs. For example, Growth included three channels, custom domain and starter Web Builder. The [16 June no-Stripe placeholder change](https://github.com/trevieisking/stream-bandit/commit/31498c211a04387aaddf0687eb19a8f31faa34bd) introduced the lower ladder; the [current read-only shop source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plans-pricing-feature-shop-v7-11-3-test.html) shows **£9.99/£19.99/£39.99/£79.99** respectively. The 3 June checkpoint still documents the earlier £243 example bundle, not the current calculator. Keep both snapshots; do not restore historical pricing or take the placeholder ladder as approved. Remove any platform-owner price from the eventual product catalogue; it is an internal permission, not an entitlement for sale.

| Market comparator | Published regular USD | Monthly equivalent at the model's £0.85/$ stress input (not a spot quote) | Difference in what's sold |
| --- | --- | --- | --- |
| [Dacast](https://www.dacast.com/support/knowledgebase/how-does-annual-billing-work/) | Starter $468/year; Scale $1,980/year or $250 month-to-month | £33.15 Starter; £140.25 / £212.50 Scale | Streaming/hardware-facing benchmark with bandwidth and storage allowances; compare same delivered time and bitrate. |
| [Uscreen](https://www.uscreen.tv/pricing/) | Starter $49/month regular, up to 100 subscribers; Growth $149/month regular billed annually, plus $1.99 per subscriber | £41.65 Starter; £126.65 Growth base, or £295.80 at 100 paying subscribers before other fees | Membership/catalogue and live tools; per-subscriber pricing does not compare with free public viewer accounts. Temporary offer excluded. |
| [Vimeo OTT](https://vimeo.com/ott/pricing) | Starter $1 per paid subscriber/month, plus applicable charges | £0.85 per paying subscriber, or £85 at 100 before other fees | A commission/subscriber model, not the same public delivery or live package. |
| [Maestro](https://maestroiohelp.zendesk.com/hc/en-us/articles/51375942165787-I-d-like-to-upgrade-from-a-Free-to-a-Paid-Plan) | Current paid figures not verified; its [older comparison](https://www.maestro.io/blog/enterprise-video-platform) quoted $99/month for Scale | Historical £84.15 equivalent only | Best product-design match; current paid prices are shown in Maestro billing, not something to assume from old marketing. |

**Recommendation:** Start testing value from the researched ladder, not the cheaper placeholders. Original **£24 Starter** gives a plausible low-cost VOD + simple creator site; at the same fixture usage as the test above it leaves about **£13.79** for other costs while targeting 30% contribution (about **£10.99** at the hypothetical 20% collected tax). This is margin room, not measured profit. **£79 Growth** should earn its price with a real Builder, domain, channels/playlists and genuinely useful hosting allowance; compare add-on bundles as a whole and don't double-charge features already included. Test the Mux and live add-ons separately once metering is real. Never use the old admin-role bundle as a commercial feature list. No price or entitlement changed.



**Web Builder audit:** [Hub and all eleven owned routes](docs/STREAM-BANDIT-WEB-BUILDER-MENU-AUDIT.md). Reuse the existing single-video renderer as a starting point; prove the proposed channel/playlist sections in a private streaming-page preview first.

**Order:** (1) verify current entry points and one existing public video/creator site end-to-end in a private preview; (2) stage the smallest cross-links with no permission or backend change; (3) check each workstream's isolated fixes against exact evidence; (4) improve discovery, creator presentation and accessibility; (5) review upload/broadcast capacity, licensing, moderation and costs and verify the plan-to-access mapping before any paid release. Parallel workstreams keep their own draft and rollback checks.

**Menu cleanup is the final shared-shell pass.** Keep free Watch and the viewer Library separate from the owner's Supabase Library Editor. Put the catalogue editor alongside Mux Manager inside the existing Admin Centre. Keep distinct section purposes, avoid duplicate entries, and move operational read-only pages out of the main menu without deleting them; Pricing Matrix and Coming later are intentional informational exceptions. Follow the [final navigation pass](docs/STREAM-BANDIT-MENU-WALKTHROUGH.md#final-navigation-pass--owner-direction-9-december-2026). No access, billing, or live-menu change in this plan.

**Status and handoff:** current work is documentation and candidate review, not a live release. For each next change record its page owner, exact routes, draft PR/SHA, test results, release status, rollback and the smallest remaining step in this master plan or its linked evidence. One verified change per release where practical; check Android and desktop at the actual entry point and distinguish candidates from live versions. The [older long-term roadmap](STREAM-BANDIT-LONG-TERM-ROADMAP.md) and [feature recovery inventory](PLAN4_FEATURE_RECOVERY_INVENTORY.md) remain context, not second work queues. Sections 1–14 and the original protections below still apply.

### 0.1 What to build and test next — 9 December owner handoff

**Current priority (Trev, 10 December):** Chatternet’s private Feed and Groups preview comes first; Stream Bandit follows, with Mux Manager and Web Builder continuing as one creator workflow. Atlas stays in the rotation. Reproduce menu or wrong-version reports from the actual entry point against the current manifest. Keep unrelated fixes separate and existing release gates in place.

**Visual direction (Trev, 10 December):** Move Stream Bandit away from a dark, crowded all-purpose dashboard. Use a light neutral base and clear section accents, taking the wayfinding idea from Atlas without copying its skin: blue for Watch, purple for Studio, and green for the creator’s Mux Library as a starting point. Keep labels and icons meaningful without colour. Keep the actual video player background black, and use black text where needed for contrast; do not use black as the surrounding page background. Review one section on phone and desktop before spreading the palette. Keep the viewer platform and its creator workflow together; Chatternet keeps its familiar social layout and a separate release. Do not change routes, playback, access, payments or the live site as part of the design plan.

**Watch lobby design rehearsal (10 December):** Offline concept uses original video-shop artwork, lighter browsing shelves, and a pure-black mock player. Search, category filters, in-memory Watchlist, preview close and focus return passed at 390 and 1366 CSS px. The concept uses sample titles only and makes no external requests. The current Hub source includes test-only wording and uses the shared Theme Projector and Header Shell; keep the canonical route, auth, navigation, player and owner theme settings intact. Validate a page-scoped browsing treatment on the exact Hub preview before extending it into other sections. Do not ship the prototype, demo state, or copy sample titles into the catalogue.

**Watch acceptance — Recent shelf is not search (10 December):** Current Home reads only the newest 15 rows; Library reads up to 250 and Global Search reads up to 500 before their existing filters. Do not reuse the Home slice as search or advertise that any bounded listing covers every title. Use the existing viewer catalogue/search and the real title identifier. In the private candidate, choose one already authorised published recent title and one older than the Home window; test search → Details → Player 1 playback → Back and confirm one existing save/resume item still resolves without writing or resetting it. Check phone and desktop, ordinary viewer and allowed signed-out behaviour, and a fresh browser versus existing theme settings. Preserve the black player, data access and owner theme settings. Replace neither the public entry nor existing routes while the menu choices are undecided. Source-level audit only; these acceptance checks remain open.

**Previous priority (Trev, 9 December):** Finish Mux Manager and Web Builder as one creator workflow before starting Chatternet. Treat Sativa’s wrong-version or wrong-link notes as leads: reproduce each from the actual menu, confirm the canonical destination and selected record against the current manifest, and keep unrelated fixes separate. Atlas stays in maintenance.

**Builder entrance candidate:** [Draft #603](https://github.com/trevieisking/stream-bandit/pull/603), exact head `6de76611963ab274d90e68d238ec61ff6e3e1b5c`, replaces four example-page links in Admin Centre with the existing Hub entrance. Eight focused source/render checks passed. Stay draft until current exact-head checks and signed-in desktop/phone navigation are verified. Then prove the published Mux picker without an upload, followed by private preview without publishing. Admin locks, signup and payments remain as they are.

**Mux-to-Preview rehearsal (9 December):** Ran the existing tests from the exact [Mux picker `dc56a628`](https://github.com/trevieisking/stream-bandit/tree/dc56a6280e8644de670a752ae1e89bcd86fb602b) and [draft preview `86314ecd`](https://github.com/trevieisking/stream-bandit/tree/86314ecd028ff2c6cb876ee3dc9b53fb490ed367) candidates. Twelve passed; an additional joined fixture passed for choosing a published Mux title by ID without a URL, placing it in a synthetic playlist, previewing it as the owner, keeping the viewer snapshot unchanged, and rejecting a no-longer-published title and a different account. No live playback, catalogue writes, uploads or publishing occurred. Real signed-in acceptance still needs the exact staged picker, one existing title and a read-only playback test. Session storage is rehearsal only; no owner-private persistent draft store has been verified. Do not use the live Save + Publish button to test private Preview.

**Before-Play delivery check (10 December acceptance):** The [current Studio engine](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js#L39-L48) passes the HLS URL and attaches the player on render. A zero-network fixture of the exact hydration function observed a load and attach on first render and again when the video element was replaced; the same element did not reattach. The separate [published Full Preview renderer](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L89) sets a video source without an explicit preload policy. These findings do not establish a billed amount. The Mux Manager list only mounts its preview iframe via Play; check it separately.

In the isolated playback fixture, open Studio, switch panels, rerender and open Preview without Play, on desktop and phone widths. Log posters, playable manifests and actual media requests separately; require zero playable-media requests before Play. Press Play once: verify only the selected title loads and plays, and that the current public page stays unchanged. Check HLS, native video, Back and rerender. Confirm with one already-published, permitted title in the exact signed-in candidate once available; no upload, new plan or Publish. If early loading is reproduced in-browser, stage a separate click-to-load fix with poster, keyboard controls and cleanup intact. Don't infer that HTML preload alone stops an attached HLS player. [Mux counts delivered video even when unwatched](https://www.mux.com/docs/pricing/estimating-video-costs#minutes-delivered-not-minutes-watched). [Spending alerts](https://www.mux.com/docs/pricing/spending-alerts#timing-and-accuracy) warn but do not stop delivery, so cannot serve as our promised spend ceiling.


**Start in the existing Studio.** The demo showed the right interaction; it did not prove production integration. Trace Admin Centre → Mux Manager / owner catalogue → Editor without deleting any test videos, doing paid uploads, or touching billing. The first real acceptance flow is: an eligible existing creator picks one already-published Mux video from **Library** (no need to paste its URL), creates a playlist or channel under **Organise your content**, adds that section to a page or one-level subpage, chooses whether it appears in the menu, and previews the site as a viewer would see it. One icon rail with accessible labels; editable shared header and footer. Preview must leave the draft private. Publish is a separate, deliberate action only after the owner is happy and the release gate passes. No public signup; current admin locks stay in place.

| Order | Candidate and next proof | Do not infer |
| --- | --- | --- |
| 1. Restore Studio handoffs | [#599](https://github.com/trevieisking/stream-bandit/pull/599) Preview, Form Designer and Form Inbox with the selected page intact; [#593](https://github.com/trevieisking/stream-bandit/pull/593) Hub actions on the owned site. Recheck exact drafts with the normal authorised owner account before any runtime promotion. | A route exists or loads signed out ≠ the owned action works. Do not submit forms or click live Save + Publish in testing. |
| 2. Connect the media shelf | [#598](https://github.com/trevieisking/stream-bandit/pull/598) read-only, owner-bound picker for published Mux media. Check normal owner, separate account, signed-out view, and existing playback; verify what appears in Builder vs the viewer Library. [#597](https://github.com/trevieisking/stream-bandit/pull/597) is independently reviewable visual polish for Mux Manager. | Fixture data is not a live Mux import. Do not remove existing videos, expand upload limits, or change Mux billing. |
| 3. Prove private editing and preview | [#600](https://github.com/trevieisking/stream-bandit/pull/600) covers the isolated draft/preview/publish contract. Verify private revision storage and cross-account denial before wiring production writes. The prototype should then exercise Library → playlist/channel → page/subpage → menu/header/footer → preview. | Existing live **Save + Publish** is not Save Draft. Do not reuse broad published-page access as private draft storage. |
| 4. Connect the public experience | One verified public video → its channel → published creator site → back to Watch. Keep the viewer-facing Home/Library distinct from the owner's Supabase Library Editor and Mux Manager. | No guessed ownership, shared roles, new dashboard, or premature menu rewrite. |

**Separate workstreams:** Chatternet is its own social product with a familiar feed, friends, groups and galleries. Keep original image proportions where appropriate ([#596](https://github.com/trevieisking/stream-bandit/pull/596)), existing playback/fallback ([#594](https://github.com/trevieisking/stream-bandit/pull/594)), and private long-video upload research separate. Keep core Social and Movies free; any future paid long-video hosting is a separate decision. Route Manic Records/Studio to the separate Music inventory until verified; a launcher entry isn't launch approval. Code Labs remains the developer workspace: [#592](https://github.com/trevieisking/stream-bandit/pull/592) has complete-text fixture evidence, not a verified signed-in Canvas handoff. No Protected Writer, even for repair work. TCG [#591](https://github.com/trevieisking/stream-bandit/pull/591) remains independently gated; Atlas and future game guides do not join this site.

**Final shell pass only after the flows are verified:** one Watch group (free viewer Home and Library), one creator editing entry, one existing Admin Centre (Supabase Library Editor beside Mux Manager), plus clearly separate product entrances. Move diagnostic/read-only pages out of everyday navigation without deleting them; Pricing Matrix and Coming Later stay visible as informational exceptions. Keep existing access roles, URLs, and working footage. No Stripe, signup, payments or tier entitlements until the separate approval already stated above.

#### 9 December read-only QA — Studio to private Preview

**Evidence labels:** Live means a page observed on the production host from a normal signed-out browser, even when its title contains `TEST`. Source means repository inspection, not a signed-in production result. The numbered PRs below were open drafts at this check; none is a release pass. No app data or settings were changed.

| Step / exact page | Expected | Observed / status |
| --- | --- | --- |
| [Studio](https://chatterfriendsstreambandit.co.uk/overlay-route-truth-machine-v7-12-66-test.html) and [Web Builder Hub](https://chatterfriendsstreambandit.co.uk/web-builder-account-control-hub-v7-12-263-test.html) | Eligible creator opens Studio for their selected page; in-canvas Preview, Form and Form Inbox keep that page. | **Live, signed out:** Studio V7.13.021 showed “Web Builder access required”; Hub showed “Sign in first.” No selected-page or in-canvas button click was possible. Hub’s shared rail advertises the current owned links below, with the default `page=landing`; that is not proof that the inner Studio buttons work. |
| Studio → [Preview](https://chatterfriendsstreambandit.co.uk/web-builder-preview-owned-v7-12-257-test.html?page=landing) | Open the current owned preview for the same page, without publishing. | **Live destination opened directly:** “Sign in required before opening Web Builder Full Preview”; no page content rendered. The live screen describes itself as “Full published preview,” not proof of private draft Preview. **Main source:** inner Preview still targets `web-builder-shared-style-preview-v7-9-2-test.html?page=<slug>`. |
| Studio → [Form Designer](https://chatterfriendsstreambandit.co.uk/web-builder-form-designer-owned-v7-12-258-test.html?page=landing) | Open the owned Form Designer for the same page; no submissions during QA. | **Live destination opened directly:** the safe loader reached the Form Designer shell and displayed “Workspace lock.” No owned form was verified. **Main source:** inner Form still targets `web-builder-form-save-v7-12-94-test.html?page=<slug>`. |
| Studio → [Form Inbox](https://chatterfriendsstreambandit.co.uk/web-builder-form-inbox-owned-v7-12-258-test.html?page=landing) | Open the owned inbox for the same page, read-only. | **Live destination opened directly:** the safe loader reached Messages + Submissions, then “Sign in first.” No submissions were accessed. **Main source:** inner Inbox still targets `web-builder-form-submissions-v7-12-94-test.html?page=<slug>`. |
| [Admin Centre](https://chatterfriendsstreambandit.co.uk/admin-centre-command-deck-v7-12-121-test.html) → [Mux Manager](https://chatterfriendsstreambandit.co.uk/mux-manager-global-helpers-v7-10-7-test.html) / [Supabase Library Editor](https://chatterfriendsstreambandit.co.uk/supabase-library-home-header-form-fix-v7-12-34-test.html) | Use the authorised media tools and select one already-published Mux title in Studio Library; no pasted URL or upload. | **Live, signed out:** all three showed “Page protected.” The catalogue-to-Builder handoff and playback were not verified. **Draft [#598](https://github.com/trevieisking/stream-bandit/pull/598):** the owner-bound published-media picker is connected in the Studio candidate; no live page imports it. |
| Library → playlist/channel → [Owned Pages Manager](https://chatterfriendsstreambandit.co.uk/web-builder-pages-manager-owned-v7-12-256-test.html) → page/subpage → private Preview | An existing published video reference survives selection, placement and private Preview; the published viewer page stays unchanged. | **Live, signed out:** Owned Pages Manager and the separate main-app [Playlists](https://chatterfriendsstreambandit.co.uk/playlists-global-helpers-v7-5-2-test.html) and [Channels](https://chatterfriendsstreambandit.co.uk/channels-global-helpers-v7-5-3-test.html) routes showed “Sign in first.” Those main-app routes do not prove Studio placement. No playlist, channel, page or subpage was created. **Draft [#600](https://github.com/trevieisking/stream-bandit/pull/600):** isolated rehearsal only; no deployed UI or persistent private revision store proven. Do not use the existing `Save + Publish` for this test. |

**Buddy’s next checks, in order:** (1) On the exact [#599 draft](https://github.com/trevieisking/stream-bandit/pull/599) (`fdfc6d6e6895f66c7a78190a521cc2ad84c9d0cb`), use an authorised owner’s existing, non-default page. Confirm each inner Studio shortcut reaches the owned URL above with that same slug, then Back returns to Studio. [Main’s engine source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js) and [#599’s diff](https://github.com/trevieisking/stream-bandit/pull/599/files) show the legacy-to-current change; neither proves the signed-in click. In [#593](https://github.com/trevieisking/stream-bandit/pull/593), separately verify the published card’s Menu and Header/Footer buttons open different editors and retain the slug. (2) For #598, verify one already-published title is selectable through the authorised picker and actually plays; check the separate-account and signed-out views under the agreed test scope. (3) In an approved isolated draft runtime only, trace that reference through playlist or channel → page or one-level subpage → private Preview. Verify that Preview shows the correct item and that the existing public page is unchanged. No publish, form submission, uploads, deletions, account or payment changes as part of the live smoke check.

Chatternet was not audited in this pass.

#### 9 December follow-up — signed-in live QA

Normal approved account on the live host, desktop cloud browser. No saves, submissions, media playback, uploads, account changes or publishing. No private page titles, account details or inbox contents are included below.

| Exact page / action | Expected | Observed on live |
| --- | --- | --- |
| [Studio](https://chatterfriendsstreambandit.co.uk/overlay-route-truth-machine-v7-12-66-test.html) → Mobile preview | Resize the local preview without saving. | Studio mounted V7.12.116.4 and reported `previewDevice: mobile` after the button click. This is the Studio body/card preview, not a private whole-site preview. |
| Studio → Open Published Preview on arrival | A preview action should not send a creator to an unsaved placeholder. | Studio started with no saved page selected but the shortcut was clickable with `page=test-page`. The [legacy wrapper](https://chatterfriendsstreambandit.co.uk/web-builder-shared-style-preview-v7-9-2-test.html?page=test-page) forwarded to [owned Full Preview](https://chatterfriendsstreambandit.co.uk/web-builder-preview-owned-v7-12-257-test.html?page=test-page), which reported “Page not found in this workspace: test-page.” [Open Form at the default slug](https://chatterfriendsstreambandit.co.uk/web-builder-form-save-v7-12-94-test.html?page=test-page) likewise reported no saved page row. |
| Studio → choose existing Published page `landing` → Open Published Preview | Keep the selected slug and render the existing published page. | After the selection finished loading, the link updated to [legacy wrapper with landing](https://chatterfriendsstreambandit.co.uk/web-builder-shared-style-preview-v7-9-2-test.html?page=landing); it automatically forwarded to [owned Full Preview with landing](https://chatterfriendsstreambandit.co.uk/web-builder-preview-owned-v7-12-257-test.html?page=landing). Preview reported requested slug `landing` and one rendered block. This is **published Preview**, not proof of private draft access. |
| Studio → Open Form / Open Form Inbox on `landing` | Keep `landing` and navigate directly to the current owned Designer/Inbox. | Both kept `landing` after the selection loaded. Form opened the [Advanced Form route](https://chatterfriendsstreambandit.co.uk/web-builder-form-save-v7-12-94-test.html?page=landing) (V7.13.051); Inbox opened [the separate Form Inbox route](https://chatterfriendsstreambandit.co.uk/web-builder-form-submissions-v7-12-94-test.html?page=landing) (V7.13.054), rather than going directly to the owned rail’s routes. Navigation only; did not submit a form or check inbox contents. |
| [Admin Centre](https://chatterfriendsstreambandit.co.uk/admin-centre-command-deck-v7-12-121-test.html) → [Mux Manager](https://chatterfriendsstreambandit.co.uk/mux-manager-global-helpers-v7-10-7-test.html) / [Supabase Library Editor](https://chatterfriendsstreambandit.co.uk/supabase-library-home-header-form-fix-v7-12-34-test.html) | Approved account can open the media tools without uploads or edits. | Admin Centre’s Mux Manager link landed correctly; **Open Mux Asset Library** opened its overlay. The separate Library Editor page and [Pages Manager](https://chatterfriendsstreambandit.co.uk/web-builder-pages-manager-owned-v7-12-256-test.html) also loaded. Opening those tools does not prove an import into Studio. |
| [Studio](https://chatterfriendsstreambandit.co.uk/overlay-route-truth-machine-v7-12-66-test.html) → Add Block → playlist/channel → page/subpage → private Preview | Pick an existing published Mux title without pasting a URL, place it and preview privately. | Read-only inspection of Add Block showed **Video** described as “Playable MP4, Mux stream or HLS URL.” No Mux Library or playlist/channel chooser was found in that drawer. Stopped before adding any block or changing a page. This live test does not establish the end-to-end workflow; #598 and #600 remain distinct draft work. |

**Handoff to Buddy:** The existing #599 is still the direct-link fix; don't treat the working legacy Preview redirect on an existing published page as a pass for the draft. Retest the exact #599 candidate using `landing`. Separately check the no-page-selected state: disable page-specific shortcuts or prompt for a saved page instead of following `test-page`. Check that a slow page switch cannot leave old shortcut targets clickable while the new slug is loading; the targets in this run did update once the saved page finished loading. Then verify the picker and the private rehearsal using the isolated flow above. No Chatternet check in this pass.

#### 9 December route sweep — Watch entry and creator handoff

Scope: live desktop navigation from the approved session; source checked against [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). These are incremental findings, not a whole-site pass. No live edits, access changes or state-changing controls.

| Exact entry | Expected | Live observation | Proposed handoff / acceptance |
| --- | --- | --- | --- |
| [Published Home Page in owned Full Preview](https://chatterfriendsstreambandit.co.uk/web-builder-preview-owned-v7-12-257-test.html?page=landing) → **Start Watching** | Open the canonical viewer Home. | Clicking opens [the old Watch shell path](https://chatterfriendsstreambandit.co.uk/home-watch-shell-v6-32-test.html), which displays GitHub Pages “File not found.” Opening [the canonical viewer Home](https://chatterfriendsstreambandit.co.uk/home-global-helpers-v7-4-4-test.html) independently worked in this session. This proves the button failure **in owned published Preview**; the public creator renderer was not checked. | Update the published landing CTA through its owning route/data after approval, not via a guessed global redirect. Verify the same CTA from the authorised published preview and, if it exists, the public creator page, plus Back, on desktop and phone. |
| [Admin Centre](https://chatterfriendsstreambandit.co.uk/admin-centre-command-deck-v7-12-121-test.html) → **Web Builder** tab → **Studio** / **Owned Preview** | Open the creator workspace or preview for a valid selected page, not an example placeholder. | The Studio card click opened [the compatibility wrapper with `page=test-page`](https://chatterfriendsstreambandit.co.uk/web-builder-studio-v7-12-252-test.html?page=test-page), whose **Open Studio** points to [Studio with the same placeholder](https://chatterfriendsstreambandit.co.uk/overlay-route-truth-machine-v7-12-66-test.html?page=test-page). The adjacent Owned Preview card also advertises [`page=test-page`](https://chatterfriendsstreambandit.co.uk/web-builder-preview-owned-v7-12-257-test.html?page=test-page), the missing page confirmed in the earlier pass. | Keep **Admin Centre → Media** for Mux Manager and the owner catalogue. Provide one **Open Web Builder** handoff to the [Builder Hub](https://chatterfriendsstreambandit.co.uk/web-builder-account-control-hub-v7-12-263-test.html), then let eligible creators choose an existing page before seeing page-specific Studio and Preview actions. Keep old routes for compatibility and preserve gates. This Admin entry is distinct from the inner Studio shortcuts in #599. |
| [Root launcher](https://chatterfriendsstreambandit.co.uk/) and [viewer Home](https://chatterfriendsstreambandit.co.uk/home-global-helpers-v7-4-4-test.html) | Different jobs should be named differently. | Both live tabs are titled **Stream Bandit Home** (different version numbers). The launcher also shows **Open Library** twice, both to the [same viewer Library](https://chatterfriendsstreambandit.co.uk/library-global-helpers-v7-4-8-test.html). | During the existing final shell pass, label the root as the launcher and reserve viewer Home for **Watch**. Keep one clearly named primary Library entry in the main Watch group. Don't merge pages, change URLs or alter access. |

Continue the route sweep with Watch/Browse discovery and Group Play, then Creator/Review, account/help/accessibility and remaining admin routes. The Mux-to-Studio workflow remains one joined creator journey with separate authorised tools. Chatternet remains a separate product and has no new findings in this pass.



#### 9 December route sweep — keep the selected search result

**9 December 2026, 16:42 UK — live, signed-in desktop; source compared with [main](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d).** No playback, queue change, save, account change or other data write. Mobile and ordinary viewer roles were not tested in this pass.

| Control / exact entry | Expected | Actual |
| --- | --- | --- |
| [Global Search](https://chatterfriendsstreambandit.co.uk/global-search-global-helpers-v7-4-9-test.html) → **Playlist** / **Channel** → result card **Open** | Open the named result, or make it clear the button only opens the directory. | Both chips showed the right result type, but the two playlist cards all exposed the same bare [Playlists URL](https://chatterfriendsstreambandit.co.uk/playlists-global-helpers-v7-5-2-test.html), and the two channel cards all exposed the same bare [Channels URL](https://chatterfriendsstreambandit.co.uk/channels-global-helpers-v7-5-3-test.html). Clicking one of each opened the current section, but passed no item identity. The playlist opened without the clicked item selected. The section Back button returned to Global Search and reset each chip to **All**. [Search source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L249-L255) confirms no channel or playlist identifier is emitted. |
| **Library** tab → one movie card’s **Details** and **Play** | Each action names the intended current route and carries the same title identity. | [Viewer Library](https://chatterfriendsstreambandit.co.uk/library-global-helpers-v7-4-8-test.html) loaded; the rendered card’s links pointed to current Details and Player 1 with the same movie ID. This verifies link binding only: did not start playback, select a playlist queue or assert Back from a player. |

**Buddy handoff:** either preserve the selected channel/playlist using a supported identity on the destination under the existing access rules, or use honest temporary labels **Browse Channels** and **Browse Playlists**. Preserve the search query and chip on Back without changing global history semantics. Acceptance: in desktop and phone views, pick two distinct results in each category, confirm each opens or focuses its own permitted item (or is labelled as directory-only), then go Back and confirm the prior query and chip remain. Keep bare **Details** and player menu links separate from content-linked actions in the final shell work; opening the correct player build alone does not verify the correct title or queue. No Chatternet changes or test in this pass.



### 9 December route sweep — Browse and Group Play labels

**Live, signed in as admin on desktop, 9 December 2026 at 18:43 UTC.** Compared with production source `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d` and section 8. This is a route and copy check, not a release or playback test.

- [Viewer Library](https://chatterfriendsstreambandit.co.uk/library-global-helpers-v7-4-8-test.html) → footer **Browse** opens the Browse panel. All four links landed where their labels say: [Genres](https://chatterfriendsstreambandit.co.uk/genres-clean-machine-v7-12-45-test.html) V7.12.283, [Global Search](https://chatterfriendsstreambandit.co.uk/global-search-global-helpers-v7-4-9-test.html) V7.12.284, [About](https://chatterfriendsstreambandit.co.uk/about-global-helpers-v7-4-7-test.html) V7.12.285 and [Supabase Library Editor](https://chatterfriendsstreambandit.co.uk/supabase-library-home-header-form-fix-v7-12-34-test.html) V7.12.279. The shared header **Browse** repeats this mix. Expected: viewer discovery and owner catalogue maintenance should be easy to tell apart. Tie the existing final menu cleanup to **both** shells: move the editor entry out of Browse and keep it alongside Mux Manager in Admin Centre behind its existing access checks. Keep Genres and Search easy to reach without entering an admin tool. This signed-in admin pass does not establish what a viewer can see or open.
- Viewer Library → shared menu → **Group Play** resolved to [Playlists](https://chatterfriendsstreambandit.co.uk/playlists-global-helpers-v7-5-2-test.html) V7.12.292, [Channels](https://chatterfriendsstreambandit.co.uk/channels-global-helpers-v7-5-3-test.html) V7.12.293, [My Channel](https://chatterfriendsstreambandit.co.uk/my-channel-clean-machine-v7-12-47-test.html) V7.12.294 and [Collections](https://chatterfriendsstreambandit.co.uk/collections-clean-machine-v7-12-51-test.html) V7.12.295. Each page’s **Back** returned to Library when entered from there. The on-page rail also opened the correct four versions in a loop. The old-looking filenames are current routes, not defects.
- **New wording mismatch:** on the current Channels page the footer copy still says “No index/registry promotion,” although Channels is already reachable through the live shared menu and rail, and current [Platform Entry source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index.html) links it and advertises the Group Play V7.13.101 pass. The shared rail is also named “Creator group page links” for assistive technology, even on signed-in browse pages. Expected: the route and its wording describe the same current state. Keep the current URL and build; remove the obsolete promotion claim from Channels’ on-page copy and call the shared rail **Group Play navigation** so it matches the menu, without renaming any creator-only controls.

**Acceptance:** on desktop and Android, both Browse surfaces take viewers to discovery, while the editor is reached via Admin Centre only as allowed; Group Play names match across the menu, rail and pages. Click the four Group Play routes and Back from Library to confirm the same destinations. Player 2 opening/playback, queue, creator writes, signed-out/standard-viewer behaviour and mobile were not tested in this pass.


### 9 December route sweep — Creator links and Rulebook tab state

**Live signed-in admin, desktop, 9 December 2026 at 20:42 UTC**, compared with main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d` and the existing Creator Group plan. Navigation only.

- [Playlists](https://chatterfriendsstreambandit.co.uk/playlists-global-helpers-v7-5-2-test.html) → shared header **Creator** → [Submit Video](https://chatterfriendsstreambandit.co.uk/submit-video-clean-machine-v7-12-79-test.html) V7.12.289, [Rules](https://chatterfriendsstreambandit.co.uk/rules-clean-machine-v7-12-82-test.html) V7.12.291, and [Review Queue](https://chatterfriendsstreambandit.co.uk/review-queue-clean-machine-v7-12-80-publish-test.html) V7.12.290. All settled on the corresponding current build; each page's **Back** returned to Playlists. From Rules, footer **Creator** also opened the same three builds and the current [My Channel](https://chatterfriendsstreambandit.co.uk/my-channel-clean-machine-v7-12-47-test.html) V7.12.294. The header descriptions “Passed direct poster upload + direct submission”, “Passed workflow checkpoint”, and “Passed publish to Library” are test notes, not user-facing descriptions. Use plain descriptions of the destination, including that Review Queue is for authorised reviewers. Do not change its access rules.
- **New accessibility finding:** Rules → **Truth tabs**: all 15 buttons switched to the correct same-page panel, including **Submission** and **Review**. The selected control only gets the visual `active` class; no accessible selected or pressed state was exposed in the live DOM. The summary shortcut **Platform Map** correctly opened the same panel as the tab, but both controls have the same accessible name, as do several other shortcuts. Compare [current Rulebook source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-clean-machine-v7-12-82-test.html). Expected: keyboard and assistive-technology users can identify the current panel and tell shortcuts from the tabs. Keep the current route and content; group or label shortcuts distinctly and expose selection using either a complete accessible tab pattern or pressed buttons with associated panels. Acceptance: select Submission, Review, and Platform Map with keyboard and verify the selected state and corresponding panel; then check Android TalkBack. Do not treat changing the visual styling alone as a pass.

**Not exercised:** uploads, submission, approval, publishing, preview/playback, Player 2, non-admin access and mobile. No app records changed.


### 9 December route sweep — Account naming and help paths

**Live, signed-in admin, desktop, 9 December 2026 at 22:42 UTC**, compared with main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Read-only navigation and panel checks.

- Shared header **Account → Account Settings** and [Settings Hub](https://chatterfriendsstreambandit.co.uk/settings-platform-control-hub-v7-12-85-test.html) **Profile Settings** both reached [Account Settings](https://chatterfriendsstreambandit.co.uk/profile-settings-live-ready-v7-12-90-test.html), V7.12.300.26, after the loading gate. The settled page is titled **Account Settings** and has separate **Account** and **Profile** controls. Actual mismatch: the Hub's rail says **Profile Settings** and its Account panel advertises **Open Profile Settings**, but the rail click landed on the general account screen with **Account sign-in**, not a dedicated Profile page. Use **Account Settings** for this route in the Settings Hub rail, card and explainer; keep **Profile** for the distinct in-page panel. Preserve the URL and the existing sign-in and profile access rules. Acceptance: click each entry from the header and Hub; settled title and button wording agree, and the Profile control is discoverable inside Account Settings.
- The **Settings** gear opened Settings Hub V7.13.031; Back from a clean entry returned to About. Hub **Account** showed Account and profile, and all seven Hub panels showed content matching their labels. Like the Rulebook case above, this set does not expose selected/pressed state; cover Settings Hub in the same accessibility retest rather than creating a separate tab design. No account changes, sign-out, or comfort settings exercised.
- [About](https://chatterfriendsstreambandit.co.uk/about-global-helpers-v7-4-7-test.html) V7.12.285 → **Quick help paths** → **Open Accessibility** reached [Accessibility](https://chatterfriendsstreambandit.co.uk/accessibility-clean-machine-v7-12-44-test.html) V7.12.229, the same destination as the header icon. **Open Policy Documents** reached [Policy Documents](https://chatterfriendsstreambandit.co.uk/policy-documents-centre-v7-12-119-test.html) V7.12.296.4. Both returned to About with Back. Remaining About tabs, other help cards, policy previews, signed-out access and Android were not tested here.


### 10 December route sweep — About help buttons

**Live desktop, signed-in admin, 10 December 2026 at 00:42 UTC;** compared with [About source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-global-helpers-v7-4-7-test.html) on main.

- [About](https://chatterfriendsstreambandit.co.uk/about-global-helpers-v7-4-7-test.html) V7.12.285 → **Quick help paths**: **Open Library**, **Open Genres** and **Open Search** correctly reached [Library](https://chatterfriendsstreambandit.co.uk/library-global-helpers-v7-4-8-test.html) V7.12.173, [Genres](https://chatterfriendsstreambandit.co.uk/genres-clean-machine-v7-12-45-test.html) V7.12.283 and [Global Search](https://chatterfriendsstreambandit.co.uk/global-search-global-helpers-v7-4-9-test.html) V7.12.284; each page's **Back** returned to About. **Overview**, **Policies**, **Forms**, **Rules** and **Debug** all showed the matching same-page panel. Include About in the existing shared tab-state accessibility retest; no new tab design.
- **New action-name mismatch:** **About → Forms** displays seven distinct topics but all seven buttons have the same accessible name, **Open Form**, with no topic in the name. In the live accessibility tree this made **Contact Us**, **Report Playback Problem**, **Accessibility Feedback** and the other actions indistinguishable when navigating by buttons. The source gives them separate form identifiers; this is not a wrong-form destination claim. Expected: visible button labels or names such as **Open Contact Us form** and **Open playback report form** distinguish all seven, and the heading after opening matches the topic. Acceptance: check by keyboard and Android TalkBack; verify each name and its draft heading without opening the external mail app or sending. Keep the existing email-only handoff.

#### 11 December follow-up — Name each field in the About email draft

- **Checked 11 December 2026, 08:41 UK · source only.** [About → Forms](https://chatterfriendsstreambandit.co.uk/about-global-helpers-v7-4-7-test.html), V7.12.285, main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. The [draft modal’s four visible labels](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-global-helpers-v7-4-7-test.html#L203-L220) are siblings without `for` or another naming association. This is separate from the duplicate **Open Form** button names: [opening a topic updates the displayed labels and moves focus to the subject field](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-global-helpers-v7-4-7-test.html#L261-L275), but that field has no programmatic name from the visible label. The public text reader could not open About in this pass; desktop and Android assistive-technology behaviour were not retested.
- **Acceptance:** associate all four labels with their existing fields, retaining topic-specific wording. In an isolated preview, open **Contact Us** and **Report Playback Problem** on desktop keyboard and Android TalkBack. Verify that the focused field is announced as **Reason** or **Movie title / page URL**, respectively, and that name, email and message/details fields have meaningful names. Close without opening an email draft, collecting details, or sending anything. Keep the existing email-only handoff.

- **Not run:** form opening or email handoff, Player 1 or playback, and mobile/signed-out coverage. No application state changed.

### 10 December route sweep — Policy Reader loading vs publication

- **10 December 2026, 02:42 UK, live desktop browser, signed in; source compared with main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`.** On [Policy Documents](https://chatterfriendsstreambandit.co.uk/policy-documents-centre-v7-12-119-test.html) V7.12.296.4, all seven **Read published** links settled on Public Policy Reader V7.12.296.5 with the right policy selected and a confirmed published document. Reader routes: [Terms](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=terms), [Privacy](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=privacy), [Cookies](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=cookies), [Family Watch](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=family-watch), [Cancellation](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=cancellation), [Creator Rules](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=creator-content), [Accessibility](https://chatterfriendsstreambandit.co.uk/policy-reader-v7-12-119-test.html?policy=accessibility). Back returned to Policy Documents each time.
- **New finding:** while each published lookup was still running, the reader showed **“This policy is not published yet”** and **“status: fallback”**, then replaced them with the published document. Expected: a neutral **Loading published policy…** state until the lookup has settled. [Exact reader source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-reader-v7-12-119-test.html) calls `render(null,'fallback')` before awaiting the published-only query. Keep the same routes and published-only protections. Show the unpublished fallback only on a confirmed empty result; show a separate retryable message on read errors. Acceptance: under slow loading, published Terms and Privacy never show the unpublished state; verify empty/error cases with fixtures only, then keyboard/mobile. Give the seven card links names that include the policy title.
- **Pricing coverage, not a release sign-off:** signed-in shared Menu → **Pricing Matrix (Pricing info only; no payments)** reached the live-hosted [Feature Shop / Pricing Preview](https://chatterfriendsstreambandit.co.uk/plans-pricing-feature-shop-v7-11-3-test.html) V7.12.300.28. Overview, 8 Plans, 24 Add-ons, Idea Bank, Gate Preview, Readiness and Debug showed the matching informational panels; Back returned to Policy Documents. The page explicitly says there is no payment provider. Include pricing in the already logged selected-panel accessibility retest. Package-building controls, checkout, Policy Admin, visitor/mobile views and all writes were not tested.

### 10 December route sweep — Put Mux Manager beside the owner catalogue

- **10 December 2026, 04:42 UK, live signed-in desktop; [main source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/admin-centre-command-deck-v7-12-121-test.html).** In [Admin Centre](https://chatterfriendsstreambandit.co.uk/admin-centre-command-deck-v7-12-121-test.html) V7.12.300.4, **Admin Group** holds the [Mux Manager](https://chatterfriendsstreambandit.co.uk/mux-manager-global-helpers-v7-10-7-test.html) card alongside readiness and backup tools. **Media / Library** has the [Supabase Library Editor](https://chatterfriendsstreambandit.co.uk/supabase-library-home-header-form-fix-v7-12-34-test.html), then the viewer [Public Library](https://chatterfriendsstreambandit.co.uk/library-global-helpers-v7-4-8-test.html) and six other viewer links, but no Mux Manager card. This is the exact tab split behind the already agreed owner-media regrouping; it is not another Builder entrance bug. The Media / Library cards also all expose the same link name, **Open**.
- **Smallest change:** in the existing Admin Centre, put **Mux Manager** and **Supabase Library Editor** together under **Media / Library**; keep the viewer shortcuts separate and clearly labelled, with their normal destinations in Watch/Browse. Give card links specific names such as **Open Mux Manager** and **Open Supabase Library Editor**. Keep existing URLs, the shared rail and access checks. Include Admin Centre in the selected-panel accessibility retest. Acceptance: signed-in desktop and phone users find both owner tools in one tab, distinguish them from the viewer Library, and can identify and open each link by keyboard or TalkBack. No uploads, playback, account actions, permission changes or publishing were tested.
- **Draft follow-up only:** [#603](https://github.com/trevieisking/stream-bandit/pull/603) and [#599](https://github.com/trevieisking/stream-bandit/pull/599) remain open at the previously logged heads. #603 changes the Admin Centre Builder cards; #599 changes three inner Studio shortcut destinations. Neither changes the Media / Library grouping, and neither was tested as a running draft or called live.

### 10 December independent browser check — Builder footer and viewer routes

**Observed 15:28–15:30 UTC · live host · desktop Chrome, 1348 × 936 CSS px · normal signed-in owner session.** Compared with main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Entry: [News Feed](https://chatterfriendsstreambandit.co.uk/news-feed-social-v7-13-001-test.html), a page with the shared Stream Bandit footer. This extends the Admin Centre placeholder finding to a second entry surface. [Draft #603](https://github.com/trevieisking/stream-bandit/pull/603) changes the Admin Centre file, not this footer.

| Control | Expected | Observed on the live host |
|---|---|---|
| Builder → Hub | Open workspace without guessing a slug. | [Hub](https://chatterfriendsstreambandit.co.uk/web-builder-account-control-hub-v7-12-263-test.html) V7.13.003 settled on “Your Web Builder workspace”. |
| Builder → Pages Manager / Theme Studio | Open the named manager or global theme tool. | [Pages Manager](https://chatterfriendsstreambandit.co.uk/web-builder-pages-manager-owned-v7-12-256-test.html) V7.13.030 opened the manager. [Theme Studio](https://chatterfriendsstreambandit.co.uk/web-builder-theme-studio-controls-v7-8-9-test.html) V7.13.035 settled on Theme Studio after the sign-in gate loaded. No settings changed. |
| Builder → Published Preview / Form Designer / Form Inbox | Choose a valid owned page or show a clear page picker if none was selected. | [Preview](https://chatterfriendsstreambandit.co.uk/web-builder-preview-owned-v7-12-257-test.html?page=test-page) V7.13.028 reported “Page not found in this workspace: test-page”. [Form Designer](https://chatterfriendsstreambandit.co.uk/web-builder-form-designer-owned-v7-12-258-test.html?page=test-page) settled on its designer with “No page found in this workspace: test-page”. [Form Inbox](https://chatterfriendsstreambandit.co.uk/web-builder-form-inbox-owned-v7-12-258-test.html?page=test-page) V7.13.050 opened a broad inbox shell labelled for submissions on `test-page`; no inbox content or actions checked. |
| Watch → Home / Library | Open the named viewer page. | [Home](https://chatterfriendsstreambandit.co.uk/home-global-helpers-v7-4-4-test.html) V7.12.159 and [Library](https://chatterfriendsstreambandit.co.uk/library-global-helpers-v7-4-8-test.html) V7.12.173 opened their named pages. |
| Watch → Details | Show details for a selected title, or help the viewer select one if entered globally. | [Details](https://chatterfriendsstreambandit.co.uk/details-clean-machine-v7-12-38-test.html?title=Details&v=173) V7.12.174 settled on “Details target not found. Open a movie from Library first.” This was the global footer, not the title-card Details link. |
| Browse → Genres / Global Search / About | Open the three named screens. | [Genres](https://chatterfriendsstreambandit.co.uk/genres-clean-machine-v7-12-45-test.html) V7.12.283, [Global Search](https://chatterfriendsstreambandit.co.uk/global-search-global-helpers-v7-4-9-test.html) V7.12.284, and [About](https://chatterfriendsstreambandit.co.uk/about-global-helpers-v7-4-7-test.html) V7.12.285 reached the named screens. No searches or content playback performed. |

**Acceptance for Buddy:** For page-specific footer shortcuts, preserve a validated selected slug, otherwise send to the workspace picker instead of `test-page`. The global Details shortcut should lead to Library or a title picker when no title is selected; a real title card must still carry its existing title identity. Recheck from Feed and a viewer page, including Back. Mobile, separate accounts, private preview of a real draft, playback/history, saving, submissions, uploads and publishing were not tested.

### 10 December focused follow-up — Admin Centre to Builder and Mux

**Stream Bandit · live · desktop Chrome, 1348 × 936 CSS px · existing signed-in owner session · 15:36–15:38 UTC.** Origin: [Admin Centre V7.12.300.4](https://chatterfriendsstreambandit.co.uk/admin-centre-command-deck-v7-12-121-test.html).

| Control | Expected | Observed |
|---|---|---|
| Web Builder tab → Web Builder Hub / Open | Open a workspace without a sample page slug. | [Hub V7.13.003](https://chatterfriendsstreambandit.co.uk/web-builder-account-control-hub-v7-12-263-test.html) settled on “Your Web Builder workspace”. The tab still advertises page-specific Studio, Owned Preview, Form Designer and Form Inbox links with `page=test-page`. This confirms the existing Admin Centre note, not a fresh regression; [draft #603](https://github.com/trevieisking/stream-bandit/pull/603) is not live proof. |
| Admin Centre top rail → Mux Manager → Open Mux Asset Library | Open the owner media tools and library, not the viewer Library. | [Mux Manager V7.12.308](https://chatterfriendsstreambandit.co.uk/mux-manager-global-helpers-v7-10-7-test.html) opened, the “Mux Asset Library” panel appeared, and Close returned to the same page. No records or asset identifiers copied. |
| Mux Manager → Channels / Playlists / Collections | Open the target panel. For the joined workflow, provide a clear route back into Builder without losing the chosen context. | Same Mux URL, heading “Channel, playlist and collection targets”. No Web Builder continuation was visible in that panel during this check. No media/target was selected, so post-selection behavior is not verified. [Draft #598](https://github.com/trevieisking/stream-bandit/pull/598) is a temporary Builder preview candidate, not proof of durable placement. |

**Acceptance:** Use the real owned-page picker when there is no selected page. For video creators, verify a deliberate hand-off from existing owned media into the intended playlist/channel and owned page context without publishing; do not require Mux for website-only Builder users. No account/lock changes, media selection, write controls, playback, private-preview publication or mobile testing.

### 10 December route sweep — Give Group Play a safe Back fallback

**Stream Bandit · checked 2026-12-10 18:41 UTC · source and isolated handler test, main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`.** This is the **in-page Back** button on a direct entry, not browser Back after following Global Search.

| Origin and control | Expected | Observed in exact source handler with no prior history |
| --- | --- | --- |
| [Playlists V7.12.292](https://chatterfriendsstreambandit.co.uk/playlists-global-helpers-v7-5-2-test.html) → **Back** | Use a neutral fallback within Watch or Group Play when there is no page to go back to. | Navigates to the [Creator Review Queue V7.12.290](https://chatterfriendsstreambandit.co.uk/review-queue-clean-machine-v7-12-80-publish-test.html), unrelated to a viewer’s playlists. |
| [Channels V7.12.293](https://chatterfriendsstreambandit.co.uk/channels-global-helpers-v7-5-3-test.html) → **Back** | Same neutral fallback when there is no prior page. | Navigates to Playlists. Both screens already offer [Hub](https://chatterfriendsstreambandit.co.uk/home-global-helpers-v7-4-4-test.html) in their rail. |

**Evidence:** [Playlists source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html) and [Channels source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/channels-global-helpers-v7-5-3-test.html). Ran the unmodified Back handlers with stub histories of length 1 and 2; both call browser Back at length 2. No live click, signed-in role or device tested in this pass; no app data accessed or changed.

**Neighboring routes (same-source follow-up):** [My Channel V7.12.294](https://chatterfriendsstreambandit.co.uk/my-channel-clean-machine-v7-12-47-test.html) falls back to Channels and [Collections V7.12.295](https://chatterfriendsstreambandit.co.uk/collections-clean-machine-v7-12-51-test.html) falls back to My Channel. The same isolated handler check found both call browser Back when history length exceeds one. These destinations may be intentional. Because an ordinary location assignment can add history, a second Back may return to the original page; this is a source inference, not a live browser result.

**Acceptance:** In a fresh tab, test in-page Back from each of Playlists, Channels, My Channel and Collections. When there is no previous page, prefer the existing viewer Hub or an explicitly intended Group Play landing, not Creator Review Queue. If the fallback is a parent page, its next Back should not bounce to where the user started. Separately enter through Watch or Search and confirm Back restores the actual previous page and any chosen filter. Check ordinary viewer access on desktop and phone; leave creator gates unchanged.


### 11 December route sweep — Keep Accessibility preview visible until Save

**Source-only · 11 December 2026 UK · main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`.** In [Accessibility V7.12.229](https://chatterfriendsstreambandit.co.uk/accessibility-clean-machine-v7-12-44-test.html), the text-size and contrast sliders and **Apply Preview** should show an unsaved change on this page. [`applyPreview` calls `paintState`, which calls `helper` and refreshes the projector](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/accessibility-clean-machine-v7-12-44-test.html#L53-L61). The [projector's refresh](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L59-L115) reads saved values and reapplies the text-scale and contrast variables, so the page can report **Preview applied** while those values have already reverted. The [periodic projector refresh](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L335-L355) also restores saved values. The public text snapshot returned older V7.12.227; it does not establish current serving or live behaviour. No account, browser preferences, or data changed.

**Acceptance:** In an isolated desktop and phone candidate, start with saved 100% and standard contrast. Set 120% and strong contrast, then apply preview. Verify the sample still visibly reflects both after at least six seconds, while saved values and a separately opened page stay unchanged. Separately verify **Save Global Readability** persists both and leaving without saving discards the preview. Keep Theme Studio colours and existing keys intact.

## 1. Current rollback checkpoints

Strong rollback checkpoints now available:

- `CHECKPOINT-GROUP-PLAY-AUTH-GATE-FULL-PASS-V7-13-101.md`
- `CHECKPOINT-CREATOR-GROUP-AUTH-GATE-FULL-PASS-V7-13-095.md`
- `CHECKPOINT-MUX-MANAGER-LIVE-CANDIDATE-V7-13-090.md`
- `CHECKPOINT-BROWSE-GROUP-AUTH-GATE-FULL-PASS-V7-13-085.md`
- `CHECKPOINT-WATCH-GROUP-AUTH-GATE-FULL-PASS-V7-13-080.md`

Three older checkpoint files were deleted before the Group Play rollback point was created:

- `CHECKPOINT-FOCUSED-SCOPE-ZERO-MISSING-V7-12-56.md`
- `CHECKPOINT-LIVE-APP-ROLE-LOCK-PLAN-V7-12-64.md`
- `CHECKPOINT-WEB-BUILDER-PAGES-MANAGER-START-V7-12-107.md`

The first Group Play checkpoint `CHECKPOINT-GROUP-PLAY-AUTH-GATE-FULL-PASS-V7-13-100.md` was replaced after the Collections source-format correction so the active rollback point matches the current readable source.

## 2. Source of truth hierarchy

Future decisions must start from:

1. `CURRENT-APP-MANIFEST-V7-12-180.md`
2. `STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md`
3. Current page source fetched directly from GitHub or complete user-supplied full file
4. Browser smoke test result
5. `CHECKPOINT-GROUP-PLAY-AUTH-GATE-FULL-PASS-V7-13-101.md`
6. `CHECKPOINT-CREATOR-GROUP-AUTH-GATE-FULL-PASS-V7-13-095.md`
7. `CHECKPOINT-MUX-MANAGER-LIVE-CANDIDATE-V7-13-090.md`
8. `CHECKPOINT-BROWSE-GROUP-AUTH-GATE-FULL-PASS-V7-13-085.md`
9. `CHECKPOINT-WATCH-GROUP-AUTH-GATE-FULL-PASS-V7-13-080.md`

Direct GitHub fetch beats old checkpoint text when they disagree. If GitHub output truncates an HTML or JavaScript file and Trevor has the full page, use the full supplied page as the base.

## 3. Permanent architecture lock

Main App owns streaming, watching, browse, creator submission, review queue, channels, collections, playlists, social, messages, profile, settings, admin/proof pages, Mux Manager, library media management and accessibility/audio comfort.

Main App Home remains:

`home-global-helpers-v7-4-4-test.html`

`index.html` remains the Platform Entry and route launcher, not a replacement for Home.

Web Builder stays Web Builder. It owns Builder Hub, Owned Pages Manager, Studio/page canvas, Published Preview, Menu Builder, Header/Footer Builder, Form Designer, Form Inbox bridge, Assets, Planning Map, Control Map and Source Map.

## 4. Protected boundaries

No future pass may touch these without explicit separate approval:

- SQL
- RLS
- storage policies
- payment provider
- production Home replacement
- player/audio/accessibility comfort regressions
- Main App/Web Builder shell merge
- Header Shell auth-gate embedding
- owner/admin permission-system rewrites during controlled page rollout
- Supabase Library Editor schema expansion without separate approval
- Supabase Library Editor storage delete without separate approval
- Genres `sb_movies` writes or movie deletion without separate approval
- Global Search Supabase writes or admin-only conversion without separate approval
- About Supabase writes, live publishing, tickets, uploads, billing, or policy editing without separate approval
- Submit Video direct `sb_movies` writes or publish behavior without separate approval
- Review Queue approval/publish logic rewrites without full-file review and separate approval
- Rules Supabase writes, uploads, approvals, deletes, migrations, storage policy changes or publishing actions without separate approval
- Playlists schema changes, public unrestricted playlist writes, Supabase Library editor access, all-users-private fallback, or entitlement bypass without separate approval
- Channels schema changes, `is_public` column dependency, public unrestricted channel writes, Supabase Library editor access, all-users-private fallback, or entitlement bypass without separate approval
- My Channel schema changes, all-users-content fallback, Supabase Library editor access, unrestricted channel placement, or entitlement bypass without separate approval
- Collections schema changes, storage policy changes, Supabase Library editor access, all-users-private fallback, unrestricted collection placement, one-line source regression, or entitlement bypass without separate approval
- Player 2 playback architecture rewrite without preserving queue mode, Mux/HLS/direct HTML video, YouTube/Vimeo iframe mode, audio boost, progress saves, Details route and Player 1 separation
- Video output / channel placement lock implementation without first scanning Supabase Library Editor and Mux Manager
- Group Play organization/page-polish pass mixed with SQL/RLS/storage/payment/player-source rewrites
- Mux token ID, Mux token secret, webhook secret, signing key, service-role key or any private credential in GitHub Pages, HTML, JavaScript, screenshots, docs or chat
- Mux Manager public/unrestricted upload behavior without separate approval

Publishable Supabase config must remain config-only and must not be copied into docs as a secret.

## 5. Index promotion

File promoted:

`index.html`

Index version:

`V7.13.101 Platform Entry Group Play Full Pass + Collections Source Correction + Mux Manager Live Candidate`

Index now promotes Group Play as a full passed live-candidate group with corrected readable Collections source while keeping existing current page URLs. Home remains:

`home-global-helpers-v7-4-4-test.html`

Group Play live-candidate links now promoted on Index:

- Playlists: `playlists-global-helpers-v7-5-2-test.html`
- Channels: `channels-global-helpers-v7-5-3-test.html`
- My Channel: `my-channel-clean-machine-v7-12-47-test.html`
- Collections: `collections-clean-machine-v7-12-51-test.html`
- Player 2: `player-2-clean-machine-v7-12-58-test.html`

Mux Manager link remains promoted:

- Mux Manager: `mux-manager-global-helpers-v7-10-7-test.html` - `V7.12.308 Mux Manager Stale ID Recovery + Collection Attach`

Creator Group links remain promoted:

- Submit Video: `submit-video-clean-machine-v7-12-79-test.html` - `V7.12.289 Submit Video Auth Gate Test`
- Rules: `rules-clean-machine-v7-12-82-test.html` - `V7.12.291 Creator Rules Auth Gate Test`
- Review Queue: `review-queue-clean-machine-v7-12-80-publish-test.html` - `V7.12.290 Review Queue Auth Gate Test`

This promotion does not replace Home and does not promote payments, schema/RLS/storage-policy changes, owner/admin rewrites or Header Shell mass auth-gate embedding.

## 6. Auth Gate phase status

Current helper:

`stream-bandit-auth-gate-v7-13-001.js`

Current helper status:

`V7.13.005 Auth Gate / Email Password / No Guest Users / Owner Recovery / Session Watch / Autofill Guard`

The gate is controlled page-by-page. It is not approved as a broad shell rewrite or Header Shell mass gate.

Passed auth-gate attachment pages now include the full Group Play group:

- `index.html`
- `home-global-helpers-v7-4-4-test.html`
- `library-global-helpers-v7-4-8-test.html`
- `details-clean-machine-v7-12-38-test.html`
- `player-one-global-helpers-v7-3-3-test.html`
- `continue-watching-global-helpers-v7-3-9-test.html`
- `watch-history-global-helpers-v7-4-0-test.html`
- `watchlist-clean-machine-v7-12-43-test.html`
- `favourites-clean-machine-v7-12-41-test.html`
- `likes-clean-machine-v7-12-42-test.html`
- `accessibility-clean-machine-v7-12-44-test.html`
- `supabase-library-home-header-form-fix-v7-12-34-test.html`
- `genres-clean-machine-v7-12-45-test.html`
- `global-search-global-helpers-v7-4-9-test.html`
- `about-global-helpers-v7-4-7-test.html`
- `submit-video-clean-machine-v7-12-79-test.html`
- `rules-clean-machine-v7-12-82-test.html`
- `review-queue-clean-machine-v7-12-80-publish-test.html`
- `playlists-global-helpers-v7-5-2-test.html`
- `channels-global-helpers-v7-5-3-test.html`
- `my-channel-clean-machine-v7-12-47-test.html`
- `collections-clean-machine-v7-12-51-test.html`
- `player-2-clean-machine-v7-12-58-test.html`

## 7. Mux Manager live candidate rule

File: `mux-manager-global-helpers-v7-10-7-test.html`

Current version:

`V7.12.308 Mux Manager Stale ID Recovery + Collection Attach`

Status: `PASSED / LIVE CANDIDATE / OWNER ADMIN MEDIA STUDIO / MUX UPLOAD / POSTER UPLOAD / SUPABASE LIBRARY PUBLISH / PLAYLIST CHANNEL COLLECTION ATTACH`

Mux Manager remains the owner/admin media studio live candidate for new Stream Bandit uploads. It belongs with the Supabase Library / media-management group.

Required Mux Manager safety model remains unchanged: owner/admin only, private Mux credentials only in Supabase Edge Function secrets, browser uses `mux-create-direct-upload`, upload goes to Mux through temporary direct-upload URL, poster upload uses `stream-bandit-images`, publish is manual, stale local movie IDs are repaired before playlist/channel/collection attach, and no SQL/RLS/storage/payment/schema change is allowed unless separately approved.

## 8. Group Play full pass status

Status: `PASSED / FULL GROUP PASS / LIVE CANDIDATE GROUP / INDEX PROMOTED / FINAL ROLLBACK POINT CREATED`

Current Group Play routes:

- Playlists: `playlists-global-helpers-v7-5-2-test.html` - V7.12.292 Playlists Auth Gate Test - passed
- Channels: `channels-global-helpers-v7-5-3-test.html` - V7.12.293 Channels Auth Gate Test - passed
- My Channel: `my-channel-clean-machine-v7-12-47-test.html` - V7.12.294 My Channel Auth Gate Test - passed
- Collections: `collections-clean-machine-v7-12-51-test.html` - V7.12.295 Collections Auth Gate Test - passed and source-format corrected
- Player 2: `player-2-clean-machine-v7-12-58-test.html` - V7.12.296 Player 2 Auth Gate Test - passed

Playlists preserved rules:

- signed-out users hit Auth Gate first
- signed-in users load the Playlists page
- existing playlist browse stayed preserved
- own playlist create/edit/delete behavior stayed page-owned and entitlement-limited
- add/remove videos to own playlists stayed page-owned and entitlement-limited
- `sb_playlists`, `sb_playlist_movies`, `sb_movies` and `sb_profiles` behavior stayed preserved
- no schema change
- no Supabase Library editor access added
- no index/registry promotion at page-pass time
- no all-users-private fallback
- no Header Shell mass auth-gate embedding

Channels preserved rules:

- signed-out users hit Auth Gate first
- signed-in users load the Channels page
- existing channel browse stayed preserved
- profile channel edit stayed on `sb_profiles`
- extra channel create/edit/delete stayed on owned `sb_channels` rows only
- video attach/remove stayed through `sb_group_play_set_movie_channel`
- working `sb_channels` column list stayed limited to real columns and no `is_public` dependency was added
- no schema change
- no Supabase Library editor access added
- no all-users-private fallback
- no Header Shell mass auth-gate embedding

My Channel preserved rules:

- signed-out users hit Auth Gate first
- signed-in users load My Channel
- Dashboard, Edit Profile Channel, My Videos, Submissions, Permissions and Rules tabs passed
- profile channel identity writes stayed on `sb_profiles`
- owned videos stayed scoped to `sb_movies.owner_id`
- owned submissions stayed scoped to `sb_submissions.submitter_id`
- Play My Videos In Player 2 stayed preserved
- owned-data-only rule stayed preserved
- no schema change
- no Supabase Library editor access added
- no all-users-content fallback
- no Header Shell mass auth-gate embedding

Collections preserved rules:

- signed-out users hit Auth Gate first
- signed-in users load Collections
- Browse, Collection Studio, Add / Remove Videos, Permissions and Debug tabs passed
- Play Selected In Player 2 stayed preserved
- `sb_collections`, `sb_collection_movies`, `sb_movies` and storage artwork behavior stayed preserved
- selected-card sync and Remove Collection stayed preserved
- readable multi-line page source is restored and must be preserved
- no schema change
- no storage policy change
- no Supabase Library editor access added
- no all-users-private fallback
- no Header Shell mass auth-gate embedding

Player 2 preserved rules:

- signed-out users hit Auth Gate first
- signed-in users load Player 2
- queue/fallback loaded
- Play/Pause worked on HTML video
- audio boost worked on Mux/HLS/direct video
- Next/Previous queue buttons worked
- Comfort Controls, Progress State, Source Info, Rules, Checklist and Debug tabs opened
- queue keys stayed `streamBanditQueueV1`, `streamBanditUpNextV1`, `streamBanditPlayer2Queue`
- progress stayed on `stream-bandit-progress-v6-73`
- Details route stayed `details-clean-machine-v7-12-38-test.html`
- Player 1 route separation stayed protected
- no schema change
- no storage policy change
- no RLS change
- no Header Shell mass auth-gate embedding

## 9. Future fix plan: video output / channel placement locks

Status: `LOGGED / DEDICATED FUTURE PASS ONLY / NOT PART OF GROUP PLAY AUTH GATE FULL PASS`

Trevor clarified the intended architecture:

- Supabase Library Editor and Mux Manager are the two pages that currently control video outputs, video creation/publishing, and placement forms.
- Those two pages need the future form-specific locks.
- Normal creator-style users should only be able to add/place videos into their own created channels, collections and playlists, not everyone else's.
- Owner/admin media-management rights must remain global.
- Channels creates channels and renders channel state.
- My Channel renders signed-in profile/channel state and owned data.
- Collections creates collections and renders collections.
- Playlists creates playlists and renders playlists.
- Group Play render/manage pages are not the first target of the video-output/channel-placement lock fix unless a later source scan proves otherwise.

Required future workflow before changing code:

1. Fetch and scan `supabase-library-home-header-form-fix-v7-12-34-test.html`.
2. Fetch and scan `mux-manager-global-helpers-v7-10-7-test.html`.
3. Identify the exact forms/selectors that assign videos to channels, collections and playlists.
4. Preserve owner/admin global placement rights.
5. For normal creator-style users, restrict placement selectors to the signed-in user's own created groups.
6. Keep backend/RLS as the final authority.
7. Do not add SQL, RLS, schema or storage policy changes unless Trevor separately approves a backend pass.
8. Do not treat the Group Play render pages as the command source for this fix unless the scan proves otherwise.

## 10. Future functional page organization / page polish pass

Status: `LOGGED / DEDICATED FUTURE PASS ONLY / NOT PART OF GROUP PLAY AUTH GATE FULL PASS`

Trevor noted the Group Play pages are functionally passed but unorganized and untidy. A later dedicated pass should improve:

- page organization
- visual hierarchy
- tab order and naming
- rail clarity
- group-to-group navigation consistency
- explanation text and page intent
- layout consistency between Playlists, Channels, My Channel, Collections and Player 2

This future polish pass must not change SQL, RLS, storage policies, payment, player source handling, audio boost, progress saving, Header Shell mass auth-gate behavior, or owner/admin permission systems.

## 11. Browse Group full pass rule

Browse Group remains passed and permission-mixed. Do not flatten Browse or media-management pages into one permission type.

## 12. Creator Group full pass rule

Creator Group remains passed and permission-mixed. Submit Video writes only to `sb_submissions`; Rules remains read-only; Review Queue remains admin/owner review and publish.

## 13. Watch Group full pass results

Watch Group remains passed with Continue Watching, Watch History, Watchlist, Favourites, Likes and Accessibility.

## 14. Known issues logged for later

- News Feed media display issue remains logged for a dedicated Social News Feed media layout pass.
- Player 1 Details link can open the wrong movie and needs a dedicated Player 1 current-row/details-link pass.
- Review Queue preview/playback compatibility remains logged for a later focused pass.
- Video output / channel placement lock remains logged for a dedicated future pass focused first on Supabase Library Editor and Mux Manager.
- Group Play page organization/page polish remains logged for a dedicated later functional polish pass.


### 9 December evening — Mux library joined to Studio (draft only)

- [PR #598](https://github.com/trevieisking/stream-bandit/pull/598), head `32b91c4816be2f444581ede39fb1cb931110f0cf`, now mounts the owner-filtered Mux library in the canonical Studio, after its existing workspace guard. Search the recent published titles, select by ID, and deliberately Play in a temporary preview. No embedded player is created on opening the list or selecting a title. Opening playback rechecks the owner and publication status. No upload, persistence, role, payment or viewer-page change. Fourteen exact-candidate local tests passed; signed-in candidate desktop/phone checks remain open.
- Direct playback of the owner’s Zeraora clip was verified on Mux. This does not establish that its published owner row exists in Stream Bandit or that it was available to Studio; do not save or publish it to create a test. Test with an already eligible and authorised catalogue row only. Do not use any active Save + Publish control to save a draft.
- Next: verify the exact candidate on a safe signed-in test origin with an eligible title; then connect playlist/channel placement and durable private drafts only after the owner-protected draft/publication path is proven. Keep the old URL-block eager-loading fix separate and leave the public site unchanged.

## Chatterfriends 30-minute audit rotation

From 11 December, check Stream Bandit/Web Builder, Chatternet and Manic Studios on each 30-minute pass. Use the [shared rotation and landing plan](https://github.com/trevieisking/stream-bandit/blob/b5770fa1097b7d747db0765d9f615315b5f29879/docs/CHATTERFRIENDS-AUDIT-ROTATION-AND-LANDING.md). Continue one bounded source/planning step per lane when available. No live changes, duplicate tests or routine messages. Keep TCG paused and Atlas separate.

The [rebuild handoff](https://github.com/trevieisking/stream-bandit/blob/160d2e76bb23e887b052f56b606de0e07786c4a9/docs/CHATTERFRIENDS-AUDIT-ROTATION-AND-LANDING.md#handoff-to-the-rebuild-owner-direction-11-december) keeps the same cadence after the audit and plans are complete. Rebuild in small private checks, then promote only exact verified changes with a working rollback and release authority.
