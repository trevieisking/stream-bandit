# Source audit 28: Historical support routes and helpers

Pinned main: `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. All 45 HTML reads matched the tree blobs. Comparison anchors include routes reviewed earlier; this is not 45 newly discovered live pages. No runtime checks, live services, accounts or deployment were touched.

## Reuse plan

Carry useful controls into protected support tabs. Keep public About separate. Make it clear whether each button checks links, records a manual pass, checks a service, downloads a report or writes a file. Keep fallback routes and historical source until the dependency and redirect reviews are complete; prefer reusing existing working components over a site-wide rewrite.

### about

Keep one public About destination with real viewer links. The old shell and link-sync harness are not extra destinations.

- [`about-browse-real-links-sync-v6-88-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-browse-real-links-sync-v6-88-test.html) · Link-sync harness · blob `98c0d41b228f45023280f4ff4bb1e2cfb45f89be`
- [`about-browse-shell-v6-42-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-browse-shell-v6-42-test.html) · Compatibility shell · blob `a5705cf528788299f309a368e481036ab296324b`
- [`about-clean-machine-v7-12-46-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-clean-machine-v7-12-46-test.html) · Earlier implementation · blob `4f194404c69459a6267922a47f3df9ba63a933f5`
- [`about-global-helpers-v7-4-7-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/about-global-helpers-v7-4-7-test.html) · Comparison anchor · blob `6e5400859ab4bd6f871c89bb1e9707dd24f7f1ea`

### all-pages-version-registry

Keep version history and the current route inventory in protected support. Historical V7.1.2/3 transform an earlier implementation; V7.10.3/4 refer to the current-routes generation. Explicit Scan All also checks the database; keep that separate from inspecting filenames and fetching source. A version label is not a workflow result.

- [`all-pages-version-registry-admin-shell-v6-61-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-admin-shell-v6-61-test.html) · Compatibility shell · blob `3bd7bb3a3eaf410ec06849257dc8277340030cfe`
- [`all-pages-version-registry-v6-29-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v6-29-test.html) · Historical registry route · blob `98541379daa4e7d36dab02d494cf81d2bc4dc832`
- [`all-pages-version-registry-v7-1-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-0-test.html) · Earlier implementation · blob `63bd5871ee736eff9e7c28d9b3f5bb0b71535400`
- [`all-pages-version-registry-v7-1-1-full-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-1-full-test.html) · Earlier implementation · blob `19b3e570ed4946a9d826686089e95bfb59de51af`
- [`all-pages-version-registry-v7-1-2-full-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-2-full-test.html) · Bridge or wrapper · blob `91c7e13c3b2bf76a9554ca90a4c597cc29198357`
- [`all-pages-version-registry-v7-1-3-full-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-3-full-test.html) · Bridge or wrapper · blob `1943a8143e4783e18d7d12f79f52e2cea420a552`
- [`all-pages-version-registry-v7-1-4-full-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-4-full-test.html) · Comparison anchor · blob `633a3478303a42e44465df115734253dba106898`
- [`all-pages-version-registry-v7-10-3-full-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-10-3-full-test.html) · Bridge or wrapper · blob `942bd36412814cb0333395b5248aeac4d986d3aa`
- [`all-pages-version-registry-v7-10-4-full-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-10-4-full-test.html) · Bridge or wrapper · blob `85656b33cdbc8255d7434a40c499a7cfbc13bcd2`
- [`all-pages-version-registry-v7-12-122-current-routes-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-12-122-current-routes-test.html) · Comparison anchor · blob `8090c26f39509a30770659b450c57f46be4c2cfc`

### backup-safety

Keep recovery notes and downloadable safety reports. The newer export contains notes, a checklist and check results, not restorable site data. Keep actual recovery checkpoints separate.

- [`backup-safety-admin-shell-v6-67-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-admin-shell-v6-67-test.html) · Compatibility shell · blob `077e2d8cc50d322172cf13f8a198701b27d7c737`
- [`backup-safety-global-helpers-v7-10-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-global-helpers-v7-10-9-test.html) · Comparison anchor · blob `ed089d6c4d075e31004a9390d8a37819ccdfc41d`
- [`backup-safety-menu-upgrade-v6-11-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-menu-upgrade-v6-11-test.html) · Earlier implementation · blob `0356ba92d056ae0e9255f7b8c09fc46ce3049f14`
- [`backup-safety-style-borrow-v6-67-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-style-borrow-v6-67-2-test.html) · Earlier implementation · blob `2e787eab19108fefc6722115ae4d2ef89dd2146f`

### health-check

Distinguish route and file reachability from service health. Newer Run All includes a database check; explicitly label that scope rather than merging it with local review.

- [`health-check-admin-shell-v6-64-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-admin-shell-v6-64-test.html) · Compatibility shell · blob `209ae48cb9e14ff2aca379b9f4efc139d288427b`
- [`health-check-global-helpers-v7-10-6-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-global-helpers-v7-10-6-test.html) · Comparison anchor · blob `e2dda3527f9b662787b4cf5adc621c6e4236129c`
- [`health-check-menu-upgrade-v6-16-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-menu-upgrade-v6-16-test.html) · Earlier implementation · blob `9bfa7f587a18065be79b096e6b275f3fd93a9f57`
- [`health-check-style-borrow-v6-64-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-style-borrow-v6-64-2-test.html) · Earlier implementation · blob `9f0970396101fd496c804ba256549ca78ee263cb`

### live-readiness

Keep smoke-route lists and report copying. Newer route checks track HTTP results, not signed-in behaviour or release approval. Preserve label/style experiments as references, not menu options.

- [`live-readiness-admin-shell-v6-60-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-admin-shell-v6-60-test.html) · Compatibility shell · blob `0cfe7f859fe630bba642229397ed15e149f13fa4`
- [`live-readiness-global-helpers-v7-10-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-global-helpers-v7-10-2-test.html) · Comparison anchor · blob `29d6ae3a47e2beac310ab305b972be9ca2b915df`
- [`live-readiness-global-helpers-v7-12-129-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-global-helpers-v7-12-129-test.html) · Earlier implementation · blob `e48faf0555cc3e217365b0e0aa0c2a8beadf0972`
- [`live-readiness-menu-upgrade-v6-05-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-menu-upgrade-v6-05-1-test.html) · Earlier implementation · blob `d6cf681ae2e1797d87978d5e85ec1802d6a8fb55`
- [`live-readiness-menu-upgrade-v6-05-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-menu-upgrade-v6-05-test.html) · Earlier implementation · blob `9191fc7f1c149d8412447639f2e82141c1562376`
- [`live-readiness-menu-upgrade-v6-28-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-menu-upgrade-v6-28-test.html) · Earlier implementation · blob `3c06b5d3a38d10aea76309bbbcabf65650fe6211`
- [`live-readiness-style-borrow-v6-60-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/live-readiness-style-borrow-v6-60-5-test.html) · Earlier implementation · blob `2bc1b040dccf1c397831f0cf99ec9058ee8ecd59`

### storage-prep

Keep local image preview and browser history distinct from the real, explicit remote upload. A test suffix does not make an upload a rehearsal. Keep image inspection separate from making storage changes.

- [`storage-prep-admin-shell-v6-66-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-admin-shell-v6-66-test.html) · Compatibility shell · blob `96422e73d3fdfb5b912c128f3c2f2070a95d790c`
- [`storage-prep-global-helpers-v7-10-8-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-global-helpers-v7-10-8-test.html) · Comparison anchor · blob `b6a38924be32b09a74bc13d9c70ca303af03e146`
- [`storage-prep-menu-upgrade-v6-10-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-menu-upgrade-v6-10-test.html) · Earlier implementation · blob `78e47d1aa3e968c355cf0000376ee3a00c3ed243`
- [`storage-prep-style-borrow-v6-66-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-style-borrow-v6-66-1-test.html) · Earlier implementation · blob `b869891b310827b21c1b59f874344d31809032a4`

### test-checklist

Keep the manual browser-local checklist and copy/download tools. Checked boxes are operator evidence, not automatic tests. The V7.12.142 route loads and transforms a source page.

- [`test-checklist-admin-shell-v6-62-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test-checklist-admin-shell-v6-62-test.html) · Compatibility shell · blob `4a7d882dc3e0585dc7a414f65207471638893701`
- [`test-checklist-global-helpers-v7-10-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test-checklist-global-helpers-v7-10-5-test.html) · Comparison anchor · blob `002055d209c2d7748554c16bf6016ff94c7e4f3b`
- [`test-checklist-global-helpers-v7-12-142-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test-checklist-global-helpers-v7-12-142-test.html) · Bridge or wrapper · blob `2b0566f304d0bb835480d823ff46ffd79af74049`

### tools-page

Keep reusable calculators, text formatting and link helpers. Slug and version helpers suggest text without creating files. Multiple route versions fetch and transform a prior HTML source; verify those dependencies before moving any version.

- [`tools-page-admin-shell-v6-63-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-admin-shell-v6-63-test.html) · Compatibility shell · blob `4bb7230c9a16b0476b7ce93c4b5c9c147d6edfd6`
- [`tools-page-global-helpers-v7-10-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-global-helpers-v7-10-1-test.html) · Bridge or wrapper · blob `b63c5c86f5c1ac400e3c9e5351881455d57455a9`
- [`tools-page-global-helpers-v7-12-133-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-global-helpers-v7-12-133-test.html) · Bridge or wrapper · blob `b7e8399d71fe734ad04a79dd27a556e33c86e7fc`
- [`tools-page-global-helpers-v7-12-135-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-global-helpers-v7-12-135-test.html) · Bridge or wrapper · blob `bea57928c25f97fbbea5cc3feb72e8b33f22d11a`
- [`tools-page-menu-upgrade-v6-12-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-menu-upgrade-v6-12-test.html) · Earlier implementation · blob `8c52e3c8d9e34374b7885cfd7af2a7fb986500db`
- [`tools-page-original-global-pass-v7-12-136-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-136-test.html) · Comparison anchor · blob `170233c9ba74c15db8579a39530081d1aeb3ce6a`
- [`tools-page-original-global-pass-v7-12-137-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-137-test.html) · Bridge or wrapper · blob `9f62305450295fef0a8d53134650fe9c597c88b8`
- [`tools-page-original-global-pass-v7-12-140-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-140-test.html) · Bridge or wrapper · blob `bd7fa3f0170d800542a54140462d64cbed011ac0`
- [`tools-page-style-borrow-v6-63-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-style-borrow-v6-63-2-test.html) · Earlier implementation · blob `0e11d24e6252bb998b871cba0a4d05a9ba24de1f`

## Next audit

Reconcile unlinked routes against earlier inventories, then trace unresolved Builder and Media loader dependencies. Do not equate documented coverage with runtime validation.
