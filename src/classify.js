// Classify a SonarQube issue as a safe overnight fix or needs-human.
// Merge Medic only hands "safe" issues to Tirion. Anything touching
// security, secrets, or production paths stays for a human.

const SAFE_TYPES = new Set(["CODE_SMELL", "BUG"]);
const SAFE_SEVERITIES = new Set(["MINOR", "MAJOR", "INFO"]);
const HUMAN_PATH_HINTS = [
  "auth",
  "secret",
  "credential",
  "payment",
  "migration",
  ".github/workflows",
];

export function classifyIssue(issue) {
  const component = String(issue.component ?? "").toLowerCase();
  if (issue.type === "VULNERABILITY" || issue.type === "SECURITY_HOTSPOT") {
    return { verdict: "needs-human", reason: "security issue" };
  }
  if (!SAFE_TYPES.has(issue.type)) {
    return { verdict: "needs-human", reason: `unknown type ${issue.type}` };
  }
  if (!SAFE_SEVERITIES.has(issue.severity)) {
    return { verdict: "needs-human", reason: `${issue.severity} severity` };
  }
  const hint = HUMAN_PATH_HINTS.find((h) => component.includes(h));
  if (hint) {
    return { verdict: "needs-human", reason: `sensitive path (${hint})` };
  }
  return { verdict: "safe", reason: `${issue.type} / ${issue.severity}` };
}

export function partitionIssues(issues) {
  const safe = [];
  const needsHuman = [];
  for (const issue of issues) {
    const { verdict, reason } = classifyIssue(issue);
    (verdict === "safe" ? safe : needsHuman).push({ ...issue, reason });
  }
  return { safe, needsHuman };
}
