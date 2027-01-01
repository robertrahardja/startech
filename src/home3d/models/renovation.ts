import * as THREE from "three";
import { arch, face, grow, paint, printed, slab } from "../kit";
import { after, bar, brandPaint, chip, clock, courier, FAINT, float, INK, layout, PAPER, QUIET, sheet, SOFT, text, tile } from "../props";
import type { Model } from "../stage";

/** The flat's walls, as [x1, y1, x2, y2] on the sheet. */
const WALLS = [
  [0.2, 0.45, 2.2, 0.45], [2.2, 0.45, 2.2, 2.0], [2.2, 2.0, 1.45, 2.0], [1.1, 2.0, 0.2, 2.0], [0.2, 2.0, 0.2, 0.45],
  [1.3, 0.45, 1.3, 0.85], [1.3, 1.12, 1.3, 1.25], [1.3, 1.25, 1.7, 1.25], [1.95, 1.25, 2.2, 1.25], [0.2, 1.3, 0.6, 1.3], [0.85, 1.3, 0.95, 1.3], [0.95, 1.3, 0.95, 2.0],
];
/** The kitchen: [x, y, width, depth, height]. */
const KITCHEN = [[1.47, 0.56, 0.22, 0.15, 0.2], [1.71, 0.56, 0.22, 0.15, 0.2], [1.95, 0.56, 0.22, 0.15, 0.36], [2.09, 0.78, 0.15, 0.24, 0.2], [2.09, 1.04, 0.15, 0.24, 0.2]];

/** Renovation: the flat's plan on paper, its walls and kitchen standing up
 *  out of it, and the cutting list and quote that use the same numbers. */
export default function renovation(): Model {
  const content = new THREE.Group();
  const plan = new THREE.Group();
  plan.position.set(-0.66, 0.02, 0);
  plan.add(sheet(2.4, 2.4, layout(
    [0.2, 0.12, text(0.13, INK, "Floor plan", 500)],
    [1.72, 0.14, text(0.09, SOFT, "9.0 by 7.0 m")],
    [0, 0, (g) => {
      g.strokeStyle = INK;
      g.lineWidth = 0.035;
      g.lineCap = "square";
      g.beginPath();
      WALLS.forEach(([a, b, c, d]) => (g.moveTo(a, b), g.lineTo(c, d)));
      g.stroke();
      g.strokeStyle = "#2f62ff";
      g.lineWidth = 0.008;
      g.beginPath();
      g.moveTo(0.2, 2.16);
      g.lineTo(2.2, 2.16);
      [0.2, 1.3, 2.2].forEach((x) => (g.moveTo(x, 2.1), g.lineTo(x, 2.22)));
      g.stroke();
      KITCHEN.forEach(([x, y, w, d]) => g.strokeRect(x - w / 2, y - d / 2, w, d));
    }],
  ), PAPER, 0.05));
  content.add(plan);
  const lift = new THREE.Group();
  lift.position.y = 0.036;
  plan.add(lift);
  const wall = paint("#eef0fb", 0.55);
  const walls = WALLS.map(([a, b, c, d]) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(c - a) + 0.045, 1, Math.abs(d - b) + 0.045).translate(0, 0.5, 0), wall);
    mesh.position.set((a + c) / 2 - 1.2, 0, (b + d) / 2 - 1.2);
    mesh.castShadow = mesh.receiveShadow = true;
    lift.add(mesh);
    return mesh;
  });
  const units = KITCHEN.map(([x, y, w, d, h], i) => {
    const unit = slab(w, d, h, 0.012, brandPaint(i / 4), 0.006);
    unit.position.set(x - 1.2, 0, y - 1.2);
    lift.add(unit);
    return unit;
  });
  const floor = printed(0.86, 0.76, (g, w, h) => {
    g.fillStyle = "rgba(47, 98, 255, 0.14)";
    g.fillRect(0, 0, w, h);
  }, 100);
  floor.position.set(0.55, 0.004, -0.35);
  lift.add(floor);

  const list = tile(content, 1.14, 1.16, 1.3, -0.64, face("Cutting list", (g, write) => {
    [["Side", "2"], ["Shelf", "6"], ["Door", "8"], ["Top", "1"]].forEach(([part, n], i) => {
      const y = 0.34 + i * 0.19;
      g.fillStyle = FAINT;
      g.fillRect(0.1, y + 0.15, 0.94, 0.006);
      write(0.1, y, 0.105, QUIET, part);
      write(0.94, y, 0.105, QUIET, n);
    });
  }, 0.13));
  const quote = tile(content, 1.14, 1.16, 1.3, 0.64, face("Quote", () => {}, 0.13));
  const pale = "rgba(18,16,42,.24)";
  const paper = quote.put(sheet(0.72, 0.7, layout(
    [0.07, 0.07, text(0.095, INK, "Version 2", 500)],
    ...[0.24, 0.32, 0.4].flatMap((y, i): [number, number, ReturnType<typeof bar>][] => [[0.07, y, bar(0.34 - i * 0.05, 0.03, pale)], [0.52, y, bar(0.13, 0.03, pale)]]),
  )), 0.57, 0.76);
  const signed = new THREE.Group();
  signed.add(chip("Signed", 0.5, "#2f62ff", 0.105));
  signed.position.set(0.04, 0.036, 0.2);
  paper.add(signed);

  const light = courier(content, [
    [arch(new THREE.Vector3(0.1, 0.5, -0.5), list.spot(0.5, 0.6), 1.1), 2.6, 1],
    [arch(list.spot(0.5, 0.7), quote.spot(0.5, 0.6), 0.9), 3.9, 0.9],
  ]);
  const at = clock(9, 6);
  return {
    content,
    links: [
      { object: plan, href: "#get-1" },
      { object: list.group, href: "#get-2" },
      { object: quote.group, href: "#get-3" },
    ],
    tall: 0.85,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8, 0.8);
      float([list, quote], time, focus);
      walls.forEach((w, i) => (w.scale.y = Math.max(0.004, 0.44 * after(t, 0.3 + i * 0.07, 0.8) * stay * focus)));
      units.forEach((u, i) => (u.scale.y = Math.max(0.004, after(t, 1.4 + i * 0.16) * stay)));
      paper.position.y = 0.05 + 0.03 * Math.sin(time * 1.2) * focus;
      grow(signed, after(t, 4.9) * stay);
      light(t);
    },
  };
}
