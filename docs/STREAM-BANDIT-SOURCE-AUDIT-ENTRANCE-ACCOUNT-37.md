# Source audit 37: Alternate entrances and account landings

Checked 21 HTML blobs against pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. The 15 V5 indexes name 36 distinct local script assets in their script tags; all 36 exist in the pinned tree. That establishes file presence only, not what runs after loading. No page was opened, no mail or sign-in was initiated, and no live change was made.

## Disposition

- **V5 alternate indexes are layered tests, not independent copies of the site.** Most reuse the old shared app and add a player, Details or sidebar overlay. Keep history and individual useful behaviors for comparison; do not make the old index bundle another live entrance. Menu focus and sidebar-scroll preservation are useful acceptance cases when simplifying navigation.
- **Old Account Landing is not just a route link.** The V7.2.1 helper wrapper loads the V6.72.2 page. The directly rendered V6.72.1, V6.72.2 and V7.2.4 sources wire an explicit request for a sign-in email using their own page address for the return. Do not run old sign-in tests during the freeze or add an old form to the new menu. Later check the approved sign-in path and return experience using the normal authorized workflow, with existing accounts, no signup activation and no relaxation of existing locks.
- **Clean Machine launcher is an internal inventory, not the viewer menu.** V7.12.37 and V7.12.39 organize links differently and include internal routes. Their links can help compare page versions; they do not grant access and should not be copied wholesale into public navigation. Keep one obvious viewer home and put route tools in protected support.

### V5 alternate indexes

- [`index-v5-21-10-player-bar-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-21-10-player-bar-test.html) · `c2ebf083fdce10e8f0b21e11aa70954d5658b0f0`
- [`index-v5-21-7-controls-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-21-7-controls-test.html) · `102f7a0b4bedf659fb275aede3b1ac6b46d9352d`
- [`index-v5-22-10-details-clean-cards-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-22-10-details-clean-cards-test.html) · `27f53db03072c4feef0e843a50bdafcfc0541f5c`
- [`index-v5-22-12-details-restore-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-22-12-details-restore-test.html) · `95342609ab64aa8d7e70cd7103c39ef1630a5882`
- [`index-v5-22-13-details-buttons-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-22-13-details-buttons-test.html) · `6ac47ed7fb86c58a7cb6f4d5df33105c9930a57f`
- [`index-v5-22-4-details-compact-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-22-4-details-compact-test.html) · `8b4bb2c6bdd59650eea998cbbc527e1073378e7e`
- [`index-v5-22-6-details-info-row-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-22-6-details-info-row-test.html) · `2e0685a05e7a5a591ff2a6f974a51d0af155edd1`
- [`index-v5-22-8-details-row-polish-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-22-8-details-row-polish-test.html) · `0d491a73c73aea3bdaa1f661502c2043c7420522`
- [`index-v5-23-2-accessibility-details-style-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-23-2-accessibility-details-style-test.html) · `afda83f73993def3d174962d466c46d25afb498f`
- [`index-v5-41-1-menu-focus-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-41-1-menu-focus-test.html) · `c117e660ac62cdc399e51402637a77f50180bdbb`
- [`index-v5-41-2-sidebar-preserve-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-41-2-sidebar-preserve-test.html) · `847f450c3190c6a0c7d8821cf51b30d957b32ed2`
- [`index-v5-41-3-sidebar-preserve-clean-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-41-3-sidebar-preserve-clean-test.html) · `3aa39e9e769cde9da7c840c7f09868e063618af5`
- [`index-v5-41-4-sidebar-preserve-clean-strong-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-41-4-sidebar-preserve-clean-strong-test.html) · `34afc73c994c729fbb41330dc864053566be5a0a`
- [`index-v5-41-5-sidebar-live-promotion-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-41-5-sidebar-live-promotion-test.html) · `9386932e1b31648716f49135f1cf56fe8c1abd98`
- [`index-v5-42-2-plan2-mini-launcher-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v5-42-2-plan2-mini-launcher-test.html) · `c997b5833f03c7fac4380b12ab36e8c38388aafb`

### Account landing versions

- [`account-landing-global-helpers-v7-2-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/account-landing-global-helpers-v7-2-1-test.html) · `5b9b8d8c298418ba93bef0d229af4209ef44b295`
- [`account-landing-login-v6-72-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/account-landing-login-v6-72-1-test.html) · `a1703a0c7ed6a97a35f8a5706343794376ac949c`
- [`account-landing-public-gate-v7-2-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/account-landing-public-gate-v7-2-4-test.html) · `27082e8056699f7b3fd75ec2877a6aadb05b28cf`
- [`account-landing-sync-v6-72-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/account-landing-sync-v6-72-2-test.html) · `635beed6ae206bc95583790810da2c94e579cb07`

### Clean Machine internal launchers

- [`stream-bandit-clean-machine-launcher-v7-12-37-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-clean-machine-launcher-v7-12-37-test.html) · `cbe32dbb55aa0e86de128d9d6ad7d91e9a83e9b8`
- [`stream-bandit-clean-machine-launcher-v7-12-39-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-clean-machine-launcher-v7-12-39-test.html) · `5287b8601023a155158685d721c6cb69c33b2a6c`

Next: reconcile remaining legacy account/support shells and grouped helper routes, then refresh the coverage index.
