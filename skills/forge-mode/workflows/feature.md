# Feature workflow

1. **Trace.** Find the code, remotes and Studio objects the feature touches.
   *Done when* you can name the owner of each: server, client, shared or Studio.
2. **Shape.** Write the types first: server state, what each remote carries, and the settings both sides share. For a consequential design, compare two shapes and keep the simpler one that meets the done-checks.
3. **Variants.** When look or feel decides, and the user has not chosen a direction, run [prototype.md](prototype.md) before building the real thing. Finishing one idea and then replacing it costs more.
4. **Rules.** Put logic that does not need the engine in `src/shared` as plain Luau. Write a failing test for it in `tests/`, see it fail, then make it pass. Test what the player would notice, such as "a second use inside the cooldown is refused".
5. **Server.** Validate the request, then apply the rules.
6. **Client.** Input and feedback, started by what the engine reports.
7. **Studio check.** Run every done-check that needs the engine, including the refusals. With networking, run it with two players.
8. **Feel.** Ask the user to play it. Save their words with `rostack:forge-learn`. When they dislike it, name the cause before changing numbers: most bad feel comes from how the motion or effect is built.

Skip a step only when the feature has nothing in it, and say so. Each step ends with a passing check before the next begins. If the scope grows, stop and restate the goal.
