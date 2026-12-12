import {
  BrandGuardApiError,
  BrandGuardClient,
  IdempotencyConflictError,
  MissingCredentialError,
  type HttpTransportRequest,
  type HttpTransportResponse,
  type HttpTransportSeam,
} from "../_protocol/index.js";

export type TransportRequest = HttpTransportRequest;
export type TransportResponse = HttpTransportResponse;
export type TransportRequestFn = HttpTransportSeam;

export { MissingCredentialError, IdempotencyConflictError, BrandGuardApiError };

export interface N8nBrandGuardTransportOptions {
  baseUrl?: string;
  apiKey?: string;
  requestImpl: TransportRequestFn;
  maxPendingWaitMs?: number;
  sleepImpl?: (ms: number) => Promise<void>;
}

/**
 * Thin adapter exposing the shared zero-dependency BrandGuardClient over n8n's
 * IExecuteFunctions.helpers.httpRequest transport seam.
 */
export class N8nBrandGuardTransport extends BrandGuardClient {
  constructor(opts: N8nBrandGuardTransportOptions) {
    super({
      baseUrl: opts.baseUrl,
      apiKey: opts.apiKey,
      transport: opts.requestImpl,
      maxPendingWaitMs: opts.maxPendingWaitMs,
      sleepImpl: opts.sleepImpl,
    });
  }
}
