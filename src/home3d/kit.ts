import * as THREE from "three";
import type { PartLink } from "./links";

/** Shapes, materials and small maths the home page's 3D parts share. */

export const { lerp, clamp, smoothstep } = THREE.MathUtils;

const BLUE = new THREE.Color("#2f62ff");
const VIOLET = new THREE.Color("#9b6bd8");
const PINK = new THREE.Color("#f0a6d0");
export const BRAND = { blue: BLUE, violet: VIOLET, pink: PINK };

/** The logo's gradient, 0 (blue) to 1 (pink), with violet at 55%. */
export const brandAt = (t: number) =>
  t < 0.55 ? BLUE.clone().lerp(VIOLET, t / 0.55) : VIOLET.clone().lerp(PINK, (t - 0.55) / 0.45);

/** One of the four plates. `update` gets the time and how closely the plate
 *  is being looked at (0 in the stack, 1 on its own step). */
export interface Plate {
  content: THREE.Group;
  update: (time: number, focus: number) => void;
  /** Parts that lead somewhere when tapped or clicked. */
  links?: PartLink[];
}

export const PLATE = { width: 4.2, depth: 2.9 };

/** The plates' own black. */
export const glass = () =>
  new THREE.MeshStandardMaterial({ color: "#080b1c", roughness: 0.36, metalness: 0.45, envMapIntensity: 0.75 });

export const paint = (color: string, roughness = 0.5, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

/** A rectangle with round corners, centred. */
export function roundedRect(width: number, depth: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = width / 2;
  const y = depth / 2;
  const r = radius;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** A flat slab with round corners, lying on the ground. */
export function slab(
  width: number,
  depth: number,
  height: number,
  radius: number,
  material: THREE.Material,
  bevel = 0.012,
): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(roundedRect(width - 2 * bevel, depth - 2 * bevel, radius), {
    depth: height - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  const mesh = new THREE.Mesh(g, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** The glowing outline every plate carries, in the logo's gradient. */
export function plateOutline(points: THREE.Vector2[], width: number): THREE.Line[] {
  const position: number[] = [];
  const color: number[] = [];
  for (const p of points) {
    position.push(p.x, 0, p.y);
    brandAt((p.x + width / 2) / width).multiplyScalar(1.05).toArray(color, color.length);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  return [0.003, -0.1].map((y) => {
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: y > 0 ? 1 : 0.5 }));
    line.position.y = y;
    return line;
  });
}

/** The ranges of height, per plate, where the white line steps aside for the
 *  model: x from, y to, z how much (0 to 1). */
export type Gaps = { value: THREE.Vector3[] };

/** The white line and its ruler marks. */
export function lineMaterial(opacity: number, gaps: Gaps): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { opacity: { value: opacity }, gaps },
    vertexShader: `
      varying float height;
      void main() {
        vec4 p = vec4(position, 1.);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        p = modelMatrix * p;
        height = p.y;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      varying float height;
      uniform float opacity;
      uniform vec3 gaps[4];
      void main() {
        float a = opacity;
        for (int i = 0; i < 4; i++)
          a *= 1. - gaps[i].z * smoothstep(gaps[i].x - .02, gaps[i].x, height) * smoothstep(gaps[i].y + .35, gaps[i].y, height);
        if (a < .01) discard;
        gl_FragColor = vec4(vec3(1.), a);
      }`,
  });
}

/** Draws on a 2D canvas and returns it as a texture. */
export function drawn(
  width: number,
  height: number,
  scale: number,
  draw: Draw,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const g = canvas.getContext("2d");
  if (g) {
    g.scale(scale, scale);
    draw(g, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Draws in scene units, from the top left. */
export type Draw = (g: CanvasRenderingContext2D, width: number, height: number) => void;

/** Faint lines and empty places on a tile. */
export const FAINT_LINE = "rgba(159, 176, 234, 0.28)";

const FONT = '"Outfit", sans-serif';

/** Lines of text, `size` in scene units. */
export const words =
  (size: number, color: string, lines: string[], weight = 500, leading = 1.08): Draw =>
  (g) => {
    g.fillStyle = color;
    g.font = `${weight} ${size}px ${FONT}`;
    g.textAlign = "left";
    g.textBaseline = "top";
    lines.forEach((line, i) => g.fillText(line, 0, i * size * leading + 0.01));
  };

export const centred =
  (size: number, color: string, text: string): Draw =>
  (g, w, h) => {
    g.fillStyle = color;
    g.font = `500 ${size}px ${FONT}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, w / 2, h / 2 + 0.006);
  };

/** A flat drawing lying on the ground, to set just above a slab. */
export function printed(width: number, depth: number, draw: Draw, scale = 300): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: drawn(width, depth, scale, draw), transparent: true, depthWrite: false, toneMapped: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  return mesh;
}

/** Writes on a tile: at a place, in scene units. */
export type Pen = (x: number, y: number, size: number, color: string, text: string, weight?: number) => void;

/** The face of a tile: its title, and whatever `more` draws below it. */
export const face =
  (title: string, more: (g: CanvasRenderingContext2D, write: Pen) => void, size = 0.125): Draw =>
  (g, w, h) => {
    const write: Pen = (x, y, size, color, text, weight = 400) => {
      g.save();
      g.translate(x, y);
      words(size, color, [text], weight)(g, w, h);
      g.restore();
    };
    write(0.09, 0.075, size, "#ffffff", title, 500);
    more(g, write);
  };

export const glow = (color: THREE.ColorRepresentation, power = 1.25) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) });

/** The dark blue of the tiles. */
export const navy = () =>
  new THREE.MeshPhysicalMaterial({ color: "#1b2a6b", roughness: 0.42, metalness: 0.1, clearcoat: 0.5, envMapIntensity: 0.8 });

/** Shows an object at `size` (0 hides it). */
export function grow(o: THREE.Object3D, size: number) {
  o.visible = size > 0.01;
  o.scale.setScalar(Math.max(0.001, size));
}

/** The way from one place to another, as a high arch. */
export const arch = (from: THREE.Vector3, to: THREE.Vector3, height: number) =>
  new THREE.QuadraticBezierCurve3(from, from.clone().lerp(to, 0.5).setY(height), to);

/** An arch drawn as a thin line. */
export const archLine = (curve: THREE.Curve<THREE.Vector3>, color: THREE.Color) =>
  new THREE.Mesh(
    new THREE.TubeGeometry(curve, 40, 0.007, 6),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, depthWrite: false }),
  );

const TAIL = 14;

/** A point of light with a short tail. `move` asks where the light was `age`
 *  seconds ago; `where` fills in the place, or returns false when it is out.
 *  A smaller `step` makes a shorter tail. */
export function comet(step = 0.022) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 16, 12), glow("#ffffff", 1.7), TAIL);
  mesh.frustumCulled = false;
  const matrix = new THREE.Matrix4();
  const at = new THREE.Vector3();
  return {
    mesh,
    move: (where: (age: number, out: THREE.Vector3) => boolean) => {
      for (let i = 0; i < TAIL; i++) {
        const size = where(i * step, at) ? 1 - i / TAIL : 0;
        matrix.makeScale(size, size, size).setPosition(at);
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
