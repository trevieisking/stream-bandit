# Stream Bandit V11.0.001 · Build 003

Offline fictional build. Previous test build: 2fbf3f9e213b8387b6ba8bfe4ff0d2783adc0cc0. No deployment or live services.

The Studio now supports creating and renaming draft pages, moving them up or down, and hiding them from the draft navigation. The draft preview opens the exact page, follows the saved desktop menu placement, and wraps the menu on phones. Renaming does not change a page's draft address. Visitors still see the unchanged public sample. The fixture selector is not authentication. “Hidden from menu” is not an access setting.

Chromium at 320, 390 and 1366px: Builder page editing, refresh, reorder, hidden menu items, exact page links, back navigation, right-side desktop menu, other-host and visitor denial in the fixture, unchanged public sample, and the original host-contact checks passed. Watch regression passed at all three widths, including playback of the fictional clip, resume/history, share, saves, theme and the neutral Social screen. No external requests were made. Run `v11-builder.browser.mjs` and `v11-watch.browser.mjs` from this folder with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` set.

Still open: real sign-in, owner permissions, Builder storage and full canvas controls, protected preview, exact V7-to-V11 transition, and release approval. Publishing and payments stay disconnected. V7 remains untouched.
