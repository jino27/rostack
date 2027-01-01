# Saved data workflow

Mistakes here destroy players' progress, so this always gets the alignment summary and the reviewer. Live data is never touched without asking each time.

1. **Write the shape** as a type, with a version number and defaults. Save only what cannot be worked out again. Use few stores and one key per player, such as `User_123`, so that related values are saved together.
2. **Choose the module.** Reuse a maintained one that locks sessions, or the one the game has. Do not write your own without a reason. Adding a package asks first.
3. **Rules in plain Luau, with tests:** defaults, upgrades from every older version, limits, and damaged data.
4. **Load and save.**
   - If loading fails, never continue with defaults and save them. Tell the player, and do not save.
   - Lock the session, so that two servers never hold the same player.
   - Save at intervals, when the player leaves, when the server closes, and right after a purchase.
   - Use `UpdateAsync` when the new value depends on the old one. Retry with growing waits, in order for each key. A failed call may still have saved.
5. **Changing the shape later.** Add a version and an upgrade step; keep reading the old one. Old servers keep running during an update, so they must survive the new data, or be restarted first. Plan how to go back.
6. **Test** in a separate test place with test keys: new player, returning player, quick rejoin, failed load, failed save, server closing, old version.
7. **Deletion requests.** Keep the user id in the key, so that a player's data can be found and removed.

Report what happens in each failure, and the evidence for it.
