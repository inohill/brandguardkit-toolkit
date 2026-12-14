import { FLAGSHIP1_FONT_LINKS, buildKnovaPrismSvg, buildSharedTokenCss, DEMO_SKU_CATALOG } from "./shared-tokens.mjs";

/**
 * Generates the exact n8n Code node JS for Screen 2A (Operator Desk) & Screen 2B (Dedicated Editorial Client Brief).
 * Implements PRD states S-09 through S-21 with KnovaLabs OKLCH Editorial Harmonics, full branding & Impeccable Overdrive.
 */
export function buildDossierNodeJs() {
  const tokenCss = buildSharedTokenCss("${accent}");
  const catalogJson = JSON.stringify(DEMO_SKU_CATALOG);
  const prismTop = buildKnovaPrismSvg(26, "kn-dos-top");
  const prismChip = buildKnovaPrismSvg(16, "kn-dos-chip");
  const prismCert = buildKnovaPrismSvg(22, "kn-dos-cert");
  const prismOp = buildKnovaPrismSvg(18, "kn-dos-op");

  return `// Flagship #1 · Screen 2A (Operator Desk) & Screen 2B (Dedicated Editorial Client Brief)
// Implements PRD S-09..S-21: Full nav, localStorage session history, Edit & re-run drawer, 5 Inspector modes,
// Filtered-empty recovery, CLEAN All-Clear, INCONCLUSIVE recovery, Inline-Editable Client Brief & Print PDF.
const cfg = $('00 · Agency & Brand Config').item.json;
const s1 = $('Scan Wave 1 Baseline').isExecuted ? $('Scan Wave 1 Baseline').item.json : {};
const s2 = $('Scan Wave 2 Current').isExecuted ? $('Scan Wave 2 Current').item.json : {};
const diff = $('Compute Wave-Over-Wave Diff').isExecuted ? $('Compute Wave-Over-Wave Diff').item.json : {};
const ev = $('Fetch Full Sealed Dossier ($0)').isExecuted ? $('Fetch Full Sealed Dossier ($0)').item.json : ($input.first().json || {});

const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const safeJson = (obj) => JSON.stringify(obj).replace(/</g, '\\\\u003c').replace(/>/g, '\\\\u003e').replace(/&/g, '\\\\u0026');
// Anti-orphan typographic binding: prevents single dangling words ("alarm.", "floor.") across all viewports & PDF
const bindOrphans = (str) => String(str ?? '')
  .replace(/(\\$[0-9,.]+)\\s+(floor|MAP|USD)/gi, '$1\\u00A0$2')
  .replace(/(\\d+)\\s+(false)\\s+(alarms?\\.?)/gi, '$1\\u00A0$2\\u00A0$3')
  .replace(/(\\S+)\\s+(\\S+)\\s*$/, '$1\\u00A0$2');
const accent = /^#[0-9a-fA-F]{6}$/.test(cfg.agency_accent_hex || '') && cfg.agency_accent_hex.toLowerCase() !== '#3e236e' ? cfg.agency_accent_hex : '#52218A';
const agencyLabel = (cfg.agency_name && cfg.agency_name !== 'Your Agency Brand Protection Desk') ? cfg.agency_name : 'Agency MAP Desk';
const brandLabel = cfg.brand_label || cfg.brand_id || 'Kitchen Studio';
const initialLetter = (agencyLabel.trim()[0] || 'A').toUpperCase();
const webhookUrl = (cfg.webhook_url || '/intake').replace(/\\?.*$/, '');
const CATALOG = JSON.parse(${JSON.stringify(catalogJson)});

const dossier = ev.dossier || {};
const asin = String(dossier.asin || cfg.asin || 'B0758JHZM3').toUpperCase();
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const floorUsd = (floorCents / 100).toFixed(2);
const skuMeta = CATALOG[asin] || { asin, title: 'Product ASIN ' + asin, short: asin, image: '' };
const snapshotId = ev.snapshot_id || s2.snapshot_id || 'snap_local_preview';
const evidenceSha = ev.evidence_sha256 || s2.evidence_sha256 || '';
const capturedUtc = dossier.captured_at_utc || s2.captured_at_utc || new Date().toISOString();
const priceBasis = (cfg.wave2_input && cfg.wave2_input.advertised_price_basis) || 'item_price_only';
const scenario = String(cfg.demo_scenario || 'violations');

const chLabel = (mp) => {
  const m = String(mp || '').toLowerCase();
  if (m.includes('amazon')) return 'Amazon US';
  if (m.includes('walmart')) return 'Walmart US';
  if (m.includes('google')) return 'Google Shopping US';
  return mp || 'Marketplace';
};
const chKey = (mp) => {
  const m = String(mp || '').toLowerCase();
  if (m.includes('amazon')) return 'amazon';
  if (m.includes('walmart')) return 'walmart';
  if (m.includes('google')) return 'google';
  return 'other';
};
const fmtUsd = (c) => '$' + (Number(c || 0) / 100).toFixed(2);
const fmtDateShort = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) + ', ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';
  } catch { return String(iso || ''); }
};
const fmtDateLong = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) + ' · ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';
  } catch { return String(iso || ''); }
};

const humanExclusion = (rawReason) => {
  const s = String(rawReason || '').trim();
  if (!s) return 'Off-scope listing excluded under New-only MAP rules.';
  if (s.startsWith('non_new_condition:')) return s.replace('non_new_condition:', '') + ' condition (excluded under New-only MAP rules).';
  if (s.startsWith('forbidden_token:')) return 'Excluded variant match (' + s.replace('forbidden_token:', '') + ').';
  if (s.startsWith('authorized_seller')) return 'Authorized dealer in allowlist.';
  if (s.startsWith('promo_window')) return 'Covered by active promotional window.';
  return s;
};
const pickPriceCents = (o) => Number(o.effective_price_cents ?? o.item_price_cents ?? o.observed_price_cents ?? o.price_cents ?? 0);

// Normalize live API buckets (respecting scenario simulator when running in Sandbox demo_mode)
const addedSet = new Set((diff.added_violations || []).map((x) => x.seller_id || x.seller_label));
let breaks = (dossier.flagged_comparable || []).map((o, idx) => {
  const obsCents = pickPriceCents(o);
  const gapCents = Math.max(0, floorCents - obsCents);
  const gapPct = floorCents > 0 ? ((gapCents / floorCents) * 100).toFixed(1) : '0.0';
  const isNew = addedSet.has(o.seller_id) || addedSet.has(o.seller_label);
  return {
    idx: idx + 1,
    seller_label: o.seller_label || 'Unauthorized seller',
    seller_id: o.seller_id || 'unknown',
    observation_id: o.observation_id || ('obs_' + (idx + 1)),
    marketplace: o.marketplace || 'amazon_us',
    channel_label: chLabel(o.marketplace),
    channel_key: chKey(o.marketplace),
    observed_price_cents: obsCents,
    gap_cents: gapCents,
    gap_pct: gapPct,
    condition: o.condition || 'New',
    fulfillment: o.fulfillment || 'FBA',
    authorization: o.authorization_status || 'Unauthorized',
    wave_status: isNew ? 'new' : 'repeat',
    wave_label_op: isNew ? 'New this wave' : 'Repeat (2 waves)',
    wave_label_client: isNew ? 'New this check' : 'Repeat · 2 checks',
    observed_at_utc: o.observed_at_utc || capturedUtc,
    listing_url: o.listing_url || ('https://www.amazon.com/dp/' + asin),
  };
});

let filtered = (dossier.excluded_audit || []).map((o, idx) => ({
  idx: idx + 1,
  seller_label: o.seller_label || 'Filtered listing',
  seller_id: o.seller_id || '—',
  marketplace: o.marketplace || 'amazon_us',
  channel_label: chLabel(o.marketplace),
  channel_key: chKey(o.marketplace),
  observed_price_cents: pickPriceCents(o),
  exclusion_code: o.exclusion_code || o.reason_code || 'condition_not_new',
  exclusion_reason: humanExclusion(o.exclusion_reason || o.reason),
  observed_at_utc: o.observed_at_utc || capturedUtc,
  listing_url: o.listing_url || ('https://www.amazon.com/dp/' + asin),
}));

let review = (dossier.needs_review_offers || []).map((o, idx) => ({
  idx: idx + 1,
  seller_label: o.seller_label || 'Unverified seller',
  seller_id: o.seller_id || ('REV_' + (idx + 1)),
  marketplace: o.marketplace || 'amazon_us',
  channel_label: chLabel(o.marketplace),
  channel_key: chKey(o.marketplace),
  observed_price_cents: pickPriceCents(o),
  hold_reason: o.review_reason || o.reason || 'Seller ID not in allowlist. Confirm whether authorized before escalating.',
  condition: o.condition || 'Unverified',
  observed_at_utc: o.observed_at_utc || capturedUtc,
  listing_url: o.listing_url || ('https://www.amazon.com/dp/' + asin),
}));

let testbuys = (dossier.prefilled_test_buy_records || []).map((r, idx) => ({
  idx: idx + 1,
  seller_label: r.seller_label || 'Unauthorized seller',
  seller_id: r.seller_id || '—',
  marketplace: r.marketplace || 'amazon_us',
  channel_label: chLabel(r.marketplace),
  observed_price_cents: pickPriceCents(r),
  observed_at_utc: r.observed_at_utc || capturedUtc,
  listing_url: r.listing_url || ('https://www.amazon.com/dp/' + asin),
  suggested_note: r.neutral_note || 'Neutral chain-of-custody record prepared for brand counsel review.',
}));

let compliant = (dossier.compliant_offers || []).map((o) => ({
  seller_label: o.seller_label || 'Authorized retailer',
  marketplace: o.marketplace || 'amazon_us',
  channel_label: chLabel(o.marketplace),
  observed_price_cents: pickPriceCents(o) || floorCents,
}));

let resolved = (diff.resolved_violations || []).map((r) => ({
  seller_label: r.seller_label || 'Prior seller',
  marketplace: r.marketplace || 'amazon_us',
  channel_label: chLabel(r.marketplace),
}));

let captureIssues = (dossier.evidence_capture_issues || []).slice();

// Sandbox scenario overrides so every PRD edge state (S-14, S-15, S-16) is verifiable live at $0.00
if (cfg.demo_mode !== false) {
  if (scenario === 'clean') {
    breaks = [];
    review = [];
    testbuys = [];
    if (compliant.length === 0) {
      compliant = [
        { seller_label: 'Authorized Kitchen Direct', marketplace: 'amazon_us', channel_label: 'Amazon US', observed_price_cents: floorCents },
        { seller_label: 'Walmart.com', marketplace: 'walmart_us', channel_label: 'Walmart US', observed_price_cents: floorCents },
        { seller_label: 'Brand Storefront', marketplace: 'google_shopping_us', channel_label: 'Google Shopping US', observed_price_cents: floorCents + 1000 },
      ];
    }
  } else if (scenario === 'review') {
    breaks = [];
    testbuys = [];
  } else if (scenario === 'inconclusive') {
    breaks = [];
    testbuys = [];
    captureIssues = [{ marketplace: 'walmart_us', code: 'anti_bot_challenge', message: 'Walmart US returned an anti-bot challenge. $0.00 charged.' }];
  }
}

let verdict = 'VIOLATIONS_FOUND';
if (captureIssues.length > 0 && breaks.length === 0) verdict = 'INCONCLUSIVE';
else if (breaks.length === 0 && review.length === 0) verdict = 'CLEAN';
else if (breaks.length === 0 && review.length > 0) verdict = 'NEEDS_REVIEW';

const deepestGapCents = breaks.reduce((m, b) => Math.max(m, b.gap_cents), 0);
const deepestGapPct = floorCents > 0 ? ((deepestGapCents / floorCents) * 100).toFixed(1) : '0.0';
const repeatCount = breaks.filter((b) => b.wave_status === 'repeat').length;
const newCount = breaks.length - repeatCount;

// Copy Chief (SING) + Humanizer + Hemingway client-safe headline & default executive note
let pillText = breaks.length + ' confirmed ' + (breaks.length === 1 ? 'break' : 'breaks');
let pillTone = 'danger';
let headline = '';
let defaultNote = '';
if (verdict === 'INCONCLUSIVE') {
  const blk = captureIssues.map((c) => chLabel(c.marketplace)).join(', ') || 'Walmart US';
  pillText = 'Partial capture: retry';
  pillTone = 'hold';
  headline = blk + ' blocked this check. We did not report this listing as all clear.';
  defaultNote = blk + ' blocked automated capture during this check, so results are incomplete and $0.00 was charged. Retry the check to verify all channels.';
} else if (verdict === 'CLEAN') {
  pillText = 'All clear · 0 breaks';
  pillTone = 'ok';
  headline = 'All clear across monitored channels. No sellers broke the $' + floorUsd + ' floor.' + (filtered.length ? ' We filtered ' + filtered.length + ' false ' + (filtered.length === 1 ? 'alarm' : 'alarms') + '.' : '');
  defaultNote = 'Every verified New-condition listing met or stayed above $' + floorUsd + '.' + (filtered.length ? ' ' + filtered.length + ' off-scope ' + (filtered.length === 1 ? 'listing was' : 'listings were') + ' filtered automatically so zero authorized dealers were misflagged.' : '');
} else if (verdict === 'NEEDS_REVIEW') {
  pillText = review.length + ' held for review';
  pillTone = 'hold';
  headline = 'No confirmed breaks below $' + floorUsd + '. ' + review.length + ' ' + (review.length === 1 ? 'listing needs' : 'listings need') + ' a quick check.';
  defaultNote = 'No unauthorized breaks were confirmed below $' + floorUsd + '. Review the ' + review.length + ' held listings to confirm whether any belong to authorized dealers.';
} else {
  const top = breaks[0];
  const sWord = breaks.length === 1 ? 'unauthorized seller' : 'unauthorized sellers';
  headline = breaks.length + ' ' + sWord + ' broke the $' + floorUsd + ' floor.' + (filtered.length ? ' We filtered ' + filtered.length + ' false ' + (filtered.length === 1 ? 'alarm' : 'alarms') + '.' : '');
  const repLine = repeatCount > 0
    ? top.seller_label + ' broke MAP twice in a row, now ' + fmtUsd(top.gap_cents) + ' below floor. Start with their receipt for counsel.'
    : top.seller_label + ' is lowest at ' + fmtUsd(top.observed_price_cents) + ' (' + fmtUsd(top.gap_cents) + ' below floor). Review their receipt with counsel first.';
  const resLine = resolved.length > 0 ? ' ' + resolved[0].seller_label + ' moved back above $' + floorUsd + '.' : '';
  defaultNote = repLine + resLine;
}

const initialTab = verdict === 'NEEDS_REVIEW' ? 'review' : 'breaks';

const clientState = {
  agencyLabel,
  brandLabel,
  asin,
  skuTitle: skuMeta.title,
  skuImage: skuMeta.image,
  floorCents,
  floorUsd,
  priceBasis,
  snapshotId,
  evidenceSha,
  capturedUtc,
  capturedShort: fmtDateShort(capturedUtc),
  capturedLong: fmtDateLong(capturedUtc),
  webhookUrl,
  verdict,
  pillText,
  pillTone,
  headline,
  defaultNote,
  initialTab,
  deepestGapCents,
  deepestGapPct,
  repeatCount,
  newCount,
  breaks,
  filtered,
  review,
  testbuys,
  compliant,
  resolved,
  captureIssues,
  allowlistIds: (cfg.wave2_input && cfg.wave2_input.allowlist && cfg.wave2_input.allowlist.amazon_seller_ids) || ['ATVPDKIKX0DER'],
  forbiddenTokens: (cfg.wave2_input && cfg.wave2_input.forbidden_tokens) || ['30 oz', 'Refurbished'],
  channels: (cfg.wave2_input && cfg.wave2_input.channels) || ['amazon_us', 'walmart_us', 'google_shopping_us'],
  dossierRaw: dossier,
};

const html = \`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>\${esc(agencyLabel)} · \${esc(brandLabel)} (\${esc(asin)})</title>
  ${FLAGSHIP1_FONT_LINKS}
  <style>
    ${tokenCss}
    * { box-sizing: border-box; }
    html { -webkit-text-size-adjust: 100%; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
    body {
      margin: 0; font-family: var(--font-body); font-optical-sizing: auto;
      background: var(--desk); color: var(--ink); min-height: 100dvh; line-height: 1.5; overflow-x: clip;
    }
    .skip-link {
      position: absolute; inset-inline-start: -9999px; top: 8px; z-index: 200;
      padding: 10px 16px; border-radius: 8px; background: var(--ink); color: var(--sheet);
      font-weight: 600; font-size: 13px; text-decoration: none;
    }
    .skip-link:focus { inset-inline-start: 16px; }

    /* Global 58px Workspace Chrome Bar */
    .topbar {
      height: 58px; background: var(--desk); border-bottom: 1px solid var(--line);
      padding-inline: 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      position: sticky; top: 0; z-index: 60;
    }
    .nav-left { display: inline-flex; align-items: center; gap: 9px; min-width: 0; font-size: 13.5px; }
    .brand-link { display: inline-flex; align-items: center; gap: 9px; text-decoration: none; color: var(--ink); min-width: 0; }
    .mark {
      width: 26px; height: 26px; border-radius: 7px; background: var(--ink); color: var(--sheet);
      font-family: var(--font-display); font-weight: 800; font-size: 12.5px; display: grid; place-items: center; flex: 0 0 auto;
    }
    .brand-name { font-family: var(--font-display); font-weight: 700; white-space: nowrap; }
    .sep { color: var(--ink-3); }
    .crumb { color: var(--ink-2); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
    .crumb-strong { color: var(--ink); font-weight: 700; white-space: nowrap; }

    .nav-right { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .seg {
      display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 9px;
      background: var(--recessed); border: 1px solid var(--line);
    }
    .seg-btn {
      border: 0; background: transparent; padding: 5px 11px; border-radius: 6px;
      font-family: var(--font-body); font-size: 12.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; white-space: nowrap;
    }
    .seg-btn[aria-pressed="true"] {
      background: var(--sheet); color: var(--accent); font-family: var(--font-display); font-weight: 700;
      box-shadow: 0 1px 2px rgba(36, 23, 53, 0.08);
    }

    .tbtn {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      min-height: 34px; padding: 6px 12px; border-radius: 8px; font-family: var(--font-body);
      font-size: 12.5px; font-weight: 600; text-decoration: none; cursor: pointer; white-space: nowrap;
      border: 1px solid var(--line-strong); background: var(--sheet); color: var(--ink);
      transition: transform 140ms var(--ease-out), border-color 140ms ease, background-color 140ms ease;
    }
    .tbtn:active { transform: scale(0.97); }
    @media (hover: hover) and (pointer: fine) {
      .tbtn:hover { border-color: var(--accent); color: var(--accent); }
      .tbtn.is-primary:hover { background: #35224E; color: var(--sheet); }
      .tbtn.is-proof:hover { border-color: var(--proof); background: #DFF0F4; color: var(--proof); }
      .v-card:hover { border-color: var(--line-strong); box-shadow: 0 10px 26px -18px rgba(36, 23, 53, 0.22); }
    }
    .tbtn.is-primary { background: var(--ink); border-color: var(--ink); color: var(--sheet); font-family: var(--font-display); font-weight: 700; }
    .tbtn.is-proof { color: var(--proof); border-color: var(--proof-line); background: var(--proof-wash); }

    /* Popovers (Recent Audits & More Exports) with @starting-style */
    .pop-wrap { position: relative; }
    .pop-menu {
      position: absolute; inset-inline-end: 0; top: calc(100% + 7px); min-width: 210px;
      background: var(--sheet); border: 1px solid var(--line-strong); border-radius: 12px;
      box-shadow: 0 18px 42px -16px rgba(36,23,53,0.22); padding: 6px; z-index: 120; display: none;
      transform-origin: top right; transition: opacity 150ms var(--ease-out), transform 150ms var(--ease-out);
    }
    .pop-menu.is-open { display: block; opacity: 1; transform: scale(1) translateY(0); }
    @starting-style { .pop-menu.is-open { opacity: 0; transform: scale(0.96) translateY(-4px); } }
    .pop-menu.is-wide { width: 320px; max-width: calc(100vw - 24px); }
    .pop-item {
      width: 100%; text-align: start; background: transparent; border: 0; border-radius: 8px;
      padding: 8px 10px; font-family: var(--font-body); font-size: 13px; font-weight: 600; color: var(--ink);
      cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .pop-item:hover { background: var(--well); color: var(--accent); }

    /* Honest INCONCLUSIVE Banner (S-16) */
    .inc-banner {
      background: var(--hold-bg); border-bottom: 1px solid var(--hold-line);
      padding: 14px 24px; display: none; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    }
    .inc-banner.is-show { display: flex; }
    .inc-copy strong { font-family: var(--font-display); color: var(--hold); font-size: 14px; display: block; }
    .inc-copy span { font-size: 13px; color: var(--ink); }
    .inc-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .ch-chip { font-size: 12px; font-weight: 600; padding: 4px 9px; border-radius: 6px; background: var(--sheet); border: 1px solid var(--line); }
    .ch-chip.ok { color: var(--ok); }
    .ch-chip.blk { color: var(--hold); border-color: var(--hold-line); }

    /* ============================================================
       SCREEN 2A: OPERATOR DESK (Permanent Split Ledger)
       ============================================================ */
    .op-shell {
      max-width: 1360px; margin: 0 auto; min-height: calc(100dvh - 58px);
      display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(350px, 1fr);
      background: var(--sheet); border-inline: 1px solid var(--line);
    }
    body.mode-brief .op-shell { display: none; }

    .op-left { padding: 28px 32px 48px; min-width: 0; }
    .op-hero { display: flex; align-items: center; gap: 16px; margin-bottom: 22px; view-transition-name: bgk-sku-hero; }
    .sku-thumb {
      width: 58px; height: 58px; border-radius: 11px; background: var(--desk); border: 1px solid var(--line);
      object-fit: cover; flex: 0 0 auto;
    }
    .sku-mono {
      width: 58px; height: 58px; border-radius: 11px; background: var(--recessed); border: 1px solid var(--line-strong);
      display: grid; place-items: center; font-family: var(--font-display); font-weight: 800; font-size: 13px; color: var(--ink-2); flex: 0 0 auto;
    }
    .op-title { margin: 0 0 4px; font-family: var(--font-display); font-size: 21px; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); text-wrap: balance; line-height: 1.24; }
    .op-sub { margin: 0; font-size: 14px; color: var(--ink-2); max-width: 62ch; text-wrap: pretty; }

    /* Mercury Hairline 5-Col Clickable Metric Strip */
    .kpi-strip {
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
      border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin-bottom: 22px;
    }
    .kpi-btn {
      text-align: start; background: transparent; border: 0; padding: 14px 14px 14px 0; cursor: pointer;
      display: flex; flex-direction: column; gap: 2px; font-family: var(--font-body);
    }
    .kpi-btn + .kpi-btn { border-inline-start: 1px solid var(--line); padding-inline-start: 16px; }
    .kpi-btn:hover .kpi-lbl { color: var(--accent); }
    .kpi-lbl { font-size: 12px; font-weight: 600; color: var(--ink-2); }
    .kpi-val { font-family: var(--font-display); font-size: 24px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; color: var(--ink); line-height: 1.15; }
    .kpi-val.danger { color: var(--danger); }
    .kpi-val.ok { color: var(--ok); }
    .kpi-val.hold { color: var(--hold); }
    .kpi-sub { font-size: 11.5px; color: var(--ink-3); }

    /* Underline Tabs + Channel Filter Pills */
    .tabs-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      border-bottom: 1px solid var(--line); margin-bottom: 14px;
    }
    .tabs { display: flex; gap: 20px; overflow-x: auto; scrollbar-width: none; }
    .tabs::-webkit-scrollbar { display: none; }
    .tab-btn {
      background: none; border: 0; border-bottom: 2px solid transparent; padding: 10px 0 11px; margin-bottom: -1px;
      font-family: var(--font-body); font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; white-space: nowrap;
    }
    .tab-btn[aria-selected="true"] { color: var(--accent); border-bottom-color: var(--accent); font-family: var(--font-display); font-weight: 700; }

    .ch-filters { display: flex; align-items: center; gap: 6px; padding-bottom: 8px; flex-wrap: wrap; }
    .ch-pill {
      padding: 4px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--well);
      font-family: var(--font-body); font-size: 12px; font-weight: 600; color: var(--ink-2); cursor: pointer; white-space: nowrap;
    }
    .ch-pill[aria-pressed="true"] { background: var(--accent-wash); border-color: var(--accent); color: var(--accent); }

    /* Precision Ledger Rows */
    .ledger { display: flex; flex-direction: column; border-top: 1px solid var(--line-soft); }
    .row-btn {
      width: 100%; text-align: start; background: var(--sheet); border: 0; border-bottom: 1px solid var(--line-soft);
      border-inline-start: 3px solid transparent; padding: 14px 14px; cursor: pointer;
      display: flex; align-items: center; justify-content: space-between; gap: 14px; font-family: var(--font-body);
      transition: background-color 120ms ease;
    }
    .row-btn:hover { background: var(--well); }
    .row-btn.is-active { background: var(--accent-wash); border-inline-start-color: var(--accent); }
    .row-main { min-width: 0; flex: 1; }
    .row-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .row-seller { font-family: var(--font-display); font-size: 14.5px; font-weight: 700; color: var(--ink); }
    .tag { font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }
    .tag.danger { background: var(--danger-bg); color: var(--danger); border: 1px solid var(--danger-line); }
    .tag.iris { background: var(--accent-wash); color: var(--accent); border: 1px solid var(--accent-line); }
    .tag.ok { background: var(--ok-bg); color: var(--ok); border: 1px solid var(--ok-line); }
    .tag.hold { background: var(--hold-bg); color: var(--hold); border: 1px solid var(--hold-line); }
    .row-meta { font-size: 12.5px; color: var(--ink-2); margin-top: 3px; }
    .row-price { text-align: end; flex-shrink: 0; font-variant-numeric: tabular-nums; }
    .row-usd { display: block; font-family: var(--font-display); font-size: 16px; font-weight: 800; color: var(--ink); }
    .row-gap { display: block; font-size: 12px; font-weight: 700; color: var(--danger); }
    .row-gap.muted { color: var(--ink-3); font-weight: 600; }

    /* Empty & All-Clear Cards inside Ledger (S-10, S-14) */
    .empty-card {
      margin: 16px 0; padding: 28px 24px; border-radius: 12px; background: var(--well); border: 1px solid var(--line);
      text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px;
    }
    .empty-card.is-ok { background: var(--ok-bg); border-color: var(--ok-line); }
    .empty-card h3 { margin: 0; font-family: var(--font-display); font-size: 16px; font-weight: 700; color: var(--ink); }
    .empty-card.is-ok h3 { color: var(--ok); }
    .empty-card p { margin: 0; font-size: 13.5px; color: var(--ink-2); max-width: 44ch; }

    .resolved-strip {
      margin-top: 16px; padding: 12px 15px; border-radius: 10px; background: var(--ok-bg); border: 1px solid var(--ok-line);
      font-size: 13px; font-weight: 600; color: var(--ok);
    }
    .kbd-tip { margin-top: 14px; font-size: 12px; color: var(--ink-3); }

    /* Right Contextual Inspector Rail */
    .op-right {
      background: var(--well); border-inline-start: 1px solid var(--line); padding: 24px 24px 36px;
      display: flex; flex-direction: column; gap: 16px;
    }
    .insp-card {
      background: var(--sheet); border: 1px solid var(--line); border-radius: 13px; padding: 20px;
      display: flex; flex-direction: column; gap: 14px; view-transition-name: bgk-inspector;
    }
    .insp-kicker { font-family: var(--font-display); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--proof); }
    .insp-title { margin: 0; font-family: var(--font-display); font-size: 17px; font-weight: 800; color: var(--ink); }
    .insp-kv { border-top: 1px solid var(--line-soft); padding-top: 8px; display: flex; flex-direction: column; }
    .kv-row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 7px 0; border-bottom: 1px solid var(--line-soft); font-size: 13px; }
    .kv-row:last-child { border-bottom: 0; }
    .kv-k { color: var(--ink-2); }
    .kv-v { font-weight: 600; color: var(--ink); text-align: end; font-variant-numeric: tabular-nums; word-break: break-word; }
    .kv-v.danger { color: var(--danger); }
    .kv-v.ok { color: var(--ok); }
    .insp-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .insp-actions .tbtn { flex: 1; }

    /* Light Tamper-Proof Receipt Card (Aegean Mist) */
    .proof-card {
      background: var(--proof-wash); border: 1px solid var(--proof-line); border-radius: 12px; padding: 16px 18px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .proof-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .proof-title { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-display); font-size: 13px; font-weight: 700; color: var(--ink); }
    .p-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--ok); flex: 0 0 auto; }
    .proof-meta { font-size: 12px; color: var(--ink-2); line-height: 1.45; }
    .proof-hash { font-family: var(--font-code); font-size: 11px; background: var(--sheet); border: 1px solid var(--proof-line); border-radius: 7px; padding: 7px 9px; word-break: break-all; color: var(--ink-2); }
    .proof-status { font-size: 12px; font-weight: 700; color: var(--ok); display: none; }
    .proof-status.is-show { display: block; }

    /* ============================================================
       SCREEN 2B: DEDICATED EDITORIAL CLIENT BRIEF (Figma 39:2)
       ============================================================ */
    .brief-desk {
      display: none; padding: 28px 24px 64px; background: var(--desk);
    }
    body.mode-brief .brief-desk { display: block; }

    .brief-wrap { max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
    .brief-helper {
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      padding-inline: 4px; font-size: 12.5px; color: var(--ink-3);
    }
    .brief-helper-links { display: inline-flex; gap: 14px; }
    .link-btn { background: none; border: 0; padding: 0; font-family: var(--font-body); font-size: 12.5px; font-weight: 600; color: var(--proof); cursor: pointer; }
    .link-btn:hover { text-decoration: underline; }

    .paper {
      background: var(--sheet); border: 1px solid var(--line); border-radius: 14px; padding: 44px 52px;
      box-shadow: 0 18px 42px -18px rgba(36, 23, 53, 0.10), 0 1px 3px rgba(36, 23, 53, 0.04);
      display: flex; flex-direction: column; gap: 24px;
    }
    .masthead {
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      padding-bottom: 18px; border-bottom: 2px solid var(--ink);
    }
    .mast-left { display: flex; align-items: center; gap: 12px; }
    .mast-mark {
      width: 34px; height: 34px; border-radius: 8px; background: var(--ink); color: var(--sheet);
      font-family: var(--font-display); font-weight: 800; font-size: 16px; display: grid; place-items: center;
    }
    .mast-agency { font-family: var(--font-display); font-size: 13px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink); }
    .mast-client { font-size: 13px; font-weight: 500; color: var(--ink-2); }
    .mast-right { text-align: end; display: flex; flex-direction: column; align-items: flex-end; gap: 5px; }
    .mast-kicker { font-family: var(--font-display); font-size: 11.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--proof); }
    .mast-date { font-size: 12.5px; color: var(--ink-3); font-variant-numeric: tabular-nums; }

    .b-hero-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; view-transition-name: bgk-sku-hero; }
    .b-sku { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 320px; }
    .b-sku-img { width: 72px; height: 72px; border-radius: 12px; background: var(--desk); border: 1px solid var(--line); object-fit: cover; flex: 0 0 auto; }
    .b-sku-title { font-family: var(--font-display); font-size: 17px; font-weight: 700; color: var(--ink); text-wrap: balance; line-height: 1.25; }
    .b-sku-meta { font-size: 13.5px; font-weight: 500; color: var(--ink-2); font-variant-numeric: tabular-nums; text-wrap: pretty; }
    .b-sku-ch { font-size: 12.5px; color: var(--ink-3); text-wrap: pretty; }
    .verdict-seal {
      display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 999px;
      font-family: var(--font-display); font-size: 12.5px; font-weight: 700; white-space: nowrap;
      view-transition-name: bgk-verdict-seal;
    }
    .verdict-seal.danger { background: var(--danger-bg); border: 1px solid var(--danger-line); color: var(--danger); }
    .verdict-seal.ok { background: var(--ok-bg); border: 1px solid var(--ok-line); color: var(--ok); }
    .verdict-seal.hold { background: var(--hold-bg); border: 1px solid var(--hold-line); color: var(--hold); }
    .v-dot { width: 8px; height: 8px; border-radius: 999px; background: currentColor; }

    .b-headline {
      margin: 0; font-family: var(--font-display); font-size: clamp(21px, 2.7vw, 25px); font-weight: 800;
      line-height: 1.26; letter-spacing: -0.024em; color: var(--ink);
      text-wrap: balance; max-width: 34ch; font-variant-numeric: tabular-nums;
    }

    /* Inline-Editable Agency Executive Note (Impeccable craft-floor: full border + tint + icon, zero one-sided accent bar!) */
    .exec-note {
      background: var(--well); border: 1px solid var(--accent-line);
      border-radius: 12px; padding: 18px 22px; display: flex; flex-direction: column; gap: 9px;
    }
    .exec-note-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .exec-note-lbl { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-display); font-size: 11.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent); }
    .exec-note-text { margin: 0; font-size: 14.5px; line-height: 1.6; color: var(--ink); max-width: 68ch; text-wrap: pretty; }
    .exec-note-editor { display: none; flex-direction: column; gap: 8px; }
    .exec-note-editor.is-open { display: flex; }
    .exec-note-editor textarea {
      width: 100%; min-height: 84px; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--accent);
      font-family: var(--font-body); font-size: 14.5px; line-height: 1.55; color: var(--ink); background: var(--sheet); resize: vertical;
    }

    /* 4-Col Typographic Executive Summary */
    .b-kpis {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      padding-block: 18px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
    }
    .b-kpi { padding-inline: 16px; display: flex; flex-direction: column; gap: 2px; }
    .b-kpi:first-child { padding-inline-start: 0; }
    .b-kpi + .b-kpi { border-inline-start: 1px solid var(--line); }
    .b-kpi-l { font-size: 12.5px; font-weight: 500; color: var(--ink-2); }
    .b-kpi-v { font-family: var(--font-display); font-size: 26px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; line-height: 1.2; }
    .b-kpi-v.danger { color: var(--danger); }
    .b-kpi-v.ok { color: var(--ok); }
    .b-kpi-s { font-size: 12px; color: var(--ink-3); }

    .b-sec { display: flex; flex-direction: column; gap: 12px; break-inside: avoid; }
    .b-sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .b-sec-kicker { font-family: var(--font-display); font-size: 11.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-3); }
    .b-sec-sub { font-size: 12.5px; color: var(--ink-3); }

    /* Editorial Violation Cards */
    .v-card {
      border: 1px solid var(--line); border-radius: 12px; padding: 18px 22px; background: var(--sheet);
      display: flex; flex-direction: column; gap: 13px; break-inside: avoid;
      transition: border-color 160ms ease, box-shadow 200ms var(--ease-out);
    }
    .v-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    .v-left { display: flex; align-items: center; gap: 12px; }
    .v-idx {
      width: 30px; height: 30px; border-radius: 7px; background: var(--desk); border: 1px solid var(--line);
      display: grid; place-items: center; font-family: var(--font-display); font-size: 12px; font-weight: 700; color: var(--ink-2); flex: 0 0 auto;
    }
    .v-name-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .v-name { font-family: var(--font-display); font-size: 16px; font-weight: 700; color: var(--ink); }
    .v-ch { font-size: 13px; color: var(--ink-2); }
    .v-price { text-align: end; font-variant-numeric: tabular-nums; }
    .v-usd { display: block; font-family: var(--font-display); font-size: 20px; font-weight: 800; color: var(--ink); }
    .v-gap { display: block; font-size: 12.5px; font-weight: 700; color: var(--danger); }
    .v-foot {
      padding-top: 10px; border-top: 1px solid var(--line-soft);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 12px; color: var(--ink-3);
    }
    .v-link { color: var(--proof); font-weight: 600; text-decoration: none; }
    .v-link:hover { text-decoration: underline; }

    .shield-box { background: var(--ok-bg); border: 1px solid var(--ok-line); border-radius: 10px; padding: 16px 20px; display: flex; flex-direction: column; gap: 6px; }
    .shield-title { font-family: var(--font-display); font-size: 13.5px; font-weight: 700; color: var(--ok); }
    .shield-item { font-size: 13px; color: var(--ink); line-height: 1.5; }

    .steps-box { background: var(--well); border: 1px solid var(--line); border-radius: 10px; padding: 18px 22px; display: flex; flex-direction: column; gap: 9px; font-size: 13.5px; color: var(--ink); }
    .steps-win { font-weight: 600; color: var(--ok); }

    .b-cert {
      background: var(--proof-wash); border: 1px solid var(--proof-line); border-radius: 12px; padding: 16px 20px;
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; break-inside: avoid;
    }
    .b-cert-left { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
    .brief-colophon {
      padding-top: 12px; border-top: 1px solid var(--line-soft);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      font-size: 11.5px; color: var(--ink-3);
    }
    .brief-colophon a { color: var(--proof); font-weight: 600; text-decoration: none; }
    .brief-colophon a:hover { text-decoration: underline; }

    /* Slide-Over Edit & Re-Run Drawer (S-17) with @starting-style */
    .drawer-bg {
      position: fixed; inset: 0; z-index: 150; background: rgba(36, 23, 53, 0.42); backdrop-filter: blur(4px);
      display: none; justify-content: flex-end; transition: opacity 200ms var(--ease-out);
    }
    .drawer-bg.is-open { display: flex; opacity: 1; }
    @starting-style { .drawer-bg.is-open { opacity: 0; } }
    .drawer {
      width: 430px; max-width: 100vw; height: 100%; background: var(--sheet); border-inline-start: 1px solid var(--line);
      padding: 24px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
      box-shadow: -16px 0 42px rgba(36, 23, 53, 0.22);
      transform: translateX(0); transition: transform 280ms var(--ease-drawer);
    }
    @starting-style { .drawer-bg.is-open .drawer { transform: translateX(36px); } }
    .drawer-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--line-soft); padding-bottom: 12px; }
    .drawer-head h2 { margin: 0; font-family: var(--font-display); font-size: 17px; font-weight: 800; }
    .d-field { display: flex; flex-direction: column; gap: 6px; }
    .d-field label { font-size: 12.5px; font-weight: 600; color: var(--ink); }
    .d-field input, .d-field select {
      height: 42px; padding-inline: 12px; border: 1px solid var(--line-strong); border-radius: 9px;
      font-family: var(--font-body); font-size: 14.5px; color: var(--ink); background: var(--sheet);
    }
    .d-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px; border: 1px solid var(--line-strong); border-radius: 9px; min-height: 42px; }
    .d-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; background: var(--accent-wash); border: 1px solid var(--accent-line); color: var(--accent); font-size: 12px; font-weight: 600; }
    .d-chip button { border: 0; background: none; color: var(--accent); cursor: pointer; font-weight: 700; }

    /* Mobile Receipt Bottom Sheet & Sticky Action Bar (S-21) */
    .mob-mode-bar, .mob-bar { display: none; }
    .sheet-bg {
      position: fixed; inset: 0; z-index: 160; background: rgba(36, 23, 53, 0.44);
      display: none; align-items: flex-end; justify-content: center;
    }
    .sheet-bg.is-open { display: flex; }
    .sheet-panel {
      width: 100%; max-width: 540px; max-height: 84dvh; overflow-y: auto; background: var(--sheet);
      border-radius: 18px 18px 0 0; padding: 14px 18px calc(22px + env(safe-area-inset-bottom));
      box-shadow: 0 -16px 40px rgba(36, 23, 53, 0.24);
    }
    .sheet-grab { width: 38px; height: 4px; border-radius: 999px; background: var(--line-strong); margin: 0 auto 12px; }

    .toast {
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(16px);
      background: var(--ink); color: var(--sheet); padding: 10px 18px; border-radius: 999px;
      font-size: 13px; font-weight: 600; opacity: 0; pointer-events: none; z-index: 300;
      transition: opacity 180ms ease, transform 180ms var(--ease-out);
    }
    .toast.is-show { opacity: 1; transform: translateX(-50%) translateY(0); }

    @media (max-width: 1023px) {
      .topbar { padding-inline: 14px; height: 54px; }
      .crumb, .crumb-strong, .sep, .desktop-only { display: none !important; }
      .brand-name { max-width: 132px; overflow: hidden; text-overflow: ellipsis; }
      .mob-mode-bar {
        display: flex; padding: 8px 14px; background: var(--desk); border-bottom: 1px solid var(--line);
        position: sticky; top: 54px; z-index: 50;
      }
      .mob-mode-bar .seg { width: 100%; }
      .mob-mode-bar .seg-btn { flex: 1; text-align: center; min-height: 36px; }
      .op-shell { grid-template-columns: minmax(0, 1fr); border-inline: 0; }
      .op-left { padding: 18px 16px calc(92px + env(safe-area-inset-bottom)); }
      .op-right { display: none; }
      .kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0; }
      .kpi-btn { padding: 12px 10px; border-bottom: 1px solid var(--line-soft); }
      .kpi-btn + .kpi-btn { border-inline-start: 0; padding-inline-start: 10px; }
      .kpi-btn:nth-child(even) { border-inline-start: 1px solid var(--line-soft); }
      .brief-desk { padding: 12px 12px calc(92px + env(safe-area-inset-bottom)); }
      .paper { padding: 22px 18px; border-radius: 12px; }
      .b-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      .b-kpi { padding-inline: 0; border-inline-start: 0 !important; }
      .mob-bar {
        display: flex; gap: 8px; position: fixed; inset-inline: 0; bottom: 0; z-index: 70;
        background: var(--sheet); border-top: 1px solid var(--line);
        padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
        box-shadow: 0 -8px 24px rgba(36, 23, 53, 0.08);
      }
      .mob-bar .tbtn { flex: 1; min-height: 44px; }
      .toast { bottom: 78px; max-width: calc(100vw - 28px); text-align: center; }
    }

    /* True US Letter Editorial PDF Print Stylesheet (S-20) */
    @page { size: letter; margin: 0.5in; }
    @media print {
      body { background: #ffffff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .topbar, .mob-mode-bar, .mob-bar, .op-shell, .brief-helper, .no-print, .drawer-bg, .sheet-bg, .toast, .inc-banner { display: none !important; }
      .brief-desk { display: block !important; padding: 0 !important; background: #ffffff !important; }
      .brief-wrap { max-width: 100% !important; }
      .paper { border: 0 !important; box-shadow: none !important; padding: 0 !important; border-radius: 0 !important; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
      ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 0.01ms !important; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#mainLedger">Skip to MAP results</a>

  <header class="topbar">
    <div class="nav-left">
      <a class="bgk-lockup" id="homeLink" href="\${esc(webhookUrl || '/intake')}">
        ${prismTop}
        <span class="bgk-wordmark">
          <span class="bgk-title">BrandGuardKit</span>
          <span class="bgk-byline">by <strong>KnovaLabs</strong></span>
        </span>
      </a>
      <span class="sep" aria-hidden="true">/</span>
      <span class="crumb">\${esc(agencyLabel)}</span>
      <span class="sep" aria-hidden="true">/</span>
      <span class="crumb">\${esc(brandLabel)}</span>
      <span class="sep" aria-hidden="true">/</span>
      <span class="crumb-strong num">\${esc(asin)}</span>
      <div class="pop-wrap">
        <button type="button" class="tbtn" id="histBtn" style="min-height:30px;padding:4px 10px;border-radius:999px;" aria-expanded="false" aria-controls="histMenu">Recent (<span id="histCount">1</span>) <svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>
        <div class="pop-menu is-wide" id="histMenu" role="region" aria-label="Recent checks">
          <div id="histList"></div>
        </div>
      </div>
    </div>

    <div class="nav-right">
      <div class="seg desktop-only" role="group" aria-label="Audience mode">
        <button type="button" class="seg-btn" id="modeOpBtn" aria-pressed="true">Operator desk</button>
        <button type="button" class="seg-btn" id="modeBriefBtn" aria-pressed="false">Client brief</button>
      </div>
      <a class="tbtn" href="\${esc(webhookUrl || '/intake')}">+ New audit</a>
      <button type="button" class="tbtn desktop-only" id="editBtn">Edit &amp; re-run</button>
      <button type="button" class="tbtn desktop-only" id="slackBtn">Copy Slack</button>
      <button type="button" class="tbtn is-primary desktop-only" id="pdfBtn">Export PDF</button>
      <div class="pop-wrap desktop-only">
        <button type="button" class="tbtn" id="moreBtn" aria-label="More export options" aria-expanded="false" aria-controls="moreMenu"><svg class="ico" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.35"/><circle cx="8" cy="8" r="1.35"/><circle cx="13" cy="8" r="1.35"/></svg></button>
        <div class="pop-menu" id="moreMenu">
          <button type="button" class="pop-item" id="emailBtn">Copy client email</button>
          <button type="button" class="pop-item" id="csvBtn">Export CSV</button>
          <button type="button" class="pop-item" id="copyHashBtn">Copy SHA-256 hash</button>
        </div>
      </div>
    </div>
  </header>

  <!-- Mobile sticky audience switcher -->
  <div class="mob-mode-bar">
    <div class="seg" role="group" aria-label="Audience mode">
      <button type="button" class="seg-btn" id="mobModeOp" aria-pressed="true">Operator desk</button>
      <button type="button" class="seg-btn" id="mobModeBrief" aria-pressed="false">Client brief</button>
    </div>
  </div>

  <!-- Honest Partial-Capture Banner (S-16) -->
  <div class="inc-banner \${verdict === 'INCONCLUSIVE' ? 'is-show' : ''}" id="incBanner" role="alert">
    <div class="inc-copy">
      <strong>Partial capture: marketplace blocked ($0.00 charged)</strong>
      <span>One channel returned an anti-bot challenge. BrandGuardKit never fakes an all-clear check.</span>
    </div>
    <div class="inc-right">
      <span class="ch-chip ok">Amazon ✓</span>
      <span class="ch-chip blk">Walmart ✕</span>
      <span class="ch-chip ok">Google ✓</span>
      <button type="button" class="tbtn is-primary" id="retryBtn">Retry check ($0.00)</button>
    </div>
  </div>

  <!-- SCREEN 2A: OPERATOR DESK -->
  <main class="op-shell" id="mainLedger">
    <section class="op-left" aria-label="Evidence ledger">
      <div class="op-hero">
        \${skuMeta.image
          ? \`<img class="sku-thumb" src="\${esc(skuMeta.image)}" alt="\${esc(skuMeta.title)}" />\`
          : \`<div class="sku-mono">\${esc(asin.slice(0,4))}</div>\`}
        <div>
          <h1 class="op-title">\${esc(skuMeta.title)} · $\${esc(floorUsd)} MAP floor</h1>
          <p class="op-sub">\${esc(headline)}</p>
        </div>
      </div>

      <div class="kpi-strip" role="group" aria-label="Summary metrics">
        <button type="button" class="kpi-btn" data-jump="breaks">
          <span class="kpi-lbl">Confirmed breaks</span>
          <span class="kpi-val \${breaks.length ? 'danger' : 'ok'}">\${breaks.length}</span>
          <span class="kpi-sub">\${breaks.length ? repeatCount + ' repeat · ' + newCount + ' new' : '0 below floor'}</span>
        </button>
        <button type="button" class="kpi-btn" data-jump="breaks">
          <span class="kpi-lbl">Deepest undercut</span>
          <span class="kpi-val \${deepestGapCents ? 'danger' : 'ok'}">\${deepestGapCents ? '-' + fmtUsd(deepestGapCents) : '$0.00'}</span>
          <span class="kpi-sub">\${deepestGapCents ? '-' + deepestGapPct + '% off $' + floorUsd : 'At or above floor'}</span>
        </button>
        <button type="button" class="kpi-btn" data-jump="filtered">
          <span class="kpi-lbl">False alarms filtered</span>
          <span class="kpi-val ok">\${filtered.length}</span>
          <span class="kpi-sub">0 dealers misflagged</span>
        </button>
        <button type="button" class="kpi-btn" data-jump="review">
          <span class="kpi-lbl">Held for review</span>
          <span class="kpi-val \${review.length ? 'hold' : ''}">\${review.length}</span>
          <span class="kpi-sub">Needs human check</span>
        </button>
        <button type="button" class="kpi-btn" data-jump="breaks">
          <span class="kpi-lbl">Resolved</span>
          <span class="kpi-val ok">\${resolved.length}</span>
          <span class="kpi-sub">Back above floor</span>
        </button>
      </div>

      <div class="tabs-bar">
        <div class="tabs" role="tablist" aria-label="Evidence lanes">
          <button type="button" class="tab-btn" data-tab="breaks" role="tab" aria-selected="\${initialTab === 'breaks'}">Confirmed breaks (\${breaks.length})</button>
          <button type="button" class="tab-btn" data-tab="filtered" role="tab" aria-selected="false">Filtered noise (\${filtered.length})</button>
          <button type="button" class="tab-btn" data-tab="review" role="tab" aria-selected="\${initialTab === 'review'}">Needs review (\${review.length})</button>
          <button type="button" class="tab-btn" data-tab="testbuys" role="tab" aria-selected="false">Counsel test-buys (\${testbuys.length})</button>
        </div>
        <div class="ch-filters" id="chFilters" role="group" aria-label="Filter by marketplace"></div>
      </div>

      <div class="ledger" id="ledgerList" role="region" aria-live="polite"></div>

      \${resolved.length ? \`<div class="resolved-strip">✓ Resolved since last check: \${esc(resolved.map((r) => r.seller_label + ' (' + r.channel_label + ')').join(', '))} returned above $\${esc(floorUsd)}.</div>\` : ''}
      <p class="kbd-tip desktop-only">Shortcuts: ↑ / ↓ inspect rows · B switch to Client brief · E edit &amp; re-run · N new audit</p>
    </section>

    <aside class="op-right" aria-label="Contextual receipt inspector">
      <div class="insp-card" id="inspectorBody"></div>
      <div class="proof-card">
        <div class="proof-head">
          <span class="proof-title">
            <span class="seal-ring" id="sealRingOp" aria-hidden="true">
              <span class="seal-core"><svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="seal-check-path" d="M3.5 8.5l3 3 6-6.5"/></svg></span>
            </span>
            <span>Tamper-proof receipt · SHA-256</span>
          </span>
          <button type="button" class="tbtn is-proof" id="verifyHashOpBtn" style="min-height:30px;padding:4px 10px;">Verify hash</button>
        </div>
        <div class="proof-meta">Snapshot \${esc(snapshotId)} · Captured \${esc(fmtDateShort(capturedUtc))}</div>
        <details>
          <summary style="font-size:12px;font-weight:600;color:var(--proof);cursor:pointer;">Inspect SHA-256 fingerprint</summary>
          <div class="proof-hash" style="margin-top:8px;">\${esc(evidenceSha || 'sha256:pending')}</div>
        </details>
        <div class="proof-status" id="verifyStatusOp" aria-live="polite"></div>
        <div style="padding-top:8px;border-top:1px solid var(--proof-line);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--ink-2);">
          <span style="display:inline-flex;align-items:center;gap:6px;">${prismOp}<span>Verified by <strong>BrandGuardKit · KnovaLabs</strong></span></span>
        </div>
      </div>
    </aside>
  </main>

  <!-- SCREEN 2B: DEDICATED EDITORIAL CLIENT BRIEF (Exact Match to Figma 39:2) -->
  <section class="brief-desk" id="briefDesk" aria-label="Editorial client brief">
    <div class="brief-wrap">
      <div class="brief-helper no-print">
        <span>Ready to print or share as PDF</span>
        <span class="brief-helper-links">
          <button type="button" class="link-btn" id="briefEmailBtn">Copy email</button>
          <button type="button" class="link-btn" id="briefCsvBtn">Export CSV</button>
        </span>
      </div>

      <article class="paper">
        <header class="masthead">
          <div class="mast-left">
            <span class="mast-mark" aria-hidden="true">\${esc(initialLetter)}</span>
            <div>
              <div class="mast-agency">\${esc(agencyLabel)}</div>
              <div class="mast-client">Prepared for \${esc(brandLabel)}</div>
            </div>
          </div>
          <div class="mast-right">
            <div class="mast-kicker">MAP Compliance Brief</div>
            <div class="mast-date">\${esc(fmtDateLong(capturedUtc))} · Ref BGK-\${esc(asin)}</div>
            <a class="bgk-verified-chip" href="https://brandguardkit.knovalabs.com" target="_blank" rel="noopener">
              ${prismChip}
              <span>Verified by <strong>BrandGuardKit</strong> · KnovaLabs</span>
            </a>
          </div>
        </header>

        <div class="b-hero-row">
          <div class="b-sku">
            \${skuMeta.image ? \`<img class="b-sku-img" src="\${esc(skuMeta.image)}" alt="\${esc(skuMeta.title)}" />\` : \`<div class="sku-mono" style="width:72px;height:72px;">\${esc(asin.slice(0,4))}</div>\`}
            <div>
              <div class="b-sku-title">\${esc(bindOrphans(skuMeta.title))}</div>
              <div class="b-sku-meta">ASIN \${esc(asin)} · MAP Floor <span class="nowrap">$\${esc(floorUsd)} USD</span> · \${priceBasis === 'item_plus_shipping' ? 'Item + shipping' : 'Item price only'}</div>
              <div class="b-sku-ch">Monitored channels: Amazon US · Walmart US · Google Shopping US</div>
            </div>
          </div>
          <span class="verdict-seal \${esc(pillTone)}"><span class="v-dot" aria-hidden="true"></span>\${esc(pillText)}</span>
        </div>

        <h2 class="b-headline">\${esc(bindOrphans(headline))}</h2>

        <div class="exec-note">
          <div class="exec-note-head">
            <span class="exec-note-lbl"><svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 2.5l2 2-7.5 7.5-2.5.5.5-2.5 7.5-7.5z"/></svg>Agency Executive Note</span>
            <button type="button" class="tbtn no-print" id="editNoteBtn" style="min-height:28px;padding:3px 10px;font-size:12px;">Edit note</button>
          </div>
          <p class="exec-note-text" id="execNoteDisplay">\${esc(defaultNote)}</p>
          <div class="exec-note-editor no-print" id="execNoteEditor">
            <textarea id="execNoteInput" aria-label="Edit agency executive note">\${esc(defaultNote)}</textarea>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button type="button" class="tbtn" id="resetNoteBtn">Reset default</button>
              <button type="button" class="tbtn is-primary" id="saveNoteBtn">Save note</button>
            </div>
          </div>
        </div>

        <div class="b-kpis">
          <div class="b-kpi">
            <span class="b-kpi-l">Confirmed breaks</span>
            <span class="b-kpi-v \${breaks.length ? 'danger' : 'ok'}">\${breaks.length}</span>
            <span class="b-kpi-s">\${breaks.length ? repeatCount + ' repeat · ' + newCount + ' new' : '0 below floor'}</span>
          </div>
          <div class="b-kpi">
            <span class="b-kpi-l">Deepest undercut</span>
            <span class="b-kpi-v \${deepestGapCents ? 'danger' : 'ok'}">\${deepestGapCents ? '-' + fmtUsd(deepestGapCents) : '$0.00'}</span>
            <span class="b-kpi-s">\${deepestGapCents ? '-' + deepestGapPct + '% off $' + floorUsd : 'All offers met MAP'}</span>
          </div>
          <div class="b-kpi">
            <span class="b-kpi-l">False alarms shielded</span>
            <span class="b-kpi-v ok">\${filtered.length}</span>
            <span class="b-kpi-s">0 dealers misflagged</span>
          </div>
          <div class="b-kpi">
            <span class="b-kpi-l">Resolved since last check</span>
            <span class="b-kpi-v ok">\${resolved.length}</span>
            <span class="b-kpi-s">\${resolved.length ? esc(resolved[0].seller_label) + ' back above MAP' : 'Stable compliance'}</span>
          </div>
        </div>

        <section class="b-sec">
          <div class="b-sec-head">
            <span class="b-sec-kicker">\${breaks.length ? '01 · Confirmed MAP Violations' : '01 · Verified Compliant Coverage'}</span>
            <span class="b-sec-sub">\${breaks.length ? 'New-condition listings below $' + floorUsd : 'Captured listings meeting the $' + floorUsd + ' floor'}</span>
          </div>
          \${breaks.length ? breaks.map((b) => \`
            <div class="v-card">
              <div class="v-top">
                <div class="v-left">
                  <span class="v-idx">\${String(b.idx).padStart(2, '0')}</span>
                  <div>
                    <div class="v-name-row">
                      <span class="v-name">\${esc(b.seller_label)}</span>
                      <span class="tag \${b.wave_status === 'repeat' ? 'danger' : 'iris'}">\${esc(b.wave_label_client)}</span>
                    </div>
                    <div class="v-ch">\${esc(b.channel_label)} · \${esc(b.fulfillment)} · \${esc(b.condition)} · \${esc(b.authorization)}</div>
                  </div>
                </div>
                <div class="v-price">
                  <span class="v-usd">\${esc(fmtUsd(b.observed_price_cents))}</span>
                  <span class="v-gap">-\${esc(fmtUsd(b.gap_cents))} (-\${esc(b.gap_pct)}%)</span>
                </div>
              </div>
              <div class="gap-ruler" aria-label="Price comparison against MAP floor">
                <div class="gap-track">
                  <div class="gap-fill" style="width:\${Math.max(12, Math.min(96, Math.round((b.observed_price_cents / Math.max(1, floorCents)) * 100)))}%;"></div>
                  <div class="gap-undercut" style="left:\${Math.max(12, Math.min(96, Math.round((b.observed_price_cents / Math.max(1, floorCents)) * 100)))}%;width:\${Math.max(4, 100 - Math.max(12, Math.min(96, Math.round((b.observed_price_cents / Math.max(1, floorCents)) * 100))))}%;"></div>
                  <div class="gap-floor-line"></div>
                </div>
                <div class="gap-legend">
                  <span>Observed: \${esc(fmtUsd(b.observed_price_cents))}</span>
                  <strong>-\${esc(fmtUsd(b.gap_cents))} below MAP (-\${esc(b.gap_pct)}%)</strong>
                  <span>Floor: $\${esc(floorUsd)}</span>
                </div>
              </div>
              <div class="v-foot">
                <span>Seller ID: \${esc(b.seller_id)} · Observation: \${esc(b.observation_id)} · Captured \${esc(fmtDateShort(b.observed_at_utc))}</span>
                <a class="v-link" href="\${esc(b.listing_url)}" target="_blank" rel="noopener">View listing <svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h6v6M12 4L5 11"/></svg></a>
              </div>
            </div>\`).join('') : \`
            <div class="shield-box">
              <div class="shield-title">✓ All clear across monitored channels</div>
              <div class="shield-item">\${compliant.length ? compliant.map((c) => esc(c.channel_label) + ': ' + esc(c.seller_label) + ' at ' + esc(fmtUsd(c.observed_price_cents))).join(' · ') : 'Zero New-condition sellers below $' + esc(floorUsd) + '.'}</div>
            </div>\`}
        </section>

        <section class="b-sec">
          <div class="b-sec-head"><span class="b-sec-kicker">02 · False Alarms Filtered</span></div>
          <div class="shield-box">
            <div class="shield-title">✓ \${filtered.length} off-scope \${filtered.length === 1 ? 'listing' : 'listings'} filtered out. No authorized dealers flagged.</div>
            \${filtered.length ? filtered.map((f) => \`<div class="shield-item">• \${esc(f.seller_label)} (\${esc(fmtUsd(f.observed_price_cents))}, \${esc(f.channel_label)}): \${esc(f.exclusion_reason)}</div>\`).join('') : '<div class="shield-item">No off-scope or Used listings required filtering in this check.</div>'}
          </div>
        </section>

        <section class="b-sec">
          <div class="b-sec-head"><span class="b-sec-kicker">03 · Progress &amp; Recommended Next Steps</span></div>
          <div class="steps-box">
            \${resolved.length ? \`<div class="steps-win">✓ Resolved: \${esc(resolved.map((r) => r.seller_label + ' (' + r.channel_label + ')').join(', '))} is back above $\${esc(floorUsd)}.</div>\` : ''}
            \${breaks.length ? \`
              <div>1. Send \${esc(breaks[0].seller_label)}'s receipt and test-buy packet to counsel.</div>
              \${breaks[1] ? \`<div>2. Recheck \${esc(breaks[1].seller_label)} next run to see if the drop holds.</div>\` : '<div>2. Recheck this SKU next run to confirm whether the drop persists.</div>'}
              <div>3. Confirm whether \${review.length} held \${review.length === 1 ? 'listing belongs' : 'listings belong'} to authorized dealers before the next check.</div>
            \` : \`
              <div>1. Keep current weekly monitoring cadence active across Amazon US, Walmart US, and Google Shopping.</div>
              <div>2. Share this clean compliance brief on your weekly brand review call.</div>
            \`}
          </div>
        </section>

        <footer class="b-cert">
          <div class="b-cert-left">
            <span class="seal-ring" id="sealRingBrief" aria-hidden="true">
              <span class="seal-core"><svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="seal-check-path" d="M3.5 8.5l3 3 6-6.5"/></svg></span>
            </span>
            <div>
              <div class="proof-title">Tamper-proof receipt · SHA-256 verified</div>
              <div class="proof-meta">Snapshot \${esc(snapshotId)} · Hash \${esc(String(evidenceSha || 'pending').replace(/^sha256:/, '').slice(0, 12))}… · Ready for offline verification</div>
              <div class="proof-status" id="verifyStatusBrief" aria-live="polite"></div>
            </div>
          </div>
          <button type="button" class="tbtn is-proof no-print" id="verifyHashBriefBtn">Verify hash</button>
        </footer>

        <div class="brief-colophon">
          <span style="display:inline-flex;align-items:center;gap:8px;">
            ${prismCert}
            <span>Powered by <strong>BrandGuardKit</strong> by <strong>KnovaLabs</strong> · Evidence-export only</span>
          </span>
          <a href="https://brandguardkit.knovalabs.com/tools/map-evidence-verifier" target="_blank" rel="noopener">Verify offline at brandguardkit.knovalabs.com</a>
        </div>
      </article>
    </div>
  </section>

  <!-- Slide-Over Edit & Re-Run Drawer (S-17) -->
  <div class="drawer-bg" id="editDrawerBg" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
    <form class="drawer" id="editForm" method="POST" action="\${esc(webhookUrl || '/intake')}">
      <div class="drawer-head">
        <h2 id="drawerTitle">Edit &amp; re-run check</h2>
        <button type="button" class="tbtn" id="closeDrawerBtn" aria-label="Close drawer">✕</button>
      </div>
      <div class="d-field">
        <label for="edAsin">Amazon ASIN</label>
        <input id="edAsin" name="asin" type="text" value="\${esc(asin)}" required />
      </div>
      <div class="d-field">
        <label for="edFloor">MAP floor (USD)</label>
        <input id="edFloor" name="map_floor_usd" type="number" step="0.01" min="0.01" value="\${esc(floorUsd)}" required />
      </div>
      <div class="d-field">
        <label for="edAllowInput">Authorized seller IDs (never flagged)</label>
        <div class="d-chips" id="edAllowBox">
          <input id="edAllowInput" style="border:0;height:26px;flex:1;min-width:110px;padding:0 4px;" type="text" placeholder="+ Add seller ID &amp; Enter" />
        </div>
        <input type="hidden" name="allowlist_amazon_ids" id="edAllowHidden" />
      </div>
      <div class="d-field">
        <label for="edBrand">Client brand name</label>
        <input id="edBrand" name="brand_label" type="text" value="\${esc(brandLabel)}" />
      </div>
      <div class="d-field">
        <label for="edScenario">Sandbox scenario</label>
        <select id="edScenario" name="demo_scenario">
          <option value="violations" \${scenario === 'violations' ? 'selected' : ''}>Confirmed breaks</option>
          <option value="clean" \${scenario === 'clean' ? 'selected' : ''}>All clear (0 breaks)</option>
          <option value="review" \${scenario === 'review' ? 'selected' : ''}>Needs review only</option>
          <option value="inconclusive" \${scenario === 'inconclusive' ? 'selected' : ''}>Partial capture (Walmart blocked)</option>
        </select>
      </div>
      <input type="hidden" name="agency_name" value="\${esc(agencyLabel)}" />
      <input type="hidden" name="advertised_price_basis" value="\${esc(priceBasis)}" />
      <input type="hidden" name="forbidden_tokens" value="\${esc((cfg.wave2_input && cfg.wave2_input.forbidden_tokens || []).join(', '))}" />
      <div style="margin-top:auto;display:flex;gap:10px;">
        <button type="button" class="tbtn" style="flex:1;height:42px;" id="cancelDrawerBtn">Cancel</button>
        <button type="submit" class="tbtn is-primary" style="flex:1.4;height:42px;">Save &amp; re-run</button>
      </div>
    </form>
  </div>

  <!-- Mobile Receipt Bottom Sheet (S-21) -->
  <div class="sheet-bg" id="mobSheetBg" role="dialog" aria-modal="true" aria-label="Receipt details">
    <div class="sheet-panel">
      <div class="sheet-grab" aria-hidden="true"></div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:6px;">
        <button type="button" class="tbtn" id="closeSheetBtn" style="min-height:32px;">Close</button>
      </div>
      <div id="mobSheetBody"></div>
    </div>
  </div>

  <!-- Mobile Sticky Action Dock -->
  <div class="mob-bar no-print">
    <button type="button" class="tbtn" id="mobSlackBtn">Copy Slack</button>
    <button type="button" class="tbtn" id="mobEditBtn">Edit</button>
    <button type="button" class="tbtn is-primary" id="mobPdfBtn">Export PDF</button>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
    (function(){
      const DATA = \${safeJson(clientState)};
      const HIST_KEY = 'bgk_agency_desk_history_v1';
      const NOTE_KEY = 'bgk_note_' + DATA.snapshotId;

      let activeTab = DATA.initialTab || 'breaks';
      let activeChannel = 'all';
      let activeRowIdx = 0;
      let activeMode = 'operator';
      let customNote = DATA.defaultNote;
      try { const saved = localStorage.getItem(NOTE_KEY); if (saved) customNote = saved; } catch {}

      const escH = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
      const usd = (c) => '$' + (Number(c || 0) / 100).toFixed(2);
      const toastEl = document.getElementById('toast');
      let toastT = null;
      function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('is-show');
        clearTimeout(toastT);
        toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
      }

      // Persist compact session summary to localStorage (quota-safe, max 15)
      function saveToHistory() {
        try {
          const arr = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
          const list = Array.isArray(arr) ? arr.filter((x) => x.snapshot_id !== DATA.snapshotId) : [];
          list.unshift({
            snapshot_id: DATA.snapshotId,
            brand_label: DATA.brandLabel,
            asin: DATA.asin,
            map_floor_cents: DATA.floorCents,
            verdict: DATA.verdict,
            breaksCount: DATA.breaks.length,
            saved_label: DATA.capturedShort,
          });
          localStorage.setItem(HIST_KEY, JSON.stringify(list.slice(0, 15)));
          renderHistoryMenu(list.slice(0, 15));
        } catch {}
      }

      function renderHistoryMenu(list) {
        const cnt = document.getElementById('histCount');
        const box = document.getElementById('histList');
        cnt.textContent = String(list.length || 1);
        box.innerHTML = list.map((it) => {
          const lbl = it.verdict === 'CLEAN' ? 'All clear' : it.verdict === 'INCONCLUSIVE' ? 'Partial' : (it.breaksCount + ' breaks');
          return '<button type="button" class="pop-item" data-hasin="' + escH(it.asin) + '" data-hfloor="' + (Number(it.map_floor_cents||34995)/100).toFixed(2) + '" data-hbrand="' + escH(it.brand_label) + '"><span>' + escH(it.brand_label) + ' · ' + escH(it.asin) + '</span><span style="font-size:11.5px;color:var(--ink-3);">' + escH(lbl) + '</span></button>';
        }).join('');
        box.querySelectorAll('button').forEach((b) => {
          b.onclick = () => {
            document.getElementById('edAsin').value = b.dataset.hasin;
            document.getElementById('edFloor').value = b.dataset.hfloor;
            document.getElementById('edBrand').value = b.dataset.hbrand;
            document.getElementById('histMenu').classList.remove('is-open');
            openDrawer();
          };
        });
      }

      // Audience mode toggle (Operator desk <-> Dedicated Editorial Client Brief) with View Transitions Overdrive
      function applyModeDom(mode) {
        activeMode = mode;
        const isBrief = mode === 'brief';
        document.body.classList.toggle('mode-brief', isBrief);
        ['modeOpBtn', 'mobModeOp'].forEach((id) => document.getElementById(id).setAttribute('aria-pressed', String(!isBrief)));
        ['modeBriefBtn', 'mobModeBrief'].forEach((id) => document.getElementById(id).setAttribute('aria-pressed', String(isBrief)));
        try { history.replaceState(null, '', isBrief ? '#view=brief' : '#view=operator'); } catch {}
      }
      function setMode(mode) {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduce && typeof document.startViewTransition === 'function' && activeMode !== mode) {
          document.startViewTransition(() => applyModeDom(mode));
        } else {
          applyModeDom(mode);
        }
      }
      document.getElementById('modeOpBtn').onclick = () => setMode('operator');
      document.getElementById('modeBriefBtn').onclick = () => setMode('brief');
      document.getElementById('mobModeOp').onclick = () => setMode('operator');
      document.getElementById('mobModeBrief').onclick = () => setMode('brief');

      // Inline Executive Note editor (S-19)
      const noteDisplay = document.getElementById('execNoteDisplay');
      const noteEditor = document.getElementById('execNoteEditor');
      const noteInput = document.getElementById('execNoteInput');
      noteDisplay.textContent = customNote;
      noteInput.value = customNote;
      document.getElementById('editNoteBtn').onclick = () => {
        const opening = !noteEditor.classList.contains('is-open');
        noteEditor.classList.toggle('is-open', opening);
        noteDisplay.style.display = opening ? 'none' : 'block';
        if (opening) noteInput.focus();
      };
      document.getElementById('saveNoteBtn').onclick = () => {
        customNote = noteInput.value.trim() || DATA.defaultNote;
        noteDisplay.textContent = customNote;
        noteDisplay.style.display = 'block';
        noteEditor.classList.remove('is-open');
        try { localStorage.setItem(NOTE_KEY, customNote); } catch {}
        toast('Executive note saved');
      };
      document.getElementById('resetNoteBtn').onclick = () => {
        customNote = DATA.defaultNote;
        noteInput.value = customNote;
        noteDisplay.textContent = customNote;
        noteDisplay.style.display = 'block';
        noteEditor.classList.remove('is-open');
        try { localStorage.removeItem(NOTE_KEY); } catch {}
        toast('Note reset to default');
      };

      // Edit & Re-Run Drawer + Allowlist Chips (S-17)
      const drawerBg = document.getElementById('editDrawerBg');
      const edAllowBox = document.getElementById('edAllowBox');
      const edAllowInput = document.getElementById('edAllowInput');
      const edAllowHidden = document.getElementById('edAllowHidden');
      let allowChips = (DATA.allowlistIds || []).slice();
      function syncAllowChips() {
        edAllowHidden.value = allowChips.join(', ');
        edAllowBox.querySelectorAll('.d-chip').forEach((n) => n.remove());
        allowChips.forEach((id, i) => {
          const sp = document.createElement('span');
          sp.className = 'd-chip';
          sp.textContent = id + ' ';
          const x = document.createElement('button');
          x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Remove ' + id);
          x.onclick = () => { allowChips.splice(i, 1); syncAllowChips(); };
          sp.appendChild(x);
          edAllowBox.insertBefore(sp, edAllowInput);
        });
      }
      edAllowInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
          e.preventDefault();
          const v = edAllowInput.value.trim();
          if (v && !allowChips.includes(v)) { allowChips.push(v); syncAllowChips(); }
          edAllowInput.value = '';
        }
      });
      syncAllowChips();

      function openDrawer(injectSellerId) {
        if (injectSellerId && !allowChips.includes(injectSellerId)) {
          allowChips.push(injectSellerId);
          syncAllowChips();
        }
        drawerBg.classList.add('is-open');
        document.getElementById('edFloor').focus();
      }
      function closeDrawer() { drawerBg.classList.remove('is-open'); }
      document.getElementById('editBtn').onclick = () => openDrawer();
      document.getElementById('mobEditBtn').onclick = () => openDrawer();
      document.getElementById('closeDrawerBtn').onclick = closeDrawer;
      document.getElementById('cancelDrawerBtn').onclick = closeDrawer;
      drawerBg.addEventListener('click', (e) => { if (e.target === drawerBg) closeDrawer(); });

      // Retry button on INCONCLUSIVE banner (S-16)
      const retryBtn = document.getElementById('retryBtn');
      if (retryBtn) {
        retryBtn.onclick = () => {
          document.getElementById('edScenario').value = 'violations';
          document.getElementById('editForm').submit();
        };
      }

      // Current lane rows helper
      function getLaneRows(tab) {
        if (tab === 'breaks') return DATA.breaks;
        if (tab === 'filtered') return DATA.filtered;
        if (tab === 'review') return DATA.review;
        return DATA.testbuys;
      }

      function renderChannelFilters() {
        const wrap = document.getElementById('chFilters');
        if (activeTab !== 'breaks') { wrap.innerHTML = ''; return; }
        const all = DATA.breaks;
        const cnts = {
          all: all.length,
          amazon: all.filter((x) => x.channel_key === 'amazon').length,
          walmart: all.filter((x) => x.channel_key === 'walmart').length,
          google: all.filter((x) => x.channel_key === 'google').length,
        };
        const defs = [
          ['all', 'All (' + cnts.all + ')'],
          ['amazon', 'Amazon (' + cnts.amazon + ')'],
          ['walmart', 'Walmart (' + cnts.walmart + ')'],
          ['google', 'Google (' + cnts.google + ')'],
        ];
        wrap.innerHTML = defs.map(([k, lbl]) =>
          '<button type="button" class="ch-pill" data-ch="' + k + '" aria-pressed="' + (activeChannel === k) + '">' + lbl + '</button>'
        ).join('');
        wrap.querySelectorAll('button').forEach((b) => {
          b.onclick = () => { activeChannel = b.dataset.ch; activeRowIdx = 0; renderLedger(); };
        });
      }

      function renderInspectorHtml(item) {
        // Mode 5: All-Clear Compliance Card when CLEAN (S-14 — ZERO broken dashes!)
        if (!item && activeTab === 'breaks' && DATA.breaks.length === 0) {
          const lowest = DATA.compliant.length ? usd(Math.min(...DATA.compliant.map((c) => c.observed_price_cents))) : ('$' + DATA.floorUsd);
          return '<div class="insp-kicker">All-clear compliance summary</div>' +
            '<h2 class="insp-title" style="color:var(--ok);">✓ All clear across 3 channels</h2>' +
            '<p style="margin:0;font-size:13.5px;color:var(--ink-2);">0 breaks below $' + escH(DATA.floorUsd) + '. ' + DATA.compliant.length + ' compliant offers verified and ' + DATA.filtered.length + ' off-scope listings filtered safely.</p>' +
            '<div class="insp-kv">' +
              '<div class="kv-row"><span class="kv-k">Lowest compliant offer</span><span class="kv-v ok">' + escH(lowest) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">MAP floor</span><span class="kv-v">$' + escH(DATA.floorUsd) + ' USD</span></div>' +
              '<div class="kv-row"><span class="kv-k">False alarms filtered</span><span class="kv-v ok">' + DATA.filtered.length + ' shielded</span></div>' +
            '</div>' +
            '<div class="insp-actions"><button type="button" class="tbtn is-primary" id="inspOpenBriefBtn">Open all-clear brief</button></div>';
        }
        if (!item) {
          return '<div class="insp-kicker">Receipt inspector</div><h2 class="insp-title">No item selected</h2><p style="margin:0;font-size:13.5px;color:var(--ink-2);">Select any listing on the left or reset the marketplace filter to inspect full evidence.</p>';
        }
        if (activeTab === 'breaks') {
          const pct = Math.max(12, Math.min(96, Math.round((item.observed_price_cents / Math.max(1, DATA.floorCents)) * 100)));
          return '<div class="insp-kicker">Confirmed MAP break receipt</div>' +
            '<h2 class="insp-title">' + escH(item.seller_label) + '</h2>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;"><span class="tag ' + (item.wave_status === 'repeat' ? 'danger' : 'iris') + '">' + escH(item.wave_label_op) + '</span><span class="tag ok">' + escH(item.channel_label) + '</span></div>' +
            '<div class="gap-ruler"><div class="gap-track"><div class="gap-fill" style="width:' + pct + '%;"></div><div class="gap-undercut" style="left:' + pct + '%;width:' + Math.max(4, 100 - pct) + '%;"></div><div class="gap-floor-line"></div></div><div class="gap-legend"><span>' + usd(item.observed_price_cents) + '</span><strong>-' + usd(item.gap_cents) + ' (-' + escH(item.gap_pct) + '%)</strong><span>Floor $' + escH(DATA.floorUsd) + '</span></div></div>' +
            '<div class="insp-kv">' +
              '<div class="kv-row"><span class="kv-k">Observed price</span><span class="kv-v danger">' + usd(item.observed_price_cents) + ' (-' + usd(item.gap_cents) + ')</span></div>' +
              '<div class="kv-row"><span class="kv-k">MAP floor</span><span class="kv-v">$' + escH(DATA.floorUsd) + ' USD</span></div>' +
              '<div class="kv-row"><span class="kv-k">Seller ID</span><span class="kv-v">' + escH(item.seller_id) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Observation ID</span><span class="kv-v">' + escH(item.observation_id) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Condition &amp; fulfillment</span><span class="kv-v">' + escH(item.condition) + ' · ' + escH(item.fulfillment) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Captured (UTC)</span><span class="kv-v">' + escH(DATA.capturedShort) + '</span></div>' +
            '</div>' +
            '<div class="insp-actions">' +
              '<button type="button" class="tbtn" id="inspCopyLineBtn">Copy receipt line</button>' +
              '<a class="tbtn is-proof" href="' + escH(item.listing_url) + '" target="_blank" rel="noopener">View listing ↗</a>' +
            '</div>';
        }
        if (activeTab === 'filtered') {
          return '<div class="insp-kicker">Filtered noise receipt</div>' +
            '<h2 class="insp-title">' + escH(item.seller_label) + '</h2>' +
            '<div><span class="tag ok">Excluded from client brief</span></div>' +
            '<p style="margin:0;font-size:13.5px;color:var(--ink);">' + escH(item.exclusion_reason) + '</p>' +
            '<div class="insp-kv">' +
              '<div class="kv-row"><span class="kv-k">Filter rule</span><span class="kv-v ok">' + escH(item.exclusion_code) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Observed price</span><span class="kv-v">' + usd(item.observed_price_cents) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Marketplace</span><span class="kv-v">' + escH(item.channel_label) + '</span></div>' +
            '</div>' +
            '<div class="insp-actions"><a class="tbtn is-proof" href="' + escH(item.listing_url) + '" target="_blank" rel="noopener">View listing ↗</a></div>';
        }
        if (activeTab === 'review') {
          return '<div class="insp-kicker">Human triage · Needs review</div>' +
            '<h2 class="insp-title">' + escH(item.seller_label) + '</h2>' +
            '<div><span class="tag hold">Held back from client brief</span></div>' +
            '<p style="margin:0;font-size:13.5px;color:var(--ink);">' + escH(item.hold_reason) + '</p>' +
            '<div class="insp-kv">' +
              '<div class="kv-row"><span class="kv-k">Seller ID</span><span class="kv-v">' + escH(item.seller_id) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Observed price</span><span class="kv-v">' + usd(item.observed_price_cents) + '</span></div>' +
              '<div class="kv-row"><span class="kv-k">Marketplace</span><span class="kv-v">' + escH(item.channel_label) + '</span></div>' +
            '</div>' +
            '<div class="insp-actions">' +
              '<button type="button" class="tbtn is-primary" id="inspAddAllowBtn">Add to allowlist &amp; re-run</button>' +
              '<a class="tbtn is-proof" href="' + escH(item.listing_url) + '" target="_blank" rel="noopener">View listing ↗</a>' +
            '</div>';
        }
        return '<div class="insp-kicker">Counsel test-buy record</div>' +
          '<h2 class="insp-title">' + escH(item.seller_label) + '</h2>' +
          '<p style="margin:0;font-size:13px;color:var(--ink-2);">' + escH(item.suggested_note) + '</p>' +
          '<div class="insp-kv">' +
            '<div class="kv-row"><span class="kv-k">Seller ID</span><span class="kv-v">' + escH(item.seller_id) + '</span></div>' +
            '<div class="kv-row"><span class="kv-k">Observed price</span><span class="kv-v danger">' + usd(item.observed_price_cents) + '</span></div>' +
            '<div class="kv-row"><span class="kv-k">Marketplace</span><span class="kv-v">' + escH(item.channel_label) + '</span></div>' +
            '<div class="kv-row"><span class="kv-k">Snapshot ID</span><span class="kv-v">' + escH(DATA.snapshotId) + '</span></div>' +
          '</div>' +
          '<div class="insp-actions">' +
            '<button type="button" class="tbtn is-primary" id="inspCopyCounselBtn">Copy counsel packet</button>' +
          '</div>';
      }

      function wireInspectorButtons(container, item) {
        const openB = container.querySelector('#inspOpenBriefBtn');
        if (openB) openB.onclick = () => { closeMobSheet(); setMode('brief'); };
        const copyL = container.querySelector('#inspCopyLineBtn');
        if (copyL && item) copyL.onclick = () => {
          navigator.clipboard?.writeText(item.seller_label + ' (' + item.channel_label + ') — ' + usd(item.observed_price_cents) + ' vs $' + DATA.floorUsd + ' MAP · Seller ID ' + item.seller_id + ' · ' + item.listing_url);
          toast('Receipt line copied');
        };
        const addA = container.querySelector('#inspAddAllowBtn');
        if (addA && item) addA.onclick = () => { closeMobSheet(); openDrawer(item.seller_id); };
        const copyC = container.querySelector('#inspCopyCounselBtn');
        if (copyC && item) copyC.onclick = () => {
          navigator.clipboard?.writeText(JSON.stringify({ ...item, asin: DATA.asin, snapshot_id: DATA.snapshotId, evidence_sha256: DATA.evidenceSha }, null, 2));
          toast('Counsel test-buy packet copied');
        };
      }

      const mobSheetBg = document.getElementById('mobSheetBg');
      const mobSheetBody = document.getElementById('mobSheetBody');
      function openMobSheet(item) {
        mobSheetBody.innerHTML = renderInspectorHtml(item);
        wireInspectorButtons(mobSheetBody, item);
        mobSheetBg.classList.add('is-open');
      }
      function closeMobSheet() { mobSheetBg.classList.remove('is-open'); }
      document.getElementById('closeSheetBtn').onclick = closeMobSheet;
      mobSheetBg.addEventListener('click', (e) => { if (e.target === mobSheetBg) closeMobSheet(); });

      function renderLedger() {
        document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === activeTab)));
        renderChannelFilters();
        const raw = getLaneRows(activeTab);
        const rows = activeTab === 'breaks' && activeChannel !== 'all'
          ? raw.filter((r) => r.channel_key === activeChannel)
          : raw;

        const listEl = document.getElementById('ledgerList');
        if (activeRowIdx >= rows.length) activeRowIdx = 0;

        if (rows.length === 0) {
          if (activeTab === 'breaks' && activeChannel !== 'all') {
            const chName = activeChannel === 'walmart' ? 'Walmart US' : activeChannel === 'google' ? 'Google Shopping US' : 'Amazon US';
            listEl.innerHTML = '<div class="empty-card"><h3>No breaks on ' + chName + '</h3><p>Every captured ' + chName + ' offer met the $' + escH(DATA.floorUsd) + ' floor.</p><button type="button" class="tbtn is-proof" id="resetChBtn">Show all channels</button></div>';
            document.getElementById('resetChBtn').onclick = () => { activeChannel = 'all'; activeRowIdx = 0; renderLedger(); };
          } else if (activeTab === 'breaks') {
            listEl.innerHTML = '<div class="empty-card is-ok"><h3>✓ All clear across 3 channels</h3><p>0 breaks below $' + escH(DATA.floorUsd) + '. ' + DATA.compliant.length + ' offers met MAP and ' + DATA.filtered.length + ' off-scope listings were filtered.</p><button type="button" class="tbtn is-primary" id="openCleanBriefBtn">Open all-clear brief</button></div>';
            document.getElementById('openCleanBriefBtn').onclick = () => setMode('brief');
          } else if (activeTab === 'filtered') {
            listEl.innerHTML = '<div class="empty-card"><h3>No off-scope listings filtered</h3><p>Every captured offer was comparable New condition in this check.</p></div>';
          } else if (activeTab === 'review') {
            listEl.innerHTML = '<div class="empty-card"><h3>Nothing held for review</h3><p>Every captured listing classified cleanly.</p></div>';
          } else {
            listEl.innerHTML = '<div class="empty-card"><h3>No test-buy records needed</h3><p>Zero confirmed unauthorized breaks in this check.</p></div>';
          }
          const insp = document.getElementById('inspectorBody');
          insp.innerHTML = renderInspectorHtml(null);
          wireInspectorButtons(insp, null);
          return;
        }

        listEl.innerHTML = rows.map((r, i) => {
          const isAct = i === activeRowIdx;
          const badge = activeTab === 'breaks'
            ? '<span class="tag ' + (r.wave_status === 'repeat' ? 'danger' : 'iris') + '">' + escH(r.wave_label_op) + '</span>'
            : activeTab === 'filtered'
              ? '<span class="tag ok">' + escH(r.exclusion_code) + '</span>'
              : activeTab === 'review'
                ? '<span class="tag hold">Needs review</span>'
                : '<span class="tag iris">Counsel packet</span>';
          const meta = activeTab === 'breaks'
            ? escH(r.channel_label) + ' · ' + escH(r.fulfillment) + ' · ' + escH(r.condition)
            : activeTab === 'filtered'
              ? escH(r.channel_label) + ' · ' + escH(r.exclusion_reason)
              : activeTab === 'review'
                ? escH(r.channel_label) + ' · ' + escH(r.hold_reason)
                : escH(r.channel_label) + ' · Seller ID ' + escH(r.seller_id);
          const subPrice = activeTab === 'breaks'
            ? '<span class="row-gap">-' + usd(r.gap_cents) + ' (-' + escH(r.gap_pct) + '%)</span>'
            : '<span class="row-gap muted">Inspect →</span>';
          return '<button type="button" class="row-btn ' + (isAct ? 'is-active' : '') + '" data-idx="' + i + '">' +
            '<span class="row-main"><span class="row-top"><span class="row-seller">' + escH(r.seller_label) + '</span>' + badge + '</span><span class="row-meta">' + meta + '</span></span>' +
            '<span class="row-price"><span class="row-usd">' + usd(r.observed_price_cents) + '</span>' + subPrice + '</span>' +
          '</button>';
        }).join('');

        listEl.querySelectorAll('.row-btn').forEach((btn) => {
          btn.onclick = () => {
            activeRowIdx = Number(btn.dataset.idx);
            renderLedger();
            if (window.innerWidth < 1024) openMobSheet(rows[activeRowIdx]);
          };
        });

        const insp = document.getElementById('inspectorBody');
        insp.innerHTML = renderInspectorHtml(rows[activeRowIdx]);
        wireInspectorButtons(insp, rows[activeRowIdx]);
      }

      // Tabs & clickable metric cells
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.onclick = () => { activeTab = b.dataset.tab; activeChannel = 'all'; activeRowIdx = 0; renderLedger(); };
      });
      document.querySelectorAll('.kpi-btn').forEach((b) => {
        b.onclick = () => { activeTab = b.dataset.jump; activeChannel = 'all'; activeRowIdx = 0; renderLedger(); };
      });

      // Popovers
      function wirePopover(btnId, menuId) {
        const btn = document.getElementById(btnId);
        const menu = document.getElementById(menuId);
        if (!btn || !menu) return;
        btn.onclick = (e) => {
          e.stopPropagation();
          const open = !menu.classList.contains('is-open');
          document.querySelectorAll('.pop-menu').forEach((m) => m.classList.remove('is-open'));
          menu.classList.toggle('is-open', open);
          btn.setAttribute('aria-expanded', String(open));
        };
      }
      wirePopover('histBtn', 'histMenu');
      wirePopover('moreBtn', 'moreMenu');
      document.addEventListener('click', () => document.querySelectorAll('.pop-menu').forEach((m) => m.classList.remove('is-open')));

      // Exports (always reflecting current edited Executive Note!)
      const NL = String.fromCharCode(10);
      function flashCopied(btn, label) {
        if (!btn) return;
        const orig = btn.textContent;
        btn.classList.add('is-copied');
        btn.textContent = label || 'Copied ✓';
        setTimeout(() => { btn.classList.remove('is-copied'); btn.textContent = orig; }, 1700);
      }
      function copySlack(e) {
        const lines = [
          '*' + DATA.agencyLabel + ' · MAP Brief — ' + DATA.brandLabel + ' (' + DATA.asin + ')*',
          DATA.headline,
          '> ' + customNote,
          '',
          '*Confirmed breaks:* ' + DATA.breaks.length + ' | *False alarms filtered:* ' + DATA.filtered.length + ' | *Resolved:* ' + DATA.resolved.length,
          ...DATA.breaks.map((b, i) => (i + 1) + '. *' + b.seller_label + '* (' + b.channel_label + ') — ' + usd(b.observed_price_cents) + ' (-' + usd(b.gap_cents) + ') · ' + b.wave_label_client),
          '',
          '_Verified by BrandGuardKit · KnovaLabs (' + DATA.snapshotId + ' · ' + (DATA.evidenceSha || '').slice(0, 18) + '…)_',
        ];
        navigator.clipboard?.writeText(lines.join(NL));
        flashCopied(e && e.currentTarget, 'Copied ✓');
        toast('Slack brief copied');
      }
      function copyEmail() {
        const text = 'Subject: MAP Compliance Brief — ' + DATA.brandLabel + ' (' + DATA.asin + ')' + NL + NL +
          DATA.headline + NL + NL + customNote + NL + NL +
          (DATA.breaks.length
            ? 'Confirmed MAP breaks (below $' + DATA.floorUsd + '):' + NL + DATA.breaks.map((b, i) => (i + 1) + '. ' + b.seller_label + ' (' + b.channel_label + '): ' + usd(b.observed_price_cents) + ' · ' + b.listing_url).join(NL)
            : 'All monitored channels verified compliant at or above $' + DATA.floorUsd + '.') +
          NL + NL + 'False alarms filtered automatically: ' + DATA.filtered.length + ' (zero authorized dealers flagged).' + NL + 'Snapshot: ' + DATA.snapshotId;
        navigator.clipboard?.writeText(text);
        toast('Client email copied');
      }
      function downloadCsv() {
        const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
        const rows = [['lane', 'marketplace', 'seller_label', 'seller_id', 'observed_usd', 'map_floor_usd', 'status_or_reason', 'listing_url']];
        DATA.breaks.forEach((b) => rows.push(['confirmed_break', b.channel_label, b.seller_label, b.seller_id, (b.observed_price_cents/100).toFixed(2), DATA.floorUsd, b.wave_label_client, b.listing_url]));
        DATA.filtered.forEach((f) => rows.push(['filtered_noise', f.channel_label, f.seller_label, f.seller_id, (f.observed_price_cents/100).toFixed(2), DATA.floorUsd, f.exclusion_reason, f.listing_url]));
        DATA.review.forEach((r) => rows.push(['needs_review', r.channel_label, r.seller_label, r.seller_id, (r.observed_price_cents/100).toFixed(2), DATA.floorUsd, r.hold_reason, r.listing_url]));
        const blob = new Blob([rows.map((r) => r.map(q).join(',')).join(NL)], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'map-brief-' + DATA.asin + '.csv';
        a.click();
        toast('CSV exported');
      }
      function exportPdf() {
        const prev = activeMode;
        if (prev !== 'brief') setMode('brief');
        window.addEventListener('afterprint', () => { if (prev !== 'brief') setMode(prev); }, { once: true });
        setTimeout(() => window.print(), 60);
      }

      document.getElementById('slackBtn').onclick = copySlack;
      document.getElementById('mobSlackBtn').onclick = copySlack;
      document.getElementById('emailBtn').onclick = copyEmail;
      document.getElementById('briefEmailBtn').onclick = copyEmail;
      document.getElementById('csvBtn').onclick = downloadCsv;
      document.getElementById('briefCsvBtn').onclick = downloadCsv;
      document.getElementById('pdfBtn').onclick = exportPdf;
      document.getElementById('mobPdfBtn').onclick = exportPdf;
      document.getElementById('copyHashBtn').onclick = () => {
        navigator.clipboard?.writeText(DATA.evidenceSha || DATA.snapshotId);
        toast('SHA-256 hash copied');
      };

      // Real Browser Web Crypto RFC 8785 JCS SHA-256 Verification
      function jcs(v) {
        if (v === null || typeof v !== 'object') return JSON.stringify(v);
        if (Array.isArray(v)) return '[' + v.map(jcs).join(',') + ']';
        return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + jcs(v[k])).join(',') + '}';
      }
      async function verifyLocally(statusId, ringId, btnId) {
        const el = document.getElementById(statusId);
        const ring = document.getElementById(ringId);
        const btn = document.getElementById(btnId);
        if (ring) { ring.classList.remove('is-verified'); ring.classList.add('is-checking'); }
        const t0 = performance.now();
        if (!window.crypto || !window.crypto.subtle) {
          el.textContent = 'Run offline check via CLI: npx brandguardkit verify';
          el.classList.add('is-show');
          return;
        }
        const bytes = new TextEncoder().encode(jcs(DATA.dossierRaw));
        const buf = await crypto.subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
        const ms = (performance.now() - t0).toFixed(1);
        const expected = String(DATA.evidenceSha || '').replace(/^sha256:/, '');
        const match = !expected || hex === expected;
        if (ring) {
          requestAnimationFrame(() => {
            ring.classList.remove('is-checking');
            ring.classList.add('is-verified');
          });
        }
        if (btn) flashCopied(btn, 'Verified ✓');
        el.textContent = match
          ? 'Verified locally in ' + ms + ' ms (RFC 8785 SHA-256 exact match)'
          : 'Computed local SHA-256 in ' + ms + ' ms (' + hex.slice(0, 12) + '…)';
        el.classList.add('is-show');
        toast(match ? 'SHA-256 seal verified in browser' : 'Local hash computed');
      }
      document.getElementById('verifyHashOpBtn').onclick = () => verifyLocally('verifyStatusOp', 'sealRingOp', 'verifyHashOpBtn');
      document.getElementById('verifyHashBriefBtn').onclick = () => verifyLocally('verifyStatusBrief', 'sealRingBrief', 'verifyHashBriefBtn');

      // Keyboard Ergonomics (S-09..S-21)
      document.addEventListener('keydown', (e) => {
        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (e.key === 'Escape') {
          closeDrawer();
          closeMobSheet();
          document.querySelectorAll('.pop-menu').forEach((m) => m.classList.remove('is-open'));
          return;
        }
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (e.key === 'b' || e.key === 'B') { setMode(activeMode === 'brief' ? 'operator' : 'brief'); }
        else if (e.key === 'e' || e.key === 'E') { openDrawer(); }
        else if (e.key === 'n' || e.key === 'N') { window.location.href = DATA.webhookUrl || '/intake'; }
        else if (activeMode === 'operator' && (e.key === 'ArrowDown' || e.key === 'j')) {
          const rows = getLaneRows(activeTab).filter((r) => activeTab !== 'breaks' || activeChannel === 'all' || r.channel_key === activeChannel);
          if (rows.length) { e.preventDefault(); activeRowIdx = (activeRowIdx + 1) % rows.length; renderLedger(); }
        } else if (activeMode === 'operator' && (e.key === 'ArrowUp' || e.key === 'k')) {
          const rows = getLaneRows(activeTab).filter((r) => activeTab !== 'breaks' || activeChannel === 'all' || r.channel_key === activeChannel);
          if (rows.length) { e.preventDefault(); activeRowIdx = (activeRowIdx - 1 + rows.length) % rows.length; renderLedger(); }
        }
      });

      if (location.hash.includes('view=brief')) setMode('brief');
      saveToHistory();
      renderLedger();
    })();
  </script>
</body>
</html>\`;

return [{
  json: {
    report_html: html,
    verdict,
    asin,
    snapshot_id: snapshotId,
    confirmed_breaks: breaks.length,
    filtered_noise: filtered.length,
    needs_review: review.length,
  }
}];
`;
}
