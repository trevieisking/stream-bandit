# Web Builder menu audit: streaming pages and existing routes

9 December 2026. First follow-through from the [Stream Bandit menu walkthrough](STREAM-BANDIT-MENU-WALKTHROUGH.md).

Opened the Hub and its eleven canonical Web Builder routes in GitHub at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. All twelve sources were present. Desktop and Android real-use checks are outstanding. Do not change the live owner tools or run production writes to obtain a scan result.

The current owned preview already has a **single-video renderer** that can display Mux/HLS sources. Reuse the rendering pattern where appropriate rather than building another player. This source scan didn't establish an existing selectable channel/playlist page block or a confirmed public renderer. The first private prototype should use existing published-reference concepts with fixture data, not direct access to private rows or an owner-only preview route exposed as a public page.

| Existing route | Source title | Next manual check / task |
| --- | --- | --- |
| [web-builder-account-control-hub-v7-12-263-test.html](../web-builder-account-control-hub-v7-12-263-test.html) | Web Builder Account Control Hub V7.13.003 TEST | Start here; verify the Hub shows the intended owned draft and preserves page context. |
| [web-builder-pages-manager-owned-v7-12-256-test.html](../web-builder-pages-manager-owned-v7-12-256-test.html) | Web Builder Pages Manager V7.13.030 TEST | Open owned page and preview existing draft; use fixtures for creation or deletion checks. |
| [overlay-route-truth-machine-v7-12-66-test.html](../overlay-route-truth-machine-v7-12-66-test.html) | Web Builder Studio V7.13.021 TEST | Keep existing editor. Add streaming-page template in isolated preview first. |
| [web-builder-preview-owned-v7-12-257-test.html](../web-builder-preview-owned-v7-12-257-test.html) | Web Builder Full Preview V7.13.028 TEST | Existing video block renderer accepts Mux/HLS URLs; not proof of playlist blocks or public hosting. Keep this route owner-gated. |
| [web-builder-menu-builder-owned-v7-12-264-test.html](../web-builder-menu-builder-owned-v7-12-264-test.html) | Web Builder Page Menu Builder V7.12.300.40 TEST | Verify correct slug and page Menu controls; do not conflate with Header/Footer. |
| [web-builder-header-footer-code-v7-12-254-test.html](../web-builder-header-footer-code-v7-12-254-test.html) | Web Builder Header/Footer Builder V7.12.300.42 | Verify separate desktop/phone header-footer path; keep draft #593 independent. |
| [web-builder-form-designer-owned-v7-12-258-test.html](../web-builder-form-designer-owned-v7-12-258-test.html) | Web Builder Form Designer V7.12.300.53 Safe Loader | Safe loader, not complete form proof. In preview verify fields without submitting live. |
| [web-builder-form-inbox-owned-v7-12-258-test.html](../web-builder-form-inbox-owned-v7-12-258-test.html) | Web Builder Form Inbox V7.13.050 Safe Loader | Safe loader. Confirm owner-only handoff without reading real submissions. |
| [web-builder-assets-v7-12-252-test.html](../web-builder-assets-v7-12-252-test.html) | Web Builder Assets V7.12.299.9 TEST | Check media library presentation; no file upload, deletion or billing. |
| [web-builder-route-map-v7-12-252-test.html](../web-builder-route-map-v7-12-252-test.html) | Web Builder Planning Map V7.13.010 TEST | Use for mapping only; confirm live navigation independently. |
| [web-builder-control-map-v7-12-253-test.html](../web-builder-control-map-v7-12-253-test.html) | Web Builder Control Map V7.12.299.19 TEST | Read-only route evidence; not a deployment action. |
| [web-builder-pages-source-map-v7-12-255-test.html](../web-builder-pages-source-map-v7-12-255-test.html) | Web Builder Source Map V7.12.300.44 | Use for source tracing; do not expose an owner tool as public navigation. |

After the current-menu pass, put useful unlinked prototypes in a **Not on the live menu** tray in the master queue. For each, record whether it is a prototype, support route, prior finished tool, or verified candidate. Keep original links, code and media. Do not expose a hidden page until its owner, visibility, permission behavior, exact candidate checks, real use test and rollback are verified. A static file or green scanner result is not approval.
