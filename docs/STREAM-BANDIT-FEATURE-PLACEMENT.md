# Stream Bandit feature placement and source register

10 December 2026. Working appendix to the [one master plan](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md#00-current-direction-simplify-the-product-keep-the-capability-10-december-2026), not another queue.

**Evidence boundary:** 72 registry entries (including aliases and reference files), two additional Music destinations from the earlier live checklist, plus Manic DJ tracked as source-only. Scoped HTML inventory: all **69 distinct HTML source files** fetched successfully at [main baseline](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). That is a source pass, not a fresh live functionality test. The earlier 71-URL checklist (68 pages and three release references) is a reachability baseline only. No runtime was changed.

## What to do with the code, not just the route

| Feature or module | Reuse / move / separate | Acceptance before removing the old UI |
| --- | --- | --- |
| [Header shell](../stream-bandit-header-shell-v7-12-156.js), [theme projector](../stream-bandit-theme-projector-v7-12-156.js), [brand helper](../stream-bandit-brand-logo-v7-12-12.js), [route registry](../stream-bandit-route-registry-v7-13-001.js) | One role-aware tray presentation; use existing role information and logo/theme. Keep the distinct Builder shell and protected boundaries. No automatic route removal based on the registry. | Phone close/scroll/focus, desktop icon labels and expanded text, accurate active item, no duplicate links or changes to gate behaviour. |
| [Footer shell](../stream-bandit-footer-shell-v7-12-156.js): messages, friends/block context, submissions and notifications | Reuse the existing open/close/selection behaviour first. Later split social, owned form and platform notices by their actual ownership; don't copy its combined data loader into every page or put social data into site submissions. | Close returns focus/scroll and does not reload or lose work; preserve unread and expected notification behaviour. Verify scoped display with fixtures for two identities using ordinary sign-in and existing rules. No fetching protected panel data for users who cannot open it. |
| [Owned form inbox bridge](../web-builder-form-inbox-owned-v7-12-258-test.html) and [protected form submissions](../web-builder-form-submissions-v7-12-94-test.html) | One selected-site form Inbox in Studio, reusing authorised loading and status actions; keep verified deep-link fallback. | Exact site/form preserved; loading/error/empty states are distinct; no cross-site leakage, no changes to existing submissions. |
| [Watch Home](../home-global-helpers-v7-4-4-test.html), [Library](../library-global-helpers-v7-4-8-test.html) and [Global Search](../global-search-global-helpers-v7-4-9-test.html) | Shared cards and presentation; preserve distinct query windows and current eligibility rules. No unrestricted fallback or copying owner Mux results into viewer search. | Recent and older authorised title, correct Details/Player links and Back. No “no results” until actual load completes. |
| [Player 1](../player-one-global-helpers-v7-3-3-test.html), [Player 2](../player-2-clean-machine-v7-12-58-test.html), [core saves](../stream-bandit-core-saves-v6-75.js) | Share accessible controls where safe, keep single-title identity separate from queue playback. Keep current progress and saved keys. | Preserve title, queue order, episode/next controls, supported sources, volume/comfort, captions where available, saved lists and resume. |
| [Mux Manager](../mux-manager-global-helpers-v7-10-7-test.html), [Library Editor](../supabase-library-home-header-form-fix-v7-12-34-test.html), [Studio](../overlay-route-truth-machine-v7-12-66-test.html), [Review Queue](../review-queue-clean-machine-v7-12-80-publish-test.html) | Shared eligible picker and a joined workflow, not merged privileges or publication actions. Inventory owning endpoint, row IDs, visibility, playlist/channel/collection placement and failed states. | Website-only has no Mux calls; creator can use approved media and drafts; Admin-only publication/visibility still separated. |
| [Users](../user-management-dashboard-v7-11-2-test.html), [Permissions](../permissions-matrix-user-management-v7-11-4-test.html) and [protected presenter](../stream-bandit-protected-page-v7-12-273.js) | Keep real user cards, copy ID, descriptions and permitted actions; move raw JSON evidence behind protected support. Reuse display components, not authority logic. | Confirm admin and owner remain distinct; no changed roles or write behaviour simply from opening a drawer. |
| Chatternet and Manic dependency handling | Reuse only necessary source at the new product boundary; check auth, hosting and per-product settings, not just HTML. Preserve current URLs, keys, owned files and rollback; no copying private data into repos. | Chatternet existing social parity and access; Manic project reopen/play plus private and eligible public playback. |
| Duplicate aliases, prototypes, diagnostics and dormant features | Remove from normal navigation only; retain guarded tools, link aliases and rollback sources. Archive duplicate implementations only after callers and runtime contracts are checked. Missing feature placement is a blocker, not permission to delete. | Record replacement, every relevant caller, alternate link and rollback before retirement. |

## Route placements (all pending feature parity)

### Platform

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Platform Entry](../index.html) | Keep link/fallback: existing launcher, not a second viewer home. | Pending parity |
| [Main App Home](../home-global-helpers-v7-4-4-test.html) | Watch page: one home; retain recent rails and real catalogue links. | Pending parity |
| [Current App Manifest](../CURRENT-APP-MANIFEST-V7-12-180.md) | Reference: retain current route and version evidence. | Pending parity |

### Watch

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Home](../home-global-helpers-v7-4-4-test.html) | Alias of Watch home: same behaviour, no duplicate navigation. | Pending parity |
| [Library](../library-global-helpers-v7-4-8-test.html) | Watch → Browse tab/filter: full existing viewer library, not admin tools. | Pending parity |
| [Details](../details-clean-machine-v7-12-38-test.html) | Keep linkable title detail: use canonical video identity, no global player state leak. | Pending parity |
| [Player 1](../player-one-global-helpers-v7-3-3-test.html) | Keep dedicated Player 1: single title, progress and comfort. | Pending parity |
| [Continue Watching](../continue-watching-global-helpers-v7-3-9-test.html) | Watch → Saved → Continue: keep resume state and per-title reset behaviour. | Pending parity |
| [Watch History](../watch-history-global-helpers-v7-4-0-test.html) | Watch → Saved → History: retain history and existing privacy/clear controls. | Pending parity |
| [Watchlist](../watchlist-clean-machine-v7-12-43-test.html) | Watch → Saved → Watchlist: retain existing saves. | Pending parity |
| [Favourites](../favourites-clean-machine-v7-12-41-test.html) | Watch → Saved → Favourites: preserve favourites separately. | Pending parity |
| [Likes](../likes-clean-machine-v7-12-42-test.html) | Watch → Saved → Likes: preserve likes and distinct saved state. | Pending parity |
| [Accessibility](../accessibility-clean-machine-v7-12-44-test.html) | Account settings and inline player comfort controls: reuse settings; keep existing accessible entry. | Pending parity |

### Browse

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Supabase Library Editor](../supabase-library-home-header-form-fix-v7-12-34-test.html) | Admin → Media → Catalogue: keep distinct placement and visibility controls. | Pending parity |
| [Genres](../genres-clean-machine-v7-12-45-test.html) | Watch → Browse → Genre filter: protected genre maintenance stays in Admin Media. | Pending parity |
| [Global Search](../global-search-global-helpers-v7-4-9-test.html) | Watch search bar and linkable results: keep broader source and filters. | Pending parity |
| [About](../about-global-helpers-v7-4-7-test.html) | Help → About / Contact: preserve mail fallback until separate contact form is verified. | Pending parity |

### Creator

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Submit Video](../submit-video-clean-machine-v7-12-79-test.html) | Studio → Media → Submit: retain current submission and review handoff. | Pending parity |
| [Rules](../rules-clean-machine-v7-12-82-test.html) | Contextual creator rules; keep linkable policy text. | Pending parity |
| [Review Queue](../review-queue-clean-machine-v7-12-80-publish-test.html) | Admin → Media → Review: protected queue, not creator self-publish. | Pending parity |

### Group Play

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Playlists](../playlists-global-helpers-v7-5-2-test.html) | Viewer Browse and Studio Organise: reuse appropriate playlist controls, retain role differences. | Pending parity |
| [Channels](../channels-global-helpers-v7-5-3-test.html) | Keep linkable public channels where authorised; put creator channel editing in Studio. | Pending parity |
| [My Channel](../my-channel-clean-machine-v7-12-47-test.html) | Studio → My Channel: tabs for owned videos, submissions and profile. | Pending parity |
| [Collections](../collections-clean-machine-v7-12-51-test.html) | Watch browsing and Studio Organise: keep collection links, editing and attach separate by role. | Pending parity |
| [Player 2](../player-2-clean-machine-v7-12-58-test.html) | Keep dedicated Player 2: queue controls, source support and saved progress. | Pending parity |

### Social

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Social Profile](../profile-social-v7-13-001-test.html) | Move social profile to Chatternet; keep Stream Bandit account and creator profile distinct. | Pending parity |
| [Friends](../friends-social-v7-13-001-test.html) | Move Friends and blocking to Chatternet, with continuity and privacy checks. | Pending parity |
| [News Feed](../news-feed-social-v7-13-001-test.html) | Move feed, posts, media and comments to Chatternet, preserving IDs and visibility. | Pending parity |
| [Groups and Events](../groups-social-v7-13-001-test.html) | Move groups and events to Chatternet with the same data and roles. | Pending parity |

### Settings

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Settings Hub](../settings-platform-control-hub-v7-12-85-test.html) | Account → Settings: group account preferences; keep privileged platform settings separate. | Pending parity |
| [Theme Studio](../web-builder-theme-studio-controls-v7-8-9-test.html) | Studio → Design: retain approved theme controls and site ownership. | Pending parity |
| [Account Settings](../profile-settings-live-ready-v7-12-90-test.html) | Account → Settings: identity and preferences, not social profile. | Pending parity |
| [Web Builder Hub](../web-builder-account-control-hub-v7-12-263-test.html) | Keep Studio entry: site selector and last page, not another top-level tools menu. | Pending parity |

### Policy

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Policy Documents](../policy-documents-centre-v7-12-119-test.html) | Help/footer: linkable policy index. | Pending parity |
| [Policy Proof](../policy-reader-v7-12-119-test.html?policy=terms) | Keep linkable policy reader and exact policy selection. | Pending parity |
| [Policy Admin Editor](../policy-admin-documents-v7-12-120-test.html?policy=terms) | Admin → Policy: protected draft, version and publishing actions. | Pending parity |

### Admin

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Admin Centre](../admin-centre-command-deck-v7-12-121-test.html) | Keep Admin entry: Users, Media, Policy and Tools within the existing centre. | Pending parity |
| [Live Readiness](../live-readiness-global-helpers-v7-10-2-test.html) | Admin → Tools: plain readiness summary and restricted proof details. | Pending parity |
| [Current Routes Registry](../all-pages-version-registry-v7-12-122-current-routes-test.html) | Admin → Tools: current route inventory and scan controls. | Pending parity |
| [Test Checklist](../test-checklist-global-helpers-v7-10-5-test.html) | Admin → Tools: checklist, not viewer navigation. | Pending parity |
| [Tools](../tools-page-original-global-pass-v7-12-136-test.html) | Admin → Tools: group utilities; isolate any individual existing owner-only action. | Pending parity |
| [Health Check](../health-check-global-helpers-v7-10-6-test.html) | Admin → Tools: plain health states and restricted evidence. | Pending parity |
| [Mux Manager](../mux-manager-global-helpers-v7-10-7-test.html) | Admin → Media: full protected Mux operations; eligible picker only in Studio. | Pending parity |
| [Storage Prep](../storage-prep-global-helpers-v7-10-8-test.html) | Admin → Tools → Storage: protected preparation; no new policy or spend. | Pending parity |
| [Backup / Safety](../backup-safety-global-helpers-v7-10-9-test.html) | Admin → Tools → Backup: retain verified recovery actions and separate destructive controls. | Pending parity |

### Owner

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Form Inbox](../web-builder-form-submissions-v7-12-94-test.html?page=test-page) | Studio's selected-site forms drawer where permitted; preserve owner support fallback. | Pending parity |
| [Advanced Form](../web-builder-form-save-v7-12-94-test.html?page=test-page) | Studio → Forms → Advanced: preserve exact owner exception while checking usage. | Pending parity |
| [One Machine](../stream-bandit-one-machine-v7-12-73-test.html) | Protected Tools → legacy Builder support; retire only duplicate navigation. | Pending parity |
| [Platform Control Centre](../settings-platform-control-hub-v7-12-85-test.html) | Admin/Owner → Platform settings: retain its current role, not the account tab. | Pending parity |
| [Final Shell Navigation](../stream-bandit-global-helper-shell-v7-12-126-test.html) | Protected Tools → shell diagnostics; shared component styling is not a gate rewrite. | Pending parity |
| [Brand / App Icons](../settings-brand-icons-promoted-v7-12-21-test.html) | Admin → Brand: integrated brand and icon controls. | Pending parity |
| [Brand Image Helper](../brand-logo-helper-responsive-v7-12-20-test.html) | Admin → Brand → logo action; keep existing compatible helper and fallback. | Pending parity |
| [Favicon / App Icon Builder](../favicon-app-icon-builder-v7-12-15-test.html) | Admin → Brand → app icon action; preserve exports and existing access. | Pending parity |
| [Pages Manager Support](../web-builder-pages-manager-v7-12-111-test.html) | Protected support fallback for Pages; canonical owned manager serves everyday use. | Pending parity |
| [Published Preview Support](../web-builder-shared-style-preview-v7-12-117-test.html?page=test-page) | Protected support fallback for Preview; never redirect to a public draft. | Pending parity |

### User Management

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [User Dashboard](../user-management-dashboard-v7-11-2-test.html) | Admin → Users: user cards, Copy ID, plain statuses and existing permitted actions. | Pending parity |
| [Pricing Matrix / Feature Shop](../plans-pricing-feature-shop-v7-11-3-test.html) | Help → Plans preview: read-only Pricing Matrix and future features, no checkout. | Pending parity |
| [Permissions Matrix](../permissions-matrix-user-management-v7-11-4-test.html) | Admin → Users: scoped permission view, preserve platform-owner controls separately. | Pending parity |

### Web Builder Canonical

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Overlay Route Truth Machine](../overlay-route-truth-machine-v7-12-66-test.html?page=landing) | Keep Studio editor workspace: selected site/page and preview state. | Pending parity |
| [Owned Pages Manager](../web-builder-pages-manager-owned-v7-12-256-test.html) | Studio → Pages: add page/subpage, order and ownership checks. | Pending parity |
| [Owned Preview](../web-builder-preview-owned-v7-12-257-test.html?page=landing) | Keep private owned Preview link: never substitute for published creator page. | Pending parity |
| [Menu Builder](../web-builder-menu-builder-owned-v7-12-264-test.html) | Studio → Pages → Navigation: use menu controls with current selection. | Pending parity |
| [Form Designer](../web-builder-form-designer-owned-v7-12-258-test.html?page=landing) | Studio → Forms: contextual designer; preserve advanced fallback. | Pending parity |
| [Form Inbox Bridge](../web-builder-form-inbox-owned-v7-12-258-test.html?page=landing) | Studio → Forms → Inbox: drawer scoped to the current site/form, keep gated link for deliberate navigation. | Pending parity |
| [Assets](../web-builder-assets-v7-12-252-test.html) | Studio → Media → Site assets: scoped, separate from the public video catalogue. | Pending parity |
| [Route Map](../web-builder-route-map-v7-12-252-test.html) | Studio → Tools: protected route evidence; remove from normal menu. | Pending parity |
| [Control Map](../web-builder-control-map-v7-12-253-test.html) | Studio → Tools: protected control evidence; remove from normal menu. | Pending parity |
| [Source Map](../web-builder-pages-source-map-v7-12-255-test.html) | Studio → Tools: protected source evidence; remove from normal menu. | Pending parity |
| [Header/Footer Code](../web-builder-header-footer-code-v7-12-254-test.html) | Studio → Design → Header and Footer: ordinary visual controls; protected advanced compatibility when needed. | Pending parity |

### Manifest

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Current App Manifest](../CURRENT-APP-MANIFEST-V7-12-180.md) | Reference: version evidence only. | Pending parity |
| [Web Builder Manifest](../WEB-BUILDER-MANIFEST-V7-12-252.md) | Reference: canonical Builder and owned routes. | Pending parity |
| [Protected Menu Manifest](../PROTECTED-MENU-OVERLAY-MANIFEST-V7-12-46.md) | Reference: menu and role boundary evidence. | Pending parity |

### Manic

| Existing surface | Intended home | Status |
| --- | --- | --- |
| [Manic Records](../manic-records.html) | Move to the Manic repo after verified access, rights and playback. | Pending parity |
| [Manic Studio](../manic-studio.html) | Move to the Manic repo after save/reopen and export pass. | Pending parity |
| [Manic DJ](../manic-dj.html) | Move to the Manic repo after dependency and local-state audit; source exists, not verified as a live menu destination. | Pending parity |

## Source-follow checklist

For each affected route, list reusable component/handler, exact source and caller, ownership, data contract, side effects, accessibility, disposition (keep, nest, reuse, move, retire duplicate), old link, parity proof and rollback. A static `script src` list does not show all inline handlers, dynamic imports or server functions; walk those at implementation time. Use the exact serving source and qualify unknowns. Never count an HTTP 200, a synthetic fixture, or an isolated handler test as complete production parity.

**First runtime work item:** baseline real Watch plus tray without changing live. Keep the older-than-15 search check and saved-state check in the master release queue.
