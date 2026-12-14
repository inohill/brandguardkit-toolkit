# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.3.x` | Yes |
| `< 1.3.0` | No |

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Report issues privately using either channel:
- **GitHub Private Vulnerability Reporting (Preferred):** https://github.com/inohill/brandguardkit-toolkit/security/advisories/new
- **Email:** `security@knovalabs.com`

### Response Targets
- **Acknowledgement:** within 48 hours
- **Triage & severity assessment:** within 5 business days
- **Fix & coordinated disclosure:** published with clear release notes and affected version ranges

## Architectural Security Guarantees
- **Zero-dependency n8n community node:** `@brandguardkit/n8n-nodes-brandguardkit` ships with `"dependencies": {}` to eliminate transitive runtime supply-chain risk.
- **Zero-dependency offline verifier:** `verifier/verify-receipt.mjs` uses only Node.js built-ins (`node:crypto`, `node:fs`) so receipts can be verified air-gapped without trusting our servers.
- **No secret logging or committed credentials:** Neither the CLI nor the n8n node prints live API keys to `stdout`/`stderr`, and all workflow JSONs default to keyless `demo: true` mode.
- **Untrusted marketplace text isolation:** Seller names, product titles, and URLs returned from marketplaces are treated strictly as passive data. The hosted MCP server exposes read-only evidence tools with zero email, messaging, or write actions.
- **Automated leak & supply-chain controls:** Every commit is gated by `gitleaks` secret scanning, GitHub Push Protection, SHA-pinned CI workflows with least-privilege `GITHUB_TOKEN` permissions (`contents: read`), `pnpm audit --prod`, and a mechanical private-core leak guard (`ops/sync-public-repo.mjs`).
