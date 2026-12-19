# Source audit 32: Media handoffs

Pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. All 14 reads matched tree blobs, including previous comparison anchors and historical notes. No upload, playback, sign-in, database access, or deployment was performed. Historical PASS records are not fresh live tests.

| Handoff | Decision |
| --- | --- |
| Mux Manager → title in viewer library | Keep the local edit and target-selection step distinct from the explicit library publish. Preserve the existing title identity when reconnecting an asset rather than creating a duplicate. A Mux upload alone is not catalogue publication. |
| Title → playlist, channel or collection | Keep category attachment distinct from title creation. The recorded release recovered an existing title identity before linking it. Resuming a partial attach must not duplicate the title or disturb another group. |
| Catalogue → Watch | Reuse the approved viewer library and existing title routes, not the protected editor as a public catalogue. Source badges in Search and editing fields do not prove the resulting title will play. |
| Catalogue/selected media → Builder Preview | The traced Owned Preview puts the URL straight into a native video element; Player 1 and the resolved Player 2 have provider-specific source handling. Playback in Watch does not prove the same URL plays in Builder Preview, particularly for Mux streaming URLs on different browsers. Reuse the appropriate playback handling rather than treating every link as a video file. |
| Older provider references | Keep established title links until their actual consumers are checked. Historic intent to retire older upload steps for new assets is not evidence that existing videos should be moved or removed. |

After the freeze, use approved fictional or nonproduction fixtures to distinguish existing-title reattach, one missing group link, a direct MP4, a Mux stream and a missing source. Confirm both Watch and Builder Preview on desktop and Android, without treating Preview as publishing the title or page.

## Source inventory
- [`CHECKPOINT-MUX-MAESTRO-VIDEO-SOURCE-STRATEGY-V7-12-5.md`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/CHECKPOINT-MUX-MAESTRO-VIDEO-SOURCE-STRATEGY-V7-12-5.md) · `d7854e43d0b708bcbdd1f6621c0facefa9108bd8`
- [`CHECKPOINT-MUX-MANAGER-LIVE-CANDIDATE-V7-13-090.md`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/CHECKPOINT-MUX-MANAGER-LIVE-CANDIDATE-V7-13-090.md) · `1ee76e207fe42462743fc081bca2b105818b3106`
- [`CHECKPOINT-STORAGE-SPLIT-MAESTRO-MUX-SUPABASE-V7-12-5.md`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/CHECKPOINT-STORAGE-SPLIT-MAESTRO-MUX-SUPABASE-V7-12-5.md) · `64b47b0495d9b78b541069739945a2dbb78081c3`
- [`CHECKPOINT-SUPABASE-SB-MOVIES-MUX-MAESTRO-SCHEMA-V7-12-5.md`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/CHECKPOINT-SUPABASE-SB-MOVIES-MUX-MAESTRO-SCHEMA-V7-12-5.md) · `4e3afe9ce5cb5e7842b8f911826221458ddec581`
- [`details-global-helpers-v7-3-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-global-helpers-v7-3-1-test.html) · `cfb7b32cf37540112442dc541b5da533be738b84`
- [`global-search-global-helpers-v7-4-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html) · `827ec36385076304e97a152be060369bb1ccacde`
- [`library-global-helpers-v7-4-8-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html) · `c174af0dca204a99203bce4f029bad0bfb060c25`
- [`mux-manager-global-helpers-v7-10-7-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html) · `96e452263df2fffbb56f46fa3418c0261ea2febd`
- [`player-one-global-helpers-v7-3-3-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-one-global-helpers-v7-3-3-test.html) · `79ef871f93f41c9281e290b0dc89967202d319f7`
- [`player-two-global-helpers-v7-3-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-two-global-helpers-v7-3-4-test.html) · `2afe0afb5dfa6e719529d0f607a0379321bcb1eb`
- [`supabase-library-editor-clean-nav-v7-12-277-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-editor-clean-nav-v7-12-277-test.html) · `9940213ac96a844c86c2e04c9a37c9412111566d`
- [`web-builder-global-projector-v7-12-263.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-global-projector-v7-12-263.js) · `480127f92b872a4f97bcdc3d94eb83d234061c03`
- [`web-builder-preview-owned-v7-12-257-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html) · `09855c639bc250123d5371b30bddaa75547b9785`
- [`player-2-clean-machine-v7-12-58-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-clean-machine-v7-12-58-test.html) · `83dae003e06fa5ab8251a0160fff9bbe14789c44`

Next: reconcile remaining routes that have no verified caller. Preserve fallback paths and historical files while the audit continues.
