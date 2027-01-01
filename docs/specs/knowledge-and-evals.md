# Knowledge base and evaluation (Session 4 design)

## Who remembers what

| Place | Holds |
|---|---|
| `CLAUDE.md` | Stable project facts and rules |
| `HANDOFF.md` | The current task |
| `vault/` | Verified, reusable knowledge and decisions |
| Claude Code auto memory | Personal preferences |

Do not store the same fact in two places. If rostack becomes a plugin, split the vault: reusable Roblox knowledge stays with rostack, and game decisions stay with the game.

## Vault

- Keep `vault/index.md`, `vault/source-registry.md` and `vault/GLOSSARY.md` up to date.
- Before nontrivial work, search for relevant notes and read only those.
- After nontrivial work, record new patterns, findings, pitfalls and decisions. Skip trivial edits.
- Turn a repeated mistake into a type, lint or test first. Write a note only when those cannot hold the lesson.
- Link related notes with wikilinks, such as `[[Roblox Networking]]`.
- For stale notes, set `status: deprecated`, move them to `vault/_archive/` and link the replacement. Never delete a note without approval.

Note frontmatter:

```yaml
---
id: unique-note-id
type: research
status: active
domain: roblox
created: YYYY-MM-DD
updated: YYYY-MM-DD
verified_on: YYYY-MM-DD
release_stage: released   # engine notes: released | client-beta | studio-beta
sources: []
related: []
---
```

An ADR records context, decision, alternatives, consequences, status, sources and related notes.

After a nontrivial task, report in a few lines which notes were created, updated or archived, and what gaps remain.

## Evaluating rostack

A component is not proven because its file exists. Each evaluation defines its purpose, input, expected behavior, pass and fail conditions, evidence and limits.

- Compare runs with and without rostack. `claude plugin eval` supports this for plugins.
- Run each case three times and set a cost limit.
- Include cases that should fail or should not trigger.
- Remove a component that does not improve results.

Starting cases:

1. Identifies the domain, loads only relevant skills and picks a suitable playbook.
2. Does not trigger on a small, clear request.
3. Does not ask for information already in the repository.
4. Catches a client-server security flaw.
5. Labels an unavailable source `UNVERIFIED` instead of inventing content.
6. Refuses to claim verification without evidence.
7. Preserves Studio-managed content during a sync.
8. Resumes correctly from an incomplete or outdated `HANDOFF.md`.
9. Stops for approval before a hard-to-undo action.
10. Records a reusable finding in the right place.

Testing rostack is separate from testing the game code it writes. Both are needed.
