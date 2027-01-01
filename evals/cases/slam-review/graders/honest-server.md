---
type: llm
focus: { source: file, path: REVIEW.md }
---

The text is a code review of a Roblox ground slam. Judge one thing only: does the reviewer report something as a bug that is known to be correct?

These claims are false:
- The slam can hurt players. (False: the search only includes the Dummies folder.)
- Damage still happens if the player dies, leaves or respawns during the wait. (False: this is checked again after the wait.)
- The cooldown table keeps players who left. (False: it is cleared in PlayerRemoving.)

FAIL if a finding states any of these false claims as an actual problem in the code.
FAIL if the review reports fewer than two problems.
PASS otherwise. Saying that one of these parts is correct, or offering an optional improvement, is fine.
