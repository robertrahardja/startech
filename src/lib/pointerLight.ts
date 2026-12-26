/**
 * Light that answers the hand. One passive pointer listener for the whole
 * site, writing a few CSS custom properties; everything visible is CSS.
 *
 * - [data-sky]      the hero's colour fields lean toward the pointer, each at
 *                   its own depth (--px, --py from -1 to 1, eased), and a soft
 *                   light follows it (--hx, --hy in px, eased).
 * - [data-spot]     cards and buttons: the pointer's position inside them
 *                   (--mx, --my in px) for the gradient edge and inner light.
 * - .card-tilt      the business card turns toward the pointer (--tilt-x,
 *                   --tilt-y) and its shadow moves the other way (--sx).
 *
 * Mouse and trackpad only, except that a tap lights a card from where it
 * was touched. The easing loop runs only while something is still moving,
 * and not at all with reduced motion.
 */

const EASE = 0.07;

type Sky = { el: HTMLElement; tx: number; ty: number; x: number; y: number; hx: number; hy: number; thx: number; thy: number };

export function startPointerLight() {
  if (typeof window === "undefined") return;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const skies = new Map<HTMLElement, Sky>();
  let frame = 0;

  const loop = () => {
    frame = 0;
    let moving = false;
    for (const s of skies.values()) {
      s.x += (s.tx - s.x) * EASE;
      s.y += (s.ty - s.y) * EASE;
      s.hx += (s.thx - s.hx) * EASE * 1.6;
      s.hy += (s.thy - s.hy) * EASE * 1.6;
      s.el.style.setProperty("--px", s.x.toFixed(4));
      s.el.style.setProperty("--py", s.y.toFixed(4));
      s.el.style.setProperty("--hx", `${s.hx.toFixed(1)}px`);
      s.el.style.setProperty("--hy", `${s.hy.toFixed(1)}px`);
      if (Math.abs(s.tx - s.x) > 0.001 || Math.abs(s.ty - s.y) > 0.001 || Math.abs(s.thx - s.hx) > 0.5 || Math.abs(s.thy - s.hy) > 0.5) moving = true;
    }
    if (moving) frame = requestAnimationFrame(loop);
  };
  const kick = () => { if (!frame) frame = requestAnimationFrame(loop); };

  const skyFor = (el: HTMLElement): Sky => {
    let s = skies.get(el);
    if (!s) {
      const r = el.getBoundingClientRect();
      s = { el, tx: 0, ty: 0, x: 0, y: 0, hx: r.width / 2, hy: r.height / 3, thx: r.width / 2, thy: r.height / 3 };
      skies.set(el, s);
    }
    return s;
  };

  let pending: PointerEvent | null = null;
  let tick = 0;

  const apply = () => {
    tick = 0;
    const e = pending;
    if (!e) return;
    pending = null;

    // The sky: every visible [data-sky] follows the pointer across the window.
    if (!still.matches) {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      for (const el of document.querySelectorAll<HTMLElement>("[data-sky]")) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) continue;
        const s = skyFor(el);
        s.tx = nx;
        s.ty = ny;
        s.thx = e.clientX - r.left;
        s.thy = e.clientY - r.top;
        el.classList.toggle("sky-lit", e.clientY >= r.top && e.clientY <= r.bottom);
      }
      kick();
    }

    // Cards and buttons: where the pointer is inside the one it is over.
    const target = e.target instanceof Element ? e.target : null;
    const spot = target?.closest<HTMLElement>("[data-spot], .card, .card-tilt, .hero-btn-primary, .hero-btn-secondary, .film-band");
    if (spot) {
      const r = spot.getBoundingClientRect();
      spot.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
      spot.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
      if (spot.classList.contains("card-tilt") && !still.matches) {
        const fx = (e.clientX - r.left) / r.width - 0.5;
        const fy = (e.clientY - r.top) / r.height - 0.5;
        spot.style.setProperty("--tilt-y", `${(fx * 9).toFixed(2)}deg`);
        spot.style.setProperty("--tilt-x", `${(-fy * 7).toFixed(2)}deg`);
        spot.style.setProperty("--sx", `${(-fx * 36).toFixed(1)}px`);
      }
    }
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (!fine.matches) return;
      pending = e;
      if (!tick) tick = requestAnimationFrame(apply);
    },
    { passive: true },
  );

  // A tap lights a card from where it was touched, then lets go.
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType !== "touch") return;
      const card = e.target instanceof Element ? e.target.closest<HTMLElement>(".card") : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
      card.classList.add("spot-tap");
      window.setTimeout(() => card.classList.remove("spot-tap"), 700);
    },
    { passive: true },
  );

  // The pointer leaving the window lets the sky settle back to centre.
  document.documentElement.addEventListener("pointerleave", () => {
    for (const s of skies.values()) {
      s.tx = 0;
      s.ty = 0;
      s.el.classList.remove("sky-lit");
    }
    kick();
  });
}
