import {
  API_BASE,
  EDITORIAL_HTML_HELPER_SNIPPET,
  sticky,
  manualTrigger,
  scheduleTrigger,
  codeNode,
  buildConfigCodeNode,
  buildVerdictSwitchNode,
  buildNeedsReviewNode,
  buildInconclusiveNode,
  buildAllClearNode,
  wireLinear,
  wireSwitch4,
} from "./kit.mjs";

const BGK_TYPE = "@brandguardkit/n8n-nodes-brandguardkit.brandGuardKit";

function bgkNode(id, name, x, y, parameters) {
  return {
    id,
    name,
    type: BGK_TYPE,
    typeVersion: 1,
    position: [x, y],
    parameters,
  };
}

// ============================================================================
// TRACK B 01: Weekly Amazon + 3-Channel MAP Evidence Report (Native Node)
// ============================================================================
export function buildTrackB01() {
  const cfgName = "00 · Brand & SKU Config";
  const swName = "04 · 4-Way Verdict & Coverage Switch";

  const briefCode = `${EDITORIAL_HTML_HELPER_SNIPPET}
// Branch 0: Format Weekly Agency Editorial HTML & Markdown Brief
const cfg = $('${cfgName}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const review = Array.isArray(dossier.needs_review_offers) ? dossier.needs_review_offers : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';
const headline = breaks.length + ' confirmed below-MAP seller(s) on ' + cfg.brand_label + ' (' + cfg.asin + '). ' + excluded.length + ' false alarm(s) filtered.';
const execNote = 'Captured via the zero-dependency @brandguardkit/n8n-nodes-brandguardkit community node across Amazon US, Walmart US, and Google Shopping US.';

return [{
  json: {
    route: 'WEEKLY_AGENCY_BRIEF',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    confirmed_violations: breaks.length,
    false_alarms_shielded: excluded.length,
    held_for_review: review.length,
    evidence_sha256: sha,
    headline,
    editorial_brief_html: renderEditorialHtml({
      title: cfg.brand_label + ' Weekly MAP Brief (' + cfg.asin + ')',
      agencyName: cfg.agency_name,
      brandLabel: cfg.brand_label,
      kicker: 'Weekly Agency MAP Brief',
      asin: cfg.asin,
      floorCents,
      headline,
      execNote,
      breaks,
      filteredCount: excluded.length,
      reviewCount: review.length,
      sha,
    }),
  },
}];`;

  const nodes = [
    sticky(
      "st-master",
      "Overview: Weekly 3-Channel MAP Evidence Report (Native Node)",
      -540,
      40,
      480,
      680,
      3,
      `![Weekly MAP Evidence Report](${API_BASE}/covers/n8n-amazon-walmart-google-map-monitoring-workflow.jpg#full-width)

## Weekly 3-Channel MAP Evidence Report (Native BrandGuardKit Node)
Runs deterministic Amazon US, Walmart US, and Google Shopping US checks using the official zero-dependency **@brandguardkit/n8n-nodes-brandguardkit** node, then routes every verdict into a clean 4-way branch.

### How it works
1. **${cfgName}** parses pasted Amazon URLs or raw ASINs and generates a weekly logical idempotency key.
2. **BrandGuardKit Quote ($0)** -> **BrandGuardKit Scan** -> **BrandGuardKit Fetch Full Dossier ($0)** runs automatically with retry & idempotency protection built into the native node.
3. **${swName}** builds a print-ready KnovaLabs Editorial HTML Brief on violations, queues ambiguous offers for human check, flags blocked channels honestly at **$0.00**, and logs All-Clear shield counts.

### Setup (60 seconds · $0.00 Sandbox Ready)
- Install \`@brandguardkit/n8n-nodes-brandguardkit\` on self-hosted n8n, then click **Test Workflow** right now in \`demo: true\` mode (**$0.00**, zero credentials required).
- Switch \`demo\` to \`false\` and attach your BrandGuardKit API credential for live client ASINs.`,
    ),
    sticky("st-z1", "Zone 1: Triggers & Forgiving SKU Config", 0, 40, 560, 400, 4, "### 1. Intake\nManual demo trigger + weekly Monday schedule."),
    sticky("st-z2", "Zone 2: Native BrandGuardKit Node Pipeline", 600, 40, 920, 400, 5, "### 2. Quote -> Scan -> Full Dossier ($0)\nZero runtime dependencies, automatic 409/503 operation reconciliation."),
    sticky("st-z3", "Zone 3: 4-Way Verdict & Editorial Deliverables", 1560, 40, 740, 740, 6, "### 3. Zero-Dead-End Routing\nConfirmed Brief | Needs Review | Inconclusive $0 | Verified Clean."),

    manualTrigger("tb1-manual", "Manual Trigger (Run Demo Now)", 60, 140),
    scheduleTrigger("tb1-cron", "Weekly Monday 6AM Schedule", 60, 300, "0 6 * * 1"),
    buildConfigCodeNode("tb1-cfg", cfgName, 340, 220, {}),
    bgkNode("tb1-quote", "01 · BrandGuardKit Quote (Demo $0)", 660, 220, {
      operation: "quote",
      demo: true,
      quoteOp: "scan",
      inputJson: "={{ JSON.stringify($json.scan_input) }}",
    }),
    bgkNode("tb1-scan", "02 · BrandGuardKit Scan (Demo $0)", 940, 220, {
      operation: "scan",
      demo: true,
      quoteId: "={{ $json.quote_id }}",
      maxCredits: 0,
      idempotencyKey: "={{ $('00 · Brand & SKU Config').first().json.week_key + '-tb1' }}",
      inputJson: "={{ JSON.stringify($('00 · Brand & SKU Config').first().json.scan_input) }}",
    }),
    bgkNode("tb1-ev", "03 · BrandGuardKit Full Dossier ($0)", 1240, 220, {
      operation: "getEvidence",
      demo: true,
      snapshotId: "={{ $json.snapshot_id }}",
    }),
    buildVerdictSwitchNode("tb1-sw", swName, 1600, 260),
    codeNode("tb1-brief", "Format Weekly Editorial Agency Brief", 1960, 100, briefCode),
    buildNeedsReviewNode("tb1-review", "Queue Ambiguous Listings for Review", 1960, 280, cfgName, "Native Weekly Brief"),
    buildInconclusiveNode("tb1-inc", "Flag Inconclusive Capture ($0 Ops Alert)", 1960, 460, cfgName, "01-weekly-amazon-map-evidence-report"),
    buildAllClearNode("tb1-clean", "Confirm Verified Clean & Shielded Noise", 1960, 620, cfgName, "Native Weekly Brief"),
  ];

  const connections = {};
  wireLinear(connections, ["Manual Trigger (Run Demo Now)", cfgName]);
  wireLinear(connections, ["Weekly Monday 6AM Schedule", cfgName]);
  wireLinear(connections, [
    cfgName,
    "01 · BrandGuardKit Quote (Demo $0)",
    "02 · BrandGuardKit Scan (Demo $0)",
    "03 · BrandGuardKit Full Dossier ($0)",
    swName,
  ]);
  wireSwitch4(connections, swName, [
    "Format Weekly Editorial Agency Brief",
    "Queue Ambiguous Listings for Review",
    "Flag Inconclusive Capture ($0 Ops Alert)",
    "Confirm Verified Clean & Shielded Noise",
  ]);

  return {
    name: "BrandGuardKit 01: Weekly 3-Channel MAP Evidence Report (Native Node + 4-Way Router)",
    active: false,
    settings: { executionOrder: "v1" },
    meta: { templateCredsSetupCompleted: true, brandguardkitTrack: "native_community_node", brandguardkitSpecVersion: "1.3" },
    nodes,
    connections,
  };
}

// ============================================================================
// TRACK B 02: New & Resolved Below-MAP Diff Alert (Native Node)
// ============================================================================
export function buildTrackB02() {
  const cfgName = "00 · Brand & SKU Config";
  const swName = "07 · 4-Way Diff & Coverage Switch";

  const diffBriefCode = `${EDITORIAL_HTML_HELPER_SNIPPET}
// Branch 0: Route added_violations[], persistent_violations[], resolved_violations[], and omitted_channels[]
const cfg = $('${cfgName}').first().json;
const diff = $input.first()?.json ?? {};
const added = Array.isArray(diff.added_violations) ? diff.added_violations : [];
const persistent = Array.isArray(diff.persistent_violations) ? diff.persistent_violations : [];
const resolved = Array.isArray(diff.resolved_violations) ? diff.resolved_violations : [];
const omitted = Array.isArray(diff.omitted_channels) ? diff.omitted_channels : [];
const floorCents = Number(cfg.map_floor_cents || 34995);

const breaks = [
  ...persistent.map((o) => ({ ...o, strike_label: 'Repeat (2 checks)' })),
  ...added.map((o) => ({ ...o, strike_label: 'New this check' })),
];

const headline = resolved.length + ' resolved win(s), ' + persistent.length + ' repeat strike(s), and ' + added.length + ' new break(s).';
const execNote = (omitted.length ? 'Disclosure: omitted_channels = ' + omitted.join(', ') + '. ' : 'All monitored channels completed cleanly. ')
  + 'Forward repeat strikes to counsel first and highlight resolved sellers in your Monday client recap.';

return [{
  json: {
    route: 'WAVE_DIFF_STRIKE_ALERT',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    added_violations: added,
    persistent_violations: persistent,
    resolved_violations: resolved,
    omitted_channels: omitted,
    headline,
    editorial_brief_html: renderEditorialHtml({
      title: cfg.brand_label + ' Wave Diff Alert (' + cfg.asin + ')',
      agencyName: cfg.agency_name,
      brandLabel: cfg.brand_label,
      kicker: 'Wave Diff Strike Alert',
      asin: cfg.asin,
      floorCents,
      headline,
      execNote,
      breaks,
      resolved,
      filteredCount: 0,
      reviewCount: 0,
      sha: diff.evidence_sha256 || '',
    }),
  },
}];`;

  const diffSwitch = {
    id: "tb2-sw",
    name: swName,
    type: "n8n-nodes-base.switch",
    typeVersion: 3.2,
    position: [2040, 260],
    parameters: {
      rules: {
        values: [
          {
            outputKey: "New or Repeat Strikes",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: "tb2-r0",
                  leftValue: "={{ ($json.added_violations?.length ?? 0) + ($json.persistent_violations?.length ?? 0) > 0 }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
          {
            outputKey: "Omitted Channels ($0 Warning)",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: "tb2-r1",
                  leftValue: "={{ ($json.omitted_channels?.length ?? 0) > 0 }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
        ],
      },
      options: {
        fallbackOutput: "extra",
        renameFallbackOutput: "Full Recovery / All Clear",
      },
    },
  };

  const nodes = [
    sticky(
      "st-master",
      "Overview: New & Resolved Below-MAP Diff Alert (Native Node)",
      -540,
      40,
      480,
      680,
      3,
      `![New and Resolved MAP Diff Alert](${API_BASE}/covers/how-to-remove-unauthorized-sellers-on-amazon.jpg#full-width)

## New & Resolved Below-MAP Diff Alert (Native Node)
Runs Wave 1 and Wave 2 scans via the native BrandGuardKit node, computes a deterministic diff separating \`added_violations\`, \`persistent_violations\`, and \`resolved_violations\`, and explicitly discloses \`omitted_channels\`.

### How it works
1. **${cfgName}** parses Amazon URLs or ASINs and emits deterministic logical keys for Wave 1, Wave 2, and Diff.
2. Runs Quote + Scan Wave 1 -> Quote + Scan Wave 2 -> Quote + Run Wave Diff.
3. **${swName}** routes active strikes to a win-first Editorial HTML brief, discloses omitted channels honestly, and celebrates Full Recovery wins.

### Setup (60 seconds · $0.00 Sandbox Ready)
- Click **Test Workflow** right now in \`demo: true\` mode (**$0.00**, zero credentials required).`,
    ),
    sticky("st-z1", "Zone 1: Triggers & Logical Keys", 0, 40, 560, 400, 4, "### 1. Wave Config\nCaller-persisted logical keys for Wave 1, Wave 2, and Diff."),
    sticky("st-z2", "Zone 2: Native 2-Wave Capture & Diff", 600, 40, 1400, 400, 5, "### 2. Deterministic Wave-Over-Wave Diff\nZero LLM comparison guesswork."),
    sticky("st-z3", "Zone 3: Strike, Omitted Channel & Recovery Routing", 2000, 40, 720, 620, 6, "### 3. Win-First Diff Deliverables\nRoutes added_violations[], resolved_violations[], and omitted_channels[]."),

    manualTrigger("tb2-manual", "Manual Trigger (Run 2-Wave Diff Demo)", 60, 140),
    scheduleTrigger("tb2-cron", "Weekly Monday 6AM Diff Schedule", 60, 300, "0 6 * * 1"),
    buildConfigCodeNode("tb2-cfg", cfgName, 340, 220, {}),
    bgkNode("tb2-q1", "01 · Quote Wave 1", 640, 220, { operation: "quote", demo: true, quoteOp: "scan", inputJson: "={{ JSON.stringify($json.wave1_input) }}" }),
    bgkNode("tb2-s1", "02 · Scan Wave 1", 860, 220, { operation: "scan", demo: true, quoteId: "={{ $json.quote_id }}", maxCredits: 0, idempotencyKey: "={{ $('00 · Brand & SKU Config').first().json.week_key + '-w1' }}", inputJson: "={{ JSON.stringify($('00 · Brand & SKU Config').first().json.wave1_input) }}" }),
    bgkNode("tb2-q2", "03 · Quote Wave 2", 1080, 220, { operation: "quote", demo: true, quoteOp: "scan", inputJson: "={{ JSON.stringify($('00 · Brand & SKU Config').first().json.wave2_input) }}" }),
    bgkNode("tb2-s2", "04 · Scan Wave 2", 1300, 220, { operation: "scan", demo: true, quoteId: "={{ $json.quote_id }}", maxCredits: 0, idempotencyKey: "={{ $('00 · Brand & SKU Config').first().json.week_key + '-w2' }}", inputJson: "={{ JSON.stringify($('00 · Brand & SKU Config').first().json.wave2_input) }}" }),
    bgkNode("tb2-qd", "05 · Quote Wave Diff", 1520, 220, { operation: "quote", demo: true, quoteOp: "diff", inputJson: "={{ JSON.stringify({ brand_id: $('00 · Brand & SKU Config').first().json.brand_id, from_snapshot_id: $('02 · Scan Wave 1').first().json.snapshot_id, to_snapshot_id: $json.snapshot_id }) }}" }),
    bgkNode("tb2-diff", "06 · Run Wave Diff", 1740, 220, { operation: "diff", demo: true, quoteId: "={{ $json.quote_id }}", maxCredits: 0, idempotencyKey: "={{ $('00 · Brand & SKU Config').first().json.week_key + '-diff' }}", fromSnapshotId: "={{ $('02 · Scan Wave 1').first().json.snapshot_id }}", toSnapshotId: "={{ $('04 · Scan Wave 2').first().json.snapshot_id }}" }),
    diffSwitch,
    codeNode("tb2-brief", "Build Win-First Diff Strike Brief", 2360, 100, diffBriefCode),
    buildInconclusiveNode("tb2-inc", "Disclose Omitted Channels ($0 Ops Alert)", 2360, 280, cfgName, "02-new-and-resolved-below-map-diff-alert"),
    buildAllClearNode("tb2-clean", "Confirm Full Recovery All-Clear", 2360, 460, cfgName, "Native Wave Diff"),
  ];

  const connections = {};
  wireLinear(connections, ["Manual Trigger (Run 2-Wave Diff Demo)", cfgName]);
  wireLinear(connections, ["Weekly Monday 6AM Diff Schedule", cfgName]);
  wireLinear(connections, [
    cfgName,
    "01 · Quote Wave 1",
    "02 · Scan Wave 1",
    "03 · Quote Wave 2",
    "04 · Scan Wave 2",
    "05 · Quote Wave Diff",
    "06 · Run Wave Diff",
    swName,
  ]);
  connections[swName] = {
    main: [
      [{ node: "Build Win-First Diff Strike Brief", type: "main", index: 0 }],
      [{ node: "Disclose Omitted Channels ($0 Ops Alert)", type: "main", index: 0 }],
      [{ node: "Confirm Full Recovery All-Clear", type: "main", index: 0 }],
    ],
  };

  return {
    name: "BrandGuardKit 02: New & Resolved Below-MAP Diff Alert (Native Node + 3-Way Router)",
    active: false,
    settings: { executionOrder: "v1" },
    meta: { templateCredsSetupCompleted: true, brandguardkitTrack: "native_community_node", brandguardkitSpecVersion: "1.3" },
    nodes,
    connections,
  };
}

// ============================================================================
// TRACK B 03: AI Brand Protection Analyst Agent (Native usableAsTool + Preflight)
// ============================================================================
export function buildTrackB03() {
  const briefCode = `// Format Native usableAsTool Agent Preflight & Readiness Summary
const pricing = $input.first()?.json ?? {};
const channels = pricing.active_channels || ['amazon_us', 'walmart_us', 'google_shopping_us'];
return [{
  json: {
    status: 'NATIVE_AI_TOOL_READY',
    active_channels: channels,
    unit_pricing_usd: { scan_3_channel: 0.15, wave_diff: 0.05, quote_or_evidence_or_inconclusive: 0.00 },
    legal_boundary: 'Evidence export only. Agent has zero email or legal-filing tools attached.',
    sample_prompts: [
      'Run a $0 demo check on B0758JHZM3 at a $349.95 MAP floor and report confirmed breaks plus false alarms filtered.',
      'Compare Wave 1 vs Wave 2 in demo mode and list resolved sellers first.',
    ],
    verify_url: '${API_BASE}/tools/map-evidence-verifier',
  },
}];`;

  const nodes = [
    sticky(
      "st-master",
      "Overview: AI Brand Protection Analyst (Native usableAsTool)",
      -540,
      40,
      480,
      640,
      3,
      `![AI Brand Protection Analyst Native Tool](${API_BASE}/covers/mcp-server-amazon-map-compliance-claude-cursor.jpg#full-width)

## AI Brand Protection Analyst (Native \`usableAsTool\` Node)
Runs a live **$0.00** capability discovery check on the zero-dependency \`@brandguardkit/n8n-nodes-brandguardkit\` node (\`usableAsTool: true\`) and stages a ready-to-connect AI Agent + Memory blueprint for self-hosted n8n teams.

### How it works
1. **Manual Trigger** calls **BrandGuardKit Get Pricing ($0 Discovery)** to verify active channels and exact per-call unit pricing.
2. **Format AI Tool Readiness & Policy Brief** outputs starter prompts, active channels, and strict evidence-only guardrails.
3. Connect the \`BrandGuardKit\` node directly as an AI Agent Tool in any self-hosted n8n LangChain workflow (\`usableAsTool: true\`).

### Setup (60 seconds · $0.00 Sandbox Ready)
- Click **Test Workflow** right now with zero credentials to verify live connectivity and active marketplace channels.`,
    ),
    sticky("st-z1", "Zone 1: Instant $0 Discovery & Policy Brief", 0, 40, 1020, 360, 4, "### 1. Live Channel & Pricing Preflight\nVerifies active channels and exact unit costs at $0.00 before attaching to any LLM agent."),

    manualTrigger("tb3-manual", "Manual Trigger (Run $0 Tool Preflight)", 60, 180),
    bgkNode("tb3-pricing", "01 · BrandGuardKit Get Pricing ($0 Discovery)", 380, 180, { operation: "getPricing" }),
    codeNode("tb3-ready", "02 · Format AI Tool Readiness & Policy Brief", 720, 180, briefCode),
  ];

  const connections = {};
  wireLinear(connections, [
    "Manual Trigger (Run $0 Tool Preflight)",
    "01 · BrandGuardKit Get Pricing ($0 Discovery)",
    "02 · Format AI Tool Readiness & Policy Brief",
  ]);

  return {
    name: "BrandGuardKit 03: AI Brand Protection Analyst Preflight (Native usableAsTool)",
    active: false,
    settings: { executionOrder: "v1" },
    meta: { templateCredsSetupCompleted: true, brandguardkitTrack: "native_community_node", brandguardkitSpecVersion: "1.3" },
    nodes,
    connections,
  };
}

// ============================================================================
// TRACK B 04: Promo-Safe Authorized Dealer Audit (Native Node)
// ============================================================================
export function buildTrackB04() {
  const cfgName = "00 · Brand & SKU Config";
  const swName = "04 · 4-Way Promo Verdict Switch";

  const promoCode = `${EDITORIAL_HTML_HELPER_SNIPPET}
// Branch 0: Format Promo-Safe Audit Brief (Native Node)
const cfg = $('${cfgName}').first().json;
const ev = $input.first()?.json ?? {};
const dossier = ev.dossier ?? ev;
const breaks = Array.isArray(dossier.flagged_comparable) ? dossier.flagged_comparable : [];
const excluded = Array.isArray(dossier.excluded_audit) ? dossier.excluded_audit : [];
const floorCents = Number(dossier.map_floor_cents || cfg.map_floor_cents || 34995);
const sha = ev.evidence_sha256 || dossier.evidence_sha256 || '';
const headline = breaks.length + ' out-of-promo MAP break(s) confirmed; ' + excluded.length + ' approved promo & noise listing(s) shielded.';
const execNote = 'Promo-window rules evaluated deterministically before flagging any dealer.';

return [{
  json: {
    route: 'PROMO_SAFE_VIOLATION_BRIEF',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    confirmed_violations: breaks.length,
    promo_and_noise_shielded: excluded.length,
    evidence_sha256: sha,
    headline,
    editorial_brief_html: renderEditorialHtml({
      title: cfg.brand_label + ' Promo-Safe Audit (' + cfg.asin + ')',
      agencyName: cfg.agency_name,
      brandLabel: cfg.brand_label,
      kicker: 'Promo-Safe MAP Audit',
      asin: cfg.asin,
      floorCents,
      headline,
      execNote,
      breaks,
      filteredCount: excluded.length,
      reviewCount: 0,
      sha,
    }),
  },
}];`;

  const nodes = [
    sticky(
      "st-master",
      "Overview: Promo-Safe Authorized Dealer Audit (Native Node)",
      -540,
      40,
      480,
      680,
      3,
      `![Promo-Safe Dealer Audit](${API_BASE}/covers/why-automated-map-warning-emails-backfire.jpg#full-width)

## Promo-Safe Authorized Dealer Audit (Native BrandGuardKit Node)
Evaluates active brand promo windows deterministically so authorized dealers running approved discounts are never misflagged.

### How it works
1. **${cfgName}** declares the active promo floor, UTC dates, and authorized dealer allowlist.
2. **Quote Promo-Safe Scan ($0)** -> **Run Promo-Safe Scan** -> **Fetch Full Dossier ($0)**.
3. **${swName}** routes out-of-promo breaks to a print-ready Editorial HTML brief, queues ambiguous listings for review, flags blocked channels honestly at **$0.00**, and confirms Promo-Protected All-Clear weeks.

### Setup (60 seconds · $0.00 Sandbox Ready)
- Click **Test Workflow** right now in \`demo: true\` mode (**$0.00**, zero credentials required).`,
    ),
    sticky("st-z1", "Zone 1: Triggers & Promo Window Config", 0, 40, 560, 400, 4, "### 1. Promo Policy\nAuthorized promo window + allowlist."),
    sticky("st-z2", "Zone 2: Native Promo-Safe Pipeline", 600, 40, 920, 400, 5, "### 2. Quote -> Scan -> Full Dossier ($0)"),
    sticky("st-z3", "Zone 3: 4-Way Promo Verdict Routing", 1560, 40, 740, 740, 6, "### 3. Zero-Friendly-Fire Deliverables"),

    manualTrigger("tb4-manual", "Manual Trigger (Run Promo-Safe Demo)", 60, 140),
    scheduleTrigger("tb4-cron", "Promo-Week Daily 7AM Check", 60, 300, "0 7 * * *"),
    buildConfigCodeNode("tb4-cfg", cfgName, 340, 220, {
      promo_windows: [
        {
          id: "holiday_promo_window",
          channels: ["amazon_us", "walmart_us", "google_shopping_us"],
          seller_scope: "authorized_only",
          promo_floor_cents: 31995,
          start_utc: "2026-11-20T00:00:00Z",
          end_utc: "2026-12-31T23:59:59Z",
        },
      ],
    }),
    bgkNode("tb4-quote", "01 · Quote Promo-Safe Scan ($0)", 660, 220, { operation: "quote", demo: true, quoteOp: "scan", inputJson: "={{ JSON.stringify($json.scan_input) }}" }),
    bgkNode("tb4-scan", "02 · Run Promo-Safe Scan (Demo $0)", 940, 220, { operation: "scan", demo: true, quoteId: "={{ $json.quote_id }}", maxCredits: 0, idempotencyKey: "={{ $('00 · Brand & SKU Config').first().json.week_key + '-promo' }}", inputJson: "={{ JSON.stringify($('00 · Brand & SKU Config').first().json.scan_input) }}" }),
    bgkNode("tb4-ev", "03 · Fetch Full Promo Dossier ($0)", 1240, 220, { operation: "getEvidence", demo: true, snapshotId: "={{ $json.snapshot_id }}" }),
    buildVerdictSwitchNode("tb4-sw", swName, 1600, 260),
    codeNode("tb4-brief", "Format Promo-Safe Audit Brief", 1960, 100, promoCode),
    buildNeedsReviewNode("tb4-review", "Queue Ambiguous Promo Listings", 1960, 280, cfgName, "Native Promo Audit"),
    buildInconclusiveNode("tb4-inc", "Flag Inconclusive Capture ($0 Ops Alert)", 1960, 460, cfgName, "04-promo-safe-map-audit"),
    buildAllClearNode("tb4-clean", "Confirm Promo-Protected All-Clear", 1960, 620, cfgName, "Native Promo Audit"),
  ];

  const connections = {};
  wireLinear(connections, ["Manual Trigger (Run Promo-Safe Demo)", cfgName]);
  wireLinear(connections, ["Promo-Week Daily 7AM Check", cfgName]);
  wireLinear(connections, [cfgName, "01 · Quote Promo-Safe Scan ($0)", "02 · Run Promo-Safe Scan (Demo $0)", "03 · Fetch Full Promo Dossier ($0)", swName]);
  wireSwitch4(connections, swName, [
    "Format Promo-Safe Audit Brief",
    "Queue Ambiguous Promo Listings",
    "Flag Inconclusive Capture ($0 Ops Alert)",
    "Confirm Promo-Protected All-Clear",
  ]);

  return {
    name: "BrandGuardKit 04: Promo-Safe Authorized Dealer Audit (Native Node + 4-Way Router)",
    active: false,
    settings: { executionOrder: "v1" },
    meta: { templateCredsSetupCompleted: true, brandguardkitTrack: "native_community_node", brandguardkitSpecVersion: "1.3" },
    nodes,
    connections,
  };
}

// ============================================================================
// TRACK B 05: Neutral Test-Buy Evidence Intake Queue (Native Auto-Paginate)
// ============================================================================
export function buildTrackB05() {
  const cfgName = "00 · Brand & SKU Config";
  const swName = "04 · 4-Way Test-Buy Intake Router";

  const csvCode = `// Branch 0: Format Neutral Counsel Test-Buy Intake CSV & Queue
const cfg = $('${cfgName}').first().json;
const res = $input.first()?.json ?? {};
const items = Array.isArray(res.items) ? res.items : (Array.isArray(res.dossier?.prefilled_test_buy_records) ? res.dossier.prefilled_test_buy_records : []);
const sha = res.evidence_sha256 || '';
const header = ['observation_id', 'asin', 'marketplace', 'seller_label', 'observed_usd', 'offer_url', 'evidence_sha256'].join(',');
const rows = items.map((r) => [
  r.observation_id || '',
  cfg.asin,
  r.marketplace || '',
  r.seller_label || '',
  (Number(r.effective_price_cents ?? r.observed_price_cents ?? 0) / 100).toFixed(2),
  r.offer_url || '',
  sha,
].map((v) => JSON.stringify(String(v))).join(','));

return [{
  json: {
    route: 'NEUTRAL_TEST_BUY_QUEUE_READY',
    brand_label: cfg.brand_label,
    asin: cfg.asin,
    records_count: items.length,
    evidence_sha256: sha,
    neutral_test_buy_csv: [header, ...rows].join('\\n'),
    records: items,
    legal_boundary: 'Neutral evidence export only. Brand counsel authorizes any test-buy purchase.',
  },
}];`;

  const tbSwitch = {
    id: "tb5-sw",
    name: swName,
    type: "n8n-nodes-base.switch",
    typeVersion: 3.2,
    position: [1600, 260],
    parameters: {
      rules: {
        values: [
          {
            outputKey: "Test-Buy Records Ready",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: "tb5-r0",
                  leftValue: "={{ ($json.items?.length ?? $json.dossier?.prefilled_test_buy_records?.length ?? 0) > 0 }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
          {
            outputKey: "Inconclusive ($0 Charged)",
            renameOutput: true,
            conditions: {
              options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
              conditions: [
                {
                  id: "tb5-r1",
                  leftValue: "={{ $('02 · Scan Demo SKU').first().json?.verdict === 'INCONCLUSIVE' }}",
                  rightValue: true,
                  operator: { type: "boolean", operation: "true", singleValue: true },
                },
              ],
              combinator: "and",
            },
          },
        ],
      },
      options: {
        fallbackOutput: "extra",
        renameFallbackOutput: "Zero Test-Buys Needed (Clean)",
      },
    },
  };

  const nodes = [
    sticky(
      "st-master",
      "Overview: Neutral Test-Buy Evidence Intake Queue (Native Node)",
      -540,
      40,
      480,
      680,
      3,
      `![Neutral Test-Buy Intake Queue](${API_BASE}/covers/map-violation-evidence-pack-for-counsel.jpg#full-width)

## Neutral Test-Buy Evidence Intake Queue (Native Auto-Paginate Node)
Auto-paginates \`prefilled_test_buy_records\` at **$0.00** using the native BrandGuardKit node and exports a counsel-ready CSV with RFC 8785 SHA-256 provenance.

### How it works
1. **${cfgName}** parses Amazon URLs or raw ASINs and assigns a deterministic logical key.
2. **Quote Demo Scan ($0)** -> **Scan Demo SKU** -> **Auto-Paginate Neutral Test-Buy Records ($0)**.
3. **${swName}** exports a ready-to-forward CSV when records exist, flags blocked channels honestly at **$0.00**, and logs Clean confirmation when zero test-buys are needed.

### Setup (60 seconds · $0.00 Sandbox Ready)
- Click **Test Workflow** right now in \`demo: true\` mode (**$0.00**, zero credentials required).`,
    ),
    sticky("st-z1", "Zone 1: Triggers & SKU Config", 0, 40, 560, 400, 4, "### 1. Intake\nManual demo + weekly schedule."),
    sticky("st-z2", "Zone 2: Native Scan & Auto-Paginate ($0)", 600, 40, 920, 400, 5, "### 2. Bounded Auto-Pagination\nBuilt-in cursor guard prevents infinite loops on large catalogs."),
    sticky("st-z3", "Zone 3: Counsel CSV, Inconclusive & Clean Router", 1560, 40, 740, 620, 6, "### 3. Counsel-Ready Export\nZero legal letters drafted; clean neutral evidence only."),

    manualTrigger("tb5-manual", "Manual Trigger (Run Test-Buy Queue Demo)", 60, 140),
    scheduleTrigger("tb5-cron", "Weekly Monday 7AM Counsel Queue", 60, 300, "0 7 * * 1"),
    buildConfigCodeNode("tb5-cfg", cfgName, 340, 220, {}),
    bgkNode("tb5-quote", "01 · Quote Demo Scan ($0)", 660, 220, { operation: "quote", demo: true, quoteOp: "scan", inputJson: "={{ JSON.stringify($json.scan_input) }}" }),
    bgkNode("tb5-scan", "02 · Scan Demo SKU", 940, 220, { operation: "scan", demo: true, quoteId: "={{ $json.quote_id }}", maxCredits: 0, idempotencyKey: "={{ $('00 · Brand & SKU Config').first().json.week_key + '-tb5' }}", inputJson: "={{ JSON.stringify($('00 · Brand & SKU Config').first().json.scan_input) }}" }),
    bgkNode("tb5-ev", "03 · Auto-Paginate Neutral Test-Buy Records ($0)", 1240, 220, {
      operation: "getEvidence",
      demo: true,
      snapshotId: "={{ $json.snapshot_id }}",
      evidenceBucket: "prefilled_test_buy_records",
      autoPaginate: true,
    }),
    tbSwitch,
    codeNode("tb5-csv", "Build Neutral Counsel Test-Buy CSV", 1960, 100, csvCode),
    buildInconclusiveNode("tb5-inc", "Flag Inconclusive Capture ($0 Ops Alert)", 1960, 280, cfgName, "05-neutral-test-buy-intake-queue"),
    buildAllClearNode("tb5-clean", "Confirm Zero Test-Buys Needed", 1960, 460, cfgName, "Native Test-Buy Queue"),
  ];

  const connections = {};
  wireLinear(connections, ["Manual Trigger (Run Test-Buy Queue Demo)", cfgName]);
  wireLinear(connections, ["Weekly Monday 7AM Counsel Queue", cfgName]);
  wireLinear(connections, [cfgName, "01 · Quote Demo Scan ($0)", "02 · Scan Demo SKU", "03 · Auto-Paginate Neutral Test-Buy Records ($0)", swName]);
  connections[swName] = {
    main: [
      [{ node: "Build Neutral Counsel Test-Buy CSV", type: "main", index: 0 }],
      [{ node: "Flag Inconclusive Capture ($0 Ops Alert)", type: "main", index: 0 }],
      [{ node: "Confirm Zero Test-Buys Needed", type: "main", index: 0 }],
    ],
  };

  return {
    name: "BrandGuardKit 05: Neutral Test-Buy Evidence Intake Queue (Native Auto-Paginate + Router)",
    active: false,
    settings: { executionOrder: "v1" },
    meta: { templateCredsSetupCompleted: true, brandguardkitTrack: "native_community_node", brandguardkitSpecVersion: "1.3" },
    nodes,
    connections,
  };
}
