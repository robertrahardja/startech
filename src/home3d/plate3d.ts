import * as THREE from "three";
import { BRAND, face, navy, paint, printed, slab, smoothstep, words, type Draw, type Plate } from "./kit";
import { loadSamples } from "./samples";

/** Teeth: sun, planets, ring. 18 + 2 x 15 = 48, so they mesh exactly. */
const SUN = 18;
const PLANET = 15;
const RING = 48;
/** The module: pitch diameter divided by teeth. */
const MODULE = 0.0475;
const PRESSURE = (20 * Math.PI) / 180;
/** Sun centre to planet centre. */
const CENTRES = (MODULE * (SUN + PLANET)) / 2;

/** The gear beside its drawing, smaller than the model's own units. */
const SHRINK = 0.6;
/** Where the gear stands on the sheet of paper. */
const SHEET = { x: -0.95, width: 1.95, depth: 2.4, gear: -0.24 };
/** Seconds: a full round, and when the gear comes apart and goes back. */
const ROUND = 11;
const APART = [1.6, 3.6];
const TOGETHER = [8.2, 10.2];
/** Shifts the clock so that the still picture (reduced motion, time 3) shows
 *  the gear apart. */
const OFFSET = 2;

const INK = "#1b2350";

const involute = (a: number) => Math.tan(a) - a;

/** A gear's outline with involute teeth, 20 degree pressure angle. `tip` and
 *  `root` are the tooth's height above and depth below the pitch circle. */
function gearOutline(teeth: number, tip: number, root: number): THREE.Vector2[] {
  const pitch = (MODULE * teeth) / 2;
  const base = pitch * Math.cos(PRESSURE);
  /** Half a tooth's angle at radius r, with a hair of play. */
  const half = (r: number) =>
    Math.PI / 2 / teeth + involute(PRESSURE) - involute(Math.acos(Math.min(1, base / Math.max(r, base)))) - 0.018 / teeth;
  const from = pitch - root * MODULE;
  const to = pitch + tip * MODULE;
  const steps = 6;
  const points: THREE.Vector2[] = [];
  const add = (r: number, a: number) => points.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)));
  for (let i = 0; i < teeth; i++) {
    const middle = (i * 2 * Math.PI) / teeth;
    for (let j = 0; j <= steps; j++) {
      const r = from + ((to - from) * j) / steps;
      add(r, middle - half(r));
    }
    for (let j = steps; j >= 0; j--) {
      const r = from + ((to - from) * j) / steps;
      add(r, middle + half(r));
    }
  }
  return points;
}

function drill(shape: THREE.Shape, x: number, y: number, r: number): THREE.Shape {
  const hole = new THREE.Path();
  hole.absarc(x, y, r, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function solid(shape: THREE.Shape, height: number, material: THREE.Material): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height - 0.024,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.007,
    bevelOffset: -0.007,
    bevelSegments: 2,
    curveSegments: 64,
  });
  g.translate(0, 0, 0.012);
  const mesh = new THREE.Mesh(g, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** The gear's front view on paper, with its centre lines and a title. */
const drawing: Draw = (g, w, h) => {
  const x = w / 2;
  const y = h / 2 + SHEET.gear;
  const outline = (points: THREE.Vector2[], cx: number, cy: number, turn = 0) => {
    g.beginPath();
    for (const p of points) {
      const q = p.clone().rotateAround(new THREE.Vector2(), turn).multiplyScalar(SHRINK);
      g.lineTo(cx + q.x, cy - q.y);
    }
    g.closePath();
    g.stroke();
  };
  const circle = (r: number, cx = x, cy = y) => {
    g.beginPath();
    g.arc(cx, cy, r * SHRINK, 0, Math.PI * 2);
    g.stroke();
  };
  const cross = (cx: number, cy: number, reach: number) => {
    g.beginPath();
    g.moveTo(cx - reach, cy);
    g.lineTo(cx + reach, cy);
    g.moveTo(cx, cy - reach);
    g.lineTo(cx, cy + reach);
    g.stroke();
  };
  g.strokeStyle = INK;
  g.lineWidth = 0.007;
  circle((MODULE * RING) / 2 + 0.2);
  outline(gearOutline(RING, 1.25, 1), x, y);
  outline(gearOutline(SUN, 1, 1.25), x, y);
  circle(0.1);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    const cx = x + CENTRES * SHRINK * Math.cos(a);
    const cy = y - CENTRES * SHRINK * Math.sin(a);
    outline(gearOutline(PLANET, 1, 1.25), cx, cy, a + Math.PI / PLANET);
    circle(0.075, cx, cy);
  }
  g.strokeStyle = "#2f62ff";
  g.lineWidth = 0.005;
  g.setLineDash([0.07, 0.02, 0.015, 0.02]);
  cross(x, y, 0.9);
  g.setLineDash([]);

  // The size of the ring, and the title block.
  const r = ((MODULE * RING) / 2 + 0.2) * SHRINK;
  const line = y + r + 0.14;
  g.beginPath();
  for (const side of [-1, 1]) {
    g.moveTo(x + side * r, y + 0.1);
    g.lineTo(x + side * r, line + 0.04);
    g.moveTo(x + side * (r - 0.05), line - 0.02);
    g.lineTo(x + side * r, line);
    g.lineTo(x + side * (r - 0.05), line + 0.02);
  }
  g.moveTo(x - r, line);
  g.lineTo(x + r, line);
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 0.007;
  g.strokeRect(0.08, h - 0.36, w - 0.16, 0.28);
  const text = (tx: number, ty: number, draw: Draw) => {
    g.save();
    g.translate(tx, ty);
    draw(g, w, h);
    g.restore();
  };
  text(0.14, h - 0.33, words(0.11, INK, ["Planetary gear"]));
  text(0.14, h - 0.195, words(0.075, "#3a3860", ["18, 15 and 48 teeth"], 400));
};

/**
 * 3D: a drawing, and the gear that rises out of it and comes apart; and small
 * copies of three samples on /3d, a circuit board, a building and a beating
 * heart. The sun drives three planets inside a fixed ring; the carrier on top
 * turns at the true ratio, 18 / (18 + 48). `loadSamples` fetches the copies.
 */
export function threeDPlate(): Plate & {
  loadSamples: (prepare: (o: THREE.Object3D) => Promise<unknown>) => void;
  links: { object: THREE.Object3D; href: string }[];
  hover: (index: number) => void;
} {
  const content = new THREE.Group();
  // The drawing and its gear, as one link.
  const drawn = new THREE.Group();
  content.add(drawn);
  const paper = new THREE.Group();
  const sheet = printed(SHEET.width, SHEET.depth, drawing, 440);
  sheet.position.y = 0.034;
  paper.add(slab(SHEET.width, SHEET.depth, 0.03, 0.05, paint("#d5daf0", 0.6), 0.006), sheet);
  paper.position.set(SHEET.x, 0.02, 0);
  drawn.add(paper);

  const set = new THREE.Group();
  set.rotation.x = -Math.PI / 2;
  set.scale.setScalar(SHRINK);
  set.position.set(SHEET.x, 0, SHEET.gear);
  drawn.add(set);

  // Four thin lines from the drawing up to the gear.
  const rise = [0, 1, 2, 3].map((i) => {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const r = ((MODULE * RING) / 2 + 0.2) * SHRINK;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, 1, 6).translate(0, 0.5, 0),
      new THREE.MeshBasicMaterial({ color: BRAND.blue }),
    );
    mesh.position.set(SHEET.x + r * Math.cos(a), 0.05, SHEET.gear + r * Math.sin(a));
    drawn.add(mesh);
    return mesh;
  });

  // The samples: a tile each, the heart's twice as wide, with its name at the
  // front, where the heart never stands before it.
  const dark = navy();
  const tile = (width: number, x: number, z: number, draw: Draw) => {
    const group = new THREE.Group();
    const top = printed(width, 1.14, draw, 420);
    top.position.y = 0.064;
    group.add(slab(width, 1.14, 0.06, 0.09, dark, 0.01), top);
    group.position.set(x, 0, z);
    content.add(group);
    return group;
  };
  const tiles = [
    tile(1.75, 0.975, -0.63, (g, w, h) => {
      g.translate(0, 0.68);
      face("Explainer", (_, write) => {
        write(0.09, 0.225, 0.085, "#9fb0ea", "A beating heart", 400);
      }, 0.11)(g, w, h);
    }),
    tile(0.84, 0.52, 0.63, face("Circuit board", () => {}, 0.11)),
    tile(0.84, 1.43, 0.63, face("Building", () => {}, 0.11)),
  ];
  let samples: Awaited<ReturnType<typeof loadSamples>> | null = null;
  let asked = false;
  // On /3d each part leads to its sample (ProductExplorerPage.tsx), and the
  // one under the mouse lifts a little: drawing, heart, board, building.
  let hovered = -1;
  const lift = [0, 0, 0, 0];

  const steel = paint("#aeb6d2", 0.34, 0.72);

  const pitch = (MODULE * RING) / 2;
  const rim = new THREE.Shape();
  rim.absarc(0, 0, pitch + 0.2, 0, Math.PI * 2);
  rim.holes.push(new THREE.Path(gearOutline(RING, 1.25, 1).reverse()));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.39;
    drill(rim, (pitch + 0.13) * Math.cos(a), (pitch + 0.13) * Math.sin(a), 0.028);
  }
  const ring = solid(rim, 0.26, steel);

  const sun = solid(drill(new THREE.Shape(gearOutline(SUN, 1, 1.25)), 0, 0, 0.1), 0.3, paint("#2f62ff", 0.3, 0.45));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.95, 48), steel);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.36;
  shaft.castShadow = true;

  const pink = paint("#e58fc6", 0.32, 0.45);
  const planets = [0, 1, 2].map(() => {
    const shape = drill(new THREE.Shape(gearOutline(PLANET, 1, 1.25)), 0, 0, 0.075);
    for (let i = 0; i < 5; i++) drill(shape, 0.17 * Math.cos(i * 1.2566), 0.17 * Math.sin(i * 1.2566), 0.042);
    return solid(shape, 0.24, pink);
  });

  // The carrier: a three-armed plate with a pin through each planet.
  const carrier = new THREE.Group();
  const arms = new THREE.Shape();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const r = 0.3 + 0.68 * Math.pow(0.5 + 0.5 * Math.cos(3 * a), 2.6);
    if (i) arms.lineTo(r * Math.cos(a), r * Math.sin(a));
    else arms.moveTo(r, 0);
  }
  drill(arms, 0, 0, 0.2);
  const pins = [0, 1, 2].map((i) => [CENTRES * Math.cos((i * 2 * Math.PI) / 3), CENTRES * Math.sin((i * 2 * Math.PI) / 3)]);
  pins.forEach(([x, y]) => drill(arms, x, y, 0.074));
  carrier.add(solid(arms, 0.08, paint("#5a648c", 0.36, 0.7)));
  for (const [x, y] of pins) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.46, 32), steel);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(x, y, -0.1);
    pin.castShadow = true;
    carrier.add(pin);
  }

  set.add(ring, sun, shaft, ...planets, carrier);

  return {
    content,
    links: [
      { object: drawn, href: "#drawings" },
      { object: tiles[0], href: "#explainers" },
      { object: tiles[1], href: "#boards" },
      { object: tiles[2], href: "#buildings" },
    ],
    hover: (i) => {
      hovered = i;
    },
    loadSamples: (prepare) => {
      if (asked) return;
      asked = true;
      loadSamples()
        .then(async (loaded) => {
          const { heart, board, building } = loaded;
          heart.position.set(0.36, 0.12, 0);
          board.position.set(0.02, 0.14, 0.16);
          building.position.set(0, 0.075, 0.12);
          const all = new THREE.Group();
          all.add(heart, board, building);
          await prepare(all);
          tiles[0].add(heart);
          tiles[1].add(board);
          tiles[2].add(building);
          samples = loaded;
        })
        // Without them the tiles keep their names; the gear is enough.
        .catch(() => {});
    },
    update: (time, focus) => {
      const drive = time * 0.7;
      const carried = (SUN * drive) / (SUN + RING);
      sun.rotation.z = drive;
      shaft.rotation.y = drive;
      carrier.rotation.z = carried;

      // Out of the drawing, then apart, then together again.
      const t = (time + OFFSET) % ROUND;
      const apart = (smoothstep(t, APART[0], APART[1]) - smoothstep(t, TOGETHER[0], TOGETHER[1])) * smoothstep(focus, 0.3, 1);
      const lifted = 0.1 + 0.34 * focus;
      set.position.y = lifted;
      rise.forEach((line) => (line.scale.y = lifted - 0.04));
      sun.position.z = 0.42 * apart;
      shaft.position.z = 0.36 + 0.42 * apart;
      carrier.position.z = 0.3 + 0.95 * apart;
      planets.forEach((planet, i) => {
        const at = carried + (i * 2 * Math.PI) / 3;
        // Where the sun's teeth stand at the point of contact, so a gap of
        // the planet always meets a tooth of the sun.
        const phase = (SUN * (at - drive)) / (2 * Math.PI);
        planet.position.set(CENTRES * Math.cos(at), CENTRES * Math.sin(at), 0.01 + 0.42 * apart);
        planet.rotation.z = at + Math.PI - ((2 * Math.PI) / PLANET) * (0.5 - phase);
      });

      lift.forEach((was, i) => (lift[i] = was + ((hovered === i ? 0.07 : 0) - was) * 0.14));
      drawn.position.y = lift[0];
      tiles.forEach((group, i) => {
        group.position.y = 0.02 + (0.05 + 0.03 * (i % 2)) * focus + Math.sin(time * 0.8 + i * 1.7) * 0.01 * focus + lift[i + 1];
      });
      if (samples) {
        samples.beat(time);
        samples.heart.scale.setScalar(0.7 + 0.3 * focus);
        samples.heart.rotation.y = 0.35 + Math.sin(time * 0.45) * 0.3;
        samples.board.position.y = 0.14 + 0.08 * focus;
        samples.board.rotation.set(0.16 * focus, Math.sin(time * 0.5) * 0.18, 0);
      }
    },
  };
}
