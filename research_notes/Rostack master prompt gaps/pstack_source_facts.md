# pstack: source facts versus the rostack master prompt

Scope and method: read-only git clone of `cursor/plugins` on 2027-01-01, `main` at **`6806285baa693aa11896f68bdb1b9d12d54ff779`** (committed 2026-12-31). No repository script was run. Links are pinned to that SHA. Counts marked "counted" come from `git ls-files`, `ls` or `wc` on the clone. "Prompt line N" means `MasterPrompt.md` in the rostack folder. Source files were read directly, except where the Gaps sections say otherwise.

## Q1. What is the real inventory, and do the prompt's lists match?

### Takeaway
The prompt's inventory is accurate today: 60 skills (36 functional + 24 principles), 22 playbooks, 2 agents, and every playbook and principle name matches. Nothing is missing, extra or renamed. The weakness is different: the prompt names all playbooks and principles but none of the 36 functional skills, which is where most of the reusable mechanisms live.

### Cited Findings
**Counts (counted at the pinned SHA)**

| Component | Prompt (5.2, "approximately") | Actual | Verdict |
|---|---|---|---|
| Skill directories | 60 | 60 | match — [skills/](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills) |
| Functional skills | 36 | 36 | match |
| Principles | 24 | 24 | match, all 24 names identical (directories carry a `principle-` prefix) |
| Playbooks | 22 | 22 | match, all 22 names identical — [playbooks/](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks) |
| Agents | 2 | 2: `poteto-agent`, `comment-sicko` | match — [agents/](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/agents) |
| Worker instructions | yes | one file, `worker.md` (257 words) | match — [worker.md](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/worker.md) |
| Claude Code adapter | yes | a mapping document **plus** a generated installable tree outside `pstack/` | understated, see Q4 |
| Benny pack | yes | Slack issue-triage and reproduce/fix automations | match, see below |

- The README independently says "twenty-two playbooks" and "twenty-four short skills, one principle each". — [README](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/README.md)
- The 36 functional skills: `architect arena automate-me benchmark-checklist blast-radius bro correct create-formal-verification-skill create-verification-skill figure-it-out how in-your-own-words interrogate ketchup ketchup-video maintain-formal-verification-skill maintain-verification-skill make-bot-ui no-comments no-prose poteto-help poteto-mode recall reflect reframe setup-pstack sharpen show-me-your-work statechart swarm tdd teach technical-writing typescript-best-practices unslop why`. — [skills/](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills)
- Helpers: `watch-pr` (TypeScript PR watcher with tests), `worktree-audit.sh`, `bootstrap.ts`, `show-me-your-work/scripts/log.sh`, and the `statechart` tool. — [poteto-mode/scripts](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/scripts), [show-me-your-work](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/show-me-your-work)
- `pstack/` has 643 tracked files, but 443 of them are `statechart` test files (counted). File count is a misleading guide to audit effort. — [statechart](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/statechart)
- Benny is two Cursor Automations for a Slack issue channel: one triages reports, the other reproduces confirmed bugs and may prepare a small draft fix. Its files are "dormant setup and automation sources" and do not appear as slash skills. — [benny/README](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/automations/benny/README.md)
- Sizes are small (counted): `poteto-mode/SKILL.md` 1,700 words; all 22 playbooks together 8,141 words; each principle 54 to 228 words; `architect` 113, `why` 89, `bro` 40. — [poteto-mode](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/SKILL.md)
- The playbooks are heavily about PRs. `opening-a-pr` is "invoked at the end of every other playbook", and `babysit`, `shipping`, `autopilot-full`, `autopilot-stack` and `worktree-cleanup` all concern PRs, stacks or worktrees. — [README playbook table](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/README.md)

### Inferences
- "Approximately" and "do not treat as confirmed" in 5.2 can be replaced by verified counts plus a pinned SHA. That removes a large part of the audit work.
- 5.4 and 5.5 enumerate playbooks and principles; 5.6 only says "all accessible source components". Adding the 36 functional skill names would stop the audit from skipping the most transferable parts.
- Prompt 10 says "Adapt all 22 pstack playbooks" (line 1254), while 5.4 allows each to be "adopted, adapted, replaced, rejected, or deferred". These conflict. The 5.4 wording fits better: for a solo Roblox project, `shipping`, `autopilot-*`, `babysit` and `worktree-cleanup` are natural defer candidates.
- Benny, `make-bot-ui` and `typescript-best-practices` are likely "Reject" rows (Slack, Grok Bot and TypeScript specific). `typescript-best-practices` does show a useful pattern: a language skill that grounds a generic principle in syntax, which a Luau skill could copy.

### Gaps
- Not every line of every functional skill was read. Read in full: `poteto-mode`, `interrogate`, `figure-it-out`, `create-verification-skill`, `architect`, `setup-pstack`, `swarm`, `arena`, `recall`, `reflect`, `correct`, `no-prose`, `blast-radius`, `automate-me`, `sharpen`, `in-your-own-words`, `reframe`, `how`, `why`, 13 principles and 10 playbooks. Others were judged from frontmatter, README rows or excerpts. `statechart` internals and Benny's skill bodies were not read.

## Q2. Where do playbooks and principles live, and how are they loaded?

### Takeaway
Neither is a top-level folder. Principles are ordinary skills (`skills/principle-<name>/SKILL.md`). Playbooks are plain Markdown inside the orchestrator skill (`skills/poteto-mode/playbooks/<name>.md`). Loading is progressive: a short index sits in the orchestrator and a leaf file is opened only when it applies. The prompt's top-level `playbooks/` and `principles/` trees differ from this, and the prompt never says what would load them.

### Cited Findings
- The Cursor manifest declares only `"skills": "./skills/"` and `"agents": "./agents/"`. There is no playbook or principle component type. — [.cursor-plugin/plugin.json](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/.cursor-plugin/plugin.json)
- Principles: `poteto-mode/SKILL.md` contains an inline index grouped Core / Architecture / Verification / Delegation / Meta, each entry saying when it applies, with the instruction to "Read the leaf skill in full for any principle you apply." — [poteto-mode](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/SKILL.md)
- Accountability rule: the reply must name each principle that shaped a decision and what it changed, and may cite only principles whose leaf file was read that session. — same file
- Playbooks: the orchestrator lists 22 titles, opens `playbooks/<title>.md` for the match, and must "Copy its steps into the todolist tool first." — same file
- 59 of 60 skills set `disable-model-invocation: true`; only `setup-pstack` does not (counted). So nearly all skills run only when a user types them or when the orchestrator reads the file by path. — [skills/](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills)
- In Claude Code, the adapter says "The `Skill` tool refuses most pstack skills", so an agent must `Read` the `SKILL.md` by path. — [adapter](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/docs/harness/claude-code.md)
- The skills folder is flat, one directory per skill. The Claude Code generator fails the build if a skill's frontmatter `name` differs from its folder name, or is not lowercase hyphenated words of at most 64 characters. — [generator script](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/scripts/generate-pstack-harness-trees.mjs)
- Domain specifics go in `references/` inside a skill, for example the feature-map example. — [create-verification-skill](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/create-verification-skill)
- Prompt 22 proposes top-level `playbooks/` (9 subfolders) and `principles/` (2), plus category folders under `.claude/skills/` (`core/`, `engineering/`, `gameplay/` and others). — MasterPrompt.md lines 2068-2190

### Inferences
- Top-level folders can work, but only if `/forge-mode` carries an index and explicit paths. Claude Code would not treat them as skills. The prompt should state the loading mechanism, or nest playbooks in the `forge-mode` skill as pstack does.
- Nested paths such as `.claude/skills/core/<skill>/` differ from pstack's flat layout. Whether Claude Code discovers skills one category level down must be checked in Anthropic's docs; this repository does not settle it.
- The prompt has `/forge-mode` "automatically" invoke `/forge-grill` and `intent-to-implementation`. If those are user-only skills, the orchestrator cannot call them through the Skill tool, per the adapter's note. The prompt should decide, per skill, between model-invocable and user-only. It never mentions this setting.
- The prompt's 9-field playbook template (section 10) and 9-field skill template (section 9) are heavier than pstack's pattern: one ownership line, numbered steps, and a closing `**Reply:**` contract stating what to report. That reply contract is a useful convention the prompt lacks.

### Gaps
- Claude Code's current skill-discovery rules were not checked here (outside this repository).

## Q3. How does the orchestrator route, delegate, choose models, verify and review?

### Takeaway
The chat that receives `/poteto-mode` owns the run: it matches a playbook, copies its steps to a todo list, delegates coding to fresh subagents with an explicit model per role, and checks the work itself. Review is evidence-based: a finding counts only if a run proves it. Verification depends on a project-specific skill that drives the real app. That last piece is the largest idea missing from the prompt.

### Cited Findings
**Routing**
- First message: restate the goal and the smallest change that meets it, then proceed. Work that is large, cross-cutting, unattended, or fits no playbook goes to `figure-it-out`, which designs a playbook with a falsifiable definition of done. — [poteto-mode](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/SKILL.md), [figure-it-out](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/figure-it-out/SKILL.md)
- Trigger table: code across a function boundary goes to `architect`, fan-out to `swarm`, a bake-off to `arena`, a contested design to `interrogate`, a measured number to `benchmark-checklist`, long work to `show-me-your-work`. A question that running something could settle gets a prototype instead of a question to the user. — poteto-mode

**Delegation**
- Every agent's brief starts by telling it to read `worker.md`, because rules in slash-only skills "reach another agent no other way". — poteto-mode
- `worker.md` says the bar in the brief is the whole bar ("Add no check, gate, sign-off or review round above it"), that workers never ask a person a question, and that they stop only for deploys, deleted data, force-pushes to shared branches, or outside messages. — [worker.md](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/worker.md)
- Default is a fresh subagent for each fix round, given the original brief, later directives and the prior report. Resume only for state that is costly to move. Pass file pointers, not pasted context. — poteto-mode
- The `feature` playbook makes delegation of code mandatory, "the gain is review separation, not lines saved", and requires a four-item checkpoint: blocking first steps, independent workstreams, shared mutable state, smallest safe decomposition. — [feature](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/feature.md)
- `swarm` splits different slices across workers and returns one `PASS` / `ISSUES` / `BLOCKED` report. `arena` gives several agents the same brief, picks a base by rubric and grafts in the best parts of the others. — [swarm](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/swarm/SKILL.md), [arena](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/arena/SKILL.md)

**Model routing**
- Routing is by role, not by a per-task complexity score. Current defaults: code, prose and judgment on `claude-opus-5-5-xhigh-fast`; trivial edits and verification on `claude-opus-5-5-high-fast`; panels on Fable 5.2, Opus 5.5 and Gemini 4 Neon. No role runs above `xhigh`. Fable runs outside panels only if the user named it or two Opus runs of the same brief failed. — poteto-mode
- `setup-pstack` detects available models, asks for one of three budgets (large / medium / small), and writes a single always-loaded rule file with one line per role. It is overwritten on re-run, so it is idempotent. It never writes a model it has not confirmed. — [setup-pstack](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/setup-pstack/SKILL.md)
- Fallback chain on a rejected model: the role's line or default, then the calling skill's fallback, then the nearest model in the same family, then omit the model field, and say so. — poteto-mode

**Verification and review**
- `create-verification-skill` generates a project-local `verify-<app>` skill with Launch, Doctor, Drive, Evidence, Cleanup and Helpers sections, plus a feature map with one file per user-facing feature. It must be executed once end to end: "A generated skill that was never executed is a draft, not a deliverable." — [create-verification-skill](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/create-verification-skill/SKILL.md)
- `interrogate`: reviewers on different models try to break the change. Each finding needs the exact command and its output; the lead reruns it and drops anything unproven, including style notes and hypothetical risks. — [interrogate](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/interrogate/SKILL.md)
- `shipping`: only a verdict from an agent that did not write the code counts, and green CI is not a verdict. — [shipping](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/shipping.md)
- `bug-fix`: reproduce first, and every shipped line must trace to runtime evidence; "Inconclusive" is not a pass. — [bug-fix](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/bug-fix.md)
- `eval` tests skill changes as experiments: an unmodified control arm, criteria frozen before running, organic prompts that never reveal a test, at least 2 trials per cell when variance matters, deterministic checks before any judge, a blinded judge, and transcripts rather than self-report as evidence. — [eval](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/eval.md)

### Mechanisms the prompt does not mention (ranked by likely value to rostack; ranking is inference)
1. **Project verification skill with feature map** (`create-` / `maintain-verification-skill`). The prompt has test checklists and `PENDING_STUDIO`, but no reusable skill for launching, driving and capturing evidence from Studio.
2. **Findings must be proven by a run** (`interrogate`). Prompt 11.2 asks the reviewer to separate confirmed defects from concerns but sets no proof standard. Its "read-only where possible" reviewer also could not write a repro; pstack gives reviewers separate worktrees.
3. **Blinded, controlled evals** (`eval`). Prompt section 20 lists 17 things to evaluate and asks for pass criteria, but has no control arm, blinding, repeat trials or transcript check.
4. **Turning repeated mistakes into enforcement** (`correct`, `encode-lessons-in-structure`). Order: architecture, types, lint or CI, tests, docs last. The prompt's Knowledge Sync writes notes, which is pstack's last resort. For Roblox this points to strict Luau, Selene rules and CI.
5. **Pruning instructions** (`no-prose`). It removes agent-facing text that fails an ablation test. The prompt has no mechanism for removing rules.
6. **Append-only decision log** (`show-me-your-work`): a TSV with time, phase, decision, why, evidence and result, audited against the transcript at the end.
7. **Prototype instead of ask** and **`arena`** for design choices. Useful for game feel and VFX, where a question cannot settle the answer.
8. **`figure-it-out`** as the fallback when no playbook fits. The prompt's lifecycle has no such branch.
9. **`worker.md` handoff rule**, so delegates actually receive the rules. The prompt lists what a worker receives but not how standing rules reach it.
10. **Budgeted role-to-model file** written by a setup command. Prompt section 12 lists factors to weigh but no concrete mechanism.
11. **`blast-radius`** (prove the one fact a change is safe because of), **`benchmark-checklist`**, **`recall`** and **`reflect`**. The prompt names "Change impact analysis", "Context recall" and "Reflection" as categories without noting that pstack already has them.
12. **`sharpen`** and **`reframe`** closely parallel the prompt's `intent-to-implementation`. `sharpen` is 144 words and aims for "a deeper version of this task, not a bigger one"; the prompt's version expands scope. — [sharpen](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/sharpen/SKILL.md), [reframe](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/reframe/SKILL.md)

Sources for items 4 to 6: [correct](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/correct/SKILL.md), [no-prose](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/no-prose/SKILL.md), [show-me-your-work](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/show-me-your-work/SKILL.md)

"Not mentioned" was checked by searching the prompt for related terms (`blind`, `verify-`, `worktree`, `disable-model`, `decision log`) and by reading sections 5, 9 (skills), 10-13, 15 and 20-26. Sections 14 and 16-19 were seen mainly as headings.

### Inferences
- `/forge-handoff` overlaps with pstack's `pause-safely` (write) and `session-pickup` (read). One difference matters: pstack treats the prior trail as authoritative for what was done but verifies claims on the real artifact; the prompt says never blindly trust an outdated handoff. These are compatible.

### Gaps
- No skill evaluation suite or eval results were found in `pstack/`. The shipped tests cover `watch-pr` and `statechart` code only (counted). The prompt's audit item "Evaluations and tests" will therefore find a method, not data. No evidence of measured benefit was found.

## Q4. Is there Claude Code support, and can it be installed or forked?

### Takeaway
Yes. pstack has been an installable Claude Code plugin since 2026-10-16, with two commands. The prompt lists a "Claude Code adapter" but treats adaptation as something to design from scratch. Installing pstack unchanged and adding a Roblox layer is a real option the prompt should require Milestone 0 to compare.

### Cited Findings
- Install: `/plugin marketplace add cursor/plugins`, then `/plugin install pstack@cursor-plugins`. Commands get a prefix, e.g. `/pstack:poteto-mode`. Auto-update is off by default for third-party marketplaces. — [README](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/README.md)
- The marketplace entry points to `./harness/pstack/claude-code`, **outside** the `pstack/` URL in the prompt. — [marketplace.json](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/.claude-plugin/marketplace.json)
- That folder is generated; "Do not edit it by hand." It includes skills, agents, guide, adapter, README and LICENSE, and leaves out `automations` (Benny) and `assets`. — [harness README](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/harness/pstack/README.md)
- A diff of the two trees shows all 60 skills present and only 25 shared files with different content (counted). In the `poteto-mode` skill, the visible change is an added line telling Claude Code to read the adapter once per session. — [generated poteto-mode](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/harness/pstack/claude-code/skills/poteto-mode/SKILL.md)
- So support is translation at run time. The adapter is a set of tables: `Task` to `Agent`, `AskQuestion` to `AskUserQuestion`, cloud workers to `isolation: "worktree"`, model slugs to `model` + `effort`, `.cursor/skills` to `.claude/skills`, and the model rule to `~/.claude/rules/pstack-models.md`. — [adapter](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/docs/harness/claude-code.md)
- Not available in Claude Code: Cursor Automations, Bugbot, cloud agents, built-in PR tool. Such steps are skipped with a one-line note. — adapter
- Non-Claude models (the Gemini seat) fall back to the session model. — adapter
- `poteto-mode` calls `/deslop`, `control-ui` and `control-cli` from a separate `cursor-team-kit` plugin. The Claude marketplace lists only `origin-apps` and `pstack`, and the adapter has no row for `cursor-team-kit`. — [poteto-mode](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/SKILL.md), [marketplace.json](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/.claude-plugin/marketplace.json)
- Customisation is encouraged: "fork it. improve it. make it yours." `/automate-me` drafts a personal `-mode` skill from your history. The guide also advises: "You don't need many skills on day one, or even this whole plugin." — [README](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/README.md), [Make it yours](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/docs/guide/09-make-it-yours.md)
- No mention of Roblox or Luau was found in any pstack Markdown file (searched). — [pstack/](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack)

### Inferences
Three options the prompt should ask Milestone 0 to compare:

| Option | Gain | Cost |
|---|---|---|
| A. Install pstack, add a thin Roblox plugin (skills, `verify-<game>`, a few playbooks, `/forge-mode` wrapper) | Least work, upstream fixes | `/forge-mode` must coexist with `/poteto-mode`; autonomy rules conflict (Q6); Cursor wording translated each session |
| B. Fork and edit natively | Full control, no translation layer | You own merges from a fast-moving upstream |
| C. Re-derive everything (the prompt's current path) | Cleanest fit | Most work; repeats solved problems |

- A is the cheapest way to learn what actually fails on Roblox work before designing. It also matches pstack's advice to add a skill only after the same failure appears twice.
- On Claude Code the "different vendors" panel becomes all-Claude, and `arena`'s judge from another vendor is likely skipped. Reviews lose some diversity. A claim of pstack parity should say so.
- Calls to `/deslop` and `control-*` would probably find nothing in a Claude Code install from this marketplace.
- Windows needs testing: some helpers are bash scripts, resume notes use `/tmp`, and the adapter's transcript-path rule covers `/` and `.` but not drive letters or backslashes.
- Auditing only the prompt's `pstack/` URL would miss the marketplace file, the generated tree and the generator. Add `harness/pstack/`, `.claude-plugin/marketplace.json` and `scripts/generate-pstack-harness-trees.mjs` to section 5.1.

### Gaps
- The plugin was not installed or run, so "works in Claude Code" rests on the repository's own documentation. Windows behaviour is untested.

## Q5. What is the license and what attribution is required?

### Takeaway
MIT, copyright 2026 Lauren Tan. rostack may copy, modify and redistribute, but any copy or substantial portion must carry the copyright and permission notice. The prompt never states pstack's license or asks for attribution.

### Cited Findings
- "MIT License / Copyright (c) 2026 Lauren Tan", with the condition that the notice be included in all copies or substantial portions. — [pstack/LICENSE](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/LICENSE)
- Both manifests declare `"license": "MIT"`, version `0.15.51`, author Lauren Tan. — [plugin.json](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/plugin.json)
- There is no root-level license file, and the GitHub API reports `license: null` for the whole repository. The MIT grant comes from the `pstack/` folder; sibling plugins carry their own. — [repo API](https://api.github.com/repos/cursor/plugins)
- The generated Claude Code tree includes its own LICENSE copy. — [harness LICENSE](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/harness/pstack/claude-code/LICENSE)
- The prompt's only licensing text is a generic "License and redistribution restrictions" bullet (line 45). — MasterPrompt.md

### Inferences
- Practical rule to add: keep pstack's LICENSE text in a `THIRD_PARTY_NOTICES` file, and record source path and commit SHA for each adapted file. A "Source path @ SHA" column in the parity matrix would do both.
- Purely re-expressed ideas generally do not trigger the notice condition, while copied or lightly edited skill text does. This is a general reading, not legal advice.
- Using the distinct name "rostack" is sensible; MIT grants no trademark rights.

### Gaps
- Code bundled inside `statechart` was not checked for third-party licensing. It matters only if that skill is copied.

## Q6. Which pstack principles conflict with the prompt's rules?

### Takeaway
The sharpest conflict is autonomy: pstack proceeds on anything reversible and shows the result, while the prompt blocks all code changes until explicit approval. The second is size: pstack favours the smallest surface, while the prompt pre-designs a large tree. The prompt asks for these principles to be audited but never says which side wins.

### Cited Findings
| pstack rule | Prompt rule | Conflict |
|---|---|---|
| [`never-block-on-the-human`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-never-block-on-the-human/SKILL.md): "Proceed, then present." Only irreversible actions need confirmation. | 15.6: no code changes until the user explicitly confirms; "Silence is not confirmation." | Direct, for tasks that reach `/forge-grill` |
| [`worker.md`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/worker.md): workers never ask a person; add no gate above the brief | 13.1 step 16: independent review in every run | Partial: the lead may still require review |
| [poteto-mode](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/SKILL.md): a fork you can settle by running something gets a prototype "instead of asking" | 15: one focused question at a time for consequential decisions | Partial: only preference calls should reach the user |
| [`laziness-protocol`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-laziness-protocol/SKILL.md): "Make the smallest change that solves the problem." | 22: about 9 playbook folders, 9 skill folders, 5 schemas, config, templates, vault | Direct in spirit; softened by the prompt's own "no empty directories" rule |
| [`subtract-before-you-add`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-subtract-before-you-add/SKILL.md): "Design for observed usage, not speculative edge cases" | 9 to 11: roughly 70 proposed skill topics and 13 extra playbooks before any observed use | Direct |
| [`encode-lessons-in-structure`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-encode-lessons-in-structure/SKILL.md): if the fix is structural, use only the structural fix | 17: Knowledge Sync notes after every nontrivial task | Partial: notes suit research, not enforceable rules |
| [`guard-the-context-window`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-guard-the-context-window/SKILL.md): "Limit files per phase" | A prompt of about 2,440 lines, and a lifecycle of 21 steps | Tension |
| [`prove-it-works`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-prove-it-works/SKILL.md): self-reports and "it compiles" do not count | 21.3 and 25: `PENDING_STUDIO`, separate static and Studio verified states | **No conflict.** The prompt adds a useful honest state |

- pstack is not gate-free. `multi-phase-plan` stops until the operator's explicit go; `figure-it-out` gives a multi-hour run one checkpoint; `reflect` waits for approval before editing skills; and irreversible writes always pause. — [multi-phase-plan](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/multi-phase-plan.md), [figure-it-out](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/figure-it-out/SKILL.md), [reflect](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/reflect/SKILL.md)

### Inferences
- Suggested precedence rule: gate by reversibility and cost. Reversible work in git proceeds and is shown. Always stop for live-place publishing, DataStore schema or production data, overwriting Studio-owned or artist assets, paid assets, and large multi-hour builds. This keeps the user's gate where it protects something.
- Reversibility is weaker in Roblox than pstack assumes. Work in a `.rbxl` or live Studio session may not be in git, so a stricter gate there is justified. The prompt should give that reason.
- Folder and topic counts are approximate readings of the prompt.

### Gaps
- None material.

## Q7. Latest commit, activity, and what to pin

### Takeaway
Pin `6806285baa693aa11896f68bdb1b9d12d54ff779`. The last change to pstack itself was `aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb` on 2026-12-03 (version 0.15.51). The project is young and changes quickly, so an unpinned audit will go stale.

### Cited Findings
- Last commit touching `pstack/`: 2026-12-03 (2026-12-04 02:00 UTC), adding `/no-prose`, eval controls and a `/reframe` recipe (#1422). — [commit](https://github.com/cursor/plugins/commit/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb)
- First commit: 2026-05-23. Total 179 commits touching `pstack/`, 173 by one author (counted). By month: May 26, Jun 14, Jul 27, Aug 8, Sep 15, Oct 79, Nov 9, Dec 1. — [history](https://github.com/cursor/plugins/commits/main/pstack)
- There are no git tags or GitHub releases, and no pstack changelog file was found, so a SHA is the only dependable pin. — [repository](https://github.com/cursor/plugins)
- Recent design changes: orchestrate scripts deleted in favour of an agentic version (2026-10-27, #1043); `worker.md` and Opus-first routing capped at xhigh (2026-11-16, #1249); `/reframe` (2026-11-23, #1324); `/no-prose` (2026-12-03, #1422). — [history](https://github.com/cursor/plugins/commits/main/pstack)
- Claude Code install added 2026-10-16 (#637). — [history](https://github.com/cursor/plugins/commits/main/harness/pstack)
- Repository is active and not archived: last push 2026-12-31, about 34,000 stars. — [repo API](https://api.github.com/repos/cursor/plugins)

### Inferences
- The prompt's source URL tracks `main` and no SHA appears anywhere in it. Add: "Audit at commit `<SHA>`; record it in the parity matrix; re-diff before adopting later changes."
- Model names in pstack changed at least three times in late 2026. rostack should copy the role-based routing structure, not the slugs. This supports the prompt's "do not hardcode" rule.
- Development is close to a single maintainer, which is a risk for option A and a reason to pin.
- Since the inventory is now verified, Milestone 0's audit can shrink from "examine everything" to confirming the pin, filling the matrix and making transfer decisions.

### Gaps
- It is unknown whether the slowdown in December is a pause or a trend.
