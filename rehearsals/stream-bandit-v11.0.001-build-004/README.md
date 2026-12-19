# Stream Bandit V11.0.001 · Build 004

Offline fictional build. Prior checkpoint: 008d145e2f6f910eebb0ebe28e0bd7ca6a47b163. No real accounts, services, migrations, money or deployment.

Watch now lets testers switch between fictional Viewers A and B or sign out from Appearance. Progress, Likes, Favourites and Watchlist belong to their own viewer. A viewer change reloads open Watch views, including an open history tab. Replay reloads the matching viewer’s position. Title Like totals are calculated from the two fictional viewers; they are not production counts. The old V7-format history key is not read or written.

Chromium at 320, 390 and 1366px: switching viewers in a shared browser cleared the open history on sign-out, Viewer B did not inherit A’s history or saves, and Viewer A could resume the same sample near the saved mark. The seeded V7-format history remained unchanged and did not appear. Add/remove Likes persisted through reload for both viewers, the count returned to zero, and buttons did not jump. Builder page/menu and host-contact regression passed at all three widths. No external requests were made. Run `v11-watch.browser.mjs` and `v11-builder.browser.mjs` from this folder with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` set.

Real sign-in, protected preview, production counts, and genuine cached Back after an account change are not verified by this run. The real V7 routes and records remain untouched.
