# V11 isolated Mux signing adapter (draft)

Uses the official `@mux/ts@15.3.0` playback JWT helper in a server-only module. The SDK instance has no provider access and no network transport. An independently checked Development provider must verify the exact environment and look up the configured signing key ID using the same environment-scoped token. No private key is returned by that lookup. The fixture must already be the current permitted processing result of the one-shot pilot. The wrapper leaves transfers closed if the signing-key lookup fails; it never falls back to a public playback ID or a general signing endpoint.

Deploy only with a supported explicit secret store and an independently verified temporary ledger with a teardown path. Keep the token and private part of the signing key out of Git, browser code, dialogs, and logs. Provider key ownership, exact destination, actual authorization, and hosted playback have not been tested. Do not publish or provision from this draft.

Test in an isolated directory with Node 24: install `@mux/ts@15.3.0` exactly, then run `node --test bound-mux-signer.test.mjs`. The tests generate disposable keys in memory, verify the documented claims, and exercise refusal paths. [Mux signing docs](https://www.mux.com/docs/guides/signing-jwts).
