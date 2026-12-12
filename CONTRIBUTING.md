# Contributing to BrandGuardKit Toolkit

Thank you for helping make MAP compliance proof cleaner, faster, and more reliable for agencies and AI agents.

## Local Setup
Requires **Node.js 22+** and **pnpm 10+**:
```bash
pnpm install
pnpm run verify
```

## Non-Negotiable Guidelines
1. **Keep `@brandguardkit/n8n-nodes-brandguardkit` at 0 runtime dependencies** (`"dependencies": {}` in `package.json`). This is mandatory for n8n Cloud verification.
2. **All n8n workflow templates must pass Creator Portal review gates:**
   - Top-left master yellow Sticky Note (`color: 3`) with `### How it works`, `### Setup`, and `#full-width` cover banner.
   - Zero `pinData`, zero hardcoded secrets, zero generic node names (`HTTP Request 1`, `IF 1`), and zero per-run execution IDs as `Idempotency-Key`.
   - Active `demo: true` zero-credential test path.
3. **Respect the Evidence-Export-Only Scope:** We do not accept PRs that add automated dealer warning emails, cease-and-desist/Colgate letter drafting, or Amazon Brand Registry IP complaint filing.

## Submitting a Pull Request
1. Fork the repository and create a feature branch.
2. Run `pnpm run verify` locally and ensure every check passes.
3. Open a PR using the repository pull request template.
