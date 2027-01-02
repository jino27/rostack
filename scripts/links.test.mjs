// Every file that a skill or document links to must exist, and every reference file must be reachable from its SKILL.md.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SKILLS = fileURLToPath(new URL("../skills", import.meta.url));

function localLinks(file) {
  return [...readFileSync(file, "utf8").matchAll(/\]\(([^)\s]+)\)/g)]
    .map(([, target]) => target.split("#")[0])
    .filter((target) => target && !/^[a-z]+:/i.test(target))
    .map((target) => resolve(dirname(file), target));
}

const files = readdirSync(SKILLS, { recursive: true })
  .filter((file) => file.endsWith(".md"))
  .map((file) => join(SKILLS, file));

test("links between skill files lead somewhere", () => {
  const broken = files.flatMap((file) =>
    localLinks(file)
      .filter((target) => !existsSync(target))
      .map((target) => `${relative(SKILLS, file)} -> ${relative(SKILLS, target)}`),
  );
  assert.deepEqual(broken, []);
});

test("every file is reachable from its own SKILL.md", () => {
  const unreachable = readdirSync(SKILLS).flatMap((skill) => {
    const seen = new Set([join(SKILLS, skill, "SKILL.md")]);
    for (const file of seen) for (const target of localLinks(file)) if (target.endsWith(".md")) seen.add(target);
    return files.filter((file) => file.startsWith(join(SKILLS, skill) + (process.platform === "win32" ? "\\" : "/")) && !seen.has(file));
  });
  assert.deepEqual(unreachable.map((file) => relative(SKILLS, file)), []);
});

const ROOT = join(SKILLS, "..");

test("links in the documents lead somewhere, also to headings", () => {
  const documents = [ROOT, join(ROOT, "docs"), join(ROOT, "evals")].flatMap((folder) => readdirSync(folder).filter((name) => name.endsWith(".md")).map((name) => join(folder, name)));
  const headings = (file) => [...readFileSync(file, "utf8").matchAll(/^#+ (.+)$/gm)].map(([, text]) => text.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, "").replaceAll(" ", "-"));
  const broken = documents.flatMap((file) => {
    const inside = [...readFileSync(file, "utf8").matchAll(/\]\(#([^)\s]+)\)/g)].map(([, heading]) => heading).filter((heading) => !headings(file).includes(heading));
    return [...localLinks(file).filter((target) => !existsSync(target)).map((target) => relative(ROOT, target)), ...inside].map((target) => `${relative(ROOT, file)} -> ${target}`);
  });
  assert.deepEqual(broken, []);
});

test("the version is the same in the plugin, the changelog and the README", () => {
  const { version } = JSON.parse(readFileSync(join(ROOT, ".claude-plugin", "plugin.json"), "utf8"));
  assert.equal(/^## (\S+)/m.exec(readFileSync(join(ROOT, "CHANGELOG.md"), "utf8"))[1], version);
  assert.ok(readFileSync(join(ROOT, "README.md"), "utf8").includes(`(${version})`));
});
