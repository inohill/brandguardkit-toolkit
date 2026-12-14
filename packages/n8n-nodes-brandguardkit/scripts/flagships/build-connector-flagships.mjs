import {
  API_BASE,
  EDITORIAL_HTML_HELPER_SNIPPET,
  sticky,
  manualTrigger,
  scheduleTrigger,
  httpPost,
  httpGet,
  codeNode,
  buildConfigCodeNode,
  buildVerdictSwitchNode,
  buildNeedsReviewNode,
  buildInconclusiveNode,
  buildAllClearNode,
  buildErrorAuditNode,
  wireLinear,
  wireHttpWithError,
  wireSwitch4,
} from "./kit.mjs";

const CFG_NAME = "00 · Configure Brand & Connector";
const ERR_NAME = "Safety Net: Error Audit ($0 Charged)";
const SW_NAME = "04 · 4-Way Verdict & Coverage Switch";

function buildStandardConnectorWorkflow(spec) {
  const quoteBody = `={{ JSON.stringify({ operation: 'scan', demo: $('${CFG_NAME}').first().json.demo_mode, input: $('${CFG_NAME}').first().json.scan_input }) }}`;
  const scanBody = `={{ JSON.stringify({ demo: $('${CFG_NAME}').first().json.demo_mode, quote_id: $json.quote_id, max_credits: $json.credits_required ?? 0, idempotency_key: $('${CFG_NAME}').first().json.week_key + '-${spec.keySuffix}', input: $('${CFG_NAME}').first().json.scan_input }) }}`;
  const dossierUrl = `={{ '${API_BASE}/v1/evidence/' + encodeURIComponent($json.snapshot_id) + '?format=json&demo=' + ($('${CFG_NAME}').first().json.demo_mode ? 'true' : 'false') }}`;

  const nodes = [
    sticky(
      "st-master",
      `Overview: ${spec.shortTitle}`,
      -540,
      40,
      480,
      740,
      3,
      `![${spec.shortTitle}](${API_BASE}/covers/${spec.cover}#full-width)

## ${spec.shortTitle}
${spec.overviewLead}

### How it works
1. **${CFG_NAME}** accepts raw ASINs or pasted Amazon URLs and creates a stable weekly logical idempotency key.
2. Quotes exact credits (**$0**), runs a 3-channel MAP check across Amazon US, Walmart US, and Google Shopping US, and fetches the full sealed dossier (**$0**) unlocking all 3 noise-gate lanes and RFC 8785 SHA-256 proof.
3. **${SW_NAME}** routes Confirmed Breaks into **${spec.formatNodeName}** (plus a 1-toggle optional live ${spec.connectorName} delivery node), holds ambiguous listings for human review, flags blocked captures honestly at **$0.00**, and logs Verified Clean shield proof.

### Setup (60 seconds · $0.00 Sandbox Ready)
- Click **Test Workflow** right now to inspect live ${spec.connectorName} payloads in \`demo: true\` mode at **$0.00** with zero credentials needed.
- Enable **${spec.optionalDeliveryNode.name}** and add your ${spec.connectorName} webhook or token when ready to push live.
- Claim **$1.00 free starter credit** (6 live 3-channel checks, no card) at [brandguardkit.knovalabs.com/billing](${API_BASE}/billing?ref=n8n-${spec.refSlug}) and set \`demo_mode: false\` for live client SKUs.

**Scope boundary:** Evidence-export only. BrandGuardKit by KnovaLabs never sends seller warning emails, cease-and-desist letters, or Brand Registry IP complaints.`,
    ),
    sticky("st-z1", "Zone 1: Triggers & Forgiving Config", 0, 40, 560, 400, 4, `### 1. Intake & ${spec.connectorName} Target\n1-click demo or Monday 6AM schedule. Parses Amazon URLs or raw ASINs cleanly.`),
    sticky("st-z2", "Zone 2: Quote -> 3-Channel Scan -> Full Dossier ($0)", 600, 40, 940, 400, 5, "### 2. Deterministic Proof Engine\nBinding $0 quote, 3-channel scan, and free full sealed dossier with RFC 8785 SHA-256 and 3-State Noise Gate."),
    sticky("st-z3", `Zone 3: 4-Way Verdict Switch & ${spec.connectorName} Delivery`, 1580, 40, 1020, 740, 6, `### 3. Zero-Dead-End Routing\nConfirmed Breaks -> ${spec.connectorName} payload + optional live sync | Needs Review -> Triage Queue | Inconclusive -> $0 Ops Alert | Clean -> Shield Proof.`),
    sticky("st-z4", "Zone 4: 3-Tier Error Audit Safety Net ($0)", 600, 500, 940, 240, 7, "### 4. Error Resilience\nEvery BrandGuardKit HTTP call retries 3x and branches here via `continueErrorOutput` with **$0.00** charged."),

    manualTrigger(`${spec.idPrefix}-manual`, `Manual Trigger (Test ${spec.connectorName} Demo)`, 60, 140),
    scheduleTrigger(`${spec.idPrefix}-cron`, `Weekly Monday 6AM ${spec.connectorName} Run`, 60, 300, spec.cron || "0 6 * * 1"),
    buildConfigCodeNode(`${spec.idPrefix}-cfg`, CFG_NAME, 340, 220, { extra: spec.extraConfig || {} }),
    httpPost(`${spec.idPrefix}-quote`, "01 · Binding Pre-Flight Quote ($0)", 660, 220, `${API_BASE}/v1/quote`, spec.tag, quoteBody),
    httpPost(`${spec.idPrefix}-scan`, "02 · Run 3-Channel MAP Scan", 940, 220, `${API_BASE}/v1/scans`, spec.tag, scanBody),
    httpGet(`${spec.idPrefix}-dossier`, "03 · Fetch Full Sealed Dossier ($0)", 1240, 220, dossierUrl, spec.tag),
    buildVerdictSwitchNode(`${spec.idPrefix}-sw`, SW_NAME, 1640, 260),

    codeNode(`${spec.idPrefix}-format`, spec.formatNodeName, 1980, 100, spec.formatCode),
    spec.optionalDeliveryNode,
    buildNeedsReviewNode(`${spec.idPrefix}-review`, "Queue Ambiguous Listings for Review", 1980, 280, CFG_NAME, spec.connectorName),
    buildInconclusiveNode(`${spec.idPrefix}-inc`, "Flag Inconclusive Capture ($0 Ops Alert)", 1980, 460, CFG_NAME, spec.tag),
    buildAllClearNode(`${spec.idPrefix}-clean`, `Confirm Verified Clean (${spec.connectorName} Log)`, 1980, 620, CFG_NAME, spec.connectorName),
    buildErrorAuditNode(`${spec.idPrefix}-err`, ERR_NAME, 940, 590, spec.tag),
  ];

  const connections = {};
  wireLinear(connections, [`Manual Trigger (Test ${spec.connectorName} Demo)`, CFG_NAME]);
  wireLinear(connections, [`Weekly Monday 6AM ${spec.connectorName} Run`, CFG_NAME]);
  wireLinear(connections, [CFG_NAME, "01 · Binding Pre-Flight Quote ($0)"]);
  wireHttpWithError(connections, "01 · Binding Pre-Flight Quote ($0)", "02 · Run 3-Channel MAP Scan", ERR_NAME);
  wireHttpWithError(connections, "02 · Run 3-Channel MAP Scan", "03 · Fetch Full Sealed Dossier ($0)", ERR_NAME);
  wireHttpWithError(connections, "03 · Fetch Full Sealed Dossier ($0)", SW_NAME, ERR_NAME);
  wireSwitch4(connections, SW_NAME, [
    spec.formatNodeName,
    "Queue Ambiguous Listings for Review",
    "Flag Inconclusive Capture ($0 Ops Alert)",
    `Confirm Verified Clean (${spec.connectorName} Log)`,
  ]);
  wireLinear(connections, [spec.formatNodeName, spec.optionalDeliveryNode.name]);
  connections[spec.optionalDeliveryNode.name] = {
    main: [[], [{ node: ERR_NAME, type: "main", index: 0 }]],
  };

  return {
    name: spec.workflowName,
    active: false,
    settings: { executionOrder: "v1" },
    meta: {
      templateCredsSetupCompleted: true,
      brandguardkitTrack: "cloud_builtin",
      brandguardkitSpecVersion: "1.3",
      legalBoundary: "Evidence export and human review only. Zero automated seller emails or legal letters.",
    },
    nodes,
    connections,
  };
}

// ============================================================================
// CLOUD 06: Notion MAP Violation & Strike Database Sync
// ============================================================================
export function buildCloud06() {
  const tag = "cloud-06-notion-map-violation-database-sync";
  return buildStandardConnectorWorkflow({
    idPrefix: "c6",
    tag,
    refSlug: "cloud-06",
    keySuffix: "notion",
    connectorName: "Notion",
    shortTitle: "Notion MAP Violation & Strike Database Sync",
    workflowName: "BrandGuardKit Cloud 06: Notion MAP Violation & Strike Database Sync (4-Way Router)",
    cover: "n8n-amazon-price-tracker-without-false-alarms.jpg",
    overviewLead:
      "Turn confirmed Amazon US, Walmart US, and Google Shopping US MAP breaks into clean, client-shareable Notion database rows complete with seller ID, price gap, shielded false-alarm count, and RFC 8785 SHA-256 verification links.",
    extraConfig: { notion_database_id: "REPLACE_WITH_NOTION_DATABASE_ID" },
    formatNodeName: "Build Notion Database Page Payloads",
    formatCode: `// Branch 0: Build Ready-to-Post Notion /v1/pages Payloads (1 page per confirmed seller)
const cfg = $('${CFG_NAME}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';
const dbId = cfg.notion_database_id || 'REPLACE_WITH_NOTION_DATABASE_ID';

const pages = breaks.map((o, idx) => {
  const obs = Number(o.effective_price_cents ?? o.observed_price_cents ?? 0);
  const gap = Math.max(0, floorCents - obs);
  const pct = floorCents > 0 ? Number(((gap / floorCents) * 100).toFixed(1)) : 0;
  return {
    parent: { database_id: dbId },
    properties: {
      Title: { title: [{ text: { content: (o.seller_label || 'Unknown Seller') + ' (' + cfg.asin + ') - $' + (obs / 100).toFixed(2) } }] },
      Brand: { rich_text: [{ text: { content: cfg.brand_label } }] },
      ASIN: { rich_text: [{ text: { content: cfg.asin } }] },
      Marketplace: { select: { name: o.marketplace || 'amazon_us' } },
      'Observed USD': { number: Number((obs / 100).toFixed(2)) },
      'MAP Floor USD': { number: Number((floorCents / 100).toFixed(2)) },
      'Undercut %': { number: pct },
      'False Alarms Shielded': { number: excluded.length },
      'SHA-256 Receipt': { rich_text: [{ text: { content: sha.slice(0, 24) } }] },
      'Verify Link': { url: '${API_BASE}/tools/map-evidence-verifier' },
    },
    children: [
      {
        object: 'block',
        type: 'callout',
        callout: {
          rich_text: [{ type: 'text', text: { content: 'Confirmed New-condition break #' + (idx + 1) + ': $' + (gap / 100).toFixed(2) + ' below $' + (floorCents / 100).toFixed(2) + ' MAP floor. ' + excluded.length + ' off-scope false alarm(s) filtered out.' } }],
        },
      },
    ],
  };
});

return [{
  json: {
    route: 'NOTION_PAGES_READY',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    pages_count: pages.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    first_page_payload: pages[0] || null,
    notion_pages: pages,
  },
}];`,
    optionalDeliveryNode: httpPost(
      "c6-deliver",
      "Optional: Create Notion Violation Page",
      2300,
      100,
      "https://api.notion.com/v1/pages",
      tag,
      "={{ JSON.stringify($json.first_page_payload) }}",
      [{ name: "Notion-Version", value: "2022-06-28" }],
      { disabled: true, notes: "Enable this node and add an Authorization: Bearer <NOTION_TOKEN> header credential to create Notion database rows live." },
    ),
  });
}

// ============================================================================
// CLOUD 07: Airtable Multi-Brand Agency MAP Ledger
// ============================================================================
export function buildCloud07() {
  const tag = "cloud-07-airtable-agency-map-ledger";
  return buildStandardConnectorWorkflow({
    idPrefix: "c7",
    tag,
    refSlug: "cloud-07",
    keySuffix: "airtable",
    connectorName: "Airtable",
    shortTitle: "Airtable Multi-Brand Agency MAP Ledger",
    workflowName: "BrandGuardKit Cloud 07: Airtable Multi-Brand Agency MAP Ledger (Idempotent Upsert)",
    cover: "best-map-monitoring-tools-for-amazon-agencies-2026.jpg",
    overviewLead:
      "Sync clean, deduplicated MAP violation rows into your agency's multi-brand Airtable ledger using deterministic upsert keys so Monday re-runs never create duplicate rows or pollute client views.",
    extraConfig: { airtable_base_id: "appREPLACE_BASE", airtable_table_name: "MAP Violations" },
    formatNodeName: "Format Airtable Idempotent Upsert Batch",
    formatCode: `// Branch 0: Format Airtable Batch Upsert Records (performUpsert on Dedup Key)
const cfg = $('${CFG_NAME}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';

const records = breaks.map((o) => {
  const obs = Number(o.effective_price_cents ?? o.observed_price_cents ?? 0);
  const gap = Math.max(0, floorCents - obs);
  const dedupKey = [cfg.week_key, o.marketplace || 'unknown', (o.seller_label || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '_')].join('|');
  return {
    fields: {
      'Dedup Key': dedupKey,
      Brand: cfg.brand_label,
      ASIN: cfg.asin,
      Seller: o.seller_label || 'Unknown Seller',
      Marketplace: o.marketplace || 'amazon_us',
      'Observed USD': Number((obs / 100).toFixed(2)),
      'MAP Floor USD': Number((floorCents / 100).toFixed(2)),
      'Undercut USD': Number((gap / 100).toFixed(2)),
      'False Alarms Shielded': excluded.length,
      'Evidence SHA-256': sha,
      'Offer URL': o.offer_url || '',
      'Verify URL': '${API_BASE}/tools/map-evidence-verifier',
    },
  };
});

return [{
  json: {
    route: 'AIRTABLE_UPSERT_READY',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    records_count: records.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    airtable_request_body: {
      performUpsert: { fieldsToMergeOn: ['Dedup Key'] },
      records: records.slice(0, 10),
    },
  },
}];`,
    optionalDeliveryNode: httpPost(
      "c7-deliver",
      "Optional: Upsert Airtable Ledger Batch",
      2300,
      100,
      "https://api.airtable.com/v0/appREPLACE_BASE/MAP%20Violations",
      tag,
      "={{ JSON.stringify($json.airtable_request_body) }}",
      [],
      { disabled: true, notes: "Enable this node, set method PATCH (or POST), and attach your Airtable Personal Access Token credential." },
    ),
  });
}

// ============================================================================
// CLOUD 08: Microsoft Teams Adaptive Card v1.5 MAP Brief
// ============================================================================
export function buildCloud08() {
  const tag = "cloud-08-microsoft-teams-map-brief-card";
  return buildStandardConnectorWorkflow({
    idPrefix: "c8",
    tag,
    refSlug: "cloud-08",
    keySuffix: "teams",
    connectorName: "Microsoft Teams",
    shortTitle: "Microsoft Teams Adaptive Card MAP Brief",
    workflowName: "BrandGuardKit Cloud 08: Microsoft Teams Adaptive Card v1.5 MAP Brief (4-Way Router)",
    cover: "how-to-fix-suppressed-amazon-buy-box.jpg",
    overviewLead:
      "Post a boardroom-clean Microsoft Teams Adaptive Card v1.5 whenever a real Amazon, Walmart, or Google Shopping MAP break lands, showing exact seller undercuts, false alarms shielded, and 1-click SHA-256 verification.",
    extraConfig: { teams_webhook_url: "https://example.webhook.office.com/webhookb2/REPLACE" },
    formatNodeName: "Build Microsoft Teams Adaptive Card v1.5",
    formatCode: `// Branch 0: Build Microsoft Teams Adaptive Card v1.5 Payload
const cfg = $('${CFG_NAME}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const review = Array.isArray(dossier.needs_review_offers) ? dossier.needs_review_offers : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';

const sellerFacts = breaks.slice(0, 6).map((o) => {
  const obs = Number(o.effective_price_cents ?? o.observed_price_cents ?? 0);
  const gap = Math.max(0, floorCents - obs);
  return {
    title: (o.seller_label || 'Unknown Seller') + ' (' + (o.marketplace || 'marketplace') + ')',
    value: '$' + (obs / 100).toFixed(2) + ' (-$' + (gap / 100).toFixed(2) + ' below $' + (floorCents / 100).toFixed(2) + ')',
  };
});

const adaptiveCard = {
  type: 'message',
  attachments: [
    {
      contentType: 'application/vnd.microsoft.card.adaptive',
      content: {
        $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
        type: 'AdaptiveCard',
        version: '1.5',
        body: [
          { type: 'TextBlock', size: 'Medium', weight: 'Bolder', color: 'Accent', text: cfg.agency_name + ' | MAP Compliance Brief' },
          { type: 'TextBlock', size: 'Large', weight: 'Bolder', wrap: true, text: breaks.length + ' confirmed MAP break(s) on ' + cfg.brand_label + ' (' + cfg.asin + ')' },
          {
            type: 'ColumnSet',
            columns: [
              { type: 'Column', width: 'stretch', items: [{ type: 'TextBlock', text: 'Confirmed breaks', isSubtle: true, size: 'Small' }, { type: 'TextBlock', text: String(breaks.length), weight: 'Bolder', size: 'Large', color: 'Attention' }] },
              { type: 'Column', width: 'stretch', items: [{ type: 'TextBlock', text: 'False alarms filtered', isSubtle: true, size: 'Small' }, { type: 'TextBlock', text: String(excluded.length), weight: 'Bolder', size: 'Large', color: 'Good' }] },
              { type: 'Column', width: 'stretch', items: [{ type: 'TextBlock', text: 'Held for review', isSubtle: true, size: 'Small' }, { type: 'TextBlock', text: String(review.length), weight: 'Bolder', size: 'Large', color: 'Warning' }] },
            ],
          },
          { type: 'FactSet', facts: sellerFacts },
          { type: 'TextBlock', isSubtle: true, size: 'Small', wrap: true, text: 'RFC 8785 SHA-256: ' + sha.slice(0, 24) + '... | Evidence export only | BrandGuardKit by KnovaLabs' },
        ],
        actions: [
          { type: 'Action.OpenUrl', title: 'Verify SHA-256 Offline', url: '${API_BASE}/tools/map-evidence-verifier' },
          { type: 'Action.OpenUrl', title: 'Open Sample Client Brief', url: '${API_BASE}/sample-report.html' },
        ],
      },
    },
  ],
};

return [{
  json: {
    route: 'TEAMS_ADAPTIVE_CARD_READY',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    confirmed_violations: breaks.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    teams_card_payload: adaptiveCard,
  },
}];`,
    optionalDeliveryNode: httpPost(
      "c8-deliver",
      "Optional: Post Teams Adaptive Card",
      2300,
      100,
      "={{ $('00 · Configure Brand & Connector').first().json.teams_webhook_url }}",
      tag,
      "={{ JSON.stringify($json.teams_card_payload) }}",
      [],
      { disabled: true, notes: "Enable this node and paste your Microsoft Teams Workflow / Incoming Webhook URL into 00 · Configure Brand & Connector." },
    ),
  });
}

// ============================================================================
// CLOUD 09: ClickUp MAP Escalation & Neutral Test-Buy Task Queue
// ============================================================================
export function buildCloud09() {
  const tag = "cloud-09-clickup-map-escalation-tasks";
  return buildStandardConnectorWorkflow({
    idPrefix: "c9",
    tag,
    refSlug: "cloud-09",
    keySuffix: "clickup",
    connectorName: "ClickUp",
    shortTitle: "ClickUp MAP Escalation & Test-Buy Task Queue",
    workflowName: "BrandGuardKit Cloud 09: ClickUp MAP Escalation & Test-Buy Task Queue (4-Way Router)",
    cover: "how-to-remove-unauthorized-sellers-on-amazon.jpg",
    overviewLead:
      "Route confirmed unauthorized undercuts straight into a prioritized ClickUp list with seller ID, MAP gap %, SHA-256 receipt proof, and neutral test-buy checklist steps while filtering out noise automatically.",
    extraConfig: { clickup_list_id: "REPLACE_CLICKUP_LIST_ID" },
    formatNodeName: "Build ClickUp Escalation Task Payloads",
    formatCode: `// Branch 0: Build ClickUp API v2 Task Payloads with Neutral Evidence Checklist
const cfg = $('${CFG_NAME}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';

const tasks = breaks.map((o) => {
  const obs = Number(o.effective_price_cents ?? o.observed_price_cents ?? 0);
  const gap = Math.max(0, floorCents - obs);
  const pct = floorCents > 0 ? Number(((gap / floorCents) * 100).toFixed(1)) : 0;
  const priority = pct >= 10 ? 1 : 2; // 1 = Urgent, 2 = High in ClickUp
  return {
    name: '[MAP Break -' + pct + '%] ' + (o.seller_label || 'Unknown Seller') + ' on ' + (o.marketplace || 'marketplace') + ' (' + cfg.asin + ')',
    priority,
    tags: ['map-evidence', cfg.brand_id, o.marketplace || 'marketplace'],
    markdown_description: [
      '### Confirmed New-Condition MAP Break',
      '- **Brand:** ' + cfg.brand_label + ' (' + cfg.asin + ')',
      '- **Seller:** ' + (o.seller_label || 'Unknown Seller'),
      '- **Marketplace:** ' + (o.marketplace || 'marketplace'),
      '- **Observed Price:** $' + (obs / 100).toFixed(2) + ' (-$' + (gap / 100).toFixed(2) + ' / -' + pct + '% below $' + (floorCents / 100).toFixed(2) + ' floor)',
      '- **False Alarms Shielded This Run:** ' + excluded.length,
      '- **RFC 8785 SHA-256 Receipt:** \`' + sha + '\`',
      '- **Verify Offline:** ${API_BASE}/tools/map-evidence-verifier',
      '',
      '### Neutral Next Steps (Human & Counsel Only)',
      '- [ ] Verify storefront listing and seller ID against authorized distributor list',
      '- [ ] Log neutral test-buy order if seller is unauthorized and persistent',
      '- [ ] Forward sealed receipt to brand VP or outside counsel (never send automated threats)',
    ].join('\\n'),
  };
});

return [{
  json: {
    route: 'CLICKUP_TASKS_READY',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    tasks_count: tasks.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    first_task_payload: tasks[0] || null,
    clickup_tasks: tasks,
  },
}];`,
    optionalDeliveryNode: httpPost(
      "c9-deliver",
      "Optional: Create ClickUp Escalation Task",
      2300,
      100,
      "={{ 'https://api.clickup.com/api/v2/list/' + $('00 · Configure Brand & Connector').first().json.clickup_list_id + '/task' }}",
      tag,
      "={{ JSON.stringify($json.first_task_payload) }}",
      [],
      { disabled: true, notes: "Enable this node and add an Authorization header credential with your ClickUp API token." },
    ),
  });
}

// ============================================================================
// CLOUD 10: Gmail Monday Client Executive MAP Digest (KnovaLabs Editorial HTML)
// ============================================================================
export function buildCloud10() {
  const tag = "cloud-10-gmail-monday-client-map-digest";
  return buildStandardConnectorWorkflow({
    idPrefix: "c10",
    tag,
    refSlug: "cloud-10",
    keySuffix: "gmail",
    connectorName: "Gmail",
    shortTitle: "Gmail Monday Client Executive MAP Digest",
    workflowName: "BrandGuardKit Cloud 10: Gmail Monday Client Executive MAP Digest (Editorial HTML)",
    cover: "map-monitoring-software-pricing-2026.jpg",
    overviewLead:
      "Send brand founders a crisp, KnovaLabs-styled Monday morning Editorial HTML email brief showing confirmed undercuts, false alarms filtered out before reaching their inbox, and a 1-click SHA-256 verification link.",
    extraConfig: { client_email: "vp@clientbrand.example" },
    formatNodeName: "Compose Editorial HTML Client Digest",
    formatCode: `${EDITORIAL_HTML_HELPER_SNIPPET}
// Branch 0: Compose Print- & Email-Safe KnovaLabs Editorial HTML Client Digest
const cfg = $('${CFG_NAME}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const review = Array.isArray(dossier.needs_review_offers) ? dossier.needs_review_offers : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';
const sorted = breaks.slice().sort((a, b) => (a.effective_price_cents ?? a.observed_price_cents ?? 0) - (b.effective_price_cents ?? b.observed_price_cents ?? 0));
const lowest = sorted[0] || null;
const gapCents = lowest ? Math.max(0, floorCents - Number(lowest.effective_price_cents ?? lowest.observed_price_cents ?? floorCents)) : 0;

const subject = cfg.brand_label + ' Monday MAP Brief (' + cfg.asin + '): ' + sorted.length + ' confirmed break(s), ' + excluded.length + ' false alarm(s) filtered';
const headline = sorted.length + ' unauthorized seller' + (sorted.length === 1 ? '' : 's') + ' broke the ' + fmtUsd(floorCents) + ' floor. We filtered ' + excluded.length + ' false alarm' + (excluded.length === 1 ? '' : 's') + '.';
const execNote = (lowest ? (lowest.seller_label || 'Lowest seller') + ' is ' + fmtUsd(gapCents) + ' below the ' + fmtUsd(floorCents) + ' floor on ' + (lowest.marketplace || 'marketplace') + '. ' : '')
  + excluded.length + ' off-scope listing(s) were filtered out cleanly so no authorized dealers were misflagged.';

const htmlBody = renderEditorialHtml({
  title: subject,
  agencyName: cfg.agency_name,
  brandLabel: cfg.brand_label,
  kicker: 'Monday Executive MAP Digest',
  asin: cfg.asin,
  floorCents,
  headline,
  execNote,
  breaks: sorted,
  filteredCount: excluded.length,
  reviewCount: review.length,
  sha,
});

const textBody = [
  subject,
  '',
  headline,
  execNote,
  '',
  'Confirmed Sellers:',
  ...sorted.map((o, i) => (i + 1) + '. ' + (o.seller_label || 'Unknown Seller') + ' (' + (o.marketplace || 'marketplace') + '): ' + fmtUsd(o.effective_price_cents ?? o.observed_price_cents ?? 0)),
  '',
  'RFC 8785 SHA-256 Receipt: ' + sha,
  'Verify Offline: ${API_BASE}/tools/map-evidence-verifier',
  'Evidence export only. BrandGuardKit by KnovaLabs.',
].join('\\n');

return [{
  json: {
    route: 'GMAIL_DIGEST_READY',
    to: cfg.client_email || 'vp@clientbrand.example',
    subject,
    confirmed_violations: sorted.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    html_body: htmlBody,
    text_body: textBody,
  },
}];`,
    optionalDeliveryNode: {
      id: "c10-deliver",
      name: "Optional: Send Gmail Client Digest",
      type: "n8n-nodes-base.gmail",
      typeVersion: 2.1,
      position: [2300, 100],
      disabled: true,
      notes: "Enable this node and connect your Gmail OAuth credential to send the Editorial HTML brief every Monday morning.",
      parameters: {
        sendTo: "={{ $json.to }}",
        subject: "={{ $json.subject }}",
        emailType: "html",
        message: "={{ $json.html_body }}",
        options: {},
      },
    },
  });
}

// ============================================================================
// CLOUD 11: Google Sheets Multi-SKU Roster Audit Log
// ============================================================================
export function buildCloud11() {
  const tag = "cloud-11-google-sheets-multi-sku-roster-audit";
  return buildStandardConnectorWorkflow({
    idPrefix: "c11",
    tag,
    refSlug: "cloud-11",
    keySuffix: "sheets",
    connectorName: "Google Sheets",
    shortTitle: "Google Sheets Multi-SKU Roster Audit Log",
    workflowName: "BrandGuardKit Cloud 11: Google Sheets Multi-SKU Roster Audit Log (4-Way Router)",
    cover: "keepa-sp-api-vs-3-channel-map-monitoring.jpg",
    overviewLead:
      "Append clean, pivot-ready 3-channel MAP audit rows to a Google Sheet across Amazon US, Walmart US, and Google Shopping US with deterministic dedup keys, false-alarm shield counts, and offline SHA-256 links.",
    extraConfig: { google_sheet_webhook_or_id: "REPLACE_SPREADSHEET_ID" },
    formatNodeName: "Format Google Sheets Audit Rows & CSV",
    formatCode: `// Branch 0: Format Pivot-Ready Google Sheets Audit Rows + CSV Backup
const cfg = $('${CFG_NAME}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const review = Array.isArray(dossier.needs_review_offers) ? dossier.needs_review_offers : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';
const observedAt = ev.observed_at_utc || new Date().toISOString();

const rows = breaks.map((o) => {
  const obs = Number(o.effective_price_cents ?? o.observed_price_cents ?? 0);
  const gap = Math.max(0, floorCents - obs);
  const pct = floorCents > 0 ? Number(((gap / floorCents) * 100).toFixed(1)) : 0;
  return {
    dedup_key: cfg.week_key + '|' + (o.marketplace || 'unknown') + '|' + (o.seller_label || 'unknown'),
    observed_at_utc: observedAt,
    brand: cfg.brand_label,
    asin: cfg.asin,
    marketplace: o.marketplace || 'amazon_us',
    seller_label: o.seller_label || 'Unknown Seller',
    observed_usd: Number((obs / 100).toFixed(2)),
    map_floor_usd: Number((floorCents / 100).toFixed(2)),
    undercut_usd: Number((gap / 100).toFixed(2)),
    undercut_pct: pct,
    false_alarms_shielded: excluded.length,
    held_for_review: review.length,
    evidence_sha256: sha,
    verify_url: '${API_BASE}/tools/map-evidence-verifier',
  };
});

const cols = ['dedup_key', 'observed_at_utc', 'brand', 'asin', 'marketplace', 'seller_label', 'observed_usd', 'map_floor_usd', 'undercut_usd', 'undercut_pct', 'false_alarms_shielded', 'evidence_sha256'];
const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => JSON.stringify(r[c] ?? '')).join(','))].join('\\n');

return [{
  json: {
    route: 'GOOGLE_SHEETS_ROWS_READY',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    rows_count: rows.length,
    false_alarms_shielded: excluded.length,
    evidence_sha256: sha,
    sheet_rows: rows,
    csv_export: csv,
  },
}];`,
    optionalDeliveryNode: {
      id: "c11-deliver",
      name: "Optional: Append Rows to Google Sheets",
      type: "n8n-nodes-base.googleSheets",
      typeVersion: 4.5,
      position: [2300, 100],
      disabled: true,
      notes: "Enable this node, connect your Google Sheets OAuth credential, and select your agency MAP Audit spreadsheet.",
      parameters: {
        operation: "append",
        documentId: { __rl: true, value: "REPLACE_SPREADSHEET_ID", mode: "id" },
        sheetName: { __rl: true, value: "MAP Audit Log", mode: "name" },
        columns: { mappingMode: "autoMapInputData", value: {} },
        options: {},
      },
    },
  });
}
