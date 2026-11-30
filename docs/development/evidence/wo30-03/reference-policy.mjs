// Proposed independent review-only oracle. No product or Windows operation.
export function reviewDnsCandidate(input) {
  // Review eligibility only. Never issue or consume an execution authorization.
  const result = (reason) => ({ status: reason === "READY_FOR_REVIEW" ? "REVIEW_ONLY" : "BLOCKED", reason, executionAuthorized: false });
  if (!input || typeof input !== "object" || Array.isArray(input)) return result("INVALID_INPUT");
  const { action, sessionId, targetId, nowMs, evidence, policy } = input;
  const textId = (v) => typeof v === "string" && /^[A-Za-z0-9._:-]{1,128}$/.test(v);
  const time = (v) => Number.isSafeInteger(v) && v >= 0;
  if (action !== "opt.dns_flush" || !textId(sessionId) || !textId(targetId) || !time(nowMs)) return result("INVALID_REQUEST");
  if (!policy || !Number.isSafeInteger(policy.maxAgeMs) || policy.maxAgeMs <= 0 || policy.maxAgeMs > 600000) return result("INVALID_POLICY");
  if (!Array.isArray(evidence) || evidence.length < 1 || evidence.length > 64) return result("MISSING_EVIDENCE");
  const ids = new Set();
  for (const e of evidence) {
    if (!e || typeof e !== "object" || !textId(e.id) || ids.has(e.id) ||
        !textId(e.provider) || !textId(e.sessionId) || !textId(e.targetId) ||
        !time(e.observedAtMs) || !time(e.expiresAtMs) || e.expiresAtMs <= e.observedAtMs ||
        !["COMPLETE","PARTIAL","FAILED","UNAVAILABLE"].includes(e.status) ||
        !["CACHE_SPECIFIC","LOOKUP_ONLY","CONTRADICTORY"].includes(e.kind) ||
        typeof e.confidence !== "number" || !Number.isFinite(e.confidence) || e.confidence < 0 || e.confidence > 1 ||
        typeof e.coverage !== "number" || !Number.isFinite(e.coverage) || e.coverage < 0 || e.coverage > 1 ||
        !["SAFE","REVIEW","HIGH_RISK","UNKNOWN"].includes(e.risk)) return result("INVALID_EVIDENCE");
    ids.add(e.id);
    if (e.sessionId !== sessionId || e.targetId !== targetId) return result("SCOPE_MISMATCH");
    if (e.observedAtMs > nowMs || nowMs >= e.expiresAtMs || nowMs-e.observedAtMs > policy.maxAgeMs) return result("STALE_OR_FUTURE");
    if (e.status !== "COMPLETE" || e.coverage !== 1) return result("INCOMPLETE_EVIDENCE");
    if (e.risk !== "SAFE") return result("RISK_REVIEW_REQUIRED");
    if (e.kind === "CONTRADICTORY") return result("CONFLICTING_EVIDENCE");
  }
  if (!evidence.some(e => e.kind === "CACHE_SPECIFIC")) return result("CAUSE_UNCONFIRMED");
  return result("READY_FOR_REVIEW");
}
