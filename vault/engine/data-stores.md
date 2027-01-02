---
id: data-stores
type: research
status: active
domain: saved data
tags: [datastore, save, load, updateasync, session-lock, duplication, progress, bindtoclose, leaderboard, memorystore]
aliases: ["Data stores"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain"]
docs: ["cloud-services/data-stores/index.md", "cloud-services/data-stores/best-practices.md", "cloud-services/data-stores/error-codes-and-limits.md", "cloud-services/data-stores/player-data-purchasing.md", "cloud-services/data-stores/versioning-listing-and-caching.md", "cloud-services/memory-stores/index.md", "reference/engine/classes/GlobalDataStore.yaml", "reference/engine/classes/DataModel.yaml"]
docs_commit: 5ed90bf
related: ["[[purchases]]", "[[testing-limits]]", "[[remotes-and-trust]]"]
---

# Data stores

- **Coins are doubled** → `UpdateAsync` may run its function again when another server wrote in between. Inside it, only compute the new value: no granting and no remotes. [reported] It must not wait. [docs]
- **"Failed", but the player got it** → a failed call may still have saved. Give each grant an id, and read back before trying again. [docs]
- **Progress is lost at shutdown** → `BindToClose` has 30 seconds in total. Save all players at the same time, not one after another. [docs]
- **A Studio test changed real players** → with Studio access on, Studio uses the live stores. Turn it on only in a separate test game. [docs]
- **The backup is missing** → only the first write to a key in each UTC hour makes a version. Later writes in that hour replace it. [docs]
- **`KeyThrottled`** → one key allows 25 MB read and 4 MB written per minute. Split a key that every server uses. [docs]
- **A save fails on data that looks fine** → `NaN`, infinity, an Instance, or broken text in one field fails the whole write. Check before saving. [reported]
- **Two servers hold one player** → lock the session. Use a maintained module, or the full method in Roblox's purchase guide. [docs]
- **A trade loses or copies an item** → there is no save across two keys. Write a transfer record with an id first, make each side skip work already done for that id, and finish open records at the next start. [reported]
- **Offline earnings are paid twice** → compute and stamp "last seen" in the same `UpdateAsync`. Cap the hours. [reported]
- **MemoryStore is temporary.** Keep the truth in a data store. [docs]
- **Messages between servers can be lost** → treat `MessagingService` as a hint, not a record. [reported]

Order of work: the `saved-data` workflow.
