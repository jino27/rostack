// The picture comparison of image-to-3d, on a box whose outline is known. Needs Blender; skipped without it.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";

const SCRIPT = fileURLToPath(new URL("../skills/image-to-3d/scripts/match.py", import.meta.url));
const folder = mkdtempSync(join(tmpdir(), "studstax-match-"));
after(() => rmSync(folder, { recursive: true, force: true }));

function findBlender() {
  if (process.env.BLENDER_BIN) return process.env.BLENDER_BIN;
  const root = "C:\\Program Files\\Blender Foundation";
  const places = existsSync(root) ? readdirSync(root).map((name) => join(root, name, "blender.exe")).reverse() : [];
  return [...places, "/Applications/Blender.app/Contents/MacOS/Blender", "/usr/bin/blender"].find(existsSync);
}
const skip = findBlender() ? false : "Blender is not installed";

function png(name, width, height, isSubject) {
  const rows = Buffer.alloc((width * 3 + 1) * height, 255);
  for (let y = 0; y < height; y++) {
    rows[y * (width * 3 + 1)] = 0;
    for (let x = 0; x < width; x++) if (isSubject(x, y)) rows.fill(60, y * (width * 3 + 1) + 1 + x * 3, y * (width * 3 + 1) + 4 + x * 3);
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const size = Buffer.alloc(4), sum = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const file = join(folder, name);
  writeFileSync(file, Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]));
  return file;
}

// An OBJ box, Y up as Blender expects. Leaving out a face makes it open.
function box(name, [x, height, depth], faces = 6) {
  const points = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => `v ${i * x} ${j * height} ${k * depth}`)));
  const sides = ["1 2 4 3", "5 7 8 6", "1 5 6 2", "3 4 8 7", "1 3 7 5", "2 6 8 4"].slice(0, faces).map((side) => `f ${side}`);
  const file = join(folder, name);
  writeFileSync(file, [...points, ...sides, ""].join("\n"));
  return file;
}

const run = (model, ref) =>
  new Promise((done) => {
    const out = join(folder, `${Math.random()}.png`);
    const child = spawn(findBlender(), ["-b", "--factory-startup", "--python-exit-code", "1", "--python", SCRIPT, "--", "--model", model, "--ref", ref, "--out", out]);
    let text = "";
    child.stdout.on("data", (data) => (text += data));
    child.stderr.on("data", (data) => (text += data));
    child.on("close", (code) => {
      const line = text.split(/\r?\n/).find((entry) => entry.startsWith("MATCH "));
      done({ code, text, sheet: existsSync(out), result: line && JSON.parse(line.slice(6)) });
    });
  });

const wide = skip ? "" : png("wide.png", 300, 200, (x, y) => x >= 50 && x < 250 && y >= 50 && y < 150);

describe("match.py", { concurrency: 4 }, () => {
  test("a model with the picture's outline matches", { skip }, async () => {
    const { result, sheet, text } = await run(box("right.obj", [2, 1, 1]), wide);
    assert.ok(result, text);
    assert.ok(result.overlap > 0.97, `overlap ${result.overlap}`);
    assert.ok(sheet);
    assert.equal(result.triangles, 12);
    assert.ok(!result.problems.some((problem) => problem.includes("watertight")));
  });

  test("a model that is too tall does not match", { skip }, async () => {
    const { result } = await run(box("tall.obj", [2, 2, 1]), wide);
    assert.ok(result.overlap < 0.6, `overlap ${result.overlap}`);
  });

  test("an open mesh is reported", { skip }, async () => {
    const { result } = await run(box("open.obj", [2, 1, 1], 5), wide);
    assert.ok(result.problems.some((problem) => problem.includes("no material")));
    assert.ok(result.problems.some((problem) => problem.includes("4 open edges")), result.problems.join());
  });

  test("an empty picture is refused", { skip }, async () => {
    const { code, text } = await run(box("any.obj", [2, 1, 1]), png("empty.png", 50, 50, () => false));
    assert.notEqual(code, 0);
    assert.match(text, /No subject found/);
  });
});
