// Morning report: one honest page — fixed, attempted-and-rejected, and
// what needs human eyes, with links. Nothing is dressed up.

function section(title, rows) {
  if (rows.length === 0) return `## ${title}\n\nNone.\n`;
  const lines = rows.map((r) => `- ${r}`);
  return `## ${title}\n\n${lines.join("\n")}\n`;
}

export function morningReport({ date, fixed = [], rejected = [], needsHuman = [] }) {
  return [
    `# Merge Medic — morning report (${date})`,
    "",
    section("Fixed (PR opened, quality gate passed)", fixed),
    section("Attempted and rejected", rejected),
    section("Needs your eyes", needsHuman),
    "Merge Medic never merges. Every PR above waits for a human review.",
    "",
  ].join("\n");
}
