# Security

## Report a problem

Please do not open a public issue. Use **[Report a vulnerability](https://github.com/jino27/studstax/security/advisories/new)**: only the maintainer can read it. Say what you did, what happened, and which version of studstax and Claude Code you have. Leave out keys, cookies and other people's data.

studstax is made by one person in free time. You will get an answer, but not within a promised time. Only the newest version gets repairs.

## What belongs here

- A command or Studio script that does something risky and that the guard should have asked about
- Text in an issue, a web page, a model or a note that makes studstax act as if you had asked for it
- A check for private data in `/forge-contribute` that lets something through
- Code made with studstax's advice that lets players cheat, when the advice itself is wrong

## What to know before you install it

- **The guard prevents accidents. It is not a security boundary.** Keep Claude Code's own permission prompts on.
- **Three small scripts run by themselves,** all in `scripts/`: `guard.mjs` before shell commands and Studio tools, `handoff.mjs` when a session starts, and `route.mjs` with each message you send. They run on your computer and send nothing. `route.mjs` stays silent outside Roblox game folders.
- **`/forge-learn retro` reads Claude Code's log of your session** on your computer. What it prints becomes part of your conversation with Claude.
- **Nothing is posted for you** without showing you the full text first and waiting for a yes.
