// Merge Medic entry point.
// One pass: watch SonarQube issues -> classify -> hand safe fixes to Tirion
// (Omega agent handoff, wired once the model route is connected) ->
// gatekeeper opens a PR only when tests + quality gate pass -> morning report.
// --dry-run classifies a built-in sample and prints the report, no network.
import { partitionIssues } from "./classify.js";
import { morningReport } from "./report.js";
import { fetchSonarIssues } from "./watcher.js";

const SAMPLE_ISSUES = [
  {
    key: "sample-1",
    type: "CODE_SMELL",
    severity: "MINOR",
    component: "sample-service/pricing.js",
    message: "Use === instead of ==",
  },
  {
    key: "sample-2",
    type: "VULNERABILITY",
    severity: "CRITICAL",
    component: "sample-service/auth.js",
    message: "Hard-coded credential",
  },
];

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const issues = dryRun
    ? SAMPLE_ISSUES
    : await fetchSonarIssues({ projectKey: process.env.SONAR_PROJECT_KEY });
  const { safe, needsHuman } = partitionIssues(issues);
  const report = morningReport({
    date: new Date().toISOString().slice(0, 10),
    fixed: [],
    rejected: safe.map(
      (i) => `${i.key}: safe fix queued for Tirion handoff (${i.reason}) — not attempted yet`,
    ),
    needsHuman: needsHuman.map((i) => `${i.key}: ${i.message ?? i.type} (${i.reason})`),
  });
  console.log(report);
}

main().catch((err) => {
  console.error(`merge-medic: ${err.message}`);
  process.exitCode = 1;
});
