# Cut the rostack prompt, then ground it

The prompt's ideas are sound, but it is not ready to run: it mixes a research task, a product spec and runtime rules for a system that does not exist yet, and it omits what Claude needs to finish any of them. **The biggest gaps are a pilot feature, a definition of success, a budget, output paths and a first working slice.** The biggest defects are conflicting approval rules, three competing start sequences and a Milestone 0 that asks for roughly 1,190 separate fields. Two technical errors would break things outright: the skill path on line 916 is not discovered by Claude Code, and the "Rojo status" command on line 1537 does not exist. One omission changes the design: Roblox Studio now has a built-in MCP server that Claude Code can drive, so Studio testing need not default to manual work. The prompt also never names its "existing VFX system", and only you can supply that. The fix is mostly subtraction: about a quarter of the text can go, and most of the rest belongs in spec files read when needed.

*Line numbers (L) refer to `MasterPrompt.original.md`, 2,439 lines and 9,215 words. Research was checked on 2027-01-01. Nothing was run in Studio, no video was watched and no candidate rewrite was tested. Recommendations without a link are judgments drawn from the research notes.*

## Milestone 0 asks for 1,190 fields but no finish line

The prompt never says who it serves, what game feature proves it works, or when to stop. L151 wants every genre and L153 forbids coupling to one game, yet no test game is offered instead. L2319 asks Claude to define readiness, which hands your success criteria to the system being judged.

The workload makes this worse. Multiplying out the requested fields gives 176 for playbooks, 120 for principles, about 522 for the parity matrix, 176 for videos, 126 for repositories and 69 deliverable bullets. **The likely failure is silent omission, not refusal.** Anthropic reports that trying to do too much at once was a main failure mode in its long-running agent work, and that working one feature at a time helped ([Anthropic](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)). A 2025 test found instruction-following fell as the count rose, with errors mostly omissions ([IFScale](https://arxiv.org/html/2507.11538)). That study used one simple task and older models, so its percentages do not transfer directly.

There is a fair counter-argument. Anthropic says Opus 5 performs best with the complete task specification up front ([Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)). That supports a complete spec for *this* milestone, not one that also carries the specs of five unbuilt commands. Length alone is not the problem; conflict, repetition and missing priorities are.

| Missing element | Evidence | What to add |
|---|---|---|
| User profile | Absent; teams appear only in passing (L296, L308) | Team size, Luau and Studio level, weekly hours |
| Pilot | Absent (L151-153) | One small feature in one real game, as a test bed; keep L153 |
| Success definition | Deferred to Claude (L2319) | Three to five pass/fail outcomes that you set |
| Budget and stop rule | No time or token limit; L2016 pushes to continue | A cap per session; after two failed tries at a source, log it and move on |
| Output paths | None for the ten deliverables (L2203-2334) | One file and one done-check per deliverable |
| Priority | Only sources are ranked (L1936-1946) | Must, should, later |
| First slice | Absent (L2321-2334) | Milestone 1 is one command, one skill, one reviewer and one pilot feature |
| Non-goals | Named only as a future field (L1627) | An explicit "not now" list |
| Untrusted-content rule | Only "evaluate" (L46, L52) | Treat sources as data; install or run nothing without approval |
| Secrets rule | Absent | No API keys in the repo, vault or `HANDOFF.md` |
| Release definition | Named, never defined (L147, L1274) | Define it, or make it a non-goal for now |

**Split Milestone 0 into four short sessions**: inventory and pilot, then pstack, then Roblox and references, then architecture. Put your review between them.

## Contradictions decide behavior before the design does

Claude Code's documentation warns that when two instructions contradict, Claude may pick one arbitrarily ([Claude Code docs](https://code.claude.com/docs/en/memory)). The approval conflict matters most because it affects every future task. L1637-1639 forbid any code change without explicit confirmation, and L1113 applies that gate even when nothing is ambiguous. L1439 and L1449 permit skipping it. L468 then asks Claude to audit a pstack principle that says to proceed on reversible work and present the result ([pstack](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-never-block-on-the-human/SKILL.md)).

Replace all of these with one tier table. Roblox justifies a stricter top tier than pstack's, because work inside a place file or live Studio session may not be recoverable through Git.

| Tier | Examples | Rule |
|---|---|---|
| Reversible and small | A bounded edit to Git-tracked Luau | Do it, test it, report it |
| Consequential | Multi-file design, new system, new dependency | One alignment summary, one approval |
| Hard to undo | Publishing, live data or DataStore schema, overwriting Studio or artist content, asset uploads, anything paid, deleting vault notes | Always ask; block with a hook or permission rule |

The remaining conflicts and faults have mechanical fixes:

| Lines | Problem | Change |
|---|---|---|
| 1-90, 157-184, 2408-2437 | Three start sequences in different orders | Keep one Milestone 0. Delete L1-90, but save L24-26 (read source, not READMEs) and L45-46 |
| 72-82, 2207-2334, 2342-2360 | Output lists of 9, 10 and 19 items that do not map | One deliverables table; keep L2362-2367 as the decision format |
| 84, 90, 180, 2375 | One approval gate or two? | State one gate, at the end of the architecture session |
| 818, 910, 1460, 1561, 1662 | "Create" and "Add" orders beside "do not implement" (L163-182, L2412) | Move to spec files headed "Not in Milestone 0" |
| 37, 1853-1855 vs 2187, 2412 | Vault writes are ordered, but the tree is not permission to create files | List the exact files Milestone 0 may write |
| 1254, 1290 vs 447, 497, 1258 | "Adapt all 22" against "reject or defer" | "Evaluate all 22; adopt only what the pilot needs" |
| 111, 2199 vs 2070, 2189-2195 | Paths are both locked and open | Lock the `/forge-` command names only. L111 calls the commands "existing", but none are in this folder |
| 190, 303 vs 2290 | Partially Managed is both decided and to be decided | Mark it decided; ask only for configuration |
| 1066-1090, 980-989 vs 1028, 1130-1133 | Eight mandatory sections against "do not inflate" | Short form by default; full form for consequential work |
| 918-929 vs 931, 1439 | Triggers on phrases, yet not on routine work | Trigger on missing acceptance criteria |
| 1100, 1115, 1594 vs 1598, 1614 | Full expanded prompt before the first question | Inspect, ask, then write the spec to a file |
| 908 and 1141; 1596 and 1609; 1413-1415; 1903 | Two section 9s; two 15.4s and no 15.3; steps 8, 10, 10; an orphan 18.1.2 | Renumber |
| 1-2, 91, 93, 129 | Two document titles and mixed heading levels | One title, sections one level below |
| 1527 vs 2070 | Layout is "established" and also "proposed" | Call it proposed |
| 2079, 2092 | `FORGE.md` and `/forge-help` are never defined | Remove, or define |

The interview order in the table follows Anthropic's own advice: Claude interviews you, writes a spec file, and a fresh session builds from it ([best practices](https://code.claude.com/docs/en/best-practices)). A saved file also survives context compaction, which answers given in chat may not.

## Several planned parts would never load

**A skill at `.claude/skills/core/intent-to-implementation/SKILL.md` (L916) will not be found.** The documented path is one folder deep ([skills docs](https://code.claude.com/docs/en/skills#where-skills-live)), a Claude Code collaborator confirmed deeper folders are unsupported ([issue 18192](https://github.com/anthropics/claude-code/issues/18192#issuecomment-3985938918)), and a local test on version 2.1.322 agreed. That skill is the entry to the main workflow, so the failure would be quiet and early. All nine category folders at L2094-2103 share the fault.

The top-level `playbooks/`, `principles/`, `config/` and `schemas/` folders (L2111-2137) are also inert unless something points to them. pstack itself keeps playbooks as files inside its orchestrator skill and opens one only when it matches ([pstack](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/SKILL.md)).

| Lines | Change |
|---|---|
| 916, 2094-2103 | Use `.claude/skills/<name>/SKILL.md`, or a plugin whose manifest lists the category folders. Prefer one skill per domain with `references/` files |
| 2087-2092 | Make the five commands skills. Files in `commands/` still work, but [skills are recommended](https://code.claude.com/docs/en/skills) and keep the same names |
| 1094-1096, 1412-1413 | State who may invoke each skill. Grill, intent and handoff must stay model-invocable, or `/forge-mode` cannot start them. Make `/forge-mode-arise` user-only |
| 2111-2124, 1415 | Put playbooks inside the `forge-mode` skill with an index. Put path-specific principles in [`.claude/rules/`](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/), which the prompt never mentions |
| 1149-1235 | Drop the 74-topic list. Skill listings are [capped at 1% of context](https://code.claude.com/docs/en/skills#skill-descriptions-are-cut-short), so about 100 entries would likely lose descriptions on a 200K model (estimate) |
| 201, 2109 | Give hooks jobs: protect place files, lint Luau, block vault deletion, load the handoff at session start. [CLAUDE.md is context, not enforcement](https://code.claude.com/docs/en/memory) |
| 1318 | Specify `tools: Read, Grep, Glob`. [Bash lets a "read-only" agent change files](https://code.claude.com/docs/en/sub-agents#restrict-which-tools-a-subagent-can-use), and [`memory` adds Write and Edit](https://code.claude.com/docs/en/sub-agents#enable-persistent-memory) |
| 1368-1392, 2127 | Replace `config/models/` with `model` and `effort` in agent files plus [`fallbackModel`](https://code.claude.com/docs/en/model-config#fallback-model-chains). Fallback does not cover rate limits; save the handoff and stop |
| 1660-1735 | Say what each memory owns: `CLAUDE.md` stable facts, `HANDOFF.md` current task, vault verified knowledge, auto memory personal preferences |
| 1963-2010, 2144-2148 | Name [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals), which compares runs with and without the plugin. Require that baseline, three runs and a cost limit |
| New | Set size limits: `CLAUDE.md` under [200 lines](https://code.claude.com/docs/en/memory#write-effective-instructions), `SKILL.md` under [500 lines](https://code.claude.com/docs/en/skills#add-supporting-files) |
| New | Record a minimum Claude Code version. This machine has 2.1.322; the docs advise [2.1.354 or later](https://code.claude.com/docs/en/model-config#model-aliases) for the current Opus and Sonnet |

**The prompt should also force a packaging decision.** Its tree (L2072-2185) combines framework and game in one repository, so each new game means a copy whose fixes never flow back. Claude Code's documented trigger for a plugin is a second repository needing the same setup ([features overview](https://code.claude.com/docs/en/features-overview#build-your-setup-over-time)). I recommend a rostack plugin, with `/forge-mode-arise` writing each game's `CLAUDE.md`, rules, handoff and Rojo files. The vault then needs the same split: reusable Roblox knowledge with the framework, game decisions with the game.

### pstack is verified and already installable

The inventory at L366-380 no longer needs "approximately". At commit `6806285`, pstack has **60 skill directories (36 functional, 24 principles), 22 playbooks and 2 agents**, and every name at L416-476 matches ([pstack tree](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack)). One research note reported 63 skill files instead. I recounted: the extra three sit in the Benny Slack automation pack, so both counts are right.

The prompt also treats Claude Code support as something to invent. pstack already installs there as a plugin ([README](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/README.md)), from a generated folder outside the URL at L338. Section 5 should compare installing it with a thin Roblox layer, forking it, and re-deriving it. **Trying the install on the pilot first is the cheapest way to learn what Roblox work needs.** That install is untested here, including on Windows. It would not conflict with L113 as long as `/forge-mode` stays your entry point.

| Lines | Change |
|---|---|
| 338, 366-380 | Pin the full SHA `6806285baa693aa11896f68bdb1b9d12d54ff779`; replace estimates with verified counts. There are no tags or releases to pin |
| 344-364 | Add `harness/pstack/`, `.claude-plugin/marketplace.json` and the tree generator script to scope |
| 412-484 | Replace the 14-field audits with one line per component; deep-read only the five to eight the pilot needs. Name the functional skills, which the prompt omits |
| 492-499 | Add "Source path @ SHA" and "License / copied or adapted" columns. pstack is [MIT](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/LICENSE), so copied text must keep its notice |
| 1332 | Adopt [`interrogate`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/interrogate/SKILL.md)'s standard: a finding counts only with a command and its output |
| 1772-1784 | Turn repeated mistakes into types, lint or tests first; write a note only when those cannot hold the lesson |
| 2000-2010 | Add a [project verification skill](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/create-verification-skill/SKILL.md) that launches the game, drives it, captures evidence and cleans up |

## Studio testing can now be driven by Claude

L2038-2045 treat Studio as something a person checks later. That is out of date. **Studio's built-in MCP server supports Claude Code and can run Luau, start playtests, read the console, send input and capture screenshots or video** ([Roblox docs](https://create.roblox.com/docs/studio/mcp)). The prompt mentions MCP only generically (L19, L63). Roblox also publishes an official [agent plugin](https://github.com/Roblox/roblox-studio-agent-plugin) that connects Claude Code to that server.

The limits matter as much. Roblox's playtest agent can report false passes and lacks real-time reflexes ([DevForum](https://devforum.roblox.com/t/studio-beta-studio-assistant-mcp-playtest-agent/4566767)). MCP clients can also modify any place you can open in Studio, not just the current one ([Roblox docs](https://create.roblox.com/docs/studio/mcp)). The prompt therefore needs a verification ladder: static checks, cloud-run tests, agent playtest with evidence, then human review. `PENDING_STUDIO` becomes the fallback when Studio is unavailable, and a new `PENDING_HUMAN` covers feel, visual quality and real devices.

| Lines | Change |
|---|---|
| 1537 | **Wrong.** Rojo has [no `status` command](https://github.com/rojo-rbx/rojo/blob/master/src/cli/mod.rs). Use `rojo --version`, `rojo sourcemap`, `rojo build`, then an MCP read-back from Studio |
| 1541-1545, 2038-2045, 2396-2402 | Use the ladder above; add "cloud tests passed" and "agent playtested" to the status list |
| 230-232 | Add: never edit Rojo-managed scripts through MCP, because the next sync overwrites them |
| 296, 1498 | `$ignoreUnknownInstances` [defaults to `false` on any node with `$path`](https://rojo.space/docs/v7/project-format/), otherwise `true`. Use `false` for code folders and `true` for a [separate `Content` folder](https://create.roblox.com/docs/projects/rojo/partially-managed). The flag appears not to cascade into deeper synced folders (read from source, untested) |
| 295, 1497 | List only development places; put production in [`blockedPlaceIds`](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md) |
| 314 | Name `rojo syncback` and warn that it [can delete or rewrite repository files](https://create.roblox.com/docs/projects/rojo/syncback) |
| 218-226, 1470-1478 | Keep Rojo, but have setup detect [Studio Script Sync](https://create.roblox.com/docs/scripting/sync), which would be a second writer. Also recognize `.rbxm`, `.rbxmx` and the new [`.rbx` archives](https://devforum.roblox.com/t/introducing-roblox-archives-rbx/5027517); Rojo's support for `.rbx` is unverified |
| 274-281, 2298 | Name StyLua, Selene, [`luau-lsp analyze`](https://github.com/JohnnyMorganz/luau-lsp) and [Jest Roblox](https://github.com/Roblox/jest-roblox). Exclude [TestEZ, which is archived](https://github.com/Roblox/testez). Run them in CI |
| 594 | Evaluate built-in [Server Authority](https://create.roblox.com/docs/projects/server-authority) first; custom prediction is the fallback and needs a recorded decision |
| 696 | Name the [Input Action System](https://create.roblox.com/docs/input/input-action-system), which Server Authority requires |
| 712 | State which [type solver](https://devforum.roblox.com/t/4084991) strict code targets; strict users must opt in to the new one |
| 704, 735 | Name [StudioTestService](https://devforum.roblox.com/t/new-studio-testing-apis-and-assistant-improvements/4657854), which simulates up to eight clients |
| 687 | DataStore retries must be idempotent, because a [failed write may still have happened](https://create.roblox.com/docs/cloud-services/data-stores/error-codes-and-limits) |
| 147, 1274 | Define release: separate development and production games, keys as CI secrets, [audience eligibility](https://create.roblox.com/docs/production/publishing/kids-and-select), [paid random item rules](https://create.roblox.com/docs/production/monetization/paid-random-items) and rollback |
| 1792-1802 | Add `verified_on` and a release-stage field to engine notes, since features moved monthly in 2026 |

The seven VFX craft principles (L816-904) are among the prompt's best content and should be kept with small corrections. Marker timing (L826) is right; add a naming contract and a fallback if an animation fails to load. Camera shake (L855-857) should be rotation-first, not rotation-only, and applied to a fresh base position each frame, since subtracting an old offset misfires if the camera script already overwrote it. That point is engineering judgment and needs a Studio test. Linear motion (L863) is correct for projectiles and looping spins. The durations at L896-902 have no source found, so label them "house defaults, unsourced" and give enemy telegraphs a longer range than player actions. L884 should name [`ReducedMotionEnabled`](https://create.roblox.com/docs/production/publishing/accessibility) and add a separate in-game flash setting.

## The references need names, rights and honest labels

**The prompt relies on an "existing VFX system" (L234-252, L742-764) without a name, path or link.** Nothing in the rostack folder fits the description. The research notes disagree: one suggests the linked `v2-vault` repository and another suggests `roblox-vfxmith`, and neither is confirmed. Only you can name it. Until then, Milestone 0 should say "no existing system identified", skip Deliverable 3 (L2233-2242), and never search other projects for it. Otherwise Claude could audit a stranger's repository as yours.

All nine linked repositories are live, but their rights differ. [AntB08/Roblox](https://github.com/AntB08/Roblox/tree/claude/roblox-knowledge-base) and [Willikk/Roblox](https://github.com/Willikk/Roblox) have no root license, so learn from them and copy nothing. [v2-vault](https://github.com/lihfolk-cy/v2-vault/blob/main/LICENSE.md) requires attribution and excludes its asset pack; [roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith/blob/main/LICENSE) excludes its effects pack. [Effekseer](https://github.com/kanaworksai-hue/effekseer-vfx-skill) targets Godot and Unity, so only its method transfers.

Trust is a separate issue. vfxmith's own security notes say its first effects pack contained remote backdoors, and that scripts in the current pack are emptied ([SECURITY.md](https://github.com/Frxctured/roblox-vfxmith/blob/main/SECURITY.md)). v2-vault installs a hook that runs PowerShell with the execution policy bypassed after each edit ([hooks.json](https://github.com/lihfolk-cy/v2-vault/blob/main/hooks/hooks.json)). Neither finding proves current harm, and no full audit was done. Both justify the rule against installing references without approval.

The video section is mislabeled. All 16 videos are live, but **only 7 are clearly Roblox VFX**, judged from titles and one description. The rest cover modeling, animation, combat, movement and similar topics. Twelve have English auto-captions; [number 2](https://www.youtube.com/watch?v=V-zNBHnx1kY), [number 3](https://www.youtube.com/watch?v=2fwT64lFtao), [number 11](https://www.youtube.com/watch?v=vw2VJnY1ZZY) and [number 16](https://www.youtube.com/watch?v=fShAmliAlWg) do not. Transcripts suit the long tutorials (6-9, 13, 15). The short showcases need frames or timestamps from you.

| Lines | Change |
|---|---|
| 236, 244, 746 | Name the VFX system's path and role, or state that none was identified |
| New, near 1903 | List `particle and model kit.rbxm` and `ui_skill.zip`, which the prompt omits. Mark both local-only: their own notes leave redistribution rights unclear |
| 1849, 1903, 1915-1919 | Rename to "Supplied references"; separate videos, repositories and local files; move the channel link to videos |
| 1904-1911 | Remove `?utm_source=chatgpt.com`; link repository roots; keep the branch for AntB08 |
| 1859-1870, 1926, 2035 | Add `topic` and a `transcript_only` status |
| 1835, 2244-2250, 2348 | Extend the registry and Deliverable 4 to repositories and files, with license, commit, date checked, topic and trust notes |
| Inventory step, 2418-2427 | Audit installed Claude Code plugins too. The installed `roblox-dev` plugin overlaps L1165-1203, L1314-1330 and L1458; its quality was not compared |

## What to delete, move and keep

About **593 lines (24%)** can go without losing a unique rule, provided the exceptions noted are saved. Repetition drives this: the no-fabrication rule appears about 19 times and "do not build yet" about 10.

| Destination | Source lines |
|---|---|
| Kickoff prompt (under about 60 lines): goal, profile, pilot, success, inputs, outputs, budget, stop rule | New, merging 157-184, 2203-2334, 2408-2437 |
| `CLAUDE.md`: locked tools, server authority, evidence rule, approval tiers, status ladder | 190-232, 728-738, 2396-2402 |
| `docs/specs/pstack-audit.md` and `rojo.md` | 334-509; 289-330 with 1482-1511 |
| `docs/specs/vfx.md` | 795-904 |
| `docs/specs/intent-skill.md`, cut to about a third | 908-1137 |
| `docs/specs/commands.md`, `vault.md`, `evals.md` | 1396-1735; 1739-1845; 1963-2010 |
| `references/sources.md` | 1884-1919 |
| Delete: topic lists, recaps, duplicate fallbacks | 521-646 and 1149-1235 (keep names); 676-704 and 768-793 (after adding the named APIs above); 1125-1137; 1430-1437; 1581-1594 (keep 1585); 1921-1928 and 2020-2051 (one fallback table, with the new ladder) |

If you want one file, keep this order inside it: kickoff first, standing rules second, later specs in an appendix headed "Not in Milestone 0". Splitting is better, because appendix text still loads every time.

### Where the evidence stays split

| Question | Positions | Recommendation |
|---|---|---|
| Should the reviewer run commands? | pstack gives reviewers worktrees to prove findings; Claude Code guidance favors no Bash | Read-only reviewer; the main session runs tests and passes on the output |
| Review every task (L1421)? | pstack's shipping flow requires an independent verdict; [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5) says blanket subagent-verification instructions cause over-checking | Require it for networking, saved data, purchases and releases |
| A hook on all edits until approval? | One note proposes it; the tier approach would exempt small edits | Hook only the hard-to-undo tier |
| Can Rojo sync MeshParts? | [Rojo's changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md) says it should; [Roblox's guide](https://create.roblox.com/docs/projects/rojo/partially-managed) says no | Keep meshes Studio-managed until tested on the pinned version |

## Conclusion

The rewrite should turn rostack from a system designed in advance into one that earns each part. The pilot is the key: with it, every skill, playbook and hook has a test of whether it belongs, and "better than plain Claude Code on three pilot tasks" becomes a result you can check. Without it, a shorter prompt would still produce a large design nobody has used.

Five facts must come from you, and the rewrite should leave visible placeholders for them: your profile and team size, the pilot feature, the session budget, the VFX system's name or absence, and whether Claude may connect to Studio. Everything else here can be drafted now. Treat the first kickoff as a trial, and add a rule only when a run shows it is needed.
