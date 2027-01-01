import * as THREE from "three";
import { face, glow, grow, paint, printed, slab } from "../kit";
import { after, brandPaint, clock, FAINT, float, pin, QUIET, text, tick, tile, track, tree, vehicle, WHITE } from "../props";
import type { Model } from "../stage";

const LOOP = { x: 1.3, y: 1.33, a: 0.98, b: 0.72 };

/** Transport: cars going round between the airport and a hotel, and the
 *  trips they are on. */
export default function transport(): Model {
  const content = new THREE.Group();
  const land = tile(content, 2.6, 2.4, -0.62, 0, face("Today", (g) => {
    const oval = () => {
      g.beginPath();
      g.ellipse(LOOP.x, LOOP.y, LOOP.a, LOOP.b, 0, 0, Math.PI * 2);
      g.stroke();
    };
    g.strokeStyle = "rgba(159, 176, 234, 0.24)";
    g.lineWidth = 0.3;
    oval();
    g.strokeStyle = "rgba(255, 255, 255, 0.55)";
    g.lineWidth = 0.014;
    g.setLineDash([0.08, 0.07]);
    oval();
  }, 0.15));
  const ring = track(Array.from({ length: 97 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2;
    return new THREE.Vector3(LOOP.x - 1.3 + LOOP.a * Math.cos(a), 0, LOOP.y - 1.2 + LOOP.b * Math.sin(a));
  }));
  const cars = (["car", "van", "car", "bus"] as const).map((kind, i) => {
    const car = land.put(vehicle(kind, ["#ffffff", "#dfe5ff", "#8fa9ff", "#f3d3ea"][i]), 0, 0);
    car.scale.setScalar(0.46);
    return car;
  });
  // The airport's tower and the hotel, inside and beside the road.
  const wall = paint("#5a6cc6", 0.45);
  const terminal = land.put(slab(0.86, 0.34, 0.16, 0.06, wall, 0.012), 1.3, 1.42);
  const tower = land.put(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.56, 24), wall), 0.86, 1.18, 0.28);
  const cabin = land.put(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.12, 24), glow("#8fb0ff", 1.05)), 0.86, 1.18, 0.6);
  const hotel = land.put(new THREE.Group(), 2.2, 0.38);
  hotel.add(slab(0.42, 0.3, 0.86, 0.03, brandPaint(0.55, 0.45), 0.012));
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.01), glow("#ffd9a8", (i * 3 + j) % 4 ? 1.1 : 0.25));
      pane.position.set(-0.125 + j * 0.125, 0.16 + i * 0.14, 0.152);
      hotel.add(pane);
    }
  [[0.2, 0.55], [0.35, 2.15], [2.4, 2.1], [1.3, 0.35]].forEach(([x, y], i) => land.put(tree(1.2 + (i % 2) * 0.4), x, y));
  const pins = [[1.3, 1.42, "Airport"], [2.2, 0.38, "Hotel"]].map(([x, y, name], i) => {
    const flag = land.put(pin(i ? "#f0a6d0" : "#7da0ff", i ? 1.08 : 0.42), Number(x), Number(y));
    const label = printed(0.6, 0.16, text(0.13, WHITE, String(name), 500), 420);
    label.rotation.x = -0.6;
    label.position.set(0.38, i ? 1.08 : 0.42, 0);
    flag.add(label);
    return flag;
  });

  const trips = tile(content, 1.12, 2.4, 1.36, 0, face("Trips", (g, write) => {
    [["07:30", "Airport"], ["08:15", "Hotel"], ["09:00", "Airport"], ["09:40", "Office"]].forEach(([when, where], i) => {
      const y = 0.4 + i * 0.48;
      g.fillStyle = FAINT;
      g.beginPath();
      g.roundRect(0.09, y, 0.94, 0.4, 0.07);
      g.fill();
      write(0.16, y + 0.05, 0.125, WHITE, when, 500);
      write(0.16, y + 0.22, 0.095, QUIET, where);
    });
  }, 0.15));
  const ticks = [0, 1, 2, 3].map((i) => trips.put(tick(0.09, ["#2f62ff", "#7b6ae0", "#b27fd8", "#e08fcb"][i]), 0.88, 0.6 + i * 0.48));
  const at = clock(10, 7);
  return {
    content,
    links: [
      { object: land.group, href: "/suite/fleet#demo" },
      { object: trips.group, href: "/suite/dispatch" },
    ],
    tall: 1.1,
    update: (time, focus) => {
      const t = at(time);
      const stay = 1 - after(t, 9.2);
      float([land, trips], time, focus);
      cars.forEach((car, i) => ring.place(car, (time * 0.055 + i / cars.length) % 1));
      [terminal, hotel].forEach((b) => (b.scale.y = Math.max(0.02, focus)));
      tower.scale.y = Math.max(0.02, focus);
      cabin.position.y = 0.06 + 0.54 * focus;
      pins.forEach((p, i) => grow(p, focus * (1 + 0.03 * Math.sin(time * 2 + i))));
      ticks.forEach((k, i) => grow(k, after(t, 1 + i * 1.6) * stay));
    },
  };
}
