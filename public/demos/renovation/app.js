// Renovation demo: plan, 3D view, cutting list, quote and signed change log.
// Every view reads the same cabinet list (S.cabs) through logic.js.
import * as L from './logic.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clone = x => JSON.parse(JSON.stringify(x));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const longDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const stamp = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const roomName = id => L.roomById(id).name;
const POSTER = new URLSearchParams(location.search).has('poster');

// ---------- State
const S = {
  cabs: L.SAMPLE(), sel: POSTER ? null : 'B2', room: 'kitchen', view: null, zoom: 'flat', tab: 'p-cab',
  ghost: null, conflict: null,
  flow: { v1: null, rounds: [] },   // rounds: { n, base, changes, approval, cabs }
};
const byId = id => S.cabs.find(c => c.id === id);
const round = () => S.flow.rounds.at(-1);
const locked = () => !!round()?.approval;

// ---------- Messages
function say(text, kind = 'bad') {
  $('msgText').innerHTML = (kind === 'bad' ? '<b>Not possible.</b> ' : '') + esc(text);
  $('msg').className = kind === 'bad' ? '' : 'info';
  $('msg').hidden = false;
}
function clearMsg() { $('msg').hidden = true; S.ghost = S.conflict = null; }
$('msgClose').onclick = () => { clearMsg(); update(); };

// ---------- Changes and the log
const FIELD = { width: 'width', offset: 'position', height: 'height', front: 'front', cutout: 'worktop cut-out', interior: 'inside', finish: 'finish' };
function fmt(field, v) {
  if (field === 'width' || field === 'height') return `${L.mm(v)} mm`;
  if (field === 'offset') return `${L.mm(v)} mm from left corner`;
  if (field === 'front') return v === 'drawers' ? '3 drawers' : 'Doors';
  if (field === 'cutout') return { none: 'None', sink: 'Sink', hob: 'Hob' }[v];
  if (field === 'interior') return v === 'hanging' ? 'Hanging rail' : 'Shelves';
  if (field === 'finish') return L.finishById(v).name;
  return String(v);
}
const describe = c => `${L.SPEC[c.type].name}, ${L.mm(c.width)} mm wide, ${roomName(c.room).toLowerCase()} ${L.WALL_NAMES[c.wall]}, ${L.mm(c.offset)} mm from left corner`;
function record(id, field, before, after) {
  const r = round();
  if (!r || r.approval) return;            // before version 1 is sent nothing is logged
  const last = r.changes.at(-1);
  if (FIELD[field] && last && last.id === id && last.field === field) {
    last.after = after; last.at = Date.now();
    if (last.before === last.after) r.changes.pop();
  } else r.changes.push({ id, field, before, after, at: Date.now() });
}
function changeText(ch) {
  if (ch.field === 'add') return { what: `Added ${ch.id}`, before: 'none', after: ch.after };
  if (ch.field === 'remove') return { what: `Removed ${ch.id}`, before: ch.before, after: 'none' };
  return { what: `${ch.id} ${FIELD[ch.field]}`, before: fmt(ch.field, ch.before), after: fmt(ch.field, ch.after) };
}
function guard() {
  if (!locked()) return true;
  const n = round().n;
  say(`Version ${n} is approved and locked. Press "Start version ${n + 1}" in Changes to make more changes.`, 'info');
  return false;
}

// ---------- Editing. Every change is checked against walls, doors, windows and other cabinets.
function edit(id, patch) {
  if (!guard()) return false;
  const c = byId(id), next = { ...c, ...patch };
  const err = L.check(S.cabs, next);
  if (err) { S.ghost = next; S.conflict = err; say(err.msg); update(); return false; }
  for (const k in patch) if (c[k] !== patch[k]) record(id, k, c[k], patch[k]);
  Object.assign(c, patch);
  clearMsg(); update();
  return true;
}
function addCabinet(room, wall, type, width) {
  if (!guard()) return;
  const s = L.SPEC[type], bed = room.startsWith('bed');
  const c = { id: L.nextId(S.cabs, type), room, wall, type, offset: 0, width, finish: S.cabs.filter(x => x.room === room).at(-1)?.finish || 'white' };
  if (type === 'base') Object.assign(c, { front: 'doors', cutout: 'none' });
  if (type === 'wall') c.height = s.hdef;
  if (type === 'tall') Object.assign(c, { height: bed ? 2400 : s.hdef, interior: bed ? 'hanging' : 'shelves' });
  if (!(width >= s.wmin && width <= s.wmax)) { say(`A ${s.name.toLowerCase()} can be ${L.mm(s.wmin)} to ${L.mm(s.wmax)} mm wide.`); return; }
  const spot = L.freeSpot(S.cabs, c);
  if (spot === null) { say(`There is no free space on the ${L.WALL_NAMES[wall]} of the ${roomName(room).toLowerCase()} for a ${L.mm(width)} mm ${s.name.toLowerCase()}.`); update(); return; }
  c.offset = spot;
  S.cabs.push(c);
  record(c.id, 'add', null, describe(c));
  clearMsg();
  S.sel = c.id;
  update();
  say(`${c.id} added at ${L.mm(spot)} mm from the left corner, the first place where it fits.`, 'info');
}
function removeCabinet(id) {
  if (!guard()) return;
  const c = byId(id);
  record(id, 'remove', describe(c), null);
  S.cabs = S.cabs.filter(x => x.id !== id);
  S.sel = null; clearMsg(); update();
}
function select(id) {
  S.sel = id;
  if (id) S.room = byId(id).room;
  if (S.conflict && S.ghost?.id !== id) clearMsg();
  update();
}
function setRoom(room) {
  if (S.room === room) return;
  S.room = room;
  if (S.sel && byId(S.sel).room !== room) S.sel = null;
  update();
  three?.frame();
}

// ---------- Versions
function sendV1() {
  S.flow.v1 = { at: Date.now(), cabs: clone(S.cabs) };
  S.flow.rounds.push({ n: 2, base: clone(S.cabs), changes: [], approval: null });
  update();
  say(`Version 1 sent to ${L.HOMEOWNER}. From now on every change is logged for version 2.`, 'info');
}
function approve(approval) {
  const r = round();
  r.approval = { ...approval, at: Date.now() };
  r.cabs = clone(S.cabs);
  update();
  say(`Version ${r.n} approved by ${approval.name} and locked.`, 'info');
}
function nextRound() {
  const r = round();
  S.flow.rounds.push({ n: r.n + 1, base: clone(S.cabs), changes: [], approval: null });
  clearMsg(); update();
}
let restartArmed = 0;
function restart(btn) {
  if (Date.now() - restartArmed > 4000) { restartArmed = Date.now(); btn.textContent = 'Press again to start over'; return; }
  restartArmed = 0;
  Object.assign(S, { cabs: L.SAMPLE(), sel: 'B2', room: 'kitchen', ghost: null, conflict: null, flow: { v1: null, rounds: [] } });
  clearMsg(); update(); three?.frame();
}

// ---------- Plan drawing (SVG, millimetres)
const measure = (() => {
  const cx = document.createElement('canvas').getContext('2d');
  return (text, px, weight = 400) => { cx.font = `${weight} ${px}px Inter, ui-sans-serif, system-ui, sans-serif`; return cx.measureText(text).width; };
})();
function planSVG({ zoom, room, pxW, pxH, sel = null, ghost = null, conflict = null, print = false, cabs = S.cabs }) {
  const o = L.FLAT.outer, focus = L.roomById(room), shown = cabs.filter(c => zoom === 'flat' || c.room === room);
  // Rows of dimension lines outside each wall of the room: floor cabinets, wall-hung cabinets, the wall
  const rowsOf = wall => {
    const here = shown.filter(c => c.wall === wall);
    const rows = [here.filter(c => c.type !== 'wall'), here.filter(c => c.type === 'wall')].filter(r => r.length);
    return { rows, total: rows.length + (rows.length || wall === 'N' || wall === 'W' ? 1 : 0) };
  };
  // Fit the drawing to the pane, with margins in screen pixels for the dimension text
  let box, m;
  if (zoom === 'room') {
    const t = w => L.face(focus, w).thick, mg = w => { const n = rowsOf(w).total; return n ? 26 + n * 24 : 12; };
    box = { x0: focus.x0 - t('W'), y0: focus.y0 - t('N'), x1: focus.x1 + t('E'), y1: focus.y1 + t('S') };
    m = [mg('W'), mg('N'), mg('E'), mg('S')];
  } else { box = o; m = [52, 52, 12, 12]; }
  const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
  const k = Math.max(Math.min((pxW - m[0] - m[2]) / bw, (pxH - m[1] - m[3]) / bh), 1e-4);   // screen pixels per millimetre
  const vb = [box.x0 - m[0] / k - (pxW / k - bw - (m[0] + m[2]) / k) / 2, box.y0 - m[1] / k - (pxH / k - bh - (m[1] + m[3]) / k) / 2, pxW / k, pxH / k];
  const px = n => n / k, f2 = n => Math.round(n * 10) / 10;
  const boxes = [];
  let out = '';
  const free = b => b.x0 >= vb[0] + px(2) && b.x1 <= vb[0] + vb[2] - px(2) && b.y0 >= vb[1] + px(2) && b.y1 <= vb[1] + vb[3] - px(2)
    && !boxes.some(q => b.x0 < q.x1 && q.x0 < b.x1 && b.y0 < q.y1 && q.y0 < b.y1);
  // A label is drawn only where it fits and touches no other label
  function text(s, x, y, size, cls, { rot = 0, weight = 400, fitW = Infinity, fitH = Infinity, extra = '' } = {}) {
    const tw = (measure(s, size, weight) + 2) / k, th = px(size * 1.2);
    const [bw, bh] = rot ? [th, tw] : [tw, th];
    if (bw > fitW || bh > fitH) return false;
    const b = { x0: x - bw / 2 - px(3), x1: x + bw / 2 + px(3), y0: y - bh / 2 - px(2), y1: y + bh / 2 + px(2) };
    if (!free(b)) return false;
    boxes.push(b);
    out += `<text class="${cls}" x="${f2(x)}" y="${f2(y)}" font-size="${f2(px(size))}" text-anchor="middle" dominant-baseline="central"${rot ? ` transform="rotate(${rot} ${f2(x)} ${f2(y)})"` : ''}${extra}>${esc(s)}</text>`;
    return true;
  }
  const rect = (b, cls, extra = '') => `<rect class="${cls}" x="${f2(b.x0)}" y="${f2(b.y0)}" width="${f2(b.x1 - b.x0)}" height="${f2(b.y1 - b.y0)}"${extra}/>`;
  const line = (x1, y1, x2, y2, cls, extra = '') => `<line class="${cls}" x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"${extra}/>`;
  const sw = n => ` stroke-width="${f2(px(n))}"`, dash = ` stroke-dasharray="${f2(px(5))} ${f2(px(3.5))}"`;

  // Walls: the whole flat in wall colour, rooms cut out of it, then openings
  out += rect(o, 'p-wall');
  for (const r of L.FLAT.rooms) {
    const dim = zoom === 'room' && r.id !== room;
    out += rect(r, `p-floor${dim ? ' away' : ''}${!print && r.id === room && zoom === 'flat' ? ' on' : ''}`, ` data-room="${r.id}"`);
  }
  for (const op of L.FLAT.openings) {
    const b = op.dir === 'h' ? { x0: op.a, x1: op.b, y0: op.c0, y1: op.c1 } : { x0: op.c0, x1: op.c1, y0: op.a, y1: op.b };
    if (op.kind === 'window') {
      out += rect(b, 'p-glass', sw(1));
      const m = (op.c0 + op.c1) / 2;
      out += op.dir === 'h' ? line(op.a, m, op.b, m, 'p-glass', sw(1)) : line(m, op.a, m, op.b, 'p-glass', sw(1));
    } else {
      out += rect(b, 'p-gap');
      if (zoom === 'room' && !L.openingsOn(focus, 'N').concat(L.openingsOn(focus, 'E'), L.openingsOn(focus, 'S'), L.openingsOn(focus, 'W')).some(x => x.o === op)) continue;
      const r = L.roomById(op.swing), w = op.b - op.a;
      const into = op.dir === 'h' ? (r.y0 >= op.c1 ? 1 : -1) : (r.x0 >= op.c1 ? 1 : -1);
      const c = into > 0 ? op.c1 : op.c0, hs = op.hinge === 'a' ? op.a : op.b, ls = op.hinge === 'a' ? op.b : op.a;
      const P = (s, q) => (op.dir === 'h' ? [s, q] : [q, s]);
      const [hx, hy] = P(hs, c), [ex, ey] = P(hs, c + into * w), [lx, ly] = P(ls, c);
      const cross = (ex - hx) * (ly - hy) - (ey - hy) * (lx - hx);
      const hl = conflict?.opening === op.id;
      out += line(hx, hy, ex, ey, 'p-leaf', sw(hl ? 2.5 : 1.5));
      out += `<path class="p-swing" d="M${f2(ex)} ${f2(ey)}A${w} ${w} 0 0 ${cross > 0 ? 1 : 0} ${f2(lx)} ${f2(ly)}"${sw(1)} stroke-dasharray="${f2(px(3))} ${f2(px(3))}"/>`;
    }
  }
  // The clear space a blocked move ran into
  if (conflict?.opening && ghost) {
    const z = L.clearZones(L.roomById(ghost.room)).find(z => z.o.id === conflict.opening);
    if (z) out += rect(z, 'p-zone', sw(1.5));
  }
  // Cabinets: floor-standing first, wall-hung on top (dashed, as drawn on plans)
  const order = [...shown.filter(c => c.type !== 'wall'), ...shown.filter(c => c.type === 'wall')];
  for (const c of order) {
    const b = L.cabBox(c), fin = L.finishById(c.finish);
    const tag = print ? '' : ` data-cab="${c.id}" tabindex="0" role="button" aria-label="${c.id}, ${L.SPEC[c.type].name.toLowerCase()}, ${c.width} mm wide"`;
    out += `<g${tag}>${rect(b, `p-cab ${c.type}`, ` fill="${fin.hex}"${sw(1)}${c.type === 'wall' ? dash : ''}`)}`;
    if (c.type === 'tall') out += line(b.x0, b.y0, b.x1, b.y1, 'p-x', sw(0.8)) + line(b.x1, b.y0, b.x0, b.y1, 'p-x', sw(0.8));
    out += '</g>';
  }
  if (conflict?.other && ghost) { const oc = byId(conflict.other); if (oc) out += rect(L.cabBox(oc), 'p-ghost', sw(2)); }
  if (ghost) out += rect(L.cabBox(ghost), 'p-ghost', sw(2));
  const sc = sel && byId(sel);
  if (sc && (zoom === 'flat' || sc.room === room)) out += rect(L.cabBox(sc), 'p-cab sel', ` fill="none"${sw(3)} pointer-events="none"`);

  // Dimension line: ticks at each end, text outside the line
  const dimLine = (f, s0, s1, d, txt) => {
    const [ax, ay] = f.at(s0, -d), [bx, by] = f.at(s1, -d), t = px(5);
    let g = line(ax, ay, bx, by, 'p-dim', sw(1));
    for (const [x, y] of [[ax, ay], [bx, by]]) {
      const [ox, oy] = [f.inward[0], f.inward[1]];
      g += line(x - ox * t - f.dir[0] * t, y - oy * t - f.dir[1] * t, x + ox * t + f.dir[0] * t, y + oy * t + f.dir[1] * t, 'p-dim', sw(1.2));
    }
    out += g;
    if (txt) {
      const [tx, ty] = f.at((s0 + s1) / 2, -d - px(9)), vert = f.wall === 'E' || f.wall === 'W';
      return text(txt, tx, ty, 11, 'p-dimt', { rot: vert ? -90 : 0, fitW: vert ? Infinity : Math.abs(s1 - s0) - px(4), fitH: vert ? Math.abs(s1 - s0) - px(4) : Infinity, extra: ` paint-order="stroke" stroke="var(--bg)" stroke-width="${f2(px(3))}" stroke-linejoin="round"` });
    }
    return true;
  };
  const extLine = (f, s, d0, d1) => { const [ax, ay] = f.at(s, -d0), [bx, by] = f.at(s, -d1); out += line(ax, ay, bx, by, 'p-dim', sw(0.8) + ' opacity=".7"'); };

  if (zoom === 'flat') {
    const top = L.face({ x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 }, 'N'), left = L.face({ x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 }, 'W');
    dimLine(top, 0, top.len, px(26), L.mm(top.len)); extLine(top, 0, px(4), px(32)); extLine(top, top.len, px(4), px(32));
    dimLine(left, 0, left.len, px(26), L.mm(left.len)); extLine(left, 0, px(4), px(32)); extLine(left, left.len, px(4), px(32));
  } else {
    // Chains outside each wall of the room: floor cabinets, wall-hung cabinets, then the wall itself
    for (const wall of ['N', 'E', 'S', 'W']) {
      const f = L.face(focus, wall), { rows } = rowsOf(wall);
      let d = f.thick + px(22);
      for (const list of rows) {
        const cuts = [0, f.len];
        for (const c of list) cuts.push(c.offset, c.offset + c.width);
        const pts = [...new Set(cuts)].sort((a, b) => a - b);
        out += (() => { const [ax, ay] = f.at(0, -d), [bx, by] = f.at(f.len, -d); return line(ax, ay, bx, by, 'p-dim', sw(1)); })();
        for (const s of pts) extLine(f, s, f.thick + px(3), d + px(5));
        // cabinets first, then gaps, so cabinet sizes win any tight spot
        const segs = pts.slice(1).map((s, i) => ({ s0: pts[i], s1: s, cab: list.some(c => c.offset === pts[i] && c.offset + c.width === s) }));
        for (const seg of [...segs.filter(x => x.cab), ...segs.filter(x => !x.cab)]) dimLine(f, seg.s0, seg.s1, d, L.mm(seg.s1 - seg.s0));
        d += px(24);
      }
      if (rows.length || wall === 'N' || wall === 'W') {
        dimLine(f, 0, f.len, d, L.mm(f.len)); extLine(f, 0, f.thick + px(3), d + px(5)); extLine(f, f.len, f.thick + px(3), d + px(5));
      }
    }
  }
  // Room names and sizes
  for (const r of L.FLAT.rooms) {
    if (zoom === 'room' && r.id !== room) continue;
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, w = r.x1 - r.x0 - px(8);
    if (zoom === 'room') {
      // keep the name clear of the cabinets
      const busy = shown.map(c => L.cabBox(c));
      let y = cy;
      for (const b of busy) if (b.x0 < cx + px(60) && b.x1 > cx - px(60) && b.y0 < y + px(20) && b.y1 > y - px(20)) y = b.y1 + px(24);
      text(r.name, cx, y - px(9), 13, 'p-room', { weight: 600, fitW: w });
      text(`${L.mm(r.x1 - r.x0)} × ${L.mm(r.y1 - r.y0)}`, cx, y + px(9), 11, 'p-size', { fitW: w });
    } else if (text(r.name, cx, cy - px(8), 12, 'p-room', { weight: 600, fitW: w })) text(`${L.mm(r.x1 - r.x0)} × ${L.mm(r.y1 - r.y0)}`, cx, cy + px(8), 10.5, 'p-size', { fitW: w });
  }
  // Cabinet names, kept inside their own outline
  for (const c of order) {
    const f = L.face(L.roomById(c.room), c.wall), vert = c.wall === 'E' || c.wall === 'W';
    const under = c.type === 'base' && shown.some(w => w.type === 'wall' && w.room === c.room && w.wall === c.wall && w.offset < c.offset + c.width && c.offset < w.offset + w.width);
    const [d0, d1] = c.type === 'base' ? [under ? L.SPEC.wall.foot : 0, L.SPEC.base.foot] : c.type === 'wall' ? [0, L.SPEC.wall.foot] : [0, L.SPEC.tall.foot];
    const [x, y] = f.at(c.offset + c.width / 2, (d0 + d1) / 2);
    const fitAlong = c.width - px(4), fitAcross = d1 - d0 - px(2);
    text(c.id, x, y, 11, 'p-lab', { weight: 600, rot: vert ? -90 : 0, fitW: vert ? fitAcross : fitAlong, fitH: vert ? fitAlong : fitAcross, extra: ` paint-order="stroke" stroke="var(--floor)" stroke-width="${f2(px(3))}" stroke-linejoin="round"` });
  }
  return { vb, body: out };
}
function drawPlan() {
  const svg = $('plan'), pane = $('planPane');
  if (pane.hidden || !pane.clientWidth) return;
  const focusKey = document.activeElement?.closest?.('[data-cab]')?.dataset.cab;
  const { vb, body } = planSVG({ zoom: S.zoom, room: S.room, pxW: pane.clientWidth, pxH: pane.clientHeight, sel: S.sel, ghost: S.ghost, conflict: S.conflict });
  svg.setAttribute('viewBox', vb.map(n => Math.round(n * 10) / 10).join(' '));
  svg.classList.toggle('locked', locked());
  svg.innerHTML = body;
  if (focusKey) svg.querySelector(`[data-cab="${focusKey}"]`)?.focus();
}

// Plan: click to pick, drag along the wall to move
let drag = null;
const svgPt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform($('plan').getScreenCTM().inverse());
const along = (f, p) => (p.x - f.start[0]) * f.dir[0] + (p.y - f.start[1]) * f.dir[1];
function snapTo(c, raw) {
  const f = L.face(L.roomById(c.room), c.wall), pane = $('planPane');
  const k = pane.clientWidth / $('plan').viewBox.baseVal.width, reach = 10 / k;
  const spots = [0, f.len - c.width];
  for (const o of S.cabs) if (o.id !== c.id && o.room === c.room) {
    const b = L.cabBox(o), ss = [[b.x0, b.y0], [b.x1, b.y1]].map(([x, y]) => along(f, { x, y }));
    spots.push(Math.max(...ss), Math.min(...ss) - c.width);
  }
  let best = Math.round(raw / 10) * 10;
  for (const s of spots) if (Math.abs(s - raw) < reach && Math.abs(s - raw) < Math.abs(best - raw)) best = s;
  return Math.round(best);
}
$('plan').addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-cab]');
  if (t) {
    e.preventDefault();
    const c = byId(t.dataset.cab);
    if (S.sel !== c.id) select(c.id);
    if (locked() || e.button > 0) return;
    const f = L.face(L.roomById(c.room), c.wall);
    drag = { id: c.id, f, start: c.offset, s0: along(f, svgPt(e)), x: e.clientX, y: e.clientY, pid: e.pointerId, moved: false, last: c.offset };
    $('plan').setPointerCapture(e.pointerId);
    return;
  }
  const r = e.target.closest('[data-room]');
  if (r) setRoom(r.dataset.room);
});
let dragFrame = 0;
$('plan').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
  drag.moved = true;
  const c = byId(drag.id), s = snapTo(c, drag.start + along(drag.f, svgPt(e)) - drag.s0);
  if (s === drag.last) return;
  drag.last = s;
  const next = { ...c, offset: s }, err = L.check(S.cabs, next);
  if (err) {
    // slide up to whatever is in the way, never past it
    S.ghost = next; S.conflict = err;
    const step = Math.sign(s - c.offset) * 10;
    for (const st of [step, step / 10]) for (let t = c.offset + st; st && (st > 0 ? t < s : t > s); t += st) { if (L.check(S.cabs, { ...c, offset: t })) break; c.offset = t; }
  } else { c.offset = s; S.ghost = S.conflict = null; }
  if (!dragFrame) dragFrame = requestAnimationFrame(() => { dragFrame = 0; drawPlan(); three?.build(); });
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  const d = drag; drag = null;
  if (!d.moved) return;
  const c = byId(d.id), final = c.offset, err = S.conflict, ghost = S.ghost;
  c.offset = d.start;
  if (final !== d.start) edit(d.id, { offset: final }); else { S.ghost = S.conflict = null; update(); }
  if (err) { S.ghost = ghost; S.conflict = err; say(`${err.msg} It stays at the last place that fits.`); update(); }
}
$('plan').addEventListener('pointerup', endDrag);
$('plan').addEventListener('pointercancel', endDrag);
$('plan').addEventListener('keydown', e => {
  const t = e.target.closest('[data-cab]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(t.dataset.cab); }
});

// ---------- Side panels
function keepFocus(panel, fn) {
  const a = document.activeElement, key = panel.contains(a) ? a.dataset.k : null, top = panel.scrollTop;
  fn();
  panel.scrollTop = top;
  if (key) panel.querySelector(`[data-k="${CSS.escape(key)}"]`)?.focus();
}
const stepper = (field, value, min, max, labelId, less, more) => `<div class="stepper">
  <button type="button" data-step="${field}" data-d="-50" data-k="${field}-" aria-label="${less}">−</button>
  <input type="number" inputmode="numeric" data-field="${field}" data-k="${field}" value="${value}" min="${min}" max="${max}" step="10" aria-labelledby="${labelId}">
  <em>mm</em>
  <button type="button" data-step="${field}" data-d="50" data-k="${field}+" aria-label="${more}">+</button></div>`;
const choice = (field, value, opts) => `<div class="choices" role="radiogroup" aria-labelledby="l-${field}">${opts.map(([v, label, sw]) =>
  `<label><input type="radio" name="${field}" value="${v}" data-k="${field}-${v}"${v === value ? ' checked' : ''}>${sw ? `<span class="sw" style="background:${sw}"></span>` : ''}${label}</label>`).join('')}</div>`;

function renderCab() {
  const p = $('p-cab'), c = S.sel && byId(S.sel), room = S.room, here = S.cabs.filter(x => x.room === room);
  let h = '';
  if (locked()) h += `<div class="lockbar"><span>Version ${round().n} is approved and locked. To change it, press <b>Start version ${round().n + 1}</b> in Changes.</span></div>`;
  if (c) {
    const s = L.SPEC[c.type], hw = L.hardware(c), n = L.doorCount(c), panels = L.parts(c).reduce((a, q) => a + q.qty, 0);
    const shelves = L.shelfCount(c);
    h += `<section class="card" aria-labelledby="ed-title"><h2 id="ed-title">${c.id} · ${s.name}</h2>
    <p class="note">${roomName(c.room)}, ${L.WALL_NAMES[c.wall]}. Positions run from the left corner as you face the wall; width grows to the right.</p>
    <fieldset${locked() ? ' disabled' : ''}>
    <div class="row"><span id="l-width">Width</span>${stepper('width', c.width, s.wmin, s.wmax, 'l-width', 'Narrower by 50 mm', 'Wider by 50 mm')}</div>
    <div class="row"><span id="l-offset">From left corner</span>${stepper('offset', c.offset, 0, L.face(L.roomById(c.room), c.wall).len, 'l-offset', 'Move 50 mm to the left', 'Move 50 mm to the right')}</div>
    ${c.type === 'base' ? `<div class="row"><span>Height</span><span>${L.mm(L.BASE_TOP)} mm to the worktop</span></div>`
      : `<div class="row"><span id="l-height">${c.type === 'wall' ? 'Height' : 'Height, with plinth'}</span>${stepper('height', c.height, s.hmin, s.hmax, 'l-height', 'Lower by 50 mm', 'Higher by 50 mm')}</div>`}
    ${c.type === 'wall' ? `<p class="note">Hung with its bottom ${L.mm(L.SPEC.wall.bottom)} mm above the floor.</p>` : ''}
    ${c.type === 'base' ? `<div class="row"><span id="l-front">Front</span>${choice('front', c.front, [['doors', c.width <= 600 ? '1 door' : '2 doors'], ['drawers', '3 drawers']])}</div>
    <div class="row"><span id="l-cutout">Worktop cut-out</span>${choice('cutout', c.cutout, [['none', 'None'], ['sink', 'Sink'], ['hob', 'Hob']])}</div>` : ''}
    ${c.type === 'tall' ? `<div class="row"><span id="l-interior">Inside</span>${choice('interior', c.interior, [['shelves', 'Shelves'], ['hanging', 'Hanging rail']])}</div>` : ''}
    <div class="row"><span id="l-finish">Finish</span>${choice('finish', c.finish, L.FINISHES.map(f => [f.id, f.name, f.hex]))}</div>
    </fieldset>
    <p class="facts"><b>${panels}</b> panels · ${n ? `<b>${n}</b> ${n > 1 ? 'doors' : 'door'} · <b>${hw.hinges}</b> hinges` : `<b>3</b> drawers · <b>${hw.runners}</b> pairs of runners`} · <b>${hw.handles}</b> ${hw.handles > 1 ? 'handles' : 'handle'}${shelves ? ` · <b>${shelves}</b> ${shelves > 1 ? 'shelves' : 'shelf'}` : ''}${hw.rails ? ' · <b>1</b> hanging rail' : ''}</p>
    <div class="btns"><button type="button" class="danger" data-act="remove" data-k="remove"${locked() ? ' disabled' : ''}>Remove ${c.id}</button></div>
    </section>`;
  } else h += `<p class="note">Pick a cabinet in the plan, in the 3D view or in the list below to change its size, place and finish.</p>`;
  h += `<h3>Cabinets in ${esc(roomName(room).toLowerCase())} (${here.length})</h3>`;
  h += here.length ? `<ul class="cablist">${here.map(x => `<li><button type="button" data-act="pick" data-id="${x.id}" data-k="pick-${x.id}" aria-current="${x.id === S.sel}"><b>${x.id}</b><span>${L.SPEC[x.type].name}<br><small>${L.WALL_NAMES[x.wall]}, at ${L.mm(x.offset)}</small></span><small>${L.mm(x.width)} mm</small><span class="sw" style="background:${L.finishById(x.finish).hex}"></span></button></li>`).join('')}</ul>`
    : `<p class="note">No cabinets here yet. Add one below.</p>`;
  const r = L.roomById(room);
  h += `<h3>Add a cabinet to ${esc(r.name.toLowerCase())}</h3>
  <fieldset class="addform"${locked() ? ' disabled' : ''}>
    <label>Type<select id="addType" data-k="addType">${Object.entries(L.SPEC).map(([k, v]) => `<option value="${k}"${k === addForm.type ? ' selected' : ''}>${v.name}</option>`).join('')}</select></label>
    <label>Wall<select id="addWall" data-k="addWall">${['N', 'E', 'S', 'W'].map(w => `<option value="${w}"${w === addForm.wall ? ' selected' : ''}>${L.WALL_NAMES[w]}, ${L.mm(L.face(r, w).len)} mm</option>`).join('')}</select></label>
    <label>Width, mm<input id="addWidth" data-k="addWidth" type="number" inputmode="numeric" step="10" value="${addForm.width}"></label>
    <button type="button" class="main" data-act="add" data-k="add">Add cabinet</button>
  </fieldset>`;
  keepFocus(p, () => { p.innerHTML = h; });
}
const addForm = { type: 'base', wall: 'N', width: 600 };

function cutTables(cl, base, { print = false } = {}) {
  const old = new Map(base ? L.cuttingList(base).rows.map(r => [[r.mat, r.name, r.L, r.W, r.t, r.edges].join('|'), r.qty]) : []);
  let h = '';
  for (const mat of [...new Set(cl.rows.map(r => r.mat))]) {
    h += `<h3>${esc(L.materialName(mat))}</h3><table class="tbl"><thead><tr><th>Panel</th>${print ? '<th>Cabinets</th>' : ''}<th class="n">L × W</th><th>Edges</th><th class="n">Qty</th></tr></thead><tbody>`;
    for (const r of cl.rows.filter(x => x.mat === mat)) {
      const key = [r.mat, r.name, r.L, r.W, r.t, r.edges].join('|'), changed = base && old.get(key) !== r.qty;
      h += `<tr${changed && !print ? ' class="chg"' : ''}><td>${esc(r.name)}${print ? `</td><td>${r.cabs.join(', ')}` : `<small>${r.cabs.join(', ')}</small>`}</td><td class="n">${L.mm(r.L)} × ${L.mm(r.W)}</td><td class="nw">${L.edgeText(r.edges)}</td><td class="n">${r.qty}</td></tr>`;
    }
    h += '</tbody></table>';
  }
  h += `<h3>Board, estimated</h3><table class="tbl"><thead><tr><th>Board</th><th class="n">Area</th><th class="n">Sheets</th></tr></thead><tbody>${cl.boards.map(b => `<tr><td>${esc(b.name)}<small>${b.pieces} panels</small></td><td class="n">${b.area.toFixed(2)} m²</td><td class="n">${b.sheets}</td></tr>`).join('')}</tbody></table>
  <p class="note">Sheets of ${L.mm(L.SHEET[0])} × ${L.mm(L.SHEET[1])} mm, with 15% added for offcuts. Your cutting software gives the exact count.</p>
  <h3>Edge banding, 1 mm PVC</h3><table class="tbl"><thead><tr><th>Colour</th><th class="n">Length</th></tr></thead><tbody>${cl.banding.map(b => `<tr><td>${esc(b.colour)}</td><td class="n">${b.metres.toFixed(1)} m</td></tr>`).join('')}</tbody></table>
  <h3>Hardware</h3><table class="tbl"><thead><tr><th>Item</th><th class="n">Qty</th><th>Unit</th></tr></thead><tbody>${cl.hardware.map(x => `<tr><td>${esc(x.name)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</td><td class="n">${x.qty}</td><td>${x.unit}</td></tr>`).join('')}</tbody></table>`;
  return h;
}
function renderCut() {
  const p = $('p-cut'), cl = L.cuttingList(S.cabs), r = round(), base = r && !r.approval ? r.base : null;
  let h = `<h2>Cutting list</h2>
  <div class="sum"><span><b>${S.cabs.length}</b> cabinets</span><span><b>${cl.pieces}</b> panels</span><span>Sizes in mm</span></div>
  <p class="note">L × W is length by width; length comes first. Edges are the banded edges: L is an edge along the length, W along the width.${base ? ' Rows changed since the last version are marked.' : ''}</p>`;
  h += cl.rows.length ? cutTables(cl, base) : '<p class="note">No cabinets, so nothing to cut.</p>';
  h += `<div class="btns"><button type="button" data-act="print" data-k="print-cut">Print summary</button></div>`;
  keepFocus(p, () => { p.innerHTML = h; });
}
function quoteTables(q, base, { print = false } = {}) {
  const diff = new Set(base ? L.quoteDiff(base, S.cabs).map(d => d.key) : []);
  let h = '', n = 0;
  for (const sec of q) {
    h += `<h3>${esc(sec.title)}</h3><table class="tbl"><thead><tr><th class="n">No.</th><th>Item</th><th class="n">Qty</th><th>Unit</th></tr></thead><tbody>`;
    for (const l of sec.lines) h += `<tr${diff.has(l.key) && !print ? ' class="chg"' : ''}><td class="n">${++n}</td><td>${esc(l.item)}${l.detail ? `<small>${esc(l.detail)}</small>` : ''}</td><td class="n">${L.qtyText(l.qty, l.unit)}</td><td class="nw">${l.unit}</td></tr>`;
    h += '</tbody></table>';
  }
  return h;
}
function renderQuote() {
  const p = $('p-quote'), q = L.quote(S.cabs), r = round(), base = r && !r.approval ? r.base : null;
  let h = `<h2>Quote quantities</h2>
  <p class="rates">Your own rates fill in the prices.</p>
  <p class="note">The same cabinets as the plan and the cutting list. Foot run is the length divided by 304.8 mm, rounded up to 0.1.${base ? ' Lines changed since the last version are marked.' : ''}</p>`;
  h += q.length ? quoteTables(q, base) : '<p class="note">No cabinets yet.</p>';
  h += `<div class="btns"><button type="button" data-act="print" data-k="print-quote">Print summary</button></div>`;
  keepFocus(p, () => { p.innerHTML = h; });
}
function sigSVG(sig) {
  if (sig.typed) return `<svg class="sig" viewBox="0 0 320 80" role="img" aria-label="Signature, typed: ${esc(sig.typed)}"><text x="160" y="50" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-style="italic" font-size="36" fill="currentColor">${esc(sig.typed)}</text></svg>`;
  const d = sig.strokes.map(s => 'M' + (s.length > 1 ? s : [s[0], [s[0][0] + 0.5, s[0][1]]]).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')).join('');
  return `<svg class="sig" viewBox="0 0 ${sig.w} ${sig.h}" role="img" aria-label="Drawn signature"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function changeList(changes) {
  return changes.map(ch => { const t = changeText(ch); return `<li><span class="what">${esc(t.what)}</span><span class="ba"><s>${esc(t.before)}</s> → <ins>${esc(t.after)}</ins></span></li>`; }).join('');
}
function quoteDiffTable(base, cabs, n) {
  const d = L.quoteDiff(base, cabs);
  if (!d.length) return '';
  return `<table class="tbl"><thead><tr><th>Quote line</th><th class="n">v${n - 1}</th><th class="n">v${n}</th><th>Unit</th></tr></thead><tbody>${d.map(x => `<tr><td>${esc(x.item)}<small>${esc(x.section)}</small></td><td class="n">${L.qtyText(x.before, x.unit)}</td><td class="n">${L.qtyText(x.after, x.unit)}</td><td class="nw">${x.unit}</td></tr>`).join('')}</tbody></table>`;
}
function logHTML({ print = false } = {}) {
  const f = S.flow;
  let h = '';
  if (!f.v1) {
    h += print ? '<p>Version 1 has not been sent yet.</p>' : `<p class="note">This is the first draft. Changes are logged once version 1 is sent to the homeowner, ${L.HOMEOWNER}.</p><div class="btns"><button type="button" class="main" data-act="send" data-k="send">Send version 1</button></div>`;
    return h;
  }
  h += `<div class="ver"><h3>Version 1, sent</h3><p class="note">Sent to ${L.HOMEOWNER} on ${stamp(f.v1.at)}. ${f.v1.cabs.length} cabinets.</p></div>`;
  for (const r of f.rounds) {
    const last = r === round(), cabs = r.approval ? r.cabs : S.cabs;
    h += `<div class="ver${r.approval ? ' locked' : ''}"><h3>Version ${r.n}, ${r.approval ? 'approved and locked' : 'draft'}</h3>`;
    h += r.changes.length ? `<p class="note">${r.changes.length} ${r.changes.length > 1 ? 'changes' : 'change'} to version ${r.n - 1}:</p><ul class="log">${changeList(r.changes)}</ul>`
      : `<p class="note">No changes yet. Change a cabinet and it shows here, with before and after.</p>`;
    const qd = quoteDiffTable(r.base, cabs, r.n);
    if (qd) h += `<h3>What changes in the quote</h3>${qd}`;
    if (r.approval) {
      const a = r.approval;
      h += `<h3>Approved by the homeowner</h3>${sigSVG(a.sig)}<div class="sigline">${esc(a.name)} · ${longDate(a.date)}</div><p class="note">Signed ${stamp(a.at)}. This version can no longer change.</p>`;
      if (last && !print) h += `<div class="btns"><button type="button" data-act="next" data-k="next">Start version ${r.n + 1}</button></div>`;
    } else if (last && !print) h += `<div class="btns"><button type="button" class="main" data-act="approve" data-k="approve"${r.changes.length ? '' : ' disabled'}>Homeowner approves version ${r.n}</button></div>`;
    h += '</div>';
  }
  return h;
}
function renderLog() {
  const p = $('p-log');
  let h = `<h2>Changes and sign-off</h2>${logHTML()}
  <h3>Summary and drawing</h3>
  <div class="btns"><button type="button" data-act="print" data-k="print-log">Print summary</button><button type="button" data-act="dxf" data-k="dxf">Download DXF</button><button type="button" class="quiet" data-act="restart" data-k="restart">Start over</button></div>
  <p class="note">The summary has the plan, the cutting list, the quote and the signed change log. The DXF has the plan and cabinets in millimetres for CAD.</p>`;
  keepFocus(p, () => { p.innerHTML = h; });
}
function renderPanels() { renderCab(); renderCut(); renderQuote(); renderLog(); }

function header() {
  const r = round(), st = $('status');
  let t = 'Draft, not sent', cls = 'status';
  if (r?.approval) { t = `Version ${r.n} approved, locked`; cls += ' lock'; }
  else if (r) { t = r.changes.length ? `Version ${r.n} draft: ${r.changes.length} ${r.changes.length > 1 ? 'changes' : 'change'}` : r.n === 2 ? 'Version 1 sent' : `Version ${r.n - 1} approved; version ${r.n} open`; cls += ' ok'; }
  if (st.textContent !== t) st.textContent = t;
  st.className = cls;
  const n = r && !r.approval ? r.changes.length : 0;
  $('logCount').hidden = !n; $('logCount').textContent = n;
  $('owner').textContent = L.HOMEOWNER;
}

function update() {
  drawPlan();
  three?.build();
  renderPanels();
  header();
  $('roomSel').value = S.room;
  const zt = S.zoom === 'flat' ? `Zoom the plan to the ${roomName(S.room).toLowerCase()}` : 'Show the whole flat';
  $('zoom').querySelector('span').textContent = S.zoom === 'flat' ? 'Zoom in' : 'Whole flat'; $('zoom').title = zt; $('zoom').setAttribute('aria-label', zt);
  $('zoom').classList.toggle('out', S.zoom === 'room');
}

// Panel events (one listener each, the content is redrawn)
document.querySelector('aside').addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-step]');
  if (!b || b.disabled) return;
  if (b.dataset.step) { const c = byId(S.sel), f = b.dataset.step; edit(c.id, { [f]: c[f] + +b.dataset.d }); return; }
  const act = b.dataset.act;
  if (act === 'pick') select(b.dataset.id);
  else if (act === 'remove') removeCabinet(S.sel);
  else if (act === 'add') addCabinet(S.room, addForm.wall, addForm.type, Math.round(+addForm.width));
  else if (act === 'send') sendV1();
  else if (act === 'approve') openSign();
  else if (act === 'next') nextRound();
  else if (act === 'print') printSummary();
  else if (act === 'dxf') downloadDXF();
  else if (act === 'restart') restart(b);
});
document.querySelector('aside').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'addType') { addForm.type = t.value; addForm.width = L.SPEC[t.value].wdef; renderCab(); return; }
  if (t.id === 'addWall') { addForm.wall = t.value; return; }
  if (t.id === 'addWidth') { addForm.width = t.value; return; }
  if (!S.sel) return;
  if (t.dataset.field) {
    const v = Math.round(+t.value);
    if (!Number.isFinite(v) || t.value === '') { renderCab(); return; }
    if (!edit(S.sel, { [t.dataset.field]: v })) renderCab();
  } else if (t.type === 'radio') edit(S.sel, { [t.name]: t.value });
});
document.querySelector('aside').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'addWidth') { addForm.width = e.target.value; addCabinet(S.room, addForm.wall, addForm.type, Math.round(+addForm.width)); }
});

// Tabs
const tabs = [...document.querySelectorAll('[role=tab]')];
function openTab(id, focus = false) {
  S.tab = id;
  for (const t of tabs) {
    const on = t.getAttribute('aria-controls') === id;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
    if (on && focus) t.focus();
  }
}
tabs.forEach((t, i) => {
  t.onclick = () => openTab(t.getAttribute('aria-controls'));
  t.onkeydown = e => {
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    openTab(tabs[(j + tabs.length) % tabs.length].getAttribute('aria-controls'), true);
  };
});
const HASH = { cabinets: 'p-cab', cutting: 'p-cut', quote: 'p-quote', changes: 'p-log' };
if (HASH[location.hash.slice(1)]) openTab(HASH[location.hash.slice(1)]);

// Views
for (const r of L.FLAT.rooms) $('roomSel').add(new Option(r.name, r.id));
$('roomSel').onchange = e => setRoom(e.target.value);
$('zoom').onclick = () => { S.zoom = S.zoom === 'flat' ? 'room' : 'flat'; update(); };
$('reset3d').onclick = () => three?.frame();
document.querySelectorAll('[data-view]').forEach(b => { b.onclick = () => setView(b.dataset.view); });
function setView(v) {
  S.view = v;
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  $('planPane').hidden = v === '3d';
  $('threePane').hidden = v === 'plan';
  $('zoom').hidden = v === '3d';
  $('reset3d').hidden = v === 'plan';
  layoutPanes();
}
function layoutPanes() {
  const p = $('panes'), both = S.view === 'both', wide = p.clientWidth >= p.clientHeight * 1.05;
  p.classList.toggle('side', both && wide);
  p.classList.toggle('stack', both && !wide);
}
new ResizeObserver(() => { layoutPanes(); drawPlan(); three?.resize(); }).observe($('panes'));
new ResizeObserver(() => drawPlan()).observe($('planPane'));
new ResizeObserver(() => three?.resize()).observe($('threePane'));

// ---------- Signing
const pad = $('pad');
let sig = null;
function padSize() {
  const r = pad.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 3);
  pad.width = Math.round(r.width * dpr); pad.height = Math.round(r.height * dpr);
  pad.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  drawPad();
}
function drawPad() {
  const cx = pad.getContext('2d'), r = pad.getBoundingClientRect();
  cx.clearRect(0, 0, r.width, r.height);
  cx.strokeStyle = cx.fillStyle = getComputedStyle(pad).color;
  if (!sig) return;
  if (sig.typed) {
    cx.font = 'italic 40px "Instrument Serif", Georgia, serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(sig.typed, r.width / 2, r.height / 2, r.width - 20);
    return;
  }
  const sx = r.width / sig.w, sy = r.height / sig.h;
  cx.lineWidth = 2.4; cx.lineCap = cx.lineJoin = 'round';
  for (const s of sig.strokes) {
    cx.beginPath(); cx.moveTo(s[0][0] * sx, s[0][1] * sy);
    for (const q of s.length > 1 ? s.slice(1) : [[s[0][0] + 0.5, s[0][1]]]) cx.lineTo(q[0] * sx, q[1] * sy);
    cx.stroke();
  }
}
const ink = s => (s?.typed ? 999 : (s?.strokes || []).reduce((n, st) => n + st.slice(1).reduce((m, q, i) => m + Math.hypot(q[0] - st[i][0], q[1] - st[i][1]), 0), 0));
let pen = null;
pad.addEventListener('pointerdown', e => {
  e.preventDefault();
  const r = pad.getBoundingClientRect();
  if (!sig || sig.typed) sig = { w: Math.round(r.width), h: Math.round(r.height), strokes: [] };
  pen = e.pointerId; pad.setPointerCapture(e.pointerId);
  $('signErr').textContent = '';
  sig.strokes.push([[e.clientX - r.left, e.clientY - r.top]].map(p => p.map(v => Math.round(v * 10) / 10)));
  drawPad();
});
pad.addEventListener('pointermove', e => {
  if (pen !== e.pointerId || !sig?.strokes) return;
  const r = pad.getBoundingClientRect(), s = sig.strokes.at(-1), p = [e.clientX - r.left, e.clientY - r.top].map(v => Math.round(v * 10) / 10), q = s.at(-1);
  if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5) return;
  s.push(p); drawPad();
});
const penUp = e => { if (pen === e.pointerId) pen = null; };
pad.addEventListener('pointerup', penUp); pad.addEventListener('pointercancel', penUp);
$('padClear').onclick = () => { sig = null; drawPad(); };
$('padType').onclick = () => {
  const name = $('signName').value.trim();
  if (name.length < 2) { $('signErr').textContent = 'Type your full name first.'; $('signName').focus(); return; }
  sig = { typed: name }; $('signErr').textContent = ''; drawPad();
};
$('signName').addEventListener('input', () => { if ($('signName').value.trim().length > 1 && /name/.test($('signErr').textContent)) $('signErr').textContent = ''; if (sig?.typed) { sig.typed = $('signName').value.trim() || sig.typed; drawPad(); } });
function openSign() {
  const r = round();
  $('signTitle').textContent = `Approve version ${r.n}`;
  $('signIntro').textContent = `Please check the ${r.changes.length} ${r.changes.length > 1 ? 'changes' : 'change'} to version ${r.n - 1}. Signing locks version ${r.n}; any later change starts version ${r.n + 1}.`;
  $('signChanges').innerHTML = changeList(r.changes);
  $('signOk').textContent = `Approve and lock version ${r.n}`;
  $('signName').value = ''; $('signErr').textContent = '';
  $('signDate').value = $('signDate').max = isoToday();
  sig = null;
  $('signDlg').showModal();
  padSize();
  $('signName').focus();
}
$('signCancel').onclick = () => $('signDlg').close();
$('signForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('signName').value.trim(), date = $('signDate').value, err = $('signErr');
  if (name.length < 2) { err.textContent = 'Type your full name.'; $('signName').focus(); return; }
  if (ink(sig) < 40) { err.textContent = 'Sign in the box, or use your typed name as the signature.'; return; }
  if (!date) { err.textContent = 'Choose the date.'; $('signDate').focus(); return; }
  if (date > isoToday()) { err.textContent = 'The date cannot be in the future.'; $('signDate').focus(); return; }
  if (sig.typed) sig.typed = name;
  approve({ name, date, sig: clone(sig) });
  $('signDlg').close();
  openTab('p-log');
});
new ResizeObserver(() => { if ($('signDlg').open) padSize(); }).observe(pad);

// ---------- Print summary and DXF
function buildPrint() {
  const r = round(), q = L.quote(S.cabs), cl = L.cuttingList(S.cabs);
  const state = !S.flow.v1 ? 'Draft, version 1 not sent' : r.approval ? `Version ${r.n}, approved by ${r.approval.name} on ${longDate(r.approval.date)}` : `Version ${r.n}, draft (not approved)`;
  const withCabs = L.FLAT.rooms.filter(x => S.cabs.some(c => c.room === x.id));
  const plan = (zoom, room, w, h) => { const { vb, body } = planSVG({ zoom, room, pxW: w, pxH: h, print: true }); return `<svg class="pplan" viewBox="${vb.map(n => Math.round(n)).join(' ')}" role="img" aria-label="Plan">${body}</svg>`; };
  const shots = three ? withCabs.slice(0, 2).map(x => ({ name: x.name, url: three.snapshot(x.id) })).filter(s => s.url) : [];
  let h = `<h1>Renovation drawings and quote</h1>
  <div class="pmeta"><span class="tag">Sample data</span><span>Homeowner: ${esc(L.HOMEOWNER)}</span><span>Made-up flat, not a real address</span><span>${esc(state)}</span><span>Printed ${stamp(Date.now())}</span></div>
  <p>Sizes in millimetres. The plan, the 3D views, the cutting list and the quote all come from the same cabinet list.</p>
  <h2>Floor plan</h2>${plan('flat', 'kitchen', 1000, 860)}
  <div class="pair">${withCabs.map(x => `<div><h3>${esc(x.name)}</h3>${plan('room', x.id, 560, 520)}</div>`).join('')}</div>
  ${shots.length ? `<h2>3D views</h2><div class="pair">${shots.map(s => `<div><h3>${esc(s.name)}</h3><img src="${s.url}" alt="3D view of the ${esc(s.name.toLowerCase())}"></div>`).join('')}</div>` : ''}
  <h2 class="brk">Cabinets</h2>
  <table class="tbl"><thead><tr><th>No.</th><th>Type</th><th>Room and wall</th><th class="n">From left</th><th class="n">W × H × D</th><th>Front and inside</th><th>Finish</th></tr></thead><tbody>
  ${S.cabs.map(c => { const s = L.SPEC[c.type], [z0, z1] = L.zRange(c); return `<tr><td>${c.id}</td><td>${s.name}</td><td>${esc(roomName(c.room))}, ${L.WALL_NAMES[c.wall]}</td><td class="n">${L.mm(c.offset)}</td><td class="n">${L.mm(c.width)} × ${L.mm(z1 - z0)} × ${L.mm(s.foot)}</td><td>${c.type === 'base' ? `${c.front === 'drawers' ? '3 drawers' : L.doorCount(c) > 1 ? '2 doors' : '1 door'}${c.cutout !== 'none' ? `, ${c.cutout} cut-out` : ''}` : `${L.doorCount(c) > 1 ? '2 doors' : '1 door'}, ${c.type === 'tall' ? (c.interior === 'hanging' ? 'hanging rail' : 'shelves') : `${L.shelfCount(c)} ${L.shelfCount(c) > 1 ? 'shelves' : 'shelf'}`}`}</td><td>${L.finishById(c.finish).name}</td></tr>`; }).join('')}
  </tbody></table>
  <p>Depth is the space taken from the wall, with the doors (base cabinets: the worktop). Base cabinet height is to the top of the worktop; wall-hung cabinets hang ${L.mm(L.SPEC.wall.bottom)} mm above the floor.</p>
  <h2>Cutting list</h2><p>${S.cabs.length} cabinets, ${cl.pieces} panels. L × W is length by width. Edges: L is an edge along the length, W along the width; 1 mm PVC.</p>
  ${cutTables(cl, null, { print: true })}
  <h2 class="brk">Quote quantities</h2><p class="rates">Your own rates fill in the prices.</p><p>Foot run is the length divided by 304.8 mm, rounded up to 0.1.</p>
  ${quoteTables(q, null, { print: true })}
  <h2 class="brk">Change log</h2>${logHTML({ print: true })}`;
  $('print').innerHTML = h;
}
function printSummary() { buildPrint(); printing = true; window.print(); printing = false; }
let printing = false;
addEventListener('beforeprint', () => { if (!printing) buildPrint(); });
function downloadDXF() {
  const a = document.createElement('a');
  a.href = 'data:application/dxf;charset=utf-8,' + encodeURIComponent(L.dxf(S.cabs));
  a.download = 'sample-flat-plan.dxf';
  document.body.append(a); a.click(); a.remove();
  say('The DXF of the plan is downloading: walls, doors, windows and cabinets on their own layers, in millimetres.', 'info');
}

// ---------- 3D view, loaded on its own so the rest works without WebGL
let three = null;
async function start3D() {
  let THREE, OrbitControls, RoomEnvironment;
  try {
    THREE = await import('three');
    ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
    ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
  } catch (e) { $('threeMsg').textContent = 'The 3D view could not load. The plan, cutting list and quote still work.'; return; }
  const pane = $('threePane');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { $('threeMsg').textContent = 'The 3D view needs WebGL, which this browser does not offer. The plan, cutting list and quote still work.'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '3D view of the room. Drag to turn, pinch or scroll to zoom. The cabinet list has the same cabinets as buttons.');
  pane.prepend(canvas);
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(34, 1, 20, 80000);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 2;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0x8a8478, 0.45));
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !calm.matches;
  controls.screenSpacePanning = true;
  controls.maxPolarAngle = 1.5; controls.minDistance = 1200;
  controls.addEventListener('change', draw);

  const unit = new THREE.BoxGeometry(1, 1, 1), unitEdges = new THREE.EdgesGeometry(unit);
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
  const M = {
    wall: std(0xf1efea, { roughness: 0.95 }), floor: std(0xd8d1c4, { roughness: 0.9 }), carcass: std(0xf3f1ec, { roughness: 0.7 }),
    top: std(0xdedbd4, { roughness: 0.35 }), metal: std(0x8f959d, { metalness: 0.7, roughness: 0.35 }), hob: std(0x16161a, { roughness: 0.25 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xa9c6ff, transparent: true, opacity: 0.28, depthWrite: false, roughness: 0.1 }),
    leaf: std(0xe5e0d6, { roughness: 0.8 }),
    edge: new THREE.LineBasicMaterial({ color: 0x242230, transparent: true, opacity: 0.4 }),
    sel: new THREE.LineBasicMaterial({ color: 0x3557ea, depthTest: false, transparent: true }),
    dim: new THREE.LineBasicMaterial({ color: 0x3557ea, depthTest: false, transparent: true }),
  };
  // Wood grain drawn once on a canvas, for the oak and walnut laminates
  function grain(hex) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512;
    const cx = cv.getContext('2d'), c = new THREE.Color(hex);
    cx.fillStyle = '#' + c.getHexString(); cx.fillRect(0, 0, 128, 512);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * 128, w = 0.6 + rnd() * 2.2, dark = rnd() < 0.6;
      cx.strokeStyle = dark ? 'rgba(60,35,15,.16)' : 'rgba(255,240,220,.12)'; cx.lineWidth = w;
      cx.beginPath(); cx.moveTo(x, 0);
      for (let y = 0; y <= 512; y += 32) cx.lineTo(x + Math.sin(y / 70 + i) * 3, y);
      cx.stroke();
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const FIN = Object.fromEntries(L.FINISHES.map(f => [f.id, f.grain ? std(0xffffff, { map: grain(f.hex), roughness: 0.6 }) : std(f.hex, { roughness: 0.55 })]));
  const PAL = { dark: { wall: 0x5a5968, floor: 0x34333d, leaf: 0x86848f, edge: 0x0c0c12 }, light: { wall: 0xf1efea, floor: 0xd8d1c4, leaf: 0xe5e0d6, edge: 0x242230 } };
  function palette(name) {
    const p = PAL[name];
    M.wall.color.setHex(p.wall); M.floor.color.setHex(p.floor); M.leaf.color.setHex(p.leaf); M.edge.color.setHex(p.edge);
    const blue = name === 'dark' ? 0x5b8dfb : 0x3557ea; M.sel.color.setHex(blue); M.dim.color.setHex(blue);
  }
  const theme = () => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  const world = new THREE.Group(); scene.add(world);
  let walls = [], center = new THREE.Vector3(), built = '', builtRoom = null, dims = null;
  // A box from plan coordinates: x, y on the plan (mm), z up
  function box(g, b, mat, { edges = false, cab = null, shadow = true } = {}) {
    const m = new THREE.Mesh(unit, mat);
    m.scale.set(Math.max(b.x1 - b.x0, 0.1), Math.max(b.z1 - b.z0, 0.1), Math.max(b.y1 - b.y0, 0.1));
    m.position.set((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, (b.y0 + b.y1) / 2);
    m.castShadow = m.receiveShadow = shadow;
    if (cab) m.userData.cab = cab;
    g.add(m);
    if (edges) { const e = new THREE.LineSegments(unitEdges, M.edge); e.scale.copy(m.scale); e.position.copy(m.position); g.add(e); }
    return m;
  }
  // A box in a wall's own frame: s along the wall, d out into the room, z up
  const onWall = (f, s0, s1, d0, d1, z0, z1) => { const [ax, ay] = f.at(s0, d0), [bx, by] = f.at(s1, d1); return { x0: Math.min(ax, bx), x1: Math.max(ax, bx), y0: Math.min(ay, by), y1: Math.max(ay, by), z0, z1 }; };

  function buildRoom(roomId, sel) {
    world.clear(); walls = [];
    const r = L.roomById(roomId);
    center.set((r.x0 + r.x1) / 2, 0, (r.y0 + r.y1) / 2);
    box(world, { x0: r.x0 - 200, x1: r.x1 + 200, y0: r.y0 - 200, y1: r.y1 + 200, z0: -30, z1: 0 }, M.floor, { shadow: true });
    for (const wall of ['N', 'E', 'S', 'W']) {
      const f = L.face(r, wall), t = f.thick, full = new THREE.Group(), low = new THREE.Group();
      const ops = L.openingsOn(r, wall).sort((a, b) => a.s0 - b.s0);
      const cuts = [-t, ...ops.flatMap(o => [o.s0, o.s1]), f.len + t];
      for (let i = 0; i < cuts.length - 1; i++) {
        const s0 = cuts[i], s1 = cuts[i + 1], op = ops.find(o => o.s0 === s0 && o.s1 === s1)?.o;
        if (s1 <= s0) continue;
        const piece = (z0, z1, g) => box(g, onWall(f, s0, s1, -t, 0, z0, z1), M.wall);
        if (!op) { piece(0, L.CEILING, full); piece(0, 120, low); }
        else if (op.kind === 'door') {
          piece(L.DOOR_HEAD, L.CEILING, full);
          if (op.swing === roomId) {
            const w = s1 - s0, hingeAtStart = (() => { const hs = op.hinge === 'a' ? op.a : op.b; const p = op.dir === 'h' ? { x: hs, y: f.start[1] } : { x: f.start[0], y: hs }; return Math.abs(along(f, p) - s0) < 1; })();
            const [a0, a1] = hingeAtStart ? [s0, s0 + 40] : [s1 - 40, s1];
            box(full, onWall(f, a0, a1, 0, w, 0, L.DOOR_HEAD - 5), M.leaf, { edges: true });
          }
        } else {
          piece(0, op.sill, full); piece(op.head, L.CEILING, full); piece(0, 120, low);
          box(full, onWall(f, s0, s1, -t / 2 - 6, -t / 2 + 6, op.sill, op.head), M.glass, { shadow: false });
        }
      }
      low.visible = false;
      world.add(full, low);
      walls.push({ full, low, n: [-f.inward[0], -f.inward[1]] });
    }
    // Cabinets, built from the same panels as the cutting list
    const cabs = S.cabs.filter(c => c.room === roomId);
    for (const c of cabs) {
      const f = L.face(r, c.wall), g = new THREE.Group();
      for (const p of L.parts(c)) {
        const mat = p.mat.startsWith('front:') ? FIN[p.mat.slice(6)] : M.carcass;
        for (const [x, y, z, dx, dy, dz] of p.boxes) box(g, onWall(f, c.offset + x, c.offset + x + dx, y, y + dy, z, z + dz), mat, { edges: true, cab: c.id });
        // Handles: one per door and drawer front, as counted in the hardware list
        if (p.name === 'Door' || p.name === 'Drawer front') {
          const n = p.boxes.length;
          p.boxes.forEach(([x, y, z, dx, dy, dz], i) => {
            const yy = y + dy, hz = 140, ht = 12;
            if (p.name === 'Drawer front') { const cxm = x + dx / 2, zt = z + dz - 45; box(g, onWall(f, c.offset + cxm - 80, c.offset + cxm + 80, yy, yy + 22, zt - 6, zt + 6), M.metal, { cab: c.id }); return; }
            const atRight = n === 1 ? true : i === 0;
            const hx = atRight ? x + dx - 45 : x + 45;
            const zc = c.type === 'base' ? z + dz - 110 : c.type === 'wall' ? z + 110 : 1050;
            box(g, onWall(f, c.offset + hx - ht / 2, c.offset + hx + ht / 2, yy, yy + 22, zc - hz / 2, zc + hz / 2), M.metal, { cab: c.id });
          });
        }
      }
      if (c.type === 'base' && c.cutout !== 'none') {
        const w = Math.min(c.cutout === 'hob' ? 600 : 520, c.width - 100), dep = c.cutout === 'hob' ? 500 : 420, mid = c.offset + c.width / 2, top = L.BASE_TOP;
        box(g, onWall(f, mid - w / 2, mid + w / 2, 300 - dep / 2, 300 + dep / 2, top - (c.cutout === 'sink' ? 4 : 0), top + (c.cutout === 'sink' ? 1 : 6)), c.cutout === 'hob' ? M.hob : M.metal, { cab: c.id, shadow: false });
      }
      world.add(g);
    }
    for (const run of L.worktopRuns(S.cabs, roomId)) box(world, onWall(L.face(r, run.wall), run.start, run.end, 0, L.SPEC.base.foot, L.BASE_TOP - L.SPEC.base.worktop, L.BASE_TOP), M.top, { edges: true });
    // Selection outline and its dimension lines
    dims = null;
    const sc = sel && byId(sel);
    if (sc && sc.room === roomId) {
      const f = L.face(r, sc.wall), [z0, z1] = L.zRange(sc), d = L.footDepth(sc), s0 = sc.offset, s1 = sc.offset + sc.width;
      const ob = onWall(f, s0 - 8, s1 + 8, -2, d + 8, z0 - 8, z1 + 8);
      const o = new THREE.LineSegments(unitEdges, M.sel); o.scale.set(ob.x1 - ob.x0, ob.z1 - ob.z0, ob.y1 - ob.y0); o.position.set((ob.x0 + ob.x1) / 2, (ob.z0 + ob.z1) / 2, (ob.y0 + ob.y1) / 2); o.renderOrder = 9; world.add(o);
      const P = (s, dd, z) => { const [x, y] = f.at(s, dd); return new THREE.Vector3(x, z, y); };
      const dz = z1 + 140, dd = d + 60, seg = [];
      const push = (a, b) => seg.push(a, b);
      push(P(s0, dd, dz), P(s1, dd, dz)); push(P(s0, dd, z1 + 20), P(s0, dd, dz + 60)); push(P(s1, dd, z1 + 20), P(s1, dd, dz + 60));
      const hs = s1 + 90;
      push(P(hs, dd, z0), P(hs, dd, z1)); push(P(s1 + 20, dd, z0), P(hs + 60, dd, z0)); push(P(s1 + 20, dd, z1), P(hs + 60, dd, z1));
      const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), M.dim); lines.renderOrder = 10; world.add(lines);
      dims = { w: P((s0 + s1) / 2, dd, dz), h: P(hs, dd, (z0 + z1) / 2), wt: L.mm(sc.width), ht: L.mm(z1 - z0) };
    }
    const span = Math.max(r.x1 - r.x0, r.y1 - r.y0) / 2 + 1500;
    sun.position.set(center.x + 1800, 6000, center.z + 2600); sun.target.position.copy(center);
    Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 100, far: 14000 });
    sun.shadow.camera.updateProjectionMatrix();
    builtRoom = roomId;
  }
  function build() {
    const key = JSON.stringify([S.room, S.sel, S.cabs.filter(c => c.room === S.room), theme()]);
    if (key === built) return;
    const first = !built;
    built = key;
    palette(theme());
    buildRoom(S.room, S.sel);
    if (first || framedRoom !== S.room) frame();
    draw();
  }
  let framedRoom = null;
  // Look at the room from the side its cabinets face
  function viewOf(roomId, aspect) {
    const r = L.roomById(roomId), cabs = S.cabs.filter(c => c.room === roomId);
    let dx = 0, dz = 0;
    for (const w of new Set(cabs.map(c => c.wall))) { const f = L.face(r, w); dx += f.inward[0]; dz += f.inward[1]; }
    if (!dx && !dz) { dx = -0.4; dz = -1; }
    const a = Math.atan2(dz, dx) + (dx && dz ? 0 : 0.5), len = 1;
    const z = new THREE.Vector3(Math.cos(a) * len, 0.95, Math.sin(a) * len).normalize();
    // Fit the room's corners in view: near walls show only as low stubs, so they count at their stub height
    const x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), pts = [];
    const cx = (r.x0 + r.x1) / 2, cz = (r.y0 + r.y1) / 2;
    for (const px of [r.x0 - 200, r.x1 + 200]) for (const pz of [r.y0 - 200, r.y1 + 200]) {
      const near = (px - cx) * z.x > 0 && (pz - cz) * z.z > 0;   // the corner where two lowered walls meet
      for (const h of near ? [0, 120] : [0, L.CEILING]) { const q = new THREE.Vector3(px, h, pz); pts.push([q.dot(x), q.dot(y), q.dot(z)]); }
    }
    const ty = Math.tan(camera.fov * Math.PI / 360) / 1.06, tx = ty * aspect;
    const c = [0, 1, 2].map(i => (Math.min(...pts.map(q => q[i])) + Math.max(...pts.map(q => q[i]))) / 2);
    let dist = 0;
    for (let n = 0; n < 5; n++) {
      dist = Math.max(...pts.map(q => q[2] - c[2] + Math.max(Math.abs(q[0] - c[0]) / tx, Math.abs(q[1] - c[1]) / ty)));
      for (const i of [0, 1]) { const seen = pts.map(q => (q[i] - c[i]) / (dist - q[2] + c[2])); c[i] += (Math.min(...seen) + Math.max(...seen)) / 2 * dist; }
    }
    const target = new THREE.Vector3().addScaledVector(x, c[0]).addScaledVector(y, c[1]).addScaledVector(z, c[2]);
    const dir = z;
    return { target, pos: target.clone().addScaledVector(dir, dist), dist };
  }
  function frame() {
    const v = viewOf(S.room, camera.aspect || 1);
    controls.target.copy(v.target); camera.position.copy(v.pos); controls.maxDistance = v.dist * 2.5;
    framedRoom = S.room;
    controls.update(); draw();
  }
  let asked = false;
  function draw() { if (!asked) { asked = true; requestAnimationFrame(tick); } }
  const tmp = new THREE.Vector3();
  function tick() {
    asked = false;
    if (!pane.clientWidth || pane.hidden) return;
    if (controls.update()) draw();
    hideNear();
    renderer.render(scene, camera);
    labels();
  }
  function hideNear() {
    const vx = camera.position.x - center.x, vz = camera.position.z - center.z;
    for (const w of walls) { const near = vx * w.n[0] + vz * w.n[1] > 0; w.full.visible = !near; w.low.visible = near; }
  }
  function labels() {
    const lw = $('dimW'), lh = $('dimH'), W = pane.clientWidth, H = pane.clientHeight;
    if (!dims || POSTER) { lw.hidden = lh.hidden = true; return; }
    const put = (el, p, txt) => {
      tmp.copy(p).project(camera);
      const x = (tmp.x + 1) / 2 * W, y = (1 - tmp.y) / 2 * H;
      el.textContent = txt;
      const ok = tmp.z < 1 && x > 24 && x < W - 24 && y > 12 && y < H - 12;
      el.hidden = !ok;
      if (ok) { const bw = el.offsetWidth, bh = el.offsetHeight; el.style.transform = `translate(${Math.round(Math.min(Math.max(x - bw / 2, 2), W - bw - 2))}px,${Math.round(Math.min(Math.max(y - bh / 2, 2), H - bh - 2))}px)`; }
      return ok;
    };
    put(lw, dims.w, dims.wt);
    put(lh, dims.h, dims.ht);
    if (!lw.hidden && !lh.hidden) {   // never let the two labels sit on each other
      const a = lw.getBoundingClientRect(), b = lh.getBoundingClientRect(), pr = pane.getBoundingClientRect();
      if (a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2) {
        const x = a.right - pr.left + 6, y = a.top - pr.top;
        if (x + b.width < W - 2) lh.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; else lh.hidden = true;
      }
    }
  }
  let wide = 0, high = 0;
  function resize() {
    const w = pane.clientWidth, h = pane.clientHeight;
    if (!w || !h || (w === wide && h === high)) return;
    wide = w; high = h;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (framedRoom) frame();
    draw();
  }
  // Click a cabinet to pick it
  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY] : null; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    down = null;
    const r = canvas.getBoundingClientRect();
    at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(at, camera);
    const hit = ray.intersectObjects(world.children, true).find(h => h.object.isMesh && h.object.visible && h.object.parent.visible !== false && (h.object.userData.cab || h.object.material === M.wall));
    if (hit?.object.userData.cab) select(hit.object.userData.cab);
  });
  // A picture of one room for the printed summary
  function snapshot(roomId) {
    try {
      const keep = { size: renderer.getSize(new THREE.Vector2()), pos: camera.position.clone(), target: controls.target.clone(), aspect: camera.aspect };
      const w = 1100, h = 760;
      palette('light'); buildRoom(roomId, null);
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      const v = viewOf(roomId, w / h); camera.position.copy(v.pos); camera.lookAt(v.target);
      hideNear();
      renderer.setClearColor(0xffffff, 1);
      renderer.render(scene, camera);
      const url = canvas.toDataURL('image/jpeg', 0.86);
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(keep.size.x, keep.size.y); camera.aspect = keep.aspect; camera.updateProjectionMatrix();
      camera.position.copy(keep.pos); controls.target.copy(keep.target); camera.lookAt(keep.target);
      built = ''; const fr = framedRoom; build(); framedRoom = fr;
      controls.target.copy(keep.target); camera.position.copy(keep.pos); controls.update(); draw();
      return url;
    } catch (e) { return null; }
  }
  new MutationObserver(() => { built = ''; build(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('threeMsg').remove();
  three = { build, frame, resize, snapshot, draw, get camera() { return camera; }, get room() { return builtRoom; } };
  resize(); build();
}

// ---------- Start
if (POSTER) document.documentElement.classList.add('poster');
const startView = POSTER ? 'both' : $('panes').clientWidth >= 640 ? 'both' : 'plan';
if (!POSTER && $('panes').clientWidth < 560) S.zoom = 'room';
setView(startView);
update();
document.fonts?.ready.then(() => drawPlan());
start3D().then(() => update());
window.demo = { S, L, edit, select, setRoom, addCabinet, removeCabinet, get three() { return three; }, buildPrint };
