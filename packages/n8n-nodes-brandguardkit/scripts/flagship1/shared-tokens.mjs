/**
 * Single canonical OKLCH Editorial Harmonic token block for Flagship #1 (cloud-01).
 * Synced 1:1 with KnovaLabsOS design-tokens/brandguardkit-marcus.tokens.json
 * and Figma Page 05 & 06 (ZcIQjaYVB4mLfveaRbFBHJ).
 */
export const FLAGSHIP1_FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />`;

export function buildSharedTokenCss(accentVarExpr = "${accent}") {
  return `:root {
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
