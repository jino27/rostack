# Purchases workflow

Real money is involved. It always gets the alignment summary and the reviewer. Creating products, changing prices and publishing ask each time. Read Roblox's current rules first. Load the `studstax:game-craft` skill and read `economy.md`.

1. **Choose the kind.** A pass is bought once and kept. A developer product can be bought again. A subscription repeats.
2. **Saved data must work first.** See [saved-data.md](saved-data.md).
3. **Passes:** the server checks ownership when the player joins and after a purchase.
4. **Developer products:** one `ProcessReceipt` for the whole game, on the server.
   - Look up the `PurchaseId`. If it was already granted and saved, answer `PurchaseGranted`.
   - Otherwise grant it and record the id in the same save.
   - Answer `PurchaseGranted` only after the save succeeded. Otherwise answer `NotProcessedYet`, and Roblox asks again.
   - Never grant from `PromptProductPurchaseFinished`, or because a client says so.
5. **Random items** follow the rules in `economy.md`.
6. **Test** without real money in Studio: success, cancel, the same receipt twice, leaving during the purchase, failed save, unknown product.

Show the real price from Roblox instead of a typed number. Say exactly what the buyer gets.
