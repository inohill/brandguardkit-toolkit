#!/usr/bin/env node
/**
 * Zero-dependency Node 22+ quickstart ($0.00 keyless demo mode):
 *   1. Calls POST /v1/quote (0 credits)
 *   2. Calls POST /v1/scans with logical Idempotency-Key + max_credits guardrail
 *   3. Fetches the sealed JSON receipt and verifies its RFC 8785 JCS SHA-256 digest offline
 *
 * Run: node examples/node-scan-and-verify.mjs
 */
import { verifyReceiptObject } from "../verifier/verify-receipt.mjs";

const API = "https://brandguardkit.knovalabs.com";
const SESSION = `node-example-${Date.now()}`;
const INPUT = {
  brand_id: "demo_kitchen_studio",
  asin: "B0758JHZM3",
  map_floor_cents: 34995,
  currency: "USD",
  market: "US",
  advertised_price_basis: "item_price_only",
  channels: ["amazon_us", "walmart_us", "google_shopping_us"],
  freshness_max_age_sec: 0,
  required_tokens: ["E310"],
  forbidden_tokens: ["30 oz"],
  allowlist: {
    amazon_seller_ids: ["ATVPDKIKX0DER"],
    walmart_seller_ids: ["walmart_com"],
    authorized_domains: ["kitchenstudio-example.com"],
    allowlist_complete: true,
    effective_at_utc: "2026-12-01T00:00:00Z",
  },
  promo_windows: [],
  demo_fixture_wave: 1,
};

async function postJson(path, body, extraHeaders = {}) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-BG-Demo-Session": SESSION,
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} failed (${res.status}): ${await res.text()}`);
  return res.json();
}

const quote = await postJson("/v1/quote", { demo: true, op: "scan", input: INPUT });
console.log(`1. Quote OK -> quote_id=${quote.quote_id}, credits_required=${quote.credits_required}`);

const scan = await postJson(
  "/v1/scans",
  {
    demo: true,
    quote_id: quote.quote_id,
    max_credits: quote.credits_required,
    format: "json",
    view: "summary",
    max_items: 25,
    input: INPUT,
  },
  { "Idempotency-Key": `${SESSION}-w1` },
);
console.log(
  `2. Scan OK  -> snapshot_id=${scan.snapshot_id}, confirmed=${scan.counts?.flagged_comparable ?? 0}, needs_review=${scan.counts?.needs_review ?? 0}, excluded=${scan.counts?.excluded ?? 0}`,
);

const evRes = await fetch(`${API}/v1/evidence/${scan.snapshot_id}?format=json&demo=true`, {
  headers: { "X-BG-Demo-Session": SESSION },
});
if (!evRes.ok) throw new Error(`Evidence fetch failed (${evRes.status})`);
const receipt = await evRes.json();

const check = verifyReceiptObject(receipt);
if (!check.valid) {
  console.error("3. VERIFICATION FAILED:", check.reason ?? "digest mismatch");
  process.exit(1);
}
console.log(
  `3. Offline RFC 8785 SHA-256 -> VERIFIED (INTACT) ${check.computed} (confirmed=${check.confirmed_violations} needs_review=${check.needs_review} filtered=${check.filtered_noise})`,
);
