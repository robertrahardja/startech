/* Reads the .pack files made by startech_ai multimodal/medical-drawings/live/build_site.py:
   gzipped numbers, each stored as the difference from the one before. */
export async function pack(url, onBytes) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  const count = new TransformStream({ transform(c, out) { onBytes?.(c.length); out.enqueue(c); } });
  const raw = r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'));
  return new Reader(new Uint8Array(await new Response(raw).arrayBuffer()));
}
const undo = (z) => (z >>> 1) ^ -(z & 1);
class Reader {
  constructor(b) { this.b = b; this.o = 0; }
  /** n rows of k whole numbers. */
  rows(n, k) {
    const { b, o } = this, hi = o + n * k, a = new Int32Array(n * k);
    for (let c = 0; c < k; c++) for (let i = 0, v = 0; i < n; i++) a[i * k + c] = v += undo(b[o + c * n + i] | (b[hi + c * n + i] << 8));
    this.o += 2 * n * k;
    return a;
  }
  /** n triangles. */
  faces(n) {
    const { b, o } = this, m = n * 3, a = new Uint32Array(m);
    for (let i = 0, top = -1; i < m; i++) { const v = top + 1 - (b[o + i] | (b[o + m + i] << 8) | (b[o + 2 * m + i] << 16)); a[i] = v; if (v > top) top = v; }
    this.o += 3 * m;
    return a;
  }
  /** Blood: for each cell, its x, y, z and size at every moment of one beat. */
  paths(n, f) {
    const { b } = this, hi = n * 4 * f, a = new Int16Array(f * n * 4), k = [4, 4, 4, 8];
    for (let i = 0, p = 0; i < n; i++) for (let c = 0; c < 4; c++) for (let t = 0, v = 0; t < f; t++, p++) a[(t * n + i) * 4 + c] = (v += undo(b[p] | (b[hi + p] << 8))) * k[c];
    return a;
  }
}

/* One beat at 75 a minute, in seconds. The 25 scan moments are played from the
   moment the electrical signal starts (moment 17). */
export const BEAT = 0.8;
const clamp = (x) => Math.min(1, Math.max(0, x));
export const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const weights = (H, t) => {
  const h = Array.from({ length: 25 }, (_, j) => { const u = ((t / BEAT) * 25 + 17 - j + 1e-7) * Math.PI; return Math.sin(u) / (25 * Math.sin(u / 25)); });
  return Array.from({ length: H.modes }, (_, k) => h.reduce((s, w, j) => s + w * H.weights[j][k], 0));
};
/** How far the upper chambers have emptied, 0 to 1. */
export const upper = (t) => { const f = ((t / BEAT) * 25 + 22) % 25, e = f > 20.9 ? f - 25 : f; return e > 15 ? 0.35 * ease(f, 16.2, 20.8) : (0.35 + 0.65 * ease(e, -1, 3.2)) * (1 - ease(e, 4.4, 15)); };
