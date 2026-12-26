# Source audit 33: Routes beyond the visible menu

All 14 reads matched tree blobs at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Includes earlier comparison anchors. This pass traces specific references, not every incoming link. No page executed or live change made.

- **Loaded source:** Historical Home V7.2.6 links to Details V7.3.1, which fetches and rewrites V7.3.0. The earlier V7.12.57 Player 2 likewise fetches and rewrites its progress-helper HTML. Don't remove a file just because nothing links to it as a standalone page. Don't use that older test as evidence of current Player 2 behaviour.
- **Compatibility forwarding:** Old Player 1 Watch shell passes the query string and hash; older Library points through that shell. Preserve the selected title and other deep-link state in any later route simplification. Old Mux Admin shell forwards to Mux Manager; the compatibility route is not a second manager.
- **Misleading name:** `overlay-route-truth-machine-v7-12-66-test.html` is a Studio entry linked to the Pages Manager and names the V7.12.116 editor script. Preserve the entry and its separate editor dependency. A test-style filename does not decide where the feature belongs.
- **Text versus a real dependency:** Historical Home V7.2.6 explicitly says it no longer fetches the removed V6 Home shell. In the earlier recovery inventory, that same filename is an actual redirect target in saved launchers. Record references as executable, user link, launcher or documentation. A reference match alone cannot prove breakage or safe removal.
- **Keep access boundaries:** The public Library and protected Library Editor remain distinct. Do not convert alternate editor versions into public entry points.

## Source inventory
- [`details-clean-machine-v7-12-38-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html) · `8b389522fd175b78a0b5d19499a1c161c8072624`
- [`details-global-helpers-v7-3-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-global-helpers-v7-3-0-test.html) · `f0478b3744d25308b368e962cc68e9be4cede6c8`
- [`details-global-helpers-v7-3-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-global-helpers-v7-3-1-test.html) · `cfb7b32cf37540112442dc541b5da533be738b84`
- [`home-global-helpers-v7-2-6-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-2-6-test.html) · `6e1af049cc9660a59853bd90309d4a68599d21c6`
- [`home-global-helpers-v7-4-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html) · `e28d74b26ad86a307e803c6b8400d153fcbda1a7`
- [`library-browse-global-helpers-v7-2-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-browse-global-helpers-v7-2-9-test.html) · `0f830d924d02ba040d2cbfdeb1ae9da239964194`
- [`library-browse-global-status-v7-2-7.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-browse-global-status-v7-2-7.js) · `b978a3a0978c37687489c74d066d47074830665a`
- [`library-browse-global-status-v7-2-8.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-browse-global-status-v7-2-8.js) · `44023f10ad4797b66a2d9bb07104bc7e3cbed902`
- [`mux-manager-admin-shell-v6-65-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-admin-shell-v6-65-test.html) · `6874eb6d640169f4147b54c38f950cc2a76cece1`
- [`overlay-route-truth-machine-v7-12-66-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/overlay-route-truth-machine-v7-12-66-test.html) · `b5358603063b48af15060e44343e5b3553571924`
- [`player-2-clean-machine-v7-12-57-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-clean-machine-v7-12-57-test.html) · `a61159f6c588eb976486231c08565ce3afe1250d`
- [`player-2-clean-machine-v7-12-58-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-clean-machine-v7-12-58-test.html) · `83dae003e06fa5ab8251a0160fff9bbe14789c44`
- [`player-watch-shell-v6-34-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-watch-shell-v6-34-test.html) · `a2cf9cc6efee144a6a13ccb559d1aea8e4f91fb9`
- [`supabase-library-home-header-form-fix-v7-12-34-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-home-header-form-fix-v7-12-34-test.html) · `8c6468907e9143f669b9d31de2d444f5d0e1e28d`

Next: reconcile these chains with earlier inventories before assigning unknown-use dispositions. No moves or deletions are authorized by this inventory.
