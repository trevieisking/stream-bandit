# Stream Bandit source audit: Watch catalogue pass 01

Read-only examination at [pinned main](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). This is code-disposition evidence linked from the master plan, not a rebuild or a release. The source below was read directly. Ranges assign responsibilities to the complete four page files; imported helpers and runtime authority are still separate work. **Nothing was removed or deployed.**

**Important finding:** Home asks for the latest 15, Library 250, Global Search 500 and Details loads up to 300 before it chooses a matching title. A Search result outside the Details window can therefore be a candidate mismatch; this is a source-based risk, not a recreated production problem. Keep the result and title-resolution contracts separate and test it with synthetic data in a later approved phase. Current visibility filters differ in their presentation; do not mistake them for permission verification or try accessing restricted assets.

## Home

| Source | Responsibility | Disposition |
| --- | --- | --- |
| [1–11](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L1-L11) | Document metadata, SDK and initial shell | Keep metadata and approved SDK; presentation will remain owned by Watch. |
| [12–24](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L12-L24) | Styles and DOM: hero, controls, status and recent shelf | Move to Watch layout, preserving readable text, loader/empty/error regions and keyboard entry. |
| [25–32](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L25-L32) | Eight shared shell, gate, theme, footer and save/fallback imports | Hold each behaviour; converge only the presentation wrappers. Trace globals and initialization order independently. |
| [33–41](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L33-L41) | Version, routes, HTML escaping, genre-array normalization, artwork/playback metadata, config | Reuse safe card data normalization when contract matches; keep the established client config and canonical title routes. |
| [42–45](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L42-L45) | Save setup, button state/refresh and per-card feedback | Reuse existing saves adapter with separate kinds; don't reset account or local state on navigation. |
| [46](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L46-L46) | Recent video card actions | Reuse Watch cards from eligible catalogue; retain direct Details/Play and selected video identity. |
| [47](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L47-L47) | Recent catalogue load using REST, maximum 15 | Keep as newest shelf only. Reconcile its actual eligibility against other readers before convergence; source inspection does not prove publication authority. |
| [48](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L48-L48) | Save mutation handler | Keep its existing user-controlled action and feedback; no write from merely opening Watch. |
| [49–54](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/home-global-helpers-v7-4-4-test.html#L49-L54) | Gate, shell helpers, menu, reload, Back, click delegation and startup | Keep current access; move menu presentation into tray only after all callers and fallback navigation are proven. |

## Library

| Source | Responsibility | Disposition |
| --- | --- | --- |
| [1–24](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L1-L24) | Document, SDK, styles and viewer collection layout | Make Browse a Watch workspace without removing its linkable old route; retain controls and states. |
| [25–32](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L25-L32) | Eight shared scripts | Keep existing account gate, theme, fallback and saves; audit shared initialization separately. |
| [33–48](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L33-L48) | Config, detail target, normalized artwork/year/description, source compatibility | Reuse card display fields; preserve session-stored detail target and stable IDs. Keep details compatibility until verified. |
| [49–53](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L49-L53) | Save adapter, per-card status and card links | Converge with Home's presentation, not its query. Preserve local/remote save adapter and user actions. |
| [54](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L54-L54) | Local title/genre/sort filtering and rendering | Keep the Browse controls and match/sort contract. |
| [55](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L55-L55) | Viewer catalogue loader, maximum 250 and local status filtering | Keep separate from owner library/Mux; compare reader contracts and preserve published eligibility. |
| [56–63](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/library-global-helpers-v7-4-8-test.html#L56-L63) | Save action, helper refresh, reload, inputs, Back and startup | Keep exact role, state and behaviour; no writes on load. Verify normal history and fresh-tab fallback individually. |

## Global Search

| Source | Responsibility | Disposition |
| --- | --- | --- |
| [1–69](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L1-L69) | Document/SDK and styles | Move visual vocabulary to Watch with accessible chips, search control and grid. |
| [70–157](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L70-L157) | Search form, scopes, result/stats/status and support UI markup | Retain useful controls and accessible statuses; scope any diagnostics out of main viewer navigation. |
| [158–168](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L158-L168) | Shared shell, gates, theme, footer, saves, fallback, settings and logo | Retain order and existing role checks; reconcile stylesheet and shell ownership before touching imports. |
| [169–216](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L169-L216) | State and static page/policy indices | Separate ordinary results from role-limited destinations; audit each static result and keep legitimate policy deep links. |
| [217–237](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L217-L237) | Escaping, normalization, display/source types, config and client | Reuse presentation normalization; keep authority separate. Treat publicRow as presentation filtering only, not proof of permitted records. |
| [238–259](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L238-L259) | Movie/genre/channel/playlist/page/policy item builders | Keep all current result families when eligible; do not lose policy, channels or playlists by replacing search with the newest 15. |
| [260–292](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L260-L292) | Token matching, scoring, scope and sort | Keep existing relevance and filters as baseline; don't narrow queries when restyling. |
| [293–323](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L293-L323) | Card/movie renderers, type counts, chips and result/status display | Move common cards into Watch where semantics match; keep scope, count, no-results and feedback. |
| [324–339](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L324-L339) | Optional sources and saved-state refresh | Keep optional load failures non-fatal while showing accurate states; retain save integration. |
| [340–360](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L340-L360) | Catalogue query capped at 500, optional lists and render | Keep broader search separate from newest shelf; source mapping is not proof of completeness or server visibility. |
| [361–415](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-search-global-helpers-v7-4-9-test.html#L361-L415) | Shell/gates, URL query prefill, Enter/filters/Back, delegated save actions and startup | Keep shareable search intent, keyboard behaviour, saves and Back fallback; validate a recent and older authorised title. |

## Details

| Source | Responsibility | Disposition |
| --- | --- | --- |
| [1–31](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L1-L31) | Document/SDK, styles, hero/status/actions and detail tabs | Keep dedicated linkable result, empty/error state and full signed-in metadata presentation. |
| [32–39](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L32-L39) | Eight shared imports | Retain auth, theme and saves integration; compare exact export/init contracts. |
| [40–61](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L40-L61) | Routes, config and meta helpers: URL parameters, slugs, genre, cover, duration and cast | Reuse non-authority formatting. Preserve supported legacy metadata shapes and the actual title identity. |
| [62–68](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L62-L68) | Save buttons, statuses and playback link building | Keep existing save types and expected title target; review safe playback link and source policy as a separate contract. |
| [69–72](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L69-L72) | Related-card, target resolution, match selection and paint | Retain ID-first title selection, documented legacy fallbacks and related titles. Test stale session hint and correct title without probing private data. |
| [73](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L73-L73) | Details candidate load (maximum 300), local filtering and empty/error | Hold until exact-title lookup and access semantics can be proven. A title appearing in the larger Search window does not prove Details can resolve it; verify this safely with fixtures before change. |
| [74–79](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/details-clean-machine-v7-12-38-test.html#L74-L79) | Gate/helper setup, Back, tabs, save click dispatch and startup | Keep role, focus, fallback, action delivery and lifecycle; verify Search → correct Details → Player → Back. |

## Next source slices to resolve

1. Player 1 and Player 2: import/event wiring, single-title resolver, source policy, queue keys, keyboard/playback controls, progress and errors.
2. Saved flows: all Watchlist/Favourites/Likes/Continue/History pages and shared adapter. Locate actual read/write and account/local fallback contracts; retain supported payloads and callers.
3. Shared Home/Library/Search/Details imports, then playlists/channels and linkable discovery. Check active header/footer consumers including Builder and private routes without changing user or permission state. No runtime fixes during the audit.
