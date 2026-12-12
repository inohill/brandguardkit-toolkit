<p align="center">
  <a href="https://brandguardkit.knovalabs.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg" />
      <img alt="BrandGuardKit Toolkit by KnovaLabs" src="./assets/banner-light.svg" width="100%" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="cursor://anysphere.cursor-deeplink/mcp/install?name=brandguardkit&config=eyJ1cmwiOiJodHRwczovL2JyYW5kZ3VhcmRraXQua25vdmFsYWJzLmNvbS9tY3AifQ==">
    <img src="https://img.shields.io/badge/Cursor-Install%20MCP%20(1--Click)-5A189A?style=for-the-badge" alt="Install BrandGuardKit MCP in Cursor" />
  </a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=brandguardkit&config=%7B%22name%22%3A%22brandguardkit%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fbrandguardkit.knovalabs.com%2Fmcp%22%7D">
    <img src="https://img.shields.io/badge/VS%20Code-Install%20MCP-007ACC?style=for-the-badge" alt="Install BrandGuardKit MCP in VS Code" />
  </a>
  <a href="https://brandguardkit.knovalabs.com/templates">
    <img src="https://img.shields.io/badge/n8n%20Studio-10%20Live%20Templates-EA4B71?style=for-the-badge" alt="Open Interactive n8n Workflow Studio" />
  </a>
  <a href="https://brandguardkit.knovalabs.com/billing">
    <img src="https://img.shields.io/badge/Claim%20%241.00%20Free-6%20Live%20SKUs%20%E2%86%92-0F6E4A?style=for-the-badge" alt="Claim $1.00 Free Starter Credit" />
  </a>
</p>

<p align="center">
  <a href="https://brandguardkit.knovalabs.com">Website</a> ·
  <a href="https://brandguardkit.knovalabs.com/templates">Interactive n8n Studio</a> ·
  <a href="https://brandguardkit.knovalabs.com/tools/map-evidence-verifier">Browser SHA-256 Verifier</a> ·
  <a href="https://brandguardkit.knovalabs.com/llms.txt">/llms.txt</a> ·
  <a href="https://brandguardkit.knovalabs.com/n8n-llms.txt">/n8n-llms.txt</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

---

**BrandGuardKit** gives Amazon agencies, brand teams, and AI agents **deterministic, verifiable Minimum Advertised Price (MAP) compliance proof** across **Amazon US, Walmart US, and Google Shopping US** — without false alarms, LLM price guessing, or bloated portals to babysit.

This repository holds all **MIT-licensed public client surfaces**: the zero-dependency n8n community node, 10 dual-track n8n workflow templates, the thin CLI, the universal AI Agent Skill (`npx skills add`), the Official MCP Registry manifest, and the 39-line standalone offline RFC 8785 JCS SHA-256 receipt verifier.

## 30-Second Quickstart (Zero Signup · `$0.00` Live Demo)

Pick where you already work — every path runs against our live two-wave sandbox with **zero API keys**:

### 1. n8n Cloud or Self-Hosted (10 seconds · Zero Install)
1. Open the **[Interactive n8n Studio](https://brandguardkit.knovalabs.com/templates)** (or copy any file in [`templates/n8n/`](./templates/n8n/)).
2. Click **Copy Ready-to-Paste JSON**, switch to any n8n workflow canvas, and press **`Cmd+V` / `Ctrl+V`**.
3. Click **Test Workflow** — runs a live 3-channel Vitamix E310 (`B0758JHZM3`) check at **`$0.00`**.

### 2. Claude Code, Cursor, Codex, Antigravity, or OpenClaw (10 seconds)
```bash
# Install the universal BrandGuardKit Agent Skill across your coding agents:
npx skills add inohill/brandguardkit-toolkit

# Or connect directly to Hosted Streamable-HTTP MCP:
# https://brandguardkit.knovalabs.com/mcp
```

### 3. Terminal & Offline Cryptographic Proof (10 seconds)
```bash
# 1. Fetch a live sealed demo receipt ($0.00, zero API key) and verify its SHA-256 digest offline:
SESS="gh-demo-$(date +%s)"
INPUT='{"brand_id":"demo_brand","asin":"B0758JHZM3","map_floor_cents":34995,"currency":"USD","market":"US","advertised_price_basis":"item_price_only","channels":["amazon_us","walmart_us","google_shopping_us"],"freshness_max_age_sec":0,"required_tokens":["E310"],"forbidden_tokens":["30 oz"],"allowlist":{"amazon_seller_ids":["ATVPDKIKX0DER"],"walmart_seller_ids":["walmart_com"],"authorized_domains":["vitamix.com"],"allowlist_complete":true,"effective_at_utc":"2026-12-01T00:00:00Z"},"promo_windows":[],"demo_fixture_wave":1}'

QID=$(curl -sS -X POST https://brandguardkit.knovalabs.com/v1/quote -H "Content-Type: application/json" -H "X-BG-Demo-Session: $SESS" -d "{\"demo\":true,\"op\":\"scan\",\"input\":$INPUT}" | node -pe 'JSON.parse(fs.readFileSync(0,"utf8")).quote_id')
SID=$(curl -sS -X POST https://brandguardkit.knovalabs.com/v1/scans -H "Content-Type: application/json" -H "X-BG-Demo-Session: $SESS" -H "Idempotency-Key: $SESS-w1" -d "{\"demo\":true,\"quote_id\":\"$QID\",\"max_credits\":0,\"format\":\"json\",\"view\":\"summary\",\"max_items\":20,\"input\":$INPUT}" | node -pe 'JSON.parse(fs.readFileSync(0,"utf8")).snapshot_id')
curl -sS "https://brandguardkit.knovalabs.com/v1/evidence/$SID?format=json&demo=true" -H "X-BG-Demo-Session: $SESS" | node verifier/verify-receipt.mjs -
```

Expected output:
```text
VERIFIED (INTACT)
  Snapshot:  snp_...
  SHA-256:   sha256:...
  Counts:    confirmed=2 needs_review=3 excluded=1
```

---

## 10 Dual-Track n8n Workflow Templates

Every flagship workflow ships in **two tracks** — **Track A (`cloud-*`, 100% core n8n nodes — works on n8n Cloud in 1 click today)** and **Track B (uses `@brandguardkit/n8n-nodes-brandguardkit` with automatic `202 PENDING` polling, `409` recovery, and auto-paginated evidence)**.

| # | Archetype | Track A (Zero-Install n8n Cloud) | Track B (Native Node) | Key Capability |
| :- | :--- | :--- | :--- | :--- |
| **01** | **White-Label Agency MAP Audit Portal** | [`cloud-01-whitelabel-map-audit-portal.json`](./templates/n8n/cloud-01-whitelabel-map-audit-portal.json) | [`01-weekly-amazon-map-evidence-report.json`](./templates/n8n/01-weekly-amazon-map-evidence-report.json) | `n8n Form Trigger` micro-app rendering a printable HTML Evidence Report in browser |
| **02** | **Self-Learning HITL MAP Triage** | [`cloud-02-hitl-self-learning-map-triage.json`](./templates/n8n/cloud-02-hitl-self-learning-map-triage.json) | [`02-new-and-resolved-below-map-diff-alert.json`](./templates/n8n/02-new-and-resolved-below-map-diff-alert.json) | Routes confirmed breaks to client report + `needs_review` to Slack `Send & Wait` |
| **03** | **2-Way AI Brand Protection Analyst** | [`cloud-03-two-way-mcp-brand-analyst.json`](./templates/n8n/cloud-03-two-way-mcp-brand-analyst.json) | [`03-ai-brand-protection-analyst-agent.json`](./templates/n8n/03-ai-brand-protection-analyst-agent.json) | Built-in `MCP Client Tool` connected to `/mcp` with anti-hallucination guardrails |
| **04** | **Wave Strike & Recovery Diff Ledger** | [`cloud-04-wave-diff-strike-recovery-ledger.json`](./templates/n8n/cloud-04-wave-diff-strike-recovery-ledger.json) | [`04-promo-safe-map-audit.json`](./templates/n8n/04-promo-safe-map-audit.json) | 4-way parity router: `added_violations[]`, `persistent_violations[]`, `resolved_violations[]`, `omitted_channels[]` |
| **05** | **Promo-Safe Digest & Counsel Pack** | [`cloud-05-promo-safe-executive-digest-counsel-pack.json`](./templates/n8n/cloud-05-promo-safe-executive-digest-counsel-pack.json) | [`05-neutral-test-buy-intake-queue.json`](./templates/n8n/05-neutral-test-buy-intake-queue.json) | Scoped `promo_windows[]` + neutral `prefilled_test_buy_records` + offline verifier link |

> **AI Workflow Builders (`n8n-mcp`, Claude Code, Cursor):** Point your agent at [`./n8n-llms.txt`](./n8n-llms.txt) or `https://brandguardkit.knovalabs.com/n8n-llms.txt` for copy-ready node schemas and idempotency rules.

---

## Repository Structure (Open Thin Surfaces / Closed Commercial Core)

| Path | License | Purpose |
| :--- | :--- | :--- |
| [`packages/n8n-nodes-brandguardkit`](./packages/n8n-nodes-brandguardkit) | MIT | Verified n8n Community Node (`"dependencies": {}`, `usableAsTool: true`, `n8n.strict: true`) |
| [`packages/cli`](./packages/cli) | MIT | Thin context-safe CLI (`brandguardkit`) with `init` + all 9 API ops |
| [`templates/n8n`](./templates/n8n) | MIT | 10 Creator-Portal-verified dual-track n8n workflow JSON templates |
| [`verifier/verify-receipt.mjs`](./verifier/verify-receipt.mjs) | MIT | Zero-dependency 39-line RFC 8785 JCS SHA-256 offline receipt verifier |
| [`skills/brandguardkit/SKILL.md`](./skills/brandguardkit/SKILL.md) | MIT | Universal AI Agent Skill (`npx skills add inohill/brandguardkit-toolkit`) |
| [`.claude-plugin/plugin.json`](./.claude-plugin/plugin.json) | MIT | Claude Code plugin + hosted MCP manifest |
| [`server.json`](./server.json) | MIT | Official Model Context Protocol (MCP) Registry descriptor (`com.knovalabs/brandguardkit`) |
| [`llms.txt`](./llms.txt) & [`n8n-llms.txt`](./n8n-llms.txt) | MIT | Machine-readable specs for AI coding agents & workflow builders |

> **Why is the hosted API backend (`packages/core`) private?** Following the standard open-core split (Stripe, Resend, Tavily, Exa), the hosted commercial API, billing ledger, and upstream provider routing remain private, while every client surface, n8n node, workflow template, skill, and cryptographic receipt verifier is 100% open-source MIT so anyone can audit security, verify SHA-256 proofs offline, and publish with npm OIDC `--provenance`.

---

## Strict Evidence-Export-Only Scope (By Design)

To protect agencies and brands from dealer backlash and unauthorized practice of law, BrandGuardKit intentionally **refuses** to:
- Email sellers or send automated policy warning blasts
- Draft cease-and-desist or Colgate letters
- File or recommend Amazon Brand Registry IP complaints
- Guess prices with LLMs or claim causal Buy-Box ownership

Instead, every check produces a deterministic 3-lane classification (`comparable | needs_review | excluded`), immutable wave-over-wave diffs, neutral Test-Buy records preserving both matching and contrary evidence, and an independently verifiable RFC 8785 JCS SHA-256 seal.

---

## Local Verification

```bash
pnpm install
pnpm run verify
```

Runs TypeScript typechecks, builds `brandguardkit` CLI & `@brandguardkit/n8n-nodes-brandguardkit`, executes all 10 dual-track n8n template & transport tests, runs `lint:n8n` (proving `0` runtime dependencies), and verifies intact + tampered receipts in `verifier/verify-receipt.test.mjs`.
