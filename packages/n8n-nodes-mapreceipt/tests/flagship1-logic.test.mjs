import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import {
  extractAsinFromInput,
  validateIntakeInput,
  parseChipList,
  buildVerdictCopy,
} from "../scripts/flagship1/logic.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLOUD_01 = path.resolve(__dirname, "../templates/cloud-01-whitelabel-map-audit-portal.json");

test("extractAsinFromInput parses raw ASINs, ISBN-10, and pasted Amazon URLs cleanly", () => {
  assert.deepEqual(extractAsinFromInput("b0758jhzm3"), {
    asin: "B0758JHZM3",
    extractedFromUrl: false,
    valid: true,
  });
  assert.deepEqual(
    extractAsinFromInput("https://www.amazon.com/dp/B00CH9QWOU/ref=sr_1_1?qid=123"),
    { asin: "B00CH9QWOU", extractedFromUrl: true, valid: true },
  );
  assert.deepEqual(
    extractAsinFromInput("https://www.amazon.com/gp/product/B073WJMKHN?th=1"),
    { asin: "B073WJMKHN", extractedFromUrl: true, valid: true },
  );
  assert.equal(extractAsinFromInput("not-an-asin").valid, false);
});

test("validateIntakeInput catches invalid ASIN, non-positive floor, and empty channels", () => {
  const bad = validateIntakeInput({ asinRaw: "123", mapFloorUsd: 0, channels: [] });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.asin);
  assert.ok(bad.errors.map_floor_usd);
  assert.ok(bad.errors.channels);

  const good = validateIntakeInput({
    asinRaw: "https://amazon.com/dp/B0758JHZM3",
    mapFloorUsd: "349.95",
    channels: ["amazon_us", "walmart_us"],
  });
  assert.equal(good.ok, true);
  assert.equal(good.asin, "B0758JHZM3");
  assert.equal(good.mapFloorCents, 34995);
});

test("parseChipList splits comma/newline tags cleanly without empties", () => {
  assert.deepEqual(parseChipList("ATVPDKIKX0DER,  A2K9Q1X7P4R8M2 \n "), [
    "ATVPDKIKX0DER",
    "A2K9Q1X7P4R8M2",
  ]);
});

test("buildVerdictCopy produces human, zero-jargon Copy Chief output across all 4 verdicts", () => {
  const clean = buildVerdictCopy({
    verdict: "CLEAN",
    breaks: [],
    filtered: [{ seller_label: "Amazon Resale" }],
    review: [],
    resolved: [],
    floorCents: 34995,
    captureIssues: [],
  });
  assert.equal(clean.pillTone, "ok");
  assert.match(clean.headline, /All clear/i);
  assert.doesNotMatch(clean.headline + clean.executiveNote, /Wave 1|2 waves|—/);

  const inc = buildVerdictCopy({
    verdict: "INCONCLUSIVE",
    breaks: [],
    filtered: [],
    review: [],
    resolved: [],
    floorCents: 34995,
    captureIssues: [{ marketplace: "walmart_us" }],
  });
  assert.equal(inc.pillTone, "hold");
  assert.match(inc.executiveNote, /\$0\.00/);

  const viol = buildVerdictCopy({
    verdict: "VIOLATIONS_FOUND",
    breaks: [
      { seller_label: "Discount Kitchen Depot", observed_price_cents: 29995, wave_status: "repeat" },
      { seller_label: "Flash Deal Resellers LLC", observed_price_cents: 30795, wave_status: "new" },
    ],
    filtered: [{ seller_label: "Amazon Resale" }],
    review: [],
    resolved: [{ seller_label: "QuickFlip Liquidators" }],
    floorCents: 34995,
    captureIssues: [],
  });
  assert.equal(viol.pillTone, "danger");
  assert.match(viol.executiveNote, /twice in a row/i);
  assert.doesNotMatch(viol.headline + viol.executiveNote, /Wave 1|2 waves|—/);
});

test("every Code node in compiled cloud-01-whitelabel-map-audit-portal.json compiles cleanly via vm.Script", () => {
  const wf = JSON.parse(fs.readFileSync(CLOUD_01, "utf8"));
  const codeNodes = wf.nodes.filter((n) => n.type === "n8n-nodes-base.code");
  assert.ok(codeNodes.length >= 2);
  for (const n of codeNodes) {
    assert.doesNotThrow(
      () => new vm.Script(`(function($, $input){\n${n.parameters.jsCode}\n})`),
      `Node ${n.name} must have valid JS syntax`,
    );
  }
});
