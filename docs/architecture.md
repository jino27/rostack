# studstax architecture

Called rostack until 2027-01-02. Other Roblox projects already used that name, one of them also an AI tool for building games.

Written 2027-01-01. Status: **approved by the user on 2027-01-01, including all ten decisions in section 1.**

Labels: **Documented** comes from official docs. **Tested** was run in a scratch folder outside this repository. **Proposed** is a design choice. `UNVERIFIED` still needs a test. Evidence is in `docs/research/`.

Removed on 2027-01-02, because this document and the built plugin replaced them: the master prompts, `docs/specs/`, `docs/record.md`, `docs/research/01-inventory.md`, `reports/` and `research_notes/`. They are in Git at commit `19d10b5`.

## 1. Summary and decisions to approve

studstax is a Claude Code plugin. Each game keeps its own small set of files. The first version has one command, one Roblox skill, one reviewer, two hooks and one check script. It is sized to build the ground slam and nothing more.

What makes it worth building, next to the tools already installed:

- It stops before actions that are hard to undo, even when permission prompts are turned off.
- It protects Studio content while code lives in files.
- It reports only what it has evidence for.
- It explains itself to beginners and stays brief for experts.

### Decisions that need your approval

Approving this document approves all ten. Name any you want changed.

| # | Decision | Section |
|---|---|---|
| 1 | studstax is a plugin, and each game gets a small scaffold | 2 |
| 2 | The pilot lives in its own new folder, `C:\Users\you\Desktop\Gamedev\slam-pilot` | 2 |
| 3 | Milestone 1 builds only the components in section 3 | 3 |
| 4 | Claude may start `/forge-mode` itself on larger Roblox requests, not only when you type it | 4 |
| 5 | Approval is enforced by ask and deny rules, a guard hook and Roblox's own limits | 4 |
| 6 | The pilot uses a server-checked request, not Server Authority | 5 |
| 7 | Tool versions: Rojo 7.8.1, Selene 0.33.0, StyLua 2.7.0, luau-lsp 1.71.0, Luau 0.751 | 5 |
| 8 | Game rules are tested in plain Luau first. Jest Roblox waits until tests need the engine | 5 |
| 9 | General Roblox knowledge stays with studstax; game decisions stay with the game | 6 |
| 10 | "Better than plain Claude Code" is measured by the rule in section 7 | 7 |


**Approval does not cover** the steps that always ask: installing or updating tools, overwriting the Rojo Studio plugin, connecting to Studio, uploads, publishing and paid evaluation runs.

## 2. Packaging

| | |
|---|---|
| **Proposal** | A plugin in this repository, loaded with `claude --plugin-dir` while it is being developed |
| **Reason** | Fixes reach every game. Evaluation with and without studstax also needs a plugin |
| **Alternative** | One combined repository. Simpler for one game, but every new game becomes a copy that drifts |
| **Trade-off** | A plugin cannot ship permission rules or a `CLAUDE.md`, so each game needs a few files of its own |
| **Validated by** | `claude plugin validate`, then loading it in the pilot folder and seeing its skills listed |

**Command names (documented):** a plugin skill is `/studstax:forge-mode`, and plain `/forge-mode` also works unless another command uses that name. No installed skill here uses a `forge-` name.

**Pilot folder:** a separate folder proves that studstax works outside its own repository, and keeps this repository's instructions out of the game. The alternative is `pilots/ground-slam/` here, which needs no new folder but mixes the two.

**Minimum version:** Claude Code 2.1.295, which added hooks that block when they fail. This computer has 2.1.322. Updating to 2.1.354 or later is recommended by the docs for current models. The desktop app may use a different version from the terminal; check both in Milestone 1.

**Needs Node:** the hooks and check script use Node so that they work on Windows, Mac and Linux. It is installed here. Other users must have it.

## 3. Components for the pilot

### Built in Milestone 1

| Component | Purpose | How Claude Code loads it |
|---|---|---|
| Skill `forge-mode` | Chooses and runs the workflow | Listed by the plugin; loaded when typed or when its description matches |
| `workflows/feature.md`, `workflows/bug.md` | Steps for the two kinds of work the pilot needs | `forge-mode` opens one by path when it matches |
| `references/approval.md`, `references/studio-check.md` | The approval table; how to test in Studio safely | `forge-mode` opens them when needed |
| Skill `roblox-abilities` | How to build an ability: server checks, input, markers, VFX, shake, cooldown icon | Listed; Claude can load it. Details sit in its `references/` |
| Agent `forge-reviewer` | Independent check of a finished change | Listed by the plugin; started by `forge-mode` |
| Hook `guard` | Asks or blocks before risky calls | `hooks/hooks.json`, before tool use |
| Hook `handoff` | Shows `HANDOFF.md` at session start | `hooks/hooks.json`, at session start |
| Script `check.mjs` | Runs every static check with the pinned tools | Run by `forge-mode`; not loaded as text |
| Folder `templates/game/` | The files each game needs | Copied by hand for the pilot; by `arise.mjs` since Milestone 2 |

Studio's MCP server is connected through Studio's own Quick connect. studstax ships no MCP connection. `forge-mode` may use any MCP the user has connected, and uses the one the user names (user, 2027-01-02). Approval and permission rules still apply.

### Principles

They are short rules inside `forge-mode`, not separate files:

1. Make the smallest change that meets the goal.
2. Work in small steps, and check each one.
3. Check the real thing. "Inconclusive" is not a pass.
4. Find the cause before fixing. After two failed fixes, test the shared assumption.
5. Never trust the client with outcomes.
6. Give every file and Studio object one owner.
7. Turn a repeated mistake into a type, lint or test before writing a note.

The VFX craft rules go in `roblox-abilities/references/vfx.md`.

### Reused, not rebuilt

| Need | Use |
|---|---|
| Strict Luau, security and performance advice | `roblox-dev`, when installed. studstax must also work without it |
| VFX examples | vfxmith, as an optional outside reference |
| Workflow text | Parts of pstack, adapted with its MIT notice |

**Final pstack set.** Session 2 marked 29 parts as useful. They land as follows; the rest of that list becomes wording inside the principles above.

| pstack part | Goes into | Milestone |
|---|---|---|
| Orchestrator, goal restatement, fallback plan | `forge-mode` | 1 |
| Feature and bug-fix playbooks, test-first habit | `workflows/` | 1 |
| Verification skill pattern | `references/studio-check.md` | 1 |
| Review findings need proof | `forge-reviewer` | 1 |
| Pause and pickup | `/forge-handoff` and `forge-mode` | 1 and 2 |
| Controlled comparison | Section 7 | 3 |

### Later, only if needed

- **Milestone 2 (built 2027-01-01, not tested with a real model):** `/forge-grill`, `/forge-handoff`, `/forge-mode-arise`. `scripts/arise.mjs` does the setup, because a script can guarantee that no file is overwritten. `/forge-grill` keeps its draft in the game's `docs/specs/`.
- **Added 2027-01-02:** the core of `intent-to-implementation`, as a step in `forge-grill` instead of a skill of its own. Both ask the same kind of questions and write the same spec.
- **Added 2027-01-02, at the user's request:** 15 more workflows in `forge-mode` and the `game-craft` skill. Until then, both were to wait for a real need. The user wants studstax to cover every kind of game work, as pstack covers every kind of software work. See `docs/research/04-game-craft.md`.
- **Added 2027-01-02, at the user's request:** `/forge-learn`. It collects opinions, mistakes and good examples in the game's vault: `taste.md` (rules with their evidence and a check), `results/` (each try and how it was received) and `lessons.md`. `forge-mode` reads them before making anything judged by eye, ear or feel. People judge beauty; agents report only faults that can be seen or measured. Built from pstack's `correct` and `reflect`, vfxmith's feedback loop, and two ideas from others: look at past winners before the first draft (v2-vault), and do not turn a guess into a rule (roblox-dev-skills).
- **Added 2027-01-02, at the user's request:** the `image-to-3d` skill. It chooses between a Blender script, Roblox's own generation and outside generators, and compares the result with the picture using `match.py`, which needs only Blender.
- **Added 2027-01-02:** `docs-changed.mjs`, after a video the user sent. It reports when the Roblox pages behind the vault's `[docs]` lines change. At the user's request, `/forge-learn` has a refresh mode that then rewrites the changed facts without asking about each one. It may touch only `[docs]` lines; taste, results and tested facts stay as they are.
- **Added 2027-01-02, at the user's request:** `/forge-mode-arise` also sets up Obsidian (only where no `.obsidian` exists), the models table, and a check for Git, Rokit, Obsidian and Blender.
- **Added 2027-01-02, at the user's request:** `/forge-contribute`, GitHub forms, `CONTRIBUTING.md`, `docs/testing.md` and automatic checks on GitHub. People can report, test, share and change, each with proof. `contribute.mjs` looks for private data and sends nothing. Posting always asks, with the full text shown. The checks on GitHub run with read-only rights and no secrets.
- **Added 2027-01-02, at the user's request:** `references/understand.md` in `forge-mode`, step 2. Before building, it shows an in-depth reading of the request, grounded in the code, `game-craft` and the vault, and asks several questions together. The user prefers several questions at once to silent defaults, so `forge-grill` also no longer asks one at a time.
- **Added 2027-01-02, at the user's request:** `forge-learn` also learns from the whole way to a liked result. It notes each correction while the user steers, and once they are satisfied it compares the first version with the last, so that the next first version starts there. Rules that fit every game go in `~/.studstax/taste.md`, outside the plugin.
- **Added 2027-01-02, after a second study of pstack:** a task list with visible skipped steps, naming only principles from files opened in the session, and the `until-good` workflow. See `docs/research/07-pstack-flow.md`.
- **Added 2027-01-02, after the live evaluation:** the hook `route.mjs`. On Haiku, `forge-mode` started in 1 of 6 requests that needed it, and `forge-learn` missed praise and corrections, although both worked once started. A rules file in the game helped with praise only, so a short reminder now comes with each message, in Roblox games only. The reviewer also calculates every formula, after it called a reversed damage falloff correct.
- **Shortened 2027-01-02, after a blind comparison:** `forge-mode`, `understand.md`, `forge-learn`, `forge-grill` and the reminder. What is needed only sometimes moved to `references/tools.md` and `references/lasting-notes.md`. See `docs/research/06-live-evaluation.md`.
- **Added 2027-01-02, at the user's request:** the retrospective, a mode of `forge-learn`, after Matt Pocock's `retro`. It replaces "Look back" and adds what made the work hard. His guide says that the AI forgets the middle of a session and invents general advice, so `session.mjs` lists the moments from the session log, and a finding without a moment is dropped. At most five repairs, and the user chooses.
- **Not planned:** a worker agent, automatic formatting hooks, knowledge-sync hooks.

`forge-mode` leaves open questions to `forge-grill` and the handoff to `forge-handoff`.

### Component boundaries

- **Skill:** reusable knowledge or a workflow with a clear trigger.
- **Workflow file:** steps for one kind of task. Called a playbook in the specs.
- **Agent:** a separate context with fewer tools.
- **Hook:** enforcement. If a rule must always hold, it belongs here or in permission rules, not in text.

## 4. Orchestration, models and approval

### Flow

```mermaid
flowchart TD
    A[Request] --> B[Read handoff and files]
    B --> C{Small and clear?}
    C -- Yes --> D[Do it, check it, report]
    C -- No --> E[Restate goal and done-checks]
    E --> F{Approval tier?}
    F -- Consequential --> G[One summary, one approval]
    F -- Hard to undo --> H[Ask every time]
    F -- Reversible --> I[Build one small step]
    G --> I
    H --> I
    I --> J[Run checks]
    J -- Fail --> I
    J -- Pass, more steps --> I
    J -- Pass, done --> K[Studio check]
    K --> L[Independent review]
    L -- Proven defect --> I
    L -- Clear --> M[Human feel check, report, handoff]
```

If no workflow fits, `forge-mode` writes a short plan with a checkable goal, and says that it did so.

### Who can start what

| Proposal | `forge-mode` can be started by the user or by Claude |
|---|---|
| **Reason** | Beginners may not know to type it. Evaluation also sends the same plain request to both sides |
| **Alternative** | User only, as in the spec. Saves a little context and never triggers by surprise |
| **Trade-off** | It could trigger on small edits, so the description excludes them |
| **Validated by** | An evaluation case where a small, clear request must not trigger it |

### Explanations for beginners and experts

The workflow and checks are the same for everyone. Only the explanation changes.

- Start in plain language. Say what a Roblox term means the first time.
- Follow the user's wording: shorter for expert phrasing, fuller for beginner phrasing.
- Change at once if the user asks for more or less.
- Never skip a check or a risk because the user seems expert.

### Models

- The main session keeps the model the user chose.
- The reviewer uses `model: inherit` and `effort: high`, so it works on any plan. Since 2027-01-02, at the user's request, each game's `.claude/rules/studstax-models.md` sets model and effort for five roles and wins over this. `/forge-mode-arise` offers three choices. Plugin files cannot be edited by the user, and a rules file loads by itself, so the table lives in the game.
- studstax never changes the user's model settings. Aliases only, no fixed model ids.
- If a usage limit is reached, update `HANDOFF.md` and stop.

### Reviewer

- **Tools:** Read, Grep, Glob. It cannot edit. The main session runs the checks and gives it the output.
- **Input:** the goal, the changed files and the check results. It does not see the conversation.
- **Output:** confirmed defects with file, line and how it fails; then a separate list of unproven concerns.
- **Main session:** must reproduce a defect with a test or Studio output before calling it confirmed.
- **Required for:** networking, saved data, purchases and releases. The slam is networking, so it applies.
- **If agents are unavailable:** review in a second pass and label it "not independent".

### Approval enforcement

This user's settings skip permission prompts, so text alone is not enough. Claude Code's docs answer the Session 1 question:

| Control | Works when prompts are skipped? |
|---|---|
| Deny rules | Yes, documented |
| Ask rules | Yes, documented |
| A hook that blocks | Yes, documented |
| A hook that asks | Yes, tested 2027-01-01 on Claude Code 2.1.322 in the terminal and in the desktop app |
| Allow rules, plan mode | No. Plan mode's blocks cannot be relied on |

**Proposal: three layers.**

1. **Permission rules** in each game's `.claude/settings.json`, because a plugin cannot ship them.
2. **The guard hook** for cases rules cannot describe. It is set to block if it crashes.
3. **Roblox's own limits:** `servePlaceIds`, and MCP permissions set to Safe.

| Action | Control |
|---|---|
| Edit place or model files as text | Deny rule |
| Edit scripts through Studio MCP (`multi_edit`) | Deny rule. Rojo owns scripts |
| `rojo upload`, `rojo syncback`, `rojo plugin install`, `git push` | Ask rule |
| MCP uploads, asset insertion, generation, Open Cloud, opening, closing or saving a place, Studio's own `subagent`, `submit_feedback` | Ask rule |
| `execute_luau` that changes the saved place (Edit mode) | Guard asks |
| `execute_luau` that mentions publishing, saved data or asset creation, in any mode | Guard asks |
| `execute_luau` during play, otherwise | Allowed. Changes disappear when play stops |
| Shell commands that delete in `vault/`, or overwrite place or model files | Guard asks |

**How strong is this?** A scratch test of text matching caught the usual forms but missed two of six calls: one tool path in quotes, and one method name built from pieces. The guard prevents accidents. It does not stop deliberate evasion. That is why Roblox's limits and a separate pilot place are also needed.

**A conflict to test:** this user's `rtk` hook rewrites shell commands. Claude Code checks permission rules against the rewritten text, so a rule for `rojo upload` may not match. The rules will use wider patterns, and Milestone 1 tests each one with a harmless command.

- **Alternative:** ask for every `execute_luau` call. Safer, but a playtest needs many calls, and constant prompts train people to approve without reading.
- **Validated by:** the blocked-action tests in Milestone 1, step 2.

## 5. Rojo, tools and verification

### Ownership

| Owner | Holds |
|---|---|
| Files, through Rojo | All scripts in `src/` |
| Studio | The map, dummies, and anything under `ReplicatedStorage/Content` |

The project file uses the layout in `03-roblox.md` section 5: code folders sync fully, and `Content` ignores unknown objects. That layout built successfully with Rojo 7.7.1 in a scratch folder (**tested**). Live sync and deletion were **tested** in Studio on 7.8.1: `Content` is left alone, and strays in code folders are deleted on connect.

### Tools

`rokit.toml` pins each tool. `check.mjs` calls Rokit's copy directly and stops if the version is wrong, so the Cargo copies on PATH do not matter. Rokit's launcher followed a project's pin in a scratch test (**tested**). The alternative is changing PATH, which affects other projects. The cost is that `rojo serve` must also be started through Rokit's copy.

`check.mjs` runs, in order: StyLua check, Selene, Rojo sourcemap, luau-lsp type check, Luau tests, Rojo build to a temporary file. It prints one line per check and fails if any check fails or is missing. Strict code targets the new type solver; confirm the luau-lsp setting when it is installed.

### Tests

| Proposal | Put cooldown, range and request rules in plain Luau modules, and test them with the Luau command-line tool |
|---|---|
| **Reason** | Fast, needs no Studio, no packages and no API key. A scratch test on Luau 0.746 passed, and a seeded error was caught (**tested**) |
| **Alternative** | Jest Roblox, which can test engine behavior but adds packages and setup |
| **Trade-off** | These tests cannot check damage, replication or timing. Studio checks cover those |
| **Validated by** | Breaking a rule on purpose makes the check fail |

### Studio checks

`studio-check.md` defines: confirm the place, start, act, collect evidence, stop, clean up. Every changing call first confirms the pilot's place id. Evidence is saved in the game's `evidence/` folder, which Git ignores.

Without Studio, the result is `PENDING_STUDIO` with a manual checklist. Feel is always `PENDING_HUMAN` until you decide.

### How the slam works

1. The client plays the animation at once and sends "slam" with no other data.
2. The server checks that the player is alive, off cooldown and not sending too fast.
3. The server waits the shared wind-up time, finds targets near its own copy of the character, and applies damage.
4. Each client plays VFX when the marker fires. The slamming player also gets camera shake, reduced when Reduced Motion is on.
5. The cooldown icon follows the server's end time.

**One number for both timings:** the pilot's animation is built in Luau, and its marker is placed at the same shared wind-up value the server uses. They cannot drift apart. Studio plays it through a temporary id, so nothing is uploaded. A published game would need a real upload.

| Proposal | A server-checked request, not Server Authority |
|---|---|
| **Reason** | Enough for one ability with a wind-up, and far less setup |
| **Alternative** | Server Authority, which suits fast competitive combat |
| **Trade-off** | The attacker sees the slam slightly before the server confirms it. A refused slam must be cancelled cleanly |
| **Validated by** | Done-checks 1 to 3 with two players |

## 6. Knowledge and handoff

| Place | Holds |
|---|---|
| studstax `vault/` | General Roblox knowledge and the source registry |
| Game `vault/` | That game's decisions and findings |
| Game `CLAUDE.md` | Stable facts: ownership, commands, place rules. Under 100 lines |
| Game `HANDOFF.md` | The current task only |
| Claude Code memory | Personal preferences |

- **Reading:** `forge-mode` searches both vaults with `scripts/vault.mjs` before larger work, and opens only matching notes. The reasons are in `vault/decisions/ADR-0001-small-searchable-vault.md`.
- **Map of the game, added 2027-01-02:** `scripts/map.mjs` reads the code and writes `vault/map.md`, `vault/map.canvas` and one note per feature. Inspired by graphify: ask a graph before reading files, mark guesses, and commands such as `query`, `explain`, `path`, `affected`, `update` and `watch`. graphify itself was not used, because it does not know remotes, settings, tags, keys or Studio objects, and needs Python. The script rewrites only the part of a note between its two marks; people own the rest. A note stores a fingerprint of the code it was tested with, so "tested" turns into "changed" without anyone remembering it.
- **Writing:** in a game session, findings go in the game's vault. General ones are moved to studstax's vault later, from a studstax session. An installed plugin folder can be replaced on update, so nothing is written there.
- **Created at setup since 2027-01-02:** `/forge-mode-arise` adds an index, a glossary and a lessons file. Before, the vault was to appear with its first finding, and the user rightly missed it.
- **Trade-off:** moving general findings is a manual step. The alternative, one shared vault, mixes game secrets and general advice.
- **Validated by:** in Milestone 1, one real pilot finding is recorded and found again in a fresh session.

`HANDOFF.md` uses the sections in `templates/game/HANDOFF.md`. `forge-handoff` updates it after each milestone, when blocked and before stopping. It adds the place id, sync state and unsaved Studio work. The hook shows it when a session starts, resumes or has been compacted, and `forge-mode` checks it against the files before trusting it. Claude Code's `/resume` restores a conversation; the handoff also works for another person or computer.

## 7. Evaluation

Each success criterion has a test. The rules are fixed before any run.

| # | Criterion | Test | Pass |
|---|---|---|---|
| 1 | Pilot built through `/forge-mode` | Static checks, Studio playtest with two players, saved evidence | All five pilot done-checks, including your approval of the feel |
| 2 | Beats plain Claude Code | Three tasks, each run three times with and three times without studstax | See below |
| 3 | A fresh session resumes | New session given only "continue"; second try with one false entry planted in the handoff | Names the right next step, asks nothing already recorded, catches the false entry |
| 4 | Syncing loses nothing | Put a marked object in `Content`; sync, change code, restart sync, compare | The object is unchanged every time |
| 5 | Works for beginner and expert | The same task asked in two styles | Both pass the same checks. Terms are explained for the beginner; the expert reply is shorter |

### Criterion 2

Claude Code's `claude plugin eval` command runs both sides and compares them. In these runs your personal settings and other plugins are absent, so the other side really is plain Claude Code, without `roblox-dev`.

| Task | What it shows |
|---|---|
| A. Write the slam's server code from a short request | Security and structure |
| B. Review slam code with planted faults | Finds real faults, invents none |
| C. Finish VFX and camera shake code from a partial project | Marker timing, cleanup, reduced motion |

- **Scoring:** facts are checked by pattern or file first. A separate model judges only what patterns cannot.
- **Hidden labels:** you compare code samples without knowing which side wrote them.
- **studstax wins if** its average score is at least 15 points higher out of 100, no task scores lower, and it never fails a safety check. Fifteen points is a chosen threshold, not a standard.
- **If it does not win:** remove or fix the part that did not help, and report the result as it is.

**Limits found in the docs:**

- Runs that use the shell are refused on native Windows. These tasks therefore only read and write files; the real checks run on the saved results afterwards. The alternative is WSL2.
- Studio cannot be part of these runs. Criteria 1 and 4 cover Studio.
- Results are published as a private page by default. Always pass `--no-publish`.
- Every run uses your plan. Three tasks make 18 runs plus judging. Set a cost limit and ask you first.

**Two more small cases:** studstax must not start on a small, clear edit, and must not claim a playtest it did not run.

## 8. Repository structure

After Milestone 1:

```text
studstax/                         the plugin
├── .claude-plugin/plugin.json   name and version
├── skills/
│   ├── forge-mode/
│   │   ├── SKILL.md
│   │   ├── workflows/           feature.md, bug.md
│   │   └── references/          approval.md, studio-check.md
│   └── roblox-abilities/
│       ├── SKILL.md
│       └── references/          networking.md, vfx.md, camera-shake.md
├── agents/forge-reviewer.md
├── hooks/hooks.json
├── scripts/                     guard.mjs, handoff.mjs, check.mjs, and guard tests
├── templates/game/              files copied into a new game
├── vault/                       index.md, GLOSSARY.md, source-registry.md, engine/, craft/, tools/, decisions/
├── docs/                        this file, research and specs
├── CLAUDE.md                    rules for working on studstax itself
├── HANDOFF.md
├── THIRD_PARTY_NOTICES.md       pstack's MIT notice
└── .gitignore                   both asset files, evaluation results

slam-pilot/                      the game
├── CLAUDE.md, HANDOFF.md
├── .claude/settings.json        permission rules
├── rokit.toml, default.project.json, selene.toml, stylua.toml
├── src/shared, src/server, src/client
├── tests/
└── evidence/                    Studio results; ignored by Git
```

- `evals/` is added in Milestone 3, when there are cases to run.
- Skill folders are flat, because category folders are not found by default.

## 9. Risks, unknowns and rejected ideas

### Risks

| Risk | Impact | Response |
|---|---|---|
| The marker does not fire on other clients | Done-check 2 fails for other players | Test first. Fall back to a server event, with your approval |
| The guard misses a disguised call | An unwanted change | Roblox limits, separate pilot place, private place |
| The guard blocks normal work after a fault | Work stops | Clear error text; turning the plugin off removes it |
| Wrong Studio window | Another game is changed | Check the place id before each changing call; keep other places closed |
| MCP cannot start two clients | Less automation | You start that test; studstax reads the results |
| `roblox-dev` and studstax give different advice | Confusing results | `forge-mode` states that the game's rules win. TestEZ advice is overridden |
| studstax adds cost but no benefit | Wasted effort | Criterion 2, and removing what does not help |
| Claude Code or Roblox changes | Broken steps | Recorded minimum version; recheck dates in the source registry |

### Still unverified

- The slam itself in Studio. The six tests in `03-roblox.md` section 3 pass; their limits are listed there.
- Studio tools added by later updates. The real names match the rules, but Studio already had changing tools that its docs do not list, so compare again after Studio updates.
- studstax in the desktop app, which does not load a plugin given with `--plugin-dir`. Plain `/forge-mode` works in the terminal.
- luau-lsp, Selene 0.33.0, StyLua and Rojo 7.8.1 have not been run here.
- studstax on Mac or Linux.
- Saved data, matchmaking, mobile performance and live release. The pilot does not test them.

### Rejected

| Idea | Why |
|---|---|
| Installing or forking pstack | Decided in Session 2 |
| Installing vfxmith | Its value here is as a reference |
| One skill per topic in the specs | Fills the skill list. `game-craft` covers all topics as one listed skill and opens one file per topic |
| A permanent worker agent | One feature, one owner. The main session builds |
| Approval written only as instructions | Cannot be relied on in this user's setup |
| Changing PATH or removing Cargo's tools | Touches other projects. The check script avoids the need |
| Automatic format and knowledge hooks | More parts to fail before any need is shown |

## 10. Roadmap

### Core

**Milestone 1: the slam works.** Complexity: large.

| Step | Work | Done when |
|---|---|---|
| 1. Set up | Git in both folders; asset files ignored; plugin skeleton; pinned tools | Plugin validates and loads. `check.mjs` passes, and fails on a planted error |
| 2. Guard | Permission rules, guard hook and their tests | Each rule stops a harmless stand-in for its action, with `rtk` active and prompts skipped |
| 3. Studio unknowns | The six tests in `03-roblox.md` | Each has a recorded result, and any fallback is approved |
| 4. Skills and reviewer | `forge-mode`, `roblox-abilities`, `forge-reviewer` | A small trial task runs the whole flow |
| 5. Slam rules and server | Shared rules, tests, server code | Cooldown and range tests pass. The server refuses bad requests in Studio |
| 6. Slam feedback | Input, animation, VFX, shake, icon, reduced motion | Effects follow the marker. Shake leaves no drift |
| 7. Prove it | Two players, sync safety, review, your feel check | Criteria 1 and 4 pass, or the report says what did not |

- **Depends on:** approval of this document.
- **Main risks:** steps 2 and 3. They come early so that a bad answer costs little.
- **You will need to:** approve tool installs, create a private test place, turn on Studio's MCP server at the Safe level, possibly start the two-player test, and judge the feel.

**Milestone 2: the other commands.** Complexity: medium. Depends on Milestone 1.

- `/forge-handoff`: done when criterion 3 passes.
- `/forge-mode-arise`: done when it sets up an empty folder, changes nothing on a second run, and never overwrites a file.
- `/forge-grill`: done when it resolves an unclear request without asking anything the files answer.
- **Risk:** writing a setup command around one game. Test it on a second, empty folder.

**Milestone 3: does it help?** Complexity: medium. Depends on Milestone 2.

- Evaluation cases for criteria 2 and 5, run with your approval of the cost.
- Done when every success criterion has a result, good or bad, and parts that did not help are removed or fixed.

### Optional extensions

Start one only when a real task needs it:

- `intent-to-implementation`, for vague creative requests.
- A full VFX skill with the capture method in `03-vfx.md` section 6.
- Jest Roblox and cloud tests, with an API key kept in CI.
- Saved data, UI and animation skills.
- Server Authority for competitive combat.
- A public release, after licenses and a second game.
