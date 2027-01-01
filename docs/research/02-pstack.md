# Session 2: pstack audit

Checked 2027-01-01. Status: **complete. The user approved option 3 on 2027-01-01**.

Labels: **Observed** was read or run here. **Inferred** is a conclusion. **Proposed** needs the user's approval. `UNVERIFIED` was not checked.

## 1. Recommendation

**Re-derive only the parts the pilot needs (option 3).** Write them as native Claude Code skills, keep pstack's MIT notice for adapted text, and do not install or fork pstack.

Three reasons decide it:

1. **Its autonomy rules are unsafe for Roblox Studio.** pstack tells the agent to "Use any MCP tool" and proceed without asking on reversible work. Studio edits may not be recoverable through Git, and this user's settings skip permission prompts.
2. **Most of it does not serve the pilot.** Many workflows end in a pull request, and several need Cursor cloud agents. The pilot is one feature in one test place with no Git remote.
3. **The useful parts are short.** They are mostly ideas and a few pages of text, so adapting them costs less than maintaining a translation layer or a fork.

This is a judgment from reading the source. No option was installed or tried.

## 2. Source and method

- Repository: https://github.com/cursor/plugins at `6806285baa693aa11896f68bdb1b9d12d54ff779`, committed 2026-12-31. It was still the newest commit when checked.
- Version 0.15.51. MIT, Copyright (c) 2026 Lauren Tan.
- The pinned files were downloaded to a temporary folder outside this repository. No pstack script was run and nothing was installed.
- `claude plugin validate` passed the Claude Code plugin manifest. That checks the format, not whether the workflows work.

Counts match the spec: 36 functional skills, 24 principles, 22 playbooks, 2 agents and 1 `worker.md`. 59 of the 60 skills are user-only.

**How much was read:** all 24 principles, all 22 playbooks, both agents, `worker.md`, the Claude Code adapter and most functional skills in full. Section 9 lists what was read only in part.

## 3. Install, fork or re-derive

| | 1. Install, add a Roblox layer | 2. Fork | 3. Re-derive what the pilot needs |
|---|---|---|---|
| Effort to start | Lowest | Medium | Medium |
| Ongoing effort | Work around conflicting rules | Merge a fast-moving upstream | Maintain a small set of files |
| Updates | Manual by default; each may change behavior | Manual merges | None automatic; review pstack when useful |
| License | Nothing copied | Keep the MIT notice | Keep the MIT notice for adapted text |
| Conflict with `/forge-mode` | Names do not clash, because commands become `/pstack:...`. The rules do clash | You can edit them out | None |
| Approval rules | pstack's rules load when its orchestrator runs | Must be rewritten in many files | Built in from the start |
| Windows | Parts assume Unix | You fix them | Written for PowerShell |
| Fit for beginners | Terse, PR-based, expert language | Needs rewriting | Designed in |
| Main risk | Two orchestrators disagree | Owning 90+ components for about 30 useful ones | Missing something pstack already solved |

**How the main risk is handled:** the matrix below records every deferred component, so later needs start from pstack's version instead of from nothing.

**What would change this recommendation:** if the pilot shows that rostack needs many deferred components, compare again with installing pstack.

**Installing has one further limit now.** Claude Code's docs say pinning a marketplace to a full commit SHA needs version 2.1.324 or later. This computer has 2.1.322.

## 4. Conflicts and what does not transfer

### Conflicts with rostack's rules

| pstack | rostack | Result |
|---|---|---|
| Proceeds on reversible work and external actions, including team chat | One approval table with three tiers | The approval table wins |
| Workers never ask a person a question | Hard-to-undo actions always ask | Workers stop and report; the main chat asks |
| `feature` makes delegating code mandatory | No such rule. This session's Agent tool also says not to start agents unless the user asks | Delegation is optional; independent review stays |
| Deletes most comments | Must suit beginners | Useful comments stay |
| Prior trail is "authoritative" | `HANDOFF.md` is checked against the files | Trust it for decisions; verify it for state |

### Cursor-only parts

- Cursor Automations, Bugbot, cloud agents and the built-in PR tool. The adapter tells Claude Code to skip these steps with a note.
- `/deslop`, `control-ui` and `control-cli` come from a separate plugin that this marketplace does not list.
- Review panels use models from different vendors. In Claude Code the Gemini seat falls back to the session's model, so reviews lose variety.
- The adapter translates Cursor names each session. The orchestrator, adapter and worker rules total about 18,800 characters before any playbook opens.

### Windows

pstack was not run on Windows. Concerns from reading it:

- Two helpers are Bash scripts, and some instructions use `/tmp`, `uptime`, `nproc` or Mac-only tools.
- In the Windows checkout made here, both Bash scripts had Windows line endings, which commonly break Bash. Whether a real plugin install does the same is `UNVERIFIED`.
- The adapter's rule for finding past chats does not mention drive letters or backslashes.
- `statechart` is an exception: it documents a native Windows command.

## 5. Parity matrix

Every path is relative to `pstack/` at the pinned commit. In the license column, **Adapted** means the text may be closely based on pstack, so its notice is required. **Ideas** means rewritten from scratch. **None** means nothing is taken. Nothing is copied word for word.

| Group | Adopt | Adapt | Replace | Defer | Reject | Total |
|---|---|---|---|---|---|---|
| Functional skills | 0 | 9 | 4 | 16 | 7 | 36 |
| Principles | 4 | 10 | 2 | 8 | 0 | 24 |
| Playbooks | 0 | 5 | 1 | 11 | 5 | 22 |
| Other | 0 | 1 | 0 | 3 | 7 | 11 |
| **All** | **4** | **25** | **7** | **38** | **19** | **93** |

"Adopt" means the rule is used as it stands, in rostack's own words. Every Adopt and Adapt is **proposed** until Session 4 is approved. They become a few files, not one file each: most are single rules inside `/forge-mode`.

### Functional skills

| Component | Source path | Purpose | rostack equivalent | Decision | Roblox adaptation | License: copied or adapted | How it will be verified |
|---|---|---|---|---|---|---|---|
| `architect` | `skills/architect/SKILL.md` | Sketch types and boundaries before code; compare two shapes | Design step in `/forge-mode` | Adapt | Name server state, remotes and who owns each | Ideas | Design note exists before code |
| `arena` | `skills/arena/SKILL.md` | Several candidates, pick one, graft the best parts | None yet | Defer | Could compare slam VFX variants | None | When feel needs variants |
| `automate-me` | `skills/automate-me/SKILL.md` | Turn a user's habits into a skill | None | Defer | None | None | Not needed for pilot |
| `benchmark-checklist` | `skills/benchmark-checklist/SKILL.md` | Vet a measured number before using it | None yet | Defer | MicroProfiler, device and player count | None | When a performance claim is made |
| `blast-radius` | `skills/blast-radius/SKILL.md` | Prove the one fact a change is safe by | None yet | Defer | Remotes and tags that text search misses | None | When changing shared systems |
| `bro` | `skills/bro/SKILL.md` | Restate in plain words | Explanation level in `/forge-mode` | Replace | Needed for beginners | None | Success criterion 5 |
| `correct` | `skills/correct/SKILL.md` | Turn repeated mistakes into checks | Lesson step after review | Adapt | Strict Luau, then Selene, then test, then note | Adapted | New check fails on the old mistake |
| `create-formal-verification-skill` | `skills/create-formal-verification-skill/SKILL.md` | Model checks and proofs | None | Reject | None | None | Too heavy for the pilot |
| `create-verification-skill` | `skills/create-verification-skill/SKILL.md` | Build a skill that launches, drives and proves the app | Studio verification skill | Adapt | Studio MCP, place check, two clients | Adapted | Run end to end once in the test place |
| `figure-it-out` | `skills/figure-it-out/SKILL.md` | Design a workflow when none fits | Fallback branch in `/forge-mode` | Adapt | Add the approval tier to the plan | Ideas | Task with no match gets a checkable goal |
| `how` | `skills/how/SKILL.md` | Explain how code works | Built-in Explore agent | Replace | None | None | Already available |
| `in-your-own-words` | `skills/in-your-own-words/SKILL.md` | Restate the user's goal | First step of `/forge-mode` | Adapt | None | Ideas | Goal line in the first reply |
| `interrogate` | `skills/interrogate/SKILL.md` | Reviewers must prove findings by running them | rostack reviewer | Adapt | Accept Studio output as proof | Adapted | Seeded bug found, false claim dropped |
| `ketchup` | `skills/ketchup/SKILL.md` | Catch the user up on a long run | None | Defer | None | None | For long unattended runs |
| `ketchup-video` | `skills/ketchup-video/SKILL.md` | Same, as a video | None | Reject | None | None | Not useful here |
| `maintain-formal-verification-skill` | `skills/maintain-formal-verification-skill/SKILL.md` | Keep proofs in step with code | None | Reject | None | None | Depends on a rejected skill |
| `maintain-verification-skill` | `skills/maintain-verification-skill/SKILL.md` | Keep the feature map honest | None yet | Defer | Recheck after Studio updates | None | After the first verification skill exists |
| `make-bot-ui` | `skills/make-bot-ui/SKILL.md` | Page that wakes a Grok bot | None | Reject | None | None | Unrelated product |
| `no-comments` | `skills/no-comments/SKILL.md` | Delete most code comments | None | Reject | Comments help beginners | None | Conflicts with universal use |
| `no-prose` | `skills/no-prose/SKILL.md` | Prune instructions by blind test | None yet | Defer | None | None | Once rostack has text to prune |
| `poteto-help` | `skills/poteto-help/SKILL.md` | Help and routing for users | Short help in `/forge-mode` | Defer | None | None | When there is more than one workflow |
| `poteto-mode` | `skills/poteto-mode/SKILL.md` | Orchestrator: route, delegate, verify | `/forge-mode` | Adapt | Approval table replaces its autonomy rules | Adapted | Pilot runs through it |
| `recall` | `skills/recall/SKILL.md` | Rebuild context from old chats | `HANDOFF.md` | Replace | None | None | Success criterion 3 |
| `reflect` | `skills/reflect/SKILL.md` | Turn a session into skill edits, with approval | Lesson step | Defer | None | None | After the pilot produces lessons |
| `reframe` | `skills/reframe/SKILL.md` | Teach expert terms for the task | None yet | Defer | Could help beginners name Roblox ideas | None | If criterion 5 needs it |
| `setup-pstack` | `skills/setup-pstack/SKILL.md` | Write a model choice per role | Native model and effort settings | Reject | None | None | Writes a global file; not needed |
| `sharpen` | `skills/sharpen/SKILL.md` | Make a task deeper, not bigger | Intent step | Adapt | Ask about feel, limits and proof | Ideas | Scope does not grow |
| `show-me-your-work` | `skills/show-me-your-work/SKILL.md` | Append-only decision log | Decisions section in `HANDOFF.md` | Defer | None | None | For unattended runs |
| `statechart` | `skills/statechart/SKILL.md` | Draw TLA+ and Lean models | None | Reject | None | None | Large tool, no pilot use |
| `swarm` | `skills/swarm/SKILL.md` | Parallel workers, one report | Native subagents | Defer | One Studio place cannot be shared safely | None | When work splits cleanly |
| `tdd` | `skills/tdd/SKILL.md` | Failing test before the fix | Logic tests in the feature workflow | Adapt | Cooldown and range maths as pure Luau | Ideas | Test fails first, then passes |
| `teach` | `skills/teach/SKILL.md` | Explain work at the reader's pace | None yet | Defer | May suit beginners | None | If criterion 5 needs it |
| `technical-writing` | `skills/technical-writing/SKILL.md` | Writing rules for documents | None | Defer | None | None | Not a pilot need |
| `typescript-best-practices` | `skills/typescript-best-practices/SKILL.md` | TypeScript rules | `roblox-dev:luau-strict-typing` | Replace | Luau has different types and syntax | None | Strict Luau analysis |
| `unslop` | `skills/unslop/SKILL.md` | Remove AI writing patterns | None | Defer | None | None | Not a pilot need |
| `why` | `skills/why/SKILL.md` | Explain decisions from history | None yet | Defer | No Git history exists yet | None | After the repository has history |

### Principles

| Component | Source path | Purpose | rostack equivalent | Decision | Roblox adaptation | License: copied or adapted | How it will be verified |
|---|---|---|---|---|---|---|---|
| `attack-the-premise` | `skills/principle-attack-the-premise/SKILL.md` | Test a shared assumption after two failed fixes | Bug workflow rule | Adapt | Check wrong place, stale sync, wrong side first | Ideas | Third fix is blocked until tested |
| `boundary-discipline` | `skills/principle-boundary-discipline/SKILL.md` | Validate at the edges only | Networking rule | Adapt | The client is always an outside edge | Ideas | Bad remote arguments are rejected |
| `build-the-lever` | `skills/principle-build-the-lever/SKILL.md` | Script the work or its proof | Static check script | Adapt | One command for all checks | Ideas | Script fails on a seeded error |
| `encode-lessons-in-structure` | `skills/principle-encode-lessons-in-structure/SKILL.md` | Prefer checks over more text | Lesson step | Adapt | Types, then Selene, then tests | Ideas | See `correct` |
| `exhaust-the-design-space` | `skills/principle-exhaust-the-design-space/SKILL.md` | Compare prototypes for new designs | None yet | Defer | Useful for VFX feel | None | With `arena` |
| `experience-first` | `skills/principle-experience-first/SKILL.md` | Choose player delight over convenience | Game feel check | Adapt | Limits: fairness, motion, low-end devices | Ideas | User approves the feel |
| `explain-the-number` | `skills/principle-explain-the-number/SKILL.md` | Find what limits a measured number | None yet | Defer | None | None | With `benchmark-checklist` |
| `fix-root-causes` | `skills/principle-fix-root-causes/SKILL.md` | Fix the origin, not the symptom | Bug workflow rule | Adapt | Do not hide nil or replication faults | Ideas | Reproduction passes after the fix |
| `foundational-thinking` | `skills/principle-foundational-thinking/SKILL.md` | Settle data shapes first | Design step | Adapt | Server cooldown state and remote payload | Ideas | Types written before logic |
| `guard-the-context-window` | `skills/principle-guard-the-context-window/SKILL.md` | Keep bulk output out of the main chat | Loading rule | Adapt | Studio logs and instance trees are large | Ideas | Main chat holds summaries |
| `laziness-protocol` | `skills/principle-laziness-protocol/SKILL.md` | Smallest change that works | Global rule | Adopt | None | Ideas | Review flags unused parts |
| `make-operations-idempotent` | `skills/principle-make-operations-idempotent/SKILL.md` | Safe to run twice | Setup rule | Adapt | Rerunning setup must not duplicate instances | Ideas | Run twice, same result |
| `migrate-callers-then-delete-legacy-apis` | `skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md` | Replace and remove in one pass | None yet | Defer | Unsafe for live servers and saved data | None | Once old callers exist |
| `minimize-reader-load` | `skills/principle-minimize-reader-load/SKILL.md` | Fewer layers and less hidden state | None yet | Defer | None | None | Covered by the smallest-change rule |
| `model-the-domain` | `skills/principle-model-the-domain/SKILL.md` | Use structure, not scattered conditions | None yet | Defer | State machine when combos arrive | None | One ability does not need it |
| `never-block-on-the-human` | `skills/principle-never-block-on-the-human/SKILL.md` | Proceed on reversible work | Approval table | Replace | Studio edits may not be recoverable | None | Hard-to-undo actions stop and ask |
| `outcome-oriented-execution` | `skills/principle-outcome-oriented-execution/SKILL.md` | Accept planned breakage in rewrites | None | Defer | None | None | No rewrite in the pilot |
| `prove-it-works` | `skills/principle-prove-it-works/SKILL.md` | Check the real thing | Status labels and evidence | Adopt | Studio playtest, not just a clean build | Ideas | Evidence path in every report |
| `redesign-from-first-principles` | `skills/principle-redesign-from-first-principles/SKILL.md` | Redesign for new requirements | None | Defer | None | None | New project, nothing to redesign |
| `separate-before-serializing-shared-state` | `skills/principle-separate-before-serializing-shared-state/SKILL.md` | Avoid shared writes | Ownership rule | Adapt | Rojo owns scripts; Studio owns content | Ideas | Sync test loses nothing |
| `sequence-verifiable-units` | `skills/principle-sequence-verifiable-units/SKILL.md` | Small steps, each checked | Feature workflow | Adopt | Logic, network, feedback, then feel | Ideas | Each step has a check result |
| `subtract-before-you-add` | `skills/principle-subtract-before-you-add/SKILL.md` | Remove before building | None | Defer | None | None | Nothing to remove yet |
| `test-behavior-not-implementation` | `skills/principle-test-behavior-not-implementation/SKILL.md` | Test what users observe | Test rule | Adopt | Assert health change and rejection | Ideas | Breaking the rule fails the test |
| `type-system-discipline` | `skills/principle-type-system-discipline/SKILL.md` | Make bad states impossible | `roblox-dev:luau-strict-typing` | Replace | Luau types vanish at run time, so still validate | None | Strict Luau analysis |

### Playbooks

| Component | Source path | Purpose | rostack equivalent | Decision | Roblox adaptation | License: copied or adapted | How it will be verified |
|---|---|---|---|---|---|---|---|
| `authoring-a-skill` | `skills/poteto-mode/playbooks/authoring-a-skill.md` | Write or change a skill | Existing `skill-creator` | Replace | None | None | Skill loads and triggers |
| `autonomous-run` | `skills/poteto-mode/playbooks/autonomous-run.md` | Loop until a goal is met | None | Defer | Unsafe without approval controls | None | After controls are proven |
| `autopilot-full` | `skills/poteto-mode/playbooks/autopilot-full.md` | Build and merge many PRs unattended | None | Reject | None | None | Cloud agents; wrong risk level |
| `autopilot-stack` | `skills/poteto-mode/playbooks/autopilot-stack.md` | Same, without merging | None | Reject | None | None | Same reason |
| `babysit` | `skills/poteto-mode/playbooks/babysit.md` | Watch a PR to merge-ready | None | Defer | None | None | No PRs in the pilot |
| `bug-fix` | `skills/poteto-mode/playbooks/bug-fix.md` | Reproduce, find cause, fix, prove | Bug branch in `/forge-mode` | Adapt | Reproduce in Studio, check both sides | Adapted | Failing then passing output |
| `eval` | `skills/poteto-mode/playbooks/eval.md` | Blind comparison with a control | Evaluation plan | Adapt | Three pilot tasks, same start state | Adapted | Success criterion 2 |
| `feature` | `skills/poteto-mode/playbooks/feature.md` | Design, delegate, verify | Feature workflow | Adapt | Delegation optional; PR step removed | Adapted | Pilot passes its done-checks |
| `hillclimb` | `skills/poteto-mode/playbooks/hillclimb.md` | Improve one number repeatedly | None | Defer | None | None | No target number yet |
| `investigation` | `skills/poteto-mode/playbooks/investigation.md` | Read-only answer with sources | None yet | Defer | None | None | Claude Code already does this |
| `multi-phase-plan` | `skills/poteto-mode/playbooks/multi-phase-plan.md` | Plan many PRs as a checklist | Milestone plan | Defer | None | None | Pilot is one feature |
| `opening-a-pr` | `skills/poteto-mode/playbooks/opening-a-pr.md` | Standard PR body and steps | None | Defer | None | None | No Git remote yet |
| `pause-safely` | `skills/poteto-mode/playbooks/pause-safely.md` | Stop cleanly with a resume note | `/forge-handoff` | Adapt | Record place, unsaved Studio work and sync state | Adapted | Fresh session resumes |
| `perf-issue` | `skills/poteto-mode/playbooks/perf-issue.md` | Measure, fix, measure | None yet | Defer | MicroProfiler captures | None | When a problem is measured |
| `prototype` | `skills/poteto-mode/playbooks/prototype.md` | Throwaway build to settle a choice | None yet | Defer | Separate test place for VFX feel | None | When feel needs variants |
| `refactoring` | `skills/poteto-mode/playbooks/refactoring.md` | Change structure, keep behavior | None | Defer | None | None | No existing code |
| `runtime-forensics` | `skills/poteto-mode/playbooks/runtime-forensics.md` | Diagnose a live process | None | Defer | None | None | No live game |
| `session-pickup` | `skills/poteto-mode/playbooks/session-pickup.md` | Resume from an earlier trail | Start of `/forge-mode` | Adapt | Recheck files, place and sync | Adapted | Stale handoff entry is caught |
| `shipping` | `skills/poteto-mode/playbooks/shipping.md` | Verify and merge PR stacks | None | Reject | Roblox publishing is a different process | None | Release is out of scope |
| `trace-forensics` | `skills/poteto-mode/playbooks/trace-forensics.md` | Diagnose from a saved capture | None | Defer | None | None | No captures yet |
| `visual-parity` | `skills/poteto-mode/playbooks/visual-parity.md` | Pixel-exact comparison | None | Reject | Particles and physics vary each run | None | Feel needs human review |
| `worktree-cleanup` | `skills/poteto-mode/playbooks/worktree-cleanup.md` | Delete old worktrees and simulators | None | Reject | None | None | Mac tools; deletes user state |

### Agents, rules, scripts and other parts

| Component | Source path | Purpose | rostack equivalent | Decision | Roblox adaptation | License: copied or adapted | How it will be verified |
|---|---|---|---|---|---|---|---|
| `poteto-agent.md` | `agents/poteto-agent.md` | Worker that follows the orchestrator's style | Native subagent | Reject | None | None | Its model name is Cursor-only |
| `comment-sicko.md` | `agents/comment-sicko.md` | Comment-deleting reviewer | None | Reject | None | None | See `no-comments` |
| `worker.md` | `skills/poteto-mode/worker.md` | Standing rules for every worker | Rules block in each brief | Adapt | Add server authority, Studio limits, approval table | Adapted | Worker refuses a hard-to-undo step |
| `claude-code.md` | `docs/harness/claude-code.md` | Cursor-to-Claude name map | None | Reject | None | None | rostack uses native names |
| `bugbot-triage.md` | `skills/poteto-mode/references/bugbot-triage.md` | Judge bot review comments | None | Reject | None | None | Cursor product |
| `watch-pr` | `skills/poteto-mode/scripts/watch-pr/` | GitHub PR watcher | None | Defer | None | None | No PRs in the pilot |
| `worktree-audit.sh` | `skills/poteto-mode/scripts/worktree-audit.sh` | List worktrees and their use | None | Reject | None | None | See `worktree-cleanup` |
| `bootstrap.ts` | `skills/poteto-mode/scripts/bootstrap.ts` | Helper for its scripts | None | Reject | None | None | Purpose inferred from location |
| `log.sh` | `skills/show-me-your-work/scripts/log.sh` | Append a row to the decision log | None | Defer | Would need PowerShell | None | With the decision log |
| `guide` | `docs/guide/` | User guide, ten chapters | rostack README later | Defer | None | None | Not read in full |
| `benny` | `automations/benny/` | Slack bug triage and fix (three skill files) | None | Reject | None | None | Needs Slack and Cursor |

## 6. The components most useful to the pilot

### `poteto-mode` → `/forge-mode`

- **Inputs:** the user's request.
- **Steps:** restate the goal and smallest change, match a playbook, copy its steps to a task list, do the work, verify, report.
- **Depends on:** playbooks, principles, `worker.md`, model settings and a separate Cursor plugin.
- **Outputs:** the change and a reply with evidence.
- **Verification:** the main chat checks the work itself and never relies on a worker's report.
- **Roblox changes:** replace its Autonomy section with the approval table. Check which Studio place is open before any Studio step. Keep one feature path, one bug path and the fallback. Drop the model table.

### `feature` → feature workflow

- **Inputs:** a feature goal and its done-checks.
- **Steps:** trace the system, design the shape, plan shared state, build, verify, review, open a PR.
- **Depends on:** `architect`, `arena`, `interrogate` and the PR playbook.
- **Outputs:** small commits, design choices and open decisions.
- **Verification:** on the real surface. "Inconclusive" is not a pass.
- **Roblox changes:** build in this order: server rules, remote validation, animation marker, VFX and camera, cooldown icon, two-player check, human feel review. Make delegation optional and remove the PR step.

### `create-verification-skill` → Studio verification skill

- **Inputs:** how the game launches, how it can be driven and what can be observed.
- **Steps:** generate Launch, Doctor, Drive, Evidence, Cleanup and Helpers sections, add a feature map, then run it once.
- **Depends on:** a way to control the running app.
- **Outputs:** a project skill and saved evidence.
- **Verification:** it must complete one real run. Its own text says an unexecuted skill "is a draft, not a deliverable."
- **Roblox changes:** Doctor confirms the exact test place, edit mode and Rojo connection, and stops if any is wrong. Drive uses real input, not a direct call to the server function. Evidence covers server health values, both clients' results and the output log. Cleanup stops the playtest and never closes the user's Studio. What Studio's MCP server can do is a Session 3 question.

### `interrogate` → reviewer

- **Inputs:** the change and its intent.
- **Steps:** restate the intent, try to break the change, rerun each claimed failure, drop what does not reproduce.
- **Depends on:** `arena`, separate worktrees and several models.
- **Outputs:** proven findings, and a count of dropped ones.
- **Verification:** each finding needs an exact command and its output.
- **Roblox changes:** one reviewer, not a panel. Proof can be a failing test or a Studio log. Report a security risk that cannot be run in a separate "unproven" list, because silently dropping it is worse. Start from `roblox-dev`'s reviewer checklist.

### `bug-fix` → bug path

- **Inputs:** a symptom.
- **Steps:** reproduce, narrow the cause by halves, fix, rerun the same reproduction.
- **Depends on:** a control skill, `architect`, `tdd` and the PR playbook.
- **Outputs:** cause, fix, and failing then passing output.
- **Verification:** the original reproduction passes on the same surface.
- **Roblox changes:** first rule out the wrong place, a stale Rojo sync and server-versus-client confusion.

### `pause-safely` and `session-pickup` → `/forge-handoff` and resume

- **Inputs:** the current state, or the earlier trail.
- **Steps:** stop at a safe point, save work, write intent, progress, next steps and traps. On resume, compare done with pending and continue.
- **Depends on:** Git and chat transcripts.
- **Outputs:** a resume note and a named next action.
- **Verification:** inherited claims are checked on the real files.
- **Roblox changes:** write to `HANDOFF.md`, not `/tmp`. Record the place, unsaved Studio changes and sync state. Do not commit without the user's agreement.

### `eval` → evaluation plan

- **Inputs:** two versions, tasks and grading rules fixed in advance.
- **Steps:** run both on the same tasks, hide which is which, check facts first, then judge quality.
- **Depends on:** isolated folders, parallel agents and a judge from another vendor.
- **Outputs:** results per task and a recommendation.
- **Verification:** transcripts show what each run really opened.
- **Roblox changes:** copy the same starting place and files for each run. Grade server rejection and damage with checks, and ask the user to judge feel without knowing the source. Turn `roblox-dev` off or on equally in both arms. Use at least two runs per task where results vary. Claude Code's `claude plugin eval` command can add a no-plugin baseline; Session 4 should assess it.

### `correct` → lesson step

- **Inputs:** mistakes that happened at least twice.
- **Steps:** prevent each one with structure, then types, then a lint rule, then a test, and with a written note last.
- **Depends on:** project history and a check command.
- **Outputs:** a check and a table linking each rule to what enforces it.
- **Verification:** the new check fails on a real past mistake.
- **Roblox changes:** strict Luau types, then Selene, then logic tests, then a vault note.

## 7. Useful patterns to carry into Session 4

- **Short index, details on demand.** Playbooks are plain files inside the orchestrator's folder. Claude Code's docs support loading such files only when needed.
- **User-only or model-callable is a real choice.** A skill marked `disable-model-invocation: true` cannot be called by Claude through the Skill tool, so `/forge-mode` could not call a user-only `/forge-grill` that way.
- **Flat skill folders.** pstack uses one folder per skill. Claude Code's docs do not say that category folders such as `.claude/skills/core/<skill>/` are found, so avoid them.
- **A reply contract.** Each playbook ends by listing exactly what the report must contain.
- **Workers need the rules in their brief.** They do not inherit user-only skills.
- **Inconclusive is not a pass.** This fits the status labels in `MasterPrompt.md`.

pstack contains tests for its scripts, but no evaluation results for its skills. Its benefit is therefore a claim, not a measured fact.

## 8. License steps if option 3 is approved

- Add `THIRD_PARTY_NOTICES.md` with pstack's full MIT text when the first adapted file is written.
- Record the source path and commit for each adapted file.
- Use rostack names only. Do not use "pstack" or "poteto" as product names.

This is a plain reading of the license, not legal advice.

## 9. Not verified

- pstack was not installed or run, in Claude Code or on Windows.
- **Read only in part:** `statechart`, `teach`, `ketchup`, `ketchup-video`, `make-bot-ui`, `poteto-help`, `maintain-formal-verification-skill`, short stretches of `tdd` and `technical-writing`, and the generator script.
- **Identified but not read:** the code for `watch-pr`, `bootstrap.ts`, `worktree-audit.sh`, `bugbot-triage.md`, and most of the guide and Benny. All are deferred or rejected.
- Third-party code inside `statechart` was not checked. It matters only if that skill is copied.
- Claude Code behavior comes from its official docs, read through a summarizing reader, not from tests: https://code.claude.com/docs/en/skills, https://code.claude.com/docs/en/plugins-reference and https://code.claude.com/docs/en/plugins/marketplace-reference.md.

## 10. Questions for later sessions

| Question | Session |
|---|---|
| Can Studio's MCP server confirm the open place, send real input and run two clients? | 3 |
| Which approval controls still work when permission prompts are skipped? | 4 |
| Should `/forge-grill` be callable by `/forge-mode`, or user-only? | 4 |
| Can `claude plugin eval` run the comparison for criterion 2? | 4 |
