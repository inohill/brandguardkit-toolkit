import fs from "node:fs";
import path from "node:path";

const ALLOWED_RUNTIME_DEPS = new Set(["commander", "proper-lockfile"]);

const pkgPath = path.resolve(import.meta.dirname, "../package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

const deps = pkg.dependencies ?? {};
const optDeps = pkg.optionalDependencies ?? {};
const allRuntimeNames = [...Object.keys(deps), ...Object.keys(optDeps)];

if (allRuntimeNames.length > 2) {
  console.error(`FAIL: ${pkg.name} has ${allRuntimeNames.length} runtime dependencies (ceiling is <= 2): ${allRuntimeNames.join(", ")}`);
  process.exit(1);
}

for (const name of allRuntimeNames) {
  if (!ALLOWED_RUNTIME_DEPS.has(name)) {
    console.error(`FAIL: ${pkg.name} includes unapproved runtime dependency "${name}" (allowlist: commander, proper-lockfile)`);
    process.exit(1);
  }
}

for (const sectionName of ["dependencies", "optionalDependencies", "peerDependencies"]) {
  const section = pkg[sectionName] ?? {};
  for (const [dep, range] of Object.entries(section)) {
    if (range.startsWith("file:") || range.startsWith("link:") || range.startsWith("workspace:")) {
      console.error(`FAIL: ${pkg.name} ${sectionName}.${dep} uses unpublishable range "${range}"`);
      process.exit(1);
    }
  }
}

console.log(`OK: ${pkg.name} is publishable (${allRuntimeNames.length} runtime deps: ${allRuntimeNames.join(", ")})`);
