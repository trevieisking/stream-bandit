# Stream Bandit source audit: legacy handoffs and restore paths pass 18

Source-only at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d` plus a separately fetched Collections snapshot pinned by the restore page. All ten literal-only route references from [pass 17](STREAM-BANDIT-SOURCE-AUDIT-LEGACY-17.md) now have source dispositions; the eleventh file is the pinned dependency. Nothing evaluated, viewed live, written to apps, migrated, deleted or deployed.

**Finding:** these older filenames do not all mean old copies of the same feature. Some forward (Player 2, Collections and Search); some load and patch a working source (Tools and Collections restore); one named “Collections” is actually a Builder Preview test slot. Keep each as alias, support, restore or separate historical behavior according to its contents. A literal source reference is not proof that it serves production or can be removed.

## Older Studio URL

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–16](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116-test.html#L1-L16) | Legacy fallback shell and links | Keep the established old entrance. |
| [17–33](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116-test.html#L17-L33) | Forward to Builder Hub with request context | This is not the Studio engine; preserve original link compatibility. |

## Studio handoff

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–118](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-studio-v7-12-252-test.html#L1-L118) | Handoff shell and fallback navigation | Keep documented compatibility link. |
| [119–196](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-studio-v7-12-252-test.html#L119-L196) | Resolve selected page and pass it to guarded Studio | Distinct from the generic Hub redirect; do not replace exact page handoff blindly. |

## Old Tools URL

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–23](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-global-helpers-v7-10-1-test.html#L1-L23) | Canonical Tools source and compatible loading placeholder | Keep for older links until equivalence is verified. |
| [24–42](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-global-helpers-v7-10-1-test.html#L24-L42) | Avatar display, account lookup and refresh injector | Keep profile display and roles separate; audit transfer to common shell before removing its existing responsibilities. |
| [43–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/tools-page-global-helpers-v7-10-1-test.html#L43-L62) | Rewrite fetched markup and mount canonical Tools with old URL behaviour | This is a loader plus renderer patch, not another toolset. Do not currently execute it. |

## Old Player 2 route

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–17](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-progress-helper-v6-78-9-4-test.html#L1-L17) | Forwarder layout, status and fallback anchor | Keep compatibility for older queue anchors. |
| [18–30](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-2-progress-helper-v6-78-9-4-test.html#L18-L30) | Forward to current Player 2 with search and hash | Retain queue context and current navigation; do not treat old path as another player. |

## Route Pointer

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–2](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-pointer-machine-v7-12-36-test.html#L1-L2) | Compact compatibility link to Builder Assets | Keep redirect/fallback and requested page context. Do not rebuild it as an Editor or Assets page. |

## Old full registry

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–39](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-4-full-test.html#L1-L39) | Protected support layout, older route groups and helper imports | Retain historical evidence and useful support links, not current authority. |
| [40–51](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/all-pages-version-registry-v7-1-4-full-test.html#L40-L51) | Render/copy, global controls, search link and startup | Do not promote an older catalogue just because Tools still names it. |

## Collections -48

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–17](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-48-test.html#L1-L17) | Forwarder layout and fallback anchor | Keep old Collections bookmarks. |
| [18–30](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-48-test.html#L18-L30) | Forward to Collections -51 with search and hash | Keep selected context; this version is not a separate Collections feature screen. |

## Collections -50

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–15](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-50-test.html#L1-L15) | Compatibility restore shell and stub function names | Do not mistake stubs for the full active implementation. |
| [16–25](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-clean-machine-v7-12-50-test.html#L16-L25) | Fetch the prior pinned same-path Collections snapshot and mount it | Track the backed-up implementation separately before any archival or consolidation. Don't run it during audit. |

## Original Global Search URL

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–1](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-v5-90-test.html#L1-L1) | Compatibility redirect to current search | Keep as a known old search link; verify query continuity later before claiming parity. |

## Collections-named test slot

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–40](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-header-shell-v7-12-180-test.html#L1-L40) | Published Preview-era markup, shared imports, routes and state | Filename is misleading; keep this under legacy Builder Preview, not Collections. |
| [41–74](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-header-shell-v7-12-180-test.html#L41-L74) | Page lookup, renderer, media/forms display, local rating controls and startup | Track alternate rendering and visibility contract separately; no movement, no assuming older preview is safely public. |
| [75–75](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/collections-header-shell-v7-12-180-test.html#L75-L75) | Document close | Preserve source and caller evidence. |

## Pinned Collections -50 implementation

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–36](https://github.com/trevieisking/stream-bandit/blob/2926e09b6ded1b47692c438cdaebac60a2195aa5/collections-clean-machine-v7-12-50-test.html#L1-L36) | Actual Collections UI, data/shell configuration and state | Keep snapshot as protected rollback/reference evidence. |
| [37–62](https://github.com/trevieisking/stream-bandit/blob/2926e09b6ded1b47692c438cdaebac60a2195aa5/collections-clean-machine-v7-12-50-test.html#L37-L62) | Catalogue/linking, source normalization and scoped access helpers | Keep Collection ownership and row identity independent from the wrapper. |
| [63–67](https://github.com/trevieisking/stream-bandit/blob/2926e09b6ded1b47692c438cdaebac60a2195aa5/collections-clean-machine-v7-12-50-test.html#L63-L67) | Poster upload, create/save, form and overlay actions | Retain deliberate write semantics; no upload or writes run. |
| [68–77](https://github.com/trevieisking/stream-bandit/blob/2926e09b6ded1b47692c438cdaebac60a2195aa5/collections-clean-machine-v7-12-50-test.html#L68-L77) | List, cards, group content, manage and preview presentation | Keep supported settings and card sort/selection relationships. |
| [78–92](https://github.com/trevieisking/stream-bandit/blob/2926e09b6ded1b47692c438cdaebac60a2195aa5/collections-clean-machine-v7-12-50-test.html#L78-L92) | Attach/detach, removal, queue handoff, account scope and startup | Preserve grouped video rules and restore compatibility rather than dropping this version unseen. |

**Next:** classify the remaining old/unlinked versions by family, without assuming they are inactive. Read shared alias rules, loader dependencies and useful historical behavior before planning removal or redirect consolidation. The main visual direction remains in the master plan; these findings are documentation only.
