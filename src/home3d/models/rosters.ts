import * as THREE from "three";
import { face, glow, grow, lerp, slab } from "../kit";
import { after, brandPaint, chip, clock, FAINT, float, INK, person, QUIET, tile, WHITE } from "../props";
import type { Model } from "../stage";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STAFF = ["Zorbin", "Ilvera", "Tamsil", "Quendy", "Oriven"];
const GRID = { x: 0.92, y: 0.52, w: 0.47, h: 0.365 };
/** Who works on which day; the third person is away on Wednesday. */
const SHIFTS = [[0, 1, 3, 4], [0, 2, 3, 5], [1, 4, 5], [0, 2, 4, 5], [1, 3, 5]];
const GAP = { person: 2, day: 2, cover: 4 };

/** Rosters: a week of shifts. Someone falls ill, the gap shows, and a person
 *  who is free that day slides into it. Names are made up. */
export default function rosters(): Model {
  const content = new THREE.Group();
  const week = tile(content, 3.8, 2.46, 0, 0, face("This week", (g, write) => {
    DAYS.forEach((day, i) => write(GRID.x + 0.1 + i * GRID.w, 0.34, 0.11, QUIET, day));
    STAFF.forEach((name, j) => {
      write(0.36, GRID.y + 0.11 + j * GRID.h, 0.125, WHITE, name);
      g.fillStyle = FAINT;
      DAYS.forEach((_, i) => {
        g.beginPath();
        g.roundRect(GRID.x + i * GRID.w + 0.015, GRID.y + j * GRID.h + 0.015, GRID.w - 0.03, GRID.h - 0.03, 0.05);
        g.fill();
      });
    });
  }, 0.16));
  const paints = STAFF.map((_, j) => brandPaint(j / 4));
  const cell = (day: number, row: number) => [GRID.x + (day + 0.5) * GRID.w, GRID.y + (row + 0.5) * GRID.h] as const;
  STAFF.forEach((_, j) => week.put(person(paints[j], 1.1), 0.2, GRID.y + 0.24 + j * GRID.h));
  const shift = (material: THREE.Material, h = 0.11) => slab(GRID.w - 0.06, GRID.h - 0.07, h, 0.05, material, 0.012);
  const blocks = SHIFTS.flatMap((days, j) => days.map((day) => week.put(shift(paints[j], j ? 0.08 + ((day * 3 + j) % 4) * 0.025 : 0.05), ...cell(day, j))));
  const ill = week.put(shift(paints[GAP.person]), ...cell(GAP.day, GAP.person));
  const frame = week.put(new THREE.Group(), ...cell(GAP.day, GAP.person));
  const hole = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.016, 10, 48), glow("#f0a6d0", 1.4));
  hole.rotation.x = Math.PI / 2;
  hole.position.y = 0.02;
  frame.add(hole);
  const cover = week.put(shift(glow(WHITE, 1.02), 0.16), ...cell(GAP.day, GAP.cover));
  const from = cover.position.clone();
  const to = ill.position.clone();
  const note = week.put(new THREE.Group(), 3.0, 0.18);
  note.add(chip("Relief found", 0.86, "#f0a6d0", 0.115, INK));

  const at = clock(8.5, 5.6);
  return {
    content,
    links: [
      { object: week.group, href: "#includes-3" },
    ],
    tall: 0.65,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 7.8);
      float([week], time, focus);
      blocks.forEach((b, i) => (b.scale.y = Math.max(0.02, Math.min(1, focus * 1.7 - ((i * 0.23) % 1) * 0.7))));
      const away = after(t, 0.7, 0.7) * stay;
      ill.position.y = 0.7 * away;
      grow(ill, 1 - away);
      grow(frame, after(t, 1.2) * (1 - after(t, 3.9)) * (1 + 0.08 * Math.sin(time * 6)));
      const move = after(t, 2.6, 1.3);
      cover.position.set(lerp(from.x, to.x, move), 0.5 * Math.sin(move * Math.PI), lerp(from.z, to.z, move));
      grow(cover, after(t, 2.0) * stay);
      grow(note, after(t, 4.1) * stay);
    },
  };
}
