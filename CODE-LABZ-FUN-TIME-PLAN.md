# Stream Bandit Code Labz Future Plan

## Buddy and Sativa coordinated checks

13 December 2026, 13:42 UK (UTC), owner decision; Buddy initial handoff. Every 20 minutes Buddy checks Chatternet, Stream Bandit / Web Builder, Lumiose Atlas and Code Labs. The previous 30-minute cadence is superseded for these lanes. Use the [shared work and review index](https://github.com/trevieisking/stream-bandit/blob/docs/stream-bandit-creator-sites-roadmap/docs/CHATTERFRIENDS-AUDIT-ROTATION-AND-LANDING.md#buddy-and-sativa-coordinated-checks) before picking work. This is a note for Sativa in the plans, not a change to Sativa's own schedule.

**Code Labs.** Buddy owns exact draft and non-writing handoff verification. Sativa, please independently check navigation and intended isolated Preview in [draft #592](https://github.com/trevieisking/stream-bandit/pull/592) (`5ac8d84640ffb903fb2db66c209ec56e874e24eb`). Keep existing sign-in and permissions, do not invoke Protected Writer, and do not treat a simulated result or CI alone as approval.

**Coordinate and record:** Before editing, check the latest owner and both reviewers' entries. Claim one narrow task; independently review a different case or an exact pinned candidate. After each change, update the relevant master plan with UK date/time, author, affected files, exact PR/commit, tests and what was not checked, draft/live status, next reviewer/link and last-known-good rollback. Verify readback and preserve existing URLs, permissions, working data and fallbacks. Keep unchanged checks quiet and summarised; never overwrite the other reviewer’s evidence.

**Release and alerts:** Fix and test reversibly. Promote ordinary, already authorised fixes without another prompt only when exact evidence, independent checks, applicable device checks and rollback pass; verify the actual live result. Keep separately gated traffic switches, real account/access changes, DNS, schema, purchases/billing and Protected Writer held. Tell Trev only about verified live changes or independently confirmed user-facing breakage; keep working on safe items.

## Owner access handoff — before account or settings work

- Buddy first checks what existing authorised access can answer. If Trev is needed for Supabase, GitHub, IONOS or another service, name the exact service and page to open, what to look for, and whether the step is read-only. Ask for only the minimum redacted screenshot when it will answer the question; say what to leave untouched.
- If a sign-in is needed, Buddy opens the verified service in the browser and hands control to Trev. Trev signs in directly on that site and returns control when ready. Never send passwords, one-time codes, recovery codes, API keys or magic links in chat or screenshots.
- Signing in or sharing a screenshot is not approval to change settings, permissions, billing or live sites. Keep the project’s existing approval and release safeguards. Continue independent work while waiting when possible.

Date: 2026-06-22

Status: LOGGED FOR LATER / FUN TIME ONLY / DO NOT INTERRUPT CURRENT AUTH GATE PASS

This plan records Trevor's idea for turning the current Stream Bandit Code Fix Machine / Code Labz workflow into a more useful assistant-friendly tool later.

Current public tool route:

`stream-bandit-code-fix-machine-v1.html`

Public domain route:

`https://chatterfriendsstreambandit.co.uk/stream-bandit-code-fix-machine-v1.html`

## 1. Current tool truth

The current Code Fix Machine is a static browser helper. It lets Trevor paste a full HTML / JS / CSS file, search exact text, replace selected matches, replace line ranges, copy full output, download fixed output and create a report to send back to ChatGPT.

This is useful when GitHub tool output truncates, when line-safe patching is needed, or when Code Labz exact line replacement is safer than replacing a whole page.

## 2. Why this could help ChatGPT

The tool could become useful not only for Trevor but also for ChatGPT workflows when normal tools fail.

Potential future value:

- exact full-file paste and patch workspace
- line-range replacement helper
- output validator before GitHub upload
- report generator for what changed
- safe fallback when GitHub output truncates
- possible public helper that ChatGPT can reference through a future app/connector
- possible upgrade path where ChatGPT can fetch Code Labz records instead of relying only on pasted chat text

## 3. Future architecture idea

Recommended long-term structure:

### GitHub

GitHub remains the source of truth for real Stream Bandit files:

- live HTML pages
- JS helpers
- Master Plan
- Manifest
- checkpoints
- Code Labz plan files

### Supabase

Supabase can become the Code Labz memory/index layer later:

Possible future tables:

- `sb_code_labs_pages`
- `sb_code_labs_revisions`
- `sb_code_labs_patch_reports`

Possible stored fields:

- page name
- route
- GitHub path
- current version
- status
- full code snapshot if approved
- patch report
- created by
- created at
- tested status
- pass/fail notes

### ChatGPT app / connector / MCP server

A later read-only app could expose:

- `search_code_labs(query)`
- `fetch_code_lab_page(id)`
- `fetch_code_lab_revision(id)`

Write tools must not be added first. Start read-only.

## 4. Safety model

First version must be read-only for ChatGPT:

- search only
- fetch only
- no delete
- no write
- no publish
- no GitHub commit from the Code Labz app
- no SQL changes
- no RLS changes
- no storage policy changes
- no payment changes
- no private keys, service-role keys, Mux secrets or webhook secrets in the browser

Any future write tool would require a separate safety pass.

## 5. Upgrade path

### V1 current

Static browser helper:

- paste code
- search exact text
- replace selected match
- replace line range
- copy output
- download output
- generate report

### V2 future

Code Fix Machine with optional Supabase save:

- save page records
- save patch reports
- save test status
- save full code snapshots only when intentionally approved
- keep GitHub as source of truth

### V3 future

Code Labz read-only ChatGPT app:

- ChatGPT can search/fetch Code Labz records
- useful when tools truncate or fail
- still no write/delete/publish powers

### V4 future

Controlled write helper only if separately approved:

- draft patch suggestions
- produce exact line replacement instructions
- maybe prepare GitHub commit content, but not auto-commit without Trevor approval

## 6. Current priority lock

Do not build this during the current Auth Gate group pass.

Current priority remains:

1. Test Playlists Auth Gate V7.12.292.
2. If passed, update Master Plan and Manifest for Playlists only.
3. Continue Group Play auth-gate pages one page at a time.
4. Return to Code Labz fun-time project after eights.

## 7. Notes to remember

Trevor's requirement:

When tool block persists, use Code Labz style:

- exact line to remove
- exact line to swap in
- no vague replacement
- no whole-page replacement unless explicitly approved

This Code Labz plan is separate from the main Stream Bandit Master Plan and exists to preserve the future idea without interrupting today's controlled Auth Gate pass.
