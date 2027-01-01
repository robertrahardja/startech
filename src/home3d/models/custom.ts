import * as THREE from "three";
import { face, navy, paint, slab } from "../kit";
import { after, brandPaint, clock, float, tile } from "../props";
import type { Model } from "../stage";
import { logoPaint, logoSolid, markShapes } from "../markSolid";

/** Custom work: ready parts on one side and, beside them, a space of its own
 *  shape. The piece made for it comes down and fits. */
export default function custom(): Model {
  const content = new THREE.Group();
  const ready = ["Bookings", "Jobs", "Invoices"].map((name, i) => {
    const part = tile(content, 1.12, 0.74, -1.34, (i - 1) * 0.83, face(name, () => {}, 0.125));
    part.put(slab(0.92, 0.18, 0.07 + i * 0.03, 0.05, brandPaint(i / 2), 0.012), 0.56, 0.52);
    return part;
  });

  const shapes = markShapes(1.92);
  const place = new THREE.Group();
  place.position.set(0.62, 0.02, 0);
  content.add(place);
  // The tile with the logo cut out of it.
  const plate = new THREE.Shape([[-1.25, -1.2], [1.25, -1.2], [1.25, 1.2], [-1.25, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)));
  const wider = shapes.map((s) => new THREE.Path(s.getPoints().map((p) => p.clone())));
  plate.holes.push(...wider);
  const cut = new THREE.Mesh(new THREE.ExtrudeGeometry(plate, { depth: 0.14, bevelEnabled: false }).rotateX(-Math.PI / 2), navy());
  cut.castShadow = cut.receiveShadow = true;
  const floor = slab(2.5, 2.4, 0.02, 0.01, paint("#050817", 0.7), 0.004);
  place.add(floor, cut);
  shapes.forEach((s) => {
    const points = s.getPoints().map((p) => new THREE.Vector3(p.x, 0.145, -p.y));
    place.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: "#8fa9ff" })));
  });

  const piece = new THREE.Group();
  const solid = logoSolid(1.92, { depth: 0.16, bevelSize: -0.012, bevelThickness: 0.045, bevelSegments: 6, curveSegments: 24 });
  const body = new THREE.Mesh(solid.rotateX(-Math.PI / 2), logoPaint());
  body.castShadow = true;
  piece.add(body);
  place.add(piece);
  const flash = shapes.map((s) => {
    const material = new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true });
    place.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(s.getPoints().map((p) => new THREE.Vector3(p.x, 0.16, -p.y))), material));
    return material;
  });

  const now = clock(8, 2.2);
  return {
    content,
    links: [
      ...ready.map(({ group }, i) => ({ object: group, href: ["/suite/bookings", "/suite/dispatch", "/suite/dispatch#includes-3"][i] })),
      { object: place, href: "#build" },
    ],
    tall: 1.15,
    update: (time, focus) => {
      const t = now(time);
      float(ready, time, focus);
      const down = after(t, 2.4, 1.3) * (1 - after(t, 6.6, 1.2));
      piece.position.y = 0.05 + (1 - down) * 0.62 * focus + Math.sin(time * 1.1) * 0.03 * (1 - down);
      piece.rotation.set(0.12 * Math.sin(time * 0.8) * (1 - down), 0.5 * (1 - down) * Math.sin(time * 0.45 + 0.6), 0);
      const lit = Math.exp(-(((t - 3.75) * 3) ** 2));
      flash.forEach((m) => (m.opacity = lit));
    },
  };
}
