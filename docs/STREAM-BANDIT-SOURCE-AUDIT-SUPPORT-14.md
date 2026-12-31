# Stream Bandit source audit: remaining support and settings pass 14

Read-only source at main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`, plus one independently fetched Theme Studio implementation at its loader’s pinned source. Nine files classified. No live scanner, profile queries, uploads, checkout, settings writes, configuration access or deployment.

**Plain-language placement:** keep checklists and diagnostics under Admin Support. Clearly separate local tools, explicit network checks, live reads and real storage writes. The Backup / Safety report is a report, not a restorable backup. Pricing is an idea preview, not a purchase or role change. Personal accessibility controls stay approachable; changing the global theme is a separate deliberate save.

**Trev's scope correction (10 December):** Theme Studio is for the signed-in user's own account appearance, including owner and platform-builder accounts within their own authorised account scope. It is not a whole-site theme control. The older implementation can write a shared application settings row; that is historical behaviour to review, not the target to preserve in this control. It is not evidence that every live page applies the same value. Keep the public site's default appearance and published site styling untouched. Future acceptance: two fictional accounts plus a signed-out/public view, with a theme change visible only to the intended account and no shared-theme write. No migration, permissions change or runtime fix during this audit.

## Test Checklist

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–58](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test-checklist-global-helpers-v7-10-5-test.html#L1-L58) | Protected checklist page, fixed criteria, browser-local state and imports | Keep as a manual support aid; a tick is not verified production behaviour. |
| [59–68](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test-checklist-global-helpers-v7-10-5-test.html#L59-L68) | Labels, local checklist rendering and voluntary report download | Keep local notes and copy/export, not a production scan. |
| [69–75](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test-checklist-global-helpers-v7-10-5-test.html#L69-L75) | Input, navigation and boot | Preserve checks and errors without running any live request. |

## Tools

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–54](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-136-test.html#L1-L54) | Tools layout, route references, old aliases and shared helpers | Keep in protected support with current aliases maintained. |
| [55–67](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-136-test.html#L55-L67) | Local rating/runtime calculations and link parsing | Keep local planning helpers separate from runtime settings or payments. |
| [68–77](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-136-test.html#L68-L77) | Local link check, explicit route status fetches and media-link formatting | Label reachability and link formatting honestly. An output link does not prove playback or media publication. |
| [78–96](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-original-global-pass-v7-12-136-test.html#L78-L96) | Cast/metadata helpers, copy, counts and UI lifecycle | Keep local transformations and support copy; don't turn metadata snippets into published catalogue edits. |

## Health Check

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–48](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-global-helpers-v7-10-6-test.html#L1-L48) | Support shell, check targets and diagnostics state | Keep protected, not a daily viewer menu item. |
| [49–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-global-helpers-v7-10-6-test.html#L49-L62) | Status, shared setup and summary | Keep data provided in plain status terms before detailed output. |
| [63–71](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-global-helpers-v7-10-6-test.html#L63-L71) | Explicit route/file fetch checks, Supabase reads and combined action | Keep the live Supabase step separately labelled; do not run it during static audit. |
| [72–80](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/health-check-global-helpers-v7-10-6-test.html#L72-L80) | Diagnostics, voluntary download and startup wiring | Keep evidence visible only in its appropriate support scope. |

## Storage Prep

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–66](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-global-helpers-v7-10-8-test.html#L1-L66) | Protected storage prep layout, local history state, file and action controls | Treat selection/preview, history and upload as distinct. |
| [67–70](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-global-helpers-v7-10-8-test.html#L67-L70) | Config and session helpers, local image preview and bounded browser history | Keep local-only selection/preview distinct from real storage. |
| [71–72](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-global-helpers-v7-10-8-test.html#L71-L72) | Explicit asset upload and URL/check/reset tools | Keep upload clearly labelled; avoid implicit remote activity in previews. No storage accessed in this review. |
| [73–78](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/storage-prep-global-helpers-v7-10-8-test.html#L73-L78) | Diagnostics, navigation and event wiring | Keep protected feedback; no new storage action. |

## Backup / Safety

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–43](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-global-helpers-v7-10-9-test.html#L1-L43) | Support dashboard, tracked route/file targets, status and safety wording | Keep as safety evidence, not a restore route. |
| [44–51](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-global-helpers-v7-10-9-test.html#L44-L51) | Local safety/checklist text and shared display helpers | Keep instructions separate from proof of restore. |
| [52–55](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-global-helpers-v7-10-9-test.html#L52-L55) | Route/file fetch checks and plain report export | The download is a report, not a database or media backup. Preserve actual rollback procedures separately. |
| [56–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/backup-safety-global-helpers-v7-10-9-test.html#L56-L62) | Buttons and boot | No live probes or restoration during source audit. |

## Pricing Feature Shop

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–44](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plans-pricing-feature-shop-v7-11-3-test.html#L1-L44) | Preview shop layout and shared presentation dependencies | Keep an optional plan preview, not a billing or role-control screen. |
| [45–55](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plans-pricing-feature-shop-v7-11-3-test.html#L45-L55) | Local plan/add-on inputs and totals | Keep amounts as preview examples, not current prices or active entitlements. |
| [56–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plans-pricing-feature-shop-v7-11-3-test.html#L56-L62) | Plan cards and preview pack/copy | Keep honest preview-only wording and no payment flow. |
| [63–76](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plans-pricing-feature-shop-v7-11-3-test.html#L63-L76) | Interactions and startup | No checkout, payment or role changes. |

## Theme Studio current loader

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–47](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-theme-studio-controls-v7-8-9-test.html#L1-L47) | Status UI, pinned older theme and link canonicalisation | Retain separate theme routes and earlier source provenance. |
| [48–101](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-theme-studio-controls-v7-8-9-test.html#L48-L101) | Status and ordered replay, replacement helpers and auth readiness | Track loader and full implementation together. Do not run either during source review. |
| [102–153](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-theme-studio-controls-v7-8-9-test.html#L102-L153) | Preflight and patched markup handoff | Preserve guard and failure presentation; do not assume all mutations are local merely from loader wording. |
| [154–178](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-theme-studio-controls-v7-8-9-test.html#L154-L178) | Fetch/startup and errors | Keep fallback source and serving/version uncertainty explicit. |

## Accessibility / Comfort

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–45](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/accessibility-clean-machine-v7-12-44-test.html#L1-L45) | Accessibility settings layout, options, defaults and sources | Keep legible previews and real comfort controls, not Debug-only. |
| [46–57](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/accessibility-clean-machine-v7-12-44-test.html#L46-L57) | Local settings and theme reads, preview, save/reset and form restore | Keep preview and deliberate browser preference save/reset distinct from global theme publishing. |
| [58–65](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/accessibility-clean-machine-v7-12-44-test.html#L58-L65) | Helper statuses, event wiring and startup | Preserve accessibility/contrast and reading controls independently of the design upgrade. |

## Pinned full Theme Studio implementation

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–309](https://github.com/trevieisking/stream-bandit/blob/6cbba9425c5ad8540f9d3ca1d0feded7f0dd269d/web-builder-theme-studio-controls-v7-8-9-test.html#L1-L309) | Theme editor markup and source setup | Keep separate from personal accessibility and from creator page theme. |
| [310–346](https://github.com/trevieisking/stream-bandit/blob/6cbba9425c5ad8540f9d3ca1d0feded7f0dd269d/web-builder-theme-studio-controls-v7-8-9-test.html#L310-L346) | Status/escape and approved client setup | Keep connection and session behaviour outside design rewrites. |
| [347–448](https://github.com/trevieisking/stream-bandit/blob/6cbba9425c5ad8540f9d3ca1d0feded7f0dd269d/web-builder-theme-studio-controls-v7-8-9-test.html#L347-L448) | Build palette settings, field values and local preview/application | Retain the supported palette/visual choices and static preview. |
| [449–507](https://github.com/trevieisking/stream-bandit/blob/6cbba9425c5ad8540f9d3ca1d0feded7f0dd269d/web-builder-theme-studio-controls-v7-8-9-test.html#L449-L507) | Local save/read and fetch saved global theme | Keep local fallback distinguishable from what is saved remotely. |
| [508–548](https://github.com/trevieisking/stream-bandit/blob/6cbba9425c5ad8540f9d3ca1d0feded7f0dd269d/web-builder-theme-studio-controls-v7-8-9-test.html#L508-L548) | Explicit global theme save | This can update the shared application settings in addition to browser-local display. Keep scope and wording explicit; no live writes. |
| [549–797](https://github.com/trevieisking/stream-bandit/blob/6cbba9425c5ad8540f9d3ca1d0feded7f0dd269d/web-builder-theme-studio-controls-v7-8-9-test.html#L549-L797) | Helper/counts, stats, diagnostics, tabs, control wiring and boot | Keep helper consumers and intentional Save action; ordinary comfort preferences should not become a global theme update. |

**Next:** reconcile exact source review against the 68 previously checked route entries to isolate still-unreviewed current families, particularly public/help, creator and Owner-era tools. Then work through unlinked and historical variants based on their actual dependencies. No release until the source-audit freeze is explicitly cleared.
