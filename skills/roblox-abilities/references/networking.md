# Networking

## Request

- Use a `RemoteEvent`. The client sends nothing but the request itself. The server ignores any argument that arrives.
- The server checks, in this order, and each refusal has a test:
  1. The player is not sending too fast. Count requests before doing any other work.
  2. The character exists, has a `Humanoid`, and its health is above 0.
  3. The cooldown has passed.
- Start the cooldown **before** the first yield. Otherwise two requests in the same wind-up both pass.
- Key server state by player, and clear it on `PlayerRemoving`.

## Result

- Wait the shared wind-up. Then check again that the same character is still alive and in the game.
- Take the position from the server's copy of the character at that moment.
- Find candidates with `workspace:GetPartBoundsInRadius(position, radius, overlapParams)`, and leave out the attacker.
- It returns parts, so one target comes back many times. Collect unique `Humanoid`s first, then damage each once.
- A part's bounds can touch the circle while the target stands outside it. When the rule is "within R studs", also compare the distance to the target's root part.
- `Humanoid:TakeDamage()` does nothing to a target with a `ForceField`, which includes new spawns.
- Damage comes from server settings.

## Moving a target

- A loose target near a player is usually simulated by that player's computer, which can ignore or delay what the server sets (tested). Call `SetNetworkOwner(nil)` on its root part first, after checking `CanSetNetworkOwnership()`.
- Skip anchored targets.
- When an effect ends by timer, such as getting up, let only the newest hit's timer act.
- When you hold a player's speed or jump, give back the newest value another script set, not the one you saved.

## Testable without Studio

Put these in plain Luau in `src/shared`, with the current time and positions passed in as arguments: "is it ready", "when is it ready again", "is this request too fast", "is this distance in range".

## Cooldown icon

- Send the end time in `workspace:GetServerTimeNow()` time, which the client can compare with its own call to the same function.
- The client may show a guessed cooldown at once. The server's answer replaces it.
- On a refusal, send the real end time so the icon shows the truth.

## Remote types

`UnreliableRemoteEvent` can lose or reorder messages, and drops any over 1,000 bytes. Use it only for effects that may be lost, never for requests or results.

Effects need no remote when the marker drives them: an animation played by a player on their own character replicates to everyone.
