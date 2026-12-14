/**
 * BrandGuardKit Top 0.00001% Flagship n8n Workflow Compiler Kit
 *
 * Shared deterministic primitives for compiling modular, tested, Creator-Portal-ready
 * Track A (100% built-in n8n Cloud nodes) and Track B (native BrandGuardKit node)
 * workflows with:
 *   - Forgiving ASIN/Amazon-URL input normalization & logical idempotency keys
 *   - Binding $0 Quote -> 3-Channel Scan -> Free Full Sealed Dossier ($0)
 *   - 4-Way Verdict & Coverage Switch (Confirmed | Needs Review | Inconclusive $0 | Clean)
 *   - Honest Inconclusive Ops Alert (kills the fake-green CAPTCHA trap visually)
 *   - 3-Tier Error Audit Safety Net ($0 charged on error)
 *   - KnovaLabs OKLCH Editorial HTML Brief renderer & prism mark
 *   - Strict ADR-0020 Proof-Wall (zero legal threats, zero fabricated metrics, zero em-dashes)
 */

export const API_BASE = "https://brandguardkit.knovalabs.com";

export const TOKENS = {
  desk: "#F1EDE6",
  sheet: "#FCFBF8",
  well: "#F5F2EB",
  line: "#DDD6E2",
  lineSoft: "#EAE4EE",
  lineStrong: "#C9C0D2",
  ink: "#241735",
  ink2: "#4E445E",
  ink3: "#665C76",
  accent: "#52218A",
  accentWash: "#F3ECFA",
  accentLine: "#D9C7EC",
  proof: "#0D677D",
  proofWash: "#EBF4F6",
  proofLine: "#C3DEE5",
  ok: "#115E59",
  okBg: "#ECF5F3",
  okLine: "#C8E2DD",
  danger: "#9E2A2B",
  dangerBg: "#FBF0EE",
  dangerLine: "#EBD0CB",
  hold: "#8C4F10",
  holdBg: "#FAF2E4",
  holdLine: "#E9D4B0",
};

export function sticky(id, name, x, y, width, height, color, content) {
  return {
    id,
    name,
    type: "n8n-nodes-base.stickyNote",
    typeVersion: 1,
    position: [x, y],
    parameters: { content, height, width, color },
  };
}

export function manualTrigger(id, name, x, y) {
  return {
    id,
    name,
    type: "n8n-nodes-base.manualTrigger",
    typeVersion: 1,
    position: [x, y],
    parameters: {},
  };
}

export function scheduleTrigger(id, name, x, y, cronExpr = "0 6 * * 1") {
  return {
    id,
    name,
    type: "n8n-nodes-base.scheduleTrigger",
    typeVersion: 1.2,
    position: [x, y],
    parameters: {
      rule: {
        interval: [{ field: "cronExpression", expression: cronExpr }],
      },
    },
  };
}

export function httpPost(id, name, x, y, url, templateTag, bodyExpr, extraHeaders = [], opts = {}) {
  const node = {
    id,
    name,
    type: "n8n-nodes-base.httpRequest",
    typeVersion: 4.2,
    position: [x, y],
    retryOnFail: true,
    maxTries: 3,
    waitBetweenTries: 3000,
    onError: "continueErrorOutput",
    parameters: {
      method: "POST",
      url,
      sendHeaders: true,
      headerParameters: {
        parameters: [
          { name: "Content-Type", value: "application/json" },
          { name: "X-BG-Template", value: templateTag },
          ...extraHeaders,
        ],
      },
      sendBody: true,
      specifyBody: "json",
      jsonBody: bodyExpr,
      options: { timeout: 30000 },
    },
  };
  if (opts.disabled) node.disabled = true;
  if (opts.notes) node.notes = opts.notes;
  return node;
}

export function httpGet(id, name, x, y, url, templateTag, extraHeaders = [], opts = {}) {
  const node = {
    id,
    name,
    type: "n8n-nodes-base.httpRequest",
    typeVersion: 4.2,
    position: [x, y],
    retryOnFail: true,
    maxTries: 3,
    waitBetweenTries: 3000,
    onError: "continueErrorOutput",
    parameters: {
      method: "GET",
      url,
      sendHeaders: true,
      headerParameters: {
        parameters: [
          { name: "X-BG-Template", value: templateTag },
          ...extraHeaders,
        ],
      },
      options: { timeout: 30000 },
    },
  };
  if (opts.disabled) node.disabled = true;
  return node;
}

export function codeNode(id, name, x, y, jsCode) {
  return {
    id,
    name,
    type: "n8n-nodes-base.code",
    typeVersion: 2,
    position: [x, y],
    parameters: { jsCode },
  };
}

/**
 * 00 · Configure & Validate Brand SKU node (forgiving Amazon URL/ASIN parser + logical week_key)
 */
export function buildConfigCodeNode(id, name, x, y, defaults = {}) {
  const cfg = {
    agency_name: defaults.agency_name ?? "Agency MAP Desk",
    brand_label: defaults.brand_label ?? "Kitchen Studio",
    brand_id: defaults.brand_id ?? "kitchen_studio",
    asin_or_url: defaults.asin_or_url ?? "B0758JHZM3",
    map_floor_usd: defaults.map_floor_usd ?? 349.95,
    advertised_price_basis: defaults.advertised_price_basis ?? "item_price_only",
    channels: defaults.channels ?? ["amazon_us", "walmart_us", "google_shopping_us"],
    required_tokens: defaults.required_tokens ?? ["E310"],
    forbidden_tokens: defaults.forbidden_tokens ?? ["30 oz", "Refurbished"],
    amazon_seller_ids: defaults.amazon_seller_ids ?? ["ATVPDKIKX0DER"],
    walmart_seller_ids: defaults.walmart_seller_ids ?? ["walmart_com"],
    authorized_domains: defaults.authorized_domains ?? ["brandguardkit.com"],
    demo_mode: defaults.demo_mode !== false,
    promo_windows: defaults.promo_windows ?? [],
    extra: defaults.extra ?? {},
  };

  const jsCode = `// ${name}
// Accepts raw 10-character ASINs OR full Amazon product URLs and builds a deterministic logical key.
const incoming = $input.first()?.json ?? {};
const defaults = ${JSON.stringify(cfg, null, 2)};

function extractAsin(raw) {
  const s = String(raw || '').trim();
  const urlMatch = s.match(/(?:\\/dp\\/|\\/gp\\/product\\/|\\/ASIN\\/|asin=)([A-Z0-9]{10})(?:[/?&#]|$)/i);
  if (urlMatch) return urlMatch[1].toUpperCase();
  const clean = s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{10}$/.test(clean) ? clean : 'B0758JHZM3';
}

const asin = extractAsin(incoming.asin || incoming.asin_or_url || defaults.asin_or_url);
const brand_label = String(incoming.brand_label || defaults.brand_label).trim() || 'Kitchen Studio';
const brand_id = String(incoming.brand_id || brand_label.toLowerCase().replace(/[^a-z0-9_-]/g, '_'));
const agency_name = String(incoming.agency_name || defaults.agency_name).trim() || 'Agency MAP Desk';
const floorUsdRaw = Number(incoming.map_floor_usd ?? defaults.map_floor_usd);
const map_floor_usd = Number.isFinite(floorUsdRaw) && floorUsdRaw > 0 ? floorUsdRaw : 349.95;
const map_floor_cents = Math.round(map_floor_usd * 100);
const demo_mode = incoming.demo_mode !== undefined ? (incoming.demo_mode !== false && incoming.demo_mode !== 'false') : defaults.demo_mode;
const channels = Array.isArray(incoming.channels) && incoming.channels.length ? incoming.channels : defaults.channels;

// Deterministic weekly logical key (caller-persisted, never ephemeral per-run IDs)
const now = new Date();
const jan1 = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
const weekNum = Math.ceil((((now - jan1) / 86400000) + jan1.getUTCDay() + 1) / 7);
const week_key = brand_id + '-' + asin + '-' + now.getUTCFullYear() + '-W' + String(weekNum).padStart(2, '0');

const scan_input = {
  brand_id,
  asin,
  map_floor_cents,
  currency: 'USD',
  market: 'US',
  advertised_price_basis: defaults.advertised_price_basis,
  channels,
  freshness_max_age_sec: 0,
  required_tokens: defaults.required_tokens,
  forbidden_tokens: defaults.forbidden_tokens,
  allowlist: {
    amazon_seller_ids: defaults.amazon_seller_ids,
    walmart_seller_ids: defaults.walmart_seller_ids,
    authorized_domains: defaults.authorized_domains,
    allowlist_complete: true,
    effective_at_utc: '2026-12-01T00:00:00Z',
  },
  promo_windows: defaults.promo_windows,
};

return [{
  json: {
    ...defaults.extra,
    ...incoming,
    agency_name,
    brand_label,
    brand_id,
    asin,
    map_floor_usd,
    map_floor_cents,
    demo_mode,
    week_key,
    scan_input,
    wave1_input: { ...scan_input, demo_fixture_wave: 1 },
    wave2_input: { ...scan_input, demo_fixture_wave: 2 },
  },
}];`;

  return codeNode(id, name, x, y, jsCode);
}

/**
 * 4-Way Verdict & Coverage Switch (n8n-nodes-base.switch v3.2)
 *   Output 0: Confirmed Violations
 *   Output 1: Needs Human Review
 *   Output 2: Inconclusive / Blocked Capture ($0)
 *   Output 3 (Fallback): Verified Clean / All-Clear
 */
export function buildVerdictSwitchNode(id, name, x, y) {
  return {
    id,
    name,
    type: "n8n-nodes-base.switch",
    typeVersion: 3.2,
    position: [x, y],
    parameters: {
      rules: {
        values: [
          {
            outputKey: "Confirmed Violations",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: `${id}-r0`,
                  leftValue: "={{ ($json.dossier?.flagged_comparable?.length ?? $json.flagged_comparable?.length ?? 0) > 0 || $json.verdict === 'VIOLATIONS_FOUND' || $json.verdict === 'NEW_VIOLATIONS' }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
          {
            outputKey: "Needs Human Review",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: `${id}-r1`,
                  leftValue: "={{ ($json.dossier?.needs_review_offers?.length ?? $json.needs_review_offers?.length ?? 0) > 0 || $json.verdict === 'NEEDS_REVIEW' }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
          {
            outputKey: "Inconclusive ($0 Charged)",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: `${id}-r2`,
                  leftValue: "={{ $json.verdict === 'INCONCLUSIVE' || ($json.dossier?.evidence_capture_issues?.length ?? $json.omitted_channels?.length ?? 0) > 0 }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
        ],
      },
      options: {
        fallbackOutput: "extra",
        renameFallbackOutput: "Verified Clean (All Clear)",
      },
    },
  };
}

/**
 * Shared Branch 1: Needs Human Review Queue Builder
 */
export function buildNeedsReviewNode(id, name, x, y, cfgNodeName, connectorLabel) {
  const jsCode = `// Branch 1: Needs Human Review Queue (holds uncertain condition or pack-size listings out of client alarms)
const cfg = $('${cfgNodeName}').isExecuted ? $('${cfgNodeName}').first().json : {};
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const review = Array.isArray(dossier.needs_review_offers) ? dossier.needs_review_offers : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';

const items = review.map((o, idx) => ({
  index: idx + 1,
  observation_id: o.observation_id || 'obs_' + (idx + 1),
  seller_label: o.seller_label || 'Unknown Seller',
  marketplace: o.marketplace || 'unknown',
  observed_usd: Number(((o.effective_price_cents ?? o.observed_price_cents ?? 0) / 100).toFixed(2)),
  floor_usd: Number((floorCents / 100).toFixed(2)),
  reason: o.reason_code || o.review_reason || 'CONDITION_OR_PACK_SIZE_UNCERTAIN',
  offer_url: o.offer_url || '',
  recommended_action: 'Inspect storefront listing once. Confirm violation or add seller ID / forbidden token to allowlist.',
}));

return [{
  json: {
    route: 'NEEDS_HUMAN_REVIEW',
    connector: '${connectorLabel}',
    brand_label: cfg.brand_label || dossier.brand_id || 'Kitchen Studio',
    asin: dossier.asin || cfg.asin || 'B0758JHZM3',
    held_for_review_count: items.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    verify_url: '${API_BASE}/tools/map-evidence-verifier',
    summary: items.length + ' listing(s) held for quick human check before notifying client. ' + excluded.length + ' off-scope false alarm(s) already filtered.',
    review_queue: items,
    legal_boundary: 'Evidence export only. BrandGuardKit never emails sellers or drafts legal notices.',
  },
}];`;
  return codeNode(id, name, x, y, jsCode);
}

/**
 * Shared Branch 2: Honest Inconclusive / Blocked Capture Ops Alert ($0 Charged)
 */
export function buildInconclusiveNode(id, name, x, y, cfgNodeName, templateTag) {
  const jsCode = `// Branch 2: Honest Inconclusive Ops Alert ($0.00 charged, kills the fake-green CAPTCHA trap)
const cfg = $('${cfgNodeName}').isExecuted ? $('${cfgNodeName}').first().json : {};
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const issues = Array.isArray(dossier.evidence_capture_issues) ? dossier.evidence_capture_issues : [];
const omitted = Array.isArray(ev.omitted_channels) ? ev.omitted_channels : [];
const blockedChannels = issues.map((i) => i.marketplace || i.reason || 'channel_blocked').concat(omitted);

return [{
  json: {
    route: 'INCONCLUSIVE_OPS_ALERT',
    template: '${templateTag}',
    brand_label: cfg.brand_label || dossier.brand_id || 'Kitchen Studio',
    asin: dossier.asin || cfg.asin || 'B0758JHZM3',
    verdict: 'INCONCLUSIVE',
    credits_charged: 0,
    blocked_channels: Array.from(new Set(blockedChannels)),
    capture_issues: issues,
    summary: 'Marketplace capture was blocked or incomplete (' + (blockedChannels.join(', ') || 'upstream challenge') + '). $0.00 was charged. Do NOT tell the client everything is clean.',
    retry_rule: 'Wait 15 minutes and re-run using the same logical week_key (' + (cfg.week_key || 'week_key') + ') after reconciling GET /v1/operations/{idempotency_key}.',
    sample_brief_url: '${API_BASE}/sample-report.html',
  },
}];`;
  return codeNode(id, name, x, y, jsCode);
}

/**
 * Shared Branch 3: Verified Clean / All-Clear Confirmation (proves shielded false alarms)
 */
export function buildAllClearNode(id, name, x, y, cfgNodeName, connectorLabel) {
  const jsCode = `// Branch 3: Verified Clean All-Clear Confirmation (proves value on zero-violation weeks)
const cfg = $('${cfgNodeName}').isExecuted ? $('${cfgNodeName}').first().json : {};
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';

return [{
  json: {
    route: 'VERIFIED_CLEAN',
    connector: '${connectorLabel}',
    brand_label: cfg.brand_label || dossier.brand_id || 'Kitchen Studio',
    asin: dossier.asin || cfg.asin || 'B0758JHZM3',
    verdict: 'CLEAN',
    confirmed_violations: 0,
    false_alarms_shielded: excluded.length,
    map_floor_usd: Number((floorCents / 100).toFixed(2)),
    evidence_sha256: sha,
    verify_url: '${API_BASE}/tools/map-evidence-verifier',
    client_update: 'All clear for ' + (cfg.brand_label || 'your brand') + ' (' + (dossier.asin || cfg.asin || 'SKU') + '). Every New-condition offer met the $' + (floorCents / 100).toFixed(2) + ' MAP floor across monitored channels, and ' + excluded.length + ' off-scope false alarm(s) were filtered out cleanly.',
    excluded_preview: excluded.slice(0, 5).map((e) => ({
      seller_label: e.seller_label || 'Off-scope listing',
      marketplace: e.marketplace || 'unknown',
      reason: e.reason_code || 'EXCLUDED_BY_NOISE_GATE',
    })),
  },
}];`;
  return codeNode(id, name, x, y, jsCode);
}

/**
 * Shared 3-Tier Error Audit Safety Net ($0 Charged)
 */
export function buildErrorAuditNode(id, name, x, y, templateTag) {
  const jsCode = `// 3-Tier Error Audit Safety Net ($0.00 charged on network or upstream failure)
const err = $input.first()?.json ?? {};
return [{
  json: {
    status: 'ERROR_CAPTURED',
    template: '${templateTag}',
    timestamp_utc: new Date().toISOString(),
    error_code: err.error ?? err.code ?? 'UPSTREAM_OR_NETWORK_ERROR',
    message: err.message ?? 'Check execution log and reconcile via GET /v1/operations/{idempotency_key} before retrying.',
    credits_charged: 0,
    recovery_rule: 'Never mint a new Idempotency-Key on retry. Reconcile the existing logical week_key first.',
    docs_url: '${API_BASE}/docs/pricing.md',
  },
}];`;
  return codeNode(id, name, x, y, jsCode);
}

/**
 * Shared JS snippet (embedded inside HTML-rendering Code nodes) that renders a
 * KnovaLabs-branded, print-ready Editorial Client Brief HTML document.
 */
export const EDITORIAL_HTML_HELPER_SNIPPET = `
function escHtml(v) {
  return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function fmtUsd(cents) {
  return '$' + (Number(cents || 0) / 100).toFixed(2);
}
function renderEditorialHtml(opts) {
  const accent = opts.accent || '#52218A';
  const rowsHtml = (opts.breaks || []).length
    ? (opts.breaks || []).map((o, idx) => {
        const obs = Number(o.effective_price_cents ?? o.observed_price_cents ?? 0);
        const gap = Math.max(0, opts.floorCents - obs);
        const pct = opts.floorCents > 0 ? ((gap / opts.floorCents) * 100).toFixed(1) : '0.0';
        const badge = o.strike_label ? '<span style="display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:#FBF0EE;border:1px solid #EBD0CB;color:#9E2A2B;font-size:11px;font-weight:700;">' + escHtml(o.strike_label) + '</span>' : '';
        return '<tr>'
          + '<td style="padding:12px 10px;border-bottom:1px solid #EAE4EE;font-weight:700;color:#241735;">' + String(idx + 1).padStart(2, '0') + '. ' + escHtml(o.seller_label || 'Unknown Seller') + badge + '<div style="font-size:12px;font-weight:400;color:#665C76;margin-top:2px;">' + escHtml(o.marketplace || 'marketplace') + ' · New condition</div></td>'
          + '<td style="padding:12px 10px;border-bottom:1px solid #EAE4EE;text-align:right;font-weight:800;color:#241735;font-variant-numeric:tabular-nums;">' + escHtml(fmtUsd(obs)) + '<div style="font-size:12px;font-weight:700;color:#9E2A2B;">-' + escHtml(fmtUsd(gap)) + ' (-' + escHtml(pct) + '%)</div></td>'
          + '</tr>';
      }).join('')
    : '<tr><td colspan="2" style="padding:14px 10px;color:#115E59;font-weight:600;">All New-condition listings met the ' + escHtml(fmtUsd(opts.floorCents)) + ' MAP floor.</td></tr>';

  const winsHtml = (opts.resolved || []).length
    ? '<div style="margin-top:18px;padding:14px 18px;border-radius:10px;background:#ECF5F3;border:1px solid #C8E2DD;color:#115E59;font-size:13px;"><strong>Resolved wins this wave (' + opts.resolved.length + '):</strong> ' + opts.resolved.map((r) => escHtml(r.seller_label || 'Seller') + ' (' + escHtml(r.marketplace || '') + ')').join(', ') + '</div>'
    : '';

  return '<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>' + escHtml(opts.title) + '</title></head>'
    + '<body style="margin:0;padding:24px 16px;background:#F1EDE6;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#241735;line-height:1.55;">'
    + '<div style="max-width:680px;margin:0 auto;background:#FCFBF8;border:1px solid #DDD6E2;border-top:4px solid ' + escHtml(accent) + ';border-radius:14px;padding:32px 30px;">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid ' + escHtml(accent) + ';padding-bottom:14px;margin-bottom:20px;gap:12px;flex-wrap:wrap;">'
    + '<div><div style="font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#241735;">' + escHtml(opts.agencyName) + '</div><div style="font-size:13px;color:#4E445E;">Prepared for ' + escHtml(opts.brandLabel) + '</div></div>'
    + '<div style="text-align:right;"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:' + escHtml(accent) + ';">' + escHtml(opts.kicker) + '</div><div style="font-size:12px;color:#665C76;">ASIN ' + escHtml(opts.asin) + ' · Floor ' + escHtml(fmtUsd(opts.floorCents)) + '</div></div>'
    + '</div>'
    + '<h1 style="margin:0 0 14px;font-size:22px;line-height:1.25;letter-spacing:-0.02em;color:#241735;">' + escHtml(opts.headline) + '</h1>'
    + '<div style="padding:14px 18px;border-radius:10px;background:#F3ECFA;border:1px solid #D9C7EC;border-left:3px solid ' + escHtml(accent) + ';margin-bottom:20px;font-size:14px;color:#241735;">' + escHtml(opts.execNote) + '</div>'
    + '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:20px;border-top:1px solid #DDD6E2;border-bottom:1px solid #DDD6E2;"><tr>'
    + '<td style="padding:12px 8px;width:25%;"><div style="font-size:11px;color:#665C76;">Confirmed breaks</div><div style="font-size:22px;font-weight:800;color:' + ((opts.breaks || []).length ? '#9E2A2B' : '#115E59') + ';">' + (opts.breaks || []).length + '</div></td>'
    + '<td style="padding:12px 8px;width:25%;border-left:1px solid #EAE4EE;"><div style="font-size:11px;color:#665C76;">False alarms filtered</div><div style="font-size:22px;font-weight:800;color:#115E59;">' + Number(opts.filteredCount || 0) + '</div></td>'
    + '<td style="padding:12px 8px;width:25%;border-left:1px solid #EAE4EE;"><div style="font-size:11px;color:#665C76;">Held for review</div><div style="font-size:22px;font-weight:800;color:' + (Number(opts.reviewCount || 0) ? '#8C4F10' : '#115E59') + ';">' + Number(opts.reviewCount || 0) + '</div></td>'
    + '<td style="padding:12px 8px;width:25%;border-left:1px solid #EAE4EE;"><div style="font-size:11px;color:#665C76;">MAP floor</div><div style="font-size:20px;font-weight:800;color:#241735;">' + escHtml(fmtUsd(opts.floorCents)) + '</div></td>'
    + '</tr></table>'
    + '<div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:' + escHtml(accent) + ';margin-bottom:8px;">Confirmed Seller Ledger</div>'
    + '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">' + rowsHtml + '</table>'
    + winsHtml
    + '<div style="margin-top:20px;padding:14px 16px;border-radius:10px;background:#EBF4F6;border:1px solid #C3DEE5;font-size:12px;color:#241735;">'
    + '<strong style="color:#0D677D;">Tamper-Proof Receipt (RFC 8785 SHA-256):</strong> <code>' + escHtml((opts.sha || 'pending').slice(0, 24)) + '...</code><br/>'
    + 'Evidence export only. BrandGuardKit never sends seller warnings or legal notices. '
    + '<a href="https://brandguardkit.knovalabs.com/tools/map-evidence-verifier" style="color:' + escHtml(accent) + ';font-weight:700;">Verify hash offline</a> · '
    + '<a href="https://brandguardkit.knovalabs.com/sample-report.html" style="color:' + escHtml(accent) + ';font-weight:700;">Open interactive sample brief</a>'
    + '</div>'
    + '<div style="margin-top:16px;font-size:11px;color:#665C76;">Powered by <strong>BrandGuardKit</strong> by <strong>KnovaLabs</strong> · All receipts. Zero theater.</div>'
    + '</div></body></html>';
}
`;

export function wireLinear(connections, names) {
  for (let i = 0; i < names.length - 1; i++) {
    const src = names[i];
    const dst = names[i + 1];
    if (!connections[src]) connections[src] = { main: [[]] };
    if (!connections[src].main[0]) connections[src].main[0] = [];
    connections[src].main[0].push({ node: dst, type: "main", index: 0 });
  }
}

export function wireHttpWithError(connections, httpName, successTarget, errorTarget) {
  connections[httpName] = {
    main: [
      [{ node: successTarget, type: "main", index: 0 }],
      [{ node: errorTarget, type: "main", index: 0 }],
    ],
  };
}

export function wireSwitch4(connections, switchName, [violTarget, reviewTarget, inconclusiveTarget, cleanTarget]) {
  connections[switchName] = {
    main: [
      [{ node: violTarget, type: "main", index: 0 }],
      [{ node: reviewTarget, type: "main", index: 0 }],
      [{ node: inconclusiveTarget, type: "main", index: 0 }],
      [{ node: cleanTarget, type: "main", index: 0 }],
    ],
  };
}
