// GENERATED FROM packages/protocol/src — DO NOT EDIT DIRECTLY (run `node ops/sync-protocol.mjs`)
export const PRICE_VERSION = "2026-12-v1" as const;
export const PACKS_USD = [5, 10, 25, 50, 200] as const;
export const STARTER_GRANT_CREDITS = 100 as const;

export type ChannelId = "amazon_us" | "walmart_us" | "google_shopping_us";

export interface CreditPackSpec {
  usd: (typeof PACKS_USD)[number];
  label: string;
  base_credits: number;
  bonus_credits: number;
  total_credits: number;
  bonus_pct: number;
  effective_scan_cents: number;
  recommended?: boolean;
}

export const CREDIT_PACKS: readonly CreditPackSpec[] = [
  {
    usd: 5,
    label: "Pilot Pack",
    base_credits: 500,
    bonus_credits: 0,
    total_credits: 500,
    bonus_pct: 0,
    effective_scan_cents: 15.0,
  },
  {
    usd: 10,
    label: "Starter Plus",
    base_credits: 1000,
    bonus_credits: 0,
    total_credits: 1000,
    bonus_pct: 0,
    effective_scan_cents: 15.0,
  },
  {
    usd: 25,
    label: "Agency Core",
    base_credits: 2500,
    bonus_credits: 250,
    total_credits: 2750,
    bonus_pct: 10,
    effective_scan_cents: 13.6,
    recommended: true,
  },
  {
    usd: 50,
    label: "Growth Pack",
    base_credits: 5000,
    bonus_credits: 750,
    total_credits: 5750,
    bonus_pct: 15,
    effective_scan_cents: 13.0,
  },
  {
    usd: 200,
    label: "Portfolio Vault",
    base_credits: 20000,
    bonus_credits: 5000,
    total_credits: 25000,
    bonus_pct: 25,
    effective_scan_cents: 12.0,
  },
] as const;

export function getCreditPackByUsd(packUsd: number): CreditPackSpec | undefined {
  return CREDIT_PACKS.find((p) => p.usd === packUsd);
}

export const FIGMA_DESIGN_TOKENS = {
  colors: {
    "--kn-bg": "#F1EDE6",
    "--kn-bg-deep": "#E8E3DC",
    "--kn-surface": "#FCFBF8",
    "--kn-well": "#F5F2EB",
    "--kn-plum": "#241735",
    "--kn-accent": "#52218A",
    "--kn-cyan": "#0D677D",
    "--kn-violation-fg": "#9E2A2B",
    "--kn-review-fg": "#8C4F10",
    "--kn-filtered-fg": "#115E59",
    "--kn-line": "#DDD6E2",
  },
  fonts: {
    display: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    body: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    code: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
} as const;

export interface DemoScanInputShape {
  brand_id: string;
  asin: string;
  map_floor_cents: number;
  currency: "USD";
  market: "US";
  advertised_price_basis: "item_price_only";
  channels: ChannelId[];
  freshness_max_age_sec: number;
  required_tokens: string[];
  forbidden_tokens: string[];
  allowlist: {
    amazon_seller_ids: string[];
    walmart_seller_ids: string[];
    authorized_domains: string[];
    allowlist_complete: boolean;
    effective_at_utc: string;
  };
  promo_windows: never[];
  demo_fixture_wave: 1 | 2;
}

export function makeDemoScanInput(
  wave: 1 | 2 = 1,
  overrides?: Partial<Pick<DemoScanInputShape, "channels" | "map_floor_cents">>,
): DemoScanInputShape {
  return {
    brand_id: "demo_brand",
    asin: "B0758JHZM3",
    map_floor_cents: overrides?.map_floor_cents ?? 34995,
    currency: "USD",
    market: "US",
    advertised_price_basis: "item_price_only",
    channels: overrides?.channels ?? ["amazon_us", "walmart_us", "google_shopping_us"],
    freshness_max_age_sec: 0,
    required_tokens: ["E310"],
    forbidden_tokens: ["30 oz", "Refurbished"],
    allowlist: {
      amazon_seller_ids: ["ATVPDKIKX0DER"],
      walmart_seller_ids: ["walmart_com"],
      authorized_domains: ["brandguardkit.com"],
      allowlist_complete: true,
      effective_at_utc: "2026-12-01T00:00:00Z",
    },
    promo_windows: [],
    demo_fixture_wave: wave,
  };
}

export const PRODUCT_MANIFEST = {
  name: "BrandGuardKit",
  organization: "KnovaLabs",
  mcpServerName: "com.knovalabs/brandguardkit",
  version: "1.3.0",
  cliPackage: "brandguardkit",
  cliInstallCmd: "npx -y brandguardkit@1.3.0 init",
  n8nPackage: "@brandguardkit/n8n-nodes-brandguardkit",
  publicToolkitRepoUrl: "https://github.com/inohill/brandguardkit-toolkit",
  defaultBaseUrl: "https://brandguardkit.knovalabs.com",
  apiKeyPrefix: "bgk_live_",
  priceVersion: PRICE_VERSION,
  pricingUnit: "credits (1 credit = $0.01 USD)",
  starterGrantCredits: STARTER_GRANT_CREDITS,
  packsUsd: PACKS_USD,
  creditPacks: CREDIT_PACKS,
  figmaTokens: FIGMA_DESIGN_TOKENS,
} as const;
