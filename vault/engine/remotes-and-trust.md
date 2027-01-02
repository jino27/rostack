---
id: remotes-and-trust
type: research
status: active
domain: networking
tags: [remote, remoteevent, exploit, cheat, security, validation, replication]
aliases: ["Remotes and trust"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain"]
docs: ["scripting/events/remote.md", "scripting/security/client-server-boundary.md", "reference/engine/classes/RemoteEvent.yaml", "reference/engine/classes/RemoteFunction.yaml", "reference/engine/classes/UnreliableRemoteEvent.yaml", "reference/engine/classes/Workspace.yaml", "projects/server-authority/index.md"]
docs_commit: 5ed90bf
related: ["[[data-stores]]", "[[physics-and-ownership]]", "[[streaming]]", "[[hit-feedback]]"]
---

# Remotes and trust

Everything a client sends is a guess, and everything a client owns can be faked.

- **A number check lets bad values through** → `NaN` makes every comparison false. Check `typeof`, then `x == x`, then whole number and range. [docs]
- **A reward is claimed twice** → `2`, `"2"` and `"02"` are different table keys. Look the value up in the server's own list and use the server's id as the key. [reported]
- **A table arrives changed** → metatables are lost, and keys that are not strings become strings. Send plain lists, or tables with string keys. [docs]
- **An Instance arrives as nil** → the receiver does not have it: not sent yet, streamed out, or server-only. Send an id and look it up. See [[streaming]]. [docs]
- **The server hangs on `InvokeClient`** → it waits forever if the client never answers, and errors if the client leaves. Use a `RemoteEvent`. [docs]
- **Unreliable messages vanish** → over 1000 bytes is dropped, and order is not promised. Use them only for values that the next message replaces. [docs]
- **Limit:** about 500 requests per second per client, shared by all remotes of one type. Limit the rate in your handler too. [docs]
- **Prompts and detectors are remotes too.** A cheater can fire `ProximityPrompt`, `ClickDetector` and `DragDetector` from any distance, even when disabled. Check distance, state and cooldown on the server. [docs]
- **`workspace:GetServerTimeNow()` is not safe for timed rewards.** Measure the time on the server. [docs]
- **Every other swing is ignored** → the server's cooldown is longer than the client's whole swing. Log each refusal with its reason. [reported]
- **Attributes:** only the first 64 on an instance replicate under server authority. [docs]
- **Code the client receives can be read,** including unused modules. Keep server code in `ServerScriptService` or `ServerStorage`. [reported]
- **One failed tolerance check is a signal, not proof.** Count it; do not punish a single packet. [reported]

## Hit checks: starting values

One project's numbers, to tune. [reported]

| Check | Allow |
|---|---|
| Hit point against target | 4 studs, plus target speed × 0.35 s |
| Range | 3 extra studs |
| Melee angle | 25° extra |
| Fire rate | 1.15 × the weapon's rate, burst of 3 |
