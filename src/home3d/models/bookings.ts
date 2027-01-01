import * as THREE from "three";
import { arch, face, glow, grow, slab, type Draw } from "../kit";
import { after, bar, brandPaint, chip, clock, courier, FAINT, float, layout, person, phone, QUIET, text, tick, tile, WHITE } from "../props";
import type { Model } from "../stage";

const CELL = { x: 0.13, y: 0.56, w: 0.418, h: 0.29 };

/** A made-up QR pattern; it leads nowhere. */
const code: Draw = (g, w) => {
  const n = 17;
  const s = w / n;
  g.fillStyle = "#fff";
  g.fillRect(-s, -s, w + 2 * s, w + 2 * s);
  g.fillStyle = "#0a0d1e";
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) if ((i * 7 + j * 13 + i * j * 3) % 5 < 2) g.fillRect(i * s, j * s, s, s);
  for (const [x, y] of [[0, 0], [n - 5, 0], [0, n - 5]]) {
    g.fillStyle = "#0a0d1e";
    g.fillRect(x * s, y * s, 5 * s, 5 * s);
    g.fillStyle = "#fff";
    g.fillRect((x + 1) * s, (y + 1) * s, 3 * s, 3 * s);
    g.fillStyle = "#0a0d1e";
    g.fillRect((x + 2) * s, (y + 2) * s, s, s);
  }
};

/** Bookings: a sign-up on a phone lands in the week, and the person checks
 *  in at the door with a code. */
export default function bookings(): Model {
  const content = new THREE.Group();
  const week = tile(content, 2.35, 2.4, -0.76, 0, face("This week", (g, write) => {
    ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((day, i) => write(CELL.x + 0.03 + i * CELL.w, 0.4, 0.1, QUIET, day));
    g.fillStyle = FAINT;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 6; j++) {
        g.beginPath();
        g.roundRect(CELL.x + i * CELL.w + 0.014, CELL.y + j * CELL.h + 0.014, CELL.w - 0.028, CELL.h - 0.028, 0.035);
        g.fill();
      }
  }, 0.16));
  const block = (day: number, slot: number, height: number, material: THREE.Material) =>
    week.put(slab(CELL.w - 0.05, CELL.h - 0.05, height, 0.035, material, 0.01), CELL.x + (day + 0.5) * CELL.w, CELL.y + (slot + 0.5) * CELL.h);
  const standing = [[0, 0], [0, 2], [0, 3], [1, 1], [1, 4], [2, 1], [2, 5], [3, 2], [3, 3], [4, 1], [4, 4], [4, 5]].map(([day, slot], i) =>
    block(day, slot, slot ? 0.07 + 0.05 * (i % 3) : 0.05, brandPaint((day + 0.5) / 5)),
  );
  const fresh = [[2, 2], [3, 1], [1, 2]].map(([day, slot]) => block(day, slot, 0.2, glow(WHITE, 1.02)));

  const mobile = phone(0.86, 1.2, layout(
    [0.12, 0.13, text(0.13, WHITE, "Sign up", 500)],
    [0.12, 0.34, bar(0.62, 0.12, "rgba(159,176,234,.22)")],
    [0.12, 0.52, bar(0.62, 0.12, "rgba(159,176,234,.22)")],
    [0.12, 0.7, bar(0.4, 0.04)],
  ));
  mobile.position.set(1.12, 0.1, -0.62);
  content.add(mobile);
  const press = chip("Book", 0.6, "#2f62ff", 0.1);
  press.position.set(0, 0.075, 0.37);
  mobile.add(press);

  const door = tile(content, 1.24, 1.0, 1.12, 0.7, face("Check in", (g, write) => {
    g.save();
    g.translate(0.12, 0.38);
    code(g, 0.48, 0.48);
    g.restore();
    write(0.72, 0.36, 0.085, QUIET, "At the door");
  }, 0.125));
  const people = [0, 1, 2].map((i) => door.put(person(brandPaint(0.15 + i * 0.4), 1.25), 0.76 + i * 0.17, 0.74));
  const done = door.put(tick(0.12), 0.36, 0.62);

  const send = arch(new THREE.Vector3(1.12, 0.3, -0.25), week.spot(CELL.x + 2.5 * CELL.w, CELL.y + 2.5 * CELL.h), 1.15);
  const arrive = arch(week.spot(CELL.x + 2.5 * CELL.w, CELL.y + 2.5 * CELL.h), door.spot(0.4, 0.62), 0.9);
  const light = courier(content, [[send, 0.8, 1.1], [arrive, 3.2, 1.1]]);
  const at = clock(9, 6);
  return {
    content,
    links: [
      { object: week.group, href: "#includes-1" },
      { object: mobile, href: "#includes-2" },
      { object: door.group, href: "#includes-3" },
    ],
    tall: 0.75,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.2);
      float([week, door], time, focus);
      mobile.position.y = 0.1 + 0.16 * focus + Math.sin(time * 0.9) * 0.015;
      mobile.rotation.set(0.22 * focus, 0, 0);
      press.position.y = 0.075 - 0.03 * Math.exp(-(((t - 0.6) * 5) ** 2));
      standing.forEach((b, i) => (b.scale.y = Math.max(0.01, focus * (1 + 0.04 * Math.sin(time + i)))));
      fresh.forEach((b, i) => {
        b.scale.y = Math.max(0.01, after(t, 1.8 + i * 0.35) * stay);
        b.visible = b.scale.y > 0.02;
      });
      people.forEach((p, i) => grow(p, 1.25 * after(t, 4.4 + i * 0.35) * stay));
      grow(done, after(t, 4.2) * stay);
      light(t);
    },
  };
}
