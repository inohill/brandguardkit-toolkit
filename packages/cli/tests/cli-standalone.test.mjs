import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);

test("brandguardkit CLI executes pricing cleanly against standalone HTTP server", async () => {
  const server = http.createServer((req, res) => {
    if (req.url === "/v1/pricing") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          price_version: "2026-12-v1",
          active_channels: ["amazon_us", "walmart_us", "google_shopping_us"],
          operations: { scan: 15, diff: 5 },
        }),
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  try {
    const bin = path.resolve(import.meta.dirname, "../dist/index.js");
    const { stdout } = await execFileAsync(process.execPath, [
      bin,
      "pricing",
      "--base-url",
      `http://127.0.0.1:${port}`,
      "--stdout",
    ]);
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.price_version, "2026-12-v1");
    assert.deepEqual(parsed.active_channels, ["amazon_us", "walmart_us", "google_shopping_us"]);
  } finally {
    server.closeAllConnections?.();
    server.close();
  }
});
