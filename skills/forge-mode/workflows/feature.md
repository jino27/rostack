# Feature workflow

1. **Trace.** Find the code, remotes and Studio objects the feature touches. `node "${CLAUDE_PLUGIN_ROOT}/scripts/map.mjs" query "<words>" --game <game folder>` lists them with file and line.
   *Done when* you can name the owner of each: server, client, shared or Studio.
2. **Shape.** Write the types first: server state, what each remote carries, and the settings both sides share. When something has phases, such as idle, winding up, striking and recovering, give it one named state instead of several true-or-false values that can contradict each other. For a consequential design, compare two shapes and keep the simpler one that meets the done-checks.
3. **Variants.** When look or feel decides, and the user has not chosen a direction, run [prototype.md](prototype.md) before building the real thing. Finishing one idea and then replacing it costs more.
4. **Rules.** Put logic that does not need the engine in `src/shared` as plain Luau. Write a failing test for it in `tests/`, see it fail, then make it pass. Test what the player would notice, such as "a second use inside the cooldown is refused".
5. **Server.** Validate the request, then apply the rules.
6. **Client.** Input and feedback, started by what the engine reports.
7. **Independent review** when a remote was added or changed, which nearly every ability does: start the `studstax:forge-reviewer` agent, as in step 6 of `forge-mode`. Fix what you can reproduce.
8. **Studio check.** Run every done-check that needs the engine, including the refusals. With networking, run it with two players.
9. **Feel.** Ask the user to play it. Save their words with `studstax:forge-learn`. When they dislike it, name the cause before changing numbers: most bad feel comes from how the motion or effect is built.

Skip a step only when the feature has nothing in it, and say so. Each step ends with a passing check before the next begins. If the scope grows, stop and restate the goal.
