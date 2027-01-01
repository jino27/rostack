# pstack audit (Session 2)

## Pinned source

- Repository: https://github.com/cursor/plugins
- Commit: `6806285baa693aa11896f68bdb1b9d12d54ff779` (checked 2027-01-01). There are no tags or releases, so pin the SHA.
- License: MIT, Copyright (c) 2026 Lauren Tan. Copied or substantial portions must keep the notice.

Audit these locations:

- `pstack/`: skills, agents, playbooks, principles, scripts and docs
- `harness/pstack/claude-code/`: the generated Claude Code version
- `.claude-plugin/marketplace.json` and `scripts/generate-pstack-harness-trees.mjs`

If a file cannot be read, mark it `UNVERIFIED — requires local clone or pasted tree`. Do not guess its behavior.

## Verified inventory at that commit

- 60 skill directories: 36 functional and 24 principles. Three more skill files sit in the Benny Slack automation pack.
- 22 playbooks, stored as plain files inside the `poteto-mode` skill and opened only when one matches.
- 2 agents (`poteto-agent`, `comment-sicko`) and one `worker.md`.
- 59 of the 60 skills set `disable-model-invocation: true`, so they run only when typed or when the orchestrator reads them by path.

**Playbooks:** authoring-a-skill, autonomous-run, autopilot-full, autopilot-stack, babysit, bug-fix, eval, feature, hillclimb, investigation, multi-phase-plan, opening-a-pr, pause-safely, perf-issue, prototype, refactoring, runtime-forensics, session-pickup, shipping, trace-forensics, visual-parity, worktree-cleanup.

**Principles:** attack-the-premise, boundary-discipline, build-the-lever, encode-lessons-in-structure, exhaust-the-design-space, experience-first, explain-the-number, fix-root-causes, foundational-thinking, guard-the-context-window, laziness-protocol, make-operations-idempotent, migrate-callers-then-delete-legacy-apis, minimize-reader-load, model-the-domain, never-block-on-the-human, outcome-oriented-execution, prove-it-works, redesign-from-first-principles, separate-before-serializing-shared-state, sequence-verifiable-units, subtract-before-you-add, test-behavior-not-implementation, type-system-discipline.

List the 36 functional skills too. Most of the reusable mechanisms are there.

## Main question: install, fork or re-derive?

pstack already installs in Claude Code:

```text
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

Compare three options and recommend one:

1. Install it and add a thin Roblox layer.
2. Fork it.
3. Re-derive only the parts the pilot needs.

Cover effort, updates, licensing, command conflicts with `/forge-mode`, and Windows support, which is untested. Installing needs the user's approval.

## Parity matrix

One line per component, for all components:

| pstack component | Source path @ SHA | Purpose | rostack equivalent | Decision | Roblox adaptation | License: copied or adapted | How it will be verified |
|---|---|---|---|---|---|---|---|

Decision is one of Adopt, Adapt, Replace, Reject or Defer. Evaluate all 22 playbooks and 24 principles; adopt only what the pilot needs. Do not carry TypeScript rules into Luau.

Then read the five to eight components most useful to the pilot in depth. For each, cover inputs, steps, dependencies, outputs, verification and the Roblox changes needed.

## Mechanisms to look at closely

- `create-verification-skill`: a project skill that launches the product, drives it, captures evidence and cleans up.
- `interrogate`: a review finding counts only with a command and its output.
- `eval`: blinded comparison with a control.
- Turning repeated mistakes into types, lints or tests before writing notes.
- Pruning instructions that no longer earn their place.
- An append-only decision log, and a fallback for when no playbook fits.

## Known tensions

- `never-block-on-the-human` proceeds on reversible work. rostack resolves this with the approval table in `MasterPrompt.md`. Roblox needs a stricter top tier, because Studio work may not be recoverable through Git.
- `laziness-protocol` and `subtract-before-you-add` argue against a large starting structure. Follow them.

## Also report

Useful patterns, rejected approaches with reasons, Cursor-only features that do not transfer, and anything that could not be verified.
