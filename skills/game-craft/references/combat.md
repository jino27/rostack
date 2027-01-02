# Combat and enemies

## An attack has phases

| Phase | Job |
|---|---|
| Opening pose | A distinct silhouette says which attack is coming |
| Signal | The start of the strike. The last moment to respond |
| Active | The hit counts. Short |
| End pose | Held long enough to see that it is over |
| Recovery | The opponent's chance to answer |

Write the length of each phase for every attack in one table. Balance by changing the table.

## Principles

1. **Every hit taken was avoidable.** The player can say what they should have done.
2. **Time to react.** A practiced player needs roughly 0.25 s to see, decide and press. One analysis of Dark Souls 3 puts the floor for signal plus strike at 0.34 s, and longer for new moves. Online, add the player's delay.
3. **More damage, more warning, more recovery.** Strong, fast and safe together is broken.
4. **Every action has an answer:** block, dodge, interrupt, range or position. List it. If there is none, change the action.
5. **Commitment creates decisions.** An action that can always be cancelled has no risk.
6. **The visible shape is the real shape.** Favor the player when they differ.
   Give each color one meaning in the whole game, such as gold for a successful defence and red for danger.
7. **The hit is felt on both sides.** Flash, sound, knockback and pause for the attacker; a clear direction and amount for the target.
8. **No endless lock.** After repeated stuns, the target becomes immune for a moment.
9. **Roles.** Each weapon or class is best at one thing and weak at another.

## Enemies

1. **Readable beats clever.** The aim is a good fight, not a winning opponent.
2. **Start with states:** unaware, alert, fighting, searching, dead. Show every change with a pose, a sound or an icon.
3. **React to what the player does,** in proportion. Ignoring a big action looks broken.
4. **Believable senses.** They see and hear what the player thinks they could. They search the last known place instead of knowing everything.
5. **Take turns.** Limit how many attack at once. The others move, threaten and wait.
6. **Do not act in unison.** Spread reactions by about 0.2 to 0.4 s, and avoid repeating a memorable line.
7. **Each enemy asks a different question:** hold ground, move, aim or choose a target. Teach one alone before mixing.
8. **Bosses** test what was taught. New phase, visible change, new question.

## In Roblox

- The server decides hits, damage, cooldowns and enemy behavior. See `roblox-abilities` for the request and the timing.
- Enemies run from one manager on a timer, not one loop and one script each. Update far ones less often or not at all.
- `Humanoid`s are costly in numbers. For crowds, measure, then consider simpler models moved by the clients.
- Use `PathfindingService` for routes, and recompute only when the target has moved or the path is blocked.

**Example of readable signals, with lengths:** [parry combat](../../../vault/craft/parry-combat.md).

## Check

- The phase table exists, and the film strip matches it.
- A viewer names the attack from the opening pose alone.
- Each attack has a tested answer.
- With five enemies, the player can still tell who attacks next.
- Fighting works with 100 ms of added delay.
- A cheating client cannot hit from afar, hit faster or skip the cooldown.

## Sources

Jerry Zhang, [Anatomy of an enemy attack in Dark Souls 3](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3); Sergio Ocio Barriales, [On the importance of reactions in game AI](https://www.gamedeveloper.com/design/you-had-me-at-aaaahhh-on-the-importance-of-reactions-in-game-ai); Jonathan Cooper on anticipation, see [animation.md](animation.md). Turn-taking, roles and stun immunity are common practice without a source here.
