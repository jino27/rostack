# Game craft and workflows

Written 2027-01-02, at the user's request: compare studstax with pstack, then cover every kind of game work, with researched principles for each.

## Comparison with pstack

The installed pstack is 0.15.51, the version audited in `02-pstack.md`. It has no game knowledge. What studstax lacked was breadth: 2 workflows against 22 playbooks.

| From pstack | Why now | Where |
|---|---|---|
| Prototype | The slam was built twice before the user liked the direction | `workflows/prototype.md` |
| Performance and its measuring rules | A 145 ms hitch on first use has no explanation | `workflows/performance.md` |
| Correct | The user: "don't forget our fixes" | `forge-mode`, step 7 |
| Revert what evidence ruled out | One line | `workflows/bug.md` |
| Refactoring, investigation | Common work with no workflow | `workflows/refactor.md`, `workflows/research.md` |

Still left out: autonomy rules, pull request automation, model panels, comment removal and formal proofs. The reasons in `02-pstack.md` stand.

## Structure

- **Workflow:** the order of work and where to stop. It lives in `forge-mode`, and one is opened per task.
- **Craft file:** what good looks like, with checks. It lives in `game-craft`, and one is opened per discipline.
- **One listed skill instead of twelve,** because every listed skill costs space in every session.

## How the principles were chosen

Web searches for each discipline, then the main sources were opened and read. `vault/source-registry.md` says which were read and which were only seen in summary. Rules without a source are marked as common practice in the file that uses them.

## Not verified

- No workflow or craft file has been used on a real task. Whether they improve results is unknown.
- Roblox facts were read in the docs, not tried in Studio.
- Starting values in `game-feel.md` are house defaults.
- Enemy behavior, story and live events have no workflow of their own. Enemies use `feature` with `combat.md`.
