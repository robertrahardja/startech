import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { glass, type Plate } from "./kit";

const WIDTH = 3.1;
const HEIGHT = (WIDTH * 9) / 16;

/** The film, as two sheets of 66 frames, 12 a second, 6 across and 11 down.
 *  Not a <video>: playing one beside WebGL crashed the graphics process on
 *  an AMD card (31 Dec 2026), and phones on low power refuse to start one. */
const SHEETS = ["/assets/home/film0.webp", "/assets/home/film1.webp"];
const ACROSS = 6;
const DOWN = 11;
const RATE = 12;

/** Films: a small cinema showing Keeper. `loadFilm` starts the picture. */
export function filmsPlate(renderer: THREE.WebGLRenderer): Plate & { loadFilm: () => void } {
  const content = new THREE.Group();
  const still = new THREE.TextureLoader().load("/assets/home/film.jpg");
  still.colorSpace = THREE.SRGBColorSpace;

  // The screen, gently curved, its frame and its reflection in the floor.
  const curve = new THREE.PlaneGeometry(WIDTH, HEIGHT, 32, 1);
  const at = curve.attributes.position;
  for (let i = 0; i < at.count; i++) at.setZ(i, at.getX(i) ** 2 * 0.09);
  curve.computeVertexNormals();
  const picture = new THREE.MeshBasicMaterial({ map: still });
  const mirrored = new THREE.MeshBasicMaterial({ map: still, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const screen = new THREE.Mesh(curve, picture);
  screen.position.set(0, HEIGHT / 2 + 0.1, -1.05);
  const frame = new THREE.Mesh(curve.clone().scale(1.035, 1.06, 1), new THREE.MeshStandardMaterial({ color: "#0a0c18", roughness: 0.4, metalness: 0.5 }));
  frame.position.copy(screen.position);
  frame.position.z -= 0.012;
  frame.castShadow = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, HEIGHT * 0.62), mirrored);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.006, -0.98 + HEIGHT * 0.31);
  floor.scale.y = -1;
  content.add(screen, frame, floor);

  // Three rising rows of seats.
  const seat = mergeGeometries([
    new RoundedBoxGeometry(0.17, 0.19, 0.045, 3, 0.02).rotateX(-0.16).translate(0, 0.15, 0.055),
    new RoundedBoxGeometry(0.17, 0.05, 0.15, 3, 0.02).translate(0, 0.075, -0.02),
    new RoundedBoxGeometry(0.018, 0.07, 0.13, 2, 0.008).translate(-0.096, 0.11, -0.01),
    new RoundedBoxGeometry(0.018, 0.07, 0.13, 2, 0.008).translate(0.096, 0.11, -0.01),
  ]);
  const seats = new THREE.InstancedMesh(
    seat,
    new THREE.MeshPhysicalMaterial({ color: "#4a5bd0", roughness: 0.55, clearcoat: 0.3, envMapIntensity: 0.9 }),
    33,
  );
  const m = new THREE.Matrix4();
  for (let row = 0; row < 3; row++) {
    const step = new THREE.Mesh(new RoundedBoxGeometry(2.75, 0.07 * (row + 1), 0.34, 2, 0.012), glass());
    step.position.set(0, 0.035 * (row + 1), 0.36 + row * 0.34);
    step.receiveShadow = true;
    content.add(step);
    for (let i = 0; i < 11; i++) {
      m.makeScale(1.05, 1.05, 1.05);
      m.setPosition((i - 5) * 0.232, 0.07 * (row + 1) - 0.03, 0.36 + row * 0.34);
      seats.setMatrixAt(row * 11 + i, m);
    }
  }
  seats.castShadow = seats.receiveShadow = true;
  content.add(seats);

  const lamp = new THREE.PointLight("#8fb4ff", 1.5, 3, 1.4);
  lamp.position.set(0, 1, -0.55);
  content.add(lamp);

  const sheets: THREE.Texture[] = [];
  let asked = false;
  const loadFilm = () => {
    if (asked) return;
    asked = true;
    void (async () => {
      for (const url of SHEETS) {
        const answer = await fetch(url);
        if (!answer.ok) return;
        const bitmap = await createImageBitmap(await answer.blob(), { imageOrientation: "flipY" });
        const sheet = new THREE.Texture(bitmap);
        sheet.flipY = false;
        sheet.colorSpace = THREE.SRGBColorSpace;
        sheet.generateMipmaps = false;
        sheet.minFilter = THREE.LinearFilter;
        sheet.repeat.set(1 / ACROSS, 1 / DOWN);
        sheet.needsUpdate = true;
        renderer.initTexture(sheet);
        sheets.push(sheet);
      }
    })().catch(() => undefined); // The still picture stays.
  };

  return {
    content,
    links: [{ object: content, href: "/animation" }],
    loadFilm,
    update: (time) => {
      lamp.intensity = 1.5 * (0.85 + 0.15 * Math.sin(time * 2.1));
      if (sheets.length < SHEETS.length) return;
      const perSheet = ACROSS * DOWN;
      const shot = Math.floor(time * RATE) % (perSheet * SHEETS.length);
      const sheet = sheets[Math.floor(shot / perSheet)];
      const cell = shot % perSheet;
      sheet.offset.set((cell % ACROSS) / ACROSS, 1 - (Math.floor(cell / ACROSS) + 1) / DOWN);
      if (picture.map !== sheet) picture.map = mirrored.map = sheet;
    },
  };
}
