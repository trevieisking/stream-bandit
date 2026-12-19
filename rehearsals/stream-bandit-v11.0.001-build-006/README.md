# Stream Bandit V11.0.001 · Build 006

Offline fictional build. Prior checkpoint: 699542eb843945bb8b6628d932bdaf5e262c6fc1. No real accounts, media providers, data changes, payments or deployment.

Playlists carries the V7 browse/search, title and description editing, public/private visibility, owner-only add/remove and deliberate delete, and ordered Play All into Player 2. The fixture uses built-in artwork rather than arbitrary image links, and an explicit test-only role and limit. Title eligibility is checked against the fictional catalogue. The queue opens by playlist ID and rechecks visibility and revision; an old link cannot fall back to a more permissive list. Existing Library, single-title player and Web Builder remain separate.

Browser checks cover create, edit, artwork/visibility, adding and removing without duplicates, ordered Play All, changes in a second tab, public read-only access, private/deleted list rejection, and retention of the title itself in Library after deleting a list. Use `v11-playlists.browser.mjs`, `v11-queue.browser.mjs`, `v11-native-controls.browser.mjs`, `v11-watch.browser.mjs`, `v11-builder.browser.mjs` with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` configured.

[V7 Playlists source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/playlists-global-helpers-v7-5-2-test.html) reads existing playlist/movie order and applies entitlements for create, edit, delete and add/remove. Verify real plan limits, list permissions and media visibility on the server, compatible artwork input, provider playback, and protected hosting before any cutover. [Menu-by-menu order](MENU-CARRYOVER.md): Channels next.
