/* Live tracking demo: the page. Two views of one simulated delivery day
   (sim.js): the link a customer opens, and the dispatcher's board. The map
   is MapLibre with tiles from this folder (map/), so nothing loads from
   another site; buildings stand up in 3D, and vans, routes and stops are
   drawn on a canvas above the map. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wideQ = matchMedia('(min-width: 1180px)');
  const phoneQ = matchMedia('(max-width: 759px)');
  const TILT = 50, TURN = -18;      // the 3D view: camera tilt and a slight turn, in degrees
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
  let mode3d = true, custBearing = null;
  const fold = { jobs: false, side: innerWidth < 1500 };   // wide screens: a folded panel shows as a slim rail; on smaller ones the drivers start folded
  let paneOpen = !phoneQ.matches;              // narrower screens: one list at a time, open or closed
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
  // Building heights in metres (one entry in the data says 451 m, so cap them).
  // A flat map shows flat footprints instead, or the walls show as dark specks.
  const metres = key => ['min', ['coalesce', ['get', key], 0], 300];
  let flat = false;
  function flatten() {
    const f = map.getPitch() < 1;
    if (f === flat || !map.getLayer('building')) return;
    flat = f;
    map.setLayoutProperty('building', 'visibility', f ? 'none' : 'visible');
    map.setLayoutProperty('building-flat', 'visibility', f ? 'visible' : 'none');
  }
  function style() {
    const c = dark()
      ? { land: '#0e0e17', park: '#0f1d18', water: '#0d1931', build: '#2a2a3e', minor: '#20202e', mid: '#2b2b3c', major: '#3b3652', casing: '#0e0e17', text: '#9e9eb2', halo: '#0e0e17', area: '#b8b8ca', light: .34 }
      : { land: '#f1eff7', park: '#dcebd7', water: '#c7d5f4', build: '#e3dfef', minor: '#ffffff', mid: '#ffffff', major: '#fbefcf', casing: '#d8d3e6', text: '#5e5a79', halo: '#ffffff', area: '#4a4566', light: .4 };
    const up = !map || map.getPitch() >= 1;
    flat = !up;
    const w = (a, b, e) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 14, b, 18, e];
    const cls = list => ['in', ['get', 'class'], ['literal', list]], notTunnel = ['!=', ['get', 'brunnel'], 'tunnel'];
    const road = (id, filter, color, width, minzoom = 0) => ({ id, type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom, filter: ['all', filter, notTunnel], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width } });
    const minor = cls(['minor', 'service']), mid = cls(['secondary', 'tertiary']), major = cls(['motorway', 'trunk', 'primary']);
    return {
      version: 8,
      light: { anchor: 'viewport', color: '#ffffff', intensity: c.light, position: [1.2, 200, 35] },
      sources: { osm: { type: 'vector', tiles: ['tiles://{z}/{x}/{y}'], minzoom: 11, maxzoom: 14, bounds: R.bounds, attribution: ATTR } },
      layers: [
        { id: 'land', type: 'background', paint: { 'background-color': c.land } },
        { id: 'park', type: 'fill', source: 'osm', 'source-layer': 'park', paint: { 'fill-color': c.park } },
        { id: 'green', type: 'fill', source: 'osm', 'source-layer': 'landcover', paint: { 'fill-color': c.park } },
        { id: 'water', type: 'fill', source: 'osm', 'source-layer': 'water', paint: { 'fill-color': c.water } },
        { id: 'building-flat', type: 'fill', source: 'osm', 'source-layer': 'building', minzoom: 12, layout: { visibility: up ? 'none' : 'visible' }, paint: { 'fill-color': c.build, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12, .55, 14.5, .88] } },
        road('minor-case', minor, c.casing, w(0, 2.6, 14), 13), road('mid-case', mid, c.casing, w(1.4, 5, 22)), road('major-case', major, c.casing, w(2, 6.5, 28)),
        road('minor', minor, c.minor, w(0, 1.6, 11), 13), road('mid', mid, c.mid, w(.8, 3.4, 18)), road('major', major, c.major, w(1.2, 4.8, 24)),
        { id: 'building', type: 'fill-extrusion', source: 'osm', 'source-layer': 'building', minzoom: 12, layout: { visibility: up ? 'visible' : 'none' }, paint: { 'fill-extrusion-color': c.build, 'fill-extrusion-height': ['max', metres('render_height'), 3], 'fill-extrusion-base': metres('render_min_height'), 'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 12, .55, 14.5, .88] } },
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
        container: mapEl, style: style(), bounds: R.roads, maxBounds: [[w - .006, s - .02], [e + .006, n + .02]], minZoom: 11, maxZoom: 18, maxPitch: 60,
        renderWorldCopies: false, attributionControl: { compact: false }, fadeDuration: calm.matches ? 0 : 200, trackResize: false,
      });
    } catch (err) { return fail(); }
    map.getCanvas().setAttribute('aria-label', 'Map. Drag to move it. Right-drag, Ctrl-drag or two fingers turn and tilt it. The lists have the same jobs and drivers as buttons.');
    ov = document.createElement('canvas'); ov.className = 'overlay'; ov.setAttribute('aria-hidden', 'true');
    mapEl.appendChild(ov); ctx = ov.getContext('2d');
    if (view === 'dispatch') addNav(); else map.addControl(modeCtl, 'top-right');
    new ResizeObserver(onResize).observe(mapEl);
    map.on('load', () => { ready = true; $('msg')?.remove(); onResize(); placeCamera(); });
    map.on('render', draw);
    map.on('move', haze);
    map.on('pitch', flatten);
    map.on('moveend', flatten);
    map.on('pitchend', ev => { if (ev.originalEvent && (map.getPitch() > 5) !== mode3d) { mode3d = !mode3d; paintMode(); } });
    map.on('click', onClick);
    map.on('mousemove', ev => hover(ev.point));
    map.on('mouseout', () => hover(null));
    map.on('movestart', ev => { if (ev.originalEvent && view === 'customer') { follow = false; $('recenter').hidden = false; } });
    map.on('error', ev => { if (ev?.error?.name !== 'AbortError' && !ready) fail(); });
  }
  // The 2D/3D button sits under the zoom buttons
  const modeCtl = {
    onAdd() { const el = document.createElement('div'); el.className = 'maplibregl-ctrl maplibregl-ctrl-group'; el.innerHTML = '<button type="button" class="mode"></button>'; el.firstChild.onclick = () => setMode(!mode3d); this.el = el; paintMode(); return el; },
    onRemove() { this.el.remove(); this.el = null; },
  };
  function paintMode() {
    const b = modeCtl.el?.firstChild;
    if (!b) return;
    const t = mode3d ? 'Show the map flat, north up' : 'Show the map in 3D';
    b.textContent = mode3d ? '2D' : '3D'; b.setAttribute('aria-label', t); b.title = t;
  }
  function addNav() {
    if (!map || nav) return;
    if (modeCtl.el) map.removeControl(modeCtl);
    nav = new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true });
    map.addControl(nav, 'top-right'); map.addControl(modeCtl, 'top-right');
  }
  function dropNav() { if (map && nav) { map.removeControl(nav); nav = null; } }
  function setMode(on) {
    mode3d = on; paintMode();
    if (!ready) return;
    if (view === 'customer' && follow) { if (calm.matches) snapCustomer(); return; }   // the follow camera glides there
    map.easeTo({ pitch: on ? TILT : 0, bearing: on ? (view === 'customer' ? custBearing ?? TURN : TURN) : 0, duration: calm.matches ? 0 : 900 });
  }
  // A light haze over the far edge of a tilted map
  let hazeAt = -1;
  function haze() {
    const v = Math.round(Math.max(0, Math.min(1, (map.getPitch() - 8) / 34)) * 100) / 100;
    if (v !== hazeAt || mapEl.parentNode._haze !== v) { hazeAt = v; mapEl.parentNode._haze = v; mapEl.parentNode.style.setProperty('--haze', v); }
  }
  // Resize the map with its box. While a panel slides, keep the map still on the screen.
  let box = null;
  function onResize() {
    if (!map) return;
    const r = mapEl.getBoundingClientRect(), slot = mapEl.parentNode;
    if (box && box.slot === slot && box.w === r.width && box.h === r.height && box.x === r.left && box.y === r.top) return;
    const keep = ready && view === 'dispatch' && box && box.slot === slot && box.w > 0 && r.width > 0 && !map.isMoving();
    const anchor = keep ? map.unproject([box.w / 2, box.h / 2]) : null;
    map.resize();
    if (anchor) {
      const want = [box.x + box.w / 2 - r.left, box.y + box.h / 2 - r.top], now = map.project(anchor);
      map.jumpTo({ center: map.unproject([r.width / 2 + now.x - want[0], r.height / 2 + now.y - want[1]]) });
    }
    box = { slot, w: r.width, h: r.height, x: r.left, y: r.top };
    if (ready) { map.redraw(); draw(); }
  }

  // ------------------------------------------------------------ cameras
  const turn = d => ((d % 360) + 540) % 360 - 180;
  // A camera that shows all the points at the given tilt and turn. MapLibre fits
  // a flat view, so in 3D the fit is refined on a copy of the camera.
  function fitView(pts, o) {
    const w = mapEl.clientWidth, h = mapEl.clientHeight;
    if (w < 60 || h < 60 || !pts.length) return null;
    const sx = Math.max(0, Math.min(1, (w - 48) / Math.max(1, o.padding.left + o.padding.right))), sy = Math.max(0, Math.min(1, (h - 48) / Math.max(1, o.padding.top + o.padding.bottom)));
    const pad = { left: o.padding.left * sx, right: o.padding.right * sx, top: o.padding.top * sy, bottom: o.padding.bottom * sy };
    const tw = w - pad.left - pad.right, th = h - pad.top - pad.bottom;
    const bounds = new maplibregl.LngLatBounds(pts[0], pts[0]);
    for (const p of pts) bounds.extend(p);
    const flat = map.cameraForBounds(bounds, { padding: pad, bearing: o.bearing, maxZoom: o.maxZoom });
    if (!flat) return null;
    let center = maplibregl.LngLat.convert(flat.center), zoom = flat.zoom;
    if (o.pitch > 0 && map.transform && map.transform.clone) {
      const tr = map.transform.clone(), ll = pts.map(p => maplibregl.LngLat.convert(p));
      tr.setBearing(o.bearing); tr.setPitch(o.pitch);
      for (let i = 0; i < 8; i++) {
        tr.setZoom(zoom); tr.setCenter(center);
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const p of ll) { const q = tr.locationToScreenPoint(p); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
        center = tr.screenPointToLocation(new maplibregl.Point(w / 2 + (x0 + x1) / 2 - (pad.left + tw / 2), h / 2 + (y0 + y1) / 2 - (pad.top + th / 2)));
        zoom = Math.min(o.maxZoom, zoom + Math.log2(Math.min(tw / Math.max(1, x1 - x0), th / Math.max(1, y1 - y0))) * .85);
      }
    }
    return { center, zoom, pitch: o.pitch, bearing: o.bearing };
  }
  function custPadding() {
    const h = mapEl.clientHeight, w = mapEl.clientWidth, v = Math.min(60, h * .16), s = Math.min(48, w * .12);
    return { top: v + 12, bottom: v + (mode3d ? 26 : 0), left: s, right: s };   // in 3D the near van looks bigger
  }
  // The customer's map: in 3D the camera sits behind the van, looking towards their address
  function customerCam() {
    if (!watched) return null;
    const j = watched, p = sim.locate(j.driver), done = j.status === 'delivered', pts = [j.at];
    if (!done) {
      pts.push([p.lng, p.lat]);
      const dx = (j.at[0] - p.lng) * Math.cos(p.lat * Math.PI / 180), dy = j.at[1] - p.lat;
      if (Math.hypot(dx, dy) * 111320 > 80) custBearing = Math.atan2(dx, dy) * 180 / Math.PI;
    }
    return fitView(pts, { padding: custPadding(), maxZoom: 16, pitch: mode3d ? TILT : 0, bearing: mode3d ? custBearing ?? TURN : 0 });
  }
  function snapCustomer() { if (!ready) return; const cam = customerCam(); if (cam) map.jumpTo(cam); }
  function followCustomer(dt) {
    if (view !== 'customer' || !follow || !watched || map.isMoving()) return;
    const cam = customerCam();
    if (!cam) return;
    const c = map.getCenter(), z = map.getZoom(), b = map.getBearing(), pt = map.getPitch(), t = cam.center;
    if (calm.matches) {             // no gliding: move only when the van is about to leave the view
      const p = sim.locate(watched.driver), q = map.project([p.lng, p.lat]), w = mapEl.clientWidth, h = mapEl.clientHeight;
      const out = q.x < w * .12 || q.x > w * .88 || q.y < h * .12 || q.y > h * .88;
      if (out || Math.abs(cam.zoom - z) > 1.2 || Math.abs(cam.pitch - pt) > 1 || Math.abs(turn(cam.bearing - b)) > 45) map.jumpTo(cam);
      return;
    }
    const a = 1 - Math.exp(-dt * 2.2), dz = cam.zoom - z, dx = t.lng - c.lng, dy = t.lat - c.lat, db = turn(cam.bearing - b), dp = cam.pitch - pt;
    if (Math.abs(dz) < .002 && Math.abs(dx) < 2e-6 && Math.abs(dy) < 2e-6 && Math.abs(db) < .05 && Math.abs(dp) < .05) return;
    map.jumpTo({ center: [c.lng + dx * a, c.lat + dy * a], zoom: z + dz * a, bearing: b + db * a, pitch: pt + dp * a });
  }
  // Room left around the board's map: the legend, the zoom buttons, and the list sheet on phones
  function boardPadding() {
    const w = mapEl.clientWidth, h = mapEl.clientHeight, side = Math.min(60, w * .1);
    if (phoneQ.matches && paneOpen) return { top: 52, bottom: $('dpanel').offsetHeight + 14, left: 24, right: 60 };
    const under = !wideQ.matches && !paneOpen ? 60 : 0;
    return { top: Math.min(64, h * .22), bottom: Math.min(48, h * .16) + under, left: side, right: side + 34 };
  }
  // The board's first view: every van, or in 2D the whole service area
  function homeCam() {
    const [W, S, E, N] = R.roads, pts = [];
    if (mode3d) for (const d of sim.drivers) { const p = sim.locate(d); pts.push([p.lng, p.lat], ...d.queue.slice(0, 3).map(j => j.at)); }
    else pts.push([W, S], [E, S], [E, N], [W, N]);
    const cam = fitView(pts, { padding: boardPadding(), maxZoom: 15, pitch: mode3d ? TILT : 0, bearing: mode3d ? TURN : 0 });
    if (cam && mode3d && mapEl.clientWidth < 600) cam.zoom = Math.max(cam.zoom, 12.6);   // a phone: close enough to read, the far vans a swipe away
    return cam;
  }
  function frameDriver(d, j) {
    if (!ready || view !== 'dispatch') return;
    if (busy) { settle = () => frameDriver(d, j); return; }    // wait for a sliding panel to stop
    const p = sim.locate(d), pts = [[p.lng, p.lat], ...d.queue.map(x => x.at)];
    if (j) pts.push(j.at);
    const cam = fitView(pts, { padding: boardPadding(), maxZoom: 15.5, pitch: map.getPitch(), bearing: map.getBearing() });
    if (cam) map.easeTo({ ...cam, duration: calm.matches ? 0 : 700 });
  }
  function placeCamera() {
    if (!ready) return;
    haze();
    if (view === 'dispatch') {
      const c = cams.dispatch;
      if (!c) { const cam = homeCam(); if (cam) map.jumpTo(cam); }
      else map.jumpTo(c.pitch > 5 === mode3d ? c : { ...c, pitch: mode3d ? TILT : 0, bearing: mode3d ? TURN : 0 });
    } else { follow = true; $('recenter').hidden = true; snapCustomer(); }
  }

  // ------------------------------------------------------------ drawing on the map
  let hits = [];
  const P = p => map.project(p);
  // Ground offsets in metres, for headings and sizes as seen on a tilted map
  const mLng = lat => 111320 * Math.cos(lat * Math.PI / 180);
  const step = (lng, lat, deg, m) => { const a = deg * Math.PI / 180; return [lng + Math.sin(a) * m / mLng(lat), lat + Math.cos(a) * m / 110574]; };
  let across = 1;                    // pixels for 10 m across the view at its centre
  function depth(lng, lat) {         // far things on a tilted map are drawn a little smaller
    if (map.getPitch() < 1) return 1;
    const a = P([lng, lat]), b = P(step(lng, lat, map.getBearing() + 90, 10));
    return Math.min(1.15, Math.max(.7, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y) / across)));
  }
  function facing(p) {               // the way the van points, as drawn on the screen
    const a = P([p.lng, p.lat]), b = P(step(p.lng, p.lat, p.heading, 10));
    return Math.atan2(b.x - a.x, a.y - b.y);
  }
  function path(pts) { ctx.beginPath(); pts.forEach((p, i) => { const q = P(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); }
  function route(pts, color, width, dashed) {
    if (pts.length < 2) return;
    path(pts); ctx.lineJoin = ctx.lineCap = 'round';
    if (dashed) { ctx.setLineDash([2, width * 2.6]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); ctx.setLineDash([]); return; }
    ctx.strokeStyle = C.bg; ctx.lineWidth = width + 4; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function van(x, y, angle, color, k, ring) {
    if (ring) { ctx.beginPath(); ctx.arc(x, y, 19 * k, 0, 7); ctx.fillStyle = alpha(color, .16); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(k, k);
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
    const c = map.getCenter(), a = P(c), b = P(step(c.lng, c.lat, map.getBearing() + 90, 10));
    across = Math.max(.01, Math.hypot(b.x - a.x, b.y - a.y));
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
    van(q.x, q.y, facing(p), C.blue, k * 1.15 * depth(p.lng, p.lat), false);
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
      d.queue.forEach((j, i) => { const q = P(j.at); numbered(q.x, q.y, i + 1, j.late ? C.gold : C.blue, k * depth(j.at[0], j.at[1]), j === selJob); hits.push({ x: q.x, y: q.y, r: 14, job: j }); });
    }
    if (selJob && selJob.driver !== d) { const q = P(selJob.at); pin(q.x, q.y, C.pink, false); }
    if (selJob && selJob.status === 'delivered') { const q = P(selJob.at); pin(q.x, q.y, C.green, true); }
    const shown = sim.drivers.map(v => { const p = sim.locate(v); return { v, p, q: P([p.lng, p.lat]), s: k * depth(p.lng, p.lat) }; });
    for (const { v, p, q, s } of shown) { van(q.x, q.y, facing(p), vanColour(v), s, v === selDriver); hits.push({ x: q.x, y: q.y, r: 18, driver: v }); }
    const placed = [];
    const named = z >= (map.getPitch() > 20 ? 12.3 : 12.8);
    if (named) tag(dp.x, dp.y + 13, 'Depot', placed);
    const rank = v => (v === d ? 2 : v.queue.some(j => j.late) ? 1 : 0);
    for (const { v, q, s } of shown.sort((a, b) => rank(b.v) - rank(a.v))) if (named || v === d) tag(q.x, q.y + 15 * s, v.first, placed);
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
    if (ready) cams[view] = { center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() };
    view = v;
    for (const [id, on] of [['customer', v === 'customer'], ['dispatch', v === 'dispatch']]) {
      const tab = $('tab-' + id), sec = $('v-' + id);
      tab.setAttribute('aria-selected', on); tab.tabIndex = on ? 0 : -1;
      sec.classList.toggle('on', on); sec.hidden = !on;
    }
    (v === 'customer' ? $('cslot') : $('dslot')).appendChild(mapEl);
    if (v === 'dispatch') addNav(); else dropNav();
    hover(null);
    if (map) { onResize(); placeCamera(); }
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
  function another() { watched = sim.pickWatch(watched); custBearing = null; follow = true; $('recenter').hidden = true; snapCustomer(); renderCustomer(); }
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
    const said = `${open} open${risk ? `, ${risk} at risk` : ''}`;
    text('rc-jobs', String(open)); text('rc-risk', String(risk)); $('rc-risk').hidden = !risk;
    text('op-jobs', String(open)); text('op-risk', `${risk} at risk`); $('op-risk').hidden = !risk;
    if ($('rail-jobs').dataset.said !== said) { $('rail-jobs').dataset.said = said; $('rail-jobs').setAttribute('aria-label', `Show the jobs list: ${said}`); $('open-jobs').setAttribute('aria-label', `Jobs: ${said}`); }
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
    const title = sideMode === 'job' ? 'Job' : sideMode === 'driver' ? 'Driver' : 'Drivers', n = String(sim.drivers.length);
    text('dtab-side', title); text('side-title', title); text('dcount', sideMode === 'drivers' ? `${n} vans` : '');
    text('rc-side', n); text('op-side', n);
    if (sideMode === 'drivers') renderDrivers();
    else if (sideMode === 'driver') patch($('driver'), driverHtml(selDriver));
    else patch($('job'), jobHtml(selJob));
  }
  function setTab(t) {
    $('v-dispatch').dataset.tab = t;
    for (const [id, on] of [['dtab-jobs', t === 'jobs'], ['dtab-side', t === 'side']]) { $(id).setAttribute('aria-selected', on); $(id).tabIndex = on ? 0 : -1; }
    applyPanels();
  }
  $('dtab-jobs').onclick = () => setTab('jobs');
  $('dtab-side').onclick = () => setTab('side');
  tabKeys($('dtablist'), t => setTab(t.id === 'dtab-jobs' ? 'jobs' : 'side'));

  // ------------------------------------------------------------ dispatch: panels that fold away or close
  let busy = false, busyTimer = 0, settle = null;
  function sliding() {              // a panel is moving: the map resizes as it goes, and once more at the end
    busy = true; clearTimeout(busyTimer);
    busyTimer = setTimeout(() => {
      busy = false;
      if (map) { onResize(); map.resize(); if (ready) map.redraw(); }
      const next = settle; settle = null; if (next) next();
    }, calm.matches ? 0 : 380);
  }
  function applyPanels() {
    const v = $('v-dispatch'), wide = wideQ.matches, tab = v.dataset.tab;
    for (const k of ['jobs', 'side']) {
      v.classList.toggle('fold-' + k, fold[k]); $(k).classList.toggle('folded', fold[k]);
      $('fold-' + k).setAttribute('aria-expanded', !fold[k]); $('rail-' + k).setAttribute('aria-expanded', !fold[k]);
      $(k + '-body').inert = wide && fold[k];
      $('open-' + k).setAttribute('aria-expanded', paneOpen && tab === k);
    }
    v.classList.toggle('closed', !paneOpen);
    $('dpanel').inert = !wide && !paneOpen;
    $('dclose').setAttribute('aria-expanded', paneOpen);
  }
  function setFold(k, folded, focus) {
    if (fold[k] !== folded) { fold[k] = folded; applyPanels(); if (wideQ.matches && view === 'dispatch') sliding(); }
    if (focus) $((folded ? 'rail-' : 'fold-') + k).focus({ preventScroll: true });
  }
  function setPane(open, tab, focus) {
    if (tab) setTab(tab);
    if (paneOpen !== open) {
      paneOpen = open; applyPanels();
      if (!wideQ.matches && !phoneQ.matches && view === 'dispatch') sliding();
      // on a phone the sheet covers the lower map: move the map up to the part still in view
      if (phoneQ.matches && view === 'dispatch' && ready) map.panBy([0, (open ? 1 : -1) * $('dpanel').offsetHeight / 2], { duration: calm.matches ? 0 : 320 });
    }
    const t = $('v-dispatch').dataset.tab;
    if (focus) $(open ? (t === 'jobs' ? 'dtab-jobs' : 'dtab-side') : 'open-' + t).focus({ preventScroll: true });
  }
  function reveal(tab) {            // make sure the list or panel with this tab can be seen
    if (wideQ.matches) setFold(tab, false);
    else if (!paneOpen) setPane(true, tab);
  }
  $('fold-jobs').onclick = () => setFold('jobs', true, true);
  $('rail-jobs').onclick = () => setFold('jobs', false, true);
  $('fold-side').onclick = () => setFold('side', true, true);
  $('rail-side').onclick = () => setFold('side', false, true);
  $('dclose').onclick = () => setPane(false, null, true);
  $('open-jobs').onclick = () => setPane(true, 'jobs', true);
  $('open-side').onclick = () => setPane(true, 'side', true);

  function selectJob(j, fly, came) {
    if (came) from = came === 'driver' ? 'driver' : came;
    selJob = j; selDriver = j.driver; sideMode = 'job'; setTab('side'); reveal('side');
    renderSide(); renderJobs();
    if (fly) frameDriver(j.driver, j);
    if (came !== 'map' && !wideQ.matches) $('job').scrollTop = 0;
  }
  function selectDriver(d, fly, came) {
    from = came || 'drivers';
    selDriver = d; selJob = null; sideMode = 'driver'; setTab('side'); reveal('side');
    renderSide(); renderJobs();
    if (fly) frameDriver(d);
  }
  function back() {
    if (sideMode === 'job' && from === 'driver' && selDriver) { selJob = null; sideMode = 'driver'; from = 'drivers'; renderSide(); renderJobs(); $('driver').querySelector('.back')?.focus(); return; }
    const toJobs = sideMode === 'job' && from === 'jobs';
    selJob = null; selDriver = null; sideMode = 'drivers'; renderSide(); renderJobs();
    if (toJobs && !wideQ.matches) setTab('jobs');
  }
  function openLink(j) { watched = j; sim.watched = j; custBearing = null; setView('customer'); follow = true; snapCustomer(); renderCustomer(); }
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
  addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || view !== 'dispatch') return;
    if (sideMode !== 'drivers') back();
    else if (!wideQ.matches && paneOpen) setPane(false, null, true);
  });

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
  wideQ.addEventListener('change', () => { if (wideQ.matches) setTab('jobs'); applyPanels(); render(); });
  phoneQ.addEventListener('change', () => { paneOpen = !phoneQ.matches; applyPanels(); });

  applyPanels();
  setView(location.hash.replace('#', '') || 'customer');
  addEventListener('hashchange', () => { const v = location.hash.replace('#', ''); if (v !== view && (v === 'customer' || v === 'dispatch')) setView(v); });
  setPaused(false);
  render();
  requestAnimationFrame(frame);
  // Map labels are drawn from the page font, so start the map once Inter is here
  Promise.race([document.fonts.load('400 12px Inter'), new Promise(ok => setTimeout(ok, 1500))]).catch(() => {}).then(initMap);
  window.trackingDemo = { sim, get map() { return map; }, setView, selectJob: j => selectJob(j, true, 'jobs'), selectDriver: d => selectDriver(d, true, 'drivers'), get watched() { return watched; }, setPaused, openLink, setMode, setFold, setPane, get mode3d() { return mode3d; } };
})();
