# Economy and rewards

## Principles

1. **Sources and sinks.** List every way currency enters and leaves. When more enters than leaves, prices lose meaning. When too little enters, play feels like work.
2. **Value is time.** Convert every price into minutes of normal play. Compare prices in minutes, not in coins.
3. **Calculate before tuning.** Expected value is each reward times its chance, added up. Multiply by attempts per hour to get income per hour.
4. **Simulate.** A short script plays a casual, a regular and a heavy player for 30 days and prints their balance and progress.
5. **Growth.** Costs rise faster than income, so new goals take longer, but each tier still brings a new kind of fun, not only bigger numbers.
6. **Good sinks are wanted:** looks, convenience, experiments. Taxes and repairs feel like punishment.
7. **Events add currency.** Estimate the amount first, and plan a sink with it.
8. **Few currencies.** Add one only when it protects something the others cannot.
9. **Reward what you want to see.** Players do whatever pays best, even if it is boring. Find the best-paying action and make sure it is fun.
10. **Trading multiplies mistakes.** One duplicated item can ruin an economy. Add it last.

## Paid items

- Sell looks, convenience and content. Selling power in a competitive game drives others away.
- Show the real price and the exact result. No fake discounts or countdowns.
- **Paid random items:** anything random bought with Robux, or with currency that can be bought, must show every outcome and its chance in numbers before purchase, adding up to 100%. Paid luck boosts must show the changed chances. Check `PolicyService:GetPolicyInfoForPlayerAsync()` and hide them when `ArePaidRandomItemsRestricted` is true. Read the current policy each time: it changes.

## In Roblox

- The server owns every balance and every roll. Clients only ask.
- All prices, rewards and chances sit in one shared table that a test can read.
- Log each gain and spend with a reason, so that the real sources and sinks can be compared with the plan.

## Check

- A table lists each source and sink with its amount per hour.
- The simulation is saved with its output, and the longest wait is acceptable to the user.
- Chances add up to 100% in a test, and the shown chances come from the same table.
- No loop of buying and selling makes a profit.
- Spending twice at the same moment does not go below zero.

## Sources

Roblox, [Balance virtual economies](https://create.roblox.com/docs/production/game-design/balance-virtual-economies) and [Paid random items](https://create.roblox.com/docs/production/monetization/paid-random-items), checked 2027-01-02; Unity, [Game economy guide](https://unity.com/how-to/design-balanced-in-game-economy-guide-part-3), in summary. Value as time and the three simulated players are common practice without a source here.
