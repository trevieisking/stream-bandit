# Stream Bandit V11.0.001 · Build 005

Offline fictional build. Prior checkpoint: 5cf37cc264cf7b05bed9563096fcd763efb65393. No real accounts, media providers, data migrations, payments or deployment.

Player 2 now opens from the rail or Library’s Play All, preserving the visible filtered/sorted order. It has blue play/pause, previous/next, ten-second seek, fullscreen and picture-in-picture buttons, with volume and audio boost controls. The fictional clip advances to the next title and stops at the end. Reload restores the current queue item. Queue selection and title Details stay separate from Player 1, and invalid queues fall back to Library instead of loading any external address.

Chromium at 320, 390 and 1366 px: filtered order, direct selection, previous/next boundaries, current selection after reload, stable blue controls, mute, audio boost setting (not audible gain measurement), rewind, actual local media ending into the next title, final stop, and empty handling passed. Watch and Builder regressions passed at all three widths with no external requests. Run `v11-queue.browser.mjs`, `v11-watch.browser.mjs`, and `v11-builder.browser.mjs` from this folder with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` configured.

[Migrate page-by-page from the two V7 menus](MENU-CARRYOVER.md). Leave active permissions and V7 routes untouched. Fullscreen and Picture-in-picture opened and exited in emulated Chromium at all three widths (`v11-native-controls.browser.mjs`). Physical phone/desktop device checks, real media formats, provider-specific capability and buffering behavior, saved Playlists/Channels/My Channel/Collections handoffs, and real authentication remain open. The generated fixture is not evidence of those live features.
