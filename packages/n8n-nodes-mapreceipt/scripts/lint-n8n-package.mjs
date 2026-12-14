import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

const errors = [];

if (pkg.license !== "MIT") errors.push(`license must be MIT (found ${pkg.license})`);
if (!Object.prototype.hasOwnProperty.call(pkg, "dependencies") || typeof pkg.dependencies !== "object" || pkg.dependencies === null) {
  errors.push(`package.json must explicitly declare "dependencies": {}`);
} else if (Object.keys(pkg.dependencies).length !== 0) {
  errors.push(`dependencies must be strictly empty {} for n8n Cloud verification (found: ${Object.keys(pkg.dependencies).join(", ")})`);
}
if (pkg.optionalDependencies && Object.keys(pkg.optionalDependencies).length !== 0) {
  errors.push(`optionalDependencies must be empty`);
}
if (!Array.isArray(pkg.keywords) || !pkg.keywords.includes("n8n-community-node-package")) {
  errors.push(`keywords must include "n8n-community-node-package"`);
}
if (!pkg.n8n || pkg.n8n.strict !== true || pkg.n8n.n8nNodesApiVersion !== 1) {
  errors.push(`n8n config must set n8nNodesApiVersion: 1 and strict: true`);
}
if (!Array.isArray(pkg.n8n?.nodes) || pkg.n8n.nodes.length === 0) {
  errors.push(`n8n.nodes must declare at least one built node entrypoint`);
}
if (!Array.isArray(pkg.n8n?.credentials) || pkg.n8n.credentials.length === 0) {
  errors.push(`n8n.credentials must declare at least one built credential entrypoint`);
}

for (const rel of [...(pkg.n8n?.nodes ?? []), ...(pkg.n8n?.credentials ?? [])]) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) {
    errors.push(`missing built n8n entrypoint: ${rel}`);
    continue;
  }
  try {
    const loaded = require(abs);
    if (rel.includes("MapReceipt.node.js")) {
      const NodeCls = loaded.MapReceipt;
      if (typeof NodeCls !== "function") {
        errors.push(`MAPReceipt export missing from ${rel}`);
      } else {
        const inst = new NodeCls();
        if (inst.description?.usableAsTool !== true) {
          errors.push(`runtime MAPReceipt.description.usableAsTool must be true`);
        }
      }
    }
    if (rel.includes("MapReceiptApi.credentials.js")) {
      const CredCls = loaded.MapReceiptApi;
      if (typeof CredCls !== "function") {
        errors.push(`MapReceiptApi export missing from ${rel}`);
      } else {
        const inst = new CredCls();
        if (inst.name !== "mapReceiptApi") {
          errors.push(`runtime MapReceiptApi.name must be mapReceiptApi`);
        }
      }
    }
  } catch (err) {
    errors.push(`failed to runtime-require ${rel}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

for (const icon of [
  "dist/nodes/MapReceipt/mapreceipt.svg",
  "dist/nodes/MapReceipt/mapreceipt.dark.svg",
  "dist/nodes/MapReceipt/MapReceipt.node.json",
]) {
  if (!fs.existsSync(path.join(root, icon))) {
    errors.push(`missing built asset: ${icon}`);
  }
}

if (errors.length > 0) {
  console.error("n8n package lint FAILED:\n - " + errors.join("\n - "));
  process.exit(1);
}

console.log("OK: n8n-nodes-mapreceipt passes all runtime-load & n8n Cloud verification checks (0 runtime deps, MIT, strict, usableAsTool).");
