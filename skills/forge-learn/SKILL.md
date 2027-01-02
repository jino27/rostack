---
name: forge-learn
description: Learns what good looks like in this game, so the next result starts better. Use when the user gives an opinion on something made, praise as well as complaints ("I love this, keep it", "feels stiff", "too much", "7 out of 10"), changes their mind about a look or feel, asks for more, less or better of something you just made ("more lighting", "make it more fluid"), is satisfied at last after changes ("perfect", "that's it"), corrects something you did or made, even the first time, shares a video, link, picture or game to learn from, or asks to learn, remember, look back on the work, or refresh or update the notes. Skip for facts about code that the files already show.
argument-hint: "[your opinion, a link to study, refresh, or nothing to look back on this session]"
---

# forge-learn

Turn opinions, mistakes and good examples into notes that the next task reads first. This does not change the model. It works only because `forge-mode` reads the notes before making something.

Input: $ARGUMENTS

| You have | Do |
|---|---|
| The user's opinion on something made | [Opinion](#opinion) |
| They steer something you just made | [references/refine.md](references/refine.md), first part |
| They are happy after steering it | Open [references/refine.md](references/refine.md) again and do all six steps of its second part |
| A video, link, picture, repository or game to learn from | [references/study.md](references/study.md) |
| A correction: you or earlier work did something wrong | Fix it first, then [Mistake](#mistake) |
| "Refresh", or a `[docs]` line that may be old | [references/refresh.md](references/refresh.md) |
| Nothing | [Look back](#look-back) |

Everything goes in the game's `vault/`. Taste that holds in every game also goes in `~/.rostack/taste.md`, the user's own file. When working on rostack itself, it goes in rostack's `vault/`.

## Opinion

1. **Take the words as they are.** Never argue with taste or improve the quote. When they already said what they think, do not send a form. Otherwise ask once, all of it optional: a rating from 1 to 10, the best moment, what looked cheap or wrong, and what should always or never happen.
2. **Find the cause** in the real result: film strip, screenshots, settings, and the timeline in the code. Match each complaint to something measurable with [references/words.md](references/words.md): "stiff" is a feeling, "all joints start on the same frame" is a cause. Say how sure you are. If two fit, name both and test the cheaper one first.
3. **Record it** in `vault/results/<thing>.md`: one note per thing, newest try last, the usual fields with `type: result`, and `tries`, `first_rating`, `rating` when there are ratings. For each try: their words in quotes with the date, the few numbers and choices that matter, and **Keep** and **Change** with the cause of each. When they change their mind, mark the older advice as overturned, or it still steers the next try.
4. **Update `vault/taste.md`,** as below.
5. **Say in three lines** what you saved, which rule changed, and what the next try will do differently. Change the result itself only when they want that now. Do not write "approved" when they said "better".

## Taste

`vault/taste.md` is what everything new is measured against. Keep it under 40 rules.

```
- **Every ability has a wind-up you can point at.** rule, 2 times: slam v1, slam v2. Check: film strip shows the torso turned away before the strike.
```

- **For every future thing,** not this one: take the thing's name out. Does the rule still make sense?
- **`lean`**: seen once. **`rule`**: seen twice, or the user said always or never.
- **A check** that can fail. Without one the rule is only a wish.
- **Likes count as much as dislikes.**
- Merge rules about the same thing. When two conflict, write the one that fits both, or ask. Remove a rule the user overturns, and say so.
- The user's taste wins over `game-craft`, this skill and any reference.

## Mistake

Look in `vault/lessons.md` for the same kind first. Another file or number is still the same kind.

1. **First time:** one line there with the date, the mistake and the rule.
2. **Second time: make it impossible,** with the highest of these that works: structure (one owner, the wrong copy deleted), a type, a lint rule or test whose message says what to do instead, and only for judgment a line in the critic's check list.
   The check lives in the game, never in rostack: `tests/<name>.spec.luau` for rules, which `check.mjs` runs by itself, or a small `tests/<name>.mjs` that searches `src/`, with its command in the game's `CLAUDE.md`.
3. Show that the check fails on the old mistake. Then mark the lesson with what enforces it.

## Look back

1. Finish every result note with `state: open`, as in [references/refine.md](references/refine.md). Then look for corrections, things tried more than once, facts that were hard to find, skipped checks, and what worked the first time.
2. Keep only what will still be true in half a year **and** would change what you do.
3. Sort each into taste, mistake, or a [lasting note](../forge-mode/references/lasting-notes.md). A guess stays "not proven", with what would prove it.
4. With three or more rated results, compare the **first** ratings over time. If first tries do not get better, say so. A complaint that came back needs a check.
5. Mark what would help every Roblox game with `(general)`, and with proof offer once to share it through `rostack:forge-contribute`. An installed plugin is never edited from a game.
6. If the oldest `verified_on` among notes with a `docs` field is over 30 days ago, also do a [refresh](references/refresh.md).

Then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/vault.mjs" --check --game <game folder>` and report what was added, changed and dropped.

## Limits

An AI's score is not taste: agents report only faults that can be seen or measured, and beauty and feel are `PENDING_HUMAN`. One person's opinion is evidence about that person. Ideas may be learned from anyone; assets, code and sound need a license.
