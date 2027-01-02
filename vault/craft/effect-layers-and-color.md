---
id: effect-layers-and-color
type: pattern
status: active
domain: vfx
tags: [layers, color, palette, glow, dark-layer, generic, style, tier]
aliases: ["Effect layers and color"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["videos 1, 4, 5, 12, 17, 18", "Frxctured/roblox-vfxmith", "adnvli/vfxskill", "RoDesignerAI/roblox-skills", "videos 2, 13, 16"]
related: ["[[impact-effects]]", "[[projectiles-slashes-beams]]", "[[particles-and-highlights]]"]
---

# Effect layers and color

- **Why AI-made effects look generic:** only soft round glows, all bright, all fading together. Add what is missing from this list. [reported]

| Layer | Job |
|---|---|
| Hard main shape | Clear outline, two tones, uneven spikes |
| Dark partner | Behind or beside each bright shape, `LightEmission` 0. Gives contrast in daylight |
| Soft glow | A separate layer, never the edge of the shape |
| Tiny hard accents | Stars, dashes, thin lines |
| Ground | Contact with the world |
| What stays | Smoke, marks |

- **Every layer has its own start, length and job.** Starting all on one frame looks cheap. [reported]
- **About five colors, chosen first.** One main hue; an accent of about a tenth. One stray color looks like a mistake. [reported]
- **The strongest effects are nearly one color.** Frigid Rush: white and blue. Chromatic Opus: grey and white, with a little rainbow at the edges of the brightest shapes. Wind Moveset: dark rock, with green for half a second. [watched]
- **Plain characters and plain ground make the effect readable.** Test on them first. [watched]
- **Color at the edges of the screen** marks the largest moments only, for under 0.3 s. [watched]
- **Color travels:** bright and light at the front or start, darker and deeper at the tail or end. [reported]
- **Energy is colorful, matter is grey.** Use both: energy alone has no weight, rocks alone look like an accident. [reported]
- **White is for thin shapes and one or two frames.** Stacked glows turn white and hide the shape. [reported]
- **A glow larger than about 4 studs hides the character.** [reported]
- **Straight lines read as danger and speed, curves as magic and safety.** Let the meaning choose the outline. [reported]
- **One style for the whole game:** cartoon, stylized or realistic. A photo texture in a cartoon effect breaks it. [reported]
- **Decide the tier before the color:** idle, basic attack, shield, damage, ultimate. Each is louder than the one before. [reported]
- **A loop needs a life, not only movement.** In video 16 the artist's fire column swells, throws tongues out at the foot, pinches, tears into pieces and is gone for half a second before it returns, about every 2.5 s. The AI's column only flickers, so the eye stops looking. [watched]
- **Hard-edged energy shapes** (video 18): take a cloudy noise picture, keep only what is brighter than a limit, and move that limit over the life of the effect, so the shape eats itself away. Bend the noise with a second noise for rough edges. Turn it more toward the middle for a swirl. Another color on the inner side. [reported] Roblox has no custom shaders, so bake this into a flipbook or a moving texture; not tried.
- **One simple material per layer, many layers.** Timing and color are the hard part, not the technique. [reported]
- **AI judges disagree with people about beauty.** Let an agent report only faults that can be measured; the user decides whether it is good. [reported]
