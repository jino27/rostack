---
name: forge-contribute
description: Sends something back to the studstax project on GitHub with proof, such as a bug in studstax, the result of a test that was still open, a lesson other Roblox builders could use, or an improvement as a pull request. Use when the user wants to report a studstax problem, make an issue or pull request for studstax, test what is untested, share notes or results, or review what others sent in. Skip for bugs in the user's own game, and for Roblox or Claude Code faults.
argument-hint: "[what went wrong, a test such as T3, what to share, or: review <number>]"
---

# forge-contribute

Turn one experience into something the project can trust.

Input: $ARGUMENTS

**Issues and pull requests are public for good.** Nothing is posted before the user has seen the exact text and said yes to it. One yes covers one post.

| The user has | Becomes |
|---|---|
| studstax did something wrong | Issue: [bug](#write-it) |
| Time to try something nobody has tried | Issue: [test result](#test-something-open) |
| A fact, a rule or a recipe that helps every Roblox game | Issue: lesson |
| An idea | Issue: idea. Ask for the real task where it was missed |
| A fix or an improvement already made | [references/pull-request.md](references/pull-request.md) |
| The project itself, and something to judge | [references/review.md](references/review.md) |

The project's address is `repository` in `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`.

## 1. Is it studstax's?

Find the cause first. A mistake in the game's own code, a Roblox outage and a Claude Code fault belong elsewhere: say where. Claude being wrong once is a report only when a studstax file led to it, or should have prevented it. Name that file.

Search for the same thing before writing: `gh issue list -R <owner/name> --state all --search "<words>"`. If it exists, offer to add new proof there instead.

**A way around the guard, or anything a cheater or thief could use:** do not describe it in public. Open an issue that says only "security problem, please contact me".

## 2. Proof

A claim without proof is a lead. Collect what fits, and run it again now instead of trusting memory:

| Claim | Proof |
|---|---|
| It breaks | Shortest steps from a fresh folder, what was expected, what happened, the output. Repeated at least twice; say how often it failed |
| The test passed or failed | The exact words typed, what Claude did in order, and each *Expect* point with yes or no |
| It looks or feels better | Before and after from the same camera and moment, and who judged it |
| It is faster | Both numbers, the device, the method, at least three runs each |
| Roblox works this way | The docs page, or a small script with its output and the Studio version |
| The change works | A test that fails before it and passes after |

- **A failure is worth as much as a pass.** Never round "mostly worked" up to a pass.
- Say what you did not check. Say what a person saw, and what Claude only read.
- Never invent, tidy or translate output. Cut with `[...]`, and say so.
- One try by one person stays "one report". Only the project decides that something is confirmed.

## Test something open

Read `docs/testing.md` in the project, from the web or a fresh copy, because the installed one may be old. Offer two or three open tests that fit what the user has: no Studio, Studio, a phone, a second player. Say how long and what it may cost: each test uses the user's Claude plan.

Use a new session for the test itself. This one knows the expected answer, so it cannot be the test. Give the user the folder, the command and the exact words to type, and ask for what happened. Use a copy or an empty folder, never their only game.

## Write it

1. Write the text to a file outside Git, in the sections of the matching form in `.github/ISSUE_TEMPLATE/`. Plain words, one subject.
2. Add `node "${CLAUDE_PLUGIN_ROOT}/scripts/contribute.mjs" --facts`.
3. **Check it for private data:**

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/contribute.mjs" --scan <file>
   ```

   Replace what it finds, such as `C:\Users\you`. Then read it once more for what no script can see: real names, the game's name, place ids, unreleased plans, chat, other people's pictures. Look at every screenshot for names and open tabs. Leave game code out unless the user picks the lines.
4. Show the **whole** text, the address, and the account it will appear under (`gh auth status`). Ask once.
5. Send with `gh issue create -R <owner/name> --title "<title>" --body-file <file>`. Without `gh`, or when not signed in, give the link to `<repository>/issues/new/choose` and the text to paste. The user signs in, never you. Pictures are added by the user in the browser.
6. Give the link. Note it in the game's `vault/lessons.md` when it concerns the game.

## Sharing lessons

Look for notes marked `(general)` in the game's `vault/`. Offer only what would help a stranger's game: rewrite it without the game's name, keep its mark of how it is known, and attach the proof. The user's taste is theirs, so share a taste rule only when they ask to.

This improves the notes that studstax reads. It does not train Claude itself, so never promise that.
