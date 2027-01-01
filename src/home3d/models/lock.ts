import * as THREE from "three";
import { arch, brandAt, centred, face, glow, grow, paint, printed, roundedRect } from "../kit";
import { after, chip, clock, courier, float, person, brandPaint, phone, layout, text, bar, tick, tile, WHITE } from "../props";
import type { Model } from "../stage";

/** Singpass: a login goes from a phone to the service through a stronger
 *  lock, which opens only for the right key and closes behind it. */
export default function lock(): Model {
  const content = new THREE.Group();
  const user = tile(content, 1.14, 2.4, -1.33, 0, face("", (_, write) => write(0.1, 2.16, 0.13, WHITE, "Your user", 500)));
  const mobile = user.put(phone(0.74, 1.16, layout(
    [0.12, 0.16, text(0.11, WHITE, "Your website", 500)],
    [0.12, 0.36, bar(0.5, 0.04)],
    [0.12, 0.45, bar(0.36, 0.04)],
  )), 0.57, 1.1);
  const button = chip("Log in", 0.52, "#2f62ff", 0.1);
  button.position.set(0, 0.075, 0.3);
  mobile.add(button);
  const site = tile(content, 1.14, 2.4, 1.33, 0, face("", (_, write) => write(0.1, 2.16, 0.13, WHITE, "Your service", 500)));
  const member = site.put(person(brandPaint(0.7), 2.6), 0.57, 1.15);
  const inside = site.put(new THREE.Group(), 0.57, 1.8);
  inside.add(chip("Logged in", 0.8, "#e08fcb", 0.115, "#12102a"));
  const ok = site.put(tick(0.12), 0.9, 0.95, 0.3);

  const pad = new THREE.Group();
  pad.position.set(0, 0.1, 0.05);
  content.add(pad);
  const shape = new THREE.ExtrudeGeometry(roundedRect(0.98, 0.8, 0.14), { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 16 });
  shape.translate(0, 0.46, -0.15);
  const at = shape.attributes.position;
  const colours: number[] = [];
  for (let i = 0; i < at.count; i++) brandAt((at.getX(i) + 0.5) / 1).toArray(colours, colours.length);
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  const body = new THREE.Mesh(shape, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 }));
  body.castShadow = true;
  const label = printed(0.98, 0.3, centred(0.15, WHITE, "FAPI 2.0"), 420);
  label.rotation.x = 0;
  label.position.set(0, 0.24, 0.186);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 32), paint("#0a0d1e", 0.4));
  hole.rotation.x = Math.PI / 2;
  hole.position.set(0, 0.58, 0.18);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.17, 0.04), paint("#0a0d1e", 0.4));
  slot.position.set(0, 0.48, 0.18);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), glow(WHITE, 1.6));
  core.position.set(0, 0.58, 0.2);
  const shackle = new THREE.Group();
  const steel = paint("#c3cbf0", 0.22, 0.85);
  const bend = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 20, 48, Math.PI), steel);
  bend.position.y = 0.28;
  bend.castShadow = true;
  shackle.add(bend);
  for (const x of [-0.28, 0.28]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.4, 24), steel);
    leg.position.set(x, 0.1, 0);
    leg.castShadow = true;
    shackle.add(leg);
  }
  shackle.position.y = 0.86;
  pad.add(body, label, hole, slot, core, shackle);

  const keyhole = new THREE.Vector3(0, 0.84, 0.27);
  const light = courier(content, [
    [arch(user.spot(0.57, 1.4, 0.35), keyhole, 1.3), 0.8, 1.1],
    [arch(keyhole, site.spot(0.57, 1.2, 0.5), 1.4), 2.9, 1.1],
  ]);
  const now = clock(8, 5.2);
  return {
    content,
    links: [
      { object: user.group, href: "#demo" },
      { object: pad, href: "#changes" },
      { object: site.group, href: "#offer" },
    ],
    tall: 1.75,
    pitch: 0.42,
    yaw: 0.42,
    update: (time, focus) => {
      const t = now(time);
      const stay = 1 - after(t, 7.2);
      float([user, site], time, focus);
      mobile.position.y = 0.1 * focus;
      button.position.y = 0.075 - 0.03 * Math.exp(-(((t - 0.6) * 5) ** 2));
      pad.position.y = 0.04 + 0.1 * focus + Math.sin(time * 1.1) * 0.015;
      pad.rotation.y = Math.sin(time * 0.5) * 0.14;
      const open = after(t, 2.0, 0.6) * (1 - after(t, 4.1, 0.5));
      shackle.position.y = 0.86 + 0.24 * open;
      grow(core, after(t, 1.8, 0.3) * (1 - after(t, 4.4, 0.5)));
      grow(member, 0.4 + 2.2 * after(t, 4.0) * stay);
      grow(ok, after(t, 4.3) * stay);
      grow(inside, after(t, 4.6) * stay);
      light(t);
    },
  };
}
