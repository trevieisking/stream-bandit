# Source audit 38: Legacy saved-list and queue helpers

Matched 12 HTML files and five helper scripts to pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Earlier comparison anchors are included; no pages or scripts were run and no site, saved lists, accounts, or playback data were changed.

- **List changes versus badges.** The two V6.72 test routes contain direct insert/remove actions for the signed-in person's saved record; the V6.75 helper page delegates the save behavior to a shared script. Badge refresh is not itself a save. Keep these test pages out of public navigation; do not run them as read-only diagnostics.
- **Three different queue jobs.** The V6.78.5 reader displays the existing queue. V6.78.6 adds previous/next and remembers the selected position in browser storage. V6.78.7 also keeps the queue tab selected. Retain the useful behavior, not three different user-facing pages. The queue wrappers load a common player HTML; removing that base would strand those old tests.
- **Queue position versus watch progress.** Moving to another title in a queue doesn't prove that title was watched. An older Player 2 test includes a separate database progress write; its successor at the V6.78.9.4 URL now forwards query and hash to the current Player 2 route. Keep the older write distinct from the current playback path, and do not bring it back implicitly.
- **Layout versus logic.** Player bottom-layout wrappers and the label-polish helper adjust controls and wording. Keep readable labels and layout as acceptance criteria rather than importing alternate save behavior with the visual polish.

## HTML and helper evidence
- [`core-saves-helper-v6-75-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/core-saves-helper-v6-75-test.html) · `bc1afe9f8aba1d9a8ee746e195048c9041a92fc9`
- [`core-saves-menu-count-v6-72-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/core-saves-menu-count-v6-72-2-test.html) · `0bce6a6b4a171bacd59d875f6fcb3b4f008b9387`
- [`core-saves-v6-72-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/core-saves-v6-72-test.html) · `a107406413cd6b10f69e36813b51ff99e64b9a54`
- [`player-2-progress-helper-v6-78-9-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-progress-helper-v6-78-9-3-test.html) · `246d625cec0451b7c3df75ca789deee05828c23b`
- [`player-2-progress-helper-v6-78-9-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-progress-helper-v6-78-9-4-test.html) · `ee2b46b3b6e3ee701c57006c961f489077f4460e`
- [`player-core-saves-v6-78-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-core-saves-v6-78-1-test.html) · `1770c9ac1a7437639889127b384e363e0ab20945`
- [`player-core-saves-v6-78-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-core-saves-v6-78-2-test.html) · `59a1ffeddfe087365bfd58139c8e130f89f566ea`
- [`player-core-saves-v6-78-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-core-saves-v6-78-3-test.html) · `1aadf9dd3e501d7e74ac1ca6dfd8e4f96f3e7a2c`
- [`player-core-saves-v6-78-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-core-saves-v6-78-test.html) · `6de21614f865716d2aaa63e31d075977eedd46ad`
- [`player-queue-navigation-v6-78-6-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-navigation-v6-78-6-test.html) · `3130033bd20d6cc5ee832bf2d942987662e0b1ce`
- [`player-queue-reader-v6-78-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-reader-v6-78-5-test.html) · `c19929a9c250d3c03df01a737dc1fba90e1f0a07`
- [`player-queue-stay-tab-v6-78-7-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-stay-tab-v6-78-7-test.html) · `5017a29619bfeb3fac8a43ed9fb6ffe35c8dfc3b`

- [`player-bottom-polish-v6-78-3.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-bottom-polish-v6-78-3.js) · `9d21fdb69655b714269d43dbe7e3b4c95bde591f`
- [`player-queue-navigation-v6-78-6.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-navigation-v6-78-6.js) · `c0adf0a3a5241b63c44e3e1ce03eddd7d20cd88a`
- [`player-queue-reader-v6-78-5.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-reader-v6-78-5.js) · `7fd20ef5cbc061df027a7c4bc2f33a9eb486880a`
- [`player-queue-stay-tab-v6-78-7.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-queue-stay-tab-v6-78-7.js) · `500eb99a6652be61ea14e8028fd519485fe06cf6`
- [`stream-bandit-menu-saves-count-v6-72-1.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-menu-saves-count-v6-72-1.js) · `d5f5eb35bc4908365e7e272f703a83d99948b429`

Next: refresh coverage and reconcile remaining legacy support shells. No moves or live deployment during the audit.
