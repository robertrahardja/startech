import { about, between, looks, OVER, REST, then, tidy, type Turn } from "../../home3d/turn";

/** How the footer's business card moves. It turns in when it is first seen and
 *  leans towards the mouse. Held, it stays with the finger in every direction;
 *  flicked, it spins on its own, slows down and settles on a face. */

/** The fastest spin, and the speed at which a spin settles, in radians a second. */
const FASTEST = 42;
const SETTLES = 3;

/** It rests at a slant, so that its thickness and the raised logo show. */
const SLANT = { x: -0.13, y: 0.36 };
const resting = (front: boolean, x = 0, y = 0) => then(about(SLANT.x + x, SLANT.y + y, 0), front ? REST : OVER);

export interface CardMotion {
  /** Turns the card over; -1 turns it the other way. */
  flip: (way?: 1 | -1) => void;
  /** Draws it as it lies, for when something else has changed. */
  redraw: () => void;
  stop: () => void;
}

/** `draw` puts the card in place; `onFace` hears whether the front is up. */
export function moveCard(box: HTMLElement, draw: (turn: Turn) => void, onFace: (front: boolean) => void): CardMotion {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let turn = resting(true);
  let spin = [0, 0, 0];
  let front = true;
  let free = false;
  let stiff = 60;
  let lean = { x: 0, y: 0 };
  let hold: { id: number; x: number; y: number; at: number; moved: boolean } | null = null;
  let frame = 0;
  let last = 0;
  let seen = false;

  const add = (r: number[], share = 1) => {
    turn = tidy(then(about(r[0] * share, r[1] * share, r[2] * share), turn));
  };
  const settle = (up: boolean, stiffness: number) => {
    front = up;
    free = false;
    stiff = stiffness;
    onFace(up);
    if (still.matches) {
      turn = resting(up);
      draw(turn);
    }
  };

  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (free) {
      add(spin, dt);
      const slower = Math.exp(-0.85 * dt);
      spin = spin.map((v) => v * slower);
      if (Math.hypot(...spin) < SETTLES) {
        // The face it is about to show.
        const ahead = then(about(spin[0] * 0.3, spin[1] * 0.3, spin[2] * 0.3), turn);
        settle(looks(ahead).z > 0, 14);
      }
    } else if (!hold?.moved) {
      const way = between(turn, resting(front, Math.cos(now / 2300) * 0.045 + lean.y * 0.2, Math.sin(now / 1700) * 0.1 + lean.x * 0.3));
      const drag = 1.55 * Math.sqrt(stiff);
      spin = spin.map((v, i) => v + (way[i] * stiff - v * drag) * dt);
      add(spin, dt);
    }
    draw(turn);
    frame = requestAnimationFrame(tick);
  };
  const run = (on: boolean) => {
    cancelAnimationFrame(frame);
    if (!on || still.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const flip = (way: 1 | -1 = 1) => {
    // A push, so that it goes round the way it is sent.
    spin = [0, way * 9, 0];
    settle(!(free ? looks(turn).z > 0 : front), 30);
  };

  const down = (e: PointerEvent) => {
    if (e.button) return;
    // A press catches a spinning card.
    if (free) settle(looks(turn).z > 0, 30);
    hold = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (!hold) {
      if (e.pointerType !== "mouse") return;
      const r = box.getBoundingClientRect();
      lean = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
      return;
    }
    if (e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x;
    const dy = e.clientY - hold.y;
    if (!hold.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      hold.moved = true;
      spin = [0, 0, 0];
      box.setPointerCapture(hold.id);
      box.dataset.held = "";
    }
    const since = Math.max(4, e.timeStamp - hold.at) / 1000;
    Object.assign(hold, { x: e.clientX, y: e.clientY, at: e.timeStamp });
    // The front goes where the finger goes: right across is half a turn.
    const k = Math.PI / box.clientWidth;
    const by = [dy * k, dx * k, 0];
    add(by);
    const share = Math.min(1, since / 0.04);
    spin = spin.map((v, i) => v + (by[i] / since - v) * share);
    if (still.matches) draw(turn);
  };
  const up = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return;
    const { moved, x, at } = hold;
    hold = null;
    delete box.dataset.held;
    if (!moved) {
      // A press turns it, away from the side pressed.
      const r = box.getBoundingClientRect();
      if (e.type === "pointerup") flip(x < r.left + r.width / 2 ? -1 : 1);
      return;
    }
    // Held still before letting go: no spin left in it.
    const speed = Math.hypot(...spin);
    const kept = e.timeStamp - at > 90 ? 0 : Math.min(1.3, FASTEST / (speed || 1));
    spin = spin.map((v) => v * kept);
    if (speed * kept > SETTLES && !still.matches) free = true;
    else settle(looks(turn).z > 0, 22);
  };
  const leave = () => {
    lean = { x: 0, y: 0 };
  };

  box.addEventListener("pointerdown", down);
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerup", up);
  box.addEventListener("pointercancel", up);
  box.addEventListener("pointerleave", leave);

  // It waits with its back up and turns to the front when it is first seen.
  if (!still.matches) {
    turn = resting(false);
    front = false;
  }
  draw(turn);
  const watch = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio > 0.55 && !seen && !still.matches) {
        seen = true;
        spin = [0, 3, 0];
        settle(true, 12);
      }
      run(entry.isIntersecting);
    },
    { threshold: [0, 0.6] },
  );
  watch.observe(box);

  return {
    flip,
    redraw: () => draw(turn),
    stop: () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerleave", leave);
    },
  };
}
