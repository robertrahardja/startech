import * as THREE from "three";
import { brandAt, clamp, drawn } from "./kit";
import { DOTS, LOBES, NORMALS, POSITIONS, TRIANGLES } from "./logoMesh";

const bytes = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer;

/** The logo is about 3.34 wide; its gradient runs across the whole width. */
const HALF = 1.67;
const brandAcross = (x: number) => brandAt(clamp((x + HALF) / (HALF * 2), 0, 1));

interface Ink {
  object: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial> | THREE.Sprite;
  points: number;
  opacity: number;
}

/**
 * Shapes in the logo's glossy paint, seen as far as `fill` across them.
 * `show` fades them as one: their nearest surface is found first, so nothing
 * inside or behind them shows through.
 */
export function solid(shapes: THREE.BufferGeometry[], fill = { value: 9 }) {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.2,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    iridescence: 0.35,
    iridescenceIOR: 1.4,
    envMapIntensity: 1.05,
    side: THREE.DoubleSide,
    // Blends by opacity, but is sorted and drawn with the opaque things.
    blending: THREE.CustomBlending,
    blendSrcAlpha: THREE.OneFactor,
  });
  // It appears from left to right behind a bright cutting edge, and
  // its rim glows a little so it never sinks into the black. (Without the
  // max, rounding makes a bad pixel, which the bloom spreads over the screen.)
  material.onBeforeCompile = (shader) => {
    shader.uniforms.fill = fill;
    shader.vertexShader = `varying float across;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nacross = position.x;",
    )}`;
    shader.fragmentShader = `varying float across;\nuniform float fill;\n${shader.fragmentShader
      .replace("void main() {", "void main() {\nif (across > fill) discard;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += vColor.rgb * (.10 + .35 * pow(max(1. - abs(dot(normalize(vViewPosition), normal)), 0.), 2.5));
        totalEmissiveRadiance += vec3(1.4, 1.6, 3.) * exp(-(fill - across) * 22.);`,
      )}`;
  };
  const nearest = new THREE.MeshBasicMaterial({
    colorWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const group = new THREE.Group();
  const masks = shapes.map((shape) => new THREE.Mesh(shape, nearest));
  masks.forEach((mask) => (mask.renderOrder = -1));
  group.add(...shapes.map((shape) => new THREE.Mesh(shape, material)), ...masks);
  const show = (shown: number) => {
    group.visible = shown > 0;
    material.opacity = shown;
    masks.forEach((mask) => (mask.visible = shown < 0.999));
  };
  show(1);
  return { group, material, show };
}

/**
 * The logo as a solid, and the drawing it is built from: its circles, centre
 * lines and radii, in the logo file's own units. `fill` runs from -1.9 (only
 * the drawing) to past 1.7 (the whole solid).
 */
export function createLogo() {
  const spin = new THREE.Group();
  const fill = { value: 9 };

  const packed = new Int16Array(bytes(POSITIONS));
  const position = Float32Array.from(packed, (v) => v / 8000);
  const color = new Float32Array(position.length);
  for (let i = 0; i < position.length; i += 3) brandAcross(position[i]).toArray(color, i);
  const body = new THREE.BufferGeometry();
  body.setAttribute("position", new THREE.BufferAttribute(position, 3));
  body.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bytes(NORMALS)), 3, true));
  body.setAttribute("color", new THREE.BufferAttribute(color, 3));
  body.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(TRIANGLES)), 1));

  const shapes: THREE.BufferGeometry[] = [body];

  for (const [x, y, r] of DOTS) {
    const g = new THREE.SphereGeometry(r, 40, 28);
    const at = g.attributes.position;
    const dot = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) brandAcross(x + at.getX(i)).toArray(dot, i * 3);
    g.translate(x, y, 0);
    g.setAttribute("color", new THREE.BufferAttribute(dot, 3));
    shapes.push(g);
  }

  const whole = solid(shapes, fill);
  spin.add(whole.group);

  // The drawing.
  const drawing = new THREE.Group();
  spin.add(drawing);
  const inks: Ink[] = [];
  const at = (x: number, y: number) => new THREE.Vector3(x, y, 0.02);
  const circle = (x: number, y: number, r: number) =>
    Array.from({ length: 129 }, (_, i) => {
      const a = (i / 64) * Math.PI;
      return at(x + r * Math.cos(a), y + r * Math.sin(a));
    });
  const line = (points: THREE.Vector3[], opacity: number) => {
    const object = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: "#fff", transparent: true, opacity, depthTest: false, depthWrite: false }),
    );
    object.renderOrder = 5;
    drawing.add(object);
    inks.push({ object, points: points.length, opacity });
  };
  const label = (text: string, x: number, y: number) => {
    const map = drawn(256, 64, 1, (g) => {
      g.font = '400 38px "Outfit", sans-serif';
      g.fillStyle = "#fff";
      g.textBaseline = "middle";
      g.fillText(text, 4, 34);
    });
    const object = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }));
    object.center.set(0, 0.5);
    object.scale.set(0.72, 0.18, 1);
    object.position.set(x, y, 0.03);
    object.renderOrder = 6;
    drawing.add(object);
    inks.push({ object, points: 0, opacity: 0.9 });
  };
  const radiusAt = [-0.62, 2.32, 0.72];
  LOBES.forEach(([x, y, r], i) => {
    line(circle(x, y, r), 0.34);
    line([at(x - r * 1.16, y), at(x + r * 1.16, y)], 0.2);
    line([at(x, y - r * 1.16), at(x, y + r * 1.16)], 0.2);
    const endX = x + (r + 0.2) * Math.cos(radiusAt[i]);
    const endY = y + (r + 0.2) * Math.sin(radiusAt[i]);
    line([at(x, y), at(endX, endY)], 0.5);
    label(`R ${(r * 200).toFixed(1)}`, endX + (i === 1 ? -0.42 : 0.04), endY + (i === 1 ? 0.1 : 0));
  });
  DOTS.forEach(([x, y, r]) => line(circle(x, y, r * 1.32), 0.3));

  /** `progress` 0 to 1 draws the lines one after another; `strength` fades them. */
  const draw = (progress: (index: number) => number, strength: number) => {
    drawing.visible = strength > 0.01;
    if (!drawing.visible) return;
    inks.forEach(({ object, points, opacity }, i) => {
      const p = clamp(progress(i), 0, 1);
      if (object instanceof THREE.Line) object.geometry.setDrawRange(0, Math.max(2, Math.ceil(points * p)));
      object.material.opacity = opacity * p * strength;
    });
  };

  return { spin, fill, draw, show: whole.show };
}
