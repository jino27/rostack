# Sound

You cannot hear the result. Build it, check the facts, and mark the judgment `PENDING_HUMAN`.

## Principles

1. **Sound is feedback.** List the moments where the player needs confirmation or a warning. Those come first.
2. **Decide who wins.** Give each sound a priority before mixing. A usual order: voice and key alerts, the player's own actions, nearby threats, other players, ambience. Music stays present and dips under important moments.
3. **Few at once.** People follow about two sources of the same kind. In a crowd, play the nearest or most dangerous and drop the rest. This is clearer and cheaper.
4. **Vary what repeats.** Footsteps, hits and shots need three to five versions, with small random changes of pitch and volume. Never the same file twice in a row.
5. **Layer an impact:** a sharp start, a body that gives weight, and a tail that gives space.
6. **Match weight and material.** Big is lower and longer. Wood, metal and stone differ.
7. **Sound leads the eye.** A threat is heard before it is seen, and from the right direction.
8. **Silence is a tool.** Drop the ambience before a big moment.
9. **Ambience in layers:** a quiet bed, occasional single sounds at irregular times, and local sources such as a fire.
10. **Music follows intensity,** and changes at natural points.
11. **Never the only signal.** Anything important is also visible.

## In Roblox

- Roblox now discourages `Sound`, `SoundGroup` and `SoundEffect` in favor of `AudioPlayer`, `AudioEmitter`, `AudioListener`, `AudioDeviceOutput` and `Wire`. Use the new objects for new systems. Do not convert a working game unasked.
- Interface sounds and music go straight to the output. World sounds go through an emitter in the world.
- Play feedback on the client at once. Other clients play it from the event they already receive.
- Group by kind (music, effects, ambience, interface) so that players get volume settings.
- Use audio the game has the rights to. The Creator Store has free effects and music. Uploads must be `.mp3`, `.ogg`, `.wav` or `.flac`, under 20 MB and 7 minutes, and ask first.
- Preload the sounds that must be on time.

## Check

- Every key action and every danger has a sound, listed with its priority and its number of variations.
- Sound and its visible event start together.
- Twenty triggers in one second do not stack into noise.
- Nothing keeps playing after its source is gone.
- The game is playable with the sound off.

## Sources

Splice, [How to design a dynamic game audio mix](https://splice.com/blog/dynamic-game-audio-mix/), which also describes Walter Murch's rule on following two sources; Roblox, [Audio objects](https://create.roblox.com/docs/audio/objects) and [Audio assets](https://create.roblox.com/docs/audio/assets). The number of variations and the impact layers are common practice.
