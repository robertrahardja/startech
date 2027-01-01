import * as THREE from "three";

/** A part of a model that leads somewhere when it is tapped or clicked: a
 *  page, a section of one ("/3d#boards"), or a section of this page. */
export interface PartLink {
  object: THREE.Object3D;
  href: string;
}

/** How far the part under the mouse lifts, in scene units. */
const LIFT = 0.07;

/**
 * Which part is under a finger or the mouse. Each part is tested by its box in
 * the world, with everything standing on it: a big target for a finger, and
 * cheap. The part under the mouse lifts a little: call `settle` before the
 * model's own update of a frame and `raise` after it.
 */
export function partLinks(canvas: HTMLCanvasElement, camera: THREE.Camera) {
  const ray = new THREE.Raycaster();
  const spot = new THREE.Vector2();
  const box = new THREE.Box3();
  const hit = new THREE.Vector3();
  const lifted = new Map<THREE.Object3D, number>();
  let hovered: PartLink | null = null;
  return {
    at<T extends PartLink>(x: number, y: number, links: T[]): T | null {
      const rect = canvas.getBoundingClientRect();
      spot.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(spot, camera);
      let nearest: T | null = null;
      let closest = Infinity;
      for (const link of links) {
        if (!ray.ray.intersectBox(box.setFromObject(link.object), hit)) continue;
        const far = hit.distanceTo(ray.ray.origin);
        if (far < closest) [nearest, closest] = [link, far];
      }
      return nearest;
    },
    hover(link: PartLink | null, lifts = true) {
      if (link === hovered) return;
      hovered = link;
      canvas.classList.toggle("linked", link !== null);
      // Where it leads, for the checks (and anyone inspecting the page).
      if (link) canvas.dataset.href = link.href;
      else delete canvas.dataset.href;
      if (link && lifts && !lifted.has(link.object)) lifted.set(link.object, 0);
    },
    settle() {
      lifted.forEach((by, object) => (object.position.y -= by));
    },
    raise() {
      lifted.forEach((by, object) => {
        const next = by + ((object === hovered?.object ? LIFT : 0) - by) * 0.14;
        if (next < 0.0005 && object !== hovered?.object) {
          lifted.delete(object);
          return;
        }
        lifted.set(object, next);
        object.position.y += next;
      });
    },
  };
}

/** Where a press began, to tell a tap from a drag: a tap lifts off within a
 *  fingertip of where it landed, and soon. */
export function pressed() {
  let from: { x: number; y: number; at: number } | null = null;
  return {
    down: (e: PointerEvent) => {
      from = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    },
    /** True if the press ending with `e` was a tap. */
    tapped: (e: PointerEvent) => {
      const tap = e.type === "pointerup" && from !== null && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 10 && e.timeStamp - from.at < 600;
      from = null;
      return tap;
    },
  };
}
