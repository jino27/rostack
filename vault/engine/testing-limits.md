---
id: testing-limits
type: research
status: active
domain: testing
tags: [studio-test, playtest, multiplayer, flaky, jest, network-simulator]
aliases: ["What a test can and cannot show"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["TabooHarmony/roblox-brain", "EL4CTEO/roblox-skills"]
related: ["[[studio-connection]]", "[[data-stores]]", "[[performance-costs]]"]
---

# What a test can and cannot show

- **Fails only live** → Studio has no real distance, crowd or phone. Get times from the live path first: sent, received, applied, shown. [reported]
- **The network simulator** adds delay, jitter and loss. It does not add server load or a slow phone. [reported]
- **The device simulator** changes the screen and touch, not the speed. [reported]
- **Tests pass, game broken** → the tests called the server function directly. Use each action once through the real client, and read the client's errors. [reported]
- **Breaks on the third use** → tests start fresh. Use it at least five times, also after death and re-equip. [reported]
- **Sometimes fails** → time, chance or order is hidden inside. Pass the time and a seeded `Random` in, and wait for a condition instead of a fixed pause. [reported]
- **Green, but nothing ran** → a passing run needs at least one test. Check the count. [reported]
- **People to test every feature with:** someone who joins late, leaves halfway, dies during it, and a second player. [reported]
