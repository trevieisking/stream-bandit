# Native V11 Player against the disposable resume store

The opt-in joined host flags connectVisualSaves and connectPlayerResume require
the disposable database. The V11 native Player retains the exact generated
eight-second clip and visual controls; only The Blue Hour uses the short sample
database row. Its existing pause, ended and restart controls are wired to the
fenced write adapter. The connected Watch Continue Watching shelf reads
the same row. No historical browser-local progress is imported, and the original
/ui/ routes are unchanged.

Follow JOINED-WRITES.md and run joined-native-resume.browser.mjs. At Chromium
320, 390 and 1366px: native seek/pause saved 4.15s, refresh and the actual
Continue Watching link resumed near that position; an older open tab could not
overrule it; restart saved zero; playback completion removed the item from
Continue Watching; sign-out and re-sign-in could not revive the old Player
tab's authority; and another fictional viewer's rows did not change.

The write adapter remains off on any real site. Only confirmed pause, restart
and ended events are covered here, not background interval saves, closing an
active tab or reconnection on a live provider. Existing real-account sessions,
long-form playback and live permissions/rollback still need their own evidence.
