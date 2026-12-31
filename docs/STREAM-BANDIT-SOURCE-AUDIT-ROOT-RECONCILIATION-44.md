# Source audit 44: Remaining root-page dispositions

The 15 HTML files in the pass 43 Stream Bandit root queue all match pinned main `cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d`. No sign-in, password changes, proof actions, publications, database or live changes.

| Capability | Where it belongs |
| --- | --- |
| Form IDE | Browser-local builder prototype: it stores draft state locally and previews or downloads generated output. It is not proof of hosted form publication or submission. Retain useful layout controls within Studio after validation. |
| Theme and brand | The older Global Studio page has separate preview and shared settings save paths. Keep/public branding in explicitly scoped protected Admin; don't inherit the shared write in the personal theme tool. The icon settings proof is reference material for that separate branding work. |
| Policy and pricing | Old Pricing Matrix forwards to the feature shop; keep pricing informational, without checkout activation. Policy FAQ leads through a bridge to Documents Centre. An older Agreements demo stores local consent choices; that is not proof of real agreement recording. Keep Published Reader proof separate from both publishing and paid launch. |
| Player compatibility | The older Player 2 path forwards through the progress-helper alias. Preserve parameter handling and check callers before retiring any link; no playback test was run. |
| Account and proof tools | Keep authentication tests and password setup out of normal navigation; the password setup includes an actual account update. The Writer Proof page contains real data-writing actions despite its name. Keep it distinct from inspection and never run it during this audit. The Code Fix page's file download is distinct from deploying the file. |
| Generic filenames | `test.html` is a test gateway, not Home. `t.html` is a TCG Arcade Lab, not Stream Bandit viewer navigation. Document it in the TCG lane despite its generic filename. |

## Pinned file evidence
- [`form-ide-standalone-v7-7-0-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/form-ide-standalone-v7-7-0-test.html) · `cccaf87ba6e15fc781a1385b0e8a77467f4d90d6`
- [`global-studio-theme-owner-v7-9-9-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/global-studio-theme-owner-v7-9-9-test.html) · `f9f4a46838b05515f5cf9e3936cb2d995c547094`
- [`plans-pricing-matrix-v6-69-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/plans-pricing-matrix-v6-69-test.html) · `8627e51df561289b14e42e5814dbbdce077ebad1`
- [`player-two-clean-machine-v7-12-56-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/player-two-clean-machine-v7-12-56-test.html) · `ccc46cde3fef63d0be4d99fc77c76613fdbf90f0`
- [`policy-agreements-centre-v7-11-5-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-agreements-centre-v7-11-5-test.html) · `7155257adb18d14123af848805c65f483d783142`
- [`policy-agreements-centre-v7-11-6-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-agreements-centre-v7-11-6-test.html) · `98546ee29563fc3b83619efef2532bdd4f362d59`
- [`policy-faq-centre-v6-71-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-faq-centre-v6-71-test.html) · `c87c8a3420de83e3b925e792587dc9a8e5c43af9`
- [`policy-public-reader-proof-v7-12-26-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/policy-public-reader-proof-v7-12-26-test.html) · `0e3f5c255ef3339dad9326b13b0994f1f44c5c28`
- [`settings-owner-brand-icons-v7-12-18-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/settings-owner-brand-icons-v7-12-18-test.html) · `ca775f0c2ec88b220c3ab09d0b02b5b59c237af1`
- [`stream-bandit-auth-gate-test-v7-13-001.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-auth-gate-test-v7-13-001.html) · `09d523beec09d2a8b2eb6a5f39c76bb7e3a35d37`
- [`stream-bandit-code-fix-machine-v1.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-code-fix-machine-v1.html) · `9e40dcce7d870ec201ce06d30ff5cbb723b27d2e`
- [`stream-bandit-password-setup-test-v7-13-001.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/stream-bandit-password-setup-test-v7-13-001.html) · `63f7716c1972c3bd7a91324e4ab44269457259b1`
- [`t.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/t.html) · `10e8dabd6ad7bedfc4f839a2f506a29cf9cb51a6`
- [`test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/test.html) · `056577097c0480322ccf13616c1df1bfe7d37655`
- [`writer-proof-test.html`](https://github.com/trevieisking/stream-bandit/blob/cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d/writer-proof-test.html) · `488ffa35d60b4664877409cc9cd121e94f74187a`

## Coverage and next pass

544 of 609 paths have an individual filename in the baseline ledger or subsequent exact source reads. The 65 not yet named in that measure are 41 Code Labs paths and 24 TCG-prefixed paths. This clears the outstanding Stream Bandit root-page filename queue, not the remaining shared-helper, access, runtime or deployment checks. Next: reconcile these two lanes with their own plans and keep launch freezes intact.
