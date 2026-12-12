import test from "node:test";
import assert from "node:assert/strict";
import { sha256Jcs, verifyReceiptObject } from "./verify-receipt.mjs";

test("verifies intact RFC 8785 JCS SHA-256 receipt and detects single-cent tampering", () => {
  const dossier = {
    snapshot_id: "snp_demo_001",
    asin: "B0758JHZM3",
    map_floor_cents: 34995,
    flagged_comparable: [{ seller_id: "A1TEST", effective_price_cents: 32900 }],
    needs_review_offers: [{ seller_id: "A2REVIEW", effective_price_cents: 33500 }],
    excluded_audit: [{ reason: "used_condition", effective_price_cents: 24999 }],
  };
  const receipt = {
    snapshot_id: "snp_demo_001",
    evidence_sha256: sha256Jcs(dossier),
    dossier,
  };

  const ok = verifyReceiptObject(receipt);
  assert.equal(ok.valid, true);
  assert.equal(ok.confirmed_violations, 1);
  assert.equal(ok.needs_review, 1);
  assert.equal(ok.filtered_noise, 1);

  // Tamper by 1 cent
  const tampered = structuredClone(receipt);
  tampered.dossier.flagged_comparable[0].effective_price_cents += 1;
  const bad = verifyReceiptObject(tampered);
  assert.equal(bad.valid, false);
  assert.notEqual(bad.expected, bad.computed);
});
