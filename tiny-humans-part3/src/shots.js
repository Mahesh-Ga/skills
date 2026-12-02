import * as THREE from 'three';
import { glowSprite, sparks } from './props.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';
import { rng } from './textures.js';
import { GIANT, bedroom, placeRoom, tufts, puff, crumb } from './room.js';
import { tinyMaterials, limb, paperHouse, toothpick, pencil, paperBoard, riceGrain, ricePile, matchboxHouse, capTower, shoe } from './tiny.js';
import { stage, aimSun, bigCam, corridor, pose, walkPose, crouch, STAND, person, hero } from './common.js';

export const DURATION = 29.3;

export const CAPTIONS = [
  [0.0, 'If humans shrank'], [0.88, 'to one'], [1.28, 'centimeter tall'], [2.48, 'could we build'], [3.12, 'a civilization?'],
  [4.32, 'Some people think'], [5.12, "we'd be"], [5.60, 'too small'], [6.16, 'to build'], [6.56, 'anything'],
  [7.20, 'But'], [7.36, 'tiny builders'], [8.24, 'would have'], [8.56, 'giant materials'],
  [9.84, 'A sheet of paper'], [10.64, 'would be'], [10.96, 'as thick'], [11.36, 'as plywood'],
  [12.40, 'and a toothpick'], [13.28, 'as long as'], [13.76, 'a telephone pole'],
  [15.04, 'Food would be'], [15.60, 'easy too'], [16.56, 'a single grain'], [17.44, 'of rice'], [18.00, 'could feed you'], [18.64, 'for days'],
  [19.36, 'And all'], [19.80, 'eight billion'], [20.56, 'people'], [20.88, 'could stand'], [21.44, 'together'], [21.84, 'on about'], [22.40, 'ten soccer fields'],
  [23.92, 'So yes'], [24.48, 'a tiny'], [25.04, 'civilization'], [25.84, 'could thrive'],
  [26.88, 'as long as'], [27.52, 'nobody'], [27.92, 'steps on it', 28.95],
];
export const FADES = [[7.05, 7.17, 7.22, 7.38], [28.7, 28.85, 40, 41]];

const SHIRTS = [0xffb81c, 0xe0503c, 0x3fbf6a, 0x7a5cd6, 0x2bb3c9, 0xff7ab8, 0xf2f2f2, 0xff8a2c];
const FLOOR_AT = [2.4, 0, 1.4]; // bare wood floor, beside the rug

// ============ 1: a crowd of tiny people under a giant pencil ============
function shot1({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 14, sunDir: [-3, 6, 4] });
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const pc = pencil(34); pc.rotation.set(0, 0.3, Math.PI / 2); pc.position.set(-2, 0.6, -5); scene.add(pc);
  const tps = [[4, -3, 0.9], [5, -2.2, 1.1]].map(([x, z, ry]) => { const t = toothpick(11); t.rotation.set(0, ry, Math.PI / 2); t.position.set(x, 0.17, z); scene.add(t); return t; });
  const r = rng(7);
  const ppl = SHIRTS.slice(0, 7).map((col, i) => {
    const h = person(col); h.root.position.set((i % 4 - 1.5) * 1.1 + (r() - 0.5) * 0.4, 0, Math.floor(i / 4) * 1.2 + (r() - 0.5) * 0.4); h.root.rotation.y = Math.PI + (r() - 0.5) * 0.8; scene.add(h.root);
    return { h, ph: r() * 6 };
  });
  const c = bigCam(42);
  aimSun(scene, V(0, 0, -2), 14, [-3, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      ppl.forEach(({ h, ph }, i) => { pose(h, t + ph, { neck: [-0.45, 0.2 * Math.sin(t + ph), 0], head: [-0.2, 0, 0], lSh: [0.05, 0, 0.2], rSh: [0.05, 0, -0.2] }); h.setMouth(0.2 + 0.2 * (i % 2)); });
      const k = easeInOut(range(t, 0, 4.3));
      const s = shake(t, 0.7);
      place(c, [lerp(1.0, 2.5, k) + s[0], lerp(1.5, 4.0, k) + s[1], lerp(4.2, 7.5, k)], [lerp(0, -0.5, k), lerp(1.6, 1.5, k), lerp(0, -3.5, k)]);
      return { dof: { focus: c.position.distanceTo(V(0, 1, 0)), aperture: 0.0012, maxblur: 0.006 }, bloom: 0.35 };
    },
  };
}

// ============ 2: too small? pushing a pencil that won't move ============
function shot2({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [-3, 6, 4] });
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const pc = pencil(34); pc.rotation.set(Math.PI / 2, 0, 0); pc.position.set(0, 0.6, -9); scene.add(pc);
  const h = hero(); h.root.rotation.y = 0; scene.add(h.root);
  const c = bigCam(38);
  aimSun(scene, V(0, 0, 0), 8, [-3, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      // pencil runs along z; the hero leans on its side (x = -0.6) pushing +x
      h.root.position.set(-1.55, 0, 0); h.root.rotation.y = Math.PI / 2;
      const strain = Math.sin(t * 22) * 0.02, give = smooth(range(t, 2.0, 2.7));
      h.setPose({ ...STAND, spine: [0.45 * (1 - give) + strain, 0, 0], chest: [0.1, 0, 0], neck: [-0.3, 0, 0], lHip: [0.35, 0, 0.1], rHip: [-0.6 * (1 - give), 0, -0.1], rKn: [0.5 * (1 - give), 0, 0], lAn: [0.3, 0, 0], drop: -0.1 * (1 - give) - 0.15 * give });
      h.root.updateMatrixWorld(true);
      if (give < 0.9) for (const [s, k] of [[1, 'l'], [-1, 'r']]) ikArm(h, k, V(-0.62, 1.05 - 0.2 * give, s * 0.22), V(-1.3, 1.3, s * 1.0), V(1, 0, 0));
      else h.setPose({ ...crouch(0.8), neck: [0.4, 0, 0] });
      h.setMouth(0.6 + 0.3 * Math.abs(Math.sin(t * 6)));
      const k = easeInOut(range(t, 0, 2.9));
      const s = shake(t, 0.7);
      place(c, [lerp(-3.8, -3.4, k) + s[0], lerp(1.6, 1.5, k) + s[1], lerp(5.0, 4.4, k)], [-1.0, 1.05, 0]);
      return { dof: { focus: c.position.distanceTo(V(-1.2, 1, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.35 };
    },
  };
}

// ============ 3: but giant materials: a crew carries a toothpick ============
function shot3({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 12, sunDir: [-3, 6, 4] });
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const tp = toothpick(11); tp.rotation.z = Math.PI / 2; scene.add(tp);
  const crew = [0, 1, 2, 3, 4].map(i => { const h = person(SHIRTS[(i + 2) % 8]); scene.add(h.root); return h; });
  const c = bigCam(40);
  aimSun(scene, V(0, 0, 0), 12, [-3, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      const x0 = -2 + t * 1.1;
      tp.position.set(x0, 1.72 + 0.03 * Math.sin(t * 9), 0);
      crew.forEach((h, i) => {
        const x = x0 - 4 + i * 2;
        h.root.position.set(x, 0, -0.24); h.root.rotation.y = Math.PI / 2;
        h.setPose(walkPose(t * 9 + i * 1.3, { neck: [0, -0.3, 0] }));
        h.root.updateMatrixWorld(true);
        ikArm(h, 'l', V(x + 0.15, 1.64, -0.06), V(x - 0.4, 1.0, -0.8), V(0, 1, 0));
        ikArm(h, 'r', V(x - 0.15, 1.64, 0.06), V(x - 0.4, 1.0, 0.6), V(0, 1, 0));
        h.setMouth(0.15);
      });
      const k = easeInOut(range(t, 0, 2.64));
      const s = shake(t, 0.8);
      place(c, [x0 + lerp(6.5, 5.5, k) + s[0], lerp(3.2, 2.8, k) + s[1], lerp(9.0, 8.0, k)], [x0 - 1.0, 1.4, 0]);
      return { dof: { focus: c.position.distanceTo(V(x0, 1.3, 0)), aperture: 0.0012, maxblur: 0.006 }, bloom: 0.35 };
    },
  };
}

// ============ 4: paper as thick as plywood ============
function shot4({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 8, sunDir: [-3, 6, 4] });
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const stack = new THREE.Group(); scene.add(stack);
  for (let i = 0; i < 14; i++) { const b = paperBoard(2.4, 1.2); b.position.set(0, 0.0085 + i * 0.019, 0); b.rotation.y = (i % 3 - 1) * 0.015; stack.add(b); }
  stack.position.set(1.4, 0.1, -0.6); stack.rotation.y = 0.3;
  for (const [x, z] of [[1.4 - 1, -0.6 - 0.4], [1.4 + 1, -0.6 + 0.2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), tinyMaterials().toothpick); b.position.set(x, 0.05, z); scene.add(b); }
  const board = paperBoard(2.4, 1.2); scene.add(board);
  const h = hero(); scene.add(h.root);
  const c = bigCam(36);
  aimSun(scene, V(0, 0, 0), 8, [-3, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      const x = -1.6 + t * 0.9;
      h.root.position.set(x, 0, 0.6); h.root.rotation.y = Math.PI / 2;
      h.setPose(walkPose(t * 8.5));
      board.position.set(x + 0.1, 1.95 + 0.02 * Math.sin(t * 17), 0.6); board.rotation.set(0, 0, 0.04 * Math.sin(t * 8.5));
      h.root.updateMatrixWorld(true);
      ikArm(h, 'l', V(x + 0.25, 1.85, 0.42), V(x, 1.4, -0.3), V(0, 1, 0));
      ikArm(h, 'r', V(x - 0.05, 1.85, 0.78), V(x, 1.4, 1.5), V(0, 1, 0));
      h.setMouth(0.15);
      // open close on the board edge, then pull back to show the stack
      const k = easeInOut(range(t, 0, 2.56));
      const s = shake(t, 0.6);
      const look = V(lerp(x + 0.3, x + 0.2, k), lerp(1.7, 1.2, k), 0.4);
      place(c, [look.x + lerp(1.4, 2.6, k) + s[0], lerp(2.15, 2.4, k) + s[1], lerp(3.0, 5.6, k)], [look.x, look.y, look.z]);
      return { dof: { focus: c.position.distanceTo(look), aperture: lerp(0.006, 0.0015, k), maxblur: 0.01 }, bloom: 0.35 };
    },
  };
}

// ============ 5: raising a toothpick telephone pole ============
function shot5({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 12, sunDir: [-3, 6, 4] });
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const piv = new THREE.Group(); scene.add(piv);
  const tp = toothpick(11); tp.position.y = 5.5; piv.add(tp);
  const crew = [-1, 0, 1].map((s, i) => { const h = person(SHIRTS[i + 3]); scene.add(h.root); const rope = limb(0.035, tinyMaterials().rope, 6); scene.add(rope); return { h, rope, s }; });
  const dust = puff(12, { seed: 5, size: 0.3, spread: 1.8, rise: 0.4, life: 1.3 }); scene.add(dust);
  const c = bigCam(46);
  aimSun(scene, V(1, 3, 0), 12, [-3, 6, 4]);
  const TU = 2.15;
  return {
    scene, camera: c,
    update(t) {
      const up = t < TU ? easeIn(range(t, 0, TU)) : 1;
      const wob = t > TU ? 0.06 * Math.exp(-(t - TU) * 4) * Math.sin((t - TU) * 18) : 0;
      piv.rotation.z = lerp(1.1, 0, up) + wob; // lies toward -x, rises to vertical
      piv.updateMatrixWorld(true);
      const top = tp.localToWorld(V(0, 4.6, 0));
      crew.forEach(({ h, rope, s }, i) => {
        const P = V(5.5 + lerp(0, 1.0, up) + Math.abs(s) * 0.6, 0, s * 1.6);
        h.root.position.copy(P); h.root.rotation.y = Math.atan2(top.x - P.x, top.z - P.z);
        const pull = Math.sin(t * 7 + i) * 0.5 + 0.5;
        h.setPose({ ...STAND, spine: [-0.35, 0, 0], neck: [-0.2, 0, 0], lHip: [-0.5, 0, 0.1], lKn: [0.5, 0, 0], rHip: [0.35, 0, -0.1], drop: -0.12 + 0.03 * pull });
        h.root.updateMatrixWorld(true);
        const dir = top.clone().sub(P).setY(0).normalize();
        const hand = P.clone().addScaledVector(dir, 0.55 + 0.08 * pull).add(V(0, 1.25, 0));
        ikArm(h, 'l', hand.clone().add(V(0.08, 0, 0)), P.clone().add(V(0.6, 0.8, 0)), V(0, 1, 0));
        ikArm(h, 'r', hand.clone().add(V(-0.08, 0, 0)), P.clone().add(V(-0.6, 0.8, 0)), V(0, 1, 0));
        rope.ends(top, hand.clone().addScaledVector(dir, -0.6).add(V(0, -0.1, 0)));
        h.setMouth(0.5 + 0.3 * pull);
      });
      dust.position.set(0, 0.1, 0); dust.update(t - TU);
      const k = easeInOut(range(t, 0, 2.64));
      const s = shake(t, 0.6 + (t > TU ? 3 * Math.exp(-(t - TU) * 4) : 0));
      const kp = easeInOut(range(t, 0.3, 2.2));
      place(c, [lerp(11, 8.5, kp) + s[0], lerp(1.8, 1.8, kp) + s[1], lerp(8.5, 15.5, kp)], [lerp(5.8, 0.5, kp), lerp(1.3, 5.0, kp), 0]);
      return { dof: { focus: 11, aperture: 0.0006, maxblur: 0.005 }, bloom: 0.35 };
    },
  };
}

// ============ 6: one grain of rice feeds you for days ============
function shot6({ makeStage }) {
  const scene = stage(makeStage, { shadowSize: 10, sunDir: [-3, 6, 4] });
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const pile = ricePile(700, 7, 4.5, 3); pile.position.set(-7, 0, -13); scene.add(pile);
  const g = riceGrain(); scene.add(g);
  const h = hero(); scene.add(h.root);
  const r2 = [0, 1, 2].map(i => { const m = riceGrain(); m.rotation.set(Math.PI / 2, i * 0.7, 0); m.position.set(1.6 + i * 0.25, 0.17, -0.6 - i * 0.45); scene.add(m); return m; });
  const c = bigCam(38);
  aimSun(scene, V(0, 0, -3), 10, [-3, 6, 4]);
  return {
    scene, camera: c,
    update(t) {
      const z = -2.6 + t * 0.75;
      h.root.position.set(0, 0, z); h.root.rotation.y = 0;
      h.setPose(walkPose(t * 8, { neck: [0, 0, 0.1] }));
      h.root.updateMatrixWorld(true);
      g.position.set(0, 1.12 + 0.02 * Math.sin(t * 16), z + 0.42); g.rotation.set(0, 0.15, Math.PI / 2);
      ikArm(h, 'l', V(0.42, 1.05, z + 0.42), V(0.8, 1.0, z - 0.3), V(-1, 0, 0));
      ikArm(h, 'r', V(-0.42, 1.08, z + 0.42), V(-0.8, 1.0, z - 0.3), V(1, 0, 0));
      h.setMouth(0.35 + 0.1 * Math.sin(t * 3));
      const k = easeInOut(range(t, 0, 4.32));
      const s = shake(t, 0.7);
      place(c, [lerp(1.8, 1.4, k) + s[0], lerp(1.5, 1.6, k) + s[1], z + lerp(4.4, 3.8, k)], [lerp(-0.8, -0.5, k), 1.4, z - 0.5]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.5, z)), aperture: 0.0016, maxblur: 0.008 }, bloom: 0.4 };
    },
  };
}

// ============ 7: all 8 billion people on ten soccer fields (real metres) ============
function fieldTex() {
  const c = document.createElement('canvas'); c.width = 1050; c.height = 680; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#3f9a3a' : '#48a843'; g.fillRect(i * 75, 0, 75, 680); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 6;
  g.strokeRect(10, 10, 1030, 660); g.beginPath(); g.moveTo(525, 10); g.lineTo(525, 670); g.stroke();
  g.beginPath(); g.arc(525, 340, 91, 0, Math.PI * 2); g.stroke();
  g.strokeRect(10, 138, 165, 404); g.strokeRect(875, 138, 165, 404);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function crowdTex(seed = 2) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const r = rng(seed);
  const cols = ['#ffb81c', '#e0503c', '#3fbf6a', '#7a5cd6', '#2bb3c9', '#ff7ab8', '#f2f2f2', '#ff8a2c', '#2456d6', '#e0b090'];
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.arc(x * 4 + 2 + (r() - 0.5), y * 4 + 2 + (r() - 0.5), 1.6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function shot7({ makeStage }) {
  const scene = makeStage({ shadowSize: 1, sunDir: [-3, 6, 4] });
  scene.userData.key.castShadow = false;
  scene.children.forEach(o => { if (o.isMesh && o.material.isShadowMaterial) o.visible = false; });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0x5f9a4a, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; scene.add(grass);
  const ft = fieldTex(), ct = crowdTex();
  const ctr = ct.clone(); ctr.needsUpdate = true; ctr.repeat.set(105 / 0.512, 68 / 0.512);
  const fieldMat = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.9 });
  const crowdMat = new THREE.MeshStandardMaterial({ map: ctr, roughness: 0.8, transparent: true, opacity: 0.8, depthWrite: false });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    const x = j * 115, z = (i - 2) * 78;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(105, 68), fieldMat); f.rotation.x = -Math.PI / 2; f.position.set(x, 0, z); scene.add(f);
    const cr = new THREE.Mesh(new THREE.PlaneGeometry(105, 68), crowdMat); cr.rotation.x = -Math.PI / 2; cr.position.set(x, 0.0005, z); scene.add(cr);
  }
  // real 1 cm people near the centre spot of the middle field
  const n = 110, sp = 0.004, r = rng(9);
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0017, 0.0042, 4, 8), new THREE.MeshStandardMaterial({ roughness: 0.8 }), n * n);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0013, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd99b7a, roughness: 0.6 }), n * n);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  let k = 0;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
    const x = (a - n / 2) * sp + (r() - 0.5) * 0.0015, z = (b - n / 2) * sp + (r() - 0.5) * 0.0015;
    m4.makeTranslation(x, 0.0042, z); body.setMatrixAt(k, m4); body.setColorAt(k, col.setHex(SHIRTS[Math.floor(r() * 8)]));
    m4.makeTranslation(x, 0.0088, z); head.setMatrixAt(k, m4); k++;
  }
  scene.add(body, head);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const kk = easeInOut(range(t, 0.1, 4.2));
      const alt = 0.025 * Math.pow(640 / 0.025, kk);
      c.near = Math.max(0.0005, alt * 0.02); c.far = alt * 30 + 2000; c.updateProjectionMatrix();
      const tilt = lerp(0.9, 0.12, kk); // horizontal offset relative to altitude
      const s = shake(t, 0.5);
      const cx = 57.5 * smooth(range(alt, 40, 640));
      place(c, [cx + alt * 0.05 + s[0] * alt * 0.02, alt, alt * tilt + 0.01], [cx, 0, 0]);
      return { dof: { focus: 1, aperture: 0, maxblur: 0 }, bloom: 0.3 };
    },
  };
}

// ============ 8 + 9: the paper town at dusk ... and a shoe ============
function townScene(makeStage) {
  const scene = stage(makeStage, { shadowSize: 30, sunDir: [-4, 4, 3], sky: { top: 0x4a4a8a, mid: 0x9a6a9a, horizon: 0xf2a070, floorC: 0x5a4050 }, fog: [70, 700] });
  scene.userData.key.color.set(0xffc08a); scene.userData.key.intensity = 2.0;
  const room = bedroom(); placeRoom(room, FLOOR_AT); scene.add(room);
  const M = tinyMaterials();
  const houses = [[-4, -4, 0.3, M.roof], [3.5, -6, -0.4, M.roofBlue], [-0.5, -10, 0.1, M.roof], [6.5, -1.5, -0.9, M.roofBlue], [-7.5, -1, 0.8, M.roofBlue], [-6, -9, 0.2, M.roof], [8, -10, -0.3, M.roof]]
    .map(([x, z, ry, rm], i) => { const hs = paperHouse(3.6 + (i % 2) * 0.8, 3 + (i % 3) * 0.5, 3.6, rm); hs.position.set(x, 0, z); hs.rotation.y = ry; scene.add(hs); return hs; });
  const mb = matchboxHouse(); mb.position.set(1, 0, -16); mb.rotation.y = 0.1; scene.add(mb);
  const ct = capTower(); ct.position.set(-11, 0, -14); scene.add(ct);
  const lamps = [[2.2, -2], [-2.2, -6.5], [5, -12]].map(([x, z]) => { const p = toothpick(7, 0.12); p.position.set(x, 3.5, z); scene.add(p); const g = glowSprite(0xffc870, 1.6); g.position.set(x, 7.2, z); scene.add(g); return g; });
  const walkers = [0, 1, 2, 3, 4].map(i => { const h = person(SHIRTS[(i * 3) % 8]); scene.add(h.root); return { h, i }; });
  const wins = []; scene.traverse(o => { if (o.isMesh && o.material.emissiveMap) wins.push(o); });
  return { scene, houses, lamps, walkers, wins };
}
function walkerAt(w, t, scare = 0) {
  const { h, i } = w;
  const a = i * 1.3 + t * 0.12 * (i % 2 ? 1 : -1) * (1 + 3 * scare);
  const R = 2.5 + i * 0.9;
  const x = Math.cos(a) * R, z = -3.5 + Math.sin(a) * R * 0.6;
  h.root.position.set(x, 0, z);
  const dx = -Math.sin(a) * (i % 2 ? 1 : -1), dz = Math.cos(a) * 0.6 * (i % 2 ? 1 : -1);
  h.root.rotation.y = Math.atan2(dx, dz);
  const p = walkPose(t * (8 + 6 * scare) + i, scare > 0.5 ? { neck: [-0.6, 0, 0], lSh: [-2.5, 0, 0.4], rSh: [-2.5, 0, -0.4] } : {});
  h.setPose(p); h.setMouth(0.1 + 0.8 * scare);
}
function shot8({ makeStage }) {
  const { scene, lamps, walkers, wins } = townScene(makeStage);
  const c = bigCam(44);
  aimSun(scene, V(0, 0, -6), 18, [-4, 4, 3]);
  return {
    scene, camera: c,
    update(t) {
      const lit = smooth(range(t, 0.2, 1.4));
      wins.forEach(o => o.material.emissiveIntensity = 0.9 * lit);
      lamps.forEach(g => g.material.opacity = lit);
      walkers.forEach(w => walkerAt(w, t + 24));
      const k = easeInOut(range(t, 0, 2.96));
      const s = shake(t, 0.6);
      place(c, [lerp(-1.5, 0.5, k) + s[0], lerp(2.0, 7.0, k) + s[1], lerp(7.5, 11, k)], [0, lerp(1.8, 1.5, k), -7]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.5, -5)), aperture: 0.0008, maxblur: 0.006 }, bloom: 0.8, exposure: 0.95 };
    },
  };
}
function shot9({ makeStage }) {
  const { scene, lamps, walkers, wins } = townScene(makeStage);
  wins.forEach(o => o.material.emissiveIntensity = 0.9); lamps.forEach(g => g.material.opacity = 1);
  const sh = shoe(); sh.rotation.y = 0.4; scene.add(sh);
  const c = bigCam(46);
  aimSun(scene, V(0, 0, -6), 34, [-1, 6, 1], 120);
  return {
    scene, camera: c,
    update(t) {
      const k = easeOut(range(t, 0, 2.0));
      sh.position.set(0, lerp(55, 17, k), -7); sh.rotation.x = 0.2;
      const scare = smooth(range(t, 0.6, 1.2));
      walkers.forEach(w => walkerAt(w, t + 27, scare));
      const s = shake(t, 0.6 + 2.5 * smooth(range(t, 1.0, 2.0)), 4);
      place(c, [5 + s[0], 1.6 + s[1], 10], [0, lerp(4, 8, k), -7]);
      return { dof: { focus: 10, aperture: 0.0006, maxblur: 0.006 }, bloom: 0.8, exposure: lerp(0.95, 0.75, k) };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 4.32, build: shot1 },
  { start: 4.32, end: 7.2, build: shot2 },
  { start: 7.2, end: 9.84, build: shot3 },
  { start: 9.84, end: 12.4, build: shot4 },
  { start: 12.4, end: 15.04, build: shot5 },
  { start: 15.04, end: 19.36, build: shot6 },
  { start: 19.36, end: 23.92, build: shot7 },
  { start: 23.92, end: 26.88, build: shot8 },
  { start: 26.88, end: DURATION + 1, build: shot9 },
];
