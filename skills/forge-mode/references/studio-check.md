# Studio check

Use Studio's own MCP tools. They appear only in a session opened in the game's folder, after the user turns on **Enable Studio as MCP server** and **Quick connect** in Studio's Assistant settings. Without them, mark the check `PENDING_STUDIO` and write the steps for the user to do by hand.

## 1. Confirm the place

- Call `list_roblox_studios`. The `placeId` must equal the one in `servePlaceIds`. Otherwise stop and ask.
- Start every script that changes anything with `assert(game.PlaceId == <id>, "wrong place")`.
- The Studio id changes when a place closes, so list again after a restart.
- Check the play state. Leave a playtest that the user started alone.
- Confirm that Studio has the current code: compare one changed script's `Source` with the file.

## 2. Start

- **One player:** `start_stop_play`.
- **Two players:** call `StudioTestService:ExecuteMultiplayerTestAsync(2, args)` from `execute_luau` in Edit mode. It runs the scripts in the place, waits until the server calls `EndTest(report)`, and returns the report. Add temporary test scripts under one clear name prefix, and remove them in the same call, also when the test fails.
- Edit mode changes the place, so the guard asks the user each time. Say what the script does before running it.

## 3. Act

Use real input (`user_keyboard_input`) where the done-check is about input. Calling the server function directly skips the part being tested. Report scripted actions as scripted.

To test something that happens *during* a wait, log the order of events, and lengthen the shared setting on the server during play. Respawning took about 0.6 s and a kick about 1.2 s (measured 2027-01-01), so a short wait can end before they do.

Include the refusals: too soon, out of range, dead, sent too fast. Add a control that should fail, so a pass means something.

## 4. Collect evidence

- Read values from the side that owns them: health on the server, effects on each client.
- Save numbers, output and captures in `evidence/`.
- A minimized Studio captures menus but no 3D view. If the picture is blank, check that before blaming the code.
- Judge motion on film: `video_capture`, then tile the frames into one picture. Stills hid stiff targets and white cracks.
- A screenshot proves looks at one moment. Timing needs logged times.
- Changes made in Client or Server disappear when play stops. Changes made in Edit stay.

## 5. Stop and clean up

Stop the playtest you started. Remove your test objects, then search for their prefix and report how many are left. Leave Studio open.

## Syncing

- Start Rojo from Rokit's copy: `~/.rokit/bin/rojo serve`.
- On connecting, Rojo deletes anything in a code folder that is not in the files. Objects in `Content` are left alone.
- After installing another version of the Rojo plugin, Studio must restart. `list_plugin_guis` shows the version in use.
