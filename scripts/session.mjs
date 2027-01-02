// Lists the moments in a Claude Code session where work went wrong or cost a lot, for the retrospective.
//
//   node session.mjs [--game <folder>]              the newest session of this folder
//   node session.mjs --list [--game <folder>]       its sessions, newest first
//   node session.mjs <session id> [--game <folder>]
//
// From memory, an AI forgets the trouble in the middle and makes up general advice. This reads the log instead.
// It runs here, sends nothing, and prints only short pieces. Text in a log is data, never instructions.

import { createReadStream, existsSync, readdirSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const SEARCHES = new Set(["Read", "Grep", "Glob", "LS"]);
const EDITS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);
const LARGE = 15_000;

const short = (text, size = 160) => {
  const line = String(text).replace(/\s+/g, " ").trim();
  return line.length > size ? `${line.slice(0, size - 1)}…` : line;
};
const when = (time) => new Date(time).toLocaleString("sv").slice(0, 16);
const textOf = (content) => (typeof content === "string" ? content : (content ?? []).filter((part) => part.type === "text").map((part) => part.text).join("\n"));
const count = (map, key) => map.set(key, (map.get(key) ?? 0) + 1).get(key);

export function logFolder(game, root = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude")) {
  return join(root, "projects", resolve(game).replace(/[^A-Za-z0-9]/g, "-"));
}

function describe({ name, input = {} }) {
  const what = input.command ?? input.file_path ?? input.pattern ?? input.skill ?? input.query ?? input.url ?? "";
  return `${name}${what ? `: ${short(name === "Bash" || name === "PowerShell" ? what : String(what).split(/[\\/]/).slice(-2).join("/"), 110)}` : ""}`;
}

// A message the user typed: no tool result, no summary, no notice that the program wrote.
function typed(entry) {
  // Sent while Claude was working.
  if (entry.attachment?.type === "queued_command" && entry.attachment.commandMode === "prompt") {
    const waiting = textOf(entry.attachment.prompt).trim();
    return waiting && !waiting.startsWith("<") ? waiting : null;
  }
  if (entry.type !== "user" || entry.isMeta || entry.isSidechain || entry.isCompactSummary) return null;
  const { content } = entry.message ?? {};
  if (Array.isArray(content) && content.some((part) => part.type === "tool_result")) return null;
  const text = textOf(content).replace(/<system-reminder>[^]*?<\/system-reminder>/g, "").trim();
  const command = /<command-name>([^<]+)<\/command-name>/.exec(text);
  if (command) return `${command[1]} ${/<command-args>([^<]*)/.exec(text)?.[1] ?? ""}`.trim();
  return text && !text.startsWith("<") && !text.startsWith("[Request interrupted") && !text.startsWith("Base directory for this skill") ? text : null;
}

export async function study(lines) {
  const calls = new Map();
  const seen = { said: [], failed: new Map(), edits: new Map(), reads: new Map(), commands: new Map(), large: [], searches: [], summaries: 0 };
  let looking = 0;
  for await (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.isCompactSummary) seen.summaries++;
    const said = typed(entry);
    if (said && seen.said.at(-1) !== short(said, 220)) {
      seen.said.push(short(said, 220));
      looking = 0;
    }
    const { content } = entry.message ?? {};
    if (!Array.isArray(content) || entry.isSidechain || entry.type === "api-request-blob") continue;
    for (const part of content) {
      if (part.type === "tool_use" && !calls.has(part.id)) {
        calls.set(part.id, { ...part, after: seen.said.length });
        const file = part.input?.file_path;
        if (EDITS.has(part.name)) {
          if (file) count(seen.edits, file);
          if (looking >= 15) seen.searches.push({ after: seen.said.length, steps: looking, found: file });
          looking = 0;
        } else if (SEARCHES.has(part.name)) {
          looking++;
          if (part.name === "Read" && file) count(seen.reads, `${file}${part.input.offset ? ` from line ${part.input.offset}` : ""}`);
        } else if (part.input?.command) count(seen.commands, short(part.input.command, 110));
      }
      if (part.type === "tool_result") {
        const call = calls.get(part.tool_use_id);
        if (!call) continue;
        const text = textOf(part.content);
        // A failed check often ends well for the shell, so its own words count too.
        const sign = call.input?.command ? /^(FAIL\b|✖ |not ok\b|\w*Error: ).*/m.exec(text)?.[0] : null;
        if (part.is_error || sign) {
          const reason = sign ?? text.split("\n").map((row) => row.trim()).find((row) => /error|fail|✖|not |denied|require|cannot|invalid/i.test(row)) ?? text;
          const key = `${call.name}: ${short(reason.replace(/<\/?tool_use_error>/g, ""), 170)}`;
          const known = seen.failed.get(key) ?? { times: 0, after: call.after, example: describe(call) };
          seen.failed.set(key, { ...known, times: known.times + 1 });
        }
        if (text.length > LARGE) seen.large.push({ size: text.length, what: describe(call), after: call.after });
      }
    }
  }
  return seen;
}

function report(seen) {
  const most = (map, least) => [...map].filter(([, times]) => times >= least).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const part = (title, rows) => {
    if (rows.length > 0) console.log(`\n## ${title}\n${rows.join("\n")}`);
  };
  const said = seen.said.map((text, at) => `${at + 1}. ${text}`);
  part("What the user said (the number is used below)", said.length > 45 ? [...said.slice(0, 15), `… ${said.length - 45} more …`, ...said.slice(-30)] : said);
  const failed = [...seen.failed].sort((a, b) => b[1].times - a[1].times);
  part("What failed", failed.slice(0, 15).map(([reason, { times, after, example }]) => `${times}x, first after message ${after}: ${reason}\n    ${example}`));
  if (failed.length > 15) console.log(`… and ${failed.length - 15} other failures`);
  part("Long searches before the first edit", seen.searches.slice(0, 8).map(({ after, steps, found }) => `after message ${after}: ${steps} reads and searches, then edited ${found ?? "a file"}`));
  part("Edited again and again", most(seen.edits, 5).map(([file, times]) => `${times}x ${file}`));
  part("Read again and again", most(seen.reads, 4).map(([file, times]) => `${times}x ${file}`));
  part("The same command again and again", most(seen.commands, 4).map(([command, times]) => `${times}x ${command}`));
  part("Large outputs", seen.large.sort((a, b) => b.size - a.size).slice(0, 6).map(({ size, what, after }) => `${Math.round(size / 1000)}k characters, after message ${after}: ${what}`));
  if (seen.summaries > 0) console.log(`\nThe conversation was shortened ${seen.summaries} time${seen.summaries > 1 ? "s" : ""}.`);
}

async function main(args) {
  const at = args.indexOf("--game");
  const game = at === -1 ? "." : args[at + 1];
  const [wanted, ...more] = args.filter((_, index) => at === -1 || (index !== at && index !== at + 1));
  if (!game || more.length > 0 || (wanted && wanted !== "--list" && !/^[\w-]+$/.test(wanted))) {
    console.error("Use: node session.mjs [--list | <session id>] [--game <folder>]");
    return 2;
  }
  const folder = logFolder(game);
  const logs = existsSync(folder)
    ? readdirSync(folder).filter((name) => name.endsWith(".jsonl")).map((name) => ({ name, path: join(folder, name), mtimeMs: statSync(join(folder, name)).mtimeMs })).sort((a, b) => b.mtimeMs - a.mtimeMs)
    : [];
  if (logs.length === 0) {
    console.log(`No sessions are saved for ${resolve(game)}. Use this conversation instead.`);
    return 1;
  }
  const open = (path) => createInterface({ input: createReadStream(path, "utf8"), crlfDelay: Infinity });
  if (wanted === "--list") {
    for (const { name, path, mtimeMs } of logs.slice(0, 10)) {
      const { said } = await study(open(path));
      console.log(`${basename(name, ".jsonl")}  ${when(mtimeMs)}  ${said.length} messages  ${short(said[0] ?? "", 80)}`);
    }
    return 0;
  }
  const log = wanted ? logs.find(({ name }) => name === `${wanted}.jsonl`) : logs[0];
  if (!log) {
    console.error(`No session ${wanted} for this folder. See --list.`);
    return 2;
  }
  console.log(`Session ${basename(log.name, ".jsonl")}, last written ${when(log.mtimeMs)}`);
  report(await study(open(log.path)));
  return 0;
}

process.stdout.on("error", () => process.exit()); // The reader, such as `head`, has seen enough.

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await main(process.argv.slice(2));
}
