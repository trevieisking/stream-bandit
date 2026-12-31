# Source audit 31: Web Builder dependencies

All 12 file reads matched the tree at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`, including previously reviewed comparison anchors. No pages executed, database read, changes to the builder, or deployment.

- **Keep the editor separate from the Source Map.** The editor can save a page. Source Map is a diagnostic that shows what is stored and where it came from. Its own page inspection reads signed-in profile and site page records; retain the read-only inspection, not another editor or a badge that implies the page was published.
- **Keep shared engine dependencies intact.** Historical V7.12.114 and V7.12.115 both fetch and transform V7.12.106, just like the separately mapped V7.12.116. These are not standalone editors merely because they have separate filenames. V7.12.115 adds a page chooser; V7.12.116 adds publish feedback. Retain source and old entry paths until every caller has a known replacement.
- **Do not import an older save default.** V7.12.112 emits a published status in its save row. Several standalone variants also fall back to published when the status input is empty. The rebuild plan must distinguish saving a draft, opening a preview and deliberately publishing. Capture the real resulting status as well as the exact saved page in later fixtures; do not test on live pages.
- **Keep forms as three steps.** The preset engine finds the saved destination preset and plans the route; the bridge normalizes fields, answers and submission payloads. Preparing a payload does not send it. Keep configuration, preview and explicit submission visibly separate; don't infer email was sent when only a draft was prepared.

## Source inventory
- [`CHECKPOINT-WEB-BUILDER-SOURCE-MAP-PASS-V7-12-300-38.md`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/CHECKPOINT-WEB-BUILDER-SOURCE-MAP-PASS-V7-12-300-38.md) · `9b47ef26f0bc47d6b606c0392d241a3dab3b03c6`
- [`web-builder-form-flow-bridge-v7-13-034.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-flow-bridge-v7-13-034.js) · `681a5e55195d306c4f36cf80ace289715af349dd`
- [`web-builder-form-preset-engine-v7-13-041.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-preset-engine-v7-13-041.js) · `5b9950b7f8100dbd022df65e6427623cbf31845e`
- [`web-builder-live-studio-v7-12-106.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js) · `c75b0d3ceb5b324f8f286c91adfd5d1af32279a3`
- [`web-builder-live-studio-v7-12-112.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-112.js) · `84b683def9843194d779f21be71ad62a54f7b716`
- [`web-builder-live-studio-v7-12-114.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-114.js) · `c74cdbbe1266ac080ac4b1e6b8d99558cde763b0`
- [`web-builder-live-studio-v7-12-115.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-115.js) · `22904352c3421e47290efd06a745c9c05b79769b`
- [`web-builder-live-studio-v7-12-116.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116.js) · `1f8279750c63fc3d788493c5b84f9b15d47f071a`
- [`web-builder-live-studio-v7-12-92.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-92.js) · `71311ebf5694fb1a32b569ab993b08b795e1500b`
- [`web-builder-live-studio-v7-12-93.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-93.js) · `1c71068621840df7ae3bc3827ccb773ffb054ffa`
- [`web-builder-live-studio-v7-12-97.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-97.js) · `4cbad6eeb1c5e1401a782ff984eff164ea559e8d`
- [`web-builder-pages-source-map-v7-12-255-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-source-map-v7-12-255-test.html) · `6b61afa967e75e3fbc0873552a1beec284223a64`

Next: trace remaining Media handoffs and reconcile routes that have no verified caller. No removals based on these findings alone.
