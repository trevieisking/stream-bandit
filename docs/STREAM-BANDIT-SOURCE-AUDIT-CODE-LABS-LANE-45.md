# Source audit 45: Code Labs page ownership

Matched 41 Code Labs HTML files and the shared navigation registry to pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. This is a role inventory and source comparison, not a run of Code Labs, workshop-data inspection, or release. No protected writer invocation, account changes or runtime action.

## Main decisions

- **Follow the shared registry, not old step numbers.** Buddy Canvas calls itself step 4 in older page copy, but the checked navigation labels File Lab step 4 and Buddy Canvas step 8. GitHub Tracker's older description says step 17; the registry has Writer 17 and Tracker 18. For a future cleanup, let the common registry supply the sequence and keep legacy links available while checking callers.
- **Preserve the whole-file workflow.** File Lab and Saved Files select the actual source; Rescue Room and Packet Builder preserve the problem and non-change requirements; Canvas and Patch Desk review the complete output. Patch Lab is a fallback, not a new mandatory detour. A receipt isn't the full source and a saved draft isn't the tested replacement.
- **Keep review, testing and release distinct.** Preview results and checkpoints precede Repo Desk. Code God review and Tracker status are distinct from an actual publication, and CG Repair Lab states that its analysis is held from authoritative use. Do not infer approval from navigation placement or a test label. Protected Writer remains untouched.
- **Keep specialist proofs in support.** Help, setup guides, connection proofs and packet/receipt views are not separate main journeys. The old Owner Read Proof says it is retired. The Canvas V128 test wrapper and standalone scanner pages are not in the checked registry; preserve as historical or specialist sources until callers are known, not implicit defaults.

[Navigation registry](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/assets/cl-nav.js) · `6173d73325572fdb3dedaee71f8c28a061f9405c`.

## Pinned evidence and navigation classification
- [`code-labs/about.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/about.html) · support · `026c5e00a7b10a2b4d3d498d6e0c671889cf100d`
- [`code-labs/ai-handoff.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/ai-handoff.html) · support · `fe44fc8b3ff6f8bff697ae0cd36fd012d74278af`
- [`code-labs/app-reader-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/app-reader-test.html) · support · `d41c616e4ca0065dbc316cf5f2c0794c90d7c45e`
- [`code-labs/buddy-canvas-receipt-v115.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/buddy-canvas-receipt-v115.html) · support · `8d2dfcbd3a717dbf8c08a2596412922cc0a7b827`
- [`code-labs/buddy-canvas-v128-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/buddy-canvas-v128-test.html) · not in this registry · `f3283162a93650997bf1f43decf663638e2ecb41`
- [`code-labs/buddy-canvas.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/buddy-canvas.html) · workflow 8 · `125cdf089fb829a5620331c59f82893e156bb3f4`
- [`code-labs/cg-repair-lab.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/cg-repair-lab.html) · workflow 15 · `90c429b1b638179ac42e4a569e9498da6ad14450`
- [`code-labs/chatgpt-buddy-tools.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/chatgpt-buddy-tools.html) · support · `b2a3066778dbd66d01abf0c537a1072a517d3cc4`
- [`code-labs/chatgpt-connection.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/chatgpt-connection.html) · support · `42f9805dbb3e308cabe16116f3b5a420e644be91`
- [`code-labs/checklist-builder.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/checklist-builder.html) · workflow 19 · `ff9279263a9b244b27e47c91c1ec1f5fbe3a5b22`
- [`code-labs/checkpoints.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/checkpoints.html) · workflow 13 · `c2e8d0b773b6b5947b0f6a3ab8b6e3d799c7b928`
- [`code-labs/code-god.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/code-god.html) · workflow 16 · `b09ad60ff233688c9a780be8eeb5f63b810ab61f`
- [`code-labs/connection-guide.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/connection-guide.html) · support · `64c5aedba18d39b5d8e78f822c2ac70f59171922`
- [`code-labs/connector-status.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/connector-status.html) · support · `cba504f09ecd35e73bfcadd0b48a0eae08c4f49b`
- [`code-labs/context-packet.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/context-packet.html) · support · `b9506927c46c327dd7a968ea58346737130508a8`
- [`code-labs/faq.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/faq.html) · support · `c143e19ff41ef5b65ea9ca69435c1329ca3296c2`
- [`code-labs/file-lab.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/file-lab.html) · workflow 4 · `b1d007fa92236fddfeb79eee1a4fd71f827d9aec`
- [`code-labs/fix-wizard.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/fix-wizard.html) · support · `7c2f845a4b46cc2bf6275f905205e2bd9799d1e6`
- [`code-labs/github-tracker.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/github-tracker.html) · workflow 18 · `a71d76c9de8a6149de4cbfe8ad2c4df43a9a3c06`
- [`code-labs/help.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/help.html) · support · `f4da8cb6dfa227418a1e441d256ce59db6c686ff`
- [`code-labs/helper-route-map.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/helper-route-map.html) · support · `c655c5760776fb4b6136e24bbd3d1a9cc9183d89`
- [`code-labs/oauth-discovery.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/oauth-discovery.html) · support · `a061085376d419dedcb1bb6c10275285b87dbb7f`
- [`code-labs/oauth-flow-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/oauth-flow-test.html) · support · `9b91589126e7f94b34afaf02c47a9878e2010de3`
- [`code-labs/owner-read-proof.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/owner-read-proof.html) · support · `a15ab2d95a8922a6326926fdbc02eeba28fecb29`
- [`code-labs/packet-builder.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/packet-builder.html) · workflow 7 · `76cdcad0afb85b4ccd8778c3ae531c7ef490310a`
- [`code-labs/patch-desk.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/patch-desk.html) · workflow 10 · `543fd90cd7e4b2b18bfabe197c33b2663f49f7a4`
- [`code-labs/patch-lab.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/patch-lab.html) · workflow 11 · `d3d794edf8059d68b952f3c38b78833d719ea852`
- [`code-labs/preview-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/preview-test.html) · workflow 12 · `23207e56a4f2c9fac780a221a96a8f3a4336763c`
- [`code-labs/project-picker.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/project-picker.html) · workflow 3 · `fc88bad6cae22236c49831550b78ae63dc89785f`
- [`code-labs/publish-prep.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/publish-prep.html) · workflow 17 · `a9de726076b25eced4036fa20c413e705bfc56b9`
- [`code-labs/read-only-proof.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/read-only-proof.html) · support · `231038622bfc9b99e0404e91eee837c83de44c90`
- [`code-labs/repair-bridge-status.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/repair-bridge-status.html) · support · `03eed3418dbeaa1295b8c42e9d1d24538a80a1fa`
- [`code-labs/repo-desk.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/repo-desk.html) · workflow 14 · `d59c700069a76d0f211ce917ba588dc892286d8b`
- [`code-labs/rescue-room.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/rescue-room.html) · workflow 6 · `db94cf3c2a9cd2202d87851c92d67b19a20daeee`
- [`code-labs/saved-files.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/saved-files.html) · workflow 5 · `d8c04daf79a75d0d04bdedb4f469e460f9809afa`
- [`code-labs/scan-labs.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/scan-labs.html) · not in this registry · `eae6660e89c65365432e58067c6b83cd0ef29a13`
- [`code-labs/setup.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/setup.html) · workflow 2 · `82791d410766d89dc098116f76b8aa3513ca2de5`
- [`code-labs/start-guide.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/start-guide.html) · support · `c73d045418290f3513549ec96ec357f459e1f0a7`
- [`code-labs/system-contract-scanner.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/system-contract-scanner.html) · not in this registry · `34f2e8e3f7c7cbb9a2058cea0a01801c17904443`
- [`code-labs/url-reader-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/url-reader-test.html) · support · `bd251ab7e51e6ed07c18eee49d5c73321d1ea941`
- [`code-labs/v20.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/code-labs/v20.html) · workflow 9 · `08adc58b9dc096b7f56643175fe7b7b784ba0aa4`

## Cross-product coverage

585 of 609 HTML paths now have named evidence in the current audit measure. The remaining 24 are TCG-prefixed. This does not close shared-helper or runtime checks, and Code Labs remains its own product lane. Next: reconcile TCG routes against its separate plan, without card, gameplay, account or deployment changes.
