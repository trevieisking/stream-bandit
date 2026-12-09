# Chatternet long-video posts

Status: proposed limited product scope (9 December 2026). A Facebook-style social experience in the sense of a familiar feed, friends, groups and discussions, with Chatternet branding and **actual long-video file uploads**. Existing short clips, gallery photos, messages and video links stay. Stream Bandit's separate priority is the Mux-connected streaming-page builder. No new social-feature expansion is needed for this first release. Track sequence and common release safeguards in the [master plan owner handoff](../STREAM-BANDIT-MASTER-MUST-FOLLOW-PLAN.md#01-what-to-build-and-test-next--9-december-owner-handoff); keep the Chatternet release and permissions separate.

## What exists now

- [News Feed](../news-feed-social-v7-13-001-test.html) accepts image files and a video URL in the current composer. [Profile Gallery](../profile-social-v7-13-001-test.html) accepts short MP4/WebM files within its 50 MiB gallery limit. Do not raise the gallery cap as a substitute for properly handling long videos.
- The [social Mux gallery migration](../supabase/migrations/20260725210000_social_mux_gallery.sql) defines signed playback and media status fields. Read-only deployment metadata confirms those Gallery columns exist. This is useful work already in place; it does not show that the feed has a linked upload or signed playback flow.
- The checked-in [Mux Manager uploader](../supabase/functions/mux-create-direct-upload/index.ts) is admin/owner-only for its streaming upload action and requests public playback for that action. Supabase lists the same-named function as active; its deployed source and policy were not revalidated in this pass. Do not repurpose the public admin upload action for friends-only or private social posts, relax the gate, or give Social users Mux Manager access.
- [Mux Direct Uploads](https://www.mux.com/docs/guides/upload-files-directly) support resumable/chunked browser uploads. Confirm account usage, quotas and the cost of storing and watching video before choosing a real file or duration allowance. No new paid service or unapproved spend.

## Narrow first slice

1. Put **Upload video** next to the existing composer options. Keep a draft while sending and processing. Show progress, cancel/retry and a clear processing/error state. Restore an editable draft when safe; do not publish an unplayable or duplicate post. Use fake progress first in a private UI preview, with no live upload.
2. Reuse compatible existing signed-media fields if the current route and ownership rules support it. Use the same post audience when authorizing playback (public, friends, or private as supported by the existing feature). No private playback URL can become a public embed or go into a feed document. Check view and media removal behavior in a controlled preview without changing public access or sharing boundaries.
3. Begin with a bounded owner-only end-to-end pilot once approved for a real test; verify phone interruption/resume, processing failure, and all supported audiences on exact runtime. Establish per-file duration/size and account usage limits before opening uploads to other users. Do not advertise unlimited uploads or hard-code an unverified provider limit. No changes to Mux billing or the short-photo upload flow.

Photo-fit draft #596 and existing playback draft #594 stay separately reviewable. Build and validate independently of the Stream Bandit Watch/Editor work. Source basis: main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`; metadata checked read-only 9 December.
