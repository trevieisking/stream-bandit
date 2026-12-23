# Stream Bandit V11 — Policy review and revision brief
**23 December 2026 | Draft for owner and UK solicitor review, not approved policy or legal advice**

## Scope and evidence

Reviewed all seven actual V7 policy records in `sb_policy_documents` (Terms, Privacy, Cookies, Creator/Content, Family Watch, Cancellation/Refunds, Accessibility), and the empty Copyright Notice slot. Records are marked published in the legacy table but their bodies explicitly say draft and legal-review-required. That is a release risk; this review does not establish external visibility and does not change that status. Snapshot 190 is the approved V11 layout and separate private policy draft store; all originals are preserved. This document records proposed replacements, operational checks and launch holds, not approved policy text. No new accounts, public publication, billing or modification of existing policies has been authorised or performed.

Owner's current direction: registration remains closed until the projects are ready; Stream Bandit V11 is a video hosting and website-builder service, not a public catalogue of the owner's personal films. Chatternet is a separate social platform (including market/dating where eventually enabled); Atlas and TCG are distinct products with separate risk and feature reviews. Storage and access dependencies may be shared, but that does not merge the policies. Existing accounts, current publicly accessible features if any, and data collection must be considered now, not only at registration day. UK-first is a planning assumption, not a confirmed legal territory or entity.

## 1. Terms of Service — substantial update

Existing text describes a viewer/creator platform but not creator-operated websites or multi-site access; comments/public social posting, broad content licence, unspecified entity, £100/€100 liability cap and acceptance by mere use need review. A privacy notice is information, not blanket consent.

**Proposed replacement/additions (for review):**
- Stream Bandit provides tools for authorised creators to upload or link permitted video, organise it into channels, playlists and collections, and design their own websites. A creator may manage members of their own website; membership or access to one website does not automatically confer access to another or to Stream Bandit's platform administration. Platform access is currently restricted; public account registration and paid checkout are not available in the V11 private preview.
- Creators retain rights they hold. They authorise the platform to process, store, transcode, secure and deliver content only as necessary for the service and the visibility the creator lawfully selects. A private upload, draft page, or review approval is not public publication. Do not grant unrelated promotional or training rights by implication.
- Creators must secure permissions for their video, music, artwork and descriptions; a personal purchase or subscription is not a blanket upload or streaming licence. Stream Bandit may restrict access to investigate reports and provide proportionate review and appeal procedures; no claim that every item is reviewed in advance.
- A user's right to access content depends on creator permissions and lawful entitlements, which are separate from billing. Any future payment, plan changes or suspension terms must be clearly disclosed and must not override mandatory remedies. Replace the liability cap and blanket as-is/termination provisions only after solicitor advice; expressly preserve non-excludable liability and statutory rights.
- Before registration, present the exact approved Terms revision and separate notice links; record version, timestamp and acceptance where lawful. Notify material changes and distinguish optional consent. Confirm legal operator name/address, contact, governing law, launch territories, consumer/business split and dispute route.

## 2. Privacy Policy — substantial update

Existing privacy draft covers watch data and support but treats future providers generically; it lacks specific creator/site controller-recipient responsibilities, new form screenshots/optional contact and separate account-based preferences. Retention durations are proposed, not proven deletion schedules.

**Proposed replacement/additions:**
- We use account and authentication identifiers, profile/channel details, playback progress, watch history, likes, favourites, watchlist, and accessibility preferences to provide the features you request. These records may be stored against an account rather than solely in the browser. Each creator's saved website drafts, form definitions, submitted form responses, contact receipts (including optional name/reply address/screenshot, chosen feedback date and server time), review decisions and membership records are scoped to the relevant account or site.
- Where a form is submitted to a creator's site, identify the creator or other actual recipient before submission, including how to contact the applicable controller. Determine the real decision-making roles feature by feature (controller, joint controller or processor); do not assume every creator and the platform have the same role. Creator and platform responsibilities for access/deletion/retention requests need written agreements. Private Chatternet messages and Atlas feedback/analytics must have separate notices; no cross-product data sharing by default.
- Confirm actual provider data flows: Supabase authentication/database/storage, Mux processing and playback telemetry, GitHub/hosting, embedded sources such as YouTube if enabled, domain/email/support, payments only if activated. Record purposes, lawful bases per purpose, categories/recipients, regions and transfer safeguards. Don't claim all providers act as processors or that there is no sale/sharing without verifying.
- Replace asserted 30-day/24-month/6-year deletion schedules with validated retention periods or criteria, after implementing actual deletion, backups and dispute holds. Offer rights access and correction, erasure/restriction/objection/portability as applicable and the ICO complaint route. Test sign-out/account isolation, response delivery, file visibility, access requests and deletion before opening wider access. Disclose any meaningful automated decision-making or profiling only after checking it.
- Existing account holders and visitors giving personal information need appropriate privacy information at collection (or as required if received elsewhere), even while sign-up is closed. No use of the privacy notice as consent to everything.

## 3. Cookie and storage policy — substantial update

Old inventory is V6/V7-specific (legacy progress/theme keys, browser-only accessibility) and is not the V11 inventory. UK PECR covers local/session storage and device access as well as cookies.

**Proposed replacement/additions:**
- Stream Bandit uses browser storage and cookies for secure sign-in, session continuity and preferences. Some watch activity and accessibility settings are now saved against an account. Storage that is needed to provide an expressly requested feature or meets another applicable exception may be used without consent; disclose those purposes and durations. Other technologies remain off until valid consent. If using a permitted statistical exception, document the precise conditions, transparency and applicable opt-out instead of treating all analytics as exempt.
- Inventory every actual V11 browser key, cookie, host, duration, purpose, third-party request and embedded player behaviour in signed-out/signed-in desktop and Android sessions, including the private-preview host versus final domains. No blanket transfer of V7 key names or invented expiries. Check YouTube/Mux embed tracking prior to activation; if consent is necessary, block until chosen, and allow rejection/withdrawal as easily as acceptance.
- Keep cookie settings accessible if optional technologies are used; no ads, retargeting or optional analytics claims unless verified. The proposed consent mechanics are launch work, not a claim they already function.

## 4. Creator and Content Rules — substantial update

Old workflow says everyone submits a public playable URL through V7 tables and the platform publishes after review. V11 supports signed Mux, private uploads, external links, creator review and authorised separate publication, plus creator sites.

**Proposed replacement/additions:**
- Creators may upload or link media only where they hold the necessary permissions. Keep protected playback URLs/tokens confidential. A signed or private source need not be public to be valid; do not circulate credentials or bypass restrictions. Creators are responsible for accurate metadata, age classification, rights, and content availability.
- Submission/review approval does not publish or change visibility. Only appropriately authorised actors may approve or release content under the applicable workflow. A creator's website, inbox, review queue, group and memberships must remain scoped to that creator or authorised delegate; platform enforcement is separate.
- Retain prohibitions on unlawful, abusive, exploitative, fraud, rights-infringing and other harmful material, and require a reporting route, reasoned action and appeal. Define policy on unlawful violent material separately from lawfully licensed fiction, and safeguard recovery/support discussion. No claim of automated moderation or universal advance review without proof. Document illegal-content escalation, evidence preservation and minimum necessary retention.
- Prior to user-to-user sharing, establish whether UK Online Safety Act duties apply, perform the required service-specific assessments if in scope, and implement the actual moderation/reporting and complaints measures. Invite-only access does not by itself decide scope; Chatternet's social content, private messaging, dating and market need separate assessment. No US DMCA or EU DSA boilerplate as if universally applicable; only add after territorial/service review.

## 5. Children and Family Watch — high-priority hold

The old viewing-first principles are useful but do not prove functioning age gates, parental controls, or age assurance. No public signup now; child/family use must remain disabled until safe implementation and scope review.

**Proposed replacement/additions:**
- Family Watch is intended to be a viewing-only experience with age-appropriate content, minimal profile details, and no default creator, messaging, social posting, payment or admin privileges. Availability depends on verified safeguards; do not advertise it as a completed safety feature. Labels are not by themselves a safety gate.
- The UK age of 13 relates to a child's ability to consent where consent is the applicable basis for an online service offered directly to children; it is not a universal minimum age to join or proof that content is suitable. Assess likely child access, applicable Children's Code and risk duties, guardian handling where necessary, age assurance, reporting and child data retention separately. Exclude underage access to creator/commerce tools where required; do not collect excessive age-verification records.
- Any future Family Watch access needs server-side feature restrictions, content rating/removal enforcement, age-appropriate information, no optional profiling by default, a guardian support route and testing with non-owner roles; no testing with real children for convenience.

## 6. Cancellation and Refunds — high-priority future checkout hold

Old draft says cancellation effective only when confirmed in writing and proposed discretionary refund/chargeback terms. V11 pricing matrix and creator pricing/switches remain draft; real payments not enabled. New UK subscription legislation/regulations made in December 2026 are relevant to future launch. SI 2026/1275 is scheduled for 1 Jan 2027 and applies to contracts entered on/after section 254 DMCCA comes into force; verify primary commencement and exact applicable rules at launch.

**Proposed replacement/additions:**
- The private preview cannot start paid subscriptions or charge customers. For any future paid subscription, show trader identity, price/currency, billing interval, renewal, limits, cancellation, cooling-off and refund rights before payment. Separate Stream Bandit platform creator plan from a creator's own viewer subscriptions and clarify merchant/refund responsibilities. Do not conflate manually granted entitlements with payments.
- Cancellation should be easily accessible online, acknowledged, and effective under applicable law and contract terms; no requirement for a discretionary confirmation before a consumer can exercise statutory rights. Ordinary non-renewal can preserve access through the paid period subject to law; statutory cooling-off and refund rights take precedence. Design renewal and trial reminders, renewal cooling-off notices where required, durable cancellation confirmation and refund timing. Do not impose a blanket no-refund/no-chargeback clause; retain lawful dispute safeguards.
- The owner's proposed grace period and free-plan reversion are commercial choices, not finished automations. Before launch verify the exact pricing matrix, payments, no unexpected charges, notices, access downgrades, refunds and cancellation flows against law. Do not add new prices or change billing during this audit.

## 7. Accessibility Statement — targeted update

V11 has account-based text size/contrast/reduced motion settings, keyboard-visible controls, polished overlays/phone layouts, playback controls and reporting, but not verified WCAG AA conformance or global audio boost/caption styling.

**Proposed replacement/additions:**
- The aim is usable, readable and operable navigation and playback. Current private preview includes account-based readability settings for text size, contrast and reduced motion on supported viewing pages and accessible labels for icon controls. Caption availability depends on the media/source. Audio boost, captions and all player settings must be described only as confirmed on actual supported routes; do not invent universal support.
- WCAG 2.2 AA remains a target, not a certification. Conduct keyboard, focus order, screen reader, text scaling, contrast, narrow-screen and playback tests, document known limitations and remediation priorities, and verify accessible report/contact and alternative support routes. Check applicable UK Equality Act duties and accessibility scope with counsel; no guarantee of all assistive technology compatibility.
- Remove stale wording describing browser-only preferences or current public full features. Publish an accurate dated statement with verified limitations when the final product is reviewed.

## 8. Copyright Notice — missing, create private review draft

**Proposed wording:** Stream Bandit's own branding and original platform materials are protected by the applicable rights of their owners. Creators and third parties retain the rights they hold in their videos, artwork, music and other materials. Inclusion of content does not transfer copyright or represent approval or a licence to reuse it. Only upload, link, display or share content where you have the rights or permission required by law. Personal access or a purchased copy is not permission to redistribute. To report an alleged infringement, use the appropriate report/contact route or contact info@chatterfriendsstreambandit.co.uk with the exact location, rights claimed, contact details, and sufficient information to assess the report. Confirm the notice's scope, identity, reporting, response, review/appeal, lawful disclosures, and retention with counsel. Private library is not public catalogue; do not claim ownership of third-party films. Nothing in this notice removes applicable statutory rights or exceptions.

## Launch checklist (all OPEN unless evidence stated)

- [ ] Identify legal operator(s), contact/address, UK launch territory, seller of record, contracts and controller/processor arrangements; confirm what data is already collected now across live services.
- [ ] V11 exact route inventory vs 190; provider/storage/consent scan, retention and deletion tests, access/export/correction, complaint route and cross-account permission tests.
- [ ] Copyright ownership/permissions, report and takedown/appeal path. Private content must remain separate from public creator releases.
- [ ] UK Online Safety Act scope per service, and applicable children access/risk assessments, safety measures, moderation and reporting. Separate Chatternet social/market/dating audit.
- [ ] Consumer subscription regime commencement and correct business/consumer terms; final prices, reminders, cancellation, refund and grace-period tests. Billing stays off.
- [ ] Accessibility audit and known limitations.
- [ ] Review all eight proposed revisions with the solicitor before expansion to public/paid users, and earlier if actual processing or access triggers duties. Preserve old policy text and await owner approval for final policy publication. Record exact policy revision and effective date; no placeholders on public pages.
- [ ] Leave Create Account disabled, keep approval gate before public promotion. TCG remains unchanged/paused, not deleted; storage optimisation/archive can be considered later.

## Authoritative references checked 23 December 2026

- ICO: [Right to be informed](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/), [privacy information](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/), [storage/access technology rules](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-pecr-rules/), [how to comply](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-we-comply-with-the-pecr-rules/), [Children's Code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/introduction-to-the-childrens-code/), [consent](https://ico.org.uk/consent).
- Ofcom: [assessment tool](https://www.ofcom.org.uk/os-toolkit/assessment-tool), [children's access assessment duties](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/childrens-access-assessment-duties-under-the-online-safety-act), [protection of children duties](https://www.ofcom.org.uk/online-safety/protecting-children/protection-of-children-duties-under-the-online-safety-act).
- UK legislation: [Consumer Rights Act 2015, digital content](https://www.legislation.gov.uk/ukpga/2015/15/part/1/chapter/3), [DMCCA 2024, subscription contracts](https://www.legislation.gov.uk/ukpga/2024/13/part/4/chapter/2), [SI 2026/1275](https://www.legislation.gov.uk/uksi/2026/1275/made), [SI 2026/1279](https://www.legislation.gov.uk/uksi/2026/1279/made).
- GOV.UK: [copyright permissions](https://www.gov.uk/using-somebody-elses-intellectual-property/copyright), [showing films in public](https://www.gov.uk/showing-films-in-public).

No live changes were made. This brief is a working revision checklist, not final legal certification.