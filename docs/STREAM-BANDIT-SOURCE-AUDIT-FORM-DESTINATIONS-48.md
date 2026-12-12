# Source audit 48: Website form routing and attachment boundaries

Matched 10 HTML/helpers to the pinned tree at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. Inspection only. No Preview or Lab action was executed, no user records loaded, and no emails, messages, file uploads, or database submissions were created.

## Different actions need different labels

| Traced source | Verified behavior in source | Decision |
| --- | --- | --- |
| Form preset and flow helpers | Can describe/hydrate Inbox, private message and email-draft routes. Preparing payloads or a mail draft is not delivery. | Keep preset selection and route explanation separate from submission. Show exactly what a form would do. |
| Owned Preview | Its inline handler uploads selected attachments and then writes a form submission. The traced handler does not call the Lab's private-message or email-draft branches. | Opening Preview and pressing Submit aren't equivalent. Don't promise these other destinations in normal Preview based on Lab source. Keep a no-write preview/check option; use approved fictional fixtures for later send tests. |
| Form Flow Lab | The Test Submit handler can write a submission and/or a private message, or prepare an email draft, according to selected options. The draft is not a sent email. | Keep the Lab out of the regular creator workflow. If retaining it for support, clearly label each action and its side effects. Do not use it as a read-only check. |
| Owned Form Inbox and Builder Assets | Inbox still loads the older submissions source. Assets has its own explicit upload action, separate from an attachment submitted with a form. | Keep website submissions and attachments with Studio; never route them into Chatternet by sharing its social Inbox. Do not confuse an asset chosen for a page with a file sent by a visitor. |

For the eventual private validation, test no-write preview, submission only, optional notification/draft where supported, and partial upload/submission failure with fictional content. Check recipient/page ownership and attachment audience; preserve original files and don't make links public to get a preview working. This is not a readiness or deployment decision.

## Pinned sources
- [`web-builder-assets-v7-12-252-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html) · `aeda65fe5bf2ead02badd9aa2a977f5cad1d9ae5`
- [`web-builder-form-designer-owned-v7-12-258-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-designer-owned-v7-12-258-test.html) · `61d39b8f9dd6b64e53d61383910afc9ec8665c70`
- [`web-builder-form-flow-bridge-v7-13-034.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-flow-bridge-v7-13-034.js) · `681a5e55195d306c4f36cf80ace289715af349dd`
- [`web-builder-form-flow-guard-v7-13-033-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-flow-guard-v7-13-033-test.html) · `b8c3bce07e88437d00c62feeded32955be868e02`
- [`web-builder-form-flow-lab-v7-13-031-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-flow-lab-v7-13-031-test.html) · `7d9f5085befe408ed0a23022425d8b23778dabb6`
- [`web-builder-form-inbox-owned-v7-12-258-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-inbox-owned-v7-12-258-test.html) · `34da23d93878197ff295d3a44092c43e62f7f657`
- [`web-builder-form-preset-engine-v7-13-041.js`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-preset-engine-v7-13-041.js) · `5b9950b7f8100dbd022df65e6427623cbf31845e`
- [`web-builder-form-save-v7-12-94-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-save-v7-12-94-test.html) · `f0dec1ec887581b08df00d3c517f0b3090f3c15a`
- [`web-builder-form-submissions-v7-12-94-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-submissions-v7-12-94-test.html) · `e779549d383ebc8f32d1cda8e9517d21692a9557`
- [`web-builder-preview-owned-v7-12-257-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-preview-owned-v7-12-257-test.html) · `09855c639bc250123d5371b30bddaa75547b9785`

Next: compare the media loaders for private gallery vs public Watch, then reconcile shared-code findings with both plans.
