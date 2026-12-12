import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  N8nBrandGuardTransport,
  MissingCredentialError,
  IdempotencyConflictError,
} = require("../dist/nodes/BrandGuardKit/transport/client.js");

function makeRecorderTransport(handler, opts = {}) {
  const calls = [];
  const transport = new N8nBrandGuardTransport({
    baseUrl: "https://api.brandguardkit.test",
    apiKey: opts.apiKey,
    maxPendingWaitMs: opts.maxPendingWaitMs ?? 50,
    sleepImpl: async () => {},
    requestImpl: async (req) => {
      calls.push(req);
      return handler(req, calls.length);
    },
  });
  return { transport, calls };
}

test("rejects missing credentials pre-dispatch on live ops and bearer-only ops without firing HTTP", async () => {
  const { transport, calls } = makeRecorderTransport(async () => ({ status: 200, body: {} }));

  await assert.rejects(() => transport.getBalance(), MissingCredentialError);
  await assert.rejects(() => transport.getOperation("idem_1"), MissingCredentialError);
  await assert.rejects(
    () => transport.reportIssue({ category: "wrong_classification", note: "False positive test" }),
    MissingCredentialError,
  );
  await assert.rejects(
    () =>
      transport.scan({
        demo: false,
        quote_id: "qt_1",
        max_credits: 15,
        idempotency_key: "vitamix-B0758JHZM3-2026-W50",
        input: { brand_id: "vitamix_us", asin: "B0758JHZM3" },
      }),
    MissingCredentialError,
  );

  // Zero HTTP requests dispatched!
  assert.equal(calls.length, 0);

  // Keyless demo: true succeeds without credentials and sends no Authorization header
  const demoRes = await transport.scan({
    demo: true,
    quote_id: "qt_demo",
    max_credits: 0,
    idempotency_key: "vitamix-B0758JHZM3-demo-w1",
    input: { brand_id: "vitamix_us", asin: "B0758JHZM3" },
  });
  assert.ok(demoRes);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers["Authorization"], undefined);
});

test("handles 202 PENDING with identical resend order, then reconciles via getOperation when bounded wait expires", async () => {
  let attempt = 0;
  const { transport, calls } = makeRecorderTransport(
    async (req) => {
      if (req.url.includes("/v1/operations/")) {
        return {
          status: 200,
          body: {
            status: "COMPLETED",
            operation_id: "op_99",
            result_id: "snap_99",
            credits_charged: 15,
            created_at_utc: "2026-12-12T00:00:00Z",
          },
        };
      }
      attempt++;
      return {
        status: 202,
        body: { status: "PENDING", operation_id: "op_99", retry_after_ms: 25 },
      };
    },
    { apiKey: "bg_live_n8n_1", maxPendingWaitMs: 50 },
  );

  const res = await transport.scan({
    demo: false,
    quote_id: "qt_99",
    max_credits: 15,
    idempotency_key: "vitamix-B0758JHZM3-2026-W50",
    input: { brand_id: "vitamix_us", asin: "B0758JHZM3" },
  });

  // Sequence: initial POST /v1/scans -> identical resend POST /v1/scans (same Idempotency-Key!) -> GET /v1/operations/{key}
  assert.ok(attempt >= 2);
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[0].headers["Idempotency-Key"], "vitamix-B0758JHZM3-2026-W50");
  assert.equal(calls[1].headers["Idempotency-Key"], "vitamix-B0758JHZM3-2026-W50");
  assert.deepEqual(calls[0].body, calls[1].body);
  assert.equal(calls[calls.length - 1].method, "GET");
  assert.ok(calls[calls.length - 1].url.endsWith("/v1/operations/vitamix-B0758JHZM3-2026-W50"));
  assert.equal(res.reconciled_operation.status, "COMPLETED");
  assert.equal(res.reconciled_operation.result_id, "snap_99");
});

test("reconciles mandatory getOperation on 409 conflict and preserves logical idempotency_key across simulated execution restarts", async () => {
  const logicalKey = "vitamix-B0758JHZM3-2026-W50";
  // Simulate Execution #1 failing transiently, then Execution #2 restarting with the SAME caller-persisted logical key
  const { transport: exec1, calls: calls1 } = makeRecorderTransport(
    async () => ({
      status: 200,
      body: { snapshot_id: "snap_w1", verdict: "VIOLATIONS_FOUND" },
    }),
    { apiKey: "bg_live_n8n_1" },
  );
  await exec1.scan({
    demo: false,
    quote_id: "qt_1",
    max_credits: 15,
    idempotency_key: logicalKey,
    input: { brand_id: "vitamix_us", asin: "B0758JHZM3" },
  });

  const { transport: exec2, calls: calls2 } = makeRecorderTransport(
    async (req) => {
      if (req.url.includes("/v1/operations/")) {
        return {
          status: 200,
          body: {
            status: "COMPLETED",
            operation_id: "op_1",
            result_id: "snap_w1",
            credits_charged: 15,
            created_at_utc: "2026-12-12T00:00:00Z",
          },
        };
      }
      return {
        status: 409,
        body: { error: "IDEMPOTENCY_KEY_CONFLICT", message: "Input fingerprint mismatch" },
      };
    },
    { apiKey: "bg_live_n8n_1" },
  );

  // 409 MUST call GET /v1/operations/{key} before throwing IdempotencyConflictError with reconciled status
  let caught;
  try {
    await exec2.scan({
      demo: false,
      quote_id: "qt_2",
      max_credits: 15,
      idempotency_key: logicalKey,
      input: { brand_id: "vitamix_us", asin: "B0758JHZM3", map_floor_cents: 99999 },
    });
  } catch (err) {
    caught = err;
  }
  assert.ok(caught instanceof IdempotencyConflictError);
  assert.equal(calls1[0].headers["Idempotency-Key"], logicalKey);
  assert.equal(calls2[0].headers["Idempotency-Key"], logicalKey);
  assert.equal(calls2.length, 2);
  assert.equal(calls2[1].method, "GET");
  assert.ok(calls2[1].url.endsWith(`/v1/operations/${logicalKey}`));
  assert.equal(caught.operationStatus.result_id, "snap_w1");
});

test("auto-paginates evidence with repeated/non-advancing next_offset guard and truncated resume_offset", async () => {
  // 1. Repeated/non-advancing next_offset guard prevents infinite loop
  const { transport: stuckTransport, calls: stuckCalls } = makeRecorderTransport(async () => ({
    status: 200,
    body: {
      snapshot_id: "snap_stuck",
      items: [{ observation_id: "obs_1" }],
      has_more: true,
      next_offset: 0, // buggy non-advancing offset!
    },
  }));
  const stuckRes = await stuckTransport.getEvidence({
    snapshot_id: "snap_stuck",
    demo: true,
    autoPaginate: true,
    maxItems: 10,
    maxTotalItems: 50,
  });
  assert.equal(stuckCalls.length, 1);
  assert.equal(stuckRes.pagination_guard_triggered, true);
  assert.equal(stuckRes.items.length, 1);

  // 2. Clean pagination hitting maxTotalItems cap -> returns truncated: true + exact resume_offset
  const pages = [
    { items: [{ id: 1 }, { id: 2 }], has_more: true, next_offset: 2 },
    { items: [{ id: 3 }, { id: 4 }], has_more: true, next_offset: 4 },
    { items: [{ id: 5 }, { id: 6 }], has_more: false, next_offset: null },
  ];
  let idx = 0;
  const { transport: capTransport, calls: capCalls } = makeRecorderTransport(async () => ({
    status: 200,
    body: { snapshot_id: "snap_big", ...pages[idx++] },
  }));

  const capRes = await capTransport.getEvidence({
    snapshot_id: "snap_big",
    demo: true,
    autoPaginate: true,
    maxItems: 2,
    maxTotalItems: 4,
  });
  assert.equal(capCalls.length, 2);
  assert.equal(capRes.items.length, 4);
  assert.equal(capRes.truncated, true);
  assert.equal(capRes.resume_offset, 4);
});
