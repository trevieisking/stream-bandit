# Stream Bandit source audit: Mux Manager and Studio media pass 10

Source-only audit of current main and pinned [draft #598](https://github.com/trevieisking/stream-bandit/pull/598). Seven files classified by purpose and complete source range. No Mux uploads, playback requests, record reads/writes, configuration/credentials access, API calls, tool execution or deployment.

**Keep three actions distinct:** saving a Mux asset in the manager's browser-local list is not publishing a catalogue row; publishing/linking a Media item is a protected operation; the Studio picker draft selects already eligible published items and does not establish a saved page or publication contract. Do not rewire the website-only plan to require the picker or treat preview playback as publishing.

## Current Mux Manager page

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–38](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L1-L38) | Current management markup, imports, action controls and UI state | Keep under protected Media, separate from viewer Watch and eligible creator picker. |
| [39–56](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L39-L56) | Config/client, signed-in profile, role/status and group-target lookups | Keep existing ownership and role restrictions. Load eligible display separately from mutating actions. |
| [57–72](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L57-L72) | Browser-local asset list, normalization, preview helpers, settings and target selection | Preserve local saved metadata/selection. A local asset card is not a published Stream Bandit catalogue entry. |
| [73–82](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L73-L82) | Quick and Studio selected files, upload creation/start/status, field output and local asset save | Distinguish external upload/process from saving a browser-local item. Keep deliberate controls, no operations on menu open. |
| [83–86](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L83-L86) | Poster preparation/upload and catalogue payload shaping | Preserve media preparation and settings separately from Editor display. Do not treat a selected file as uploaded. |
| [87–98](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L87-L98) | Find/recover movie ID, ensure catalogue row and attach to channel/playlist/collection | Keep catalogue identity, linkage permissions and duplicate handling. Do not automatically repair or change links in a source audit. |
| [99–111](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/mux-manager-global-helpers-v7-10-7-test.html#L99-L111) | Explicit publish/attach and repair operations, links, diagnostics and event wiring | Retain protected publishing and existing role separation. Preserve plain success/error states without presenting local save or Preview as Publish. |

## Existing Supabase Mux function

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–55](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase/functions/mux-create-direct-upload/index.ts#L1-L55) | Edge handler dependencies, configuration and upstream clients | Keep existing server configuration private; no credentials read, copied or used in this work. |
| [56–103](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase/functions/mux-create-direct-upload/index.ts#L56-L103) | Authentication and approved role/account checks | Preserve distinct policy for each operation and server-side authority; presentation is not an access check. |
| [104–172](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase/functions/mux-create-direct-upload/index.ts#L104-L172) | Mux result handling, playback metadata and upload creation | Keep upload creation an explicitly authorized Media operation, not a side effect of listing or Preview. |
| [173–215](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase/functions/mux-create-direct-upload/index.ts#L173-L215) | Upload status and playback information | Keep status/progress separate from new uploads and from catalogue linking. |
| [216–283](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase/functions/mux-create-direct-upload/index.ts#L216-L283) | Ownership and media/storage removal helpers | Preserve existing protected contracts; destructive operations are outside ordinary Editor selection and out of audit execution scope. |
| [284–363](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase/functions/mux-create-direct-upload/index.ts#L284-L363) | Existing track removal workflow and Edge action dispatch | Do not route generic Editor tray clicks to deletion or use this endpoint during the audit. Catalogue cleanup and Media editing stay independent. |

## Draft #598: owned published Mux reader

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–45](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-creator-library-readonly.mjs#L1-L45) | Input context, owned published catalogue query, result normalization and failure states | Keep role and site identity tied to reads; show only authorized existing published choices. |
| [46–64](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-creator-library-readonly.mjs#L46-L64) | Published list/recheck and explicit selection by ID | Track stable movie ID; do not let a visible list authorize future playback. |
| [65–97](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-creator-library-readonly.mjs#L65-L97) | Playback URL handling and fresh lookup for deliberate Play | Keep eligible source validation and explicit guarded Play. No asset upload, record write or publication. |

## Draft #598: Studio workbench

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–42](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-mux-workbench.mjs#L1-L42) | Imports, mount state and controls | Keep selector as an optional workspace interface, not another publication surface. |
| [43–82](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-mux-workbench.mjs#L43-L82) | Reset, scope refresh, picker mount and context-bound choice | Keep selected page state honest; invalid selection should clear, not move to another page. |
| [83–129](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-mux-workbench.mjs#L83-L129) | Clear, explicit Play and lifecycle/teardown | No network player merely on opening or selecting; allow deliberate eligible playback only. Clean up old preview on change. |

## Draft #598: picker UI

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–36](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-published-mux-picker.mjs#L1-L36) | Accessible picker, filters and statuses | Keep read-only candidate UI in Editor; no live replacement under freeze. |
| [37–59](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-published-mux-picker.mjs#L37-L59) | Gate snapshot, clear/loading state and last-request tracking | Preserve account/page transitions and rejection of stale results. |
| [60–105](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-published-mux-picker.mjs#L60-L105) | Display, select and recheck titles | Maintain visible choice, focus and error handling, not media publication. |
| [106–126](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-published-mux-picker.mjs#L106-L126) | Async catalogue loading and disposal | Keep loading or empty distinction and ignore stale completions after teardown. |

## Draft #598: in-memory video draft helper

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–29](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/web-builder-studio-video-draft.mjs#L1-L29) | Clone and render initial page, choose a fictional/manual block and reset | Preserve as fixture evidence only. Do not infer durable ownership/writes or that selected media is integrated into saved page. |

## Draft #598: Studio-wrapper integration

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–74](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/overlay-route-truth-machine-v7-12-66-test.html#L1-L74) | Builder markup, guard, frame, dynamic Studio and preview helpers | Compare with main wrapper separately; don't merge navigation/access boundaries. |
| [75–97](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/overlay-route-truth-machine-v7-12-66-test.html#L75-L97) | Optional Mux-workbench mount, selected page sync and teardown hooks | Preserve exact workspace context; avoid starting a player when merely loading the shell. |
| [98–102](https://github.com/trevieisking/stream-bandit/blob/32b91c4816be2f444581ede39fb1cb931110f0cf/overlay-route-truth-machine-v7-12-66-test.html#L98-L102) | Guarded bootstrap and final wiring | Keep full role and page protections. Later require a true Website-only flow that never initializes Mux or calls media services. |

**Next:** trace the remaining Builder Menu, Header/Footer, Forms and Assets surfaces and the source ownership of any shared settings. Keep Mux verification and any live/deployment changes on hold until the full source audit is complete.
