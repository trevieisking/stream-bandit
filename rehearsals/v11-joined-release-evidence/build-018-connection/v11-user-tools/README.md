# V11 user Tools carry-over
Source: original V7 Tools (https://chatterfriendsstreambandit.co.uk/tools-page-original-global-pass-v7-12-136-test.html), observed page V7.12.301. Preserve it unchanged. In the connected private Build 018 preview, About → Tools opens the migrated browser helpers.

Restored the favourite route links, mixed-source rating (plus metadata prefill), runtime conversion, link extraction/check, fixed route reachability, slugs and numbered filenames, Mux/HLS format, Maestro embed text/optional preview, cast writer, metadata JSON, text cleanup, checkpoint notes and limited build diagnostics. Old administrative links remain at the V7 reference, not reintroduced as V11 privileges. Social isn't brought over.

Fixed V11 route check uses only same-origin HEAD on the named routes, never pasted URLs. Input/results are not stored or sent. Private/signed Mux URLs are not converted; Maestro validates HTTPS and the exact supported host, with explicit click before embedding. The formatter was checked with fixtures; third-party playback wasn't verified and is controlled by the provider.

Six automated groups cover calculations, malformed inputs, provider boundaries, unique controls, route checks, private gating/CSP, and 22 exact unchanged existing pages including Studio and Future Pricing. Browser smoke covered mixed-scale score, metadata rating and 92-minute conversion.
