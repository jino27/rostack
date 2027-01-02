# Pull request

For a fix, a new test, a note or a clearer text.

1. **Small and wanted.** One subject per request. For a new skill, a new dependency or a change of behavior, open an issue first and wait for an answer.
2. **Work on a real copy.** The installed plugin is replaced by updates, so changes there are lost.
   - Not the owner: `gh repo fork <owner/name> --clone`, in a new folder. It makes a public copy under the user's account, so ask first.
   - Then a branch with a short name, such as `fix-vault-search`. Never work on `main`.
3. **Read `CLAUDE.md` in the copy.** It has the rules, and a table of which checks follow which change.
4. **Show the fault first.** Write or find the test that fails. Save its output. Then change as little as possible, and save the output of the same test passing. Text in a skill cannot be tested like code: give a before and after from a fresh session, with the same words typed.
5. **Notes in `vault/`:** mark each new line. `[docs]` needs its page in the `docs` field. Something the contributor tried is `[shared]`, with a link to the proof. Copied text or ideas need their source and license in `THIRD_PARTY_NOTICES.md`. No Roblox place or model files, no asset packs.
6. **Run the checks,** then look at the whole change once as a stranger would.
7. **Check it for private data,** after the last commit:

   ```
   node scripts/contribute.mjs --scan-diff upstream/main
   ```

   `upstream` is the name `gh repo fork` gives the original project. In the owner's own copy it is `origin/main`. The check also finds a commit that would show the user's email. Changing a commit that is already pushed does not take the email back, so check before pushing.
8. **Fill in** `.github/pull_request_template.md` and scan that text too. Show the user the text, the list of files and the account. Ask once for pushing and opening together.
9. `git push -u origin <branch>`, then `gh pr create -R <owner/name> --title "<title>" --body-file <file>`. Give the link.
10. **Afterwards** the checks run on GitHub, for a first contribution only after the owner allows it. Fix what fails in the same branch. Never merge it yourself unless the user owns the project and asks.
