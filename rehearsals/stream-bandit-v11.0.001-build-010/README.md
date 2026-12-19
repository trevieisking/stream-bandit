# Stream Bandit V11.0.001 · Build 010

Prior checkpoint: 386ed85fc509fbdf77152478a61ccdf9154921f2. Isolated fictional test build. No live settings, accounts, playback services or deployment.

Accessibility now has keyboard-operable text size (100–128%), three contrast settings, reduced interface motion, a preferred boost reminder, and distinct Preview / Save / Reset. Preview changes only the current page. Saving applies in this browser across V11 pages and already open tabs; it respects the operating system’s reduce-motion setting. Reset leaves the chosen colours and playback settings alone. The reminder appears in both players, but does not set player gain or volume.

Chromium at 320, 390 and 1366 px: keyboard slider, preview isolation and discard, saved changes and reset across tabs, theme preservation, stronger borders, reduced motion, audio unchanged, and max-size reflow for Watch, Library, Details, Collections and Studio. At 320px the Library filter needed a shrinkable input; the exact build covers that correction. Screen-reader/device checks, legacy settings migration, and a production accessibility audit are not established by this run. Run the `v11-*.browser.mjs` files with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` configured.

[Original V7 Accessibility](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/accessibility-clean-machine-v7-12-44-test.html) · [Current menu checklists](MENU-CARRYOVER.md).
