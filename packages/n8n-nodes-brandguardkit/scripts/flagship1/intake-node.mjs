import { FLAGSHIP1_FONT_LINKS, buildKnovaPrismSvg, buildSharedTokenCss, DEMO_SKU_CATALOG } from "./shared-tokens.mjs";

/**
 * Generates the exact n8n Code node JS for Screen 1: Audit Workbench (/intake).
 * Implements PRD states S-01 through S-08 with KnovaLabs OKLCH Editorial Harmonics & Impeccable craft.
 */
export function buildIntakeNodeJs() {
  const tokenCss = buildSharedTokenCss("${accent}");
  const catalogJson = JSON.stringify(DEMO_SKU_CATALOG);
  const prismTop = buildKnovaPrismSvg(28, "kn-in-top");
  const prismFoot = buildKnovaPrismSvg(20, "kn-in-foot");

  return `// Flagship #1 · Screen 1: Agency MAP Audit Workbench (KnovaLabs OKLCH Editorial Harmonics)
// Implements PRD S-01..S-08: Smart URL->ASIN parser, Zero-JSON Allowlist/Promo chips, Recent Audits switcher, 4-stage overlay & error recovery.
const cfg = $('00 · Agency & Brand Config').item.json;
const webhookUrl = ($input.first().json.webhookUrl || '').replace(/\\?.*$/, '');
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const accent = /^#[0-9a-fA-F]{6}$/.test(cfg.agency_accent_hex || '') && cfg.agency_accent_hex.toLowerCase() !== '#3e236e' ? cfg.agency_accent_hex : '#52218A';
const agencyLabel = (cfg.agency_name && cfg.agency_name !== 'Your Agency Brand Protection Desk') ? cfg.agency_name : 'Agency MAP Desk';
const brandDefault = (cfg.brand_id && cfg.brand_id !== 'demo_brand') ? cfg.brand_id : 'Kitchen Studio';
const initAsin = (cfg.asin || 'B0758JHZM3').toUpperCase();
const initFloor = (Number(cfg.map_floor_cents || 34995) / 100).toFixed(2);
const initialLetter = (agencyLabel.trim()[0] || 'A').toUpperCase();
const isDemo = cfg.demo_mode !== false;
const catalogJson = ${JSON.stringify(catalogJson)};

const html = \`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>\${esc(agencyLabel)} · New MAP check</title>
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

    /* Global 58px Top Workspace Chrome Bar */
    .topbar {
      height: 58px; background: var(--desk); border-bottom: 1px solid var(--line);
      padding-inline: 28px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
      position: sticky; top: 0; z-index: 60;
    }
    .nav-left { display: inline-flex; align-items: center; gap: 10px; min-width: 0; font-size: 14px; }
    .brand-link { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); min-width: 0; }
    .mark {
      width: 28px; height: 28px; border-radius: 7px; background: var(--ink); color: var(--sheet);
      font-family: var(--font-display); font-weight: 800; font-size: 13px; display: grid; place-items: center; flex: 0 0 auto;
    }
    .brand-name { font-family: var(--font-display); font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sep { color: var(--ink-3); }
    .crumb-sub { color: var(--ink-2); font-weight: 500; white-space: nowrap; }
    .nav-right { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; }

    /* Recent Audits Switcher Popover (S-02) */
    .hist-wrap { position: relative; }
    .hist-btn {
      display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 5px 12px;
      border-radius: 999px; border: 1px solid var(--line-strong); background: var(--sheet);
      font-family: var(--font-body); font-size: 12.5px; font-weight: 600; color: var(--ink); cursor: pointer;
    }
    .hist-btn[hidden] { display: none; }
    .hist-menu {
      position: absolute; inset-inline-end: 0; top: calc(100% + 8px); width: 320px; max-width: calc(100vw - 24px);
      background: var(--sheet); border: 1px solid var(--line-strong); border-radius: 12px;
      box-shadow: 0 18px 42px -16px rgba(36,23,53,0.22); padding: 8px; z-index: 120; display: none;
      transform-origin: top right; transition: opacity 160ms var(--ease-out), transform 160ms var(--ease-out);
    }
    .hist-menu.is-open { display: block; opacity: 1; transform: scale(1) translateY(0); }
    @starting-style { .hist-menu.is-open { opacity: 0; transform: scale(0.96) translateY(-4px); } }
    .hist-head { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px 8px; border-bottom: 1px solid var(--line-soft); font-size: 11.5px; font-weight: 700; color: var(--ink-3); text-transform: uppercase; letter-spacing: 0.05em; }
    .hist-clear { background: none; border: 0; color: var(--proof); font-size: 12px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
    .hist-list { list-style: none; margin: 6px 0 0; padding: 0; max-height: 280px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
    .hist-item {
      width: 100%; text-align: start; background: transparent; border: 1px solid transparent; border-radius: 8px;
      padding: 8px 10px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-family: var(--font-body); color: var(--ink);
    }
    .hist-item:hover { background: var(--well); border-color: var(--line-soft); }
    .hist-title { font-family: var(--font-display); font-size: 13px; font-weight: 700; display: block; }
    .hist-sub { font-size: 11.5px; color: var(--ink-3); display: block; }
    .hist-tag { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }
    .hist-tag.danger { background: var(--danger-bg); color: var(--danger); }
    .hist-tag.ok { background: var(--ok-bg); color: var(--ok); }
    .hist-tag.hold { background: var(--hold-bg); color: var(--hold); }

    .status-chip {
      display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600;
      color: var(--ink-2); background: var(--sheet); border: 1px solid var(--line); padding: 5px 12px; border-radius: 999px; white-space: nowrap;
    }
    .status-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--ok); }

    /* Centered Architectural Split Workbench */
    .wrap { max-width: 1140px; margin: 28px auto 64px; padding-inline: 24px; }
    .frame {
      background: var(--sheet); border: 1px solid var(--line); border-radius: 16px; overflow: hidden;
      display: grid; grid-template-columns: minmax(0, 1.38fr) minmax(348px, 0.92fr);
      box-shadow: 0 1px 2px rgba(36, 23, 53, 0.04), 0 22px 48px -30px rgba(36, 23, 53, 0.14);
    }
    .left { padding: 34px 36px 36px; background: var(--sheet); }
    h1 {
      margin: 0 0 8px; font-family: var(--font-display); font-size: clamp(23px, 2.7vw, 28px);
      font-weight: 800; letter-spacing: -0.025em; line-height: 1.18; color: var(--ink); text-wrap: balance;
    }
    .lead { margin: 0 0 26px; color: var(--ink-2); font-size: 14.5px; line-height: 1.55; max-width: 54ch; text-wrap: pretty; }

    .sec { margin-bottom: 22px; }
    .sec:last-of-type { margin-bottom: 0; }
    .sec-title { display: block; font-family: var(--font-display); font-size: 12.5px; font-weight: 700; color: var(--ink-3); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px; }

    /* Sample SKU Strip */
    .presets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .preset-btn {
      display: flex; align-items: center; gap: 10px; text-align: start; padding: 10px 11px;
      border: 1px solid var(--line); background: var(--sheet); border-radius: 11px; cursor: pointer;
      transition: transform 140ms var(--ease-out), border-color 140ms ease, background-color 140ms ease;
    }
    .preset-btn:active { transform: scale(0.97); }
    .preset-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .preset-btn.is-active { background: var(--accent-wash); border-color: var(--accent); }
    @media (hover: hover) and (pointer: fine) {
      .preset-btn:hover { border-color: var(--accent-line); background: var(--well); transform: translateY(-1px); }
      .preset-btn.is-active:hover { background: var(--accent-wash); border-color: var(--accent); }
      .btn-run:hover { background: #35224E; transform: translateY(-1px); }
    }
    .p-thumb {
      width: 38px; height: 38px; border-radius: 8px; background: var(--desk); border: 1px solid var(--line);
      object-fit: cover; flex: 0 0 auto;
    }
    .p-copy { min-width: 0; }
    .p-name { display: block; font-family: var(--font-display); font-size: 13px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .p-meta { display: block; font-size: 12px; color: var(--ink-2); font-variant-numeric: tabular-nums; margin-top: 1px; }
    .preset-btn.is-active .p-meta { color: var(--accent); font-weight: 600; }

    /* Form Controls & Inline Validation (S-03, S-05) */
    .grid-2 { display: grid; grid-template-columns: 1.35fr 0.85fr; gap: 14px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .lbl { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--ink); }
    .valid-pill { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: var(--ok); }
    .field-err { font-size: 12.5px; font-weight: 600; color: var(--danger); margin: 0; display: none; }
    .field-err.is-show { display: block; }
    .hint { font-size: 12px; color: var(--ink-3); font-weight: 500; }
    .input-wrap { position: relative; display: flex; align-items: center; }
    .prefix { position: absolute; inset-inline-start: 13px; color: var(--ink-2); font-weight: 600; font-size: 15px; pointer-events: none; }
    input, select {
      width: 100%; height: 44px; padding-inline: 13px; border: 1px solid var(--line-strong); border-radius: 10px;
      font-size: 15px; font-family: var(--font-body); background: var(--sheet); color: var(--ink); font-variant-numeric: tabular-nums;
      transition: border-color 140ms ease, box-shadow 140ms ease;
    }
    input.has-prefix { padding-inline-start: 27px; }
    input:focus, select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(82, 33, 138, 0.14); }
    input[aria-invalid="true"] { border-color: var(--danger); background: var(--danger-bg); }

    /* Zero-JSON Policy, Allowlist & Promo Builder (S-06) */
    details.adv { margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--line-soft); }
    details.adv summary {
      list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between;
      font-size: 13.5px; font-weight: 600; color: var(--ink); padding: 6px 0; user-select: none;
    }
    details.adv summary::-webkit-details-marker { display: none; }
    .adv-count { font-size: 12px; font-weight: 600; color: var(--proof); background: var(--proof-wash); padding: 2px 9px; border-radius: 999px; }
    .adv-body { padding-top: 14px; display: flex; flex-direction: column; gap: 16px; }
    .adv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

    .pill-group { display: flex; flex-wrap: wrap; gap: 8px; }
    .toggle-pill {
      display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 6px 12px;
      border-radius: 999px; border: 1px solid var(--line-strong); background: var(--sheet);
      font-family: var(--font-body); font-size: 13px; font-weight: 600; color: var(--ink-2); cursor: pointer;
    }
    .toggle-pill[aria-pressed="true"] { background: var(--accent-wash); border-color: var(--accent); color: var(--accent); }

    /* Chip Builder (No JSON editing!) */
    .chip-box {
      display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 7px 9px;
      border: 1px solid var(--line-strong); border-radius: 10px; background: var(--sheet); min-height: 44px;
    }
    .chip {
      display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border-radius: 999px;
      background: var(--accent-wash); border: 1px solid var(--accent-line); color: var(--accent); font-size: 12.5px; font-weight: 600;
    }
    .chip button {
      background: none; border: 0; color: var(--accent); cursor: pointer; font-weight: 700; padding: 0 2px; line-height: 1; font-size: 14px;
    }
    .chip-input { border: 0 !important; height: 28px !important; padding: 0 4px !important; flex: 1; min-width: 120px; font-size: 13.5px !important; box-shadow: none !important; background: transparent !important; }

    .promo-box { background: var(--well); border: 1px solid var(--line); border-radius: 11px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
    .promo-toggle { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--ink); cursor: pointer; }
    .promo-toggle input { width: 16px; height: 16px; accent-color: var(--accent); }
    .promo-fields { display: none; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .promo-fields.is-open { display: grid; }

    /* Right Pane: Live Product Preview & Audit Spec */
    .right {
      padding: 30px 28px 32px; background: var(--well); border-inline-start: 1px solid var(--line);
      display: flex; flex-direction: column; gap: 18px;
    }
    .preview-card {
      background: var(--sheet); border: 1px solid var(--line); border-radius: 13px; padding: 15px;
      display: flex; gap: 14px; align-items: center;
    }
    .preview-img {
      width: 72px; height: 72px; border-radius: 10px; background: var(--desk); border: 1px solid var(--line);
      object-fit: cover; flex: 0 0 auto;
    }
    .preview-monogram {
      width: 72px; height: 72px; border-radius: 10px; background: var(--recessed); border: 1px solid var(--line-strong);
      display: none; flex-direction: column; align-items: center; justify-content: center; flex: 0 0 auto;
      font-family: var(--font-display); font-weight: 800; color: var(--ink-2); font-size: 14px;
    }
    .preview-monogram small { font-family: var(--font-body); font-size: 10.5px; font-weight: 600; color: var(--ink-3); }
    .preview-meta { min-width: 0; flex: 1; }
    .preview-kicker { font-family: var(--font-display); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--proof); margin-bottom: 3px; }
    .preview-title { font-family: var(--font-display); font-size: 14.5px; font-weight: 700; color: var(--ink); line-height: 1.3; margin-bottom: 4px; }
    .preview-link { font-size: 12.5px; font-weight: 600; color: var(--proof); text-decoration: none; display: inline-flex; align-items: center; gap: 4px; min-height: 28px; }
    .preview-link:hover { text-decoration: underline; }

    .spec-list { background: var(--sheet); border: 1px solid var(--line); border-radius: 12px; padding: 2px 15px; }
    .spec-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line-soft); font-size: 13px; }
    .spec-row:last-child { border-bottom: 0; }
    .spec-k { color: var(--ink-2); }
    .spec-v { font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; text-align: end; }
    .spec-v.ok { color: var(--ok); }

    .btn-run {
      width: 100%; height: 46px; border: 0; border-radius: 10px; font-family: var(--font-display);
      font-size: 14.5px; font-weight: 700; cursor: pointer; background: var(--ink); color: var(--sheet);
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      transition: transform 140ms var(--ease-out), background-color 140ms ease;
    }
    .btn-run:active { transform: scale(0.97); }
    .btn-run:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
    .btn-run:disabled { opacity: 0.7; cursor: wait; }
    .kbd { font-size: 11.5px; font-weight: 600; padding: 2px 7px; border-radius: 5px; background: #3B2B52; color: var(--sheet); }

    .guard-note { font-size: 12.5px; color: var(--ink-2); line-height: 1.5; margin: 0; }

    .mob-preview-strip, .mob-dock { display: none; }

    /* Calm 4-Stage Execution Overlay + Error Recovery (S-07, S-08) */
    .overlay {
      position: fixed; inset: 0; z-index: 10000; background: rgba(36, 23, 53, 0.44); backdrop-filter: blur(6px);
      display: grid; place-items: center; padding: 20px;
      opacity: 0; pointer-events: none; transition: opacity 180ms var(--ease-out);
    }
    .overlay.is-open { opacity: 1; pointer-events: auto; }
    .modal {
      width: 100%; max-width: 440px; background: var(--sheet); border: 1px solid var(--line); border-radius: 16px; padding: 24px;
      box-shadow: 0 24px 60px -20px rgba(36, 23, 53, 0.36);
      transform: scale(0.97); opacity: 0; transition: transform 200ms var(--ease-out), opacity 180ms var(--ease-out);
    }
    .overlay.is-open .modal { transform: scale(1); opacity: 1; }
    .m-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .spin { width: 20px; height: 20px; border-radius: 999px; border: 2px solid var(--line); border-top-color: var(--accent); animation: spin 0.75s linear infinite; flex: 0 0 auto; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .step { display: flex; align-items: center; gap: 10px; font-size: 13.5px; color: var(--ink-2); padding: 9px 12px; border-radius: 9px; background: var(--well); }
    .step.is-active { background: var(--accent-wash); color: var(--ink); font-weight: 600; }
    .step.is-done { background: var(--ok-bg); color: var(--ok); font-weight: 600; }
    .s-dot { width: 22px; height: 22px; border-radius: 999px; background: var(--recessed); color: var(--ink); font-size: 12px; font-weight: 700; display: grid; place-items: center; flex: 0 0 auto; }
    .step.is-active .s-dot { background: var(--accent); color: var(--sheet); }
    .step.is-done .s-dot { background: var(--ok); color: var(--sheet); }

    .err-panel { display: none; flex-direction: column; gap: 12px; }
    .err-panel.is-show { display: flex; }
    .err-box { background: var(--hold-bg); border: 1px solid var(--hold-line); border-radius: 10px; padding: 14px; color: var(--ink); font-size: 13.5px; }
    .err-box strong { display: block; color: var(--hold); margin-bottom: 4px; font-family: var(--font-display); }
    .err-actions { display: flex; gap: 10px; }
    .btn-sec {
      flex: 1; height: 42px; border-radius: 9px; border: 1px solid var(--line-strong); background: var(--sheet);
      color: var(--ink); font-family: var(--font-display); font-weight: 700; font-size: 13.5px; cursor: pointer;
    }

    @media (max-width: 899px) {
      .topbar { padding-inline: 14px; height: 54px; }
      .crumb-sub, .sep { display: none; }
      .wrap { margin: 14px auto calc(92px + env(safe-area-inset-bottom)); padding-inline: 12px; }
      .frame { grid-template-columns: minmax(0, 1fr); border-radius: 14px; }
      .left { padding: 20px 16px; min-width: 0; overflow: hidden; }
      .right { display: none; }
      .presets { display: flex; overflow-x: auto; gap: 9px; margin-inline: -16px; padding: 2px 16px 4px; scroll-snap-type: x mandatory; scrollbar-width: none; }
      .presets::-webkit-scrollbar { display: none; }
      .preset-btn { flex: 0 0 206px; scroll-snap-align: start; }
      .grid-2, .adv-grid, .promo-fields { grid-template-columns: 1fr; gap: 12px; }
      input, select { height: 48px; font-size: 16px; }
      .mob-preview-strip {
        display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 18px;
        background: var(--well); border: 1px solid var(--line); border-radius: 11px;
      }
      .mob-dock {
        display: flex; position: fixed; inset-inline: 0; bottom: 0; z-index: 70;
        background: var(--sheet); border-top: 1px solid var(--line);
        padding: 12px 14px calc(12px + env(safe-area-inset-bottom));
        box-shadow: 0 -8px 24px rgba(36, 23, 53, 0.08);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#intakeForm">Skip to MAP check form</a>

  <header class="topbar">
    <div class="nav-left">
      <a class="bgk-lockup" href="\${esc(webhookUrl || '/intake')}">
        ${prismTop}
        <span class="bgk-wordmark">
          <span class="bgk-title">BrandGuardKit</span>
          <span class="bgk-byline">by <strong>KnovaLabs</strong></span>
        </span>
      </a>
      <span class="sep" aria-hidden="true">/</span>
      <span class="crumb-sub">\${esc(agencyLabel)}</span>
    </div>
    <div class="nav-right">
      <div class="hist-wrap">
        <button type="button" class="hist-btn" id="histBtn" hidden aria-expanded="false" aria-controls="histMenu">Recent (<span id="histCount">0</span>) <svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>
        <div class="hist-menu" id="histMenu" role="region" aria-label="Recent client checks">
          <div class="hist-head">
            <span>Recent checks (this browser)</span>
            <button type="button" class="hist-clear" id="histClear">Clear</button>
          </div>
          <ul class="hist-list" id="histList"></ul>
        </div>
      </div>
      <span class="status-chip"><span class="status-dot" aria-hidden="true"></span>\${isDemo ? 'Sandbox · $0.00' : 'Live API'}</span>
    </div>
  </header>

  <main class="wrap">
    <form class="frame" id="intakeForm" method="POST" action="\${esc(webhookUrl || '/intake')}" novalidate>
      <div class="left">
        <h1>Run a 3-channel MAP check</h1>
        <p class="lead">Check Amazon US, Walmart US, and Google Shopping together, filter Used returns and authorized dealers, and open a sealed brief for your client.</p>

        <!-- Mobile compact live product strip -->
        <div class="mob-preview-strip" aria-live="polite">
          <img id="mobThumb" class="p-thumb" style="width:48px;height:48px;" src="/assets/sku-blender.png" alt="Selected product" />
          <div class="p-copy" style="flex:1;">
            <span class="p-name" id="mobTitle">Countertop Blender E310, 48 oz</span>
            <span class="p-meta" id="mobMeta">ASIN \${esc(initAsin)} · Floor $\${esc(initFloor)}</span>
          </div>
        </div>

        <div class="sec">
          <span class="sec-title">Sample products</span>
          <div class="presets" role="group" aria-label="Sample products">
            <button type="button" class="preset-btn is-active" data-asin="B0758JHZM3" data-floor="349.95" data-token="E310" data-brand="Kitchen Studio">
              <img class="p-thumb" src="/assets/sku-blender.png" alt="" />
              <span class="p-copy"><span class="p-name">Blender E310</span><span class="p-meta">$349.95 · B0758JHZM3</span></span>
            </button>
            <button type="button" class="preset-btn" data-asin="B00CH9QWOU" data-floor="699.95" data-token="" data-brand="Barista House">
              <img class="p-thumb" src="/assets/sku-espresso.png" alt="" />
              <span class="p-copy"><span class="p-name">Espresso System</span><span class="p-meta">$699.95 · B00CH9QWOU</span></span>
            </button>
            <button type="button" class="preset-btn" data-asin="B073WJMKHN" data-floor="38.00" data-token="" data-brand="Trail Craft">
              <img class="p-thumb" src="/assets/sku-tumbler.png" alt="" />
              <span class="p-copy"><span class="p-name">Travel Tumbler</span><span class="p-meta">$38.00 · B073WJMKHN</span></span>
            </button>
          </div>
        </div>

        <div class="sec">
          <div class="grid-2">
            <div class="field">
              <label class="lbl" for="asinInput">
                <span>Product ASIN or Amazon URL</span>
                <span class="valid-pill" id="asinFeedback" aria-live="polite">✓ Ready</span>
              </label>
              <input id="asinInput" name="asin" type="text" value="\${esc(initAsin)}" autocomplete="off" spellcheck="false" placeholder="B0758JHZM3 or paste amazon.com/dp/..." aria-describedby="asinErr asinHint" />
              <p class="field-err" id="asinErr" role="alert"></p>
              <span class="hint" id="asinHint">Paste any Amazon link to auto-extract its 10-character ASIN.</span>
            </div>

            <div class="field">
              <label class="lbl" for="floorInput"><span>MAP floor (USD)</span></label>
              <div class="input-wrap">
                <span class="prefix" aria-hidden="true">$</span>
                <input id="floorInput" name="map_floor_usd" class="has-prefix" type="number" inputmode="decimal" step="0.01" min="0.01" value="\${esc(initFloor)}" aria-describedby="floorErr" />
              </div>
              <p class="field-err" id="floorErr" role="alert"></p>
            </div>
          </div>
        </div>

        <details class="adv" id="advRules">
          <summary>
            <span>Policy, allowlist &amp; branding rules</span>
            <span class="adv-count" id="rulesCount">4 active</span>
          </summary>
          <div class="adv-body">
            <div class="field">
              <span class="lbl"><span>Marketplaces to check</span></span>
              <div class="pill-group" id="channelGroup" role="group" aria-label="Marketplaces">
                <button type="button" class="toggle-pill" data-ch="amazon_us" aria-pressed="true">✓ Amazon US</button>
                <button type="button" class="toggle-pill" data-ch="walmart_us" aria-pressed="true">✓ Walmart US</button>
                <button type="button" class="toggle-pill" data-ch="google_shopping_us" aria-pressed="true">✓ Google Shopping US</button>
              </div>
              <input type="hidden" name="channels" id="channelsHidden" value="amazon_us,walmart_us,google_shopping_us" />
              <p class="field-err" id="channelsErr" role="alert"></p>
            </div>

            <div class="adv-grid">
              <div class="field">
                <label class="lbl" for="basisSelect"><span>Price basis</span></label>
                <select id="basisSelect" name="advertised_price_basis">
                  <option value="item_price_only" selected>Item price only</option>
                  <option value="item_plus_shipping">Item + shipping</option>
                </select>
              </div>
              <div class="field">
                <label class="lbl" for="scenarioSelect"><span>Preview scenario (Sandbox)</span></label>
                <select id="scenarioSelect" name="demo_scenario">
                  <option value="violations" selected>Confirmed breaks (default)</option>
                  <option value="clean">All clear (0 breaks)</option>
                  <option value="review">Needs review only</option>
                  <option value="inconclusive">Partial capture (Walmart blocked)</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label class="lbl" for="allowChipInput"><span>Authorized seller IDs (never flagged)</span></label>
              <div class="chip-box" id="allowChipBox">
                <input id="allowChipInput" class="chip-input" type="text" placeholder="Type Seller ID &amp; press Enter" />
              </div>
              <input type="hidden" name="allowlist_amazon_ids" id="allowHidden" value="ATVPDKIKX0DER" />
            </div>

            <div class="field">
              <label class="lbl" for="forbidChipInput"><span>Excluded variant words (filtered automatically)</span></label>
              <div class="chip-box" id="forbidChipBox">
                <input id="forbidChipInput" class="chip-input" type="text" placeholder="e.g. 30 oz, Refurbished, 2-Pack" />
              </div>
              <input type="hidden" name="forbidden_tokens" id="forbidHidden" value="30 oz, Refurbished" />
            </div>

            <div class="promo-box">
              <label class="promo-toggle">
                <input type="checkbox" id="promoToggle" name="promo_enabled" value="1" />
                <span>Apply temporary promo window</span>
              </label>
              <div class="promo-fields" id="promoFields">
                <div class="field">
                  <label class="lbl" for="promoFloor"><span>Promo floor ($)</span></label>
                  <input id="promoFloor" name="promo_floor_usd" type="number" step="0.01" placeholder="319.95" />
                </div>
                <div class="field">
                  <label class="lbl" for="promoScope"><span>Applies to</span></label>
                  <select id="promoScope" name="promo_scope">
                    <option value="authorized_only">Authorized dealers</option>
                    <option value="all">All sellers</option>
                  </select>
                </div>
                <div class="field">
                  <label class="lbl" for="promoEnd"><span>Ends on</span></label>
                  <input id="promoEnd" name="promo_end_date" type="date" value="2026-12-31" />
                </div>
              </div>
            </div>

            <div class="adv-grid">
              <div class="field">
                <label class="lbl" for="brandInput"><span>Client brand name</span></label>
                <input id="brandInput" name="brand_label" type="text" value="\${esc(brandDefault)}" />
              </div>
              <div class="field">
                <label class="lbl" for="agencyInput"><span>Agency desk header</span></label>
                <input id="agencyInput" name="agency_name" type="text" value="\${esc(agencyLabel)}" />
              </div>
            </div>

            <div class="field">
              <label class="lbl" for="modelTokenInput"><span>Required model token (optional)</span></label>
              <input id="modelTokenInput" name="model_token" type="text" value="E310" placeholder="e.g. E310" />
            </div>
          </div>
        </details>
      </div>

      <aside class="right" aria-label="Live listing preview and run summary">
        <div class="preview-card">
          <img id="previewImg" class="preview-img" src="/assets/sku-blender.png" alt="Product studio preview" />
          <div id="previewMono" class="preview-monogram" aria-hidden="true"><span>SKU</span><small>Custom</small></div>
          <div class="preview-meta">
            <div class="preview-kicker">Live listing preview</div>
            <div class="preview-title" id="previewTitle">Countertop Blender E310, 48 oz</div>
            <a id="previewLink" class="preview-link" href="https://www.amazon.com/dp/\${esc(initAsin)}" target="_blank" rel="noopener">Open Amazon listing <svg class="ico-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h6v6M12 4L5 11"/></svg></a>
          </div>
        </div>

        <div class="spec-list" aria-label="Check specification">
          <div class="spec-row"><span class="spec-k">Channels</span><span class="spec-v" id="specChannels">Amazon · Walmart · Google</span></div>
          <div class="spec-row"><span class="spec-k">Price basis</span><span class="spec-v" id="specBasis">Item price only</span></div>
          <div class="spec-row"><span class="spec-k">MAP floor</span><span class="spec-v" id="specFloor">$\${esc(initFloor)} USD</span></div>
          <div class="spec-row"><span class="spec-k">Noise filter</span><span class="spec-v ok">Used, variants &amp; allowlist</span></div>
          <div class="spec-row"><span class="spec-k">Run cost</span><span class="spec-v ok">\${isDemo ? '$0.00 (Sandbox)' : '15 credits ($0.15)'}</span></div>
        </div>

        <button type="submit" class="btn-run" id="runBtn">
          <span>Run MAP check</span>
          <span class="kbd" aria-hidden="true">⌘↵</span>
        </button>

        <p class="guard-note">Evidence-export only. BrandGuardKit never sends dealer warning emails, drafts legal letters, or files IP claims.</p>
      </aside>

      <div class="mob-dock">
        <button type="submit" class="btn-run" id="runBtnMob">Run MAP check</button>
      </div>
    </form>

    <footer class="bgk-colophon">
      <a class="bgk-colophon-brand" href="https://brandguardkit.knovalabs.com" target="_blank" rel="noopener">
        ${prismFoot}
        <span>BrandGuardKit by KnovaLabs</span>
      </a>
      <span>Zero-install n8n workflow · RFC 8785 SHA-256 sealed receipts</span>
    </footer>
  </main>

  <!-- 4-Stage Calm Live Execution Overlay + Error Recovery (S-07, S-08) -->
  <div class="overlay" id="runOverlay" role="dialog" aria-modal="true" aria-labelledby="ovTitle">
    <div class="modal">
      <div id="progView">
        <div class="m-head">
          <span class="spin" aria-hidden="true"></span>
          <div>
            <div id="ovTitle" style="font-family:var(--font-display);font-weight:700;font-size:15.5px;">Running 3-channel MAP check</div>
            <div id="ovSub" style="font-size:12.5px;color:var(--ink-2);">Checking Amazon US, Walmart US &amp; Google Shopping</div>
          </div>
        </div>
        <ol class="steps" aria-live="polite">
          <li class="step is-active" data-st="0"><span class="s-dot">1</span><span>Validating ASIN and policy rules</span></li>
          <li class="step" data-st="1"><span class="s-dot">2</span><span>Capturing marketplace offers across channels</span></li>
          <li class="step" data-st="2"><span class="s-dot">3</span><span>Filtering Used returns, variants &amp; authorized dealers</span></li>
          <li class="step" data-st="3"><span class="s-dot">4</span><span>Sealing SHA-256 evidence &amp; building client brief</span></li>
        </ol>
      </div>
      <div class="err-panel" id="errView">
        <div class="err-box">
          <strong>Unable to complete check ($0.00 charged)</strong>
          <span id="errMsg">Check your connection and retry.</span>
        </div>
        <div class="err-actions">
          <button type="button" class="btn-sec" id="errBackBtn">Back to inputs</button>
          <button type="button" class="btn-run" style="flex:1;height:42px;" id="errRetryBtn">Retry check</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function(){
      const CATALOG = JSON.parse(\${JSON.stringify(catalogJson)});
      const HIST_KEY = 'bgk_agency_desk_history_v1';
      const ASIN_RE = /^(B0[A-Z0-9]{8}|[0-9]{9}[0-9X])$/;

      const form = document.getElementById('intakeForm');
      const asinInput = document.getElementById('asinInput');
      const floorInput = document.getElementById('floorInput');
      const asinErr = document.getElementById('asinErr');
      const floorErr = document.getElementById('floorErr');
      const channelsErr = document.getElementById('channelsErr');
      const asinFeedback = document.getElementById('asinFeedback');
      const brandInput = document.getElementById('brandInput');
      const modelTokenInput = document.getElementById('modelTokenInput');
      const basisSelect = document.getElementById('basisSelect');
      const channelsHidden = document.getElementById('channelsHidden');

      const previewImg = document.getElementById('previewImg');
      const previewMono = document.getElementById('previewMono');
      const previewTitle = document.getElementById('previewTitle');
      const previewLink = document.getElementById('previewLink');
      const mobThumb = document.getElementById('mobThumb');
      const mobTitle = document.getElementById('mobTitle');
      const mobMeta = document.getElementById('mobMeta');
      const specChannels = document.getElementById('specChannels');
      const specBasis = document.getElementById('specBasis');
      const specFloor = document.getElementById('specFloor');

      function extractAsin(raw) {
        const s = String(raw || '').trim();
        if (!s) return { asin: '', fromUrl: false, valid: false };
        const up = s.toUpperCase();
        if (ASIN_RE.test(up)) return { asin: up, fromUrl: false, valid: true };
        const pats = [
          new RegExp('/(?:dp|gp/product|gp/aw/d|product|asin)/(B0[A-Z0-9]{8}|[0-9]{9}[0-9X])(?=[/?#]|$)', 'i'),
          new RegExp('[?&]asin=(B0[A-Z0-9]{8}|[0-9]{9}[0-9X])(?=&|#|$)', 'i'),
          new RegExp('\\\\b(B0[A-Z0-9]{8})\\\\b', 'i'),
        ];
        for (const re of pats) {
          const m = re.exec(s);
          if (m && m[1] && ASIN_RE.test(m[1].toUpperCase())) return { asin: m[1].toUpperCase(), fromUrl: true, valid: true };
        }
        return { asin: up, fromUrl: false, valid: false };
      }

      // Interactive Chip Builders (Zero JSON editing)
      function initChips(boxId, inputId, hiddenId, initialItems) {
        const box = document.getElementById(boxId);
        const inp = document.getElementById(inputId);
        const hid = document.getElementById(hiddenId);
        let items = initialItems.slice();
        function sync() {
          hid.value = items.join(', ');
          box.querySelectorAll('.chip').forEach((n) => n.remove());
          items.forEach((val, idx) => {
            const sp = document.createElement('span');
            sp.className = 'chip';
            sp.textContent = val + ' ';
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Remove ' + val);
            b.textContent = '×';
            b.onclick = () => { items.splice(idx, 1); sync(); };
            sp.appendChild(b);
            box.insertBefore(sp, inp);
          });
        }
        function addRaw(str) {
          String(str || '').split(new RegExp('[,\\\\n]+')).map((s) => s.trim()).filter(Boolean).forEach((v) => {
            if (!items.includes(v)) items.push(v);
          });
          sync();
        }
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            if (inp.value.trim()) { addRaw(inp.value); inp.value = ''; }
          } else if (e.key === 'Backspace' && !inp.value && items.length) {
            items.pop(); sync();
          }
        });
        inp.addEventListener('blur', () => { if (inp.value.trim()) { addRaw(inp.value); inp.value = ''; } });
        sync();
        return { set: (arr) => { items = arr.slice(); sync(); } };
      }
      initChips('allowChipBox', 'allowChipInput', 'allowHidden', ['ATVPDKIKX0DER']);
      initChips('forbidChipBox', 'forbidChipInput', 'forbidHidden', ['30 oz', 'Refurbished']);

      // Promo window disclosure
      const promoToggle = document.getElementById('promoToggle');
      const promoFields = document.getElementById('promoFields');
      promoToggle.addEventListener('change', () => promoFields.classList.toggle('is-open', promoToggle.checked));

      // Marketplace toggle pills
      const chButtons = Array.from(document.querySelectorAll('#channelGroup .toggle-pill'));
      function syncChannels() {
        const active = chButtons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.ch);
        channelsHidden.value = active.join(',');
        const labels = active.map((c) => c === 'amazon_us' ? 'Amazon' : c === 'walmart_us' ? 'Walmart' : 'Google');
        specChannels.textContent = labels.length ? labels.join(' · ') : 'None selected';
        channelsErr.classList.toggle('is-show', active.length === 0);
        if (active.length === 0) channelsErr.textContent = 'Select at least one marketplace to check.';
      }
      chButtons.forEach((b) => {
        b.addEventListener('click', () => {
          const next = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', String(next));
          b.textContent = (next ? '✓ ' : '') + b.textContent.replace(new RegExp('^✓\\\\s*'), '');
          syncChannels();
        });
      });

      basisSelect.addEventListener('change', () => {
        specBasis.textContent = basisSelect.value === 'item_plus_shipping' ? 'Item + shipping' : 'Item price only';
      });

      function updatePreview(rawVal, showExtractNote) {
        const res = extractAsin(rawVal);
        const asin = res.asin || 'B0758JHZM3';
        const known = CATALOG[asin];
        const floorNum = Number(floorInput.value || 0);
        const floorStr = Number.isFinite(floorNum) && floorNum > 0 ? '$' + floorNum.toFixed(2) : '$—';
        specFloor.textContent = floorStr + ' USD';

        if (res.valid) {
          asinInput.setAttribute('aria-invalid', 'false');
          asinErr.classList.remove('is-show');
          asinFeedback.textContent = showExtractNote && res.fromUrl ? '✓ Extracted ' + asin + ' from link' : '✓ Valid ASIN';
          asinFeedback.style.color = 'var(--ok)';
        } else {
          asinFeedback.textContent = '';
        }

        if (known) {
          previewImg.src = known.image;
          previewImg.style.display = 'block';
          previewMono.style.display = 'none';
          previewTitle.textContent = known.title;
          mobThumb.src = known.image;
          mobThumb.style.display = 'block';
          mobTitle.textContent = known.title;
        } else {
          // Honest custom ASIN preview (never show a mismatched blender photo!)
          previewImg.style.display = 'none';
          previewMono.style.display = 'flex';
          previewMono.firstChild.textContent = asin.slice(0, 4);
          previewTitle.textContent = 'Custom ASIN ' + asin;
          mobThumb.style.display = 'none';
          mobTitle.textContent = 'Custom ASIN ' + asin;
        }
        previewLink.href = 'https://www.amazon.com/dp/' + encodeURIComponent(asin);
        mobMeta.textContent = 'ASIN ' + asin + ' · Floor ' + floorStr;

        document.querySelectorAll('.preset-btn').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.asin === asin);
        });
      }

      // Smart URL auto-extraction on paste or blur/input (S-03)
      asinInput.addEventListener('input', () => {
        const res = extractAsin(asinInput.value);
        if (res.fromUrl && res.valid) {
          asinInput.value = res.asin;
          updatePreview(res.asin, true);
        } else {
          updatePreview(asinInput.value, false);
        }
      });
      floorInput.addEventListener('input', () => {
        const n = Number(floorInput.value);
        if (Number.isFinite(n) && n > 0) {
          floorInput.setAttribute('aria-invalid', 'false');
          floorErr.classList.remove('is-show');
        }
        updatePreview(asinInput.value, false);
      });

      document.querySelectorAll('.preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          asinInput.value = btn.dataset.asin;
          floorInput.value = btn.dataset.floor;
          if (btn.dataset.token !== undefined) modelTokenInput.value = btn.dataset.token;
          if (btn.dataset.brand) brandInput.value = btn.dataset.brand;
          updatePreview(btn.dataset.asin, false);
        });
      });

      // Recent Audits Switcher from localStorage (S-02)
      const histBtn = document.getElementById('histBtn');
      const histCount = document.getElementById('histCount');
      const histMenu = document.getElementById('histMenu');
      const histList = document.getElementById('histList');
      const histClear = document.getElementById('histClear');

      function loadHistory() {
        try {
          const arr = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
          return Array.isArray(arr) ? arr : [];
        } catch { return []; }
      }
      function renderHistory() {
        const items = loadHistory();
        histBtn.hidden = items.length === 0;
        histCount.textContent = String(items.length);
        histList.innerHTML = '';
        items.forEach((it) => {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'hist-item';
          const tone = it.verdict === 'CLEAN' ? 'ok' : it.verdict === 'INCONCLUSIVE' ? 'hold' : 'danger';
          const tagLabel = it.verdict === 'CLEAN' ? 'All clear' : it.verdict === 'INCONCLUSIVE' ? 'Partial' : (it.breaksCount + ' breaks');
          b.innerHTML = '<span><span class="hist-title">' + (it.brand_label || it.brand_id) + ' · ' + it.asin + '</span><span class="hist-sub">Floor $' + (Number(it.map_floor_cents||0)/100).toFixed(2) + ' · ' + (it.saved_label || 'Saved') + '</span></span><span class="hist-tag ' + tone + '">' + tagLabel + '</span>';
          b.onclick = () => {
            if (it.html) {
              document.open(); document.write(it.html); document.close();
            } else {
              asinInput.value = it.asin;
              floorInput.value = (Number(it.map_floor_cents || 34995) / 100).toFixed(2);
              brandInput.value = it.brand_label || it.brand_id || 'Kitchen Studio';
              histMenu.classList.remove('is-open');
              updatePreview(it.asin, false);
            }
          };
          li.appendChild(b);
          histList.appendChild(li);
        });
      }
      histBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !histMenu.classList.contains('is-open');
        histMenu.classList.toggle('is-open', open);
        histBtn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', (e) => {
        if (!histMenu.contains(e.target) && e.target !== histBtn) {
          histMenu.classList.remove('is-open');
          histBtn.setAttribute('aria-expanded', 'false');
        }
      });
      histClear.addEventListener('click', () => {
        try { localStorage.removeItem(HIST_KEY); } catch {}
        histMenu.classList.remove('is-open');
        renderHistory();
      });
      renderHistory();

      // Execution overlay + validation + fetch POST with inline error recovery (S-05, S-07, S-08)
      const overlay = document.getElementById('runOverlay');
      const progView = document.getElementById('progView');
      const errView = document.getElementById('errView');
      const errMsg = document.getElementById('errMsg');
      let stepTimer = null;

      function startProgress() {
        progView.style.display = 'block';
        errView.classList.remove('is-show');
        overlay.classList.add('is-open');
        const steps = Array.from(overlay.querySelectorAll('.step'));
        let i = 0;
        steps.forEach((s, idx) => { s.classList.toggle('is-active', idx === 0); s.classList.remove('is-done'); });
        clearInterval(stepTimer);
        stepTimer = setInterval(() => {
          if (i < steps.length - 1) {
            steps[i].classList.remove('is-active'); steps[i].classList.add('is-done');
            i++;
            steps[i].classList.add('is-active');
          }
        }, 650);
      }

      function showError(msg) {
        clearInterval(stepTimer);
        progView.style.display = 'none';
        errMsg.textContent = msg || 'Unable to reach BrandGuardKit API. Check your connection and retry.';
        errView.classList.add('is-show');
      }

      document.getElementById('errBackBtn').addEventListener('click', () => {
        overlay.classList.remove('is-open');
        asinInput.focus();
      });
      document.getElementById('errRetryBtn').addEventListener('click', () => submitAudit());

      function validateForm() {
        const res = extractAsin(asinInput.value);
        let ok = true;
        if (!res.valid) {
          asinInput.setAttribute('aria-invalid', 'true');
          asinErr.textContent = 'Enter a 10-character Amazon ASIN like B0758JHZM3, or paste the full Amazon product URL.';
          asinErr.classList.add('is-show');
          if (ok) asinInput.focus();
          ok = false;
        } else {
          asinInput.value = res.asin;
          asinInput.setAttribute('aria-invalid', 'false');
          asinErr.classList.remove('is-show');
        }
        const f = Number(floorInput.value);
        if (!Number.isFinite(f) || f <= 0) {
          floorInput.setAttribute('aria-invalid', 'true');
          floorErr.textContent = 'Enter a MAP floor greater than $0.00 (for example, 349.95).';
          floorErr.classList.add('is-show');
          if (ok) floorInput.focus();
          ok = false;
        } else {
          floorInput.setAttribute('aria-invalid', 'false');
          floorErr.classList.remove('is-show');
        }
        if (!channelsHidden.value) {
          document.getElementById('advRules').open = true;
          channelsErr.textContent = 'Select at least one marketplace to check.';
          channelsErr.classList.add('is-show');
          ok = false;
        }
        return ok;
      }

      async function submitAudit() {
        if (!validateForm()) return;
        startProgress();
        try {
          const body = new URLSearchParams(new FormData(form));
          const resp = await fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
          });
          const htmlText = await resp.text();
          if (!resp.ok) {
            throw new Error('Server returned HTTP ' + resp.status + '. $0.00 was charged.');
          }
          clearInterval(stepTimer);
          document.open();
          document.write(htmlText);
          document.close();
        } catch (err) {
          showError(err && err.message ? err.message : 'Network request failed.');
        }
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        submitAudit();
      });

      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          submitAudit();
        } else if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
          overlay.classList.remove('is-open');
        }
      });

      updatePreview(asinInput.value, false);
    })();
  </script>
</body>
</html>\`;

return [{ json: { intake_portal_html: html, agency_name: agencyLabel, webhook_url: webhookUrl } }];
`;
}
