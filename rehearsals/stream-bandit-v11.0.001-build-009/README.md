# Stream Bandit V11.0.001 · Build 009

Prior checkpoint: 9b701ca64ca4d82470fccd8e052dcdaa762301bd. Offline fictional build. No real account, plans, storage, catalogue or release changes.

Collections now has its own search, title/description/artwork editor, link add/remove and Play All. The picker admits owned titles and the synthetic Main Library selection, not other creators’ titles. Collections use their own identity and preserved link order, not a Playlist fallback. Edit and remove are separate test permissions: the second viewer can edit their own example but cannot delete it. Removing a collection stops its open queue and leaves the underlying titles in Library.

Chromium at 320, 390 and 1366 px: owner/Main Library title eligibility, duplicate exclusion, create/edit, ordered Play All and return, live second-tab refresh after removing a title, edit without removal permission, read-only public browsing and old queue denial after removal. Run the `v11-*.browser.mjs` files with `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` configured.

[Legacy Collections source](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-51-test.html). Exact live role and plan checks, admin removal, authorised account access, current published media and playback providers still need protected integration, not a copy of these test permissions. [Current menu checklist](MENU-CARRYOVER.md): Accessibility next.
