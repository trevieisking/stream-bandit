# Stream Bandit: Watch, then build your own creator site

## Buddy and Sativa coordinated checks

13 December 2026, 13:42 UK (UTC), owner decision; Buddy initial handoff. Every 20 minutes Buddy checks Chatternet, Stream Bandit / Web Builder, Lumiose Atlas and Code Labs. The previous 30-minute cadence is superseded for these lanes. Use the [shared work and review index](https://github.com/trevieisking/stream-bandit/blob/docs/stream-bandit-creator-sites-roadmap/docs/CHATTERFRIENDS-AUDIT-ROTATION-AND-LANDING.md#buddy-and-sativa-coordinated-checks) before picking work. This is a note for Sativa in the plans, not a change to Sativa's own schedule.

**Stream Bandit / Web Builder.** Buddy owns route wiring, candidate fixes and exact checks. Sativa, please independently compare Watch → Library and the approved isolated Builder preview paths in [#599](https://github.com/trevieisking/stream-bandit/pull/599) (`fdfc6d6e6895f66c7a78190a521cc2ad84c9d0cb`), [#598](https://github.com/trevieisking/stream-bandit/pull/598) (`32b91c4816be2f444581ede39fb1cb931110f0cf`) and [#600](https://github.com/trevieisking/stream-bandit/pull/600) (`86314ecd028ff2c6cb876ee3dc9b53fb490ed367`) without publishing, uploading or letting preview write live data. Preserve existing navigation and user records; pin the last verified deployment separately from GitHub main.

**Coordinate and record:** Before editing, check the latest owner and both reviewers' entries. Claim one narrow task; independently review a different case or an exact pinned candidate. After each change, update the relevant master plan with UK date/time, author, affected files, exact PR/commit, tests and what was not checked, draft/live status, next reviewer/link and last-known-good rollback. Verify readback and preserve existing URLs, permissions, working data and fallbacks. Keep unchanged checks quiet and summarised; never overwrite the other reviewer’s evidence.

**Release and alerts:** Fix and test reversibly. Promote ordinary, already authorised fixes without another prompt only when exact evidence, independent checks, applicable device checks and rollback pass; verify the actual live result. Keep separately gated traffic switches, real account/access changes, DNS, schema, purchases/billing and Protected Writer held. Tell Trev only about verified live changes or independently confirmed user-facing breakage; keep working on safe items.

## Owner access handoff — before account or settings work

- Buddy first checks what existing authorised access can answer. If Trev is needed for Supabase, GitHub, IONOS or another service, name the exact service and page to open, what to look for, and whether the step is read-only. Ask for only the minimum redacted screenshot when it will answer the question; say what to leave untouched.
- If a sign-in is needed, Buddy opens the verified service in the browser and hands control to Trev. Trev signs in directly on that site and returns control when ready. Never send passwords, one-time codes, recovery codes, API keys or magic links in chat or screenshots.
- Signing in or sharing a screenshot is not approval to change settings, permissions, billing or live sites. Keep the project’s existing approval and release safeguards. Continue independent work while waiting when possible.

Status: proposed product companion to the existing manifests. Follow the [master plan owner handoff](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md#01-what-to-build-and-test-next--9-december-owner-handoff) for delivery order. No production change.

## Product promise

Stream Bandit is the place to discover and watch creators. Web Builder sits inside the creator experience: a creator can send fans from their channel to a site they design, and visitors to the site can find the creator's public videos again. This borrows the familiar watch-and-channel flow, not another platform's branding or feature list.

## Three entry points, one connected product

Trev's direction (8 December 2026): one user-facing Stream Bandit home, one editing entry point, and one existing Admin Centre for operations. These are front doors; keep the existing routes and their individual roles in place.

| Entry | Existing source on reviewed main | What people should see |
| --- | --- | --- |
| **Watch / Home** | [Main App Home](../home-global-helpers-v7-4-4-test.html), distinct from the [Platform Entry](../index.html) | The viewer-facing home for discovery and watching. Use an approved public surface and publish-only content; don't remove Home's current access gate or replace either route as part of the pilot. A visitor can reach an eligible creator's published site, not its editor or admin controls. |
| **Edit** | [Web Builder Hub](../web-builder-account-control-hub-v7-12-263-test.html), then the existing owned editor | One obvious editing entry point for eligible creators. Show **View live page** only when there's a verified published destination. Owners who are also admins can navigate back to Admin Centre through existing protected routes. |
| **Admin Centre** | [Existing command deck](../admin-centre-command-deck-v7-12-121-test.html) | Keep this as Trev's single control centre. It already links to Home, Builder, Review Queue and Mux Manager. Organise approval-gated tools here rather than building another dashboard or moving their functionality into it. |

First preview: verify existing canonical links and access as owner/admin, eligible editor, regular viewer and signed-out visitor. Keep admin links out of regular viewer/editor navigation; keep existing server and page permissions unchanged. Distinguish public creator pages from owner-only previews, verify mobile and desktop navigation and preserve established live URLs. No shell merge, auth rewrite, duplicate dashboard or deployment in this roadmap.

## Plans, pricing and access

Long-term target: a premium, Maestro-style branded streaming service with one Watch front door, one Web Builder editing entry and one protected Admin Centre. Preserve the existing pricing work and access boundaries now; a connected navigation pilot does not launch commerce.

- **Pricing source:** the existing [Feature Shop](../plans-pricing-feature-shop-v7-11-3-test.html) is a preview with eight plan ideas and 24 add-ons. Preserve the existing amounts, bundle logic and pricing research. This is not a live checkout, a promise of a price, or evidence of what any account can use.
- **Access source:** keep the existing [Main App entitlement helper](../stream-bandit-entitlements-v7-12-269.js), [protected page presenter](../stream-bandit-protected-page-v7-12-273.js) and [Web Builder gate](../web-builder-protected-page-v7-12-265.js) in their own areas. Show only navigation appropriate to the existing account and permissions. Links never grant access; keep server permissions and page gates unchanged.
- **Reconcile before commerce:** the pricing labels and access keys are not a one-to-one contract (for example, the shop uses `growth` while access uses `creator_growth`; the shared limits map does not list `network_partner`). Create and review an explicit plan-to-feature mapping before any checkout, plan assignment or pricing publication. Do not treat the preview's Platform Owner row as a purchasable admin role. Buying a tier must never grant administrator/owner powers.
- **Preview acceptance:** test signed-out visitor, ordinary viewer, eligible creator, admin and platform owner separately. A public Watch visit uses the approved visibility rules; an eligible creator can reach their own editor; a viewer cannot reach a protected editor/admin route; admin status alone must not be assumed to grant Web Builder access. Verify signed-out views and existing sign-in gates without changing them. No billing, card collection, account upgrades, added spend or access-rule changes in this slice.

## Builder workflow is the priority

Trev clarified that the Maestro reference is primarily the page-building workflow, not the colour scheme. The existing generic editor does not match the intended product: the default creator journey should be a video-first site editor connected to Mux Manager’s media workflow. Stay on existing Stream Bandit hosting and services. No Maestro subscription, SDK, or service dependency is needed.

**One connected workflow, distinct controls:** use Mux Manager to prepare a video and check playback, then publish through its current protected process. In Web Builder, choose eligible already-published library references to make the page (featured video, channel and playlist rows), preview it, and publish the page independently. Link back to Mux Manager for authorized owner/admins when the needed video isn't ready; eligible editors never inherit Mux upload or admin privileges. Local, private, pending and draft media must not appear on the public page. Keep existing generic Web Builder routes and saved work available; the first private preview is a streaming-page template, not a replacement.

1. **Add page** from the existing owned Pages Manager, using the current draft and publish flow.
2. **Add content:** in the existing editor, insert a **Playlist** or **Channel** section, pick an existing eligible library item by its durable ID, and give the section a heading.
3. **Arrange, preview, publish:** use simple move-up/down controls, preview desktop and phone, and publish through the existing approved controls only. Show only content that is published and visible to the visitor; preserve membership, ownership and media restrictions. Do not copy media or add purchase/entitlement shortcuts. Missing or no-longer-public content must not be exposed.

The canonical editor/owned-preview source and manifest reviewed here don't establish ready-to-use Playlist or Channel blocks. Start with a private, no-write one-page preview using fixture data to prove the layout and selection, then verify an explicit real public source and the renderer before wiring any production reads. Stage separately from the Mux visual draft and preserve the Watch → Creator Site round trip as a test of the eventual published result.

## Private editor preview — 9 December 2026

The isolated demonstration now supports naming a watch page, adding a featured video, a playlist and a channel from a sample library, reordering and removing sections, and switching between Desktop and Phone preview. Desktop clicked through all three section types and confirmed order/removal; at 375 CSS px the editor, picker and preview worked without horizontal scroll. It has no network media calls, account reads, saving or publishing. This validates the interaction, not production integration or playback.

**Next real-library slice:** Start with one already-published video from the existing Stream Bandit movie records, not the Mux Manager Asset Library. The [current Mux Manager source](../mux-manager-global-helpers-v7-10-7-test.html) stores its Asset Library in the current browser, and separately creates/recovers `sb_movies.id` and attaches playlist/channel targets in the admin publish flow. Revalidate exact access and ownership against the current source before selecting from saved movie IDs. Show clear empty, processing and unavailable states; a failed attachment is not a completed playlist/channel link. Add real playlist/channel rows only after the existing renderer and viewer rules prove both references work. Previewing never changes site publication, media audience, or billing.

Keep the first integrated candidate behind the existing owned editor gate. Verify desktop and Android with a real authorized published title, unchanged access for other signed-in users and signed-out visitors, retained drafts, and expected behavior when the selected title becomes unavailable. Only then consider existing public publishing routes. Stripe/checkout remain off.


### Expanded Library-to-publish preview

**Integration draft:** [Creator Library #598](https://github.com/trevieisking/stream-bandit/pull/598) adds an unattached, owner-bound read step for published Mux titles and six contract tests. It does not change any current routes, the demo, access, or live data. The signed-in read and actual playback checks remain open.

Creator Studio now has an icon rail with **Library**, **Organise your content**, **Pages**, and **Header, menu and footer**. Demonstrated adding a video from the device to the local Library, making a playlist or channel from Library titles, placing a selection on a page in a click, adding a page or one-level subpage, and opting pages into the menu. The shared header and footer appear in a full-page viewer preview that has no publishing controls. A separate creator-side **Simulate publish** copies the reviewed draft; later edits don't change that copy. Tested the create → arrange → preview → copy flow on desktop and the local WebM path at 390 CSS px without horizontal overflow. Files, drafts, and the published demo copy stay in the tab; there is no network upload, public publish, or account access.

Production remains gated. Use one existing Mux upload and processing owner, one canonical shared media Library, and existing owner-scoped assignments for playlists and channels. Connect the Library read first, then stage real upload, draft page editing and explicit publish separately. The owned full-page preview must remain private, and **View live site** and viewer playback must render only the last authorized published version. Keep the creator's existing menu, header/footer and pages workflow authorities; no payment or access-rule changes.

## Visual direction: a branded streaming home

Use [Maestro’s branded, video-centric approach](https://www.maestro.io/product/live-streaming-platform) as a reference, not a dependency or visual clone. Watch gets a focused player, simple catalogue rows and a restrained Stream Bandit palette. The owner studio shares the palette but keeps its own protected workflow; Chatternet keeps its separate community identity. Reuse the existing routes, controls, account theme preferences and approved media.

First applied candidate: [Mux Manager polish #597](https://github.com/trevieisking/stream-bandit/pull/597) proposes navy panels, teal primary actions, blue library actions and a clear Prepare / Check / Publish workflow. Preview the palette and test signed-in navigation before adopting any shared tokens. Watch Home should have a separate visual candidate; leave the public layout, playback and navigation untouched until it is reviewed.

## First useful release

1. **Watch:** start from the existing video surface. A public video that plays today should still play with the same source and controls. From the video, offer a clear link to its creator's published site when one exists.
2. **Build:** give the signed-in owner an **Edit my site** entry point that uses the existing Web Builder hub and owned editing routes. Keep page menus, headers/footers and preview in their current owners. Visitors see **Creator site**, not editing controls.
3. **Connect both ways:** the creator's published site can link back to or list that creator's existing public videos. Use durable references to published content rather than copying media, view counts, or uploads. If the two areas don't yet share a verified ownership mapping, document the gap and use no guessed handle-to-site links.
4. **Expand later:** improve creator discovery, playlists and VOD presentation after the round trip works. Treat native uploads and live broadcasts as separate work: confirm existing licensing/permissions, delivery capacity, captions, reporting/moderation and operating cost first. Do not introduce any paid service in this slice.

## Fit with work already in flight

- [Web Builder manifest](../WEB-BUILDER-MANIFEST-V7-12-252.md) keeps the builder's routes and shell owned separately. Product entry links, not a shell merge.
- [Web Builder controls draft #593](https://github.com/trevieisking/stream-bandit/pull/593) and [Social playback draft #594](https://github.com/trevieisking/stream-bandit/pull/594) are separate candidates. Verify their exact release evidence independently; this roadmap neither merges them nor assumes they are live.
- Leave Code Labs, TCG, existing movie routes, legacy compatibility pages and the live site unchanged by this roadmap.

## First engineering task and acceptance

In a private preview, trace one existing public video and one owned, published creator page to their current source of truth. Establish whether there is a reliable ownership/publication link before coding against it. Then stage the smallest bidirectional navigation change in a separate draft.

Test on Android and desktop as a signed-out viewer, as the creator, and as a different signed-in user. The viewer can complete Watch → Creator site → Watch; only the owner sees edit actions and lands in the right builder; drafts, private videos and unpublished sites remain undiscoverable; absent links fail gracefully. Verify playback, captions/keyboard controls where available, and Back navigation still work. Promote only with exact-head checks, signed-in/runtime smoke evidence and rollback.

## Production handoffs: 9 December signed-in baseline

The existing Builder Hub and Studio loaded for the platform owner. Full Preview rendered the selected saved page. Playlists, Channels, and Mux Manager all opened as separate tools. The Studio block list only offered a video URL, not a published-video, playlist, or channel picker. The local Mux Asset Library in this browser had no saved entries; it is not the published catalogue. This check did not save, submit, upload, publish, or verify a public creator site.

| Order | Independent candidate | Evidence still required |
| --- | --- | --- |
| 1 | [Studio shortcuts #599](https://github.com/trevieisking/stream-bandit/pull/599): connect Preview, Form Designer and Form Inbox to the current owned routes, preserving the selected page. | Twelve link assertions passed at `fdfc6d6e6895f66c7a78190a521cc2ad84c9d0cb`; signed-in replay on the exact candidate is still required. Do not submit a form or publish during this check. |
| 2 | [Save Draft / Publish #600](https://github.com/trevieisking/stream-bandit/pull/600): define an owner-private draft and a separate deliberate publish. | Earlier isolated fixture passed at `cf98907eca8eb7ee95a787287918fe131a4e388b`; current open draft head is `86314ecd028ff2c6cb876ee3dc9b53fb490ed367`. Do not treat the earlier fixture as current runtime acceptance. Live **Save + Publish** must not be treated as private draft saving. A trusted private revision store and separate-account runtime checks are still required. |
| 3 | [Read-only published Mux picker #598](https://github.com/trevieisking/stream-bandit/pull/598): reuse published library records. | Verify entitled creator, different creator, and signed-out views in the actual candidate; there is no live Studio mounting yet. Playlist/channel and visitor playback acceptance stay separate. |

The owner-only **Full Preview** is not a public creator page. Keep the public Watch → Creator site → Watch pilot on fixtures until both approved public destinations and their ownership relationship can be verified. Existing signup, payments, admin permissions, and production data are unchanged.

## Verified inventory — 8 December 2026

Reviewed [`main` at `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d), including the [Stream Bandit master plan](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md), the Web Builder connection map, and the My Channel and Pages Manager source. Supabase checks were function metadata and read-only schema inspection only. No customer records, function calls, uploads, edits to production, or deploys.

| Area | Reuse | Remaining check |
| --- | --- | --- |
| Watch and channels | `sb_movies.channel_id` supports the channel relationship; current My Channel reads movies and channels by profile owner. Existing player supports Mux/HLS and direct video. | Confirm a specific published video and its channel through the public playback flow. |
| Web Builder | `sb_site_pages` has `slug`, `owner_id` and `status`. Use the owned Pages Manager and the existing reader/publish routes. | No direct channel-to-site field was found in the checked schema. One owner may have multiple pages; never choose the first or match a display name. Confirm the owner IDs and public visibility, and use one explicitly designated page for the pilot. The older page-flow checkpoint describes admin-only writes; do not assume every creator has publishing rights or broaden access for the pilot. |
| Uploads | Live metadata lists `mux-create-direct-upload` as active, v11; a same-named implementation is checked into GitHub. The checked-in upload path requires an admin or owner role. | This is not a general creator upload flow or proof of source/deployment parity. Leave it unused for the playback pilot. |
| Edge inventory | 9 function directories in GitHub (excluding `_shared`), 23 active functions in Supabase, 8 matching names. | Function names or versions do not establish matching code; validate the exact relevant function before treating it as reusable. One folder without a matching live name and 15 live names outside this directory listing are not inherently defects. |

**Next:** Trace one already-public, explicitly selected video → channel → published page → video in private preview. Use the existing playback URL, no new upload and no new Edge Function. Only show the edit entry when the current builder access rules allow it.
