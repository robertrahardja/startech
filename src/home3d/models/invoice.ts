import * as THREE from "three";
import { arch, archLine, BRAND, centred, face, glow, grow, paint, printed } from "../kit";
import { after, bar, chip, clock, float, INK, layout, sheet, SOFT, text, tick, tile } from "../props";
import type { Model } from "../stage";

const pale = "rgba(18,16,42,.24)";
const bill = (k: number) => sheet(0.72 * k, 0.86 * k, (g, w, h) => {
  g.scale(k, k);
  layout(
    [0.07, 0.07, text(0.12, INK, "Invoice", 500)],
    [0.07, 0.22, text(0.075, SOFT, "No. 1042")],
    ...[0.36, 0.44, 0.52].flatMap((y, i): [number, number, ReturnType<typeof bar>][] => [[0.07, y, bar(0.32 - i * 0.05, 0.03, pale)], [0.53, y, bar(0.12, 0.03, pale)]]),
    [0.07, 0.66, text(0.09, INK, "Total", 500)],
    [0.49, 0.69, bar(0.16, 0.04, INK)],
  )(g, w, h);
});

/** InvoiceNow: an e-invoice crosses the network from one company's system to
 *  its customer's, and a copy goes to the tax office. */
export default function invoice(): Model {
  const content = new THREE.Group();
  const you = tile(content, 1.14, 1.5, -1.33, 0.4, face("Your system", () => {}, 0.13));
  const them = tile(content, 1.14, 1.5, 1.33, 0.4, face("Your customer", () => {}, 0.13));
  const tax = tile(content, 1.3, 0.9, 0, -0.74, face("IRAS", () => {}, 0.13));

  const hub = new THREE.Group();
  hub.position.set(0, 0.02, 0.5);
  content.add(hub);
  const name = printed(1.1, 0.16, centred(0.12, "#ffffff", "InvoiceNow"), 420);
  name.position.set(0, 0.006, 0.62);
  hub.add(name);
  const steel = paint("#5a64a8", 0.35, 0.6);
  const rings = [0.22, 0.34, 0.46].map((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014 + i * 0.004, 12, 72), i === 1 ? glow(BRAND.violet, 1.1) : steel);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05 + (2 - i) * 0.07;
    hub.add(ring);
    return ring;
  });
  const nodes = Array.from({ length: 8 }, (_, i) => {
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.035, 18, 12), glow(i % 2 ? "#f0a6d0" : "#7da0ff", 1.15));
    hub.add(node);
    return { node, a: (i / 8) * Math.PI * 2, r: i % 2 ? 0.34 : 0.46, y: i % 2 ? 0.12 : 0.05 };
  });

  const home = new THREE.Vector3(-1.33, 0.14, 0.52);
  const mid = new THREE.Vector3(0, 0.55, 0.5);
  const goal = new THREE.Vector3(1.33, 0.14, 0.52);
  const office = new THREE.Vector3(0.22, 0.14, -0.66);
  const curves = [arch(home, mid, 1.1), arch(mid, goal, 1.1), arch(mid, office, 1.15)];
  curves.forEach((c, i) => content.add(archLine(c, [BRAND.blue, BRAND.pink, BRAND.violet][i])));
  const original = bill(1);
  original.position.copy(home);
  const sent = bill(1);
  const copy = bill(0.62);
  content.add(original, sent, copy);
  const received = them.put(tick(0.13, "#e08fcb"), 0.93, 1.28, 0.02);
  const noted = tax.put(new THREE.Group(), 0.34, 0.66);
  noted.add(chip("Copy", 0.42, "#9b6bd8", 0.105));

  const at = clock(8.5, 6);
  return {
    content,
    links: [
      { object: you.group, href: "#demo" },
      { object: them.group, href: "#what" },
      { object: hub, href: "#what" },
      { object: tax.group, href: "#who" },
    ],
    tall: 0.95,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 7.7);
      float([you, them, tax], time, focus);
      rings.forEach((r, i) => (r.position.y = 0.05 + (2 - i) * 0.09 * focus + Math.sin(time * 1.4 + i) * 0.012));
      nodes.forEach(({ node, a, r, y }, i) => node.position.set(r * Math.cos(a + time * (i % 2 ? -0.5 : 0.35)), y + 0.04 * focus, r * Math.sin(a + time * (i % 2 ? -0.5 : 0.35))));
      const one = after(t, 0.6, 1.4);
      const two = after(t, 2.5, 1.5);
      if (two > 0) curves[1].getPoint(two, sent.position);
      else curves[0].getPoint(one, sent.position);
      const midway = Math.sin(Math.min(1, one) * Math.PI) + Math.sin(two * Math.PI);
      sent.rotation.set(0.25 * midway, 0.5 * midway, 0);
      grow(sent, (1 - 0.35 * after(t, 1.6, 0.5) * (1 - after(t, 2.9, 0.9))) * stay * (one > 0 ? 1 : 0));
      const three = after(t, 2.9, 1.5);
      curves[2].getPoint(three, copy.position);
      copy.rotation.y = -0.5 * Math.sin(three * Math.PI);
      grow(copy, after(t, 2.8, 0.4) * stay);
      grow(received, after(t, 4.2) * stay);
      grow(noted, after(t, 4.5) * stay);
    },
  };
}
