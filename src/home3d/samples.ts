import * as THREE from "three";

/** One mesh in public/assets/home/models.bin, made by scripts/home-models.mjs.
 *  The numbers are byte offsets into the file, but for the counts and scales. */
interface Packed {
  vertices: number;
  indices: number;
  scale: number;
  move: number;
  position: number;
  color: number;
  index: number;
  moves: number[];
  /** The heart: seconds in a beat, and how much of each movement there is at
   *  each of its steps. */
  beat?: number;
  steps?: number[][];
}

/** Small copies of the samples on /3d: the circuit board, the clinic and the
 *  heart. `beat` moves the heart to its place in the beat, `time` seconds in. */
export async function loadSamples() {
  const response = await fetch("/assets/home/models.bin");
  if (!response.ok || !response.body) throw new Error(`models.bin: ${response.status}`);
  const file = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const length = new DataView(file).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, length))) as {
    meshes: Record<"board" | "building" | "heart", Packed>;
  };
  const data = 4 + length;

  const build = (p: Packed, material: THREE.Material) => {
    const n = p.vertices * 3;
    const g = new THREE.BufferGeometry();
    const position = Float32Array.from(new Int16Array(file, data + p.position, n), (v) => v * p.scale);
    const color = Float32Array.from(new Uint8Array(file, data + p.color, n), (v) => (v / 255) ** 2.2);
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("color", new THREE.BufferAttribute(color, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(file, data + p.index, p.indices), 1));
    g.computeVertexNormals();
    if (p.moves.length) {
      g.morphAttributes.position = p.moves.map(
        (at) => new THREE.BufferAttribute(Float32Array.from(new Int8Array(file, data + at, n), (v) => v * p.move), 3),
      );
      g.morphTargetsRelative = true;
    }
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  const faceted = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.5, metalness: 0.15 });
  const flesh = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.45 });
  const { board, building, heart } = head.meshes;
  const beating = build(heart, flesh);
  return {
    board: build(board, faceted),
    building: build(building, faceted),
    heart: beating,
    beat: (time: number) => {
      const { beat = 1, steps = [] } = heart;
      const at = ((time % beat) / beat) * steps.length;
      const a = steps[Math.floor(at) % steps.length];
      const b = steps[(Math.floor(at) + 1) % steps.length];
      a.forEach((v, i) => {
        if (beating.morphTargetInfluences) beating.morphTargetInfluences[i] = v + (b[i] - v) * (at % 1);
      });
    },
  };
}
