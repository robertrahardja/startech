import { clamp, lerp, smoothstep } from "./kit";

/**
 * Where the camera is, and how far the plates stand apart, at each of the
 * seven steps down the home page:
 *
 *   0 the logo   1 the stack   2-5 one plate each   6 closed again
 *
 * Between steps everything is a blend of the two, so the scene follows the
 * scroll exactly and never plays on its own.
 */
interface Step {
  /** Height of the picture in scene units: smaller is closer. */
  height: number;
  /** Camera angle above the ground, and around it. */
  pitch: number;
  yaw: number;
  /** Height the camera looks at (steps that follow no plate). */
  lookAt?: number;
  /** The plate being shown, 0 to 3. */
  plate?: number;
  /** Plates present, their models standing, their spacing: 0 to 1. */
  plates: number;
  models: number;
  spread: number;
  /** The least width that must fit, in scene units, on a computer. */
  width?: number;
  /** The centre of the picture down the screen, 0 to 1. */
  down: number;
}

const STEPS: Step[] = [
  { height: 5.7, pitch: 0, yaw: 0, lookAt: 0, plates: 0, models: 0, spread: 0, down: 0.5 },
  { height: 11.6, pitch: 0.44, yaw: 0.62, lookAt: -3.05, plates: 1, models: 1, spread: 1, width: 5.1, down: 0.5 },
  { height: 4, pitch: 0.6, yaw: 0.5, plate: 0, plates: 1, models: 1, spread: 1, width: 5.15, down: 0.55 },
  { height: 4, pitch: 0.68, yaw: -0.42, plate: 1, plates: 1, models: 1, spread: 1, width: 5.05, down: 0.55 },
  { height: 4, pitch: 0.72, yaw: 0.62, plate: 2, plates: 1, models: 1, spread: 1, width: 5.3, down: 0.56 },
  { height: 4, pitch: 0.3, yaw: -0.36, plate: 3, plates: 1, models: 1, spread: 1, width: 5.05, down: 0.62 },
  { height: 4, pitch: 0.3, yaw: 0.6, lookAt: -0.72, plates: 1, models: 0, spread: 0.16, width: 5.6, down: 0.5 },
];
export const LAST = STEPS.length - 1;

/** The same, on a phone: the picture sits above the words. */
const PHONE_WIDTH = [4.3, 7.4, 5.5, 5.5, 5.5, 5.5, 6.2];
const PHONE_DOWN = [0.29, 0.285, 0.29, 0.29, 0.29, 0.33, 0.265];
const PHONE_LEAST = [0, 16.4, 0, 0, 0, 0, 0];

/** Plate `k` closed up and spread out. */
const closed = (k: number) => -(1.38 + 0.17 * k);
const spreadOut = (k: number) => -(2.05 + 1.62 * k);
/** How far the plates above and below step aside for the one shown. */
const ASIDE = 2.8;
/** The one below, on a phone: out of sight, as the words are there. */
const PHONE_ASIDE = 11;

export interface View {
  height: number;
  pitch: number;
  yaw: number;
  lookAt: number;
  plates: number;
  models: number;
  spread: number;
  across: number;
  down: number;
  /** The logo's place. */
  logoX: number;
  logoY: number;
  /** Per plate: its height, and how much it is the one being shown. */
  plateY: number[];
  focus: number[];
}

function at(index: number, aspect: number, phone: boolean): View {
  const s = STEPS[index];
  const plateY = [0, 1, 2, 3].map((k) => {
    const aside = s.plate === undefined ? 0 : k < s.plate ? ASIDE : k > s.plate ? -(phone ? PHONE_ASIDE : ASIDE) : 0;
    return lerp(closed(k), spreadOut(k), s.spread) + aside;
  });
  // The cinema is tall, so its picture is centred higher.
  const lookAt = s.plate === undefined ? s.lookAt ?? 0 : plateY[s.plate] + (s.plate === 3 ? 0.72 : 0.28);
  let height = s.height;
  let logoX = 0;
  if (phone) {
    height = Math.max(PHONE_WIDTH[index] / aspect, PHONE_LEAST[index]);
  } else if (s.width) {
    // Its half of the screen; the words have the other.
    height = Math.max(s.height, s.width / (aspect * 0.5));
  } else {
    height = Math.max(s.height, 3.7 / (aspect * 0.42));
    logoX = -height * aspect * 0.255;
  }
  return {
    height,
    pitch: s.pitch,
    yaw: s.yaw,
    lookAt,
    plates: s.plates,
    models: s.models,
    spread: s.spread,
    across: phone || index === 0 ? 0.5 : 0.285,
    down: phone ? PHONE_DOWN[index] : s.down,
    logoX,
    logoY: s.plate !== undefined ? ASIDE : s.spread === 1 ? 0.28 : 0,
    plateY,
    focus: [0, 1, 2, 3].map((k) => (s.plate === k ? 1 : 0)),
  };
}

/** The view at any point along the way, e.g. 2.4. */
export function viewAt(position: number, aspect: number, phone: boolean): View {
  const i = Math.min(LAST - 1, Math.floor(position));
  const t = position - i;
  const a = at(i, aspect, phone);
  const b = at(i + 1, aspect, phone);
  const blend = <K extends keyof View>(key: K): View[K] => {
    const from = a[key];
    const to = b[key];
    return (Array.isArray(from) && Array.isArray(to)
      ? from.map((v, k) => lerp(v, to[k], t))
      : lerp(from as number, to as number, t)) as View[K];
  };
  return Object.fromEntries((Object.keys(a) as (keyof View)[]).map((key) => [key, blend(key)])) as unknown as View;
}

/** How far down the page the reader is, in steps: each step holds still in
 *  its middle and moves to the next around the edge between them. */
export function positionOf(steps: HTMLElement[]): number {
  const middle = window.innerHeight / 2;
  let s = 0;
  steps.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    if (middle >= r.top) s = i + clamp((middle - r.top) / r.height, 0, 1) - 0.5;
  });
  s = clamp(s, 0, LAST);
  const i = Math.floor(s);
  return i + smoothstep(s - i, 0.16, 0.84);
}
