# BrandGuardKit Toolkit — Public Roadmap

We build BrandGuardKit openly around real agency and workflow-builder demand. Vote on upcoming connectors or propose a new destination in [GitHub Discussions](https://github.com/inohill/brandguardkit-toolkit/discussions) or open a [Connector Request](https://github.com/inohill/brandguardkit-toolkit/issues/new?template=connector-request.yml).

## Shipped (`v1.3`)
- [x] **3-Channel Deterministic MAP Proof** — Amazon US, Walmart US, and Google Shopping US normalized in one pass
- [x] **3-State Noise Gate** — Separates Confirmed Violations, Needs Human Review, and Filtered Noise (Used returns, pack-size mismatches, active promos, authorized allowlists)
- [x] **Offline RFC 8785 JCS SHA-256 Verifier** — 39-line standalone MIT script (`verifier/verify-receipt.mjs`) + local browser verifier
- [x] **Hosted Streamable-HTTP MCP Server** (`https://brandguardkit.knovalabs.com/mcp`) + `brandguardkit` CLI + `SKILL.md` + Claude Code Marketplace plugin
- [x] **Zero-Dependency n8n Community Node** (`@brandguardkit/n8n-nodes-brandguardkit`, `0` runtime deps, `usableAsTool: true`)
- [x] **16 Flagship MIT n8n Workflows** (`18–26` nodes each, 4-Way Verdict Switch, `demo: true` at `$0.00`):
  - [x] White-Label Agency MAP Audit Portal (Web Form → Editorial PDF Brief)
  - [x] Self-Learning Slack HITL Triage & 1-Click Allowlist Patch
  - [x] 2-Way AI Brand Protection Analyst (Hosted MCP + Policy Guardrails)
  - [x] Wave-Over-Wave Strike & Recovery Ledger (Permanent Seller IDs)
  - [x] Promo-Safe Executive Digest & Neutral Counsel Test-Buy Pack
  - [x] Destination Connectors: **Notion**, **Airtable**, **Microsoft Teams**, **ClickUp**, **Gmail**, **Google Sheets**

## Next Up (Vote in Discussions)
- [ ] **CRM & Ops Connectors:** HubSpot Deal/Company MAP Alerts, Linear Triage Issues, Monday.com Boards, Asana Tasks
- [ ] **Data Warehouse Sinks:** BigQuery & Snowflake weekly MAP snapshot loaders
- [ ] **Additional Marketplaces:** Amazon CA / UK / DE, Target US, Best Buy US
- [ ] **Official Ecosystem Listings:** n8n Verified Community Node review, Official MCP Registry (`com.knovalabs/brandguardkit`), Glama & Context7 verified indexing
- [ ] **Empirical 30-SKU US CPG Noise Benchmark:** Open dataset measuring real false-positive rates across Amazon, Walmart, and Google Shopping

## Deliberately Out of Scope (Permanent Boundary)
To protect agencies and brands from dealer backlash and unauthorized practice of law, BrandGuardKit will **never** build:
- Automated dealer warning email blasts
- Automated cease-and-desist / Colgate letter generation
- Automated Amazon Brand Registry IP complaint filing
