# Supplied references

Status was checked on 2027-01-01. Recheck before relying on it. No video was watched and no repository was fully audited. Topics come from titles and descriptions.

Register every item here in `vault/source-registry.md`.

## Registry fields

URL, title, author or channel, topic, license, commit or publication date, date checked, access status, trust notes, and the knowledge it produced.

Access status is one of: `reviewed`, `transcript_only`, `metadata_only`, `pending_manual_review`, `unavailable`.

For each reviewed source, keep three things apart:

- **Observation:** what is visible or stated.
- **Interpretation:** what may explain it.
- **Implementation proposal:** how Roblox could reproduce it, with performance concerns.

## Local files

Redistribution rights are unclear for both, so keep them local-only and do not publish them.

| File | Contents | Use |
|---|---|---|
| `particle and model kit.rbxm` | About 1,091 texture asset ids, 34 ParticleEmitters, 98 MeshParts and four scripts | Index by category and asset id. Check that ids still load. Inspect the scripts before opening it in a real place |
| `ui_skill.zip` | `roblox-stud-ui` and `roblox-ui-replica` skills, about 3,000 icons, 126 fonts | Wrap or call these for UI work; do not rewrite them. Its scripts use `loadstring`, so review before running |

## Repositories

| # | Repository | License | Notes |
|---|---|---|---|
| 1 | https://github.com/lihfolk-cy/v2-vault | CC BY 4.0; asset pack is proprietary | Skills and an Obsidian vault. Installs a hook that runs PowerShell with `-ExecutionPolicy Bypass` after each edit |
| 2 | https://github.com/RoDesignerAI/roblox-skills | MIT | 27 skills. Some promote or call a vendor service |
| 3 | https://github.com/AntB08/Roblox/tree/claude/roblox-knowledge-base | **None at root** | Learn only, copy nothing. Large knowledge base; its fetch script pulls about 2 GB |
| 4 | https://github.com/ohzw/roblox-dev-skills | MIT | 3D objects, maps and Open Cloud. No VFX |
| 5 | https://github.com/Frxctured/roblox-vfxmith | MIT; effects pack, gallery and asset ids excluded | Most complete VFX reference. Its security notes say the first pack contained backdoors and that current scripts are emptied |
| 6 | https://github.com/adnvli/vfxskill | MIT | VFX design, craft, motion and texture guides. Its upload script publishes assets permanently |
| 7 | https://github.com/Willikk/Roblox | **None** | Learn only, copy nothing. Mesh VFX, pooling, camera shake, hitstop |
| 8 | https://github.com/EL4CTEO/blender-skills | MIT | Blender export, optimization and asset checks. Not Roblox-specific |
| 9 | https://github.com/kanaworksai-hue/effekseer-vfx-skill | MIT, with third-party notices | Targets Godot and Unity. Only its review method transfers |

Also evaluate these, which were not in the original list:

- https://github.com/Roblox/roblox-studio-agent-plugin (official, MIT): connects Claude Code to Studio's built-in MCP server.
- https://github.com/EL4CTEO/roblox-skills (MIT): 23 skills with type-checked examples.
- https://github.com/TabooHarmony/roblox-brain (MIT): short skills and an 85-case benchmark.

For each repository, record what it does, how its skills and agents work, its dependencies, what to adapt, what to avoid and what still needs checking.

## Videos

Transcripts suit the long tutorials (6, 7, 8, 9, 13, 15). Short showcases need frames or timestamps from the user.

| # | URL | Title | Topic | Auto-captions |
|---|---|---|---|---|
| 1 | https://www.youtube.com/watch?v=S-WvEsizwEo | Opus 5.6 shattered Roblox Studio | Roblox VFX | Yes |
| 2 | https://www.youtube.com/watch?v=V-zNBHnx1kY | Roblox VFX: Chromatic Opus | Roblox VFX | No |
| 3 | https://www.youtube.com/watch?v=2fwT64lFtao | Frigid Rush, Animation and VFX Showcase | Roblox VFX | No |
| 4 | https://www.youtube.com/watch?v=-RYr9ZNJPGM | Wind Moveset, Roblox Studio VFX | Roblox VFX | Yes |
| 5 | https://www.youtube.com/watch?v=d3NkSxD58Js | Parry-Based Combat System Showcase | Combat | Yes |
| 6 | https://www.youtube.com/watch?v=AETkOrg0wek | Stylized Sword Modeling Tutorial Part 1 | Modeling | Yes |
| 7 | https://www.youtube.com/watch?v=AH30avEEC9A | Make Your Roblox Animations Feel REAL | Animation | Yes |
| 8 | https://www.youtube.com/watch?v=0_lkryX-CgM | How to Make Stylized Trees & Assets | Environment art | Yes |
| 9 | https://www.youtube.com/watch?v=TkNZETIu0CM | How to ACTUALLY Use VFX in Roblox | Roblox VFX | Yes |
| 10 | https://www.youtube.com/watch?v=Kg1O1IOMuXQ | Wall Run System | Movement | Yes |
| 11 | https://www.youtube.com/watch?v=vw2VJnY1ZZY | VFX Pack 3 Showcase | Roblox VFX | No |
| 12 | https://www.youtube.com/watch?v=1jZidEUJ3JA | Noob vs Pro Black Flash | Animation, maybe VFX | Yes |
| 13 | https://www.youtube.com/watch?v=JXoGT2PoOhs | Roblox VFX Tutorial Part 2 | Roblox VFX | Yes |
| 14 | https://www.youtube.com/watch?v=hw0QNU41Sas | Noob vs Pro Greatsword Slam | Animation, maybe VFX | Yes |
| 15 | https://www.youtube.com/watch?v=n8DAYzxTEO8 | Mastering Roblox Animation in 7 Days | Animation | Yes |
| 16 | https://www.youtube.com/watch?v=fShAmliAlWg | 3D Game VFX. AI is evolving | Game VFX, not labeled Roblox | No |

Number 3 appeared twice in the original list. Note the duplicate in the registry.

Channel: https://www.youtube.com/@Robloxvibecode/shorts. It mainly promotes a commercial product, so give it low weight.
