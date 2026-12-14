# Code Labs workflow clarity and handoff plan
**14 December 2026, 00:33 UK · Buddy · draft implementation plan.** Captures the owner’s page-by-page walkthrough. The [Code Labs Master Plan](../code-labs/CODE-LABS-V1-PLAN.md) remains the canonical release policy. This plan does not authorize a release, a Protected Writer action or weaker gates.

## Outcome
Take one repair from intake to final review without retyping project or file details, losing the original request, or carrying forward an unrelated draft. Every page says **what this page does**, **what it received**, **what the user can do now**, and **where Continue takes the result**. Put supporting tools behind Buddy Tools; they must not silently change the active repair. Show a specific blocker if a field or proof is missing. Don’t mark anything complete merely because a page loaded.

## One record, one job
Preserve the owner/project, job, exact repo, source ref and commit, path, complete original, edited candidate and their separate identities. Keep the original problem, preserve rules, and later page notes distinguishable. A new file or changed candidate clears only the dependent evidence; it doesn’t overwrite an older saved repair. Continue carries the exact saved output into the next stage, not a headline, excerpt or inferred result. Reopening a job restores its own selected file and notes.

The Buddy Page Bridge should be able to read the job context and visible page-owned fields at every stage. Allow deliberate edits only for the fields the stage owns. Show scoped receipts and obvious reasons for read-only, missing permission, or approval-required actions. Do not let the bridge fabricate test evidence, approve its own work, impersonate an owner or route around protected controls.

## Page responsibilities and plain-language prompts
| Page | Owns and passes forward | What the page should tell the user |
| --- | --- | --- |
| Home | Current job, recent work and safe next step | “Resume this job” or “Start a repair.” |
| Master Plan + Setup | Goal, ordered jobs, acceptance, preserved behavior and next task, alongside project setup | “Name the outcome and decide what must pass before any change ships.” |
| Project Picker | Explicitly selected project | “Choose the project for this job.” |
| File Lab | One complete file and exact source identity; no excerpts as source | “Load the whole file once. Check the file name, then continue.” |
| Saved Files | Explicit Supabase save and exact full-file reopen; one cloud save path | “Save a backup here or resume a saved file. Don’t paste the file again.” |
| Rescue Room | User’s problem and what must stay untouched, entered here or from their chat | “Tell us what’s wrong and what must not change.” |
| Packet Builder | Reviewable draft packet from full file and notes | “Check the repair brief before carrying it on.” |
| Buddy Canvas | Complete original and working copy, clearly separate from any excerpt | “Read the whole file. If it is incomplete, stop and reload it.” |
| Workflow Hub | Next action and the current job context, not a repository write | “Choose the next action for this repair.” |
| Patch Desk | Buddy’s usual full-file comparison and repair | “Compare original and replacement before saving a draft.” |
| Patch Lab | Exact, targeted edit either person can use | “Find the exact text before replacing it. Stop for ambiguous matches.” |
| Preview + Test | Safe interactive draft preview, test result on the exact candidate | “Try the change at phone and desktop widths. Record what worked.” |
| Checkpoints | Rollback versions plus jobs, next steps and proof status; no substitutes for release evidence | “See what passed, what’s next, and how to restore the earlier version.” |
| Repo Desk | Exact destination and handoff; prefills known details | “Confirm the destination and fix the one thing blocking the handoff.” |
| CG Repair Lab | Starts the bounded scan for the selected repair | “Scan this exact candidate and pass the findings on.” |
| Code God | Reads findings, records reviewed results and verified fixes for later reference | “Review this result. It is not permission to write.” |
| GitHub Tracker | Current draft PR, branch, exact revision and validation evidence | “Check that the PR and results belong to the same version.” |
| Master Plan Checklist | Compares evidence with the original plan; shows missing or stale checks | “Confirm each original requirement against proof from this exact version.” |
| Protected Writer | Executes only the exact approved operation, after all required gates | “Locked until the required reviews, evidence and approvals match this file and revision.” |

Keep the existing canonical gate order and all mandatory stages. The Writer screen can explain what is missing before Tracker/Checklist, but execution is not available before their required evidence. Do not move, delete or rename user routes just to fix wording. Keep the active job’s navigation, existing backups and local-only behavior intact.

## Implementation order and acceptance
1. **Bind the Preview result to the correct file first.** In the fictional browser rehearsal of [draft #592](https://github.com/trevieisking/stream-bandit/pull/592) at `5ac8d84640ffb903fb2db66c209ec56e874e24eb`, the full file and original notes reached Preview. At 390 px and 1440 px, Preview’s local PASS and both rollback copies reached Checkpoints and Repo Desk. The receipt recorded the filename and result, not the exact source/candidate revision, and the final checklist remained unbound. Do not treat the counts shown in Repo Desk as authoritative gate evidence. Use one fixture with a last-line marker and a second revision, and confirm a previous PASS cannot be counted for a new candidate. Reverify against current source before any edit.
2. **Trace bridge coverage page by page.** The source index declares 19 numbered routes, with different modes; missing a direct shared script import is not proof there is no other read path. Test every page’s actual read surface, its owned edits, and Continue. Check refresh, cross-file isolation and retained prior steps. Don’t invoke Protected Writer.
3. **Improve the layout and wording one screen at a time.** Keep controls with the job they affect, make one primary action obvious, and check whether late helpers move a panel or fill it with the wrong step’s data. Use a throwaway file and compare repeat loads. Keep the existing working links, mobile layout and rollback.
4. **Finish with an interactive rehearsal.** Test original versus candidate in an isolated preview; test linked assets, navigation and state on an approved staging page where applicable. Compare Tracker and Checklist with the exact original plan and candidate. No release on missing, stale, simulated-only or contradictory evidence. Update the draft and shared handoff with exact revision, checks, and rollback before any promotion decision.

## First repair · 14 December 2026 · Buddy

[Draft #592](https://github.com/trevieisking/stream-bandit/pull/592) at `884e77ba363cea4b44dc116058d4e4f6ae89060b` now records separate SHA-256 values for the original and tested text, binds the local result to repository, source ref, file and original/fixed view, and labels earlier filename-only results as history. Repo Desk only presents a matching current-draft local result; an edited candidate needs a new test. Fictional Chromium tests passed at 390 px and 1440 px: complete file kept, original/fixed checkpoints and matching result carried forward, then a second edit did not inherit the first PASS. The final Checklist correctly remained unbound in the fixture. Draft rollback baseline: `5ac8d84640ffb903fb2db66c209ec56e874e24eb`; no main, Writer, database, or deployment change. Separate exact-checklist integration and release validation remain open.

**Exact-head review:** [GitHub Actions 49185951808](https://github.com/trevieisking/stream-bandit/actions/runs/49185951808) passed all three jobs at `884e77ba363cea4b44dc116058d4e4f6ae89060b`: Node source/contracts, disposable PostgreSQL replay, and Deno storage/connector contracts. GitHub returned no additional combined status entries. The local dummy-file receipt stayed separate from the final Checklist; the browser cannot grant release approval. Keep #592 in draft until an authoritative owner-scoped checklist and staging smoke are tied to the actual release. No Writer, merge or deployment.

## Checklist handoff follow-up · 14 December 2026 · Buddy

The fictional browser test first failed on draft `884e77ba363cea4b44dc116058d4e4f6ae89060b`: the Checklist had no local Preview evidence view. [Draft #592](https://github.com/trevieisking/stream-bandit/pull/592) at `25543fe3f6acfd583b66ee6a091a5c23ccbb4baf` adds an advisory local result beside the imported exact checklist, comparing its repo, source ref, target path, original SHA-256 and edited SHA-256. At 390 px and 1440 px the same-file result matched, wrong target was rejected, then a changed file displayed “Retest needed”. The canonical fixture remained HOLD throughout. Missing plan/target/hash evidence is not filled with defaults, and neither the checklist rows nor Protected Writer rules are edited. Rollback candidate: `884e77ba363cea4b44dc116058d4e4f6ae89060b`. No release or hosted smoke.

## Put the final check before execution · 14 December 2026 · Buddy

At `25543fe3f6acfd583b66ee6a091a5c23ccbb4baf`, the browser Writer page’s printed sequence mentioned Code God but omitted the final plan evidence and Tracker. Draft `c01b5829781842c918e6e3b068cc97ad8ba31119` adds the explicit Checklist link and stops describing Code God PASS alone as enough. A local DOM test showed the new link and all four older Writer-context controls still disabled. Numbered routes, URLs, backend permissions and approval gates are unchanged. Rollback: prior draft `25543fe3f6acfd583b66ee6a091a5c23ccbb4baf`; no deployment.

Remaining rewire: load the owner-scoped Master Plan identity and requirements at Setup, carry that identity with the job, then load its authoritative checklist at final review and bind to the exact Tracker repo, PR/head and tested source/candidate. Keep the browser’s local evidence separate. Prove that missing, changed or wrong-plan evidence keeps the route locked and provide a clear path back to the missing input. Do not renumber steps or enable a Writer action based on local text.

## Keep one version of the Master Plan throughout the job

**Owner clarification, 14 December 2026.** Workflow navigation can go back and forward, but every participating page reads the parts it needs from the same selected owner-scoped plan and job. Setup presently persists project notes and repo settings, not an authoritative plan version; the final Checklist has a separate browser import. The newly linked Checklist is not yet an automatic Setup-to-Checklist handoff.

- Select the original plan once and carry its owner/project, plan ID, revision and canonical hash with the job. Each stage reads only its own requirements and returns typed, revision-bound evidence. Preview sees acceptance tests; Checkpoints sees required proof and rollback; Repo Desk sees scope and preserve rules; Tracker sees the revision and PR requirements; the Checklist verifies the whole job against the original plan.
- Compare the exact plan and job at page entry and immediately before a dependent action. On a supported change notification, when returning to the tab, and when continuing, refresh the selected record rather than trusting cached values. A changed or temporarily unavailable plan must show a distinction between “Plan changed” and “Could not verify”. Preserve notes and old results as history; invalidate every conclusion that depended on the changed plan, never silently copy a PASS to the new version.
- First test with two fictional plans and two revisions of the same plan, across tab return and a page earlier in the workflow. Opening the wrong plan, changing a requirement after Preview, or losing the plan read must not display old evidence as current. No polling that changes state, no local browser approval, and no Writer invocation. After that passes, wire one stage at a time using the same contract instead of introducing more page-specific copies.

## Plain-language intake pass · 14 December 2026 · Buddy

Draft [#592](https://github.com/trevieisking/stream-bandit/pull/592) at `c9fbebb363d11fd47e76d6c726460ec490b12eca` clarifies File Lab’s local save and rollback copy, Rescue Room’s notes and next step, and Packet Builder’s local draft brief. The first browser check exposed wording overwritten by a shared helper, so the single label helper and the core labels were aligned. Phone and desktop fictional tests verified named buttons, both next links, complete source, notes and no change in the handoff. No save method, authority, navigation ordering or live service changed. Rollback candidate: `c01b5829781842c918e6e3b068cc97ad8ba31119`. Next wording pass: Canvas, Workflow Hub and Patch Desk; verify both initial and post-load labels.

## Canvas, Workflow Hub and Patch Desk wording · 14 December 2026, 01:10 UK · Buddy

Draft [#592](https://github.com/trevieisking/stream-bandit/pull/592) at `5c2638bb45c0d8a99887106281d4d49da9fedd86`: Canvas distinguishes original from local draft, Workflow Hub names packets as review requests rather than writes, and Patch Desk names its local save and draft checkpoint. The shared label helper matches the visible buttons after load. Fictional Chromium at 390 px and 1440 px verified the new labels, local Canvas edit/undo, the same-file handoff through Hub and Patch Desk into isolated Preview, and no carryover of an unsaved draft to another file. The Canvas re-open check found no horizontal overflow. Existing routes, Writer authorization, storage and actions were unchanged. Rollback candidate: `c9fbebb363d11fd47e76d6c726460ec490b12eca`. No hosted preview, merge or live release. **Next wording slice: Patch Lab, Preview + Test and Checkpoints.**

## Patch Lab, Preview + Test and Checkpoints wording · 14 December 2026, 02:10 UK · Buddy

Draft [#592](https://github.com/trevieisking/stream-bandit/pull/592) at `cd335f5b6e6413aaa6961b980bca664c45707205`: Patch Lab separates exact edits and local saving; Preview distinguishes the original, draft and version-bound result; Checkpoints names local rollback copies and local test history. In isolated Chromium at 390 px and 1440 px, tested the post-load labels, a selected exact edit without changing the original, both views in the same preview, no horizontal scrolling at Checkpoints, and a result that stopped matching after the candidate changed. No workflow route, file-save behavior, permissions, Writer action or live release changed. Rollback candidate: `5c2638bb45c0d8a99887106281d4d49da9fedd86`. **Next wording slice: Repo Desk, CG Repair Lab and Code God; keep Tracker and Checklist together in the following pass.**

## Repo Desk, CG Repair Lab and Code God wording · 14 December 2026, 03:10 UK · Buddy

Draft [#592](https://github.com/trevieisking/stream-bandit/pull/592) at `b94dd824ffa1cddb40e4f4e66eca4c1693c66e17`: Repo Desk says it prepares the exact file handoff and does not write to GitHub. CG Repair Lab starts the optional read-only scan. Code God reviews the saved handoff; a PASS does not replace the Master Plan Checklist or required Writer approval. Fictional Chromium at 390 px and 1440 px verified the prior Preview receipt and checkpoints reached Repo Desk, the new labels survived load, the scan stayed locked without access, and no Writer continuation was shown without a review. The scan, review execution and Writer were not invoked. Only copy and its regression test changed; no live release. Rollback candidate: `cd335f5b6e6413aaa6961b980bca664c45707205`. **Next wording slice: GitHub Tracker and Master Plan Checklist together.**

## GitHub Tracker and Master Plan Checklist · 14 December 2026, 04:10 UK · Buddy

Draft [#592](https://github.com/trevieisking/stream-bandit/pull/592) at `255e7e08d1256f9d211f1e87e525e9837870892e`: Tracker now links directly to Master Plan Checklist, and both say Tracker notes do not approve the release. Chromium at 390 and 1440 px followed the visible link and verified that the unbound checklist kept its identity fields empty and its local report did not present approval. An extra desktop Tracker notes-reload assertion timed out; save/reload is not verified in this pass and was not changed. No Writer, authority, storage behavior, or live release changed. Rollback candidate: `b94dd824ffa1cddb40e4f4e66eca4c1693c66e17`. **Next: isolate the existing Tracker save/reload behavior, then the separate fictional plan-version mismatch test.**

## Tracker local save · 14 December 2026, 05:10 UK · Buddy

Draft [#592](https://github.com/trevieisking/stream-bandit/pull/592) at `a45d6fc731d5a749eed8ae878ead5c8ad5c5f487`: the original Save Tracker control was hidden in the prior fixture. The same save action now sits beside the links and notes, labelled as local to this device. Three consecutive local Chromium runs each passed at 390 px and 1440 px: verify the entered values, click Save, verify the exact saved values, reload, and follow the Checklist link without inheriting approval. An initial unsequenced assertion missed the text; the final repeatable test waits for the entered values. No storage scope, approval authority, live service or Writer changed. Rollback candidate: `255e7e08d1256f9d211f1e87e525e9837870892e`. **Next: the separate fictional plan-version mismatch test; no production data or Writer.**
