# Bug workflow

1. **Reproduce.** Get the failure on demand, and save the output. If it cannot be reproduced, report what you tried and ask for what is missing.
2. **Rule out the usual three:** the wrong place is open, Studio has old code because Rojo is not connected, or the code is being read on the wrong side (server or client).
3. **Find the cause.** Search both vaults for the symptom in plain words; many engine traps are listed there. Then halve the space between "works" and "fails" until one line or value explains the failure. State the cause in one sentence, and predict something else it would break. Check the prediction. When evidence rules out a theory, revert every edit made for it.
4. **Fix the cause**, where the bad value is made. A nil check or a wait that hides it is not a fix. Then search for every other place with the same fault, and fix those too. If the cause took long to find, add the one cheap message that would have shown it at once.
5. **Prove it.** Run the same reproduction. Add a test that fails without the fix when plain Luau can show it.

After two failed fixes, stop editing. Write down what both fixes assumed, and test that.

Report the cause, the fix, and the failing and passing output.
