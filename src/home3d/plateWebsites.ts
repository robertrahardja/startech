import * as THREE from "three";
import {
  arch,
  archLine,
  BRAND,
  brandAt,
  centred,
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

const INK = "#12102a";
const SOFT = "#3a3860";
const FAINT = "rgba(159, 176, 234, 0.28)";

/** One tile of the marketing, and where the four stand: post, video, map,
 *  visitors. */
const TILE = { width: 0.84, depth: 1.14, height: 0.06 };
const PLACES = [[0.52, -0.63], [1.43, -0.63], [0.52, 0.63], [1.43, 0.63]];

/** Seconds: a full round, when the story leaves for each tile and how long it
 *  is on its way, and when people come back from each. */
const ROUND = 10;
const OUT = { first: 0.6, each: 0.7, takes: 1 };
const BACK = { first: 4, each: 0.35, again: 1.6, takes: 1.5 };
/** Shifts the clock so that the still picture (reduced motion, time 3) shows
 *  the round complete. */
const OFFSET = 5.8;

/** A small landscape in the logo's colours; `v` shifts the sun and hills. */
const picture =
  (v: number): Draw =>
  (g, w, h) => {
    g.beginPath();
    g.roundRect(0, 0, w, h, 0.05);
    g.clip();
    const sky = g.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, "#2f62ff");
    sky.addColorStop(0.55, "#9b6bd8");
    sky.addColorStop(1, "#f0a6d0");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff";
    g.globalAlpha = 0.92;
    g.beginPath();
    g.arc(w * (0.72 - 0.2 * v), h * 0.34, h * 0.13, 0, Math.PI * 2);
    g.fill();
    for (const [bend, top, opacity] of [[0.12, 0.5, 0.35], [0.5, 0.62, 0.55], [0.2, 0.8, 0.8]]) {
      g.globalAlpha = opacity;
      g.fillStyle = "#12206e";
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(0, h * (top + 0.12 * v));
      g.bezierCurveTo(w * bend, h * (top - 0.22), w * 0.6, h * (top + 0.3), w, h * (top - 0.06 * v));
      g.lineTo(w, h);
      g.fill();
    }
  };

/**
 * Websites and marketing: a sample page in layers that lift apart, and the
 * marketing around it. One story leaves the page as a post, a video and an
 * update on the map, and from each of them people come back to the page. The
 * organisation and its events are made up.
 */
export function websitesPlate(): Plate {
  const content = new THREE.Group();
  const paper = paint("#c9cee8", 0.6);
  const card = paint("#aab2dc", 0.6);
  const ink = paint(INK, 0.5);
  const blue = paint("#2f62ff", 0.4);

  /** Everything that lifts: how far, and its height above that layer. */
  const layers: { mesh: THREE.Object3D; lift: number; above: number }[] = [];
  const page = new THREE.Group();
  page.position.x = -0.95;
  content.add(page);

  const block = (
    material: THREE.Material,
    [w, d, h, r]: [number, number, number, number],
    [x, z]: [number, number],
    lift: number,
  ) => {
    const mesh = slab(w, d, h, r, material, 0.006);
    mesh.position.set(x, 0, z);
    page.add(mesh);
    layers.push({ mesh, lift, above: 0 });
    return mesh;
  };
  const print = ([w, d]: [number, number], [x, z]: [number, number], lift: number, above: number, draw: Draw) => {
    const mesh = printed(w, d, draw);
    mesh.position.set(x, 0, z);
    page.add(mesh);
    layers.push({ mesh, lift, above });
    return mesh;
  };

  block(paper, [1.95, 2.4, 0.05, 0.09], [0, 0], 0.35);
  print([1.0, 0.12], [-0.37, -1.05], 0.35, 0.056, words(0.09, INK, ["Sample Community"]));
  print([0.55, 0.12], [0.62, -1.05], 0.35, 0.056, words(0.075, SOFT, ["Visit     Give"], 400));
  print([0.95, 0.5], [-0.4, -0.58], 0.62, 0.056, words(0.2, INK, ["Help out", "this week"], 500, 1.04));
  print([1.0, 0.12], [-0.37, -0.27], 0.35, 0.056, words(0.073, SOFT, ["Pick a day. Bring a friend."], 400));
  const hero = [
    block(ink, [0.8, 0.8, 0.05, 0.05], [0.5, -0.42], 1.05),
    print([0.76, 0.76], [0.5, -0.42], 1.05, 0.058, picture(0)),
  ];
  const signUp = [
    block(blue, [0.52, 0.19, 0.05, 0.085], [-0.61, 0.05], 0.6),
    print([0.52, 0.19], [-0.61, 0.05], 0.6, 0.058, centred(0.085, "#fff", "Sign up")),
  ];
  [
    ["Food packing", "Sat, 9 am"],
    ["Garden day", "Sun, 4 pm"],
  ].forEach(([title, when], i) => {
    const x = i ? 0.46 : -0.46;
    block(card, [0.86, 0.86, 0.04, 0.05], [x, 0.68], 0.55);
    print([0.76, 0.42], [x, 0.51], 0.72, 0.05, picture(0.4 + i * 0.5));
    print([0.76, 0.26], [x, 0.93], 0.62, 0.05, (g, w, h) => {
      words(0.092, INK, [title])(g, w, h);
      g.translate(0, 0.12);
      words(0.074, SOFT, [when], 400)(g, w, h);
    });
  });

  const dark = navy();
  const tiles = PLACES.map(([x, z]) => {
    const tile = new THREE.Group();
    tile.position.set(x, 0, z);
    tile.add(slab(TILE.width, TILE.depth, TILE.height, 0.09, dark, 0.01));
    const top = new THREE.Group();
    top.position.y = TILE.height + 0.004;
    tile.add(top);
    content.add(tile);
    return { tile, top };
  });
  const front = (i: number, draw: Draw) => tiles[i].top.add(printed(TILE.width, TILE.depth, draw, 420));
  /** From a tile's top left corner (as drawn) to its place in the scene. */
  const place = (o: THREE.Object3D, x: number, y: number, height = 0) =>
    o.position.set(x - TILE.width / 2, height, y - TILE.depth / 2);
  /** The story's picture, raised on a card. */
  const story = (i: number, w: number, d: number, x: number, y: number) => {
    const group = new THREE.Group();
    const top = printed(w - 0.03, d - 0.03, picture(0));
    top.position.y = 0.055;
    group.add(slab(w, d, 0.05, 0.05, ink, 0.006), top);
    place(group, x, y);
    tiles[i].top.add(group);
    return group;
  };
  const empty = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 0.05) => {
    g.fillStyle = FAINT;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };

  // 1. A post: the picture, two lines of text, and a heart.
  front(0, face("Post", (g) => {
    empty(g, 0.09, 0.28, 0.66, 0.46);
    empty(g, 0.09, 0.8, 0.6, 0.04, 0.02);
    empty(g, 0.09, 0.87, 0.42, 0.04, 0.02);
  }));
  const post = story(0, 0.68, 0.48, 0.42, 0.51);
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.075);
  shape.bezierCurveTo(-0.05, -0.04, -0.095, 0, -0.095, 0.035);
  shape.bezierCurveTo(-0.095, 0.085, -0.025, 0.095, 0, 0.045);
  shape.bezierCurveTo(0.025, 0.095, 0.095, 0.085, 0.095, 0.035);
  shape.bezierCurveTo(0.095, 0, 0.05, -0.04, 0, -0.075);
  const heart = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false }), glow(BRAND.pink));
  heart.rotation.x = -Math.PI / 2;
  place(heart, 0.17, 1.02);
  tiles[0].top.add(heart);

  // 2. A video, upright for phones, that plays.
  front(1, face("Video", (g) => empty(g, 0.17, 0.28, 0.5, 0.74)));
  const video = story(1, 0.52, 0.76, 0.42, 0.65);
  const triangle = new THREE.Shape([new THREE.Vector2(-0.045, 0.065), new THREE.Vector2(-0.045, -0.065), new THREE.Vector2(0.07, 0)]);
  const play = new THREE.Mesh(new THREE.ExtrudeGeometry(triangle, { depth: 0.02, bevelEnabled: false }), glow("#ffffff", 0.95));
  play.rotation.x = -Math.PI / 2;
  play.position.set(0, 0.085, 0.08);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 40), blue);
  disc.position.set(0, 0.07, 0.08);
  const played = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 0.022), glow("#ffffff", 1.1));
  played.position.set(0, 0.062, 0.31);
  video.add(disc, play, played);

  // 3. The map listing: a pin on the right street, and a strip that says so.
  front(2, face("On the map", (g) => {
    g.strokeStyle = FAINT;
    g.lineWidth = 0.035;
    g.beginPath();
    for (const [x1, y1, x2, y2] of [[0.09, 0.46, 0.75, 0.36], [0.09, 0.74, 0.75, 0.64], [0.28, 0.3, 0.34, 0.84], [0.56, 0.28, 0.62, 0.8]]) {
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
    }
    g.stroke();
  }));
  const pin = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), glow(BRAND.pink));
  head.position.y = 0.26;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.24), glow("#ffffff", 1));
  stem.position.y = 0.12;
  pin.add(head, stem);
  place(pin, 0.59, 0.665);
  const open = new THREE.Group();
  const openWords = printed(0.62, 0.17, centred(0.092, "#fff", "Open now"), 420);
  openWords.position.y = 0.054;
  open.add(slab(0.62, 0.17, 0.05, 0.08, blue, 0.008), openWords);
  place(open, 0.42, 0.97);
  tiles[2].top.add(pin, open);

  // 4. Visitors to the page: the last bar grows as people come back.
  front(3, face("Visitors", (g) => empty(g, 0.09, 1.0, 0.66, 0.01, 0)));
  const bars = [0.1, 0.15, 0.13, 0.2, 0.38].map((height, i) => {
    const bar = slab(0.105, 0.28, 1, 0.02, paint(`#${brandAt(i / 4).getHexString()}`, 0.32), 0.008);
    place(bar, 0.145 + i * 0.138, 0.82);
    bar.scale.y = height;
    tiles[3].top.add(bar);
    return { bar, height };
  });

  // The three ways out from the page's picture, drawn; and the ways back to
  // its button, which only the lights show.
  const from = new THREE.Vector3(-0.45, 0.42, -0.42);
  const button = new THREE.Vector3(-1.56, 0.36, 0.05);
  const ways = [0, 1, 2].map((i) => {
    const there = new THREE.Vector3(PLACES[i][0], 0.2, PLACES[i][1]);
    const out = arch(from.clone(), there, 1.15);
    content.add(archLine(out, brandAt((i + 0.5) / 3)));
    const light = comet(0.013);
    content.add(light.mesh);
    return { out, back: arch(there, button.clone(), 1.3), light };
  });

  return {
    content,
    // The page, then post, video, map and visitors, as in MARKETING.items.
    links: [
      { object: page, href: "/suite/sites#includes" },
      ...tiles.map(({ tile }, i) => ({ object: tile, href: `/suite/sites#marketing-${i + 1}` })),
    ],
    update: (time, focus) => {
      const t = (time + OFFSET) % ROUND;
      const leaving = 1 - smoothstep(t, ROUND - 0.7, ROUND - 0.2);
      const pulse = (at: number, width = 4) => Math.exp(-Math.pow((t - at) * width, 2));
      /** 0 before the story reaches tile `i`, 1 once it has. */
      const reached = (i: number) => {
        const at = OUT.first + OUT.each * i + OUT.takes;
        return smoothstep(t, at - 0.1, at + 0.35) * leaving;
      };
      const arrivals = [0, 1, 2, 3, 4, 5].map((i) => BACK.first + BACK.each * (i % 3) + BACK.again * Math.floor(i / 3) + BACK.takes);

      layers.forEach(({ mesh, lift, above }) => {
        mesh.position.y = 0.02 + above + lift * (0.13 + 0.27 * focus) + Math.sin(time * 0.9 + lift * 5) * 0.012 * focus;
      });
      const sent = pulse(OUT.first, 3) * 0.07;
      hero.forEach((o) => (o.position.y += sent));
      const pressed = arrivals.reduce((sum, at) => sum + pulse(at, 7), 0) * 0.035;
      signUp.forEach((o) => (o.position.y -= pressed));
      tiles.forEach(({ tile }, i) => {
        tile.position.y = 0.02 + (0.05 + 0.03 * (i % 2)) * focus + Math.sin(time * 0.8 + i * 1.7) * 0.01 * focus;
      });

      grow(post, reached(0));
      grow(heart, reached(0) * (1 + 0.18 * Math.max(0, Math.sin(time * 5)) * pulse(4, 0.6)));
      grow(video, reached(1));
      const progress = clamp((t - OUT.first - OUT.each - OUT.takes) / 6, 0.02, 1) * 0.44;
      played.scale.x = progress;
      played.position.x = -0.22 + progress / 2;
      grow(pin, reached(2));
      grow(open, reached(2));
      const last = bars[bars.length - 1];
      const come = arrivals.reduce((sum, at) => sum + smoothstep(t, at, at + 0.3), 0) / arrivals.length;
      last.bar.scale.y = 0.06 + (last.height - 0.06) * come * leaving;

      ways.forEach(({ out, back, light }, i) =>
        light.move((age, at) => {
          const now = t - age;
          const outward = (now - OUT.first - OUT.each * i) / OUT.takes;
          if (outward > 0 && outward < 1) {
            out.getPoint(smoothstep(outward, 0, 1), at);
            return true;
          }
          for (const again of [0, BACK.again]) {
            const homeward = (now - BACK.first - BACK.each * i - again) / BACK.takes;
            if (homeward > 0 && homeward < 1) {
              back.getPoint(smoothstep(homeward, 0, 1), at);
              return true;
            }
          }
          return false;
        }),
      );
    },
  };
}
