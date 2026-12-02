import * as THREE from 'three';
import { glowSprite, rippleOverlay } from './props.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';
import { GIANT, bedroom, placeRoom, tufts, puff } from './room.js';
import { ant, housefly, mosquito, web, spider, balance, paperHouse, toothpick } from './tiny.js';
import { stage, aimSun, bigCam, corridor, pose, walkPose, crouch, STAND, person, hero } from './common.js';

export const DURATION = 27.6;

export const CAPTIONS = [
  [0.0, 'If you were'], [0.48, 'one centimeter'], [1.36, 'tall'], [1.92, 'ordinary insects'], [3.04, 'would become'], [3.52, 'monsters'],
  [4.48, 'Some people think'], [5.36, 'an ant'], [5.92, 'would still be'], [6.48, 'harmless'],
  [7.12, 'But'], [7.28, 'it would be'], [7.68, 'as big as'], [8.24, 'a large dog'],
  [9.52, 'and strong enough'], [10.32, 'to carry'], [10.84, 'fifty times'], [11.44, 'its own weight'],
  [12.24, "You'd weigh"], [12.72, 'about the same'], [13.28, 'as a housefly'],
  [14.56, 'so a'], [14.96, "spider's web"], [15.84, 'would catch you'], [16.48, 'just like one'],
  [17.28, 'And the scariest'], [18.16, 'of all?'],
  [18.72, 'A single'], [19.20, 'mosquito'], [19.92, 'could drink'], [20.40, 'every drop'], [20.96, 'of your blood'], [21.60, 'in one bite'],
  [22.56, 'and still have'], [23.20, 'room to spare'],
  [24.24, 'Next:'], [24.72, 'could tiny humans'], [25.76, 'build a'], [26.16, 'civilization?', 27.3],
];
export const FADES = [[6.95, 7.08, 7.14, 7.3], [27.2, 27.5, 40, 41]];

const ROOM_AT = [0.2, 0, 0.6];

// ============ 1: alone in the carpet ============
function shot1({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 10 });
  const room = bedroom(); placeRoom(room, ROOM_AT); scene.add(room);
  const tf = tufts({ w: 18, d: 18, spacing: 0.5, seed: 31 }); scene.add(tf);
  const h = hero(); scene.add(h.root);
  const c = bigCam(40);
  aimSun(scene, V(0, 0, 0), 10);
  return {
    scene, camera: c,
    update(t) {
      const look = Math.sin(t * 2.2) * 0.6;
      h.root.rotation.y = 0.3;
      pose(h, t, { neck: [-0.1, look, 0], head: [0, look * 0.4, 0], lSh: [0.05, 0, 0.3], rSh: [0.05, 0, -0.3], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0], lKn: [0.15, 0, 0], rKn: [0.15, 0, 0], drop: -0.03 });
      h.setMouth(0.2);
      const k = easeInOut(range(t, 0, 1.92));
      const cp = V(lerp(-1.5, -0.6, k), lerp(2.6, 1.6, k), lerp(4.8, 4.0, k));
      tf.update(t, [{ x: 0, z: 0, r: 1.1, k: 0.6 }], { hide: corridor(cp, V(0, 0, 0), 0.8, 8) });
      const s = shake(t, 0.8);
      place(c, [cp.x + s[0], cp.y + s[1], cp.z], [0, 1.2, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 1, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.35 };
    },
  };
}

// ============ 2: an ant bursts through the fibres: monsters ============
function shot2({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [2, 6, 3] });
  const room = bedroom(); placeRoom(room, ROOM_AT); scene.add(room);
  const tf = tufts({ w: 16, d: 16, spacing: 0.5, seed: 32 }); scene.add(tf);
  const a = ant(); a.scale.setScalar(1.25); scene.add(a);
  const c = bigCam(38);
  aimSun(scene, V(0, 0, 0), 8, [2, 6, 3]);
  return {
    scene, camera: c,
    update(t) {
      const z = lerp(-4, 0.6, easeOut(range(t, 0, 2.0)));
      a.position.set(0, 0, z);
      const snap = Math.max(0, Math.sin(t * 9)) * smooth(range(t, 1.2, 1.6));
      a.userData.update(t * 9 * (1 - smooth(range(t, 1.6, 2.2))), { open: 0.2 + 0.8 * snap, rear: 0.4 * smooth(range(t, 1.4, 2.0)) });
      tf.update(t, [{ x: 0, z, r: 1.6, k: 1.0 }, { x: 0, z: z - 0.8, r: 1.2, k: 0.8 }], { hide: corridor(V(0.3, 0, 4), V(0, 0, z), 0.9, 7) });
      const s = shake(t, 1 + 2 * smooth(range(t, 1.4, 2.0)), 3);
      place(c, [0.6 + s[0], 0.7 + s[1], 4.4], [0, lerp(0.5, 0.65, t / 2.5), z]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.5, z + 0.5)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.4, exposure: 0.95 };
    },
  };
}

// ============ 3: "harmless": you pat the ant ============
function shot3({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8 });
  const room = bedroom(); placeRoom(room, ROOM_AT); scene.add(room);
  const tf = tufts({ w: 16, d: 16, spacing: 0.5, seed: 33 }); scene.add(tf);
  const h = hero(); h.root.position.set(-0.75, 0, 0); h.root.rotation.y = Math.PI / 2 - 0.3; scene.add(h.root);
  const a = ant(); a.scale.setScalar(1.25); a.position.set(0.55, 0, 0.2); a.rotation.y = -Math.PI / 2 + 0.25; scene.add(a);
  const c = bigCam(38);
  aimSun(scene, V(0, 0, 0), 8);
  return {
    scene, camera: c,
    update(t) {
      a.userData.update(t * 1.5, { open: 0.1, look: 0.2 * Math.sin(t * 2) });
      a.position.x = 0.55;
      const pat = Math.sin(t * 7) * 0.08;
      h.setPose({ ...STAND, spine: [0.25, 0, 0], neck: [0.2, 0, 0], lSh: [-1.2 + pat, 0, 0.2], lEl: [-0.3, 0, 0], rSh: [0.1, 0, -0.2], lHip: [-0.2, 0, 0.05], lKn: [0.25, 0, 0] });
      h.setMouth(0.45);
      tf.update(t, [{ x: 0, z: 0.1, r: 2.0, k: 0.8 }], { hide: corridor(V(0.3, 0, 4.5), V(0, 0, 0), 1.0, 7) });
      const k = easeInOut(range(t, 0, 2.6));
      const s = shake(t, 0.7);
      place(c, [lerp(0.4, 0.1, k) + s[0], lerp(1.3, 1.1, k) + s[1], lerp(4.6, 3.9, k)], [-0.05, 0.75, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.8, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.35 };
    },
  };
}

// ============ 4: BUT it's as big as a dog: it rears, jaws wide ============
function shot4({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [-3, 6, 2] });
  const room = bedroom(); placeRoom(room, ROOM_AT); scene.add(room);
  const tf = tufts({ w: 16, d: 16, spacing: 0.5, seed: 34 }); scene.add(tf);
  const h = hero(); h.root.rotation.y = Math.PI / 2; scene.add(h.root);
  const a = ant(); a.scale.setScalar(1.25); a.rotation.y = -Math.PI / 2; scene.add(a);
  const c = bigCam(36);
  aimSun(scene, V(0, 0, 0), 8, [-3, 6, 2]);
  return {
    scene, camera: c,
    update(t) {
      const rear = smooth(range(t, 0.3, 0.9));
      const back = smooth(range(t, 0.5, 1.3));
      h.root.position.set(lerp(-0.8, -1.2, back), 0, 0);
      a.position.set(lerp(0.75, 0.55, rear), 0, 0);
      a.userData.update(t * 2, { open: 0.2 + 0.8 * rear * (0.75 + 0.25 * Math.sin(t * 8)), rear });
      h.setPose({ ...STAND, spine: [-0.2 * back, 0, 0], neck: [-0.2 * back, 0, 0], lSh: [-1.4 * back, 0, 0.5], rSh: [-1.4 * back, 0, -0.5], lEl: [-0.8 * back, 0, 0], rEl: [-0.8 * back, 0, 0], lHip: [0.3 * back, 0, 0.1], rKn: [0.3 * back, 0, 0] });
      h.setMouth(0.2 + 0.75 * back);
      tf.update(t, [{ x: 0, z: 0, r: 2.6, k: 1.0 }], { hide: corridor(V(0, 0, 8), V(0, 0, 0), 1.6, 9) });
      const k = easeInOut(range(t, 0, 2.4));
      const s = shake(t, 0.8 + 3 * Math.exp(-Math.max(0, t - 0.6) * 4) * smooth(range(t, 0.5, 0.6)), 7);
      place(c, [lerp(-0.1, -0.2, k) + s[0], lerp(1.1, 1.0, k) + s[1], lerp(7.8, 7.2, k)], [-0.2, 0.9, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.8, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.35 };
    },
  };
}

// ============ 5: the ant marches off carrying you ============
function shot5({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 10 });
  const room = bedroom(); placeRoom(room, ROOM_AT); scene.add(room);
  const tf = tufts({ w: 22, d: 14, spacing: 0.5, seed: 35 }); scene.add(tf);
  const a = ant(); a.scale.setScalar(1.25); a.rotation.y = Math.PI / 2; scene.add(a);
  const h = hero(); scene.add(h.root);
  const c = bigCam(38);
  aimSun(scene, V(0, 0, 0), 10);
  return {
    scene, camera: c,
    update(t) {
      const x = -2.2 + t * 1.25;
      a.position.set(x, 0, 0);
      a.userData.update(t * 10, { open: 0.25, rear: 0.25 });
      a.updateMatrixWorld(true);
      const grip = a.userData.head.localToWorld(V(0, -0.05, 0.27));
      // held across the jaws, kicking
      const th = -(Math.PI / 2 - 0.15);
      h.root.rotation.set(th, 0, 0.1 * Math.sin(t * 5));
      h.root.position.copy(grip).addScaledVector(V(0, Math.cos(th), Math.sin(th)), -0.95).add(V(0, 0.18, 0));
      const k1 = Math.sin(t * 11), k2 = Math.sin(t * 9 + 1);
      h.setPose({ ...STAND, lSh: [-2.4 + 0.5 * k1, 0, 0.6], rSh: [-2.4 - 0.5 * k1, 0, -0.6], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], lHip: [-0.4 * k2, 0, 0.15], rHip: [0.4 * k2, 0, -0.15], lKn: [0.6 + 0.4 * k2, 0, 0], rKn: [0.6 - 0.4 * k2, 0, 0], neck: [-0.5, 0.3, 0] });
      h.setMouth(0.85);
      const cp = V(x + 3.2, 1.5, 3.4);
      tf.update(t, [{ x, z: 0, r: 1.6, k: 1.0 }], { hide: corridor(cp, V(x, 0, 0), 1.0, 7) });
      const s = shake(t, 1.2, 5);
      place(c, [cp.x + s[0], cp.y + s[1], cp.z], [x + 0.6, 0.8, -0.3]);
      return { dof: { focus: c.position.distanceTo(V(x, 0.8, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.35 };
    },
  };
}

// ============ 6: on a balance with a housefly: level ============
function shot6({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [-2, 6, 5] });
  const room = bedroom(); placeRoom(room, [0.05, 0.55, -2.05]); scene.add(room); // on the nightstand
  const b = balance(); b.rotation.y = 1.15; scene.add(b);
  const h = hero(); scene.add(h.root);
  const f = housefly(); f.rotation.y = -Math.PI / 2 - 0.4; scene.add(f);
  const c = bigCam(40);
  aimSun(scene, V(0, 2, 0), 8, [-2, 6, 5]);
  const TL = 0.7;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TL;
      const tilt = it < 0 ? 0.22 : 0.22 * Math.exp(-it * 2.2) * Math.cos(it * 7);
      b.userData.update(tilt);
      const [L, R] = b.userData.pans;
      h.root.position.copy(L.pan.getWorldPosition(V(0, 0, 0))).add(V(0, 0.07, 0)); h.root.rotation.y = 0.2;
      pose(h, t, { lSh: [0.05, 0, 0.5 + 0.3 * Math.max(0, Math.sin(it * 7)) * Math.exp(-Math.max(0, it) * 2)], rSh: [0.05, 0, -0.5], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], neck: [0, -0.5, 0] });
      h.setMouth(0.4);
      // fly drops in and lands on the right pan
      const land = R.pan.getWorldPosition(V(0, 0, 0)).add(V(0, 0.07, 0));
      const air = Math.max(0, -it);
      f.position.copy(land).add(V(air * 2.5, air * 4, air * 1.5));
      f.userData.flap(t, it < 0.2 ? 1 : 0.1);
      const k = easeInOut(range(t, 0, 2.3));
      const s = shake(t, 0.6);
      place(c, [lerp(0.6, 0.2, k) + s[0], lerp(3.8, 3.5, k) + s[1], lerp(12.5, 11.5, k)], [0, 2.5, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 2, 0)), aperture: 0.0012, maxblur: 0.006 }, bloom: 0.4 };
    },
  };
}

// ============ 7: caught in a spider web, the spider comes ============
function shot7({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 10, sunDir: [-2, 6, 4] });
  const room = bedroom(); placeRoom(room, [-0.12, 0, -0.05]); scene.add(room);
  const W = web(5, 20, 22); W.position.set(0, 5.2, 0); scene.add(W);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.MeshBasicMaterial({ visible: false }));
  disc.position.set(0, 5.2, 0.03); scene.add(disc);
  const rp = rippleOverlay(disc);
  const h = hero(); scene.add(h.root);
  const sp = spider(); sp.rotation.set(Math.PI / 2, 0, 0.3); scene.add(sp);
  const c = bigCam(40);
  aimSun(scene, V(0, 4, 0), 10, [-2, 6, 4]);
  const TI = 0.75, IMP = new THREE.Vector2(0.3, -0.5);
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI;
      const u = W.userData.u;
      u.uCenter.value.copy(IMP); u.uSigma.value = 1.8;
      u.uDepth.value = it < 0 ? 0 : 1.1 * (1 - Math.exp(-it * 12)) + 0.7 * Math.exp(-it * 2.5) * Math.sin(it * 11);
      // hero flies in backwards, tumbling, sticks spread out
      const P = V(IMP.x, 5.2 + IMP.y - 0.15, 0.25 - u.uDepth.value);
      if (it < 0) { const a = -it; P.add(V(a * 1.5, a * 2.5, a * 7)); }
      h.root.position.copy(P).add(V(0, -1.05, 0));
      h.root.rotation.set(it < 0 ? -0.6 * it : 0, 0.15, it < 0 ? it * 2 : 0.05 * Math.sin(t * 9) * smooth(range(it, 0.4, 0.8)));
      const strug = Math.sin(t * 10) * 0.15 * smooth(range(it, 0.6, 1.0));
      h.setPose({ ...STAND, lSh: [-0.2, 0, 1.9 + strug], rSh: [-0.2, 0, -1.9 + strug], lEl: [0, 0, 0.3], rEl: [0, 0, -0.3], lHip: [-0.1, 0, 0.45 - strug], rHip: [-0.1, 0, -0.45 - strug], lKn: [0.2, 0, 0], rKn: [0.2, 0, 0], neck: [0.15, 0.4 * Math.sin(t * 3), 0] });
      h.setMouth(0.3 + 0.6 * smooth(range(it, 0.2, 0.5)));
      // red ripple: the vibration races out along the silk
      const ru = rp.material.uniforms;
      ru.uCenter.value.set(IMP.x, IMP.y, 0); ru.uAmp.value = it > 0 ? Math.min(1, it * 5) * (1 - 0.5 * smooth(range(it, 1, 2))) : 0;
      ru.uRadius.value = it > 0 ? 0.3 + easeOut(range(it, 0, 1.4)) * 5 : 0; ru.uRings.value = 12; ru.uSpot.value = 0.4; ru.uSpotAmp.value = 0.6; ru.uTime.value = t;
      // spider creeps down from the top
      const come = smooth(range(t, 1.3, 2.75));
      sp.position.set(lerp(3.2, 1.4, come), lerp(12, 8.6, come), -0.25 - W.userData.depthAt(1.4, 3.4) * 0.3);
      sp.userData.update(t, { step: 1 - 0.7 * smooth(range(t, 2.5, 2.75)) });
      const k = easeInOut(range(t, 0, 2.75));
      const s = shake(t, 0.7 + (it > 0 ? 3 * Math.exp(-it * 4) : 0), 9);
      place(c, [lerp(1.0, 0.6, k) + s[0], lerp(4.6, 5.2, k) + s[1], lerp(9.5, 8.8, k)], [0.4, lerp(4.4, 5.6, k), 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 4.6, 0)), aperture: 0.0012, maxblur: 0.006 }, bloom: 0.5 };
    },
  };
}

// ============ 8: the scariest of all: a mosquito comes out of the dark ============
function shot8({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [3, 6, -2], sky: { top: 0x3d3550, mid: 0x564a66, horizon: 0x6a5a70, floorC: 0x30283a }, fog: [30, 400] });
  const room = bedroom(); placeRoom(room, [0.6, 0, 1.2]); scene.add(room);
  const tf = tufts({ w: 18, d: 18, spacing: 0.5, seed: 38 }); scene.add(tf);
  const m = mosquito(); m.scale.setScalar(1.6); scene.add(m);
  const glow = glowSprite(0xff3040, 0.25); scene.add(glow);
  const c = bigCam(36);
  aimSun(scene, V(0, 0, 0), 8, [3, 6, -2]);
  return {
    scene, camera: c,
    update(t) {
      const k = easeOut(range(t, 0, 1.45));
      m.position.set(lerp(-1.5, 0, k) + 0.08 * Math.sin(t * 5), lerp(2.5, 1.0, k) + 0.1 * Math.sin(t * 7), lerp(-4, 0.4, k));
      m.rotation.set(0.15, 0.25 * Math.sin(t * 2), 0);
      m.userData.update(t, { flap: 1 });
      m.updateMatrixWorld(true);
      glow.position.copy(m.userData.head.localToWorld(V(0, 0.01, 0.05))); glow.material.opacity = 0.0;
      tf.update(t, [], { hide: corridor(V(0, 0, 4), V(0, 0, -2), 1.2, 7) });
      const s = shake(t, 1.5, 2);
      place(c, [0.2 + s[0], 1.3 + s[1], 3.6], [0, 1.45, 0]);
      return { dof: { focus: c.position.distanceTo(m.position), aperture: 0.004, maxblur: 0.012 }, bloom: 0.5, exposure: 0.8 };
    },
  };
}

// ============ 9: the bite (slow motion) ============
function biteScene(makeStage) {
  const scene = stage(makeStage, { shadowSize: 6, sunDir: [-2, 6, 4] });
  const room = bedroom(); placeRoom(room, [0.6, 0, 1.2]); scene.add(room);
  const tf = tufts({ w: 14, d: 14, spacing: 0.5, seed: 39 }); scene.add(tf);
  const h = person(null, { ownSkin: true }); scene.add(h.root);
  const m = mosquito(); m.scale.setScalar(1.6); m.rotation.y = -Math.PI / 2; scene.add(m);
  // where the proboscis meets the left upper arm
  h.root.updateMatrixWorld(true);
  const ARM = V(0.31, 1.3, 0.02);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), new THREE.MeshBasicMaterial({ visible: false }));
  disc.position.copy(ARM).add(V(0.02, 0, 0)); disc.rotation.y = Math.PI / 2; scene.add(disc);
  const rp = rippleOverlay(disc);
  const tipLocal = V(0, 0.36, 0.6).multiplyScalar(1.6); // proboscis tip in mosquito space (scaled)
  const at = (k) => V(ARM.x + tipLocal.z - 0.06 * k, ARM.y - tipLocal.y, ARM.z); // facing -x
  return { scene, tf, h, m, rp, ARM, at };
}
function shot9({ makeStage }) {
  const { scene, tf, h, m, rp, ARM, at } = biteScene(makeStage);
  const c = bigCam(34);
  aimSun(scene, V(0, 1, 0), 6, [-2, 6, 4]);
  const TB = 1.0;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TB;
      const app = smooth(range(t, 0, TB));
      const base = at(smooth(range(it, 0, 0.5)));
      m.position.copy(base).add(V(lerp(2.2, 0, app), lerp(1.2, 0, app), lerp(1.0, 0, app)));
      m.userData.update(t, { flap: it < 0.3 ? 1 : 0.2, fill: smooth(range(it, 0.6, 1.4)) * 0.35, perch: 0 });
      pose(h, t, { neck: [0.1, 0.6 * smooth(range(t, 0.4, 0.9)), 0], head: [0.15, 0.3, 0], lSh: [0.05, 0, 0.25] });
      h.setMouth(it > 0 ? 0.3 + 0.6 * smooth(range(it, 0.1, 0.4)) : 0.1);
      const u = rp.material.uniforms;
      u.uCenter.value.set(0, 0, 0); u.uAmp.value = it > 0 ? Math.min(1, it * 5) : 0;
      u.uRadius.value = it > 0 ? 0.05 + easeOut(range(it, 0, 1)) * 0.3 : 0; u.uRings.value = 40; u.uSpot.value = 0.05; u.uSpotAmp.value = 1; u.uTime.value = t;
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }], { hide: corridor(V(2.4, 0, 4), V(0.5, 0, 0), 1.1, 8) });
      const k = easeInOut(range(t, 0, 2.3));
      const s = shake(t, 0.6 + (it > 0 ? 2.5 * Math.exp(-it * 4) : 0), 4);
      place(c, [lerp(2.6, 2.2, k) + s[0], lerp(1.75, 1.6, k) + s[1], lerp(4.2, 3.6, k)], [0.55, lerp(1.3, 1.25, k), 0]);
      return { dof: { focus: c.position.distanceTo(ARM), aperture: 0.003, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}
// ============ 10: belly balloons red; you go pale; it flies off with room to spare ============
function shot10({ makeStage }) {
  const { scene, tf, h, m, ARM, at } = biteScene(makeStage);
  const c = bigCam(38);
  aimSun(scene, V(0, 1, 0), 6, [-2, 6, 4]);
  const skin0 = h.skin.color.clone(), pale = new THREE.Color(0xdfe2dc);
  const TOFF = 2.3;
  return {
    scene, camera: c,
    update(t) {
      const fill = 0.35 + 0.65 * smooth(range(t, 0, 2.0));
      const off = Math.max(0, t - TOFF);
      m.position.copy(at(1)).add(V(off * 1.6, off * 1.3 + off * off * 0.5, off * 0.8));
      m.rotation.set(-0.2 * smooth(range(off, 0, 0.5)), -Math.PI / 2, 0);
      m.userData.update(t, { flap: off > 0 ? 1 : 0.2, fill, perch: 0 });
      const p = smooth(range(t, 0.3, 2.2));
      h.skin.color.copy(skin0).lerp(pale, p);
      const sag = smooth(range(t, 1.6, 3.0));
      h.setPose({ ...STAND, ...crouch(0.55 * sag), neck: [0.3 * sag, 0.4 * (1 - sag), 0.15 * sag], head: [0.2 * sag, 0, 0], lSh: [0.05, 0, 0.2], rSh: [0.05, 0, -0.2], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0] });
      h.root.rotation.z = 0.04 * Math.sin(t * 3) * sag;
      h.setMouth(0.4 * (1 - sag) + 0.15);
      tf.update(t, [{ x: 0, z: 0, r: 1.0, k: 0.6 }], { hide: corridor(V(1.1, 0, 6.5), V(0.5, 0, 0), 1.3, 9) });
      const k = easeInOut(range(t, 0, 3.2));
      const s = shake(t, 0.8, 6);
      place(c, [lerp(1.0, 1.3, k) + s[0], lerp(1.5, 1.8, k) + s[1], lerp(6.2, 7.0, k)], [lerp(0.95, 1.1, k), lerp(1.2, 1.5, k), 0]);
      return { dof: { focus: c.position.distanceTo(V(0.3, 1.2, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}

// ============ 11: teaser: a tiny paper town at dusk ============
function shot11({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 16, sunDir: [-4, 3, 2], sky: { top: 0x4a4a8a, mid: 0x8a6a9a, horizon: 0xf2a070, floorC: 0x5a4050 }, fog: [60, 600] });
  scene.userData.key.color.set(0xffb27a); scene.userData.key.intensity = 2.0;
  const room = bedroom(); placeRoom(room, [2.4, 0, 1.4]); scene.add(room);
  const houses = [[-3, -6, 0.3, 0], [3.5, -8, -0.4, 1], [-0.5, -12, 0.1, 0], [6, -3, -0.9, 1], [-6.5, -2.5, 0.8, 1]].map(([x, z, ry, b], i) => {
    const hs = paperHouse(3.6 + (i % 2), 3 + (i % 3) * 0.4, 3.6, b ? null : undefined); hs.position.set(x, 0, z); hs.rotation.y = ry; scene.add(hs); return hs;
  });
  const pole = toothpick(11); pole.position.set(4.2, 5.5, -5); scene.add(pole);
  const lamp = glowSprite(0xffc870, 2.2); lamp.position.set(4.2, 11, -5); scene.add(lamp);
  const h = hero(); h.root.rotation.y = Math.PI + 0.2; scene.add(h.root);
  const c = bigCam(42);
  aimSun(scene, V(0, 0, -5), 16, [-4, 3, 2]);
  return {
    scene, camera: c,
    update(t) {
      const lit = smooth(range(t, 0.5, 1.6));
      houses.forEach((hs, i) => hs.traverse(o => { if (o.isMesh && o.material.emissiveMap) o.material.emissiveIntensity = 0.9 * lit; }));
      lamp.material.opacity = lit;
      pose(h, t, { neck: [-0.15, 0, 0], lSh: [0.05, 0, 0.2], rSh: [0.05, 0, -0.2] });
      const k = easeInOut(range(t, 0, 3.3));
      const s = shake(t, 0.6);
      place(c, [lerp(0.8, 1.6, k) + s[0], lerp(1.3, 3.2, k) + s[1], lerp(3.0, 6.5, k)], [lerp(0, 0.5, k), lerp(1.4, 2.4, k), -6]);
      return { dof: { focus: c.position.distanceTo(V(0, 2, -6)), aperture: 0.0008, maxblur: 0.006 }, bloom: 0.8, exposure: 0.9 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 1.92, build: shot1 },
  { start: 1.92, end: 4.48, build: shot2 },
  { start: 4.48, end: 7.12, build: shot3 },
  { start: 7.12, end: 9.52, build: shot4 },
  { start: 9.52, end: 12.24, build: shot5 },
  { start: 12.24, end: 14.56, build: shot6 },
  { start: 14.56, end: 17.28, build: shot7 },
  { start: 17.28, end: 18.72, build: shot8 },
  { start: 18.72, end: 21.0, build: shot9 },
  { start: 21.0, end: 24.24, build: shot10 },
  { start: 24.24, end: DURATION + 1, build: shot11 },
];
