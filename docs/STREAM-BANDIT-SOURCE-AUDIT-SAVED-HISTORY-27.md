# Source audit 27: Saved lists, progress, History and Accessibility

Pinned Stream Bandit main: `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Matched all 26 fetched HTML blobs to the recursive tree. Includes earlier routes and current comparison anchors; this is not 26 newly discovered active routes. Source inspection only: no scripts ran, no account or data was read or modified, and nothing was deployed.

## Decisions for the redesign

- **Keep Resume distinct from History.** Continue Watching reads local progress and only includes normalized entries beyond five seconds in the later source. Watch History starts with the local History log, then fills missing timing from matching local progress. A progress-only entry does not become a History row by that enrichment. History’s refresh button updates saved-list indicators too, but the page labels History itself read-only.
- **Keep each save intent.** Watchlist, Favourites and Likes can share a page shell or tabs and title-card layout, but query three different account lists. The refresh and badge helpers do not make these the same record. Preserve ordering, signed-in isolation, and existing controls instead of collapsing everything into one toggle.
- **Do not blindly carry forward the old Resume tie-break.** Normalization currently accepts a duplicate if it is newer **or** further along, so conflict resolution can depend on input order when an older and a newer record disagree. Decide the intended rule with fixture coverage for rewatches and out-of-order timing. Compare older-title joins separately from playback: several Resume/History variants fetch at most the newest 250 catalogue rows and include a local fallback display.
- **Keep Comfort preview, save and reset distinct.** In the traced implementation the “global” label refers to settings in this browser via local storage/Theme Projector. Do not recast them as a public-branding change or claim cross-device sync. Preserve reduced motion, readable text/contrast and the stored sound preference; do not infer browser-wide audio effects from that preference.

## Route families

### Accessibility

Current Comfort page, two retired-route links to Comfort, a label-sync harness, and an earlier compatibility route. Keep settings separate from account themes and public branding.

- [`accessibility-clean-machine-v7-12-44-test.html`](../accessibility-clean-machine-v7-12-44-test.html) · pinned blob `e7d5de9f2722d6bc23faa4f6edbd0de8e6db9127`
- [`accessibility-global-helpers-v7-4-1-test.html`](../accessibility-global-helpers-v7-4-1-test.html) · pinned blob `b466c72182b9ad014843ee1cdb7dd9a3bcc57d43`
- [`accessibility-global-helpers-v7-4-2-test.html`](../accessibility-global-helpers-v7-4-2-test.html) · pinned blob `5a7753c5f9dbb1505894528d800cbfc0934a7b86`
- [`accessibility-label-sync-v6-85-test.html`](../accessibility-label-sync-v6-85-test.html) · pinned blob `60d895ffd39e9b10619479b51d2b32882bc4275d`
- [`accessibility-watch-shell-v6-40-test.html`](../accessibility-watch-shell-v6-40-test.html) · pinned blob `ae796664f47e971a533c5951e9bf220f954756b0`

### Continue Watching

Two older standalone versions read local progress and match catalogue records; the later viewer route normalizes local progress and deduplicates by title ID. Label Sync is a navigation/check harness, and Watch Shell forwards to the later viewer route.

- [`continue-watching-core-saves-v6-75-4-test.html`](../continue-watching-core-saves-v6-75-4-test.html) · pinned blob `07b772aa004484d500181be6a973561fedd4ab99`
- [`continue-watching-global-helpers-v7-3-9-test.html`](../continue-watching-global-helpers-v7-3-9-test.html) · pinned blob `0ca4c6441e64afb4f464451c0f0f3faf95ee4d91`
- [`continue-watching-label-sync-v6-79-test.html`](../continue-watching-label-sync-v6-79-test.html) · pinned blob `3edc62dd34cdc214f83f19e09e14a37f51912277`
- [`continue-watching-migration-v6-75-5-test.html`](../continue-watching-migration-v6-75-5-test.html) · pinned blob `488a0d8a83308844add5727d2ae122c271f30516`
- [`continue-watching-watch-shell-v6-35-test.html`](../continue-watching-watch-shell-v6-35-test.html) · pinned blob `019fe8295fe0835f8db4576282ce9f3d035eda76`

### Favourites

Viewer saved-list page reads its own signed-in list and then matching catalogue records; retired route links there.

- [`favourites-clean-machine-v7-12-41-test.html`](../favourites-clean-machine-v7-12-41-test.html) · pinned blob `93f963fe9ad73968aac60de351672601ecda252a`
- [`favourites-global-helpers-v7-3-6-test.html`](../favourites-global-helpers-v7-3-6-test.html) · pinned blob `4e953c1399ee36ef2f913e7d10b3f16bc45c1c91`

### Likes

Viewer saved-list page reads its separate signed-in list and matching catalogue records; retired route links there.

- [`likes-clean-machine-v7-12-42-test.html`](../likes-clean-machine-v7-12-42-test.html) · pinned blob `dfc85b032c4113dd1a8b8f3d03df15105e262691`
- [`likes-global-helpers-v7-3-7-test.html`](../likes-global-helpers-v7-3-7-test.html) · pinned blob `b5a3179a88c1271e8828a7c18a67024050ad8bb8`

### Watch History

Five V6.80 harness variants adjust shared saves display on an older History route rather than defining History storage. V6.80.5 and V6.81 are standalone renderers; V6.80.6 wraps V6.80.5. Global Helpers is the later viewer route; Watch Shell forwards there.

- [`watch-history-core-saves-v6-80-1-test.html`](../watch-history-core-saves-v6-80-1-test.html) · pinned blob `865f59266ef3f84fae2a3bff8c31d920130bffc6`
- [`watch-history-core-saves-v6-80-2-test.html`](../watch-history-core-saves-v6-80-2-test.html) · pinned blob `f78380b6cf927ed7e5d7b9708b27e3186a4d114b`
- [`watch-history-core-saves-v6-80-3-test.html`](../watch-history-core-saves-v6-80-3-test.html) · pinned blob `6bfd5c832beca8a8a7d3cae65164869e14232d24`
- [`watch-history-core-saves-v6-80-4-test.html`](../watch-history-core-saves-v6-80-4-test.html) · pinned blob `d3a0015c1c7c7b679c587506b2402b9d640c8716`
- [`watch-history-core-saves-v6-80-test.html`](../watch-history-core-saves-v6-80-test.html) · pinned blob `6613502a237fc705967350ed4f76567f8d57f331`
- [`watch-history-full-rebuild-v6-80-5-test.html`](../watch-history-full-rebuild-v6-80-5-test.html) · pinned blob `f772bb44e619789c0ce403f6d66bc83931fd0c1f`
- [`watch-history-full-rebuild-v6-80-6-test.html`](../watch-history-full-rebuild-v6-80-6-test.html) · pinned blob `fe70211615415095373193cc9857f3851c830d35`
- [`watch-history-full-rebuild-v6-81-test.html`](../watch-history-full-rebuild-v6-81-test.html) · pinned blob `9f45aa94fd58e30985f19620c7d03b4c1e8dc878`
- [`watch-history-global-helpers-v7-4-0-test.html`](../watch-history-global-helpers-v7-4-0-test.html) · pinned blob `c7e5a488c2dc1b8175c49f7846c888a7e754fb9e`
- [`watch-history-watch-shell-v6-36-test.html`](../watch-history-watch-shell-v6-36-test.html) · pinned blob `d967d2def06a7b9e9b3cdb2823aa7ea7c040d9f6`

### Watchlist

Viewer saved-list page reads its own signed-in list and matching catalogue records; retired route links there.

- [`watchlist-clean-machine-v7-12-43-test.html`](../watchlist-clean-machine-v7-12-43-test.html) · pinned blob `f91f471430085d5dd94dbdcf2f3cc6b82fe98714`
- [`watchlist-global-helpers-v7-3-5-test.html`](../watchlist-global-helpers-v7-3-5-test.html) · pinned blob `38078708a31cdaa2465a02f2d3f811f7122b095c`

## Remaining audit

Trace historical support and unlinked routes, then reconcile coverage and unresolved shared helpers. Future validation, after the freeze: use fictional progress and History fixtures (progress-only, history-only, same title with newer lower progress, older title outside catalogue batch) and independently toggle the same fictional title in each saved list. Do not test against live accounts.
