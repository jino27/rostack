---
id: projectiles-slashes-beams
type: pattern
status: active
domain: vfx
tags: [projectile, slash, sword, beam, trail, dash, aura, teleport]
aliases: ["Projectiles, slashes, beams and auras"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["adnvli/vfxskill", "Frxctured/roblox-vfxmith", "RoDesignerAI/roblox-skills", "video 13"]
related: ["[[effect-layers-and-color]]", "[[particles-and-highlights]]", "[[hit-feedback]]"]
---

# Projectiles, slashes, beams and auras

- **Projectile:** a head, two or three trails of different length, and specks that fall behind. Hide the head in the frame of the hit. [reported]
- **A volley** sounds and looks better when flight times differ, so the hits drum. [reported]
- **Slash:** many thin, short crescents on tilted planes (0.2 to 0.4 s each), not one big one. Let it appear as the blade passes, and vanish from the tail. [reported]
- **Do not grow a slash from its center.** Let it appear at its full radius. [reported]
- **Flat crescents vanish from the side.** Tilt them, and check from the game's camera. [reported]
- **A slash as particles, from video 13** ([watched] and spoken). All flat (`VelocityPerpendicular`, speed 0.01 to 0.1), `LightEmission` 1, `LightInfluence` 0:

  | Layer | Settings |
  |---|---|
  | Main crescent, one particle | Flipbook `OneShot`, life 0.4 s, rotation -90, turning about -400 per second |
  | Two wisps, white and pale blue | Life 0.4 to 1.2 s, turning 300 to 500, size grows fast and then slowly |
  | Three thin crescents | The same, but invisible at first, so that they do not seem to grow from the center |

- **The hit that goes with it:** one large thin shard for a few frames, smaller shards flying both ways (`VelocityParallel`, rotation 90), and small dots with drag 3 and speed 50. It reads as one flash breaking into pieces. Put it on the edge of the slash, not in its center. [reported]
- **Keep `LightEmission` 0 on the hit's colored parts,** or they turn white. [reported]
- **A texture that is not centered** wobbles when it turns. That is a free bit of life for dots. [reported]
- **Trails show the path of the body.** Frigid Rush draws two or three thin arcs behind a spin, and they are gone within about 0.3 s. [watched]
- **Weapon trail:** a thin hot one (about 0.1 s) with a wide soft one (about 0.3 s), both narrowing to nothing, both with a texture. [reported]
- **Beam:** two or three together, each scrolling at its own speed. Close it by narrowing, not by switching it off. [reported]
- **Aura:** particles placed, not thrown. Life comes from flipbook, turning and size. Two or three copies fading over each other hide the loop. [reported]
- **A moving effect sheds something backwards:** streaks, rings or dust. Without it, it floats. [reported]
- **The dash needs a real move** in a very short time, not only an effect. [reported]
