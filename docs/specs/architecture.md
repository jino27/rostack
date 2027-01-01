# Architecture inputs (Session 4)

Facts about Claude Code were checked on 2027-01-01. Discovery was tested locally on version 2.1.322. Recheck against https://code.claude.com/docs and record the minimum version rostack needs.

## Decide packaging first

| Option | Benefit | Cost |
|---|---|---|
| Plugin plus a small per-game scaffold (recommended) | One framework serves many games, and fixes reach all of them | Needs a plugin manifest and a split vault |
| One combined repository | Simple for a single game | Each new game is a copy that drifts |

With a plugin, `/forge-mode-arise` writes each game's `CLAUDE.md`, rules, handoff and Rojo files.

## How Claude Code loads things

| Part | Rule |
|---|---|
| Skills | Must be at `.claude/skills/<name>/SKILL.md`. Category folders such as `.claude/skills/core/<name>/` are **not** found. A plugin can use category folders if its manifest lists them |
| Commands | Skills are preferred over `.claude/commands/` and keep the same slash names |
| Playbooks | Not a Claude Code feature. Keep them as files inside the `forge-mode` skill with an index, and open one when it matches |
| Principles | Put path-specific rules in `.claude/rules/`. Have skills reference the rest |
| Other top-level folders (`config/`, `schemas/`) | Nothing loads them. Create one only if something reads it |
| `CLAUDE.md` | Context, not enforcement. Keep it under 200 lines |
| `SKILL.md` | Keep it under 500 lines. Move detail into `references/` |
| Skill descriptions | They share a small part of the context, so prefer a few domain skills over many narrow ones |
| Models | Set `model` and `effort` in each agent file, plus `fallbackModel` for outages. Use aliases, not fixed IDs. Fallback does not cover rate limits; save the handoff and stop |

Also decide how rostack uses plan mode, `/resume`, compaction and auto memory instead of duplicating them.

## Component boundaries

- **Skill:** reusable expertise. One clear purpose, triggers, inputs, outputs, validation and limits.
- **Playbook:** a repeatable workflow. When to use it, context needed, stages, skills, verification, deliverables and recovery.
- **Principle:** a cross-cutting rule for making decisions.
- **Agent:** a separate context with a role, tools and permissions.
- **Orchestrator:** `/forge-mode`, which picks and coordinates the rest.

Keep each fact in one place. Do not build one giant prompt, or overlapping agents.

## Agents

- **Forge Worker** runs one scoped task. It receives the goal, context, files, constraints, relevant skills, expected output and checks. It makes no unrelated changes.
- **Forge Reviewer** is read-only: `tools: Read, Grep, Glob`. Giving it Bash or `memory` restores write access. The main session runs the tests and passes it the output. It checks requirements, architecture, Luau and API use, networking, performance, regressions and evidence. It separates confirmed defects from concerns.
- **Specialists** (networking, UI, VFX, animation, research, QA, toolchain and others) are skills or temporary instructions by default, not permanent agents.

If subagents are unavailable, do the work and the review as two separate passes, and say they were sequential.

## Hooks

Hooks enforce; instructions only ask. Designs below are untested proposals.

- Block or ask before any hard-to-undo action.
- Protect place and model files from edits.
- Block deletion in `vault/`.
- Format and lint Luau after edits.
- Load `HANDOFF.md` at session start.

A `PreCompact` hook cannot make Claude write a good handoff, so update it during the work.

## Skill domains

Design boundaries for all of these, but build only what the pilot needs. Check the installed `roblox-dev` plugin and the references first, and reuse before writing.

| Domain | Covers |
|---|---|
| Core | Intent, alignment, planning, review, reflection |
| Roblox engineering | Architecture, Luau, types, input, camera, UI, saved data, assets, Rojo, profiling |
| Gameplay | Combat, abilities, movement, inventory, progression, NPCs, state machines, matchmaking, quests, interaction, physics, game feel |
| Networking | Authority, remotes, validation, replication, ownership, latency, security, multiplayer tests |
| Creative | VFX, textures, meshes, animation, modeling, lighting, environment, art direction, optimization |
| Research and quality | Docs research, reference analysis, testing, debugging, performance, visual comparison, regressions |
| Knowledge | Research capture, decisions, patterns, vault upkeep, skill authoring |

Possible Roblox playbooks: multiplayer feature, replication investigation, remote security review, character controller, ability system, VFX, animation, UI, asset integration, Rojo setup, Studio testing, profiling, release.

## Repository structure

Propose the smallest structure Milestone 1 needs. Every folder must have a purpose and something that loads or uses it. Likely starting points:

```text
rostack/
├── CLAUDE.md
├── HANDOFF.md
├── .claude/            (or the plugin layout)
│   ├── settings.json
│   ├── skills/<name>/SKILL.md
│   ├── agents/
│   ├── rules/
│   └── hooks/
├── vault/
├── docs/
└── evaluations/
```

Game files (`default.project.json`, `rokit.toml`, `src/`, `tests/`) belong here only if the combined repository option is chosen.
