import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CARD_WORDS } from "./cardWords";
import { brandAt, clamp, roundedRect, smoothstep } from "./kit";
import { logoPaint, logoSolid, outlines } from "./markSolid";
import { studio } from "./studio";
import type { Turn } from "./turn";

/**
 * The footer's business card as a solid: a thick black card with a painted
 * edge, the logo and the words standing up from the front, and the blue wave
 * raised on the back. BusinessCard.tsx shows it; cardMotion.ts turns it.
 */

/** The printed card is 1003 x 590; this one is 3.4 wide. */
const K = 3.4 / 1003;
const WIDTH = 1003 * K;
const HEIGHT = 590 * K;
const THICK = 0.13;
const FACE = THICK / 2;
const PIXELS = 1.9e6;

/** From the printed card's grid to this one. */
const at = (x: number, y: number) => new THREE.Vector2((x - 501.5) * K, (295 - y) * K);

/** Words standing up from the front by `depth`. */
function letters(paths: string[], depth: number, bevel: number): THREE.BufferGeometry {
  // Turning y round also turns the outlines inside out; ExtrudeGeometry sorts that.
  const shapes = outlines(paths, (v) => at(v.x, v.y), 5);
  return new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.4, bevelOffset: -bevel * 0.2, bevelSegments: 2 });
}

/** White on top and dark blue down the sides, so words stay sharp at a slant. */
function whiteOnTop(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const top = new THREE.Color(1.15, 1.15, 1.15);
  const side = new THREE.Color("#1c2560");
  const n = g.attributes.normal;
  const colours: number[] = [];
  for (let i = 0; i < n.count; i++) side.clone().lerp(top, smoothstep(n.getZ(i), 0.55, 0.95)).toArray(colours, colours.length);
  g.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  return g;
}

function body(room: THREE.Texture): THREE.Mesh {
  const bevel = 0.026;
  const g = new THREE.ExtrudeGeometry(roundedRect(WIDTH - 2 * bevel, HEIGHT - 2 * bevel, 0.07), {
    depth: THICK - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 14,
  });
  g.translate(0, 0, -THICK / 2 + bevel);
  // Blue at the top left of the edge to pink at the bottom right.
  const p = g.attributes.position;
  const colours: number[] = [];
  for (let i = 0; i < p.count; i++) {
    brandAt(clamp(0.5 + p.getX(i) / WIDTH / 1.7 - p.getY(i) / HEIGHT / 2.4, 0, 1)).toArray(colours, colours.length);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  const mesh = new THREE.Mesh(g, [
    // Little of the room, or at a slant one lamp fills the whole flat front.
    new THREE.MeshPhysicalMaterial({ color: "#05070f", roughness: 0.6, specularIntensity: 0.25, clearcoat: 0.12, clearcoatRoughness: 0.35, envMap: room, envMapIntensity: 0.9 }),
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }),
  ]);
  mesh.receiveShadow = true;
  return mesh;
}

/** The wave, as high as its picture is bright. */
async function wave(room: THREE.Texture): Promise<THREE.Mesh> {
  const picture = await new THREE.TextureLoader().loadAsync("/assets/home/card-back.webp");
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = 8;
  const [nx, ny] = [300, 176];
  const canvas = document.createElement("canvas");
  canvas.width = nx + 1;
  canvas.height = ny + 1;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(picture.image as HTMLImageElement, 0, 0, nx + 1, ny + 1);
  const { data } = pen.getImageData(0, 0, nx + 1, ny + 1);

  // Smoothed in fractions: the picture's 256 steps would show as grain.
  let light = Float32Array.from({ length: data.length / 4 }, (_, i) => clamp((data[i * 4 + 2] / 255 - 0.12) / 0.88, 0, 1));
  for (const step of [1, nx + 1, 1, nx + 1, 1, nx + 1]) {
    light = light.map((v, i) => {
      let sum = 0;
      for (let k = -2; k <= 2; k++) sum += light[i + k * step] ?? v;
      return sum / 5;
    });
  }

  const inset = 0.03;
  const g = new THREE.PlaneGeometry(WIDTH - 2 * inset, HEIGHT - 2 * inset, nx, ny);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // Down to the card at its edges.
    const edge = Math.min(WIDTH / 2 - inset - Math.abs(p.getX(i)), HEIGHT / 2 - inset - Math.abs(p.getY(i)));
    p.setZ(i, 0.2 * light[i] * smoothstep(edge, 0, 0.3));
  }
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshPhysicalMaterial({
      map: picture,
      emissive: "#ffffff",
      emissiveMap: picture,
      emissiveIntensity: 0.55,
      roughness: 0.5,
      specularIntensity: 0.4,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      envMap: room,
      envMapIntensity: 0.4,
    }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.position.z = -FACE - 0.001;
  mesh.rotation.y = Math.PI;
  return mesh;
}

export interface CardScene {
  draw: (turn: Turn) => void;
  resize: () => void;
  stop: () => void;
}

/** `box` is where the card lies flat; `canvas` reaches out round it. */
export async function startCard(canvas: HTMLCanvasElement, box: HTMLElement, onLost: () => void): Promise<CardScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const room = studio(renderer);
  scene.environment = room;
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 60);

  // Light from the upper left, close to the surface, so raised parts show.
  const sun = new THREE.DirectionalLight("#ffffff", 2.4);
  sun.position.set(-4.4, 5, 5.2);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  Object.assign(sun.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: 2, far: 14 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.008;
  sun.shadow.radius = 3;
  const fill = new THREE.DirectionalLight("#ffffff", 1.7);
  fill.position.set(0.6, 0.8, 6);
  scene.add(sun, fill);

  const white = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const bar = new THREE.BoxGeometry(3.2 * K, 354 * K, 0.034).translate(0, 0, 0.017).toNonIndexed();
  const words = new THREE.Mesh(whiteOnTop(mergeGeometries([letters(CARD_WORDS.name, 0.03, 0.006), letters(CARD_WORDS.print, 0.02, 0), bar])!), white);
  words.position.z = FACE;
  words.castShadow = true;
  const logo = new THREE.Mesh(logoSolid(184 * K, { depth: 0.1, bevelSize: 0.05, bevelOffset: -0.05, bevelThickness: 0.075, bevelSegments: 10, curveSegments: 24 }), logoPaint());
  // The outline comes with y downwards.
  logo.position.set(at(244, 219).x, at(244, 219).y, FACE);
  logo.castShadow = logo.receiveShadow = true;

  const card = new THREE.Group();
  card.add(body(room), words, logo, await wave(room));
  scene.add(card);

  let sharpest = 2;
  const resize = () => {
    const [w, h] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, sharpest, Math.max(1, Math.sqrt(PIXELS / (w * h)))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // The card's front fills the box.
    const tall = (WIDTH * h) / box.clientWidth;
    camera.position.z = tall / 2 / Math.tan((camera.fov * Math.PI) / 360) + FACE;
    camera.near = camera.position.z - 3;
    camera.far = camera.position.z + 3;
    camera.updateProjectionMatrix();
  };
  resize();
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  await renderer.compileAsync(scene, camera);

  let last = 0;
  let frames = 0;
  let slow = 0;
  return {
    resize,
    draw: (turn) => {
      card.quaternion.set(...turn);
      renderer.render(scene, camera);
      // Too slow for a while: draw softer.
      const now = performance.now();
      if (now - last < 500) {
        frames++;
        if (now - last > 26) slow++;
        if (frames === 90) {
          if (slow > 55 && sharpest > 1) {
            sharpest = 1;
            resize();
          }
          frames = slow = 0;
        }
      }
      last = now;
    },
    stop: () => {
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const material of [o.material].flat() as THREE.Material[]) {
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
          material.dispose();
        }
      });
      room.dispose();
      renderer.dispose();
    },
  };
}
