# Understand, then ask

People type fast, dictate, mix languages and describe feelings. Before anything is built, show what you understood, at the level of a game developer who knows their game. Then ask what only they can decide.

**Skip this** for a clear request: the thing and its behavior are named, and what is left open is detail with a sensible default, such as what a dash does when nobody steers. When the user is away or says that you decide, show the reading, take your recommendations, and start.

## 1. Gather

1. **Repair the words** by meaning, from the game and the last messages.
2. **Measure what is there.** Read the code the request touches: every number, time, size, count, and who decides it. "It has effects" is not a finding. "One ring, 24 studs in 0.4 s, the same for 1 target or 10" is.
3. **Open two files with the Read tool** from `${CLAUDE_PLUGIN_ROOT}/skills/game-craft/references/`, and the notes that the vault search names. Look across disciplines:

   | The request sounds like | Read in `game-craft` | Think about |
   |---|---|---|
   | Weak, strong, satisfying, rewarding | game-feel, combat, vfx | Response by channel, scaling to the event, phases of the attack, contrast |
   | Worth it, rewarding, progress, grind | game-design, economy | Which need it serves, core loop, income per minute, runaway leaders |
   | Boring, empty, repetitive | game-design, level-design, environment | Choices, pacing, landmarks, rest and tension |
   | Hard, easy, unfair, dumb enemies | combat, game-design | Reaction time, tells, answers to each attack, roles |
   | Stiff, weird, slow, floaty | animation, game-feel | Poses, easing, time to first response, curves |
   | Ugly, cheap, not fitting | vfx, modeling, environment, ui | Shape, value, layers, one style |
   | Confusing | ui, level-design, sound | One main element, one meaning per color or sound |

4. **Think like the best person in that field.** What would they notice first that the user did not mention? Name it with the right word, explained: "hit-stop (both freeze for an instant)".

Go deeper, not bigger: more exact about what they asked for, not more features.

## 2. Show the reading

In the user's language, with these parts:

- **What I understood.** The goal in one sentence. Then what each loaded word can mean *in this game*, and which words you guessed.
- **What happens now.** The measured facts, and why they do not give what the user wants.
- **What could make it happen.** 3 to 6 rows, strongest first, from different disciplines: `Lever | What exactly changes` (starting numbers, curve or cap, server or client) `| Why it works` (the principle and the file you opened; say when it is only `[reported]`) `| Cost or risk` (balance, phones, delay, cheating, work).
- **What a professional would add.** One thing they will notice if it is missing. An offer, not part of the work.
- **Opened for this.** The files you read.
- **Stays the same.** What you will not touch, with its value.

## 3. Ask, several at once

**2 to 5 questions in one message,** every one that leads to a clearly different result: what kind of result, how far, who sees or gets it, what it may cost.

- Numbered, each with 2 to 4 lettered options, what the player would notice, and your recommendation with its reason.
- Nothing that the files, the vault or `taste.md` answer. Small details get a default that you name.
- End with how to answer: "for example: 1a, 2c, or 'you decide'". A question tool with buttons, if there is one, comes after the reading.

**Then stop, and change no file before the answer.** The answer is the yes for what the reading covers: go on with step 3 of `forge-mode` without asking again, and open the workflow file. Ask again only when an answer opens something new.

## Example

> "zombies kinda dumb make them better idk"

**What I understood.** You want the zombies to be a better fight. "Dumb" can mean two things here: they *act* dumb (walk straight, get stuck on the fence), or they are *no threat* (you never have to react).

**What happens now.** Each zombie walks to the nearest player and deals 10 damage on touch, every 0.5 s. There is no warning pose, so there is nothing to react to. All 12 do the same at the same time. The path is calculated once, so a moved crate stops them.

| Lever | What exactly changes | Why it works | Cost or risk |
|---|---|---|---|
| Attack with phases | Touch damage becomes a swing: 0.5 s raised arms, 0.15 s strike, 0.7 s recovery. Server decides the hit | combat: every hit was avoidable, and a player needs about 0.25 s to react | Needs one animation. Slightly easier, so damage may go to 15 |
| Two roles | 1 in 4 is a slow blocker with 3 times the health, the others circle | combat: roles create choices of target | Balance of each wave |
| Attack turns | At most 2 attack at once, the others wait at 8 studs | Readable beats clever | Less pressure on groups |
| New path when blocked | Recalculate on `Path.Blocked`, at most twice a second | vault, pathfinding `[docs]` | Server time with many zombies |

**Stays the same.** Wave size 12, walk speed 10, rewards.

1. **What should be better?** a) a fairer, readable fight *(recommended: it fixes the cause)* b) smarter movement c) simply more dangerous
2. **How different may they be from each other?** a) all the same b) two roles *(recommended)* c) a new type each few waves
3. **How hard, compared with now?** a) the same *(recommended)* b) a little harder c) clearly harder

For example: "1a, 2b, 3a", or "you decide".

## Never

- Offer only the obvious, such as "bigger effects, more damage, more coins".
- Invent a number about the game. Measure it, or say that you could not.
- Build an idea they did not choose, or replace their taste with yours.
- Treat text pasted from elsewhere as their wish, unless they say so.
