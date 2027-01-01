# Claude Code conventions versus the rostack master prompt

Checked 2027-01-01. Line numbers refer to `MasterPrompt.md`. The docs describe Claude Code up to about v2.1.358 (24 Dec 2026, top entry in the [changelog](https://code.claude.com/docs/en/changelog)). The `claude` on this machine's PATH reports **2.1.322**, so features marked with a later version need `claude update`.

"Local test" means I ran the installed 2.1.322 on throwaway folders and read the skills, commands and agents it listed at startup. The runs stopped at "Not logged in", so no model was called. They test discovery only, not behavior.

**Verdict table for the writer** (evidence is in the sections below)

| Proposed mechanism | Prompt lines | Verdict |
| - | - | - |
| `.claude/skills/core/<skill>/SKILL.md` and all category folders | 916, 2094-2103 | **Fails.** The skill is not discovered |
| `.claude/commands/forge-*.md` | 2087-2092 | Works, but is the older format. Use skills |
| `.claude/agents/forge-worker.md`, `forge-reviewer.md` | 2105-2107 | Works |
| `.claude/hooks/` folder | 2109 | Holds scripts only. Nothing runs until registered in settings or a plugin |
| Top-level `playbooks/`, `principles/`, `config/`, `schemas/`, `templates/`, `FORGE.md` | 2079, 2111-2160 | Not loaded. Inert unless something references them |
| "Hard" confirmation gate written as instructions | 1635-1641 | Not hard. Needs a hook or a permission rule |
| Automatic Knowledge Sync and handoff | 1708-1719, 1772 | Instructions only. Hooks can enforce part of it |
| Model routing via `config/models/` | 2127, 1368-1392 | No such mechanism. Use agent `model`/`effort` and `fallbackModel` |
| Read-only reviewer "where possible" | 1318 | Possible and enforceable, with two traps (Bash, `memory`) |
| Reusable across games from one repo | 2070-2185 | Poor fit. A plugin is the documented route |

## 1. Skill discovery: do category folders work?

### Takeaway
No. A skill at `.claude/skills/core/intent-to-implementation/SKILL.md` will not load. Docs, a Claude Code collaborator and a local test all agree. Category grouping is possible only through a plugin.

### Cited Findings
- The documented project path is `.claude/skills/<skill-name>/SKILL.md`, one folder deep. "Nested" in the docs means something else: `<subdir>/.claude/skills/<skill-name>/SKILL.md`, for monorepo packages — [Skills docs](https://code.claude.com/docs/en/skills#where-skills-live)
- A collaborator, 2 Mar 2026: "directories inside a skill directory are not and have not been supported" — [Issue #18192 comment](https://github.com/anthropics/claude-code/issues/18192#issuecomment-3985938918)
- That issue was closed as "completed" on 17 Aug 2026, **but recursive scanning was not added**. The closing advice was to put a `.claude-plugin/plugin.json` in the container folder and the skills under its `skills/` subfolder. They then run as `/spec-system:spec-creator` — [Issue #18192 comment](https://github.com/anthropics/claude-code/issues/18192#issuecomment-5311376377)
- Related requests were closed without the feature: [#20805](https://github.com/anthropics/claude-code/issues/20805) (not planned) and [#39138](https://github.com/anthropics/claude-code/issues/39138) (inactivity). [#20755](https://github.com/anthropics/claude-code/issues/20755) was closed by its author as a duplicate
- **Local test, v2.1.322, project skills:** `.claude/skills/zz-flat-probe/` was listed. `.claude/skills/core/zz-nested-probe/` was not
- **Local test, v2.1.322, plugin skills:** `skills/core/zz-deep/` was not found by default. It was found after the manifest listed the category folders: `"skills": ["./skills/core", "./skills/networking"]`. `claude plugin validate` passed with warnings. The docs confirm that the `skills` key adds directories to the default scan — [Plugin components](https://code.claude.com/docs/en/plugins/components#skills)
- Version history: 2.1.6 added discovery from nested `.claude/skills` directories, and 2.1.178 added `<dir>:<name>` naming on clashes. Both concern monorepo folders, not categories — [Changelog](https://code.claude.com/docs/en/changelog)
- Agents differ: `.claude/agents/` **is** scanned recursively, and identity comes from `name` — [Subagents](https://code.claude.com/docs/en/sub-agents#choose-the-subagent-scope). Command subfolders also load, as `/frontend:component` — [Skills docs](https://code.claude.com/docs/en/skills#how-a-skill-gets-its-command-name). The local test confirmed both

### Inferences
- Line 916 is the most serious defect in this area. `intent-to-implementation` is the first step of the main workflow (lines 918, 1412, 1433), and it would silently not exist.
- Three fixes:
  - (a) Flat folders with prefixed names, such as `.claude/skills/net-remote-validation/`.
  - (b) One plugin whose manifest lists the category folders.
  - (c) One skill per domain, with topics as `references/` files.
  - Option (c) best matches line 1248 and the listing budget in section 3.
- Line 2192 asks whether Claude Code can discover each component. Replace that question with the known answer, and add a startup discovery test as an acceptance criterion.

### Gaps
- I tested 2.1.322, not 2.1.358. The current docs still show the one-level path, and my changelog keyword search found no recursive-scan entry.

## 2. Commands versus skills: should `/forge-mode` be a skill?

### Takeaway
Yes. Commands were merged into skills. Command files still work, but skills are recommended for new work and keep the same `/forge-mode` name.

### Cited Findings
- "Custom commands have been merged into skills." Existing `.claude/commands/` files keep working, and moving `deploy.md` to `.claude/skills/deploy/SKILL.md` keeps `/deploy` — [Skills docs](https://code.claude.com/docs/en/skills). The merge shipped in 2.1.3 — [Changelog](https://code.claude.com/docs/en/changelog)
- Command files lack `name`, `paths` and supporting files. The docs say to prefer a skill for new work. If both share a name, the skill runs — [Skills docs](https://code.claude.com/docs/en/skills#where-skills-live)
- With `disable-model-invocation: true`, Claude cannot start the skill itself and its description leaves the context. Such a skill also cannot be preloaded into a subagent — [Skills docs](https://code.claude.com/docs/en/skills#control-who-invokes-a-skill), [Subagents](https://code.claude.com/docs/en/sub-agents#preload-skills-into-subagents)
- A subagent never gets `AskUserQuestion`, and a `context: fork` skill cannot see the conversation — [Subagents](https://code.claude.com/docs/en/sub-agents#available-tools), [Skills docs](https://code.claude.com/docs/en/skills#run-skills-in-a-subagent)

### Inferences
Recommended invocation settings:

| Skill | Setting | Reason |
| - | - | - |
| `forge-mode-arise` | `disable-model-invocation: true` | Has side effects; the user should choose when |
| `forge-mode` | Author's choice | Manual-only saves listing budget. Auto-invocable lets plain requests trigger it |
| `forge-grill`, `intent-to-implementation`, `forge-handoff` | Leave model-invocable | `/forge-mode` must start them (lines 1094-1096, 1412-1413, 1425). Disabling them breaks the automatic handoff |
| `forge-grill`, `forge-mode` | Never `context: fork` | They must question the user and see the conversation |

- Line 2199 protects slash command names. Moving from `commands/` to `skills/` keeps them, so that rule does not block the move.

### Gaps
- None material.

## 3. SKILL.md fields, budgets and progressive disclosure

### Takeaway
The prompt specifies what a skill should contain (lines 1237-1246) but no frontmatter, size or listing limits. Its 74 proposed topics, if each became a skill, would likely overflow the listing on a 200K-token model.

### Cited Findings
- All fields are optional and `description` is recommended. Claude Code fields: `name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context`, `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility`. **Unknown fields are ignored without an error** — [Frontmatter reference](https://code.claude.com/docs/en/skills#frontmatter-reference)
- The open standard is stricter: `name` and `description` are required, `name` has at most 64 characters and must match the folder, and `description` has at most 1,024 characters. It allows only six fields — [Agent Skills spec](https://agentskills.io/specification)
- Listing limits: `description` plus `when_to_use` is cut at 1,536 characters per skill. The whole listing is capped at 1% of the context window. On overflow every name stays, but the least-used skills lose their descriptions. Settings: `skillListingBudgetFraction`, `skillListingMaxDescChars`, and `skillOverrides` with `"name-only"` — [Skills docs](https://code.claude.com/docs/en/skills#skill-descriptions-are-cut-short). The per-skill cap rose from 250 in 2.1.105 — [Changelog](https://code.claude.com/docs/en/changelog)
- Size: keep `SKILL.md` under 500 lines — [Skills docs](https://code.claude.com/docs/en/skills#add-supporting-files). The spec adds a body under 5,000 tokens and references one level deep — [Spec](https://agentskills.io/specification)
- A loaded skill stays in context for later turns. After compaction Claude Code re-attaches the first 5,000 tokens of each skill, within a shared 25,000-token budget, and drops the oldest first — [Skill content lifecycle](https://code.claude.com/docs/en/skills#skill-content-lifecycle)
- `allowed-tools` pre-approves tools; it does **not** restrict them. `disallowed-tools` blocks them for the rest of that turn — [Skills docs](https://code.claude.com/docs/en/skills#pre-approve-tools-for-a-skill)
- `paths` activates a skill for matching files. `` !`command` `` lines inject live output, such as Git status, before Claude reads the skill — [Skills docs](https://code.claude.com/docs/en/skills#inject-dynamic-context)
- Descriptions should be in the third person, and evaluations should be written before long documentation — [Authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

### Inferences
- Lines 1149-1235 list 74 topics (14+13+12+9+10+9+7). Adding 22 playbooks (line 1254) and five commands makes about 100 entries. At a typical 300 characters each, that is roughly 30,000 characters. One percent of a 200K window is about 2,000 tokens, or roughly 8,000 characters at 4 characters per token. A 1M window gives about five times that.
- The user's installed plugins and personal skills share this budget. The listing in this research session was already shortened with cut descriptions.
- `/forge-mode` loads many parts (lines 1414-1415). Loading mode, grill, playbook, principles and several domain skills could exceed the 25,000-token carry-over, so critical rules belong at the top of each file.
- "Dependencies, if any" (line 1246) has no native skill-level field. A skill must name its dependencies in its text, or a subagent must preload them through `skills`.

### Gaps
- The docs give the budget as a share of context. The character conversion above is my estimate.

## 4. Playbooks, principles and `.claude/rules/`

### Takeaway
Top-level `playbooks/` and `principles/` never load by themselves. The prompt never mentions `.claude/rules/`, the native mechanism closest to what `principles/` needs.

### Cited Findings
- Files that load automatically include `CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/*.md`, and the auto memory index. `@path` imports also load at launch, so they organize content but do not save context — [Memory docs](https://code.claude.com/docs/en/memory)
- `.claude/rules/` is scanned **recursively**, so category subfolders work there. Rules without `paths` load every session. Rules with `paths` load when Claude reads, writes or edits a matching file — [Memory docs](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/)
- Path-scoped rules do not load when Claude changes a file only through a shell command such as `sed -i` — [Memory docs](https://code.claude.com/docs/en/memory#path-specific-rules)
- Rules are guidance, not enforcement — [.claude directory](https://code.claude.com/docs/en/claude-directory)
- The docs' trigger for a skill is pasting "the same playbook or multi-step procedure" for the third time — [Features overview](https://code.claude.com/docs/en/features-overview#build-your-setup-over-time)

### Inferences
- Suggested mapping:

| Prompt item | Better home |
| - | - |
| Playbooks (lines 1252-1290) | Supporting files of one skill, e.g. `.claude/skills/forge-mode/playbooks/<name>.md`, with an index in `SKILL.md`. Adds no listing entries |
| Always-true principles | A few lines in `CLAUDE.md` or one unscoped rule |
| Roblox principles, e.g. the seven VFX ones (lines 816-886) | Path-scoped rules on the real VFX or networking folders, or references in the domain skill |
| `templates/`, `schemas/` | `assets/` of the skill that uses them |
| `FORGE.md` | Remove, or state what it adds over `CLAUDE.md` and `/forge-help` |

- Line 1415 ("Load relevant skills and principles") needs exact paths or a lookup table. Otherwise loading depends on Claude searching for the files.

### Gaps
- No evidence was found on how reliably Claude follows a file index. This needs an evaluation.

## 5. Subagents

### Takeaway
Sections 11.1-11.3 fit Claude Code well. They omit the frontmatter that makes the roles real, and they miss several behaviors that would undermine the reviewer.

### Cited Findings
- `name` and `description` are required. Optional fields include `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `omitClaudeMd`, `effort`, `isolation`, `color` — [Frontmatter reference](https://code.claude.com/docs/en/sub-agents#supported-frontmatter-fields)
- Nesting is allowed by default, up to three layers below the main conversation. `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1` turns it off — [Subagents](https://code.claude.com/docs/en/sub-agents#let-subagents-spawn-their-own-subagents)
- `tools: Read, Grep, Glob` gives a reviewer that cannot edit, "enforced by Claude Code rather than requested in a prompt" — [Best practices](https://code.claude.com/docs/en/best-practices)
- **Trap 1:** with Bash in `tools`, "the subagent can still change files through Bash" — [Subagents](https://code.claude.com/docs/en/sub-agents#restrict-which-tools-a-subagent-can-use)
- **Trap 2:** setting `memory` adds Read, **Write and Edit** to the subagent's tools, and they work outside the memory folder — [Subagents](https://code.claude.com/docs/en/sub-agents#enable-persistent-memory)
- **Trap 3:** `permissionMode` is ignored when the main session is in auto, `acceptEdits` or `bypassPermissions` mode — [Subagents](https://code.claude.com/docs/en/sub-agents#permission-modes). Auto mode has been the starting mode for interactive terminal and VS Code sessions since 2.1.283 — [Permission modes](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)
- A subagent starts fresh: no conversation history and no skills already invoked. It does get `CLAUDE.md` and any skills named in `skills` — [Subagents](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup)
- Subagents run in the background by default, and results arrive in a later turn — [Subagents](https://code.claude.com/docs/en/sub-agents#run-subagents-in-foreground-or-background)
- `isolation: worktree` branches from the **default branch**, not the current `HEAD`, unless configured — [Subagents](https://code.claude.com/docs/en/sub-agents#supported-frontmatter-fields)
- A reviewer asked to find problems "will always find *something*", so limit it to correctness gaps — [Best practices](https://code.claude.com/docs/en/best-practices)

### Inferences
- Lines 1316-1330 ask the read-only reviewer to check test evidence. Have the main session or a hook run lint and tests, then pass the output to the reviewer. That avoids giving it Bash.
- The worker brief (lines 1302-1310) is sound and necessary, because workers see no history. Add "preload skills through `skills:`" and a required return format.
- The current folder is not a Git repository. Git must exist before worktree isolation or the Git checks at lines 1408 and 1729 are useful.
- Section 11.4 (delegation unavailable) is a rare case. Merge it into section 21.4, which repeats it, and keep one sentence.

### Gaps
- Whether Studio or Rojo live sync behaves well with several worktrees was not researched.

## 6. Hooks: what should be deterministic?

### Takeaway
The prompt names hooks (line 201) and an empty folder (line 2109) but assigns them no job. Its strictest rules are exactly what the docs say to put in hooks or permission rules.

### Cited Findings
- `CLAUDE.md` is context, not enforced configuration. To block an action regardless of what Claude decides, use a `PreToolUse` hook — [Memory docs](https://code.claude.com/docs/en/memory)
- Exit code 2 blocks on `PreToolUse`, `UserPromptSubmit`, `UserPromptExpansion`, `Stop`, `SubagentStop`, `TaskCompleted` and `PreCompact`, among others. It cannot block on `PostToolUse`, `SessionStart` or `SessionEnd` — [Hooks reference](https://code.claude.com/docs/en/hooks#exit-code-2-behavior-per-event)
- Hooks **fail open** by default: a crashing script or wrong path lets the action proceed. Use `"onFailure": "block"` (2.1.295 or later) — [Hooks reference](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails)
- `PostToolUse` matching `Edit|Write` does not run when a shell command changes the file — [Hooks reference](https://code.claude.com/docs/en/hooks#posttooluse)
- On Windows, match `Bash|PowerShell` to cover both shells — [Hooks reference](https://code.claude.com/docs/en/hooks#how-a-hook-resolves)
- `PreCompact` can block compaction, and its stdout becomes instructions for the summary — [Hooks reference](https://code.claude.com/docs/en/hooks#precompact-output)
- `SessionStart` stdout is added to Claude's context. Matchers: `startup`, `resume`, `clear`, `compact`, `fork` — [Hooks reference](https://code.claude.com/docs/en/hooks#sessionstart)
- `Stop` runs each time Claude finishes responding, not once per task. After eight consecutive forced continuations Claude Code ends the turn — [Hooks reference](https://code.claude.com/docs/en/hooks#stop)
- `SessionEnd` has a 1.5-second default timeout and cannot block — [Hooks reference](https://code.claude.com/docs/en/hooks#sessionend)
- `Edit(path)` deny rules cover all built-in editing tools. They can also apply to shell redirections and recognized commands such as `sed` and `tee` — [Permissions](https://code.claude.com/docs/en/permissions#read-and-edit)
- In auto mode, a boundary stated in chat can be lost when compaction removes the message. The docs advise a deny rule instead — [Permission modes](https://code.claude.com/docs/en/permission-modes#boundaries-you-state-in-conversation)
- Auto mode also "nudges Claude to keep working without stopping for clarifying questions", though a skill that explicitly relies on questions still gets them — [Permission modes](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)

### Inferences
These designs are mine and untested:

| Requirement | Lines | Suggested mechanism |
| - | - | - |
| Hard confirmation gate | 1119-1123, 1635-1641 | `PreToolUse` on `Edit\|Write\|NotebookEdit` and `Bash\|PowerShell` that denies changes to `src/`, assets and config until an approval marker exists. A `UserPromptExpansion` hook creates the marker when the **user** types, say, `/forge-approve`. The hook must also stop Claude writing the marker. Allow `vault/` and `HANDOFF.md` |
| Lighter alternative | same | Plan mode and its approval prompt. See the limits in section 8 |
| Protect `.rbxl`, `.rbxlx`, `.rbxm` | 1475, 1554 | `permissions.deny` such as `Edit(**/*.rbxl)`, plus a shell hook for delete, move and `rojo build -o` onto an existing place file. The shell is the larger risk, because these are mostly binary files |
| Luau format and lint | 1420 | `PostToolUse` on `Edit\|Write` for `.luau` and `.lua`, returning errors to Claude. Add a final check before completion to catch shell edits |
| Resume from handoff | 1406, 1723-1733 | `SessionStart` for `startup\|resume\|clear\|compact`, printing `HANDOFF.md`, branch and short Git status |
| Handoff before compaction | 1710-1717 | A `PreCompact` script can save Git facts and steer the summary. It **cannot** make Claude write a good handoff. Update the handoff at milestones |
| Knowledge Sync | 1772-1784, 1424 | Conditional `Stop` hook: remind only when `src/` changed and `vault/` did not, and never when `stop_hook_active` is true. An unconditional one would fire after every reply, including grill questions |
| Never delete vault notes | 1825 | Shell hook on deletes under `vault/` |
| Vault frontmatter and indexes | 1788-1833 | A validation script, run by hook or CI, not a rule in prose |

- Keep task classification, grilling quality and design review as instructions, because they need judgment.
- Specify the script language. On this Windows machine, `node` with `args`, or an explicit `"shell": "powershell"`, avoids Git Bash and `jq` assumptions.

### Gaps
- None of these hooks was built or run.

## 7. Plugin or repository?

### Takeaway
The prompt's tree is both framework and game (lines 2072-2185). For reuse across games, the documented answer is a plugin for the framework plus a small scaffold in each game repository. The prompt should require this decision.

### Cited Findings
- "A second repository needs the same setup" is the documented trigger for a plugin — [Features overview](https://code.claude.com/docs/en/features-overview#build-your-setup-over-time). Standalone config suits "one project or only you" — [Create a plugin](https://code.claude.com/docs/en/plugins/create#decide-when-to-use-a-plugin)
- Plugin layout: `.claude-plugin/plugin.json`, `skills/`, `agents/`, `hooks/hooks.json`, `.mcp.json`, `.lsp.json`, `output-styles/`, `workflows/`, `bin/` — [Manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference#standard-layout)
- Names gain a prefix: `/rostack:forge-mode`. The docs say the bare name also works for a plugin skill unless another command uses it — [Skills docs](https://code.claude.com/docs/en/skills#how-a-skill-gets-its-command-name)
- A `CLAUDE.md` at the plugin root is **not** loaded — [Plugin components](https://code.claude.com/docs/en/plugins/components#skills)
- Plugin agents ignore `permissionMode`, `hooks`, `mcpServers` and `initialPrompt` — [Plugin components](https://code.claude.com/docs/en/plugins/components#frontmatter-fields-in-plugin-agents)
- Bundled files must be referenced with `${CLAUDE_PLUGIN_ROOT}`. That path changes on update, so never store state there — [Plugin components](https://code.claude.com/docs/en/plugins/components#path-variables-and-persistent-data)
- Claude Code does not scan `.claude/plugins/`. A repository plugin goes under `.claude/skills/<name>/` or in `enabledPlugins`, and loads only after the workspace is trusted — [Plugin loading](https://code.claude.com/docs/en/plugins/loading#plugins-shared-through-a-repository)
- A marketplace can simply be a repository or directory with `.claude-plugin/marketplace.json` — [Plugins overview](https://code.claude.com/docs/en/plugins/overview). `claude --plugin-dir ./rostack` loads a plugin for one session without installing it — [Create a plugin](https://code.claude.com/docs/en/plugins/create#load-a-plugin-for-one-session)

### Inferences

| | Combined repository (as written) | Plugin plus game repository |
| - | - | - |
| New game | Copy or fork; fixes do not flow back | Install plugin, run `/forge-mode-arise` |
| Command names | `/forge-mode` | `/rostack:forge-mode`, with the bare name documented as working |
| Framework files | Mixed with `src/` and the vault | Skills, agents, hooks, playbooks and templates in the plugin |
| Game files | Same repository | `CLAUDE.md`, `.claude/settings.json`, `.claude/rules/`, `HANDOFF.md`, `vault/`, `src/`, Rojo and tool config |
| Updates | Manual merge | Versioned |

- Permissions, `CLAUDE.md` and rules do not appear in the plugin layout I read. `/forge-mode-arise` should write or merge them into each game, which gives it a clear purpose. Lines 1517-1525 currently scaffold `.claude/` without saying what goes in it.
- The vault needs the same split. Reusable Roblox knowledge belongs to the framework; game decisions belong to the game. One vault per game (line 1745) would strand lessons. The prompt does not address this.
- Practical route: develop with `--plugin-dir` from day one, and add a marketplace when a second game exists.
- The `roblox-dev` plugin is already installed here. It offers skills for architecture, DataStores, security, performance, UI, testing, strict typing and project setup, plus a `roblox-reviewer` agent. These overlap lines 1165-1203, 1314-1330 and 1458. The prompt audits pstack and the VFX system for reuse but never the installed plugins and skills.

### Gaps
- I did not test the bare-name fallback for plugin skills.
- I did not compare the content or quality of `roblox-dev` with rostack's plans.

## 8. CLAUDE.md, memory, plan mode, sessions and evaluation

### Takeaway
Several built-in features overlap the custom handoff, gate and evaluation designs. The prompt never mentions auto memory, plan mode, `/resume`, compaction behavior, `claude plugin eval` or `/doctor`. HANDOFF.md and the vault remain useful, but each needs a defined role.

### Cited Findings
- **CLAUDE.md size:** target under 200 lines. Move procedures to skills and file-specific guidance to path-scoped rules — [Memory docs](https://code.claude.com/docs/en/memory#write-effective-instructions)
- **Auto memory** is on by default locally, stored in `~/.claude/projects/<project>/memory/`. The first 200 lines or 25KB of `MEMORY.md` load each session — [Memory docs](https://code.claude.com/docs/en/memory#auto-memory)
- **Sessions:** `claude --continue` and `claude --resume <name>` restore a conversation — [Sessions](https://code.claude.com/docs/en/sessions). Transcripts are deleted after 30 days by default, with exceptions for Desktop sessions — [Settings reference](https://code.claude.com/docs/en/settings-reference#cleanupperioddays)
- **Compaction:** the root `CLAUDE.md`, unscoped rules, auto memory and the plan-mode plan reload from disk. Path-scoped rules reload on demand — [Context window](https://code.claude.com/docs/en/context-window#what-survives-compaction)
- **Plan mode:** file edits are usually blocked until approval, but planning shell commands can change files. Where `/plan` opens a sidebar (2.1.346 or later, fullscreen), the session stays in its current mode and **can edit while planning** — [Permission modes](https://code.claude.com/docs/en/permission-modes#analyze-before-you-edit-with-plan-mode)
- **Interview to spec:** the docs recommend having Claude interview you, write `SPEC.md`, then build in a fresh session — [Best practices](https://code.claude.com/docs/en/best-practices)
- **Checkpoints:** `/rewind` does not track files changed only by shell commands — [Checkpointing](https://code.claude.com/docs/en/checkpointing#limitations)
- **Plugin evaluation:** `claude plugin eval` (2.1.269 or later) runs each case three times by default, with and without the plugin. It needs a plugin manifest and an `evals/` folder. Runs use the account's plan or API bill — [Plugin evals](https://code.claude.com/docs/en/plugin-evals)
- **Skill evaluation:** the `skill-creator` plugin uses `evals/evals.json` inside a skill and includes description tuning. The two formats are not interchangeable — [Skills docs](https://code.claude.com/docs/en/skills#run-evals-with-skill-creator)
- **Diagnostics:** `/doctor` (setup and listing cost), `/doctor prompt-audit` (conflicting instructions, 2.1.283 or later), `/skill-doctor` (unused skills, 2.1.252 or later), `/context all`, `claude plugin validate` — [Skills docs](https://code.claude.com/docs/en/skills), [Memory docs](https://code.claude.com/docs/en/memory)
- **Code intelligence:** there is an official `lua-lsp` plugin using `lua-language-server`. Luau is not listed — [Code intelligence](https://code.claude.com/docs/en/plugins/code-intelligence)
- **Dynamic workflows** are scripts that run many subagents and can cross-check results — [Workflows](https://code.claude.com/docs/en/workflows)

### Inferences
- Suggested ownership, to avoid four competing memories:

| Store | Owns |
| - | - |
| `CLAUDE.md` | Stable facts and commands, under 200 lines |
| `HANDOFF.md` | Current task state only, overwritten each time |
| `vault/` | Verified knowledge and decisions, in Git |
| Auto memory | Personal preferences. Not project truth |

- HANDOFF.md still earns its place over `/resume`. It lives in Git, survives transcript deletion and other machines, and separates verified from unverified work (lines 1698-1703).
- Save the approved specification to a file. The expanded prompt and answers (lines 1094-1107, 1588-1592) live only in conversation, so compaction can summarize them away.
- The prompt's `evaluations/` tree (lines 2144-2148) matches neither tool's expected location. Put cases in `evals/` inside the plugin. Section 20 should name the tools, a baseline, a run count and a cost limit. Plugin packaging makes the first tool available.
- Dynamic workflows suit the Milestone 0 audit of 22 playbooks and 24 principles, if the user accepts the cost.

### Gaps
- A Luau language server could probably be added through a plugin's `.lsp.json`. I did not verify it.

## 9. Model routing and fallbacks

### Takeaway
Line 1386 is right to forbid hardcoded IDs. Claude Code already has aliases, per-agent models, effort levels and fallback chains. A `config/models/` folder would have no effect.

### Cited Findings
- Aliases: `default`, `best`, `fable`, `opus`, `sonnet`, `haiku`, `opusplan`, plus `[1m]` variants. `best` currently equals `opus`. `opusplan` plans on Opus and executes on Sonnet — [Model configuration](https://code.claude.com/docs/en/model-config#model-aliases)
- On the Anthropic API the aliases currently give Opus 5.6, Sonnet 5.6, Haiku 5.5 and Fable 5.2. The docs advise **v2.1.354 or later** for Opus 5.6 and Sonnet 5.6 — [Model configuration](https://code.claude.com/docs/en/model-config#model-aliases)
- Subagent model order: per-call parameter (alias only), then the agent's `model` field, then `CLAUDE_CODE_SUBAGENT_MODEL`, then the main conversation's model — [Subagents](https://code.claude.com/docs/en/sub-agents#choose-a-model)
- A skill's `model` applies only when the **user** types the command. When Claude runs the skill, the session keeps its model — [Frontmatter reference](https://code.claude.com/docs/en/skills#frontmatter-reference)
- `fallbackModel` in settings, or `--fallback-model`, takes up to three models and also covers subagents. It handles overload, unavailability and server errors, **not rate limits**, and lasts for the current turn — [Model configuration](https://code.claude.com/docs/en/model-config#fallback-model-chains)
- If an account cannot use a model, Claude Code can switch on its own and shows a notice — [Model configuration](https://code.claude.com/docs/en/model-config#when-a-model-is-not-available-to-your-account)

### Inferences
- Section 12 can shrink to a small table, for example:
  - Reviewer and architect: `model: opus`, higher `effort`.
  - Worker: `inherit` or `sonnet`.
  - File search and inventory: `haiku`.
  - Settings: `"fallbackModel": ["sonnet", "haiku"]`.
- A "model routing" skill (line 1161) cannot change the running session's model. Routing works by choosing the subagent, so this belongs in the agent files.
- Usage limits need a different plan: save the handoff and stop cleanly. The fallback chain will not help.

### Gaps
- Model access on this user's plan was not checked.

## 10. Priority changes to the prompt

### Takeaway
Nine edits cover most of the risk in this area. Items 1-3 stop parts of the system from silently not working.

### Cited Findings
- Evidence for each item is in the section named in brackets.

### Inferences
1. Replace line 916 and the tree at lines 2094-2103 with flat or plugin-based skill paths [1].
2. Add an enforcement table: what is a hook, what is a permission rule, what is an instruction. Put the confirmation gate and place-file protection in the first two [6].
3. State how each playbook and principle gets loaded, and add `.claude/rules/` to lines 196-206 [4].
4. Require an explicit plugin-versus-repository decision, including how the vault splits [7].
5. Move the five commands to skills and set who may invoke each [2].
6. Set budgets: skill count, description length, `SKILL.md` under 500 lines, `CLAUDE.md` under 200 [3, 8].
7. Add auto memory, plan mode, `/resume` and compaction to section 16, with an ownership table [8].
8. Name the evaluation tools in section 20 and replace the top-level `evaluations/` tree [8].
9. Audit installed plugins and skills, especially `roblox-dev`, before designing new ones, and record a minimum Claude Code version [7].

Structural errors in the prompt that affect this area:
- Two sections are numbered 9 (lines 908 and 1141).
- Two are numbered 15.4, and 15.3 is missing (lines 1596 and 1609).
- The lifecycle numbering runs 8, 10, 10 (lines 1413-1415).
- The automatic grill and expansion rules appear in sections 9.9, 13.1 and 15.2. The docs warn that when instructions contradict, Claude may pick one arbitrarily — [Memory docs](https://code.claude.com/docs/en/memory#write-effective-instructions). Keep one authoritative copy.

### Gaps
- The prompt is 68.8K characters. If its text becomes the basis for `CLAUDE.md` or a single skill, it will far exceed the size guidance. The prompt does not say which parts are one-time design instructions and which should survive into the system.
