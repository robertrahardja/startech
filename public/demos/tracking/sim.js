/* Live tracking demo: the simulated delivery day. No page code here, so it
   also runs in Node for tests. Vans drive real central Singapore streets
   (roads.js, from OpenStreetMap); everything else is made up: drivers,
   customers, plates, orders. A real system would feed the same objects
   from the vans' GPS and the order system.

   createSim(window.ROADS) returns { t, drivers, jobs, step(seconds), ... }.
   Times are seconds since midnight. */
(function (g) {
  'use strict';
  const KX = 111320 * Math.cos(1.29 * Math.PI / 180), KY = 110574;
  const metres = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY);
  const DT = 0.5;                        // seconds between points of a drive profile
  const LOAD = 6 * 60;                   // loading at the depot

  function rng(seed) {
    return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // Coined names: they read like names but are not meant to match anyone real.
  const DRIVERS = ['Orvik Pellam', 'Tismo Quarle', 'Brenka Solvit', 'Jundar Wex', 'Faluna Morrick', 'Daxel Prunt',
    'Quilla Ostrop', 'Nembo Harsk', 'Vessa Tarnow', 'Korvo Blyne', 'Kippa Wendrel', 'Melqua Dreen'];
  const GIVEN = ['Abrix', 'Belvo', 'Cindro', 'Dovella', 'Elzo', 'Frimka', 'Gorvi', 'Hesska', 'Ivlo', 'Jaspira', 'Kolvi', 'Lumbra',
    'Mirzo', 'Nolka', 'Osprin', 'Plim', 'Quenzi', 'Rostik', 'Sulvi', 'Trexa'];
  const FAMILY = ['Ambrok', 'Vexley', 'Corvane', 'Drumbel', 'Eskrim', 'Flobart', 'Quindle', 'Hobnik', 'Tarvish', 'Jostrum', 'Pellicor', 'Wendrix'];

  // Made-up goods-vehicle plates. The last letter is a check letter; each
  // plate here gets a wrong one on purpose, so it cannot be a real vehicle.
  function plate(r) {
    const L = 'ABCDEGHJKLMPRSTUXYZ', pre = 'GB' + L[Math.floor(r() * L.length)], num = 1000 + Math.floor(r() * 9000);
    const d = String(num).padStart(4, '0'), w = [9, 4, 5, 4, 3, 2];
    const v = [pre.charCodeAt(1) - 64, pre.charCodeAt(2) - 64, ...d].map(Number);
    const right = 'AZYXUTSRPMLKJHGEDCB'[v.reduce((s, x, i) => s + x * w[i], 0) % 19];
    let check; do check = L[Math.floor(r() * L.length)]; while (check === right);
    return `${pre} ${num} ${check}`;
  }

  function createSim(R, opt = {}) {
    const r = rng(opt.seed ?? 20261228);
    const pick = list => list[Math.floor(r() * list.length)];

    // ------------------------------------------------------------ roads
    const [ox, oy] = R.origin, sc = R.scale, out = Array.from({ length: R.count }, () => []), at = [], label = [];
    for (const [a, b, kmh, name, two, kind, flat] of R.edges) {
      const pts = [];
      for (let i = 0; i < flat.length; i += 2) pts.push([ox + flat[i] / sc, oy + flat[i + 1] / sc]);
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += metres(pts[i - 1], pts[i]);
      at[a] = pts[0]; at[b] = pts[pts.length - 1];
      const e = { a, b, kmh, name: R.names[name], two, kind, pts, cost: len / kmh };
      out[a].push(e);
      if (e.name && kind >= 4 && kind <= 6) label[b] = e.name;   // a quiet street: somewhere to deliver
    }
    const [rw, rs, re, rn] = R.roads, edge = 260;
    const nearest = p => { let best = 0, d = 1e18; at.forEach((q, i) => { const m = metres(p, q); if (m < d) { d = m; best = i; } }); return best; };
    const depot = nearest([103.8668, 1.3098]);
    const spots = [];
    label.forEach((name, n) => {
      const p = at[n];
      if (metres(p, [rw, p[1]]) > edge && metres(p, [re, p[1]]) > edge && metres(p, [p[0], rs]) > edge && metres(p, [p[0], rn]) > edge && metres(p, at[depot]) > 400) spots.push(n);
    });

    function path(from, to) {                       // A*, fastest by speed limit
      const best = new Map([[from, 0]]), came = new Map(), done = new Set(), heap = [[0, from]];
      const push = x => { let i = heap.push(x) - 1; while (i && heap[(i - 1) >> 1][0] > x[0]) { heap[i] = heap[(i - 1) >> 1]; i = (i - 1) >> 1; } heap[i] = x; };
      const pop = () => { const top = heap[0], x = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= x[0]) break; heap[i] = heap[c]; i = c; } heap[i] = x; } return top; };
      while (heap.length) {
        const n = pop()[1];
        if (n === to) break;
        if (done.has(n)) continue;
        done.add(n);
        for (const e of out[n]) {
          const c = best.get(n) + e.cost;
          if (c < (best.get(e.b) ?? Infinity)) { best.set(e.b, c); came.set(e.b, e); push([c + metres(at[e.b], at[to]) / 90, e.b]); }
        }
      }
      const edges = [];
      for (let n = to; n !== from; n = edges[0].a) edges.unshift(came.get(n));
      return edges;
    }

    // One drive from junction to junction: keeps left on two-way roads, slows
    // for bends, waits at some big junctions. Then a speed profile, worked out
    // once, so the van's position and its arrival time always agree.
    const legs = new Map();
    function leg(from, to) {
      const key = from * 65536 + to;
      let L = legs.get(key);
      if (L) return L;
      if (legs.size > 3000) legs.clear();   // vans keep their own current leg; the rest is worked out again
      const w = rng(key), pts = [], limit = [], name = [], wait = [];
      if (from === to) {
        L = { pts: [at[to], at[to]], name: ['', ''], cum: Float64Array.of(0, 0), sAt: Float32Array.of(0), dur: 0, end: to };
        legs.set(key, L); return L;
      }
      for (const e of path(from, to)) {
        e.pts.forEach((p, i) => {
          const a = e.pts[Math.max(i - 1, 0)], b = e.pts[Math.min(i + 1, e.pts.length - 1)];
          const dx = (b[0] - a[0]) * KX, dy = (b[1] - a[1]) * KY, d = Math.hypot(dx, dy) || 1, off = e.two ? 2.6 : 0;
          const q = [p[0] - dy / d * off / KX, p[1] + dx / d * off / KY];
          if (pts.length && metres(pts[pts.length - 1], q) < .5) return;
          pts.push(q); limit.push(e.kmh * .8 / 3.6); name.push(e.name);
          wait.push(i === e.pts.length - 1 && out[e.b].length > 3 && w() < .12 ? 6 + w() * 14 : 0);
        });
      }
      if (pts.length < 2) pts.push(at[to]), limit.push(limit[0] || 8), name.push(name[0] || ''), wait.push(0);
      const cum = new Float64Array(pts.length), cap = pts.map((p, i) => {
        if (i === 0) return 99;
        cum[i] = cum[i - 1] + metres(pts[i - 1], p);
        if (i === pts.length - 1) return 0;
        const q = pts[i + 1], turn = Math.abs(((Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.atan2(p[1] - pts[i - 1][1], p[0] - pts[i - 1][0])) * 180 / Math.PI + 540) % 360 - 180);
        return wait[i] ? 0 : turn > 60 ? 5 : turn > 25 ? 8.5 : 99;
      });
      const end = pts.length - 1, total = cum[end], sAt = [0];
      let s = 0, v = 0, i = 0, hold = 0;
      while (total - s > .05 && sAt.length < 40000) {
        while (i < end - 1 && cum[i + 1] <= s) i++;
        if (hold > 0) { hold -= DT; v = 0; }
        else {
          let aim = limit[i + 1];
          for (let k = i + 1; k <= end && cum[k] - s < 90; k++) aim = Math.min(aim, Math.sqrt(cap[k] ** 2 + 2 * 2.2 * Math.max(cum[k] - s - .5, 0)));
          v = Math.max(Math.min(aim, v + 2 * DT), .6);
          s = Math.min(s + v * DT, total);
          for (let k = i + 1; k < end && cum[k] - s < 1; k++) if (wait[k]) { hold = wait[k]; wait[k] = 0; cap[k] = 99; v = 0; }
        }
        sAt.push(s);
      }
      L = { pts, name, cum, sAt: Float32Array.from(sAt), dur: (sAt.length - 1) * DT, end: to };
      legs.set(key, L);
      return L;
    }
    // Where a van is, `tau` seconds into a leg
    function where(L, tau) {
      const k = Math.min(Math.max(tau / DT, 0), L.sAt.length - 1), i0 = Math.floor(k), i1 = Math.min(i0 + 1, L.sAt.length - 1);
      const s = L.sAt[i0] + (L.sAt[i1] - L.sAt[i0]) * (k - i0);
      let lo = 0, hi = L.cum.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L.cum[m] <= s) lo = m; else hi = m; }
      const a = L.pts[lo], b = L.pts[hi], f = L.cum[hi] > L.cum[lo] ? Math.min(Math.max((s - L.cum[lo]) / (L.cum[hi] - L.cum[lo]), 0), 1) : 0;
      return {
        lng: a[0] + (b[0] - a[0]) * f, lat: a[1] + (b[1] - a[1]) * f, seg: lo,
        heading: (Math.atan2((b[0] - a[0]) * KX, (b[1] - a[1]) * KY) * 180 / Math.PI + 360) % 360,
        kmh: Math.round((L.sAt[i1] - L.sAt[i0]) / DT * 3.6), street: L.name[hi] || L.name[lo] || '',
      };
    }

    // ------------------------------------------------------------ zones: one patch of town per driver
    const zones = [];
    {
      const pts = spots.map(n => at[n]);
      let centres = DRIVERS.map(() => pts[Math.floor(r() * pts.length)]);
      for (let it = 0; it < 14; it++) {
        const sum = centres.map(() => [0, 0, 0]);
        pts.forEach(p => { let b = 0, d = 1e18; centres.forEach((c, i) => { const m = metres(p, c); if (m < d) { d = m; b = i; } }); sum[b][0] += p[0]; sum[b][1] += p[1]; sum[b][2]++; });
        centres = centres.map((c, i) => sum[i][2] ? [sum[i][0] / sum[i][2], sum[i][1] / sum[i][2]] : pts[Math.floor(r() * pts.length)]);
      }
      centres.forEach(() => zones.push([]));
      spots.forEach(n => { let b = 0, d = 1e18; centres.forEach((c, i) => { const m = metres(at[n], c); if (m < d) { d = m; b = i; } }); zones[b].push(n); });
    }

    // ------------------------------------------------------------ people, vans and jobs
    const sim = { t: opt.start ?? 8.75 * 3600, drivers: [], jobs: new Map(), depot: at[depot], watched: null, events: [] };
    let nextId = 4801, nextIncident = 0;
    const busy = new Set();
    const used = new Set();
    const customer = () => { let n; do n = `${pick(GIVEN)} ${pick(FAMILY)}`; while (used.has(n) && used.size < 200); used.add(n); return n; };

    sim.drivers = DRIVERS.map((name, i) => ({
      id: `D${String(i + 1).padStart(2, '0')}`, name, first: name.split(' ')[0], plate: plate(r), zone: zones[i % zones.length],
      state: 'load', target: null, leg: null, tau: 0, hold: 0, stillSince: null, dwell: 0, queue: [], node: depot, done: 0, batch: 0, finish: 0,
    }));

    function batch(d, outAt) {
      const n = 6 + Math.floor(r() * 4), mine = [];
      for (let tries = 0; mine.length < n && tries < 400; tries++) {
        const node = pick(d.zone);
        if (!busy.has(node) && mine.every(m => metres(at[m], at[node]) > 90)) mine.push(node);
      }
      // nearest first, starting from the depot
      const order = []; let here = at[depot];
      while (mine.length) { let b = 0; mine.forEach((m, i) => { if (metres(at[m], here) < metres(at[mine[b]], here)) b = i; }); order.push(mine.splice(b, 1)[0]); here = at[order.at(-1)]; }
      let cursor = outAt, prev = depot;
      d.queue = order.map(node => {
        busy.add(node);
        const L = leg(prev, node), eta = cursor + L.dur, start = Math.floor((eta - 1200) / 1800) * 1800, dwell = 100 + Math.floor(r() * 140);
        cursor = eta + dwell; prev = node;
        const job = {
          id: nextId++, customer: customer(), street: label[node], node, at: at[node], slot: [start, start + 3600], dwell,
          created: outAt - LOAD - (40 + Math.floor(r() * 170)) * 60, outAt, driver: d, status: 'queued', eta, late: 0,
          nextAt: null, arrivedAt: null, deliveredAt: null, sign: r(),
        };
        sim.jobs.set(job.id, job);
        return job;
      });
      d.done = 0; d.batch = d.queue.length;
    }
    function startNext(d) {
      d.tau = 0; d.state = 'drive';
      if (d.queue.length) { const j = d.queue[0]; j.status = 'next'; j.nextAt = sim.t; d.target = j; d.leg = leg(d.node, j.node); }
      else { d.target = null; d.leg = leg(d.node, depot); }
    }
    function arrive(d) {
      d.rest = where(d.leg, d.leg.dur);
      d.node = d.leg.end;
      if (d.target) { const j = d.target; j.status = 'stop'; j.arrivedAt = sim.t; d.state = 'stop'; d.dwell = j.dwell; }
      else { d.state = 'load'; d.dwell = LOAD; batch(d, sim.t + LOAD); }
    }
    function finishStop(d) {
      const j = d.queue.shift();
      j.status = 'delivered'; j.deliveredAt = sim.t; busy.delete(j.node); d.done++;
      sim.events.push({ type: 'delivered', job: j });
      startNext(d);
    }
    function advance(d, h) {
      for (let rem = h, guard = 0; rem > 1e-9 && guard < 50; guard++) {
        if (d.state === 'drive') {
          if (d.hold > 0) { const u = Math.min(d.hold, rem); d.hold -= u; rem -= u; if (d.hold <= 1e-9) { d.hold = 0; d.stillSince = null; } continue; }
          const u = Math.min(d.leg.dur - d.tau, rem); d.tau += u; rem -= u;
          if (d.tau >= d.leg.dur - 1e-9) arrive(d);
        } else {
          const u = Math.min(d.dwell, rem); d.dwell -= u; rem -= u;
          if (d.dwell <= 1e-9) { if (d.state === 'stop') finishStop(d); else startNext(d); }
        }
      }
    }

    // Arrival times for every job still to do, from where each van is now
    function plan(d) {
      let cursor = sim.t, prev = d.node, k = 0;
      if (d.state === 'drive') { cursor += d.hold + d.leg.dur - d.tau; prev = d.leg.end; if (d.target) { d.target.eta = cursor; cursor += d.target.dwell; k = 1; } }
      else if (d.state === 'stop') { d.queue[0].eta = d.queue[0].arrivedAt; cursor += d.dwell; k = 1; }
      else cursor += d.dwell;
      for (; k < d.queue.length; k++) { const j = d.queue[k], L = leg(prev, j.node); j.eta = cursor + L.dur; cursor = j.eta + j.dwell; prev = j.node; }
      for (const j of d.queue) j.late = Math.max(0, Math.round((j.eta - j.slot[1]) / 60));
      d.finish = cursor;
    }
    sim.plan = () => sim.drivers.forEach(plan);

    // Where a van is right now
    sim.locate = d => {
      if (d.state === 'drive') return where(d.leg, d.tau);
      const street = d.state === 'stop' ? d.queue[0].street : 'Depot';
      if (d.state === 'stop' && d.rest) return { ...d.rest, kmh: 0, street, seg: 0 };
      const i = sim.drivers.indexOf(d), p = at[depot];   // parked side by side at the depot
      return { lng: p[0] + ((i % 4) - 1.5) * 14 / KX, lat: p[1] + (Math.floor(i / 4) - 1) * 12 / KY, heading: 90, kmh: 0, street, seg: 0 };
    };
    // The road still to drive on the current leg, from the van onwards
    sim.ahead = d => {
      if (d.state !== 'drive') return [];
      const p = where(d.leg, d.tau);
      return [[p.lng, p.lat], ...d.leg.pts.slice(p.seg + 1)];
    };
    sim.route = (from, to) => leg(from, to).pts;
    sim.stopsBefore = j => (j.status === 'delivered' ? 0 : Math.max(0, j.driver.queue.indexOf(j)));
    sim.still = d => (d.hold > 0 && d.stillSince != null ? sim.t - d.stillSince : 0);

    // ------------------------------------------------------------ moving a job to another driver
    // A job can move unless its van is already heading to it or is there.
    sim.movable = j => j.status === 'queued' && j.driver.queue.indexOf(j) > (j.driver.state === 'load' ? -1 : 0);
    function trial(d, j, p) {             // arrival time if j went into d's queue at p, and lateness that causes
      const q = d.queue.slice(); q.splice(p, 0, j);
      let cursor = sim.t, prev = d.node, k = 0, late = 0, arr = 0;
      if (d.state === 'drive') { cursor += d.hold + d.leg.dur - d.tau; prev = d.leg.end; if (d.target) { cursor += d.target.dwell; k = 1; } }
      else if (d.state === 'stop') { cursor += d.dwell; k = 1; }
      else cursor += d.dwell;
      for (; k < q.length; k++) {
        const x = q[k], eta = cursor + leg(prev, x.node).dur;
        if (x === j) arr = eta; else late += Math.max(0, eta - x.slot[1]) - Math.max(0, x.eta - x.slot[1]);
        cursor = eta + x.dwell; prev = x.node;
      }
      return { eta: arr, others: Math.max(0, Math.round(late / 60)), added: cursor - d.finish };
    }
    sim.options = j => {
      if (!sim.movable(j)) return [];
      const list = [];
      for (const d of sim.drivers) {
        if (d === j.driver || !d.queue.length || (d.state === 'drive' && !d.target)) continue;
        const first = d.state === 'load' ? 0 : 1, crow = [];
        for (let p = first; p <= d.queue.length; p++) {
          const a = p === 0 ? at[depot] : d.queue[p - 1].at, b = d.queue[p]?.at;
          crow.push([p, metres(a, j.at) + (b ? metres(j.at, b) - metres(a, b) : 0)]);
        }
        crow.sort((x, y) => x[1] - y[1]);
        let best = null;
        for (const [p] of crow.slice(0, 2)) {
          const t = trial(d, j, p), score = Math.max(0, t.eta - j.slot[1]) * 3 + t.others * 180 + t.added;
          if (!best || score < best.score) best = { driver: d, pos: p, ...t, late: Math.max(0, Math.round((t.eta - j.slot[1]) / 60)), score };
        }
        if (best) list.push(best);
      }
      return list.sort((a, b) => a.score - b.score);
    };
    sim.reassign = (j, d) => {
      const o = sim.options(j).find(x => x.driver === d);
      if (!o) return null;
      const from = j.driver;
      from.queue.splice(from.queue.indexOf(j), 1); from.batch--;
      d.queue.splice(o.pos, 0, j); d.batch++;
      j.driver = d; j.outAt = Math.min(j.outAt, sim.t);
      plan(from); plan(d);
      return { from, to: d, eta: j.eta };
    };

    // ------------------------------------------------------------ the clock
    // A van now and then stops for a while (traffic, a loading bay queue),
    // so some jobs fall behind and the board has something to flag.
    function incident(minQueue, seconds) {
      const fit = sim.drivers.filter(d => d.state === 'drive' && d.target && d.hold === 0 && d.queue.length >= minQueue && d !== sim.watched?.driver);
      if (!fit.length) return null;
      const d = fit.reduce((a, b) => (b.queue.length > a.queue.length ? b : a));
      d.hold = seconds; d.stillSince = sim.t;
      return d;
    }
    let sincePlan = 0;
    function tick(h) {
      sim.t += h;
      for (const d of sim.drivers) advance(d, h);
      if (nextIncident && sim.t >= nextIncident) { incident(3, (11 + r() * 9) * 60); nextIncident = sim.t + (22 + r() * 14) * 60; }
      if ((sincePlan += h) >= 1) { sincePlan = 0; sim.plan(); }
      // keep the list to the last three hours
      for (const [id, j] of sim.jobs) if (j.status === 'delivered' && sim.t - j.deliveredAt > 3 * 3600 && j !== sim.watched) sim.jobs.delete(id);
    }
    sim.step = seconds => { for (let left = seconds; left > 1e-9;) { const h = Math.min(left, 1); left -= h; tick(h); } };

    // Customer's link: an order with three stops before it
    sim.pickWatch = (avoid) => {
      sim.plan();
      for (const want of [3, 4, 2, 5, 1]) {
        const fit = sim.drivers.filter(d => d.state === 'drive' && d.target && d.hold === 0 && d.queue.length > want && !d.queue[want].late && d.queue[want] !== avoid);
        if (fit.length) return (sim.watched = fit[Math.floor(r() * fit.length)].queue[want]);
      }
      return (sim.watched = [...sim.jobs.values()].find(j => j.status === 'queued') ?? null);
    };

    // ------------------------------------------------------------ the morning so far
    sim.drivers.forEach((d, i) => { d.dwell = LOAD + i * 150; batch(d, sim.t + d.dwell); });
    sim.step((opt.warm ?? 95) * 60);
    sim.events.length = 0;
    sim.plan();
    sim.start = sim.t;
    incident(4, 24 * 60);
    nextIncident = sim.t + 18 * 60;
    sim.plan();
    return sim;
  }

  g.createSim = createSim;
  if (typeof module !== 'undefined') module.exports = { createSim };
})(typeof window !== 'undefined' ? window : globalThis);
