# Stream Bandit V11.0.001 · Build 012

Prior checkpoint: ebd761aa1844881af5ef74e7c14ef3944b08fd7e. Offline fictional build. V7 and live accounts, media, records and settings are unchanged.

Global Search has a standalone search result page and a compact header entry; Library's existing title filter stays independent. Group and sort eligible titles, active genres, channels, playlists and implemented V11 page destinations. Details returns to the same search and filters. Distinct public and personal results follow each fixture's visibility rules. Viewer changes clear an open search and its displayed query; no Social destinations, Builder files, drafts, inbox messages or protected admin destinations are indexed. The original V7 provider and Policy filters remain open until their corresponding sources are connected; no placeholder or dead results are advertised.

Focused Chromium checks at 320, 390 and 1366px: keyboard header launch, result categories, exact movie and Settings/Accessibility destinations, genre deep links, Details return, private playlist visibility and cross-tab switch, max text reflow, and separate Library search. Rechecked Genres, Watch and Accessibility because they share the header or result links. Other existing test suites remain unchanged. Run `v11-search.browser.mjs` and the relevant `v11-*.browser.mjs` tests with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` configured.

[Original V7 search](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html) · [Page-by-page carryover](MENU-CARRYOVER.md).
