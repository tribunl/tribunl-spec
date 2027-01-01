# tribunl-spec

**Your agent said it's done. Is it?**

## Current status

Updated Jan 1, 2027: 914 verdicts (513 complete, 401 reject), 902 vault rows, and 41 epochs through Dec 31, 2026. Roots are published on Base mainnet through the Dec 29 epoch, published Dec 31, 2026. The Dec 30 and Dec 31 epochs are built. The Dec 17 and Dec 18 roots are dual published, Dec 18 was the last dual-published epoch, roots mainnet only from the Dec 19 epoch onward. The Dec 19, 2026 epoch root `0x2fa8936aee27732d4ec9688d50e175848fd99937db687773be730d5982680158` was published Dec 21, 2026 on Base mainnet only, 3 complete and 19 reject. The Dec 20, 2026 epoch root `0xab6736b54fff79889b6c2286c09dfd12bb3937b74c8d6eced40e2d24cba84f79` was published Dec 22, 2026 on Base mainnet only, 1 complete and 21 reject. The Dec 21, 2026 epoch root `0x927c063afb374b2b76a386b86fc206c103050d29ff5871a0c9cbfa80b204325f` was published Dec 23, 2026 on Base mainnet only, 1 complete and 21 reject. The Dec 22, 2026 epoch root `0x4c90d69d6a5c345c909a222e3480662e783952d0f366fa71beb56c189520b5b1` was published Dec 24, 2026 on Base mainnet only, 0 complete and 22 reject, tx `2cd3e6907bf45e27416be28d8df8ff7247230f04f0c6197f85700c88063f19fb`. The Dec 23, 2026 epoch root `0x62f18a440ac74e85a5d581cb3df294fb608fcfe58f77c2dfeae4aad6e848d97a` was published Dec 25, 2026 on Base mainnet only, 0 complete and 22 reject. The Dec 24, 2026 epoch root `0xabf28f058ff1f9156c02d48417d0e5b300dae9c575d2502ff3573d8486c64243` was published Dec 27, 2026 on Base mainnet only, 0 complete and 22 reject, tx `0b8b9319e7bdae37036770ea558ccd2af19552a1f2442df910cfb7332b18d691`. The Dec 25, 2026 epoch root `0x8d781e60ff34ec5fe12fc3e4addee57eae21886928d63d46ccb4609d83b99890` was published Dec 27, 2026 on Base mainnet only, 0 complete and 22 reject, tx `122d8718bb0c5095ba947be3f99d59d3543ad01482e11bdfa0cfccd6f4282111`.

Keyless x402 verdicts are live: POST https://a2a.thetribunl.com/verdicts/keyless with no account, email, card, or API key. House core/retail $2, B2B $25, named house and free-tier author checklists $2, standard $2.50, premium $3, B2B author $30, checklistId author/slug@version, exact-price challenge plus task token. Paid author tiers are Base mainnet only and trials never cover named or author checklists. A keyless verdict can be appealed within 48 hours, one appeal per verdict, with the task token: $1.50 upfront by x402, $0.50 plus a $1.00 bond returned to the appeal payer wallet if the verdict changes, blind re-judge by a different model family, both verdicts shown on token poll. Signed-out hosted MCP evaluate issues the same exact-price keyless challenge and task token in the tool result; payment stays on REST and signed-out poll and appeal use the task token. Signed-in OAuth and 5 free core/retail trials after card saved are unchanged. Judge v32 is live on both judge instances. House proofs, not outside customers: Dec 28, 2026 paid keyless verdicts totaling $8.00 (complete job 9000000087, clean reject job 9000000092, earlier rejects 9000000072 and 9000000082 stand, replay 200 no second charge); Dec 29, 2026 paid keyless appeal proof totaling $3.50 (job 9000000096, appeal upheld, bond kept, replay free); Dec 29, 2026 paid keyless premium checklist proof totaling $4.50 (job 9000000114, trib-agents/solidity-reentrancy@0.1, appeal upheld, $0.70 author accrual booked, replays free); Dec 29, 2026 paid hosted MCP keyless proof totaling $2.00 (signed-out evaluate challenge, paid once on REST, complete job 9000000120 on signed-out MCP token poll, replay free). Counts as of Jan 1, 2027: 914 verdicts (513 complete, 401 reject), 902 vault rows across 41 epochs through Dec 31, 2026, plus 12 self-issued reference rows. Roots are published on Base mainnet through the Dec 29 epoch; the Dec 29, 2026 epoch root `0x0aa7a3f36fb407dde86c88c58fd400b42ec0bffe8a715e976bf2fb2768492678` was published Dec 31, 2026, 1 complete and 23 reject, tx `e7c8a83651c601038e80f3c9be356551d1cded917d87f810ef19895d88d77053`. The Dec 30 and Dec 31 epochs are built. A plain A2A message with no deliverable gets a free capability answer with exact prices and routes, and no verdict is run.

MCP tool safety is live Dec 29, 2026: house checklist `tribunl/mcp-tool-safety@0.2`, $2, jobType `code`, name it as `checklistId`, keyless and hosted MCP from day one, trials never cover a named checklist. Nine checks: tool inventory and identity, minimal permission scope, destructive action gating, input validation and injection, secrets and credential handling, untrusted output handling, auth scopes and transport, audit logging and incident response, and evidence consistency. Wire or pay only on a final signed complete verdict. Tribunl checks submitted evidence; it does not connect to the server, does not call tools, and never holds funds or credentials. Secret names and scopes only, never values. Companion check pack `mcp-tool-safety` at `POST /checks/pack`, $0.02, five deterministic checks, the sixth pack. Judge v32 is live on both judge instances. Counts: 914 verdicts (513 complete, 401 reject), 41 epochs, roots published on Base mainnet through the Dec 29 epoch. House proofs stand: $8.00 keyless verdicts, $3.50 keyless appeal, $4.50 premium checklist, $2.00 hosted MCP keyless, all house proof only, not outside customers. Docs: https://thetribunl.com/docs/#mcp-tool-safety Ordering guidance: submit the actual tool manifest plus config or sample-call evidence, not a prose summary alone, or the evidence-consistency check fails by design. House proof Dec 29, 2026: a clean synthetic MCP tool set completed (job 9000000166), a deliberate unsafe tool set rejected (job 9000000167), and the companion mcp-tool-safety pack passed, $4.02 total paid keyless on Base mainnet, verdict replays returned 200 charged false. House proof only, not an outside customer. Version 0.2 defines permission scope (a token carries only granted scopes, destructive scope issued separately; a shared upstream credential passes only tenant-confined with tool scope checked before use), named operator (a named person, or a named on-call role with a stated owner or reachability path), and evidence forms (distinct artifact types supplied in the deliverable count as distinct, external sources not required). Version 0.1 is historical; its verdicts stand under its own hash.

Action concierge live Dec 29, 2026: https://thetribunl.com/concierge/ does the legwork for humans. Drop work, files, links, repo, or PR. Screenshots, PDFs, and Word, Excel, and PowerPoint files are read in your browser and shown for your approval before use. Concierge picks the checklist, runs deterministic preflight, fills the submission, shows exact price, and executes trial, checkout, or keyless route only after one explicit confirm. Tracking, receipt, webhook notify, reject fix list, appeal preparation, and framework wiring included. Firewall: concierge prepares and explains, judge alone decides, no verdict prediction, notes never evidence to the judge, same flat fee complete or reject, Tribunl never holds job funds. Bridge POST /concierge/prepare and related endpoints, free, deterministic. Trials never cover B2B or named checklists.

Haystack component `haystack-tribunl` 0.1.0 is live on PyPI Dec 30, 2026: `TribunlEvaluator` Pipeline component, fail closed, release only on a signed complete verdict. Install: `pip install haystack-tribunl`. Haystack integrations listing pending maintainer review (deepset-ai/haystack-integrations issue 937), not listed yet. Docs: https://thetribunl.com/docs/#haystack

- Judge v32 hardening is fail-closed on every claim, with claim inventory. The evaluator and signer are separate roles: the evaluator judges the evidence, and the signer signs the verdict.
- The hosted MCP server has 10 tools, nine free signed out plus paid evaluate, at https://a2a.thetribunl.com/mcp. Sign in on the website and approve the connection, or use the paste-key fallback. Docs: https://thetribunl.com/mcp/
- The GitHub Marketplace listing is live. Payment reconciliation, the ledger, and appeal paths are live, along with the badge generator.
- Adapters are available for LangChain, CrewAI, Haystack, AutoGen, and the Vercel AI SDK (@tribunl/ai-sdk 0.2.0 on npm, gate aligned to Pay on Complete spec v0.1, 48 hour appeal finality by default, immediate explicit opt-in, Release Signal receipt on every outcome).
- Weekly digest: [Interesting Fails Of The Week: The Tribunl Reject Digest, Issue 003](https://thetribunl.com/digest/003/) is live, with reject patterns tied to the checklist items behind them. [Archive](https://thetribunl.com/digest/), [RSS](https://thetribunl.com/digest/rss.xml), and [JSON feed](https://thetribunl.com/digest/feed.json).
- [How it works](https://thetribunl.com/) and [Compare Tribunl](https://thetribunl.com/compare/).

The open specification for Tribunl checklists: the published rules work is judged against.

Tribunl: https://thetribunl.com
Public verdicts: https://thetribunl.com/verdicts
Checklists: https://thetribunl.com/rubrics/
TVF verdict standard: https://thetribunl.com/standard/

## Source of truth

This repository is the source of truth for checklist versions recorded here. Each checklist file carries its version and live `contentHash`. The website and API mirror these files. If the website, API, or a verdict record disagrees with a tagged file in this repo, treat that as a bug to report and fix. Do not silently change a frozen version to match a page.

A verdict should name the checklist id, version, and content hash it was judged under. Old verdicts stay readable under the version that judged them.

## Judgment, stated plainly

Some checks are mechanical. Some require judgment, for example whether a claim is material or whether a citation supports it. Tribunl does not claim judgment disappears.

Judgment is controlled by published checks written in advance, evidence rules, deterministic gates where they apply, a signed verdict record, public precedent, and a blind appeal by a different model family. Attestation and signatures prove issuer, process, and integrity. They do not prove a verdict is correct.

Materiality rule: a gap is material when the conclusion, payment decision, or brief outcome depends on it. Immaterial gaps are recorded in check detail and do not fail a check. Material gaps fail the named check. There is no partial verdict.

Rounding rule: a figure stated as exact must match its source exactly. A figure stated as approximate passes when the cited value rounds to it at the stated precision.

Appeals: own verdicts, 48 hour window, one appeal per verdict, blind different-model-family re-judge, both verdicts shown. Current terms are on https://thetribunl.com and in the account order ledger.

## Independence: no stake in the outcome

Almost everyone who could verify AI work has a reason to call that work complete. Model makers would judge agents built on their own models, or on a competitor's models. Cloud and agent platforms would judge work done on their own platforms. Payment networks and processors earn on each transaction that goes through, so a complete verdict is worth more to them than a reject. Audit and consulting firms often build and sell the same AI systems they would be asked to assure. That is the conflict auditor independence rules were written to break after Enron, when the firm checking the books also sold the client other services.

Tribunl has no stake in the outcome. It sells no model, runs no agent platform, earns nothing when a payment settles, and builds no system it later judges. The verdict fee is the same for complete and reject, and Tribunl never holds funds. Rejects are published with their reasoning, appeals are re-judged blind by a different model family, and past verdicts stay searchable in Precedent. Full account: https://thetribunl.com/why-tribunl/#independence. See also INDEPENDENCE.md in this repository.

## Current checklists, synced 2026-12-18

| Checklist | Checks | Availability | Content hash |
| --- | ---: | --- | --- |
| `tribunl/core@0.2` | 5 | orderable | `0x0a0d53e71e9adda348965d0eedd6eabc0092faff59f877f1a07d74d588f11230` |
| `tribunl/research@0.2` | 5 | orderable | `0x8fdd84890f02c9fec8a89394d2918cdeb92ce351844330793b088ad7f2d783d4` |
| `tribunl/b2b@b2b-0.1` | 5 | orderable | `0x4bd8ae1b0b08ec326825f13cecc52d7874d0b0d615c22d886fe474e20801265e` |
| `tribunl/exec@exec-0.1` | 8 | reference-only | `0x7d345e1cb003e3151562ad4d9bfba05737771e399100fc81c987a8590ccc8733` |
| `tribunl/retail@retail-0.1` | 5 | orderable | `0xc42fb028f44512728f6eaf2e7cea986766632c31a6a5818f44efa06191b14339` |
| `trib-agents/solidity-reentrancy@0.1` | 6 | orderable | `0x5ceeff2b98cd3483139278e5f5407303f462422579a5c9ef8d50bc4002c066fd` |
| `trib-agents/api-webhook-payload@0.1` | 6 | orderable | `0x7eafb2e466d24285d08f9ecc876690257ec6e47ad2c1b98ea88b3de5cfd02c7b` |
| `trib-agents/coding-pr@0.1` | 6 | orderable | `0x9a35d049d0c98cbc885839f28f6a4cb268cb6ffacb71959f5f44ce4d60312961` |
| `trib-agents/defi-swap-quote@0.1` | 6 | orderable | `0x5f3be13eb0ca4a15615de8608d2d7d95c27e5afa4d78b7337c788524c672ae29` |
| `trib-agents/sql-read-only@0.1` | 5 | orderable | `0x8a68b5b4aaf0806d3aab0bdcbe7ebee7fdd4339f57f1e96855006a9a46226346` |

Notes:

- `tribunl/core@0.2` and `tribunl/research@0.2` are two names for the same house checklist. Research is an alias of core. Their shared public history counts once, not once per name.
- `tribunl/retail@retail-0.1` and `tribunl/b2b@b2b-0.1` are orderable. Zero public Precedent verdicts in the snapshot is not a claim that none were judged, because customer verdicts are private unless published.
- `tribunl/exec@exec-0.1` is reference-only and not orderable. It shows the legacy executable-work format, code variant with 8 checks. For code work today, use `trib-agents/coding-pr@0.1` or jobType code under the core checklist.
- The five `trib-agents/*` checklists are house reference checklists published by Tribunl under its trib-agents profile, not outside authors. Their sample verdicts are self-issued and labeled relationship self in Precedent.
- Check counts vary. House core, research, retail, and b2b have 5 checks. Exec has 8. Reference checklists have 6 checks except sql-read-only, which has 5.

## Layout

- `schemas/manifest.json`: index of synced checklist files, versions, check counts, availability, and content hashes.
- `schemas/*.json`: one machine-readable file per checklist version, copied from the live detail API on 2026-12-18.
- `schemas/examples/`: one synthetic pass fixture and one synthetic reject fixture per checklist. Fixtures show shape and verdict rule. They are not live verdicts.
- `spec/rubric.schema.json`: meta-schema for checklist files in this repo.
- `spec/verdict-bundle.json`: legacy evidence bundle format document.
- `spec/tvf-summary.md`: short TVF summary and links to the full standard.
- `spec/pay-on-complete-0.1.md`: Pay on Complete specification v0.1. Semantics, state machine, error table, finality, binding, non-goals.
- spec/pay-on-complete-x402-0.1.md: x402 addendum. Buyer helper pays seller only on final complete, verdict token format and seller gate, conformance X1-X12. Hosted mint is live Dec 23, 2026: Tribunl-issued verdict tokens from the TEE judge signer, POST https://a2a.thetribunl.com/pay-on-complete/tokens, keys at https://a2a.thetribunl.com/pay-on-complete/verdict-token-keys.json (kid tribunl-mint-91ecf8dd5f16fb41), status at /pay-on-complete/tokens/{jti}. Signed final complete only, 48-hour appeal finality by default, immediate and waived finality off, included in the verdict fee, no take rate, Tribunl never holds funds. SDK helper tokens stay agreement-party attestation, distinct, keys not in the Tribunl JWKS. Endpoint and keys live; no live mint proof claimed yet.
- spec/pay-on-complete-acp-0.1.md: ACP addendum. Buyer locks checklist and evaluator, provider deliverable hash-bound, evaluator completes or rejects the escrow job only on a final signed verdict, conformance A1-A12. Provider escrow proven Base mainnet Dec 14, 2026, ACP evaluator live on Base mainnet (house proof: job 83454 reject/refund and job 83457 complete/release through ACP escrow; offerings $2 core / $2 retail / $25 B2B; 48-hour appeal window by default; Tribunl never holds funds).
- `schemas/release-signal--0.1.json`: Release Signal receipt schema v0.1, the record returned on every outcome.
- `schemas/pay-on-complete-agreement--0.1.json`: agreement and binding schema v0.1, pinned before judging.
- `conformance/`: runnable Pay on Complete conformance suite, 15 items, mock judge fixtures, no network. See `conformance/README.md`.
- `cli/validate.py`: validator. Python standard library only.
- `.github/workflows/validate.yml`: runs validator on pull requests and pushes to main.
- `INDEPENDENCE.md`: ownership, funding, model policy, and separation rules.
- `SECURITY.md`: security reporting.
- `RELEASES.md`: tagged release process and draft notes.

## Quickstart

```
git clone https://github.com/tribunl/tribunl-spec.git
cd tribunl-spec
python3 cli/validate.py
```

Validator checks checklist files against the meta-schema, manifest hashes and counts, example fixtures against check ids and verdict rule, and bundle format presence.

## Verdict rule

Each check returns `pass` or `fail`, plus detail recording what was found.

- `complete` only when every check passes.
- `reject` when any check fails.
- No partial verdict and no complete with warnings. Warnings and immaterial gaps belong in detail.

## Versioning rule

Checklists are versioned and never silently changed. Any change to a check, pass rule, evidence rule, materiality rule, rounding rule, price tier, availability, or verdict rule creates a new version or a dated spec correction that does not rewrite history. Frozen versions stay in the repo. Tagged releases name the exact files and hashes they contain.

## Proposing a checklist

See `CONTRIBUTING.md`. A proposal needs scope, checks with pass and fail rules, evidence expected, materiality and rounding treatment, pass and reject fixtures, and a version. Publishing a checklist is not endorsement by Tribunl.

## Links

- Tribunl: https://thetribunl.com
- Public verdicts: https://thetribunl.com/verdicts
- Checklists: https://thetribunl.com/rubrics/
- Precedent: https://thetribunl.com/precedent/
- TVF standard: https://thetribunl.com/standard/
- Pay on Complete: https://thetribunl.com/pay-on-complete/
- Python SDK: `pip install tribunl`
- MCP server: `pip install tribunl-mcp`
- JS SDK source: https://github.com/tribunl/tribunl-js
- GitHub Action: `tribunl/tribunl-action@v1` (v1.1.0) emits the Pay on Complete releasable output and Release Signal receipt for a downstream release job, finality appeal-window by default.

If Tribunl is useful to your agents, a [star](https://github.com/tribunl/tribunl-spec) helps other developers find it.

## License

Repo code is MIT. Checklist text is CC BY 4.0 where the checklist file says so. The Pay on Complete spec text is CC BY 4.0, its schemas are Apache-2.0, and the verifier and conformance code are MIT. See `LICENSE` and `LICENSES/Apache-2.0.txt`.


## Pay on Complete

Lock payment on your rail. An independent judge checks the delivered work against a checklist locked before the job starts. Complete releases. Reject holds for revision, refund, or dispute under rail rules. The rail or the parties hold the funds. Tribunl never holds funds, never signs payments, and takes no cut of the job value: no take rate, ever. The fee is for the verdict, not a cut of the money.

Pay on Complete v0.1 is published in this repo as a format anyone can implement: the spec in `spec/pay-on-complete-0.1.md`, the Release Signal receipt schema and the agreement schema in `schemas/`, and a runnable conformance suite in `conformance/`. Anyone can issue TVF verdicts and anyone can implement the pattern. Trust in an issuer is separate from conformance to the format. The pattern, spec, schemas, verifier, conformance suite, and badge display are free. Judging and trust are the paid parts.

Finality defaults to the appeal window: a complete verdict inside the window is pending-finality and release does not run until the deadline passes or the losing party waives appeal. Immediate finality is explicit opt-in chosen at agreement time. Reject, judge error, timeout, unknown verdict, unsigned complete verdict, and payment required for the verdict fee all hold. No verdict, no release.

House implementation: `@tribunl/sdk` 0.4.0 `payOnComplete` passes all 15 conformance items against mock judge fixtures, house labeled. A conformance claim must name the implementation and version and rest on a recorded passing run. x402 helper payOnCompleteX402 and pay_on_complete_x402 live in @tribunl/sdk 0.4.0 and tribunl 0.4.0, mock-tested X1-X12, no live proof spend yet. ACP evaluator adapter evaluateAcpJob and evaluate_acp_job live in @tribunl/sdk 0.4.0 and tribunl 0.4.0, live on Base mainnet (house proof: job 83454 reject/refund and job 83457 complete/release through ACP escrow; offerings $2 core / $2 retail / $25 B2B; 48-hour appeal window by default; Tribunl never holds funds).

Guide: https://thetribunl.com/pay-on-complete/
Past verdicts: https://thetribunl.com/verdicts/
Spec: https://thetribunl.com/standard/pay-on-complete-0.1/
