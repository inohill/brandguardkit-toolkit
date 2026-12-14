import {
  MAPReceiptApiError,
  MapReceiptClient,
  IdempotencyConflictError,
  MissingCredentialError,
  type HttpTransportRequest,
  type HttpTransportResponse,
  type HttpTransportSeam,
} from "../_protocol/index.js";

export type TransportRequest = HttpTransportRequest;
export type TransportResponse = HttpTransportResponse;
export type TransportRequestFn = HttpTransportSeam;

export { MissingCredentialError, IdempotencyConflictError, MAPReceiptApiError };

export interface N8nMAPReceiptTransportOptions {
  baseUrl?: string;
  apiKey?: string;
  requestImpl: TransportRequestFn;
  maxPendingWaitMs?: number;
  sleepImpl?: (ms: number) => Promise<void>;
}

/**
 * Thin adapter exposing the shared zero-dependency MapReceiptClient over n8n's
 * IExecuteFunctions.helpers.httpRequest transport seam.
 */
export class N8nMAPReceiptTransport extends MapReceiptClient {
  constructor(opts: N8nMAPReceiptTransportOptions) {
    super({
      baseUrl: opts.baseUrl,
      apiKey: opts.apiKey,
      transport: opts.requestImpl,
      maxPendingWaitMs: opts.maxPendingWaitMs,
      sleepImpl: opts.sleepImpl,
    });
  }
}
