import * as THREE from "three";
import {
  arch,
  archLine,
  BRAND,
  brandAt,
  clamp,
  comet,
  face,
  glow,
  grow,
  navy,
  paint,
  printed,
  slab,
  smoothstep,
  words,
  type Draw,
  type Plate,
} from "./kit";

/** One tile of the system, and the space between tiles. */
const TILE = { width: 1.14, depth: 1.14, height: 0.06 };
const COLUMNS = [-1.32, 0, 1.32];
const ROWS = [-0.69, 0.69];

/** The booking's way through the system, as [column, row]: along the back,
 *  then forward and home along the front. */
const WAY = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]];

/** Seconds: a full round, the first arrival, and from one tile to the next. */
const ROUND = 10;
const FIRST = 0.4;
const EACH = 1.35;
/** Shifts the clock so that the still picture (reduced motion, time 3) shows
 *  the round complete. */
const OFFSET = 5.8;

const WHITE = "#ffffff";
const QUIET = "#9fb0ea";
const FAINT = "rgba(159, 176, 234, 0.28)";

/**
 * Business software: one system in six tiles, and one sample booking going
 * through it. It lands in the calendar, fills in the customer's record, and
 * becomes a job, a van on the road, an invoice and a bar on the sales chart,
 * typed once. Names and numbers are made up.
 */
export function softwarePlate(): Plate {
  const content = new THREE.Group();
  const blue = navy();

  const tiles = WAY.map(([column, row], i) => {
    const tile = new THREE.Group();
    tile.position.set(COLUMNS[column], 0, ROWS[row]);
    tile.add(slab(TILE.width, TILE.depth, TILE.height, 0.09, blue, 0.01));
    const top = new THREE.Group();
    top.position.y = TILE.height + 0.004;
    tile.add(top);
    content.add(tile);
    return { tile, top, lift: 0.5 + 0.5 * ((i * 0.37) % 1) };
  });
  const print = (i: number, draw: Draw) => tiles[i].top.add(printed(TILE.width, TILE.depth, draw, 420));
  /** From a tile's top left corner (as drawn) to its place in the scene. */
  const place = (o: THREE.Object3D, x: number, y: number, height = 0) =>
    o.position.set(x - TILE.width / 2, height, y - TILE.depth / 2);

  // 1. The calendar: Monday to Friday, with the week's bookings standing up.
  const cell = { x: 0.1, y: 0.36, w: 0.19, h: 0.165 };
  print(0, face("Bookings", (g, write) => {
    ["M", "T", "W", "T", "F"].forEach((day, i) => write(cell.x + 0.055 + i * cell.w, 0.235, 0.085, QUIET, day));
    g.fillStyle = FAINT;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        g.roundRect(cell.x + i * cell.w + 0.012, cell.y + j * cell.h + 0.012, cell.w - 0.024, cell.h - 0.024, 0.025);
        g.fill();
      }
  }));
  const booking = (day: number, slot: number, height: number, material: THREE.Material) => {
    const box = slab(cell.w - 0.03, cell.h - 0.03, height, 0.022, material, 0.008);
    place(box, cell.x + (day + 0.5) * cell.w, cell.y + (slot + 0.5) * cell.h);
    tiles[0].top.add(box);
    return box;
  };
  [[0, 1], [0, 3], [1, 2], [2, 3], [3, 1], [3, 3], [4, 2], [4, 3]].forEach(([day, slot], i) =>
    booking(day, slot, 0.05 + 0.02 * (i % 3), paint(`#${brandAt((day + 0.5) / 5).getHexString()}`, 0.35)),
  );
  const newBooking = booking(2, 2, 0.13, glow(WHITE, 1.05));

  // 2. The customer's record: the same three lines fill in as the round goes on.
  const LINES = ["Booking", "Job", "Invoice"];
  print(1, face("Customer", (g, write) => {
    const at = g.createLinearGradient(0.1, 0.3, 0.32, 0.52);
    at.addColorStop(0, "#3b6bff");
    at.addColorStop(1, "#f0a6d0");
    g.fillStyle = at;
    g.beginPath();
    g.arc(0.2, 0.41, 0.105, 0, Math.PI * 2);
    g.fill();
    write(0.155, 0.355, 0.1, WHITE, "ZT", 500);
    write(0.35, 0.355, 0.1, WHITE, "Zorbin Tavik");
    LINES.forEach((line, i) => {
      const y = 0.62 + i * 0.155;
      g.fillStyle = FAINT;
      g.fillRect(0.1, y - 0.03, 0.94, 0.006);
      write(0.26, y + 0.01, 0.092, QUIET, line);
    });
  }));
  const ticks = LINES.map((_, i) => {
    const y = 0.62 + i * 0.155 + 0.055;
    const empty = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.038, 28), new THREE.MeshBasicMaterial({ color: QUIET }));
    empty.rotation.x = -Math.PI / 2;
    place(empty, 0.155, y, 0.002);
    const full = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.035, 28), glow(brandAt(i / 2), 1.5));
    place(full, 0.155, y, 0.018);
    tiles[1].top.add(empty, full);
    return full;
  });

  // 3. The job list: three jobs already there, and the new one on top.
  print(2, face("Jobs", (g, write) => {
    [["1041", "Done"], ["1040", "Done"], ["1039", "Done"]].forEach(([job, state], i) => {
      const y = 0.505 + i * 0.185;
      g.fillStyle = FAINT;
      g.beginPath();
      g.roundRect(0.08, y, 0.98, 0.15, 0.04);
      g.fill();
      write(0.14, y + 0.022, 0.092, QUIET, job);
      write(0.78, y + 0.022, 0.092, QUIET, state);
    });
  }));
  const newJob = new THREE.Group();
  newJob.add(slab(1.0, 0.17, 0.06, 0.05, paint("#2f62ff", 0.35), 0.008));
  const jobWords = printed(1.0, 0.17, (g, w, h) => {
    g.translate(0.07, 0.03);
    words(0.095, WHITE, ["1042"], 500)(g, w, h);
    g.translate(0.54, 0);
    words(0.095, WHITE, ["Today"], 500)(g, w, h);
  }, 420);
  jobWords.position.y = 0.064;
  newJob.add(jobWords);
  place(newJob, TILE.width / 2, 0.375);
  tiles[2].top.add(newJob);

  // 4. On the road: a corner of the town, and the van driving to the job.
  const road = [[0.13, 0.98], [0.13, 0.66], [0.6, 0.66], [0.6, 0.36], [1.0, 0.36]].map(
    ([x, y]) => new THREE.Vector3(x - TILE.width / 2, 0, y - TILE.depth / 2),
  );
  print(3, face("On the road", (g) => {
    g.strokeStyle = "rgba(159, 176, 234, 0.55)";
    g.lineWidth = 0.022;
    g.lineJoin = "round";
    g.setLineDash([0.035, 0.03]);
    g.beginPath();
    road.forEach((p) => g.lineTo(p.x + TILE.width / 2, p.z + TILE.depth / 2));
    g.stroke();
  }));
  const wall = paint("#4a5cb4", 0.45);
  [[0.36, 0.47, 0.24, 0.16, 0.05], [0.3, 0.86, 0.17, 0.2, 0.2], [0.54, 0.86, 0.17, 0.2, 0.1], [0.86, 0.6, 0.2, 0.2, 0.24], [0.86, 0.88, 0.3, 0.2, 0.13]].forEach(
    ([x, y, w, d, h]) => {
      const house = slab(w, d, h, 0.02, wall, 0.008);
      place(house, x, y);
      tiles[3].top.add(house);
    },
  );
  const reach = [0];
  road.slice(1).forEach((p, i) => reach.push(reach[i] + p.distanceTo(road[i])));
  const along = (s: number, out: THREE.Vector3) => {
    const d = clamp(s, 0, 1) * reach[reach.length - 1];
    let i = 1;
    while (i < reach.length - 1 && reach[i] < d) i++;
    return out.lerpVectors(road[i - 1], road[i], (d - reach[i - 1]) / (reach[i] - reach[i - 1]));
  };
  const van = new THREE.Group();
  const cab = slab(0.05, 0.082, 0.05, 0.015, paint("#0a0d1e", 0.1, 0.5), 0.006);
  cab.position.set(0.075, 0.012, 0);
  van.add(slab(0.17, 0.09, 0.075, 0.02, paint(WHITE, 0.3), 0.008), cab);
  const pin = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), glow(BRAND.pink));
  head.position.y = 0.3;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.28), glow(WHITE, 1));
  stem.position.y = 0.14;
  pin.add(head, stem);
  pin.position.copy(road[road.length - 1]);
  tiles[3].top.add(van, pin);

  // 5. The invoice: a sheet of paper, stamped when it is paid.
  const sheet = new THREE.Group();
  sheet.add(slab(0.86, 0.98, 0.03, 0.03, paint("#d5daf0", 0.6), 0.006));
  const invoice = printed(0.86, 0.98, (g, w, h) => {
    const at = (x: number, y: number, draw: Draw) => {
      g.save();
      g.translate(x, y);
      draw(g, w, h);
      g.restore();
    };
    at(0.07, 0.06, words(0.125, "#12102a", ["Invoice"]));
    at(0.07, 0.205, words(0.08, "#3a3860", ["No. 1042"], 400));
    g.fillStyle = "rgba(18, 16, 42, 0.22)";
    [0.33, 0.405, 0.48].forEach((y, i) => {
      g.fillRect(0.07, y, 0.42 - i * 0.07, 0.03);
      g.fillRect(0.66, y, 0.13, 0.03);
    });
    g.fillStyle = "#12102a";
    g.fillRect(0.07, 0.555, 0.72, 0.008);
    at(0.07, 0.585, words(0.09, "#12102a", ["Total"]));
    g.fillRect(0.6, 0.615, 0.19, 0.04);
  }, 420);
  invoice.position.y = 0.034;
  sheet.add(invoice);
  tiles[4].top.add(sheet);
  const paid = new THREE.Group();
  paid.add(slab(0.36, 0.16, 0.05, 0.07, paint("#2f62ff", 0.35), 0.008));
  const paidWord = printed(0.36, 0.16, (g, w, h) => {
    g.translate(0.09, 0.028);
    words(0.095, WHITE, ["Paid"])(g, w, h);
  }, 420);
  paidWord.position.y = 0.054;
  paid.add(paidWord);
  paid.position.set(-0.18, 0.036, 0.385);
  tiles[4].top.add(paid);

  // 6. The sales chart: real bars; the last one grows.
  print(5, face("Sales", (g) => {
    g.fillStyle = FAINT;
    g.fillRect(0.09, 1.0, 0.96, 0.01);
  }));
  const bars = [0.14, 0.2, 0.17, 0.25, 0.29, 0.44].map((height, i) => {
    const bar = slab(0.115, 0.3, 1, 0.02, paint(`#${brandAt(i / 5).getHexString()}`, 0.32), 0.008);
    place(bar, 0.165 + i * 0.162, 0.82);
    bar.scale.y = height;
    tiles[5].top.add(bar);
    return { bar, height };
  });

  // The way between the tiles: an arch from each to the next, and the booking
  // itself, a point of light.
  const arches = WAY.slice(1).map(([column, row], i) => {
    const from = new THREE.Vector3(COLUMNS[WAY[i][0]], 0.2, ROWS[WAY[i][1]]);
    const curve = arch(from, new THREE.Vector3(COLUMNS[column], 0.2, ROWS[row]), 0.95);
    content.add(archLine(curve, brandAt((i + 0.5) / 5)));
    return curve;
  });
  const light = comet();
  content.add(light.mesh);

  const here = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  // In the order of WAY. The customer's record is what every part shares.
  const pages = ["/suite/bookings", "/suite#how-it-works", "/suite/dispatch", "/suite/fleet", "/suite/dispatch#includes-3", "/suite/reports"];
  return {
    content,
    links: tiles.map(({ tile }, i) => ({ object: tile, href: pages[i] })),
    update: (time, focus) => {
      const t = (time + OFFSET) % ROUND;
      const leaving = 1 - smoothstep(t, ROUND - 0.7, ROUND - 0.2);
      /** 0 before the booking reaches tile `i`, 1 once it has. */
      const reached = (i: number) => smoothstep(t, FIRST + EACH * i, FIRST + EACH * i + 0.4) * leaving;

      tiles.forEach(({ tile, lift }, i) => {
        const pressed = Math.exp(-Math.pow((t - FIRST - EACH * i - 0.15) * 4, 2));
        tile.position.y = 0.02 + lift * 0.1 * focus - pressed * 0.03 + Math.sin(time * 0.8 + i * 1.7) * 0.01 * focus;
      });
      newBooking.scale.y = Math.max(0.001, reached(0));
      newBooking.visible = newBooking.scale.y > 0.01;
      grow(ticks[0], reached(1));
      grow(ticks[1], reached(2));
      grow(ticks[2], reached(4));
      grow(newJob, reached(2));
      grow(paid, reached(4));
      const last = bars[bars.length - 1];
      last.bar.scale.y = 0.2 + (last.height - 0.2) * reached(5);

      const drive = smoothstep(t, FIRST + EACH * 3, FIRST + EACH * 3 + 2.6) * (leaving > 0.5 ? 1 : 0);
      along(drive, here);
      along(drive + 0.02, ahead);
      van.position.copy(here);
      if (ahead.distanceToSquared(here) > 1e-7) van.rotation.y = Math.atan2(-(ahead.z - here.z), ahead.x - here.x);

      light.move((age, out) => {
        const way = (t - age - FIRST - 0.35) / EACH;
        const i = Math.floor(way);
        // It rests on each tile a moment, then crosses to the next.
        const across = clamp((way - i) / 0.74, 0, 1);
        if (i < 0 || i >= arches.length || across >= 1) return false;
        arches[i].getPoint(smoothstep(across, 0, 1), out);
        return true;
      });
    },
  };
}
