import * as THREE from "three";
import { arch, face, glow, grow, lerp, paint, slab } from "../kit";
import { after, brandPaint, chip, clock, courier, FAINT, float, house, INK, person, QUIET, tile, WHITE } from "../props";
import type { Model } from "../stage";

const PERIODS = { x: 0.1, y: 0.4, w: 0.4, h: 0.21 };

/** Schools: seats fill as families sign up, and a relief teacher slides into
 *  the timetable when one is away. */
export default function schools(): Model {
  const content = new THREE.Group();
  const room = tile(content, 2.3, 2.4, -0.77, 0, face("", (g) => {
    g.fillStyle = "rgba(159, 176, 234, 0.12)";
    g.beginPath();
    g.roundRect(0.14, 1.02, 2.02, 1.28, 0.08);
    g.fill();
  }));
  const school = room.put(house(1.72, 0.42, 0.5, paint("#5a6cc6", 0.45), brandPaint(0.62, 0.5)), 1.15, 0.66);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.13, 10, 1), new THREE.MeshStandardMaterial({ color: "#f0a6d0", side: THREE.DoubleSide, roughness: 0.6 }));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 8), paint("#dfe5ff", 0.3, 0.6));
  pole.position.set(0.6, 0.9, 0);
  flag.position.set(0.715, 1.08, 0);
  school.add(pole, flag);
  const wood = paint("#c9cff0", 0.5);
  const seats: THREE.Object3D[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 5; c++) {
      const x = 0.35 + c * 0.4;
      const y = 1.18 + r * 0.38;
      room.put(slab(0.26, 0.13, 0.09, 0.02, wood, 0.008), x, y);
      seats.push(room.put(person(brandPaint(((r * 5 + c) * 0.29) % 1), 0.95), x, y + 0.15));
    }

  const signs = tile(content, 1.38, 0.88, 1.16, -0.76, face("Sign-ups", (_, write) => {
    write(0.1, 0.33, 0.34, WHITE, "15 / 15", 500);
    write(0.1, 0.68, 0.09, QUIET, "Class is full");
  }, 0.13));
  const times = tile(content, 1.38, 1.4, 1.16, 0.5, face("Relief", (g) => {
    g.fillStyle = FAINT;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        g.roundRect(PERIODS.x + i * PERIODS.w + 0.012, PERIODS.y + j * PERIODS.h + 0.012, PERIODS.w - 0.024, PERIODS.h - 0.024, 0.03);
        g.fill();
      }
  }, 0.13));
  const cell = (c: number, r: number) => [PERIODS.x + (c + 0.5) * PERIODS.w, PERIODS.y + (r + 0.5) * PERIODS.h] as const;
  const block = (material: THREE.Material, h = 0.08) => slab(PERIODS.w - 0.05, PERIODS.h - 0.05, h, 0.03, material, 0.008);
  [[0, 0], [0, 2], [1, 1], [1, 3], [2, 0], [2, 2], [0, 3]].forEach(([c, r]) => times.put(block(brandPaint(c / 2)), ...cell(c, r)));
  const gap = times.put(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 10, 36), glow("#f0a6d0", 1.4)), ...cell(1, 2), 0.02);
  gap.rotation.x = Math.PI / 2;
  const relief = times.put(block(glow(WHITE, 1.02), 0.13), ...cell(1, 2));
  const to = relief.position.clone();
  const note = times.put(new THREE.Group(), 0.97, 0.18);
  note.add(chip("Covered", 0.6, "#f0a6d0", 0.105, INK));

  const light = courier(content, [[arch(signs.spot(0.3, 0.5), room.spot(1.2, 1.4), 1.2), 0.4, 1.1]]);
  const at = clock(9, 6.4);
  return {
    content,
    links: [
      { object: room.group, href: "#offer" },
      { object: signs.group, href: "/suite/bookings" },
      { object: times.group, href: "/suite/rosters" },
    ],
    tall: 1.1,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.2);
      float([room, signs, times], time, focus);
      school.scale.setScalar(0.6 + 0.4 * focus);
      flag.rotation.y = Math.sin(time * 2.4) * 0.25;
      seats.forEach((s, i) => grow(s, 0.95 * Math.max(i < 6 ? focus : 0, after(t, 1.4 + ((i * 7) % 15) * 0.1) * stay)));
      grow(gap, after(t, 3.4) * (1 - after(t, 5.4)) * (1 + 0.1 * Math.sin(time * 6)));
      const move = after(t, 4.2, 1.2);
      relief.position.set(lerp(to.x + 0.5, to.x, move), 0.5 * (1 - move), to.z);
      grow(relief, after(t, 4.1, 0.4) * stay);
      grow(note, after(t, 5.5) * stay);
      light(t);
    },
  };
}
