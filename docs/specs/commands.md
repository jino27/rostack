# Commands (Session 4 design; not built in Milestone 0)

The approval table in `MasterPrompt.md` governs every command.

Build each command as a skill, so it keeps its `/forge-` name. If rostack ships as a plugin, confirm how the names appear; short names are untested.

| Command | Who can start it |
|---|---|
| `/forge-mode` | User |
| `/forge-grill` | User or Claude, because `/forge-mode` hands off to it |
| `/forge-handoff` | User or Claude |
| `/forge-mode-arise` | User only, because it changes project setup |

## `/forge-mode`

1. Read `HANDOFF.md` if present, and check it against the files and Git state. The repository wins any conflict.
2. Understand the requested outcome. Inspect the affected code and search the vault.
3. Judge the domain, complexity and approval tier.
4. If the request is vague, run `intent-to-implementation`. If consequential decisions remain, run `/forge-grill`.
5. Choose a playbook. If none fits, use a plain plan, build, verify, review loop and say so.
6. Load only the skills and principles the task needs. A UI task should not load networking unless it uses it.
7. Plan in stages, and get approval if the tier requires it.
8. Build in small units and run the checks after each.
9. Review. An independent review is required for networking, saved data, purchases and releases.
10. Fix confirmed findings. Record reusable knowledge. Update `HANDOFF.md` if the state changed.
11. Report what was done, with evidence and status labels.

Also support research-only, planning-only, review-only, debugging and documentation requests. Autonomous work is allowed only inside an approved scope, and never for the hard-to-undo tier.

## `/forge-grill`

Resolves important ambiguity before building. Use it for major architecture choices, unclear behavior, real trade-offs or uncertain system boundaries. Skip it for routine edits.

- Inspect the code, `vault/GLOSSARY.md`, `vault/decisions/`, `HANDOFF.md` and references first. Never ask what they answer.
- Ask one question at a time, prerequisites first. Explain the trade-off and recommend an option.
- Use reversible defaults for minor details, and say which.
- Treat an incoming spec as a draft. Keep what is resolved, and check for contradictions and hidden dependencies.
- Update the spec file after each answer. Stop when only safe defaults remain.

Finish with an alignment summary: goal, non-goals, decisions, assumptions, affected files and systems, architecture, verification and risks. After approval, record important decisions as `vault/decisions/ADR-XXXX-<slug>.md`.

## `/forge-handoff`

Keeps `HANDOFF.md` short enough for a fresh session to resume from. Sections:

1. **Goal and status:** milestone, playbook, progress with evidence.
2. **Completed and verified:** what was done, and the exact checks run.
3. **Key decisions:** links to ADRs.
4. **Active context:** files touched, branch and commit if inspected, constraints, blockers.
5. **Unverified:** everything marked `PENDING_STUDIO`, `PENDING_HUMAN` or `UNVERIFIED`.
6. **Exact next step:** one command or instruction.

Update it after a milestone or major decision, when blocked, before pausing or switching sessions, and on request. Never include secrets.

## `/forge-mode-arise`

Prepares a blank or existing Roblox repository. It must be safe to run repeatedly.

1. **Detect** the folder type: blank, Git, Roblox place or model files, Rojo, mixed, Script Sync, or already set up.
2. **Show the plan** of files to create or change, and get approval.
3. **Check tools** against `rokit.toml`. Install only what is missing and required.
4. **Create or validate** `default.project.json` using the rules in `rojo-and-verification.md`.
5. **Add only missing rostack files:** `CLAUDE.md`, `.claude/`, `HANDOFF.md`, `vault/index.md`, `vault/GLOSSARY.md`, `vault/source-registry.md`, `vault/decisions/`.
6. **Guide Studio setup** with `rojo plugin install`.
7. **Verify** with the static checks. Mark what it could not check `PENDING_STUDIO`.

It must never overwrite user files, duplicate entries, remove Studio content or replace an existing architecture.
