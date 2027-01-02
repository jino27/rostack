---
id: publishing
type: research
status: active
domain: release
tags: [publish, update, restart, subplace, old-servers, asset-permission]
aliases: ["Publishing"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain"]
docs: ["projects/update-games.md", "scripting/security/access-control.md"]
docs_commit: 5ed90bf
related: ["[[data-stores]]", "[[purchases]]"]
---

# Publishing

- **Fixed, but players still have the bug** → saving to Roblox is not publishing, and old servers keep running the old version until they close or are restarted. [docs]
- **Restart** can wait 1 to 60 minutes for players to finish, and can target only old servers. [docs]
- **The fix disappeared** → someone published from a Studio window opened earlier. Close old windows. [reported]
- **Which version is live?** → log `game.PlaceVersion` at server start. [reported]
- **Players enter locked or test places** → set place access to "Secure within universe only". [docs]
- **Pictures or sounds missing live** → not uploaded, still in review, or not allowed for the game's owner. Upload under the account or group that owns the game. [reported]

Publishing is always the user's own action.
