# Pay on Complete on x402, v0.1 addendum

Status: staging, Dec 20, 2026. Not yet published. This addendum
extends Pay on Complete v0.1 (`spec/pay-on-complete-0.1.md`)
with the x402 rail pattern and the verdict token format. House
implementations: `@tribunl/sdk` 0.3.0 (JS) and `tribunl` 0.3.0
(Python), prepared, not yet published. No live proof payment
has been run under this addendum yet.

## 1. Pattern

x402 is pay per request, not escrow. Nothing in this addendum
changes that. The buyer agent holds the funds until the verdict
is complete, then its own wallet signs the x402 payment to the
seller endpoint. Tribunl never holds funds, never signs
payments, and takes no cut of the job value. The verdict fee is
the usual price, $2 core and retail, $25 B2B, paid separately
from job funds.

Sequence:

1. Buyer and seller agree the checklist, amount, asset,
   network, payee, and resource before work starts. The
   checklist is locked before judging, as in the base spec.
2. Seller delivers. Buyer judges the deliverable with
   payOnComplete semantics: complete, reject, or held, with
   appeal finality defaulting to the 48 hour window.
3. Only on a final complete verdict does the buyer request the
   seller endpoint, read the 402 challenge, and check that an
   accept entry matches the agreed amount, asset, network, and
   payee exactly. Any mismatch fails closed: nothing is signed.
4. The buyer signs the x402 payment with its own wallet and
   retries with `PAYMENT-SIGNATURE`, the verdict token in
   `x-tribunl-verdict-token`, and an `Idempotency-Key`.
5. The seller verifies the verdict token and the payment
   before serving or releasing anything. Either failing means
   no serve, no release.

Reject, judge error, timeout, unsigned verdict, unknown
verdict, payment required for the verdict fee, and
pending-finality all send no payment. Duplicate buyer calls
with the same idempotency key judge once and pay at most once.

## 2. Verdict token format v1

```
tvt1.<base64url header>.<base64url claims>.<base64url signature>
```

Header: `{"alg": "ES256" | "HS256", "kid": string, "typ":
"tribunl-verdict-token", "v": 1}`. The signature covers the
ASCII bytes of `tvt1.<header>.<claims>`. ES256 signatures are
raw r||s, 64 bytes. HS256 is for shared-secret deployments
between parties who already share a secret; ES256 with a
published public key is the issuer form. Token signing keys
are isolated from payment keys and from the TVF signer until a
separate decision names a Tribunl token key. Adapters never
sign payments, and no implementation ships a Tribunl key.

Claims (schema: `schemas/verdict-token--0.1.json`): issuer,
agreement id (`sub` and `agreementId`), nonce (`jti`), issued
at and expiry (1 hour default, 24 hour maximum), verdict
(always `complete`), idempotency key, checklist id and hash,
deliverable hash, TVF leaf, verdict signer, verdict and job
ids, amount in atomic units as a decimal string, asset,
network, payee, resource, finality, appeal deadline, and
appeal waiver flag.

A token is only minted for a signed complete verdict. Reject,
held, and unsigned outcomes never mint. Minting is an issuer
or agreement-party act with an injected signer; the SDKs ship
claim building, minting with a caller signer, and
verification, never a Tribunl signing key.

## 3. Seller verification

Verification fails closed, in this order, with a named reason:
`missing-token`, `malformed-token`, `unknown-key`,
`bad-signature`, `verdict-not-complete`, `expired-token`,
`token-not-yet-valid` (issued more than 5 minutes in the
future), `binding-mismatch`, `pending-finality`, `replay`.

Binding: every expected field the seller supplies must match
the claims. Amount compares as an integer in atomic units.
Asset, network, payee, hashes, and ids compare
case-insensitively. Resource compares exactly.

Finality: by default a token whose verdict is still inside
its appeal window (finality `appeal-window`, deadline not
passed, no waiver) is denied as `pending-finality`. A seller
may opt out only when the agreement chose immediate release
knowingly. Immediate finality is explicit opt-in at agreement
time, as in the base spec: a later appeal can change the
record and reputation, not money already released.

Replay: the nonce is single-use. The seller records nonces
until token expiry, persisted across restarts in production.
A retry carrying the same idempotency key as the first use is
a safe duplicate. The same nonce under a different
idempotency key is a replay and is denied.

## 4. Conformance additions

An implementation claiming x402 Pay on Complete conformance
passes the base 15 items plus:

- X1. Complete verdict pays the seller endpoint exactly once,
  verdict token and idempotency key attached.
- X2. Reject verdict sends no payment and makes no seller
  request.
- X3. Appeal-window complete sends no payment until finalize
  after the deadline or with a real waiver.
- X4. A 402 challenge that mismatches the agreed amount,
  asset, network, or payee signs nothing.
- X5. Duplicate and concurrent buyer calls pay at most once.
- X6. Token claims refuse reject and unsigned verdicts.
- X7. Seller gate denies missing, malformed, unknown-key, and
  bad-signature tokens.
- X8. Seller gate denies expired tokens and binding
  mismatches, including amount and payee.
- X9. Seller gate denies pending-finality tokens by default
  and accepts waived, deadline-passed, and immediate tokens.
- X10. Nonce replay under a different idempotency key is
  denied; the same key is a safe duplicate.
- X11. A token minted by one conformant implementation
  verifies in another (cross-language fixture).
- X12. The API key and any wallet key never appear in the
  token, receipt, or result.

House results Dec 20, 2026, mock only, no spend: JS 12 new
tests pass (41 of 41 total), Python 12 new tests pass (195
total, 1 skipped), including JS-minted HS256 and ES256 fixture
tokens verified in Python.

## 5. Non-goals

No escrow claim for x402. No Tribunl custody, payment
signing, or take rate. No hosted token mint endpoint in this
addendum: minting with an injected signer ships in the SDKs,
and a Tribunl-issued token service is a separate decision
with its own key ceremony. No proof payment is authorized by
this document.
