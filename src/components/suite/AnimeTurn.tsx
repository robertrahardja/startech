import { useEffect, useRef } from "react";

/**
 * The anime film's character on a turntable: 48 pictures all the way round,
 * drawn in Blender (startech_marketing gtm/channels/video/anime/turn.py), laid
 * out 12 across and 4 down in one see-through file. Drag to turn it, flick it
 * to spin it, or use the arrow keys. It turns in once when first seen and then
 * stands still. Nothing is downloaded until it is nearly on screen; a visitor
 * saving data gets one still picture.
 */
const SHEET = "/assets/anime/turn.webp";
const STILL = "/assets/anime/still.webp";
const COUNT = 48;
const ACROSS = 12;
/** The view it rests in, in degrees: turned a little towards the film. */
const REST = 338;

export function AnimeTurn({ label, hint }: { label: string; hint: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const light = Boolean(connection?.saveData);
    const art = new Image();
    let ready = false;
    let angle = REST;
    let speed = 0;
    let enter = 0; // when the first turn began; 0 before and after it
    let entered = still || light;
    let hold: { id: number; x: number; at: number } | null = null;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(el.clientWidth * scale);
      const h = Math.round(el.clientHeight * scale);
      if (!w || !h) return;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      g.clearRect(0, 0, w, h);
      const day = document.documentElement.getAttribute("data-theme") === "light";
      // The turntable: a ring of ticks that turns with the character.
      const cx = w / 2;
      const cy = h * 0.925;
      const rx = w * 0.43;
      const ry = rx * 0.17;
      const shade = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      shade.addColorStop(0, day ? "rgb(40 24 90 / 0.42)" : "rgb(6 6 20 / 0.62)");
      shade.addColorStop(1, day ? "rgb(40 24 90 / 0)" : "rgb(6 6 20 / 0)");
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      g.fillStyle = shade;
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
      for (let i = 0; i < 72; i++) {
        // 0 is the character's front: nearest the viewer when it faces them,
        // moving right as it turns to the right.
        const a = ((90 - i * 5 - angle) * Math.PI) / 180;
        const long = i % 9 === 0;
        const near = (Math.sin(a) + 1) / 2;
        const inner = long ? 0.88 : 0.94;
        g.strokeStyle = i === 0 ? (day ? "#d6549c" : "#f0a6d0") : `rgb(${day ? "126 104 224" : "255 255 255"} / ${(0.16 + near * 0.5) * (long ? 1 : 0.6)})`;
        g.lineWidth = (i === 0 ? 2.4 : 1.1) * scale;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * rx * inner, cy + Math.sin(a) * ry * inner);
        g.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
        g.stroke();
      }
      if (!ready) return;
      const many = !light;
      const sw = many ? art.naturalWidth / ACROSS : art.naturalWidth;
      const sh = many ? art.naturalHeight / (COUNT / ACROSS) : art.naturalHeight;
      const n = many ? ((Math.round((angle / 360) * COUNT) % COUNT) + COUNT) % COUNT : 0;
      const dh = h * 0.95;
      const dw = (dh * sw) / sh;
      g.imageSmoothingQuality = "high";
      g.drawImage(art, (n % ACROSS) * sw, Math.floor(n / ACROSS) * sh, sw, sh, cx - dw / 2, 0, dw, dh);
      el.setAttribute("aria-valuenow", String(Math.round(((angle % 360) + 360) % 360)));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
      last = now;
      if (enter) {
        const t = Math.min(1, (now - enter) / 2200);
        angle = REST - 360 * (1 - t) ** 3;
        if (t === 1) enter = 0;
      } else if (!hold) {
        angle += speed * dt;
        speed *= Math.exp(-2.1 * dt);
        if (Math.abs(speed) < 4) speed = 0;
      }
      draw();
      frame = enter || hold || speed ? requestAnimationFrame(tick) : 0;
    };
    const go = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const arrive = () => {
      if (entered || !ready) return;
      entered = true;
      enter = performance.now();
      go();
    };

    const down = (e: PointerEvent) => {
      if (light || (e.pointerType === "mouse" && e.button !== 0)) return;
      entered = true;
      enter = 0;
      speed = 0;
      hold = { id: e.pointerId, x: e.clientX, at: e.timeStamp };
      el.setPointerCapture(e.pointerId);
      go();
    };
    const move = (e: PointerEvent) => {
      if (!hold || e.pointerId !== hold.id) return;
      const by = ((e.clientX - hold.x) * 300) / Math.max(220, el.clientWidth);
      const dt = Math.max(1, e.timeStamp - hold.at) / 1000;
      angle += by;
      speed = speed * 0.6 + Math.max(-900, Math.min(900, by / dt)) * 0.4;
      hold = { id: hold.id, x: e.clientX, at: e.timeStamp };
    };
    const up = (e: PointerEvent) => {
      if (!hold || e.pointerId !== hold.id) return;
      if (still || e.timeStamp - hold.at > 90) speed = 0;
      hold = null;
    };
    const key = (e: KeyboardEvent) => {
      const by = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15 }[e.key];
      if (!by || light) return;
      e.preventDefault();
      entered = true;
      enter = 0;
      speed = 0;
      angle += by;
      draw();
    };

    art.onload = () => {
      ready = true;
      if (!entered) angle = REST - 360;
      draw();
      if (seen) arrive();
    };
    let seen = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        art.src = light ? STILL : SHEET;
        near.disconnect();
      },
      { rootMargin: "700px" },
    );
    const view = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (seen) arrive();
      },
      { threshold: 0.45 },
    );
    near.observe(el);
    view.observe(el);
    const size = new ResizeObserver(draw);
    size.observe(el);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      view.disconnect();
      size.disconnect();
      theme.disconnect();
      art.onload = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <div className="anime-turn">
      <canvas ref={canvas} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={359} aria-valuenow={REST} className="anime-turn-canvas" />
      <p className="anime-turn-hint" aria-hidden="true">
        <svg viewBox="0 0 28 14" className="h-3 w-6" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 5c5 6.5 17 6.5 22 0M3 5l.3 4.2M3 5l4 1M25 5l-.3 4.2M25 5l-4 1" />
        </svg>
        {hint}
      </p>
    </div>
  );
}
