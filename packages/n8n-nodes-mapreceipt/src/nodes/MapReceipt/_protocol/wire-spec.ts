// GENERATED FROM packages/protocol/src — DO NOT EDIT DIRECTLY (run `node ops/sync-protocol.mjs`)
export interface McpToolAnnotations {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

export interface OperationWireSpec {
  name: string;
  method: "GET" | "POST";
  path: string;
  credits: number;
  auth: "none" | "bearer_only" | "bearer_or_demo";
  requiresIdempotencyKey: boolean;
  summary: string;
  annotations: McpToolAnnotations;
}

export const OPERATIONS_WIRE_SPEC = {
  pricing: {
    name: "pricing",
    method: "GET",
    path: "/v1/pricing",
    credits: 0,
    auth: "none",
    requiresIdempotencyKey: false,
    summary: "Current price version, active cleared retail channels, per-operation credits, and prepaid pack tiers.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  balance: {
    name: "balance",
    method: "GET",
    path: "/v1/balance",
    credits: 0,
    auth: "bearer_only",
    requiresIdempotencyKey: false,
    summary: "Available credits, held credits, daily cap remaining, and top-up URL.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  quote: {
    name: "quote",
    method: "POST",
    path: "/v1/quote",
    credits: 0,
    auth: "bearer_or_demo",
    requiresIdempotencyKey: false,
    summary: "Validate scan or diff inputs, inspect 24h tenant cache status, and issue a signed quote_id.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
  scan: {
    name: "scan",
    method: "POST",
    path: "/v1/scans",
    credits: 15,
    auth: "bearer_or_demo",
    requiresIdempotencyKey: true,
    summary: "Capture and deterministically classify advertised offers into comparable, needs_review, and excluded buckets.",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  list_snapshots: {
    name: "list_snapshots",
    method: "GET",
    path: "/v1/snapshots",
    credits: 0,
    auth: "bearer_or_demo",
    requiresIdempotencyKey: false,
    summary: "List stored tenant snapshots sorted observed_at_utc DESC with since_utc/until_utc and cursor pagination.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  diff: {
    name: "diff",
    method: "POST",
    path: "/v1/diffs",
    credits: 5,
    auth: "bearer_or_demo",
    requiresIdempotencyKey: true,
    summary: "Read-only historical diff between two compatible ordered snapshots across ok-covered channels.",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  evidence: {
    name: "evidence",
    method: "GET",
    path: "/v1/evidence/{snapshot_id}",
    credits: 0,
    auth: "bearer_or_demo",
    requiresIdempotencyKey: false,
    summary: "Retrieve immutable evidence dossier, JCS SHA-256 digest, HTML/MD export, and paginated neutral test-buy records.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  get_operation: {
    name: "get_operation",
    method: "GET",
    path: "/v1/operations/{idempotency_key}",
    credits: 0,
    auth: "bearer_only",
    requiresIdempotencyKey: false,
    summary: "Reconcile paid operation state (COMPLETED|IN_FLIGHT|FAILED|NOT_FOUND) to prevent double-spend.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  report_issue: {
    name: "report_issue",
    method: "POST",
    path: "/v1/feedback",
    credits: 0,
    auth: "bearer_only",
    requiresIdempotencyKey: false,
    summary: "Report parser bugs or unexpected needs_review anomalies (rate-limited 5/hr, zero secrets).",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
} as const satisfies Record<string, OperationWireSpec>;

export type OperationName = keyof typeof OPERATIONS_WIRE_SPEC;
export const OPERATION_NAMES = Object.keys(OPERATIONS_WIRE_SPEC) as OperationName[];
