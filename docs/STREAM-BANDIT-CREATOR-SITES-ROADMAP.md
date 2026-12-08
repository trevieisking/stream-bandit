# Stream Bandit: Watch, then build your own creator site

Status: proposed product companion to the existing manifests. No production change.

## Product promise

Stream Bandit is the place to discover and watch creators. Web Builder sits inside the creator experience: a creator can send fans from their channel to a site they design, and visitors to the site can find the creator's public videos again. This borrows the familiar watch-and-channel flow, not another platform's branding or feature list.

## First useful release

1. **Watch:** start from the existing video surface. A public video that plays today should still play with the same source and controls. From the video, offer a clear link to its creator's published site when one exists.
2. **Build:** give the signed-in owner an **Edit my site** entry point that uses the existing Web Builder hub and owned editing routes. Keep page menus, headers/footers and preview in their current owners. Visitors see **Creator site**, not editing controls.
3. **Connect both ways:** the creator's published site can link back to or list that creator's existing public videos. Use durable references to published content rather than copying media, view counts, or uploads. If the two areas don't yet share a verified ownership mapping, document the gap and use no guessed handle-to-site links.
4. **Expand later:** improve creator discovery, playlists and VOD presentation after the round trip works. Treat native uploads and live broadcasts as separate work: confirm existing licensing/permissions, delivery capacity, captions, reporting/moderation and operating cost first. Do not introduce any paid service in this slice.

## Fit with work already in flight

- [Web Builder manifest](../WEB-BUILDER-MANIFEST-V7-12-252.md) keeps the builder's routes and shell owned separately. Product entry links, not a shell merge.
- [Web Builder controls draft #593](https://github.com/trevieisking/stream-bandit/pull/593) and [Social playback draft #594](https://github.com/trevieisking/stream-bandit/pull/594) are separate candidates. Verify their exact release evidence independently; this roadmap neither merges them nor assumes they are live.
- Leave Code Labs, TCG, existing movie routes, legacy compatibility pages and the live site unchanged by this roadmap.

## First engineering task and acceptance

In a private preview, trace one existing public video and one owned, published creator page to their current source of truth. Establish whether there is a reliable ownership/publication link before coding against it. Then stage the smallest bidirectional navigation change in a separate draft.

Test on Android and desktop as a signed-out viewer, as the creator, and as a different signed-in user. The viewer can complete Watch → Creator site → Watch; only the owner sees edit actions and lands in the right builder; drafts, private videos and unpublished sites remain undiscoverable; absent links fail gracefully. Verify playback, captions/keyboard controls where available, and Back navigation still work. Promote only with exact-head checks, signed-in/runtime smoke evidence and rollback.
