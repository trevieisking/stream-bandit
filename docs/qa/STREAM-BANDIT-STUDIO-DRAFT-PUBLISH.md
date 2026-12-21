# Studio Save Draft / Publish boundary
The existing Studio wrapper promotes any non-hidden save to published. The current page store permits only one row per slug and its general authenticated SELECT policy is not owner-only. A status label, a renamed button or a draft stored in a live row's JSON cannot provide an owner-private revision.

This draft adds an isolated workflow and fixtures, not a production data adapter. Save Draft calls a separate owner-private store; Preview reads the same saved revision; Publish requires explicit confirmation, the reviewed draft revision, and the current live revision (or a confirmed new page). A trusted backend must enforce ownership and eligibility on every operation, compare both revisions atomically, and retain the prior published snapshot. Draft content must stay out of public page settings, renderers, navigation and search. Never accept caller-provided publication content or change ownership during publish. The real permission and write transaction remain unverified; the fixture is not backend proof.

Next: identify or approve an owner-private revision store and isolated publisher without widening the existing site permissions. Test separate owner, other eligible creator and guest sessions with synthetic records, including same-slug editing without changing the public view, stale-revision conflicts, and rollback. No migration or live changes in this PR. Keep existing signup, payments, admin locks and protected routes unchanged. Studio shortcut work is separate in #599; media selection remains in #598.

Run the fixture: `node tests/web-builder-draft-workflow.test.mjs`.

## Rehearsal storage, not live persistence
Read-only inventory did not identify an existing Builder revision table or dedicated Builder draft bucket. Do not put drafts into the public images bucket or reuse a private bucket belonging to Code Labs, profiles or music. No policy or storage changes were made.

The rehearsal now has a session-only adapter. It retains a draft for preview inside one running editor instance, keeps fixture owners and page keys separate, and clears the state on reset. It does not survive a reload, make network calls or provide a production security boundary. Run `node tests/web-builder-session-draft-store.test.mjs` to check owner and tab isolation, immutable copies and reset. No deployed UI currently imports it.

## Whole-site draft acceptance
The current Header/Footer editor saves to existing page settings, even when its snapshot is labelled draft. The Menu Builder also writes existing page settings, including visibility and order. Neither is part of the isolated body-draft workflow. Full Preview can send actual form submissions and upload files: navigation-only checks are fine, but do not use its form action for a rehearsal.

The synthetic two-page test (`node tests/web-builder-site-draft-rehearsal.test.mjs`) checks the intended boundary: stage body, header and footer changes and a hidden subpage; check the private snapshot, menu visibility and a simulated form; verify the old viewer snapshot is unchanged until the fixture's explicit promotion. It does not exercise the actual editors, renderer, atomic site publication, permissions or backend. Reproduce the same acceptance case on an approved isolated runtime before claiming private whole-site drafts or side-effect-free preview.
