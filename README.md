# Merge Medic

An overnight crew that keeps a repo merge-ready while you sleep.
Built for the WeMakeDevs Night Shift hackathon (repo started during the
hacking window, 16–23 Dec 2026).

## How it works

1. **Watcher (Omega agent)** polls SonarQube Cloud issues and failing PR
   checks on the target repo, and classifies each issue: safe fix
   (code smells, simple bugs, lint/type failures) or needs-human
   (security, secrets, payments, migrations, workflows).
2. **Fixer handoff** — every safe issue becomes a job handed to
   **Tirion** (`tirion --prompt`) in an isolated branch. Omega agents
   never edit code themselves; Tirion writes every fix.
3. **Gatekeeper (Omega agent)** reruns tests and SonarQube analysis and
   only opens a PR when the SonarQube quality gate passes. Otherwise it
   logs why and moves on. Merge Medic never merges, never force-pushes,
   and never touches secrets or production branches.
4. **Morning report** — one honest page: fixed, attempted-and-rejected,
   needs your eyes, with links to PRs and SonarQube issues.

Durability: checkpointed state on disk with an idempotency key per issue,
so stopping mid-job and restarting resumes from the saved step without
repeating finished work (pull-the-plug test).

## Status

Scaffold landed at kickoff: watcher/classifier, gatekeeper decision,
checkpoint state, morning report, tests, and a seeded demo target in
`sample-service/` (deliberate SonarQube issues, excluded from this
project's own analysis). Next: connect the model route for Tirion +
Omega, import this repo into SonarQube Cloud, wire the Tirion handoff,
then the 6+ hour unattended run (log in `runs/`).

## Run

```sh
npm test          # unit tests
npm run dry-run   # classify sample issues, print a morning report
SONAR_PROJECT_KEY=<key> SONAR_TOKEN=<token> npm start
```

Tokens come from the environment only — never commit them.
