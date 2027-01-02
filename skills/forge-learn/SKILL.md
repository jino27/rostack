---
name: forge-learn
description: Learns what good looks like in this game, so the next result starts better. Use when the user gives an opinion on something made ("I like it", "feels stiff", "too much", "7 out of 10"), corrects a repeated mistake, shares a video, link, picture or game to learn from, or asks to learn, remember, look back on the work, or refresh or update the notes. Skip for facts about code that the files already show.
argument-hint: "[your opinion, a link to study, refresh, or nothing to look back on this session]"
---

# forge-learn

Turn opinions, mistakes and good examples into notes that the next task reads first. This does not change the model. It works only because `forge-mode` reads the notes before making something.

Input: $ARGUMENTS

| You have | Do |
|---|---|
| The user's opinion on something made | [Opinion](#opinion) |
| A video, link, picture, repository or game to learn from | [references/study.md](references/study.md) |
| A mistake of yours | [Mistake](#mistake) |
| "Refresh", or a `[docs]` line that may be old | [references/refresh.md](references/refresh.md) |
| Nothing | [Look back](#look-back) |

Everything goes in the game's `vault/`. When working on rostack itself, it goes in rostack's `vault/`.

## Opinion

1. **Take the words as they are.** Never argue with taste, and never improve the quote. When the user has already said what they think, do not send them a form. Ask only for what is missing, in one message, and say that any of it can be skipped:
   - From 1 to 10, where 10 is the best game you know?
   - Which moment was best?
   - What looked cheap, wrong or boring?
   - Should every one of these always, or never, do something?
2. **Find the cause.** Look at the real result again: film strip, screenshots, settings. Match each complaint to something that can be seen or measured, with [references/words.md](references/words.md). "Stiff" is a feeling; "all joints start on the same frame" is a cause. Read the timeline in the code as well: a wind-up set to 0.5 s can still be invisible when its pose is never held. Write how sure you are of each cause. If two fit, name both and test the cheaper one first.
3. **Record it** in `vault/results/<thing>.md`, one note per thing and newest last. Use the usual note fields, with `type: result`, and add `tries`, `first_rating` and `rating` when there are ratings. For each try:
   - the user's words, in quotes, with the date
   - how it was made: the few numbers and choices that matter
   - **Keep**, **Change**, and the cause of each
4. **Update `vault/taste.md`.** See below.
5. **Say in three lines** what you saved, which rule changed, and what the next try will do differently. Change the result itself only when the user wants that now.

An opinion covers what the user saw. Do not write "approved" when they said "better".

## Taste

`vault/taste.md` is what everything new is measured against. It is read before making, so keep it under 40 rules.

```
- **Every ability has a wind-up you can point at.** rule, 2 times: slam v1, slam v2. Check: film strip shows the torso turned away before the strike.
```

- **Write the rule for every future thing,** not for this one. Take the thing's name out: does it still make sense?
- **`lean`**: seen once. Follow it, but the user may overturn it. **`rule`**: seen twice, or the user said always or never.
- **Give a check** that can fail. Without one the rule is only a wish.
- **Likes count as much as dislikes.** What worked is what the next first try starts from.
- **A conflict** with an older rule usually means both are right in different places. Write the rule that fits both, or ask.
- Merge instead of adding. Remove a rule when the user overturns it, and say so.
- The user's taste wins over `game-craft`, this skill and any reference.

## Mistake

1. First time: one line in `vault/lessons.md` with the date, the mistake and the rule.
2. Second time: make it impossible. Use the highest step that works:
   1. Structure: one owner, one way to do it, and the wrong copy deleted.
   2. A type, so that the wrong code does not pass the check.
   3. A lint rule or a test whose message says what to do instead.
   4. Only for judgment: a line in the critic's check list, with an example of the failure.
3. Show that the new check fails on the old mistake. Then mark the lesson with what enforces it.

## Look back

For the end of a task or a session, or when asked.

1. Go through the conversation for: corrections, things tried more than once, facts that were hard to find, checks that were skipped, and what worked the first time.
2. Keep a finding only if it will still be true in half a year **and** would change what you do. Drop what a note already says.
3. Sort each into taste, mistake, or a lasting note as in `forge-mode`. A guess stays a guess: write "not proven" and what would prove it.
4. With three or more results that have ratings, compare the **first** ratings over time. Are first tries getting better? If not, say so: the notes are not being read, or they are wrong. Look for a complaint that came back; it needs a check, not another reminder.
5. Mark with `(general)` what would help every Roblox game, so it can be moved to rostack later. With proof, offer once to share it through `rostack:forge-contribute`. An installed plugin is never edited from a game.

6. If the oldest `verified_on` among notes with a `docs` field is over 30 days ago, also do a [refresh](references/refresh.md).

Then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/vault.mjs" --check --game <game folder>` and report what was added, changed and dropped.

## Limits

- An AI's score is not taste. Agents may report only faults that can be seen or measured. Beauty and feel are `PENDING_HUMAN`.
- One person's opinion is evidence about that person. Players may differ: see the playtest workflow.
- Ideas may be learned from anyone. Assets, code and sound need a license.
