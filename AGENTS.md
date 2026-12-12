# AGENTS.md — BrandGuardKit Toolkit (Public MIT Repository)

This repository contains the **public MIT client surfaces** for [BrandGuardKit](https://brandguardkit.knovalabs.com) by KnovaLabs:
- `packages/n8n-nodes-brandguardkit`: Zero-dependency n8n community node (`usableAsTool: true`, `n8n.strict: true`).
- `packages/cli`: Thin context-safe CLI (`brandguardkit`, runtime deps: `commander`, `proper-lockfile`).
- `templates/n8n`: 10 Creator-Portal-verified dual-track n8n workflow templates (`cloud-01..05` built-in core nodes + `01..05` native node).
- `verifier/verify-receipt.mjs`: Zero-dependency standalone RFC 8785 (JCS) SHA-256 receipt verifier.
- `skills/brandguardkit/SKILL.md`: Universal Agent Skill (`npx skills add inohill/brandguardkit-toolkit`).
- `llms.txt` & `n8n-llms.txt`: Machine-readable API, MCP, and n8n AI Workflow Builder specs.

## Hard Architectural Invariants
1. **Zero runtime dependencies in `packages/n8n-nodes-brandguardkit`:** `"dependencies": {}` is enforced by `pnpm --filter @brandguardkit/n8n-nodes-brandguardkit run lint:n8n` for n8n Cloud verification.
2. **Never use per-run execution IDs as `Idempotency-Key`:** Every template and client call must use a caller-persisted logical key (`<brand_id>-<asin>-<YYYY-WW>`).
3. **Zero secrets or `pinData` in templates:** All 10 n8n templates must pass `packages/n8n-nodes-brandguardkit/tests/templates.test.mjs` with zero hardcoded keys and zero `pinData`.
4. **Strict Evidence-Export-Only boundary:** Never add automated seller email senders, Colgate/C&D letter generators, or Brand Registry filing actions.

## Verification Commands
```bash
pnpm run verify
```
Runs:
- `pnpm --filter @brandguardkit/n8n-nodes-brandguardkit run test`
- `pnpm --filter @brandguardkit/n8n-nodes-brandguardkit run lint:n8n`
- `pnpm --filter brandguardkit run typecheck && pnpm --filter brandguardkit run build && pnpm --filter brandguardkit run check:publishable`
- `node --test verifier/verify-receipt.test.mjs`
