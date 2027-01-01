import * as THREE from "three";
import { face, glow, grow } from "../kit";
import { after, chip, clock, float, QUIET, tick, tile, vehicle, type Vehicle, INK, WHITE } from "../props";
import type { Model } from "../stage";

const FLEET: [Vehicle, string, string][] = [["van", "Van 1", "Insurance"], ["bus", "Bus 2", "Inspection"], ["car", "Car 3", "Licence"]];

/** Fleet: three vehicles on their stands. One has a paper that runs out
 *  soon; it is raised, renewed and set down again. */
export default function fleet(): Model {
  const content = new THREE.Group();
  const stands = FLEET.map(([kind, name, paper], i) => {
    const x = (i - 1) * 1.29;
    const stand = tile(content, 1.18, 1.5, x, -0.45, face("", (_, write) => write(0.1, 1.27, 0.14, WHITE, name, 500)));
    const car = vehicle(kind, i === 1 ? "#dfe5ff" : WHITE);
    car.scale.setScalar(1.08);
    car.rotation.y = 0.5;
    stand.put(car, 0.59, 0.7);
    const ring = stand.put(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 10, 72), glow("#5b85ff", 1.1)), 0.59, 0.7, 0.02);
    ring.rotation.x = Math.PI / 2;
    const card = tile(content, 1.18, 0.78, x, 0.82, face(paper, (_, write) => {
      write(0.1, 0.27, 0.09, QUIET, "Valid until");
    }, 0.12));
    const ready = card.put(new THREE.Group(), 0.46, 0.56);
    ready.add(chip("2027", 0.6, "#2f62ff", 0.12));
    const ok = card.put(tick(0.1), 0.96, 0.56);
    return { stand, card, car, ring, ready, ok };
  });
  const due = stands[1].card.put(new THREE.Group(), 0.46, 0.56);
  due.add(chip("12 days", 0.66, "#f0a6d0", 0.12, INK));
  const warn = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 10, 72), glow("#f0a6d0", 1.3));
  warn.rotation.x = Math.PI / 2;
  stands[1].stand.put(warn, 0.59, 0.7, 0.02);

  const at = clock(8, 1.9);
  return {
    content,
    links: stands.flatMap(({ stand, card }) => [
      { object: stand.group, href: "#includes-1" },
      { object: card.group, href: "#includes-3" },
    ]),
    tall: 0.95,
    update: (time, focus) => {
      const t = at(time);
      const flag = after(t, 0.4, 0.6) * (1 - after(t, 4.2, 0.5));
      float(stands.flatMap((s) => [s.stand, s.card]), time, focus);
      stands.forEach(({ car, ready, ok }, i) => {
        const up = i === 1 ? flag : 0;
        car.position.y = 0.3 * up * focus;
        car.rotation.y = 0.5 + Math.sin(time * 0.4 + i) * 0.12;
        grow(ready, i === 1 ? 1 - flag : 1);
        grow(ok, i === 1 ? 1 - flag : 1);
      });
      grow(due, flag);
      grow(warn, flag * (1 + 0.05 * Math.sin(time * 5)));
      stands[1].ring.visible = flag < 0.5;
    },
  };
}
