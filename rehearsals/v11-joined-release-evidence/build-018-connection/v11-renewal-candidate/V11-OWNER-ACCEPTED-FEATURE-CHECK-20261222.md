# What is on the owner preview, 22 December 2026

Current preview: snapshot 83 (`668bd15f8893a786aff7d4c3991d870413d11d81`), same owner-only Stream Bandit Builder Preview. Compared against the end-of-day 21 December accepted build, including its final overnight tidy-up (snapshot 78, `c6d7167d6b2738196218a6b2bf27e55dd789dfd5`). This audit is not a release or a new deployment.

| Area | Current state |
| --- | --- |
| Library, Watch, Details, Genres | Aligned cards, detail-only genre pills, separate cast section, Library and Genre return state, Continue Watching, searchable Watch History and saved positions remain in the preview. Existing per-tab resume does not prove cross-device persistence. |
| Search and Saved | Picture-and-metadata header results, full search and filters, Watchlist, Favourites and Likes remain. |
| Playlists, Channels, Collections, My Channel | Preserved layouts and filters, full responsive My Channel banner and avatar placement. Player 2 queue controls (Previous, Next, click a title, Play All) remain. |
| Design Studio | Existing own-video picker, menu/colour settings, draft logo, Back to Studio and phone/tablet/desktop/custom-size controls remain. Older page imports are still deliberately off. |
| Form Designer | Form templates, separate authoring/edit/delete, Add block → Form, and preview inbox with test receipts remain. Real creator inbox delivery is not wired. |
| Upload Video | Existing signed uploader, saved private cards, Edit overlay, details/cover and remove/restore paths remain. Edit vanished during the card-parity update; it was already restored in snapshot 83. Playlist/channel/collection assignment on upload/edit forms was not in the passing V11 form. Real private assignment is still open and should not publish a title implicitly. |
| Playback | Mercy passed owner testing in Single Player. Player 2 queue navigation and renewal fixtures pass, but the reported Strangers Chapter Three playback problem is not marked passed. No additional commercial title was played, uploaded or changed. |

Evidence: checked all 22 connected HTML routes on the exact saved source with synthetic authentication; owner GET and HEAD worked, signed-out requests were denied, and 137 inline scripts matched their response's content-security policy and parsed. 20 routes are byte-identical to snapshot 78. The only route differences are the already recorded private Player and Upload Video changes. 22 feature script/style bindings and five normal signed Player entry shapes verified. Reran 38 targeted feature behaviours on current modules (header search, Saved, Library, full search, forms, banner, groups, Watch, queue navigation), seven renewal/queue regression tests, and the restored upload Edit click-and-save fixture. This is source/route/fixture verification, not a rerun of every signed-in media sample in a hosted browser.

Start at the existing V11 Library. Upload Video opens Media Library; use Edit beside Details and Play on a saved private upload. No V7, Chatternet, Mux or Supabase data changes. Paired public release is still on hold.
