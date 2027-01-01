import * as THREE from "three";
import { brandAt, face, FAINT_LINE, glow, slab } from "../kit";
import { after, arcSlab, brandPaint, clock, float, QUIET, tile, WHITE } from "../props";
import type { Model } from "../stage";

const MONTHS = [0.2, 0.25, 0.19, 0.31, 0.36, 0.33, 0.46, 0.62];
const PARTS = [0.46, 0.27, 0.16, 0.11];

/** Reports: the month's numbers build themselves. All of them are samples. */
export default function reports(): Model {
  const content = new THREE.Group();
  const sales = tile(content, 2.22, 1.42, -0.8, -0.51, face("Sales", (g) => {
    g.fillStyle = FAINT_LINE;
    g.fillRect(0.12, 1.3, 1.98, 0.012);
  }, 0.14));
  const bars = MONTHS.map((h, i) => ({ h, mesh: sales.put(slab(0.17, 0.4, 1, 0.03, brandPaint(i / 7), 0.01), 0.24 + i * 0.247, 1.02) }));

  const share = tile(content, 1.44, 1.42, 1.13, -0.51, face("By service", () => {}, 0.14));
  let turn = 0;
  const ring = share.put(new THREE.Group(), 0.72, 0.88);
  const slices = PARTS.map((part, i) => {
    const from = turn * Math.PI * 2 + 0.04;
    turn += part;
    const slice = arcSlab(0.22, 0.43, from, turn * Math.PI * 2 - 0.04, 0.07 + 0.04 * (3 - i), brandPaint(i / 3));
    ring.add(slice);
    return slice;
  });

  const trend = tile(content, 2.22, 0.92, -0.8, 0.74, face("Bookings", (g) => {
    g.fillStyle = FAINT_LINE;
    [0.4, 0.6, 0.8].forEach((y) => g.fillRect(0.12, y, 1.98, 0.006));
  }, 0.14));
  const points = [0.72, 0.62, 0.68, 0.5, 0.54, 0.4, 0.44, 0.26].map((y, i) => new THREE.Vector3(0.2 + i * 0.262 - 1.11, 0.09 + (0.8 - y) * 0.45, y - 0.46 + 0.1));
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.TubeGeometry(curve, 120, 0.018, 10);
  const colours: number[] = [];
  for (let i = 0; i <= 120; i++) for (let j = 0; j <= 10; j++) brandAt(i / 120).multiplyScalar(1.15).toArray(colours, colours.length);
  tube.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  const line = new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ vertexColors: true }));
  trend.group.children[1].add(line);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), glow(WHITE, 1.5));
  trend.group.children[1].add(head);

  const score = tile(content, 1.44, 0.92, 1.13, 0.74, face("On time", (_, write) => {
    write(0.1, 0.3, 0.42, WHITE, "94%", 500);
    write(1.0, 0.7, 0.085, QUIET, "Sample");
  }, 0.14));

  const at = clock(9, 6);
  const total = (tube.index as THREE.BufferAttribute).count;
  return {
    content,
    links: [sales, share, trend, score].map(({ group }) => ({ object: group, href: "#includes-1" })),
    tall: 1.0,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.2, 0.7);
      float([sales, share, trend, score], time, focus);
      bars.forEach(({ h, mesh }, i) => (mesh.scale.y = Math.max(0.02, h * after(t, 0.3 + i * 0.14, 0.8) * stay)));
      ring.rotation.y = time * 0.16;
      slices.forEach((s, i) => (s.scale.y = Math.max(0.05, after(t, 1.2 + i * 0.25, 0.7) * stay)));
      const s = after(t, 1.6, 2) * stay;
      tube.setDrawRange(0, Math.floor((s * total) / 60) * 60);
      curve.getPoint(s, head.position);
    },
  };
}
