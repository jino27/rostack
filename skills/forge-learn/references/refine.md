# Refined until liked

The first version fell short, and the user steered it: "more lighting", "more fluid", "make it better". Save the distance between the first version and the last, so that the next first version starts where this one ended.

## While they steer

Make the change. Then at once, because a session can end without warning, add one line to `vault/results/<thing>.md` under the current try, with `state: open`. One edit, no questions and no report.

```
- "make it more fluid" -> size and transparency eased over 0.3 s instead of appearing at once
```

Their exact words on the left, what you changed with numbers on the right. Also write down what did not help.

## When they are satisfied

Signs: "perfect", "love it", "that's it", "good, next", "commit it", or they thank you and turn to something else. In the same turn:

1. **Compare the first version with the last** in the result note, from the note, the code and Git:

   | They had to ask for | First version | Final version | Why the first one missed it |
   |---|---|---|---|

   The reason is one of three. **Ignored:** taste, `game-craft` or the vault already said it; name the line. **Not known:** nothing said it. **Could not be known:** only the user could decide, so write the question to ask next time instead of a rule.
2. **Write "Start from":** 3 to 6 lines with the final numbers and layers.
3. **One rule in `vault/taste.md` for each thing they asked for,** for every future thing, with a check that the *first* version can fail: "Every effect has a light that fades with it. Check: the first version creates a light." Never put two wishes in one sentence, or one gets lost. Write what must be *there*. Merge only with an older rule about the same thing, and raise `lean` to `rule` when it came back. *Ignored* twice becomes a check, as under "Mistake".
4. **Copy each rule that holds for any game** (light, easing, amount of detail usually do; this game's theme does not) to the user's own file, which every game reads: usually `~/.studstax/taste.md`. `vault.mjs "<words>" --taste --game <game folder>` prints the exact path. Create it when it is missing.
5. Set `state: accepted` with their words, or `accepted: not said` if they moved on in silence. Set `corrections` to how many they needed: it should fall with each new thing of the kind, and if it does not, say so.
6. **Say in three lines** what the first version missed, which rules are new, and where the next one starts.

What was *not known* and would help any Roblox builder gets `(general)`, and one offer of `studstax:forge-contribute`.

A note still `state: open` from an earlier session: ask once whether they were happy with it, together with your other questions, then finish these steps.
