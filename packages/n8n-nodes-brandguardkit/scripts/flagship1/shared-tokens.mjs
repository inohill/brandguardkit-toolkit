/**
 * Single canonical OKLCH Editorial Harmonic token, branding, and Impeccable craft foundation
 * for Flagship #1 (cloud-01).
 * Synced 1:1 with KnovaLabsOS design-tokens/brandguardkit-marcus.tokens.json
 * and Figma Page 05 & 06 (ZcIQjaYVB4mLfveaRbFBHJ).
 */
export const FLAGSHIP1_FONT_LINKS = `<link rel="icon" type="image/svg+xml" href="https://brandguardkit.knovalabs.com/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />`;

/**
 * Official KnovaLabs stacked isometric prism SVG mark (canonical vector from favicon.svg).
 * Accepts unique gradient id so multiple marks on the same document never collide.
 */
export function buildKnovaPrismSvg(size = 24, gradId = "kn-prism-top") {
  return `<svg class="bgk-prism" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c77dff"/><stop offset="100%" stop-color="#00b4d8"/></linearGradient></defs><rect width="32" height="32" rx="7.5" fill="#FCFBF8" stroke="#DDD6E2" stroke-width="1"/><g transform="translate(3.4,2.8) scale(0.42)"><path d="M 30,62 L 56,48 L 56,53 L 30,67 Z" fill="#3c096c"/><path d="M 30,62 L 4,48 L 4,53 L 30,67 Z" fill="#5a189a"/><path d="M 30,48 L 56,34 L 56,39 L 30,53 Z" fill="#5a189a"/><path d="M 30,48 L 4,34 L 4,39 L 30,53 Z" fill="#7b2cbf"/><path d="M 30,34 L 56,20 L 56,25 L 30,39 Z" fill="#7b2cbf"/><path d="M 30,34 L 4,20 L 4,25 L 30,39 Z" fill="#9d4edd"/><path d="M 30,22 L 52,10 L 52,14 L 30,26 Z" fill="#9d4edd"/><path d="M 30,22 L 8,10 L 8,14 L 30,26 Z" fill="#c77dff"/><path d="M 8,10 L 30,-1 L 52,10 L 30,22 Z" fill="url(#${gradId})" opacity="0.92"/></g></svg>`;
}

export function buildSharedTokenCss(accentVarExpr = "${accent}") {
  return `@property --seal-sweep {
      syntax: "<angle>";
      inherits: false;
      initial-value: 0deg;
    }
    :root {
      --desk: #F1EDE6;
      --sheet: #FCFBF8;
      --well: #F5F2EB;
      --recessed: #E8E3DC;
      --line: #DDD6E2;
      --line-soft: #EAE4EE;
      --line-strong: #C9C0D2;
      --ink: #241735;
      --ink-deep: #1A1028;
      --ink-2: #4E445E;
      --ink-3: #665C76;
      --accent: ${accentVarExpr};
      --accent-wash: #F3ECFA;
      --accent-line: #D9C7EC;
      --proof: #0D677D;
      --proof-wash: #EBF4F6;
      --proof-line: #C3DEE5;
      --ok: #115E59;
      --ok-bg: #ECF5F3;
      --ok-line: #C8E2DD;
      --danger: #9E2A2B;
      --danger-bg: #FBF0EE;
      --danger-line: #EBD0CB;
      --hold: #8C4F10;
      --hold-bg: #FAF2E4;
      --hold-line: #E9D4B0;
      --font-display: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-body: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-code: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
      --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
    }

    /* Impeccable Craft Floor: Browser Surfaces & Anti-Orphan Typography */
    ::selection { background: var(--accent-wash); color: var(--ink); }
    html {
      caret-color: var(--accent);
      scrollbar-color: var(--line-strong) transparent;
      scrollbar-width: thin;
      scroll-behavior: smooth;
    }
    h1, h2, h3, h4 { text-wrap: balance; }
    p, li, dd { text-wrap: pretty; }
    a { text-underline-offset: 0.2em; text-decoration-skip-ink: auto; }
    .nowrap { white-space: nowrap; }
    .num { font-variant-numeric: tabular-nums; }
    .ico { width: 15px; height: 15px; flex: 0 0 auto; display: inline-block; vertical-align: -2px; }
    .ico-sm { width: 13px; height: 13px; flex: 0 0 auto; display: inline-block; vertical-align: -2px; }

    /* BrandGuardKit by KnovaLabs Lockup & Provenance Seal */
    .bgk-prism { display: block; flex: 0 0 auto; }
    .bgk-lockup { display: inline-flex; align-items: center; gap: 9px; text-decoration: none; color: var(--ink); min-width: 0; }
    .bgk-wordmark { display: flex; flex-direction: column; line-height: 1.08; min-width: 0; }
    .bgk-title { font-family: var(--font-display); font-size: 13.5px; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); white-space: nowrap; }
    .bgk-byline { font-family: var(--font-body); font-size: 10.5px; font-weight: 500; color: var(--ink-3); white-space: nowrap; }
    .bgk-byline strong { font-weight: 700; color: var(--accent); }
    .bgk-verified-chip {
      display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px 4px 6px;
      border-radius: 999px; background: var(--well); border: 1px solid var(--line);
      font-family: var(--font-body); font-size: 11.5px; font-weight: 600; color: var(--ink-2);
      white-space: nowrap; text-decoration: none;
    }
    .bgk-verified-chip strong { color: var(--ink); font-weight: 700; }
    .bgk-colophon {
      max-width: 1140px; margin: 18px auto 0; padding: 14px 24px 0;
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      font-size: 12px; color: var(--ink-3);
    }
    .bgk-colophon-brand { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: var(--ink-2); font-weight: 600; }
    .bgk-colophon-brand:hover { color: var(--accent); }

    /* Overdrive #1: Native View Transitions Morph */
    ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 210ms; animation-timing-function: var(--ease-out); }
    ::view-transition-group(bgk-sku-hero),
    ::view-transition-group(bgk-verdict-seal),
    ::view-transition-group(bgk-inspector) { animation-duration: 260ms; animation-timing-function: var(--ease-out); }

    /* Overdrive #2: @property Cryptographic Seal Verification Ring */
    .seal-ring {
      width: 26px; height: 26px; border-radius: 999px; flex: 0 0 auto; padding: 2px;
      background: conic-gradient(var(--proof) var(--seal-sweep), var(--proof-line) 0deg);
      display: grid; place-items: center;
      transition: --seal-sweep 520ms var(--ease-out), background-color 220ms ease;
    }
    .seal-ring.is-verified {
      --seal-sweep: 360deg;
      background: conic-gradient(var(--ok) var(--seal-sweep), var(--ok-line) 0deg);
    }
    .seal-core {
      width: 100%; height: 100%; border-radius: 999px; background: var(--sheet);
      display: grid; place-items: center; color: var(--proof);
      transition: color 220ms ease, background-color 220ms ease;
    }
    .seal-ring.is-verified .seal-core { background: var(--ok-bg); color: var(--ok); }
    .seal-check-path {
      stroke-dasharray: 24; stroke-dashoffset: 0;
      transition: stroke-dashoffset 360ms var(--ease-out);
    }
    .seal-ring.is-checking .seal-check-path { stroke-dashoffset: 24; }

    /* Overdrive #3: Interactive Proportional MAP Floor Gap Ruler */
    .gap-ruler { display: flex; flex-direction: column; gap: 6px; padding-top: 2px; }
    .gap-track {
      position: relative; height: 9px; border-radius: 999px; background: var(--well);
      border: 1px solid var(--line); overflow: hidden;
    }
    .gap-fill {
      position: absolute; inset-block: 0; inset-inline-start: 0;
      background: var(--line-strong); border-radius: 999px 0 0 999px;
      transform-origin: left center; transition: transform 420ms var(--ease-out);
    }
    .gap-undercut {
      position: absolute; inset-block: 0;
      background: repeating-linear-gradient(-45deg, var(--danger), var(--danger) 4px, #B93B3C 4px, #B93B3C 8px);
      transform-origin: left center; transition: transform 420ms var(--ease-out);
    }
    .gap-floor-line {
      position: absolute; inset-block: -2px; inset-inline-end: 0; width: 2px; background: var(--ink);
    }
    .gap-legend {
      display: flex; align-items: center; justify-content: space-between; gap: 4px 10px; flex-wrap: wrap;
      font-size: 11.5px; color: var(--ink-3); font-variant-numeric: tabular-nums;
    }
    .gap-legend strong { color: var(--danger); font-weight: 700; white-space: nowrap; }
    .gap-legend span { white-space: nowrap; }

    /* Tactile Copy Morph */
    .tbtn.is-copied {
      background: var(--ok-bg) !important; border-color: var(--ok-line) !important; color: var(--ok) !important;
    }`;
}

export const DEMO_SKU_CATALOG = {
  B0758JHZM3: {
    asin: "B0758JHZM3",
    title: "Countertop Blender E310, 48 oz",
    short: "Countertop Blender",
    floor: 349.95,
    image: "/assets/sku-blender.png",
    fallbackImage: "https://brandguardkit.knovalabs.com/assets/sku-blender.png",
  },
  B00CH9QWOU: {
    asin: "B00CH9QWOU",
    title: "Stainless Espresso System, Dual Thermocoil",
    short: "Espresso System",
    floor: 699.95,
    image: "/assets/sku-espresso.png",
    fallbackImage: "https://brandguardkit.knovalabs.com/assets/sku-espresso.png",
  },
  B073WJMKHN: {
    asin: "B073WJMKHN",
    title: "Insulated Travel Tumbler, 20 oz Matte Navy",
    short: "Travel Tumbler",
    floor: 38.0,
    image: "/assets/sku-tumbler.png",
    fallbackImage: "https://brandguardkit.knovalabs.com/assets/sku-tumbler.png",
  },
};
