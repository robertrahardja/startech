import * as THREE from "three";
import { brandAt, navy, printed, slab, smoothstep } from "../kit";
import type { Model } from "../stage";
import { SOLUTION_ICONS } from "../../components/solutions/icons";
import { SOLUTIONS } from "../../components/solutions/solutionsData";

const SIZE = 0.72;
const ROWS = [4, 5, 4];
const WHITE = new THREE.Color("#ffffff");

/** Seconds each tile spends in front. */
const TURN = 1.7;

/** The working demos: a tile for each, with its sign. They step forward in
 *  turn; on a demo's own page its tile stands out from the rest. */
export default function demos(chosen?: string): Model {
  const content = new THREE.Group();
  const names = Object.keys(SOLUTION_ICONS);
  const own = names.indexOf(chosen ?? "");
  // The page's own tile takes the middle.
  if (own >= 0) [names[own], names[6]] = [names[6], names[own]];
  let k = 0;
  const tiles = ROWS.flatMap((n, r) =>
    Array.from({ length: n }, (_, c) => {
      const name = names[k++];
      const group = new THREE.Group();
      const x = (c - (n - 1) / 2) * (SIZE + 0.06);
      group.position.set(x, 0, (r - 1) * (SIZE + 0.08));
      const mine = name === chosen;
      const body = navy();
      const rest = body.color.clone();
      const lit = mine ? new THREE.Color("#2f62ff") : brandAt((x + 1.9) / 3.8);
      group.add(slab(SIZE, SIZE, 0.09, 0.11, body, 0.012));
      const pale = lit.clone().lerp(WHITE, 0.35);
      const sign = printed(SIZE, SIZE, (g, w) => {
        g.translate(w * 0.22, w * 0.22);
        g.scale((w * 0.56) / 24, (w * 0.56) / 24);
        g.strokeStyle = "#ffffff";
        g.lineWidth = 1.5;
        g.lineCap = g.lineJoin = "round";
        g.stroke(new Path2D(SOLUTION_ICONS[name]));
      }, 420);
      sign.position.y = 0.094;
      group.add(sign);
      content.add(group);
      const front = (f: number) => {
        body.color.lerpColors(rest, lit, f);
        sign.material.color.lerpColors(pale, WHITE, f);
      };
      front(0);
      return { group, slug: SOLUTIONS.find((s) => s.icon === name)?.slug ?? "", x, z: group.position.z, mine, front };
    }),
  );
  return {
    content,
    links: tiles.map(({ group, mine, slug }) => ({ object: group, href: mine ? "#try-it" : `/solutions/${slug}` })),
    tall: chosen ? 0.95 : 0.8,
    update: (time, focus) => {
      const turn = time / TURN;
      tiles.forEach(({ group, x, z, mine, front }, i) => {
        // A wave of light passes under the tiles.
        const wave = 0.5 + 0.5 * Math.sin(time * 1.3 - Math.hypot(x + 1.6, z + 0.8) * 1.9);
        const rise = smoothstep(focus, i * 0.03, 0.6 + i * 0.03);
        group.position.y = 0.02 + rise * (0.04 + wave * 0.16);
        if (!chosen) {
          // Seven apart, so the next one is never beside the last.
          const since = (((turn - ((i * 2) % 13)) % 13) + 13) % 13;
          const f = smoothstep(since, 0, 0.35) * (1 - smoothstep(since, 1, 1.35)) * rise;
          group.position.y += f * 0.42;
          group.scale.setScalar(1 + 0.38 * f);
          front(f);
        }
        if (mine) {
          front(rise);
          group.position.y = 0.02 + rise * (0.55 + 0.04 * Math.sin(time * 1.4));
          group.scale.setScalar(1 + 0.55 * rise);
          group.rotation.y = Math.sin(time * 0.6) * 0.14 * rise;
        }
      });
    },
  };
}
