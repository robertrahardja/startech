import * as THREE from "three";
import { brandAt, clamp, face, glow, smoothstep } from "../kit";
import { clock, FAINT, float, INK, layout, sheet, SOFT, text, tile } from "../props";
import type { Model } from "../stage";

const COLUMNS = 6;
const ROWS = 10;
const CELL = { x: 0.16, y: 0.42, w: 0.27, h: 0.18 };

/** From spreadsheet to system: the cells of a sheet rise, cross over and
 *  settle into the parts of a system. */
export default function spreadsheet(): Model {
  const content = new THREE.Group();
  const page = new THREE.Group();
  page.position.set(-0.97, 0.02, 0);
  page.add(sheet(1.9, 2.4, layout(
    [0.16, 0.12, text(0.13, INK, "Orders, final (3)", 500)],
    [0, 0, (g) => {
      g.strokeStyle = "rgba(18, 16, 42, 0.28)";
      g.lineWidth = 0.007;
      g.beginPath();
      for (let i = 0; i <= COLUMNS; i++) {
        g.moveTo(CELL.x + i * CELL.w, CELL.y);
        g.lineTo(CELL.x + i * CELL.w, CELL.y + ROWS * CELL.h);
      }
      for (let j = 0; j <= ROWS; j++) {
        g.moveTo(CELL.x, CELL.y + j * CELL.h);
        g.lineTo(CELL.x + COLUMNS * CELL.w, CELL.y + j * CELL.h);
      }
      g.stroke();
      for (let i = 0; i < COLUMNS; i++)
        for (let j = 0; j < ROWS; j++) {
          g.save();
          g.translate(CELL.x + i * CELL.w + 0.03, CELL.y + j * CELL.h + 0.045);
          text(0.085, SOFT, j === 0 ? "ABCDEF"[i] : String(((i + 3) * (j + 7) * 37) % 890 + 10))(g, 0, 0);
          g.restore();
        }
    }],
  )));
  content.add(page);

  const PARTS = [["Stock", 0.52, -0.62], ["Orders", 1.44, -0.62], ["Invoices", 0.52, 0.62], ["Reports", 1.44, 0.62]] as const;
  const tiles = PARTS.map(([name, x, z]) => tile(content, 0.84, 1.14, x, z, face(name, (g) => {
    g.fillStyle = FAINT;
    for (let i = 0; i < 15; i++) {
      g.beginPath();
      g.roundRect(0.1 + (i % 3) * 0.22, 0.34 + Math.floor(i / 3) * 0.145, 0.19, 0.115, 0.025);
      g.fill();
    }
  }, 0.125)));

  const count = COLUMNS * ROWS;
  const cells = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.05, 0.12), glow("#ffffff", 1), count);
  cells.frustumCulled = false;
  const ways = Array.from({ length: count }, (_, k) => {
    const i = k % COLUMNS;
    const j = Math.floor(k / COLUMNS);
    const part = (k * 7) % 4;
    const slot = Math.floor(k / 4) % 15;
    const from = new THREE.Vector3(-0.97 - 0.95 + CELL.x + (i + 0.5) * CELL.w, 0.08, -1.2 + CELL.y + (j + 0.5) * CELL.h);
    const [, x, z] = PARTS[part];
    const to = new THREE.Vector3(x - 0.42 + 0.195 + (slot % 3) * 0.22, 0.13, z - 0.57 + 0.4 + Math.floor(slot / 3) * 0.145);
    cells.setColorAt(k, brandAt(part / 3).multiplyScalar(1.05));
    return { from, to, start: 0.5 + ((k * 0.618) % 1) * 2.6 };
  });
  content.add(cells);
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const size = new THREE.Vector3();
  const at = clock(8.5, 3.0);
  return {
    content,
    links: [
      { object: page, href: "#offer" },
      ...tiles.map(({ group }, i) => ({
        object: group,
        href: ["/solutions/inventory-tracker", "#demos", "/solutions/invoice-scanner", "/solutions/financial-report-builder"][i],
      })),
    ],
    tall: 1.0,
    update: (time, focus) => {
      const t = at(time);
      float(tiles, time, focus);
      ways.forEach(({ from, to, start }, k) => {
        const s = smoothstep(t, start, start + 1.6);
        p.lerpVectors(from, to, s);
        p.y += Math.sin(s * Math.PI) * (0.75 + 0.25 * ((k * 0.37) % 1)) + tiles[(k * 7) % 4].group.position.y * s;
        e.set(Math.sin(s * Math.PI) * 1.2, s * Math.PI * 2, 0);
        const shown = smoothstep(t, start - 0.35, start) * (1 - smoothstep(t, 7.4 + ((k * 0.13) % 0.6), 8.3)) * clamp(focus * 1.5, 0, 1);
        m.compose(p, q.setFromEuler(e), size.setScalar(Math.max(0.0001, shown)));
        cells.setMatrixAt(k, m);
      });
      cells.instanceMatrix.needsUpdate = true;
    },
  };
}
