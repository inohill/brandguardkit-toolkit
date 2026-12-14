import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import lockfile from "proper-lockfile";

export type SupportedClient = "claude" | "codex" | "cursor" | "openclaw";

export interface InitOptions {
  homeDir?: string;
  baseUrl: string;
  clients: SupportedClient[];
}

export interface InitResult {
  configured: Array<{ client: SupportedClient; path: string }>;
}

async function withSidecarLock<T>(targetPath: string, fn: () => T): Promise<T> {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const sidecarAnchor = `${targetPath}.bgk-lock-anchor`;
  if (!fs.existsSync(sidecarAnchor)) {
    fs.writeFileSync(sidecarAnchor, "", { flag: "a" });
  }
  const release = await lockfile.lock(sidecarAnchor, {
    retries: { retries: 5, minTimeout: 25, maxTimeout: 200 },
  });
  try {
    return fn();
  } finally {
    await release();
  }
}

function writeAtomic(targetPath: string, content: string): void {
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, content, { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmpPath, targetPath);
}

async function upsertJsonMcpConfig(filePath: string, mcpUrl: string): Promise<void> {
  await withSidecarLock(filePath, () => {
    let parsed: Record<string, unknown> = {};
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8").trim();
      if (raw.length > 0) {
        let obj: unknown;
        try {
          obj = JSON.parse(raw);
        } catch (err) {
          throw new Error(
            `Refusing to overwrite malformed JSON config at ${filePath}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
          throw new Error(`Refusing to overwrite non-object JSON config at ${filePath}.`);
        }
        parsed = obj as Record<string, unknown>;
      }
    }

    const servers =
      parsed["mcpServers"] && typeof parsed["mcpServers"] === "object" && !Array.isArray(parsed["mcpServers"])
        ? { ...(parsed["mcpServers"] as Record<string, unknown>) }
        : {};

    // Never write a literal secret into config files; always reference env placeholder
    servers["mapreceipt"] = {
      type: "http",
      url: mcpUrl,
      headers: {
        Authorization: "Bearer ${MAPRECEIPT_API_KEY}",
      },
    };
    parsed["mcpServers"] = servers;
    const serialized = JSON.stringify(parsed, null, 2) + "\n";
    // Validate serialized JSON before atomic rename
    JSON.parse(serialized);
    writeAtomic(filePath, serialized);
  });
}

async function upsertCodexTomlConfig(filePath: string, mcpUrl: string): Promise<void> {
  await withSidecarLock(filePath, () => {
    const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
    const blockLines = [
      "[mcp_servers.mapreceipt]",
      `url = ${JSON.stringify(mcpUrl)}`,
      `bearer_token_env_var = "MAPRECEIPT_API_KEY"`,
    ];

    const lines = existing.length > 0 ? existing.split(/\r?\n/) : [];
    const output: string[] = [];
    let skipping = false;
    let replaced = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        if (trimmed === "[mcp_servers.mapreceipt]" || trimmed === "[mcp_servers.brandguardkit]") {
          if (!replaced) {
            output.push(...blockLines);
            replaced = true;
          }
          skipping = true;
          continue;
        }
        skipping = false;
      }
      if (!skipping) {
        output.push(line);
      }
    }

    if (!replaced) {
      while (output.length > 0 && output[output.length - 1]?.trim() === "") {
        output.pop();
      }
      if (output.length > 0) output.push("");
      output.push(...blockLines);
    }

    const serialized = output.join("\n").trimEnd() + "\n";
    writeAtomic(filePath, serialized);
  });
}

export async function runInit(opts: InitOptions): Promise<InitResult> {
  const home = opts.homeDir ?? os.homedir();
  const mcpUrl = `${opts.baseUrl.replace(/\/+$/, "")}/mcp`;
  const configured: Array<{ client: SupportedClient; path: string }> = [];

  for (const client of opts.clients) {
    if (client === "claude") {
      const target = path.join(home, ".claude.json");
      await upsertJsonMcpConfig(target, mcpUrl);
      configured.push({ client, path: target });
    } else if (client === "cursor") {
      const target = path.join(home, ".cursor", "mcp.json");
      await upsertJsonMcpConfig(target, mcpUrl);
      configured.push({ client, path: target });
    } else if (client === "openclaw") {
      const target = path.join(home, ".openclaw", "mcp.json");
      await upsertJsonMcpConfig(target, mcpUrl);
      configured.push({ client, path: target });
    } else if (client === "codex") {
      const target = path.join(home, ".codex", "config.toml");
      await upsertCodexTomlConfig(target, mcpUrl);
      configured.push({ client, path: target });
    }
  }

  return { configured };
}
