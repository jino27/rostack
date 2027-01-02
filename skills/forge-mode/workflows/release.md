# Release workflow

Publishing is the user's action, and asks every time. Your work is to make it safe.

1. **What changes** for the player, in a few lines. Draft the update notes.
2. **Checks:** every feature that `map.mjs` shows as never tested or changed since its test, static checks, Studio checks with two players, the reviewer. No `PENDING_STUDIO` on anything that touches saved data, purchases or networking.
3. **Clean:** no test scripts, prefixes, debug keys, free money or test ids. Every animation, sound and image is uploaded and allowed in this game. Place ids are right.
4. **Devices:** a real phone, a gamepad and a slow connection, or listed as not tested.
5. **Old servers.** They keep running the old version. Is the saved data readable by both? If not, plan a restart.
6. **Way back.** Name the version to return to, and who does it. Saved data cannot be rolled back with the place.
7. **Listing:** the content questionnaire, icon, picture and description match the game.
8. **The user publishes** at a time when they can watch. Give the exact steps.
9. **Watch** errors, crashes, frame rate, purchases and player numbers for the first hour and the next day. Decide beforehand what triggers going back.

Report what was checked, what was not, and the way back.
