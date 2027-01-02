---
id: ADR-0001-small-searchable-vault
type: decision
status: active
domain: studstax
tags: [vault, knowledge, search, obsidian]
aliases: ["ADR-0001: A small vault, found by search"]
created: 2027-01-02
updated: 2027-01-02
sources: ["the first master prompt, section 17 (Git, 19d10b5)", "lihfolk-cy/v2-vault"]
related: ["[[index]]"]
---

# ADR-0001: A small vault, found by search

**Context.** The master prompt asks for a knowledge base in `vault/` that is read before larger work. Until 2027-01-02 it held only the source registry, and no workflow could find anything in studstax's own vault from a game folder. The user noticed that it was missing.

**Decision.**

- Short Markdown notes, one subject each, with Obsidian links. Each line says how it is known.
- `scripts/vault.mjs` searches studstax's vault and the game's vault together, and prints only the matching lines. It also checks the notes.
- `forge-mode` searches before larger work and records what it learned afterwards.
- Each new game gets its own `vault/` with an index and a glossary.

**Alternatives.**

- Copy or install v2-vault's 1,300 notes. Too much to check, and its plugin runs a PowerShell hook with the execution policy bypassed.
- Put the knowledge in skills. Every listed skill costs space in every session.
- Let Claude search with plain text search. It misses a note when the words differ, such as "lag" and "performance".

**Consequences.** Notes must stay short and be checked again when Roblox changes. A `[reported]` line is a lead, not a fact.

**Would change this:** the search often misses, or the notes are not used on real tasks.
