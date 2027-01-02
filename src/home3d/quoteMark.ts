import * as THREE from "three";
import { brandAt, clamp, lerp, smoothstep } from "./kit";
import { solid } from "./logo";

/** One drop's ball, how far apart the two stand, and their height. */
const BALL = 0.42;
const APART = 1.12;
const HEIGHT = 1.9;
/** Drawn about half as wide as the logo. */
const SIZE = 0.6;

/** A drop with a curling tail, like a 6: a ball drawn out along a curve,
 *  thinner and thinner to a fine tip. */
function drop(x: number): THREE.BufferGeometry {
  const curve = new THREE.CubicBezierCurve(
    new THREE.Vector2(0, 0),
    new THREE.Vector2(-0.34, 0.5),
    new THREE.Vector2(-0.24, 1.1),
    new THREE.Vector2(0.36, 1.46),
  );
  const around = 56;
  const along = 84;
  const cap = 22;
  const position: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= along; i++) {
    // First the back half of the ball, then the tail.
    const turn = (Math.min(i, cap) / cap) * (Math.PI / 2);
    const u = Math.max(0, (i - cap) / (along - cap));
    const t = curve.getTangentAt(u);
    const c = curve.getPointAt(u).addScaledVector(t, -BALL * Math.cos(turn));
    const r = BALL * Math.sin(turn) * lerp(1, 0.05, smoothstep(u, 0, 1)) * Math.sqrt(1 - u ** 12);
    for (let k = 0; k < around; k++) {
      const a = (k / around) * Math.PI * 2;
      const at = x + c.x - t.y * r * Math.cos(a);
      position.push(at, c.y + t.x * r * Math.cos(a) + BALL - HEIGHT / 2, r * Math.sin(a));
      brandAt(clamp(at / (APART + 2 * BALL) + 0.5, 0, 1)).toArray(color, color.length);
      if (i === along) continue;
      const next = (k + 1) % around;
      const [p, q] = [i * around, (i + 1) * around];
      index.push(p + k, p + next, q + k, q + k, p + next, q + next);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** The quotation mark that takes the logo's place while a client's words are
 *  open. `show` fades it in, growing a little. */
export function createQuoteMark() {
  const { group, material, show } = solid([drop(-APART / 2), drop(APART / 2)]);
  // Satin, where the logo is glossy.
  material.roughness = 0.42;
  material.clearcoat = 0.35;
  material.envMapIntensity = 0.7;
  return {
    group,
    show: (shown: number) => {
      group.scale.setScalar(SIZE * lerp(0.9, 1, shown));
      show(shown);
    },
  };
}
