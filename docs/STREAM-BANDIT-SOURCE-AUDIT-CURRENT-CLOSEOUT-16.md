# Stream Bandit source audit: current routes closeout pass 16

Source-only disposition for the last 12 earlier checked HTML routes and four linked implementation/dependency files. Current lookup uses [pinned main](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d); the earlier Preview implementation is pinned separately by its loader. No runtime, source scripts, live website, data, account, upload, scan, publication or repository separation changes.

**Checkpoint:** all **68 earlier route files** now have source-level disposition evidence (56 in [pass 15](STREAM-BANDIT-SOURCE-AUDIT-COVERAGE-15.md), 12 added here). This closes the current-route inventory only. Deployed behaviour, shared callers and the rest of the 609 tracked HTML paths and other runtime source remain part of the wider audit. Keep both live sites frozen.

**Key decisions:** Creator Submit creates a pending submission; approve-only and protected publish are different Admin choices. The old Builder Pages Manager contains real page save, restore and deletion controls, so it must not be treated as an inert fallback. Account-only Theme Studio and explicit site branding are separate controls. Manic project save/export and an actual published Records track are separate actions. Retain old dependencies and active links until every unresolved caller is accounted for.

## Creator Submit Video

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–238](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-79-test.html#L1-L238) | Creator submission page, media forms, imports and initial state | Keep Submit distinct from the Media catalogue and publishing. |
| [239–321](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-79-test.html#L239-L321) | Formatters/client, profile/channel selection, status and recent submissions | Keep account-scoped feedback and existing roles. |
| [322–402](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-79-test.html#L322-L402) | Read startup, poster preview and actual poster upload | Keep intentional storage actions separate from choosing an image. |
| [403–502](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/submit-video-clean-machine-v7-12-79-test.html#L403-L502) | Build and insert pending submission, feedback and wiring | Submission is not publication. Preserve explicit creator action and Admin review handoff. |

## Creator Rules

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–372](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-clean-machine-v7-12-82-test.html#L1-L372) | Rules, static creator/review instructions, support notes and imports | Keep reachable as creator guidance and applicable policy link; do not infer backend behaviour from explanatory text. |
| [373–500](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/rules-clean-machine-v7-12-82-test.html#L373-L500) | Shell, counts, tabs, rule/status display and startup | Keep context and accessible text; no controls should grant review rights. |

## Admin Review Queue

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–191](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L1-L191) | Review workspace layout, imports, pending/archived sections and state | Keep under authorized Admin Media review, not ordinary creator browsing. |
| [192–319](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L192-L319) | Media normalisation, client/profile and role/target helpers | Keep scoped readiness checks distinct from approving or placing. |
| [320–482](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L320-L482) | List/selection, review cards, counts and data load | Preserve exact chosen submission and catalogue context. |
| [483–578](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L483-L578) | Submission status writes, catalogue payload and item lookup | Keep separate contracts and stable identities. |
| [579–637](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L579-L637) | Approve + Publish workflow | Keep explicit protected catalogue write and subsequent status update; later test partial failure without modifying production. |
| [638–722](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L638-L722) | Approve-only, decline and archive workflows | These are separate existing actions; do not equate approval or archiving with publication or deletion. |
| [723–771](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/review-queue-clean-machine-v7-12-80-publish-test.html#L723-L771) | Shell and action bindings | Retain selection, admin roles and status feedback. |

## Brand Icons

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–45](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-brand-icons-promoted-v7-12-21-test.html#L1-L45) | Protected brand editor and preview/import state | Distinguish branding from account-only Theme Studio. |
| [46–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-brand-icons-promoted-v7-12-21-test.html#L46-L62) | Account checks, branding settings, current logo and local preview | Keep preview separate from applying a brand change. |
| [63–72](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-brand-icons-promoted-v7-12-21-test.html#L63-L72) | Explicit file upload, global branding save, URLs and wiring | Keep guarded scope and deliberate actions. No new whole-site branding action in the audit. |

## Brand Image Helper

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–89](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/brand-logo-helper-responsive-v7-12-20-test.html#L1-L89) | Brand preview helper layout/state and shell dependencies | Keep as protected diagnostic/visual support. |
| [90–102](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/brand-logo-helper-responsive-v7-12-20-test.html#L90-L102) | Logo source and display/height/fit controls | Keep staged presentation distinct from saving brand assets. |

## Favicon / App Icon Builder

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–42](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/favicon-app-icon-builder-v7-12-15-test.html#L1-L42) | Icon generator layout and dependencies | Keep as helper, not automatic app-brand publication. |
| [43–62](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/favicon-app-icon-builder-v7-12-15-test.html#L43-L62) | Browser canvas icon generation, file/global logo selection and local outputs | Keep export and preview separate from changing live site icons. |

## One Machine support

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–88](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-one-machine-v7-12-73-test.html#L1-L88) | Route-capability map, status copy and support-layout wiring | Keep as protected evidence and legacy reference, not verified authority. |
| [89–96](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-one-machine-v7-12-73-test.html#L89-L96) | Summaries, route cards, counts and manifest links | Keep helpful plain-language feedback with existing scoped links. |
| [97–109](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-one-machine-v7-12-73-test.html#L97-L109) | Explicit fetch diagnostics, ownership summary, copy and startup | No checks run; success cannot prove live access or write behaviour. |

## Final Shell Navigation support

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–102](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-global-helper-shell-v7-12-126-test.html#L1-L102) | Shell and route-support layout and targets | Keep compatibility links; normal users shouldn't see debug-only support. |
| [103–120](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-global-helper-shell-v7-12-126-test.html#L103-L120) | Counter/route diagnostic actions, menu state, copy and startup | Retain needed helper dependants. Do not use this as a second navigation shell or as release proof. |

## Legacy Pages Manager support

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–38](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-v7-12-111-test.html#L1-L38) | Layout, SDK, page state and support entry | Keep compatibility evidence separate from the canonical Pages Manager. |
| [39–52](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-v7-12-111-test.html#L39-L52) | Slug/route/selection, editor fields and render | Preserve intended handoffs and exact selected page. |
| [53–65](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-pages-manager-v7-12-111-test.html#L53-L65) | Reads, save, soft delete, restore, permanent delete and wiring | This fallback is not a read-only preview. Keep restore and deletion contracts separate; no data operations in the audit. |

## Legacy Published Preview support loader

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–45](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-shared-style-preview-v7-12-117-test.html#L1-L45) | Markup, pinned preview and old link map | Keep as an intentional compatibility route until callers are accounted for. |
| [46–84](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-shared-style-preview-v7-12-117-test.html#L46-L84) | Status, ordered replay and patch helpers | Audit pinned renderer separately; do not run the loader. |
| [85–127](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-shared-style-preview-v7-12-117-test.html#L85-L127) | Source matching, target mount and lifecycle | Do not infer launch or publication from the legacy page title or a URL. |

## Manic Records

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–26](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-records.html#L1-L26) | Public/owned presentation, composer, branding and Stream Bandit shell/SDK imports | Record dependencies for a separate Manic product. Avoid importing generic Stream Bandit catalogue or social storage by default. |
| [27–30](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-records.html#L27-L30) | App source: account and presence, view counts, list/filter/media, likes/comments, audio/cover/Mux uploads and publishing, reset and boot | Keep deliberate writes and existing visibility/download roles separate from playback. No music, user data or controls moved. |

## Manic Studio shell

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–23](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio.html#L1-L23) | Builder interface, sequencer, transport, tool overlays, project controls and style dependencies | Keep local instrument/project workflow and desktop/mobile layout. |
| [24–26](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio.html#L24-L26) | Shell integrations and linked runtime | Account for actual Studio code before any product extraction or route change. |

## Pinned legacy preview renderer

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–39](https://github.com/trevieisking/stream-bandit/blob/95a83107505a932dff03e85f9fb4451c3093be36/web-builder-shared-style-preview-v7-12-117-test.html#L1-L39) | Legacy layout and SDK/source setup | Retain exact serving baseline as support evidence. |
| [40–55](https://github.com/trevieisking/stream-bandit/blob/95a83107505a932dff03e85f9fb4451c3093be36/web-builder-shared-style-preview-v7-12-117-test.html#L40-L55) | Slug/links, builder block and source parsing, config and data read setup | Keep selected page and actual visibility scope; do not assume a page name is a publication gate. |
| [56–73](https://github.com/trevieisking/stream-bandit/blob/95a83107505a932dff03e85f9fb4451c3093be36/web-builder-shared-style-preview-v7-12-117-test.html#L56-L73) | Local rating, video/block rendering, page load, diagnostics and startup | Retain compatibility and local-only state until required callers are known. No live Preview accessed. |

## Manic Studio engine

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–57](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio-v3.js#L1-L57) | Instrument/preset setup, state and dependencies | Preserve existing artist project semantics; distinguish external instruments from authored data. |
| [58–71](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio-v3.js#L58-L71) | Tracker/arrangement rendering, editing, presets and patterns | Keep draft state, channel/step counts and sequencing choices. |
| [72–99](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio-v3.js#L72-L99) | Audio graph, sounds, caching, playback scheduling and stop/cleanup | Keep local audio features and existing lifecycle, not cloud publishing. |
| [100–108](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio-v3.js#L100-L108) | Instrument editing, sample handling, project serialisation/reopen and identity display | Preserve existing projects and compatible versions. Track the known custom-sample reopen gap separately. |
| [109–119](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio-v3.js#L109-L119) | Transport/record, arrangement, local save/load and export/publish handoff wiring | Don't equate recording/JSON export with upload or a public Records track. Verify explicit visibility later. |

## Manic Studio stylesheet

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–8](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-studio-v3.css#L1-L8) | Responsive audio production UI styling | Keep alongside the Studio shell and preserve compact controls; no change during audit. |

## Manic Track Controls

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [1–91](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-track-controls-v1.js#L1-L91) | Config, auth, role/display state, support styles and navigation | Keep cross-entry music permissions and local UI separate from the Stream Bandit shell. |
| [92–176](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-track-controls-v1.js#L92-L176) | Track/card bindings, control rendering, fetch helpers and layout lifecycle | Preserve visible affordances only where currently appropriate. |
| [177–273](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-track-controls-v1.js#L177-L273) | Download paths, track refresh/access and deletion service integration | Downloads and deletion are deliberate and distinct, not part of player boot. |
| [274–370](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-track-controls-v1.js#L274-L370) | Track editor, save and guarded delete | Retain ownership and separate metadata actions; do not run writes. |
| [371–509](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/manic-track-controls-v1.js#L371-L509) | Composer download/helper state, monitored status, delegated clicks and initialization | Track subscriber entry points and teardown before any independent Manic repository moves. |

**Next:** reconcile the broader inventory by feature family and exact dependencies, starting with unlinked Watch/Creator/Builder versions and the aliases still referenced by live source. Verify Chatternet plan evidence in its own lane. Never retire a version simply because it isn't on the current menu.
