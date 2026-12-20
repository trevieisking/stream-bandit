# V11 invited-viewer rehearsal

This is separate from the existing owner-only Library. It is disabled by
default and allows only one generated title to a fictional, current viewer
with an explicit, expiring grant for the test release. It never reads the
owner catalogue, treats paid status as admin, returns a stream URL or enables
user signup. Saved markers and simulated progress must belong to the current
actor and match the one granted title. The grant and sign-in binding are
checked again before returning any response. No hosted accounts or permissions
were changed.

Run node --test viewer-read-fixture.test.mjs. Four tests passed: explicit
invite vs owner/paid role; two independent actors and exact title; revocation,
suspension and expiry; grant re-issue/session switch while the request is in
flight. Production activation needs a protected hosted test with a separately
bound viewer sign-in and title authorization. This draft provides neither.
