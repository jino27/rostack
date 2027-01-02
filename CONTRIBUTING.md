# Helping studstax

You do not need to write code. The most useful thing is trying what nobody has tried.

| You have | Do |
|---|---|
| 15 minutes and Claude Code | Run an open test from [docs/testing.md](docs/testing.md) |
| A problem | Report it, with the steps and what you saw |
| A lesson from your game | Share it. With proof it can become a note that studstax reads |
| An idea | Open an issue with the "Idea" form |
| A fix | Send a pull request |

The easy way: type `/forge-contribute` in Claude Code and say what you have. It collects the proof, looks for private data, and shows you everything before it posts. Or use the [forms](https://github.com/jino27/studstax/issues/new/choose).

## Proof

Say what you did, what you saw, and how often. Before and after is best. Say what you did not check. A failed test is a good result. One report is a start; something counts as confirmed when it was repeated here, or by two people independently.

## Your first pull request

You need Git, [Node.js](https://nodejs.org) 24 or later and Claude Code. There is nothing to install or build.

1. Fork the repository on GitHub, then get your copy:

   ```
   git clone https://github.com/<you>/studstax.git
   cd studstax
   node --test "scripts/*.test.mjs"
   ```

2. Change something, and try it in a copy of a game, never in your only one:

   ```
   claude --plugin-dir <your studstax folder>
   ```

3. Run the checks for what you changed: the table in [CLAUDE.md](CLAUDE.md).
4. Say in `CHANGELOG.md` what changes for the people who use it, and open the pull request.

| Folder | Holds |
|---|---|
| `skills/` | What Claude reads. `forge-mode` is the main one, with its workflows |
| `vault/` | Notes about Roblox, each with its source and how sure it is |
| `scripts/` | The programs behind the commands, each with its test |
| `hooks/`, `agents/` | What starts by itself, and the reviewer |
| `templates/game/` | What a new game folder gets |
| `docs/` | Design, research and open tests |
| `evals/` | A comparison with plain Claude Code. Not run yet |

## Rules

- Issues and pull requests are public. Leave out names, emails, keys, unreleased plans and other people's work.
- Security problems, such as a way around the guard, go in a [private report](https://github.com/jino27/studstax/security/advisories/new). See [SECURITY.md](SECURITY.md).
- Be kind: see the [code of conduct](CODE_OF_CONDUCT.md).
- One subject per pull request. For a new skill or a change of behavior, open an issue first.
- [CLAUDE.md](CLAUDE.md) says which checks to run. The same tests run on GitHub, on Windows, Linux and macOS.
- studstax uses the [MIT License](LICENSE). By sending something you confirm that you may share it, and that it may be published under that license. You keep your copyright.
