import * as THREE from "three";
import {
  brandAt,
  centred,
  FAINT_LINE,
  clamp,
  comet,
  archLine,
  glow,
  navy,
  paint,
  printed,
  roundedRect,
  slab,
  smoothstep,
  words,
  type Draw,
} from "./kit";

/** Things the pages' models are made of. Sizes in scene units; a plate has
 *  room for about 3.8 by 2.5. Names and numbers on them are made up. */

export const WHITE = "#ffffff";
export const QUIET = "#9fb0ea";
export const FAINT = FAINT_LINE;
export const INK = "#12102a";
export const SOFT = "#3a3860";
export const PAPER = "#d5daf0";

/** The clock of a model that repeats every `round` seconds. The still picture
 *  (reduced motion, time 3) shows the moment `still`. */
export const clock = (round: number, still: number) => (time: number) => (time + still - 3 + round) % round;

/** 0 before `at`, 1 a moment later. */
export const after = (t: number, at: number, takes = 0.45) => smoothstep(t, at, at + takes);

/** A brand colour as paint, 0 (blue) to 1 (pink). */
export const brandPaint = (t: number, roughness = 0.35) => paint(`#${brandAt(t).getHexString()}`, roughness);

export interface Tile {
  group: THREE.Group;
  /** Puts something on the tile, measured from its top left corner. */
  put: <T extends THREE.Object3D>(o: T, x: number, y: number, height?: number) => T;
  /** The same place in the plate's own coordinates. */
  spot: (x: number, y: number, height?: number) => THREE.Vector3;
}

/** A dark blue tile with a drawing on it, centred at x, z. */
export function tile(parent: THREE.Object3D, width: number, depth: number, x: number, z: number, draw: Draw, material: THREE.Material = navy()): Tile {
  const group = new THREE.Group();
  group.position.set(x, 0.02, z);
  const top = new THREE.Group();
  top.position.y = 0.064;
  top.add(printed(width, depth, draw, 400));
  group.add(slab(width, depth, 0.06, 0.09, material, 0.01), top);
  parent.add(group);
  return {
    group,
    put: (o, px, py, height = 0) => {
      o.position.set(px - width / 2, height, py - depth / 2);
      top.add(o);
      return o;
    },
    spot: (px, py, height = 0.2) => new THREE.Vector3(x + px - width / 2, height, z + py - depth / 2),
  };
}

/** Tiles float a little, each at its own height. */
export const float = (tiles: Tile[], time: number, focus: number) =>
  tiles.forEach(({ group }, i) => {
    group.position.y = 0.02 + (0.05 + 0.05 * ((i * 0.37) % 1)) * focus + Math.sin(time * 0.8 + i * 1.7) * 0.01 * focus;
  });

/** A small raised label. */
export function chip(text: string, width: number, color = "#2f62ff", size = 0.095, ink = WHITE): THREE.Group {
  const group = new THREE.Group();
  const top = printed(width, size * 1.9, centred(size, ink, text), 420);
  top.position.y = 0.054;
  group.add(slab(width, size * 1.9, 0.05, size * 0.8, paint(color, 0.35), 0.008), top);
  return group;
}

/** A sheet of paper with writing on it. */
export function sheet(width: number, depth: number, draw: Draw, color = PAPER, radius = 0.03): THREE.Group {
  const group = new THREE.Group();
  const top = printed(width, depth, draw, 420);
  top.position.y = 0.034;
  group.add(slab(width, depth, 0.03, radius, paint(color, 0.6), 0.006), top);
  return group;
}

/** Several pieces of writing and bars on one face: [x, y, what]. */
export const layout =
  (...parts: [number, number, Draw][]): Draw =>
  (g, w, h) =>
    parts.forEach(([x, y, draw]) => {
      g.save();
      g.translate(x, y);
      draw(g, w, h);
      g.restore();
    });

/** A round-ended bar, standing for a line of text. */
export const bar =
  (width: number, height = 0.035, color = FAINT): Draw =>
  (g) => {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(0, 0, width, height, height / 2);
    g.fill();
  };

export const text = (size: number, color: string, line: string, weight = 400) => words(size, color, [line], weight);

/** A tick on a glowing disc, lying flat. */
export function tick(radius = 0.09, color: THREE.ColorRepresentation = "#2f62ff"): THREE.Group {
  const group = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.04, 36), glow(color, 1.25));
  disc.position.y = 0.02;
  const mark = printed(radius * 2, radius * 2, (g, w, h) => {
    g.strokeStyle = WHITE;
    g.lineWidth = w * 0.11;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    g.moveTo(w * 0.29, h * 0.52);
    g.lineTo(w * 0.44, h * 0.67);
    g.lineTo(w * 0.72, h * 0.35);
    g.stroke();
  }, 700);
  mark.position.y = 0.044;
  group.add(disc, mark);
  return group;
}

/** A person, as a small game piece. */
export function person(material: THREE.Material, size = 1): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.09, 6, 18), material);
  body.position.y = 0.095;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.046, 20, 16), paint("#f3e9f5", 0.45));
  head.position.y = 0.232;
  body.castShadow = head.castShadow = true;
  group.add(body, head);
  group.scale.setScalar(size);
  return group;
}

/** A house with a pitched roof and lit windows, its door to the front. */
export function house(width: number, depth: number, height: number, wall: THREE.Material, roof: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  group.add(slab(width, depth, height, 0.02, wall, 0.008));
  const gable = new THREE.Shape([
    new THREE.Vector2(-depth / 2 - 0.04, 0),
    new THREE.Vector2(depth / 2 + 0.04, 0),
    new THREE.Vector2(0, depth * 0.42),
  ]);
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: width + 0.08, bevelEnabled: false }), roof);
  top.rotation.y = Math.PI / 2;
  top.position.set(-width / 2 - 0.04, height, 0);
  top.castShadow = true;
  group.add(top);
  const lit = glow("#ffd9a8", 1.1);
  const panes = Math.max(1, Math.round(width / 0.3));
  for (let i = 0; i < panes; i++) {
    const door = i === Math.floor(panes / 2);
    const h = door ? height * 0.6 : height * 0.32;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.012), door ? paint("#0f1a4d", 0.4) : lit);
    pane.position.set(((i + 0.5) / panes - 0.5) * width, door ? h / 2 : height * 0.56, depth / 2 + 0.004);
    group.add(pane);
  }
  return group;
}

/** A tree. */
export function tree(size = 1): THREE.Group {
  const group = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.1, 10), paint("#4b3a5e"));
  stem.position.y = 0.05;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095, 1), new THREE.MeshStandardMaterial({ color: "#5f7be0", roughness: 0.7, flatShading: true }));
  crown.position.y = 0.17;
  crown.castShadow = true;
  group.add(stem, crown);
  group.scale.setScalar(size);
  return group;
}

/** A map pin with a glowing head. */
export function pin(color: THREE.ColorRepresentation = "#f0a6d0", height = 0.3): THREE.Group {
  const group = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), glow(color));
  head.position.y = height;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, height), glow(WHITE, 1));
  stem.position.y = height / 2;
  group.add(head, stem);
  return group;
}

export type Vehicle = "van" | "lorry" | "car" | "bus";

/** A vehicle facing +x, about 0.8 long. */
export function vehicle(kind: Vehicle, color = WHITE): THREE.Group {
  const group = new THREE.Group();
  const body = paint(color, 0.28, 0.1);
  const window = paint("#0a0d1e", 0.08, 0.6);
  const block = (l: number, h: number, w: number, x: number, y: number, material: THREE.Material, r = 0.05) => {
    const mesh = slab(l, w, h, r, material, 0.014);
    mesh.position.set(x, y, 0);
    group.add(mesh);
  };
  if (kind === "car") {
    block(0.78, 0.13, 0.34, 0, 0.07, body, 0.09);
    block(0.42, 0.12, 0.29, -0.04, 0.19, window, 0.08);
    block(0.34, 0.02, 0.27, -0.04, 0.305, body, 0.08);
  } else if (kind === "van") {
    block(0.6, 0.34, 0.36, -0.1, 0.07, body);
    block(0.24, 0.2, 0.35, 0.27, 0.07, body);
    block(0.1, 0.13, 0.32, 0.2, 0.25, window, 0.03);
  } else if (kind === "bus") {
    block(0.95, 0.14, 0.36, 0, 0.07, body);
    block(0.93, 0.15, 0.352, 0, 0.21, window);
    block(0.95, 0.06, 0.36, 0, 0.35, body);
  } else {
    block(0.66, 0.4, 0.38, -0.15, 0.1, paint("#8b7fe0", 0.4));
    block(0.24, 0.3, 0.36, 0.33, 0.07, body);
    block(0.06, 0.12, 0.33, 0.43, 0.22, window, 0.02);
  }
  const tyre = paint("#05060d", 0.7);
  const reach = kind === "bus" ? 0.32 : 0.25;
  for (const x of [-reach, reach])
    for (const z of [-0.15, 0.15]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 24), tyre);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.075, z);
      wheel.castShadow = true;
      group.add(wheel);
    }
  return group;
}

/** A way along corners. `place` moves something to `s` (0 to 1) of it. */
export function track(points: THREE.Vector3[]) {
  const reach = [0];
  points.slice(1).forEach((p, i) => reach.push(reach[i] + p.distanceTo(points[i])));
  const total = reach[reach.length - 1];
  const at = (s: number, out: THREE.Vector3) => {
    const d = clamp(s, 0, 1) * total;
    let i = 1;
    while (i < reach.length - 1 && reach[i] < d) i++;
    return out.lerpVectors(points[i - 1], points[i], (d - reach[i - 1]) / (reach[i] - reach[i - 1]));
  };
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  return {
    at,
    place: (o: THREE.Object3D, s: number) => {
      at(s, o.position);
      at(s - 0.02, a);
      at(s + 0.02, b);
      if (b.distanceToSquared(a) > 1e-7) o.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x);
    },
  };
}

type Trip = [curve: THREE.Curve<THREE.Vector3>, start: number, takes: number];

/** One light that makes these trips in turn, and the lines it follows. */
export function courier(parent: THREE.Object3D, trips: Trip[], lines = true) {
  const light = comet();
  parent.add(light.mesh);
  if (lines) trips.forEach(([curve], i) => parent.add(archLine(curve, brandAt((i + 0.5) / trips.length))));
  return (t: number) =>
    light.move((age, out) => {
      for (const [curve, start, takes] of trips) {
        const s = (t - age - start) / takes;
        if (s < 0 || s >= 1) continue;
        curve.getPoint(smoothstep(s, 0, 1), out);
        return true;
      }
      return false;
    });
}

/** A flat ring or a part of one, standing `height` tall. */
export function arcSlab(inner: number, outer: number, from: number, to: number, height: number, material: THREE.Material) {
  const s = new THREE.Shape();
  s.absarc(0, 0, outer, from, to, false);
  s.absarc(0, 0, inner, to, from, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 40 });
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** A phone lying down, its screen drawn. */
export function phone(width: number, depth: number, draw: Draw): THREE.Group {
  const group = new THREE.Group();
  const glassy = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(width - 0.05, depth - 0.05, 0.08), 8), paint("#101a4a", 0.3));
  glassy.rotation.x = -Math.PI / 2;
  glassy.position.y = 0.072;
  const top = printed(width, depth, draw, 460);
  top.position.y = 0.076;
  group.add(slab(width, depth, 0.07, 0.1, paint("#cfd6f5", 0.25, 0.6), 0.014), glassy, top);
  return group;
}
