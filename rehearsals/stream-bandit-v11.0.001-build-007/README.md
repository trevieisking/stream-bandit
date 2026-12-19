# Stream Bandit V11.0.001 · Build 007

Prior checkpoint: cd69327cdc0b8d61fd1a3ab26db1e1bea8daf242. Isolated browser fixture only; no live users, database, media, documents or deployment.

Channels carries over search, the personal channel entry, official channel browsing, extra-channel creation/editing, sample banner/avatar choices, scoped title assignment/removal, and an explicit deletion guard for nonempty channels. A title can belong to one extra channel in the fixture. Play All uses its channel ID and cannot switch to a public catalogue queue or playlist on a denied request. Active queues refresh when an assigned title moves, and an account change removes an ineligible open queue. Official channels are read-only in this fixture.

Chromium at 320, 390 and 1366 px exercises an official queue, creating and editing an owned channel, banner/avatar controls, ownership bounds on assignment, moving an owned title between channels, denied deletion while attached, stale queue refresh, actor switch, and deletion while keeping the title in Library. Also run `v11-playlists.browser.mjs`, `v11-queue.browser.mjs`, `v11-native-controls.browser.mjs`, `v11-watch.browser.mjs`, and `v11-builder.browser.mjs` alongside `v11-channels.browser.mjs` with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` set.

See the [pinned V7 sources and two menu checklists](MENU-CARRYOVER.md). Live plan limits, authorised imports, exact channel RPC and remote art are unconnected, not replaced by the fixture. Profile channel editing is next in My Channel, then Collections.
