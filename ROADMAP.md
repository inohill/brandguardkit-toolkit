# Roadmap

We build this toolkit around what agencies and workflow builders ask for. Vote on connectors in [Discussions](https://github.com/inohill/brandguardkit-toolkit/discussions) or open a [Connector Request](https://github.com/inohill/brandguardkit-toolkit/issues/new?template=connector-request.yml).

## Shipped (`v1.3`)
- [x] **3-Channel MAP Proof:** Amazon US, Walmart US, and Google Shopping US checked together
- [x] **3-State Noise Gate:** Separates confirmed breaks from Used returns, wrong pack sizes, active promos, and approved dealers
- [x] **Offline RFC 8785 JCS SHA-256 Verifier:** 39-line standalone MIT script (`verifier/verify-receipt.mjs`) and local browser tool
- [x] **Hosted MCP + CLI + Skill:** Streamable-HTTP at `https://brandguardkit.knovalabs.com/mcp`, `brandguardkit` CLI, `SKILL.md`, and Claude Code marketplace plugin
- [x] **Zero-Dep n8n Community Node:** `@brandguardkit/n8n-nodes-brandguardkit` (`0` runtime deps, `usableAsTool: true`)
- [x] **16 n8n Workflows (`18–26` nodes each, `$0.00` demo mode):**
  - [x] White-Label Agency MAP Audit Portal (Web Form to printable PDF brief)
  - [x] Slack Human-in-the-Loop Triage & 1-Click Allowlist Patch
  - [x] AI Brand Protection Analyst (Hosted MCP with policy guardrails)
  - [x] Wave-Over-Wave Strike & Recovery Ledger (permanent Seller IDs)
  - [x] Promo-Safe Executive Digest & Neutral Counsel Test-Buy Pack
  - [x] Connectors: **Notion**, **Airtable**, **Microsoft Teams**, **ClickUp**, **Gmail**, **Google Sheets**

- [x] **Official MCP Registry:** Published live as `com.knovalabs/brandguardkit` (`v1.3.2`)
- [x] **Open 30-SKU US CPG MAP Noise Dataset:** Anonymized live benchmark measuring `78.8%` non-actionable noise across `1,122` below-floor offers ([`benchmarks/2026-map-noise-benchmark.json`](./benchmarks/2026-map-noise-benchmark.json))

## Up next (vote in Discussions)
- [ ] **CRM & Issue Trackers:** HubSpot (`#7`), Linear (`#8`), Monday.com, Asana
- [ ] **Agent SDK Examples:** LangGraph / OpenAI Agents SDK (`#9`)
- [ ] **Warehouse Sinks:** BigQuery and Snowflake weekly snapshot loaders
- [ ] **More Marketplaces:** Amazon CA / UK / DE, Target US, Best Buy US
- [ ] **Remaining Ecosystem Listings:** n8n Verified Creator templates, Glama, Context7

## Permanent scope boundaries
BrandGuardKit will never build:
- Automated dealer warning email blasts
- Cease-and-desist or Colgate letter generators
- Automated Amazon Brand Registry IP complaint filing
