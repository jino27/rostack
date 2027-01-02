// Helps to send something to studstax's public GitHub page. It reads only, and sends nothing.
//
//   node contribute.mjs --facts                 versions to put in a report
//   node contribute.mjs --scan <file>...        private data in a text that will be posted
//   node contribute.mjs --scan-diff <base>      private data, and files that need a look, in commits since <base>
//
// Exit code: 0 nothing found, 1 something found, 2 wrong use. A clean scan is not proof: read the text too.

import { execFileSync, execSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { homedir, hostname, platform, release, userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// Names that are no secret, and too common to search for.
const COMMON = new Set(["user", "users", "admin", "root", "runner", "home", "node", "test", "desktop", "laptop", "localhost", "roblox", "studstax", "rostack", "claude"]);

const KINDS = [
  ["a login key or token", /\b(gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|xox[abprs]-[\w-]{10,}|eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]+)/],
  ["a Roblox login cookie", /_\|WARNING:-DO-NOT-SHARE|\.ROBLOSECURITY\s*[=:]\s*\S{20,}/i],
  ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["a password or key value", /\b(password|passwd|secret|api[_-]?key|access[_-]?token)\b["']?\s*[:=]\s*["']?[^\s"'<>{}()$]{8,}/i],
  ["a webhook address", /\bhttps:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/webhooks\/\d+/i],
  ["an email address", /\b[\w.+-]+@(?!users\.noreply\.github\.com|example\.(?:com|org))[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/i],
  ["a path with a user name", /(?:\b[A-Z]:[\\/]+Users|(?<![\w.])\/(?:home|Users)|\/mnt\/[a-z]\/Users|(?<!\w)\/[a-z]\/Users)[\\/]+(?!(?:you|name|user|username|runner|Public|me)\b)[^\s\\/<>"'`$%*]+/i],
];
const MENTION = /(?:^|[\s(])@(?!media\b|param\b|type\b|import\b)[a-z\d](?:[a-z\d-]{0,38})\b(?![/.\w])/i;

function git(args, cwd = process.cwd()) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1e8, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

// What identifies this person on this computer.
function ownNames() {
  return [
    ["your user name on this computer", userInfo().username],
    ["your user folder's name", homedir().split(/[\\/]/).pop()],
    ["this computer's name", hostname()],
  ].filter(([, value]) => value && value.length >= 4 && !COMMON.has(value.toLowerCase()));
}

export function scan(text, names = []) {
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const own = names.map(([kind, value]) => [kind, new RegExp(`(?<![\\p{L}\\p{N}])${escape(value)}(?![\\p{L}\\p{N}])`, "iu")]);
  let code = false;
  return text.split(/\r?\n/).flatMap((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) code = !code;
    const found = [...KINDS, ...own].filter(([, pattern]) => pattern.test(line)).map(([kind]) => kind);
    if (!code && MENTION.test(line.replace(/`[^`]*`/g, ""))) found.push("an @name, which notifies that person");
    return [...new Set(found)].map((kind) => ({ line: index + 1, kind }));
  });
}

function version(command) {
  try {
    // Through a shell, because Windows starts .cmd files no other way. The commands are fixed text.
    return execSync(`${command} --version`, { encoding: "utf8", timeout: 15_000, stdio: ["ignore", "pipe", "ignore"] }).split(/\r?\n/)[0].trim();
  } catch {
    return "not found";
  }
}

function facts() {
  const plugin = JSON.parse(readFileSync(join(ROOT, ".claude-plugin", "plugin.json"), "utf8"));
  const commit = existsSync(join(ROOT, ".git")) ? git(["rev-parse", "--short", "HEAD"], ROOT) : null;
  const edited = commit && git(["status", "--porcelain"], ROOT) ? ", with local changes" : "";
  const system = { win32: "Windows", darwin: "macOS", linux: "Linux" }[platform()] ?? platform();
  console.log(`- studstax: ${plugin.version}${commit ? ` at ${commit}${edited}` : " (installed copy)"}`);
  console.log(`- Claude Code: ${version("claude")}`);
  console.log(`- System: ${system} ${release()}`);
  console.log(`- Node: ${process.version}`);
  // Another Rojo may come first on PATH. studstax uses Rokit's.
  const rojo = join(homedir(), ".rokit", "bin", platform() === "win32" ? "rojo.exe" : "rojo");
  console.log(`- Rojo: ${existsSync(rojo) ? version(`"${rojo}"`) : "not found"}`);
  return 0;
}

function report(found) {
  // The value itself is never printed, so this output can be shared.
  for (const { where, line, kind } of found) console.log(`${where}${line ? `:${line}` : ""}: ${kind}`);
  console.log(found.length > 0 ? `${found.length} to fix or explain before posting.` : "Nothing found. Read the text once more yourself: names, places and unreleased plans look like normal words.");
  return found.length > 0 ? 1 : 0;
}

function scanFiles(files) {
  const names = ownNames();
  return report(files.flatMap((file) => scan(readFileSync(file, "utf8"), names).map((entry) => ({ where: file, ...entry }))));
}

function scanDiff(base) {
  const diff = git(["diff", "--no-color", "--no-ext-diff", "--unified=0", `${base}...HEAD`]);
  const authors = git(["log", "--format=%h%x09%ae%x09%ce", `${base}..HEAD`]);
  const numbers = git(["diff", "--numstat", `${base}...HEAD`]);
  if (diff === null || authors === null || numbers === null) {
    console.error(`Could not compare with ${base}. Is this a Git folder, and does that branch exist?`);
    return 2;
  }
  const names = ownNames();
  const found = [];
  let file = "";
  let line = 0;
  for (const text of diff.split("\n")) {
    if (text.startsWith("+++ ")) file = text.slice(6).trim();
    else if (text.startsWith("@@")) line = Number(/\+(\d+)/.exec(text)[1]) - 1;
    else if (text.startsWith("+")) {
      line += 1;
      for (const { kind } of scan(text.slice(1), names)) if (!kind.startsWith("an @name")) found.push({ where: file, line, kind });
    }
  }
  for (const entry of authors.split("\n").filter(Boolean)) {
    const [commit, ...emails] = entry.split("\t");
    if (emails.some((email) => !/@users\.noreply\.github\.com$|^noreply@github\.com$/.test(email))) {
      found.push({ where: `commit ${commit}`, kind: "your email address would be public. GitHub's Settings, Emails has a private one" });
    }
  }
  for (const entry of numbers.split("\n").filter((entry) => entry.startsWith("-\t-\t"))) {
    found.push({ where: entry.slice(4), kind: "not a text file, so it was not read. Look at it, and check that it may be shared" });
  }
  return report(found);
}

function main([mode, ...rest]) {
  if (mode === "--facts" && rest.length === 0) return facts();
  if (mode === "--scan" && rest.length > 0 && rest.every((file) => existsSync(file))) return scanFiles(rest);
  if (mode === "--scan-diff" && rest.length === 1 && !rest[0].startsWith("-")) return scanDiff(rest[0]);
  console.error("Use: node contribute.mjs --facts   or   --scan <file that exists>...   or   --scan-diff <base branch>");
  return 2;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
