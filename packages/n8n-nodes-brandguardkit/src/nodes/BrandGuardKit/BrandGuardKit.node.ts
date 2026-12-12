import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from "n8n-workflow";
import { NodeConnectionTypes, NodeOperationError } from "n8n-workflow";
import { N8nBrandGuardTransport, type TransportRequest, type TransportResponse } from "./transport/client";

function parseJsonParam(raw: unknown, fieldName: string): Record<string, unknown> {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      throw new Error(`Invalid JSON in parameter "${fieldName}".`);
    }
  }
  throw new Error(`Parameter "${fieldName}" must be a valid JSON object.`);
}

export class BrandGuardKit implements INodeType {
  description: INodeTypeDescription = {
    displayName: "BrandGuardKit",
    name: "brandGuardKit",
    icon: {
      light: "file:brandguardkit.svg",
      dark: "file:brandguardkit.dark.svg",
    },
    group: ["transform"],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description:
      "Advertised-price (MAP) evidence monitoring across Amazon, Walmart, and Google Shopping with deterministic 3-state noise gating. Evidence Export & Human Review only.",
    defaults: {
      name: "BrandGuardKit",
    },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    usableAsTool: true,
    credentials: [
      {
        name: "brandGuardKitApi",
        required: false,
      },
    ],
    properties: [
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        default: "scan",
        options: [
          {
            name: "Get Pricing",
            value: "getPricing",
            action: "Get live pricing and active channels",
            description: "Read current credit prices, packs, and active_channels[] (0 credits, keyless).",
          },
          {
            name: "Get Balance",
            value: "getBalance",
            action: "Get credit balance and daily cap",
            description: "Read available credits, held credits, and daily cap remaining (0 credits, API key required).",
          },
          {
            name: "Quote",
            value: "quote",
            action: "Request a binding 15-minute credit quote",
            description: "Request a binding credit quote before running a scan or diff (0 credits).",
          },
          {
            name: "Scan",
            value: "scan",
            action: "Run an advertised-price MAP compliance scan",
            description:
              "Scan an ASIN against MAP policy with deterministic 3-state noise gating (15 credits live; 0 credits demo/replay).",
          },
          {
            name: "List Snapshots",
            value: "listSnapshots",
            action: "List stored scan snapshots",
            description: "List stored scan snapshots filtered by brand_id or ASIN (0 credits).",
          },
          {
            name: "Diff",
            value: "diff",
            action: "Diff two snapshots for added and resolved violations",
            description:
              "Compare two snapshots to compute added_violations[] and resolved_violations[] (5 credits live; 0 demo).",
          },
          {
            name: "Get Evidence",
            value: "getEvidence",
            action: "Fetch full evidence dossier for a snapshot",
            description: "Retrieve paginated evidence dossier in JSON, Markdown, or HTML (0 credits).",
          },
          {
            name: "Get Operation",
            value: "getOperation",
            action: "Reconcile an idempotency key status",
            description: "Inspect NOT_FOUND/IN_FLIGHT/COMPLETED/FAILED status for an idempotency key (0 credits, API key required).",
          },
          {
            name: "Report Issue",
            value: "reportIssue",
            action: "Report a classification or data issue",
            description: "Submit structured feedback on a snapshot or noise gate classification (0 credits, 5/hr limit).",
          },
        ],
      },
      {
        displayName: "Demo Mode (Keyless $0 Sandbox)",
        name: "demo",
        type: "boolean",
        default: true,
        displayOptions: {
          show: {
            operation: ["quote", "scan", "listSnapshots", "diff", "getEvidence"],
          },
        },
        description:
          "Whether to run against the deterministic $0 two-wave demo sandbox without requiring API credentials.",
      },
      {
        displayName: "Base URL Override",
        name: "baseUrlOverride",
        type: "string",
        default: "https://brandguardkit.knovalabs.com",
        description: "Used when running keyless operations without configured credentials.",
      },
      {
        displayName: "Quote Target Operation",
        name: "quoteOp",
        type: "options",
        default: "scan",
        options: [
          { name: "Scan", value: "scan" },
          { name: "Diff", value: "diff" },
        ],
        displayOptions: { show: { operation: ["quote"] } },
      },
      {
        displayName: "Input JSON",
        name: "inputJson",
        type: "json",
        default:
          '{"brand_id":"vitamix_us","asin":"B0758JHZM3","map_floor_cents":34995,"currency":"USD","market":"US","advertised_price_basis":"item_price_only","channels":["amazon_us","walmart_us","google_shopping_us"],"required_tokens":["E310"],"forbidden_tokens":[],"allowlist":{"amazon_seller_ids":["ATVPDKIKX0DER"],"walmart_seller_ids":["walmart_com"],"authorized_domains":["vitamix.com"],"allowlist_complete":true,"effective_at_utc":"2026-12-01T00:00:00Z"},"promo_windows":[],"demo_fixture_wave":1}',
        displayOptions: { show: { operation: ["quote", "scan"] } },
        description: "Canonical ScanInput (or DiffInput when quoting diff).",
      },
      {
        displayName: "Quote ID",
        name: "quoteId",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { operation: ["scan", "diff"] } },
        description: "Binding quote_id returned by the Quote operation.",
      },
      {
        displayName: "Max Credits",
        name: "maxCredits",
        type: "number",
        default: 0,
        displayOptions: { show: { operation: ["scan", "diff"] } },
        description: "Maximum credits caller authorizes for this request (0 for demo, 15 for live scan, 5 for live diff).",
      },
      {
        displayName: "Idempotency Key",
        name: "idempotencyKey",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { operation: ["scan", "diff", "getOperation"] } },
        description:
          "Caller-persisted logical key per intended observation (e.g. brand-asin-2026-W50). NEVER use $execution.id.",
      },
      {
        displayName: "From Snapshot ID",
        name: "fromSnapshotId",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { operation: ["diff"] } },
      },
      {
        displayName: "To Snapshot ID",
        name: "toSnapshotId",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { operation: ["diff"] } },
      },
      {
        displayName: "Snapshot ID",
        name: "snapshotId",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Output Format",
        name: "format",
        type: "options",
        default: "json",
        options: [
          { name: "JSON", value: "json" },
          { name: "Markdown", value: "markdown" },
        ],
        displayOptions: { show: { operation: ["scan", "diff"] } },
      },
      {
        displayName: "Evidence Format",
        name: "evidenceFormat",
        type: "options",
        default: "json",
        options: [
          { name: "JSON", value: "json" },
          { name: "Markdown", value: "markdown" },
          { name: "HTML", value: "html" },
        ],
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Evidence Bucket",
        name: "evidenceBucket",
        type: "options",
        default: "all",
        options: [
          { name: "All (Full Dossier)", value: "all" },
          { name: "Flagged Comparable", value: "flagged_comparable" },
          { name: "Needs Review Offers", value: "needs_review_offers" },
          { name: "Excluded Audit", value: "excluded_audit" },
          { name: "Evidence Capture Issues", value: "evidence_capture_issues" },
          { name: "Prefilled Test-Buy Records", value: "prefilled_test_buy_records" },
        ],
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Page Size (max_items)",
        name: "maxItems",
        type: "number",
        default: 50,
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Starting Offset",
        name: "offset",
        type: "number",
        default: 0,
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Auto-Paginate Evidence",
        name: "autoPaginate",
        type: "boolean",
        default: true,
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Max Total Items",
        name: "maxTotalItems",
        type: "number",
        default: 500,
        displayOptions: { show: { operation: ["getEvidence"] } },
      },
      {
        displayName: "Brand ID Filter",
        name: "brandId",
        type: "string",
        default: "",
        displayOptions: { show: { operation: ["listSnapshots"] } },
      },
      {
        displayName: "ASIN Filter",
        name: "asin",
        type: "string",
        default: "",
        displayOptions: { show: { operation: ["listSnapshots"] } },
      },
      {
        displayName: "Issue Category",
        name: "category",
        type: "options",
        default: "wrong_classification",
        options: [
          { name: "Wrong Classification", value: "wrong_classification" },
          { name: "Needs Review Spike", value: "needs_review_spike" },
          { name: "Failed", value: "failed" },
          { name: "Slow", value: "slow" },
          { name: "UX", value: "ux" },
        ],
        displayOptions: { show: { operation: ["reportIssue"] } },
      },
      {
        displayName: "Issue Note",
        name: "note",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { operation: ["reportIssue"] } },
      },
      {
        displayName: "Optional Snapshot ID",
        name: "feedbackSnapshotId",
        type: "string",
        default: "",
        displayOptions: { show: { operation: ["reportIssue"] } },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    let creds: { apiKey?: string; baseUrl?: string } | null = null;
    try {
      creds = (await this.getCredentials("brandGuardKitApi")) as { apiKey?: string; baseUrl?: string };
    } catch {
      creds = null;
    }

    const requestImpl = async (req: TransportRequest): Promise<TransportResponse> => {
      const options: IHttpRequestOptions = {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body as IDataObject | undefined,
        json: true,
        returnFullResponse: true,
        ignoreHttpStatusErrors: true,
      };
      const full = (await this.helpers.httpRequest(options)) as {
        statusCode?: number;
        body?: unknown;
        headers?: Record<string, string>;
      };
      return {
        status: full.statusCode ?? 200,
        body: full.body,
        headers: full.headers,
      };
    };

    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter("operation", i) as string;
        const baseUrlOverride = this.getNodeParameter("baseUrlOverride", i, "https://brandguardkit.knovalabs.com") as string;
        const transport = new N8nBrandGuardTransport({
          baseUrl: creds?.baseUrl || baseUrlOverride,
          apiKey: creds?.apiKey,
          requestImpl,
        });

        let result: unknown;
        if (operation === "getPricing") {
          result = await transport.getPricing();
        } else if (operation === "getBalance") {
          result = await transport.getBalance();
        } else if (operation === "quote") {
          const demo = this.getNodeParameter("demo", i, true) as boolean;
          const quoteOp = this.getNodeParameter("quoteOp", i, "scan") as "scan" | "diff";
          const input = parseJsonParam(this.getNodeParameter("inputJson", i), "inputJson");
          result = await transport.quote({ op: quoteOp, demo, input });
        } else if (operation === "scan") {
          const demo = this.getNodeParameter("demo", i, true) as boolean;
          const quote_id = this.getNodeParameter("quoteId", i) as string;
          const max_credits = this.getNodeParameter("maxCredits", i, 0) as number;
          const idempotency_key = this.getNodeParameter("idempotencyKey", i) as string;
          const format = this.getNodeParameter("format", i, "json") as "json" | "markdown";
          const input = parseJsonParam(this.getNodeParameter("inputJson", i), "inputJson");
          result = await transport.scan({
            demo,
            quote_id,
            max_credits,
            idempotency_key,
            format: format === "markdown" ? "markdown" : "json",
            input,
          });
        } else if (operation === "listSnapshots") {
          const demo = this.getNodeParameter("demo", i, true) as boolean;
          const brand_id = (this.getNodeParameter("brandId", i, "") as string) || undefined;
          const asin = (this.getNodeParameter("asin", i, "") as string) || undefined;
          result = await transport.listSnapshots({ demo, brand_id, asin });
        } else if (operation === "diff") {
          const demo = this.getNodeParameter("demo", i, true) as boolean;
          const quote_id = this.getNodeParameter("quoteId", i) as string;
          const max_credits = this.getNodeParameter("maxCredits", i, 0) as number;
          const idempotency_key = this.getNodeParameter("idempotencyKey", i) as string;
          const from_snapshot_id = this.getNodeParameter("fromSnapshotId", i) as string;
          const to_snapshot_id = this.getNodeParameter("toSnapshotId", i) as string;
          const format = this.getNodeParameter("format", i, "json") as "json" | "markdown";
          result = await transport.diff({
            demo,
            quote_id,
            max_credits,
            idempotency_key,
            from_snapshot_id,
            to_snapshot_id,
            format: format === "markdown" ? "markdown" : "json",
          });
        } else if (operation === "getEvidence") {
          const demo = this.getNodeParameter("demo", i, true) as boolean;
          const snapshot_id = this.getNodeParameter("snapshotId", i) as string;
          const format = this.getNodeParameter("evidenceFormat", i, "json") as "json" | "markdown" | "html";
          const bucket = this.getNodeParameter("evidenceBucket", i, "all") as string;
          const maxItems = this.getNodeParameter("maxItems", i, 50) as number;
          const offset = this.getNodeParameter("offset", i, 0) as number;
          const autoPaginate = this.getNodeParameter("autoPaginate", i, true) as boolean;
          const maxTotalItems = this.getNodeParameter("maxTotalItems", i, 500) as number;
          result = await transport.getEvidence({
            snapshot_id,
            demo,
            bucket,
            format,
            maxItems,
            offset,
            autoPaginate,
            maxTotalItems,
          });
        } else if (operation === "getOperation") {
          const idempotency_key = this.getNodeParameter("idempotencyKey", i) as string;
          result = await transport.getOperation(idempotency_key);
        } else if (operation === "reportIssue") {
          const category = this.getNodeParameter("category", i) as
            | "failed"
            | "slow"
            | "wrong_classification"
            | "needs_review_spike"
            | "ux";
          const note = this.getNodeParameter("note", i) as string;
          const snapshot_id = (this.getNodeParameter("feedbackSnapshotId", i, "") as string) || undefined;
          result = await transport.reportIssue({ category, note, snapshot_id });
        } else {
          throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
        }

        returnData.push({
          json: (result && typeof result === "object" ? result : { data: result }) as IDataObject,
          pairedItem: { item: i },
        });
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: { error: error instanceof Error ? error.message : String(error) },
            pairedItem: { item: i },
          });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
      }
    }

    return [returnData];
  }
}
