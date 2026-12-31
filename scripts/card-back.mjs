/**
 * Draws the back of the footer's business card, public/assets/home/card-back.webp:
 * the printed card's blue light, one long sweep to the lower right over two
 * ribbons. Places are parts of the card's width and height.
 *   node scripts/card-back.mjs
 */
import sharp from "sharp";

const W = 1500;
const H = Math.round((W * 590) / 1003);

/** A smooth curve through points, x to y (monotone cubic). */
const curve = (points) => {
  const n = points.length;
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const m = points.map((_, i) => (i === 0 ? slope[0] : i === n - 1 ? slope[n - 2] : (slope[i - 1] + slope[i]) / 2));
  return (x) => {
    let i = points.findIndex((p) => p[0] > x) - 1;
    if (i < 0) i = x < points[0][0] ? 0 : n - 2;
    const h = points[i + 1][0] - points[i][0];
    const t = (x - points[i][0]) / h;
    return (
      (2 * t ** 3 - 3 * t ** 2 + 1) * points[i][1] +
      (t ** 3 - 2 * t ** 2 + t) * h * m[i] +
      (3 * t ** 2 - 2 * t ** 3) * points[i + 1][1] +
      (t ** 3 - t ** 2) * h * m[i + 1]
    );
  };
};
const step = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const sweep = curve([[-0.1, -0.2], [0.2, -0.005], [0.27, 0.05], [0.35, 0.145], [0.5, 0.34], [0.65, 0.57], [0.75, 0.75], [0.83, 0.905], [1, 1.25]]);
const upperTop = curve([[-0.05, 0.155], [0.0, 0.17], [0.07, 0.207], [0.14, 0.275], [0.21, 0.355], [0.28, 0.418], [0.38, 0.482], [0.5, 0.552], [0.62, 0.65], [0.7, 0.73]]);
const upperLow = curve([[-0.05, 0.36], [0.0, 0.372], [0.08, 0.392], [0.16, 0.412], [0.27, 0.462], [0.38, 0.52], [0.5, 0.572], [0.62, 0.655], [0.7, 0.735]]);
const lowerTop = curve([[-0.05, 0.47], [0.0, 0.492], [0.1, 0.55], [0.2, 0.622], [0.3, 0.695], [0.42, 0.777], [0.55, 0.862], [0.7, 0.96]]);
const lowerLow = curve([[-0.05, 0.615], [0.0, 0.62], [0.1, 0.645], [0.2, 0.682], [0.3, 0.726], [0.42, 0.79], [0.55, 0.87], [0.7, 0.965]]);

const pixels = Buffer.alloc(W * H * 3);
const curves = [sweep, upperTop, upperLow, lowerTop, lowerLow];
for (let i = 0; i < W; i++) {
  const x = i / W;
  // Heights in card widths, so that distances are true.
  const at = curves.map((f) => {
    const y = (f(x) * H) / W;
    const tilt = (((f(x + 0.002) - f(x - 0.002)) / 0.004) * H) / W;
    return { y, flat: 1 / Math.hypot(1, tilt) };
  });
  for (let j = 0; j < H; j++) {
    const y = j / W;
    const [d0, d1, d2, d3, d4] = at.map((c) => (y - c.y) * c.flat);
    const line = (d, w) => Math.exp(-((d / w) ** 2));
    // Soft light on the inner side of a line, a little spill on the outer.
    const lit = (d, inner, outer) => (d > 0 ? Math.exp(-d / inner) : Math.exp(d / outer));
    const ends = 1 - step(0.86, 1, x);
    let glow = lit(d0, 0.034, 0.004) * 0.62 * ends + (d0 > 0 ? Math.exp(-d0 / 0.17) * 0.17 : 0);
    let edge = line(d0, 0.0016) * (0.35 + 0.65 * step(0.02, 0.5, x)) * ends;
    const upper = 1 - step(0.42, 0.66, x);
    if (d1 > 0 && d2 < 0) glow += (Math.exp(d2 / 0.03) * 0.75 + Math.exp(-d1 / 0.022) * 0.3 + 0.05) * upper;
    glow += (d2 > 0 ? Math.exp(-d2 / 0.004) : 0) * 0.3 * upper;
    edge += (line(d2, 0.0014) * 0.8 * step(0.02, 0.2, x) + line(d1, 0.0014) * 0.5) * upper;
    const lower = 1 - step(0.3, 0.62, x);
    if (d3 > 0 && d4 < 0) glow += (Math.exp(d4 / 0.036) * 0.85 + Math.exp(-d3 / 0.02) * 0.2 + 0.05) * lower;
    glow += (d4 > 0 ? Math.exp(-d4 / 0.004) : 0) * 0.3 * lower;
    edge += (line(d4, 0.0014) * 0.85 + line(d3, 0.0012) * 0.4) * lower;
    // A little noise keeps the dark gradients from showing steps.
    const grain = (Math.random() - 0.5) * 2.2;
    const o = (j * W + i) * 3;
    const tone = (g, e, base) => Math.max(0, Math.min(255, 255 * (1 - Math.exp(-(g * glow + e * edge))) + base + grain));
    pixels[o] = tone(0.2, 0.5, 2);
    pixels[o + 1] = tone(0.33, 0.75, 2);
    pixels[o + 2] = tone(1.7, 2.2, 5);
  }
}
const { size } = await sharp(pixels, { raw: { width: W, height: H, channels: 3 } })
  .webp({ quality: 84 })
  .toFile("public/assets/home/card-back.webp");
console.log(`card-back.webp ${Math.round(size / 1024)} KB`);
