import * as THREE from "three";
import { glass, lineMaterial, PLATE, plateOutline, roundedRect, slab, type Gaps } from "./kit";

/** What the homepage's opening (scene.ts) and the other pages' (stage.ts)
 *  share: the light, a plate with its glowing outline, and the ruler line of
 *  the business card. */

/** A dark photo studio, only for the reflections. */
export function studio(renderer: THREE.WebGLRenderer): THREE.Texture {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#05060d");
  const panel = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel("#ffffff", 9, 7, 2.2, 0, 8, 2);
  panel("#dfe6ff", 7, 0.8, 9, -7, 1, 5);
  panel("#ffffff", 5, 0.45, 9, 7, 2, 4);
  panel("#2f62ff", 5, 6, 6, -9, -2, -3);
  panel("#f0a6d0", 3.2, 5, 6, 9, -1, -4);
  panel("#8fa8ff", 1.2, 9, 2, 0, -7, 3);
  panel("#ffffff", 3, 3, 0.4, 2, 3, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(room, 0.015);
  pmrem.dispose();
  return texture;
}

/** An empty plate. */
export function plateBase(): THREE.Object3D[] {
  const outline = roundedRect(PLATE.width - 0.01, PLATE.depth - 0.01, 0.26).getSpacedPoints(160);
  const base = slab(PLATE.width, PLATE.depth, 0.1, 0.26, glass(), 0.02);
  base.position.y = -0.1;
  return [base, ...plateOutline(outline, PLATE.width)];
}

const TICKS = 140;

/** The card's white line, one unit long until it is stretched, and its marks. */
export function ruler(gaps: Gaps) {
  const axis = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1, 0.014), lineMaterial(1, gaps));
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.006, 0.006), lineMaterial(1, gaps), TICKS);
  ticks.frustumCulled = false;
  const m = new THREE.Matrix4();
  for (let i = 0; i < TICKS; i++) {
    const length = i % 5 ? 0.05 : 0.13;
    m.makeScale(length, 1, 1);
    m.setPosition(length / 2, 3.5 - i * 0.1, 0);
    ticks.setMatrixAt(i, m);
  }
  return { axis, ticks };
}
