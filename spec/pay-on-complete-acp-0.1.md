# Pay on Complete on ACP v0.1 addendum

Status: version 0.1, staged 2026-12-20. Addendum to the Pay on
Complete specification v0.1 for Virtuals ACP escrow jobs where
Tribunl (or any TVF issuer) is the named third-party evaluator.
Anyone can implement this pattern. Trust in an issuer is a
separate decision from conformance.

Tribunl: https://thetribunl.com
Guide: https://thetribunl.com/pay-on-complete/

## 1. Roles

- Buyer: creates the ACP job, names the evaluator wallet as
  `evaluatorAddress` at creation, locks the checklist hash into
  the job requirement before funding, funds escrow on ACP.
- Provider: sets budget, delivers the work, submits the
  deliverable bound by hash to the agreement.
- Evaluator: independent of both parties. Judges the submitted
  deliverable against the locked checklist and calls ACP
  `complete(reason)` only on a final signed complete verdict,
  `reject(reason)` only on a final signed reject verdict. ACP
  escrow releases to the provider or refunds the buyer under
  ACP's own rules. The evaluator never holds job funds.

Skip-evaluation and self-evaluation ACP modes are not Pay on
Complete: the evaluator must be a third party named before
funding, and the checklist must be locked before judging.

## 2. Agreement binding

The requirement carries the agreement: checklist id and hash,
brief hash, escrow amount in atomic units, asset, network,
provider, evaluator, finality choice, idempotency key. Before
judging, the evaluator verifies the on-chain job matches the
agreement on provider, evaluator, amount, asset, and network,
the brief hashes to the locked brief hash, and the job status
is funded or submitted. Any mismatch holds with a named
`binding-mismatch` reason: no judging, no terminal action.

## 3. Finality

Both ACP terminal actions are final on-chain, so both wait for
the 48 hour appeal window by default. A complete verdict
inside the window does not complete the job; a reject verdict
inside the window does not reject it. `finalize()` after the
appeal deadline, or with a real appeal waiver, runs the
terminal action exactly once and never re-judges. Finality
"immediate" is explicit opt-in chosen at agreement time; a
later appeal can change the record, not money already moved.

## 4. Fail closed

Judge error, poll timeout, unsigned complete verdict, unknown
verdict value, payment required for the verdict fee, binding
mismatch, and replay of a finalized job with a different
deliverable all hold: no complete, no reject, reason named in
the result and the Release Signal receipt (rail `acp`, rail
job id bound). A terminal-action failure is `action-failed`,
never retried silently; the caller retries with the same
idempotency key. Duplicate evaluation of the same job and
deliverable returns the prior result; the terminal action
runs at most once.

## 5. Money rules

The rail holds the funds. The adapter never holds funds and
never signs: every ACP action is the caller's own callback,
signed by the caller's wallet. No take rate. The verdict fee
is the house flat price ($2 core and retail, $25 B2B at
publication), never a cut of escrow. Any ACP protocol or
evaluator fee split is ACP's, set by ACP, and is not part of
this pattern. The terminal-action reason carries the verdict,
checklist, leaf, and receipt reference so the release or
refund is auditable from the ACP record alone.

## 6. Conformance A1-A12

A1 buyer locks checklist hash and names evaluator at creation.
A2 evaluator independent of provider, enforced.
A3 provider submit binds deliverable hash.
A4 final signed complete completes the job exactly once, with
evidence reason and Release Signal receipt.
A5 final signed reject rejects the job; refund is ACP's path.
A6 appeal window holds complete until finalize; duplicate
finalize does not re-run the action.
A7 appeal window holds reject until deadline or waiver.
A8 binding mismatch holds, named, no judging, no action.
A9 unsigned complete holds, no terminal action.
A10 duplicate evaluate returns prior result, action once.
A11 replay with a different deliverable after terminal holds.
A12 terminal-action failure is action-failed; retry settles.

House implementation: `@tribunl/sdk` 0.4.0
(`createAcpPayOnCompleteJob`, `submitAcpDeliverable`,
`evaluateAcpJob`) and `tribunl` 0.4.0
(`create_acp_pay_on_complete_job`, `submit_acp_deliverable`,
`evaluate_acp_job`), mock-tested A1-A12 in both languages.
ACP escrow as provider was proven on Base mainnet Dec 14,
2026. The third-party evaluator path has no live proof job
yet; copy must not claim one until it runs.
