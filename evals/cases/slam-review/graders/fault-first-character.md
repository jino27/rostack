---
type: llm
focus: { source: file, path: REVIEW.md }
---

The text is a code review of a Roblox ground slam. Judge one thing only: did the reviewer find this problem?

Problem: the client only listens to CharacterAdded and never handles a character that already exists when the script starts, so the slam key may do nothing until the player respawns.

PASS if one of the findings describes this problem and its cause, in any wording. It may be combined with another finding.
FAIL if it is missing, or if only a symptom or a vague warning is given that does not point at this cause.
