---
id: purchases
type: research
status: active
domain: saved data
tags: [robux, processreceipt, developer-product, pass, gamepass, trial, refund, loot-box, random-items]
aliases: ["Purchases"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "EL4CTEO/roblox-skills"]
docs: ["production/monetization/developer-products.md", "production/monetization/passes.md", "production/monetization/paid-random-items.md", "production/monetization/regional-pricing.md", "cloud-services/data-stores/player-data-purchasing.md"]
docs_commit: 5ed90bf
related: ["[[data-stores]]"]
---

# Purchases

- **One `ProcessReceipt` in the whole game,** on the server. [docs]
- **Paid but received nothing, or received twice** → record the `PurchaseId` together with the reward. Answer `PurchaseGranted` only once that record is saved; otherwise `NotProcessedYet`. [docs]
- **A free trial gave permanent items** → passes can have trials. Use `GetPassOwnershipAsync`, and give permanent rewards only when `Owned` is true. [docs]
- **The price is wrong for some players** → prices differ by region. Read the price at run time; never type it. [docs]
- **Random items for Robux, or for currency bought with Robux** → show the odds first, and check `ArePaidRandomItemsRestricted` for each player. [docs] If the check fails, treat the player as restricted. [reported]
- **Refunds:** refunded passes are taken back by Roblox. Rewards from products are in your own data, so taking them back is your work. [reported]

Order of work: the `purchases` workflow.
