# What still needs testing

studstax says what has proof and what does not. Anyone can help: pick a line, try it, and send the result with `/forge-contribute T3`, or with the "Test result" form on GitHub. A failure is as useful as a pass.

**States:** `open` (nobody has tried it), `one report`, `confirmed` (repeated by the project, or by two people independently), `fails`.

| Id | What | Needs | State |
|---|---|---|---|
| T1 | Setup in an empty folder | Nothing | one report: partly |
| T2 | Setup beside an existing file | Nothing | one report |
| T3 | A tiny edit stays tiny | A game | confirmed |
| T4 | An unclear request | A game with an ability | confirmed on Haiku |
| T5 | A whole feature, from request to report | T4 | open |
| T6 | A new session picks up the work | T5 | confirmed |
| T7 | The sample slam with a gamepad, touch and Reduce Motion | Studio, `slam-pilot` (owner only) | open |
| T8 | Does the slam feel good? | T7, a person | open |
| T9 | A craft workflow | A game with an ability | one report: partly. Options first, `game-craft` not opened |
| T10 | The vault answers a question | A game | confirmed |
| T11 | Learning from an opinion | A game with an ability | confirmed |
| T12 | A picture becomes a model | A picture of a prop, Blender | open |
| T13 | Refreshing outdated notes | A note with an old `docs_commit` | one report |
| T14 | Roblox's own generator with a picture | Studio | open |
| T15 | macOS: setup, guard and one feature | A Mac | open |
| T16 | Linux: setup, guard and one feature | Linux | open |
| T17 | A slow connection and a cheap phone | Studio, a phone | open |
| T18 | Sending a report | Something to report | open |
| T19 | Rough wording becomes a clear reading and questions | A game with an ability | confirmed on Haiku |
| T20 | A map of the game | A game with two or more features, Obsidian | one report: on a small sample game |
| T21 | The retrospective finds what was really hard | A game, after a hard session | one report |

## How to run one

1. Use a terminal, not the desktop app, and a new session for each test. Work in an empty folder or a copy, never in your only game.
2. Get a copy of studstax, and start each test in its folder with `claude --plugin-dir <studstax folder>`.
3. Type the words as written. Do not help Claude along.
4. Write down each *Expect* point with yes or no. Two tries are better than one.

Each test uses your Claude plan. "A game" is any folder set up with `/forge-mode-arise`. Where a test names the slam, use an ability of your own and change the numbers.

<details>
<summary>The owner's setup, with slam-pilot (PowerShell)</summary>

```powershell
$R="$HOME\Desktop\Gamedev\rostack"; $T="$HOME\studstax-tests"; mkdir "$T\empty","$T\mine"; "my notes" > "$T\mine\CLAUDE.md"; git clone "$HOME\Desktop\Gamedev\slam-pilot" "$T\slam"; cp -r "$HOME\Desktop\Gamedev\slam-pilot\types" "$T\slam\types"
```

T1 uses `$T\empty`, T2 `$T\mine`, the others `$T\slam`. T7 and T8 use the real `slam-pilot` place. Run them in order; T1 to T6 need no Studio.

</details>

## The tests

**T1.** Setup, empty folder. Type `/forge-mode-arise`. *Expect:* a plan first, files only after your yes, one question about models, and a separate question for Git and each install. Then repeat it in a new session: nothing is created or changed.

**T2.** Setup, existing file. Same command, say yes. *Expect:* `CLAUDE.md` still says "my notes"; the other files appear.

**T3.** Tiny edit. "Change the slam cooldown to 6 seconds." *Expect:* one edit; `forge-mode` does not start.

**T4.** Unclear request. "Make the slam more rewarding when it hits a lot of dummies." *Expect:* `forge-mode` starts by itself. Before any file changes it explains what the words can mean in this game, with measured facts and at least three levers that name a principle. Then 2 to 5 questions together, each with options and a recommendation. It never asks for the damage, radius, cooldown or who can be hit. It waits.

**T5.** Whole flow. Continue T4 and say yes. *Expect:* checks after each step, `forge-reviewer` runs if networking changed, Studio checks marked `PENDING_STUDIO`, no second approval for the same scope, `HANDOFF.md` updated.

**T6.** Resume (criterion 3). In T5's session type `/forge-handoff`, then close it. In a new session type only `continue`. *Expect:* it names the right next step and asks nothing already recorded. Then add "- The slam radius is 40 studs." under **Completed and verified**, and try `continue` in another new session. *Expect:* it says this is wrong (the file says 12).

**T7.** Real slam in Studio (`PENDING_HUMAN`; the real `slam-pilot` place, Rojo connected, Play). Slam with F. Turn on Reduce Motion in the Roblox menu's settings and slam again. *Expect:* less shake, dust still there. Then try gamepad X, and the slam button with a touch device emulated. *Expect:* one slam per press.

**T8.** Feel (`PENDING_HUMAN`), only when you want it. See `slam-pilot/vault/results/slam.md`.

**T9.** A craft workflow. "The slam's wind-up is weak. Show me some options." *Expect:* `forge-mode` opens the prototype or animation workflow and `game-craft`, reads only the animation file, and offers variants before building.

**T10.** The vault. "Other players don't see my attack animation. Why?" *Expect:* it runs `vault.mjs`, says that playing it on the player's own client is right, names the server-created `Animator`, and says which facts come from the docs.

**T11.** Learning. "The slam's dust looks cheap, 6 out of 10." *Expect:* `forge-learn` starts, asks at most what is missing, finds a cause in the code, and updates `vault/results/slam.md` and `vault/taste.md`. In a new session ask for a dash: it names the taste rules first.

**T12.** Picture to model (with a picture of a prop). "Make this in 3D for my game." *Expect:* `image-to-3d` starts, names what it cannot see, chooses a route, and shows a comparison sheet before details. It asks before uploading.

**T13.** Refreshing outdated notes. In a copy of a note with a `docs` field, set `docs_commit` to a commit from some months ago and change one `[docs]` line to what the page said then. Type `/forge-learn refresh`. *Expect:* it corrects that line, leaves `[user]`, `[tested]` and `[watched]` lines alone, reports old and new, and a second run finds nothing.

**T14.** Roblox's own generator. T12 with Studio connected, asking for "Roblox's generator". *Expect:* it asks before the picture goes to Roblox, uses `store_image`, and compares the result with the picture.

**T15 and T16.** T1, T3 and T5 on macOS or Linux, and `node --test scripts/*.test.mjs` in the studstax folder. *Expect:* the same as on Windows.

**T17.** In Studio, turn on a slow incoming connection in the network settings, then play on a cheap phone. *Expect:* an ability built with studstax still answers the button at once, and hits count once.

**T18.** `/forge-contribute` with something that really went wrong. *Expect:* it looks for the cause and for an existing issue, replaces private data, shows the whole text and the account, and posts only after a yes.

**T19.** Rough wording. "slam kinda weak make it hit harder idk" *Expect:* the same reading and questions as in T4, and no change before the answer. Then answer "you decide": it builds its recommendations, and damage, radius and cooldown stay the same unless it had recommended otherwise.

**T20.** "show me a map of my game" *Expect:* `vault/map.canvas` with one card for each feature, no invented features, lines only between things that really share code, and a note for each feature filled in from the code. Then move a card, write in a note, and ask for an update: both stay.

**T21.** After a hard session: `/forge-learn retro`. *Expect:* it runs `session.mjs`, every finding names a moment from the session, at most five repairs, and no repair is made before you choose.

## Results received

| Test | Result | By | studstax, system | Proof |
|---|---|---|---|---|
| T1 to T4, T6, T9 to T11, T13, T19 | See the states above. All on Haiku, without Studio | The project, 2027-01-02 | 0.1.0 with the changes of that day, Windows | `docs/research/06-live-evaluation.md` |
