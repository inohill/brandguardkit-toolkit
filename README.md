<!-- mcp-name: com.knovalabs/brandguardkit -->

<p align="center">
  <a href="https://brandguardkit.knovalabs.com/?ref=github-readme-banner">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg" />
      <img alt="BrandGuardKit Toolkit by KnovaLabs — Amazon, Walmart & Google MAP proof for agencies, n8n & AI agents" src="./assets/banner-light.svg" width="100%" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/brandguardkit"><img src="https://img.shields.io/npm/v/brandguardkit?label=cli&color=6E34D6&style=flat-square" alt="npm brandguardkit CLI version" /></a>
  <a href="https://www.npmjs.com/package/@brandguardkit/n8n-nodes-brandguardkit"><img src="https://img.shields.io/npm/v/@brandguardkit/n8n-nodes-brandguardkit?label=n8n%20node&color=EA4B71&style=flat-square" alt="npm n8n community node version" /></a>
  <a href="https://www.npmjs.com/package/brandguardkit"><img src="https://img.shields.io/npm/dm/brandguardkit?label=downloads&color=160F21&style=flat-square" alt="npm monthly downloads" /></a>
  <a href="https://github.com/inohill/brandguardkit-toolkit/releases"><img src="https://img.shields.io/github/v/release/inohill/brandguardkit-toolkit?color=6E34D6&style=flat-square" alt="Latest GitHub release" /></a>
  <a href="./packages/n8n-nodes-brandguardkit/package.json"><img src="https://img.shields.io/badge/runtime%20deps-0-0F6E4A?style=flat-square" alt="Zero external runtime dependencies" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-160F21?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="cursor://anysphere.cursor-deeplink/mcp/install?name=brandguardkit&config=eyJ1cmwiOiJodHRwczovL2JyYW5kZ3VhcmRraXQua25vdmFsYWJzLmNvbS9tY3AifQ==">
    <img src="https://img.shields.io/badge/Cursor-Install%20MCP%20(1--Click)-6E34D6?style=for-the-badge" alt="Install BrandGuardKit MCP in Cursor" />
  </a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=brandguardkit&config=%7B%22name%22%3A%22brandguardkit%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fbrandguardkit.knovalabs.com%2Fmcp%22%7D">
    <img src="https://img.shields.io/badge/VS%20Code-Install%20MCP-007ACC?style=for-the-badge" alt="Install BrandGuardKit MCP in VS Code" />
  </a>
  <a href="https://brandguardkit.knovalabs.com/templates?ref=github-readme-cta">
    <img src="https://img.shields.io/badge/n8n%20Studio-16%20Flagship%20Flows-EA4B71?style=for-the-badge" alt="Open Interactive n8n Workflow Studio" />
  </a>
  <a href="https://brandguardkit.knovalabs.com/billing?ref=github-readme-cta">
    <img src="https://img.shields.io/badge/Claim%20%241.00%20Free-6%20Live%20SKUs%20%E2%86%92-0F6E4A?style=for-the-badge" alt="Claim $1.00 Free Starter Credit" />
  </a>
</p>

<p align="center">
  <a href="https://brandguardkit.knovalabs.com/?ref=github-readme-nav"><b>Live $0 Sandbox</b></a> ·
  <a href="https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-nav">Sample Client Brief</a> ·
  <a href="https://brandguardkit.knovalabs.com/templates?ref=github-readme-nav">16 n8n Workflows</a> ·
  <a href="https://brandguardkit.knovalabs.com/guides?ref=github-readme-nav">9 Field Guides</a> ·
  <a href="https://brandguardkit.knovalabs.com/tools/map-evidence-verifier?ref=github-readme-nav">Offline SHA-256 Verifier</a> ·
  <a href="./llms.txt"><code>/llms.txt</code></a> ·
  <a href="https://github.com/inohill/brandguardkit-toolkit/discussions">Discussions</a>
</p>

---

**BrandGuardKit** is a pay-per-call, agent-native **Minimum Advertised Price (MAP) compliance evidence engine** watching **Amazon US, Walmart US, and Google Shopping US** together — with deterministic 3-lane noise filtering, **16 zero-install Flagship n8n workflows**, a **hosted Streamable-HTTP MCP server**, a **thin CLI + Agent Skill**, and an **offline RFC 8785 JCS SHA-256 verifier**.

- **[Claim $1.00 free starter credit](https://brandguardkit.knovalabs.com/billing?ref=github-readme-lead)** (6 live 3-channel SKU checks, zero card required · `$0.00` during paused months)
- **[Test the live `$0.00` keyless sandbox](https://brandguardkit.knovalabs.com/?ref=github-readme-sandbox)** or inspect a **[live white-label Editorial Client Brief](https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-brief)** before signing up

---

## See It in 6 Seconds (Zero Signup · `$0.00` Keyless Demo)

<p align="center">
  <img src="./assets/demo-cli-verify.gif" alt="BrandGuardKit CLI 3-channel MAP scan and offline RFC 8785 SHA-256 verification demo" width="88%" />
</p>

<p align="center">
  <a href="https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-preview">
    <img src="./assets/editorial-brief-preview.png" alt="BrandGuardKit White-Label Editorial Client Brief preview" width="88%" />
  </a>
  <br />
  <sub>Real white-label Editorial Client Brief generated by <code>cloud-01</code> &amp; <code>/v1/evidence</code> — <a href="https://brandguardkit.knovalabs.com/sample-report.html?ref=github-readme-preview">try the live interactive brief customizer →</a></sub>
</p>

---

## How the Deterministic Proof Pipeline Works

```mermaid
flowchart LR
  A["Amazon US · Walmart US · Google Shopping US"] --> B["3-State Noise Gate"]
  B --> C{"4-Way Verdict Switch"}
  C -->|"Confirmed Breaks"| D["Editorial PDF Brief + SHA-256 Seal"]
  C -->|"Needs Human Review"| E["Private Slack / Ops Triage Gate"]
  C -->|"Verified Clean"| F["Clean Log + Filtered Noise Count"]
  C -->|"Inconclusive / Blocked"| G["Ops Retry Alert ($0.00 · No Fake Green)"]
```

---

## Choose Your Surface (MCP vs. CLI + Skill vs. n8n)

Different teams and coding agents need different interfaces. Every surface speaks the exact same contract and runs at **`$0.00` in keyless `demo: true` mode**:

| Surface | Best For | Install / Connect | Why Pick This |
| :--- | :--- | :--- | :--- |
| **CLI + Agent Skill** | Claude Code, Codex, Antigravity, CI scripts | `npx skills add inohill/brandguardkit-toolkit`<br>`npx -y brandguardkit@latest init` | Ultra token-efficient (`< 700` tokens/SKU), zero schema bloat in context windows, local `.brandguardkit/` disk spillover |
| **Hosted MCP Server** | Cursor, Claude Desktop, VS Code, Windsurf, n8n AI Agent | `https://brandguardkit.knovalabs.com/mcp` | Zero install, Streamable-HTTP, read-only prompt-injection isolation, binding `quote` + `max_credits` |
| **16 Track A n8n Cloud Flows** | Agencies & ops teams on n8n Cloud or self-hosted | `Cmd+V` any JSON from [`templates/n8n/`](./templates/n8n/) | **100% built-in core nodes** (zero community install), `18–26` nodes, 4-Way Verdict Switch, ready in 10 seconds |
| **Track B n8n Node** | Power n8n builders & AI Agent tool calls | `@brandguardkit/n8n-nodes-brandguardkit` | **0 external runtime deps**, `usableAsTool: true`, automatic `202 PENDING` polling & `409` recovery |

---

## 30-Second Quickstart (Pick Your Stack)

<details open>
<summary><b>1. Claude Code (MCP + Plugin Marketplace + Universal Skill)</b></summary>

```bash
# Option A: Connect Hosted Streamable-HTTP MCP in one line
claude mcp add --transport http brandguardkit https://brandguardkit.knovalabs.com/mcp

# Option B: Install directly from this repo's Claude Code plugin marketplace
claude plugin marketplace add inohill/brandguardkit-toolkit
claude plugin install brandguardkit@brandguardkit-marketplace

# Option C: Install the universal Agent Skill across Claude Code, Cursor, Codex & Antigravity
npx skills add inohill/brandguardkit-toolkit
```
</details>

<details>
<summary><b>2. Cursor, VS Code & Windsurf (1-Click or <code>mcp.json</code>)</b></summary>

Use the **Cursor** or **VS Code** 1-click buttons at the top of this README, or drop [`examples/mcp-configs/cursor-mcp.json`](./examples/mcp-configs/cursor-mcp.json) / [`examples/mcp-configs/vscode-mcp.json`](./examples/mcp-configs/vscode-mcp.json) into your editor:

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
<summary><b>3. n8n Cloud or Self-Hosted (10 Seconds · Zero Community Install)</b></summary>

1. Open the **[Interactive n8n Studio](https://brandguardkit.knovalabs.com/templates?ref=github-readme-qs)** or copy any `cloud-*.json` file in [`templates/n8n/`](./templates/n8n/).
2. Paste onto any blank n8n canvas (`Cmd+V` / `Ctrl+V`).
3. Click **Test Workflow** — runs a live `$0.00` 3-channel check (`demo: true`) across Amazon US, Walmart US, and Google Shopping US immediately.
</details>

<details>
<summary><b>4. Node.js, Python & Standalone Offline SHA-256 Verification ($0.00 Live)</b></summary>

Both runnable examples below use **zero third-party dependencies** and run live against our `$0.00` keyless sandbox:

```bash
# Node 22+: Quote -> 3-Channel Scan -> Offline RFC 8785 JCS SHA-256 Verification
node examples/node-scan-and-verify.mjs

# Python 3 stdlib-only: Quote -> 3-Channel Scan
python3 examples/python-map-check.py
```

Expected verification output:
```text
1. Quote OK -> quote_id=q_demo_..., credits_required=0
2. Scan OK  -> snapshot_id=snp_..., confirmed=2, needs_review=3, excluded=1
3. Offline RFC 8785 SHA-256 -> VERIFIED (INTACT) sha256:...
```
</details>

<details>
<summary><b>5. Scheduled Weekly Check in Your Own GitHub Repo</b></summary>

Copy [`examples/github-action-weekly-map.yml`](./examples/github-action-weekly-map.yml) into `.github/workflows/weekly-map-audit.yml` in your own repo. It uses logical weekly `Idempotency-Key` headers (`brand-asin-yyyy-WW`) so retries never double-bill.
</details>

---

## All 16 Flagship MIT n8n Workflows (`18–26` Nodes Each)

Every Track A workflow uses **100% built-in n8n core nodes**, a **4-Way Verdict Switch** (`Confirmed / Needs Review / Verified Clean / Inconclusive`), logical weekly idempotency keys, 3-tier error safety nets, and pre-wired `$0.00` `demo: true` execution.

### Core Dual-Track Flagships (`01`–`05`)

| # | Flagship Workflow | Track A (Zero-Install Cloud) | Track B (Native Node) | Interactive Preview |
| :- | :--- | :--- | :--- | :--- |
| **01** | **White-Label Agency MAP Audit Portal** (`26` nodes) | [`cloud-01`](./templates/n8n/cloud-01-whitelabel-map-audit-portal.json) | [`01-weekly`](./templates/n8n/01-weekly-amazon-map-evidence-report.json) | [Live Demo →](https://brandguardkit.knovalabs.com/templates/whitelabel-map-audit-portal?ref=github-readme-table) |
| **02** | **Self-Learning Slack HITL MAP Triage** (`20` nodes) | [`cloud-02`](./templates/n8n/cloud-02-hitl-self-learning-map-triage.json) | [`02-diff`](./templates/n8n/02-new-and-resolved-below-map-diff-alert.json) | [Live Demo →](https://brandguardkit.knovalabs.com/templates/hitl-slack-map-triage?ref=github-readme-table) |
| **03** | **2-Way AI Brand Protection Analyst (MCP)** (`18` nodes) | [`cloud-03`](./templates/n8n/cloud-03-two-way-mcp-brand-analyst.json) | [`03-agent`](./templates/n8n/03-ai-brand-protection-analyst-agent.json) | [Live Demo →](https://brandguardkit.knovalabs.com/templates/two-way-mcp-brand-analyst?ref=github-readme-table) |
| **04** | **Wave Strike & Recovery Diff Ledger** (`21` nodes) | [`cloud-04`](./templates/n8n/cloud-04-wave-diff-strike-recovery-ledger.json) | [`04-promo`](./templates/n8n/04-promo-safe-map-audit.json) | [Live Demo →](https://brandguardkit.knovalabs.com/templates/wave-diff-strike-recovery-ledger?ref=github-readme-table) |
| **05** | **Promo-Safe Digest & Neutral Counsel Pack** (`18` nodes) | [`cloud-05`](./templates/n8n/cloud-05-promo-safe-executive-digest-counsel-pack.json) | [`05-counsel`](./templates/n8n/05-neutral-test-buy-intake-queue.json) | [Live Demo →](https://brandguardkit.knovalabs.com/templates/promo-safe-executive-digest-counsel-pack?ref=github-readme-table) |

### Phase-3 Destination Connector Flagships (`06`–`11` · Zero-Install Cloud JSONs)

| # | Destination | Workflow JSON | What It Delivers | Interactive Preview |
| :- | :--- | :--- | :--- | :--- |
| **06** | **Notion** | [`cloud-06-notion`](./templates/n8n/cloud-06-notion-map-violation-database-sync.json) | Clean Notion Strike Database pages with Permanent Seller IDs, MAP gap %, and SHA-256 links | [Live Demo →](https://brandguardkit.knovalabs.com/templates/notion-map-violation-database?ref=github-readme-table) |
| **07** | **Airtable** | [`cloud-07-airtable`](./templates/n8n/cloud-07-airtable-agency-map-ledger.json) | Deduplicated multi-brand agency ledger with idempotent weekly upserts | [Live Demo →](https://brandguardkit.knovalabs.com/templates/airtable-agency-map-ledger?ref=github-readme-table) |
| **08** | **Microsoft Teams** | [`cloud-08-teams`](./templates/n8n/cloud-08-microsoft-teams-map-brief-card.json) | Boardroom-clean Adaptive Card v1.5 with KPIs and 1-click receipt verification | [Live Demo →](https://brandguardkit.knovalabs.com/templates/microsoft-teams-map-brief-card?ref=github-readme-table) |
| **09** | **ClickUp** | [`cloud-09-clickup`](./templates/n8n/cloud-09-clickup-map-escalation-tasks.json) | Prioritized escalation tasks with neutral test-buy checklists on confirmed breaks | [Live Demo →](https://brandguardkit.knovalabs.com/templates/clickup-map-escalation-tasks?ref=github-readme-table) |
| **10** | **Gmail** | [`cloud-10-gmail`](./templates/n8n/cloud-10-gmail-monday-client-map-digest.json) | Branded Monday morning HTML executive digest with false alarms stripped | [Live Demo →](https://brandguardkit.knovalabs.com/templates/gmail-monday-client-map-digest?ref=github-readme-table) |
| **11** | **Google Sheets** | [`cloud-11-sheets`](./templates/n8n/cloud-11-google-sheets-multi-sku-roster-audit.json) | Pivot-ready 14-column multi-SKU audit rows & CSV export with zero re-billing | [Live Demo →](https://brandguardkit.knovalabs.com/templates/google-sheets-multi-sku-roster-audit?ref=github-readme-table) |

> **AI Workflow Builders (`n8n-mcp`, Claude Code, Cursor):** Point your agent at [`./n8n-llms.txt`](./n8n-llms.txt) or [`./context7.json`](./context7.json) for copy-ready node schemas, idempotency rules, and Context7 documentation indexing.

---

## How BrandGuardKit Compares (Honest Architecture Tradeoffs)

| Capability | **BrandGuardKit** | Legacy MAP Portals *(TrackStreet, Wiser, MAPP Trap)* | DIY n8n / Python Scrapers | Keepa & Amazon SP-API |
| :--- | :--- | :--- | :--- | :--- |
| **Channels Watched Together** | **Amazon US + Walmart US + Google Shopping US** | Multi-channel (seat-gated) | Brittle per-site selectors | Amazon only *(BrandGuardKit sits **beside** Keepa & SP-API)* |
| **Pricing Model** | **Pay-per-call (`$0.12–$0.15/SKU`) · `$0` when paused** | `$1,500–$3,000/mo` annual seat contracts | Proxy bills + maintenance hours | Low monthly / OAuth per seller |
| **Anti-Bot / CAPTCHA Honesty** | **4-Way Switch (`INCONCLUSIVE` alerts ops at `$0.00`)** | Opaque portal lag | Silent `HTTP 200 OK` fake "All Clear" | Official / cached Amazon feeds |
| **False-Positive Protection** | **Deterministic 3-State Noise Gate** (Used, packs, promos, allowlist) | Manual rules per portal | Binary `price < MAP` false alarms | Raw offer history |
| **Tamper-Proof Proof** | **Offline RFC 8785 JCS SHA-256 Seal** (open MIT verifier) | Proprietary screenshots | Cropped screenshots | Charts only |
| **Workflow & AI Native** | **MCP + CLI + 16 n8n Flows + 0-Dep Node + Skill** | Dashboard-first | Custom glue code | API / extension |

---

## Repository Structure (Open Thin Surfaces / Private Hosted Core)

| Path | License | Purpose |
| :--- | :--- | :--- |
| [`packages/n8n-nodes-brandguardkit`](./packages/n8n-nodes-brandguardkit) | MIT | Zero-dependency n8n Community Node (`"dependencies": {}`, `usableAsTool: true`, `n8n.strict: true`) |
| [`packages/cli`](./packages/cli) | MIT | Thin context-safe CLI (`brandguardkit`) with `init` + all 9 API ops |
| [`templates/n8n`](./templates/n8n) | MIT | All 16 Flagship n8n workflow JSONs (`11` Track A zero-install Cloud + `5` Track B native node) |
| [`verifier/verify-receipt.mjs`](./verifier/verify-receipt.mjs) | MIT | Zero-dependency 39-line RFC 8785 JCS SHA-256 offline receipt verifier |
| [`examples/`](./examples/) | MIT | Runnable zero-dep Node 22, Python 3, MCP config, and scheduled GitHub Action starters |
| [`skills/brandguardkit/SKILL.md`](./skills/brandguardkit/SKILL.md) | MIT | Universal AI Agent Skill (`npx skills add inohill/brandguardkit-toolkit`) |
| [`.claude-plugin/`](./.claude-plugin/) | MIT | Claude Code plugin + marketplace manifest (`plugin.json` & `marketplace.json`) |
| [`server.json`](./server.json) & [`context7.json`](./context7.json) | MIT | Official MCP Registry descriptor (`com.knovalabs/brandguardkit`) & Context7 indexing config |
| [`AGENTS.md`](./AGENTS.md), [`CLAUDE.md`](./CLAUDE.md), [`llms.txt`](./llms.txt), [`n8n-llms.txt`](./n8n-llms.txt) | MIT | Machine-readable engineering & workflow specs for coding agents |

> **Why is the hosted API backend private?** Following the standard open-core split (Stripe, Resend, Tavily, Exa), the commercial API, billing ledger, and upstream capture routing stay private, while every client surface, n8n node, workflow template, AI skill, and cryptographic receipt verifier is 100% open-source MIT so anyone can audit security and verify SHA-256 proofs offline.

---

## Strict Evidence-Export-Only Scope (By Design)

To protect agencies and brands from dealer backlash and unauthorized practice of law, BrandGuardKit intentionally **refuses** to:
- Send automated seller warning email blasts
- Draft cease-and-desist or Colgate letters
- File or recommend Amazon Brand Registry IP complaints
- Guess prices with LLMs or assert causal Buy-Box ownership

Instead, every check produces a deterministic 3-lane classification (`comparable | needs_review | excluded`), immutable wave-over-wave diffs indexed by permanent marketplace Seller IDs, neutral Test-Buy records preserving both matching and contrary evidence, and an offline-verifiable RFC 8785 JCS SHA-256 seal.

---

## Local Verification & Contributing

```bash
pnpm install
pnpm run verify                        # Typecheck, build, test CLI + n8n node + 16 templates + verifier
node examples/node-scan-and-verify.mjs # Live $0.00 keyless demo scan + offline SHA-256 verification
```

Want a new CRM, warehouse, or marketplace connector? Check [`ROADMAP.md`](./ROADMAP.md), vote in [Discussions](https://github.com/inohill/brandguardkit-toolkit/discussions), or open a [Connector Request](https://github.com/inohill/brandguardkit-toolkit/issues/new?template=connector-request.yml).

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
