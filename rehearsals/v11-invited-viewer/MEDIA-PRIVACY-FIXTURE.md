# Media privacy rehearsal

The files model metadata visibility using fictional tables only. Do not apply
them directly to an existing database. The protected shape makes publication
distinct from explicit public-metadata approval, keeps source references
and original poster references out of every browser-facing grant, and retains
account-scoped catalogue and Continue Watching metadata for approved viewers.
Public copy may use an expressly approved public sample without disclosing a
stored media URL. Playback itself must use a separate authorized server and
time-limited provider link; revoking a catalogue row does not revoke a
previously exposed public playback URL.

PGlite PASS: signed-out guest sees only public-approved cards; no raw media
or poster references; owner and invited viewer see authorized titles only;
other viewer and withdrawn membership cannot see the private title or markers;
existing resume rows are unchanged. A deliberately failed transaction
restored the old snapshot, proving the DDL is transactional and illustrating
why an operational rollback must **not** reactivate the old grants.

Compatibility proof: a legacy client requesting all physical columns fails
after containment. Change the key routes to the narrow metadata path and
authorized player first, or agree a contained pause if that change isn't ready.
Keep public marketing copy, sign-in and permitted playback separate. No live
SQL or assets were changed.
