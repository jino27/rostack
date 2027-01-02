// UserPromptSubmit hook. In a Roblox game, reminds Claude which studstax skill fits the message.
//
// Skill descriptions alone were not enough: in the evaluation of 2027-01-02, forge-mode started in
// 1 of 6 requests that needed it. It sorts nothing itself, because people write in every language.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const REMINDER = `studstax: this is a Roblox game. First tool call: the Skill tool with the skill that fits the owner's message, before reading files.
- wants something built, changed or improved, also in vague words; something is broken; why does the game or Roblox do this; "continue" -> studstax:forge-mode. If the result could differ clearly: explain what you understood, ask several questions, and change no file before the answer
- more, less or better of something you just made -> make the change, then studstax:forge-learn in this same turn
- an opinion on a result, good or bad, a change of mind, or happy at last -> studstax:forge-learn
- asks for a retro, what went wrong, or what should go better next time -> studstax:forge-learn
- says that you or earlier work did something wrong -> fix it, then studstax:forge-learn in this same turn, also the first time
- wants an overview or map of the game, or asks what is connected or still untested -> studstax:forge-map
- asks what you meant, what happened, or which command to use -> studstax:forge-help
- one exact value or name to change, or a question the code here answers -> no skill
A skill already guiding this work stays in charge; do not load it again. After an answer to your own questions, go on with its next step.`;

function isGame(folder) {
  return existsSync(join(folder, "vault", "taste.md")) || readdirSync(folder).some((file) => file.endsWith(".project.json"));
}

try {
  const { prompt = "", cwd } = JSON.parse(readFileSync(0, "utf8"));
  // A typed command already says which skill to use.
  if (!prompt.trimStart().startsWith("/") && isGame(process.env.CLAUDE_PROJECT_DIR || cwd)) console.log(REMINDER);
} catch {
  // Without the reminder the session still works.
}
