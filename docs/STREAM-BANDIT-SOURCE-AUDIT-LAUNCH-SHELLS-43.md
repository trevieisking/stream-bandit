# Source audit 43: Legacy menus, launchers and route pointers

Matched 17 HTML files to pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. No page was opened in a browser; no scanners, sign-in, settings changes, deployment, or file removals.

- **Two old Plan 3 entrances point at the same Home.** The saved V6.72.3 index, by contrast, is an older viewer shell that refers to Details and Player compatibility routes. Keep a single viewer Home, document the alias behavior, and do not treat an old index as a complete backup.
- **Settings has several handoffs.** The old Settings Admin Shell points to the Control Hub. The Menu Upgrade page points to the Sources launcher, which then redirects to Settings Studio. Map incoming links and the intended role before flattening that chain. Keep broad settings/admin links outside the public viewer menu.
- **Route Pointer is no longer always a pointer checker.** V7.12.35 lists route pointers as references. V7.12.64 points to V7.12.36, which now redirects to Web Builder Assets and also names the Builder account hub. Keep the Assets destination distinct from the historical inspection tool. A similar filename is not enough to send people to the right place.
- **Menu groups and badges are organization, not permissions.** Retain useful grouping and counts. Do not copy historical entry links into production simply because their old tests contain them, and do not turn a visible link or count into evidence of access.

## Pinned file evidence
- [`app-shell-plan3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/app-shell-plan3-test.html) · `f068fc3eab87e2ddc3ecdb4b721c8ee75f42d8dd`
- [`index-plan3-rc-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-plan3-rc-test.html) · `4175e7468cba1871a1f4b40f401fae790b617332`
- [`index-v6-72-3-live-menu-counts-backup.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index-v6-72-3-live-menu-counts-backup.html) · `58850d1e6c2c5a5b5904bcbfc09de40a57bbdeff`
- [`menu-groups-global-map-v7-3-8-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/menu-groups-global-map-v7-3-8-test.html) · `ab044ea3a184d3b94cc8c44803b9f80480751a20`
- [`menu-saves-count-v6-72-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/menu-saves-count-v6-72-1-test.html) · `3eaa3997f727fc98563c3ea77424c09749cf1f2f`
- [`old-final-shell-menu-upgrade-v6-26-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/old-final-shell-menu-upgrade-v6-26-test.html) · `87ef96e785151bc8fd4fdf71a11abbdedd268f85`
- [`old-nav-shell-menu-upgrade-v6-26-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/old-nav-shell-menu-upgrade-v6-26-test.html) · `fd3981702dedf41e073e6118625946a66ea97375`
- [`settings-admin-shell-v6-54-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-admin-shell-v6-54-test.html) · `3859e257d9fe2b7ac9da884cf900e843b476208d`
- [`settings-control-hub-global-helpers-v7-6-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-control-hub-global-helpers-v7-6-4-test.html) · `ff8cacaacd6f895f972579149be2b1643e889cf6`
- [`settings-menu-upgrade-v6-19-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-menu-upgrade-v6-19-test.html) · `453f3b586a84ffb00d20b5f14835ec43e8327be3`
- [`settings-sources-owner-launcher-v7-6-6-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-sources-owner-launcher-v7-6-6-test.html) · `21af08f3637548a938aaf865ea50b6ef0817f8e9`
- [`shell-route-repair-v7-12-124-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/shell-route-repair-v7-12-124-test.html) · `ce6604e12ab21e38240b5c7c89953c840f486005`
- [`stream-bandit-global-helper-shell-v7-12-125-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-global-helper-shell-v7-12-125-test.html) · `2b2ba2c4d9d79e17391deffb79b83949de18dd87`
- [`stream-bandit-global-helper-shell-v7-12-126-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-global-helper-shell-v7-12-126-test.html) · `4f9dd594904edafc5b3912f627c152fa5d2bad76`
- [`stream-bandit-route-pointer-machine-v7-12-35-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-pointer-machine-v7-12-35-test.html) · `c95d1d66a05394d77b81f4506170a92b0a959b03`
- [`stream-bandit-route-pointer-machine-v7-12-36-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-pointer-machine-v7-12-36-test.html) · `fcb35823a425dc696212966599d5c52799344858`
- [`stream-bandit-route-pointer-machine-v7-12-64-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-pointer-machine-v7-12-64-test.html) · `8956423c177b3d711f4ebafb47b497c7eeda40ec`

## Refreshed filename coverage

529 of 609 paths now have an individual filename in the pass 34 baseline or subsequent exact source reads. This is not a runtime test or a per-handler completion count. The 80 remaining include 41 under `code-labs/` and 24 TCG-prefixed paths. Treat distinct project lanes separately; absence from this measure is not deletion evidence.

- `code-labs/about.html`
- `code-labs/ai-handoff.html`
- `code-labs/app-reader-test.html`
- `code-labs/buddy-canvas-receipt-v115.html`
- `code-labs/buddy-canvas-v128-test.html`
- `code-labs/buddy-canvas.html`
- `code-labs/cg-repair-lab.html`
- `code-labs/chatgpt-buddy-tools.html`
- `code-labs/chatgpt-connection.html`
- `code-labs/checklist-builder.html`
- `code-labs/checkpoints.html`
- `code-labs/code-god.html`
- `code-labs/connection-guide.html`
- `code-labs/connector-status.html`
- `code-labs/context-packet.html`
- `code-labs/faq.html`
- `code-labs/file-lab.html`
- `code-labs/fix-wizard.html`
- `code-labs/github-tracker.html`
- `code-labs/help.html`
- `code-labs/helper-route-map.html`
- `code-labs/oauth-discovery.html`
- `code-labs/oauth-flow-test.html`
- `code-labs/owner-read-proof.html`
- `code-labs/packet-builder.html`
- `code-labs/patch-desk.html`
- `code-labs/patch-lab.html`
- `code-labs/preview-test.html`
- `code-labs/project-picker.html`
- `code-labs/publish-prep.html`
- `code-labs/read-only-proof.html`
- `code-labs/repair-bridge-status.html`
- `code-labs/repo-desk.html`
- `code-labs/rescue-room.html`
- `code-labs/saved-files.html`
- `code-labs/scan-labs.html`
- `code-labs/setup.html`
- `code-labs/start-guide.html`
- `code-labs/system-contract-scanner.html`
- `code-labs/url-reader-test.html`
- `code-labs/v20.html`
- `form-ide-standalone-v7-7-0-test.html`
- `global-studio-theme-owner-v7-9-9-test.html`
- `plans-pricing-matrix-v6-69-test.html`
- `player-two-clean-machine-v7-12-56-test.html`
- `policy-agreements-centre-v7-11-5-test.html`
- `policy-agreements-centre-v7-11-6-test.html`
- `policy-faq-centre-v6-71-test.html`
- `policy-public-reader-proof-v7-12-26-test.html`
- `settings-owner-brand-icons-v7-12-18-test.html`
- `stream-bandit-auth-gate-test-v7-13-001.html`
- `stream-bandit-code-fix-machine-v1.html`
- `stream-bandit-password-setup-test-v7-13-001.html`
- `t.html`
- `tcg-account-delete.html`
- `tcg-account-leave.html`
- `tcg-account-notifications.html`
- `tcg-account-preferences.html`
- `tcg-account-privacy.html`
- `tcg-account-profile.html`
- `tcg-account-security.html`
- `tcg-account.html`
- `tcg-battle-v2.html`
- `tcg-blocked.html`
- `tcg-collection.html`
- `tcg-decks.html`
- `tcg-friend-requests.html`
- `tcg-friends.html`
- `tcg-game-home.html`
- `tcg-learn.html`
- `tcg-master-plan.html`
- `tcg-packs.html`
- `tcg-play.html`
- `tcg-player-profile.html`
- `tcg-players.html`
- `tcg-progress.html`
- `tcg-settings.html`
- `tcg-shop.html`
- `test.html`
- `writer-proof-test.html`

Next: close named evidence for the remaining Stream Bandit-specific paths, then reconcile the separate Code Labs and TCG lanes without expanding this freeze into live changes.
