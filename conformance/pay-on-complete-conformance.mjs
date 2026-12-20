#!/usr/bin/env node
/**
 * Pay on Complete conformance suite, spec v0.1.
 *
 * Runs the 15 conformance items from spec/pay-on-complete-0.1.md
 * section 10 against an implementation adapter, using mock judge
 * fixtures only. No network, no spend, no live judging.
 *
 * Adapter interface (what an implementation under test provides):
 *
 *   {
 *     name: string,            // implementation name
 *     version: string,         // implementation version
 *     house: boolean,          // true for Tribunl house implementations
 *     exports: object,         // module namespace, for prior-apis-unchanged
 *     priorExports?: string[], // export names that must still load
 *     createClient({ apiKey, scenario }) -> {
 *       payOnComplete(input) -> Promise<result>,
 *       judgeCalls() -> number  // judging submissions so far
 *     }
 *   }
 *
 * `scenario` is a mock judge fixture, or a function returning one
 * (called per judging poll, so a test can change the verdict
 * between calls):
 *
 *   { kind: "verdict", verdict, leaf, signer, checks }
 *   { kind: "payment-required" }   // verdict fee unpaid, checkout due
 *   { kind: "judge-error" }
 *   { kind: "timeout" }            // judge never finishes in time
 *
 * The house adapter below wraps @tribunl/sdk with a mocked fetch
 * that speaks the Tribunl bridge task protocol. Other
 * implementations translate the same scenarios to their own mock
 * judge.
 *
 * CLI:
 *   node pay-on-complete-conformance.mjs [--sdk-path <path-to-sdk-entry>]
 *   node pay-on-complete-conformance.mjs --adapter <path-to-adapter-module>
 *
 * An adapter module must export `createAdapter()` (sync or async)
 * returning an adapter as above. Without --adapter, the house
 * adapter runs against @tribunl/sdk, imported from --sdk-path, the
 * TRIBUNL_SDK_PATH environment variable, or the installed
 * "@tribunl/sdk" package, in that order.
 *
 * Output: one JSON object on stdout:
 *   { implementation, version, specVersion: "0.1",
 *     passed: [ids], failed: [{ id, error }], house }
 * Exit code 0 when every item passes, 1 otherwise.
 *
 * License: MIT.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const SPEC_VERSION = "0.1";

const API_KEY = "conformance-test-key-secret-value";
const JUDGED_AT = "2026-01-01T00:00:00.000Z";
const JUDGED_MS = Date.parse(JUDGED_AT);
const DEADLINE_MS = JUDGED_MS + 48 * 60 * 60 * 1000;
const LEAF = "0x" + "ab".repeat(32);
const SIGNER = "0x" + "22".repeat(20);
const CHECKOUT_URL = "https://checkout.example/pay";

/** Mock judge fixtures. */
export const SCENARIOS = {
  complete: () => ({ kind: "verdict", verdict: "complete" }),
  reject: () => ({
    kind: "verdict",
    verdict: "reject",
    checks: [{ id: "claims-cited", result: "fail", detail: "detail" }],
  }),
  unknownVerdict: () => ({ kind: "verdict", verdict: "maybe" }),
  unsigned: () => ({ kind: "verdict", verdict: "complete", leaf: null, signer: null }),
  paymentRequired: () => ({ kind: "payment-required" }),
  judgeError: () => ({ kind: "judge-error" }),
  timeout: () => ({ kind: "timeout" }),
};

/**
 * House adapter: wraps @tribunl/sdk with a mocked fetch. The mock
 * bridge accepts a task submission (POST) and answers task polls
 * (GET .../tasks/<id>) from the current scenario fixture.
 */
export async function createHouseAdapter({ sdkPath } = {}) {
  const specifier = sdkPath
    ? pathToFileURL(path.resolve(sdkPath)).href
    : process.env.TRIBUNL_SDK_PATH
      ? pathToFileURL(path.resolve(process.env.TRIBUNL_SDK_PATH)).href
      : "@tribunl/sdk";
  const sdk = await import(specifier);

  let name = "@tribunl/sdk";
  let version = "unknown";
  const entryPath = sdkPath ?? process.env.TRIBUNL_SDK_PATH;
  if (entryPath) {
    // dist/esm/index.js -> ../../package.json; src entry -> ../package.json.
    for (const rel of ["../../package.json", "../package.json"]) {
      try {
        const pkg = JSON.parse(
          await readFile(path.resolve(path.dirname(entryPath), rel), "utf8"),
        );
        if (pkg.name) name = pkg.name;
        if (pkg.version) version = pkg.version;
        break;
      } catch {
        // try the next candidate
      }
    }
  } else {
    try {
      const pkg = await import("@tribunl/sdk/package.json", {
        with: { type: "json" },
      });
      name = pkg.default.name ?? name;
      version = pkg.default.version ?? version;
    } catch {
      // version stays "unknown"; the run still reports honestly.
    }
  }

  return {
    name,
    version,
    house: true,
    exports: sdk,
    createClient({ apiKey, scenario }) {
      let submits = 0;
      const current = () =>
        typeof scenario === "function" ? scenario() : scenario;
      const reply = (json) => ({
        status: 200,
        text: async () => JSON.stringify(json),
      });
      const fetchImpl = async (url, init) => {
        if ((init?.method ?? "GET") === "POST") {
          submits += 1;
          return reply({ result: { task: { id: "task-1" } } });
        }
        const s = current();
        if (s.kind === "payment-required") {
          return reply({
            id: "task-1",
            status: {
              state: "TASK_STATE_AUTH_REQUIRED",
              message: {
                parts: [{ text: `Pay here: ${CHECKOUT_URL} $2.00` }],
              },
            },
          });
        }
        if (s.kind === "judge-error") {
          return reply({
            id: "task-1",
            status: {
              state: "TASK_STATE_FAILED",
              message: { parts: [{ text: "judging failed" }] },
            },
          });
        }
        if (s.kind === "timeout") {
          return reply({ id: "task-1", status: { state: "TASK_STATE_WORKING" } });
        }
        const verdict = s.verdict ?? "complete";
        const leaf = s.leaf === undefined ? LEAF : s.leaf;
        const signer = s.signer === undefined ? SIGNER : s.signer;
        return reply({
          id: "task-1",
          status: { state: "TASK_STATE_COMPLETED" },
          artifacts: [
            {
              name: "tribunl-verdict-text",
              parts: [{ text: `${verdict}: summary` }],
            },
            {
              name: "tribunl-verdict-data",
              parts: [
                {
                  data: {
                    verdict,
                    leaf,
                    rubricVersion: "core@1.0.0",
                    receiptUrl: "https://thetribunl.com/verdicts/task-1",
                    tvfSigner: signer,
                    evidenceBundle: {
                      jobId: 9000000011,
                      verdict,
                      evidenceHash: "0x" + "11".repeat(32),
                      evaluator: signer,
                      judgedAt: JUDGED_AT,
                      checks: s.checks ?? [
                        {
                          id: "claims-cited",
                          result: verdict === "complete" ? "pass" : "fail",
                          detail: "detail",
                        },
                      ],
                    },
                  },
                },
              ],
            },
          ],
        });
      };
      const client = new sdk.TribunlClient({ apiKey, fetch: fetchImpl });
      return {
        payOnComplete: (input) => client.payOnComplete(input),
        judgeCalls: () => submits,
      };
    },
  };
}

// --- suite ------------------------------------------------------------

function assert(cond, message) {
  if (!cond) throw new Error(message);
}
function eq(actual, expected, what) {
  assert(
    actual === expected,
    `${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  );
}

function baseInput(release, extra = {}) {
  return {
    checklist: "core-research",
    brief: "Check this note against its sources.",
    deliverable: "The delivered note.",
    sources: [{ id: "S1", url: "https://example.com/source" }],
    jobValueUsd: 500,
    release,
    now: () => JUDGED_MS,
    ...extra,
  };
}

function clientFor(adapter, scenario) {
  return adapter.createClient({ apiKey: API_KEY, scenario });
}

const RECEIPT_REQUIRED = [
  "agreementId", "idempotencyKey", "verdict", "state", "checklistId",
  "deliverableHash", "appealDeadline", "finality", "releaseState",
];

const ITEMS = [
  ["complete-immediate-releases-once", "complete immediate releases once, full receipt", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.complete());
    let releases = 0;
    let seenKey = "";
    const result = await client.payOnComplete(
      baseInput(
        ({ idempotencyKey }) => {
          releases += 1;
          seenKey = idempotencyKey;
          return "paid";
        },
        { finality: "immediate", idempotencyKey: "agree-1", rail: "acp", railJobId: "job-9" },
      ),
    );
    eq(result.state, "released", "state");
    eq(result.released, true, "released");
    eq(releases, 1, "release count");
    eq(seenKey, "agree-1", "idempotency key handed to release");
    const r = result.receipt;
    for (const field of RECEIPT_REQUIRED) {
      assert(field in r, `receipt missing ${field}`);
    }
    eq(r.verdict, "complete", "receipt verdict");
    eq(r.releaseState, "released", "receipt releaseState");
    eq(r.checklistId, "core-research", "receipt checklistId");
    assert(/^0x[0-9a-f]{64}$/.test(r.deliverableHash), "deliverableHash shape");
    eq(r.leaf, LEAF, "receipt leaf");
    eq(r.signer, SIGNER, "receipt signer");
    eq(r.appealDeadline, new Date(DEADLINE_MS).toISOString(), "appeal deadline");
    eq(r.rail, "acp", "receipt rail");
    eq(r.railJobId, "job-9", "receipt railJobId");
    eq(r.jobValueUsd, 500, "receipt jobValueUsd");
  }],

  ["reject-holds", "reject holds, failed checks present", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.reject());
    let releases = 0;
    const result = await client.payOnComplete(
      baseInput(() => { releases += 1; }, { finality: "immediate" }),
    );
    eq(result.state, "held", "state");
    eq(result.receipt.reason, "reject", "reason");
    eq(result.receipt.verdict, "reject", "verdict");
    assert(result.receipt.failedChecks.length >= 1, "failed checks present");
    eq(releases, 0, "release count");
  }],

  ["pending-finality-finalize", "appeal window pending, finalize after deadline releases once", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.complete());
    let clock = JUDGED_MS;
    let releases = 0;
    const result = await client.payOnComplete(
      baseInput(() => { releases += 1; }, { now: () => clock }),
    );
    eq(result.state, "pending-finality", "state inside window");
    eq(releases, 0, "release count inside window");
    const early = await result.finalize();
    eq(early.state, "pending-finality", "early finalize state");
    eq(releases, 0, "release count after early finalize");
    clock = DEADLINE_MS;
    const done = await result.finalize();
    eq(done.state, "released", "finalize after deadline");
    eq(releases, 1, "release count after deadline");
    const again = await done.finalize();
    eq(again.state, "released", "second finalize state");
    eq(releases, 1, "release count after second finalize");
  }],

  ["appeal-waiver-finalizes", "appeal waiver finalizes inside the window", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.complete());
    let releases = 0;
    const waived = await client.payOnComplete(
      baseInput(() => { releases += 1; }, { appealWaived: true, idempotencyKey: "waive-1" }),
    );
    eq(waived.state, "released", "waiver at agreement time");
    eq(releases, 1, "release count, waiver at agreement time");

    const client2 = clientFor(adapter, SCENARIOS.complete());
    let releases2 = 0;
    const pending = await client2.payOnComplete(
      baseInput(() => { releases2 += 1; }, { idempotencyKey: "waive-2" }),
    );
    eq(pending.state, "pending-finality", "pending before waiver");
    const done = await pending.finalize({ appealWaived: true });
    eq(done.state, "released", "waiver passed to finalize");
    eq(releases2, 1, "release count, waiver at finalize");
  }],

  ["duplicate-sequential", "duplicate sequential call judges once, releases once", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.complete());
    let releases = 0;
    const make = () =>
      baseInput(() => { releases += 1; }, { finality: "immediate", idempotencyKey: "dup-seq" });
    const a = await client.payOnComplete(make());
    const b = await client.payOnComplete(make());
    eq(a.state, "released", "first state");
    eq(b.state, "released", "duplicate state");
    eq(client.judgeCalls(), 1, "judging submissions");
    eq(releases, 1, "release count");
  }],

  ["duplicate-concurrent", "duplicate concurrent calls judge once, release once", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.complete());
    let releases = 0;
    const make = () =>
      baseInput(() => { releases += 1; }, { finality: "immediate", idempotencyKey: "dup-conc" });
    const [a, b] = await Promise.all([
      client.payOnComplete(make()),
      client.payOnComplete(make()),
    ]);
    eq(a.state, "released", "first state");
    eq(b.state, "released", "concurrent state");
    eq(client.judgeCalls(), 1, "judging submissions");
    eq(releases, 1, "release count");
  }],

  ["payment-required-holds", "payment required holds with checkout reference", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.paymentRequired());
    let releases = 0;
    const result = await client.payOnComplete(
      baseInput(() => { releases += 1; }),
    );
    eq(result.state, "held", "state");
    eq(result.receipt.reason, "payment-required", "reason");
    eq(result.paymentRequired?.checkoutUrl, CHECKOUT_URL, "checkout reference");
    eq(releases, 0, "release count");
  }],

  ["judge-error-timeout-holds", "judge error and poll timeout hold", async (adapter) => {
    let releases = 0;
    const errorClient = clientFor(adapter, SCENARIOS.judgeError());
    const a = await errorClient.payOnComplete(
      baseInput(() => { releases += 1; }),
    );
    eq(a.state, "held", "judge error state");
    eq(a.receipt.reason, "error", "judge error reason");

    const timeoutClient = clientFor(adapter, SCENARIOS.timeout());
    const b = await timeoutClient.payOnComplete(
      baseInput(() => { releases += 1; }, {
        poll: { pollIntervalMs: 1, pollTimeoutMs: 5 },
      }),
    );
    eq(b.state, "held", "timeout state");
    eq(b.receipt.reason, "timeout", "timeout reason");
    eq(releases, 0, "release count");
  }],

  ["unknown-verdict-holds", "unknown verdict value holds", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.unknownVerdict());
    let releases = 0;
    const result = await client.payOnComplete(
      baseInput(() => { releases += 1; }, { finality: "immediate" }),
    );
    eq(result.state, "held", "state");
    eq(result.receipt.reason, "unknown-verdict", "reason");
    eq(releases, 0, "release count");
  }],

  ["unsigned-verdict-holds", "unsigned verdict holds", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.unsigned());
    let releases = 0;
    const result = await client.payOnComplete(
      baseInput(() => { releases += 1; }, { finality: "immediate" }),
    );
    eq(result.state, "held", "state");
    eq(result.receipt.reason, "unsigned-verdict", "reason");
    eq(releases, 0, "release count");
  }],

  ["release-failure-no-retry", "release throws and rejects: release-failed, no retry", async (adapter) => {
    const clientA = clientFor(adapter, SCENARIOS.complete());
    let callsA = 0;
    const makeA = () =>
      baseInput(
        () => { callsA += 1; throw new Error("rail down"); },
        { finality: "immediate", idempotencyKey: "fail-throw" },
      );
    const a = await clientA.payOnComplete(makeA());
    eq(a.state, "release-failed", "throw state");
    eq(a.released, false, "throw released flag");
    const a2 = await clientA.payOnComplete(makeA());
    eq(a2.state, "release-failed", "duplicate after throw state");
    eq(callsA, 1, "release attempts after throw plus duplicate");

    const clientB = clientFor(adapter, SCENARIOS.complete());
    let callsB = 0;
    const b = await clientB.payOnComplete(
      baseInput(
        async () => { callsB += 1; throw new Error("rail rejected"); },
        { finality: "immediate", idempotencyKey: "fail-reject" },
      ),
    );
    eq(b.state, "release-failed", "reject state");
    eq(b.released, false, "reject released flag");
    eq(callsB, 1, "release attempts after reject");
  }],

  ["validation-errors", "validation errors before judging, no release", async (adapter) => {
    const client = clientFor(adapter, SCENARIOS.complete());
    let releases = 0;
    const release = () => { releases += 1; };
    const badInputs = [
      ["missing deliverable", baseInput(release, { deliverable: "" })],
      ["missing brief", baseInput(release, { brief: "" })],
      ["unknown checklist", baseInput(release, { checklist: "nope" })],
      ["job value under floor", baseInput(release, { jobValueUsd: 10 })],
      ["missing release callback", { ...baseInput(release), release: undefined }],
    ];
    for (const [label, input] of badInputs) {
      let threw = false;
      try {
        await client.payOnComplete(input);
      } catch {
        threw = true;
      }
      assert(threw, `${label}: expected a validation error`);
    }
    eq(client.judgeCalls(), 0, "judging submissions");
    eq(releases, 0, "release count");
  }],

  ["revised-deliverable-new-agreement", "reject then revised deliverable under new key can release", async (adapter) => {
    let scenario = SCENARIOS.reject();
    const client = clientFor(adapter, () => scenario);
    let releases = 0;
    const first = await client.payOnComplete(
      baseInput(() => { releases += 1; }, { finality: "immediate", idempotencyKey: "rev-1" }),
    );
    eq(first.state, "held", "first state");
    eq(first.receipt.reason, "reject", "first reason");
    scenario = SCENARIOS.complete();
    const second = await client.payOnComplete(
      baseInput(() => { releases += 1; }, {
        finality: "immediate",
        idempotencyKey: "rev-2",
        deliverable: "The revised delivered note.",
      }),
    );
    eq(second.state, "released", "revised state");
    eq(releases, 1, "release count");
    assert(
      first.receipt.deliverableHash !== second.receipt.deliverableHash,
      "revised deliverable has a new hash",
    );
    eq(client.judgeCalls(), 2, "judging submissions");
  }],

  ["api-key-never-in-output", "API key never appears in result, receipt, or error text", async (adapter) => {
    const outputs = [];
    const completeClient = clientFor(adapter, SCENARIOS.complete());
    outputs.push(await completeClient.payOnComplete(
      baseInput(() => "paid", { finality: "immediate", idempotencyKey: "key-1" }),
    ));
    const failClient = clientFor(adapter, SCENARIOS.complete());
    outputs.push(await failClient.payOnComplete(
      baseInput(
        () => { throw new Error(`rail down ${API_KEY}`); },
        { finality: "immediate", idempotencyKey: "key-2" },
      ),
    ));
    const payClient = clientFor(adapter, SCENARIOS.paymentRequired());
    outputs.push(await payClient.payOnComplete(
      baseInput(() => "paid", { idempotencyKey: "key-3" }),
    ));
    for (const result of outputs) {
      // Check the public data surface. finalize and paymentRequired
      // are live handles (functions, a resume method), not data
      // output, so project paymentRequired to its public fields.
      const { finalize, paymentRequired, ...rest } = result;
      const publicResult = {
        ...rest,
        paymentRequired: paymentRequired
          ? {
              kind: paymentRequired.kind,
              checkoutUrl: paymentRequired.checkoutUrl,
              taskId: paymentRequired.taskId,
              price: paymentRequired.price,
              priceUsd: paymentRequired.priceUsd,
            }
          : null,
      };
      assert(!JSON.stringify(publicResult).includes(API_KEY), "key leaked into result");
      assert(!JSON.stringify(result.receipt).includes(API_KEY), "key leaked into receipt");
      assert(!(result.error ?? "").includes(API_KEY), "key leaked into error text");
    }
    let validationText = "";
    try {
      await completeClient.payOnComplete(baseInput(() => "paid", { deliverable: "" }));
    } catch (err) {
      validationText = String(err?.message ?? err);
    }
    assert(!validationText.includes(API_KEY), "key leaked into validation error");
  }],

  ["prior-apis-unchanged", "existing surface APIs unchanged, prior exports load", async (adapter) => {
    const prior = adapter.priorExports ?? [
      "TribunlClient", "createClient", "PaymentRequired", "isPaymentRequired",
      "DEFAULT_BASE_URL", "JOB_TYPES", "PRICES_USD", "RUBRIC_TIER_PRICES_USD",
      "CHECK_PACKS", "MAX_BRIEF_CHARS", "MAX_DELIVERABLE_CHARS", "MAX_SOURCES",
      "MIN_JOB_VALUE_USD", "TribunlError", "AuthenticationError",
      "RateLimitError", "InputRequiredError", "JudgingFailedError",
      "TaskCanceledError", "PollTimeoutError", "RequestTimeoutError",
      "RegistryConfigError", "MicroPaymentRequiredError", "keccak256",
      "keccak256Hex", "leafHash", "leafForBundle", "verifyLeaf",
      "merkleRoot", "merkleProof", "verifyMerkleProof", "verifyVerdict",
      "APPEAL_WINDOW_MS", "HOUSE_CHECKLISTS",
    ];
    for (const name of prior) {
      assert(adapter.exports[name] !== undefined, `prior export ${name} missing`);
    }
    eq(adapter.exports.APPEAL_WINDOW_MS, 48 * 60 * 60 * 1000, "appeal window");
    const client = clientFor(adapter, SCENARIOS.complete());
    eq(typeof client.payOnComplete, "function", "payOnComplete is a function");
  }],
];

export async function runConformance(adapter) {
  const passed = [];
  const failed = [];
  for (const [id, , run] of ITEMS) {
    try {
      await run(adapter);
      passed.push(id);
    } catch (err) {
      failed.push({ id, error: String(err?.message ?? err) });
    }
  }
  return {
    implementation: adapter.name,
    version: adapter.version,
    specVersion: SPEC_VERSION,
    passed,
    failed,
    house: adapter.house === true,
  };
}

// --- CLI --------------------------------------------------------------

async function main(argv) {
  let sdkPath;
  let adapterPath;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--sdk-path") sdkPath = argv[++i];
    else if (argv[i] === "--adapter") adapterPath = argv[++i];
    else throw new Error(`unknown argument: ${argv[i]}`);
  }
  let adapter;
  if (adapterPath) {
    const mod = await import(pathToFileURL(path.resolve(adapterPath)).href);
    if (typeof mod.createAdapter !== "function") {
      throw new Error("adapter module must export createAdapter()");
    }
    adapter = await mod.createAdapter();
  } else {
    adapter = await createHouseAdapter({ sdkPath });
  }
  const result = await runConformance(adapter);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.failed.length === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((err) => {
    console.log(JSON.stringify({
      implementation: "unknown",
      version: "unknown",
      specVersion: SPEC_VERSION,
      passed: [],
      failed: [{ id: "SETUP", error: String(err?.message ?? err) }],
      house: false,
    }, null, 2));
    process.exitCode = 1;
  });
}
