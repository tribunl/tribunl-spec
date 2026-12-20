# Releases

Tribunl: https://thetribunl.com
Public verdicts: https://thetribunl.com/verdicts

Tagged releases name the exact checklist files, versions, check counts, availability, and content hashes they contain. A tag is a point-in-time spec snapshot. It does not rewrite older verdicts.

## Draft release notes: pay-on-complete-0.1

Pay on Complete specification v0.1, 2026-12-20.

- Published the pattern as a versioned format anyone can implement: `spec/pay-on-complete-0.1.md` with semantics, state machine, error table, finality rules, binding fields, and non-goals.
- Added `schemas/release-signal--0.1.json` and `schemas/pay-on-complete-agreement--0.1.json`, with synthetic fixtures in `schemas/examples/` and hashes recorded in `schemas/manifest.json`.
- Added the runnable conformance suite in `conformance/`: 15 items, mock judge fixtures, no network, JSON result naming implementation, version, spec version, passed and failed ids, and house label.
- House run: `@tribunl/sdk` 0.2.0 passes 15 of 15, house labeled. SDK test suite 29 of 29.
- License line: spec text CC BY 4.0, schemas Apache-2.0, verifier and conformance code MIT.
- Money rules unchanged: the rail or the parties hold the funds, Tribunl never holds funds, no take rate.

## Draft release notes: spec-2026-12-18

Tribunl spec sync to production, 2026-12-18.

- Repo is source of truth. Website and API mirror tagged files and hashes.
- Added current house checklists: core, research alias, retail, b2b, exec reference-only.
- Added five trib-agents house reference checklists with exact checks, counts, versions, and content hashes.
- Corrected check-count claims. Counts vary by checklist.
- Stated materiality judgment plainly and how it is controlled.
- Added independence and security docs.
- Validator remains Python standard library only and runs in CI.

Checklist hashes are listed in `schemas/manifest.json` and README.
