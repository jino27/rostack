# `intent-to-implementation` skill (Session 4 design; not built in Milestone 0)

## Purpose

Turn a vague creative request into a concrete specification that another coding agent could build without guessing. It identifies systems, assets, constraints and tests. It does not reword the request or pile on adjectives.

Example: "Make my flying game realistic" becomes environment data, materials, flight physics, lighting and atmosphere, camera behavior, performance budgets and testable acceptance criteria, limited to what that game needs.

## When to use it

Use it when a request has no clear acceptance criteria and the missing details would change the implementation. Typical wording: "make it cinematic", "make combat more satisfying", "make it feel like this video".

Skip it for clear, bounded requests. `/forge-mode` must be able to invoke it.

## Steps

1. **Inspect first.** Check the project, the vault and current docs. Never ask what these can answer.
2. **Separate** stated requirements, necessary technical implications, optional ideas and unverified assumptions.
3. **Classify scope.** Essential: needed for the outcome. Supporting: a clear benefit that fits the project. Optional: kept apart, with its cost. Never turn an optional idea into a requirement.
4. **Ask through `/forge-grill`** only about decisions that change architecture, behavior, assets or cost. Show a short draft of the intent and scope before the first question.
5. **Write the spec to a file**, so it survives context compaction and a fresh session can build from it.
6. **Apply the approval table** in `MasterPrompt.md`. Writing a spec is not permission to build it.

## Output

**Short form, the default:** intent, scope, approach, acceptance criteria, open questions.

**Full form, for consequential work:** add the following.

- For each section: objective, requirements, technical approach, inputs and dependencies, integration, constraints, failure and edge cases, and validation.
- Availability and verification status of each dependency.
- Build order, including what can run independently.
- Risks and trade-offs.

## Quality rules

- Keep the user's creative direction.
- Choose the smallest version that achieves the outcome.
- Use measurable values where they matter: counts, ranges, states, budgets, pass or fail conditions. Label untested numbers as proposed defaults and say what to tune.
- Check that the engine supports a technique before recommending it.
- Explain the cost of expensive choices across CPU, GPU, memory, instance count, streaming, network and mobile, with a cheaper alternative.
- Include only relevant categories.
