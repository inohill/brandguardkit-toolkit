# BrandGuardKit Toolkit — Claude Code & AI Agent Instructions

This repository holds all **MIT-licensed public client surfaces** for [BrandGuardKit by KnovaLabs](https://brandguardkit.knovalabs.com):
- Hosted Streamable-HTTP MCP server: `https://brandguardkit.knovalabs.com/mcp`
- Thin CLI (`brandguardkit`): [`packages/cli/`](./packages/cli/)
- Zero-dependency n8n Community Node (`@brandguardkit/n8n-nodes-brandguardkit`): [`packages/n8n-nodes-brandguardkit/`](./packages/n8n-nodes-brandguardkit/)
- 16 Flagship MIT n8n Workflows (`11` Track A zero-install Cloud JSONs + `5` Track B native node JSONs): [`templates/n8n/`](./templates/n8n/)
- Standalone offline RFC 8785 JCS SHA-256 receipt verifier: [`verifier/verify-receipt.mjs`](./verifier/verify-receipt.mjs)
- Universal Agent Skill: [`skills/brandguardkit/SKILL.md`](./skills/brandguardkit/SKILL.md)

## Quick Commands
```bash
pnpm install
pnpm run verify                                   # Typecheck, build, test CLI + n8n + verifier
node examples/node-scan-and-verify.mjs            # Live $0.00 keyless demo scan + SHA-256 check
python3 examples/python-map-check.py              # Zero-dep Python 3 live $0.00 demo scan
```

## Non-Negotiable Engineering & Scope Rules
1. **Quote Before Spend:** Always call `POST /v1/quote` (`0` credits) before `POST /v1/scans` and pass `quote_id` + `max_credits`.
2. **Logical Idempotency Keys:** Bind `Idempotency-Key` to `brand_id-asin-yyyy-WW` (never per-run execution IDs).
3. **Zero External Runtime Dependencies on n8n Node:** `packages/n8n-nodes-brandguardkit/package.json` MUST keep `"dependencies": {}`.
4. **Strict Evidence-Export-Only Scope:** Never add automated reseller warning email bots, cease-and-desist/Colgate letter drafters, or Amazon Brand Registry IP complaint filing.
5. **No Secrets in Git:** Never hardcode `X-API-Key` values; use `BRANDGUARDKIT_API_KEY` env vars or `demo: true` for `$0.00` testing.

For full machine-readable API & workflow specs, read [`llms.txt`](./llms.txt), [`llms-full.txt`](./llms-full.txt), and [`n8n-llms.txt`](./n8n-llms.txt).
