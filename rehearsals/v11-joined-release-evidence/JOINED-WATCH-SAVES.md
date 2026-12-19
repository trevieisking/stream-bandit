# Watch buttons connected to the disposable account rehearsal

This opt-in loopback route (/watch-check/) keeps the V11 Build 018 shell and
the actual Watch buttons, event handler, labels and layout. A narrow adapter
maps only The Blue Hour to the existing disposable test title. The other
sample titles continue using local demo state. The original /ui/ route and
its files remain unchanged. Only the isolated connected copy allows a
same-origin request; no outside host or provider is contacted.

Set V11_VISUAL_DIR, V11_ACCOUNT_DIR and V11_WRITES_DIR as in the preceding
rehearsal notes. Install Playwright and PGlite locally and run
joined-watch-bridge.browser.mjs. Chromium passed at 320, 390 and 1366px:
signed-out press did not save; connected Like, Favourite and Watchlist work
through the original buttons, persist on reload and agree with Library;
the sample Like count changes in the correct card, another card keeps the
local-only behaviour, and sign-out elsewhere denies the old tab's next
mutation while leaving the previously confirmed save intact. The baseline
Watch HTML still matches exactly at /ui/.

No live UI or database changed. The browser bridge doesn't connect the Player
or its automatic resume events yet. Status in a dormant tab may remain visible
until the next action or reload; this check only proves write denial and
does not establish instant cross-tab visual clearing.
