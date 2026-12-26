# Stream Bandit source audit: historical Watch helpers and Creator family pass 20

Read-only at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Eight historical Watch helper files have exact source-range dispositions. Thirty Creator-family HTML files were all fetched at the pinned blobs and classified by observed source role; deeper historical helper/handler tracing remains open. No site visits, credential or record access, code evaluation, uploads, publication or changes to runtime.

**Preserve the differences:** older queue helpers change labels and tabs but also preserve selected playback and can write the local queue cursor. That is different from browser-local progress and from the historical database progress path recorded in pass 19. Older Creator review versions expose explicit submission deletion controls, while the current Review source separates archive, decline, approve and publish. Do not silently restore the old delete behaviour during a visual cleanup. The older Creator “shell” pages forward to older full routes; preserve the redirect path as evidence, not as proof it serves live.

**Owner clarification — keep a distinct way to delete an eligible submission.** [Older Review source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-55-test.html#L105) made an explicit submission-row deletion after confirmation. [Current Archive](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L687-L708) instead retains the row, marking it declined with an archive note. The older call targets a submission, not a catalogue video; this audit did not verify database cascading effects or effective role permissions. Plan a separate protected Admin/owner helper for exceptional removal, not a quiet replacement for Archive or a Creator button. Before building it, verify eligibility, backend authority, retention, links and side effects, then require an exact target, deliberate confirmation and an audit record. Keep published videos, assets, related links and progress outside that operation unless separately approved and proven. No deletion or live implementation authorized by this clarification.

**Additional source proof for later fixtures:** [Publish](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L579-L637) can save the catalogue title before its separate update of the submission, and [Approve only](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L638-L661) reaches the same approved submission status without a catalogue write. Status or title alone cannot establish whether a published catalogue association exists; if the relationship is not verified, preserve the row for Admin review. The [Archive handler](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L687-L708) retains the row but updates its status/reason with an archive marker, not evidence of retained prior decision notes or a working Restore. Before a future protected deletion candidate, verify fictional never-published, approved-only and partial-publish cases, and preserve the prior archive note/status separately. Keep published catalogue items, media, saved lists and watch progress untouched. No live incident or runtime test claimed.

## Details search fix

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–8](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-search-route-fix-v6-77-4.js#L1-L8) | Compatibility route/lookup constants | Retain both historically named source paths, not a second search configuration. |
| [9–31](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-search-route-fix-v6-77-4.js#L9-L31) | Rewrite matching Details links, update help and bind | Preserve stable detail identity and forwarding of search context. |

## Library route synchronization

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–16](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-browse-real-route-sync-v6-87.js#L1-L16) | Page label and text substitution helpers | Keep historical human-facing label intent. |
| [17–33](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-browse-real-route-sync-v6-87.js#L17-L33) | Synchronize links to Details/Player shell and schedule updates | Retain dependency with older route until real current caller coverage is known. |

## Player bottom polish helper

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–13](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-bottom-polish-v6-78-3.js#L1-L13) | Labels and focused control lookup | Keep accessible name evidence; not proof this helper governs current Player 2. |
| [14–42](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-bottom-polish-v6-78-3.js#L14-L42) | Controls appearance/placement and update lifecycle | Converge appearance only after verifying buttons and presence. |

## Queue reader

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–32](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-reader-v6-78-5.js#L1-L32) | Identify queue request and current item, parse local queue and build links | Preserve legacy selection context and compatibility keys. |
| [33–78](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-reader-v6-78-5.js#L33-L78) | Render queue list and linked items | Keep chosen playback identity when adopting new layout. |
| [79–100](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-reader-v6-78-5.js#L79-L100) | Player labels and lifecycle | Do not retain obsolete auto-binding if an intentional replacement is proven. |

## Queue navigation

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–43](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-navigation-v6-78-6.js#L1-L43) | Read queue/request and resolve active index and link | Preserve exact selected item and previous/next order. |
| [44–56](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-navigation-v6-78-6.js#L44-L56) | Write new cursor and construct controls | This is browser-local queue state, not account watch history. |
| [57–130](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-navigation-v6-78-6.js#L57-L130) | Queue rendering, controls, labels and setup | Preserve active context and fallback behavior before consolidating. |

## Queue stay-tab helper

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–52](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-stay-tab-v6-78-7.js#L1-L52) | Read queue, link, cursor and persist index | Keep queue keys/intent separate from visual tabs. |
| [53–69](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-stay-tab-v6-78-7.js#L53-L69) | Activate Queue tab and create navigation controls | Keep user on the chosen queue context if later replacement supports it. |
| [70–145](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-stay-tab-v6-78-7.js#L70-L145) | Render navigation/list, labels and init | Trace old caller dependency rather than assuming menu presence. |

## Queue polish helper

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–65](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-queue-polish-v6-78-8.js#L1-L65) | Queue state, current items, active tab and shared helper setup | Keep same selected identity and playback context. |
| [66–129](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-queue-polish-v6-78-8.js#L66-L129) | Navigation, chips and queue rendering | Reuse proven visual patterns after parity; do not replace current controls based on appearance alone. |
| [130–158](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-queue-polish-v6-78-8.js#L130-L158) | Legacy layout polish and bootstrap | Scope changes and leave known old versions retained. |

## Player 2 label authority helper

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–13](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-label-authority-v6-78-8-1.js#L1-L13) | Compatibility route/queue parsing, index and persistence | Preserve expected browser state and title links. |
| [14–26](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-label-authority-v6-78-8-1.js#L14-L26) | Player 2 labels, queue-tab controls and chips | Treat as intended labelling evidence, not another player. |
| [27–55](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-label-authority-v6-78-8-1.js#L27-L55) | Selected queue panel render and startup | Check caller and desired fallback before a later visual merge. |

## Creator-family inventory

This grouping does not assert role parity, reachable redirects, duplicate implementations or that a historical labelled “test” should return to the current menu. Follow exact callers and retain rollback.

| Exact source | Placement / audit finding |
| --- | --- |
| [review-queue-approved-to-movies-v7-0-0-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-approved-to-movies-v7-0-0-test.html) | Early approval-to-movies workflow; retain as historical publishing evidence. |
| [review-queue-clean-machine-v7-12-55-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-55-test.html) | Older full Review implementation: status actions and explicit delete controls. |
| [review-queue-clean-machine-v7-12-80-publish-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html) | Current protected Review: separate approve-only, publish, decline and archive. |
| [review-queue-creator-shell-v6-51-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-creator-shell-v6-51-test.html) | Redirect to older Global Helpers Review; preserve old route until serving is verified. |
| [review-queue-global-helpers-v7-5-7-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-global-helpers-v7-5-7-test.html) | Historical Review implementation with status/delete and global helper integration. |
| [review-queue-menu-upgrade-v6-15-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-menu-upgrade-v6-15-test.html) | Earlier Review/Menu/Search workspace, not a duplicate to remove by filename. |
| [review-queue-status-delete-v6-99-0-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-status-delete-v6-99-0-test.html) | Earlier status/delete variant; retain original confirm and action evidence. |
| [rules-clean-machine-v7-12-82-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-clean-machine-v7-12-82-test.html) | Current Creator Rules reference; preserve links and ordinary read guidance. |
| [rules-creator-rulebook-v7-2-0-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-creator-rulebook-v7-2-0-test.html) | Older rulebook layout and wording; reference only. |
| [rules-creator-rulebook-v7-2-1-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-creator-rulebook-v7-2-1-test.html) | Older cleaner rulebook variant; keep distinct explanatory history. |
| [rules-creator-shell-v6-50-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-creator-shell-v6-50-test.html) | Redirect to older Global Helpers Rules; not a second rules engine. |
| [rules-global-helpers-v7-5-5-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-global-helpers-v7-5-5-test.html) | Older Global Helpers Rules and group navigation; preserve compatible route intent. |
| [submit-video-clean-machine-v7-12-50-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-50-test.html) | Historical submit/upload and recent/status workspace. |
| [submit-video-clean-machine-v7-12-51-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-51-test.html) | Legacy submission/poster workflow variant; compare fields and validation. |
| [submit-video-clean-machine-v7-12-52-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-52-test.html) | Legacy reordered helper/state and submission flow; preserve scope and source. |
| [submit-video-clean-machine-v7-12-53-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-53-test.html) | Historical working-submit variant; verify purpose before replacing. |
| [submit-video-clean-machine-v7-12-61-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-61-test.html) | Channel repair variant with explicit poster/form actions. |
| [submit-video-clean-machine-v7-12-62-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-62-test.html) | URL normalization variant; preserve valid provider input until parity. |
| [submit-video-clean-machine-v7-12-63-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-63-test.html) | No-modal variant; retain how inline submit communicates success/failure. |
| [submit-video-clean-machine-v7-12-69-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-69-test.html) | Library-style poster upload with explicit submit form. |
| [submit-video-clean-machine-v7-12-70-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-70-test.html) | Hardwired overlay flow; retain overlay and status evidence, not another public Creator area. |
| [submit-video-clean-machine-v7-12-78-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-78-test.html) | Direct Storage upload variant; preserve as an intentional media operation, not a passive preview. |
| [submit-video-clean-machine-v7-12-79-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-79-test.html) | Current creator submission route; inserts pending entries for protected review. |
| [submit-video-creator-shell-v6-49-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-creator-shell-v6-49-test.html) | Redirect to older Global Helpers Submit route; not a second implementation. |
| [submit-video-diagnostic-v7-12-64-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-diagnostic-v7-12-64-test.html) | Focused diagnostic for recent submissions/channel lookups; not creator-facing normal submission. |
| [submit-video-global-helpers-v7-5-6-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-global-helpers-v7-5-6-test.html) | Older full Global Helpers submission form and poster tool. |
| [submit-video-intake-v6-98-0-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-intake-v6-98-0-test.html) | Earlier intake, pending queue and poster flow; retain behaviour evidence. |
| [submit-video-menu-upgrade-v6-13-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-menu-upgrade-v6-13-test.html) | Old Submit/Menu/Search workspace; separate its navigation helpers from the actual form. |
| [submit-video-overlay-v6-98-1-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-overlay-v6-98-1-test.html) | Earlier submission overlay and poster flow. |
| [submit-video-poster-url-fix-v6-98-2-test.html](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-poster-url-fix-v6-98-2-test.html) | Earlier poster URL/selected-file handling; retain validation compatibility evidence. |

**Next:** classify older Builder route families, especially where loaders and redirects preserve page ownership, menu and publication behaviour. Keep the full audit open and both live sites unchanged.
