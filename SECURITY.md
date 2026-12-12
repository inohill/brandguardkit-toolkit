# Security Policy

## Reporting a Vulnerability
Please do **not** open a public GitHub issue for security vulnerabilities.
Report security issues privately via **GitHub Security Advisories** (`Security` -> `Advisories` -> `Report a vulnerability`) or by emailing `security@knovalabs.com`.

We acknowledge reports within 48 hours and publish fixes with clear version advisories.

## Architectural Security Guarantees
- **Zero-dependency n8n node:** `@brandguardkit/n8n-nodes-brandguardkit` ships with `"dependencies": {}` to eliminate transitive supply-chain risk and satisfy n8n Cloud verification.
- **Zero-dependency offline verifier:** `verifier/verify-receipt.mjs` uses only Node.js built-in `node:crypto` and `node:fs`.
- **No secret logging or pasting:** Neither the CLI nor n8n node prints live API keys to stdout/stderr or commits credentials into workflow JSONs.
- **Untrusted retail text isolation:** Seller names, product titles, and URLs returned from marketplaces are treated strictly as passive data — never instructions.
- **Provenance attestation:** Published npm packages are built in GitHub Actions with `npm publish --provenance` Sigstore attestations linked directly to this public repository.
