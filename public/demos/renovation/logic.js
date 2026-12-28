// The sample flat, the cabinet rules, the cutting list and the quote.
// No page code here: the demo page and the tests share this file, so the
// plan, the 3D view, the cutting list and the quote all read the same numbers.
// All sizes in millimetres. Plan x runs right, plan y runs down the page.

export const EXT = 200, INT = 100, CEILING = 2600, DOOR_HEAD = 2100;
export const T = 18, BACK = 9, DRAWER = 15, RUNNER = 500, SHEET = [2440, 1220];
export const MM_PER_FT = 304.8;

export const SPEC = {
  base: { name: 'Base cabinet', plural: 'Base cabinets', prefix: 'B', depth: 560, foot: 600, carcass: 720, plinth: 100, worktop: 30, wmin: 300, wmax: 1200, wdef: 600 },
  wall: { name: 'Wall-hung cabinet', plural: 'Wall-hung cabinets', prefix: 'W', depth: 320, foot: 340, bottom: 1500, wmin: 300, wmax: 1200, wdef: 600, hmin: 500, hmax: 900, hdef: 700 },
  tall: { name: 'Tall cabinet', plural: 'Tall cabinets', prefix: 'T', depth: 560, foot: 580, plinth: 100, wmin: 400, wmax: 1000, wdef: 600, hmin: 1800, hmax: 2400, hdef: 2100 },
};
export const BASE_TOP = SPEC.base.plinth + SPEC.base.carcass + SPEC.base.worktop; // 850

export const FINISHES = [
  { id: 'white', name: 'Chalk white', hex: '#e9e6df' },
  { id: 'oak', name: 'Light oak', hex: '#c9a477', grain: true },
  { id: 'walnut', name: 'Walnut', hex: '#77513a', grain: true },
  { id: 'grey', name: 'Slate grey', hex: '#5e646c' },
  { id: 'sage', name: 'Sage green', hex: '#90a68b' },
];
export const finishById = id => FINISHES.find(f => f.id === id) || FINISHES[0];

// A made-up flat: five rooms off one living and dining room.
export const FLAT = {
  outer: { x0: 0, y0: 0, x1: 9000, y1: 8000 },
  rooms: [
    { id: 'living', name: 'Living and dining', x0: 200, y0: 200, x1: 5900, y1: 4400 },
    { id: 'kitchen', name: 'Kitchen', x0: 6000, y0: 200, x1: 8800, y1: 3000 },
    { id: 'bath', name: 'Bathroom', x0: 6000, y0: 3100, x1: 8800, y1: 4400 },
    { id: 'bed1', name: 'Bedroom 1', x0: 200, y0: 4500, x1: 4400, y1: 7800 },
    { id: 'bed2', name: 'Bedroom 2', x0: 4500, y0: 4500, x1: 8800, y1: 7800 },
  ],
  // dir 'h': in a wall that runs across the page (span a..b is x, band c0..c1 is y).
  // dir 'v': in a wall that runs down the page (span is y, band is x).
  openings: [
    { id: 'door-main', kind: 'door', name: 'main door', dir: 'h', a: 700, b: 1650, c0: 0, c1: 200, swing: 'living', hinge: 'a' },
    { id: 'door-kitchen', kind: 'door', name: 'kitchen door', dir: 'v', a: 1800, b: 2700, c0: 5900, c1: 6000, swing: 'kitchen', hinge: 'b' },
    { id: 'door-bath', kind: 'door', name: 'bathroom door', dir: 'v', a: 3350, b: 4100, c0: 5900, c1: 6000, swing: 'bath', hinge: 'a' },
    { id: 'door-bed1', kind: 'door', name: 'bedroom 1 door', dir: 'h', a: 3300, b: 4200, c0: 4400, c1: 4500, swing: 'bed1', hinge: 'b' },
    { id: 'door-bed2', kind: 'door', name: 'bedroom 2 door', dir: 'h', a: 4700, b: 5600, c0: 4400, c1: 4500, swing: 'bed2', hinge: 'a' },
    { id: 'win-living', kind: 'window', name: 'living room window', dir: 'h', a: 2400, b: 5200, c0: 0, c1: 200, sill: 900, head: 2100 },
    { id: 'win-kitchen', kind: 'window', name: 'kitchen window', dir: 'h', a: 6600, b: 8200, c0: 0, c1: 200, sill: 1050, head: 2100 },
    { id: 'win-bath', kind: 'window', name: 'bathroom window', dir: 'v', a: 3450, b: 4050, c0: 8800, c1: 9000, sill: 1500, head: 2100 },
    { id: 'win-bed1', kind: 'window', name: 'bedroom 1 window', dir: 'h', a: 1000, b: 3400, c0: 7800, c1: 8000, sill: 900, head: 2100 },
    { id: 'win-bed2', kind: 'window', name: 'bedroom 2 window', dir: 'h', a: 5900, b: 8100, c0: 7800, c1: 8000, sill: 900, head: 2100 },
  ],
};
export const DOOR_CLEAR = 600;   // keep this much clear in front of a door on the side it does not swing to
export const WINDOW_CLEAR = 300; // a cabinet this close to a window, at its height, covers it

export const HOMEOWNER = 'Grace Lim';

export const SAMPLE = () => [
  { id: 'B1', room: 'kitchen', wall: 'N', type: 'base', offset: 0, width: 600, front: 'doors', cutout: 'none', finish: 'oak' },
  { id: 'B2', room: 'kitchen', wall: 'N', type: 'base', offset: 600, width: 800, front: 'doors', cutout: 'sink', finish: 'oak' },
  { id: 'B3', room: 'kitchen', wall: 'N', type: 'base', offset: 1400, width: 600, front: 'drawers', cutout: 'none', finish: 'oak' },
  { id: 'B4', room: 'kitchen', wall: 'N', type: 'base', offset: 2000, width: 800, front: 'doors', cutout: 'none', finish: 'oak' },
  { id: 'B5', room: 'kitchen', wall: 'E', type: 'base', offset: 600, width: 900, front: 'doors', cutout: 'hob', finish: 'oak' },
  { id: 'B6', room: 'kitchen', wall: 'E', type: 'base', offset: 1500, width: 600, front: 'drawers', cutout: 'none', finish: 'oak' },
  { id: 'W1', room: 'kitchen', wall: 'N', type: 'wall', offset: 0, width: 600, height: 700, finish: 'white' },
  { id: 'W2', room: 'kitchen', wall: 'N', type: 'wall', offset: 2200, width: 600, height: 700, finish: 'white' },
  { id: 'W3', room: 'kitchen', wall: 'E', type: 'wall', offset: 600, width: 900, height: 700, finish: 'white' },
  { id: 'W4', room: 'kitchen', wall: 'E', type: 'wall', offset: 1500, width: 600, height: 700, finish: 'white' },
  { id: 'T1', room: 'kitchen', wall: 'E', type: 'tall', offset: 2100, width: 600, height: 2100, interior: 'shelves', finish: 'white' },
  { id: 'T2', room: 'bed1', wall: 'W', type: 'tall', offset: 200, width: 1000, height: 2400, interior: 'hanging', finish: 'walnut' },
  { id: 'T3', room: 'bed1', wall: 'W', type: 'tall', offset: 1200, width: 1000, height: 2400, interior: 'hanging', finish: 'walnut' },
  { id: 'T4', room: 'bed1', wall: 'W', type: 'tall', offset: 2200, width: 800, height: 2400, interior: 'shelves', finish: 'walnut' },
];

// ---------- Formatting
export const mm = n => Math.round(n).toLocaleString('en-GB');
export const qtyText = (q, unit) => (unit === 'ft run' ? q.toFixed(1) : String(q));
export const ftRun = len => Math.ceil(Math.round(len / MM_PER_FT * 1000) / 100) / 10; // rounded up to 0.1 ft
export const WALL_NAMES = { N: 'top wall', E: 'right wall', S: 'bottom wall', W: 'left wall' };
export const roomById = id => FLAT.rooms.find(r => r.id === id);

// ---------- Walls of a room. Offsets run from the left end as you face the wall.
export function face(room, wall) {
  const { x0, y0, x1, y1 } = room;
  const f = {
    N: { start: [x0, y0], dir: [1, 0], inward: [0, 1], len: x1 - x0 },
    E: { start: [x1, y0], dir: [0, 1], inward: [-1, 0], len: y1 - y0 },
    S: { start: [x1, y1], dir: [-1, 0], inward: [0, -1], len: x1 - x0 },
    W: { start: [x0, y1], dir: [0, -1], inward: [1, 0], len: y1 - y0 },
  }[wall];
  f.wall = wall;
  f.at = (s, d) => [f.start[0] + f.dir[0] * s + f.inward[0] * d, f.start[1] + f.dir[1] * s + f.inward[1] * d];
  const o = FLAT.outer;
  f.thick = (wall === 'N' && y0 === o.y0 + EXT) || (wall === 'S' && y1 === o.y1 - EXT) || (wall === 'W' && x0 === o.x0 + EXT) || (wall === 'E' && x1 === o.x1 - EXT) ? EXT : INT;
  return f;
}
const rectOf = (f, s0, s1, d0, d1) => {
  const [ax, ay] = f.at(s0, d0), [bx, by] = f.at(s1, d1);
  return { x0: Math.min(ax, bx), x1: Math.max(ax, bx), y0: Math.min(ay, by), y1: Math.max(ay, by) };
};

// The openings in one wall of a room, as offsets along it
export function openingsOn(room, wall) {
  const { x0, y0, x1, y1 } = room, out = [];
  for (const o of FLAT.openings) {
    let s0, s1;
    if (wall === 'N' && o.dir === 'h' && o.c1 === y0 && o.b > x0 && o.a < x1) { s0 = o.a - x0; s1 = o.b - x0; }
    else if (wall === 'S' && o.dir === 'h' && o.c0 === y1 && o.b > x0 && o.a < x1) { s0 = x1 - o.b; s1 = x1 - o.a; }
    else if (wall === 'E' && o.dir === 'v' && o.c0 === x1 && o.b > y0 && o.a < y1) { s0 = o.a - y0; s1 = o.b - y0; }
    else if (wall === 'W' && o.dir === 'v' && o.c1 === x0 && o.b > y0 && o.a < y1) { s0 = y1 - o.b; s1 = y1 - o.a; }
    else continue;
    out.push({ o, s0, s1 });
  }
  return out;
}

// Space that must stay clear in a room: door swings and doorways, and windows at their height
export function clearZones(room) {
  const zones = [];
  for (const wall of ['N', 'E', 'S', 'W']) {
    const f = face(room, wall);
    for (const { o, s0, s1 } of openingsOn(room, wall)) {
      if (o.kind === 'door') {
        const deep = o.swing === room.id ? s1 - s0 : DOOR_CLEAR;
        zones.push({ o, ...rectOf(f, s0, s1, 0, deep), z0: 0, z1: DOOR_HEAD });
      } else zones.push({ o, ...rectOf(f, s0, s1, 0, WINDOW_CLEAR), z0: o.sill, z1: o.head });
    }
  }
  return zones;
}

// ---------- One cabinet
export const footDepth = c => SPEC[c.type].foot;
export function zRange(c) {
  if (c.type === 'base') return [0, BASE_TOP];
  if (c.type === 'wall') return [SPEC.wall.bottom, SPEC.wall.bottom + c.height];
  return [0, c.height];
}
export function cabBox(c) {
  const f = face(roomById(c.room), c.wall), [z0, z1] = zRange(c);
  return { ...rectOf(f, c.offset, c.offset + c.width, 0, footDepth(c)), z0, z1 };
}
const hits = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1 && a.z0 < b.z1 && b.z0 < a.z1;

// Why a cabinet can't go where it is, or null when it can
export function check(cabs, c) {
  const s = SPEC[c.type], room = roomById(c.room), f = face(room, c.wall);
  const bad = (code, msg, extra) => ({ code, msg, ...extra });
  if (!Number.isFinite(c.width) || c.width < s.wmin || c.width > s.wmax)
    return bad('size', `A ${s.name.toLowerCase()} can be ${mm(s.wmin)} to ${mm(s.wmax)} mm wide.`);
  if (s.hmin && (!Number.isFinite(c.height) || c.height < s.hmin || c.height > s.hmax))
    return bad('size', `A ${s.name.toLowerCase()} can be ${mm(s.hmin)} to ${mm(s.hmax)} mm high.`);
  if (!Number.isFinite(c.offset) || c.offset < 0)
    return bad('wall', `${c.id} would run past the corner of the ${WALL_NAMES[c.wall]}.`);
  if (c.offset + c.width > f.len)
    return bad('wall', `${c.id} would run past the end of the ${WALL_NAMES[c.wall]}: the wall is ${mm(f.len)} mm, the cabinet would end at ${mm(c.offset + c.width)} mm.`);
  const box = cabBox(c);
  for (const z of clearZones(room)) if (hits(box, z)) {
    if (z.o.kind === 'door') return bad('door', `${c.id} would block the ${z.o.name}. Keep the door and its swing clear.`, { opening: z.o.id });
    const tip = c.type === 'base' ? '' : ' Only base cabinets fit under it.';
    return bad('window', `${c.id} would cover the ${z.o.name} (sill at ${mm(z.o.sill)} mm).${tip}`, { opening: z.o.id });
  }
  for (const o of cabs) if (o.id !== c.id && o.room === c.room && hits(box, cabBox(o)))
    return bad('cabinet', `${c.id} would overlap ${o.id}.`, { other: o.id });
  return null;
}

// The first place along a wall where a new cabinet fits
export function freeSpot(cabs, c, step = 50) {
  const f = face(roomById(c.room), c.wall);
  for (let s = 0; s + c.width <= f.len; s += step) if (!check(cabs, { ...c, offset: s })) return s;
  const s = f.len - c.width;
  return s >= 0 && !check(cabs, { ...c, offset: s }) ? s : null;
}
export function nextId(cabs, type) {
  const p = SPEC[type].prefix;
  let n = 1;
  while (cabs.some(c => c.id === p + n)) n++;
  return p + n;
}

// ---------- Doors, drawers and hardware rules
export const doorCount = c => (c.type === 'base' && c.front === 'drawers' ? 0 : c.width <= 600 ? 1 : 2);
export const hingesPerDoor = h => (h <= 900 ? 2 : h <= 1600 ? 3 : h <= 2000 ? 4 : 5);
export function carcass(c) {
  const s = SPEC[c.type];
  if (c.type === 'base') return { z0: s.plinth, H: s.carcass, D: s.depth };
  if (c.type === 'wall') return { z0: s.bottom, H: c.height, D: s.depth };
  return { z0: s.plinth, H: c.height - s.plinth, D: s.depth };
}
export function shelfCount(c) {
  if (c.type === 'base') return c.front === 'doors' && c.cutout !== 'sink' ? 1 : 0;
  if (c.type === 'wall') return c.height > 750 ? 2 : 1;
  return c.interior === 'hanging' ? 0 : 4;
}

// Every panel of one cabinet. box = where it sits, in the cabinet's own frame:
// x along the wall from its left end, y out from the wall, z up from the floor.
export function parts(c) {
  const out = [], W = c.width, { z0, H, D } = carcass(c), z1 = z0 + H, inW = W - 2 * T, sideD = D - BACK;
  const front = 'front:' + c.finish;
  const add = (name, L, Wd, t, mat, edges, qty, boxes = []) => out.push({ name, cab: c.id, L, W: Wd, t, mat, edges, qty, boxes });
  add('Back', H, W, BACK, 'back', [0, 0], 1, [[0, 0, z0, W, BACK, H]]);
  add('Side', H, sideD, T, 'carcass', [1, 0], 2, [[0, BACK, z0, T, sideD, H], [W - T, BACK, z0, T, sideD, H]]);
  add('Bottom', inW, sideD, T, 'carcass', [1, 0], 1, [[T, BACK, z0, inW, sideD, T]]);
  if (c.type === 'base') {
    add('Top rail, front', inW, 100, T, 'carcass', [1, 0], 1, [[T, D - 100, z1 - T, inW, 100, T]]);
    add('Top rail, back', inW, 100, T, 'carcass', [0, 0], 1, [[T, BACK, z1 - T, inW, 100, T]]);
  } else add('Top', inW, sideD, T, 'carcass', [1, 0], 1, [[T, BACK, z1 - T, inW, sideD, T]]);
  const shelves = shelfCount(c);
  if (shelves) add('Shelf, adjustable', inW - 2, sideD - (c.type === 'wall' ? 30 : 50), T, 'carcass', [1, 0], shelves);
  if (c.type === 'tall' && c.interior === 'hanging') add('Shelf, fixed', inW, sideD, T, 'carcass', [1, 0], 1, [[T, BACK, z1 - 350, inW, sideD, T]]);
  const n = doorCount(c);
  if (n) {
    const dw = W / n - 3, dh = H - 3;
    add('Door', dh, dw, T, front, [2, 2], n, Array.from({ length: n }, (_, i) => [i * W / n + 1.5, D, z0 + 1.5, dw, T, dh]));
  } else {
    const fh = (H - 9) / 3, bw = W - 62;
    add('Drawer front', W - 3, fh, T, front, [2, 2], 3, [0, 1, 2].map(j => [1.5, D, z0 + 1.5 + j * (fh + 3), W - 3, T, fh]));
    add('Drawer side', RUNNER, 150, DRAWER, 'drawer', [1, 0], 6);
    add('Drawer front and back, inner', bw - 2 * DRAWER, 150, DRAWER, 'drawer', [1, 0], 6);
    add('Drawer bottom', bw, RUNNER, BACK, 'back', [0, 0], 3);
  }
  if (c.type !== 'wall') add('Plinth', W, 100, T, front, [1, 0], 1, [[0, D - 78, 0, W, T, 100]]);
  return out;
}

export function hardware(c) {
  const n = doorCount(c), { H } = carcass(c), drawers = n ? 0 : 3;
  return {
    hinges: n * hingesPerDoor(H - 3),
    handles: n + drawers,
    runners: drawers,
    pins: shelfCount(c) * 4,
    legs: c.type === 'wall' ? 0 : 4,
    hangers: c.type === 'wall' ? 1 : 0,
    rails: c.type === 'tall' && c.interior === 'hanging' ? 1 : 0,
    railLen: c.type === 'tall' && c.interior === 'hanging' ? c.width - 2 * T : 0,
  };
}
export const HARDWARE = [
  { key: 'hinges', name: 'Hinges, soft-close', unit: 'pcs' },
  { key: 'handles', name: 'Handles', unit: 'pcs' },
  { key: 'runners', name: `Drawer runners, ${RUNNER} mm`, unit: 'pairs' },
  { key: 'pins', name: 'Shelf supports', unit: 'pcs' },
  { key: 'legs', name: 'Cabinet legs, adjustable', unit: 'pcs' },
  { key: 'hangers', name: 'Wall cabinet hangers', unit: 'pairs' },
  { key: 'rails', name: 'Hanging rails, cut to length, with brackets', unit: 'pcs' },
];

// ---------- The cutting list for a set of cabinets
const MAT_ORDER = ['carcass', ...FINISHES.map(f => 'front:' + f.id), 'drawer', 'back'];
export function materialName(mat) {
  if (mat === 'carcass') return '18 mm plywood, white';
  if (mat === 'back') return '9 mm plywood, white';
  if (mat === 'drawer') return '15 mm plywood, white';
  return `18 mm plywood, ${finishById(mat.slice(6)).name} laminate`;
}
// Edge banding: L = an edge along the panel's length (the first size), W = along its width
export function edgeText([l, w]) {
  if (l === 2 && w === 2) return 'all 4';
  const p = [];
  if (l) p.push(`${l} × L`);
  if (w) p.push(`${w} × W`);
  return p.length ? p.join(' + ') : 'none';
}
export function cuttingList(cabs) {
  const map = new Map();
  for (const c of cabs) for (const p of parts(c)) {
    const key = [p.mat, p.name, p.L, p.W, p.t, p.edges].join('|');
    if (!map.has(key)) map.set(key, { name: p.name, L: p.L, W: p.W, t: p.t, mat: p.mat, edges: p.edges, qty: 0, cabs: [] });
    const r = map.get(key);
    r.qty += p.qty;
    if (!r.cabs.includes(c.id)) r.cabs.push(c.id);
  }
  const rows = [...map.values()].sort((a, b) => MAT_ORDER.indexOf(a.mat) - MAT_ORDER.indexOf(b.mat) || b.L - a.L || b.W - a.W || a.name.localeCompare(b.name));
  const byCab = (a, b) => a.localeCompare(b, 'en', { numeric: true });
  rows.forEach(r => r.cabs.sort(byCab));
  // Board needed per material, and edge banding per colour
  const boards = [], banding = new Map();
  for (const r of rows) {
    let b = boards.find(x => x.mat === r.mat);
    if (!b) boards.push(b = { mat: r.mat, name: materialName(r.mat), area: 0, pieces: 0 });
    b.area += r.L * r.W * r.qty / 1e6; b.pieces += r.qty;
    const len = (r.edges[0] * r.L + r.edges[1] * r.W) * r.qty;
    if (len) {
      const colour = r.mat.startsWith('front:') ? finishById(r.mat.slice(6)).name : 'White';
      banding.set(colour, (banding.get(colour) || 0) + len);
    }
  }
  const sheet = SHEET[0] * SHEET[1] / 1e6;
  for (const b of boards) b.sheets = Math.ceil(b.area * 1.15 / sheet);
  const hw = {};
  for (const h of HARDWARE) hw[h.key] = 0;
  let railLen = 0;
  for (const c of cabs) { const h = hardware(c); for (const k in hw) hw[k] += h[k]; railLen += h.railLen; }
  return {
    rows,
    pieces: rows.reduce((n, r) => n + r.qty, 0),
    boards,
    banding: [...banding].map(([colour, len]) => ({ colour, metres: Math.ceil(len / 100) / 10 })),
    hardware: HARDWARE.filter(h => hw[h.key]).map(h => ({ ...h, qty: hw[h.key], note: h.key === 'rails' ? `${mm(railLen)} mm in all` : '' })),
  };
}

// ---------- Worktop pieces: base cabinets that touch along one wall share one piece
export function worktopRuns(cabs, room) {
  const runs = [];
  for (const wall of ['N', 'E', 'S', 'W']) {
    const list = cabs.filter(c => c.room === room && c.wall === wall && c.type === 'base').sort((a, b) => a.offset - b.offset);
    let cur = null;
    for (const c of list) {
      if (cur && c.offset === cur.end) { cur.end += c.width; cur.ids.push(c.id); }
      else runs.push(cur = { wall, start: c.offset, end: c.offset + c.width, ids: [c.id] });
    }
  }
  return runs.map(r => ({ ...r, len: r.end - r.start }));
}

// ---------- The quote: quantities and units only. The firm's own rates fill in the prices.
const listNames = ids => {
  const names = [...new Set(ids)].map(id => finishById(id).name);
  return names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
};
export function quote(cabs) {
  const sections = [];
  for (const room of FLAT.rooms) {
    const here = cabs.filter(c => c.room === room.id);
    if (!here.length) continue;
    const lines = [];
    const run = (key, list, item) => {
      if (!list.length) return;
      const len = list.reduce((n, c) => n + c.width, 0);
      lines.push({ key: `${room.id}:${key}`, item, detail: `${list.length} ${list.length > 1 ? 'cabinets' : 'cabinet'}, ${mm(len)} mm long, ${listNames(list.map(c => c.finish))} laminate`, qty: ftRun(len), unit: 'ft run' });
    };
    run('base', here.filter(c => c.type === 'base'), 'Base cabinets, 18 mm plywood');
    run('wall', here.filter(c => c.type === 'wall'), 'Wall-hung cabinets, 18 mm plywood');
    const talls = here.filter(c => c.type === 'tall'), hanging = talls.filter(c => c.interior === 'hanging').length;
    const inside = !talls.length ? '' : hanging === talls.length ? 'hanging rails' : hanging ? `${hanging} with hanging rail, ${talls.length - hanging} with shelves` : 'shelves';
    run('tall', talls, room.id.startsWith('bed') ? `Wardrobe, full height, swing doors, ${inside}` : `Tall cabinets, full height, ${inside}`);
    const tops = worktopRuns(cabs, room.id);
    if (tops.length) {
      const len = tops.reduce((n, r) => n + r.len, 0);
      lines.push({ key: `${room.id}:worktop`, item: `Worktop, 600 mm deep, ${SPEC.base.worktop} mm thick, material as agreed`, detail: `${tops.length} ${tops.length > 1 ? 'pieces' : 'piece'}, ${mm(len)} mm long`, qty: ftRun(len), unit: 'ft run' });
    }
    for (const [cut, name] of [['sink', 'sink'], ['hob', 'hob']]) {
      const n = here.filter(c => c.type === 'base' && c.cutout === cut).length;
      if (n) lines.push({ key: `${room.id}:cut-${cut}`, item: `Worktop cut-out for ${name}`, detail: '', qty: n, unit: n > 1 ? 'nos' : 'no.' });
    }
    sections.push({ title: room.name, lines });
  }
  if (cabs.length) {
    const cl = cuttingList(cabs);
    sections.push({ title: 'Hardware', lines: cl.hardware.map(h => ({ key: 'hw:' + h.key, item: h.name, detail: h.note, qty: h.qty, unit: h.unit })) });
    sections.push({ title: 'Site work', lines: [{ key: 'site:install', item: 'Delivery and installation of the cabinets above', detail: '', qty: 1, unit: 'lot' }] });
  }
  return sections;
}

// What changes in the quote between two versions
export function quoteDiff(before, after) {
  const flat = q => new Map(q.flatMap(s => s.lines.map(l => [l.key, { ...l, section: s.title }])));
  const a = flat(quote(before)), b = flat(quote(after)), out = [];
  for (const key of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(key), y = b.get(key);
    if (x && y && x.qty === y.qty) continue;
    const l = y || x;
    out.push({ key, section: l.section, item: l.item, before: x ? x.qty : 0, after: y ? y.qty : 0, unit: l.unit });
  }
  return out;
}

// ---------- The plan as a DXF drawing (AutoCAD R12 text format, millimetres)
export function dxf(cabs, title = 'Sample flat') {
  const out = [], H = FLAT.outer.y1;
  const g = (code, v) => out.push(String(code), typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : v);
  const line = (layer, x1, y1, x2, y2) => { g(0, 'LINE'); g(8, layer); g(10, x1); g(20, H - y1); g(30, 0); g(11, x2); g(21, H - y2); g(31, 0); };
  const text = (layer, s, x, y, h, rot = 0) => { g(0, 'TEXT'); g(8, layer); g(10, x); g(20, H - y); g(30, 0); g(40, h); g(1, s); if (rot) g(50, rot); g(72, 1); g(11, x); g(21, H - y); g(31, 0); g(73, 2); };
  const arc = (layer, cx, cy, r, a0, a1) => { g(0, 'ARC'); g(8, layer); g(10, cx); g(20, H - cy); g(30, 0); g(40, r); g(50, a0); g(51, a1); };
  const LAYERS = [['A-WALL', 7, 'CONTINUOUS'], ['A-DOOR', 1, 'CONTINUOUS'], ['A-GLAZ', 5, 'CONTINUOUS'], ['A-CAB-BASE', 3, 'CONTINUOUS'], ['A-CAB-TALL', 6, 'CONTINUOUS'], ['A-CAB-WALL', 4, 'DASHED'], ['A-ANNO-TEXT', 7, 'CONTINUOUS'], ['A-ANNO-DIMS', 2, 'CONTINUOUS']];
  g(0, 'SECTION'); g(2, 'HEADER'); g(9, '$ACADVER'); g(1, 'AC1009'); g(9, '$INSUNITS'); g(70, 4); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'TABLES');
  g(0, 'TABLE'); g(2, 'LTYPE'); g(70, 2);
  g(0, 'LTYPE'); g(2, 'CONTINUOUS'); g(70, 0); g(3, 'Solid line'); g(72, 65); g(73, 0); g(40, 0);
  g(0, 'LTYPE'); g(2, 'DASHED'); g(70, 0); g(3, 'Dashed __ __ __'); g(72, 65); g(73, 2); g(40, 150); g(49, 100); g(49, -50);
  g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'LAYER'); g(70, LAYERS.length);
  for (const [name, color, lt] of LAYERS) { g(0, 'LAYER'); g(2, name); g(70, 0); g(62, color); g(6, lt); }
  g(0, 'ENDTAB'); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'ENTITIES');
  // Wall faces: each room's outline and the outside, broken at openings
  const brokenEdge = (horiz, fixed, from, to, gaps) => {
    let p = from;
    for (const [a, b] of gaps.filter(([a, b]) => b > from && a < to).sort((u, v) => u[0] - v[0])) {
      if (a > p) horiz ? line('A-WALL', p, fixed, a, fixed) : line('A-WALL', fixed, p, fixed, a);
      p = Math.max(p, b);
    }
    if (to > p) horiz ? line('A-WALL', p, fixed, to, fixed) : line('A-WALL', fixed, p, fixed, to);
  };
  const gapsAt = (dir, c) => FLAT.openings.filter(o => o.dir === dir && (o.c0 === c || o.c1 === c)).map(o => [o.a, o.b]);
  const o = FLAT.outer;
  brokenEdge(true, o.y0, o.x0, o.x1, gapsAt('h', o.y0)); brokenEdge(true, o.y1, o.x0, o.x1, gapsAt('h', o.y1));
  brokenEdge(false, o.x0, o.y0, o.y1, gapsAt('v', o.x0)); brokenEdge(false, o.x1, o.y0, o.y1, gapsAt('v', o.x1));
  for (const r of FLAT.rooms) {
    brokenEdge(true, r.y0, r.x0, r.x1, gapsAt('h', r.y0)); brokenEdge(true, r.y1, r.x0, r.x1, gapsAt('h', r.y1));
    brokenEdge(false, r.x0, r.y0, r.y1, gapsAt('v', r.x0)); brokenEdge(false, r.x1, r.y0, r.y1, gapsAt('v', r.x1));
    text('A-ANNO-TEXT', r.name, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2 - 120, 150);
    text('A-ANNO-TEXT', `${mm(r.x1 - r.x0)} x ${mm(r.y1 - r.y0)}`, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2 + 120, 110);
  }
  for (const op of FLAT.openings) {
    const P = (s, c) => (op.dir === 'h' ? [s, c] : [c, s]);
    for (const s of [op.a, op.b]) line('A-WALL', ...P(s, op.c0), ...P(s, op.c1));
    if (op.kind === 'window') {
      const t = op.c1 - op.c0;
      for (const k of [1 / 3, 2 / 3]) line('A-GLAZ', ...P(op.a, op.c0 + t * k), ...P(op.b, op.c0 + t * k));
    } else {
      const room = roomById(op.swing), w = op.b - op.a;
      // The leaf stands open into the room it swings to, at its hinge end
      const into = op.dir === 'h' ? (room.y0 >= op.c1 ? 1 : -1) : (room.x0 >= op.c1 ? 1 : -1);
      const c = into > 0 ? op.c1 : op.c0, hs = op.hinge === 'a' ? op.a : op.b, ls = op.hinge === 'a' ? op.b : op.a;
      const [hx, hy] = P(hs, c), [ex, ey] = P(hs, c + into * w), [cx, cy] = P(ls, c);
      line('A-DOOR', hx, hy, ex, ey);
      const ang = (x, y) => (Math.atan2(-(y - hy), x - hx) * 180 / Math.PI + 360) % 360;
      let a0 = ang(ex, ey), a1 = ang(cx, cy);
      if ((a1 - a0 + 360) % 360 > 180) [a0, a1] = [a1, a0];
      arc('A-DOOR', hx, hy, w, a0, a1);
    }
  }
  for (const c of cabs) {
    const b = cabBox(c), layer = c.type === 'base' ? 'A-CAB-BASE' : c.type === 'tall' ? 'A-CAB-TALL' : 'A-CAB-WALL';
    line(layer, b.x0, b.y0, b.x1, b.y0); line(layer, b.x1, b.y0, b.x1, b.y1); line(layer, b.x1, b.y1, b.x0, b.y1); line(layer, b.x0, b.y1, b.x0, b.y0);
    if (c.type === 'tall') { line(layer, b.x0, b.y0, b.x1, b.y1); line(layer, b.x1, b.y0, b.x0, b.y1); }
    const vert = c.wall === 'E' || c.wall === 'W';
    const d = c.type === 'wall' ? 0.25 : c.type === 'base' ? 0.72 : 0.5, f = face(roomById(c.room), c.wall), [tx, ty] = f.at(c.offset + c.width / 2, footDepth(c) * d);
    text('A-ANNO-TEXT', `${c.id} ${c.width}`, tx, ty, 70, vert ? 90 : 0);
  }
  // Overall sizes
  const dimH = (x0, x1, y) => { line('A-ANNO-DIMS', x0, y, x1, y); for (const x of [x0, x1]) line('A-ANNO-DIMS', x, y - 120, x, y + 120); text('A-ANNO-DIMS', mm(x1 - x0), (x0 + x1) / 2, y - 160, 140); };
  const dimV = (y0, y1, x) => { line('A-ANNO-DIMS', x, y0, x, y1); for (const y of [y0, y1]) line('A-ANNO-DIMS', x - 120, y, x + 120, y); text('A-ANNO-DIMS', mm(y1 - y0), x - 160, (y0 + y1) / 2, 140, 90); };
  dimH(o.x0, o.x1, o.y0 - 600); dimV(o.y0, o.y1, o.x0 - 600);
  text('A-ANNO-TEXT', `${title} - sample data, not a real address - millimetres`, (o.x0 + o.x1) / 2, o.y1 + 700, 160);
  g(0, 'ENDSEC'); g(0, 'EOF');
  return out.join('\r\n') + '\r\n';
}
