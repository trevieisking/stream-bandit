# Stream Bandit source audit: Studio ownership and Preview pass 08

Pinned to [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). Five source files classified by purpose and complete line range for this audit. No runtime code, preview form, production reads or writes, Mux assets, credentials, live links or deployments touched.

**Keep the account, selected page and preview audience linked.** Hub and Pages Manager resolve the workspace separately; the Editor wrapper selects a page and starts its dynamically loaded engine only through its existing workflow. Owned Preview reads account and page context inline. A prettier common header should not merge those decisions, make a local draft public or turn one site's preview into another's.

**Important distinction:** showing the private preview and submitting a form in it are not the same action. This source has functional preview submit handlers which can write uploads and form submissions. Keep those capabilities explicit, separate the read-only visual preview workflow, and leave any form testing to a later approved isolated environment. The Pages Manager status control and a Preview URL do not prove a standalone/public Publish workflow. Keep existing publication state and verify it separately before any redesign.

## Builder Hub

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–50](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-account-control-hub-v7-12-263-test.html#L1-L50) | Markup, Workspace navigation, shell and entry imports | Keep one workspace entry; preserve user flow and gate dependencies. |
| [51–77](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-account-control-hub-v7-12-263-test.html#L51-L77) | State setup, role and slug helpers, metadata, route links and projector bridge | Reuse visual conventions; preserve owner, workspace and active page separately. |
| [78–81](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-account-control-hub-v7-12-263-test.html#L78-L81) | Account and owned-page reads, starting page selection and status bucketing | Retain draft/published signals and the owned-page scope; do not use lookup fallback as role authorization. |
| [82–94](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-account-control-hub-v7-12-263-test.html#L82-L94) | Locked and allowed workspace rendering, tabs, links and boot | Keep direct links from intended workspace; simplify explanations without flattening sign-in or pending states. |

## Pages Manager

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–40](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L1-L40) | SDK and entry gate, page layout and edit/delete overlays | Keep page ordering and deliberate edit/delete handling under correct authority. |
| [41–65](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L41-L65) | Metadata, role parsing, display order, visibility, SEO, domain planning and route links | Keep separate page/card/layout state; planning fields are not proof of configured hosting. |
| [66–69](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L66-L69) | Account-scoped page list, personal local fallback and new draft | Distinguish an unsaved/local placeholder from a stored page and from a published page. |
| [70–75](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L70-L75) | Payload, per-page save, batch ordering and delete flows | Retain explicitly triggered mutations, warnings and error path. The editable status field is part of existing save metadata, not proof of an independent Publish workflow. The audit does not call these actions. |
| [76–85](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L76-L85) | Selection, move/order, filters, overlays, rows and selected preview | Keep page context and existing reorder intent; separate local selection from persistence. |
| [86–97](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-owned-v7-12-256-test.html#L86-L97) | Locked and allowed states, optional report and boot/projector | Keep access checks untouched and diagnostics separate from the normal design. |

## Studio wrapper

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–49](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/overlay-route-truth-machine-v7-12-66-test.html#L1-L49) | Layout, responsive frame, shell imports and dynamic component references | Keep editor host and device layouts; audit the dynamically loaded engine as a separate source file. |
| [50–52](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/overlay-route-truth-machine-v7-12-66-test.html#L50-L52) | Slug extraction, link building, account scope and workspace guard | Retain selected page identity and the current guard; no speculative routing or generic fallback replacing owned-page lookup. |
| [53–57](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/overlay-route-truth-machine-v7-12-66-test.html#L53-L57) | Dynamic loader, docked preview, slug synchronization, drawer/Inbox hooks, account context, device and diagnostic feedback | Consolidate only navigation and chrome where proven. Preserve Footer Inbox integration without inheriting authority. |
| [58–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/overlay-route-truth-machine-v7-12-66-test.html#L58-L62) | Boot/event wiring, guarded engine startup and blocked UI | Keep guard before engine/projector load. Track loaded engine and all relevant actions in a separate source pass. |

## Owned Preview

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–31](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L1-L31) | Document and device controls, Full Preview layout, constants and report state | Keep a separate privately routed preview; visible rendering does not make a page public. |
| [32–50](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L32-L50) | Slug and route inputs, client, account gate, owned page lookup and menu rows | Preserve exact owner/workspace + slug matching and test multi-site same-slug fixtures later. |
| [51–67](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L51-L67) | Shell/navigation from stored settings, sort, labels, parsed blocks and media metadata | Maintain header/footer/menu and block semantics; visual sameness does not imply shared storage. |
| [68–90](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L68-L90) | Hero, fields/choices, uploads UI, buttons, header/footer, form/card/video block rendering | Keep renderer behaviour; ordinary video block is not proof of an eligible Mux library or public renderer. |
| [91–92](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L91-L92) | Full renderer and projector-shell deduplication | Preserve one themed header and footer, block order and no duplicate navigation. |
| [93–96](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L93-L96) | Form-file handling, answer collection, explicit submit and handler binding | Document side effects: the submit path may upload files and create form submissions. Treat these controls as writes. Do not submit, upload or create fixture records in a live Preview during this audit. |
| [97–107](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html#L97-L107) | Responsive mode, metadata diagnostics, authorized boot and global projector handoff | Keep useful device controls and loading/errors; do not show raw account/payload diagnostics as ordinary UI. |

## Builder global projector

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–20](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-global-projector-v7-12-263.js#L1-L20) | Shell/branding setup, safe links, slug and logo selection | Preserve creator branding and routing; local UI projection is not proof of deployed publication. |
| [21–49](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-global-projector-v7-12-263.js#L21-L49) | Route map, rail/tabs, logo and favicon styling, search and drawer controls | Converge common widgets after mapping exact consumers and preserving top/body actions. |
| [50–60](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-global-projector-v7-12-263.js#L50-L60) | Authenticated shell data read and preview-shell rendering | Keep scope and shell deduplication; separate reading the shell from changing a page. |
| [61–67](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-global-projector-v7-12-263.js#L61-L67) | Local projected state, export API, event watchers and bootstrap | Retain browser-local state semantics and check caller/lifecycle before replacing components. |

**Next:** trace the actual [Editor engine](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116.js) separately (blocks, settings, local draft vs save, imports, publication-related callbacks), its Mux media handoff and the remaining Builder tools. Do not switch navigation, slots, permissions or publishing while source coverage remains open.
