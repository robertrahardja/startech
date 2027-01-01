import * as THREE from "three";
import { grow } from "../kit";
import { after, bar, brandPaint, clock, layout, person, sheet } from "../props";
import type { Model } from "../stage";

const pale = "rgba(18,16,42,.24)";

/** Testimonial: a few words written down, line by line, between two large
 *  quotation marks. */
export default function words(): Model {
  const content = new THREE.Group();
  const card = new THREE.Group();
  card.position.set(0.1, 0.05, -0.15);
  content.add(card);
  card.add(sheet(2.9, 1.7, layout(), "#e4e8f8", 0.2));
  const lines = [2.1, 2.3, 1.9, 1.2].map((w, i) => {
    const line = sheet(w, 0.13, layout([0, 0, bar(w, 0.13, pale)]), "#aab4e2", 0.06);
    line.position.set(-1.2 + w / 2 + 0.05, 0.036, -0.4 + i * 0.28);
    card.add(line);
    return { line, w };
  });
  const mark = (t: number) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.17, 0, Math.PI * 1.5, false);
    s.lineTo(0.02, -0.17);
    s.quadraticCurveTo(0.02, -0.36, -0.12, -0.42);
    s.quadraticCurveTo(0.17, -0.38, 0.17, 0);
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 24 }).rotateX(-Math.PI / 2), brandPaint(t, 0.25));
    mesh.castShadow = true;
    return mesh;
  };
  const pair = (x: number, z: number, turn: number, t: number) => {
    const group = new THREE.Group();
    [-0.21, 0.21].forEach((dx, i) => {
      const m = mark(t + i * 0.18);
      m.position.x = dx;
      group.add(m);
    });
    group.scale.setScalar(1.15);
    group.rotation.y = turn;
    group.position.set(x, 0.1, z);
    content.add(group);
    return group;
  };
  const open = pair(-1.25, -0.95, Math.PI, 0.02);
  const close = pair(1.25, 0.72, 0, 0.75);
  const reader = person(brandPaint(0.15), 2.2);
  reader.position.set(-1.35, 0.02, 0.95);
  content.add(reader);
  const at = clock(8, 5);
  return {
    content,
    links: [card, open, close].map((object) => ({ object, href: "#start" })),
    tall: 0.8,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 7.2, 0.6);
      card.position.y = 0.05 + 0.12 * focus + Math.sin(time * 0.9) * 0.012;
      lines.forEach(({ line, w }, i) => {
        const s = Math.max(0.001, after(t, 0.5 + i * 0.7, 0.8) * stay);
        line.scale.x = s;
        line.position.x = -1.15 + (w * s) / 2;
        line.visible = s > 0.01;
      });
      open.position.y = 0.12 + 0.3 * focus + 0.03 * Math.sin(time * 1.2);
      close.position.y = 0.12 + 0.3 * focus + 0.03 * Math.sin(time * 1.2 + 1.5);
      grow(close, 0.2 + 0.95 * after(t, 3.4) * stay);
      reader.position.y = 0.02 + Math.abs(Math.sin(time * 2)) * 0.02;
    },
  };
}
