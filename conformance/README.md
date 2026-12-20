# Pay on Complete conformance suite

Runnable conformance tests for Pay on Complete spec v0.1
(`spec/pay-on-complete-0.1.md`, section 10). Mock judge fixtures
only: no network, no spend, no live judging, no trials.

Tribunl: https://thetribunl.com
Guide: https://thetribunl.com/pay-on-complete/
Public verdicts: https://thetribunl.com/verdicts/

## Run it against the house implementation

The house implementation is `@tribunl/sdk` (JavaScript). With the
package installed:

```
npm install @tribunl/sdk
node conformance/pay-on-complete-conformance.mjs
```

Against a local SDK build instead of an installed package:

```
node conformance/pay-on-complete-conformance.mjs --sdk-path /path/to/sdk/dist/esm/index.js
```

`TRIBUNL_SDK_PATH` works in place of `--sdk-path`. The house
adapter wraps the SDK client with a mocked fetch that speaks the
Tribunl bridge task protocol, so the run never touches the
network.

## Output

One JSON object on stdout, exit code 0 when every item passes,
1 otherwise:

```json
{
  "implementation": "@tribunl/sdk",
  "version": "0.2.0",
  "specVersion": "0.1",
  "passed": ["complete-immediate-releases-once", "reject-holds"],
  "failed": [],
  "house": true
}
```

`passed` lists the item ids that passed. `failed` lists
`{ "id", "error" }` entries. `house` is true for Tribunl house
implementations. House implementations are labeled house until an
outside implementation passes. A conformance claim must name the
implementation and version and rest on a recorded passing run of
all 15 items.

## The 15 items

| Id | Item |
|---|---|
| complete-immediate-releases-once | Complete with immediate finality releases exactly once, full receipt |
| reject-holds | Reject holds, release never runs, failed checks present |
| pending-finality-finalize | Appeal window pending-finality, finalize after deadline releases once |
| appeal-waiver-finalizes | Appeal waiver finalizes inside the window |
| duplicate-sequential | Duplicate sequential call: one judging, one release |
| duplicate-concurrent | Duplicate concurrent calls: one judging, one release |
| payment-required-holds | Payment required holds with checkout reference, no release |
| judge-error-timeout-holds | Judge error and poll timeout hold, no release |
| unknown-verdict-holds | Unknown verdict value holds, no release |
| unsigned-verdict-holds | Unsigned verdict (missing leaf or signer) holds, no release |
| release-failure-no-retry | Release throws and rejects: release-failed, no automatic retry, duplicate does not re-run |
| validation-errors | Missing deliverable, brief, job value, checklist, or release callback: validation error, no judging |
| revised-deliverable-new-agreement | Reject then revised deliverable under a new key judges again and can release |
| api-key-never-in-output | API key never appears in result, receipt, or error text |
| prior-apis-unchanged | Existing surface APIs unchanged, all prior exports still load |

## Run it against another implementation

Write an adapter module that exports `createAdapter()` returning:

```js
{
  name,          // implementation name
  version,       // implementation version
  house,         // false for outside implementations
  exports,       // module namespace, checked by prior-apis-unchanged
  priorExports,  // optional: export names that must still load
  createClient({ apiKey, scenario }) {
    return {
      payOnComplete(input) { /* your implementation */ },
      judgeCalls() { /* judging submissions so far */ },
    };
  },
}
```

Then:

```
node conformance/pay-on-complete-conformance.mjs --adapter ./my-adapter.mjs
```

`scenario` is a mock judge fixture, or a function returning one.
Your adapter translates it to your own mock judge:

- `{ kind: "verdict", verdict, leaf, signer, checks }`
- `{ kind: "payment-required" }`
- `{ kind: "judge-error" }`
- `{ kind: "timeout" }`

The input and result shapes are the spec shapes: input carries
`checklist`, `brief`, `deliverable`, `sources`, `jobValueUsd`,
`release`, and optional `finality`, `appealWaived`,
`idempotencyKey`, `rail`, `railJobId`, `poll`, and `now`. The
result carries `state`, `released`, `receipt` (the Release
Signal, `schemas/release-signal--0.1.json`), `paymentRequired`,
`error`, and `finalize()`.

## Rules the suite enforces

Complete releases exactly once. Reject never does. Judge error,
timeout, unknown verdict, unsigned complete verdict, and payment
required for the verdict fee all hold. Finality defaults to the
appeal window, immediate is explicit opt-in, a waiver finalizes.
The rail or the parties hold the funds. Tribunl never holds
funds, never signs payments, and takes no cut of the job value:
no take rate, ever. Anyone can implement this pattern and anyone
can issue TVF verdicts. The pattern, spec, schemas, verifier, and
this suite are free. Judging and trust are the paid parts.

## License

MIT. The spec text is CC BY 4.0 and the schemas are Apache-2.0.
