# Source audit 42: Data support, preflight and real edits

Checked 12 HTML files against the pinned tree at `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d` and recovered five referenced standalone files from GitHub history. The five referenced names are absent from pinned main; recovery means reading their historic contents, not restoring them. No tools ran against Supabase, storage or active accounts. No page changes or live release.

- **Manager edit preview is not the Library Editor.** The V6.03 variants describe view-only metadata and Edit Preview without a write. Keep useful field/readback checks under support, and actual catalogue changes in the protected Media Editor. Do not expose preview as a real Save button or treat a running catalogue display as proof editing works.
- **Health checks are not migration.** The older Test page concerns service/profile reads. Migration and Upload Plan are planning and readiness surfaces, not evidence that a copy, upload or cutover happened. Carry forward the useful checklists, not buttons that suggest those operations already ran.
- **Storage Prep changed across versions.** The recovered V5.69 route is a read-only safety screen. Pass 28 traced a later Storage Prep route with an actual upload. Keep inspecting files, explicit upload and local legacy recovery separate, even when old labels sound identical.
- **Retain evidence before replacing references.** Several menu versions still name those deleted V5 sources, sometimes as historical comparison links. Preserve their known GitHub versions in this ledger; review callers before restoring, forwarding or retiring any URL. The historical Release Candidate alias opens Live Readiness, not a saved copy of the site or a release approval.

## Pinned main evidence
- [`final-run-through-registry-v7-6-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/final-run-through-registry-v7-6-0-test.html) · `ba2cf8fd8c1e1980812461ada25eed6bcb091a61`
- [`local-storage-menu-upgrade-v6-09-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/local-storage-menu-upgrade-v6-09-test.html) · `da44f10f5bd0005ce5260b29ff8c1acaac456e58`
- [`plan4-locked-page-ledger-v5-84-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plan4-locked-page-ledger-v5-84-test.html) · `90d110c3be9d2160854e1d38541b9d962ae7f202`
- [`reconciliation-batch1-v6-24-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/reconciliation-batch1-v6-24-test.html) · `ec0c4218c5def9ba2c1f18cbe05e229ec4291b7f`
- [`release-candidate-standalone-v5-82-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/release-candidate-standalone-v5-82-test.html) · `54fc7568911befd3b956055d142ff5f3720aa47c`
- [`stream-bandit-rc-v6-30-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-rc-v6-30-test.html) · `5b0e9a69a05d843a48984690874eeca3e1e7b637`
- [`supabase-manager-menu-upgrade-v6-03-1-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-manager-menu-upgrade-v6-03-1-test.html) · `f1b1584a84ad9a49bb72535adb92e5878ebba8a5`
- [`supabase-manager-menu-upgrade-v6-03-2-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-manager-menu-upgrade-v6-03-2-test.html) · `a5a2e733b63d90d082e97ef099528e052f869179`
- [`supabase-manager-menu-upgrade-v6-03-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-manager-menu-upgrade-v6-03-test.html) · `72dc7be5988d60d4dc25e15c9fcc361a17494d39`
- [`supabase-migration-menu-upgrade-v6-06-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-migration-menu-upgrade-v6-06-test.html) · `ac57147d5c7293bbc42410b655f23fdb799b7fb4`
- [`supabase-test-menu-upgrade-v6-04-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/supabase-test-menu-upgrade-v6-04-test.html) · `e0a6f8b75688793a56bf328ec71ddb2658ea0762`
- [`upload-plan-menu-upgrade-v6-08-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/upload-plan-menu-upgrade-v6-08-test.html) · `e6fe14e4ee6cc4c7d13ba78f36f90e427e4eca29`

## Recovered historical inspection sources
- [`supabase-manager-standalone-v5-62-test.html`](https://github.com/trevieisking/stream-bandit/blob/b54bddf986db7e05c3b466bb082b8a7539d1b3c6/supabase-manager-standalone-v5-62-test.html) · `225ddee4f49956da48b314d388f510cd6b3d4d26`
- [`supabase-test-standalone-v5-63-test.html`](https://github.com/trevieisking/stream-bandit/blob/7568d0efd7373057a08547ec39e21e42e87767f7/supabase-test-standalone-v5-63-test.html) · `340f2d219e2f794a1667ebd3061e2bc57cec51b5`
- [`supabase-migration-standalone-v5-65-test.html`](https://github.com/trevieisking/stream-bandit/blob/a7c5fde3625e0b64ce881eb3f51c4a74d6acb36a/supabase-migration-standalone-v5-65-test.html) · `d10b100ad643ccb281cb25be52df4f7a3825c838`
- [`upload-plan-standalone-v5-67-test.html`](https://github.com/trevieisking/stream-bandit/blob/a30ef9cf773afe2844ff61ed893071c20817aa76/upload-plan-standalone-v5-67-test.html) · `982b8bd29496059202334770f5509348728dba3e`
- [`storage-prep-standalone-v5-69-test.html`](https://github.com/trevieisking/stream-bandit/blob/02c6765055d579e78f5a6b5427ccb65af3e49275/storage-prep-standalone-v5-69-test.html) · `69490c790d499f5bfa98107754001a4a7b0a4fbf`

Next: consolidate remaining legacy shell and launch notes; leave live data and release boundaries untouched.
