import * as THREE from "three";
import { face, paint, slab } from "../kit";
import { after, brandPaint, clock, float, QUIET, tile, WHITE } from "../props";
import type { Model } from "../stage";

const LAYERS = 10;
const HIGH = 0.095;

/** Grants: the cost of a system as ten layers. The coloured ones are the
 *  most a grant can pay: half for a company, eight in ten for a charity.
 *  The shares are the ones on /grants; change them together. */
export default function grants(only?: string): Model {
  const content = new THREE.Group();
  const plain = paint("#d5daf0", 0.55);
  const stacks = ([["companies", 5], ["charities", 8]] as [string, number][])
    .filter(([name]) => !only || name === only)
    .map(([name, paid], i, all) => {
      const width = all.length > 1 ? 1.8 : 2.4;
      const base = tile(content, width, 2.4, all.length > 1 ? (i - 0.5) * 1.92 : -0.6, 0, face("", (g, write) => {
        write(0.12, 1.78, 0.36, WHITE, `Up to ${paid * 10}%`, 500);
        write(0.12, 2.15, 0.12, QUIET, `for ${name}`);
        g.strokeStyle = "rgba(159, 176, 234, 0.4)";
        g.lineWidth = 0.01;
        g.setLineDash([0.04, 0.03]);
        g.strokeRect(width / 2 - 0.6, 0.46, 1.2, 1.14);
      }));
      const layers = Array.from({ length: LAYERS }, (_, k) =>
        base.put(slab(1.12, 1.06, HIGH, 0.07, k < LAYERS - paid ? plain : brandPaint((k - LAYERS + paid) / Math.max(1, paid - 1)), 0.012), width / 2, 1.03),
      );
      return { base, layers, paid };
    });
  // On the charities page: what the grant went into.
  const parts = only
    ? ["Bookings", "Case notes", "AI assistant"].map((name, i) => {
        const part = tile(content, 1.12, 0.74, 1.34, (i - 1) * 0.83, face(name, () => {}, 0.125));
        const light = part.put(slab(0.92, 0.3, 0.09, 0.05, brandPaint(i / 2), 0.012), 0.56, 0.5);
        return { part, light };
      })
    : [];
  const at = clock(8, 4);
  return {
    content,
    links: [
      // /charities shows its own grants further down the same page.
      ...stacks.map(({ base, paid }) => ({ object: base.group, href: only ? "#grants" : paid === 5 ? "#grant-edge" : "#grant-tss" })),
      ...parts.map(({ part }, i) => ({ object: part.group, href: ["/suite/bookings", "/suite/care", "/suite/assist"][i] })),
    ],
    tall: 1.95,
    pitch: 0.5,
    update: (time, focus) => {
      const t = at(time);
      float([...stacks.map((s) => s.base), ...parts.map((p) => p.part)], time, focus);
      const open = after(t, 0.8, 1.2) * (1 - after(t, 6.6, 1.1));
      stacks.forEach(({ layers, paid }, s) =>
        layers.forEach((layer, k) => {
          const grant = k >= LAYERS - paid;
          const fall = Math.max(0, 1 - Math.min(1, focus * 1.8 - k * 0.07));
          const lift = grant ? open * (0.24 + 0.035 * (k - LAYERS + paid)) : 0;
          layer.position.y = k * (HIGH + 0.006) + lift + fall * 1.6;
          layer.visible = fall < 0.98;
          layer.rotation.y = grant ? open * 0.1 * Math.sin(time * 0.8 + k * 0.35 + s) : 0;
        }),
      );
      parts.forEach(({ light }, i) => (light.scale.y = Math.max(0.05, 0.12 + 0.88 * after(t, 1.8 + i * 0.6, 0.6) * (1 - after(t, 6.8, 0.8)))));
    },
  };
}
