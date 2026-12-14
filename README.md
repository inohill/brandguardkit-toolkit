<!-- mcp-name: com.knovalabs/brandguardkit -->

<p align="center">
  <a href="https://brandguardkit.knovalabs.com/?ref=github-readme-banner">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg" />
      <img alt="BrandGuardKit Toolkit by KnovaLabs: Amazon, Walmart, and Google MAP proof for agencies, n8n, and AI agents" src="./assets/banner-light.svg" width="100%" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/inohill/brandguardkit-toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/inohill/brandguardkit-toolkit/ci.yml?branch=main&label=CI&style=flat-square" alt="CI status" /></a>
  <a href="https://www.npmjs.com/package/brandguardkit"><img src="https://img.shields.io/npm/v/brandguardkit?label=cli&color=6E34D6&style=flat-square" alt="npm brandguardkit CLI version" /></a>
  <a href="https://www.npmjs.com/package/@brandguardkit/n8n-nodes-brandguardkit"><img src="https://img.shields.io/npm/v/@brandguardkit/n8n-nodes-brandguardkit?label=n8n%20node&color=EA4B71&style=flat-square" alt="npm n8n community node version" /></a>
  <a href="https://brandguardkit.knovalabs.com/mcp"><img src="https://img.shields.io/badge/MCP-streamable--http-160F21?style=flat-square" alt="Hosted Streamable-HTTP MCP" /></a>
  <a href="https://github.com/inohill/brandguardkit-toolkit/releases"><img src="https://img.shields.io/github/v/release/inohill/brandguardkit-toolkit?color=6E34D6&style=flat-square" alt="Latest GitHub release" /></a>
  <a href="./packages/n8n-nodes-brandguardkit/package.json"><img src="https://img.shields.io/badge/runtime%20deps-0-0F6E4A?style=flat-square" alt="Zero external runtime dependencies" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-160F21?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="cursor://anysphere.cursor-deeplink/mcp/install?name=brandguardkit&config=eyJ1cmwiOiJodHRwczovL2JyYW5kZ3VhcmRraXQua25vdmFsYWJzLmNvbS9tY3AifQ==">
    <img src="https://img.shields.io/badge/Cursor-Install%20MCP-6E34D6?style=for-the-badge" alt="Install BrandGuardKit MCP in Cursor" />
  </a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=brandguardkit&config=%7B%22name%22%3A%22brandguardkit%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fbrandguardkit.knovalabs.com%2Fmcp%22%7D">
    <img src="https://img.shields.io/badge/VS%20Code-Install%20MCP-007ACC?style=for-the-badge" alt="Install BrandGuardKit MCP in VS Code" />
  </a>
  <a href="https://brandguardkit.knovalabs.com/templates?ref=github-readme-cta">
    <img src="https://img.shields.io/badge/n8n%20Studio-16%20Flows-EA4B71?style=for-the-badge" alt="Open Interactive n8n Workflow Studio" />
  </a>
  <a href="https://brandguardkit.knovalabs.com/billing?ref=github-readme-cta">
    <img src="https://img.shields.io/badge/%241%20Free-6%20Live%20SKUs%20%E2%86%92-0F6E4A?style=for-the-badge" alt="Claim $1.00 Free Starter Credit" />
  </a>
</p>

<p align="center">
  <a href="https://brandguardkit.knovalabs.com/?ref=github-readme-nav"><b>Live $0 Sandbox</b></a> ·
  <a href="https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-nav">Sample Client Brief</a> ·
  <a href="https://brandguardkit.knovalabs.com/templates?ref=github-readme-nav">16 n8n Workflows</a> ·
  <a href="https://brandguardkit.knovalabs.com/guides?ref=github-readme-nav">10 Field Guides</a> ·
  <a href="./benchmarks/2026-map-noise-benchmark.json">30-SKU Noise Dataset</a> ·
  <a href="https://brandguardkit.knovalabs.com/tools/map-evidence-verifier?ref=github-readme-nav">Offline SHA-256 Verifier</a> ·
  <a href="./llms.txt"><code>/llms.txt</code></a> ·
  <a href="https://github.com/inohill/brandguardkit-toolkit/discussions">Discussions</a>
</p>

---

**Catch off-Amazon MAP leaks before they yank your Buy Box.**

BrandGuardKit checks **Amazon US, Walmart US, and Google Shopping US** in one pass. It strips out Used returns, wrong pack sizes, active promos, and approved dealers, then seals every capture with an offline-verifiable RFC 8785 SHA-256 hash. Pipe clean receipts into n8n, Claude Code, Cursor, or a white-label client PDF. No annual seats. `$0.00` when a brand pauses.

- **[Claim $1.00 free starter credit](https://brandguardkit.knovalabs.com/billing?ref=github-readme-lead)** (6 live 3-channel checks, no card required)
- **[Run a live `$0.00` check in the sandbox](https://brandguardkit.knovalabs.com/?ref=github-readme-sandbox)** or open a **[sample white-label Client Brief](https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-brief)** without signing up
- **[Read the 2026 30-SKU MAP Noise Benchmark](https://brandguardkit.knovalabs.com/guides/2026-marketplace-map-noise-benchmark?ref=github-readme-bench):** Across 1,122 live below-floor offers, **78.8%** (`884`) were non-actionable noise before reaching a client brief ([open JSON dataset](./benchmarks/2026-map-noise-benchmark.json))

---

## See it run (6 seconds, no API key)

<p align="center">
  <img src="./assets/demo-cli-verify.gif" alt="BrandGuardKit CLI 3-channel MAP scan and offline RFC 8785 SHA-256 verification demo" width="88%" />
</p>

<p align="center">
  <a href="https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-preview">
    <img src="./assets/editorial-brief-preview.png" alt="BrandGuardKit white-label Client Brief preview" width="88%" />
  </a>
  <br />
  <sub>White-label Client Brief rendered by <code>cloud-01</code> and <code>/v1/evidence</code>. <a href="https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-preview">Customize a live sample brief →</a></sub>
</p>

---

## How it works

```mermaid
flowchart LR
  A["Amazon US · Walmart US · Google Shopping US"] --> B["3-State Noise Gate"]
  B --> C{"4-Way Verdict Switch"}
  C -->|"Confirmed Breaks"| D["Client PDF Brief + SHA-256 Seal"]
  C -->|"Needs Review"| E["Private Slack / Ops Gate"]
  C -->|"Verified Clean"| F["Clean Log + Filtered Count"]
  C -->|"Blocked / Captcha"| G["Ops Retry Alert ($0.00 · No Fake Green)"]
```

---

## MCP vs. CLI + Skill vs. n8n

Every surface uses the same API contract and runs live at **`$0.00` in keyless `demo: true` mode**. Pick the one that fits your stack:

| Surface | Best for | Setup | Why use it |
| :--- | :--- | :--- | :--- |
| **CLI + Agent Skill** | Claude Code, Codex, Antigravity, cron scripts | `npx skills add inohill/brandguardkit-toolkit`<br>`npx -y brandguardkit@latest init` | Saves context tokens (`< 700` tokens/SKU). Writes full JSON receipts to `.brandguardkit/` instead of flooding chat. |
| **Hosted MCP** | Cursor, Claude Desktop, VS Code, Windsurf, n8n AI Agent | `https://brandguardkit.knovalabs.com/mcp` | Zero local setup. Streamable-HTTP, read-only tool scope, and binding `quote` + `max_credits` caps before spend. |
| **16 n8n Cloud Flows** | Agencies and ops teams on n8n Cloud or self-hosted | `Cmd+V` any file in [`templates/n8n/`](./templates/n8n/) | **100% built-in core nodes.** Zero community install. 4-Way Verdict Switch and weekly idempotency already wired. |
| **n8n Community Node** | Power n8n workflows and AI Agent tool calls | `@brandguardkit/n8n-nodes-brandguardkit` | **0 external runtime deps**, `usableAsTool: true`, built-in `202 PENDING` polling and `409` conflict recovery. |

---

## Quickstart (30 seconds)

<details open>
<summary><b>1. Claude Code (MCP, Plugin Marketplace, or Skill)</b></summary>

```bash
# Connect Hosted Streamable-HTTP MCP in one line
claude mcp add --transport http brandguardkit https://brandguardkit.knovalabs.com/mcp

# Or install from this repo's Claude Code plugin marketplace
claude plugin marketplace add inohill/brandguardkit-toolkit
claude plugin install brandguardkit@brandguardkit-marketplace

# Or add the universal Agent Skill (Claude Code, Cursor, Codex, Antigravity)
npx skills add inohill/brandguardkit-toolkit
```
</details>

<details>
<summary><b>2. Cursor, VS Code, and Windsurf (1-click or <code>mcp.json</code>)</b></summary>

Click the **Cursor** or **VS Code** button at the top of this page, or drop [`examples/mcp-configs/cursor-mcp.json`](./examples/mcp-configs/cursor-mcp.json) / [`examples/mcp-configs/vscode-mcp.json`](./examples/mcp-configs/vscode-mcp.json) into your editor config:

```json
{
  "mcpServers": {
    "brandguardkit": {
      "url": "https://brandguardkit.knovalabs.com/mcp"
    }
  }
}
```
</details>

<details>
<summary><b>3. n8n Cloud or self-hosted (zero install)</b></summary>

1. Open the **[n8n Workflow Studio](https://brandguardkit.knovalabs.com/templates?ref=github-readme-qs)** or copy any `cloud-*.json` file from [`templates/n8n/`](./templates/n8n/).
2. Paste onto a blank n8n canvas (`Cmd+V` / `Ctrl+V`).
3. Click **Test Workflow**. It runs a live `$0.00` check across Amazon US, Walmart US, and Google Shopping US with no credentials.
</details>

<details>
<summary><b>4. Node.js, Python, and offline SHA-256 verification ($0.00 live)</b></summary>

Both scripts below use **zero third-party dependencies** and run live against the `$0.00` sandbox:

```bash
# Node 22+: Quote -> 3-Channel Scan -> Offline RFC 8785 JCS SHA-256 check
node examples/node-scan-and-verify.mjs

# Python 3 stdlib only: Quote -> 3-Channel Scan
python3 examples/python-map-check.py
```

Expected output:
```text
1. Quote OK -> quote_id=qt_..., credits_required=0
2. Scan OK  -> snapshot_id=snap_..., confirmed=2, needs_review=3, excluded=1
3. Offline RFC 8785 SHA-256 -> VERIFIED (INTACT) sha256:... (confirmed=2 needs_review=3 filtered=1)
```
</details>

<details>
<summary><b>5. Weekly cron check in your own GitHub repo</b></summary>

Copy [`examples/github-action-weekly-map.yml`](./examples/github-action-weekly-map.yml) into `.github/workflows/weekly-map-audit.yml` in your own repo. It binds `Idempotency-Key` to `brand-asin-yyyy-WW` so retries never double-bill.
</details>

---

## 16 ready-to-paste n8n workflows

Every Track A file uses **built-in n8n core nodes** (`18–26` nodes each), a **4-Way Verdict Switch**, logical weekly idempotency keys, 3x retry error branches, and `$0.00` `demo: true` defaults.

### Core workflows (`01`–`05`)

| # | Workflow | Zero-install Cloud JSON | Native node JSON | Live preview |
| :- | :--- | :--- | :--- | :--- |
| **01** | **White-Label Agency MAP Audit Portal** (`26` nodes) | [`cloud-01`](./templates/n8n/cloud-01-whitelabel-map-audit-portal.json) | [`01-weekly`](./templates/n8n/01-weekly-amazon-map-evidence-report.json) | [Preview →](https://brandguardkit.knovalabs.com/templates/whitelabel-map-audit-portal?ref=github-readme-table) |
| **02** | **Slack Human-in-the-Loop MAP Triage** (`20` nodes) | [`cloud-02`](./templates/n8n/cloud-02-hitl-self-learning-map-triage.json) | [`02-diff`](./templates/n8n/02-new-and-resolved-below-map-diff-alert.json) | [Preview →](https://brandguardkit.knovalabs.com/templates/hitl-slack-map-triage?ref=github-readme-table) |
| **03** | **AI Brand Protection Analyst (Hosted MCP)** (`18` nodes) | [`cloud-03`](./templates/n8n/cloud-03-two-way-mcp-brand-analyst.json) | [`03-agent`](./templates/n8n/03-ai-brand-protection-analyst-agent.json) | [Preview →](https://brandguardkit.knovalabs.com/templates/two-way-mcp-brand-analyst?ref=github-readme-table) |
| **04** | **Wave Strike & Recovery Diff Ledger** (`21` nodes) | [`cloud-04`](./templates/n8n/cloud-04-wave-diff-strike-recovery-ledger.json) | [`04-promo`](./templates/n8n/04-promo-safe-map-audit.json) | [Preview →](https://brandguardkit.knovalabs.com/templates/wave-diff-strike-recovery-ledger?ref=github-readme-table) |
| **05** | **Promo-Safe Digest & Counsel Test-Buy Pack** (`18` nodes) | [`cloud-05`](./templates/n8n/cloud-05-promo-safe-executive-digest-counsel-pack.json) | [`05-counsel`](./templates/n8n/05-neutral-test-buy-intake-queue.json) | [Preview →](https://brandguardkit.knovalabs.com/templates/promo-safe-executive-digest-counsel-pack?ref=github-readme-table) |

### Destination connectors (`06`–`11`, zero-install Cloud JSONs)

| # | Destination | Workflow JSON | What it outputs | Live preview |
| :- | :--- | :--- | :--- | :--- |
| **06** | **Notion** | [`cloud-06-notion`](./templates/n8n/cloud-06-notion-map-violation-database-sync.json) | Notion strike rows with permanent Seller IDs, MAP gap %, and SHA-256 links | [Preview →](https://brandguardkit.knovalabs.com/templates/notion-map-violation-database?ref=github-readme-table) |
| **07** | **Airtable** | [`cloud-07-airtable`](./templates/n8n/cloud-07-airtable-agency-map-ledger.json) | Multi-brand agency ledger with idempotent weekly upserts (zero dupes) | [Preview →](https://brandguardkit.knovalabs.com/templates/airtable-agency-map-ledger?ref=github-readme-table) |
| **08** | **Microsoft Teams** | [`cloud-08-teams`](./templates/n8n/cloud-08-microsoft-teams-map-brief-card.json) | Adaptive Card v1.5 with KPI summary and 1-click receipt verification | [Preview →](https://brandguardkit.knovalabs.com/templates/microsoft-teams-map-brief-card?ref=github-readme-table) |
| **09** | **ClickUp** | [`cloud-09-clickup`](./templates/n8n/cloud-09-clickup-map-escalation-tasks.json) | Escalation tasks with neutral test-buy checklists on confirmed breaks | [Preview →](https://brandguardkit.knovalabs.com/templates/clickup-map-escalation-tasks?ref=github-readme-table) |
| **10** | **Gmail** | [`cloud-10-gmail`](./templates/n8n/cloud-10-gmail-monday-client-map-digest.json) | Monday morning HTML client digest with false alarms stripped out | [Preview →](https://brandguardkit.knovalabs.com/templates/gmail-monday-client-map-digest?ref=github-readme-table) |
| **11** | **Google Sheets** | [`cloud-11-sheets`](./templates/n8n/cloud-11-google-sheets-multi-sku-roster-audit.json) | 14-column multi-SKU audit rows and CSV export with zero re-billing | [Preview →](https://brandguardkit.knovalabs.com/templates/google-sheets-multi-sku-roster-audit?ref=github-readme-table) |

> **Building with `n8n-mcp`, Claude Code, or Cursor?** Point your agent at [`./n8n-llms.txt`](./n8n-llms.txt) or [`./context7.json`](./context7.json) for copy-ready node schemas and idempotency rules.

---

## How it compares

| | **BrandGuardKit** | Legacy MAP Portals *(TrackStreet, Wiser, MAPP Trap)* | DIY n8n / Python Scrapers | Keepa & Amazon SP-API |
| :--- | :--- | :--- | :--- | :--- |
| **Channels** | **Amazon US, Walmart US, Google Shopping US** | Multi-channel (per-seat) | Fragile per-site selectors | Amazon only *(BrandGuardKit sits **beside** Keepa & SP-API)* |
| **Pricing** | **`$0.12–$0.15/SKU` · `$0` when paused** | `$1,500–$3,000/mo` annual contracts | Proxy bills + broken parsers | Low monthly / Seller OAuth |
| **CAPTCHA handling** | **4-Way Switch (`INCONCLUSIVE` alerts ops at `$0.00`)** | Opaque crawl delays | `HTTP 200 OK` returns `[]` → fake "All Clear" | Official / cached Amazon feeds |
| **False positives** | **3-State Noise Gate** (Used, pack size, promos, allowlist) | Manual rules per portal | Binary `price < MAP` false alarms | Raw offer history |
| **Proof seal** | **Offline RFC 8785 JCS SHA-256** (MIT verifier) | Portal screenshots | Cropped screenshots | Price charts |
| **Interfaces** | **MCP, CLI, 16 n8n flows, 0-dep node, Skill** | Web portal first | Custom glue scripts | API / browser extension |

---

## What lives in this repo

| Path | License | Purpose |
| :--- | :--- | :--- |
| [`packages/n8n-nodes-brandguardkit`](./packages/n8n-nodes-brandguardkit) | MIT | Zero-dependency n8n community node (`"dependencies": {}`, `usableAsTool: true`, `n8n.strict: true`) |
| [`packages/cli`](./packages/cli) | MIT | Thin CLI (`brandguardkit`) with `init` and all 9 API commands |
| [`templates/n8n`](./templates/n8n) | MIT | 16 n8n workflow JSONs (`11` Track A zero-install Cloud + `5` Track B native node) |
| [`verifier/verify-receipt.mjs`](./verifier/verify-receipt.mjs) | MIT | Standalone 39-line RFC 8785 JCS SHA-256 offline receipt verifier |
| [`examples/`](./examples/) | MIT | Zero-dep Node 22, Python 3, MCP config, and weekly GitHub Action starters |
| [`skills/brandguardkit/SKILL.md`](./skills/brandguardkit/SKILL.md) | MIT | Universal Agent Skill (`npx skills add inohill/brandguardkit-toolkit`) |
| [`.claude-plugin/`](./.claude-plugin/) | MIT | Claude Code plugin and marketplace manifest (`plugin.json`, `marketplace.json`) |
| [`server.json`](./server.json) & [`context7.json`](./context7.json) | MIT | Official MCP Registry manifest (`com.knovalabs/brandguardkit`) and Context7 config |
| [`AGENTS.md`](./AGENTS.md), [`CLAUDE.md`](./CLAUDE.md), [`llms.txt`](./llms.txt), [`n8n-llms.txt`](./n8n-llms.txt) | MIT | Machine-readable specs for coding agents |

**Open-core split:** The hosted capture API and billing ledger stay private (same split as Stripe, Resend, and Exa). Every client surface, n8n node, workflow JSON, Agent Skill, and offline SHA-256 verifier stays MIT so you can inspect the code and verify receipts without trusting our servers.

---

## What BrandGuardKit refuses to do

Sending automated dealer warning blasts ruins wholesale relationships and creates legal exposure. By design, BrandGuardKit never:
- Emails sellers or sends automated MAP warnings
- Drafts cease-and-desist or Colgate letters
- Files or recommends Amazon Brand Registry IP complaints
- Lets an LLM guess prices or invent Buy Box causes

Every run produces structured proof: 3-lane offer verdicts (`comparable | needs_review | excluded`), wave diffs keyed by permanent Seller ID, neutral Test-Buy records keeping both matching and contrary observations, and an offline SHA-256 seal. Humans and counsel take it from there.

---

## Local verification and contributing

```bash
pnpm install
pnpm run verify                        # Typecheck, build, test CLI, n8n node, 16 templates, and verifier
node examples/node-scan-and-verify.mjs # Live $0.00 sandbox scan + offline SHA-256 check
```

Want a new connector or marketplace? Check [`ROADMAP.md`](./ROADMAP.md), vote in [Discussions](https://github.com/inohill/brandguardkit-toolkit/discussions), or pick up a [`good first issue`](https://github.com/inohill/brandguardkit-toolkit/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

---

## Star History

<p align="center">
  <a href="https://star-history.com/#inohill/brandguardkit-toolkit&Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=inohill/brandguardkit-toolkit&type=Date&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=inohill/brandguardkit-toolkit&type=Date" />
      <img alt="BrandGuardKit Toolkit Star History Chart" src="https://api.star-history.com/svg?repos=inohill/brandguardkit-toolkit&type=Date" width="85%" />
    </picture>
  </a>
</p>
