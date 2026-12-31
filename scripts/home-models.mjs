#!/usr/bin/env node
/**
 * Small copies of the samples on /3d for the homepage's 3D story: the circuit
 * board, the clinic and the beating heart, in one file,
 * public/assets/home/models.bin (read by src/home3d/samples.ts). Run it again
 * only when one of those samples changes.
 *
 * Needs three libraries the site itself does not use, so install them in a
 * folder of their own and name it:
 *   npm i --prefix /tmp/m meshoptimizer@1.2.0 @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1
 *   MODULES=/tmp/m node scripts/home-models.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const from = createRequire(join(process.env.MODULES ?? ".", "package.json"));
const load = (name) => import(pathToFileURL(from.resolve(name)).href);
const { NodeIO } = await load("@gltf-transform/core");
const { ALL_EXTENSIONS } = await load("@gltf-transform/extensions");
const { MeshoptSimplifier } = await load("meshoptimizer");
await MeshoptSimplifier.ready;

/** Fewer triangles; keeps the points it needs and says which those were. */
function simplify(position, index, triangles, error) {
  const [kept] = MeshoptSimplifier.simplify(new Uint32Array(index), new Float32Array(position), 3, triangles * 3, error, ["Permissive"]);
  const map = new Map();
  const out = Array.from(kept, (v) => map.get(v) ?? (map.set(v, map.size), map.size - 1));
  return { index: out, points: [...map.keys()] };
}

/** A GLB as one mesh with a colour (sRGB, 0 to 255) at each point. */
async function glb(file, { skip = [], paint = {}, triangles }) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const root = (await io.read(file)).getRoot();
  const seen = new Map();
  const position = [];
  const color = [];
  const index = [];
  for (const node of root.listNodes()) {
    const m = node.getWorldMatrix();
    for (const p of node.getMesh()?.listPrimitives() ?? []) {
      const material = p.getMaterial();
      if (skip.includes(material.getName())) continue;
      const c = paint[material.getName()] ?? material.getBaseColorFactor().slice(0, 3).map((v) => Math.round(255 * v ** (1 / 2.2)));
      const at = p.getAttribute("POSITION");
      const own = Array.from({ length: at.getCount() }, (_, i) => {
        const [x, y, z] = at.getElement(i, []);
        const q = [0, 1, 2].map((r) => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
        const key = [...q.map((v) => v.toFixed(5)), ...c].join();
        if (!seen.has(key)) {
          seen.set(key, position.length / 3);
          position.push(...q);
          color.push(...c);
        }
        return seen.get(key);
      });
      const list = p.getIndices() ? Array.from(p.getIndices().getArray()) : own.map((_, i) => i);
      index.push(...list.map((i) => own[i]));
    }
  }
  const s = triangles ? simplify(position, index, triangles, 0.03) : { index, points: position.map((_, i) => i).slice(0, position.length / 3) };
  const pick = (a) => s.points.flatMap((v) => [a[v * 3], a[v * 3 + 1], a[v * 3 + 2]]);
  return { index: s.index, position: pick(position), color: pick(color), moves: [] };
}

/** The light heart of /explainers (public/demos/heart/hero.pack; the format is
 *  explained in unpack.js beside it), with how each point moves in a beat. */
async function heart(dir, share) {
  const { weights, upper, BEAT } = await import(pathToFileURL(join(dir, "unpack.js")).href);
  const H = JSON.parse(readFileSync(join(dir, "hero.json"), "utf8"));
  const b = gunzipSync(readFileSync(join(dir, "hero.pack")));
  let o = 0;
  const undo = (z) => (z >>> 1) ^ -(z & 1);
  const rows = (n) => {
    const a = new Array(n * 3);
    for (let c = 0; c < 3; c++) for (let i = 0, v = 0; i < n; i++) a[i * 3 + c] = v += undo(b[o + c * n + i] | (b[o + n * 3 + c * n + i] << 8));
    o += n * 6;
    return a;
  };
  const faces = (n) => {
    const m = n * 3;
    const a = [];
    for (let i = 0, top = -1; i < m; i++) {
      const v = top + 1 - (b[o + i] | (b[o + m + i] << 8) | (b[o + 2 * m + i] << 16));
      a.push(v);
      if (v > top) top = v;
    }
    o += 3 * m;
    return a;
  };
  const turn = (a, k) => a.map((_, i) => (i % 3 === 0 ? a[i] : i % 3 === 1 ? a[i + 1] : -a[i - 1]) / k);
  const out = { index: [], position: [], color: [], moves: [] };
  for (const p of H.parts) {
    const position = turn(rows(p.v), H.base);
    const moves = Array.from({ length: p.m }, () => turn(rows(p.v), H.move));
    const color = p.color ? rows(p.v) : Array.from({ length: p.v }, () => ({ arteries: [216, 35, 47], veins: [47, 111, 174] })[p.name]).flat();
    const s = simplify(position, faces(p.f), Math.round(p.f * share), 0.01);
    const pick = (a) => s.points.flatMap((v) => [a[v * 3], a[v * 3 + 1], a[v * 3 + 2]]);
    const base = out.position.length / 3;
    out.index.push(...s.index.map((v) => v + base));
    out.position.push(...pick(position));
    out.color.push(...pick(color));
    moves.forEach((m, i) => (out.moves[i] ??= []).push(...pick(m)));
  }
  // One beat, in 40 steps: how much of each movement there is.
  out.beat = BEAT;
  out.steps = Array.from({ length: 40 }, (_, i) => [...weights(H, (i / 40) * BEAT), upper((i / 40) * BEAT)].map((v) => +v.toFixed(4)));
  return out;
}

/** Centred, standing on the ground, and `size` at its widest. */
function settle(mesh, size, measure) {
  const { position: p } = mesh;
  const box = [0, 1, 2].map((c) => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = c; i < p.length; i += 3) (lo = Math.min(lo, p[i])), (hi = Math.max(hi, p[i]));
    return [lo, hi];
  });
  const span = box.map(([lo, hi]) => hi - lo);
  const k = size / Math.max(...measure.map((c) => span[c]));
  const shift = [(box[0][0] + box[0][1]) / 2, box[1][0], (box[2][0] + box[2][1]) / 2];
  mesh.position = p.map((v, i) => (v - shift[i % 3]) * k);
  mesh.moves = mesh.moves.map((m) => m.map((v) => v * k));
  console.log(" size", span.map((v) => (v * k).toFixed(2)).join(" x "));
  return mesh;
}

const demos = "public/demos";
const meshes = {
  board: settle(await glb(`${demos}/board/files/th1.glb`, { skip: ["silkscreen", "copper"], triangles: 5200, paint: { "solder mask": [22, 122, 74], board: [16, 84, 52] } }), 0.68, [0, 2]),
  building: settle(await glb(`${demos}/building/model.glb`, { skip: ["space"], paint: { slab: [70, 88, 170], glass: [120, 180, 255] } }), 0.7, [0, 2]),
  heart: settle(await heart(`${demos}/heart`, 0.5), 1.25, [1]),
};

const chunks = [];
const head = { meshes: {} };
let at = 0;
const put = (array) => {
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
  const pad = Buffer.alloc((4 - (bytes.length % 4)) % 4);
  chunks.push(bytes, pad);
  const start = at;
  at += bytes.length + pad.length;
  return start;
};
for (const [name, m] of Object.entries(meshes)) {
  const vertices = m.position.length / 3;
  const top = m.position.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  const far = m.moves.flat().reduce((a, v) => Math.max(a, Math.abs(v)), 1e-9);
  head.meshes[name] = {
    vertices,
    indices: m.index.length,
    scale: top / 32767,
    move: far / 127,
    position: put(Int16Array.from(m.position, (v) => Math.round((v / top) * 32767))),
    color: put(Uint8Array.from(m.color)),
    index: put(Uint16Array.from(m.index)),
    moves: m.moves.map((d) => put(Int8Array.from(d, (v) => Math.round((v / far) * 127)))),
    ...(m.steps && { beat: m.beat, steps: m.steps }),
  };
  console.log(name, vertices, "points", m.index.length / 3, "triangles");
}
const text = Buffer.from(JSON.stringify(head));
const start = Buffer.alloc(4);
start.writeUInt32LE(text.length + ((4 - (text.length % 4)) % 4));
const file = gzipSync(Buffer.concat([start, text, Buffer.alloc((4 - (text.length % 4)) % 4, " "), ...chunks]), { level: 9 });
writeFileSync("public/assets/home/models.bin", file);
console.log("public/assets/home/models.bin", (file.length / 1024).toFixed(0), "KB");
