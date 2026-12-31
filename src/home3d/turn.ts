/** Turning in space, for the business card: [x, y, z, w], as three.js has it.
 *  On its own so that the flat card can use it without loading three.js. */
export type Turn = readonly [number, number, number, number];

export const REST: Turn = [0, 0, 0, 1];
/** Turned over, back to the front. */
export const OVER: Turn = [0, 1, 0, 0];

/** `a` after `b`. */
export const then = (a: Turn, b: Turn): Turn => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

/** A turn of (x, y, z) radians about its own direction. */
export const about = (x: number, y: number, z: number): Turn => {
  const angle = Math.hypot(x, y, z);
  if (angle < 1e-6) return REST;
  const s = Math.sin(angle / 2) / angle;
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
};

/** The shortest way from one turn to another, as radians about x, y and z. */
export const between = (from: Turn, to: Turn): [number, number, number] => {
  const [x, y, z, w] = then(to, [-from[0], -from[1], -from[2], from[3]]);
  const side = w < 0 ? -1 : 1;
  const s = Math.hypot(x, y, z);
  if (s < 1e-6) return [0, 0, 0];
  const k = (2 * Math.atan2(s, w * side) * side) / s;
  return [x * k, y * k, z * k];
};

export const tidy = (q: Turn): Turn => {
  const n = Math.hypot(...q);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};

/** Where the front looks: x to the right, y up, z towards the reader. */
export const looks = ([x, y, z, w]: Turn) => ({ x: 2 * (x * z + w * y), y: 2 * (y * z - w * x), z: 1 - 2 * (x * x + y * y) });

/** The same turn for CSS, where y points down. */
export const css = ([x, y, z, w]: Turn) =>
  `matrix3d(${[
    1 - 2 * (y * y + z * z), -2 * (x * y + w * z), 2 * (x * z - w * y), 0,
    -2 * (x * y - w * z), 1 - 2 * (x * x + z * z), -2 * (y * z + w * x), 0,
    2 * (x * z + w * y), -2 * (y * z - w * x), 1 - 2 * (x * x + y * y), 0,
    0, 0, 0, 1,
  ].map((v) => v.toFixed(5)).join(",")})`;
