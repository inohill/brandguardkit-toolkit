# BrandGuardKit Toolkit: Coding Agent Instructions

This repo holds the **MIT-licensed public client surfaces** for [BrandGuardKit](https://brandguardkit.knovalabs.com):
- Hosted Streamable-HTTP MCP server: `https://brandguardkit.knovalabs.com/mcp`
- Thin CLI (`brandguardkit`): [`packages/cli/`](./packages/cli/)
- Zero-dependency n8n community node (`@brandguardkit/n8n-nodes-brandguardkit`): [`packages/n8n-nodes-brandguardkit/`](./packages/n8n-nodes-brandguardkit/)
- 16 n8n workflows (`11` Track A zero-install Cloud JSONs + `5` Track B native node JSONs): [`templates/n8n/`](./templates/n8n/)
- Standalone offline RFC 8785 JCS SHA-256 verifier: [`verifier/verify-receipt.mjs`](./verifier/verify-receipt.mjs)
- Universal Agent Skill: [`skills/brandguardkit/SKILL.md`](./skills/brandguardkit/SKILL.md)

## Quick commands
```bash
pnpm install
pnpm run verify                                   # Typecheck, build, test CLI, n8n node, 16 templates, and verifier
node examples/node-scan-and-verify.mjs            # Live $0.00 demo scan + offline SHA-256 verification
python3 examples/python-map-check.py              # Zero-dep Python 3 live $0.00 demo scan
```

## Guardrails (do not break)
1. **Quote before spend:** Call `POST /v1/quote` (`0` credits) before `POST /v1/scans` and pass `quote_id` + `max_credits`.
2. **Weekly idempotency keys:** Bind `Idempotency-Key` to `brand_id-asin-yyyy-WW`. Never use per-run execution IDs.
3. **Zero runtime deps on the n8n node:** Keep `"dependencies": {}` in `packages/n8n-nodes-brandguardkit/package.json`.
4. **Evidence export only:** Never add automated reseller warning emails, cease-and-desist drafters, or Brand Registry IP complaint filing.
5. **No secrets in git:** Use `BRANDGUARDKIT_API_KEY` env vars or `demo: true` for `$0.00` sandbox tests.

Full machine-readable specs live in [`llms.txt`](./llms.txt), [`llms-full.txt`](./llms-full.txt), and [`n8n-llms.txt`](./n8n-llms.txt).
