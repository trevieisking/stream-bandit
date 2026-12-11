# Chatterfriends: front door and 30-minute audit rotation

Owner direction, 11 December 2026: start now and revisit all three lanes every 30 minutes. Check Stream Bandit and Web Builder as one product, Chatternet, and Manic Studios. On each pass, take one bounded source or planning step per lane when possible; record blocked or unchanged work without repeating it. Check Sativa's findings if present in the plans or relayed by Trev, verify them independently, and avoid duplicating work. One shared checkpoint per pass; message only for a meaningful completed milestone or a blocker, not every wake. Audit only: no live deployment, new signup, billing, data/permission changes, or destructive actions. Keep TCG on hold and Atlas on its existing cadence.

## One landing page, separate products

Reuse the existing owner-private [Chatterfriends landing page](https://chatterfriends-hub.chatterfriendsstreambandit.chatgpt.site). Preserve its audience, approved wordmarks, slogan and Atlas link. Keep this a static directory, not a shared sign-in or admin panel.

| Card | What visitors should see |
| --- | --- |
| Stream Bandit | The existing viewer entrance. Describe Watch and the video library. |
| Web Builder | Clearly part of Stream Bandit Studio with Mux available where appropriate. Public visitors can open Stream Bandit; do not expose an unverified protected editor URL. Owner-only preview can be labelled as such, with its existing sign-in unchanged. |
| Chatternet | In development. Show recovery progress only to the intended private audience; do not link to the unverified public Feed or redirect old Social traffic. |
| Manic Studios | Music, mixing/DJ and planned video editing. Use the existing Manic Records entrance via Stream Bandit while standalone hosting is unverified. Do not imply the video editor is already built or active. |
| Lumiose Atlas | Preserve the current guide link and styling; no change to the guide. |

## First rotation checkpoint

- Stream Bandit and Web Builder: continue the exact Watch path checklist, then separate saved-item continuity from Studio changes.
- Chatternet: keep the recovery order and legacy fallback; close source gaps before hosted testing.
- Manic Studios: trace the existing Records → Studio → DJ routes and working music controls; log what already exists vs the planned sounds and video tools.

Keep the 30-minute rotation after the audit; use the phase gate below. Stop if Trev asks or if authorised rebuild work is complete or there is no safe independent step left. Keep each product's master plan authoritative.

## Handoff to the rebuild (owner direction, 11 December)

1. **Audit phase, active now.** All source-only restrictions remain. The in-scope audits and master plans must be complete before switching. Each plan should identify the exact source and dependencies, placement, unresolved work, acceptance checks and rollback. A filename count or a partial audit isn't completion.
2. **Rebuild phase, only after that gate.** Keep checking the same three lanes every 30 minutes. Take the next small slice from each applicable plan when ready; use separate draft changes and private verification first. Keep existing links, records, access, and working fallbacks intact. The landing page links only to verified destinations.
3. **Live work, one verified slice at a time.** For the safe, scoped fixes Trev has authorised, require exact-change evidence, the required desktop and phone checks, and a usable rollback before publishing. Do not treat the schedule as automatic permission to move Chatternet traffic, change roles or live records, migrate data/DNS, enable signup/payments, or spend. Preserve those separate gates. If something is blocked, note it and advance unaffected work. Report real progress with a link, not a message every half hour.

## First pass, 11 December

The 30-minute rotation is active, with its first scheduled wake at 01:03 UK time following this immediate pass. Stream Bandit Watch acceptance remains on the exact source checklist. Chatternet recovery remains a draft, with the old Social entrance preserved. Manic Studio and DJ source still link back to Records; Studio loads its own music engine, and the next Manic pass should account for project save/reopen and the DJ tools before proposing video additions.

Chatterfriends landing v4 is saved, not deployed (source `3cd3e6042328c77c1f516550f96ef2c8e4f39fc0`). It preserves the current private style and adds a Web Builder preview card and a Manic Studios card. The Manic button leads to the Stream Bandit entrance; Chatternet links privately to the recovery plan instead of the unverified standalone Feed. Stream Bandit and Atlas remain linked. Checked all five cards, local assets and page anchors statically; no external or signed-in browser navigation or publication. Existing deployed version is v3.

## First slices to prove once the audit closes

These are planned private checks, not approval to start the rebuild. Keep dependencies and acceptance results separately recorded so an isolated fixture cannot be mistaken for a real release.

| Product owner | First isolated slice | Still required to close the source scope | Fallback to preserve |
| --- | --- | --- | --- |
| Stream Bandit / creator Studio | One existing page in Website Only, then one eligible Website + Video case: open workspace; pick without playing; play deliberately; return with drafts unchanged. | Trace first-party children of the Watch shell and Studio projector/engine. Identify the authority for site mode separately from the retained workspace guard; mark draft #598 as a source reference, not a working Site-mode release. | Existing Watch, Studio, preview and lock behavior. |
| Chatternet / community | First prove exact Profile and Group destinations, a selected-recipient composer and ordinary Inbox; report visibility independently. | Finish mapping open legacy callers to recovered or replacement intent. Missing Auth/API/Messenger files are evidence gaps; the demo's viewer switch neither proves permissions nor removes those gaps. | Existing Stream Bandit Social entry plus underlying accounts and records. |
| Manic / Studio, Records, DJ | Reopen an older fictional project on the existing origin before attempting a copy on a separate origin; cue and Prepare checks are independent of project JSON. | Account for page-gated shell dependencies, export/restore formats and approved sound sources. Treat an unapproved host or unavailable asset as a hold, not a reason to reset local data. | Working old address, local settings and original media. |

Before marking any slice ready, record the exact candidate, source references, who owns remaining dependencies, private acceptance results once permitted, and rollback. The [source-closure list](STREAM-BANDIT-CHATTERNET-VERIFICATION-QUEUE-50.md#close-the-source-gaps-before-calling-the-audit-complete) remains the wider checklist.

## Latest scheduled checkpoint

**11 December, 09:15 UK, owner continuation.** Source-only. [Stream Bandit](https://github.com/trevieisking/stream-bandit/blob/b39816492c663abd0bcf83b6bbb8a277c882742c/docs/STREAM-BANDIT-CHATTERNET-VERIFICATION-QUEUE-50.md#personal-theme-and-platform-settings-have-separate-sources) separated locally saved theme preferences from site-wide settings. [Chatternet](https://github.com/trevieisking/Chatterfriends-Chatternet/blob/8a505923de5cdeb402c65dbdd5990c2d13cb9c31/docs/CHATTERNET-RECOVERY-BUILD-ORDER.md#studio-consumes-unread-only-even-though-its-drawer-is-shared) verified the Studio badge already counts unread messages only, while the drawer is still shared. [Manic](https://github.com/trevieisking/stream-bandit/blob/41eb2a6355f7cb5dc89e24d0b6367ecce9119517/docs/MANIC-STUDIO-MUSIC-AND-VIDEO-PLAN.md#project-metadata-must-survive-both-local-and-portable-saves) verified both project save paths use the same versioned data and neither stores a project name. Next check which other shared surfaces use those helpers and whether all retained workflows have a mapped owner and fallback. Landing v4 remains unpublished; no live changes.

**09:20 UK, owner clarification:** [All of Manic is an account-free working prototype](https://github.com/trevieisking/stream-bandit/blob/deb370d5d246ceee4fed9cc5ed4c78844861ecd1/docs/MANIC-STUDIO-MUSIC-AND-VIDEO-PLAN.md#owner-scope-account-free-prototype), not only DJ. Real recorded instruments are the first product improvement after the audit; preserve existing projects while checking which sounds and dependencies are usable. No account work, spend or live changes.
