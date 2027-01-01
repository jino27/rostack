# Session 1: Inventory and pilot

Checked 2027-01-01. Status: **complete, waiting for the user's review**.

Labels: **Observed** was read or run here. **Inferred** is a conclusion. `UNVERIFIED` was not checked.

## 1. Project facts

The user answered these on 2027-01-01. Where they differ from `MasterPrompt.md`, these answers win.

| Field | Value |
|---|---|
| Who uses this | Anyone: "Make it Universal suitable for all". No weekly hours were given |
| Pilot | Ground slam in a new, empty test place. Limits and done-checks are in `MasterPrompt.md` section 1, except the texture source (see below) |
| Time or token budget per session | Stop when the done-checks pass. Study every supplied video, using a cheaper model or a script to keep the cost down |
| Existing VFX system | `roblox-vfxmith`, https://github.com/Frxctured/roblox-vfxmith. Audit it in Session 3 |
| Studio MCP access | Pilot test place only. Ask before publishing, uploading or touching live data. No connection during Milestone 0 |
| Purpose of the two asset files | Reference only |

### What the answers change

- **Universal use.** rostack must suit beginners and experts, solo or in a team. Proposal for Session 4: one workflow whose explanations adjust to the user, not separate modes. Breadth of users does not widen the pilot.
- **Pilot textures.** "Reference only" replaces the prompt's plan to use the kit's textures. Nothing from either file goes into the pilot. Session 3 must find a replacement: textures built into Roblox, or original ones. Uploading original textures needs approval each time.
- **Videos.** Reviewing all 16 moves from "Later" to required in Session 3. Studying them means writing sourced notes for the vault; it does not train the model. Videos 2, 3, 11 and 16 have no auto-captions, so they need frames. Session 3 should propose the method first, because downloading videos needs approval and may conflict with YouTube's terms.

### Success criteria (confirmed)

1. The pilot feature is built through `/forge-mode` and passes static checks plus a Studio playtest with evidence.
2. rostack beats plain Claude Code on three pilot tasks, compared with and without it.
3. A fresh session resumes from `HANDOFF.md` without asking what was already recorded.
4. No Studio-managed or artist-made content is lost to synchronization.
5. The same task works for a beginner and an expert, with explanations adjusted to each. Session 4 defines how to test this.

## 2. Workspace (observed)

- Contents: `MasterPrompt.md`, `MasterPrompt.original.md`, eight specs in `docs/specs/`, an earlier gap report in `reports/`, its notes in `research_notes/`, and the two asset files.
- There was no `HANDOFF.md`, `vault/`, game code, `rokit.toml` or Rojo project at the start of this session.
- The folder is **not a Git repository**. The approval table relies on "Git-tracked Luau", so Git is needed before Milestone 1.
- `ui_skill.zip` is 50.1 MB and its rights are unclear. Both asset files should be in `.gitignore` before the first commit.

## 3. Tools (observed)

| Tool | Version | Note |
|---|---|---|
| Git | 2.54.0 | |
| Rokit | 1.2.0 | Global manifest lists only Wally |
| Rojo | 7.7.1 | Two copies; see below |
| Selene | 0.31.0 | Two copies; Rokit also stores 0.32.0 |
| Wally | 0.3.2 | |
| StyLua | Not runnable here | Rokit has 2.7.0 stored, but no manifest names it |
| Luau CLI | Not runnable here | Rokit has 0.745.0 and 0.746.0 stored, but no manifest names it |
| luau-lsp, Lune | Not found on PATH | |
| Roblox Studio | 0.751.0.7511608 | `StudioMCP.exe` ships in the same folder. It was not run |
| Studio plugins | `Rojo.rbxm`, `AbilityMaker.rbxmx` | Listed by name only. The Rojo plugin's version is `UNVERIFIED` |
| Blender | 5.3 folder in Program Files | Not on PATH |
| Node, npm | 26.13.0, 11.17.0 | |
| Python | 3.14.4 | |
| GitHub CLI | 2.91.0 | Sign-in not checked |
| Claude Code | 2.1.322 | |

**Problem: Cargo copies win over Rokit.** In both PowerShell and Git Bash, `rojo` and `selene` resolve to `~/.cargo/bin` before `~/.rokit/bin`. A project's `rokit.toml` pin would therefore be ignored for those two tools. Options for Session 3: put Rokit first on PATH, remove the Cargo copies, or have rostack's check script call the Rokit copies and fail on a version mismatch. Changing PATH or removing tools needs the user's approval.

## 4. Claude Code setup (observed)

### Permission mode

User settings set `permissions.defaultMode` to `bypassPermissions`. rostack cannot assume that an ordinary permission prompt will appear before a hard-to-undo action. Which hooks and rules still apply in that mode is `UNVERIFIED`; Session 4 must check the current docs before designing approval enforcement.

### Plugins

| Source | Plugins |
|---|---|
| Desktop app, loaded in this session | `roblox-dev` 0.1.0 (MIT), `engineering` 1.2.1, `product-management` 1.2.0, `productivity` 1.3.1, `vercel` 0.58.3, `caveman`, `cowork-plugin-management` 0.2.2 |
| CLI, installed but disabled | `frontend-design`, `code-review`, `github`, `vercel`, `unity`, `ecc`, `claude-mem` |

The desktop app and the CLI load different plugin sets. `roblox-dev` was not in the CLI list, so rostack should not depend on it being present.

There are also about 60 personal skills in `~/.claude/skills`, and user hooks on `PreToolUse` (Bash, through `rtk`), `UserPromptSubmit`, `Stop` and `Notification`.

### Overlap with rostack

Read in full: `roblox-dev`'s `setup`, `roblox-testing`, `new-system` and the reviewer agent. Read in part: `roblox-architecture`. The remaining rows rely on skill descriptions.

| rostack need | Already installed | Initial view (proposal) |
|---|---|---|
| Project scaffold | `roblox-dev:setup` | Adapt. It scaffolds a whole project, CI and Wally, which is more than the pilot needs |
| Full client and server feature | `roblox-dev:new-system` | Strong overlap with the pilot. Use it as a baseline in the evaluation |
| Architecture, security, typing, performance, UI, data | Six `roblox-dev` knowledge skills | Reuse or adapt under MIT; do not rewrite from nothing |
| Testing | `roblox-dev:roblox-testing` | Partial. It has no Studio MCP playtest or evidence labels. It recommends TestEZ; check that in Session 3 |
| Reviewer | `roblox-dev:roblox-reviewer` | Strong overlap. It does not cover VFX timing, Rojo safety or accessibility |
| `/forge-grill` | `grilling`, `grill-me`, `grill-with-docs` | Strong overlap. `grilling` asks questions in rounds, not one at a time |
| `/forge-handoff` | `handoff`, `claude-handoff` | Partial. `handoff` writes to the temp folder, not `HANDOFF.md` |
| Research | `research`, `anthropic-skills:deep-research` | Use as they are |
| Game UI | `roblox-dev:roblox-ui`, `yoru-game-gui`, the two zipped skills | Pick one for the cooldown icon |
| Animation and modeling | `keyframe-coach`, `prompt-to-animation`, `game-asset-modeling` and others | Call when needed; do not duplicate |
| VFX | `stylized-niagara-vfx` (Unreal) | No installed Roblox VFX skill was found. This is the clearest gap |
| Intent routing, Partially Managed Rojo safety, evidence-based Studio checks | None found | rostack's most distinct value |

**Name clashes:** `code-review`, `vercel` and `handoff`-style skills exist more than once. The `forge-` prefix avoids this for rostack's commands.

**Effect on evaluation:** "plain Claude Code" in success criterion 2 must be defined. With `roblox-dev` loaded, the baseline is not plain.

## 5. Local asset files

Both were read offline without extracting or opening them in Studio.

### `particle and model kit.rbxm`

SHA-256 `0a847652db657093d7ec6ac42a3f962d28f0b3d922714a482b76b9bd93be74cd`

- **Contents (observed):** 16,342 instances, including 11,388 Parts, 2,228 Decals, 98 MeshParts, 34 ParticleEmitters, 4 Scripts and 1 Sound. Under the "reference only" answer, do not insert it into the test place.
- **Asset ids (observed):** 1,080 unique textures, 71 meshes and 1 sound, 1,152 in total. The spec's "about 1,091" is slightly off.
- **Do the textures load?** Roblox's public thumbnail service returned `Completed` for 1,075 and `Blocked` for 5: 13378717718, 16504340270, 17387207972, 9295449811, 9563785574. A thumbnail is good evidence, not proof, that a texture renders in the test place. Meshes and the sound were not checked.
- **Scripts (observed):** `ColourScript`, `SpinScript`, `MoveScript` and `EmitScript`, all under `Presets/Samples/SampleOre`. They only tween properties or emit particles. None uses `require`, `loadstring`, HTTP or remotes. They run endless loops, which is a pattern to avoid.
- **Origin and rights (observed):** labels credit Quantack, Antimatter and B1GPIG. They allow use "anywhere, as long as it was released" and also state "We don't own 99%~ of these particles". **Inferred:** the makers cannot grant rights to most textures, so keep the kit local-only.

| Texture category | Unique ids | What it can teach for the slam |
|---|---|---|
| Fogs | 175 | Dust |
| Miscellaneous | 140 | |
| Sparkles and debris | 137 | Rock chips |
| Nature | 134 | Possible ground cracks |
| Beams | 108 | |
| Rings, slashes, crosshairs | 106 | Shockwave |
| Shines | 93 | Impact flash |
| Symbols | 93 | |
| Unfixable and rainbow | 63 | Avoid |
| Shapes | 61 | |
| Model samples | 27 | |

Categories can share ids. The last column is inferred from folder names; no texture was viewed.

### `ui_skill.zip`

SHA-256 `82e339f3af0930cff3e9f9e2f29c5d75e0aaedd7d278f6f2615449e2e2a59363`

- **Contents (observed):** 3,524 files, 68.9 MB unpacked. Two skills: `roblox-stud-ui` (simulator-style kits and icons) and `roblox-ui-replica` (copy a UI from a picture). It also holds `StudKits.rbxmx`.
- **Code to review before running (observed by text search, not a full audit):**
  - `loadstring` in the installers, builders, layout checks, `Replica.luau` and `StudKits.rbxmx`.
  - `getfonts.py` uses `urllib`, so it may download files.
  - `recv_png.py` starts a local HTTP server.
  - `code_icon.py` matches `eval(`.
- **Rights (observed):** its own `SOURCES.md` calls it "a personal skill" and says to ask the authors before publishing. StudUI and two other parts are MIT, and icon folders 09 and 11 are CC0. Three style kits, `story-motion.md` and most icons have no license.
- **Fit (inferred):** both skills build UI inside Studio. That conflicts with "files on disk are the source of truth for code" unless generated scripts are exported to files. One cooldown icon does not need either skill.

## 6. Questions for later sessions

| Question | Session |
|---|---|
| Is TestEZ still the right test library? | 3 |
| How should Rokit pins be enforced with Cargo copies on PATH? | 3 |
| Do the Rojo plugin and CLI versions match? | 3 |
| Which textures replace the kit's in the pilot? | 3 |
| How will all 16 videos be studied cheaply and within YouTube's terms? | 3 |
| How is "suitable for all" tested? | 4 |
| Which approval controls still work in `bypassPermissions` mode? | 4 |
| Depend on `roblox-dev`, adapt parts, or replace it? | 4 |
| What does "plain Claude Code" mean in the comparison? | 4 |

## 7. Not done

- Nothing was installed, enabled, extracted or opened in Studio.
- No other project of the user's was opened. Tool and plugin folders under the user profile were read for this inventory only.
- Scripts in `ui_skill.zip` were searched, not audited line by line.
