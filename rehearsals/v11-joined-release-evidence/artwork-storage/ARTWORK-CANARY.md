# V11 public artwork metadata canary (draft only)

The earlier bucket-details check is not proof that V11 can read artwork. Do not widen bucket policy, use a service-role key, or use a private gallery object as a branding test. Start with a single generated, intentionally public PNG named in the server's rehearsal configuration. The exact authenticated HEAD request returns object metadata, not file contents. Positive results require the expected type and byte count and a current owner session checked before and after. Leave the connection closed without an approved fixture, and don't substitute another image.

This is an independent draft helper, not in the Builder Preview. Pass the existing server's fixed-origin request wrapper (HTTPS, no redirect, bounded timeout) and current-generation and owner callbacks. The fixture bucket must already be verified by the control plane and no real album or branding data is needed. The test does not prove private storage permissions, image upload, or the browser poster path. Validate those separately and keep any private-image work scoped to its product and policy.

Run: node --test artwork-canary.test.mjs
