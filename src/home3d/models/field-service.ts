import * as THREE from "three";
import { face, grow, lerp, paint } from "../kit";
import { after, bar, brandPaint, chip, clock, FAINT, float, house, INK, layout, QUIET, sheet, text, tick, tile, tree, vehicle, WHITE } from "../props";
import type { Model } from "../stage";

const STOPS = [0.62, 1.9, 3.18];
/** When the van reaches each house. */
const TIMES = [1.0, 2.9, 4.8];

/** Field service: one van, three calls in a street, and the invoice that is
 *  ready when the last one is done. */
export default function fieldService(): Model {
  const content = new THREE.Group();
  const street = tile(content, 3.8, 1.5, 0, -0.45, face("", (g) => {
    g.fillStyle = "rgba(159, 176, 234, 0.22)";
    g.beginPath();
    g.roundRect(0.08, 1.06, 3.64, 0.36, 0.1);
    g.fill();
    g.fillStyle = "rgba(255, 255, 255, 0.55)";
    for (let x = 0.2; x < 3.6; x += 0.26) g.fillRect(x, 1.235, 0.13, 0.014);
  }));
  const homes = STOPS.map((x, i) => street.put(house(0.82, 0.48, 0.42 + (i % 2) * 0.1, paint(["#5a6cc6", "#6a78cf", "#4a5cb4"][i], 0.45), brandPaint(0.1 + i * 0.4, 0.5)), x, 0.62));
  [[0.1, 0.8], [1.26, 0.7], [2.54, 0.75], [3.68, 0.85]].forEach(([x, y], i) => street.put(tree(1.2 + (i % 2) * 0.5), x, y));
  const done = STOPS.map((x, i) => street.put(tick(0.17, ["#2f62ff", "#9b6bd8", "#e08fcb"][i]), x, 0.62, 1.0));
  const van = street.put(vehicle("van"), 0, 1.24);
  van.scale.setScalar(0.62);

  const jobs = tile(content, 2.3, 0.86, -0.75, 0.82, face("Today's jobs", (g, write) => {
    ["Aircon", "Pump", "Lights"].forEach((job, i) => {
      g.fillStyle = FAINT;
      g.beginPath();
      g.roundRect(0.1 + i * 0.72, 0.33, 0.66, 0.42, 0.07);
      g.fill();
      write(0.17 + i * 0.72, 0.39, 0.105, WHITE, job, 500);
      write(0.17 + i * 0.72, 0.57, 0.085, QUIET, ["9 am", "11 am", "2 pm"][i]);
    });
  }, 0.125));
  const ticks = [0, 1, 2].map((i) => jobs.put(tick(0.07, ["#2f62ff", "#9b6bd8", "#e08fcb"][i]), 0.67 + i * 0.72, 0.6));
  const billing = tile(content, 1.36, 0.86, 1.22, 0.82, face("Invoice", () => {}, 0.125));
  const pale = "rgba(18,16,42,.24)";
  const bill = billing.put(sheet(0.62, 0.62, layout(
    [0.06, 0.06, text(0.085, INK, "Invoice", 500)],
    [0.06, 0.2, bar(0.3, 0.028, pale)], [0.46, 0.2, bar(0.1, 0.028, pale)],
    [0.06, 0.27, bar(0.24, 0.028, pale)], [0.46, 0.27, bar(0.1, 0.028, pale)],
    [0.06, 0.34, bar(0.32, 0.028, pale)], [0.46, 0.34, bar(0.1, 0.028, pale)],
    [0.06, 0.47, text(0.075, INK, "Total", 500)], [0.42, 0.49, bar(0.14, 0.036, INK)],
  )), 0.92, 0.45);
  const sent = billing.put(new THREE.Group(), 0.32, 0.6);
  sent.add(chip("Sent", 0.42, "#2f62ff", 0.11));

  const at = clock(9, 7.2);
  const ways = [-0.35, ...STOPS, 4.15];
  const legs = [[0, TIMES[0]], [TIMES[0] + 0.9, TIMES[1]], [TIMES[1] + 0.9, TIMES[2]], [TIMES[2] + 0.9, 7]];
  return {
    content,
    links: [
      { object: street.group, href: "/suite/dispatch#demo" },
      { object: jobs.group, href: "/suite/dispatch" },
      { object: billing.group, href: "/suite/dispatch#includes-3" },
    ],
    tall: 1.15,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.2);
      float([street, jobs, billing], time, focus);
      homes.forEach((h) => h.scale.setScalar(0.5 + 0.5 * focus));
      let x = ways[0];
      legs.forEach(([a, b], i) => (x = lerp(x, ways[i + 1], after(t, a, b - a))));
      van.position.x = Math.min(3.95, Math.max(-0.15, x)) - 1.9;
      van.scale.setScalar(0.62 * Math.min(1, Math.max(0.001, (x + 0.35) * 5), Math.max(0.001, (4.15 - x) * 5)));
      done.forEach((d, i) => {
        grow(d, after(t, TIMES[i] + 0.4) * stay);
        d.position.y = 0.98 + 0.05 * Math.sin(time * 2 + i);
        d.rotation.x = 0.55;
        grow(ticks[i], after(t, TIMES[i] + 0.5) * stay);
      });
      const out = after(t, TIMES[2] + 1) * stay;
      grow(bill, out);
      bill.position.y = 0.16 * out;
      grow(sent, after(t, TIMES[2] + 1.7) * stay);
    },
  };
}
