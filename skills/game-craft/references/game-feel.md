# Game feel

The sensation of controlling something, moment to moment. Get it right in an empty room before adding content.

## Principles

1. **Respond at once.** Something visible changes within about 0.1 s of the press. Near 0.2 s it feels sluggish. On Roblox that means the client reacts before the server answers.
2. **Predictable, then varied.** The same input gives the same result. Small differences in sound, particles and pose keep it fresh.
3. **Read the intent.** Forgive near misses:
   - Input buffer: remember a press made slightly too early and use it when allowed.
   - Coyote time: allow a jump just after leaving the edge.
   - Generous hits for the player, strict hits against the player.
4. **Easy to start, hard to master.** One button does something satisfying. Timing and combinations add depth.
5. **Few states, clearly different.** When a button's meaning changes, the player can see why.
6. **Real-world sense.** Mass, momentum and material behave as the look promises. A heavy thing starts and stops slowly.
7. **Tune the curve, not only the speed.** Time to full speed, time to stop, turning, and the shape of the jump decide the character. Falling faster than rising usually feels better.
8. **Impact in several channels at once:** pause, flash, sound, reaction of the target, particles, camera. Small amounts together beat one large effect.
9. **Scale the response to the event.** When everything shakes, nothing matters.

## Order of work

1. Controls with plain parts and no effects. Tune until moving alone is pleasant.
2. Reaction of the world: targets, objects, surfaces.
3. Polish: animation, sound, particles, camera.

If step 1 is dull, step 3 will not save it.

## Starting values

Tune by feel. All are house defaults.

| Part | Start with |
|---|---|
| Input buffer | 0.1 to 0.15 s |
| Coyote time | 0.08 to 0.12 s |
| Pause at contact | 0.03 to 0.07 s, attacker and target only |
| Shake | Under 0.4 s, falling off quickly |

- Keep each value in one settings module, so the user can tune them while playing.
- A pause at contact is a stopped animation and held velocity on screen. Never stop the server.
- The server still decides the result. Forgiveness is a rule both sides know, not trust in the client.

**Settings for a movement ability:** [wall running](../../../vault/craft/wall-running.md). **Freeze times, camera shake and who feels what:** [hit feedback](../../../vault/craft/hit-feedback.md).

## Check

- From a recording, the time between press and first visible change is measured.
- The action is repeated twenty times. Is it still pleasant? Ask the user.
- Early and late presses do what the player meant.
- It works with added network delay in Studio's network simulation.
- Reduced Motion removes shake and flashes but keeps the information.

## Sources

Steve Swink, [Principles of virtual sensation](https://www.gamedeveloper.com/design/principles-of-virtual-sensation); response times from Jerry Zhang, [Anatomy of an enemy attack in Dark Souls 3](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3), citing Mick West.
