import * as THREE from "three";
import { arch, face, grow, paint, printed, slab } from "../kit";
import { after, bar, brandPaint, clock, courier, FAINT, float, INK, layout, QUIET, sheet, SOFT, text, tick, tile, WHITE } from "../props";
import type { Model } from "../stage";

const NOTES = ["Intake", "Assessment", "Care plan", "Review"];

/** Care: one client's folder rises from the drawer and its record fills in,
 *  from intake to review. The client is made up. */
export default function care(): Model {
  const content = new THREE.Group();
  const drawer = tile(content, 1.62, 2.4, -1.06, 0, () => {});
  const folders = [0, 1, 2, 3, 4, 5].map((i) => {
    const folder = new THREE.Group();
    const colour = brandPaint(i / 5, 0.45);
    const back = slab(1.24, 0.72, 0.045, 0.05, colour, 0.01);
    back.rotation.x = Math.PI / 2;
    back.position.y = 0.38;
    const tab = slab(0.36, 0.2, 0.045, 0.04, colour, 0.01);
    tab.rotation.x = Math.PI / 2;
    tab.position.set(-0.4 + (i % 3) * 0.38, 0.76, 0);
    const name = printed(0.5, 0.12, text(0.09, WHITE, `Client ${204 + i}`, 500), 420);
    name.rotation.x = 0;
    name.position.set(-0.3, 0.6, 0.052);
    const paper = slab(1.1, 0.64, 0.02, 0.02, paint("#e4e8f8", 0.6), 0.005);
    paper.rotation.x = Math.PI / 2;
    paper.position.set(0.02, 0.41, -0.03);
    folder.add(back, tab, name, paper);
    folder.rotation.x = -0.32;
    return drawer.put(folder, 0.81, 0.62 + i * 0.3);
  });

  const record = tile(content, 1.98, 1.42, 0.86, -0.49, face("Client 206", (g, write) => {
    const fill = g.createLinearGradient(0.12, 0.4, 0.5, 0.8);
    fill.addColorStop(0, "#3b6bff");
    fill.addColorStop(1, "#f0a6d0");
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0.34, 0.62, 0.2, 0, Math.PI * 2);
    g.fill();
    write(0.215, 0.535, 0.17, WHITE, "IQ", 500);
    write(0.13, 0.92, 0.11, WHITE, "Ilvera Quon");
    g.fillStyle = FAINT;
    g.fillRect(0.13, 1.1, 0.52, 0.03);
    g.fillRect(0.13, 1.18, 0.36, 0.03);
    g.fillRect(1.0, 0.36, 0.012, 0.88);
    NOTES.forEach((note, i) => {
      write(1.18, 0.27 + i * 0.29, 0.105, WHITE, note);
      g.fillStyle = FAINT;
      g.fillRect(1.18, 0.41 + i * 0.29, 0.6 - (i % 2) * 0.16, 0.025);
    });
  }, 0.15));
  const dots = NOTES.map((_, i) => record.put(tick(0.075, ["#2f62ff", "#6d66e8", "#9b6bd8", "#e08fcb"][i]), 1.006, 0.34 + i * 0.29));

  const visit = tile(content, 0.94, 0.86, 0.34, 0.77, face("Next visit", (_, write) => {
    write(0.09, 0.33, 0.17, WHITE, "Tue 10 am", 500);
    write(0.09, 0.58, 0.085, QUIET, "At home");
  }, 0.11));
  const signed = tile(content, 0.94, 0.86, 1.38, 0.77, face("Care plan", () => {}, 0.11));
  const plan = signed.put(sheet(0.52, 0.48, layout(
    [0.05, 0.05, text(0.075, INK, "Plan", 500)],
    [0.05, 0.17, bar(0.4, 0.026, "rgba(18,16,42,.25)")],
    [0.05, 0.23, bar(0.32, 0.026, "rgba(18,16,42,.25)")],
    [0.05, 0.29, bar(0.38, 0.026, "rgba(18,16,42,.25)")],
    [0.05, 0.37, text(0.065, SOFT, "Signed")],
  )), 0.38, 0.6);
  const stamp = signed.put(tick(0.11, "#e08fcb"), 0.72, 0.68);

  const light = courier(content, [
    [arch(new THREE.Vector3(-1, 0.95, 0.1), record.spot(1.0, 0.34), 1.5), 1.1, 1.1],
    [arch(record.spot(1.0, 1.21), signed.spot(0.5, 0.5), 0.9), 4.4, 0.9],
  ]);
  const at = clock(9, 6);
  return {
    content,
    links: [
      { object: drawer.group, href: "#includes-1" },
      { object: record.group, href: "#includes-2" },
      { object: visit.group, href: "#includes-3" },
      { object: signed.group, href: "#includes-3" },
    ],
    tall: 1.35,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.1, 0.6);
      float([drawer, record, visit, signed], time, focus);
      folders.forEach((f, i) => {
        f.position.y = i === 2 ? 0.42 * after(t, 0.3, 0.8) * stay * focus : 0;
        f.rotation.x = -0.32 + 0.03 * Math.sin(time * 0.7 + i);
        f.scale.setScalar(Math.max(0.01, focus));
      });
      dots.forEach((d, i) => grow(d, after(t, 2.2 + i * 0.5) * stay));
      plan.position.y = 0.04 * Math.sin(time) * focus + 0.04;
      grow(stamp, after(t, 5.3) * stay);
      light(t);
    },
  };
}
