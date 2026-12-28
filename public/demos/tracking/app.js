/* Live tracking demo: the page. Two views of one simulated delivery day
   (sim.js): the link a customer opens, and the dispatcher's board. The map
   is MapLibre with tiles from this folder (map/), so nothing loads from
   another site; vans, routes and stops are drawn on a canvas above it. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wideQ = matchMedia('(min-width: 1180px)');
  const R = window.ROADS;
  const sim = window.createSim(R);
  let watched = sim.pickWatch();

  // ------------------------------------------------------------ words and numbers
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const roundMin = s => Math.round(s / 60) * 60;
  const ampm = s => { s = roundMin(s); let h = Math.floor(s / 3600) % 24; const m = Math.floor(s / 60) % 60, pm = h >= 12; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${pm ? 'pm' : 'am'}`; };
  const hm = s => { s = roundMin(s); return `${Math.floor(s / 3600) % 24}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; };
  const slotText = j => `${hm(j.slot[0])}–${hm(j.slot[1])}`;
  const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const minsTo = s => Math.max(1, Math.round((s - sim.t) / 60));
  const short = name => { const [a, b] = name.split(' '); return `${a} ${b[0]}.`; };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  function text(el, v) { if (typeof el === 'string') el = $(el); if (el.textContent !== v) el.textContent = v; }
  // Replace a block's HTML only when it changed, and keep keyboard focus on the same control
  function patch(el, html) {
    if (el._html === html) return;
    const key = el.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    el.innerHTML = html; el._html = html;
    if (key) el.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------ state
  let view = 'customer', paused = false, rate = calm.matches ? 10 : 30;
  let filter = 'open', selJob = null, selDriver = null, sideMode = 'drivers', from = 'jobs', follow = true;
  const RATES = [10, 30, 60];

  let C = {};
  const dark = () => root.dataset.theme !== 'light';
  function readColours() { const cs = getComputedStyle(root); for (const k of ['bg', 'card', 'card2', 'ink', 'dim', 'faint', 'line', 'blue', 'pink', 'gold', 'green']) C[k] = cs.getPropertyValue('--' + k).trim(); }
  const alpha = (hex, a) => {
    let h = hex.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join('');
    const n = parseInt(h, 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`;
  };
  readColours();

  // ------------------------------------------------------------ map
  const ATTR = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a>';
  const mapEl = $('map');
  let map = null, ov = null, ctx = null, ready = false, nav = null;
  const cams = {};

  async function loadTile(params, abort) {
    const empty = { data: new ArrayBuffer(0) };
    const res = await fetch(`map/${params.url.slice(8)}.pbf`, { signal: abort.signal });
    if (!res.ok) return empty;
    const buf = await res.arrayBuffer(), b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
    if (b[0] === 0x1f && b[1] === 0x8b) return { data: await new Response(new Response(buf).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() };
    if (b[0] === 0x3c) return empty;      // a web page (the site's "not found"), not a tile
    return { data: buf };
  }
  function style() {
    const c = dark()
      ? { land: '#0e0e17', park: '#0f1d18', water: '#0d1931', build: '#181824', minor: '#20202e', mid: '#2b2b3c', major: '#3b3652', casing: '#0e0e17', text: '#9e9eb2', halo: '#0e0e17', area: '#b8b8ca' }
      : { land: '#f1eff7', park: '#dcebd7', water: '#c7d5f4', build: '#e4e1ed', minor: '#ffffff', mid: '#ffffff', major: '#fbefcf', casing: '#d8d3e6', text: '#5e5a79', halo: '#ffffff', area: '#4a4566' };
    const w = (a, b, e) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 14, b, 18, e];
    const cls = list => ['in', ['get', 'class'], ['literal', list]], notTunnel = ['!=', ['get', 'brunnel'], 'tunnel'];
    const road = (id, filter, color, width, minzoom = 0) => ({ id, type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom, filter: ['all', filter, notTunnel], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width } });
    const minor = cls(['minor', 'service']), mid = cls(['secondary', 'tertiary']), major = cls(['motorway', 'trunk', 'primary']);
    return {
      version: 8,
      sources: { osm: { type: 'vector', tiles: ['tiles://{z}/{x}/{y}'], minzoom: 11, maxzoom: 14, bounds: R.bounds, attribution: ATTR } },
      layers: [
        { id: 'land', type: 'background', paint: { 'background-color': c.land } },
        { id: 'park', type: 'fill', source: 'osm', 'source-layer': 'park', paint: { 'fill-color': c.park } },
        { id: 'green', type: 'fill', source: 'osm', 'source-layer': 'landcover', paint: { 'fill-color': c.park } },
        { id: 'water', type: 'fill', source: 'osm', 'source-layer': 'water', paint: { 'fill-color': c.water } },
        { id: 'building', type: 'fill', source: 'osm', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': c.build, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, 1] } },
        road('minor-case', minor, c.casing, w(0, 2.6, 14), 13), road('mid-case', mid, c.casing, w(1.4, 5, 22)), road('major-case', major, c.casing, w(2, 6.5, 28)),
        road('minor', minor, c.minor, w(0, 1.6, 11), 13), road('mid', mid, c.mid, w(.8, 3.4, 18)), road('major', major, c.major, w(1.2, 4.8, 24)),
        { id: 'names', type: 'symbol', source: 'osm', 'source-layer': 'transportation_name', minzoom: 15, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-size': 11.5, 'text-font': ['Inter'] }, paint: { 'text-color': c.text, 'text-halo-color': c.halo, 'text-halo-width': 1.5 } },
        { id: 'areas', type: 'symbol', source: 'osm', 'source-layer': 'place', minzoom: 12, maxzoom: 16, filter: ['!=', ['get', 'class'], 'city'], layout: { 'text-field': ['get', 'name'], 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 10.5, 15, 12.5], 'text-font': ['Inter'], 'text-transform': 'uppercase', 'text-letter-spacing': .08, 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99], 'text-padding': 10, 'text-max-width': 8 }, paint: { 'text-color': c.area, 'text-halo-color': c.halo, 'text-halo-width': 1.4, 'text-opacity': .75 } },
      ],
    };
  }
  function fail() { const m = $('msg'); if (m) m.textContent = 'The map could not start here: it needs WebGL. The lists still work.'; }
  function initMap() {
    if (!window.maplibregl) return fail();
    try {
      maplibregl.setWorkerUrl(new URL('vendor/maplibre/maplibre-gl-csp-worker.js', location.href).href);
      maplibregl.addProtocol('tiles', loadTile);
      const [w, s, e, n] = R.bounds;
      map = new maplibregl.Map({
        container: mapEl, style: style(), bounds: R.roads, maxBounds: [[w, s], [e, n]], minZoom: 11, maxZoom: 18,
        dragRotate: false, pitchWithRotate: false, touchPitch: false, renderWorldCopies: false, attributionControl: { compact: false }, fadeDuration: calm.matches ? 0 : 200,
      });
    } catch (err) { return fail(); }
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    map.getCanvas().setAttribute('aria-label', 'Map. The lists beside it have the same jobs and drivers as buttons.');
    ov = document.createElement('canvas'); ov.className = 'overlay'; ov.setAttribute('aria-hidden', 'true');
    mapEl.appendChild(ov); ctx = ov.getContext('2d');
    if (view === 'dispatch') addNav();
    map.on('load', () => { ready = true; $('msg')?.remove(); placeCamera(); });
    map.on('render', draw);
    map.on('click', onClick);
    map.on('mousemove', ev => hover(ev.point));
    map.on('mouseout', () => hover(null));
    map.on('movestart', ev => { if (ev.originalEvent && view === 'customer') { follow = false; $('recenter').hidden = false; } });
    map.on('error', ev => { if (ev?.error?.name !== 'AbortError' && !ready) fail(); });
  }
  function addNav() { if (map && !nav) { nav = new maplibregl.NavigationControl({ showCompass: false }); map.addControl(nav, 'top-right'); } }
  function dropNav() { if (map && nav) { map.removeControl(nav); nav = null; } }

  // ------------------------------------------------------------ cameras
  function custPadding() {
    const h = mapEl.clientHeight, w = mapEl.clientWidth, v = Math.min(60, h * .16), s = Math.min(48, w * .12);
    return { top: v + 12, bottom: v, left: s, right: s };
  }
  function customerCam() {
    if (!watched) return null;
    const j = watched, p = sim.locate(j.driver), b = new maplibregl.LngLatBounds(j.at, j.at);
    if (j.status !== 'delivered') b.extend([p.lng, p.lat]);
    return map.cameraForBounds(b, { padding: custPadding(), maxZoom: 16 });
  }
  function snapCustomer() { if (!ready) return; const cam = customerCam(); if (cam) map.jumpTo({ center: cam.center, zoom: cam.zoom }); }
  function followCustomer(dt) {
    if (view !== 'customer' || !follow || !watched || map.isMoving()) return;
    const cam = customerCam();
    if (!cam) return;
    const c = map.getCenter(), z = map.getZoom(), t = maplibregl.LngLat.convert(cam.center);
    if (calm.matches) {             // no gliding: move only when the van is about to leave the view
      const p = sim.locate(watched.driver), q = map.project([p.lng, p.lat]), w = mapEl.clientWidth, h = mapEl.clientHeight;
      const out = q.x < w * .12 || q.x > w * .88 || q.y < h * .12 || q.y > h * .88;
      if (out || Math.abs(cam.zoom - z) > 1.2) map.jumpTo({ center: t, zoom: cam.zoom });
      return;
    }
    const a = 1 - Math.exp(-dt * 2.2), dz = cam.zoom - z, dx = t.lng - c.lng, dy = t.lat - c.lat;
    if (Math.abs(dz) < .002 && Math.abs(dx) < 2e-6 && Math.abs(dy) < 2e-6) return;
    map.jumpTo({ center: [c.lng + dx * a, c.lat + dy * a], zoom: z + dz * a });
  }
  function frameDriver(d, j) {
    if (!ready || view !== 'dispatch') return;
    const p = sim.locate(d), b = new maplibregl.LngLatBounds([p.lng, p.lat], [p.lng, p.lat]);
    for (const x of d.queue) b.extend(x.at);
    if (j) b.extend(j.at);
    const w = mapEl.clientWidth, h = mapEl.clientHeight, side = Math.min(60, w * .1);   // clear of the legend and zoom buttons
    map.fitBounds(b, { padding: { top: Math.min(64, h * .22), bottom: Math.min(48, h * .16), left: side, right: side + 34 }, maxZoom: 15.5, duration: calm.matches ? 0 : 700 });
  }
  function placeCamera() {
    if (!ready) return;
    if (view === 'dispatch') { if (cams.dispatch) map.jumpTo(cams.dispatch); else map.fitBounds(R.roads, { padding: 12, duration: 0 }); }
    else { follow = true; $('recenter').hidden = true; snapCustomer(); }
  }

  // ------------------------------------------------------------ drawing on the map
  let hits = [];
  const P = p => map.project(p);
  function path(pts) { ctx.beginPath(); pts.forEach((p, i) => { const q = P(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); }
  function route(pts, color, width, dashed) {
    if (pts.length < 2) return;
    path(pts); ctx.lineJoin = ctx.lineCap = 'round';
    if (dashed) { ctx.setLineDash([2, width * 2.6]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); ctx.setLineDash([]); return; }
    ctx.strokeStyle = C.bg; ctx.lineWidth = width + 4; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function van(x, y, heading, color, k, ring) {
    if (ring) { ctx.beginPath(); ctx.arc(x, y, 19 * k, 0, 7); ctx.fillStyle = alpha(color, .16); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate((heading - map.getBearing()) * Math.PI / 180); ctx.scale(k, k);
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 4;
    rr(-7, -12, 14, 24, 4); ctx.fillStyle = color; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = 1.6; ctx.strokeStyle = dark() ? '#07070c' : '#ffffff'; ctx.stroke();
    rr(-5.2, -9, 10.4, 5, 1.6); ctx.fillStyle = dark() ? 'rgba(7,7,12,.7)' : 'rgba(255,255,255,.9)'; ctx.fill();
    ctx.restore();
  }
  function pin(x, y, color, done) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-3, -7, -12, -12, -12, -22); ctx.arc(0, -22, 12, Math.PI, 0); ctx.bezierCurveTo(12, -12, 3, -7, 0, 0); ctx.closePath();
    ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 5; ctx.fillStyle = color; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 2; ctx.strokeStyle = dark() ? '#07070c' : '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff';
    if (done) { ctx.beginPath(); ctx.moveTo(-5, -22); ctx.lineTo(-1.5, -18.5); ctx.lineTo(5.5, -26); ctx.lineWidth = 2.6; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-6.5, -21.5); ctx.lineTo(0, -28); ctx.lineTo(6.5, -21.5); ctx.lineTo(4.6, -21.5); ctx.lineTo(4.6, -16); ctx.lineTo(-4.6, -16); ctx.lineTo(-4.6, -21.5); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function numbered(x, y, n, color, k, chosen) {
    const r = 10 * k;
    if (chosen) { ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 7); ctx.fillStyle = alpha(C.pink, .22); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.pink; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.card; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = color; ctx.font = `600 ${Math.round(11 * k)}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x, y + .5);
  }
  // A name tag under a van; skipped when it would cover a tag already drawn
  function tag(x, y, label, placed) {
    ctx.font = '600 11.5px Inter, sans-serif'; const w = ctx.measureText(label).width + 12;
    if (placed) {
      if (placed.some(r => x - w / 2 < r[2] + 2 && x + w / 2 > r[0] - 2 && y < r[3] + 2 && y + 19 > r[1] - 2)) return;
      placed.push([x - w / 2, y, x + w / 2, y + 19]);
    }
    rr(x - w / 2, y, w, 19, 9.5); ctx.fillStyle = alpha(C.card, .92); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = C.line; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y + 10);
  }
  const vanColour = d => (d.queue.some(j => j.late) ? C.gold : d.state === 'load' || (d.state === 'drive' && !d.target) ? C.faint : C.blue);

  function draw() {
    if (!ready || !ctx) return;
    const w = mapEl.clientWidth, h = mapEl.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) { ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    hits = [];
    const z = map.getZoom(), k = Math.min(1.25, Math.max(.8, .8 + (z - 12) * .14));
    if (view === 'customer') drawCustomer(k); else drawDispatch(k, z);
  }
  function drawCustomer(k) {
    const j = watched;
    if (!j) return;
    const d = j.driver, p = sim.locate(d), done = j.status === 'delivered';
    if (j.status === 'next') route(sim.ahead(d), C.blue, 5);
    const at = P(j.at);
    pin(at.x, at.y, done ? C.green : C.pink, done);
    const q = P([p.lng, p.lat]);
    if (!calm.matches && !paused && d.state === 'drive') {
      const f = (performance.now() / 1600) % 1;
      ctx.beginPath(); ctx.arc(q.x, q.y, 12 + f * 22, 0, 7); ctx.fillStyle = alpha(C.blue, .22 * (1 - f)); ctx.fill();
    }
    van(q.x, q.y, p.heading, C.blue, k * 1.15, false);
  }
  function drawDispatch(k, z) {
    const dp = P(sim.depot);
    rr(dp.x - 9, dp.y - 9, 18, 18, 4); ctx.fillStyle = C.card; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.faint; ctx.stroke();
    ctx.fillStyle = C.faint; ctx.font = '700 10px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', dp.x, dp.y + .5);
    const d = selDriver;
    for (const j of sim.jobs.values()) {
      if (j.status === 'delivered' || (d && j.driver === d)) continue;
      const q = P(j.at);
      ctx.beginPath(); ctx.arc(q.x, q.y, (j.late ? 4.2 : 3.2) * k, 0, 7); ctx.fillStyle = j.late ? C.gold : alpha(C.blue, .5); ctx.fill();
      hits.push({ x: q.x, y: q.y, r: 10, job: j });
    }
    if (d) {
      const startAt = (d.state === 'drive' && d.target) || d.state === 'stop' ? 1 : 0;
      let prev = d.state === 'drive' ? d.leg.end : d.node;
      for (let i = startAt; i < d.queue.length; i++) { route(sim.route(prev, d.queue[i].node), alpha(C.blue, .85), 3, true); prev = d.queue[i].node; }
      route(sim.ahead(d), d.queue.some(j => j.late) && d.target?.late ? C.gold : C.blue, 5);
      d.queue.forEach((j, i) => { const q = P(j.at); numbered(q.x, q.y, i + 1, j.late ? C.gold : C.blue, k, j === selJob); hits.push({ x: q.x, y: q.y, r: 14, job: j }); });
    }
    if (selJob && selJob.driver !== d) { const q = P(selJob.at); pin(q.x, q.y, C.pink, false); }
    if (selJob && selJob.status === 'delivered') { const q = P(selJob.at); pin(q.x, q.y, C.green, true); }
    const shown = sim.drivers.map(v => { const p = sim.locate(v); return { v, p, q: P([p.lng, p.lat]) }; });
    for (const { v, p, q } of shown) { van(q.x, q.y, p.heading, vanColour(v), k, v === selDriver); hits.push({ x: q.x, y: q.y, r: 18, driver: v }); }
    const placed = [];
    if (z >= 12.8) tag(dp.x, dp.y + 13, 'Depot', placed);
    const rank = v => (v === d ? 2 : v.queue.some(j => j.late) ? 1 : 0);
    for (const { v, q } of shown.sort((a, b) => rank(b.v) - rank(a.v))) if (z >= 12.8 || v === d) tag(q.x, q.y + 15 * k, v.first, placed);
  }
  function hitAt(pt) {
    let best = null, bd = 1e9;
    for (const h of hits) { const dd = Math.hypot(h.x - pt.x, h.y - pt.y) - (h.driver ? 6 : 0); if (dd < h.r && dd < bd) { bd = dd; best = h; } }
    return best;
  }
  function onClick(ev) {
    if (view !== 'dispatch') return;
    const h = hitAt(ev.point);
    if (h?.driver) selectDriver(h.driver, false, 'map');
    else if (h?.job) selectJob(h.job, false, 'map');
  }
  function hover(pt) {
    const tip = $('tip'), h = pt && view === 'dispatch' ? hitAt(pt) : null;
    if (map) map.getCanvas().style.cursor = h ? 'pointer' : '';
    tip.hidden = !h;
    if (!h) return;
    tip.textContent = h.driver ? `${h.driver.name} · ${status(h.driver)}` : `#${h.job.id} ${h.job.customer} · ${h.job.late ? `about ${h.job.late} min late` : `around ${hm(h.job.eta)}`}`;
    const x = Math.min(pt.x + 14, mapEl.clientWidth - tip.offsetWidth - 6), y = pt.y + 16 + tip.offsetHeight > mapEl.clientHeight ? pt.y - tip.offsetHeight - 10 : pt.y + 16;
    tip.style.transform = `translate(${Math.max(4, x)}px,${y}px)`;
  }

  // ------------------------------------------------------------ top bar
  function setView(v) {
    if (v !== 'customer' && v !== 'dispatch') v = 'customer';
    if (ready) cams[view] = { center: map.getCenter(), zoom: map.getZoom() };
    view = v;
    for (const [id, on] of [['customer', v === 'customer'], ['dispatch', v === 'dispatch']]) {
      const tab = $('tab-' + id), sec = $('v-' + id);
      tab.setAttribute('aria-selected', on); tab.tabIndex = on ? 0 : -1;
      sec.classList.toggle('on', on); sec.hidden = !on;
    }
    (v === 'customer' ? $('cslot') : $('dslot')).appendChild(mapEl);
    if (v === 'dispatch') addNav(); else dropNav();
    hover(null);
    if (map) { map.resize(); placeCamera(); }
    try { history.replaceState(null, '', '#' + v); } catch (e) { /* a sandboxed frame may refuse */ }
    render();
  }
  function tabKeys(list, choose) {
    list.addEventListener('keydown', ev => {
      if (!/^(ArrowLeft|ArrowRight|Home|End)$/.test(ev.key)) return;
      const tabs = [...list.querySelectorAll('[role=tab]')], i = tabs.indexOf(document.activeElement);
      const n = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      ev.preventDefault(); tabs[n].focus(); choose(tabs[n]);
    });
  }
  $('tab-customer').onclick = () => setView('customer');
  $('tab-dispatch').onclick = () => setView('dispatch');
  tabKeys($('switch'), t => setView(t.id.slice(4)));
  function setPaused(p) {
    paused = p;
    $('play').setAttribute('aria-label', p ? 'Play the demo' : 'Pause the demo'); $('play').title = p ? 'Play' : 'Pause';
    $('play-icon').setAttribute('d', p ? 'M4 2.5v11l9-5.5z' : 'M4 2.5h3v11H4zM9 2.5h3v11H9z');
  }
  function setRate(r) { rate = r; text('speed', `${r}×`); $('speed').setAttribute('aria-label', `Speed: ${r} times real time. Press to change.`); }
  $('play').onclick = () => setPaused(!paused);
  $('speed').onclick = () => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length]);
  setRate(rate);

  let toastTimer = 0;
  function toast(msg) { text('toast', msg); clearTimeout(toastTimer); toastTimer = setTimeout(() => text('toast', ''), 5000); }

  // ------------------------------------------------------------ customer's link
  const steps = [...$('c-steps').children];
  function another() { watched = sim.pickWatch(watched); follow = true; $('recenter').hidden = true; snapCustomer(); renderCustomer(); }
  $('another').onclick = another;
  $('another2').onclick = another;
  $('to-board').onclick = () => setView('dispatch');
  $('recenter').onclick = () => { follow = true; $('recenter').hidden = true; if (calm.matches) snapCustomer(); };
  // A made-up handwritten line: loops along a slope, then an underline
  function signature(seed) {
    let s = Math.floor(seed * 1e9) % 2147483646 + 1;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const loops = 5 + Math.floor(r() * 3), sizes = Array.from({ length: loops + 1 }, () => 7 + r() * 9), pts = [];
    for (let t = 0; t <= loops * 2 * Math.PI; t += .16) {
      const i = t / (2 * Math.PI), k = i - Math.floor(i), d = sizes[Math.floor(i)] * (1 - k) + sizes[Math.ceil(i)] * k;
      pts.push([14 + t * 3.9 - d * .9 * Math.sin(t), 46 - i * 2.2 - d * Math.cos(t) * 1.15]);
    }
    const end = pts[pts.length - 1];
    let d = 'M' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
    d += ` M${(end[0] - 8).toFixed(1)} ${(end[1] + 6).toFixed(1)} Q${(end[0] + 10).toFixed(1)} ${(end[1] + 20).toFixed(1)} 20 ${(66 + r() * 6).toFixed(1)}`;
    return d;
  }
  function renderCustomer() {
    const j = watched;
    if (!j) return;
    const d = j.driver, done = j.status === 'delivered', n = sim.stopsBefore(j);
    text('c-order', `Order #${j.id}`); text('c-for', `For ${short(j.customer)}`);
    $('c-live').hidden = done; $('pod').hidden = !done;
    if (done) {
      text('pod-title', `Delivered at ${ampm(j.deliveredAt)}`);
      text('pod-signed', `Signed by ${short(j.customer)}`);
      const sig = signature(j.sign), p = $('c-sig').firstElementChild;
      if (p.getAttribute('d') !== sig) p.setAttribute('d', sig);
    } else if (j.status === 'stop') {
      text('c-eta-label', 'Your driver is'); text('c-eta', 'Here now'); text('c-mins', d.first); text('c-mins-label', 'at your door');
    } else {
      text('c-eta-label', j.late ? 'Now arriving around' : 'Arriving around'); text('c-eta', ampm(j.eta));
      const m = minsTo(j.eta); text('c-mins', `${m} min`); text('c-mins-label', 'from now');
    }
    $('c-late').hidden = done || !j.late;
    if (j.late) text('c-late', `Running about ${j.late} min behind your time slot. Sorry for the wait.`);
    text('c-stops-text', j.status === 'stop' ? 'Handing over your parcel' : j.status === 'next' ? "You're next" : `${plural(n, 'stop', 'stops')} before yours`);
    const dots = Math.min(n, 7) + 1, dotsEl = $('c-dots');
    if (dotsEl.childElementCount !== dots) dotsEl.innerHTML = '<i class="left"></i>'.repeat(dots - 1) + '<i class="you"></i>';
    text('c-avatar', d.first[0]);
    text('c-driver', done ? `Delivered by ${d.first}` : `${d.first} is your driver`);
    text('c-plate', d.plate);
    const out = sim.t >= j.outAt, arriving = j.status === 'next' || j.status === 'stop';
    const st = [
      { done: true, time: ampm(j.created), note: '' },
      { done: out, now: !out, time: out ? ampm(j.outAt) : '', note: out ? '' : 'Getting ready at the depot' },
      { done: done, now: arriving, time: j.nextAt ? ampm(j.nextAt) : '', note: j.status === 'next' ? `${d.first} is on the way to you` : j.status === 'stop' ? 'At your address' : done ? '' : `After ${plural(n, 'more stop', 'more stops')}` },
      { done, time: done ? ampm(j.deliveredAt) : '', note: done ? 'Signed for' : `Expected around ${ampm(j.eta)}` },
    ];
    st.forEach((s, i) => {
      const li = steps[i];
      li.classList.toggle('done', !!s.done); li.classList.toggle('now', !!s.now && !s.done);
      text(li.querySelector('time'), s.time);
      const small = li.querySelector('small'); if (small) text(small, s.note);
    });
    text('c-addr-label', done ? 'Delivered to' : 'Delivering to'); text('c-addr', j.street); text('c-slot', `${ampm(j.slot[0])} to ${ampm(j.slot[1])}`);
  }

  // ------------------------------------------------------------ dispatch: jobs
  const rows = new Map();
  const LINK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" stroke-linecap="round"/></svg>';
  function jobRow(j) {
    const li = document.createElement('li');
    li.innerHTML = `<button class="jmain"><span class="jid">#${j.id}</span><span class="jname"></span><span class="jeta"></span><span class="jsub"></span><span class="jstate"></span></button><button class="jlink" aria-label="Open the customer's link for job ${j.id}">${LINK_ICON}<span>Link</span></button>`;
    const main = li.firstChild, [, name, eta, sub, state] = main.children;
    name.textContent = j.customer;
    main.onclick = () => selectJob(j, true, 'jobs');
    li.lastChild.onclick = () => openLink(j);
    return { li, main, eta, sub, state, j };
  }
  function fillRow(r) {
    const j = r.j, d = j.driver, done = j.status === 'delivered';
    text(r.eta, hm(done ? j.deliveredAt : j.eta));
    text(r.sub, `${j.street} · ${slotText(j)}`);
    let s, cls = '';
    if (done) { const late = Math.round((j.deliveredAt - j.slot[1]) / 60); s = late > 0 ? `Delivered by ${d.first}, ${late} min late` : `Delivered by ${d.first}`; cls = late > 0 ? 'warn' : 'ok'; }
    else if (j.late) { s = `At risk · about ${j.late} min late · ${d.first}`; cls = 'warn'; }
    else if (j.status === 'stop') s = `${d.first} is there now`;
    else if (j.status === 'next') s = `${d.first} is on the way`;
    else s = `${d.first} · ${ordinal(d.queue.indexOf(j) + 1)} stop`;
    text(r.state, s);
    if (r.state.className !== 'jstate ' + cls) r.state.className = 'jstate ' + cls;
    r.li.classList.toggle('risk', !done && j.late > 0);
    r.li.classList.toggle('cur', j === selJob);
    r.main.setAttribute('aria-current', j === selJob ? 'true' : 'false');
  }
  function renderJobs() {
    const all = [...sim.jobs.values()];
    let open = 0, risk = 0, done = 0;
    for (const j of all) { if (j.status === 'delivered') done++; else { open++; if (j.late) risk++; } }
    for (const b of $('chips').children) { const n = { open, risk, done }[b.dataset.f]; text(b.lastElementChild, String(n)); b.setAttribute('aria-pressed', b.dataset.f === filter); }
    text('jcount', filter === 'done' ? 'Latest first' : filter === 'risk' ? 'By time slot' : 'At risk first, then by slot');
    if (view !== 'dispatch') return;
    const show = all.filter(j => (filter === 'done' ? j.status === 'delivered' : j.status !== 'delivered' && (filter === 'open' || j.late)))
      .sort(filter === 'done' ? (a, b) => b.deliveredAt - a.deliveredAt : (a, b) => (b.late > 0) - (a.late > 0) || a.slot[1] - b.slot[1] || a.id - b.id);
    const list = $('joblist'), keep = new Set(show.map(j => j.id)), focus = document.activeElement;
    for (const [id, r] of rows) if (!keep.has(id)) { r.li.remove(); if (!sim.jobs.has(id)) rows.delete(id); }
    let prev = null;
    for (const j of show) {
      let r = rows.get(j.id);
      if (!r) rows.set(j.id, (r = jobRow(j)));
      fillRow(r);
      const want = prev ? prev.nextSibling : list.firstChild;
      if (r.li !== want) list.insertBefore(r.li, want);
      prev = r.li;
    }
    if (focus && focus !== document.activeElement && document.contains(focus)) focus.focus({ preventScroll: true });
    $('jempty').hidden = show.length > 0;
    text('jempty', filter === 'risk' ? 'No job is at risk right now.' : 'No jobs here right now.');
  }
  $('chips').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; filter = b.dataset.f; $('jobscroll').scrollTop = 0; renderJobs(); };

  // ------------------------------------------------------------ dispatch: drivers, details
  function status(d) {
    if (d.state === 'load') return 'Loading at the depot';
    if (d.state === 'stop') return `At a stop on ${d.queue[0].street}`;
    if (d.hold > 0) return `Stopped for ${Math.max(1, Math.round(sim.still(d) / 60))} min on ${sim.locate(d).street || 'a side road'}`;
    if (!d.target) return 'Heading back to the depot';
    return `Driving to ${d.target.street}`;
  }
  const drows = sim.drivers.map(d => {
    const li = document.createElement('li');
    li.innerHTML = '<button class="drv"><i class="dot"></i><b></b><span class="plate"></span><span class="dsub"></span><span class="bar"><i></i></span><span class="dcount"></span></button>';
    const b = li.firstChild, [, name, plate, sub, bar, count] = b.children;
    name.textContent = d.name; plate.textContent = d.plate;
    b.onclick = () => selectDriver(d, true, 'drivers');
    $('drvlist').append(li);
    return { d, b, sub, bar: bar.firstChild, count };
  });
  function renderDrivers() {
    text('dcount', `${sim.drivers.length} vans`);
    for (const r of drows) {
      const d = r.d, late = d.queue.filter(j => j.late).length;
      r.b.style.setProperty('--c', vanColour(d));
      text(r.sub, status(d));
      r.sub.classList.toggle('warn', d.hold > 0);
      r.bar.style.width = `${d.batch ? Math.round(d.done / d.batch * 100) : 0}%`;
      text(r.count, `${d.done} of ${d.batch} done` + (late ? ` · ${late} at risk` : ''));
      r.count.classList.toggle('warn', late > 0);
    }
  }
  function backLabel() { return from === 'driver' ? `${selDriver?.first ?? 'Driver'}'s stops` : from === 'jobs' && !wideQ.matches ? 'Jobs' : 'All drivers'; }
  function jobHtml(j) {
    const d = j.driver, pos = d.queue.indexOf(j), done = j.status === 'delivered';
    const state = done ? `Delivered by ${d.first}` : j.status === 'stop' ? `${d.first} is there now` : j.status === 'next' ? `${d.first} is on the way` : `${ordinal(pos + 1)} stop for ${d.first}`;
    let h = `<button class="back" data-k="back">← ${esc(backLabel())}</button>
      <p class="kicker">Job #${j.id}</p><h3>${esc(j.customer)}</h3><p class="where">${esc(j.street)}</p>
      <dl><dt>Time slot</dt><dd>${slotText(j)}</dd><dt>${done ? 'Delivered' : 'Arriving'}</dt><dd>${done ? hm(j.deliveredAt) : `around ${hm(j.eta)}`}</dd>
      <dt>Driver</dt><dd>${esc(d.name)} · <span class="plate">${d.plate}</span></dd><dt>Status</dt><dd>${esc(state)}</dd></dl>`;
    if (!done && j.late) h += `<p class="note warn"><b>At risk:</b> about ${j.late} min after the time slot.${d.hold > 0 ? ` ${esc(d.first)} has not moved for ${Math.max(1, Math.round(sim.still(d) / 60))} min.` : ''}</p>`;
    if (done) { const late = Math.round((j.deliveredAt - j.slot[1]) / 60); h += `<p class="note${late > 0 ? ' warn' : ''}">${late > 0 ? `<b>Late:</b> delivered ${late} min after the time slot.` : 'Delivered within the time slot. Signature and photo are on the customer\'s link.'}</p>`; }
    h += `<button class="primary" data-k="link">Open the customer's link</button>`;
    if (!done) {
      h += '<h4>Move to another driver</h4>';
      const opts = sim.movable(j) ? sim.options(j).slice(0, 4) : [];
      if (!sim.movable(j)) h += `<p class="note">${esc(d.first)} is already ${j.status === 'stop' ? 'there' : 'on the way'}, so this job stays on the same route.</p>`;
      else if (!opts.length) h += '<p class="note">No other driver is out on a route right now.</p>';
      else h += '<div class="opts">' + opts.map((o, i) => {
        const ok = !o.late && !o.others, note = `${o.late ? `About ${o.late} min late` : 'On time'} · ${ordinal(o.pos + 1)} stop · adds ${Math.max(1, Math.round(o.added / 60))} min${o.others ? ` · makes others ${o.others} min late` : ''}`;
        return `<button class="opt${i === 0 && ok ? ' best' : ''}" data-k="o-${o.driver.id}" data-d="${o.driver.id}"><b>${esc(o.driver.name)}</b><span class="when">${hm(o.eta)}</span><small class="${ok ? 'ok' : 'warn'}">${note}</small></button>`;
      }).join('') + '</div>';
    }
    return h;
  }
  function driverHtml(d) {
    const late = d.queue.some(j => j.late), warn = late || d.hold > 0;
    const firstLeft = d.state === 'stop' ? 0 : 0;
    let h = `<button class="back" data-k="back">← All drivers</button>
      <p class="kicker">Driver · <span class="plate">${d.plate}</span></p><h3>${esc(d.name)}</h3><p class="where"${warn ? ' style="color:var(--gold);font-weight:600"' : ''}>${esc(status(d))}</p>
      <dl><dt>This run</dt><dd>${d.done} of ${d.batch} delivered</dd><dt>Last stop</dt><dd>${d.queue.length ? `around ${hm(d.finish)}` : 'done'}</dd></dl>`;
    if (!d.queue.length) return h + `<p class="note">No stops left. ${esc(d.first)} is ${d.state === 'load' ? 'loading at' : 'heading back to'} the depot.</p>`;
    h += `<h4>Stops still to do</h4><ol class="stops">` + d.queue.slice(firstLeft).map((j, i) =>
      `<li><button class="stop${j.late ? ' warn' : ''}" data-k="s-${j.id}" data-j="${j.id}"><span class="n">${i + 1}</span><span><b>${esc(j.customer)}</b><small class="${j.late ? 'warn' : ''}">${esc(j.street)} · ${j.late ? `about ${j.late} min late` : `slot ${slotText(j)}`}</small></span><time>${hm(j.eta)}</time></button></li>`).join('') + '</ol>';
    return h;
  }
  function renderSide() {
    $('drivers').hidden = sideMode !== 'drivers'; $('driver').hidden = sideMode !== 'driver'; $('job').hidden = sideMode !== 'job';
    text('dtab-side', sideMode === 'job' ? 'Job' : sideMode === 'driver' ? 'Driver' : 'Drivers');
    if (sideMode === 'drivers') renderDrivers();
    else if (sideMode === 'driver') patch($('driver'), driverHtml(selDriver));
    else patch($('job'), jobHtml(selJob));
  }
  function setTab(t) {
    $('v-dispatch').dataset.tab = t;
    for (const [id, on] of [['dtab-jobs', t === 'jobs'], ['dtab-side', t === 'side']]) { $(id).setAttribute('aria-selected', on); $(id).tabIndex = on ? 0 : -1; }
  }
  $('dtab-jobs').onclick = () => setTab('jobs');
  $('dtab-side').onclick = () => setTab('side');
  tabKeys($('dtabs'), t => setTab(t.id === 'dtab-jobs' ? 'jobs' : 'side'));
  function selectJob(j, fly, came) {
    if (came) from = came === 'driver' ? 'driver' : came;
    selJob = j; selDriver = j.driver; sideMode = 'job'; setTab('side');
    renderSide(); renderJobs();
    if (fly) frameDriver(j.driver, j);
    if (came !== 'map' && !wideQ.matches) $('job').scrollTop = 0;
  }
  function selectDriver(d, fly, came) {
    from = came || 'drivers';
    selDriver = d; selJob = null; sideMode = 'driver'; setTab('side');
    renderSide(); renderJobs();
    if (fly) frameDriver(d);
  }
  function back() {
    if (sideMode === 'job' && from === 'driver' && selDriver) { selJob = null; sideMode = 'driver'; from = 'drivers'; renderSide(); renderJobs(); $('driver').querySelector('.back')?.focus(); return; }
    const toJobs = sideMode === 'job' && from === 'jobs';
    selJob = null; selDriver = null; sideMode = 'drivers'; renderSide(); renderJobs();
    if (toJobs && !wideQ.matches) setTab('jobs');
  }
  function openLink(j) { watched = j; sim.watched = j; setView('customer'); follow = true; snapCustomer(); renderCustomer(); }
  $('job').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.k === 'back') back();
    else if (b.dataset.k === 'link') openLink(selJob);
    else if (b.dataset.d) {
      const j = selJob, d = sim.drivers.find(x => x.id === b.dataset.d), was = j.driver, res = sim.reassign(j, d);
      if (!res) { toast(`${d.first} can no longer take this job. Pick another driver.`); renderSide(); return; }
      toast(`Job #${j.id} moved from ${was.first} to ${d.first}. Now arriving around ${hm(j.eta)}${j.late ? `, about ${j.late} min late` : ', on time'}.`);
      selDriver = d; renderSide(); renderJobs(); frameDriver(d, j);
      $('job').querySelector('[data-k=link]')?.focus({ preventScroll: true });
    }
  });
  $('driver').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.k === 'back') back();
    else if (b.dataset.j) selectJob(sim.jobs.get(+b.dataset.j), false, 'driver');
  });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && view === 'dispatch' && sideMode !== 'drivers') back(); });

  // ------------------------------------------------------------ the clock
  function render() {
    text('clock', hm(sim.t));
    if (view === 'customer') renderCustomer();
    renderJobs();
    if (view === 'dispatch') renderSide();
  }
  let last = performance.now(), uiAt = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .25); last = now;
    if (document.hidden) return;
    if (!paused) sim.step(dt * rate);
    if (ready) { followCustomer(dt); draw(); }
    if (now - uiAt > 250) { uiAt = now; render(); }
  }
  new MutationObserver(() => { readColours(); if (map) map.setStyle(style()); draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  wideQ.addEventListener('change', () => { if (wideQ.matches) setTab('jobs'); render(); });

  setView(location.hash.replace('#', '') || 'customer');
  addEventListener('hashchange', () => { const v = location.hash.replace('#', ''); if (v !== view && (v === 'customer' || v === 'dispatch')) setView(v); });
  setPaused(false);
  render();
  requestAnimationFrame(frame);
  // Map labels are drawn from the page font, so start the map once Inter is here
  Promise.race([document.fonts.load('400 12px Inter'), new Promise(ok => setTimeout(ok, 1500))]).catch(() => {}).then(initMap);
  window.trackingDemo = { sim, get map() { return map; }, setView, selectJob: j => selectJob(j, true, 'jobs'), get watched() { return watched; }, setPaused, openLink };
})();
