#!/usr/bin/env node
/**
 * Deterministic compiler for Flagship #1:
 *   packages/n8n-nodes-brandguardkit/templates/cloud-01-whitelabel-map-audit-portal.json
 *
 * Compiles modular pure sources (shared-tokens.mjs, intake-node.mjs, dossier-node.mjs)
 * into the 26-node built-in core n8n workflow JSON and verifies every Code node with vm.Script.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { buildIntakeNodeJs } from "./intake-node.mjs";
import { buildDossierNodeJs } from "./dossier-node.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WF_PATH = path.resolve(__dirname, "../../templates/cloud-01-whitelabel-map-audit-portal.json");

const wf = JSON.parse(fs.readFileSync(WF_PATH, "utf8"));

const intakeNode = wf.nodes.find((n) => n.id === "c1-build-intake");
const renderNode = wf.nodes.find((n) => n.id === "c1-render");
const cfgNode = wf.nodes.find((n) => n.name === "00 · Agency & Brand Config");

if (!intakeNode || !renderNode || !cfgNode) {
  throw new Error("Expected nodes c1-build-intake, c1-render, and 00 · Agency & Brand Config in cloud-01 JSON");
}

intakeNode.parameters.jsCode = buildIntakeNodeJs();
renderNode.parameters.jsCode = buildDossierNodeJs();

// Upgrade 00 · Agency & Brand Config to accept full zero-JSON policy/allowlist/scenario fields from POST body
if (cfgNode.type === "n8n-nodes-base.code") {
  cfgNode.parameters.jsCode = `// 00 · Agency & Brand Config (Normalizes GET defaults or POSTed Workbench / Edit Drawer fields)
const raw = $input.first().json || {};
const body = (raw.body && typeof raw.body === 'object') ? raw.body : raw;
const asinMatch = String(body.asin || 'B0758JHZM3').trim().toUpperCase();
const brand_label = String(body.brand_label || 'Kitchen Studio').trim() || 'Kitchen Studio';
const brand_id = brand_label.toLowerCase().replace(/[^a-z0-9_-]/g, '_') || 'kitchen_studio';
const map_floor_cents = Math.max(100, Math.round((Number(body.map_floor_usd) || 349.95) * 100));
const agency_name = String(body.agency_name || 'Agency MAP Desk').trim() || 'Agency MAP Desk';
const advertised_price_basis = body.advertised_price_basis === 'item_plus_shipping' ? 'item_plus_shipping' : 'item_price_only';
const channels = String(body.channels || 'amazon_us,walmart_us,google_shopping_us')
  .split(',').map((s) => s.trim()).filter((s) => ['amazon_us', 'walmart_us', 'google_shopping_us'].includes(s));
const allowIds = String(body.allowlist_amazon_ids || 'ATVPDKIKX0DER').split(/[,\\n]+/).map((s) => s.trim()).filter(Boolean);
const forbidden_tokens = String(body.forbidden_tokens || '30 oz, Refurbished').split(/[,\\n]+/).map((s) => s.trim()).filter(Boolean);
const model_token = String(body.model_token ?? 'E310').trim();
const demo_scenario = String(body.demo_scenario || 'violations').trim();
const demo_mode = body.demo_mode !== false && body.demo_mode !== 'false';
const webhook_url = String(raw.webhookUrl || '').replace(/\\?.*$/, '');
const promo_windows = (body.promo_enabled === '1' || body.promo_enabled === true) && Number(body.promo_floor_usd) > 0 ? [{
  id: 'active_promo_1',
  channels: channels.length ? channels : ['amazon_us', 'walmart_us', 'google_shopping_us'],
  seller_scope: body.promo_scope === 'all' ? 'all' : 'authorized_only',
  promo_floor_cents: Math.round(Number(body.promo_floor_usd) * 100),
  start_utc: '2026-01-01T00:00:00Z',
  end_utc: (body.promo_end_date || '2026-12-31') + 'T23:59:59Z',
}] : [];

const baseInput = {
  brand_id,
  asin: asinMatch,
  map_floor_cents,
  currency: 'USD',
  market: 'US',
  advertised_price_basis,
  channels: channels.length ? channels : ['amazon_us', 'walmart_us', 'google_shopping_us'],
  freshness_max_age_sec: 0,
  required_tokens: model_token ? [model_token] : [],
  forbidden_tokens,
  allowlist: {
    amazon_seller_ids: allowIds.length ? allowIds : ['ATVPDKIKX0DER'],
    walmart_seller_ids: ['walmart_com'],
    authorized_domains: ['brandguardkit.com'],
    allowlist_complete: true,
    effective_at_utc: '2026-12-01T00:00:00Z',
  },
  promo_windows,
};

return [{
  json: {
    agency_name,
    agency_accent_hex: '#52218A',
    brand_label,
    brand_id,
    asin: asinMatch,
    map_floor_cents,
    demo_mode,
    demo_scenario,
    webhook_url,
    demo_session_id: 'n8n-cloud01-' + Date.now().toString(36),
    week_key: brand_id + '-' + asinMatch + '-' + Date.now().toString(36),
    wave1_input: { ...baseInput, demo_fixture_wave: 1 },
    wave2_input: { ...baseInput, demo_fixture_wave: 2 },
  }
}];`;
}

// Validate EVERY Code node in the workflow with vm.Script BEFORE writing!
for (const n of wf.nodes) {
  if (n.type === "n8n-nodes-base.code" && n.parameters?.jsCode) {
    try {
      new vm.Script(`(function($, $input){\n${n.parameters.jsCode}\n})`);
    } catch (err) {
      throw new Error(`vm.Script syntax error in node "${n.name}" (${n.id}): ${err.message}`);
    }
  }
}

// Execute BOTH HTML-rendering Code nodes and verify their rendered browser <script> blocks compile cleanly!
function verifyRenderedBrowserScript(node, nodeMap, inputItem, htmlKey) {
  const fn = vm.runInNewContext(`(function($, $input){\n${node.parameters.jsCode}\n})`, {
    console, Date, Math, JSON, Number, String, Array, Object, Set, Map, RegExp, encodeURIComponent, decodeURIComponent,
  });
  const out = fn(
    (name) => ({ isExecuted: nodeMap[name] !== undefined, item: { json: nodeMap[name] ?? {} }, first: () => ({ json: nodeMap[name] ?? {} }) }),
    { first: () => ({ json: inputItem }), item: { json: inputItem } },
  );
  const html = (Array.isArray(out) ? out[0]?.json : out?.json)?.[htmlKey] || "";
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error(`Rendered HTML from ${node.id} missing <script> block`);
  try {
    new vm.Script(m[1]);
  } catch (err) {
    throw new Error(`Rendered browser <script> syntax error in ${node.id}: ${err.message}`);
  }
}

const sampleCfg = {
  agency_name: "Agency MAP Desk", agency_accent_hex: "#52218A", brand_label: "Kitchen Studio",
  brand_id: "kitchen_studio", asin: "B0758JHZM3", map_floor_cents: 34995, demo_mode: true, demo_scenario: "violations",
  wave2_input: { advertised_price_basis: "item_price_only", channels: ["amazon_us", "walmart_us", "google_shopping_us"], allowlist: { amazon_seller_ids: ["ATVPDKIKX0DER"] }, forbidden_tokens: ["30 oz"] },
};
verifyRenderedBrowserScript(intakeNode, { "00 · Agency & Brand Config": sampleCfg }, { webhookUrl: "/intake" }, "intake_portal_html");
verifyRenderedBrowserScript(renderNode, {
  "00 · Agency & Brand Config": sampleCfg,
  "Scan Wave 1 Baseline": { snapshot_id: "snap_1" },
  "Scan Wave 2 Current": { snapshot_id: "snap_2", evidence_sha256: "sha256:abc" },
  "Compute Wave-Over-Wave Diff": { added_violations: [], resolved_violations: [] },
  "Fetch Full Sealed Dossier ($0)": { snapshot_id: "snap_2", evidence_sha256: "sha256:abc", dossier: { asin: "B0758JHZM3", map_floor_cents: 34995, flagged_comparable: [], excluded_audit: [], needs_review_offers: [], prefilled_test_buy_records: [] } },
}, {}, "report_html");

fs.writeFileSync(WF_PATH, JSON.stringify(wf, null, 2) + "\n", "utf8");
console.log(`COMPILED OK: ${WF_PATH} (${wf.nodes.length} nodes, server Code + rendered browser <script> vm.Script verified)`);
