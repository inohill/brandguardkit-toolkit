#!/usr/bin/env node
/**
 * BrandGuardKit Standalone Offline RFC 8785 (JCS) SHA-256 Receipt Verifier
 *
 * Zero dependencies — uses only Node.js built-in `node:crypto` and `node:fs`.
 * Independently verifies that a BrandGuardKit evidence JSON snapshot has not
 * changed by even a single cent, seller ID, or timestamp since capture.
 *
 * Usage:
 *   node verifier/verify-receipt.mjs receipt.json
 *   cat receipt.json | node verifier/verify-receipt.mjs -
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function canonicalizeJcs(value) {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new TypeError("JCS cannot serialize non-finite numbers");
    }
    return Object.is(value, -0) ? "0" : JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map((item) => canonicalizeJcs(item === undefined ? null : item)).join(",") + "]";
  }
  if (typeof value === "object") {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalizeJcs(value[k])).join(",") + "}";
  }
  throw new TypeError(`Unsupported JCS value type: ${typeof value}`);
}

export function sha256Jcs(value) {
  const canonical = canonicalizeJcs(value);
  const digest = crypto.createHash("sha256").update(canonical, "utf8").digest("hex");
  return `sha256:${digest}`;
}

export function verifyReceiptObject(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return { valid: false, reason: "Receipt payload must be a JSON object." };
  }
  const expected = parsed.evidence_sha256;
  const dossier = parsed.dossier;
  if (typeof expected !== "string" || !expected.startsWith("sha256:")) {
    return { valid: false, reason: "Missing top-level 'evidence_sha256' string (expected 'sha256:...')." };
  }
  if (!dossier || typeof dossier !== "object") {
    return { valid: false, reason: "Missing top-level 'dossier' object." };
  }
  const computed = sha256Jcs(dossier);
  const valid = computed === expected;
  return {
    valid,
    expected,
    computed,
    snapshot_id: parsed.snapshot_id ?? dossier.snapshot_id ?? null,
    confirmed_violations: Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable.length : null,
    needs_review: Array.isArray(dossier.needs_review_offers) ? dossier.needs_review_offers.length : null,
    filtered_noise: Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit.length : null,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const arg = process.argv[2];
  if (!arg || arg === "-h" || arg === "--help") {
    console.log("Usage: node verify-receipt.mjs <receipt.json | ->");
    process.exit(arg ? 0 : 2);
  }
  const raw = arg === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(arg, "utf8");
  const parsed = JSON.parse(raw);
  const res = verifyReceiptObject(parsed);
  if (res.valid) {
    console.log("VERIFIED (INTACT)");
    console.log(`  Snapshot:  ${res.snapshot_id ?? "n/a"}`);
    console.log(`  SHA-256:   ${res.computed}`);
    console.log(`  Counts:    confirmed=${res.confirmed_violations} needs_review=${res.needs_review} excluded=${res.filtered_noise}`);
    if (process.stderr.isTTY && !process.env.CI && !process.env.BGK_NO_STAR) {
      process.stderr.write(
        "\nMIT open source — star the offline verifier & 16 n8n templates: https://github.com/inohill/brandguardkit-toolkit\n",
      );
    }
    process.exit(0);
  } else {
    console.error("SEAL MISMATCH (TAMPERED OR INVALID)");
    if (res.reason) console.error(`  Reason:    ${res.reason}`);
    if (res.expected) console.error(`  Expected:  ${res.expected}`);
    if (res.computed) console.error(`  Computed:  ${res.computed}`);
    process.exit(1);
  }
}
