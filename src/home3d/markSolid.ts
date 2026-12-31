import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { brandAt } from "./kit";
import { MARK } from "./mark";

/** Outlines (SVG paths) as flat shapes, each point put where `place` says. */
export const outlines = (paths: string[], place: (v: THREE.Vector2) => THREE.Vector2, detail = 24): THREE.Shape[] =>
  new SVGLoader()
    .parse(`<svg xmlns="http://www.w3.org/2000/svg">${paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`)
    .paths.flatMap((p) => p.toShapes())
    .map((s) => {
      const shape = new THREE.Shape(s.getPoints(detail).map(place));
      shape.holes = s.holes.map((h) => new THREE.Path(h.getPoints(detail).map(place)));
      return shape;
    });

/** The logo's outline, `width` wide and centred. */
export const markShapes = (width: number) => {
  const k = width / 6683;
  return outlines(MARK, (v) => new THREE.Vector2((v.x - 4383) * k, (v.y - 3160) * k));
};

/** The logo as a solid in its own colours, standing on z = 0. */
export function logoSolid(width: number, options: THREE.ExtrudeGeometryOptions): THREE.ExtrudeGeometry {
  const solid = new THREE.ExtrudeGeometry(markShapes(width), { bevelEnabled: true, ...options });
  const at = solid.attributes.position;
  const colours: number[] = [];
  for (let i = 0; i < at.count; i++) brandAt(THREE.MathUtils.clamp(at.getX(i) / width + 0.5, 0, 1)).toArray(colours, colours.length);
  solid.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  return solid;
}

/** The logo's glossy paint, for `logoSolid`. */
export const logoPaint = () =>
  new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 });
