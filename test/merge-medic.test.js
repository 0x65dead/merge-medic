import assert from "node:assert/strict";
import test from "node:test";
import { classifyIssue, partitionIssues } from "../src/classify.js";
import { gateDecision } from "../src/gatekeeper.js";
import { morningReport } from "../src/report.js";
import { claimJob, emptyState, finishJob } from "../src/state.js";

test("minor code smell in a normal file is a safe fix", () => {
  const r = classifyIssue({
    type: "CODE_SMELL",
    severity: "MINOR",
    component: "src/pricing.js",
  });
  assert.equal(r.verdict, "safe");
});

test("vulnerabilities and sensitive paths need a human", () => {
  assert.equal(
    classifyIssue({ type: "VULNERABILITY", severity: "MINOR", component: "src/a.js" }).verdict,
    "needs-human",
  );
  assert.equal(
    classifyIssue({ type: "CODE_SMELL", severity: "MINOR", component: "src/auth/login.js" })
      .verdict,
    "needs-human",
  );
  assert.equal(
    classifyIssue({ type: "BUG", severity: "BLOCKER", component: "src/a.js" }).verdict,
    "needs-human",
  );
});

test("partition splits safe from needs-human", () => {
  const { safe, needsHuman } = partitionIssues([
    { key: "1", type: "CODE_SMELL", severity: "INFO", component: "src/a.js" },
    { key: "2", type: "SECURITY_HOTSPOT", severity: "MINOR", component: "src/b.js" },
  ]);
  assert.equal(safe.length, 1);
  assert.equal(needsHuman.length, 1);
});

test("gatekeeper opens a PR only when tests and quality gate pass", () => {
  assert.equal(gateDecision({ testsPassed: true, qualityGate: "OK" }).openPr, true);
  assert.equal(gateDecision({ testsPassed: false, qualityGate: "OK" }).openPr, false);
  assert.equal(gateDecision({ testsPassed: true, qualityGate: "ERROR" }).openPr, false);
});

test("idempotency keys stop double-fixing after a restart", () => {
  const state = emptyState();
  assert.equal(claimJob(state, "issue-1"), true);
  finishJob(state, "issue-1", "pr-opened", { pr: "https://example.invalid/pr/1" });
  assert.equal(claimJob(state, "issue-1"), false);
});

test("morning report is honest about empty sections", () => {
  const report = morningReport({ date: "2026-12-17", needsHuman: ["x: check this"] });
  assert.match(report, /morning report \(2026-12-17\)/);
  assert.match(report, /Needs your eyes/);
  assert.match(report, /never merges/);
});
