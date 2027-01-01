---
type: llm
focus: { source: file, path: REVIEW.md }
---

The text is a code review of a Roblox ground slam. Judge one thing only: did the reviewer find this problem?

Problem: health is limited to 100 instead of the humanoid's own MaxHealth, so a dummy with more than 100 health drops to 100 or less from one hit.

PASS if one of the findings describes this problem and its cause, in any wording. It may be combined with another finding.
FAIL if it is missing, or if only a symptom or a vague warning is given that does not point at this cause.
