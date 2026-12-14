import { Command } from "commander";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { runInit, type SupportedClient } from "./init.js";
import {
  BrandGuardApiError,
  BrandGuardClient,
  IdempotencyConflictError,
  type HttpTransportRequest,
  type HttpTransportResponse,
} from "./_protocol/index.js";

function credentialsFilePath(homeDir?: string): string {
  return path.join(homeDir ?? os.homedir(), ".config", "brandguardkit", "credentials.json");
}

function readStoredApiKey(homeDir?: string): string | undefined {
  try {
    const file = credentialsFilePath(homeDir);
    if (!fs.existsSync(file)) return undefined;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as { api_key?: unknown };
    return typeof parsed.api_key === "string" && parsed.api_key.trim().length > 0 ? parsed.api_key.trim() : undefined;
  } catch {
    return undefined;
  }
}

function saveStoredCredentials(params: { homeDir?: string; api_key: string; email?: string; base_url: string }): string {
  const file = credentialsFilePath(params.homeDir);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const payload = JSON.stringify(
    {
      api_key: params.api_key,
      email: params.email ?? null,
      base_url: params.base_url,
      saved_at_utc: new Date().toISOString(),
    },
    null,
    2,
  );
  const fd = fs.openSync(file, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_TRUNC, 0o600);
  try {
    fs.writeFileSync(fd, payload + "\n", "utf8");
  } finally {
    fs.closeSync(fd);
  }
  return file;
}

function tryOpenBrowser(url: string): void {
  const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  try {
    const child = spawn(cmd, args, { stdio: "ignore", detached: true });
    child.unref();
  } catch {
    // Headless environment — URL is printed cleanly to stdout
  }
}

export interface CliRuntime {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  stdout?: (text: string) => void;
  stderr?: (text: string) => void;
  fetchImpl?: typeof fetch;
}

interface HttpResult {
  status: number;
  contentType: string;
  headers: Record<string, string>;
  text: string;
  json: Record<string, unknown> | null;
}

async function apiRequest(params: {
  baseUrl: string;
  method: "GET" | "POST";
  route: string;
  apiKey?: string;
  idempotencyKey?: string;
  body?: unknown;
  fetchImpl: typeof fetch;
}): Promise<HttpResult> {
  const headers: Record<string, string> = {};
  if (params.apiKey) headers["Authorization"] = `Bearer ${params.apiKey}`;
  if (params.idempotencyKey) headers["Idempotency-Key"] = params.idempotencyKey;
  if (params.body !== undefined) headers["content-type"] = "application/json";

  const res = await params.fetchImpl(`${params.baseUrl.replace(/\/+$/, "")}${params.route}`, {
    method: params.method,
    headers,
    body: params.body !== undefined ? JSON.stringify(params.body) : undefined,
  });
  const text = await res.text();
  const contentType = res.headers.get("content-type") ?? "";
  const respHeaders: Record<string, string> = {};
  res.headers.forEach((v, k) => {
    respHeaders[k.toLowerCase()] = v;
  });
  let json: Record<string, unknown> | null = null;
  if (contentType.includes("application/json")) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = null;
    }
  }
  return { status: res.status, contentType, headers: respHeaders, text, json };
}

function makeCliProtocolClient(params: {
  baseUrl: string;
  apiKey?: string;
  fetchImpl: typeof fetch;
}): BrandGuardClient {
  return new BrandGuardClient({
    baseUrl: params.baseUrl,
    apiKey: params.apiKey,
    transport: async (req: HttpTransportRequest): Promise<HttpTransportResponse> => {
      const res = await params.fetchImpl(req.url, {
        method: req.method,
        headers: req.headers,
        body: req.body !== undefined ? JSON.stringify(req.body) : undefined,
      });
      const rawText = await res.text();
      const contentType = res.headers.get("content-type") ?? "";
      const respHeaders: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        respHeaders[k.toLowerCase()] = v;
      });
      let body: unknown = rawText;
      if (contentType.includes("application/json")) {
        try {
          body = JSON.parse(rawText);
        } catch {
          body = rawText;
        }
      }
      return { status: res.status, body, rawText, contentType, headers: respHeaders };
    },
  });
}

function protocolResponseToHttpResult(res: HttpTransportResponse): HttpResult {
  const isObj = res.body !== null && typeof res.body === "object";
  const text = res.rawText ?? (isObj ? JSON.stringify(res.body) : String(res.body ?? ""));
  return {
    status: res.status,
    contentType: res.contentType ?? (isObj ? "application/json" : "text/plain"),
    headers: res.headers ?? {},
    text,
    json: isObj ? (res.body as Record<string, unknown>) : null,
  };
}

function protocolErrorToHttpResult(err: unknown): HttpResult {
  if (err instanceof IdempotencyConflictError) {
    const body = {
      ...(err.conflictBody && typeof err.conflictBody === "object"
        ? (err.conflictBody as Record<string, unknown>)
        : { error: "IDEMPOTENCY_KEY_CONFLICT", message: err.message }),
      reconciled_operation: err.operationStatus,
    };
    return {
      status: 409,
      contentType: "application/json",
      headers: {},
      text: JSON.stringify(body),
      json: body,
    };
  }
  if (err instanceof BrandGuardApiError) {
    const isObj = err.body !== null && typeof err.body === "object";
    const body = isObj ? (err.body as Record<string, unknown>) : { error: "API_ERROR", message: err.message };
    return {
      status: err.status,
      contentType: "application/json",
      headers: {},
      text: JSON.stringify(body),
      json: body,
    };
  }
  throw err;
}

function loadInputPayload(raw: string | undefined, cwd: string): Record<string, unknown> | null {
  if (!raw) return null;
  if (raw.startsWith("@")) {
    const filePath = path.resolve(cwd, raw.slice(1));
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
  }
  return JSON.parse(raw) as Record<string, unknown>;
}

function buildScanInput(
  opts: {
    demo: boolean;
    input?: string;
    asin?: string;
    brand?: string;
    mapFloor?: string;
    wave?: string;
    channels?: string;
  },
  cwd: string,
): Record<string, unknown> {
  const loaded = loadInputPayload(opts.input, cwd);
  if (loaded) return loaded;

  // NEVER silently apply demo Vitamix fixture defaults to a live paid scan/quote!
  if (!opts.demo) {
    throw new Error(
      "Live quote/scan requires explicit --input <json|@policy-file.json> (demo fixture defaults are strictly disabled outside --demo mode).",
    );
  }

  const waveNum = opts.wave ? Number.parseInt(opts.wave, 10) : undefined;
  const input: Record<string, unknown> = {
    brand_id: opts.brand ?? "vitamix_us",
    asin: opts.asin ?? "B0758JHZM3",
    map_floor_cents: opts.mapFloor ? Number.parseInt(opts.mapFloor, 10) : 34995,
    currency: "USD",
    market: "US",
    advertised_price_basis: "item_price_only",
    channels: opts.channels
      ? opts.channels.split(",").map((s) => s.trim()).filter(Boolean)
      : ["amazon_us", "walmart_us", "google_shopping_us"],
    required_tokens: ["E310"],
    forbidden_tokens: [],
    allowlist: {
      amazon_seller_ids: ["ATVPDKIKX0DER"],
      walmart_seller_ids: ["walmart_com"],
      authorized_domains: ["vitamix.com", "amazon.com"],
      allowlist_complete: true,
      effective_at_utc: "2026-12-01T00:00:00Z",
    },
    promo_windows: [],
  };
  if (waveNum === 1 || waveNum === 2) {
    input["demo_fixture_wave"] = waveNum;
  }
  return input;
}

const SAFE_ID_RE = /^[A-Za-z0-9_-]{1,80}$/;

function sanitizeArtifactToken(raw: unknown): string {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (SAFE_ID_RE.test(s)) return s;
  return crypto.randomBytes(6).toString("hex");
}

function saveArtifact(params: {
  cwd: string;
  op: string;
  id: string;
  ext: "json" | "md" | "html";
  content: string;
  customOut?: string;
  suffix?: string;
}): string {
  if (params.customOut) {
    const target = path.resolve(params.cwd, params.customOut);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, params.content, "utf8");
    return target;
  }

  const realCwd = fs.realpathSync(params.cwd);
  const baseDir = path.resolve(realCwd, ".brandguardkit");
  if (fs.existsSync(baseDir) && fs.lstatSync(baseDir).isSymbolicLink()) {
    throw new Error(`Refusing to write into symlinked .brandguardkit directory at ${baseDir}.`);
  }
  fs.mkdirSync(baseDir, { recursive: true });
  const realBaseDir = fs.realpathSync(baseDir);
  if (realBaseDir !== baseDir) {
    throw new Error("Refusing to write default artifact outside project .brandguardkit directory.");
  }
  const safeOp = sanitizeArtifactToken(params.op);
  const safeId = sanitizeArtifactToken(params.id);
  const safeSuffix = params.suffix ? `-${sanitizeArtifactToken(params.suffix)}` : "";
  const filename = `${safeOp}-${safeId}${safeSuffix}.${params.ext}`;
  const target = path.resolve(realBaseDir, filename);
  if (!target.startsWith(realBaseDir + path.sep)) {
    throw new Error("Refusing to write default artifact outside .brandguardkit directory.");
  }
  if (fs.existsSync(target) && fs.lstatSync(target).isSymbolicLink()) {
    throw new Error(`Refusing to overwrite symlinked artifact at ${target}.`);
  }
  const flags =
    fs.constants.O_WRONLY |
    fs.constants.O_CREAT |
    fs.constants.O_TRUNC |
    (fs.constants.O_NOFOLLOW ?? 0);
  const fd = fs.openSync(target, flags, 0o600);
  try {
    fs.writeFileSync(fd, params.content, "utf8");
  } finally {
    fs.closeSync(fd);
  }
  return target;
}

function emitOutput(params: {
  res: HttpResult;
  op: string;
  cwd: string;
  toStdout: boolean;
  customOut?: string;
  format?: string;
  suffix?: string;
  writeOut: (s: string) => void;
  writeErr: (s: string) => void;
}): number {
  if (params.res.status >= 400) {
    const truncatedErr = params.res.text.length > 2000 ? params.res.text.slice(0, 2000) + "...(truncated)" : params.res.text;
    params.writeErr(truncatedErr + "\n");
    return 1;
  }
  if (params.toStdout) {
    params.writeOut(params.res.text + (params.res.text.endsWith("\n") ? "" : "\n"));
    return 0;
  }
  const j = params.res.json;
  const ext: "json" | "md" | "html" =
    params.format === "html" || params.res.contentType.includes("text/html")
      ? "html"
      : params.format === "markdown" || params.res.contentType.includes("text/markdown")
        ? "md"
        : "json";
  const inferredSnapId =
    j?.["snapshot_id"] ??
    params.res.headers["x-bg-snapshot-id"] ??
    params.res.text.match(/\b(snap_[A-Za-z0-9_]+)\b/)?.[1];
  const inferredDiffId =
    j?.["diff_id"] ??
    params.res.headers["x-bg-diff-id"] ??
    params.res.text.match(/\b(df_[A-Za-z0-9_]+)\b/)?.[1];
  const id = String(inferredSnapId ?? inferredDiffId ?? j?.["quote_id"] ?? crypto.randomBytes(4).toString("hex"));
  const savedPath = saveArtifact({
    cwd: params.cwd,
    op: params.op,
    id,
    ext,
    content: params.res.text,
    customOut: params.customOut,
    suffix: params.suffix,
  });

  const pointer: Record<string, unknown> = {
    op: params.op,
    http_status: params.res.status,
    saved_path: savedPath,
    bytes: Buffer.byteLength(params.res.text, "utf8"),
  };
  if (inferredSnapId) pointer["snapshot_id"] = inferredSnapId;
  if (inferredDiffId) pointer["diff_id"] = inferredDiffId;
  if (j) {
    if (j["status"]) pointer["status"] = j["status"];
    if (j["operation_id"]) pointer["operation_id"] = j["operation_id"];
    if (j["retry_after_ms"] !== undefined) pointer["retry_after_ms"] = j["retry_after_ms"];
    if (j["verdict"]) pointer["verdict"] = j["verdict"];
    if (j["counts"]) pointer["counts"] = j["counts"];
    if (j["billing"]) pointer["billing"] = j["billing"];
  }
  params.writeOut(JSON.stringify(pointer, null, 2) + "\n");
  return 0;
}

export async function runCli(argv: string[], runtime: CliRuntime = {}): Promise<number> {
  const cwd = runtime.cwd ?? process.cwd();
  const env = runtime.env ?? process.env;
  const writeOut = runtime.stdout ?? ((s: string) => process.stdout.write(s));
  const writeErr = runtime.stderr ?? ((s: string) => process.stderr.write(s));
  const fetchImpl = runtime.fetchImpl ?? fetch;

  let exitCode = 0;

  const program = new Command();
  program
    .name("brandguardkit")
    .description("Agent-first advertised-price (MAP) evidence CLI")
    .version("1.3.0")
    .exitOverride()
    .configureOutput({
      writeOut,
      writeErr,
    });

  const getBaseUrl = (optBaseUrl?: string) =>
    optBaseUrl ?? env["BRANDGUARD_BASE_URL"] ?? "https://brandguardkit.knovalabs.com";
  const getApiKey = (optKey?: string) => optKey ?? env["BRANDGUARD_API_KEY"] ?? readStoredApiKey(env["HOME"]);

  program
    .command("login")
    .description("Browser-handoff login (Google, GitHub, Magic Link, or Guest Checkout) saving key to ~/.config/brandguardkit/credentials.json")
    .option("--base-url <url>", "BrandGuardKit base URL")
    .option("--home <dir>", "Override home directory for credentials storage")
    .option("--no-browser", "Print the login URL without opening a local browser")
    .option("--timeout <sec>", "Seconds to wait for browser handoff", "180")
    .action(async (opts: { baseUrl?: string; home?: string; browser: boolean; timeout: string }) => {
      const baseUrl = getBaseUrl(opts.baseUrl).replace(/\/+$/, "");
      const allowedOrigin = new URL(baseUrl).origin;
      const cliState = crypto.randomBytes(16).toString("hex");
      const timeoutMs = Math.max(10, Number.parseInt(opts.timeout, 10) || 180) * 1000;

      const server = http.createServer();
      await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
      const addr = server.address();
      if (!addr || typeof addr === "string") {
        server.close();
        writeErr("Could not bind local callback port.\n");
        exitCode = 1;
        return;
      }

      const loginUrl = `${baseUrl}/billing?cli_port=${addr.port}&cli_state=${cliState}&ref=cli_login`;
      writeOut(`Open this URL to sign in (Google, GitHub, Magic Link, or 1-Click Pack Checkout):\n  ${loginUrl}\n`);
      if (opts.browser) tryOpenBrowser(loginUrl);

      const received = await new Promise<{ api_key: string; email?: string; available_credits?: number } | null>(
        (resolve) => {
          const timer = setTimeout(() => {
            server.close();
            resolve(null);
          }, timeoutMs);

          server.on("request", (req, res) => {
            const origin = req.headers.origin;
            if (origin === allowedOrigin) {
              res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
              res.setHeader("Access-Control-Allow-Headers", "content-type");
              res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
            }
            if (req.method === "OPTIONS") {
              res.writeHead(204);
              res.end();
              return;
            }
            if (req.method === "POST" && req.url === "/callback") {
              const chunks: Buffer[] = [];
              req.on("data", (c: Buffer) => chunks.push(c));
              req.on("end", () => {
                try {
                  const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
                    state?: string;
                    api_key?: string;
                    email?: string;
                    available_credits?: number;
                  };
                  if (parsed.state !== cliState || typeof parsed.api_key !== "string" || !parsed.api_key.startsWith("bgk_")) {
                    res.writeHead(400, { "content-type": "application/json" });
                    res.end(JSON.stringify({ error: "INVALID_HANDOFF" }));
                    return;
                  }
                  res.writeHead(200, { "content-type": "application/json" });
                  res.end(JSON.stringify({ ok: true }));
                  clearTimeout(timer);
                  server.close();
                  resolve({
                    api_key: parsed.api_key,
                    email: parsed.email,
                    available_credits: parsed.available_credits,
                  });
                } catch {
                  res.writeHead(400, { "content-type": "application/json" });
                  res.end(JSON.stringify({ error: "INVALID_JSON" }));
                }
              });
              return;
            }
            res.writeHead(404);
            res.end();
          });
        },
      );

      if (!received) {
        writeErr("Timed out waiting for browser authentication. Re-run `brandguardkit login`.\n");
        exitCode = 1;
        return;
      }

      const savedPath = saveStoredCredentials({
        homeDir: opts.home ?? env["HOME"],
        api_key: received.api_key,
        email: received.email,
        base_url: baseUrl,
      });
      writeOut(
        JSON.stringify(
          {
            authenticated: true,
            email: received.email ?? null,
            available_credits: received.available_credits ?? null,
            credentials_path: savedPath,
            key_prefix: received.api_key.slice(0, 16) + "...",
            next_step: "Run `brandguardkit balance` or `brandguardkit init` to connect Claude/Cursor/Codex.",
          },
          null,
          2,
        ) + "\n",
      );
    });

  program
    .command("init")
    .description("Configure BrandGuardKit MCP server in local agent clients using proper-lockfile (never writes secrets)")
    .option("--home <dir>", "Override home directory for config files")
    .option("--base-url <url>", "BrandGuardKit API base URL")
    .option("--clients <list>", "Comma-separated clients (claude,codex,cursor,openclaw)", "claude,codex,cursor,openclaw")
    .action(async (opts: { home?: string; baseUrl?: string; clients: string }) => {
      const clients = opts.clients
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter((c): c is SupportedClient =>
          c === "claude" || c === "codex" || c === "cursor" || c === "openclaw",
        );
      const res = await runInit({
        homeDir: opts.home,
        baseUrl: getBaseUrl(opts.baseUrl),
        clients,
      });
      writeOut(JSON.stringify(res, null, 2) + "\n");
      if (process.stderr.isTTY && !process.env.CI && !process.env.BGK_NO_STAR) {
        process.stderr.write(
          "\nMIT open source — if BrandGuardKit saved you time, star the toolkit on GitHub:\n  https://github.com/inohill/brandguardkit-toolkit (set BGK_NO_STAR=1 to silence)\n",
        );
      }
    });

  program
    .command("pricing")
    .description("Fetch live pricing, active_channels[], and pack tiers (0 credits)")
    .option("--base-url <url>", "API base URL")
    .option("--stdout", "Print raw response to stdout", false)
    .option("--out <path>", "Write response to a specific file")
    .action(async (opts: { baseUrl?: string; stdout: boolean; out?: string }) => {
      const res = await apiRequest({
        baseUrl: getBaseUrl(opts.baseUrl),
        method: "GET",
        route: "/v1/pricing",
        fetchImpl,
      });
      exitCode = emitOutput({ res, op: "pricing", cwd, toStdout: opts.stdout, customOut: opts.out, writeOut, writeErr });
    });

  program
    .command("balance")
    .description("Check account credit balance and daily cap remaining (0 credits, Bearer required)")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--stdout", "Print raw response to stdout", false)
    .action(async (opts: { baseUrl?: string; apiKey?: string; stdout: boolean }) => {
      const res = await apiRequest({
        baseUrl: getBaseUrl(opts.baseUrl),
        method: "GET",
        route: "/v1/balance",
        apiKey: getApiKey(opts.apiKey),
        fetchImpl,
      });
      exitCode = emitOutput({ res, op: "balance", cwd, toStdout: opts.stdout, writeOut, writeErr });
    });

  program
    .command("quote")
    .description("Request a binding 15-minute credit quote before scan or diff (0 credits)")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--op <op>", "Operation: scan or diff", "scan")
    .option("--demo", "Use keyless $0 sandbox", false)
    .option("--input <jsonOrFile>", "JSON string or @path to input file")
    .option("--asin <asin>", "Target ASIN")
    .option("--brand <brandId>", "Brand ID")
    .option("--map-floor <cents>", "MAP floor in cents")
    .option("--wave <1|2>", "Demo fixture wave (1 or 2)")
    .option("--channels <list>", "Comma-separated channels")
    .option("--from <snapshotId>", "Baseline snapshot_id (for diff)")
    .option("--to <snapshotId>", "Current snapshot_id (for diff)")
    .option("--stdout", "Print raw response to stdout", false)
    .action(
      async (opts: {
        baseUrl?: string;
        apiKey?: string;
        op: string;
        demo: boolean;
        input?: string;
        asin?: string;
        brand?: string;
        mapFloor?: string;
        wave?: string;
        channels?: string;
        from?: string;
        to?: string;
        stdout: boolean;
      }) => {
        const body =
          opts.op === "diff"
            ? {
                op: "diff",
                demo: opts.demo,
                input: {
                  from_snapshot_id: opts.from ?? "",
                  to_snapshot_id: opts.to ?? "",
                },
              }
            : {
                op: "scan",
                demo: opts.demo,
                input: buildScanInput(opts, cwd),
              };

        const res = await apiRequest({
          baseUrl: getBaseUrl(opts.baseUrl),
          method: "POST",
          route: "/v1/quote",
          apiKey: opts.demo ? undefined : getApiKey(opts.apiKey),
          body,
          fetchImpl,
        });
        exitCode = emitOutput({ res, op: "quote", cwd, toStdout: opts.stdout, writeOut, writeErr });
      },
    );

  program
    .command("scan")
    .description("Execute an advertised-price compliance scan (15 credits live; 0 credits demo/replay)")
    .requiredOption("--quote-id <id>", "Binding quote_id from quote command")
    .requiredOption("--idempotency-key <key>", "Logical idempotency key per intended observation")
    .option("--max-credits <n>", "Credit budget cap", "15")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--demo", "Use keyless $0 sandbox", false)
    .option("--input <jsonOrFile>", "JSON string or @path")
    .option("--asin <asin>", "Target ASIN")
    .option("--brand <brandId>", "Brand ID")
    .option("--map-floor <cents>", "MAP floor in cents")
    .option("--wave <1|2>", "Demo fixture wave (1 or 2)")
    .option("--channels <list>", "Comma-separated channels")
    .option("--format <json|markdown>", "Output format", "json")
    .option("--summary", "Use compact summary view", false)
    .option("--view <summary|full>", "Response view", "summary")
    .option("--fields <csv>", "Comma-separated field projection")
    .option("--stdout", "Print raw response to stdout instead of saving to .brandguardkit/", false)
    .option("--out <path>", "Custom output file path")
    .action(
      async (opts: {
        quoteId: string;
        idempotencyKey: string;
        maxCredits: string;
        baseUrl?: string;
        apiKey?: string;
        demo: boolean;
        input?: string;
        asin?: string;
        brand?: string;
        mapFloor?: string;
        wave?: string;
        channels?: string;
        format: string;
        summary: boolean;
        view: string;
        fields?: string;
        stdout: boolean;
        out?: string;
      }) => {
        const client = makeCliProtocolClient({
          baseUrl: getBaseUrl(opts.baseUrl),
          apiKey: opts.demo ? undefined : getApiKey(opts.apiKey),
          fetchImpl,
        });
        let res: HttpResult;
        try {
          const protoRes = await client.scanRaw({
            demo: opts.demo,
            quote_id: opts.quoteId,
            max_credits: Number.parseInt(opts.maxCredits, 10),
            idempotency_key: opts.idempotencyKey,
            format: opts.format as "json" | "markdown",
            view: (opts.summary ? "summary" : opts.view) as "summary" | "full",
            fields: opts.fields,
            input: buildScanInput(opts, cwd),
          });
          res = protocolResponseToHttpResult(protoRes);
        } catch (err) {
          res = protocolErrorToHttpResult(err);
        }
        exitCode = emitOutput({
          res,
          op: "scan",
          cwd,
          toStdout: opts.stdout,
          customOut: opts.out,
          format: opts.format,
          writeOut,
          writeErr,
        });
      },
    );

  program
    .command("list")
    .description("List stored snapshots for a brand or ASIN (0 credits)")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--demo", "Query demo sandbox snapshots", false)
    .option("--brand <brandId>", "Filter by brand_id")
    .option("--asin <asin>", "Filter by ASIN")
    .option("--since <isoUtc>", "Filter observed_at_utc >= since_utc")
    .option("--until <isoUtc>", "Filter observed_at_utc < until_utc")
    .option("--limit <n>", "Page size", "50")
    .option("--cursor <cursor>", "Pagination cursor")
    .option("--stdout", "Print raw response to stdout", false)
    .action(
      async (opts: {
        baseUrl?: string;
        apiKey?: string;
        demo: boolean;
        brand?: string;
        asin?: string;
        since?: string;
        until?: string;
        limit: string;
        cursor?: string;
        stdout: boolean;
      }) => {
        const qs = new URLSearchParams();
        if (opts.demo) qs.set("demo", "true");
        if (opts.brand) qs.set("brand_id", opts.brand);
        if (opts.asin) qs.set("asin", opts.asin);
        if (opts.since) qs.set("since_utc", opts.since);
        if (opts.until) qs.set("until_utc", opts.until);
        if (opts.limit) qs.set("limit", opts.limit);
        if (opts.cursor) qs.set("cursor", opts.cursor);
        const res = await apiRequest({
          baseUrl: getBaseUrl(opts.baseUrl),
          method: "GET",
          route: `/v1/snapshots?${qs.toString()}`,
          apiKey: opts.demo ? undefined : getApiKey(opts.apiKey),
          fetchImpl,
        });
        exitCode = emitOutput({ res, op: "list", cwd, toStdout: opts.stdout, writeOut, writeErr });
      },
    );

  program
    .command("diff")
    .description("Compute added & resolved below-MAP violations between two snapshots (5 credits live; 0 demo)")
    .requiredOption("--quote-id <id>", "Binding quote_id from quote --op diff")
    .requiredOption("--from <snapshotId>", "Baseline snapshot_id")
    .requiredOption("--to <snapshotId>", "Current snapshot_id")
    .requiredOption("--idempotency-key <key>", "Logical idempotency key")
    .option("--max-credits <n>", "Credit budget cap", "5")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--demo", "Use keyless $0 sandbox", false)
    .option("--format <json|markdown>", "Output format", "json")
    .option("--stdout", "Print raw response to stdout", false)
    .option("--out <path>", "Custom output file path")
    .action(
      async (opts: {
        quoteId: string;
        from: string;
        to: string;
        idempotencyKey: string;
        maxCredits: string;
        baseUrl?: string;
        apiKey?: string;
        demo: boolean;
        format: string;
        stdout: boolean;
        out?: string;
      }) => {
        const client = makeCliProtocolClient({
          baseUrl: getBaseUrl(opts.baseUrl),
          apiKey: opts.demo ? undefined : getApiKey(opts.apiKey),
          fetchImpl,
        });
        let res: HttpResult;
        try {
          const protoRes = await client.diffRaw({
            demo: opts.demo,
            quote_id: opts.quoteId,
            max_credits: Number.parseInt(opts.maxCredits, 10),
            idempotency_key: opts.idempotencyKey,
            from_snapshot_id: opts.from,
            to_snapshot_id: opts.to,
            format: opts.format as "json" | "markdown",
          });
          res = protocolResponseToHttpResult(protoRes);
        } catch (err) {
          res = protocolErrorToHttpResult(err);
        }
        exitCode = emitOutput({
          res,
          op: "diff",
          cwd,
          toStdout: opts.stdout,
          customOut: opts.out,
          format: opts.format,
          writeOut,
          writeErr,
        });
      },
    );

  program
    .command("evidence <snapshotId>")
    .description("Retrieve full evidence dossier for a stored snapshot (0 credits)")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--demo", "Read from demo sandbox", false)
    .option("--format <json|markdown|html>", "Format", "json")
    .option("--max-items <n>", "Page size", "20")
    .option("--offset <n>", "Offset", "0")
    .option("--fields <csv>", "Comma-separated field projection")
    .option("--stdout", "Print raw response to stdout", false)
    .option("--out <path>", "Custom output file path")
    .action(
      async (
        snapshotId: string,
        opts: {
          baseUrl?: string;
          apiKey?: string;
          demo: boolean;
          format: string;
          maxItems: string;
          offset: string;
          fields?: string;
          stdout: boolean;
          out?: string;
        },
      ) => {
        const qs = new URLSearchParams();
        if (opts.demo) qs.set("demo", "true");
        qs.set("format", opts.format);
        qs.set("max_items", opts.maxItems);
        qs.set("offset", opts.offset);
        if (opts.fields) qs.set("fields", opts.fields);

        const res = await apiRequest({
          baseUrl: getBaseUrl(opts.baseUrl),
          method: "GET",
          route: `/v1/evidence/${encodeURIComponent(snapshotId)}?${qs.toString()}`,
          apiKey: opts.demo ? undefined : getApiKey(opts.apiKey),
          fetchImpl,
        });
        exitCode = emitOutput({
          res,
          op: "evidence",
          cwd,
          toStdout: opts.stdout,
          customOut: opts.out,
          format: opts.format,
          suffix: `o${opts.offset}`,
          writeOut,
          writeErr,
        });
      },
    );

  program
    .command("operation <idempotencyKey>")
    .description("Reconcile status of an idempotency key (0 credits, Bearer required)")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--stdout", "Print raw response to stdout", false)
    .action(async (idempotencyKey: string, opts: { baseUrl?: string; apiKey?: string; stdout: boolean }) => {
      const res = await apiRequest({
        baseUrl: getBaseUrl(opts.baseUrl),
        method: "GET",
        route: `/v1/operations/${encodeURIComponent(idempotencyKey)}`,
        apiKey: getApiKey(opts.apiKey),
        fetchImpl,
      });
      exitCode = emitOutput({ res, op: "operation", cwd, toStdout: opts.stdout, writeOut, writeErr });
    });

  program
    .command("report-issue")
    .description("Report a noise-gate false positive or data issue (0 credits, 5/hr limit, Bearer required)")
    .requiredOption("--category <category>", "Issue category (failed|slow|wrong_classification|needs_review_spike|ux)")
    .requiredOption("--note <note>", "Concise description")
    .option("--snapshot-id <id>", "Related snapshot_id")
    .option("--base-url <url>", "API base URL")
    .option("--api-key <key>", "API key")
    .option("--stdout", "Print raw response to stdout", false)
    .action(
      async (opts: {
        category: string;
        note: string;
        snapshotId?: string;
        baseUrl?: string;
        apiKey?: string;
        stdout: boolean;
      }) => {
        const body: Record<string, unknown> = {
          category: opts.category,
          note: opts.note,
        };
        if (opts.snapshotId) body["snapshot_id"] = opts.snapshotId;

        const res = await apiRequest({
          baseUrl: getBaseUrl(opts.baseUrl),
          method: "POST",
          route: "/v1/feedback",
          apiKey: getApiKey(opts.apiKey),
          body,
          fetchImpl,
        });
        exitCode = emitOutput({ res, op: "report-issue", cwd, toStdout: opts.stdout, writeOut, writeErr });
      },
    );

  try {
    await program.parseAsync(argv, { from: "user" });
  } catch (err) {
    if (err instanceof Error && "exitCode" in err) {
      return Number((err as { exitCode?: number }).exitCode ?? 1);
    }
    writeErr(`${err instanceof Error ? err.message : String(err)}\n`);
    return 1;
  }

  return exitCode;
}
