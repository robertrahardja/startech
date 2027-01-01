import * as THREE from "three";
import { clamp, lerp, smoothstep, type Gaps, type Plate } from "./kit";
import { plateBase, ruler, studio } from "./studio";

/** A page's model, as the files in models/ make it. */
export interface Model extends Plate {
  /** Room it needs above the plate, where the ruler line steps aside. */
  tall?: number;
  yaw?: number;
  pitch?: number;
  /** Parts that lead to their place on the page when tapped or clicked. */
  links?: { object: THREE.Object3D; href: string }[];
  /** Which link the mouse is over, -1 for none, so the part can lift. */
  hover?: (index: number) => void;
}

interface StageParts {
  canvas: HTMLCanvasElement;
  model: Model;
  onLive: () => void;
  onLost: () => void;
}

/** Pixels drawn per frame at most. */
const PIXELS = 1.9e6;

/**
 * The live picture in the opening of every page but the homepage: one plate
 * on the business card's ruler line, over the still wave (Opening.tsx). It
 * can be dragged round, tilts as the page scrolls, and rests off screen.
 * A model's links: a tap or click on the part (moving less than a fingertip,
 * so a drag still only turns it) goes to its place on the page.
 */
export function startStage({ canvas, model, onLive, onLost }: StageParts): () => void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(16, 1, 1, 200);

  const sun = new THREE.DirectionalLight("#ffffff", 1.9);
  sun.position.set(-3.2, 9, 4.6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 2, far: 22 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const plate = new THREE.Group();
  plate.add(...plateBase(), model.content);
  const tall = model.tall ?? 0.9;
  const gaps: Gaps = { value: [new THREE.Vector3(-0.05, tall, 1), ...[1, 2, 3].map(() => new THREE.Vector3())] };
  const { axis, ticks } = ruler(gaps);
  axis.scale.y = 24;
  scene.add(plate, axis, ticks);

  let width = 1;
  let height = 1;
  let sharpest = 2;
  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, sharpest, Math.max(1, Math.sqrt(PIXELS / (width * height)))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  };

  // Each link's box in the world, the part and everything standing on it: a
  // big target for a finger, and cheap to test against.
  const links = model.links ?? [];
  const ray = new THREE.Raycaster();
  const spot = new THREE.Vector2();
  const box = new THREE.Box3();
  const hit = new THREE.Vector3();
  let drawn = false;
  const linkAt = (x: number, y: number) => {
    if (!links.length || !drawn) return -1;
    const rect = canvas.getBoundingClientRect();
    spot.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(spot, camera);
    let nearest = -1;
    let closest = Infinity;
    links.forEach(({ object }, i) => {
      if (!ray.ray.intersectBox(box.setFromObject(object), hit)) return;
      const far = hit.distanceTo(ray.ray.origin);
      if (far < closest) [nearest, closest] = [i, far];
    });
    return nearest;
  };
  const go = (href: string) => {
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    // The browser scrolls there (smoothly, unless motion is reduced) and the
    // back button returns; the same hash again would not move, so scroll.
    if (window.location.hash === href) target.scrollIntoView();
    else window.location.hash = href;
  };
  let hovered = -1;
  const setHover = (i: number) => {
    if (i === hovered) return;
    hovered = i;
    canvas.classList.toggle("linked", i >= 0);
    model.hover?.(i);
  };
  const onHover = (e: PointerEvent) => {
    if (e.pointerType !== "touch" && !dragging) setHover(linkAt(e.clientX, e.clientY));
  };
  const onLeave = () => setHover(-1);

  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  let pressed: { x: number; y: number; at: number } | null = null;
  let dragging = false;
  let dragX = 0;
  let turned = 0;
  let speed = 0;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "touch") pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };
  const onDown = (e: PointerEvent) => {
    pressed = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    if (still) return;
    dragging = true;
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("dragging");
  };
  const onDrag = (e: PointerEvent) => {
    if (!dragging) return;
    speed = (e.clientX - dragX) * 0.007;
    dragX = e.clientX;
    turned += speed;
  };
  const onUp = (e: PointerEvent) => {
    const tap =
      e.type === "pointerup" && pressed && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 10 && e.timeStamp - pressed.at < 600;
    pressed = null;
    dragging = false;
    canvas.classList.remove("dragging");
    const i = tap ? linkAt(e.clientX, e.clientY) : -1;
    if (i < 0) return;
    speed = 0;
    go(links[i].href);
  };

  const draw = (time: number) => {
    const arrived = still ? 1 : smoothstep(time, 0.1, 1.7);
    model.update(still ? 3 : time, arrived);
    if (!dragging) {
      turned = turned * 0.985 + speed;
      speed *= 0.93;
    }
    eased.lerp(pointer, 0.05);
    const { top } = canvas.getBoundingClientRect();
    const gone = clamp(-top / height, 0, 1);
    const yaw = (model.yaw ?? 0.55) - turned + eased.x * 0.07;
    const pitch = clamp((model.pitch ?? 0.62) + eased.y * 0.04 + gone * 0.55, 0.15, 1.35);
    plate.position.y = lerp(-0.7, 0, arrived);
    // Fits the plate's width, or its height on a wide and low canvas.
    const view = Math.max(5.35 / camera.aspect, 3.3 + tall * 0.75);
    const distance = view / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const aim = tall * 0.24;
    camera.position.set(
      distance * Math.sin(yaw) * Math.cos(pitch),
      aim + distance * Math.sin(pitch),
      distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, aim, 0);
    camera.near = Math.max(1, distance - 14);
    camera.far = distance + 14;
    camera.updateProjectionMatrix();
    // The marks always point to the reader's right.
    ticks.rotation.y = axis.rotation.y = yaw;
    renderer.render(scene, camera);
    drawn = true;
  };

  let started = 0;
  let last = 0;
  let slow = 0;
  let measured = 0;
  const loop = (now: number) => {
    const t = now / 1000;
    if (!started) {
      started = t;
      last = t;
      draw(0);
      onLive();
      return;
    }
    if (document.querySelector("dialog[open]")) return;
    draw(t - started);
    // Too slow for a while: draw softer.
    if (t - started > 3 && t - last < 0.5) {
      measured++;
      if (t - last > 0.026) slow++;
      if (measured === 90) {
        if (slow > 55 && sharpest > 1) {
          sharpest = 1;
          resize();
        }
        measured = slow = 0;
      }
    }
    last = t;
  };

  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  const again = () => {
    onLive();
    if (still) draw(3);
  };
  resize();
  const sizes = new ResizeObserver(() => {
    resize();
    if (still && started) draw(3);
  });
  let stopped = false;
  let ready = false;
  let seen = true;
  const run = () => renderer.setAnimationLoop(ready && seen && !stopped && !still ? loop : null);
  const eye = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    run();
  });
  void renderer.compileAsync(scene, camera).then(() => {
    if (stopped) return;
    ready = true;
    sizes.observe(canvas);
    eye.observe(canvas);
    if (still) {
      started = 1;
      draw(3);
      onLive();
    } else run();
  });
  window.addEventListener("pointermove", onMove, { passive: true });
  // With motion reduced it does not turn, but its links still work.
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onDrag);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  if (links.length) {
    canvas.addEventListener("pointermove", onHover);
    canvas.addEventListener("pointerleave", onLeave);
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", again);

  return () => {
    stopped = true;
    renderer.setAnimationLoop(null);
    sizes.disconnect();
    eye.disconnect();
    window.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onDrag);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointermove", onHover);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", again);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Line)) return;
      o.geometry.dispose();
      for (const material of [o.material].flat() as THREE.Material[]) {
        for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
        material.dispose();
      }
    });
    scene.environment?.dispose();
    renderer.dispose();
  };
}
