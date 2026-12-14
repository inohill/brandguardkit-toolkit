import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "src/nodes/MapReceipt");
const dstDir = path.join(root, "dist/nodes/MapReceipt");
fs.mkdirSync(dstDir, { recursive: true });

for (const file of ["mapreceipt.svg", "mapreceipt.dark.svg", "MapReceipt.node.json"]) {
  const src = path.join(srcDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(dstDir, file));
  }
}
