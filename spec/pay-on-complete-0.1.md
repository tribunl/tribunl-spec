# Pay on Complete specification v0.1

Status: version 0.1, published 2026-12-20. This document is the
versioned specification for the Pay on Complete pattern. It is built
on TVF (Tribunl Verdict Format), the verdict format published at
https://thetribunl.com/standard/. Anyone can issue TVF verdicts and
anyone can implement this pattern. Trust in an issuer is a separate
decision from conformance to this format.

Tribunl: https://thetribunl.com
Guide: https://thetribunl.com/pay-on-complete/
Public verdicts: https://thetribunl.com/verdicts/

## 1. The pattern in one line

Pay on Complete: lock payment on your rail, an independent judge
checks the delivered work against a checklist locked before the job
starts, complete releases, reject holds.

Three names, three layers:

- **Pay on Complete** is the pattern. Plain words, buyer language.
  Anyone can say it. The phrase means these semantics: checklist
  locked first, independent judge, signed verdict, appeal finality,
  fail closed.
- **Release Signal** is the receipt. The signed record returned on
  every outcome: verdict, checklist hash, deliverable hash, leaf,
  signer, appeal deadline, finality state, release state. Schema:
  `schemas/release-signal--0.1.json`.
- **TVF** is the statute under both. Leaf v1 forever, anyone can
  issue, trust list separate from format, no score mandated.
  Pay on Complete is the first named pattern built on TVF.
  Precedent is the case law that shows the pattern working, rejects
  included.

The reason the pattern exists: model makers, platforms, payment
networks, and audit firms have a stake in complete. An independent
judge has none. The verdict fee is the same for complete and
reject, and the judge earns nothing when a payment settles.

## 2. Money rules

- The rail or the parties hold the funds. Tribunl never holds
  funds. An implementation of this pattern never holds job funds
  and never signs payments. The release step is the caller's own
  rail code.
- No take rate. The fee is for the verdict, not a cut of the money.
  House judging prices at publication: $2 core and retail verdict,
  $25 B2B verdict flat at any order size, $0.25 fast verdict,
  micropayment checks $0.01 to $0.02. Prices are the house judge's
  prices, not part of the format. Another issuer sets its own.
- Verdict fee and job funds never mix. Paying for judging is a
  separate payment from releasing job money.
- Partial payments are milestones only. Each milestone is its own
  agreement, checklist, and verdict. One verdict never splits into
  percentages.

## 3. Free and paid

Free, forever, because standards spread by being free to adopt:
the pattern, this spec, the Release Signal schema, the agreement
schema, the TVF format and schemas, the reference verifier, the
conformance test suite, the badge display, and reputation and
Precedent lookup.

Paid, because judging and trust are the product: judging, the
Tribunl trust list entry, attested roots, watching, and appeals.

Anyone can issue TVF verdicts. Nobody has to trust an issuer. Fake
claims fail trust list, root, and record checks.

## 4. Terms

- **Agreement**: the binding record created before judging. It pins
  the parties, the rail job, the checklist, the deliverable, the
  job value, and the finality choice. Schema:
  `schemas/pay-on-complete-agreement--0.1.json`.
- **Checklist**: the published rules the work is judged against,
  pinned by id, version, and content hash at agreement time. A
  checklist that changes after pinning is a different checklist.
- **Deliverable**: the delivered work, bound by hash.
- **Judge**: the independent evaluator that returns complete or
  reject against the pinned checklist. Complete only when every
  check passes. Reject when any check fails. No partial verdict.
- **Release**: the caller's own rail action that pays the seller,
  releases funds on the rail, or marks an invoice payable. The
  implementation invokes it; the rail executes it.
- **Finality**: when a complete verdict may release. See section 7.
- **Receipt**: the Release Signal, returned on every outcome,
  including holds. Unknown upstream fields are null, never
  invented.

## 5. Semantics

1. Complete releases. The release callback runs exactly once per
   agreement, after a signed complete verdict that is final under
   section 7. It receives an idempotency key to pass to the rail.
2. Reject holds. Release never runs. The receipt carries the
   failed checks so the seller can revise. A revised delivery is a
   new agreement with a new deliverable hash and a new verdict.
3. Fail closed. Judge error, poll timeout, a complete verdict that
   is unsigned (missing leaf or signer), an unknown verdict value,
   and payment required for the verdict fee all hold: state
   `held`, release never runs, reason named in the result. No
   verdict, no release. Wrong information must never come back
   complete, and no verdict means no release.
4. Validation errors (missing brief, deliverable, job value,
   unknown checklist, missing release callback, unknown finality
   value) fail before judging with a named validation error.
   Release never runs and no judging is submitted.
5. Release callback failure: if release throws or rejects, the
   result state is `release-failed`, released is false, and the
   error is captured. The wrapper does not retry release on its
   own and a duplicate call does not re-run it. The caller retries
   on their rail with the same idempotency key.
6. A hold is a result, not an exception. Only validation errors
   throw. Every other outcome returns a result with a receipt.
7. Binding: a complete verdict releases only the job it judged.
   The receipt carries the binding fields in section 8, and a
   mismatch between agreement and receipt holds.
8. Key handling: an API key comes from client config or
   environment only, never as a pay-on-complete argument, never
   logged, never in the receipt, result, or error text. Error text
   that contains the key is scrubbed before it is returned.

Reference shape (JavaScript, house implementation
`@tribunl/sdk` 0.2.0):

```js
const result = await client.payOnComplete({
  checklist: "core-research", jobValueUsd: 500,
  brief, deliverable, sources,
  release: ({ idempotencyKey }) => paySeller(idempotencyKey),
});
```

Other surfaces (Python, framework gates, CI actions, rails) copy
this contract. They do not invent their own semantics.

## 6. State machine

States: `pending-finality`, `released`, `held`, `release-failed`.
The receipt fields `state` and `releaseState` carry the same value
in v0.1.

```
                 validation error
        start ----------------------> throws, no judging, no release
          |
          | submit for judging
          v
       judging
          |
          +-- reject ----------------> held (reason: reject)
          +-- payment required ------> held (reason: payment-required)
          +-- judge error -----------> held (reason: error)
          +-- poll timeout ----------> held (reason: timeout)
          +-- unknown verdict -------> held (reason: unknown-verdict)
          +-- complete, unsigned ----> held (reason: unsigned-verdict)
          |
          +-- complete, signed, final
          |       |
          |       +-- release ok ----> released
          |       +-- release throws -> release-failed
          |
          +-- complete, signed, inside appeal window,
                  finality appeal-window, no waiver
                          |
                          v
                   pending-finality (reason: appeal-window)
                          |
                          +-- finalize() before deadline, no waiver
                          |       -> pending-finality (unchanged)
                          +-- finalize() at or after deadline,
                          |   or with appeal waiver
                          |       +-- release ok ----> released
                          |       +-- release throws -> release-failed
                          +-- duplicate call, same key, after
                              deadline or with waiver: same as
                              finalize()
```

Rules:

- `released`, `held`, and `release-failed` are terminal for the
  agreement. `finalize()` on a terminal state returns the result
  unchanged and never re-runs release.
- `pending-finality` never re-judges and never re-charges when
  finalized. Finalizing runs release exactly once.
- Release is attempted at most once per agreement by the wrapper,
  across duplicate calls, concurrent calls, and finalize calls.
- A revised deliverable after reject is a new agreement, not a
  transition of the held one.

## 7. Finality

- Default finality is `appeal-window`. A complete verdict inside
  the appeal window (48 hours from judging in the house
  implementation) returns state `pending-finality` and release
  does not run yet. Calling `finalize()` on the result after the
  appeal deadline, or calling pay-on-complete again with the same
  idempotency key after the deadline, runs release exactly once.
  An explicit appeal waiver from the losing party also finalizes,
  either at agreement time or passed to `finalize()`. Only set a
  waiver flag with a real waiver.
- Finality `immediate` is explicit opt-in chosen at agreement
  time, never after seeing the verdict. It releases on complete.
  A later appeal can change the record and reputation, not money
  already released. Copy that offers immediate finality must say
  this plainly.
- Appeals in the house implementation: own verdicts, 48 hour
  window, one appeal per verdict, blind re-judge by a different
  model family, both verdicts shown. Appeal terms are the house
  judge's terms, not part of the format, but an implementation
  that claims appeal-window finality must name its window length
  and deadline in the receipt (`appealDeadline`).

## 8. Binding and idempotency

Agreement and receipt binding fields: agreement id, idempotency
key, rail, rail job id, buyer, seller, checklist id, checklist
hash, deliverable hash, and job value. The receipt also carries
verdict id, task id, job id, evidence reference, leaf, receipt
URL, signer, judged-at time, appeal deadline, finality, and
failed checks. See the schemas for exact fields and types.

- The dedupe key is the caller idempotency key when given, else
  the agreement id, else a hash of checklist, brief, deliverable,
  and job value.
- Duplicate and concurrent calls with the same key on one client
  return the same result, judge once, and release at most once.
- Cross-process dedupe is the rail's job, using the idempotency
  key passed to the release callback. The release callback always
  receives that key.
- Replay across jobs must fail: a complete verdict presented for
  another agreement, rail job, checklist hash, or deliverable hash
  does not release. Verify binding fields before release.
- Checklist drift holds: checklist id, version, and hash are
  pinned at agreement creation. A verdict under a different hash
  than the agreement pinned does not release that agreement.

## 9. Error table

| Outcome | State | Reason | Release runs | Caller next step |
|---|---|---|---|---|
| Complete, immediate, or window passed, or waived | `released` | null | once | none |
| Complete, inside appeal window | `pending-finality` | `appeal-window` | not yet | finalize after deadline or waiver |
| Reject | `held` | `reject` | never | seller revises, new agreement |
| Payment required for verdict fee | `held` | `payment-required` | never | pay checkout, resume task, new call |
| Judge error | `held` | `error` | never | resume task or retry new agreement |
| Poll timeout | `held` | `timeout` | never | resume task or retry new agreement |
| Unknown verdict value | `held` | `unknown-verdict` | never | treat as hold, report upstream |
| Complete but unsigned | `held` | `unsigned-verdict` | never | treat as hold, report upstream |
| Release callback throws or rejects | `release-failed` | `release-failed` | attempted once | retry rail with same idempotency key |
| Validation error | throws | n/a | never | fix input |

Payment required carries a checkout reference in the result so the
caller can pay the verdict fee and resume. It never fails
silently, and paid work never fails for concurrency: queue
position surfaces instead, and limits bite before payment, never
pay-then-fail-and-refund.

## 10. Conformance

An implementation is Pay on Complete conformant at v0.1 when it
passes all 15 items in the runnable suite in `conformance/`:

1. `complete-immediate-releases-once`: Complete with immediate finality releases exactly once and
   returns a full receipt.
2. `reject-holds`: Reject holds, release never runs, failed checks present.
3. `pending-finality-finalize`: Complete inside appeal window is pending-finality, release does
   not run, finalize after deadline releases once.
4. `appeal-waiver-finalizes`: Appeal waiver finalizes inside the window.
5. `duplicate-sequential`: Duplicate sequential call, same key: one judging, one release,
   same result.
6. `duplicate-concurrent`: Duplicate concurrent calls, same key: one judging, one release.
7. `payment-required-holds`: Payment required holds with checkout reference, no release.
8. `judge-error-timeout-holds`: Judge error and poll timeout hold, no release.
9. `unknown-verdict-holds`: Unknown verdict value holds, no release.
10. `unsigned-verdict-holds`: Unsigned verdict (missing leaf or signer) holds, no release.
11. `release-failure-no-retry`: Release throws and release rejects: release-failed, no
    automatic retry, duplicate call does not re-run release.
12. `validation-errors`: Missing deliverable, brief, job value, checklist, or release
    callback: validation error, no judging, no release.
13. `revised-deliverable-new-agreement`: Reject then revised deliverable under a new key judges again
    and can release.
14. `api-key-never-in-output`: API key never appears in result, receipt, or error text.
15. `prior-apis-unchanged`: Existing surface APIs unchanged: no signature changes, all
    prior exports still load.

The suite runs against mock judge fixtures. No network, no spend,
no live judging. It prints a JSON result naming the
implementation, its version, the spec version, passed and failed
item ids, and whether the implementation is a house
implementation. House implementations are labeled house until an
outside implementation passes. A conformance claim must name the
implementation and version and rest on a recorded passing run.

## 11. Versioning

- This spec is versioned. Version 0.1 files are frozen once
  published: `spec/pay-on-complete-0.1.md`,
  `schemas/release-signal--0.1.json`, and
  `schemas/pay-on-complete-agreement--0.1.json`. A change to
  semantics, states, reasons, binding fields, or finality rules
  creates a new version. It does not rewrite 0.1.
- Receipts and agreements should name the spec version they were
  produced under (`specVersion: "0.1"`).
- Schema file hashes are recorded in `schemas/manifest.json` so a
  reader can pin exact bytes.

## 12. Non-goals

- Tribunl never holds job funds, in any version of this pattern.
  The rail or the parties hold the funds.
- No take rate and no percentage pricing. The verdict fee is
  flat.
- No payment signing by the judge or by any adapter.
- No new judge logic per rail. One semantics, thin adapters.
- No score mandated. The verdict is complete or reject, with check
  detail. Reputation is a public record, not a score.
- No conformance claim without a recorded passing run against a
  named implementation and version.
- Sample code is sample code. It is not a partner claim, and a
  rail named in an example has not endorsed the pattern unless it
  says so itself.

## 13. License

This specification text is CC BY 4.0. The schemas in `schemas/`
are Apache-2.0. The reference verifier and the conformance suite
code are MIT. Checklist text is CC BY 4.0 where the checklist file
says so.
