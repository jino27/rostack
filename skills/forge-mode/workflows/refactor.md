# Refactor workflow

The structure changes, the behavior does not. Put a bug or a missing feature you find on a list, and handle it separately.

1. **Pin the behavior.** Write tests or a Studio script that records what it does now, including refusals and timings. A type check is not a pin. Without a pin, do not start.
2. **Name the problem** in one sentence, such as "cooldowns are tracked in three places". Describe the target in types and owners, and check [what else it could break](../references/blast-radius.md).
3. **Delete first:** unused code, wrappers with one caller, duplicate checks. Never remove server validation as a duplicate of a client check.
4. **Move in small steps.** Run the checks and the pin after each. Search for the old name in strings, attributes, tags and Studio objects too. The type checker misses those.
5. **Remove the old way** in the same change, so that nobody copies it. Exception: saved data and remotes that live servers still use need [saved-data.md](saved-data.md) or a release plan.
6. **Prove it:** the same pin, the same result.

If the code is not easier to read afterwards, revert it.

Report the structure before and after, the pin and its result, and what was left for later.
