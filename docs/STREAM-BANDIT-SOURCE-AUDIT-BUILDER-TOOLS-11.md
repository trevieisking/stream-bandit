# Stream Bandit source audit: Builder tools and Forms dependency pass 11

Source-only review of seven current surfaces and four independently fetched implementations pinned by the Forms loaders. No remote code evaluated, live Preview opened, user rows accessed, uploads triggered, emails drafted or sent, runtime code changed, or public publication.

**Placement decisions:** put Menu and Header/Footer under Studio Design, Forms under the selected site, and Assets under Site Media. Keep owned Forms Inbox separate from Chatternet messages and from any platform contact form. Preserve the old route and feedback behaviour until parity is checked. Menu Save and Header/Footer “Apply to all” write settings to multiple pages; a menu preview or marking a shell “ready for publish” is not proof that a page is public. Preserve explicit scope and revision/rollback evidence.

**Forms:** the four current pages are loaders; their linked historical source contains the actual form and messaging implementation. The source distinguishes a no-write local test, an email draft, and the upload/submission/action pathways. Do not turn a test into a real form submit. See also the earlier [Owned Preview pass](STREAM-BANDIT-SOURCE-AUDIT-STUDIO-08.md) for the separate preview form handlers.

## Owned Menu Builder

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–87](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-menu-builder-owned-v7-12-264-test.html#L1-L87) | Markup, layout, import chain and workspace state | Keep a distinct selected-site navigation editor. |
| [88–201](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-menu-builder-owned-v7-12-264-test.html#L88-L201) | Metadata, scope helpers, menu-set construction, local application and overlays | Keep explicit page visibility, nesting, icons, labels and menu order. |
| [202–246](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-menu-builder-owned-v7-12-264-test.html#L202-L246) | Authority and workspace page list | Keep permission and account scope separate from displayed menu. |
| [247–333](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-menu-builder-owned-v7-12-264-test.html#L247-L333) | Local selection, clear, edit, move/indent and remove | Keep local draft manipulation separate from saved workspace settings; menu removal is not page deletion. |
| [334–383](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-menu-builder-owned-v7-12-264-test.html#L334-L383) | Persist settings and optional whole-workspace menu set | Account for each target row; show clear scope and preserve existing ownership. Do not run save during audit. |
| [384–643](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-menu-builder-owned-v7-12-264-test.html#L384-L643) | Search, menu preview, overlays, reports, interactions and startup | Keep preview read-only, controls accessible and raw reports outside ordinary workflows. |

## Header and Footer Builder

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–26](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-header-footer-code-v7-12-254-test.html#L1-L26) | Shell preview/layout, settings state and imports | Keep one site design workspace; retain route/role guard. |
| [27–52](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-header-footer-code-v7-12-254-test.html#L27-L52) | Settings normalization, authority, owned-page selection, links and preview | Keep shell design, site navigation and current page identity independent. |
| [53–71](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-header-footer-code-v7-12-254-test.html#L53-L71) | Header/footer link and group controls, overlays, order and local edits | Keep deliberate modifications and make simple options clear. |
| [72–76](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-header-footer-code-v7-12-254-test.html#L72-L76) | Load vs create missing draft; select workspace scope and shape saved settings | Distinguish loading an absent slug from explicitly creating a page. Check affected owner/workspace before bulk apply. |
| [77–84](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-header-footer-code-v7-12-254-test.html#L77-L84) | Persist shell revisions and optional multi-page settings, then bind and boot | Draft / Ready for publish here is shell-setting status, not proof of public publication. Preserve revision history; do not mutate pages. |

## Owned Form Designer loader

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–41](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-designer-owned-v7-12-258-test.html#L1-L41) | Status/return UI, pinned implementation reference and script attributes | Keep source and explicit site context. Do not assume the loader itself implements submissions. |
| [42–65](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-designer-owned-v7-12-258-test.html#L42-L65) | Script reconstruction and ordered replay helpers | Record exact dependency chain. Do not execute remote source during audit. |
| [66–103](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-designer-owned-v7-12-258-test.html#L66-L103) | Source validation, narrow patch and loader lifecycle | Preserve failure if expected source is absent. Review the pinned implementation as separate evidence. |

## Advanced Form loader

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–45](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-save-v7-12-94-test.html#L1-L45) | Status UI, pinned source and current route map | Keep fallback and updated owned route targets. |
| [46–84](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-save-v7-12-94-test.html#L46-L84) | Status/attributes, script replay and literal replacement helpers | Do not duplicate or execute the fetched application in a visual refactor. |
| [85–126](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-save-v7-12-94-test.html#L85-L126) | Source anchor validation, route patching, document mounting and startup | Retain exact source contract until runtime parity is proven. |

## Owned Form Inbox loader

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–42](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-inbox-owned-v7-12-258-test.html#L1-L42) | Workspace status shell, pinned Inbox and route canonicalization | Keep an owned Forms Inbox entry, not a copy of social or contact inbox. |
| [43–81](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-inbox-owned-v7-12-258-test.html#L43-L81) | Status, ordered script handling and replacement helpers | Record dependency rather than migrating only the loader page. |
| [82–117](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-inbox-owned-v7-12-258-test.html#L82-L117) | Anchor check, apply route patch and mount | Keep correct page context, source error state and protected fallback. |

## Legacy Form Submissions loader

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–43](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-submissions-v7-12-94-test.html#L1-L43) | Legacy link, pinned source, version and route map | Preserve entry/compatibility evidence; assess callers before any retirement. |
| [44–82](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-submissions-v7-12-94-test.html#L44-L82) | Status and script replay helpers | Do not run imported scripts as a source check. |
| [83–124](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-form-submissions-v7-12-94-test.html#L83-L124) | Check expected source, patch links and hand off to historical Inbox implementation | Keep older work without asserting live access or equivalent audience. |

## Owned Assets

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–425](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html#L1-L425) | Document, asset controls, design styles, layout and imports | Keep a deliberate scoped Assets workspace, not the Mux video catalogue. |
| [426–507](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html#L426-L507) | URL, file name, slug, owner prefix, account access and status helpers | Keep existing account/site context and path identity. Displaying a link does not grant rights. |
| [508–618](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html#L508-L618) | Authority, workspace page list and eligible storage-prefix listing | Keep private ownership and empty/loading distinction. Do not read real asset records in audit. |
| [619–789](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html#L619-L789) | Asset choices, copy/use affordances, render and upload overlay lifecycle | Keep owner control and focus/close semantics; chooser changes are not uploads. |
| [790–862](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html#L790-L862) | Select file, explicit upload and deliberate delete | Preserve distinct authorized storage operations and identity; do not execute them in source review. |
| [863–938](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/web-builder-assets-v7-12-252-test.html#L863-L938) | Reports, errors, boot and overlay events | Keep plain status and continue using the existing safe access path. |

## Pinned full Form Designer implementation

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–76](https://github.com/trevieisking/stream-bandit/blob/def517a67aa42fa269cf6c09fe0d61e71d4ae560/web-builder-form-designer-owned-v7-12-258-test.html#L1-L76) | Designer setup, markup, helpers and guarded UI | Preserve workspace identity, existing blocks and saved form drafts. |
| [77–100](https://github.com/trevieisking/stream-bandit/blob/def517a67aa42fa269cf6c09fe0d61e71d4ae560/web-builder-form-designer-owned-v7-12-258-test.html#L77-L100) | Authority, owned page and form settings, field editing and rendering | Keep labelled field types, order and separate form destination configuration. |
| [101–116](https://github.com/trevieisking/stream-bandit/blob/def517a67aa42fa269cf6c09fe0d61e71d4ae560/web-builder-form-designer-owned-v7-12-258-test.html#L101-L116) | Upload collection, form/in-app routing, email-draft UX, local rehearsal and real submission | Keep three independent actions: local test (no storage or record write), email draft (not email sent), and real submit (can write uploads, submissions and/or in-app message). Do not test with real recipient data. |
| [117–140](https://github.com/trevieisking/stream-bandit/blob/def517a67aa42fa269cf6c09fe0d61e71d4ae560/web-builder-form-designer-owned-v7-12-258-test.html#L117-L140) | Replace/save design on the page, browser-local backup and event lifecycle | Keep draft local save separate from page design writes and real form submissions. |

## Pinned full Advanced Form implementation

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–42](https://github.com/trevieisking/stream-bandit/blob/f7151b8b84f7d625d87e8c1edbf32dc12a07c104/web-builder-form-save-v7-12-94-test.html#L1-L42) | Layout, form/client settings and UI | Keep as legacy capability evidence, not suggested default page. |
| [43–57](https://github.com/trevieisking/stream-bandit/blob/f7151b8b84f7d625d87e8c1edbf32dc12a07c104/web-builder-form-save-v7-12-94-test.html#L43-L57) | Slug/auth helpers, links, form load and renderer | Trace workspace/ownership and preserve supported legacy form fields. |
| [58–68](https://github.com/trevieisking/stream-bandit/blob/f7151b8b84f7d625d87e8c1edbf32dc12a07c104/web-builder-form-save-v7-12-94-test.html#L58-L68) | Upload/collect/submit and UI startup | Treat form submit as a real write; do not copy this into a read-only preview. |

## Pinned full Owned Form Inbox implementation

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–35](https://github.com/trevieisking/stream-bandit/blob/9f7c0f80fa52fd477f094ba21c2e7ceda1be53b9/web-builder-form-inbox-owned-v7-12-258-test.html#L1-L35) | Document, Inbox UI and state | Keep scoped form view and separate social-message affordances. |
| [36–54](https://github.com/trevieisking/stream-bandit/blob/9f7c0f80fa52fd477f094ba21c2e7ceda1be53b9/web-builder-form-inbox-owned-v7-12-258-test.html#L36-L54) | Account/context, load contracts, tabs and message display | Do not merge forms with Chatternet chat storage just because they appear in one old screen. |
| [55–71](https://github.com/trevieisking/stream-bandit/blob/9f7c0f80fa52fd477f094ba21c2e7ceda1be53b9/web-builder-form-inbox-owned-v7-12-258-test.html#L55-L71) | Message replies, trash/compose, submissions, friends/blocks and notifications | Preserve legitimate shared functions but separate by owner and audience. No message data accessed. |

## Pinned full legacy Form Submissions implementation

| Pinned lines | Responsibility | Disposition |
| --- | --- | --- |
| [1–40](https://github.com/trevieisking/stream-bandit/blob/7026248122965fafa2b05efe7f0425ca62c3a0a7/web-builder-form-submissions-v7-12-94-test.html#L1-L40) | Legacy page shell, filters and state | Preserve legacy output as rollback evidence. |
| [41–65](https://github.com/trevieisking/stream-bandit/blob/7026248122965fafa2b05efe7f0425ca62c3a0a7/web-builder-form-submissions-v7-12-94-test.html#L41-L65) | Account/slug, submission scope/search, visibility, list and details | Retain workspace and record identity; use fixtures for later verification. |
| [66–76](https://github.com/trevieisking/stream-bandit/blob/7026248122965fafa2b05efe7f0425ca62c3a0a7/web-builder-form-submissions-v7-12-94-test.html#L66-L76) | Submission status, replies, social messaging, spam/trash and CSV export | Keep writes and export deliberate and separately authorized. Never move sensitive submissions into a public or social workflow. |
| [77–84](https://github.com/trevieisking/stream-bandit/blob/7026248122965fafa2b05efe7f0425ca62c3a0a7/web-builder-form-submissions-v7-12-94-test.html#L77-L84) | Shared helpers, events and initialization | Keep actual legacy callers and lifecycle distinct from new routes. |

**Next:** map the Builder Source/Control/Planning tools and Admin Centre. Trace which settings are shared with other source variants before any change. Production parity, credentials, data-backed access and publication remain out of scope under the freeze.
