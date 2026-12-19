# Stream Bandit source audit: Editor engine and generated wrapper pass 09

Read-only source at [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). The hosted Editor architecture has a wrapper, a runtime loader and an older engine. This pass covers the two engine files' ranges and identifies the boundaries of three related drafts. No runtime evaluation, credential access, real saves, publishing or deployment.

## Engine and loader disposition

| Pinned source | Responsibility | Disposition |
| --- | --- | --- |
| [V106 L1–32](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js#L1-L32) | Engine state, block types, document and form/inbox URLs, shared client | Keep exact selected page, current workspace and route-generation contract. Do not treat route links as authority. |
| [V106 L33–45](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js#L33-L45) | Block creation/defaults, safe serialisation, visual markup, media/embedded code rendering and styling | Preserve supported blocks and settings. Keep media/HTML rendering and saves separate; check output and asset references later with fictional fixtures. |
| [V106 L46–60](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js#L46-L60) | Mount/preview, order and editing, per-type fields, link routes, drag/move/duplicate and starter template | Keep each deliberate edit operation, block identity, author-entered values and selected device/page. Assess distinct draft and public output paths. |
| [V106 L61–66](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-106.js#L61-L66) | Load/save, controls and boot | Keep the engine as rollback baseline; the effective mounted save and links can be replaced by the later loader. Do not audit only the historical handler. |
| [V116 L1–26](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116.js#L1-L26) | Loader setup, status, chrome, source URL and patch stage | Pin loader and underlying engine together; source filename/version alone doesn't prove successful mounting of intended handlers. |
| [V116 L27–41](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116.js#L27-L41) | Literal text transforms, same-window links, title badge, notifications and page selectors | Preserve navigation and selected page context. A version badge is not evidence that the intended shortcuts are wired. |
| [V116 L42–47](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116.js#L42-L47) | Save + Publish transform, existing page-settings merge, save and verification | Record an evidence gap: status text verifies matching block count, not exact text, settings, block order or media reference. This is not evidence that any real data was lost. Do not present Save + Publish as a draft save. |
| [V116 L48–86](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-live-studio-v7-12-116.js#L48-L86) | Toolbar/button rewiring and engine fetch, patch and mount lifecycle | Preserve failure status and existing mount guard. Don't infer that all patches applied just because the wrapper mounted. |

## Verified static checkpoint

The version constant, version dataset, link builder, wire function, Load/Save button binding and old Save function each had **one literal match** in pinned V106 when tested against V116's replacement anchors. That is a baseline only; it does not prove the generated result of a combined draft. No engine code was evaluated.

- [#599](https://github.com/trevieisking/stream-bandit/pull/599) `fdfc6d6e6895f66c7a78190a521cc2ad84c9d0cb` touches the loader. Verify the exact generated result with a chosen page and all actual shortcut handlers, not the mount banner.
- [#598](https://github.com/trevieisking/stream-bandit/pull/598) `32b91c4816be2f444581ede39fb1cb931110f0cf` adds the read-only Mux library to the Studio wrapper via separate picker modules. Verify eligible titles by stable ID once isolation is approved. No playback merely on listing or selecting; explicit Play only.
- [#600](https://github.com/trevieisking/stream-bandit/pull/600) `86314ecd028ff2c6cb876ee3dc9b53fb490ed367` contains separate draft/publish workflow and session fixture modules, not proof of an integrated live draft path. Use two same-length fictional revisions with different text, order, settings and video reference. Assert exact saved data and exact private Preview while the old published snapshot stays unchanged. A count-only comparison must not pass.
- Website-only mode stays in this Editor. Later demonstrate text, menus and static assets without initialization of Mux or fetching a media catalogue; separately test the video-enabled flow and deliberate Play. Keep public publishing, external media actions and form submission outside this rehearsal.

**Next:** audit the actual Mux Manager and eligible picker source roles, upload/storage/placement, and the remaining Builder control routes before considering any repro or runtime work.

