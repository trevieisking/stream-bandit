# Stream Bandit Master Must-Follow Plan V7.13.101

Date: 2026-06-22

Status: MASTER GOVERNING PLAN / WATCH GROUP AUTH GATE FULL PASS / BROWSE GROUP AUTH GATE FULL PASS / CREATOR GROUP AUTH GATE FULL PASS / GROUP PLAY AUTH GATE FULL PASS / COLLECTIONS SOURCE FORMATTING CORRECTED / MUX MANAGER LIVE CANDIDATE PASS / SUPABASE LIBRARY PUBLISH PASSED / PLAYLIST CHANNEL COLLECTION ATTACH PASSED / INDEX PROMOTED TO GROUP PLAY FINAL ROLLBACK POINT / GROUP PLAY FINAL ROLLBACK CHECKPOINT CREATED / VIDEO OUTPUT CHANNEL PLACEMENT LOCK LOGGED FOR FUTURE DEDICATED PASS / GROUP PLAY PAGE ORGANIZATION POLISH LOGGED FOR FUTURE PASS / NEWS FEED MEDIA DISPLAY ISSUE LOGGED FOR LATER / HEADER SHELL MASS AUTH GATE NOT APPROVED / MUST FOLLOW BEFORE FUTURE PAGE OR SCHEMA WORK

Purpose: this document is the project-level source plan for Stream Bandit. It records what is locked, what passed, what is pending, what stays separate, and what must happen before future page, shell, registry, Web Builder, Owner, Admin, Social, User Management, storage, payment, database, authentication-gate or shell-bridge work.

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


### Owner standard approved 31 Dec 21:27 UTC — compact actions everywhere
Trevor passed CT198 group detail layout and requested all editable areas adopt the same compact icon style across both approved previews. Audit action controls on output cards/pages per route; small consistent distinct SVG glyphs, 44px touch targets, aria-label and title tooltip, focus, counts retained, true disabled styling, tidy phone wrapping and desktop alignment. Long action lists use compact menu/ellipsis where appropriate. All input forms remain in readable full-page overlays; keep explicit Save/Cancel, warnings/confirmation, and important primary actions legible. No removal or redesign of approved functionality, no permission changes or public promotion for UI polish. Verify actual existing controls and functionality through phone/desktop fixtures before attaching each batch to the exact preview. [Initial cross-site inventory and audit plan](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/798617315d00f646e78d1fc15a9cccf667d8d9d5/docs/drafts/CT-SB-COMPACT-ACTION-ICON-AUDIT-20261231.json): Chatternet 205 literal candidate occurrences (181 unique labels; includes buttons in overlays and existing icons, not a fault count); exact SB snapshot480 owner-only source verified, route audit pending checkout. Continue coordinated wiring work, in particular member-visible applied group layout, actual group-level reactions and profile Feed events, alongside icon audit.


### SB802 audit inventory — actual snapshot480 restored 31 Dec 21:35 UTC
Native existing Site checkout restored at exact commit319465398634bcf92f40b10e0fe18c550d220de0. Private audience still owner1, external0. Read-only static source scan found 75 candidate modules and 599 broad literal occurrences (some prose, overlays, duplicated layers; **not** a defect count). [Exact source inventory](https://github.com/trevieisking/stream-bandit/blob/d25a1e8868e7cd2825a3ab539ac37ea0717f4aac/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-ACTION-AUDIT-802/SOURCE-INVENTORY.json). Existing `card-save-icons018.mjs` approved CSS defines 44px icon row, hover/focus labels and correct pressed state; reuse this visual principle, do not replace existing callbacks or labels. First specific target `dist/server/private-creator-groups018.mjs` output cards (View titles, Manage titles, Edit details, Remove, Share) currently textual actions, existing group-specific confirmation and disabled reason intact. Inspect current playlist module for equivalent cards and coordinate shared action classes with original approved icon style; preserve Save/Delete/Cancel confirmation overlay text and all guard/title conditions. Test actual card DOM/keyboard/mobile, no other route deltas, retained tests, publish owner-only only after pass. No preview or source writes yet.


### SB802 — compact creator actions, 31 Dec 21:47 UTC — verified existing owner-only preview
Snapshot **481** (rollback 480), exact Site source `f676bda68a38c26d893873733e0c4e240437189c`, deployed `appgdep_6b36cd4ebcc08191a4edecf7ff217976` succeeded. [Complete local verification and exact patch](https://github.com/trevieisking/stream-bandit/blob/ff6be310cd7caea469c003c31f198a2afa4c9594/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-ACTION-AUDIT-802/FULL-VERIFICATION.json). 738/738 retained+new tests passed with exact historical baseline fixtures; 9/9 Chromium checks across 320/390/1366 widths for Channels, Collections and Playlists, including existing actual edit/manage/view/share/cover/review/cancel and disabled-removal reasons in fictional fixtures. Only the three presentation routes receive scoped CSS; original scripts, actions, CSP, safety confirmations and permissions unchanged. Card tools become distinct accessible 44px icons; text remains in primary creation/save/cancel/confirmation actions. Native saved version and deployment readback confirms owner1, external0, editors0, groups0; ordinary unsigned HTTPS returned 401 for all three pages. [Channels](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-channels-v11.0.001-build-018-test.html). No new provider/storage cost or public promotion. Continue page-by-page icon audit alongside actual wiring; this is the first verified batch, not the entire audit.


### SB803 — compact Media Library saved-link cards, 31 Dec 22:06 UTC — verified existing owner-only snapshot482
- Saved YouTube/Vimeo and MP4/WebM/HLS card output actions (preview/play/open, edit, group assignments, remove, copy private link) now have distinct 44px compact icons, visible hover/focus guidance, and their exact original accessibility names (including while hovered). The separate creation/filter inputs and full-page editors, rights confirmation, explicit save/cancel/removal warning, private source/locator/playback gates and existing upload/privacy tools remain unchanged. Only the exact bound Media Library route receives scoped CSS: exact scripts and CSP identical, no new DB/file/provider activity. Missing module, sample, unsigned routes unchanged. No real source contacted or account changed.
- [Exact source/test/browser fixture](https://github.com/trevieisking/stream-bandit/blob/d1f15806067aad0b0c2c24a735022a55e78d827d/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-MEDIA-ACTIONS-803/LOCAL-BROWSER-VERIFICATION.json), [full exact 740/740 regression and archive](https://github.com/trevieisking/stream-bandit/blob/e9d89780e89cfc31d169a3960313e6d663811285/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-MEDIA-ACTIONS-803/FULL-VERIFICATION.json) (0 fail/skipped), six actual Chromium route checks 320/390/1366 external/direct icons, tooltip, edit/reopen persisted fixture, removal warning and cancel, group option/cancel, private locator and filter, provider preview/isolated player preparation and close without external playback. Initial hover accessibility duplication corrected by empty generated alt, previous shortcut test strips exact new style only; all other original assertions preserved. No real data/media fetched.
- [Native hosted proof](https://github.com/trevieisking/stream-bandit/blob/190ab6d4d179ef2d44ac0ad04eeecd4395ef1007/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-MEDIA-ACTIONS-803/HOSTED-VERIFICATION.json). Source d500ef09716cb4ab021d4b03c568e4d3fa9cfe6c, succeeded deployment appgdep_6b36d1d8fb40819192f6dbcde9136abb, saved version482, rollback481, owner1/groups0/editors0/external0. Actual normal HTTPS ordinary/tracked/direct locator unsigned401. [Open Media Library preview](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html). No public promotion, no added cost. Continue compact action audit of other editable pages alongside connections; Chatternet CT200 actual verified; next CT201 privacy-preserving profile-change Feed activity.


### SB804 — stable header and real saved controls on owned film cards (31 Dec 22:26 UTC) — verified existing owner-only snapshot483
- Trevor's screenshots identified two defects: rail resize made shortcuts and search/header status flow unpredictably; regular `Your videos` cards used `card(...,readOnly=true)` and the Media Library route excluded the existing saved-state read. The shared matched private header now anchors search (icon) and notifications/members/inbox/account to the right (on phones, five icons in existing bottom dock); opens the exact existing live-search form inside a full-page overlay, keeps the original query, quick suggestions, keyboard/close/focus and sign-in behavior. The existing active session badge becomes green; absent session remains Sign in. Removed only redundant “Private connected · Signed access check”; preserved version/build and truthful other status badges. Stable two-row layout for longer legitimate status text and header links, no clipping on narrow phones; exact header scopes only, no visitor/public changes.
- Media Library regular film cards now render and reconnect the original Watchlist/Favourite/Like controls using existing `sb-v11-saves` Edge9, read in batches of 50 (existing verified cap 101), require exact current session and route generation, readback desired state, never fabricate selected values on failure. Owner-private uploads keep their original edit/privacy/readiness and saves; feedback stays under the four icons, not pushing Share onto a different row. No provider, DB, account, film or visibility changes.
- [Exact private source/test fixture](https://github.com/trevieisking/stream-bandit/blob/53768614d404c6a5db0ff15f804d9bd7b294ef41/rehearsals/v11-joined-release-evidence/build-018-connection/STABLE-HEADER-AND-OWNED-SAVES-804/LOCAL-VERIFICATION.json) and [complete 743/743 regression proof](https://github.com/trevieisking/stream-bandit/blob/47c370eac696d4ff050650b2186e61c635c362b5/rehearsals/v11-joined-release-evidence/build-018-connection/STABLE-HEADER-AND-OWNED-SAVES-804/FULL-VERIFICATION.json). Seven older exact-body tests scoped to named pre-804 worker (no assertion weakening); final all-route reversible exact markup/script/CSP, unbound/visitor/API gate tests. Chromium 39 shared-header cases across 13 routes at 320/900/1366, five widths Media Library + signed-out fixture, two mixed private/ordinary fixture tests + unsigned fixture, actual quick matches, keyboard/close/focus, state read/write/reload, no real records or provider fetch, no overflow. More broadly qualified shared header exact route inventory retained.
- [Hosted private proof](https://github.com/trevieisking/stream-bandit/blob/c9a54ef15031ad5cbd7f21931674e524d9d9e348/rehearsals/v11-joined-release-evidence/build-018-connection/STABLE-HEADER-AND-OWNED-SAVES-804/HOSTED-VERIFICATION.json). Source 3615d6246a6b940419f996499c61877d1c8e0b44, succeeded deployment appgdep_6b36d66665048191898c2b17795c32ca, actual snapshot483, rollback482, owner1/group0/editor0/external0. Normal HTTPS unsigned401 Media Library/Library/Studio/Search. [Open Media Library](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html). No additional cost or public promotion. Continue both projects; CT201 local pass due hosted connection next.

### SB805 local targeted pass — 31 Dec 22:45 UTC
Trev requested a richer global-header search overlay: artwork, age rating, runtime, genre/tag chips, short synopsis plus similar films. Exact snapshot483 source 3615d6246a6b940419f996499c61877d1c8e0b44 preserved. Add only presentation and deterministic recommendations based on shared existing movie genres, ranked by overlap, maximum three other account-authorized movies, exclude already matched and nonmovie groups/links, no new reads, no profiling, no fabricated fields. Bounded 190-character synopsis, existing keyboard navigation, account gate, CSP and signed-out clearing preserved. [Exact targeted verification](https://github.com/trevieisking/stream-bandit/blob/74614f4bdb635f5476c3d78860123bbae8c5e5dd/rehearsals/v11-joined-release-evidence/build-018-connection/RICH-SEARCH-805/LOCAL-VERIFICATION.json): 3/3 exact routes/variant/reversibility/unsigned tests; Chromium 320/390/900/1366 fixture cover, full metadata, genre chips, clipped synopsis, ordered similar group, no duplicate, keyboard, no overflow, no matches and session loss. Full regression running; no hosted change yet; existing snapshot483 remains private. Preserve SB804 exact prior-layer test (point it to beforeRichSearch805 without changing assertions), final 805 verifies all-route reversible composition. No public launch, new costs, real records, provider, DB or permission changes.

### SB805 ACTUAL snapshot484 — 31 Dec 22:48 UTC
[Existing private Library preview](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html) now shows available artwork/year/age rating/runtime, genre and tag chips and bounded synopsis in header Search. Separate You might also like group uses shared genre overlap and up to three distinct other permitted films, no extra provider/database calls or fabricated metadata. Full exact regression 746/746, five mounted browser fixtures (320/390/900/1366 and mixed sparse ordinary/private upload at 320), verified no overflow, all metadata, exact private upload route, no fabricated rating/runtime, keyboard, unauthorized/session loss. Only SB804 exact older-layer assertion import scoped to pre805; final composition independently proven. Source 169dab99860e5c17d1960bfdf88a967dfc4bf4c1, actual owner-only version 484, rollback483, deployment appgdep_6b36db8bbaa08191a2867e58615f326b succeeded. Actual Library and Global Search unsigned 401. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/88dd7ff0053d94765363f617dbd6a2b49cb2c83b/rehearsals/v11-joined-release-evidence/build-018-connection/RICH-SEARCH-805/HOSTED-VERIFICATION.json). No new cost, account changes, public signup or public promotion. Continue CT next safe change; keep both products in coordinated timer.

### SB806 ACTUAL snapshot485 — 31 Dec 22:59 UTC
[Creator Studio](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html) now has compact 44px output icons in saved Pages and My Forms: menu edit, page duplicate/delete, saved block up/down/edit/duplicate/replace/remove/mixed order, saved form edit/duplicate/delete. Creation and page choice labels, original actions, permissions, input overlays and CSP intact. [Local proof](https://github.com/trevieisking/stream-bandit/blob/7a69229fd7715200c13177f2cb6a01ea4fe12410/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-STUDIO-DRAFT-ACTIONS-806/LOCAL-VERIFICATION.json) 748/748, exact route comparisons; six browser fixtures Pages/Forms 320/390/1366, original names, modal cancel, no writes, no overflow. Actual private source e6eb48e2da9d61e35bf9830ee4773022884a82f7, snapshot485, rollback484, deployment appgdep_6b36de4ed5448191bcd25762b6fc0886 succeeded; owner1 group0 editor0 external0 and both exact actual Pages/Forms unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/4cc283e15943a58f2acca38b447c38c41142870d/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-STUDIO-DRAFT-ACTIONS-806/HOSTED-VERIFICATION.json). No DB/provider/account changes, costs or launch.
**31 Dec 23:00 UK owner design base (message Sentinel_3fe18d2c87e08191890c8457036b8956):** retain all approved pages/functions and continue icon polish alongside remaining master-plan connections. Use existing compact group action icon standard, accessible names and 44px targets; full-page overlays for real inputs and confirmations, outputs on pages, tiny three-dot menu only where approved. Audit remaining saved output row actions by exact route, not indiscriminate CSS. Preserve desktop/mobile, create/edit/delete availability, no false or broken controls. Update each tested and deployed pass in master and existing preview, rollback preserved.

### SB807 local target — 31 Dec 23:05 UTC
Owner requested complete original artwork in header search (Sentinel_6a66db6752ec81918b5effe6a614436e) without a second upload. Root cause existing quick-match artwork object-fit cover and forced portrait frame. Exact private snapshot485 baseline e6eb48e2da9d61e35bf9830ee4773022884a82f7; adaptive image frame, contain and original aspect, source URL unchanged. No other cards/metadata/scripts/CSP/data changed. [Local exact proof](https://github.com/trevieisking/stream-bandit/blob/16ae343f717943392483cd7f1b880af0a841245a/rehearsals/v11-joined-release-evidence/build-018-connection/WHOLE-SEARCH-ARTWORK-807/LOCAL-VERIFICATION.json) targeted exact route regression passed, four widths 320/390/900/1366, each with synthetic landscape/square/portrait showing four original colored corners, no source substitution and no overflow. Final full regression required before private preview; no public launch, upload or cost. Keep this whole-image rule in search design base.

### SB807 ACTUAL snapshot486 — 31 Dec 23:08 UTC
[Existing private Stream Bandit](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html) all quick-search covers now fit the whole original image at its natural aspect, without crop/stretch or new upload; artwork frame adapts, no source substitutions, original search metadata and recommendations retained. Four responsive browser checks each visually pixel-tested all four synthetic original corners for landscape/portrait/square; final749/749 exact regression. Previous 805 and 806 exact layer tests point to their named prior workers without assertion changes, final 807 independently reverses only the intended CSS. Actual source 61b1b3ec156af237d77cd1cd20ccbca7a48a1cdc, owner-only snapshot486, rollback485, deployment appgdep_6b36e06251c08191a1927b082e6e92f7 succeeded. Actual Library and Search unsigned401, owner1 group0 editor0 external0. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/2afe45e311d62766ac5ab4c38b39b95433c4ad50/rehearsals/v11-joined-release-evidence/build-018-connection/WHOLE-SEARCH-ARTWORK-807/HOSTED-VERIFICATION.json). No data/permission changes, extra uploads/cost or public promotion. Keep original full artwork rule in approved base.

### SB808 local target — 31 Dec 23:19 UTC
Continue owner-confirmed icon polish and actual wiring every ten minutes for both projects (Sentinel_2450a16d906881918dafc9e23f6abcad). Saved Studio Page/Form Find and Clear, saved form Download template and Where used now compact accessible 44px icons on exact account-tool outputs only. Existing callback, actual download and search/filter/clear, modal inputs/actions, creation labels and permission checks unchanged. [Exact local proof](https://github.com/trevieisking/stream-bandit/blob/cb30ceaa35b43d49129db9c9d9c7759476f61029/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-STUDIO-UTILITIES-808/LOCAL-VERIFICATION.json) target pass and six actual mounted browser fixture checks at 320/390/1366, filename and modal/clear checks, no writes/overflow. Full regression running; actual snapshot486 unchanged, no push/deployment yet. Continue only after full passes. All prior designs, data, services and account rules retained.

### SB808 ACTUAL snapshot487 — 31 Dec 23:21 UTC
[Creator Studio](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html) saved Page/Form Find/Clear and saved form Download template and Where used are now compact 44px accessible icons, existing output, original callbacks, create labels, page-selection and all real input overlays unchanged. Exact targeted route tests, final750/750 and six browser checks (320/390/1366 exact Pages and Forms including actual template file download and Where used dialog, search/filter/clear, modal cancel, no writes and no overflow). Actual owner-only snapshot487 source 35168ba4d54f1d048ee18248761b490702c0a6b0, rollback486, deployment appgdep_6b36e34d0b3c8191bc57aa34ae78cade succeeded; normal actual Pages/Forms both unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/219f743ff4570a59bf9d9a10a922e3b868b75435/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-STUDIO-UTILITIES-808/HOSTED-VERIFICATION.json). No DB/provider/permission/cost/launch changes, no real records. Next optional page template toolbar icons require exact stable anchors rather than guessed positions; keep associated explanations and primary creation labels.


### SB809 ACTUAL snapshot488 — 31 Dec 23:36 UTC
[Creator Studio](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html) existing page layout download/import and form import toolbar controls now use compact 44px accessible icons. Exact stable original insertion anchors, labels/title, original callbacks and primary creation/overlay inputs retained; old script body outside attributes unmodified, CSP exact. Original tracked variant without portability remains unchanged rather than fabricating controls. 751/751 full tests and six mounted browser fixture checks (320/390/1366 Pages and Forms, real template download JSON contents, import review, cancel/discard, previous saved actions, no writes, no overflow). Actual source `f6a874e891a9e7a16f841042ac85e3137fe052b7`, owner-only snapshot488, rollback487, deployment `appgdep_6b36e6d30e748191b4bcaaee63d37d01` succeeded; actual original Pages and Forms unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/054d06ac86cde847be38e17e0cb266c5021b4e6b/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-TEMPLATE-TOOLBAR-809/HOSTED-VERIFICATION.json). No real records, DB or provider changes, cost, registration, or public launch. Continue compact action audit and genuine connection work.


### SB810 ACTUAL snapshot489 — 31 Dec 23:44 UTC
[Creator Studio Pages](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=pages&utm_source=chatgpt.com) and Forms, Library, Groups: repaired decorated ChatGPT deep links. Cause: original exact account-tool route rejected `utm_source=chatgpt.com` with HTTP400. New bounded GET-only wrapper accepts only the exact known decoration alongside one valid mode/tool, checks existing canonical owner/feature gate and redirects to fixed canonical same-origin destination. Other parameters, duplicates, unknown tools, methods, hosts, sample/legacy and unrelated routes unchanged; no change to actual UI scripts/CSP. 753/753 full, 4 actual worker redirect round trips using loopback browser adapter, 6 exact mounted canonical Pages/Forms browser fixtures at 320/390/1366 including templates, cancel/discard, no writes or overflow. Actual source `2828f59d2dfb124bf517747a4857f6f77badd22e`, owner-only snapshot489, rollback488, deployment `appgdep_6b36e89f65788191a193f810be1bcbc5` succeeded; all four decorated URLs unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/c2f23103a66fcbe14c691ddef0178369052a49d1/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-TRACKED-LINKS-810/HOSTED-VERIFICATION.json). No actual signed-in account mutation, database/provider/access/cost or public launch changes.


### SB811 ACTUAL snapshot490 — 31 Dec 23:54 UTC
[Private Site Contact](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-site-contact-v11.0.001-build-018-test.html?mode=account-contact&utm_source=chatgpt.com), private Site Inbox and saved page preview deep links now preserve the proper account mode when ChatGPT's exact known tracking parameter is added. Baseline Contact rendered alternate markup, Inbox and saved preview returned503. Exact same-origin GET-only canonical redirect behind the existing canonical owner/feature gate, preserves validated page UUID; all malformed, duplicates, other modes/public/sample/foreign routes unchanged. Canonical HTML/CSP identical, no account record/visitor action or token change. 755/755 full regressions and three actual worker 302 loopback Chromium round trips with exact private mode/selector; existing contact and inbox native fixture tests retained. Actual source `287f818f2a6526ef67057fe78c18eab9db8927e0`, owner-only snapshot490 rollback489, deployment `appgdep_6b36eafbd4488191889541b79f34ed6b` succeeded; all three decorated normal HTTPS URLs unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/d7192cfaabdec87be03ac3801f32608e437c4cfd/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-SITE-TRACKED-LINKS-811/HOSTED-VERIFICATION.json). No real submissions, database/provider/access/cost/domain, registration or public launch changes. Next return to functional gaps and compact action audit rather than broadening URL normalization beyond exact proven needs.


### SB812 ACTUAL snapshot491 — 1 Jan 2027 00:06 UTC
[Creator Site Inbox](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html?mode=account-pages) Filter/Clear, Check contact notes, verified form response JSON and CSV downloads and private contact note download now use small 44px accessible icons. Exact existing selector scope, original accessible names, keyboard hints, hidden states, active callbacks and scripts/CSP retained; destructive actions and input overlay labels remain as approved. Exact target and full756/756; three real mounted browser fixtures at 320/390/1366 tested filter/clear, actual JSON/CSV/contact downloads, reload, no writes/overflow or page errors. Actual owner-only snapshot491 source `dad8c3c00a4fdf35db3bb17ba5460c709fe2e968` rollback490, deployment `appgdep_6b36edbf8b2c81918685356bc44a0428` succeeded. Normal and tracked Inbox actual unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/c8c08255bcd3525666584cbc19df79d07651b76c/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-INBOX-UTILITIES-812/HOSTED-VERIFICATION.json). No real receipt/contacts, database/provider/access/cost or publication changes. Continue genuine connection work and exact scoped icon polish.


### SB813 ACTUAL snapshot492 — 1 Jan 2027 00:17 UTC
[Private Site Inbox](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html?mode=account-pages) existing archive Check/Choose receipt view and saved reply Check/Choose reply view are now two compact 44px icons aligned side by side in each panel. Exact stable insertion anchors preserve original accessible labels, callbacks, existing archive/restore/reply warning actions and overlay inputs, recalculated CSP for precisely changed inline scripts only. Final screenshot confirmed compact aligned row; 757/757 full checks and three real mounted fictional browser widths covering archive and saved reply filter overlays, earlier actual exports/checks, no writes or overflow. Actual owner-only snapshot492 source `d91e56a6dd53efab43b81ee635692c5415867b7f` rollback491, deployment `appgdep_6b36f06cc9e48191831555ba5156818f` succeeded. Normal and tracked Inbox unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/6dad9a86d6bbabe9b166bd10e577cb746122312e/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-INBOX-REVIEW-813/HOSTED-VERIFICATION.json). No real records, archive/reply data, provider/access/cost or publication changes.


### SB814 local target — 1 Jan 2027 00:27 UTC
Creator Review queue and exact private receipt locator: existing refresh, filter, clear, load and private receipt download actions as compact 44px icons; primary creation and destructive actions/overlays retain existing labels, callbacks and access. Initial CSS data masks failed visual rendering under unchanged restrictive CSP; corrected with native inline SVG (no new permissions, only exact script hash recalculated). Target exact routes passed and six mounted fictional browser checks (320/390/1366 ordinary and locator) visually checked actual colored icon pixels, filter/clear, download JSON, cancel archive, no writes or page errors. [Local proof](https://github.com/trevieisking/stream-bandit/blob/8b38d7a408560a3dd17c7e9f3e7c58558e1563cd/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-CREATOR-REVIEW-814/LOCAL-VERIFICATION.json). Final full regression after SVG correction running. Owner-only snapshot492 unchanged; no source push, deployment, data or provider changes. After full pass package exact candidate and deploy privately with rollback492.


### SB814 ACTUAL snapshot493 — 1 Jan 2027 00:31 UTC
[Creator Review Queue](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-creator-review-11.002.002-test.html#review) now uses compact accessible 44px refresh, filter, clear, load and private receipt download icons. Primary new review and destructive/archive actions retain explicit labels and original overlays; actual glyphs use inline SVG paths with unchanged CSP permissions, exact script hash updated, no data or access changes. Final 758/758 regression and six mounted fictional browser checks 320/390/1366 ordinary and exact receipt locator; visual pixel glyph checks, filters/clear, private receipt file, archive cancel, no writes, no overflow. Exact owner-only Site snapshot493 source `c0fc066310e88006ffcee0a5424ae18a973b87a6`, rollback492, deployment `appgdep_6b36f3de51ac819180bb9c00fd7de2ed` succeeded. Actual ordinary/locator unsigned401; one owner, zero groups/editors/external. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/b3c385fb4fab80b78c8619144293e03b28dfc928/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-CREATOR-REVIEW-814/HOSTED-VERIFICATION.json). No user records, provider, DB, access, cost or public launch changes.


### SB815 local target — 1 Jan 2027 00:46 UTC
The existing real Creator Admin member list Load/reload, Previous/Next and per-member Actions are compact native 44px icons on exact ordinary route; accessible labels, hidden states, existing paging/row callbacks, overlays and all actual permission/billing/destructive controls unchanged. Native SVG avoids enlarging CSP grants. Target scope/CSP comparison and three actual fictional browser checks 320/390/1366 passed: visible icon pixels, reload, next/previous, exact member overlay/cancel, no writes or overflow. [Local evidence](https://github.com/trevieisking/stream-bandit/blob/97b96fcdf004299893f3474f9e03f7ae95906f6c/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-MEMBER-ACTIONS-815/LOCAL-VERIFICATION.json). Exact full regression still running. Actual owner-only 493 unchanged; no deployment or real records. Continue only after verified full pass and private rollback 493.


### SB815 ACTUAL snapshot494 — 1 Jan 2027 00:48 UTC
[Creator Admin Centre](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html) ordinary private route now shows compact accessible 44px native SVG icons for Load members, Previous/Next, and individual member Actions. Existing output, actual paging, exact member action overlay, permissions, billing and destructive confirmation controls unchanged; restrictive CSP grants preserved. Final759/759 regression and three mounted fictional browser checks 320/390/1366 confirmed visible glyph pixels, reload/pagination/member overlay/cancel, no writes/overflow. Actual snapshot494 source `234f635ca9cff91b03a35d960be1912ee2b3a2ac`, rollback493, deployment `appgdep_6b36f7ab3474819184093f201f492ec5` succeeded; one owner zero groups/editors/external, normal and tracked actual unsigned401. Exact decorated/sample routes were intentionally unchanged; next polish may cover the known ChatGPT tracking query only with separately tested ordinary-equivalent behavior. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/5f7f503bc5de29ea7a06fd576a874da3ad10503b/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-MEMBER-ACTIONS-815/HOSTED-VERIFICATION.json). No real records, DB/provider, costs, promotion or access changes.


### SB816 ACTUAL snapshot495 — 1 Jan 2027 00:56 UTC
[Creator Admin Centre](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html?utm_source=chatgpt.com) now has the same member-card icons on the exact harmless ChatGPT-decorated link and normal menu route. Prior underlying canonical and tracked HTML/CSP were byte-identical; extended SB815 guard to exactly one known tracking parameter, ordinary and tracked result byte-identical, other/duplicate/extra/sample URLs unchanged. Full760/760 and three actual mounted tracked browser checks (320/390/1366), actual glyph pixels, paging/reload/member overlay/cancel, no writes/overflow. Actual owner-only snapshot495 source `bf3560754f2e26df42f6735dafeb6ae44d1bbb28`, rollback494, deployment `appgdep_6b36f9b5c6b88191b3f7b1fe6f37efaf` succeeded; normal and tracked unsigned401, owner1/group0/editor0/external0. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/09aee6ff280d18e1b84b31337aaf1657b14dc92d/rehearsals/v11-joined-release-evidence/build-018-connection/CREATOR-ADMIN-TRACKED-816/HOSTED-VERIFICATION.json). No real records or access, costs, DB/provider or publication changes. Continue meaningful connection or exact scoped polish, avoid repeating already verified variants.


### SB817 local target — 1 Jan 2027 01:08 UTC
Policy Centre existing proposal/annex copy and download, private review pack/archive/draft download utilities now compact native SVG icons (7 on normal agreements, 6 for Copyright without archived original). All eight valid policy routes incl canonical/default and exact ChatGPT decoration; no policy wording, scripts, CSP, legal review status, primary pack/editor/compare/discard controls changed. Target route proof plus 3 actual mounted browsers 320/390/1366 verified visible glyph pixels, real clipboard and exact proposed/annex download bytes, pack disabled until prepared, no draft writes or overflow. [Local proof](https://github.com/trevieisking/stream-bandit/blob/c4722f102cc8844ad55a9bcb8c89336afc92ad38/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-POLICY-UTILITIES-817/LOCAL-VERIFICATION.json). Full regression pending; actual private snapshot495 unchanged, no source push or deployment yet. Continue only after final pass and rollback495 preserved.


### SB817 ACTUAL snapshot496 — 1 Jan 2027 01:09 UTC
[Private Policy Centre](https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html?policy=terms) existing copy/download utilities now have accessible compact native SVG icons on all 8 exact policy variants, including known tracked link. Wording, draft/compare/discard controls, scripts, CSP and solicitor-review status unchanged. Final761/761 and 3 actual mounted widths 320/390/1366 clipboard and exact proposed/annex downloads, icon pixels, no draft writes/overflow. Actual owner-only snapshot496 source `b676c0de4f24bed11d88f2efb048be93e1f454c3`, rollback495, deployment `appgdep_6b36fcb973b48191b7b3ec6d4277c376` succeeded; normal and tracked unsigned401. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/93dad411849fe864b1e3d446df8997c21082f482/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-POLICY-UTILITIES-817/HOSTED-VERIFICATION.json). No records, wording, provider/access/cost or public launch changes.


### SB818 — 2027-01-01 02:25 UTC | PASS — owner-only snapshot 497
Saved video links now have compact accessible reload/open icons (44px SVG, exact existing private locator), and responsive aligned cards. Exact native source `59608a2b4e10d39a7059dbe89d3bc3b2da2c9980`, 762/762 tests and three mounted fictional browser widths 320/390/1366. Session loss clears links; only list requests; no API/auth/database changes. Hosted owner-only deployment `appgdep_6b370e76eb188191b3099143c5c7b582`, normal/tracked unsigned 401, owner 1 / editors, groups, external 0. Rollback 496. Evidence [local](rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-SAVED-LINKS-818/LOCAL-VERIFICATION.json) and [hosted](rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-SAVED-LINKS-818/HOSTED-VERIFICATION.json). No public promotion; actual owner session not tested.


### SB819 — 2027-01-01 02:34 UTC | PASS — owner-only snapshot 498
Saved video links now have compact filter and clear icons and full-page title/description + provider input overlay. Only previously verified current account list is filtered, with exact count, cancel and reset; no new queries, playback, edits, or persisted search; sign-out removes the list and closes filter. Exact existing private entry links preserved. Native source `a895a2975eb00c0e8820cec257bbfea6ee346b04`, 764/764 tests and 320/390/1366 actual mounted fictional browsers. Owner-only snapshot498 deployment `appgdep_6b37109f3100819191b750c57b1f1fc3` succeeded, both normal/tracked unsigned401, owner1/editor0/group0/external0. Rollback497. [Local evidence](rehearsals/v11-joined-release-evidence/build-018-connection/SAVED-FILTER-819/LOCAL-VERIFICATION.json) [Hosted evidence](rehearsals/v11-joined-release-evidence/build-018-connection/SAVED-FILTER-819/HOSTED-VERIFICATION.json). No actual signed-in account used, backend or production/public release changes.


### SB820 — 2027-01-01 02:47 UTC | PASS — owner-only snapshot 499
Connected existing verified account capacity read to Saved video links directly. Compact Check capacity icon shows active YouTube/Vimeo and MP4/WebM/HLS references, and available distinct-link slots including retained-record caps. No billing, storage or playback quota claims. If permission revoked, stale list clears; sign-out wipes output; exact filters and private locator unchanged. 766/766 full tests; mounted fictional 320/390/1366 browser verified exact read-only endpoint, count, filter, denial, session clear and no writes. Native source `0e60e7963d2e79a414fab2e86a96d5408367dfd5`; deployment `appgdep_6b3713855ddc8191a8887eb4a5320960`, actual owner-only 499, normal/tracked Saved and capacity API unsigned401, owner1/group0/editor0/external0. Rollback498. [Local proof](rehearsals/v11-joined-release-evidence/build-018-connection/SAVED-CAPACITY-820/LOCAL-VERIFICATION.json) [Hosted proof](rehearsals/v11-joined-release-evidence/build-018-connection/SAVED-CAPACITY-820/HOSTED-VERIFICATION.json). No new API, DB, account data, provider or public cutover changes.


### SB821 — 2027-01-01 02:56 UTC | PASS — owner-only snapshot 500
Before creating a YouTube/Vimeo/MP4/WebM/HLS reference, the Media Library now has compact Saved video link space check above both existing editors; exact authenticated capacity read reused. Advisory counts clear after refresh/list changes, on denial/sign-out, or 30 seconds; no plan/storage/provider quota promise, existing create/list and full-page overlay unchanged. 767/767 tests, mounted fictional 320/390/1366 browsers with visible icon, read, retained source list/editor/cancel, stale/denied clearing. Actual owner-only snapshot500 source `fdb5a85e1786843aa692c5cad40fe0880e4de59a`, deploy `appgdep_6b3715c7de408191b8cdb0cd42ed7c7b` succeeded, normal/tracked/API unsigned401, owner1/group0/editor0/external0. Rollback499. [Local proof](rehearsals/v11-joined-release-evidence/build-018-connection/MEDIA-CAPACITY-821/LOCAL-VERIFICATION.json) [Hosted proof](rehearsals/v11-joined-release-evidence/build-018-connection/MEDIA-CAPACITY-821/HOSTED-VERIFICATION.json). No DB, provider, permissions or public promotion changes; no actual signed-in account tested.


### SB822 — 2027-01-01 03:07 UTC | PASS — owner-only snapshot 501
Private website Share preview now draws title and description from the exact saved page’s verified SEO fields if chosen, falling back to current page title and design description. Existing creator logo, canonical private link, copy, noindex and explicitly locked public sharing retained; no artwork invented or private source URL copied. Two exact CSP hashes only on current saved page preview, tracked canonical redirect unchanged. 769/769 tests; 320/390/1366 mounted fictional browsers verified SEO/fallback/logo, exact clipboard, pagehide clearing, no overflow or writes. Actual owner-only snapshot501 source `766eb54062bbf8f5d5353a6caa4e6bab9ae38f75`, deployment `appgdep_6b371837b5f4819192ab21b10975496e` succeeded; normal/tracked unsigned401, owner1/group0/editor0/external0; rollback500. [Local proof](rehearsals/v11-joined-release-evidence/build-018-connection/SITE-SHARE-SEO-822/LOCAL-VERIFICATION.json) [Hosted proof](rehearsals/v11-joined-release-evidence/build-018-connection/SITE-SHARE-SEO-822/HOSTED-VERIFICATION.json). No actual account data or public publication; no new DB/API/provider changes.


### SB823 — 2027-01-01 03:18 UTC | PASS — owner-only snapshot 502
My Channel private event schedules now offer compact filter/clear icons, title/description and inclusive UTC start-date fields in full-page filter overlay with bottom Apply/Cancel. Only current verified loaded drafts filtered; count, invalid range, cancel, reset, previous create/copy actions and exact locator retained, no new writes or publication. 771/771 plus mounted fictional 320/390/1366 checked. Actual owner-only snapshot502 source `4f5c2397d527bb539f20415c7db8167a4390795a`, deployment `appgdep_6b371ac7a74081919eed4c1749150ec7`, normal/tracked/API unsigned401 owner1/group0/editor0/external0. Rollback501. [Local proof](rehearsals/v11-joined-release-evidence/build-018-connection/EVENT-FILTER-823/LOCAL-VERIFICATION.json) [Hosted proof](rehearsals/v11-joined-release-evidence/build-018-connection/EVENT-FILTER-823/HOSTED-VERIFICATION.json). No actual signed-in record or provider/public changes. Separate legacy V7 `sb_profile_social_settings` broad anon SELECT policy (metadata only) identified in CT220, must review before joint public cutover without unapproved V7 edits.


### SB824 — 2027-01-01 03:25 UTC | HOSTED VERIFIED — private My Channel snapshot503
Event draft cards now have compact aligned Edit / Delete / Download private calendar copy / Copy private link icons (44px touch areas, full accessible labels and hints) on ordinary, tracked and exact saved-draft routes. Existing input overlays, destructive confirmation, calendar warning, exact revision checks and SB823 filter retained. Full 772/772 checks passed; mounted fictional browsers 320/390/1366 confirmed canceled edit/delete, actual private ICS download, exact link reopening, session clear and no writes. Actual owner-only snapshot503 source `8cdd48110b93a564c28b8b56afc21de10db033aa`, rollback502, deployment `appgdep_6b371c4fb2188191818385eba3ebb3f9`; normal/tracked/exact/API unsigned401, owner1/editor0/group0/external0. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/220c832733cdeb4264b538a3b480c8b8d4d0d3e7/rehearsals/v11-joined-release-evidence/build-018-connection/EVENT-ACTIONS-824/HOSTED-VERIFICATION.json). Chatternet dependency review advanced privately; final launch remains held pending coordinated security review, no existing access changes or actual data accessed. No billing/domain/V7 changes or public promotion.


### SB825 — 2027-01-01 03:35 UTC | HOSTED VERIFIED — owner-only My Privacy snapshot504
All seven existing account-private download tools now use matching compact 44px icons (preferences, viewing records, profile, private channel avatar/banner, saved link metadata, event drafts), with exact labels and hints. Original explanatory text, data projections, guards and buttons preserved. 773/773 checks passed; mounted fictional 320/390/1366 checked all seven actual downloads, red WebP fixtures, denied event export, pagehide clear, no writes/overflow. Actual private snapshot504 source `a07c9e373728b3dbd74857cf23aa0ebc566c697a`, rollback503; normal/tracked and three unsigned API probes 401, owner1/editor0/group0/external0. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/adac330f82ea467af0b2a463fd3aeb7d4226dfc3/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVACY-DOWNLOADS-825/HOSTED-VERIFICATION.json). Chatternet CT222 hosted compact Profile questions controls and label-only filter on original preview, no backend changes. No public promotion, sign-up, data/permission changes or extra cost.


### SB826 — 2027-01-01 03:44 UTC | HOSTED VERIFIED — owner-only Genres snapshot505
Custom genre cards now display six compact, labelled 44px View titles, Browse Library, Manage titles, Edit name, Remove and Share icons. Existing permission checks, title assignment, empty-only removal and warnings, add/edit/delete overlays, private link and all other routes retained. 774/774 tests and mounted fictional Chromium at 320/390/1366 confirmed View, exact Library link, Manage checked title, rename/removal/add cancel, share locator, pagehide clearance and no writes/overflow. Actual private snapshot505 source `fe195f0ac7c57545d29b37ab77eefd76d60f05eb`, rollback504; normal/tracked/API unsigned401, one owner/no editors/groups/external. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/590acf6950abd884345a27edb028a6877ab05923/rehearsals/v11-joined-release-evidence/build-018-connection/GENRE-ACTIONS-826/HOSTED-VERIFICATION.json). CT223 original Settings finder hosted, all 44 settings/categories preserved. No database or permission changes, public promotion or extra costs.


### SB827 — 2027-01-01 03:55 UTC | HOSTED VERIFIED — owner-only Creator Pricing snapshot506
Private draft tier/deal cards have compact Edit icons. Membership prices and subscription/offer editors use full-page overlays with scrollable fields and Save/Cancel/Remove at bottom without following the input scroll. Existing exact revision save/discard/confirmation guards, approved matrix, actual rates/permissions, sample routes, payment and publishing locks unchanged. 775/775 tests passed; mounted fictional Chromium 320/390/1366 at height650 checked price/tier/deal open, bottom action position after scroll, add/cancel, changed input discard guard and pagehide; no writes/overflow. Actual snapshot506 source `4ac0f03bed0b490909f2f0a4c0450d7a53d18d29`, rollback505, normal/tracked/pricing/catalogue API unsigned401, owner1/editor0/group0/external0. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/fdbfd50f86031faee150b0dd0dacbe24c4aa2881/rehearsals/v11-joined-release-evidence/build-018-connection/PRICING-LAYOUT-827/HOSTED-VERIFICATION.json). CT224 original My Profile website link toolbar and stale clearing verified. No real account data, billing, domain, permissions or public launch changes.


### SB828 — 2027-01-01 04:04 UTC | HOSTED VERIFIED — owner-only Genres snapshot507
Manage Titles now filters loaded private genre choices by title/year, accent-insensitive, retains hidden selections and shows selected/visible counts, clear and zero matches. Input remains in existing full-page overlay; no title links changed just by searching. 777/777 tests passed; three mounted fictional Chromium widths 320/390/1366 verified exact fixture save payload and reopen with filtered hidden selections retained, cancel and pagehide clear. No actual account writes. Snapshot507 source `e7c7223669e5eafe2dc265cff87fc9ecccd50018`, rollback506; normal/tracked/private genres API unsigned401; owner1/editor0/group0/external0. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/be5da1ac698fd48667cd041a21013b6d3e1afd62/rehearsals/v11-joined-release-evidence/build-018-connection/GENRE-TITLE-FINDER-828/HOSTED-VERIFICATION.json). CT225 original private hobbies finder hosted. No public promotion, billing changes, real data or extra costs.


### SB829 — 2027-01-01 04:16 UTC | HOSTED VERIFIED — owner-only Creator Studio Pages snapshot508
Edit Menu overlay now lets creators select exact numbered menu position instead of repeatedly clicking arrows. Existing arrow controls, page content, hidden flags, SEO, save-menu revision checks, and publish lock remain unchanged. 779/779 tests passed; mounted fictional Chromium 320/390/1366 confirmed direct move, cancel without write, fixture save and reopen with existing hidden page and SEO retained, no overflow. Actual private snapshot508 source `36dc7c01e75ead04f17d8b9c029eb00d2f9d1570`, rollback507, canonical/tracked/API unsigned401, owner1/editor0/group0/external0. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/f362a83937ada5fd17304bef26ba72452f1d58a3/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-MENU-POSITION-829/HOSTED-VERIFICATION.json). CT226 direct group page position control verified on original Chatternet. No actual user records, database or permission changes, no public promotion/cost.


### SB830 — 2027-01-01 04:25 UTC — actual owner-only V11 snapshot 509
Creator Studio > Pages > Build a page now uses accessible 44px compact move up/down, remove, duplicate, edit and replace icons, plus full viewport nested Edit block and Replace block overlays with scroll body and bottom actions. Existing draft/ownership/revision/typed selection/recheck rules retained. Fictional mounted 320/390/1366 passed edit cancel, save block changes, duplicate/remove, replace exact owned form and single compose-page save, no real writes or browser overflow/errors. Full 780/780; historical SB829 exact-route comparison pinned to its actual intermediate. Actual Site source `8556359104b38db7ab9428d2fcc04e72b108efd3`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_93507e8f6e28819198f56a5146ddd323`, deployment `appgdep_6b372aa36f888191ba4118bb623ddbce`, rollback snapshot508. Owner1/editor0/group0/external0; canonical, tracked and API unsigned401. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/e0081756aca357682d536bcabcdd263f6d4a191b/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-COMPOSE-BLOCK-ICONS-830/HOSTED-VERIFICATION.json). No actual data, pricing, billing, permissions, provider or public release changes. CT227 managed groups finder verified on original preview; independent legacy security, CT215 and Story video holds retained.


### SB831 — 2027-01-01 04:35 UTC — actual owner-only V11 snapshot 510
Creator Studio > My Forms > form definition: compact accessible move, remove and duplicate icons and select a numbered field position, retaining the same field type, required, label, help, choices and prior save/discard policy. Fictional mounted 320/390/1366 passed direct position, duplication/removal, exact single fixture save and reopen, followed by unsaved move/discard and saved order retained. 782/782 full tests; historical SB813 and SB830 route comparison pinned to previous exact intermediate, new exact forms-route/CSP test checks intended delta. Actual source `c143e7825577fd4bd676c8231179450c217190bc`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_1d20f05cec648191a23519388e3142e2`, deployment `appgdep_6b372d004b58819187705e8c3d3792f7`, rollback509. Owner1/editor0/group0/external0; canonical, tracked and API unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/1cf8cb16a649546abbfaea0695ab52499acbb9af/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-FORM-FIELD-ORDER-831/HOSTED-VERIFICATION.json). No real forms, responses, permissions, billing, providers or public release changes. CT228 existing group join requests finder verified, other held gates unchanged.


### SB832 — 2027-01-01 04:45 UTC — actual owner-only V11 snapshot 511
Creator Studio > Pages now offers a direct Preview saved page control beside the selected page actions, exact verified UUID locator to existing owner-authorized page-view, not a new preview or public share. Checks selection/revision/account/site/lifecycle, clears on pagehide; destination independently authorizes the exact page. Three mounted fictional widths 320/390/1366 proved selecting second page navigates to its exact content and existing Share, denied destination shows no content/Share, pagehide clears, no writes/overflow/JS errors. 784/784 full tests, previous SB831 route comparison pinned exact intermediate. Actual source `b6ec74bdfc2119b8347b3bd1c1d41c746874aded`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_1c5afdd2ce108191910af0be61e40bdd`, deployment `appgdep_6b372f5a618c8191ae155b311a4340f8`, rollback510. Owner1/editor0/group0/external0; canonical/tracked/destination/API unsigned401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/1557005a78e2959e656d67e0fe708abc82a15b8a/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-SELECTED-PAGE-PREVIEW-832/HOSTED-VERIFICATION.json). No actual pages/records, provider, billing, permissions or public release changes. Chatternet CT229 local Story video duration preflight 8/8, decoder requirement remains held; CT228 actual preview unchanged.


### SB833 — 2027-01-01 04:56 UTC — actual owner-only V11 snapshot 512
The existing saved page preview gains Back to this page in Studio, exact fragment to the existing Pages account-tool, where authorized fresh read must contain the exact selected saved page; if removed/unknown, fail closed and offer explicit Browse my saved pages (no silent fallback). Current selection updates locator, so refreshing retains authorized page while editing. Fictional mounted 320/390/1366 proved exact preview -> return second page, refresh, manual selection, missing-page denial and explicit browse; no writes, overflow or browser errors. 786/786 full tests; historical SB822 and SB832 comparisons pinned to prior exact intermediate; new two-route CSP/other byte and unsigned comparisons. Source `64d1ac9a3d93dcc6f83c0a41abcc5d20a0d4193c`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_5da45f106ea48191b7689e7f16ca8300`, deployment `appgdep_6b3731f2541081918a0a34442e87ade1`, rollback511. Owner1/editor0/group0/external0; exact return/destination/tracked/API unsigned401. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/7b9d2031a056f00066581196cc3004ea4e4779e5/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-PREVIEW-RETURN-833/HOSTED-VERIFICATION.json). No real page, DB, role, billing, provider or public launch changes. CT230 Story picture selection preview now verified, Story video remains explicitly held.


### SB834 — 2027-01-01 05:06 UTC — actual owner-only V11 snapshot 513
Policy Centre's existing private offline reader now offers 0.75× / 1× / 1.25× / 1.5× speed for exact saved draft and archived original. Uses existing local audio playbackRate/defaultPlaybackRate only; no network speech, policy text or legal status changes. Mounted fictional 320/390/1366 with exact existing WASM and sandbox: actual offline WAV made for fictional text, slower/rate change while playing, pause/resume, independent original/draft selector and stop/pagehide audio clear, no external speech or writes/overflow/errors. 788/788 full tests, historical SB817 comparison pinned prior exact intermediate; new exact policy route and CSP tests. Source `ed2764a4ee66684c6219a86ceebefdfa727dfd97`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_0f26186f0f288191af7baeb8e4366d83`, deployment `appgdep_6b37344423fc8191a580e1ec2dc9f2bb`, rollback512. Owner1/editor0/group0/external0; policy/tracked/wasm/API unsigned401. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/149bdf9b175a967159079856733d3a9ce5950bc3/rehearsals/v11-joined-release-evidence/build-018-connection/POLICY-READING-SPEED-834/HOSTED-VERIFICATION.json). No real policy data or permissions, billing, providers or public release change. CT231 existing Group designer preview and keep editing verified on original Chatternet.


### SB835 — 2027-01-01 05:16 UTC — actual owner-only V11 snapshot 514
Existing private playlist Create/Add titles overlay now finds available owned published titles by title/year (accent-insensitive), visible count/no match, compact Clear; checked titles stay in exact selected order when filtered out. Already-present titles excluded, busy/stale guard, existing reorder and other editor modes unchanged; truthful private wording and avoid zero unavailable-upload notice only. Fictional mounted 320/390/1366 exact append payload and verified reopen, create and reorder preserved, Close no extra writes. 790/790 full tests, exact route/CSP/unsigned and other route bytes. Source `1841a4cc8fdb47eb6f5378f65a9202a1d3c49cfb`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_52c032cee0ac819181023d69b3af101f`, deployment `appgdep_6b3736af91888191b9ff708b1f1d88a8`, rollback513. Owner1/editor0/group0/external0; normal/tracked/API unsigned401. [Hosted evidence](https://github.com/trevieisking/stream-bandit/blob/dceaf49cf018ae673362231cca78ef6fd8ca0119/rehearsals/v11-joined-release-evidence/build-018-connection/PLAYLIST-TITLE-PICKER-835/HOSTED-VERIFICATION.json). No real records, upload, playback, permissions, provider, billing or public release change. CT232 original Music Manage tracks finder verified; held gates unchanged.


### SB836 — 1 January 2027 05:25 UTC | HOSTED VERIFIED — private channel/collection title picker
Existing title/year search already worked; added a compact Clear icon and fixed the in-flight save race where manage-title choices and arrows remained editable while the exact request was being saved. Both channels and collections now freeze search, selection, order and recovery controls while saving; stale/synthetic checkbox changes are rejected. On a failed title save, editing and exact retry resume; create retains its existing frozen request and discard guard. Six mounted fictional browser checks (both routes at 320/390/1366) prove selected order, failed save/retry, exact readback and cancel. All **792/792** automated checks pass; prior SB835 comparison pinned to exact prior wrapper. Existing ordinary/tracked/locator routes, CSP and other tools preserved. Owner-only snapshot **515** (rollback **514**), source `af969fc331d8a0fb1c6e4c211a6443d53dd8834e`, saved version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_51b8061be100819189ba424ddae0d047`, deployment `appgdep_6b373898db1c8191bc59a541c1ff3f91`, audience 1 owner/0 groups/0 editors/0 external, normal/tracked/API unsigned 401. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/a57b70032721b7578205f1265837e23716b14896/rehearsals/v11-joined-release-evidence/build-018-connection/GROUP-PICKER-GUARD-836/HOSTED-VERIFICATION.json). No real account/title/media writes, backend permission changes or new costs. Public promotion remains held.


### SB837 — 1 January 2027 05:36 UTC | HOSTED VERIFIED — unread notification shortcut to Creator Inbox
Existing verified receipt breakdown now opens the exact account Inbox unread view, with a fixed private link and fresh existing marker read. Active unread receipts only; read, archived or unverified marker rows excluded in this view. Choosing all restores original list, and marker denial explicitly falls back to ordinary Inbox without claiming it is filtered. No auto-mark or receipt change. Mounted fictional 320/390/1366 proved summary/link/close, exact navigation, current read, all and denied filters, no writes/errors, previous tests retained. **795/795** full checks; historical comparisons SB814/836 pinned to exact previous wrappers. Actual owner-only snapshot **516** rollback **515**, source `02f1b1c922fd6e49ebefeab971f413b79685adeb`, saved version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_197d39d759848191a6cdff036be0a8c6`, deployment `appgdep_6b373b2e6a00819196477ec7a9cf0fe2`, Studio/Inbox normal/tracked and two APIs unsigned401, one owner/0 groups/editors/external. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/c99b645d9dc6baa967ff1e42f74369411ddd6560/rehearsals/v11-joined-release-evidence/build-018-connection/NOTIFICATION-UNREAD-LINK-837/HOSTED-VERIFICATION.json). No actual records/backend changes, no public launch or cost.


### SB838 — 1 January 2027 05:46 UTC | HOSTED VERIFIED — interactive My Forms preview
Existing disabled form preview is now a functional local validation sandbox. Creator tries fictional answers, required fields, multi-choice, HTTPS website and image file type/size metadata; native form validation works, links remain inert, no file contents opened or uploaded, no response sent or persisted. Clear answers or Back returns to untouched draft; closing/reopening/pagehide removes all sample answers. Actual mounted fictional 320/390/1366 checks and **797/797** full automated regressions pass; SB833 historical comparison pinned to exact previous wrapper. Scope only account-tool Forms, current owner gate and CSP retained. Actual owner-only snapshot **517** rollback **516**, source `c682c3b9ffb38376fa1c326145c8f1e0b4b2324e`, saved version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_ff443ffd087c81918f735fc48480d13f`, deployment `appgdep_6b373d901b3881919df85b67c09f819d`, normal/tracked Forms and account API unsigned401, one owner/0 groups/editors/external. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/4fdf73b72ea64983e51f0ab13681431ca92b0cae/rehearsals/v11-joined-release-evidence/build-018-connection/FORM-INTERACTIVE-PREVIEW-838/HOSTED-VERIFICATION.json). This is local field validation, not evidence of live visitor submission or file content validation. No real records/backend changes, public launch or cost.


### SB839 — 1 January 2027 05:56 UTC | HOSTED VERIFIED — Studio to exact saved group management
After checking a saved private playlist, channel or collection in Studio Groups, Open saved group now rechecks the exact current selection and opens its existing private manager locator. Works for empty/incomplete groups (so their title assignments can be corrected) as well as complete groups; changed group/order denied before navigation. No playback or automatic placement. Exact three mounted destination routes and fictional saved-order readback at 320/390/1366 passed. **799/799** full checks, SB838 historical comparison pinned to previous wrapper. Actual owner-only snapshot **518** rollback **517**, source `36b866ed1a8ad3d19b4b88ebca74c87e86ce73da`, saved version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_dc04b5ec02a88191bd1e2fc162030003`, deployment `appgdep_6b373fd1e83c8191b25a3892bc2daf14`, normal/tracked Groups and both APIs unsigned401, one owner/0 groups/editors/external. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/39d3a0dff8663519d84f73f48cab3ac1a6b3b79c/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-GROUP-MANAGE-LINK-839/HOSTED-VERIFICATION.json). No real records/backend/provider changes, public launch or extra cost.


### SB840 — 1 January 2027 06:05 UTC | HOSTED VERIFIED — Artwork editor safe replacement
Fixed an actual data-loss bug: loading a file or sample cleared the current image, crop, text and cover-button settings before validating the replacement. Now decode and validate the proposed image first, ask before replacing a current edit, retain the original artwork project on invalid file or Cancel, and reset layers/buttons only after accepted replacement. Existing local project download, import and export unchanged. Three mounted fictional 320/390/1366 passed invalid/decode and declined file/sample, original dimensions/text/buttons maintained, actual local editable project download, valid new image accepted. **801/801** full automated checks. Actual owner-only snapshot **519** rollback **518**, source `5be790d212b864313453ccb6503e90226f2040b3`, saved version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_e3733bee7c048191b6bdc52044e3da5d`, deployment `appgdep_6b3741f78ce88191a58909a51e10a322`, normal/tracked Artwork unsigned401, 1 owner/0 groups/editors/external. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/cfb393a14e5eab44296232d6da89979784f7025b/rehearsals/v11-joined-release-evidence/build-018-connection/ARTWORK-SAFE-REPLACE-840/HOSTED-VERIFICATION.json). No actual artwork uploaded/read, no backend/provider change, public launch or additional cost.


### SB841 — 1 Jan 2027 06:14 UTC | Artwork export guard — actual owner-only snapshot 520
Prevent stale artwork export while a replacement image or editable project is checking. Editing inputs freeze only while the exact output is being rendered; Cancel remains available and invalidates the pending result. Mounted fictional 320/390/1366 delayed replacement and actual 80×60 PNG download, cancel/reopen and old SB840 replacement/retention/project download verified. Full 803/803 automated checks, exact CSP route preservation, source `72941d903ae85ab0e8a4873af97101b656cc1ce8`; deployment `appgdep_6b37442e1b808191932c51f2f5c945c1`; owner1/group0/editor0/external0, normal/tracked unsigned401. Rollback 519. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/06a38ad52a4a64fa062f975ce4957e8dd7ef8f2e/rehearsals/v11-joined-release-evidence/build-018-connection/ARTWORK-EXPORT-GUARD-841/HOSTED-VERIFICATION.json). No real data, added cost, DB, V7, domains, permissions or public promotion.


### SB842 — 1 Jan 2027 06:25 UTC | Form Where used to exact saved page — actual owner-only snapshot 521
The existing Where used overlay now offers a compact accessible open icon on each current saved draft page using the form. Fresh exact site, revision, form signature and page placement check before using the existing Studio Pages locator, including pages hidden from the menu. Stale or denied request cannot navigate. Delete review stays unchanged; no change to form or page. Mounted fictional 320/390/1366 exact selected hidden page with aria-pressed, stale revision denied, separate Delete review unchanged; retained interactive preview all widths. Full 805/805 automated checks, historical SB839 exact wrapper retained, exact current route/CSP and unsigned denied. Source `8ddeeb25665d6b5b4cb9ff94a4760bed4e7dadaa`; deployment `appgdep_6b3746ceb024819184c4c71607966ede`; owner1/group0/editor0/external0, normal/tracked/API401. Rollback 520. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/d18c0c8296751ac0fba194ac5db7a1800e71f976/rehearsals/v11-joined-release-evidence/build-018-connection/FORM-USAGE-OPEN-842/HOSTED-VERIFICATION.json). No real data, added cost, DB, V7, domains, permissions or public promotion.


### SB843 — 1 Jan 2027 06:36 UTC | Placed form to exact editor — actual owner-only snapshot 522
Each currently placed form in Studio Pages now has a compact edit-saved-form icon beside the existing Replace control. It checks exact current site/revision/form signature/page placement before opening existing form definition editor, then re-verifies the current private destination before showing it. Stale source/destination refuses, no modification by navigation. Mounted fictional 320/390/1366 exact original editor, stale source and destination deny, Cancel no writes, retained SB842 Where used all widths. Full 807/807 automated checks; historical SB834/SB842 wrapper tests unchanged in assertions and pinned to exact original output, current two routes/API/CSP scoped. Source `ca07e6fb405a33daa9618d02b712651dfc830a60`; deployment `appgdep_6b374930a1108191b7ad7aa69ad6b137`; owner1/group0/editor0/external0, normal/tracked Forms and Pages plus API unsigned401. Rollback 521. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/3adb73d00c3b7df2bee0763cdbc557b4d3707d94/rehearsals/v11-joined-release-evidence/build-018-connection/PLACED-FORM-EDITOR-843/HOSTED-VERIFICATION.json). No real data, cost, DB, V7, domains, permissions or public promotion.


### SB844 — 1 Jan 2027 06:46 UTC | Copy private website review decision link — actual owner-only snapshot 523
Approved and declined own website review receipts now have an accessible compact copy-link icon and clear private-link overlay. The current exact receipt revision and projection are verified before the overlay and again before copying the existing revision-bound private locator. Pending receipts have no copy action; stale cannot copy. No permission, provider, playback or publication granted. Mounted fictional 320/390/1366 actual clipboard copy, stale denial, exact locator opens only current decision, no changes. Full 809/809 automated checks, exact ordinary review script/CSP and retained locator/other routes. Source `a5301bbe870eb638c9cce294e899e8bafd5bafd3`; deployment `appgdep_6b374b7f1f7081919eb7273b2fed907a`; owner1/group0/editor0/external0 and normal/tracked/locator/API unsigned401. Rollback 522. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/37c6cd9266e67d7c3c89f6356ce8c2df7d6ee346/rehearsals/v11-joined-release-evidence/build-018-connection/REVIEW-PRIVATE-LINK-844/HOSTED-VERIFICATION.json). No real data, added cost, DB, V7, domains, permissions or public promotion.


### SB845 — 1 Jan 2027 06:56 UTC | Live page path and SEO validation — actual owner-only snapshot 524
Studio Pages → Edit page menu now immediately warns of invalid, reserved or duplicate normalized URL paths, including hidden pages, displays SEO title/description character counts, and previews the lowercase relative path actually saved. Invalid save focuses the offending field; backend validation and revision-controlled save remain unchanged. No internet domain availability claim. Mounted fictional 320/390/1366 hidden duplicate/reserved/invalid/valid path, no invalid write, character counter, exact reorder and normalized save/reopen; retained SB829 page order/hide/SEO/Cancel all widths. Full 811/811 automated checks, historical SB843 exact wrapper pinned, current Pages/CSP and other routes preserved. Source `1c556d095f7fb4a993e9e23dd9afa05af7ec7aa6`; deployment `appgdep_6b374ddf42108191ba2dea1432d56482`; owner1/group0/editor0/external0 normal/tracked/API401. Rollback 523. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/1a6a8bc9845dfba0a956ae86afaa7f6ea5617418/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-SEO-VALIDATION-845/HOSTED-VERIFICATION.json). No real records, additional cost, DB, V7, domains, permissions or public promotion.


### SB846 — 1 Jan 2027 07:07 UTC | Exact per-upload declaration shortcut — actual owner-only snapshot 525
Media Library upload readiness now opens only that saved private video's current distribution declaration through fresh exact owner-scoped ID, title, intent, state, source version and declaration revision. Stale changes denied, ordinary Check video declarations still shows current authorized list. Explicit declaration actions unchanged, navigation does not change permissions or publication. Mounted fictional 320/390/1366 normal/tracked exact readiness and selected declaration, stale denial, Check all and no write; retained SB821 capacity/add/save-link cancel/denial all widths. Full 813/813 automated checks, historical SB821 pinned prior wrapper, exact ordinary/tracked two scripts and CSP/other routes unchanged. Source `c60081755f28b31f50abc5a5750f2f6cdd16ae57`; deployment `appgdep_6b37507ec81c8191a9f08fed15a4afa2`; owner1/group0/editor0/external0 normal/tracked/API401. Rollback 524. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/8f271bb4b33c8edfd5579107732dc3668cb30201/rehearsals/v11-joined-release-evidence/build-018-connection/RIGHTS-READINESS-SELECTION-846/HOSTED-VERIFICATION.json). No real data, costs, DB, V7, domains, permissions or public promotion.


### 1 Jan 2027 07:17 UTC — SB847 Media Library upload finder, HOSTED VERIFIED
Existing private upload title and status filters now use compact accessible SVG Filter/Clear icons and accent-insensitive independent search words in both counts and cards; pending/removed searches direct users to their existing processing/removal results rather than falsely saying empty library, cancel/clear work. 815/815 final tests; fictional 320/390/1366 with exact current controls and retained SB846/SB821 checks. Owner-only snapshot526 source `d9ddd3597e564f4fc6402994de7d824807d84c05`, deployment `appgdep_6b3752ec9438819190dd744cbaa24a32`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_03803bbe79148191a0432cea09266ad8`, rollback525. Normal/tracked/API unsigned 401, owner1/group0/editor0/external0. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/da27fe9089bae66e114862f45fed7f990512a284/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-UPLOAD-FINDER-847/HOSTED-VERIFICATION.json). No real records, provider, billing, DB, permission, V7 or public release changes.


### 1 Jan 2027 07:26 UTC — SB848 Media Library declaration finder and session guard, HOSTED VERIFIED
Existing private distribution declaration list has compact title/status Filter and Clear icons, full-screen overlay, accent-insensitive keywords and accurate displayed-only counts. Exact per-upload declaration shortcut stays scoped even following a fictional confirmed withdrawal. Current session replacement/removal clears results and closes filter/confirmation; no access changes. 817/817 final tests, fictional 320/390/1366 exact filters/cancel/clear/stale session, selected save scope and retained SB847/SB846. Owner-only snapshot527 source `42e6a775a22f43ceaa1cc96f7b7c336e4f12e9e5`, deployment `appgdep_6b375502e49481919ea14d9dbf95cba6`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_26a460d64b6881919111f454491f97b5`, rollback526. Normal/tracked/API unsigned401, owner1/group0/editor0/external0. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/db4cae54ba45e33efad70a1c2b923273d541f5eb/rehearsals/v11-joined-release-evidence/build-018-connection/RIGHTS-FINDER-848/HOSTED-VERIFICATION.json). No real records, provider, billing, DB, permissions, V7 or public release changes.


### 1 Jan 2027 07:36 UTC — SB849 Studio release readiness empty-page shortcut, HOSTED VERIFIED
Check saved website now names every exact visible/hidden empty saved page with compact Open icon; rechecks current owner/session, site and saved revision before navigating to the existing exact Pages editor. Changed/stale draft refuses navigation and asks for a fresh check; no edits/publication performed. 819/819 final tests, fictional 320/390/1366 ordinary and tracked, retained SB833 exact return/SB837 notifications all widths; prior SB841/837/848 historical byte comparisons pinned to their previous wrapper. Owner-only snapshot528 source `0761fe23f791ece50a91a4c38446e9e74dc19225`, deployment `appgdep_6b37577f16208191ad7436462c03fca7`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_38175f294f8881918d545bfd217b8d5b`, rollback527. Normal/tracked/pages/API unsigned401, owner1/group0/editor0/external0. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/4acc38cafcb3c4f9a08c346e5c7dd54104d21c07/rehearsals/v11-joined-release-evidence/build-018-connection/RELEASE-EMPTY-PAGE-849/HOSTED-VERIFICATION.json). No real records, provider, billing, DB, permissions, V7 or public release changes.


### 1 Jan 2027 07:45 UTC — SB850 Studio release readiness URL/menu corrections, HOSTED VERIFIED
Check saved website now names exact visible duplicate menu labels and missing/invalid/reserved/duplicate saved URL paths, including hidden pages, with compact Open icons. Fresh exact site/revision/current issue set rechecked before opening existing Pages editor; no such metadata is published or changed. 821/821 tests; fictional 320/390/1366 ordinary/tracked, stale denied, precise hidden page open, retained SB849/SB837 all widths. Prior SB849 historical byte check pinned previous wrapper. Owner-only snapshot529 source `6ca7857b366dd17393b5e713761dc29f2a9b20f2`, deployment `appgdep_6b375965ad988191ba6eb27b31f280f8`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_ab44a5ff12f88191985ba3ed29f668f3`, rollback528. Normal/tracked/pages/API unsigned401, owner1/group0/editor0/external0. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/22f11749913cccda782c3cf56d0518b77abcb883/rehearsals/v11-joined-release-evidence/build-018-connection/RELEASE-PAGE-SEO-850/HOSTED-VERIFICATION.json). No real records, provider, billing, DB, permissions, V7 or public release changes.


### 1 Jan 2027 07:54 UTC — SB851 / CT248 shared sign-in compatibility, LOCAL PREFLIGHT ONLY
A cross-product account-security maintenance preflight verified ordinary sign-in and unauthorized denial using fictional credentials, plus a provider-advisory handling candidate. New warning, access denial, no credential persistence and intended return navigation passed in isolated Chromium at 320/390/1366. Related Chatternet relay and UI checks passed locally. Account recovery and change-password integration and shared-session handling still require verification before any change to the shared sign-in configuration. Detailed evidence is recorded in the private joint project ledger, not this public plan. Existing owner-only Stream Bandit snapshot529 and Chatternet CT247 remain unchanged. No provider setting, actual account, recovery email, permissions, V7, billing or production changes. Public promotion remains held.


### 1 Jan 2027 08:06 UTC — SB852 / CT249 shared account recovery local rehearsal, NOT DEPLOYED
Nine local contract tests and three fictional phone/tablet/desktop browser widths passed for same-browser one-time recovery, explicit password change, cleaned callback, no credential persistence and accurate session-termination status. Provider-hosted callback/registered redirect, real recovery delivery and shared-session integration still need exact authorized verification; detailed source and evidence kept in the private joint ledger. Existing owner-only Stream Bandit snapshot529 and Chatternet CT247 remain unchanged. No real password/account/DB/provider configuration, recovery email, permission, billing, V7 or public launch change. Continue independent safe features while shared account recovery remains held.


### 1 Jan 2027 08:15 UTC — SB853 Studio release readiness saved placement map, HOSTED VERIFIED
Check saved website lists the exact saved pages including hidden pages and block positions for visitor forms, contact links and video/group placements (including private draft-video and legacy form order). Existing public-access/visitor wiring holds remain explicit. Compact review-page icon freshly verifies saved owner/site/revision and exact placement set before selecting existing Pages editor; stale denies and no edits/publication. 823/823 tests; fictional 320/390/1366 ordinary/tracked, retained SB850/SB849 all widths. Owner-only snapshot530 source `f61327075a0883487147c4b1ccaa667c65db6fc0`, deployment `appgdep_6b376070fb94819185ba1cf89406ada6`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_4339db80428c81919b41aef55ed9d8f3`, rollback529. Normal/tracked/pages/API unsigned401, owner1/group0/editor0/external0. [Hosted verification](https://github.com/trevieisking/stream-bandit/blob/66c4586dee34266b5a83e2b33a630eb4c3982ed5/rehearsals/v11-joined-release-evidence/build-018-connection/RELEASE-PLACEMENT-MAP-853/HOSTED-VERIFICATION.json). No real records, provider, billing, DB, permissions, V7 or public release changes. Shared auth remains held.


### SB854 — 2027-01-01 08:24 UTC | HOSTED VERIFIED — legacy website page release checks
Existing saved pages may omit `inMenu`, which the canonical schema interprets as visible. Correction links for empty pages, SEO paths and menu labels previously rejected such records. The exact private Studio release helpers now consistently default missing `inMenu` to visible, while invalid explicit values are denied. Hidden pages remain separate and actionable. 825/825 checks; fictional Chromium 320/390/1366 ordinary and tracked, retained placement map all three widths, stale denial and no writes. Owner-only snapshot531 (rollback530), source `573cbb72595867e91767b989c314951932163a70`, deployment `appgdep_6b376287beb48191b9f2245f71e0dd2f`, owner1/group0/editor0/external0; unsigned four routes 401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/b8951e1a8b40768faf51132f63b05bafb66f55af/rehearsals/v11-joined-release-evidence/build-018-connection/RELEASE-LEGACY-PAGE-854/HOSTED-VERIFICATION.json). No DB writes, public launch or cost.


### SB855 — 2027-01-01 08:34 UTC | HOSTED VERIFIED — release menu visibility correction shortcuts
When a saved website has pages but no visible menu entries, release readiness now exposes compact exact-page visibility review shortcuts. Rechecks current session, saved site, revision and visibility projection; stale changes deny, existing visible menu does not show these shortcuts. No visibility or record change. 827/827 checks; fictional 320/390/1366 normal/tracked, retained854 all widths, exact hidden page opens. Owner-only snapshot532 (rollback531), source `afa21a7ae6473d38defb855b4cba702c1ee402d0`, deployment `appgdep_6b3764c4d9748191a26f73c130ee3250`; owner1/group0/editor0/external0, unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/543ed3852adcaaa48deec0417f53735ef574c557/rehearsals/v11-joined-release-evidence/build-018-connection/RELEASE-MENU-VISIBILITY-855/HOSTED-VERIFICATION.json). No public launch or cost.


### SB856 — 2027-01-01 08:44 UTC | HOSTED VERIFIED — compact saved release copy controls
Existing saved-copy check/download/read-only restore-review controls use accessible 44px icons. Exact selected saved candidate checks and warnings, discard wording and confirmation, restore locks remain unchanged. 828/828 checks; fictional 320/390/1366 normal/tracked both v1/v2 check and download exact selected private copy; retained855 all widths; zero writes. Owner-only snapshot533 (rollback532), source `305aeac1998e14ef8c7293f0f8187159b29c2e69`, deployment `appgdep_6b376732f7ec8191a6962da7668d14df`; owner1/group0/editor0/external0, unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/b530d7a8903babfa3f352faa6c2661672b19b4ea/rehearsals/v11-joined-release-evidence/build-018-connection/COMPACT-RELEASE-COPY-856/HOSTED-VERIFICATION.json). No public launch or cost.


### SB857 — 2027-01-01 08:54 UTC | HOSTED VERIFIED — exact earlier saved copy inspection
Client now verifies exact site, selected candidate identity/date/revision, current revision and evidence comparison shape before displaying earlier saved-copy results. Wrong-site, inconsistent/stale identity or malformed evidence fail closed. 830/830 checks; fictional 320/390/1366 normal/tracked both saved copy versions, wrong-site deny, correct inspect/download, retained855 all widths. Owner-only snapshot534 (rollback533), source `dc6d3107ebc346b69e7a34c62f675d011fb9d05a`, deployment `appgdep_6b3769768c708191a9dd29a3964664e7`; owner1/group0/editor0/external0, unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/a1c9312e547d2a3263c63afcc510b4c26a45f3cb/rehearsals/v11-joined-release-evidence/build-018-connection/RELEASE-COPY-IDENTITY-857/HOSTED-VERIFICATION.json). No real record or launch change. Shared recovery compatibility hold: existing V7 reset destination still served and uses same Auth configuration; preserve it in future verification, no settings changes.


### SB858 — 2027-01-01 09:04 UTC | HOSTED VERIFIED — saved page and form search
Existing page, form and form-placement finders now match accents and reordered words within each currently authorized title. Existing selected page, placement allowlist, account checks and controls preserved. 832/832 checks; fictional 320/390/1366 Pages/Forms, clear, exact placement options and Cancel no writes; retained842 all widths, tracked canonical redirect retained. Historical 845/857 byte comparisons pinned prior wrappers. Owner-only snapshot535 (rollback534), source `a9c97d9fc8b066bb15edfd824b8ba048d2718a95`, deployment `appgdep_6b376c1421d0819190864ec0961f138b`; owner1/group0/editor0/external0, unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/8d88de228aa87daa6e83a957ace114e5c5433121/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-SAVED-WORD-SEARCH-858/HOSTED-VERIFICATION.json). No launch/cost or record changes.


### SB859 — 2027-01-01 09:15 UTC | HOSTED VERIFIED — composer and media picker word search
Both existing composer and media picker search helpers now match accents and reordered words within one currently authorized item. Preserved selected item allowlists, duplicate and session checks. 833/833 checks; fictional 320/390/1366 saved form composer and existing media picker on Pages, Library and Groups picker, no-match disables save and Cancel no writes; retained858 all widths. Exact four route CSP, tracked canonical redirects and unsigned5x401. Owner-only snapshot536 (rollback535), source `7b7ab4ffb1558ecc97141ab865d93bc55d408af5`, deployment `appgdep_6b376e79ec84819183b50240f1f38f68`; owner1/group0/editor0/external0. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/9d48220c779edbaf622348ef3c90317db642b764/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-PICKER-WORD-SEARCH-859/HOSTED-VERIFICATION.json). No launch/cost or record changes.


### SB860 — 2027-01-01 09:24 UTC | HOSTED VERIFIED — private policy wording finder
Compact find icon beside offline read-aloud, full-page search input and separate matching exact passages under the displayed policy. No original wording, draft, pricing, legal status or publication changed. Current account/doc/body and saved draft revision checked, old results clear on hide/session loss. 835/835 checks; fictional 320/390/1366 saved draft and archived original, Cancel/Clear, stale draft denies, text preserved; retained834 actual offline WAV/speed controls all widths. Owner-only snapshot537 (rollback536), source `3885efc1b17abb5e271588f31b607165c4a1d6a5`, deployment `appgdep_6b3770c722808191bb76350d03eb6cfd`; owner1/group0/editor0/external0, unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/3d9e5ec0c8be9e684f5ece9178f5d24af4bf76aa/rehearsals/v11-joined-release-evidence/build-018-connection/POLICY-FIND-860/HOSTED-VERIFICATION.json). No launch/cost or record changes.


### SB861 — 2027-01-01 09:34 UTC | HOSTED VERIFIED — exact changed policy wording
Existing verified archived-original versus saved-draft comparison now displays changed-only line ranges with exact old/new wording and line numbers. Full exact copies preserved, bounded 200 lines and first 12 ranges with total; larger texts retain existing full comparison. This is not a legal review, no wording or pricing changes. 837/837 checks; fictional 320/390/1366 changed, inserted, removed, unchanged omitted, stale draft denied, close clears; retained860 finder and834 actual offline WAV all widths. Owner-only snapshot538 (rollback537), source `3ce707f506307981d98d2a155abf3e8c50c9fa93`, deployment `appgdep_6b3772e20078819192ade2842bc2508b`; owner1/group0/editor0/external0 unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/e3585966e40df06bb0e4a1b26134e9b09c66ec58/rehearsals/v11-joined-release-evidence/build-018-connection/POLICY-EXACT-CHANGE-861/HOSTED-VERIFICATION.json). No launch/cost or record changes.


### SB862 — 2027-01-01 09:44 UTC | HOSTED VERIFIED — private Site Inbox word search
Existing owner-scoped form responses/contact note search now matches accents and reordered words within the same authorized row's existing text. Date, page, form, reason, attachment and unread/archived controls preserved, no new payload/network search. 838/838 checks; fictional 320/390/1366 both form/contact filters, date restriction, Clear, no writes; retained837 exact unread navigation all widths. Owner-only snapshot539 (rollback538), source `55e806655f42fe528e03f759255b9767d57611c9`, deployment `appgdep_6b37754d25ec8191aba9ee843142b73e`; owner1/group0/editor0/external0 unsigned4x401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/e00ee8fc3f36dd27496363af918b4e2cb0affd81/rehearsals/v11-joined-release-evidence/build-018-connection/INBOX-WORD-SEARCH-862/HOSTED-VERIFICATION.json). No launch/cost or record changes.

Policy solicitor-pack reminder (SB861): changed-only comparison is archived V7 original versus the particular saved private draft, not proposed V11 or a legally reviewed version. First 12 ranges with total, fallback above 200 lines. When preparing the solicitor pack, identify exact two version labels and include both complete texts plus separately identified current proposed wording where applicable. Do not describe bounded on-screen summary as a complete redline. No legal status/wording changes.


### SB863 — 2027-01-01 09:54 UTC | HOSTED VERIFIED — Creator Review title finder
Owner-only snapshot 540 (rollback 539), source `396de4732b0bcd9db073ae866567705cbb6d3b93`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_0fdb079d6a4c8191a89c627624ff01ff`, deployment `appgdep_6b3777a96d248191b5e6f3bdf3cdb639`. Search current authoritatively scoped review rows by submission, video or channel title, accent/reordered terms; status, channel and archived filters retained. No notes/description added to search, no writes. 839/839 automated checks, fictional 320/390/1366 and retained844 exact decision links all widths. Existing route CSP, owner1/groups0/editors0/external0, unsigned regular/tracked/exact locator/API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/8ccc324e0bcd3c4f4525de653bbc1de633e5b6a5/rehearsals/v11-joined-release-evidence/build-018-connection/REVIEW-QUEUE-SEARCH-863/HOSTED-VERIFICATION.json). No public promotion, billing, policy or V7 changes.


### SB864 — 2027-01-01 10:06 UTC | HOSTED VERIFIED — compact Platform Admin directory icons
Owner-only snapshot 541 (rollback 540), source `a7f774edd6475680ed586ed6c619dd6700c818fa`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_36c2454476008191aff33c9d1330ccd9`, deployment `appgdep_6b377a7f0a4481918db03fb8588b7869`. Existing read-only current accounts Load, Filter, Clear, Previous and Next now 44px accessible labelled SVGs. Account directory/search/pagination/clear/denial retained; no input or account change. 840/840 automated, fictional 320/390/1366, exact scripts/CSP unchanged, owner1/groups0/editors0/external0, unsigned regular/tracked/directory API/search API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/4ff0c775e742725349c39a0390ba165e6ffabbbd/rehearsals/v11-joined-release-evidence/build-018-connection/PLATFORM-DIRECTORY-ICONS-864/HOSTED-VERIFICATION.json). No public promotion, billing, permission or V7 changes.


### SB865 — 2027-01-01 10:14 UTC | HOSTED VERIFIED — Creator Admin active member filters
Owner-only snapshot 542 (rollback 541), source `bf42915d7df26c2da69b796d33af619a61b74200`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_39085dfc3678819191fab964046e7768`, deployment `appgdep_6b377c79c25c8191a88d6de3a73a2c91`. Current scoped name/status filter shown in results and accessible Clear icon resets using existing exact guarded directory filter operation; review-only mode retained. No stale count while loading, wrong-site reply clears, no data writes. 841/841 automated and fictional 320/390/1366, exact script/CSP, canonical tracked route only, owner1/groups0/editors0/external0, unsigned regular/tracked/directory API/filter API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/f6a6f101403d5eda64c04c02f9dc47b26f9b5cdb/rehearsals/v11-joined-release-evidence/build-018-connection/MEMBER-ACTIVE-FILTER-865/HOSTED-VERIFICATION.json). No public promotion, payment, permission, V7 or new costs.


### SB866 — 2027-01-01 10:23 UTC | HOSTED VERIFIED — Platform Admin active account filters
Owner-only snapshot 543 (rollback 542), source `7dd5da723b7963d67f470ccd886f62ffabcedde3`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_7dbdd5c8910c8191a6d2bac8faa3a9b2`, deployment `appgdep_6b377e9b982c819186d81cd12be53a4f`. Current read-only directory query/status/assigned plan label now visible; compact Clear Filters returns to full loaded directory separately from Clear Accounts. Existing exact response/owner checks and assigned plan matrix labels retained, mismatched response denied; no writes. 842/842 automated and fictional 320/390/1366, exact CSP, canonical tracked route only, owner1/groups0/editors0/external0, unsigned regular/tracked/directory API/filter API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/639f6192fc8c866c7d88c97a9f6cf91e4f85c257/rehearsals/v11-joined-release-evidence/build-018-connection/PLATFORM-ACTIVE-FILTER-866/HOSTED-VERIFICATION.json). No public promotion, payment, permission, V7 or new costs.


### SB867 — 2027-01-01 10:36 UTC | HOSTED VERIFIED — My Channel event filters visible
Owner-only snapshot 544 (rollback 543), source `e5f0e9b222d5fad7e843df681a0f7d403b6b93f2`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_b751212dda788191a752eb3a982c1a98`, deployment `appgdep_6b37818c15988191abbbf594e27ecafb`. Current private event draft text and inclusive UTC start bounds displayed beside scoped loaded-row counts. Clear resets; invalid range/cancel, no-match, create/copy and exact private locator retained, session loss clears. 843/843 automated and fictional 320/390/1366, exact CSP canonical/tracked route only, owner1/groups0/editors0/external0, unsigned regular/tracked/locator/API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/97e9fe43733120a9ae4027c08192415f641023de/rehearsals/v11-joined-release-evidence/build-018-connection/EVENT-ACTIVE-FILTER-867/HOSTED-VERIFICATION.json). No actual writes, public promotion, payment, permission, V7 or costs.


### SB868 — 2027-01-01 10:43 UTC | HOSTED VERIFIED — Saved video link filters visible
Owner-only snapshot 545 (rollback 544), source `b4465ea0af9b25e2c56c745d594575b1bbb6350e`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_d569c0f542b8819197008e0b7956b9d0`, deployment `appgdep_6b37835afdc0819196860a0899a64192`. Current private saved link text/provider criteria displayed beside scoped row counts; clear/cancel/no-match, existing locators, session loss and capacity read retained. 844/844 automated and fictional 320/390/1366 incl retained820, exact CSP canonical/tracked route only, owner1/groups0/editors0/external0, unsigned regular/tracked/external/direct API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/82849d2941e839f22fba9a69031b240c0427ba05/rehearsals/v11-joined-release-evidence/build-018-connection/SAVED-LINK-ACTIVE-FILTER-868/HOSTED-VERIFICATION.json). No account writes, public promotion, permission, V7 or new costs.


### SB869 — 2027-01-01 10:55 UTC | HOSTED VERIFIED — Media Library applied filters
Owner-only snapshot 546 (rollback 545), source `f297a765692dd299bf6974df260b8f661c3d3b03`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_5a64ee61fe74819186072b813bfc282a`, deployment `appgdep_6b37860383b08191a4245af24091834f`. Media Library now shows exact applied text/source-type filters beside both authorized saved-link lists (YouTube/Vimeo and MP4/WebM/HLS), with existing count, clear/cancel, location, session and capacity checks retained. 845/845 automated plus fictional 320/390/1366 tests, exact CSP, owner1/groups0/editors0/external0, unsigned normal/tracked and both API 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/c0429b56ecbb2b1f32d61b738d31f88311e88ecf/rehearsals/v11-joined-release-evidence/build-018-connection/MEDIA-ACTIVE-FILTER-869/HOSTED-VERIFICATION.json). No account writes, public promotion, permission, V7 or costs.


### SB870 — 2027-01-01 11:07 UTC | HOSTED VERIFIED — optional combined policy review pack
Owner-only snapshot 547 (rollback 546), source `e2dceb62e88f6631a5fb5e59757890077196a4b3`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_35ca3169dec8819186c6e05e8d340a2d`, deployment `appgdep_6b3788d1d2e481918b6996ecf86d2f11`. After existing eight-policy prepare/recheck, optional Download with V11 proposal includes full exact archived original and current saved private wording plus the separate unchanged V11-review-2 31 Dec proposal, explicitly baseline471 not effective or solicitor approved; original-only download stays. 846/846 automated and three-width fictional exact downloads, stale revision blocks, eight routes/CSP, owner1/groups0/editors0/external0, unsigned normal/tracked/original/draft 4×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/dd44eea64648dc0e2003b2dc9bb3f4c4e9cc8ad6/rehearsals/v11-joined-release-evidence/build-018-connection/POLICY-REVIEW-ANNEX-870/HOSTED-VERIFICATION.json). No actual legal changes, account writes, email, launch, new costs or V7 changes. Reconcile later features/prices before legal review and launch.


### SB871 — 2027-01-01 11:15 UTC | HOSTED VERIFIED — current factual Future Pricing checkpoint
Owner-only snapshot 548 (rollback 547), source `e01df0f561bfec3303ff1ac221a84bd8b9be734e`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_e352e90dd2448191b47eeb5528d50c0c`, deployment `appgdep_6b378aaf52f08191b4861682284466cc`. Planning-only checklist evidence updated from snapshot462 to actual 547/846, Chatternet CT269 progress, explicit unconnected Events data/RSVP and other group features, separate policy pack review, original full cover/search and scoped Studio placement correction. Exact previously researched historical matrix amounts, pricing/entitlement rules, legal wording and release gates byte-preserved, no generated prices. 847/847 automated and 320/390/1366 mounted fictional browser, exact CSP and reverse byte comparison, owner1/groups0/editors0/external0, unsigned normal/tracked 2×401. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/b791b43e1cf2767ef443c1c3399ab44ff7809c1f/rehearsals/v11-joined-release-evidence/build-018-connection/PRICING-CHECKPOINT-871/HOSTED-VERIFICATION.json). No real account writes, legal, billing, public release, V7 or costs.


### SB872 — 2027-01-01 11:27 UTC | HOSTED VERIFIED — find exact private group assignments for saved video links
Owner-only snapshot 549 (rollback 548), source `c76640c38165aff9937bb1398b9ef8a2dcf68ff4`, version `appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_1fd83dfa1f808191965984f79b9994a8`, deployment `appgdep_6b378d6eb508819187225512dd2b3c34`. Both verified existing Media Library link assignment dialogs support accent-insensitive group-name search, clear, visible and total selected counts; hidden choices remain selected, exact confirmed save and identical frozen retry preserved. 848/848 final; previous 869/870 exact tests pinned to intermediate, new final exact route/CSP test; mounted fictional 320/390/1366 normal and failed/retry both dialogs, no real account writes. Owner1/groups0/editors0/external0, unsigned normal/tracked/both assignment API 4×401. [Proof](https://github.com/trevieisking/stream-bandit/blob/710a55a3bacfe844812c40bc3fc0aec3079db563/rehearsals/v11-joined-release-evidence/build-018-connection/MEDIA-GROUP-CHOICE-FILTER-872/HOSTED-VERIFICATION.json). No public release, permission, providers, V7 or costs.

**Owner 11:24 profitability priority:** [verified shared cost and paywall recovery review](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/f93c482dc0ee350446fc55d76c04fab9419a1cca/docs/drafts/SHARED-COST-AND-PAYWALL-REVIEW-20270101.md). Original matrix unchanged. Price verification must use actual invoices/usage, separately model Chatternet platform subscription and creator-owned payment offers, count shared storage and delivery once, establish measured per-product allowances and heavy-use margin before any real sale. No automatic plan/price changes or real paywall activation.


- 1 Jan 2027 11:38 UTC — **SB873 snapshot550** (rollback549): private playlist, collection and channel's existing Place in Studio control opens exact saved group within authenticated Studio Groups, rather than generic tools. Same tab keeps session; source unsaved playlist order blocks transition until saved; cleared/foreign/ambiguous locator cannot grant access; destination re-reads actual current account choices and exact order. Existing explicit block placement/save unchanged. 849/849 full suite; mounted 320/390/1366 all three source→exact private group, unsaved guard, denied locator, no writes. Site succeeded owner1/groups0/editors0/external0, all four unsigned 401. Source `d8a67d5f1ba3d63e6d167c1cf052b6d76b5b64b9`, [hosted proof](https://github.com/trevieisking/stream-bandit/blob/3a45b3cca8dce33244f9aab99792ab2876ed802f/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-GROUP-HANDOFF-873/HOSTED-VERIFICATION.json). **Owner 11:31 correction: groups/functionality and polished pages first; pricing review deferred.** Keep existing exact historical matrix and [shared supplier-cost review](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/f93c482dc0ee350446fc55d76c04fab9419a1cca/docs/drafts/SHARED-COST-AND-PAYWALL-REVIEW-20270101.md) for later, including fair product-specific media allowances, real Mux resolution and external hosted URLs, no cost or billing activation. Local device files cannot provide global access. No new providers, public signup, permission, payment or public launch changes.


- 1 Jan 2027 11:47 UTC — **SB874 snapshot551** (rollback550): from an exact saved group locator in Studio Groups, explicit Add media on a Website + Video page now selects only the matching current authorised private playlist/channel/collection. Missing/foreign/duplicate shows reason and does not select; changing search/type or cancelling never saves. Existing explicit Save block succeeds once with fictional fixture and duplicate unavailable after reopen. No automatic placement or publication. New-page composer unchanged. 850/850 full suite; mounted 320/390/1366 all three choices, no-match/ambiguous/cancel, exact explicit fixture save+reopen. Historical 859 and 873 exact-byte assertions pinned to their actual intermediate wrappers, not relaxed. Site succeeded, owner1/groups0/editors0/external0, unsigned group/tracked/API401. Source `d079a7c4691fca8012c94df94266693bae3c0198`. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/606e1dd5b9017f333d94bc427c7e535cec16203c/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-GROUP-PLACEMENT-CHOICE-874/HOSTED-VERIFICATION.json). Separate Chatternet subscriptions, creator-set paid profile offers, Dating credits (free allocation and top-ups, preserve contacts and history), and paid market shop hosting recorded in [shared pricing review](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/645fef7fafd26915986034f2b54392a15a334de3/docs/drafts/SHARED-COST-AND-PAYWALL-REVIEW-20270101.md); cost model deferred until working functionality. CT273 group Share rich private card complete; external rich preview requires explicit public permission. No real data, access, prices, payment, cost or public changes.


- 1 Jan 2027 11:56 UTC — **SB875 snapshot552** rollback551: Owner reported direct Stream Bandit Group Studio preview had lost main navigation/sidebar icons (11:51). Root cause existing embedded-tool CSS hid top-level navigation when the new group handoff opened the child route directly. Fix restores original header, rail, menu toggle, icons and Back to Studio only when the exact Groups tool opens in top-level browser; nested Studio overlay remains tidy without duplicate navigation. 851/851 tests; mounted fictional desktop/320/390 widths verified original click collapse/expand, mobile Escape/scrim close, exact group placement choice and Cancel retained, visual screenshots inspected. Prior 874 exact test pinned to its own intermediate. Owner-only hosted snapshot verified, unsigned normal/tracked/API401. Source `cc2863398edc3abec7e37b69ae0866ec8f80ccff`. [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/2310a58a4b2cfe8d977c4e63f458842521e58e66/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-GROUP-STANDALONE-SHELL-875/HOSTED-VERIFICATION.json). No live data, group placements, prices, permissions or publishing changed. Owner told to refresh the exact original link. Next: consider audit of other direct account tools for same class, adapt exact new-page composer preselection only after explicit mode selection; pricing deferred.


- 1 Jan 2027 12:05 UTC — **SB876 snapshot553** rollback552: audited the reported missing Studio menu issue across Pages, Forms and Library direct tools; same existing iframe-only CSS was hiding top-level navigation. Restored original header/sidebar/menu/icons and Back to Studio only for standalone direct routes; native embedded overlays remain without duplicate navigation. Forms retains its form-only content; no changes to original Groups or main Studio. 852/852, mounted fictional 320/390/1366 all three direct tools and nested mode, visual checks; owner-only verified, unsigned three routes 401. Source `328754218ae3ac2eaf8df754d2e2a52e1310f087`; [proof](https://github.com/trevieisking/stream-bandit/blob/74a46e2f8bb08770a58fc9717be863cececb263e/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-STANDALONE-SHELL-876/HOSTED-VERIFICATION.json). No account or public changes. Next exact group choice in new Website + Video page composer after explicit mode, no automatic add/save. Chatternet owner 12:03 specifically requires enabled group Media and Messages, plus restored global/group compact expandable bottom chat overlay; group functionality priority over pricing.


- 1 Jan 2027 12:17 UTC — **SB877 snapshot554**, rollback553: Group handoff now also selects verified exact saved playlist/channel/collection in a new page composer only after explicit Website + Video mode; Website Only starts as before, no media query, no automatic block or page save. User explicitly chooses Add block then Save draft page; missing/ambiguous no selected item and Cancel writes nothing. Three-width mounted fictional targeted tests and one exact explicit Save/reopen; full 853/853. Original real candidate projection includes items/titleCount; old 876 exact script test pinned actual intermediate unchanged. Site owner-only succeeded, unsigned normal/tracked/API401. Source `a84a7f8410f1c86d5931424a367422f03e3e7052`; [proof](https://github.com/trevieisking/stream-bandit/blob/2a5123f1d8e9f7d9527a3884fa285e9cd70752ee/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-COMPOSE-GROUP-CHOICE-877/HOSTED-VERIFICATION.json). No actual writes or public changes. Next genuine remaining functionality; keep pricing deferred, actual group Messages/Media prioritized on Chatternet.


- 1 Jan 2027 12:38 UTC — **SB878 snapshot555**, rollback554: Studio Groups now checks current exact private playlist/channel/collection assigned saved video links using existing scoped external and direct list endpoints; explicit button, two fresh reads each with exact group/order recheck, separate current/stale counts, titles/provider only, no media URLs or provider calls. Direct links are clearly distinguished from private website readiness and must not be silently omitted. Denied/changed clears names rather than guessing. 855/855 full suite plus mounted 320/390/1366 all three types and denied/changed; prior877 exact historical wrapper pinned, new final route/CSP equality. Source `a36c25176b82d912e12db5866d2a9e44a1eca37a`; owner1/groups0/editors0/external0, four unsigned 401. [Proof](https://github.com/trevieisking/stream-bandit/blob/72ceaacd3b6399b3cb9e83e1221c5759a1d3741b/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-ASSIGNED-LINKS-878/HOSTED-VERIFICATION.json). No actual account, provider, placement, published site or billing changes. CT279 group chat browser local proof, shared safety checks; privacy option plan recorded, no other person's audience changes. Pricing deferred.


- 1 Jan 2027 12:48 UTC — **SB879 snapshot556**, rollback555: Studio Groups now explicitly checks the actual saved direct-inclusive private group order and two exact metadata-only queue reads, with current group/order/revision rechecks. Shows titles in verified saved order, or clear not-started/needs-review/denied feedback; no playback, provider URL, load, media contact, website placement, or release. 857/857 and mounted 320/390/1366 all three types with reordered/changed/denied; prior878 exact historical test pinned, new final CSP and route proof. Source `8689995430bfaa5d6d1eabcecb497e38bc4ba472`; owner1/groups0/editors0/external0, normal/tracked/order/queue unsigned four401. [Proof](https://github.com/trevieisking/stream-bandit/blob/767de02ba6b70ae39248853fe7f016a4af4b02f3/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-DIRECT-ORDER-879/HOSTED-VERIFICATION.json). CT280 actual owner accepted connection count independent of privacy, no user permission changes. Pricing/public/paid gates unchanged.


- 1 Jan 2027 13:02 UTC — **SB880 snapshot557**, rollback556: Studio Groups now separately checks the current saved YouTube/Vimeo mixed playback order and actual metadata-only queue, using exact group/source order/revision and two confirmed queue reads; clear stale/needs-review/denied, no provider requests, playback, placement or public copy. 858/858 and 320/390/1366 all three group types; previous879 exact wrapper pinned and final route/CSP checked. Source `ff7aa7fcb4a6caa662ae1da4addf1fe715549d90`, owner1/groups0/editors0/external0; normal/tracked/order/queue unsigned 401. [Proof](https://github.com/trevieisking/stream-bandit/blob/711bd4c62924b9bf4d101b5f7aab24aef40e7c1f/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-EXTERNAL-ORDER-880/HOSTED-VERIFICATION.json). CT281 approved Friends-only mode and existing avatar connected; real owner choices unchanged. No costs, permissions or public changes to Stream Bandit.

- 1 Jan 2027 13:16 UTC — **SB881 local retained regression only**, snapshot557 remains unchanged (rollback556). Exact tracked Studio Groups route on mounted worker redirects to canonical owner-only route; final HTML retains menu shell, exact saved group locator, assignment/direct-inclusive/YouTube-Vimeo checks and correct CSP; unsigned both 401, malformed tracking 400. One targeted native regression passed. Additional browser-interception redirect attempt returned ERR_EMPTY_RESPONSE, not an authenticated hosted pass; existing 880 canonical 3-width results retained. [Proof](https://github.com/trevieisking/stream-bandit/blob/ec242c1fe16c56f7d5ff52c10a819fc087cb5fef/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-TRACKED-REGRESSION-881/LOCAL-VERIFICATION.json). No feature/deployment change or costs; continue next substantive connection.

- **1 Jan 2027 14:35 UTC SB882 actual snapshot558** rollback557: Creator Studio Groups verified saved direct-inclusive and YouTube/Vimeo private queue checks now offer explicit Open verified queue. Fresh exact group/order, metadata queue and final order checked again on click; changed/denied clears launch, exact same-tab existing Player 2 source/ID/group/kind/scope/revision/index, no auto provider contact or website publication. Genuine mounted Chromium 320/390/1366 all three group types × both queue types, stale launch denied and exact Player 2 explicit Load controls verified; 860/860 full suite, tracked redirect, unchanged unrelated routes/CSP/unsigned gate. Source645618b0ed0bb4ccaaf796eefcd3ba370426f7fd, version appgver_0b033f66d2388191b58524b12e99a251, deployment appgdep_6b37b9895858819181e0e57df777f848 succeeded; owner1/groups0/editors0/external0, normal/tracked and both private player unsigned401 (normal first timed out, isolated retry401). [Hosted proof](https://github.com/trevieisking/stream-bandit/blob/fdf3020a0678393bb3cb20f9440df58d2233545b/rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-VERIFIED-QUEUE-OPEN-882/HOSTED-VERIFICATION.json). No real media/DB/permissions/V7, public launch or cost changes. Owner notified.


### 2027-01-01 15:08 UTC — SB883 verified Studio queue return (snapshot 559)
From the existing private Creator Studio Groups, verified direct-inclusive and YouTube/Vimeo queues now return to the exact selected playlist/channel/collection via the strict savedGroup locator. Only the explicit Studio launch adds a fixed hash; existing strict typed query/auth/source verification, queue ordering, provider load confirmation and legacy non-Studio return preserved. 861/861 suite, 320/390/1366 mounted-browser six paths with stale denied and no media/provider requests, actual unsigned 401 x3. Exact source 80b8bd0b94be925a1ab2cce09fdddb7b3fb885a0, version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_af9d1ac4bc80819194f27d3c7d6dac92, deployment appgdep_6b37c163fc0881919ce633c1c4aa8ae8 succeeded, one owner, no groups/editors/external. Rollback 558. Evidence f2181fad0c2d582b2f944c22e00354cc0ae49120 / rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-QUEUE-RETURN-883/HOSTED-VERIFICATION.json. No DB, media or public changes. Next review actual remaining creator connection gaps; SB775 separate saved-copy migration approval still held.


### 2027-01-01 15:19 UTC — SB884 exact placed-form editor return (snapshot 560)
From an existing page's placed-form editor, Back to saved page now returns to that exact saved source page, only after fresh owner/site/page/form/revision and usage verification. Dirty open dialog blocks return; changed revision or stale placement denied. Same approved forms, pages, Save and Cancel; no database writes in browser cancel/return tests. 862/862 cumulative, actual mounted browser 320/390/1366, unsigned actual401x2. Source65d59de7317227a897e5636d10868124235bb9c6, version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_e4cc77850630819193713a26bb2c461b deployment appgdep_6b37c3edd51481919a4eeb82cf8c54e5 succeeded, one owner, zero groups/editors/external, rollback559. Evidence 310285d12757a35fc15db9c1d12b32e0b2eb5621 / rehearsals/v11-joined-release-evidence/build-018-connection/STUDIO-PLACED-FORM-RETURN-884/HOSTED-VERIFICATION.json. No public, DB or billing changes. Owner notified.


### 2027-01-01 15:28 UTC — SB885 factual release checklist refresh (snapshot 561)
Existing read-only Future Pricing feature/connection checklist now records exact evidence through SB560 and CT307. Real Chatternet ordinary private text and voice confirmed by Trev/Kay; account-private themes, own-text editing and confirmed group gallery photo references are connected with isolated proofs. Group Events store/RSVP, video attachments, music audio/Story video, direct-inclusive saved website-copy and release gates remain separate. No changes to any matrix price, offer, billing, legal wording, actual rights or release. 863/863 cumulative, original reversed HTML equality and CSP, 320/390/1366 browser, unsigned actual401x2. Exact source6572d286da596cfe766916620bff6c34b2297302, version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_6b9a4a2aff0c819180f1ff3f946e86ce deployment appgdep_6b37c61a00f481918c080a729b5c641b succeeded; owner1/groups0/editors0/external0, rollback560. Proof5c477e9aa5ed3863352c733feb836b7e95798f5e / rehearsals/v11-joined-release-evidence/build-018-connection/PRICING-CHECKPOINT-885/HOSTED-VERIFICATION.json. Owner notified.


### 2027-01-01 15:42 UTC — SB886 private exact form response link (snapshot 562)
Account Site Inbox now offers Copy private response link, current owner session + exact fresh matching saved form receipt readback. Fixed opaque ID and revision fragment only, no body, email, token or public grant. Opening link shows only that exact form receipt (current revision); stale/malformed/foreign denied, explicit Open all private responses. Contact lane and existing search, downloads, reply drafts, archive, deletion unchanged. 865/865 cumulative, 320/390/1366 actual mounted browser link copy, exact single response, return, stale refusal; unsigned actual401. Exact source770d61131305e3b8be9d15442a149467eaacbbbc, version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_2db6ec6da0848191b8dbbe919485f02f deployment appgdep_6b37c968f7888191916ff077f1fbfda5 succeeded owner1/groups0/editors0/external0, rollback561. Proof893b5037159c90ec6e3aefa5b26aec0d9123fdb6 / rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-FORM-RECEIPT-LINK-886/HOSTED-VERIFICATION.json. No public/Data/billing changes, owner notified.

## SB887 — Exact private contact note link (1 Jan 2027 16:18 UTC)
Snapshot 563 owner-only successfully deployed, exact source a8029bec6635dc6acd6a22252795104531940e82, version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_f9d1fb919494819190b71606825f06eb, deployment appgdep_6b37d1737a5081918436e07ac11581a5; rollback 562. Contact receipt is immutable, link binds exact opaque receipt ID and current saved site ID; current authenticated account+site re-read and exact matching row required before copying. No email/body/screenshot in URL, no access grant. Exact link mode shows one current contact note and no unrelated form receipts; wrong site, removed note, malformed link denied. 867/867 suite; local mounted browser 320/390/1366 exact contact locator, no unrelated receipts, back, wrong site/removal deny; prior form link retained all widths. Actual normal HTTPS unsigned401 and site owner one, groups/editors/external zero. Proof 2d97850279c80e94479425979ef8c01240ffb5b8 PRIVATE-CONTACT-RECEIPT-LINK-887/HOSTED-VERIFICATION.json. No V7, DB, account, publication audience or pricing changes. User notified.

## SB888 — Confirm mark displayed unread receipts read (1 Jan 2027 16:39 UTC)
Snapshot564 private owner-only succeeded; exact source99dd19f1239947efe78c9647f9c3d16ae44ff2ec version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_2e4bd754384c819182db8c1ea88594a1 deployment appgdep_6b37d69719308191b5514bcca90b19ed; rollback563. Existing Creator inbox archive panel adds Mark displayed unread as read. Explicit displayed count/confirm, current exact owner/site/marker/revision check before each, only rendered unread active form/contact rows, no filtered/archived/foreign rows, Stop after current receipt and exact partial count if uncertainty. Existing single marker API reused, no DB migration, no actual user records edited. 868/868 suite, mounted 320/390/1366 cancel, confirmed exact shown two, excluded archived and filtered, stale before first mutation denied, partial first succeeds second fails correctly reports one. Hosted unsigned401, owner1, groups/editors/external0. Proof9071b1600e3f82851628c3ee9e58f61d67af7cc6 / PRIVATE-INBOX-MARK-DISPLAYED-888/HOSTED-VERIFICATION.json. User notified. No live/public/billing/V7 changes.


## SB889 — Keep edited private schedule locator current (1 Jan 2027 17:07 UTC)
Snapshot565 private owner-only succeeded, exact source ac5f14fbe6a69b56d4a0862c770989b6ac38a564 version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_0ee5838605448191b155f9a2ef9d7841 deployment appgdep_6b37dd22c9208191a38ce0fdc57c711c; rollback564. Exact saved event link previously retained the old revision after edit, making confirmed edit appear unavailable. New exact route only advances locator after confirmed same-ID changed revision and two current identical readbacks matching submitted fields, no unrelated rows. Confirmed delete verifies absence twice and leaves explicit Show all; wrong receipt or stale denies advance. Normal list unchanged including after Show all. Local 869/869 (867 historical exact route comparison pinned to former wrapper), mounted 320/390/1366 edit/deletion/show all and mismatched receipt fail closed, actual normal and exact HTTPS unsigned401; owner1/groups0/editors0/external0. Proof 4ea5c81b5cf8893bca85ca5edf9677d1d84d6686 / PRIVATE-EVENT-EDIT-LOCATOR-889/HOSTED-VERIFICATION.json. No actual account/DB writes, no provider/public/V7/billing changes. Owner notified.


## SB890 — Saved external video card revision fence (1 Jan 2027 17:19 UTC)
Snapshot566 owner-only deployed, source abf15984a6c1800af44a47396996b7a9e8d5a67c version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_7f72329866448191b260b5dfbd10a342 deployment appgdep_6b37dffb0a008191ad884097c6781516 succeeded; rollback565. Existing YouTube/Vimeo cards had passed ID alone to preview/edit/remove/group assignment, could open newer revision rather than what owner selected. All four bind displayed revision to exact fresh private read; duplicate existing link likewise binds receipt revision. Stale controls disabled and no provider or mutation; existing current controls and exact group assignment/save preserved. 870/870 native, 872 historical comparison pinned and final exact script+CSP proof; mounted 320/390/1366 normal and exact private links denied stale all four, allowed current all four, retained external/direct assignment filters and fictional saves. Hosted normal/exact unsigned401, owner1/groups0/editors0/external0. Proof 1ba889badb160845eb67fe9372d652e22fae023a / EXTERNAL-CARD-REVISION-890/HOSTED-VERIFICATION.json. Owner notified. No real account data, provider load, DB, V7, public or billing changes.


## SB891 — Direct saved video link current after edit (1 Jan 2027 17:35 UTC)
Snapshot567 private owner-only deployed, source bd66cb6e4c9154be08992e9809966ccc21d9ff45 version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_9ce95f20705481918b0bb9bb6c2e2aa9 deployment appgdep_6b37e3d2c4348191a06d246d56f5e7ca succeeded; rollback566. Exact direct saved locator previously retained obsolete revision after edit; now advances only when exact same ID, expected revision increment, submitted fields and two fresh identical owner-scoped reads match. Duplicate receipt opens only matching revision. 871/871 full, 890 historical comparison pinned, final exact routes and CSP checked; mounted 320/390/1366 confirmed edit remains visible and mismatched readback held. Actual normal/exact HTTPS unsigned401, owner1/groups0/editors0/external0. Proof 415aec5cc30881e0e2d7521194f0025192a755c6 / DIRECT-EDIT-LOCATOR-891/HOSTED-VERIFICATION.json. No actual data, provider, database, V7, billing or public changes.


## SB892 — Keep selected YouTube/Vimeo link current after edit (1 Jan 2027 17:44 UTC)
Snapshot568 owner-only deployed, source 7b928068bd36446fa83e234926200475d030021e version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_cf1ed4756b6c81918e5a4da1cf76174d deployment appgdep_6b37e5ecee04819192854bb8b22aab73 succeeded; rollback567. Selected external saved video address previously retained old revision on successful edit. Update only the currently selected ID after exact receipt and two matching current scoped reads (title/description/provider/source); wrong readback leaves prior address. Normal, direct, other routes unchanged. Full 872/872 including historical 891 equality pinned to preceding wrapper, exact CSP, mounted 320/390/1366 selected card positive and wrong readback denial, actual HTTPS normal/exact unsigned401 and owner1/groups0/editors0/external0. Proof 9e199fd63d111238b15c3d691e07461e5c1ed0e8 / EXTERNAL-EDIT-LOCATOR-892/HOSTED-VERIFICATION.json. No real DB records, provider traffic, public signup, V7, billing or audience changes.


## SB893 — Keep private upload readiness check fresh (1 Jan 2027 18:01 UTC)
Snapshot569 owner-only deployed source7b7073e254f448ea0b76fb2dafd72a018a0c64e4 version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_2ad2b067b4148191a3f6c14340eddf35 deployment appgdep_6b37e9f6e21081918df195f28a507885 succeeded; rollback568. Readiness previously kept the checked privacy/declaration result indefinitely in a current session even after settings could change. Explicit result now labelled 30-second snapshot, stale private facts and declaration shortcut removed at expiration, recheck explicit without background DB/provider traffic. User session loss still clears. 873/873 full, historical892 pinned to previous wrapper, normal/utm exact CSP; mounted 320/390/1366 snapshot expiration/recheck plus retained exact declaration open and changed source denial, no writes; actual unsigned401, owner1/groups0/editors0/external0. Proof 6201dfbd7c77ecbe4c7545ed70fc7af504ccd9ac / UPLOAD-READINESS-EXPIRY-893/HOSTED-VERIFICATION.json. No V7, actual data, provider, billing, public signup or audience change.


## SB894 — Original owner-approved Stream Bandit running stag branding (1 Jan 2027 18:18 UTC)
Owner supplied exact image Sentinel_01b2b35ec7fc8191b948fb81cec736be and requested V11 logo, share art, login and throughout. Exact original PNG SHA cce65c610abf5f36db0de1ef1aceb1cb511e47884c8f4b8694ab6b6ad7680e6a, actual 1000×666, full image login and app-level Share Stream Bandit dialog/metadata; matching square crest already within original resized to 64/192/512 header, navigation, favicon, manifest/Apple icon. Creator-specific artwork/logo remains untouched; no public share permission, social crawler cannot access owner-only private site. Snapshot570 source a2d6f0448646beb76dc621e19f30023d9c583df5 version appgprj_6b192612f50881919fb9f5dbacadd8ae~appgver_aba48d9139888191bd330bcd75e49c06 deployment appgdep_6b37edee9ad081919ca8ce6629af1cf7 succeeded, rollback569. 875/875 including prior historical equality tests pinned to beforeBrand894 and new 45 route variants, CSP/unsigned gate; phone/desktop 320/390/1366 full login art, share dialog, icon/drawer/admin header, no overflow. Actual normal and original PNG unsigned401; owner1/groups0/editors0/external0. Proof 7583497fb8130d6f12206d1ae15d63a5f6dfc7cb / ORIGINAL-BRAND-894/HOSTED-VERIFICATION.json. No DB/account/provider/V7/public/billing change. Owner notified.
