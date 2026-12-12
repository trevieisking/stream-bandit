# Source audit 35: Control Tower, Platform Control and Settings Studio

Matched all 26 HTML reads to the tree at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Includes older versions and comparison anchors. Source only; role checks, scanners, settings changes, sign-in and runtime flows were not executed. No current production state is inferred from a historical test.

## Reuse decisions

Put visual preferences under account settings, actual platform settings under protected Admin, and inspection tools under support. Keep public site branding an explicitly named, separately authorized action. An account-theme change is never a public branding change. Do not expose an unverified control as operational.

### Control Tower

Route, footer, policy and brand proof pages, plus scanners and forwarding aliases. Keep inspections in protected support. They can check status or markup; that is not policy publication, access enforcement, or a settings change.

- [`control-tower-footer-policy-previews-v7-12-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-footer-policy-previews-v7-12-4-test.html) · `c18f43186f2796e3b09a483a58777c55641b496e`
- [`control-tower-footer-policy-previews-v7-12-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-footer-policy-previews-v7-12-5-test.html) · `00fb3f7a2a9263a751dac30080ff60576e7ad117`
- [`control-tower-footer-policy-previews-v7-12-6-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-footer-policy-previews-v7-12-6-test.html) · `7dc97c33ac91c971c6ac0e13642a2cc1c029da5f`
- [`control-tower-footer-policy-visual-brand-v7-12-7-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-footer-policy-visual-brand-v7-12-7-test.html) · `d69d9ec8269039ca9c7f72319987d028621d799b`
- [`control-tower-footer-policy-visual-brand-v7-12-8-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-footer-policy-visual-brand-v7-12-8-test.html) · `80b30cbf75da48ff5ffa5d0151ff0817a49bf961`
- [`control-tower-policy-global-theme-v7-11-8-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-policy-global-theme-v7-11-8-test.html) · `952711ca01c9772b694e4a40c4bc1cc7b19b337d`
- [`control-tower-policy-routes-v7-11-7-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/control-tower-policy-routes-v7-11-7-test.html) · `c10b8e67a1e45eb41aff3041c5c2f8551e98cca3`
- [`platform-control-tower-full-routes-v7-11-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-full-routes-v7-11-9-test.html) · `b7b010f8fe1aeae69791ea98f664da2d207c5dbb`
- [`platform-control-tower-machine-gated-route-doctor-v7-12-31-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-machine-gated-route-doctor-v7-12-31-test.html) · `cb93e67c9b0a6b6af9d44476586cc47c129418b0`
- [`platform-control-tower-route-doctor-v7-12-29-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-route-doctor-v7-12-29-test.html) · `e911337492df329244401f2ba03b7bc4fdea92a5`
- [`platform-control-tower-route-doctor-v7-12-30-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-route-doctor-v7-12-30-test.html) · `1c4ee2a0429576deb8327aca9acfbf3d13c33bda`
- [`platform-control-tower-route-guard-proof-v7-12-63-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-route-guard-proof-v7-12-63-test.html) · `ac567b18bef286c0c3b9b747255e52f5da6098c6`
- [`platform-control-tower-route-targets-v7-12-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-route-targets-v7-12-0-test.html) · `df995c6d2d986c2e4e0ac5d504e5523675e626cd`
- [`platform-control-tower-strict-targets-v7-12-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-tower-strict-targets-v7-12-1-test.html) · `d9ada03d4366422ecdc37e1d6aba490125dd4a80`

### Platform Control Centre

The traced older global and per-user controls generate proposed settings; the user panels explicitly read profile data. Neither an on-screen toggle nor a copied proposal proves a restriction was applied. Keep separate scopes for platform-wide and per-person controls, with explicit save and later proof of the actual state. Do not carry copied JSON boxes forward as the normal admin interface.

- [`platform-control-centre-admin-v7-12-58-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-centre-admin-v7-12-58-test.html) · `4e954364d96dbb21f24a52623343ca7b91489a56`
- [`platform-control-centre-admin-v7-12-59-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-centre-admin-v7-12-59-test.html) · `29bc8f7a83c2027e7852c2c2b1e50c3b0b01fb20`
- [`platform-control-centre-combined-v7-12-61-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-centre-combined-v7-12-61-test.html) · `0bfa295ac48333b5f9d5e4409b03344e5d118797`
- [`platform-control-centre-user-restrictions-v7-12-60-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/platform-control-centre-user-restrictions-v7-12-60-test.html) · `bd3f9bf3ec9868713f3fe45ef851d862351146b6`

### Settings Studio

Older visual controls can change styling in the current preview; V7.4.3 also saves named templates in browser storage. The current-route comparison entry groups links to several tools. Keep account appearance separate from the public site brand. Preserve preview and templates without treating a local preview as a site-wide publish.

- [`settings-studio-admin-shell-v6-55-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-admin-shell-v6-55-test.html) · `db7fa05fe15bff01c100e2fe3d0061cf8eab75f9`
- [`settings-studio-control-room-v7-4-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-control-room-v7-4-0-test.html) · `cd7c1c76ccede51982532645d9dd443c7c3a4afa`
- [`settings-studio-custom-templates-v7-4-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-custom-templates-v7-4-3-test.html) · `ef0db3c36b51866a6921d8163e14caed147727bc`
- [`settings-studio-font-control-v7-4-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-font-control-v7-4-2-test.html) · `7d3df8c11ee5bc3da5bd8532ec297db7125f09aa`
- [`settings-studio-live-ready-v7-12-87-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-live-ready-v7-12-87-test.html) · `937fc623efaf17ca9b44e906dadbdfac4eb5084a`
- [`settings-studio-menu-upgrade-v6-25-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-menu-upgrade-v6-25-test.html) · `6f8309d8c5436107dfd669eeceec2bab5f0a9548`
- [`settings-studio-preview-global-helpers-v7-6-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-preview-global-helpers-v7-6-5-test.html) · `91a7167fd7ffbc7de6f0d824ff0f30b1bd779774`
- [`settings-studio-text-colour-v7-4-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-studio-text-colour-v7-4-1-test.html) · `5a6c2522ed2efd984c4dc57e9d82064251ad47e1`

Next: reconcile the remaining settings bridges and common shell/policy routes. Preserve the old source; no live switch, file removal, or permission change.
