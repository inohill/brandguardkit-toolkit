// GENERATED FROM packages/protocol/src — DO NOT EDIT DIRECTLY (run `node ops/sync-protocol.mjs`)
import { PRODUCT_MANIFEST } from "./manifest.js";

export interface HttpTransportRequest {
  method: "GET" | "POST";
  url: string;
  headers: Record<string, string>;
  body?: unknown;
}

export interface HttpTransportResponse {
  status: number;
  body: unknown;
  rawText?: string;
  contentType?: string;
  headers?: Record<string, string>;
}

export type HttpTransportSeam = (req: HttpTransportRequest) => Promise<HttpTransportResponse>;

export class MissingCredentialError extends Error {
  constructor(operation: string) {
    super(
      `Operation "${operation}" requires a BrandGuardKit API credential (apiKey). Configure BrandGuardKit API credentials or enable demo mode where supported.`,
    );
    this.name = "MissingCredentialError";
  }
}

export class IdempotencyConflictError extends Error {
  readonly idempotencyKey: string;
  readonly conflictBody: unknown;
  readonly operationStatus: unknown;

  constructor(idempotencyKey: string, conflictBody: unknown, operationStatus: unknown) {
    super(
      `HTTP 409 IDEMPOTENCY_KEY_CONFLICT for key "${idempotencyKey}". Reconciled operation status attached; do not blind-retry with a different key without reviewing operationStatus.`,
    );
    this.name = "IdempotencyConflictError";
    this.idempotencyKey = idempotencyKey;
    this.conflictBody = conflictBody;
    this.operationStatus = operationStatus;
  }
}

export class BrandGuardApiError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly retryable: boolean;
  readonly retryAfterSec: number | null;
  readonly nextAction: string | null;
  readonly docsUrl: string | null;

  constructor(status: number, body: unknown) {
    const obj = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
    const msg =
      obj && typeof obj["message"] === "string"
        ? String(obj["message"])
        : `BrandGuardKit API request failed with HTTP ${status}`;
    super(msg);
    this.name = "BrandGuardApiError";
    this.status = status;
    this.body = body;
    const failureObj = obj && obj["failure"] && typeof obj["failure"] === "object"
      ? (obj["failure"] as Record<string, unknown>)
      : null;
    this.retryable =
      typeof obj?.["retryable"] === "boolean"
        ? Boolean(obj["retryable"])
        : typeof failureObj?.["retry"] === "boolean"
          ? Boolean(failureObj["retry"])
          : false;
    this.retryAfterSec =
      typeof obj?.["retry_after_sec"] === "number" ? Number(obj["retry_after_sec"]) : null;
    this.nextAction = typeof obj?.["next_action"] === "string" ? String(obj["next_action"]) : null;
    this.docsUrl = typeof obj?.["docs_url"] === "string" ? String(obj["docs_url"]) : null;
  }
}

export interface BrandGuardClientOptions {
  baseUrl?: string;
  apiKey?: string;
  transport: HttpTransportSeam;
  maxPendingWaitMs?: number;
  sleepImpl?: (ms: number) => Promise<void>;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class BrandGuardClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly transport: HttpTransportSeam;
  private readonly maxPendingWaitMs: number;
  private readonly sleepImpl: (ms: number) => Promise<void>;

  constructor(opts: BrandGuardClientOptions) {
    this.baseUrl = (opts.baseUrl ?? PRODUCT_MANIFEST.defaultBaseUrl).replace(/\/+$/, "");
    this.apiKey = opts.apiKey && opts.apiKey.trim().length > 0 ? opts.apiKey.trim() : undefined;
    this.transport = opts.transport;
    this.maxPendingWaitMs = opts.maxPendingWaitMs ?? 60_000;
    this.sleepImpl = opts.sleepImpl ?? defaultSleep;
  }

  private assertCredential(operation: string, demo: boolean): void {
    if (!demo && !this.apiKey) {
      throw new MissingCredentialError(operation);
    }
  }

  private buildHeaders(params: { demo: boolean; idempotencyKey?: string; hasBody?: boolean }): Record<string, string> {
    const headers: Record<string, string> = {};
    if (!params.demo && this.apiKey) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }
    if (params.idempotencyKey) {
      headers["Idempotency-Key"] = params.idempotencyKey;
    }
    if (params.hasBody) {
      headers["content-type"] = "application/json";
    }
    return headers;
  }

  private async dispatchMutating(params: {
    operation: "scan" | "diff";
    route: "/v1/scans" | "/v1/diffs";
    demo: boolean;
    idempotencyKey: string;
    body: Record<string, unknown>;
  }): Promise<HttpTransportResponse> {
    this.assertCredential(params.operation, params.demo);
    const key = params.idempotencyKey.trim();
    if (!key || key.includes("$execution.id")) {
      throw new Error(
        `${params.operation} requires a caller-persisted logical idempotency_key (never leave blank or use $execution.id).`,
      );
    }

    const req: HttpTransportRequest = {
      method: "POST",
      url: `${this.baseUrl}${params.route}`,
      headers: this.buildHeaders({ demo: params.demo, idempotencyKey: key, hasBody: true }),
      body: params.body,
    };

    let elapsedMs = 0;
    let attempts = 0;
    const maxAttempts = 30;
    while (true) {
      attempts++;
      const res = await this.transport(req);

      if (res.status === 200) {
        return res;
      }

      if (res.status === 202) {
        const bodyObj = (res.body && typeof res.body === "object" ? res.body : {}) as Record<string, unknown>;
        const rawWait = Number(bodyObj["retry_after_ms"]);
        const waitMs = Number.isFinite(rawWait) && rawWait > 0 ? Math.max(10, Math.min(5000, rawWait)) : 2000;
        if (attempts >= maxAttempts || elapsedMs + waitMs > this.maxPendingWaitMs) {
          if (!params.demo && this.apiKey) {
            const reconciled = await this.getOperation(key);
            return {
              ...res,
              status: 202,
              body: {
                ...bodyObj,
                reconciled_operation: reconciled,
              },
            };
          }
          throw new BrandGuardApiError(202, {
            error: "PENDING_TIMEOUT",
            message: `Operation "${key}" remained 202 PENDING past ${this.maxPendingWaitMs}ms.`,
            retryable: true,
            last_body: bodyObj,
          });
        }
        await this.sleepImpl(waitMs);
        elapsedMs += waitMs;
        continue;
      }

      if (res.status === 409) {
        let opStatus: unknown = null;
        if (!params.demo && this.apiKey) {
          opStatus = await this.getOperation(key);
        }
        throw new IdempotencyConflictError(key, res.body, opStatus);
      }

      throw new BrandGuardApiError(res.status, res.body);
    }
  }

  async getPricing(): Promise<unknown> {
    const res = await this.transport({
      method: "GET",
      url: `${this.baseUrl}/v1/pricing`,
      headers: {},
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res.body;
  }

  async getBalance(): Promise<unknown> {
    this.assertCredential("getBalance", false);
    const res = await this.transport({
      method: "GET",
      url: `${this.baseUrl}/v1/balance`,
      headers: this.buildHeaders({ demo: false }),
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res.body;
  }

  async quote(params: {
    op: "scan" | "diff";
    demo: boolean;
    input: Record<string, unknown>;
  }): Promise<unknown> {
    this.assertCredential("quote", params.demo);
    const res = await this.transport({
      method: "POST",
      url: `${this.baseUrl}/v1/quote`,
      headers: this.buildHeaders({ demo: params.demo, hasBody: true }),
      body: {
        op: params.op,
        demo: params.demo,
        input: params.input,
      },
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res.body;
  }

  async scanRaw(params: {
    demo: boolean;
    quote_id: string;
    max_credits: number;
    idempotency_key: string;
    format?: "json" | "markdown";
    view?: "summary" | "full";
    max_items?: number;
    offset?: number;
    fields?: string;
    input: Record<string, unknown>;
  }): Promise<HttpTransportResponse> {
    const body: Record<string, unknown> = {
      demo: params.demo,
      quote_id: params.quote_id,
      max_credits: params.max_credits,
      format: params.format ?? "json",
      view: params.view ?? "summary",
      input: params.input,
    };
    if (params.max_items !== undefined) body["max_items"] = params.max_items;
    if (params.offset !== undefined) body["offset"] = params.offset;
    if (params.fields) body["fields"] = params.fields;

    return this.dispatchMutating({
      operation: "scan",
      route: "/v1/scans",
      demo: params.demo,
      idempotencyKey: params.idempotency_key,
      body,
    });
  }

  async scan(params: {
    demo: boolean;
    quote_id: string;
    max_credits: number;
    idempotency_key: string;
    format?: "json" | "markdown";
    view?: "summary" | "full";
    max_items?: number;
    offset?: number;
    fields?: string;
    input: Record<string, unknown>;
  }): Promise<Record<string, unknown>> {
    const res = await this.scanRaw(params);
    return (res.body && typeof res.body === "object" ? res.body : { raw: res.body }) as Record<string, unknown>;
  }

  async diffRaw(params: {
    demo: boolean;
    quote_id: string;
    max_credits: number;
    idempotency_key: string;
    from_snapshot_id: string;
    to_snapshot_id: string;
    format?: "json" | "markdown";
  }): Promise<HttpTransportResponse> {
    return this.dispatchMutating({
      operation: "diff",
      route: "/v1/diffs",
      demo: params.demo,
      idempotencyKey: params.idempotency_key,
      body: {
        demo: params.demo,
        quote_id: params.quote_id,
        max_credits: params.max_credits,
        from_snapshot_id: params.from_snapshot_id,
        to_snapshot_id: params.to_snapshot_id,
        format: params.format ?? "json",
      },
    });
  }

  async diff(params: {
    demo: boolean;
    quote_id: string;
    max_credits: number;
    idempotency_key: string;
    from_snapshot_id: string;
    to_snapshot_id: string;
    format?: "json" | "markdown";
  }): Promise<Record<string, unknown>> {
    const res = await this.diffRaw(params);
    return (res.body && typeof res.body === "object" ? res.body : { raw: res.body }) as Record<string, unknown>;
  }

  async listSnapshots(params: {
    demo: boolean;
    brand_id?: string;
    asin?: string;
    since_utc?: string;
    until_utc?: string;
    limit?: number;
    cursor?: string;
  }): Promise<unknown> {
    this.assertCredential("listSnapshots", params.demo);
    const qs = new URLSearchParams();
    if (params.demo) qs.set("demo", "true");
    if (params.brand_id) qs.set("brand_id", params.brand_id);
    if (params.asin) qs.set("asin", params.asin);
    if (params.since_utc) qs.set("since_utc", params.since_utc);
    if (params.until_utc) qs.set("until_utc", params.until_utc);
    if (params.limit !== undefined) qs.set("limit", String(params.limit));
    if (params.cursor) qs.set("cursor", params.cursor);

    const res = await this.transport({
      method: "GET",
      url: `${this.baseUrl}/v1/snapshots?${qs.toString()}`,
      headers: this.buildHeaders({ demo: params.demo }),
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res.body;
  }

  async getEvidenceRaw(params: {
    snapshot_id: string;
    demo: boolean;
    bucket?: string;
    format?: "json" | "markdown" | "html";
    maxItems?: number;
    offset?: number;
  }): Promise<HttpTransportResponse> {
    this.assertCredential("getEvidence", params.demo);
    const pageSize = Math.max(1, Math.min(200, params.maxItems ?? 50));
    const offsetVal = Math.max(0, params.offset ?? 0);
    const qs = new URLSearchParams();
    if (params.demo) qs.set("demo", "true");
    if (params.bucket) qs.set("bucket", params.bucket);
    qs.set("format", params.format ?? "json");
    qs.set("max_items", String(pageSize));
    qs.set("offset", String(offsetVal));

    const res = await this.transport({
      method: "GET",
      url: `${this.baseUrl}/v1/evidence/${encodeURIComponent(params.snapshot_id)}?${qs.toString()}`,
      headers: this.buildHeaders({ demo: params.demo }),
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res;
  }

  async getEvidence(params: {
    snapshot_id: string;
    demo: boolean;
    bucket?: string;
    format?: "json" | "markdown" | "html";
    maxItems?: number;
    offset?: number;
    autoPaginate?: boolean;
    maxTotalItems?: number;
  }): Promise<Record<string, unknown>> {
    this.assertCredential("getEvidence", params.demo);

    const pageSize = Math.max(1, Math.min(200, params.maxItems ?? 50));
    const maxTotal = Math.max(1, params.maxTotalItems ?? 1000);
    let currentOffset = Math.max(0, params.offset ?? 0);

    const fetchPage = async (offsetVal: number): Promise<Record<string, unknown>> => {
      const res = await this.getEvidenceRaw({
        snapshot_id: params.snapshot_id,
        demo: params.demo,
        bucket: params.bucket,
        format: params.format,
        maxItems: pageSize,
        offset: offsetVal,
      });
      return (res.body && typeof res.body === "object" ? res.body : { raw: res.body }) as Record<string, unknown>;
    };

    const firstPage = await fetchPage(currentOffset);
    if (
      !params.autoPaginate ||
      (params.format && params.format !== "json") ||
      !Array.isArray(firstPage["items"])
    ) {
      return firstPage;
    }

    const firstItems = firstPage["items"] as unknown[];
    const collected: unknown[] = [];
    let truncated = false;
    let resumeOffset: number | null = null;
    for (let idx = 0; idx < firstItems.length; idx++) {
      if (collected.length >= maxTotal) {
        truncated = true;
        resumeOffset = currentOffset + idx;
        break;
      }
      collected.push(firstItems[idx]);
    }

    let hasMore = Boolean(firstPage["has_more"]);
    let nextOffset = typeof firstPage["next_offset"] === "number" ? (firstPage["next_offset"] as number) : null;
    let guardTriggered = false;

    while (!truncated && hasMore) {
      if (collected.length >= maxTotal) {
        truncated = true;
        resumeOffset = nextOffset ?? currentOffset + collected.length;
        break;
      }
      if (nextOffset === null || nextOffset <= currentOffset) {
        guardTriggered = true;
        break;
      }
      currentOffset = nextOffset;
      const page = await fetchPage(currentOffset);
      const pageItems = Array.isArray(page["items"]) ? (page["items"] as unknown[]) : [];
      for (let idx = 0; idx < pageItems.length; idx++) {
        if (collected.length >= maxTotal) {
          truncated = true;
          resumeOffset = currentOffset + idx;
          break;
        }
        collected.push(pageItems[idx]);
      }
      if (truncated) break;

      hasMore = Boolean(page["has_more"]);
      nextOffset = typeof page["next_offset"] === "number" ? (page["next_offset"] as number) : null;
    }

    return {
      ...firstPage,
      items: collected,
      has_more: truncated || guardTriggered ? true : false,
      truncated,
      resume_offset: resumeOffset,
      pagination_guard_triggered: guardTriggered,
      ...(guardTriggered ? { incomplete_reason: "non_advancing_cursor" } : {}),
    };
  }

  async getOperation(idempotencyKey: string): Promise<unknown> {
    this.assertCredential("getOperation", false);
    const res = await this.transport({
      method: "GET",
      url: `${this.baseUrl}/v1/operations/${encodeURIComponent(idempotencyKey)}`,
      headers: this.buildHeaders({ demo: false }),
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res.body;
  }

  async reportIssue(params: {
    category: "failed" | "slow" | "wrong_classification" | "needs_review_spike" | "ux";
    note: string;
    snapshot_id?: string;
  }): Promise<unknown> {
    this.assertCredential("reportIssue", false);
    const body: Record<string, unknown> = {
      category: params.category,
      note: params.note,
    };
    if (params.snapshot_id) body["snapshot_id"] = params.snapshot_id;

    const res = await this.transport({
      method: "POST",
      url: `${this.baseUrl}/v1/feedback`,
      headers: this.buildHeaders({ demo: false, hasBody: true }),
      body,
    });
    if (res.status >= 400) throw new BrandGuardApiError(res.status, res.body);
    return res.body;
  }
}
