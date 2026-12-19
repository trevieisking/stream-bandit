# Stream Bandit V11.0.001 · Build 002

This is the numbered, **fictional Web Builder and Watch checkpoint**, not a full deployment. It leaves [Build 001](https://github.com/trevieisking/stream-bandit/tree/648aba767a3fd58e0b4449d933ee7dae45f85ca0/rehearsals/stream-bandit-v11.0.001-build-001/) and all live V7 files untouched. Start at `stream-bandit-watch-v11.0.001-build-002-test.html` and select **Creator Studio**. An isolated test origin is required to exercise the linked files together. The package has no production credentials, external requests, payment/registration, or real messages.

## What is working in Build 002
- Watch, Library filtering/sorting, exact title Details, sample video, viewing history, stable Like/Favourite/Watchlist buttons, local sample theme, and the neutral Social rehearsal screen still pass the Build 001 regression.
- Creator Studio selects a fictional owned site, edits its title/description/menu placement and explicitly saves a **draft**. Its private sample preview sees the draft but the visitor contact page shows only the separate public sample copy.
- Host contact and the selected-site inbox are separate from social messaging. One fictional visitor leaves a note for one site; an unrelated host cannot open its draft/inbox, and their own site does not see the note. The right host can read and save a sample reply. There is no delivery, upload or public publish in this package.
- All Watch and Builder checks passed in Chromium at 320, 390 and 1366 CSS px against intercepted fixture routes. See the two browser tests. The owner selector exercises a fictional view, not real authentication or a security boundary.

## Retained source and integration still needed

The source pins in the [Builder manifest](https://github.com/trevieisking/stream-bandit/blob/docs/stream-bandit-creator-sites-roadmap/WEB-BUILDER-MANIFEST-V7-12-252.md) still govern the existing real owned Hub, Studio canvas, saved pages, form inbox, assets, header/footer, forms and menu routes. This UI does **not** replace them. Bring across the real scoped Builder adapters, remaining editor tools, advanced existing content, preview/share permissions, storage, sign-in, original branding/colours and deliberate Publish separately. Then test the exact protected candidate with approved fictional roles before Trev’s visual approval and any switch. No change to V7, live routes, Supabase, Mux or existing sites.
