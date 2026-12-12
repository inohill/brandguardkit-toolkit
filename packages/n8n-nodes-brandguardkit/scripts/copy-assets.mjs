import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "src/nodes/BrandGuardKit");
const dstDir = path.join(root, "dist/nodes/BrandGuardKit");
fs.mkdirSync(dstDir, { recursive: true });

for (const file of ["brandguardkit.svg", "brandguardkit.dark.svg", "BrandGuardKit.node.json"]) {
  const src = path.join(srcDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(dstDir, file));
  }
}
