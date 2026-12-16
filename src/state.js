// Checkpointed run state on disk. Every issue gets an idempotency key so a
// pull-the-plug restart resumes from the saved step and never double-fixes
// or double-opens a PR for finished work.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export function emptyState() {
  return { version: 1, jobs: {}, updatedAt: null };
}

export async function loadState(path) {
  try {
    const raw = await readFile(path, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.jobs) return parsed;
    return emptyState();
  } catch {
    return emptyState();
  }
}

export async function saveState(path, state) {
  state.updatedAt = new Date().toISOString();
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  return state;
}

// Returns true when this issue key is new work, false when already handled.
export function claimJob(state, issueKey, meta = {}) {
  if (state.jobs[issueKey]) return false;
  state.jobs[issueKey] = {
    status: "claimed",
    claimedAt: new Date().toISOString(),
    ...meta,
  };
  return true;
}

export function finishJob(state, issueKey, status, detail = {}) {
  const job = state.jobs[issueKey] ?? { claimedAt: new Date().toISOString() };
  state.jobs[issueKey] = {
    ...job,
    status,
    finishedAt: new Date().toISOString(),
    ...detail,
  };
  return state.jobs[issueKey];
}
