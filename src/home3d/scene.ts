import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { LAST, positionOf, viewAt } from "./journey";
import { PLATE, clamp, lerp, smoothstep, type Gaps } from "./kit";
import { partLinks, pressed, type PartLink } from "./links";
import { createLogo } from "./logo";
import { createQuoteMark } from "./quoteMark";
import { filmsPlate } from "./plateFilms";
import { softwarePlate } from "./plateSoftware";
import { threeDPlate } from "./plate3d";
import { websitesPlate } from "./plateWebsites";
import { plateBase, ruler, studio } from "./studio";
import { createWave } from "./wave";

/**
 * The home page's opening in 3D (Robert, 31 Dec 2026: "incredible and
 * engineering modern", matching his business card). The logo is drawn as an
 * engineering drawing and fills in; scrolling opens it along the card's white
 * line into four working models, one for each thing StarTech makes, and
 * closes it again. While a client's words are open beside it, a small
 * quotation mark takes its place. components/home/HomeStory.tsx has the words and loads this
 * file after the page.
 */
export interface StoryParts {
  canvas: HTMLCanvasElement;
  /** The seven steps, in order. */
  steps: HTMLElement[];
  /** The four names beside the stack, and the lines drawn to them. */
  callouts: HTMLElement[];
  leaders: SVGSVGElement;
  /** Whether the client's words are open. */
  quoting: () => boolean;
  /** Opens the page or section a part of a model stands for. */
  go: (href: string) => void;
  /** Told when the first picture is up, and if the graphics ever stop. */
  onLive: () => void;
  onLost: () => void;
}

/** Below this width the words sit under the picture (as in story.css). */
const PHONE = 820;
/** Height each model needs above its plate; the white line stops there. */
const MODEL_HEIGHT = [1.0, 0.95, 1.35, 2.0];
/** Pixels drawn per frame at most: a 5K screen is drawn a little softer. */
const PIXELS = 4.4e6;

export function startStory({ canvas, steps, callouts, leaders, quoting, go, onLive, onLost }: StoryParts): () => void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(pointer: coarse)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(16, 1, 1, 200);

  const sun = new THREE.DirectionalLight("#ffffff", 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
  // Starts below the plate above, so that plate casts nothing on this one.
  Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 6, far: 22 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const wave = createWave();
  const logo = createLogo();
  const logoAt = new THREE.Group();
  const quote = createQuoteMark();
  logo.spin.add(quote.group);
  logoAt.add(logo.spin);
  scene.add(wave.mesh, logoAt);

  // The white line of the card, and its ruler marks.
  const gaps: Gaps = { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) };
  const { axis, ticks } = ruler(gaps);
  scene.add(axis, ticks);

  // The four plates.
  const films = filmsPlate(renderer);
  const threeD = threeDPlate();
  const plates = [softwarePlate(), websitesPlate(), threeD, films].map((plate) => {
    const group = new THREE.Group();
    const base = plateBase();
    group.add(plate.content, ...base);
    scene.add(group);
    return { ...plate, group, base: base[0] };
  });

  // ── Size and quality ──────────────────────────────────────────────────
  let width = 1;
  let height = 1;
  let phone = false;
  let sharpest = 2;
  let glowing = true;
  let composer: EffectComposer | null = null;
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    phone = width < PHONE;
    const ratio = Math.min(
      window.devicePixelRatio,
      sharpest,
      phone ? 1.75 : 2,
      Math.max(1, Math.sqrt(PIXELS / (width * height))),
    );
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (!phone && glowing) {
      if (!composer) {
        const target = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
        composer = new EffectComposer(renderer, target);
        composer.addPass(new RenderPass(scene, camera));
        composer.addPass(new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), 0.2, 0.55, 1));
        composer.addPass(new OutputPass());
      }
      composer.setPixelRatio(ratio);
      composer.setSize(width, height);
    }
  };
  /** Too slow twice in a row: draw softer, then without the glow. */
  const ease = () => {
    if (sharpest > 1 && renderer.getPixelRatio() > 1) sharpest = 1;
    else glowing = false;
    resize();
  };

  // ── The pointer: a little parallax, and dragging turns the logo ───────
  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  let dragging = false;
  let dragX = 0;
  let turned = 0;
  let speed = 0;
  let position = positionOf(steps);
  let started = 0;
  /** How far the logo has given way to the quotation mark, 0 to 1. */
  let quoted = 0;
  // A tap or click on a part opens its page. In the stack a plate itself
  // leads to its own step below; on a phone the parts are too small there to
  // tell apart, so everything on a plate does.
  const parts = partLinks(canvas, camera);
  const press = pressed();
  type Target = PartLink & { step?: number };
  const closeUps: Target[] = plates.map(({ base }, k) => ({ object: base, href: "", step: k + 2 }));
  const wholes: Target[] = plates.map(({ group }, k) => ({ object: group, href: "", step: k + 2 }));
  const inStack: Target[] = [...closeUps, ...plates.flatMap(({ links = [] }) => links)];
  const targets = (): Target[] => {
    const step = Math.round(position);
    if (!started || Math.abs(position - step) > 0.37) return [];
    if (step === 1) return phone ? wholes : inStack;
    return plates[step - 2]?.links ?? [];
  };
  const onHover = (e: PointerEvent) => {
    if (e.pointerType === "touch" || dragging) return;
    const target = parts.at(e.clientX, e.clientY, targets());
    parts.hover(target, target?.step === undefined);
  };
  const onLeave = () => parts.hover(null);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "touch") pointer.set((e.clientX / width) * 2 - 1, (e.clientY / height) * 2 - 1);
  };
  const onDown = (e: PointerEvent) => {
    press.down(e);
    dragging = true;
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("dragging");
  };
  const onDrag = (e: PointerEvent) => {
    if (!dragging) return;
    const by = (e.clientX - dragX) * 0.011;
    dragX = e.clientX;
    turned += by;
    speed = by * 60;
  };
  const onUp = (e: PointerEvent) => {
    dragging = false;
    canvas.classList.remove("dragging");
    const target = press.tapped(e) ? parts.at(e.clientX, e.clientY, targets()) : null;
    if (!target) return;
    if (target.step === undefined) go(target.href);
    // Each step rests with its middle at the screen's.
    else steps[target.step].scrollIntoView({ block: "center" });
  };

  const showNames = (on: boolean) => {
    leaders.classList.toggle("on", on);
    callouts.forEach((el) => el.classList.toggle("on", on));
  };

  // ── One frame ─────────────────────────────────────────────────────────
  const spot = new THREE.Vector3();
  const frame = (time: number, dt: number) => {
    const goal = positionOf(steps);
    position = still ? goal : position + (goal - position) * (1 - Math.exp(-dt * 7));
    const view = viewAt(position, camera.aspect, phone);
    /** 1 at the very top, 0 from the second step on. */
    const opening = clamp(1 - position, 0, 1);

    eased.lerp(pointer, 0.05);
    const yaw = view.yaw + eased.x * 0.07 * (1 - opening * 0.6);
    const pitch = view.pitch + eased.y * 0.04 * (1 - opening);
    const distance = view.height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.position.set(
      distance * Math.sin(yaw) * Math.cos(pitch),
      view.lookAt + distance * Math.sin(pitch),
      distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, view.lookAt, 0);
    camera.near = Math.max(1, distance - 16);
    camera.far = distance + 24;
    camera.setViewOffset(width, height, (0.5 - view.across) * width, (0.5 - view.down) * height, width, height);
    camera.updateMatrixWorld();

    // The logo, and the drawing it starts as.
    const idle = still ? 0 : 1;
    logoAt.position.set(view.logoX, view.logoY + Math.sin(time * 0.7) * 0.035 * idle, 0);
    logoAt.rotation.y = yaw * (1 - opening);
    if (!dragging) {
      turned += speed * dt;
      speed *= Math.exp(-dt * 1.6);
      // Left alone, it comes back to face the reader.
      turned -= Math.sin(turned) * dt * 0.9 * Math.exp(-Math.abs(speed));
    }
    logo.spin.rotation.set(
      eased.y * 0.16 + Math.sin(time * 0.43) * 0.05 * idle,
      turned + eased.x * 0.32 + Math.sin(time * 0.55) * 0.11 * idle,
      0,
    );
    logo.fill.value = still || time > 2.6 ? 9 : time < 0.9 ? -1.9 : lerp(-1.9, 1.9, smoothstep(time, 0.9, 2.5));
    // While a client's words are open it fades out, a small quotation mark
    // fades in, and everything else goes quiet.
    const asked = quoting() ? 1 : 0;
    quoted = still ? asked : quoted + clamp(asked - quoted, -dt / 1.5, dt / 1.5);
    const shown = 1 - smoothstep(quoted, 0, 0.5);
    const hush = smoothstep(quoted, 0, 1);
    logo.show(shown);
    quote.show(smoothstep(quoted, 0.5, 1));
    const facing = Math.cos(logo.spin.rotation.y) > 0.1 ? 1 : 0;
    logo.draw(
      (i) => (still ? 1 : time * 1.5 - i * 0.035),
      (0.55 + 0.45 * opening) * (time > 2.5 || still ? 0.62 : 1) * clamp(1 - position * 1.6, 0, 1) * shown * facing,
    );

    // The white line: beside the words at first, then down through the stack.
    const own = phone ? 0 : 1.9;
    const top = lerp(own, view.logoY + 2.3, 1 - opening);
    const bottom = lerp(-own, lerp(-2.6, -9.4, view.spread), 1 - opening);
    const grown = still || opening < 0.5 ? 1 : smoothstep(time, 0.2, 1.2);
    axis.scale.y = Math.max(0.001, (top - bottom) * grown);
    axis.position.y = (top + bottom) / 2;
    axis.visible = axis.scale.y > 0.01;
    axis.material.uniforms.opacity.value = lerp(1, 0.2, hush);
    const marks = 0.7 * clamp(view.spread * 1.4 - 0.3, 0, 1) * (1 - opening);
    ticks.material.uniforms.opacity.value = marks;
    ticks.visible = marks > 0.01;
    ticks.rotation.y = yaw;

    parts.settle();
    plates.forEach((plate, k) => {
      const shown = clamp(view.plates * 1.35 - 0.108 * k, 0, 1);
      const focus = view.focus[k];
      plate.group.visible = shown > 0.02;
      plate.group.position.y = lerp(-0.2, view.plateY[k], smoothstep(shown, 0, 1));
      plate.group.scale.setScalar(Math.max(0.001, smoothstep(shown, 0, 0.8)));
      plate.group.scale.y = Math.max(0.001, shown);
      // In the stack the cinema is drawn smaller, clear of the plate above.
      const size = k === 3 ? lerp(0.76, 1, smoothstep(focus, 0, 0.8)) : 1;
      plate.content.scale.set(size, Math.max(0.001, view.models * size), size);
      plate.content.visible = view.models > 0.03;
      gaps.value[k].set(view.plateY[k] - 0.05, view.plateY[k] + MODEL_HEIGHT[k], smoothstep(focus, 0.2, 0.9));
      if (plate.group.visible && plate.content.visible) plate.update(still ? 3 : time, focus);
    });

    parts.raise();
    if (!targets().length) parts.hover(null);

    const most = Math.max(...view.focus);
    const lit = most > 0.1 ? view.plateY[view.focus.indexOf(most)] : view.lookAt;
    sun.position.set(3.2, lit + 8, 3.4);
    sun.target.position.set(0, lit, 0);

    wave.uniforms.time.value = still ? 4 : time;
    wave.uniforms.glow.value = lerp(1, 0.5, clamp(position * 1.2, 0, 1)) * (position > LAST - 1 ? lerp(1, 1.7, position - LAST + 1) : 1) * lerp(1, 0.26, hush);
    wave.uniforms.pointer.value.copy(eased);
    wave.uniforms.step.value = position;

    // The names beside the stack, each level with its plate.
    // They are links, so they are there only while they can be seen.
    const naming = !phone && Math.abs(position - 1) < 0.37;
    showNames(naming);
    if (naming) {
      const fade = String(clamp(1 - Math.abs(position - 1) * 2.6, 0, 1));
      const x = width * 0.6;
      let path = "";
      callouts.forEach((el, k) => {
        spot.set(PLATE.width / 2, view.plateY[k] - 0.02, -PLATE.depth / 2).project(camera);
        const y = (0.5 - spot.y / 2) * height;
        path += `M${(spot.x / 2 + 0.5) * width + 5} ${y}H${x}`;
        el.style.transform = `translate(${x + 14}px, ${y}px) translateY(-50%)`;
        el.style.opacity = fade;
      });
      leaders.firstElementChild?.setAttribute("d", path);
      leaders.style.opacity = fade;
    } else {
      callouts.forEach((el) => {
        el.style.transform = el.style.opacity = "";
      });
    }
    canvas.classList.toggle("turns", position < 0.6 || position > LAST - 0.4);

    if (position > 0.5) {
      if (!still) films.loadFilm();
      threeD.loadSamples(prepare);
    }
    if (composer && !phone && glowing) composer.render();
    else renderer.render(scene, camera);
  };

  // ── The loop: runs only while the opening is on screen ────────────────
  let last = 0;
  let measured = 0;
  let slow = 0;
  let slowSpells = 0;
  const loop = (now: number) => {
    const t = now / 1000;
    const passed = t - last;
    last = t;
    if (steps[LAST].getBoundingClientRect().bottom <= 0) {
      showNames(false);
      return;
    }
    if (document.querySelector("dialog[open]")) return;
    if (!started) {
      started = t;
      frame(0, 0);
      onLive();
      return;
    }
    frame(t - started, Math.min(0.05, passed));
    if (passed > 0.5 || t - started < 3) return;
    measured++;
    if (passed > 0.026) slow++;
    if (measured === 90) {
      slowSpells = slow > 55 ? slowSpells + 1 : 0;
      if (slowSpells > 1 && glowing) {
        slowSpells = 0;
        ease();
      }
      measured = slow = 0;
    }
  };

  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  window.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onDrag);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointermove", onHover);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", onLive);
  /** Builds the shaders off the main thread, so the page never freezes. */
  const prepare = (what: THREE.Object3D = scene) => {
    renderer.setRenderTarget(composer?.readBuffer ?? null);
    const built = renderer.compileAsync(what, camera, scene);
    renderer.setRenderTarget(null);
    return built;
  };
  let stopped = false;
  void prepare().then(() => {
    if (!stopped) renderer.setAnimationLoop(loop);
  });

  return () => {
    stopped = true;
    renderer.setAnimationLoop(null);
    sizes.disconnect();
    window.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onDrag);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointermove", onHover);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", onLive);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Line || o instanceof THREE.Sprite)) return;
      o.geometry.dispose();
      for (const material of [o.material].flat() as THREE.Material[]) {
        for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
        material.dispose();
      }
    });
    scene.environment?.dispose();
    composer?.dispose();
    renderer.dispose();
  };
}
