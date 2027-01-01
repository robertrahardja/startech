import * as THREE from "three";
import { arch, face, grow, paint, slab } from "../kit";
import { after, brandPaint, clock, courier, FAINT, float, house, person, QUIET, tick, tile, track, tree } from "../props";
import type { Model } from "../stage";

/** Charities: people arrive at a community hall, and the sign-ups, the case
 *  record and the answers follow by themselves. */
export default function charities(): Model {
  const content = new THREE.Group();
  const place = tile(content, 2.5, 2.4, -0.67, 0, face("", (g) => {
    g.strokeStyle = "rgba(159, 176, 234, 0.3)";
    g.lineWidth = 0.2;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    g.moveTo(0.2, 2.2);
    g.lineTo(1.28, 2.0);
    g.lineTo(1.28, 1.35);
    g.stroke();
  }));
  const hall = place.put(house(1.5, 0.72, 0.5, paint("#5a6cc6", 0.45), brandPaint(0.72, 0.5)), 1.28, 0.9);
  [[0.25, 1.1], [0.42, 1.55], [2.2, 1.25], [2.1, 1.75], [2.28, 0.6]].forEach(([x, y], i) => place.put(tree(1.3 + (i % 3) * 0.35), x, y));
  const way = track([[0.1, 2.24], [1.28, 2.0], [1.28, 1.28]].map(([x, y]) => new THREE.Vector3(x - 1.25, 0, y - 1.2)));
  const people = Array.from({ length: 7 }, (_, i) => place.put(person(brandPaint((i * 0.37) % 1), 1.15), 0, 0));

  const signs = tile(content, 1.16, 0.74, 1.29, -0.83, face("Sign-ups", (g) => {
    g.fillStyle = FAINT;
    g.fillRect(0.1, 0.64, 0.96, 0.01);
  }, 0.115));
  const bars = [0.07, 0.11, 0.09, 0.15, 0.22].map((h, i) => ({ h, mesh: signs.put(slab(0.13, 0.2, 1, 0.02, brandPaint(i / 4), 0.008), 0.2 + i * 0.19, 0.53) }));
  const cases = tile(content, 1.16, 0.74, 1.29, 0, face("Case records", (g, write) => {
    ["Intake", "Case note"].forEach((line, i) => {
      write(0.34, 0.31 + i * 0.19, 0.095, QUIET, line);
      g.strokeStyle = QUIET;
      g.lineWidth = 0.008;
      g.beginPath();
      g.arc(0.19, 0.36 + i * 0.19, 0.055, 0, 7);
      g.stroke();
    });
  }, 0.115));
  const ticks = [0, 1].map((i) => cases.put(tick(0.075, i ? "#e08fcb" : "#2f62ff"), 0.19, 0.36 + i * 0.19));
  const answers = tile(content, 1.16, 0.74, 1.29, 0.83, face("AI assistant", () => {}, 0.115));
  const bubbles = [[0.46, 0.4, 0.62, "#e6e9f8"], [0.66, 0.6, 0.72, "#2f62ff"]].map(([x, y, w, c]) =>
    answers.put(slab(Number(w), 0.15, 0.05, 0.07, paint(String(c), 0.4), 0.008), Number(x), Number(y)),
  );
  const from = place.spot(1.28, 1.2, 0.5);
  const light = courier(content, [
    [arch(from, signs.spot(0.4, 0.4), 1.4), 1.0, 1],
    [arch(from, cases.spot(0.4, 0.4), 1.2), 2.6, 1],
    [arch(from, answers.spot(0.4, 0.4), 1.2), 4.2, 1],
  ]);
  const at = clock(9, 6.4);
  return {
    content,
    links: [
      { object: place.group, href: "#offer" },
      { object: signs.group, href: "/suite/bookings" },
      { object: cases.group, href: "/suite/care" },
      { object: answers.group, href: "/suite/assist" },
    ],
    tall: 0.95,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.2);
      float([place, signs, cases, answers], time, focus);
      hall.scale.setScalar(0.6 + 0.4 * focus);
      people.forEach((p, i) => {
        const s = (time * 0.09 + i / people.length) % 1;
        way.place(p, s);
        p.position.y = Math.abs(Math.sin(time * 6 + i)) * 0.018;
        p.scale.setScalar(1.15 * Math.min(1, s * 10, (1 - s) * 12) + 0.001);
      });
      bars.forEach(({ h, mesh }, i) => (mesh.scale.y = Math.max(0.02, h * (i < 4 ? focus : 0.3 + 0.7 * after(t, 2) * stay))));
      ticks.forEach((k, i) => grow(k, after(t, 3.6 + i * 0.4) * stay));
      bubbles.forEach((b, i) => grow(b, after(t, 5.2 + i * 0.5) * stay));
      light(t);
    },
  };
}
