import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak, rippleOverlay } from './props.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';
import { GIANT, BED, bedroom, placeRoom, tufts, waterDome, waterBall, crumb, bits, puff, catHead, catBody, spiderLeg, building, rings, roomMaterials } from './room.js';

export const DURATION = 33.27;

// [start, text, end?]
export const CAPTIONS = [
  [0.16, 'If you shrank'], [0.80, 'to just'], [0.96, 'one centimeter'], [1.92, 'tall'],
  [2.56, 'your bedroom'], [3.28, 'would become'], [3.84, 'a dangerous'], [4.72, 'jungle'],
  [5.52, 'Some people'], [6.08, 'think'], [6.40, 'falling off'], [7.04, 'your bed'], [7.52, 'would kill you'],
  [8.24, 'But'], [8.40, 'at this size'], [9.36, 'air resistance'], [10.24, 'slows you'], [10.96, 'so much'],
  [11.36, "you'd land"], [11.92, 'and walk away'],
  [12.88, 'The real danger'], [13.76, 'is the carpet'], [14.80, 'where fibers'], [15.60, 'tower'],
  [16.00, 'over your head'], [16.64, 'like grass'],
  [17.44, 'A single drop'], [18.32, 'of water'], [18.88, 'could trap you'], [19.84, 'because'],
  [20.08, 'its surface'], [20.72, 'tension'], [21.20, 'would be'], [21.52, 'too strong'], [22.00, 'to break'],
  [22.64, 'Your tiny body'], [23.52, 'would lose'], [24.00, 'heat'], [24.48, 'so fast'], [25.12, "you'd need"],
  [25.52, 'to eat'], [25.92, 'almost'], [26.24, 'constantly'],
  [26.96, 'And your'], [27.28, 'pet cat?'], [27.88, 'It would stand'], [28.72, 'as tall'], [29.20, 'as a'],
  [29.88, 'fourteen-story'], [30.40, 'building'],
  [30.88, "And that's"], [31.28, 'before we meet'], [31.92, 'the insects', 33.0],
];
// [fadeInStart, fullStart, fullEnd, fadeOutEnd] to black
export const FADES = [[8.0, 8.14, 8.22, 8.38], [32.85, 33.15, 40, 41]];

// ---------- helpers ----------
const WARM = { top: 0xf2e4d0, mid: 0xf0d8b8, horizon: 0xecd0ac, floorC: 0xc89c70 };
function stage(makeStage, { shadowSize = 8, sunDir = [-3, 6, 4], fog = [120, 1100], sky = WARM } = {}) {
  const scene = makeStage({ shadowSize, sunDir });
  scene.children.forEach(c => { if (c.isMesh && c.material.isShadowMaterial) c.visible = false; });
  const u = scene.userData.sky.material.uniforms;
  for (const k in sky) u[k].value.set(sky[k]);
  if (fog) scene.fog = new THREE.Fog(sky.horizon, fog[0], fog[1]);
  scene.traverse(o => { if (o.isHemisphereLight) { o.color.set(0xfff1de); o.groundColor.set(0x9a8068); o.intensity = 0.9; } });
  return scene;
}
// move the sun's shadow box to follow the action
function aimSun(scene, center, size, dir = [-3, 6, 4], dist = 40) {
  const key = scene.userData.key, d = V(...dir).normalize();
  key.target.position.copy(center); key.position.copy(center).addScaledVector(d, dist);
  const c = key.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 0.5; c.far = dist * 2.5;
  c.updateProjectionMatrix(); key.target.updateMatrixWorld();
}
function bigCam(fov) { const c = cam(fov); c.near = 0.03; c.far = 3000; return c; }
// circles along the camera->target line, to clear carpet fibres out of the view
function corridor(from, to, r = 0.75, n = 7, skip = 0) {
  const out = [];
  for (let i = skip; i <= n; i++) { const k = i / n; out.push({ x: lerp(from.x, to.x, k), z: lerp(from.z, to.z, k), r }); }
  return out;
}
const yawTo = (dx, dz) => Math.atan2(dx, dz);
function idle(t, k = 1) { return Math.sin(t * 1.6) * 0.012 * k; }
const STAND = {
  lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0],
  lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07],
};
function pose(h, t, extra = {}) {
  const p = { ...STAND, ...extra };
  p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0];
  h.setPose(p);
}
function walkPose(ph, extra = {}) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return {
    ...STAND,
    lHip: [-0.5 * s, 0, 0.05], rHip: [0.5 * s, 0, -0.05],
    lKn: [0.15 + Math.max(0, c) * 0.75, 0, 0], rKn: [0.15 + Math.max(0, -c) * 0.75, 0, 0],
    lAn: [0.12 * s, 0, 0], rAn: [-0.12 * s, 0, 0],
    lSh: [0.45 * s, 0, 0.14], rSh: [-0.45 * s, 0, -0.14], lEl: [-0.45, 0, 0], rEl: [-0.45, 0, 0],
    spine: [0.06, 0.08 * s, 0], drop: -0.035 * Math.abs(c), ...extra,
  };
}
const crouch = (k) => ({
  ...STAND, drop: -0.24 * k, spine: [0.3 * k, 0, 0], neck: [-0.15 * k, 0, 0],
  lHip: [-0.7 * k, 0, 0.12], rHip: [-0.7 * k, 0, -0.12], lKn: [1.25 * k, 0, 0], rKn: [1.25 * k, 0, 0], lAn: [-0.55 * k, 0, 0], rAn: [-0.55 * k, 0, 0],
  lSh: [-0.4 * k, 0, 0.16 + 0.5 * k], rSh: [-0.4 * k, 0, -0.16 - 0.5 * k],
});
// hero = the shrunken you
function hero() { return makeHuman('casual'); }

// ============ SHOT 1: you shrink, the bedroom swells around you ============
function shot1({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 6, fog: [1e4, 2e4] });
  const room = bedroom(); scene.add(room);
  const tf = tufts({ w: 14, d: 14, spacing: 0.5, seed: 11 }); const tg = new THREE.Group(); tg.add(tf); scene.add(tg);
  const h = hero(); h.root.rotation.y = 0.35; scene.add(h.root);
  const rg = rings(3); h.root.add(rg);
  const glow = glowSprite(0x8fe8ff, 3); glow.position.y = 1; h.root.add(glow);
  const c = bigCam(40);
  aimSun(scene, V(0, 0, 0), 7);
  return {
    scene, camera: c,
    update(t) {
      const k = easeInOut(range(t, 0.45, 2.1));
      const s = Math.pow(GIANT, k);
      placeRoom(room, [0.05, 0, 0.35], s);
      tg.scale.setScalar(s / GIANT);
      scene.fog.near = lerp(1e4, 120, k); scene.fog.far = lerp(2e4, 1100, k);
      const amaze = smooth(range(t, 1.5, 2.3));
      pose(h, t, {
        neck: [-0.15 * amaze, 0.4 * Math.sin(t * 1.5) * amaze, 0], head: [-0.15 * amaze, 0, 0],
        lSh: [0.05, 0, 0.16 + 0.5 * amaze], rSh: [0.05, 0, -0.16 - 0.5 * amaze], lEl: [-0.25 - 0.6 * amaze, 0, 0], rEl: [-0.25 - 0.6 * amaze, 0, 0],
      });
      h.setMouth(0.15 + 0.6 * amaze);
      const ring = range(t, 0.4, 2.0);
      rg.children.forEach((r, i) => {
        const p = (ring * 1.6 + i * 0.33) % 1;
        r.position.y = 1.9 - p * 1.9; r.material.opacity = ring > 0 && ring < 1 ? Math.sin(p * Math.PI) * 0.9 : 0;
      });
      glow.material.opacity = Math.sin(ring * Math.PI) * 0.5;
      const cp = kf(t, [[0, [1.1, 1.55, 4.2]], [2.56, [1.3, 0.55, 3.3]]], easeInOut);
      const look = kf(t, [[0, [-0.2, 1.0, 0]], [2.56, [-0.4, 1.35, 0]]], easeInOut);
      const sh = shake(t, 0.8);
      place(c, [cp[0] + sh[0], cp[1] + sh[1], cp[2]], look);
      const toL = GIANT / s;
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.5 }], { hide: corridor(V(cp[0] * toL, 0, cp[2] * toL), V(0, 0, 0), 0.8, 8, 0) });
      return { dof: { focus: c.position.distanceTo(V(0, 1, 0)), aperture: 0.002 * k, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}

// ============ SHOT 2: crane up out of the carpet: a jungle ============
function shot2({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 18 });
  const room = bedroom(); placeRoom(room, [0.05, 0, 0.35]); scene.add(room);
  const tf = tufts({ w: 34, d: 34, spacing: 0.55, seed: 12 }); scene.add(tf);
  const h = hero(); scene.add(h.root);
  const c = bigCam(42);
  aimSun(scene, V(0, 0, 0), 18, [-2, 6, 5]);
  return {
    scene, camera: c,
    update(t) {
      const look = Math.sin(t * 1.4) * 0.5;
      h.root.rotation.y = 0.5;
      pose(h, t, { neck: [-0.25, look, 0], head: [-0.1, look * 0.4, 0], lSh: [0.05, 0, 0.3], rSh: [0.05, 0, -0.3], lEl: [-0.7, 0, 0], rEl: [-0.7, 0, 0] });
      h.setMouth(0.35);
      const k = easeInOut(range(t, 0.2, 2.9));
      const cp = V(lerp(2.0, 6, k), lerp(1.0, 7.5, k), lerp(3.4, 12, k));
      const lk = V(lerp(-0.3, -4, k), lerp(1.7, 1.0, k), lerp(-1.5, -14, k));
      tf.update(t, [{ x: 0, z: 0, r: 1.2, k: 0.6 }], { hide: k < 0.6 ? corridor(cp, V(0, 0, 0), 0.75, 6, 0) : corridor(cp, V(0, 0, 0), 0.6, 6, 3) });
      const s = shake(t, 0.7);
      place(c, [cp.x + s[0], cp.y + s[1], cp.z], [lk.x, lk.y, lk.z]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.2, 0)), aperture: 0.0016, maxblur: 0.01 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 3: at the edge of the bed, a 100 m drop ============
function shot3({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 14, sunDir: [-2, 6, 3] });
  const room = bedroom(); placeRoom(room, [BED.x1 - 0.12, BED.top, -0.9]); scene.add(room);
  const h = hero(); h.root.rotation.y = Math.PI / 2; scene.add(h.root);
  const c = bigCam(46);
  aimSun(scene, V(8, 0, 0), 14, [-2, 6, 3]);
  const R0 = 0.07 * GIANT, X0 = (0.05) * GIANT; // edge curve: radius, start of the curve
  const surfY = (x) => x <= X0 ? 0 : -(R0 - Math.sqrt(Math.max(0, R0 * R0 - (x - X0) ** 2)));
  return {
    scene, camera: c,
    update(t) {
      const peek = smooth(range(t, 0.3, 1.4));
      const fs = Math.max(0, t - 1.95);               // tumble over the edge, then drop away from the camera
      const slip = smooth(range(t, 1.8, 2.2));
      const x0 = lerp(6.5, 10.6, smooth(range(t, 0, 1.2)));
      const x = x0 + 13.5 * smooth(range(t, 1.8, 2.45));
      h.root.position.set(x, surfY(Math.min(x, x0 + 2)) - 0.5 * 60 * fs * fs, 0);
      h.root.rotation.z = -2.2 * slip - 0.25 * peek * (1 - slip);
      pose(h, t, {
        spine: [0.3 * peek, 0, 0], neck: [0.45 * peek, 0, 0], head: [0.25 * peek, 0, 0],
        lSh: [-0.4 * peek - 1.8 * slip, 0, 0.35 + 0.6 * slip], rSh: [-0.4 * peek - 1.8 * slip, 0, -0.35 - 0.6 * slip], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0],
        lHip: [-0.15 * peek, 0, 0.1], rHip: [0.15 * peek, 0, -0.1], lKn: [0.2 * peek, 0, 0], rKn: [0.2 * peek, 0, 0],
      });
      h.setMouth(0.15 + 0.7 * peek);
      const s = shake(t, 0.9);
      if (t < 1.55) { // over the shoulder, toward the edge
        const k = easeInOut(range(t, 0, 1.55));
        place(c, [lerp(1.0, 3.0, k) + s[0], lerp(3.0, 3.6, k) + s[1], lerp(3.4, 3.0, k)], [lerp(12, 14, k), lerp(0.6, -0.5, k), -0.6]);
        return { dof: { focus: c.position.distanceTo(h.root.position), aperture: 0.0012, maxblur: 0.006 }, bloom: 0.35 };
      }
      // out past the edge, looking straight down the cliff to the floor
      const k = easeOut(range(t, 1.55, 2.73));
      c.fov = 50;
      place(c, [lerp(24, 23, k) + s[0] * 3, lerp(6, 3, k), lerp(2.5, 1.8, k) + s[1] * 3], [lerp(25.5, 25, k), -100, lerp(-6, -4, k)], 0);
      return { dof: { focus: 60, aperture: 0.0003, maxblur: 0.004 }, bloom: 0.35 };
    },
  };
}

// ============ SHOT 4: slow, floaty fall; a soft landing; walk away ============
function shot4({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 10, sunDir: [3, 6, 4] });
  const room = bedroom(); placeRoom(room, [BED.x1 + 3.2 / GIANT, 0, -0.9]); scene.add(room);
  const tf = tufts({ w: 22, d: 22, spacing: 0.5, seed: 14 }); scene.add(tf);
  const h = hero(); scene.add(h.root);
  const wind = Array.from({ length: 10 }, () => { const s = streak(0xffffff); scene.add(s); return s; });
  const dust = puff(14, { seed: 4, size: 0.35, spread: 2.2, rise: 0.5, life: 1.6 }); scene.add(dust);
  const c = bigCam(40);
  const TL = 3.3, Y0 = 55;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TL;
      const y = it < 0 ? Y0 * (1 - t / TL) : 0;
      const sx = it < 0 ? Math.sin(t * 1.3) * 0.3 : 0;
      h.root.position.set(sx, y, 0);
      if (it < 0) {
        const f = t * 7, ready = smooth(range(t, 2.7, TL));
        h.root.rotation.set(-0.25 * (1 - ready), 1.0, 0.12 * Math.sin(t * 1.7) * (1 - ready));
        pose(h, t, {
          lSh: [lerp(-2.6 + 0.35 * Math.sin(f), -0.4, ready), 0, lerp(0.6, 0.9, ready)], rSh: [lerp(-2.6 + 0.35 * Math.sin(f + 2), -0.4, ready), 0, lerp(-0.6, -0.9, ready)],
          lEl: [-0.5 + 0.3 * Math.sin(f + 1), 0, 0], rEl: [-0.5 + 0.3 * Math.sin(f + 3), 0, 0],
          lHip: [lerp(-0.5 * Math.sin(f * 0.8), 0, ready), 0, 0.12], rHip: [lerp(0.5 * Math.sin(f * 0.8), 0, ready), 0, -0.12],
          lKn: [lerp(0.6 + 0.4 * Math.sin(f * 0.8 + 1), 0.1, ready), 0, 0], rKn: [lerp(0.6 - 0.4 * Math.sin(f * 0.8 + 1), 0.1, ready), 0, 0],
          neck: [-0.1, 0, 0],
        });
        h.setMouth(lerp(0.85, 0.3, smooth(range(t, 1.0, 2.0))));
      } else {
        h.root.rotation.set(0, lerp(1.0, 0.6, smooth(range(it, 0.6, 1.0))), 0);
        const sq = it < 0.15 ? smooth(it / 0.15) : 1 - smooth(range(it, 0.2, 0.6));
        const walk = range(it, 0.75, 1.6);
        if (walk <= 0) {
          const p = crouch(sq);
          const tada = smooth(range(it, 0.35, 0.65));
          p.lSh = [lerp(p.lSh[0], -0.3, tada), 0, lerp(p.lSh[2], 1.6, tada)]; p.rSh = [lerp(p.rSh[0], -0.3, tada), 0, lerp(p.rSh[2], -1.6, tada)];
          h.setPose(p); h.setMouth(0.1 + 0.5 * tada);
        } else {
          const ph = (it - 0.75) * 9;
          h.setPose(walkPose(ph)); h.setMouth(0.1);
          const d = (it - 0.75) * 1.4 * smooth(walk * 3);
          h.root.position.set(Math.sin(0.6) * d, 0, Math.cos(0.6) * d);
        }
      }
      // wind streaks rushing up past the faller
      wind.forEach((s, i) => {
        const p = (t * 1.6 + i / wind.length) % 1;
        const a = i * 2.4, r = 0.9 + (i % 3) * 0.5;
        const base = V(h.root.position.x + Math.cos(a) * r, y + lerp(-1, 4, p), Math.sin(a) * r);
        s.set(base, base.clone().add(V(0, 1.8, 0)), 0.012, it < -0.3 ? 0.45 * Math.sin(p * Math.PI) : 0);
      });
      dust.position.set(0, 0.1, 0); dust.update(it);
      const kick = it > 0 ? 1.4 * Math.exp(-it * 2.5) : 0;
      // camera rides beside, then settles
      const settle = smooth(range(it, -0.6, 0.4));
      const cy = lerp(y + 0.7, 1.4, settle);
      const cp = V(lerp(5.5, 5.0, settle), cy, lerp(3.4, 4.2, settle));
      const lk = V(0, lerp(y + 1.0, 0.9, settle), 0);
      tf.update(t, [{ x: h.root.position.x, z: h.root.position.z, r: 1.0 + 2.5 * kick, k: 0.5 + kick }], { hide: corridor(cp, h.root.position, 0.8, 8, 0) });
      const s = shake(t, 0.6 + (it > 0 ? 4 * Math.exp(-it * 4) : 0), 5);
      place(c, [cp.x + s[0], cp.y + s[1], cp.z], [lk.x, lk.y, lk.z]);
      return { dof: { focus: c.position.distanceTo(V(h.root.position.x, lk.y, 0)), aperture: 0.0016, maxblur: 0.008 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 5: pushing through carpet fibres taller than you ============
function shot5({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 12, sunDir: [-2, 6, 4] });
  const room = bedroom(); placeRoom(room, [0.35, 0, 0.7]); scene.add(room);
  const tf = tufts({ w: 26, d: 16, spacing: 0.45, seed: 15, h: [2.5, 3.4] }); scene.add(tf);
  const h = hero(); h.root.rotation.y = Math.PI / 2; scene.add(h.root);
  const c = bigCam(42);
  aimSun(scene, V(0, 0, 0), 12, [-2, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      const x = -3.2 + t * 1.3;
      h.root.position.set(x, 0, 0);
      const ph = t * 8.5;
      const push = Math.sin(ph);
      h.setPose(walkPose(ph, {
        lSh: [-1.4 - 0.3 * push, 0, 0.5 + 0.3 * push], rSh: [-1.4 + 0.3 * push, 0, -0.5 + 0.3 * push], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0],
        spine: [0.15, 0.1 * push, 0], neck: [-0.15, -0.35, 0],
      }));
      h.setMouth(0.25 + 0.15 * Math.abs(push));
      const up = smooth(range(t, 2.4, 3.6));
      const cp = V(x - 0.2 + lerp(0, 0.8, up), lerp(1.25, 0.4, up), lerp(3.6, 4.2, up));
      const lk = V(x + 0.4, lerp(1.1, 2.0, up), 0);
      tf.update(t, [{ x: x + 0.45, z: 0, r: 1.15, k: 0.9 }, { x: x - 0.8, z: 0, r: 0.8, k: 0.5 }], { hide: corridor(cp, V(x, 0, 0), 0.75, 7, 0), sway: 0.06 });
      const s = shake(t, 1.2, 9);
      place(c, [cp.x + s[0], cp.y + s[1], cp.z], [lk.x, lk.y, lk.z]);
      return { dof: { focus: c.position.distanceTo(V(x, 1.1, 0)), aperture: 0.0025, maxblur: 0.012 }, bloom: 0.35 };
    },
  };
}

// ============ SHOT 6: a water drop lands on you; surface tension holds ============
function shot6({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [-2, 6, 5] });
  const room = bedroom(); placeRoom(room, [2.3, 0, 0.9]); scene.add(room);
  const h = hero(); scene.add(h.root);
  const ball = waterBall(1.25); scene.add(ball);
  const dome = waterDome(2.2, 2.9); scene.add(dome);
  const rp = rippleOverlay(dome);
  const spl = bits(18, { seed: 3, size: 0.16, mat: roomMaterials().water, spread: 9, up: 4.5, gravity: -14, detail: 3 }); scene.add(spl);
  const c = bigCam(38);
  aimSun(scene, V(0, 0, 0), 8, [-2, 6, 5]);
  const TI = 1.35;
  const [RX, RY] = dome.userData.dims;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI;
      ball.visible = it < 0; dome.visible = it >= 0;
      ball.position.set(0, 1.9 + 1.25 + Math.max(0, -it) * 8, 0);
      ball.scale.set(0.92, 1.12, 0.92);
      const w = it > 0 ? Math.exp(-it * 2.6) * Math.cos(it * 13) : 0;
      const sx = RX * (1 - 0.22 * w), sy = RY * (1 + 0.32 * w);
      dome.userData.setSize(sx, sy);
      spl.position.set(0, 2.2, 0); spl.update(it, -2.2);
      // hero: looks up, gets swamped, staggers to the wall and pushes
      const walk = smooth(range(it, 0.5, 1.4));
      const hz = lerp(0, 1.5, walk) - 0.12 * smooth(range(it, 4.4, 4.9)) * 0;
      h.root.position.set(0, 0, hz);
      const yc = dome.position.y;
      const wallZ = (y) => sx * Math.sqrt(Math.max(0, 1 - ((y - yc) / sy) ** 2));
      const strain = Math.sin(t * 17) * 0.02;
      if (it < 0.5) {
        const look = smooth(range(t, 0.2, 0.8));
        pose(h, t, { neck: [-0.45 * look, 0, 0], head: [-0.2 * look, 0, 0], lSh: [-0.6 * look, 0, 0.4], rSh: [-0.6 * look, 0, -0.4], lEl: [-0.9 * look, 0, 0], rEl: [-0.9 * look, 0, 0] });
        h.setMouth(0.2 + 0.7 * look);
      } else {
        const p = range(it, 1.3, 1.6);
        h.setPose({ ...STAND, spine: [0.12 + strain, 0, 0], chest: [0.05, 0, 0], neck: [-0.1, 0, strain * 3], lHip: [-0.25, 0, 0.1], lKn: [0.3, 0, 0], rHip: [0.35, 0, -0.1], rKn: [0.1, 0, 0], rAn: [-0.2, 0, 0] });
        h.root.updateMatrixWorld(true);
        for (const [s, k] of [[1, 'l'], [-1, 'r']]) {
          const y = 1.4 + s * 0.05;
          const T = V(s * 0.3, y, lerp(hz + 0.4, wallZ(y) - 0.06, smooth(p)) + strain);
          ikArm(h, k, T, V(s * 0.9, 0.9, hz - 0.2), V(0, 1, 0.2));
        }
        h.setMouth(0.75 + 0.15 * Math.sin(t * 9));
      }
      // red ripples where the hands press: the surface pushes back
      const press = it > 1.5 ? 1 : 0;
      const u = rp.material.uniforms;
      dome.updateMatrixWorld(true);
      u.uCenter.value.copy(dome.worldToLocal(V(0, 1.4, wallZ(1.4))));
      u.uAmp.value = press * Math.min(1, (it - 1.5) * 3) * (0.8 + 0.2 * Math.sin(t * 6));
      u.uRadius.value = press * (0.12 + 0.3 * easeOut(range(it, 1.5, 3.5)));
      u.uRings.value = 60; u.uSpot.value = 0.06; u.uSpotAmp.value = 0.9; u.uTime.value = t; u.uBlot.value = 0;
      // camera
      let cp, lk;
      if (it < 0.3) { c.fov = 44; cp = [0.9, 1.4, 8.0]; lk = [0, lerp(2.6, 2.2, smooth(range(t, 0.6, 1.6))), 0]; }
      else { c.fov = 38; const k = easeInOut(range(it, 0.3, 3.8)); cp = [lerp(1.4, 0.7, k), lerp(1.7, 1.55, k), lerp(6.6, 4.4, k)]; lk = [0, lerp(1.3, 1.35, k), lerp(0.5, 1.4, k)]; }
      const s = shake(t, 0.7 + (it > 0 ? 3.5 * Math.exp(-it * 3) : 0), 13);
      place(c, [cp[0] + s[0], cp[1] + s[1], cp[2]], lk);
      return { dof: { focus: c.position.distanceTo(V(0, 1.4, hz)), aperture: 0.0016, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}

// ============ SHOT 7: heat pours off the tiny body ============
function shot7({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 6, sunDir: [2, 6, 4], sky: { top: 0xcfe0f2, mid: 0xc4d8ee, horizon: 0xb9d0ea, floorC: 0x7f98b4 } });
  scene.userData.key.color.set(0xcfe2ff);
  const room = bedroom(); placeRoom(room, [0.6, 0, 0.8]); scene.add(room);
  const tf = tufts({ w: 16, d: 16, spacing: 0.5, seed: 17 }); scene.add(tf);
  const h = hero(); h.root.rotation.y = 0.55; scene.add(h.root);
  const heat = [];
  for (let i = 0; i < 6; i++) {
    const sp = sparks(70, { speed: 0.9, spread: 1.6, gravity: 1.4, life: 1.3, size: 0.09, seed: 60 + i, color: [1, 0.32, 0.08], dir: V(0, 1, 0) });
    sp.position.set((i % 3 - 1) * 0.18, 0.9 + (i % 2) * 0.55, 0.05); scene.add(sp); heat.push(sp);
  }
  const aura = glowSprite(0xff4a1a, 2.6); aura.position.set(0, 1.1, 0); scene.add(aura);
  const c = bigCam(36);
  aimSun(scene, V(0, 0, 0), 6, [2, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      const sh = Math.sin(t * 43) * 0.025;
      h.setPose({ ...STAND, spine: [0.08, 0, sh], chest: [0.05, sh, 0], neck: [0.05, sh * 2, 0], head: [0.05, 0, sh], lHip: [0, 0, 0.03], rHip: [0, 0, -0.03], lKn: [0.12, 0, 0], rKn: [0.12, 0, 0], drop: -0.02 });
      h.root.updateMatrixWorld(true);
      ikArm(h, 'l', V(-0.17 + sh, 1.33, 0.13), V(0.5, 1.0, 0.6), V(-1, 0, 0));
      ikArm(h, 'r', V(0.17 + sh, 1.28, 0.15), V(-0.5, 1.0, 0.6), V(1, 0, 0));
      h.setMouth(0.15 + 0.1 * Math.abs(Math.sin(t * 20)));
      heat.forEach((sp, i) => sp.update((t + i * 0.27) % 1.6));
      aura.material.opacity = 0.35 + 0.1 * Math.sin(t * 5);
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }], { hide: corridor(V(0.5, 0, 5), V(0, 0, 0), 0.75, 7, 0) });
      const k = easeInOut(range(t, 0, 1.9));
      const s = shake(t, 1, 3);
      place(c, [lerp(0.7, 0.45, k) + s[0], lerp(1.55, 1.45, k) + s[1], lerp(4.6, 3.7, k)], [0, 1.2, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.2, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.8, exposure: 0.95 };
    },
  };
}

// ============ SHOT 8: so you eat. And eat. ============
function shot8({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 6, sunDir: [-2, 6, 5] });
  const room = bedroom(); placeRoom(room, [0.62, 0, 0.82]); scene.add(room);
  const tf = tufts({ w: 16, d: 16, spacing: 0.5, seed: 18 }); scene.add(tf);
  const h = hero(); scene.add(h.root);
  const cr = crumb(0.42, 5); scene.add(cr);
  const stash = [[-1.1, 0.35, -0.6, 7], [1.2, 0.3, -0.4, 8], [-0.7, 0.25, 0.5, 9], [0.9, 0.22, 0.7, 10]].map(([x, s, z, seed]) => { const m = crumb(s, seed); m.position.set(x, s * 0.7, z); scene.add(m); return m; });
  const fall = bits(26, { seed: 9, size: 0.04, spread: 1.2, up: 0.6 }); scene.add(fall);
  const c = bigCam(36);
  aimSun(scene, V(0, 0, 0), 6, [-2, 6, 5]);
  return {
    scene, camera: c,
    update(t) {
      const chew = Math.sin(t * 26);
      const bite = Math.max(0, chew);
      h.setPose({ ...STAND, spine: [0.08, 0, 0], neck: [0.15 + 0.12 * bite, 0, 0], head: [0.1 * bite, 0, 0], lKn: [0.1, 0, 0], rKn: [0.1, 0, 0] });
      h.setMouth(0.15 + 0.75 * Math.max(0, -chew));
      const eaten = range(t, 0, 2.45);
      const cs = lerp(1, 0.55, eaten);
      cr.scale.setScalar(cs); cr.position.set(0, 1.22 - 0.1 * eaten, 0.36);
      cr.rotation.set(0.3, t * 1.2, 0);
      h.root.updateMatrixWorld(true);
      for (const [s, k] of [[1, 'l'], [-1, 'r']]) ikArm(h, k, V(s * (0.12 + 0.3 * cs), 1.15, 0.33), V(s * 0.8, 0.8, -0.2), V(0, 1, 0));
      fall.position.set(0, 1.25, 0.45); fall.update((t % 1.2) - 0.1, -1.25);
      stash.forEach((m, i) => m.visible = t < 0.6 + i * 0.45 ? true : false);
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }, { x: -1.1, z: -0.6, r: 0.6, k: 0.5 }, { x: 1.2, z: -0.4, r: 0.6, k: 0.5 }], { hide: corridor(V(-0.4, 0, 5), V(0, 0, 0), 0.8, 7, 0) });
      const k = easeInOut(range(t, 0, 2.45));
      const s = shake(t, 1, 8);
      place(c, [lerp(-0.6, -0.3, k) + s[0], lerp(1.7, 1.55, k) + s[1], lerp(4.4, 3.2, k)], [0, 1.25, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.3, 0.2)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 9: your pet cat ============
function shot9({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 16, sunDir: [-2, 6, 5] });
  const room = bedroom(); placeRoom(room, [0.8, 0, 1.0]); scene.add(room);
  const tf = tufts({ w: 18, d: 14, spacing: 0.5, seed: 19, cz: -2 }); scene.add(tf);
  const h = hero(); h.root.rotation.y = Math.PI + 0.15; scene.add(h.root);
  const head = catHead(); head.scale.setScalar(30); scene.add(head);
  const c = bigCam(46);
  aimSun(scene, V(0, 0, -6), 16, [-2, 6, 5]);
  return {
    scene, camera: c,
    update(t) {
      const k = easeOut(range(t, 0, 0.95));
      head.position.set(0.3, lerp(8.5, 6.8, k), lerp(-24, -21, k));
      head.rotation.set(0.15, -0.05, lerp(0, 0.18, k));
      head.userData.setPupil(smooth(range(t, 0.15, 0.7)));
      pose(h, t, { neck: [-0.5, 0, 0], head: [-0.3, 0, 0], lSh: [0.1, 0, 0.35], rSh: [0.1, 0, -0.35] });
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }], { hide: corridor(V(0.9, 0, 6.2), V(0, 0, -8), 1.1, 10, 0) });
      const s = shake(t, 1.6, 4);
      place(c, [0.9 + s[0], 0.8 + s[1], lerp(6.2, 5.6, k)], [0.2, 4.6, -14]);
      return { dof: { focus: 15, aperture: 0.0006, maxblur: 0.006 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 10: as tall as a 14-storey building ============
function shot10({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 40, sunDir: [-2, 6, 5], fog: [150, 1400] });
  const room = bedroom(); placeRoom(room, [0.8, 0, 1.0]); scene.add(room);
  const tf = tufts({ w: 14, d: 10, spacing: 0.5, seed: 20 }); scene.add(tf);
  const h = hero(); h.root.rotation.y = Math.PI - 0.3; scene.add(h.root);
  const cat = catBody(); cat.scale.setScalar(34); cat.position.set(-6, 0, -42); cat.rotation.y = 0.25; scene.add(cat);
  const bd = building(14, 3, 9); bd.position.set(9, 0, -46); scene.add(bd);
  const c = bigCam(50);
  aimSun(scene, V(0, 0, -30), 40, [-2, 6, 5], 90);
  return {
    scene, camera: c,
    update(t) {
      cat.userData.head.userData.setPupil(0.8);
      cat.userData.head.rotation.set(0.25, -0.35, 0.08 * Math.sin(t));
      bd.update(easeOut(range(t, 0.5, 2.3)));
      pose(h, t, { neck: [-0.55, 0.1, 0], head: [-0.3, 0, 0], lSh: [0.1, 0, 0.3], rSh: [0.1, 0, -0.3] });
      h.setMouth(0.6);
      const k = easeInOut(range(t, 0, 2.6));
      const cp = [lerp(1.6, 3.2, k), lerp(0.9, 1.4, k), lerp(3.4, 8.5, k)];
      const lk = [lerp(0, 2.5, k), lerp(1.6, 23, k), lerp(0, -40, k)];
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }], { hide: corridor(V(cp[0], 0, cp[2]), V(0, 0, -5), 1.1, 8, 0) });
      const s = shake(t, 0.8, 6);
      place(c, [cp[0] + s[0], cp[1] + s[1], cp[2]], lk);
      return { dof: { focus: 40, aperture: 0.0003, maxblur: 0.004 }, bloom: 0.55 };
    },
  };
}

// ============ SHOT 11: ...before we meet the insects ============
function shot11({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 10, sunDir: [3, 6, 2], fog: [40, 500] });
  const room = bedroom(); placeRoom(room, [-0.6, 0, 0.5]); scene.add(room);
  const tf = tufts({ w: 18, d: 16, spacing: 0.5, seed: 21 }); scene.add(tf);
  const h = hero(); scene.add(h.root);
  const legs = [[0.85, 0.5, 0.55, 1.25, 1], [-1.0, -1.6, 1.25, 2.0, 2]].map(([x, z, tt, yaw, seed]) => {
    const g = spiderLeg(seed); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
    const d = puff(12, { seed: 40 + seed, size: 0.16, spread: 1.8, rise: 0.5, life: 1.1 }); d.position.set(x, 0.1, z); scene.add(d);
    return { g, d, x, z, tt };
  });
  const c = bigCam(40);
  aimSun(scene, V(0, 0, 0), 10, [3, 6, 2]);
  return {
    scene, camera: c,
    update(t) {
      let kick = 0;
      for (const L of legs) {
        const it = t - L.tt;
        const J = L.g.userData.joints;
        const down = it < 0 ? easeIn(range(t, L.tt - 0.45, L.tt)) : 1;
        L.g.position.y = (1 - down) * 7;
        const flex = it > 0 ? 0.08 * Math.exp(-it * 5) * Math.sin(it * 30) : 0;
        J[0].rotation.set(0, 0, -0.3 - 0.4 * (1 - down) + flex);
        J[1].rotation.set(0, 0, -0.55);
        J[2].rotation.set(0, 0, 1.9);
        L.d.update(it);
        if (it > 0) kick = Math.max(kick, Math.exp(-it * 3.5));
      }
      const it0 = t - legs[0].tt;
      const scare = smooth(range(it0, 0.02, 0.25));
      h.root.position.set(-0.3 * scare, 0, 0);
      h.root.rotation.y = lerp(-0.3, 0.5, smooth(range(t, 0, 0.5))) + 0.2 * scare;
      pose(h, t, {
        spine: [-0.2 * scare, 0, 0], neck: [lerp(0.1, -0.35, scare), 0.5 * scare, 0], head: [-0.15 * scare, 0, 0],
        lSh: [-2.2 * scare, 0, 0.16 + 0.5 * scare], rSh: [-2.2 * scare, 0, -0.16 - 0.5 * scare], lEl: [-0.25 - 0.6 * scare, 0, 0], rEl: [-0.25 - 0.6 * scare, 0, 0],
        lHip: [0.2 * scare, 0, 0.12], rHip: [-0.3 * scare, 0, -0.12], rKn: [0.3 * scare, 0, 0],
      });
      h.setMouth(0.1 + 0.85 * scare);
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }, ...legs.map(L => ({ x: L.x, z: L.z, r: 1.6 + 1.5 * kick, k: t > L.tt ? 0.7 + 0.6 * kick : 0 }))], { hide: corridor(V(0.6, 0, 7.5), V(0, 0, -0.5), 0.85, 10, 0) });
      const k = easeInOut(range(t, 0, 2.4));
      const s = shake(t, 0.8 + 5 * kick, 2);
      place(c, [lerp(0.3, 0.5, k) + s[0], lerp(1.2, 1.0, k) + s[1], lerp(5.8, 6.6, k)], [0.1, lerp(1.9, 2.6, k), -0.5]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.3, 0)), aperture: 0.0016, maxblur: 0.008 }, bloom: 0.35, exposure: lerp(1.0, 0.78, smooth(range(t, 0, 1))) };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.56, build: shot1 },
  { start: 2.56, end: 5.45, build: shot2 },
  { start: 5.45, end: 8.18, build: shot3 },
  { start: 8.18, end: 12.85, build: shot4 },
  { start: 12.85, end: 17.4, build: shot5 },
  { start: 17.4, end: 22.6, build: shot6 },
  { start: 22.6, end: 24.45, build: shot7 },
  { start: 24.45, end: 26.9, build: shot8 },
  { start: 26.9, end: 27.85, build: shot9 },
  { start: 27.85, end: 30.85, build: shot10 },
  { start: 30.85, end: DURATION + 1, build: shot11 },
];
