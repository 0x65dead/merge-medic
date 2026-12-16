// Gatekeeper: a PR is opened only when tests pass AND the SonarQube
// quality gate passes. Merge Medic never merges and never force-pushes.

export function gateDecision({ testsPassed, qualityGate }) {
  if (!testsPassed) {
    return { openPr: false, reason: "tests failing" };
  }
  if (qualityGate !== "OK") {
    return { openPr: false, reason: `quality gate is ${qualityGate ?? "unknown"}` };
  }
  return { openPr: true, reason: "tests pass and quality gate OK" };
}
