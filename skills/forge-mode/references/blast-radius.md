# What else could this break?

For a change to something that other things use: a shared module, a remote, saved data, a settings value, a tag, a name, an animation, or a Studio object. Searching for callers is the start, not the answer. The danger is in what a search does not show.

Start with what the code shows, then look where it stops:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/map.mjs" affected <file>... --game <game folder>
```


| Changed | Hidden users |
|---|---|
| A name | Strings, attributes, tags, `WaitForChild("...")`, Studio objects, markers inside animations |
| A remote | Old servers and clients that run the last version during an update; what a cheater can now send |
| Saved data | Players who last played months ago; old servers still writing the old form; going back to the older version |
| A shared number | The picture that shows it, such as a ring for the radius; text in the UI; enemies; balance elsewhere |
| Timing, such as a wind-up | Animation markers, sound, server wait, cooldown icon, enemies that react to it |
| A module that starts by itself | Order of loading; running twice; a player who joined before it |
| A Studio object | Streaming: it may be absent on the player's device. Scripts that find it by name |
| Cleanup | Respawn, leaving in the middle, ten at the same time |

**Then find the one fact that makes the change safe,** such as "only the server writes this table". Prove it: run a test or a small script, or show the line. "I think so" counts as unproven, and so does an explanation that sounds right.

**Report** the fact and how far it is proven, each real risk with its file and how to check it, and what you looked at and cleared.
