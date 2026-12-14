/**
 * Pure domain helpers for Flagship #1 (cloud-01).
 * Unit-tested directly via Node test runner AND embedded verbatim into n8n browser views.
 */

export const ASIN_RE = /^(B0[A-Z0-9]{8}|[0-9]{9}[0-9X])$/;

/**
 * Extracts and normalizes a 10-char Amazon ASIN or ISBN-10 from either raw input
 * or a pasted Amazon product URL (/dp/, /gp/product/, /ASIN/, ?asin=).
 */
export function extractAsinFromInput(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return { asin: "", extractedFromUrl: false, valid: false };
  const direct = s.toUpperCase();
  if (ASIN_RE.test(direct)) {
    return { asin: direct, extractedFromUrl: false, valid: true };
  }
  const urlPatterns = [
    /\/(?:dp|gp\/product|gp\/aw\/d|product|asin)\/(B0[A-Z0-9]{8}|[0-9]{9}[0-9X])(?:[/?#]|$)/i,
    /[?&]asin=(B0[A-Z0-9]{8}|[0-9]{9}[0-9X])(?:&|#|$)/i,
    /\b(B0[A-Z0-9]{8})\b/i,
  ];
  for (const re of urlPatterns) {
    const m = re.exec(s);
    if (m && m[1]) {
      const candidate = m[1].toUpperCase();
      if (ASIN_RE.test(candidate)) {
        return { asin: candidate, extractedFromUrl: true, valid: true };
      }
    }
  }
  return { asin: direct, extractedFromUrl: false, valid: false };
}

export function validateIntakeInput({ asinRaw, mapFloorUsd, channels }) {
  const parsed = extractAsinFromInput(asinRaw);
  const errors = {};
  if (!parsed.valid) {
    errors.asin = "Enter a 10-character Amazon ASIN like B0758JHZM3, or paste the full Amazon product URL.";
  }
  const floorNum = Number(mapFloorUsd);
  if (!Number.isFinite(floorNum) || floorNum <= 0 || floorNum > 1_000_000) {
    errors.map_floor_usd = "Enter a MAP floor greater than $0.00 (for example, 349.95).";
  }
  if (!Array.isArray(channels) || channels.length === 0) {
    errors.channels = "Select at least one marketplace to check.";
  }
  return {
    ok: Object.keys(errors).length === 0,
    asin: parsed.asin,
    extractedFromUrl: parsed.extractedFromUrl,
    mapFloorCents: Number.isFinite(floorNum) ? Math.round(floorNum * 100) : 0,
    errors,
  };
}

export function parseChipList(raw) {
  return String(raw ?? "")
    .split(/[,\n]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export function normalizeChannelLabel(mp) {
  const m = String(mp ?? "").toLowerCase();
  if (m.includes("amazon")) return "Amazon US";
  if (m.includes("walmart")) return "Walmart US";
  if (m.includes("google")) return "Google Shopping US";
  return mp || "Marketplace";
}

export function normalizeChannelKey(mp) {
  const m = String(mp ?? "").toLowerCase();
  if (m.includes("amazon")) return "amazon";
  if (m.includes("walmart")) return "walmart";
  if (m.includes("google")) return "google";
  return "other";
}

export function formatUsd(cents) {
  const n = Number(cents ?? 0) / 100;
  return "$" + n.toFixed(2);
}

/**
 * Copy Chief (SING ✓) + Humanizer + Hemingway verdict & default agency executive note.
 * Zero internal "Wave 1" / "2 waves" jargon on client-facing copy.
 */
export function buildVerdictCopy({ verdict, breaks, filtered, review, resolved, floorCents, captureIssues }) {
  const floorStr = formatUsd(floorCents);
  const nB = breaks.length;
  const nF = filtered.length;
  const nR = review.length;
  const nRes = resolved.length;
  const repeatCount = breaks.filter((b) => b.wave_status === "repeat").length;

  if (verdict === "INCONCLUSIVE" || (captureIssues && captureIssues.length > 0 && nB === 0)) {
    const blocked = (captureIssues || []).map((c) => normalizeChannelLabel(c.marketplace || c.channel)).filter(Boolean);
    const blockedText = blocked.length ? blocked.join(", ") : "One marketplace";
    return {
      pillText: "Partial capture: retry",
      pillTone: "hold",
      headline: `${blockedText} blocked this check. We did not report this listing as all clear.`,
      executiveNote: `${blockedText} returned an anti-bot challenge during capture, so this audit is incomplete and $0.00 was charged. Retry the check to capture all channels cleanly.`,
    };
  }

  if (nB === 0 && nR === 0) {
    const filterPart = nF > 0 ? ` We filtered ${nF} false ${nF === 1 ? "alarm" : "alarms"}.` : "";
    return {
      pillText: "All clear · 0 breaks",
      pillTone: "ok",
      headline: `All clear across monitored channels. No sellers broke the ${floorStr} floor.${filterPart}`,
      executiveNote: `Every verified New-condition listing met or stayed above ${floorStr}.${nF > 0 ? ` ${nF} off-scope ${nF === 1 ? "listing was" : "listings were"} filtered automatically so zero authorized dealers were misflagged.` : ""}`,
    };
  }

  if (nB === 0 && nR > 0) {
    return {
      pillText: `${nR} held for review`,
      pillTone: "hold",
      headline: `No confirmed breaks below ${floorStr}. ${nR} ${nR === 1 ? "listing needs" : "listings need"} a quick check.`,
      executiveNote: `Zero unauthorized breaks were confirmed below ${floorStr}, but ${nR} ${nR === 1 ? "offer was" : "offers were"} held back for verification before reaching your brief. Confirm whether any belong to authorized dealers.`,
    };
  }

  const top = breaks[0];
  const gapCents = Math.max(0, floorCents - Number(top?.observed_price_cents ?? floorCents));
  const gapStr = formatUsd(gapCents);
  const sellerWord = nB === 1 ? "unauthorized seller" : "unauthorized sellers";
  const filterSentence = nF > 0 ? ` We filtered ${nF} false ${nF === 1 ? "alarm" : "alarms"}.` : "";
  const repeatNote =
    repeatCount > 0 && top
      ? `${top.seller_label} broke MAP twice in a row, now ${gapStr} below floor. Start with their receipt for counsel.`
      : top
        ? `${top.seller_label} is lowest at ${formatUsd(top.observed_price_cents)} (${gapStr} below floor). Review their receipt with counsel first.`
        : "";
  const resolvedNote =
    nRes > 0 && resolved[0]
      ? ` ${resolved[0].seller_label} moved back above ${floorStr}.`
      : "";

  return {
    pillText: `${nB} confirmed ${nB === 1 ? "break" : "breaks"}`,
    pillTone: "danger",
    headline: `${nB} ${sellerWord} broke the ${floorStr} floor.${filterSentence}`,
    executiveNote: `${repeatNote}${resolvedNote}`.trim(),
  };
}
