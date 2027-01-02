// A map of a Roblox game, read from its code: features, and what connects them.
//
//   node map.mjs                          overview: features, shared pieces, loose ends
//   node map.mjs query "<question>"       everything about the things named in a question
//   node map.mjs explain <name>           one file, remote, setting, key or object, and every connection to it
//   node map.mjs path <a> <b>             how one thing reaches another
//   node map.mjs affected [<file>...]     features that a change can reach. Without files: what Git says has changed
//   node map.mjs update                   write the map into the vault, for Obsidian: linked notes, map.canvas, map.md
//   node map.mjs watch                    update again after every change of the code
//   node map.mjs tested <feature>         the feature was tested as its note says, with the code as it is now
//
// Each takes --game <folder>. Questions always read the code as it is now, so an old map cannot mislead.
// Inspired by graphify: ask the map instead of reading every file, and say what is found and what is guessed.
// It reads text with patterns and runs nothing. Names built while the game runs stay invisible to it.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SKIP = new Set([".git", "node_modules", "types", "Packages", "ServerPackages", "DevPackages", "build", "vault", "evidence"]);
// What a module does for its feature. "SlamSettings" and "SlamServer" both belong to "Slam".
const ROLES =
  /(Client|Server|Service|Controller|Handler|Manager|System|Settings|Config|Rules|Math|Scale|Effects?|Visuals?|Vfx|Sounds?|Audio|Icon|Ui|UI|Gui|Hud|Menu|View|Animations?|Events?|Remotes?|Requests?|Results?|Data|Store|Types|State|Util(?:itie)?s?|Helpers?|Trail|Feedback|Reward|Targets?|Info)$/;
const PLACES = new Set(["src", "server", "client", "shared", "tests", "test", "common", "modules", "services", "controllers"]);
const COMMON_FILES = /^(Main|Init|init|Loader|Bootstrap|Start)$/;

function walk(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return SKIP.has(entry.name) || entry.name.startsWith(".") ? [] : walk(path);
    return /\.luau?$|\.(model|meta)\.json$/.test(entry.name) ? [path] : [];
  });
}

// Comments become spaces, so that line numbers stay right and examples in them are not taken for code.
export function withoutComments(text) {
  return text.replace(/--\[(=*)\[[^]*?\]\1\]|--[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\[(=*)\[[^]*?\]\2\]/g, (found) =>
    found.startsWith("--") ? found.replace(/[^\n]/g, " ") : found,
  );
}

const lineOf = (text, at) => text.slice(0, at).split("\n").length;
const lower = (text) => text.toLowerCase();

function sideOf(file) {
  if (/(^|\/)tests?\/|\.spec\.luau?$/.test(file)) return "test";
  if (/\.server\.luau?$|(^|\/)server(\/|$)/i.test(file)) return "server";
  if (/\.client\.luau?$|(^|\/)client(\/|$)/i.test(file)) return "client";
  return "shared";
}

// --- Reading the code --------------------------------------------------------------------------

export function readGame(folder) {
  const nodes = new Map();
  const edges = [];
  const add = (kind, name, more = {}) => {
    const id = `${kind}:${name}`;
    if (!nodes.has(id)) nodes.set(id, { id, kind, name, ...more });
    return nodes.get(id);
  };
  const link = (from, to, how, file, line) => {
    if (!edges.some((edge) => edge.from === from.id && edge.to === to.id && edge.how === how)) edges.push({ from: from.id, to: to.id, how, file, line });
  };

  const files = walk(folder).map((path) => relative(folder, path).replaceAll("\\", "/")).sort();
  const modules = new Map();
  for (const file of files.filter((name) => /\.luau?$/.test(name))) {
    const short = basename(file).replace(/(\.(server|client|spec))?\.luau?$/, "");
    const name = short === "init" ? file.split("/").at(-2) : short;
    const text = withoutComments(readFileSync(join(folder, file), "utf8"));
    const node = add("file", file, { short: name, side: sideOf(file), text, script: /\.(server|client)\.luau?$/.test(file) });
    if (node.side !== "test" && !node.script) modules.set(name, [...(modules.get(name) ?? []), node]);
  }
  for (const file of files.filter((name) => name.endsWith(".model.json"))) {
    try {
      const { className = "", ClassName = "" } = JSON.parse(readFileSync(join(folder, file), "utf8"));
      const made = className || ClassName;
      if (/^(Unreliable)?Remote(Event|Function)$/.test(made)) add("remote", basename(file, ".model.json"), { made, file });
    } catch {
      // Not readable as JSON. Rojo will say so.
    }
  }

  // Settings modules: plain tables that are returned.
  const settings = new Map();
  for (const node of [...nodes.values()].filter((entry) => entry.kind === "file" && /(Settings|Config)$/.test(entry.short))) {
    const body = /return\s*(?:table\.freeze\s*\(\s*)?\{([^]*)\}/.exec(node.text)?.[1] ?? "";
    for (const [, key, value] of body.matchAll(/^[ \t]*([A-Za-z_]\w*)\s*=\s*([^\n]+?),?[ \t]*$/gm)) {
      const setting = add("setting", `${node.short}.${key}`, { value: value.replace(/,$/, "").slice(0, 60), file: node.name });
      settings.set(setting.name, setting);
      link(node, setting, "holds", node.name);
    }
  }

  for (const node of [...nodes.values()].filter((entry) => entry.kind === "file")) {
    const { text, name: file } = node;
    const each = (pattern, use) => {
      for (const match of text.matchAll(pattern)) use(match, lineOf(text, match.index));
    };
    // Which game object a local name stands for: local slamEvent = Shared:WaitForChild("SlamEvent")
    const stands = new Map();
    each(/local\s+(\w+)[^=\n]*=\s*([^\n]+)/g, ([, local, value]) => {
      const last = [...value.matchAll(/(?:WaitForChild|FindFirstChild)\s*\(\s*["']([^"']+)["']|\.\s*([A-Za-z_]\w*)(?!\s*[(\w])/g)].at(-1);
      if (last) stands.set(local, last[1] ?? last[2]);
      const made = /Instance\.new\(\s*["']((?:Unreliable)?Remote(?:Event|Function))["']/.exec(value);
      if (made) {
        const given = new RegExp(`\\b${local}\\.Name\\s*=\\s*["']([^"']+)["']`).exec(text)?.[1];
        if (given) {
          add("remote", given, { made: made[1], file });
          stands.set(local, given);
        }
      }
    });
    const named = (word) => stands.get(word) ?? word;

    each(/require\s*\(([^\n]*)\)/g, ([, inside], line) => {
      const last = [...inside.matchAll(/["']([^"']+)["']|\.\s*([A-Za-z_]\w*)|(\w+)/g)].map((found) => found[1] ?? found[2] ?? found[3]).filter((word) => !/^(WaitForChild|FindFirstChild|script|Parent)$/.test(word)).at(-1);
      const wanted = named(last ?? "").split("/").at(-1);
      const found = modules.get(wanted) ?? [];
      for (const target of found) link(node, target, found.length > 1 ? "uses (guess: several modules have this name)" : "uses", file, line);
    });
    each(/(\w+)\s*:\s*(FireServer|InvokeServer|FireClient|FireAllClients|InvokeClient)\s*\(/g, ([, local, call], line) => {
      link(node, add("remote", named(local)), call.endsWith("Server") ? "sends to the server" : "sends to clients", file, line);
    });
    each(/(\w+)\s*\.\s*(OnServerEvent|OnClientEvent|OnServerInvoke|OnClientInvoke)\b/g, ([, local, call], line) => {
      link(node, add("remote", named(local)), call.startsWith("OnServer") ? "listens on the server" : "listens on clients", file, line);
    });
    each(/\b(\w+)\.(\w+)\b/g, ([, local, key], line) => {
      const setting = settings.get(`${named(local)}.${key}`) ?? settings.get(`${local}.${key}`);
      if (setting && setting.file !== file) link(node, setting, "reads", file, line);
    });
    each(/Get(?:Ordered)?DataStore\s*\(\s*["']([^"']+)["']/g, ([, store], line) => link(node, add("saved data", store), "opens", file, line));
    each(/(GetTagged|HasTag|AddTag|RemoveTag|GetInstanceAddedSignal|GetInstanceRemovedSignal)\s*\([^"'\n)]*["']([^"']+)["']/g, ([, call, tag], line) => link(node, add("tag", tag), call, file, line));
    each(/(Get|Set)Attribute\s*\(\s*["']([^"']+)["']/g, ([, call, attribute], line) => link(node, add("attribute", attribute), call === "Get" ? "reads" : "writes", file, line));
    each(/\b[Ww]orkspace\s*(?:\.\s*([A-Z]\w*)\b(?!\s*\()|:\s*(?:WaitForChild|FindFirstChild)\s*\(\s*["']([^"']+)["'])/g, ([, dotted, quoted], line) => {
      const object = quoted ?? dotted;
      if (!/^(CurrentCamera|Terrain|Gravity|PersistentLoaded|DistributedGameTime|StreamingEnabled)$/.test(object)) link(node, add("studio object", `Workspace.${object}`), "needs", file, line);
    });
    each(/Enum\.KeyCode\.(\w+)/g, ([, key], line) => link(node, add("input", key), "reacts to", file, line));
  }

  group(nodes, edges);
  return { folder, nodes, edges, features: featuresOf(nodes) };
}

// --- Features ----------------------------------------------------------------------------------

function stemOf(name) {
  let stem = name;
  for (let next = stem.replace(ROLES, ""); next !== stem && next.length > 2; next = stem.replace(ROLES, "")) stem = next;
  return stem;
}

function group(nodes, edges) {
  const files = [...nodes.values()].filter((node) => node.kind === "file");
  for (const node of files) {
    const folder = node.name.split("/").slice(0, -1).filter((part) => !PLACES.has(lower(part))).at(-1);
    if (COMMON_FILES.test(node.short)) node.feature = null;
    else if (folder) Object.assign(node, { feature: folder, sure: true });
    else Object.assign(node, { feature: stemOf(node.short), sure: stemOf(node.short) !== node.short });
  }
  const size = (feature) => files.filter((node) => node.feature === feature && node.side !== "test").length;
  // A module alone under its name belongs to the one feature that uses it, or to several: then it is shared.
  for (const node of files.filter((entry) => entry.feature && entry.side !== "test" && size(entry.feature) === 1)) {
    const users = new Set(edges.filter((edge) => edge.to === node.id).map((edge) => nodes.get(edge.from)).filter((user) => user.side !== "test" && user.feature && user.feature !== node.feature).map((user) => user.feature));
    if (users.size === 1) Object.assign(node, { feature: [...users][0], sure: false });
    else if (users.size > 1) Object.assign(node, { feature: null, shared: true });
  }
  for (const node of files.filter((entry) => entry.side === "test")) {
    const tested = edges.filter((edge) => edge.from === node.id).map((edge) => nodes.get(edge.to)).find((target) => target.feature);
    if (tested) node.feature = tested.feature;
  }
  for (const node of nodes.values()) {
    if (node.kind === "file") continue;
    const users = new Set(edges.filter((edge) => edge.to === node.id).map((edge) => nodes.get(edge.from).feature).filter(Boolean));
    node.feature = users.size === 1 ? [...users][0] : null;
    node.shared = users.size > 1;
  }
}

function featuresOf(nodes) {
  const all = new Map();
  for (const node of nodes.values()) if (node.feature) all.set(node.feature, [...(all.get(node.feature) ?? []), node]);
  return new Map([...all].filter(([, members]) => members.some((node) => node.kind === "file" && node.side !== "test" && node.side !== "shared")).sort());
}

const slug = (name) => name.replace(/([a-z\d])([A-Z])/g, "$1-$2").replace(/[^A-Za-z\d]+/g, "-").toLowerCase();

const noteName = (feature) => `feature-${slug(feature)}`;

// Changes when any file of the feature changes.
function fingerprint(members) {
  const hash = createHash("sha256");
  for (const node of members.filter((entry) => entry.kind === "file" && entry.side !== "test").sort((a, b) => (a.name < b.name ? -1 : 1))) hash.update(`${node.name}\n${node.text.replace(/\s+/g, " ")}\n`);
  return hash.digest("hex").slice(0, 12);
}

function noteOf(game, feature) {
  const file = join(game.folder, "vault", "features", `${noteName(feature)}.md`);
  if (!existsSync(file)) return { file, state: "no note" };
  const text = readFileSync(file, "utf8");
  const field = (name) => new RegExp(`^${name}:[ \\t]*(.*)$`, "m").exec(text)?.[1].trim() ?? "";
  if (/^- \?/m.test(text)) return { file, text, state: "note not filled in" };
  if (!field("tested_code")) return { file, text, state: "never tested" };
  return { file, text, state: field("tested_code") === fingerprint(game.features.get(feature)) ? `tested ${field("last_tested")}` : `changed since it was tested on ${field("last_tested")}` };
}

export function looseEnds(game) {
  const { nodes, edges, features } = game;
  const into = (node, pattern) => edges.some((edge) => edge.to === node.id && pattern.test(edge.how));
  const found = [];
  for (const node of nodes.values()) {
    if (node.kind === "remote") {
      for (const [sends, listens, who] of [[/sends to the server/, /listens on the server/, "the server"], [/sends to clients/, /listens on clients/, "a client"]]) {
        if (into(node, sends) && !into(node, listens)) found.push(`${node.name} is sent, but ${who} never listens`);
        if (into(node, listens) && !into(node, sends)) found.push(`${node.name}: ${who} listens, but nobody sends it`);
      }
    }
    if (node.kind === "setting" && !into(node, /reads/)) found.push(`${node.name} is never read`);
    if (node.kind === "file" && !node.script && node.side !== "test" && !into(node, /^uses/)) found.push(`${node.name} is never used`);
  }
  for (const [feature, members] of features) if (!members.some((node) => node.side === "test")) found.push(`${feature} has no test`);
  return found;
}

// --- Asking ------------------------------------------------------------------------------------

const label = (node) => (node.kind === "file" ? node.name : `${node.name} (${node.kind}${node.value ? `, ${node.value}` : ""})`);

function find(game, words) {
  const asked = lower(words).split(/[^\p{L}\p{N}._/]+/u).filter(Boolean);
  const feature = [...game.features.keys()].find((name) => asked.includes(lower(name)) || lower(words) === lower(name));
  const exact = [...game.nodes.values()].filter((node) => asked.some((word) => [lower(node.name), lower(node.short ?? ""), lower(node.name.split(".").at(-1))].includes(word)));
  const loose = [...game.nodes.values()].filter((node) => asked.some((word) => word.length > 2 && lower(node.name).includes(word)));
  return { feature, hits: exact.length > 0 ? exact : loose };
}

function printFeature(game, feature) {
  const members = game.features.get(feature);
  const note = noteOf(game, feature);
  console.log(`\n## ${feature} (${note.state})`);
  for (const side of ["client", "server", "shared", "test"]) {
    const files = members.filter((node) => node.kind === "file" && node.side === side);
    if (files.length > 0) console.log(`${side}: ${files.map((node) => `${node.name}${node.sure === false ? " (guess)" : ""}`).join(", ")}`);
  }
  for (const kind of ["remote", "setting", "input", "studio object", "saved data", "tag", "attribute"]) {
    const own = [...game.nodes.values()].filter((node) => node.kind === kind && game.edges.some((edge) => edge.to === node.id && game.nodes.get(edge.from).feature === feature && edge.how !== "holds"));
    if (own.length > 0) console.log(`${kind}: ${own.map((node) => `${node.name}${node.value ? ` = ${node.value}` : ""}${node.shared ? " (shared)" : ""}`).join(", ")}`);
  }
}

function printNode(game, node) {
  console.log(`\n## ${label(node)}${node.feature ? `, part of ${node.feature}` : node.shared ? ", shared" : ""}`);
  for (const edge of game.edges) {
    if (edge.to === node.id) console.log(`<- ${game.nodes.get(edge.from).name}${edge.line ? `:${edge.line}` : ""} ${edge.how}`);
    if (edge.from === node.id) console.log(`-> ${edge.how} ${label(game.nodes.get(edge.to))}${edge.line ? ` at line ${edge.line}` : ""}`);
  }
}

function ask(game, words) {
  const { feature, hits } = find(game, words);
  if (feature) printFeature(game, feature);
  for (const node of hits.slice(0, feature ? 3 : 6)) if (!feature || node.kind !== "file") printNode(game, node);
  if (!feature && hits.length === 0) console.log("Nothing on the map has this name. It may be made while the game runs, or live only in Studio.");
  return feature || hits.length > 0 ? 0 : 1;
}

export function path(game, from, to) {
  const ends = (words) => {
    const { feature, hits } = find(game, words);
    return feature ? game.features.get(feature) : hits;
  };
  const goal = new Set(ends(to).map((node) => node.id));
  const came = new Map(ends(from).map((node) => [node.id, null]));
  const queue = [...came.keys()];
  while (queue.length > 0) {
    const at = queue.shift();
    if (goal.has(at)) {
      const steps = [];
      for (let id = at; came.get(id); id = came.get(id).from) steps.unshift({ ...came.get(id), to: id });
      return { start: steps[0]?.from ?? at, steps };
    }
    for (const edge of game.edges) {
      const next = edge.from === at ? edge.to : edge.to === at ? edge.from : null;
      if (next && !came.has(next)) {
        came.set(next, { from: at, how: edge.from === at ? edge.how : `<- ${edge.how}`, file: edge.file, line: edge.line });
        queue.push(next);
      }
    }
  }
  return null;
}

// --- Writing -----------------------------------------------------------------------------------

function overview(game) {
  const shared = [...game.nodes.values()]
    .map((node) => ({ node, users: new Set(game.edges.filter((edge) => edge.to === node.id).map((edge) => game.nodes.get(edge.from)).filter((user) => user.side !== "test").map((user) => user.feature ?? user.name)) }))
    .filter(({ node, users }) => users.size > 1 && node.kind !== "input")
    .sort((a, b) => b.users.size - a.users.size || (a.node.name < b.node.name ? -1 : 1))
    .slice(0, 10);
  return { shared, loose: looseEnds(game) };
}

function printOverview(game) {
  const { shared, loose } = overview(game);
  for (const feature of game.features.keys()) printFeature(game, feature);
  if (game.features.size === 0) console.log("No features found in the code yet.");
  if (shared.length > 0) console.log("\n## Shared: a change here reaches several features");
  for (const { node, users } of shared) console.log(`${label(node)}: ${[...users].join(", ")}`);
  if (loose.length > 0) console.log(`\n## Loose ends\n${loose.join("\n")}`);
}

// Obsidian's card colors: green, yellow, red.
const STATES = { tested: "4", changed: "3", untested: "1" };
function shortState(state) {
  return state.startsWith("tested") ? "tested" : state.startsWith("changed") ? "changed" : "untested";
}

// Obsidian hides text between percent signs, so the marks do not show when reading.
const START = "%% made by map.mjs, do not edit below %%";
const END = "%% end of the made part %%";

// What this feature has in common with others. These links are the lines in Obsidian's graph.
function connections(game, feature, shared) {
  const lines = [];
  for (const { node, users } of shared) {
    if (!users.has(feature)) continue;
    const others = [...users].filter((user) => user !== feature && game.features.has(user)).map((user) => `[[${noteName(user)}]]`);
    if (others.length > 0) lines.push(`- \`${node.short ?? node.name}\` (${node.kind}), shared with ${others.join(", ")}`);
  }
  const members = game.features.get(feature);
  const own = (kind) => [...game.nodes.values()].filter((node) => node.kind === kind && !node.shared && members.includes(node));
  const list = (title, items) => (items.length > 0 ? [`- **${title}:** ${items.join(", ")}`] : []);
  return [
    START,
    "## Code and connections",
    "",
    ...list("Code", members.filter((node) => node.kind === "file").map((node) => `\`${node.name}\`${node.sure === false ? " (guess)" : ""}`)),
    ...list("Remotes", own("remote").map((node) => `\`${node.name}\``)),
    ...list("Settings", own("setting").map((node) => `\`${node.name.split(".").at(-1)}\` = ${node.value}`)),
    ...list("Keys", own("input").map((node) => node.name)),
    ...list("In Studio", own("studio object").map((node) => `\`${node.name}\``)),
    ...list("Saved data", own("saved data").map((node) => `\`${node.name}\``)),
    ...lines,
    "",
    END,
  ].join("\n");
}

function mapNote(game, { loose }) {
  const rows = [...game.features.keys()].map((feature) => `| [[${noteName(feature)}]] | ${noteOf(game, feature).state} |`);
  return [
    "# Map of the game",
    "",
    "Made from the code by `map.mjs update`. Do not edit: the next run replaces it. What a person knows is in the note of each feature. To look at it: [[map.canvas]].",
    "",
    "| Feature | State |",
    "|---|---|",
    ...rows,
    ...(loose.length > 0 ? ["", "## Loose ends", "", ...loose.map((text) => `- ${text}`)] : []),
    "",
  ].join("\n");
}

// What a feature is in a few lines, for its card.
function card(game, feature) {
  const members = game.features.get(feature);
  const names = (kind) => [...game.nodes.values()].filter((node) => node.kind === kind && game.edges.some((edge) => edge.to === node.id && members.some((member) => member.id === edge.from))).map((node) => node.name.split(".").at(-1));
  const line = (title, items) => (items.length > 0 ? [`${title}: ${items.slice(0, 5).join(", ")}${items.length > 5 ? ` and ${items.length - 5} more` : ""}`] : []);
  const sides = ["client", "server", "shared"].map((side) => [side, members.filter((node) => node.kind === "file" && node.side === side).length]).filter(([, count]) => count > 0);
  return [
    `## [[${noteName(feature)}|${feature}]]`,
    `**${noteOf(game, feature).state}**`,
    "",
    ...line("Keys", names("input")),
    ...line("Remotes", names("remote")),
    ...line("Settings", names("setting")),
    ...line("In Studio", names("studio object")),
    ...line("Saved data", names("saved data")),
    `Files: ${sides.map(([side, count]) => `${count} ${side}`).join(", ")}`,
  ].join("\n");
}

// The picture: what is shared in the middle, the features that share it on both sides, the others below.
// Cards the user moved stay where they are, and cards they added are kept.
function canvas(game, { shared }, before) {
  const old = new Map((before.nodes ?? []).map((node) => [node.id, node]));
  const place = (id, x, y, width, height) => {
    const was = old.get(id);
    return was ? { x: was.x, y: was.y, width: was.width, height: was.height } : { x, y, width, height };
  };
  const users = ({ users: all }) => [...all].filter((user) => game.features.has(user));
  const joined = shared.filter((entry) => users(entry).length > 1);
  const linked = [...new Set(joined.flatMap(users))];
  const alone = [...game.features.keys()].filter((feature) => !linked.includes(feature));
  const ROW = 300;
  const below = Math.ceil(linked.length / 2) * ROW + (linked.length > 0 ? 60 : 0);
  const spot = (feature) => {
    const at = linked.indexOf(feature);
    if (at !== -1) return [(at % 2) * 900, Math.floor(at / 2) * ROW];
    const rest = alone.indexOf(feature);
    return [(rest % 3) * 450, below + Math.floor(rest / 3) * ROW];
  };
  const nodes = [...linked, ...alone].map((feature) => {
    const id = `map-${slug(feature)}`;
    return { id, type: "text", text: card(game, feature), ...place(id, ...spot(feature), 380, 260), color: STATES[shortState(noteOf(game, feature).state)] };
  });
  const edges = [];
  joined.forEach((entry, at) => {
    const { node } = entry;
    const id = `map-shared-${slug(node.name)}`;
    nodes.push({ id, type: "text", text: `**${node.short ?? node.name}**\n${node.kind}, shared`, ...place(id, 510, at * 120, 260, 90), color: "6" });
    const middle = nodes.at(-1).x;
    for (const user of users(entry)) {
      const left = nodes.find((other) => other.id === `map-${slug(user)}`).x < middle;
      edges.push({ id: `map-${slug(user)}-${slug(node.name)}`, fromNode: `map-${slug(user)}`, fromSide: left ? "right" : "left", toNode: id, toSide: left ? "left" : "right" });
    }
  });
  const mine = (item) => !item.id.startsWith("map-");
  const kept = (before.nodes ?? []).filter(mine);
  const ids = new Set([...nodes, ...kept].map((node) => node.id));
  return { nodes: [...nodes, ...kept], edges: [...edges, ...(before.edges ?? []).filter((edge) => mine(edge) && ids.has(edge.fromNode) && ids.has(edge.toNode))] };
}

function featureNote(feature, day) {
  return `---
id: ${noteName(feature)}
type: feature
status: active
domain: feature
tags: [feature]
created: ${day}
updated: ${day}
sources: []
related: ["[[map]]"]
state: untested
last_tested:
tested_code:
---

# ${feature}

Replace each line that starts with a question mark.

## What the player does and sees

- ?

## How to reach it

- ? The place, the key or button on keyboard, gamepad and touch, and what must be true first.

## What proves that it works

- ? What can be seen or measured in play, and on which side: server, the player's own screen, other players.
- ? What must not happen.

## Traps

- None known.
`;
}

const today = () => new Date().toLocaleDateString("sv");

const put = (text, field, value) => text.replace(new RegExp(`^${field}:.*$`, "m"), `${field}: ${value}`);

function write(game) {
  const vault = join(game.folder, "vault");
  const view = overview(game);
  mkdirSync(join(vault, "features"), { recursive: true });
  const made = [];
  for (const feature of game.features.keys()) {
    const { file, state, text } = noteOf(game, feature);
    let note = text ?? featureNote(feature, today());
    if (!text) made.push(relative(game.folder, file).replaceAll("\\", "/"));
    const part = connections(game, feature, view.shared);
    const from = note.indexOf(START);
    const to = note.indexOf(END);
    // Only the made part is replaced. Everything a person wrote stays.
    note = from !== -1 && to > from ? note.slice(0, from) + part + note.slice(to + END.length) : `${note.trimEnd()}\n\n${part}\n`;
    note = put(note, "state", shortState(state));
    if (note !== text) writeFileSync(file, note);
  }
  const picture = join(vault, "map.canvas");
  let before = {};
  if (existsSync(picture)) {
    try {
      before = JSON.parse(readFileSync(picture, "utf8"));
    } catch {
      console.error("vault/map.canvas cannot be read, so it was left alone.");
      before = null;
    }
  }
  if (before) writeFileSync(picture, `${JSON.stringify(canvas(game, view, before), null, 2)}\n`);
  writeFileSync(join(vault, "map.md"), mapNote(game, view));
  const gone = readdirSync(join(vault, "features")).filter((name) => name.endsWith(".md") && ![...game.features.keys()].some((feature) => `${noteName(feature)}.md` === name));
  console.log(`Wrote vault/map.md, map.canvas and ${game.features.size} features.`);
  if (made.length > 0) console.log(`New notes to fill in: ${made.join(", ")}`);
  if (gone.length > 0) console.log(`Notes without code, renamed or removed: ${gone.join(", ")}`);
}

function done(game, words) {
  const feature = [...game.features.keys()].find((name) => [lower(name), slug(name), noteName(name)].includes(lower(words)));
  const note = feature && noteOf(game, feature);
  if (!note?.text || note.state === "note not filled in") {
    console.error(!feature ? `No feature is called "${words}".` : "Fill in the note of this feature first: it says what was tested.");
    return 2;
  }
  writeFileSync(note.file, put(put(put(note.text, "last_tested", today()), "tested_code", fingerprint(game.features.get(feature))), "state", "tested"));
  console.log(`${feature}: tested ${today()} with the code as it is now.`);
  return 0;
}

function changedFiles(folder) {
  const git = (...args) => execFileSync("git", args, { cwd: folder, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean);
  try {
    return [...new Set([...git("diff", "--name-only", "--relative", "HEAD"), ...git("ls-files", "--others", "--exclude-standard")])];
  } catch {
    return null;
  }
}

// Everything that uses a changed file, and everything that uses what those hold or send.
export function affected(game, files) {
  const start = [...game.nodes.values()].filter((node) => node.kind === "file" && node.side !== "test" && files.some((file) => node.name === file || node.short === file));
  const reached = new Map(start.map((node) => [node.id, "changed"]));
  const queue = [...start];
  while (queue.length > 0) {
    const at = queue.shift();
    for (const edge of game.edges) {
      let next = null;
      if (edge.to === at.id) next = game.nodes.get(edge.from);
      else if (edge.from === at.id && /holds|sends|listens|opens|writes/.test(edge.how)) next = game.nodes.get(edge.to);
      if (!next || reached.has(next.id) || next.side === "test") continue;
      reached.set(next.id, at.kind === "file" ? `through ${at.short}` : `through ${at.name}`);
      queue.push(next);
    }
  }
  return { start, reached };
}

function printAffected(game, files) {
  const list = files.length > 0 ? files.map((file) => file.replaceAll("\\", "/")) : changedFiles(game.folder);
  if (!list) {
    console.error("Not a Git folder. Name the files instead.");
    return 2;
  }
  const { start, reached } = affected(game, list);
  if (start.length === 0) {
    console.log("No changed game code.");
    return 0;
  }
  console.log(`Changed: ${start.map((node) => node.name).join(", ")}`);
  for (const [feature, members] of game.features) {
    const hit = members.filter((node) => node.kind === "file" && reached.has(node.id));
    if (hit.length === 0) continue;
    const why = hit.some((node) => reached.get(node.id) === "changed") ? "changed itself" : reached.get(hit[0].id);
    const tests = members.filter((node) => node.side === "test").map((node) => node.name);
    console.log(`\n${feature}: ${why}. Test again: ${tests.length > 0 ? tests.join(", ") : "no automatic test"}, and its note: ${noteOf(game, feature).state}`);
  }
  return 0;
}

// A folder with code, a vault or a Rojo project. Given the folder around a game, the one game inside it is meant.
function gameFolder(folder) {
  const isGame = (path) => readdirSync(path).some((name) => name === "src" || name === "vault" || name.endsWith(".project.json"));
  if (isGame(folder)) return folder;
  const inside = readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && !SKIP.has(entry.name)).map((entry) => join(folder, entry.name)).filter(isGame);
  return inside.length === 1 ? inside[0] : null;
}

const COMMANDS = { query: [1, 99], explain: [1, 1], path: [2, 2], affected: [0, 99], update: [0, 0], watch: [0, 0], tested: [1, 1] };

function main(args) {
  const at = args.indexOf("--game");
  const folder = resolve(at === -1 ? "." : (args[at + 1] ?? ""));
  const [command, ...rest] = args.filter((_, index) => at === -1 || (index !== at && index !== at + 1));
  const [least, most] = COMMANDS[command] ?? [1, 0];
  if ((command && (rest.length < least || rest.length > most)) || rest.some((word) => word.startsWith("--")) || (at !== -1 && !args[at + 1]) || !existsSync(folder)) {
    console.error('Use: node map.mjs [query "<question>" | explain <name> | path <a> <b> | affected [<file>...] | update | watch | tested <feature>] [--game <folder>]');
    return 2;
  }
  const found = gameFolder(folder);
  if (!found) {
    console.error(`No game in ${folder}: no src, no vault and no Rojo project file. Give the game's own folder with --game.`);
    return 2;
  }
  if (found !== folder) console.log(`Using the game in ${found}`);
  const game = readGame(found);
  if (command === "query") return ask(game, rest.join(" "));
  if (command === "explain") {
    const { hits } = find(game, rest[0]);
    for (const node of hits.slice(0, 6)) printNode(game, node);
    if (hits.length === 0) return ask(game, rest[0]);
    return 0;
  }
  if (command === "path") {
    const way = path(game, ...rest);
    if (!way) {
      console.log("No connection in the code. They may still meet through Studio objects or names made while the game runs.");
      return 1;
    }
    console.log(label(game.nodes.get(way.start)));
    for (const step of way.steps) console.log(`  ${step.how} -> ${label(game.nodes.get(step.to))}${step.line ? `   (${step.file}:${step.line})` : ""}`);
    return 0;
  }
  if (command === "affected") return printAffected(game, rest);
  if (command === "tested") return done(game, rest[0]);
  if (command === "update") return write(game) ?? 0;
  if (command === "watch") {
    // Compares file times once a second. On Linux, fs.watch misses changes made right after it starts.
    const state = () => walk(found).map((path) => `${path} ${statSync(path, { throwIfNoEntry: false })?.mtimeMs}`).join("\n");
    let before = state();
    write(game);
    console.log("Watching the code. Stop with Ctrl+C.");
    setInterval(() => {
      try {
        const now = state();
        if (now === before) return;
        write(readGame(found));
        before = now;
      } catch (error) {
        console.error(`Not updated, trying again: ${error.message}`); // For example, a file was deleted while it was read.
      }
    }, 1000);
    return 0;
  }
  printOverview(game);
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
