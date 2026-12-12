# `brandguardkit` CLI

**Context-safe advertised-price (MAP) evidence CLI for AI coding agents (Claude Code, Codex, Cursor, OpenClaw) and brand-management agency engineers.**

- **Minimal Footprint:** Strictly 2 runtime dependencies (`commander`, `proper-lockfile`), Node 22+ built-in `fetch`.
- **Context-Safe Default Disk Output:** Saves full evidence/scan payloads safely under `.brandguardkit/` (symlink-protected via `O_NOFOLLOW`) and prints a concise JSON pointer to stdout so coding agents never blow their context window. Pass `--stdout` to stream raw JSON/Markdown/HTML directly.
- **Zero-Key Sandbox (`--demo`):** Run a complete two-wave `quote → scan(w1) → scan(w2) → diff → evidence` loop at `$0` spend before buying a single credit pack.

---

## 60-Second Quickstart

### 1. Auto-Configure Local AI Agent MCP Clients (Never Writes Secrets to Disk)
```bash
npx -y brandguardkit@1.3.0 init
```
Safely locks and updates `~/.claude.json`, `~/.codex/config.toml`, `~/.cursor/mcp.json`, and `~/.openclaw/mcp.json` using `proper-lockfile` + atomic rename, referencing `${BRANDGUARD_API_KEY}` from your environment (never pasting live keys into chat or config files).

### 2. Run a Zero-Cost Keyless Demo Two-Wave Scan & Diff
```bash
# Discover live pricing & active cleared channels (0 credits)
npx -y brandguardkit@1.3.0 pricing --stdout

# Quote & run Wave 1 demo scan (0 credits)
Q1=$(npx -y brandguardkit@1.3.0 quote --demo --op scan --wave 1 --asin B0758JHZM3 --brand vitamix_us --map-floor 34995 --stdout | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).quote_id)")
npx -y brandguardkit@1.3.0 scan --demo --wave 1 --quote-id "$Q1" --max-credits 0 --idempotency-key demo-w1 --asin B0758JHZM3 --brand vitamix_us --map-floor 34995 --summary
```

---

## All 9 Operations

| Command | Credits | Auth | Description |
|---|---|---|---|
| `brandguardkit pricing` | `0` | Keyless | Live pricing, packs, and `active_channels[]` |
| `brandguardkit balance` | `0` | Bearer | Available credits, held credits, daily cap remaining |
| `brandguardkit quote` | `0` | Demo / Bearer | Binding 15-minute credit quote (`--op scan\|diff`) |
| `brandguardkit scan` | `15` live (`0` demo/replay) | Demo / Bearer | Noise-gated MAP scan (`--input <json\|@file>` required for live) |
| `brandguardkit list` | `0` | Demo / Bearer | List stored snapshots (`--brand`, `--asin`, `--since`, `--until`, `--cursor`) |
| `brandguardkit diff` | `5` live (`0` demo) | Demo / Bearer | Historical `added_violations[]`, `resolved_violations[]`, `omitted_channels[]` |
| `brandguardkit evidence <snapshotId>` | `0` | Demo / Bearer | Retrieve full dossier (`--format json\|markdown\|html`, `--max-items`, `--offset`) |
| `brandguardkit operation <key>` | `0` | Bearer | 4-state reconciliation (`NOT_FOUND\|IN_FLIGHT\|COMPLETED\|FAILED`, 72h window) |
| `brandguardkit report-issue` | `0` | Bearer | Report noise-gate/data issue (`--category`, `--note`, 5/hr limit) |

### Environment Variables
- `BRANDGUARD_BASE_URL` — API base URL (default: `https://brandguardkit-api.fly.dev`)
- `BRANDGUARD_API_KEY` — Live Bearer API key (not required for `pricing` or `--demo` operations)

---

## Pricing & Evidence Boundary

- **Prepaid Credits (`1 credit = $0.01 USD`):** `$5 / $10 / $25 / $50 / $200` packs never expire; deterministic FIFO 30-day unused credit refund guarantee; eligible verified accounts start with `$1.00` (`100` credits = 6 live scans) free.
- **Evidence Export & Human Review ONLY:** BrandGuardKit v1 never emails sellers, never drafts cease-and-desist/Colgate letters, never recommends Brand Registry IP filings, and never asserts Buy-Box ownership causes.

## License

MIT
