// GENERATED FROM packages/protocol/src — DO NOT EDIT DIRECTLY (run `node ops/sync-protocol.mjs`)
import { PRICE_VERSION, PRODUCT_MANIFEST } from "./manifest.js";

export interface BillingMetadataEnvelope {
  attempt_credits_charged: number;
  original_credits_charged: number;
  credits_remaining: number | null;
  replayed: boolean;
  price_version: typeof PRICE_VERSION;
}

export interface TeachingErrorEnvelope {
  error: string;
  message: string;
  retryable: boolean;
  retry_after_sec: number | null;
  docs_url: string;
  failure: {
    failed_by: "caller" | "target" | "us";
    reason: string;
    retry: boolean;
    failed_field: string | null;
  };
  next_action: string;
  example_fix: unknown | null;
  actions: Record<string, string>;
  billing: BillingMetadataEnvelope & {
    attempt_credits_charged: 0;
  };
}

export interface MakeTeachingErrorParams {
  error: string;
  message: string;
  failed_by: "caller" | "target" | "us";
  reason: string;
  retry: boolean;
  retry_after_sec?: number | null;
  failed_field?: string | null;
  next_action: string;
  docs_url?: string;
  example_fix?: unknown;
  actions?: Record<string, string>;
  credits_remaining?: number | null;
}

export function makeTeachingErrorEnvelope(params: MakeTeachingErrorParams): TeachingErrorEnvelope {
  const retryable = Boolean(params.retry);
  return {
    error: params.error,
    message: params.message,
    retryable,
    retry_after_sec: params.retry_after_sec ?? null,
    docs_url: params.docs_url ?? `${PRODUCT_MANIFEST.defaultBaseUrl}/llms.txt#recovery`,
    failure: {
      failed_by: params.failed_by,
      reason: params.reason,
      retry: retryable,
      failed_field: params.failed_field ?? null,
    },
    next_action: params.next_action,
    example_fix: params.example_fix ?? null,
    actions: params.actions ?? {},
    billing: {
      attempt_credits_charged: 0,
      original_credits_charged: 0,
      credits_remaining: params.credits_remaining ?? null,
      replayed: false,
      price_version: PRICE_VERSION,
    },
  };
}
