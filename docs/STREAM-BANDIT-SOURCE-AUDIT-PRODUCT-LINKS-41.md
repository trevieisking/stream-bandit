# Source audit 41: Cross-product entry points

Matched 16 HTML and helper files to pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`, including previous comparison anchors. Compared the directions against [Chatternet's existing fallback audit](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/09cc3e4deccf43391ed22b43e374cae77bf3f01e/docs/CHATTERNET-STREAM-BANDIT-FALLBACK-AUDIT.md). No sign-in, sharing, account reads, uploads, changes to routes, or deployment.

| Product | Preserve and put in its proper place |
| --- | --- |
| Stream Bandit | Keep Watch, video library, Studio/Mux and protected Admin as streaming functions. Keep the site's contact destination distinct from a product directory or historical launch-status page. Historical diagnostic status does not prove a current public endpoint works. |
| Chatternet | The Stream Bandit entrance and historical Social ledger point to the `-001` Feed, along with Profile, Friends and Groups. `-003` is a different working-source candidate with write handlers, not a harmless preview to open, and not the same URL to substitute by version number. Keep old Social available while Chatternet prepares compatibility, access and rollback. Do not move accounts, posts, groups, or media during this freeze. |
| Manic | The Stream Bandit entrance links into Records and Studio. Records links back to old Social and calls a shared share helper; the existing Records helper adds the DJ link. Preserve Records, Studio and DJ as Manic functions. Before any later move, verify links both ways and allow only eligible published content in a social share; a link must not expose a draft, private mix or original. Do not convert Chatternet's old personal music list into the Manic production studio. |
| Code Labs and TCG | Their checked entry/control files are distinct product surfaces. Keep their own plans, identity/permissions boundaries and release checks. A Chatterfriends directory can link to a verified entry without inheriting tools, sign-in or admin authority. |
| Atlas | Keep current public address, guide and saved progress independent. No change to Atlas from this audit. |

## Pinned evidence
- [`index.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/index.html) · `51281d8794e8d1745ccd7ef35fcbd5c31ab6c921`
- [`home-global-helpers-v7-4-4-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html) · `e28d74b26ad86a307e803c6b8400d153fcbda1a7`
- [`stream-bandit-footer-shell-v7-12-156.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-footer-shell-v7-12-156.js) · `897a9b19b61befa4604e051c70d66f766ed83620`
- [`stream-bandit-theme-projector-v7-12-156.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js) · `b184c5ad84c05015055909d36afcdee97b854ada`
- [`manic-records.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-records.html) · `711aa6dd4b4bc5c008eb4c4240bbfd2aa3f45c98`
- [`manic-studio.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio.html) · `2278b2afb06e494e0320ab9eec092dc9cd4da5a5`
- [`manic-dj.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-dj.html) · `00d4d2a113dffaa4ca1d43341e526692ad6895be`
- [`manic-track-controls-v1.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-track-controls-v1.js) · `abaf5987ada04bd02dfe3bc51693f1ca5a00ed3f`
- [`news-feed-social-v7-13-001-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/news-feed-social-v7-13-001-test.html) · `56f824c77f299e8ff1b658ad45b05376aa21941a`
- [`news-feed-social-v7-13-003-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/news-feed-social-v7-13-003-test.html) · `5a8db5324ac729d91d16cffd06ff96f8c348a2b0`
- [`stream-bandit-social-media-upgrade-checklist-v7-13-001-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-social-media-upgrade-checklist-v7-13-001-test.html) · `c4568a712dbdb6308043cbc9e6c4b367aaa74a92`
- [`stream-bandit-contact-launch-status-v7-12-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-contact-launch-status-v7-12-2-test.html) · `4f5b08c95c8b1768d2c5fde2f079da1aab3377b3`
- [`stream-bandit-global-helper-shell-v7-12-125-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-global-helper-shell-v7-12-125-test.html) · `2b2ba2c4d9d79e17391deffb79b83949de18dd87`
- [`code-labs/index.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/index.html) · `291bf7826d89a8bdec9ad82d4bbb0ff1b3fc9a34`
- [`tcg-battle-pass.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tcg-battle-pass.html) · `ba996d57f615c9ea0092c404f08e0e0e7866003a`
- [`stream-bandit-social-share-v7-13-001.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-social-share-v7-13-001.js) · `b38a0b5c030bc33444a7aa6d40977127e21b40e2`

Next: reconcile historical safety and data-support tools and remaining named-file evidence. No cutover or removal is implied by this map.
