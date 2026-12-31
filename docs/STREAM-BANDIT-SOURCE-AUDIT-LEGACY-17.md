# Stream Bandit source audit: legacy route references and shell bridge pass 17

Static audit on `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. A local source-only scan covered 770 Stream Bandit HTML, script and stylesheet files in the selected scope, excluding separate Code Labs/TCG, Supabase, backups and secret-bearing paths. Relative static HTML tag targets were distinguished from other quoted filename mentions resolved to tracked source. No browsing of old routes, app code execution, data, runtime edits or deployment.

**Result:** the 68 earlier route files contain static evidence referencing **12 additional HTML files** outside the initial set (2 direct tag targets, 10 literal-only mentions). See the [reference index](STREAM-BANDIT-SOURCE-AUDIT-LEGACY-LINKS.tsv). A literal mention may be a diagnostic note or replacement anchor, not an active link. The scan does not identify all dynamic links, off-site bookmarks, DB-backed pages or serving rules, so 12 is a verified first queue, not the size of the remaining audit.

- **Two concrete dependencies:** the [Account Settings loader](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/profile-settings-live-ready-v7-12-90-test.html#L22-L32) has an older-source fallback button and uses that file as its implementation; [the current Library Editor](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-home-header-form-fix-v7-12-34-test.html#L24-L26) explicitly links to an older Media Editor. Keep those referenced files; source-level evidence is stronger than assuming the menu has the only route.
- The shared Shell and Theme Projector have references from 53 and 51 of the earlier routes respectively in this snapshot. **The Theme Projector also preserves Details links and selected video context and loads some non-theme helpers.** An account theme change or visual overhaul must not remove those responsibilities. The registry's aliases describe expected path handling, not proven server redirects.

## Shared Shell Bridge

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–180](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-shell-v6-24.js#L1-L180) | Config structure, current route maps, legacy aliases and state | Keep versioned paths and separate owner/Builder paths; do not copy configuration values into the audit. |
| [181–211](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-shell-v6-24.js#L181-L211) | Resolve page parameter, legacy aliases and fixed URL | Preserve page identity and query context during any visual/navigation redesign. |
| [212–253](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-shell-v6-24.js#L212-L253) | Helper loading, favicon and legacy shell handling | Keep dependencies until all necessary callers and fallback paths are verified. |
| [254–295](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-shell-v6-24.js#L254-L295) | Rewrite recognised route links and expose compatibility state | Treat link replacement as routing behavior, not an access decision. |
| [296–383](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-shell-v6-24.js#L296-L383) | Foundation initialization, refresh, status and lifecycle | Keep previously supported shared calls; replace only after isolated regression evidence. |

## Unified Route Registry

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–71](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-registry-v7-13-001.js#L1-L71) | Route families, shell/role metadata, declared reads/writes and target list | Keep as route intent/reference, not proof of effective roles or live serving. |
| [72–93](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-registry-v7-13-001.js#L72-L93) | Legacy aliases and filename handling | Preserve compatibility. Do not infer a live redirect just from registration. |
| [94–112](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-registry-v7-13-001.js#L94-L112) | Canonical source/path lookup and route group projections | Keep source cross-reference separate from deployment config. |
| [113–146](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-route-registry-v7-13-001.js#L113-L146) | Current route, protected/workspace classifications and exported registry | Retain separate protection semantics and source evidence for legacy links. |

## Theme Projector

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–58](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L1-L58) | Browser-local theme reads and compatibility normalization | Preserve account-specific appearance requirement and ordinary defaults. |
| [59–120](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L59-L120) | Apply/refresh local styles and explicit local save-and-apply | Keep local styling separate from any shared setting write in Theme Studio, as Trev clarified. |
| [121–177](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L121-L177) | Dynamic favicon and Manic helper integrations | Do not move or drop these assets by assuming the projector is CSS only. |
| [178–288](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L178-L288) | Details-link detection, stable title identity, browser session target and link rewrite | Keep title IDs and valid Back/Details behaviour. This is routing inside a theme helper, not a styling control. |
| [289–373](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-theme-projector-v7-12-156.js#L289-L373) | Link scanning and click handling, dynamic observers and bootstrap | Preserve relevant setup once, scoped event handling, and failure behaviour before any later extraction. |

## Older Media Editor linked from the current editor

| Exact source | Responsibility | Disposition |
| --- | --- | --- |
| [1–128](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-editor-clean-nav-v7-12-277-test.html#L1-L128) | Page layout, media/edit controls, shared shell and route access imports | Keep older linked action surface until comparison and caller proof; do not redirect it by guesswork. |
| [129–198](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-editor-clean-nav-v7-12-277-test.html#L129-L198) | Runtime state, media/config helpers and protected role checks | Keep existing owner/Admin restrictions and distinct Viewer Library. |
| [199–209](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-editor-clean-nav-v7-12-277-test.html#L199-L209) | Catalogue filter, selected item and edit modal | Preserve explicit author choice and displayed state. |
| [210–215](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-editor-clean-nav-v7-12-277-test.html#L210-L215) | Save, poster upload, delete confirmation and filtered queue preview | These can write or change activity; retain separate action and safety boundaries. No live use during audit. |
| [216–224](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-library-editor-clean-nav-v7-12-277-test.html#L216-L224) | Catalogue read, shell and startup | Record relation to the other editor; choose a canonical destination only after verified parity. |

**Next:** classify the 10 literal-only older versions by real role (alias, loader, fallback, diagnostic or actual route), then track older variants not directly mentioned by the current set. No cleanup, redirect, archive or live change during this phase.
