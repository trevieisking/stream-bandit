# Existing page list candidate
Reuse Stream Bandit’s exact active owner account gate. Explicitly return only own existing page IDs, titles and statuses; no auto-load, no page-body read, permission changes or actions that edit, save, publish, or create a page. The existing account scratch draft remains separate. Reserved and malformed routes are excluded.

Four disposable Postgres groups plus twelve Worker/client fixture checks passed. Signed-in hosted check pending. Emergency pause: revoke execute on both new functions from authenticated; the UI falls back to a clear unavailable message. Do not remove the existing scratch functions or modify V7.
