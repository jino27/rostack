// PreToolUse hook. Asks the user before calls that permission rules cannot describe.
//
// It reads text, so it prevents accidents. It does not stop a disguised command.
// Roblox's own limits and a separate pilot place cover the rest.

import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SHELL_TOOLS = new Set(["Bash", "PowerShell", "Monitor"]);

const DELETES = /(?<![\w-])(rm|rmdir|unlink|del|erase|rd|ri|remove-item|shred)(?![\w-])|\s-delete\b/i;
const IN_VAULT = /(?<![\w-])vault(?![\w-])/i;
const GIT_CLEAN = /\bgit\b[^|;&\n]*\sclean\b/i;
const DRY_RUN = /\s(-\w*n\w*|--dry-run)\b/;

const PLACE_OR_MODEL = /\.rbx([lm]x?)?(?!\w)/i;
const WRITES =
  /(?<![\w-])(cp|mv|tee|dd|install|rename|truncate|copy|move|copy-item|move-item|rename-item|set-content|add-content|clear-content|out-file|new-item|cpi|mi|rni|sc|ac|clc|ni|curl|wget|invoke-webrequest|iwr)(?![\w-])|\bsed\b[^|;&\n]*\s-\w*i|\brojo(\.exe)?["']?\s[^|;&\n]*\bbuild\b|>/i;

const PUBLISHES = /publish|save_?place|upload/i;
const SAVED_DATA = /data_?store|memory_?store/i;
const CREATES_ASSETS = /create_?(asset|place)/i;

// Returns the reason to ask, or null when the call may go ahead.
export function reasonToAsk({ tool_name: tool = "", tool_input: input = {}, cwd = "" }) {
  if (SHELL_TOOLS.has(tool)) return shellReason(String(input.command ?? ""), cwd);
  if (/^mcp__.+__execute_luau$/.test(tool)) return luauReason(input);
  return null;
}

function shellReason(text, cwd) {
  // Hiding output is not writing a file.
  const command = text.replace(/\d?>+\s*(&\d|\/dev\/null|\$null)/g, "");
  if (DELETES.test(command) && (IN_VAULT.test(command) || IN_VAULT.test(cwd))) {
    return "This command may delete notes in the vault.";
  }
  if (GIT_CLEAN.test(command) && !DRY_RUN.test(command)) {
    return "git clean permanently deletes files that Git does not track.";
  }
  if (PLACE_OR_MODEL.test(command) && (WRITES.test(command) || DELETES.test(command))) {
    return "This command may overwrite or delete a Roblox place or model file.";
  }
  return null;
}

function luauReason(input) {
  // Join strings built from pieces, so "Save" .. "Place" is read as "SavePlace".
  const code = JSON.stringify(input).replace(/\\?["']\s*\.\.\s*\\?["']/g, "");
  if (PUBLISHES.test(code)) return "This Studio script mentions publishing, saving or uploading.";
  if (SAVED_DATA.test(code)) return "This Studio script mentions saved player data.";
  if (CREATES_ASSETS.test(code)) return "This Studio script mentions creating an asset or place.";
  if (!/^(client|server)$/i.test(String(input.datamodel_type ?? ""))) {
    return "This Studio script runs in Edit mode, so its changes stay in the place.";
  }
  return null;
}

function main() {
  const reason = reasonToAsk(JSON.parse(readFileSync(0, "utf8")));
  if (!reason) return;
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: `studstax guard: ${reason}`,
      },
    }),
  );
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    main();
  } catch (error) {
    // Exit code 2 blocks the call, including on versions without "onFailure".
    console.error(`studstax guard failed, so it blocked this call: ${error.message}`);
    console.error("If this keeps happening, turn off the studstax plugin and report the error.");
    process.exitCode = 2;
  }
}
