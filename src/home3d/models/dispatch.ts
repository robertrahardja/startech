import * as THREE from "three";
import { face, grow, paint, slab } from "../kit";
import { after, clock, FAINT, float, pin, QUIET, tick, tile, track, vehicle, WHITE } from "../props";
import type { Model } from "../stage";

const COLUMNS = [0.2, 0.98, 1.76, 2.44];
const ROWS = [0.5, 1.09, 1.68, 2.24];
const WAYS: [number, number][][] = [
  [[0, 3], [0, 2], [1, 2], [1, 1], [2, 1]],
  [[3, 3], [2, 3], [2, 2], [3, 2], [3, 0]],
  [[0, 0], [1, 0], [1, 1], [0, 1]],
];
const JOBS = ["1042", "1043", "1044"];
const COLOURS = ["#5b85ff", "#c08ae6", "#f0a6d0"];

/** Dispatch: three vans on the town's streets, and the list of jobs that
 *  follows them. */
export default function dispatch(): Model {
  const content = new THREE.Group();
  const at = ([c, r]: [number, number]) => [COLUMNS[c], ROWS[r]] as const;
  const town = tile(content, 2.64, 2.4, -0.6, 0, face("On the road", (g) => {
    g.strokeStyle = "rgba(159, 176, 234, 0.16)";
    g.lineWidth = 0.13;
    g.lineCap = "round";
    g.beginPath();
    COLUMNS.forEach((x) => (g.moveTo(x, ROWS[0]), g.lineTo(x, ROWS[3])));
    ROWS.forEach((y) => (g.moveTo(COLUMNS[0], y), g.lineTo(COLUMNS[3], y)));
    g.stroke();
    g.lineWidth = 0.03;
    g.lineJoin = "round";
    WAYS.forEach((way, i) => {
      g.strokeStyle = COLOURS[i];
      g.beginPath();
      way.forEach((p) => g.lineTo(...at(p)));
      g.stroke();
    });
  }, 0.15));
  const walls = ["#4a5cb4", "#5a6cc6", "#3d4d9c"].map((c) => paint(c, 0.45));
  const blocks: THREE.Object3D[] = [];
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 3; r++) {
      const w = COLUMNS[c + 1] - COLUMNS[c] - 0.26;
      const d = ROWS[r + 1] - ROWS[r] - 0.26;
      for (let k = 0; k < 2; k++) {
        // Low at the back, so the title and the streets stay in sight.
        const h = 0.08 + (((c * 5 + r * 3 + k * 4) % 7) / 7) * (0.1 + 0.1 * r);
        blocks.push(town.put(slab(w / 2 - 0.03, d, h, 0.03, walls[(c + r + k) % 3], 0.01), COLUMNS[c] + 0.13 + w * (0.25 + 0.5 * k), (ROWS[r] + ROWS[r + 1]) / 2));
      }
    }
  const drives = WAYS.map((way, i) => {
    const line = track(way.map((p) => new THREE.Vector3(at(p)[0] - 1.32, 0.005, at(p)[1] - 1.2)));
    const van = vehicle(i === 1 ? "lorry" : "van");
    van.scale.setScalar(0.5);
    const goal = pin(COLOURS[i], 0.62);
    const end = way[way.length - 1];
    town.put(goal, at(end)[0], at(end)[1]);
    town.put(van, 0, 0);
    return { line, van, goal, start: 0.3 + i * 0.5, takes: 4 + i * 0.6 };
  });

  const list = tile(content, 1.08, 2.4, 1.36, 0, face("Jobs", (g, write) => {
    JOBS.forEach((job, i) => {
      const y = 0.42 + i * 0.62;
      g.fillStyle = FAINT;
      g.beginPath();
      g.roundRect(0.09, y, 0.9, 0.52, 0.07);
      g.fill();
      write(0.17, y + 0.08, 0.14, WHITE, job, 500);
      write(0.17, y + 0.29, 0.095, QUIET, ["Repair", "Delivery", "Visit"][i]);
    });
  }, 0.15));
  const lamps = JOBS.map((_, i) => {
    const lamp = list.put(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 36), paint(COLOURS[i], 0.4)), 0.8, 0.68 + i * 0.62, 0.02);
    lamp.rotation.x = Math.PI / 2;
    return list.put(tick(0.11, COLOURS[i]), 0.8, 0.68 + i * 0.62);
  });
  const now = clock(9, 6.6);
  return {
    content,
    links: [
      { object: town.group, href: "#demo" },
      { object: list.group, href: "#includes-1" },
    ],
    tall: 0.85,
    update: (time, focus) => {
      const t = now(time);
      const stay = 1 - after(t, 8.3);
      float([town, list], time, focus);
      blocks.forEach((b, i) => (b.scale.y = Math.max(0.02, Math.min(1, focus * 1.6 - ((i * 0.37) % 1) * 0.6))));
      drives.forEach(({ line, van, goal, start, takes }, i) => {
        const s = after(t, start, takes);
        line.place(van, s);
        van.scale.setScalar(0.5 * stay + 0.001);
        const there = after(t, start + takes - 0.2) * stay;
        goal.scale.setScalar(1 + 0.18 * there * (1 + 0.3 * Math.sin(time * 5)));
        grow(lamps[i], there);
      });
    },
  };
}
