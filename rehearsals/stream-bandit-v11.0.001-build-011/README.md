# Stream Bandit V11.0.001 · Build 011

Prior checkpoint: 4a108df558466aaa39d106330345c84ca484e842. V7 stays live and unchanged. This is isolated fictional code and media, not a deployment.

The Accessibility controls from Build 010 now live at Settings → Accessibility, with a separate in-Settings Appearance and viewer tab. The V11 navigation no longer has a standalone Accessibility item. The same comfort preferences and Player 1/2 reminder remain unchanged; the prior numbered test build is retained.

Genres now presents catalogue-derived and active managed labels with counts, keeps genre and title search/sort separate, and remembers filters when you open Details and return. A fictional editor can add managed labels and delete them with exact-name confirmation. Removing a managed label never removes a title; a genre derived from existing titles stays browsable. Ordinary fictional viewers get browsing only. These are not real admin permissions and are not wired to the live collection or genre tables.

Focused browser checks exercised Genres, Settings/Accessibility and the existing Watch path at 320, 390 and 1366px. The test folder carries forward unchanged suites for the other areas without treating their previous results as a new live pass. Run `v11-genres.browser.mjs`, `v11-accessibility.browser.mjs`, and `v11-watch.browser.mjs` with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` configured.

[Current page-by-page checklists](MENU-CARRYOVER.md): Global Search next. Map the Library Editor separately before porting protected writes.
