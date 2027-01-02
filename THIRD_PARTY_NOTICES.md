# Third-party notices

## pstack

Parts of these files are adapted from [pstack](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack) 0.15.51, commit `6806285baa693aa11896f68bdb1b9d12d54ff779`. They were rewritten for Claude Code and Roblox.

| File here | Adapted from, under `pstack/skills/` |
|---|---|
| `skills/forge-mode/SKILL.md` | `poteto-mode/SKILL.md`, `poteto-mode/worker.md`, `poteto-mode/playbooks/session-pickup.md`, `correct/SKILL.md` |
| `skills/forge-handoff/SKILL.md` | `poteto-mode/playbooks/pause-safely.md` |
| `skills/forge-mode/workflows/feature.md` | `poteto-mode/playbooks/feature.md` |
| `skills/forge-mode/workflows/bug.md` | `poteto-mode/playbooks/bug-fix.md` |
| `skills/forge-mode/workflows/performance.md` | `poteto-mode/playbooks/perf-issue.md`, `benchmark-checklist/SKILL.md`, `principle-explain-the-number/SKILL.md` |
| `skills/forge-mode/workflows/prototype.md` | `poteto-mode/playbooks/prototype.md` |
| `skills/forge-mode/workflows/refactor.md` | `poteto-mode/playbooks/refactoring.md` |
| `skills/forge-mode/workflows/research.md` | `poteto-mode/playbooks/investigation.md` |
| `skills/forge-mode/references/studio-check.md` | `create-verification-skill/SKILL.md` |
| `skills/forge-learn/SKILL.md` | `correct/SKILL.md`, `reflect/SKILL.md` |
| `agents/forge-reviewer.md` | `interrogate/SKILL.md` |

```text
MIT License

Copyright (c) 2026 Lauren Tan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Added 2027-01-02, adapted from the same project: the task list with visible skipped steps and the rule about naming principles (`poteto-mode`), `workflows/until-good.md` (`hillclimb`, `autonomous-run`, `show-me-your-work`), and independent versions with a judge in `workflows/prototype.md` (`arena`), `references/blast-radius.md` (`blast-radius`), the professional view in `references/understand.md` (`sharpen`, `reframe`) and `forge-help` (`ketchup`, `bro`, `poteto-help`).

## roblox-vfxmith

The questions and the taste file in `skills/forge-learn/SKILL.md` are adapted from `skills/vfx-feedback/SKILL.md` in [roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith), commit `593834d`. MIT License, Copyright (c) 2026 Frxctured. The license text is the same as the one above.

## Facts in the vault

The notes in `vault/` are written in studstax's own words, and no code was copied. Facts, measurements and recipes come from these projects. Each note names its sources.

| Project | License |
|---|---|
| [Roblox/creator-docs](https://github.com/Roblox/creator-docs) | CC BY 4.0 |
| [TabooHarmony/roblox-brain](https://github.com/TabooHarmony/roblox-brain) | MIT |
| [EL4CTEO/roblox-skills](https://github.com/EL4CTEO/roblox-skills) and [blender-skills](https://github.com/EL4CTEO/blender-skills) | MIT |
| [RoDesignerAI/roblox-skills](https://github.com/RoDesignerAI/roblox-skills) | MIT |
| [Frxctured/roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) | MIT; no asset ids or pack content used |
| [adnvli/vfxskill](https://github.com/adnvli/vfxskill) | MIT |
| [ohzw/roblox-dev-skills](https://github.com/ohzw/roblox-dev-skills) | MIT |
| [lihfolk-cy/v2-vault](https://github.com/lihfolk-cy/v2-vault) | CC BY 4.0; only two ideas: one search call over short notes, and reading past winners before a first draft |
| [Willikk/Roblox](https://github.com/Willikk/Roblox) | None; ideas only |

## image-to-3d

`skills/image-to-3d/` and its script are written for studstax; no code or text was copied. The ideas come from [img2threejs](https://github.com/img2threejs/img2threejs) (Apache-2.0), [AssetFurnace](https://github.com/Bingeljell/image-to-3dlab) (Apache-2.0), [TRELLIS Studio](https://github.com/yoslo59/TRELLIS-Studio) (MIT) and `blender-image-to-3d` (MIT, Copyright (c) 2026 Majid Manzarpour), which measures outlines in a similar way.

## graphify

`scripts/map.mjs` and `skills/forge-map/` were inspired by [graphify](https://github.com/Graphify-Labs/graphify) (Apache-2.0): a graph that is asked before files are read, guesses marked as guesses, and the names of some commands. No code or text was taken.

## Matt Pocock's skills

`skills/forge-learn/references/retro.md` is adapted from `skills/engineering/retro/SKILL.md` and its guide in [mattpocock/skills](https://github.com/mattpocock/skills), commit `558baad362af1352fb24c7998d758ba15ed8d581`, rewritten for Roblox games. `scripts/session.mjs` was written for studstax.

MIT License, Copyright (c) 2026 Matt Pocock. The license text is the same as the one under pstack above.
