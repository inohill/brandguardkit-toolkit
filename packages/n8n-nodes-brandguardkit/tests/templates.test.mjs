import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const templatesDir = path.resolve(import.meta.dirname, "../templates");
const nativeFiles = [
  "01-weekly-amazon-map-evidence-report.json",
  "02-new-and-resolved-below-map-diff-alert.json",
  "03-ai-brand-protection-analyst-agent.json",
  "04-promo-safe-map-audit.json",
  "05-neutral-test-buy-intake-queue.json",
];
const cloudFiles = [
  "cloud-01-whitelabel-map-audit-portal.json",
  "cloud-02-hitl-self-learning-map-triage.json",
  "cloud-03-two-way-mcp-brand-analyst.json",
  "cloud-04-wave-diff-strike-recovery-ledger.json",
  "cloud-05-promo-safe-executive-digest-counsel-pack.json",
  "cloud-06-notion-map-violation-database-sync.json",
  "cloud-07-airtable-agency-map-ledger.json",
  "cloud-08-microsoft-teams-map-brief-card.json",
  "cloud-09-clickup-map-escalation-tasks.json",
  "cloud-10-gmail-monday-client-map-digest.json",
  "cloud-11-google-sheets-multi-sku-roster-audit.json",
];
const expectedFiles = [...nativeFiles, ...cloudFiles];

const GENERIC_NODE_NAME_RE = /^(HTTP Request|IF|Set|Code|Sticky Note|Webhook|Edit Fields)\s*\d*$/i;

test("all 16 dual-track & connector n8n templates pass n8n Creator Portal review gates, Sticky Note UX, valid graphs, and NEVER use $execution.id or pinData", () => {
  for (const file of expectedFiles) {
    const raw = fs.readFileSync(path.join(templatesDir, file), "utf8");
    assert.ok(!raw.includes("$execution.id"), `${file} must NEVER use $execution.id as an idempotency key`);
    assert.ok(!raw.includes("bg_live_"), `${file} must NEVER contain a hardcoded live API key`);
    assert.ok(!/\b(vitamix|breville)\b/i.test(raw), `${file} must NEVER contain third-party trademarks (ADR-0020)`);
    assert.ok(!/\.seller_name\b/.test(raw), `${file} must use live field .seller_label (not .seller_name)`);
    assert.ok(!/\.channel\b/.test(raw), `${file} must use live field .marketplace (not .channel)`);

    const wf = JSON.parse(raw);
    assert.ok(typeof wf.name === "string" && wf.name.length > 0, `${file} missing workflow name`);
    assert.equal(wf.pinData, undefined, `${file} must NOT export pinData (Creator Portal rejection rule)`);
    assert.ok(Array.isArray(wf.nodes) && wf.nodes.length >= 4, `${file} must have >= 4 nodes including sticky notes`);
    assert.ok(wf.connections && typeof wf.connections === "object", `${file} missing connections`);

    // Verify top-left master yellow sticky note (color: 3) with required Creator Portal sections & full-width cover
    const stickies = wf.nodes.filter((n) => n.type === "n8n-nodes-base.stickyNote");
    assert.ok(stickies.length >= 2, `${file} must include master yellow sticky note + zone backdrop sticky notes`);
    const masterNote = stickies.find((n) => n.parameters?.color === 3);
    assert.ok(masterNote, `${file} missing master yellow sticky note (color: 3)`);
    assert.ok(masterNote.parameters.content.includes("### How it works"), `${file} master note missing '### How it works'`);
    assert.ok(masterNote.parameters.content.includes("### Setup"), `${file} master note missing '### Setup'`);
    assert.ok(masterNote.parameters.content.includes("#full-width"), `${file} master note missing '#full-width' branded cover`);

    // Zero generic node names & every Code node must compile cleanly via vm.Script
    for (const node of wf.nodes) {
      assert.ok(
        !GENERIC_NODE_NAME_RE.test(node.name),
        `${file}: node "${node.name}" uses a generic default name (Creator Portal rejection rule)`,
      );
      if (node.type === "n8n-nodes-base.code" && node.parameters?.jsCode) {
        assert.doesNotThrow(
          () => new vm.Script(`(function($, $input){\n${node.parameters.jsCode}\n})`),
          `${file}: Code node "${node.name}" must compile cleanly via vm.Script`,
        );
      }
    }

    // Mechanical graph check: EVERY connection source & target MUST match an existing node name!
    const nodeNames = new Set(wf.nodes.map((n) => n.name));
    for (const [srcName, portMap] of Object.entries(wf.connections)) {
      assert.ok(nodeNames.has(srcName), `${file}: connection source "${srcName}" does not match any node in wf.nodes`);
      for (const branches of Object.values(portMap)) {
        for (const branch of branches) {
          for (const edge of branch) {
            assert.ok(
              nodeNames.has(edge.node),
              `${file}: connection target "${edge.node}" from "${srcName}" does not match any node in wf.nodes`,
            );
          }
        }
      }
    }

    if (nativeFiles.includes(file)) {
      const manualTriggers = wf.nodes.filter((n) => n.type === "n8n-nodes-base.manualTrigger" && !n.disabled);
      assert.ok(manualTriggers.length >= 1, `${file} must have an active manual trigger`);
      for (const trig of manualTriggers) {
        assert.ok(wf.connections[trig.name], `${file}: manual trigger "${trig.name}" is disconnected!`);
      }
      const bgkNodes = wf.nodes.filter(
        (n) => typeof n.type === "string" && n.type.includes("brandGuardKit") && !n.disabled,
      );
      assert.ok(bgkNodes.length >= 1, `${file} must include at least one active BrandGuardKit node`);
      for (const node of bgkNodes) {
        assert.equal(node.credentials, undefined, `${file} node "${node.name}" active demo path must require zero credentials`);
        const op = node.parameters?.operation;
        if (op !== "getPricing") {
          assert.equal(node.parameters?.demo, true, `${file} node "${node.name}" must set demo: true`);
        }
        if (op === "scan" || op === "diff") {
          assert.ok(
            typeof node.parameters?.idempotencyKey === "string" && node.parameters.idempotencyKey.trim().length > 0,
            `${file} node "${node.name}" must specify a caller-persisted logical idempotencyKey`,
          );
        }
      }
    } else {
      // Track A Cloud Built-In templates: 100% official core nodes (ZERO community nodes!)
      for (const node of wf.nodes) {
        assert.ok(
          node.type.startsWith("n8n-nodes-base.") || node.type.startsWith("@n8n/n8n-nodes-langchain."),
          `${file}: Cloud Built-In template node "${node.name}" has disallowed non-core type "${node.type}"`,
        );
      }
      const httpNodes = wf.nodes.filter((n) => n.type === "n8n-nodes-base.httpRequest");
      for (const hn of httpNodes) {
        assert.equal(hn.retryOnFail, true, `${file}: HTTP node "${hn.name}" must set retryOnFail: true`);
        assert.equal(hn.onError, "continueErrorOutput", `${file}: HTTP node "${hn.name}" must route errors via continueErrorOutput`);
        const headers = hn.parameters?.headerParameters?.parameters ?? [];
        assert.ok(
          headers.some((h) => h.name === "X-BG-Template"),
          `${file}: HTTP node "${hn.name}" must include X-BG-Template telemetry header`,
        );
      }
    }
  }
});

test("Template 02 routes added_violations[], resolved_violations[], and omitted_channels[], and Template 05 paginates prefilled_test_buy_records", () => {
  const raw2 = fs.readFileSync(path.join(templatesDir, "02-new-and-resolved-below-map-diff-alert.json"), "utf8");
  assert.ok(raw2.includes("added_violations"), "Template 02 must route added_violations[]");
  assert.ok(raw2.includes("resolved_violations"), "Template 02 must route resolved_violations[]");
  assert.ok(raw2.includes("omitted_channels"), "Template 02 must disclose omitted_channels[]");

  const wf5 = JSON.parse(fs.readFileSync(path.join(templatesDir, "05-neutral-test-buy-intake-queue.json"), "utf8"));
  const evNode = wf5.nodes.find((n) => n.parameters?.operation === "getEvidence");
  assert.equal(evNode?.parameters?.evidenceBucket, "prefilled_test_buy_records");
  assert.equal(evNode?.parameters?.autoPaginate, true);
});
