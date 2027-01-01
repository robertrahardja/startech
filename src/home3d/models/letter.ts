import * as THREE from "three";
import { face, grow } from "../kit";
import { after, bar, brandPaint, clock, float, INK, layout, QUIET, sheet, SOFT, text, tick, tile } from "../props";
import type { Model } from "../stage";

const pale = "rgba(18,16,42,.24)";

/** Updates: a letter rises from its envelope, about four times a year. */
export default function letter(): Model {
  const content = new THREE.Group();
  const post = new THREE.Group();
  post.position.set(0, 0.55, -0.42);
  content.add(post);
  const W = 2.3;
  const H = 1.4;
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.03), brandPaint(0.05, 0.5));
  const pocket = new THREE.Shape([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [0, -0.08], [-W / 2, H / 2]].map(([x, y]) => new THREE.Vector2(x, y)));
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(pocket, { depth: 0.03, bevelEnabled: false }), brandPaint(0.32, 0.45));
  front.position.z = 0.09;
  const lid = new THREE.Shape([[-W / 2, 0], [W / 2, 0], [0, 0.82]].map(([x, y]) => new THREE.Vector2(x, y)));
  const flap = new THREE.Mesh(new THREE.ExtrudeGeometry(lid, { depth: 0.02, bevelEnabled: false }), brandPaint(0.7, 0.45));
  flap.position.y = H / 2;
  const page = sheet(2.0, 1.36, layout(
    [0.16, 0.14, text(0.2, INK, "What StarTech built", 500)],
    [0.16, 0.42, text(0.11, SOFT, "New demos and practical tips")],
    [0.16, 0.66, bar(1.62, 0.045, pale)],
    [0.16, 0.77, bar(1.5, 0.045, pale)],
    [0.16, 0.88, bar(1.1, 0.045, pale)],
  ), "#f1f3fc");
  page.rotation.x = Math.PI / 2;
  page.position.z = 0.035;
  [back, front, flap].forEach((o) => (o.castShadow = o.receiveShadow = true));
  post.add(back, page, front, flap);
  post.rotation.x = -0.28;

  const quarters = ["Jan", "Apr", "Jul", "Oct"].map((month, i) => {
    const q = tile(content, 0.86, 0.62, (i - 1.5) * 0.95, 0.88, face(month, (_, write) => write(0.09, 0.3, 0.085, QUIET, "One letter"), 0.13));
    return { q, dot: q.put(tick(0.085, ["#2f62ff", "#7b6ae0", "#b27fd8", "#e08fcb"][i]), 0.68, 0.18) };
  });
  const at = clock(8, 4.4);
  return {
    content,
    links: [post, ...quarters.map(({ q }) => q.group)].map((object) => ({ object, href: "#start" })),
    tall: 2.6,
    pitch: 0.4,
    update: (time, focus) => {
      const t = at(time);
      const open = after(t, 0.5, 0.8) * (1 - after(t, 6.9, 0.7));
      const out = after(t, 1.2, 1.1) * (1 - after(t, 6, 0.9));
      float(quarters.map((x) => x.q), time, focus);
      post.position.y = 0.55 + 0.22 * focus + Math.sin(time) * 0.02;
      flap.rotation.x = Math.PI * 0.96 * (1 - open);
      flap.position.z = 0.13 * (1 - open);
      page.position.y = 0.72 * out;
      quarters.forEach(({ dot }, i) => grow(dot, after(t, 2.4 + i * 0.5) * (1 - after(t, 7))));
    },
  };
}
