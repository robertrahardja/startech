import * as THREE from "three";
import { arch, face, glow, grow, slab } from "../kit";
import { after, bar, brandPaint, chip, clock, courier, float, INK, layout, sheet, text, tile, WHITE, PAPER } from "../props";
import type { Model } from "../stage";

const PALE = "rgba(18, 16, 42, 0.2)";

/** Assist: a staff question goes to the organisation's own handbook, and the
 *  answer comes back with the page it is on. The handbook is made up. */
export default function assist(): Model {
  const content = new THREE.Group();
  const files = tile(content, 1.7, 2.4, -1.02, 0, face("Your files", () => {}, 0.15));
  const pages = [0, 1, 2, 3, 4].map((i) => {
    const page = i < 4
      ? sheet(1.2, 1.62, layout(), ["#8d9ad6", "#a3addf", "#b6bfe6", "#c6cdee"][i])
      : sheet(1.2, 1.62, layout(
          [0.1, 0.1, text(0.13, INK, "Staff handbook", 500)],
          ...[0.33, 0.41, 0.49, 0.57, 0.97, 1.05, 1.13, 1.21, 1.29].map((y, k): [number, number, ReturnType<typeof bar>] => [0.1, y, bar([0.98, 0.9, 0.96, 0.6][k % 4], 0.034, PALE)]),
        ), PAPER);
    page.rotation.y = (4 - i) * 0.055;
    return files.put(page, 0.85 + (4 - i) * 0.03, 1.36);
  });
  const found = new THREE.Group();
  const strip = slab(1.06, 0.24, 0.03, 0.04, glow("#7da0ff", 1.05), 0.006);
  found.add(strip);
  const line = chip("Up to 5 days a year", 1.0, "#2f62ff", 0.1);
  line.position.y = 0.02;
  found.add(line);
  files.put(found, 0.85, 1.36);

  const chat = tile(content, 1.92, 2.4, 0.9, 0, face("Ask your own files", () => {}, 0.15));
  const question = chat.put(new THREE.Group(), 1.1, 0.68);
  question.add(sheet(1.4, 0.5, layout(
    [0.1, 0.09, text(0.115, INK, "How much leave can I")],
    [0.1, 0.25, text(0.115, INK, "carry to next year?")],
  ), "#e6e9f8", 0.12));
  const answer = chat.put(new THREE.Group(), 0.86, 1.34);
  const bubble = slab(1.5, 0.52, 0.06, 0.12, brandPaint(0), 0.01);
  const said = sheet(1.5, 0.52, layout(
    [0.12, 0.1, text(0.125, WHITE, "Up to 5 days a year,", 500)],
    [0.12, 0.26, text(0.125, WHITE, "until 31 March.", 500)],
  ), "#2f62ff", 0.12);
  said.position.y = 0.04;
  answer.add(bubble, said);
  const source = chat.put(new THREE.Group(), 0.82, 1.92);
  const from = chip("Staff handbook, page 12", 1.42, "#e08fcb", 0.105, INK);
  source.add(from);

  const light = courier(content, [
    [arch(chat.spot(0.5, 0.7), files.spot(0.85, 1.36), 1.2), 1.0, 1.1],
    [arch(files.spot(0.95, 1.36), chat.spot(0.7, 1.34), 1.2), 2.9, 1.1],
  ]);
  const at = clock(9, 6.2);
  return {
    content,
    links: [
      { object: files.group, href: "#includes-1" },
      { object: chat.group, href: "#includes-2" },
    ],
    tall: 0.8,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 8.2);
      float([files, chat], time, focus);
      pages.forEach((p, i) => (p.position.y = i * (0.035 + 0.055 * focus)));
      const top = 4 * (0.035 + 0.055 * focus) + 0.034;
      const lit = after(t, 2.1) * stay;
      found.visible = lit > 0.01;
      found.position.y = top + 0.16 * lit;
      found.scale.set(Math.max(0.01, lit), 1, 1);
      grow(question, after(t, 0.3) * stay);
      grow(answer, after(t, 4.0) * stay);
      grow(source, after(t, 4.7) * stay);
      light(t);
    },
  };
}
