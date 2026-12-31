# Stream Bandit and Chatternet: evidence index and upkeep

9 December 2026. Use this from the [master delivery plan](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md). This is an index, not a competing work queue.

## What has been checked

- Opened 42 root Markdown records matching manifest, audit, roadmap, master plan/checklist/ledger or current Supabase ledger at [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d). The [product boundary inventory](STREAM-BANDIT-PRODUCT-BOUNDARIES.md) maps 72 registry entries. These are baseline slices, not an audit of every nested/historical record or live user flow.
- Use the Web Builder manifest stored as `V7-12-252`: its internal revision is V7.13.058, and it supersedes the V7.12.251 route guidance for normal user links. Keep the older file for compatibility and history.
- The app manifest describes the V7.13.101 checkpoint; the same GitHub tree's actual `index.html` identifies itself as V7.13.108. Treat the manifest as a checkpoint, not proof of the current launcher or live deployment. The actual Home remains a distinct route. Update route disputes only after exact current source and a relevant preview agree.
- For TCG, prefer the V2.4.45 progress/checklist/ledger set to older similarly named copies; the published build and the exact draft still need their own evidence. Keep future-element audits as research, not release instructions.

## 10 December: reusable tools outside the core navigation

Source-only inventory from [main `cbbcf173`](https://github.com/trevieisking/stream-bandit/tree/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d): the recursive tree contains 1,985 entries, including directories and older copies. This was a targeted source pass, not a production or full-file audit of every entry.

| Find | Best next use |
| --- | --- |
| [Manic Studio sample loading and project save](../manic-studio-v3.js) | Per-instrument sample import already exists. The project export and local save use the same project object, which does not include the separately loaded sample buffers. First preview a recorded instrument through the existing loader, then test reload and export/import. Use stable IDs for any bundled optional sounds and explicitly handle missing personal samples; do not silently change an old beat or upload a personal recording. |
| [Manic DJ](../manic-dj.html) | Existing two-deck interface with waveforms, cue points, crossfader and mix recording. Test a mix privately with two owned clips before routing it anywhere. Don't treat the UI as verified playback or publication. |
| [Favicon and App Icon Builder](../favicon-app-icon-builder-v7-12-15-test.html) | Existing preview-only controls show a logo at 16, 32, 180, 192 and 512 px with fit and background options. Reuse the preview idea in Web Builder brand settings after checking the correct owned route; don't change live logos or require a new upload. |

**First pick:** reuse Manic Studio's sample loader rather than replacing the sequencer. Keep the other finds in their respective product queues and leave live navigation unchanged.

## Exact candidate evidence (snapshot, not permission to merge)

| Draft | Checked head | GitHub Actions / commit statuses | Still required |
| --- | --- | --- | --- |
| [#591](https://github.com/trevieisking/stream-bandit/pull/591) | `dfc25629a8f474336bf52baeaa795f2fe351f04b` | [TCG Card Pass 2 Validation](https://github.com/trevieisking/stream-bandit/actions/runs/37002339444): success / 0 commit statuses | Real signed-in two-device match and server/runtime parity. |
| [#592](https://github.com/trevieisking/stream-bandit/pull/592) | `5ac8d84640ffb903fb2db66c209ec56e874e24eb` | [Code Labs V50 Functional Smoke](https://github.com/trevieisking/stream-bandit/actions/runs/46295358935): success / 0 commit statuses | Signed-in smoke run through the actual Code Labs entry points. |
| [#593](https://github.com/trevieisking/stream-bandit/pull/593) | `61adfde2f658ce80bac4bba6e96efa299d6dc821` | None found / 0 commit statuses | Exact-head checks and signed-in Web Builder Hub click-through. |
| [#594](https://github.com/trevieisking/stream-bandit/pull/594) | `47b9d2f2159f23c28f76924a7046e3495f383c57` | None found / 0 commit statuses | Exact-head checks and signed-in phone/desktop playback and fallback. |
| [#595](https://github.com/trevieisking/stream-bandit/pull/595) | `5b9bc73d98ef3495aacf61833325ac23e82dd6da` | None found / 0 commit statuses | Documentation candidate only; no runtime change or live deployment. |

None of these runtime candidates was promoted in this review. A successful workflow is not a substitute for the real tests above. A missing check stays unknown; old test results don't carry to changed source. The docs PR head in the table is the snapshot before adding this index.


### 9 December follow-on candidate check

All five exact heads below are open drafts, not merged. GitHub returned zero workflow runs and zero commit statuses for each at this check. Fixture notes identify what was tested; they do not transfer acceptance across commits.

| Candidate | Checked head | Next evidence |
| --- | --- | --- |
| [#596](https://github.com/trevieisking/stream-bandit/pull/596) | `168959745776b8874857137a21f23045054df680` | Whole-image gallery fit on signed-in phone and desktop; no ownership or access changes. |
| [#597](https://github.com/trevieisking/stream-bandit/pull/597) | `ef50e4e9c9403adec5b10a562093d2ee0894aa34` | Verify the Mux Manager palette, tabs and dialogs on the normal authorised admin route, without uploading or deleting anything. |
| [#598](https://github.com/trevieisking/stream-bandit/pull/598) | `dc56a6280e8644de670a752ae1e89bcd86fb602b` | Verify owner-bound published-title browsing and real playback; separate account and signed-out views must not expose the catalogue. |
| [#599](https://github.com/trevieisking/stream-bandit/pull/599) | `fdfc6d6e6895f66c7a78190a521cc2ad84c9d0cb` | Verify all three Studio shortcuts preserve the selected page in the current signed-in candidate. |
| [#600](https://github.com/trevieisking/stream-bandit/pull/600) | `86314ecd028ff2c6cb876ee3dc9b53fb490ed367` | Prove a private revision store, cross-account boundaries, reload and deliberate publish in an approved isolated environment before live wiring. |

## Standing upkeep

1. Start at the master plan and current manifests. Walk the registered live/candidate routes by product, then check related audits, changelogs, code and runtime evidence. Mark each source current, historical, held or unresolved. Keep sources and user data in place; when two documents conflict, link both and log what would settle it. Review nested and unindexed records in bounded follow-up passes rather than claiming the whole repo is verified.
2. Keep one master queue, with separate draft PRs by product and risk. A verified correction can ship independently of unrelated unfinished work or optional assets. Record the exact changed scope, review, checks, desktop/phone result when relevant, deployment identity and rollback target.
3. Use the Atlas release rhythm: research, stage, verify, then safely promote only when the exact candidate meets the repo's gates. Keep no evidence as HOLD, not pass. Preserve working URLs, accounts, saved state, media and access rules. Separate authority still applies to billing, permission/schema changes and moving user data.
4. Send Trev a direct link when there's a useful draft, preview, release, confirmed finding or decision needed. Say which it is and what changed. Do not report stale greens, silence or a documentation edit as a new live result.

## Catalog of reviewed records

| Record | How to use it |
| --- | --- |
| [Stream Bandit Active Route / Shell Audit V7.12.231](../ACTIVE-PAGE-ROUTE-SHELL-AUDIT-V7-12-231.md) | Historical or bounded reference; do not queue automatically |
| [Stream Bandit Clickable Child Route Audit V7.12.62](../CHECKPOINT-CLICKABLE-CHILD-AUDIT-ROUTES-V7-12-62.md) | Historical or bounded reference; do not queue automatically |
| [Stream Bandit Current App Manifest V7.13.101](../CURRENT-APP-MANIFEST-V7-12-180.md) | Current plan or manifest; cross-check live routes |
| [Stream Bandit Plan 4 Menu Upgrade Audit Checklist](../PLAN4_MENU_UPGRADE_AUDIT_CHECKLIST.md) | Historical or bounded reference; do not queue automatically |
| [Stream Bandit Protected Menu Overlay Manifest V7.12.46](../PROTECTED-MENU-OVERLAY-MANIFEST-V7-12-46.md) | Historical or bounded reference; do not queue automatically |
| [Stream Bandit Long-Term Roadmap](../STREAM-BANDIT-LONG-TERM-ROADMAP.md) | Historical or bounded reference; do not queue automatically |
| [Stream Bandit Master Must-Follow Plan V7.13.101](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md) | Current plan or manifest; cross-check live routes |
| [Stream Bandit Master Audit Sheet V7.13.058](../STREAM-BANDIT-PHASE-1-MASTER-AUDIT-SHEET-V7-13-019.md) | Route-family audit; not deployment evidence |
| [Stream Bandit Supabase Ledger](../STREAM-BANDIT-SUPABASE-LEDGER.md) | Backend inventory; confirm mutable facts against current metadata |
| [Web Builder Manifest V7.12.251](../WEB-BUILDER-MANIFEST-V7-12-251.md) | Historical or bounded reference; do not queue automatically |
| [Web Builder Manifest V7.13.058](../WEB-BUILDER-MANIFEST-V7-12-252.md) | Current plan or manifest; cross-check live routes |
| [Stream Bandit TCG — Future Fairy Element — Current-Rules Design Audit](../tcg-future-fairy-audit.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Future Underworld Element — Current-Rules Design Audit](../tcg-future-underworld-audit.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan Checklist V2.4.1](../tcg-master-plan-checklist-v2.4.1.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan Checklist V2.4.2](../tcg-master-plan-checklist-v2.4.2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG V2.4.45 Checklist — Pre-Generation Source-of-Truth Lock](../tcg-master-plan-checklist-v2.4.45.md) | Current TCG authority set; recheck exact candidate before applying |
| [Stream Bandit TCG — Master Plan Checklist V2.4](../tcg-master-plan-checklist-v2.4.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Runtime 79b Recovery Checkpoint](../tcg-master-plan-checkpoint-79b.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan V2.1 Execution Ledger](../tcg-master-plan-ledger-v2.1.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan V2.2 Execution Ledger](../tcg-master-plan-ledger-v2.2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan V2.3 Execution Ledger](../tcg-master-plan-ledger-v2.3.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan V2.4.1 Execution Ledger](../tcg-master-plan-ledger-v2.4.1.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan V2.4.2 Execution Ledger](../tcg-master-plan-ledger-v2.4.2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG V2.4.45 Ledger — Pre-Generation Authority](../tcg-master-plan-ledger-v2.4.45.md) | Current TCG authority set; recheck exact candidate before applying |
| [Stream Bandit TCG — Master Plan V2.4 Execution Ledger](../tcg-master-plan-ledger-v2.4.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan V2 Execution Ledger](../tcg-master-plan-ledger-v2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Master Plan Owner / Repair Ledger](../tcg-master-plan-ledger.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Master Plan V2.1](../tcg-master-plan-progress-v2.1.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Master Plan V2.2](../tcg-master-plan-progress-v2.2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Master Plan V2.3](../tcg-master-plan-progress-v2.3.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Master Plan V2.4.1](../tcg-master-plan-progress-v2.4.1.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Master Plan V2.4.2](../tcg-master-plan-progress-v2.4.2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG Progress V2.4.45 — Pre-Generation Source-of-Truth Lock](../tcg-master-plan-progress-v2.4.45.md) | Current TCG authority set; recheck exact candidate before applying |
| [Stream Bandit TCG — Canonical Master Plan V2.4](../tcg-master-plan-progress-v2.4.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Master Plan V2](../tcg-master-plan-progress-v2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Canonical Release Master Plan](../tcg-master-plan-progress.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Set One Current-Rules Audit — Stone](../tcg-set-one-audit-stone.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Set One Current-Rules Audit — Tide](../tcg-set-one-audit-tide.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Set One Current-Rules Audit — Volt](../tcg-set-one-audit-volt.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Set One Current-Rules Audit — Volume 2](../tcg-set-one-audit-volume-2.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — Set One Current-Rules Audit](../tcg-set-one-audit.md) | TCG history, QA evidence or future-set research |
| [Stream Bandit TCG — V2-G1 Card Controller Capability Audit](../tcg-v2-g1-card-controller-capability-audit.md) | TCG history, QA evidence or future-set research |
