# Source registry

Checked 2027-01-01. Repositories 1 to 9, 11 and 12 were read further on 2027-01-02. Add new sources here before relying on them.

**Status:** `reviewed`, `transcript_only`, `metadata_only`, `pending_manual_review`, `unavailable`.

- For repositories, `reviewed` means the parts named under "Depth" were read. It never means a full audit.
- For videos, `reviewed` means sampled frames were seen, and captions were read where they hold speech. It does not mean continuous viewing.

Findings are in the notes listed in [[index]], in `docs/research/03-roblox.md` and in `docs/research/03-vfx.md`.

## Local files

Reference only. Keep out of Git and do not publish.

| File | Author | Topic | License | Status | Trust | Knowledge |
|---|---|---|---|---|---|---|
| `particle and model kit.rbxm` | Quantack, Antimatter, B1GPIG (kit); textures by others | Particle textures, models | Unclear; the makers say they do not own about 99% of the textures | `reviewed`, offline parse | Four simple scripts; not opened in Studio | Removed inventory, in Git at `19d10b5` |
| `ui_skill.zip` | Unnamed owner; parts by several authors | Roblox UI skills, icons | Mixed: some MIT and CC0, much with none | `reviewed`, entry files only | Uses `loadstring`; review before running | Removed inventory, in Git at `19d10b5` |

## Repositories

| # | Repository | Topic | License | Commit, date | Status | Depth | Trust | Knowledge |
|---|---|---|---|---|---|---|---|---|
| 1 | [lihfolk-cy/v2-vault](https://github.com/lihfolk-cy/v2-vault) | Skills, Obsidian vault | CC BY 4.0; assets proprietary | `43ba05d`, 2026-10-29 | `reviewed` | README, `AGENTS.md`, half of its search script, its 2.5 benchmark. None of its 1,300 notes | Hook runs PowerShell with execution policy bypassed. Its benchmark was written and graded by Claude models | [[ADR-0001-small-searchable-vault]]: one search call, summaries first |
| 2 | [RoDesignerAI/roblox-skills](https://github.com/RoDesignerAI/roblox-skills) | 27 Roblox skills | MIT | `5bdca0c`, 2026-12-29 | `reviewed` | Ground slam and effect layer guides in full | Promotes a vendor service. States its limits openly | [[impact-effects]], [[effect-layers-and-color]], [[projectiles-slashes-beams]] |
| 3 | [AntB08/Roblox](https://github.com/AntB08/Roblox/tree/claude/roblox-knowledge-base) | Knowledge base | **None at root; copy nothing** | `0cfb6a7`, 2026-11-06 | `reviewed` | Master checklist only, of 22 guides | Mirrors other projects with their own licenses. Says that much of it comes from search summaries | Nothing taken |
| 4 | [ohzw/roblox-dev-skills](https://github.com/ohzw/roblox-dev-skills) | 3D objects, maps, Open Cloud | MIT | `8488092`, 2026-12-28 | `reviewed` | Object and map building skills; start of its retrospective | Uses an older Studio connection | [[building-in-studio]], [[studio-connection]] |
| 5 | [Frxctured/roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) | Roblox VFX. **The user's named VFX system** | MIT; pack, gallery and asset ids excluded | `593834d`, 2026-12-24 | `reviewed` | Listed in `03-vfx.md` section 2, plus its 20 findings notes | Open about past backdoors; measurements are its own | `03-vfx.md`, [[impact-effects]], [[effect-layers-and-color]], [[projectiles-slashes-beams]] |
| 6 | [adnvli/vfxskill](https://github.com/adnvli/vfxskill) | VFX and animation | MIT | `f17b9a6`, 2026-10-18 | `reviewed` | Main skill, camera guide, start of the design guide, motion guide | Values measured by its author; uploads are permanent | [[effect-layers-and-color]], [[projectiles-slashes-beams]] |
| 7 | [Willikk/Roblox](https://github.com/Willikk/Roblox) | Mesh VFX, R6 animation | **None; ideas only, copy nothing** | `c77902e`, 2026-09-28 | `reviewed` | VFX skill page, mesh animation, hitstop and camera | Small, new project | [[hit-feedback]], as ideas in new words |
| 8 | [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | Blender | MIT | `b41afe2`, 2026-12-30 | `reviewed` | Roblox export, delivery check, asset check, optimization, kits, animation | Only one file is Roblox-specific | [[blender-to-roblox]] |
| 9 | [kanaworksai-hue/effekseer-vfx-skill](https://github.com/kanaworksai-hue/effekseer-vfx-skill) | VFX for Godot and Unity | MIT, with notices | `ffed40b`, 2026-12-28 | `reviewed` | Review skill only | Not for Roblox | Independent frame review |
| 10 | [Roblox/roblox-studio-agent-plugin](https://github.com/Roblox/roblox-studio-agent-plugin) | Official Studio connection | MIT | `57d7204`, 2026-11-09 | `reviewed` | README and security notes | Official | Read-only and changing tool lists |
| 11 | [EL4CTEO/roblox-skills](https://github.com/EL4CTEO/roblox-skills) | 23 Roblox skills | MIT | `1cf65e4`, 2026-12-22 | `reviewed` | Streaming, old APIs, server authority, testing, analytics, monetization; Studio MCP in part | Says its examples are type-checked | [[deprecated-apis]], [[streaming]], [[purchases]], [[testing-limits]] |
| 12 | [TabooHarmony/roblox-brain](https://github.com/TabooHarmony/roblox-brain) | 23 short skills, benchmark | MIT | `df19f25`, 2026-12-02 | `reviewed` | Data, networking, security, performance, debugging, publishing, input, NPC, physics, animation and VFX in full; Studio MCP and camera in part | Benchmark and field notes are its own | Most notes under Engine in [[index]] |
| 13 | [cursor/plugins, pstack](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack) | Agent workflows | MIT, Lauren Tan | `6806285`, 2026-12-31 | `reviewed` | Listed in `02-pstack.md` section 9 | No published results | `docs/research/02-pstack.md` |

## Official documentation

| Source | Topic | License | Version | Status | Trust | Knowledge |
|---|---|---|---|---|---|---|
| [Roblox/creator-docs](https://github.com/Roblox/creator-docs) | Engine and Studio docs | CC BY 4.0, read in its `LICENSE` | `589c6d4`, 2026-12-31 | `reviewed`, pilot pages only | Primary | `03-roblox.md` sections 2 to 5 |
| [Rojo changelog and source](https://github.com/rojo-rbx/rojo) | Sync and deletion rules | Not checked | Read from `master`; latest release 7.8.1 | `reviewed`, in part | Primary | `03-roblox.md` section 5 |
| [Claude Code docs](https://code.claude.com/docs/en/skills) | Skills and plugins | Not checked | Read 2027-01-01 | `reviewed`, through a summarizing reader | Primary | `02-pstack.md` |
| [Studio testing APIs announcement](https://devforum.roblox.com/t/new-studio-testing-apis-and-assistant-improvements/4657854) | Multi-client tests | Not checked | 2026-05-28 | `reviewed`, through a summarizing reader | Roblox staff post | `03-roblox.md` section 4 |

## Game craft

Read 2027-01-02 for `skills/game-craft/`. Each file there lists its own sources. Ideas were rewritten; nothing was copied.

| Source | Topic | Status | Trust |
|---|---|---|---|
| Cooper, [12 principles in games](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games) | Animation | `reviewed` | High: book chapter by a game animator |
| Taylor, [Level design, 1](https://www.gamedeveloper.com/design/ten-principles-of-good-level-design-part-1-) and [2](https://www.gamedeveloper.com/design/ten-principles-of-good-level-design-part-2-) | Level design | `reviewed` | High: his own GDC talk, written up |
| Swink, [Principles of virtual sensation](https://www.gamedeveloper.com/design/principles-of-virtual-sensation) | Game feel | `reviewed`, in part | High |
| Zhang, [Dark Souls 3 attack](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3) | Combat timing | `reviewed` | Medium: one analyst's measurements |
| Ocio Barriales, [Reactions in game AI](https://www.gamedeveloper.com/design/you-had-me-at-aaaahhh-on-the-importance-of-reactions-in-game-ai) | Enemies | `reviewed` | High: industry AI programmer |
| Nesky, [50 camera mistakes](https://gdcvault.com/play/1020460/50-Camera) | Camera | Notes on the first 16 only | High for the talk; notes are second-hand |
| [VFX Apprentice on Riot's guide](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips) | VFX | `reviewed` | Medium: a summary. The original PDF no longer opens |
| [80 Level, VFX staples](https://80.lv/articles/vfx-staples-shape-color-and-motion/) | VFX | `reviewed` | Medium |
| [Warframe art guide](https://www.warframe.com/en/steamworkshop/basic-art-guide) | 3D models | `reviewed` | High for its own style |
| Veloso, [Basic illumination](https://www.gamedeveloper.com/art/basic-illumination-for-games-part-1-applying-art-concepts-on-interactive-media) | Lighting | `reviewed`, in part | Medium |
| [NN/g heuristics in games](https://www.nngroup.com/articles/usability-heuristics-applied-video-games/) | UI | `reviewed` | High |
| [Splice, dynamic game mix](https://splice.com/blog/dynamic-game-audio-mix/) | Sound | `reviewed`, in part | Medium |
| Roblox/creator-docs at `5ed90bf`, and `main` on 2027-01-02 | Models, performance, data, purchases, audio, UI, design | `reviewed`, named pages only | Primary |

MDA, the self-determination study, Valve's Team Fortress 2 and Left 4 Dead papers, the Skyrim and Intel kit guides, Unity's economy guide, Android's geometry guide and Xbox guideline 102 were seen only as search summaries.

## Videos

Creators keep their rights, so use these for study only. Dates come from the first research notes, in Git at `19d10b5`. Studied again on 2027-01-02 with more frames and every spoken caption read in full: `docs/research/05-videos.md`. The first pass is in `docs/research/03-vfx.md` section 3.

| # | Video | Channel | Topic | Date; length | Status | Evidence | Value |
|---|---|---|---|---|---|---|---|
| 1 | [Opus 5.6 shattered Roblox Studio](https://www.youtube.com/watch?v=S-WvEsizwEo) | Kler Builds | Roblox VFX | 2026-12-29; 0:16 | `reviewed` | 56 frames | Medium |
| 2 | [Roblox VFX: Chromatic Opus](https://www.youtube.com/watch?v=V-zNBHnx1kY) | Plebarae | Roblox VFX | 2026-10-06; 0:17 | `reviewed` | 60 frames, 30 on one hit | Medium |
| 3 | [Frigid Rush](https://www.youtube.com/watch?v=2fwT64lFtao) | Hazaze | Roblox VFX, animation | 2024-07-15; 0:20 | `reviewed` | 60 frames, 20 on two hits | **High** |
| 4 | [Wind Moveset](https://www.youtube.com/watch?v=-RYr9ZNJPGM) | Pew | Roblox VFX | 2026-11-17; 1:02 | `reviewed` | 90 frames, 30 on two hits | Medium |
| 5 | [Parry-Based Combat System](https://www.youtube.com/watch?v=d3NkSxD58Js) | SKATER STUDIOS | Combat | 2026-09-15; 5:29 | `reviewed` | 120 frames, 60 on parries, a feint and a heavy move | **High**: [[parry-combat]] |
| 6 | [Stylized Sword Modeling Part 1](https://www.youtube.com/watch?v=AETkOrg0wek) | PyroDev | Modeling | 2024-02-02; 54:20 | `reviewed` | Full captions, 24 frames | Medium: [[stylized-props-and-trees]] |
| 7 | [Make Your Roblox Animations Feel REAL](https://www.youtube.com/watch?v=AH30avEEC9A) | Devgrams | Animation | 2026-06-07; 8:53 | `reviewed` | Full captions, 24 frames | **High** |
| 8 | [How to Make Stylized Trees & Assets](https://www.youtube.com/watch?v=0_lkryX-CgM) | DatBoiEle | Environment art | 2025-08-04; 19:24 | `reviewed` | Full captions, 30 frames | **High**: [[stylized-props-and-trees]] |
| 9 | [How to ACTUALLY Use VFX in Roblox](https://www.youtube.com/watch?v=TkNZETIu0CM) | Develuper | Roblox VFX | 2026-03-31; 9:24 | `reviewed` | Full captions, 22 frames | Medium; some advice rejected |
| 10 | [Wall Run System](https://www.youtube.com/watch?v=Kg1O1IOMuXQ) | SKATER STUDIOS | Movement | 2026-07-26; 1:06 | `reviewed` | 34 frames, 4 of them its settings | Medium: [[wall-running]] |
| 11 | [VFX Pack 3 Showcase](https://www.youtube.com/watch?v=vw2VJnY1ZZY) | Smile_Dev | Roblox VFX | 2026-10-09; 1:00 | `reviewed` | 90 frames, 30 on two hits | Medium |
| 12 | [Noob vs Pro Black Flash](https://www.youtube.com/watch?v=1jZidEUJ3JA) | Heavenly Murim | Animation | 2026-06-16; 0:17 | `reviewed` | 82 frames, 28 on the hit | Medium |
| 13 | [Roblox VFX Tutorial Part 2](https://www.youtube.com/watch?v=JXoGT2PoOhs) | Ampro | Roblox VFX | 2024-02-18; 18:29 | `reviewed` | Full captions, 26 frames | Medium |
| 14 | [Noob vs Pro Greatsword Slam](https://www.youtube.com/watch?v=hw0QNU41Sas) | Heavenly Murim | Animation, VFX | 2026-06-17; 0:17 | `reviewed` | 82 frames, 28 on the slam | **High** |
| 15 | [Mastering Roblox Animation in 7 Days](https://www.youtube.com/watch?v=n8DAYzxTEO8) | StudioErrors | Animation | 2025-11-02; 8:27 | `reviewed` | Full captions, 14 frames, some black | Low |
| 16 | [3D Game VFX. AI is evolving](https://www.youtube.com/watch?v=fShAmliAlWg) | Hovl Studio | Game VFX, not labeled Roblox | 2026-10-28; 0:07 | `reviewed` | 26 frames | Medium |

| 17 | [Adapt or die](https://www.youtube.com/watch?v=Y2gq9W4xXHQ) | Rosociety | VFX, plain against rich | 2027-01-01; 0:17 | `reviewed` | 24 frames | Medium: an advert, perhaps redrawn by a video AI |
| 18 | [Blender Effects with Geo Nodes](https://www.youtube.com/watch?v=81UC5vppsM0) | GoodGood | Stylized VFX in Blender | 2026-09-19; 1:32 | `reviewed` | Most captions, 22 frames | Medium |
| 19 | [A generic roblox fight animation](https://www.youtube.com/watch?v=dm5WJPQE738) | Nullscript | Animation, combat | 2026-06-15; 0:17 | `reviewed` | 96 frames | **High**: [[hit-feedback]] |
| 20 | [SMOOTH Roblox Walk Animation](https://www.youtube.com/watch?v=ap1xFKg_VTU) | bizfr | Animation | 2025-10-01; 10:13 | `reviewed` | Full captions, 15 frames | Medium: [[walk-cycle]] |
| 21 | [Stylized Terrain, Texture Painting](https://www.youtube.com/watch?v=26bcI5_Sfy8) | DatBoiEle | Environment art | 2025-01-12; 11:08 | `reviewed` | Full captions, 18 frames | **High**: [[stylized-props-and-trees]] |
| 22 | [Before Your First Game With AI](https://www.youtube.com/watch?v=DdIe9pIyoy0) | Stefan 3D AI | Making games with AI | 2026-12-02; 30:36 | `transcript_only` | Full captions | Medium; promotes a generator |
| 23 | [Claude + Obsidian for Roblox](https://www.youtube.com/watch?v=mHcXNpLnU5I) | slinkygood | Notes for Claude | 2026-11-19; 9:01 | `transcript_only` | Full captions | Medium: confirms the vault's design |
| 24 | [AI Agent Brains Just Got INSANE](https://www.youtube.com/watch?v=dZ-Uj4bZBsY) | Tech With Tim | Notes that update themselves | 2026-11-27; 18:30 | `transcript_only` | Full captions | Medium; sponsored by the scraping service it uses |
| 25 | [pstack Full Guide](https://www.youtube.com/watch?v=UXcMa3fOHXk) | Julio Daniel Reyes | How pstack works | 2026-10-15; 19:21 | `transcript_only` | Full captions | **High**: shows the flow, not only the parts |
| 26 | [Pstack: How a Cursor Engineer Ships Code With AI](https://www.youtube.com/watch?v=4wBVuj2an8E) | Eric Tech | pstack by stage | 2026-10-15; 14:56 | `transcript_only` | Full captions | Medium; part of it is an advert |

Video 3 appeared twice in the original list. It is registered once. The user sent 17 to 26 later, together with video 8 again.

## Image to 3D

Read 2027-01-02 as shallow copies; nothing was run. Named files only.

| Source | License | Commit | Status | Read | Value |
|---|---|---|---|---|---|
| [img2threejs](https://github.com/img2threejs/img2threejs) | Apache-2.0 | `f2a5f3d` | `reviewed`, in part | Much of the skill, image analysis, part construction, suitability rules | **High** for looking at a picture |
| [AssetFurnace (image-to-3dlab)](https://github.com/Bingeljell/image-to-3dlab) | Apache-2.0 | `0d213f0` | `reviewed`, in part | Picture guide, prop sheets, pixel match | **High** for preparing a picture |
| [TRELLIS Studio](https://github.com/yoslo59/TRELLIS-Studio) | MIT | `a77d361` | `reviewed`, in part | View generation, diagnostics, memory needs | Medium |
| [charbaby](https://github.com/directed-games/charbaby) | MIT | `cc93f62` | `metadata_only` | File list | Realistic people, not our need |
| `blender-image-to-3d`, installed on the user's computer | MIT | None given | `reviewed`, main file | Gates, tolerances, outline measuring | **High**; much larger than ours |

## Channel

| Source | Topic | Status | Trust |
|---|---|---|---|
| [@Robloxvibecode shorts](https://www.youtube.com/@Robloxvibecode/shorts) | Promotes RoLibrary, a commercial product | `metadata_only`, from earlier notes | Low weight; individual shorts were not viewed |
