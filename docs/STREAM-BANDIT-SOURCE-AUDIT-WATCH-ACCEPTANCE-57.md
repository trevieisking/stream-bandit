# Watch acceptance: exact catalogue and title handoffs

Eight blobs matched the pinned Stream Bandit source tree at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Audit #595, Mux/Studio candidate #598 and Playlists/Channels fallback candidate #605 were open drafts at the checked refs. No live UI, sign-in, catalogue records, playback or mutations tested.

| Step | Source evidence | Later acceptance criterion |
| --- | --- | --- |
| Home → Library/Search | Viewer Home fetches the latest 15 titles. Library is a separate 250-row path and Global Search loads up to 500 movie rows. | Home's shortlist is not the library. Use a recent title and an older title outside Home; then test a deliberately older fictional title at the search/details boundary. |
| Search → Details | Search and Library create a Details link for an individual title. Details resolves its selection from a separate newest-300 collection plus link/remembered context. | A title can be in the Search batch and outside the Details batch. Confirm the exact selected title opens, including same-name titles, and that a missing or no-longer-eligible title gets an explicit unavailable result instead of a different video. This is a source-level risk, not a reproduced live defect. |
| Details → Player → back | Details supplies title identity to Player 1; Player 1 initially looks up the ID directly. Routes have their own fallback path when there is no history. The Playlists/Channels candidate is a separate draft, not proof of this route. | Confirm same title and correct return to the source page (including direct entry with no browser history), both on desktop and phone. Do not infer playback from title visibility. |
| Saved item continuity | Shared saves helper is distinct from catalogue retrieval and menu presentation; a toggle is a write. | In authorized fictional fixtures, preserve Watchlist, Favourites and Likes through both entry routes, without expecting watch progress to change. No live save toggles during this audit. |

## Drafts checked

- [Mux/Studio draft #598](https://github.com/trevieisking/stream-bandit/pull/598) · `32b91c4816be2f444581ede39fb1cb931110f0cf`
- [Playlists/Channels fallback draft #605](https://github.com/trevieisking/stream-bandit/pull/605) · `30e0f265381d48f29df28ab163e3f1a3cbdd4d11`

Neither covers the whole Watch path, and neither is promoted by this audit. Next source step: reconcile exact selected identity and no-history fallbacks across the older viewer links. No release until independently authorised and verified.

## Pinned source evidence
- [`index.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index.html) · `51281d8794e8d1745ccd7ef35fcbd5c31ab6c921`
- [`home-global-helpers-v7-4-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html) · `e28d74b26ad86a307e803c6b8400d153fcbda1a7`
- [`library-global-helpers-v7-4-8-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html) · `c174af0dca204a99203bce4f029bad0bfb060c25`
- [`global-search-global-helpers-v7-4-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html) · `827ec36385076304e97a152be060369bb1ccacde`
- [`details-clean-machine-v7-12-38-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html) · `8b389522fd175b78a0b5d19499a1c161c8072624`
- [`player-one-global-helpers-v7-3-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-one-global-helpers-v7-3-3-test.html) · `79ef871f93f41c9281e290b0dc89967202d319f7`
- [`stream-bandit-route-registry-v7-13-001.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-registry-v7-13-001.js) · `42e4e2afea140443b9ca4b73beefb08991b519da`
- [`stream-bandit-core-saves-v6-75.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-core-saves-v6-75.js) · `352785fb2f26a243d454fafcbe1951f9bd4f6ade`
