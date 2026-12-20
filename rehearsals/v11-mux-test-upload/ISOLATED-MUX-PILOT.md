# Mux isolated pilot: exact upload host and safe handoff

Mux's [Direct Upload announcement](https://www.mux.com/docs/changelog/direct-upload-domain-change)
describes moving signed upload URLs from Google Storage to Mux subdomains;
the legacy Google Storage API example is not evidence that this account
still returns that host. The V11 transport and matching gate now share one
validator. It accepts a server-configured exact, non-wildcard, reviewed Mux
upload origin only, with the pinned storage path, matching upload receipt ID
and a known upload signature query pair. It never forwards API authentication
to an upload address or follows a redirect. The Google-only configuration
is retained for no-network provider doubles, not enabled by default for
real transport. A wrong or unknown destination stays blocked. Compatibility
with the actual Mux response's host and path/shape remains unproven.

Verified in isolation: 15 Node/PGlite tests plus the browser upload-to-play
rehearsal at 390 and 1366px with a fictional alternate host. The fixture did
not resolve or contact that hostname. No assets, accounts, billing or deployed
functions were changed.

## Requirements for a single real pilot

1. Confirm a dedicated Mux Development environment under the existing account;
   do not use Stream Bandit Production or the Chatternet environment. Verify
   no extra charge through the account before making any resource change.
   Mux documents no-cost [test assets](https://www.mux.com/docs/api-reference/video/assets)
   up to 10 seconds, deleted after 24 hours; that is not proof of this
   account's plan or cost for any non-test operation.
2. Use a dedicated environment-scoped Video Read/Write token for the test API
   and a separately scoped existing signing key for playback. Put both directly
   into the authorized server's secret store, never in chat, source, a browser
   build or screenshots. Reserve System write for creating/managing signing
   keys if needed, not for the upload worker.
   Sources: [Mux credentials and environments](https://www.mux.com/docs/core/mux-fundamentals)
   and [token permissions](https://www.mux.com/docs/core/make-api-requests).
3. Before any allowed transfer, check [whoami](https://www.mux.com/docs/api-reference/system/utilities/get-whoami)
   for the exact organization, Development environment and Video permissions;
   confirm runtime origin is genuinely owner-only HTTPS. Review only sanitized
   host/path shape from that environment, never its query string or token.
   If the path/shape doesn't match, hold, reconcile the single receipt and
   review the adapter before continuing; do not allow a wildcard or create duplicates.
4. Pin one known 4-second generated clip. Use test=true on upload and asset,
   signed policy only, one durable slot, and no automatic retry. Verify ready,
   signed playback, denial without approval and expiry. Disable the test, stop
   the host and remove temporary access; leave existing films and integrations untouched.

This remains HOLD for real Mux while the dedicated environment, signer and
exact actual host are unverified. No launch claim.
