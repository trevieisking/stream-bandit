# V11 Build 018 — Collections polish (21 Dec 2026)

Private snapshot 74, source `5a21b126bd9efc5f89e77f8323d823a15209b0e9`, deployment `appgdep_6b29ae72ec6c8191b1758636dc76f167`. Rollback: private snapshot 73, source `174ad8afa518b92e4761d6611deaadd4fb57238d`. Native readback verified exact checkout and unchanged one-owner audience.

Collections now matches Playlists and Channels: wider selected collection with artwork, summary and Player 2 entry; compact searchable picker on the right, above the content on phones; numbered title rows with artwork, metadata and title/genre/year filter. Navigation keeps the selected group and filter on Details links. The queue keeps full membership/order independent of the filter. No change to data, access, player, V7, Chatternet, domains or billing.

Five local checks passed: picker and selection, multiword filter/order and queue target, empty collections, signed-out response and script policy with the other 21 connected routes unchanged, and collection-name search. Browser fixture at desktop and 390 px verified layout/order, filter, picker selection and exact group target with fictional titles. Owner acceptance on real collections is open; no real playback run for this UI-only change.
