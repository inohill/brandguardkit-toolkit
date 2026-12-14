# `@brandguardkit/n8n-nodes-brandguardkit`

**Official BrandGuardKit community node for n8n — deterministic advertised-price (MAP) evidence monitoring with zero external runtime dependencies and native AI Agent tool support (`usableAsTool: true`).**

- **n8n Cloud Verification Ready:** `"dependencies": {}` (strictly zero external runtime dependencies), `MIT` license, `n8n.strict: true`, light + dark SVG icons, programmatic HTTP transport, and npm `--provenance` publishing.
- **AI Agent Native (`usableAsTool: true`):** Attach BrandGuardKit directly to n8n AI Agent workflows with `$fromAI()`-compatible parameter descriptions.
- **Keyless 10-Second Demo Mode (`demo: true`):** Test all **16 included Flagship workflow templates** (`11` zero-install Track A Cloud JSONs + `5` Track B native node JSONs, `18–26` nodes each) immediately with **zero credentials and `$0` spend** before connecting your Bearer API key.

---

## Supported Operations (All 9)

| Operation | Credits | Credentials | Description |
|---|---|---|---|
| **Get Pricing** | `0` | Optional (keyless) | Inspect live pricing, packs, and `active_channels[]` |
| **Get Balance** | `0` | Required | Check available credits, held credits, and daily cap remaining |
| **Quote** | `0` | Optional in `demo: true` | Request a binding 15-minute credit quote before `Scan` or `Diff` |
| **Scan** | `15` live (`0` demo/replay) | Optional in `demo: true` | Run deterministic 3-bucket MAP compliance scan (`flagged_comparable`, `needs_review_offers`, `excluded_audit`) |
| **List Snapshots** | `0` | Optional in `demo: true` | List historical snapshots filtered by `brand_id` or `asin` |
| **Diff** | `5` live (`0` demo) | Optional in `demo: true` | Compute `added_violations[]`, `resolved_violations[]`, `policy_changed`, and `omitted_channels[]` |
| **Get Evidence** | `0` | Optional in `demo: true` | Fetch JSON/Markdown/HTML evidence dossier or auto-paginate named buckets (`prefilled_test_buy_records`, `excluded_audit`, etc.) with cursor-loop protection and `resume_offset` |
| **Get Operation** | `0` | Required | Reconcile 4-state status (`NOT_FOUND\|IN_FLIGHT\|COMPLETED\|FAILED`) within 72h window |
| **Report Issue** | `0` | Required | Submit structured classification/data feedback (5/hr rate limit) |

---

## Idempotency & Retry Safety (Important for Scheduled Workflows)

- **Always pass a caller-persisted logical `idempotencyKey`** per intended observation (for example, `={{ $json.brand_id + '-' + $json.asin + '-' + $json.week_key }}`).
- **NEVER use `$execution.id`** — if an n8n workflow restarts after a transient network error, `$execution.id` changes and could trigger a duplicate charge. The node explicitly rejects `$execution.id`.
- On HTTP `202 PENDING`, the transport automatically resends the identical request with the same `Idempotency-Key` (bounded to 60s / 30 attempts) and reconciles via `Get Operation` when authenticated.
- On HTTP `409 IDEMPOTENCY_KEY_CONFLICT`, the transport automatically reconciles via `Get Operation` and surfaces the prior operation status without blind-retrying.

---

## Included Zero-Credential Flagship Workflow Templates (`templates/`)

**Track B — Native Node Flagships (`01`..`05`):**
1. `01-weekly-amazon-map-evidence-report.json` — Weekly MAP scan + printable HTML evidence export.
2. `02-new-and-resolved-below-map-diff-alert.json` — Two-wave diff routing `added_violations[]`, `resolved_violations[]`, and `omitted_channels[]` coverage alerts.
3. `03-ai-brand-protection-analyst-agent.json` — AI Agent analyst template using `usableAsTool: true`.
4. `04-promo-safe-map-audit.json` — Scoped authorized holiday promo window exclusion audit.
5. `05-neutral-test-buy-intake-queue.json` — Auto-paginated `prefilled_test_buy_records` intake queue preserving both `observed_differences[]` and `contrary_or_matching_evidence[]`.

**Track A — Zero-Install n8n Cloud Flagships (`cloud-01`..`cloud-11`, 100% Core Nodes):**
- Core Flows: `cloud-01` White-Label MAP Audit Web App, `cloud-02` Self-Learning Slack HITL Triage, `cloud-03` 2-Way Hosted MCP Analyst, `cloud-04` Wave Strike & Recovery Ledger, `cloud-05` Promo-Safe Executive Digest & Counsel Pack
- Destination Connectors: `cloud-06` Notion, `cloud-07` Airtable, `cloud-08` Microsoft Teams, `cloud-09` ClickUp, `cloud-10` Gmail, `cloud-11` Google Sheets

Browse interactive live previews for all 16 templates at https://brandguardkit.knovalabs.com/templates.

---

## Credentials Setup (Live Mode Only)

1. Claim **$1.00 free starter credit** (6 live 3-channel SKU checks, no card required) at https://brandguardkit.knovalabs.com/billing.
2. In n8n, create a **BrandGuardKit API** credential (`brandGuardKitApi`).
3. Enter your Bearer **API Key** and **Base URL** (`https://brandguardkit.knovalabs.com`).
4. Click **Test** — n8n verifies against `GET /v1/balance` (`0` credits).

---

## Evidence-Export-Only Legal Boundary

BrandGuardKit v1 is a deterministic advertised-price evidence toolkit — **not** a law firm or seller-messaging bot. It never emails sellers, never drafts cease-and-desist/Colgate letters, never recommends Amazon Brand Registry IP filings, and never asserts Buy-Box ownership causes.

## License

MIT
