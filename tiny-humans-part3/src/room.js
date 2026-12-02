// Props for "What if humans became 1 cm tall?": a bedroom in real metres (scaled x170 in the giant shots),
// carpet tufts in giant units, water, crumbs, a cat and a spider leg.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './materials.js';
import { rng, woodTexture, fabricTexture } from './textures.js';

export const GIANT = 170; // 1.75 m person -> about 1 cm

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m;
};

function canvasTex(size, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

let RM = null;
export function roomMaterials() {
  if (RM) return RM;
  const fab = fabricTexture();
  const carpetTex = canvasTex(512, (g, S) => {
    const r = rng(77);
    g.fillStyle = '#1f7f86'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) {
      const l = r();
      g.fillStyle = l < 0.4 ? '#176a72' : l < 0.75 ? '#2a95a0' : l < 0.95 ? '#3bb0b8' : '#0f4f55';
      g.fillRect(r() * S, r() * S, 2 + r() * 3, 2 + r() * 3);
    }
  });
  const rugBorder = canvasTex(512, (g, S) => {
    g.fillStyle = '#1f7f86'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.strokeRect(22, 22, S - 44, S - 44);
    g.strokeStyle = '#e0503c'; g.lineWidth = 5; g.strokeRect(44, 44, S - 88, S - 88);
  });
  const duvetTex = canvasTex(512, (g, S) => {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e86a5a' : '#f6b13e'; g.fillRect(0, i * 64 + 18, S, 14); }
  }, [10, 10]);
  const wallTex = canvasTex(256, (g, S) => {
    const r = rng(5);
    g.fillStyle = '#f3dfc4'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(150,110,70,0.05)'; g.fillRect(r() * S, r() * S, 2, 2); }
  }, [6, 2]);
  const floorTex = woodTexture(31); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(8, 3);
  RM = {
    fab,
    carpet: new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 1, bumpMap: fab, bumpScale: 2 }),
    rugEdge: new THREE.MeshStandardMaterial({ map: rugBorder, roughness: 1 }),
    tuft: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, bumpMap: fab, bumpScale: 3 }),
    duvet: new THREE.MeshStandardMaterial({ map: duvetTex, roughness: 0.9, bumpMap: fab, bumpScale: 2 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.9, bumpMap: fab, bumpScale: 2 }),
    wall: new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95 }),
    skirting: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }),
    floor: new THREE.MeshStandardMaterial({ map: floorTex, color: 0xd9a978, roughness: 0.45 }),
    bedWood: new THREE.MeshStandardMaterial({ map: woodTexture(12), color: 0x8a5a36, roughness: 0.55 }),
    window: new THREE.MeshBasicMaterial({ color: 0xdff1ff, toneMapped: false }),
    lampShade: new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffc870, emissiveIntensity: 1.2, roughness: 0.8 }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0xd8f1ff, roughness: 0.02, metalness: 0, transmission: 1, ior: 1.2, thickness: 0.6,
      attenuationColor: new THREE.Color(0x9fdcff), attenuationDistance: 5, clearcoat: 1, clearcoatRoughness: 0.02,
      specularIntensity: 1, envMapIntensity: 1.6,
    }),
    crumb: new THREE.MeshStandardMaterial({ color: 0xbf7630, roughness: 0.85, bumpMap: fab, bumpScale: 6 }),
    crumbIn: new THREE.MeshStandardMaterial({ color: 0xf1d6a0, roughness: 0.95, bumpMap: fab, bumpScale: 8 }),
    fur: new THREE.MeshStandardMaterial({ color: 0xf08a2c, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    furDark: new THREE.MeshStandardMaterial({ color: 0xb85a14, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    furWhite: new THREE.MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    catIris: new THREE.MeshPhysicalMaterial({ color: 0x9ad43a, emissive: 0x2c5a00, emissiveIntensity: 0.5, roughness: 0.3, clearcoat: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.3 }),
    nose: new THREE.MeshStandardMaterial({ color: 0xe98c9a, roughness: 0.5 }),
    whisker: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
    cornea: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: 0.1, ior: 1.3, clearcoat: 1 }),
    spider: new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.6, bumpMap: fab, bumpScale: 3 }),
    spiderBand: new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.7 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x1e140d, roughness: 0.8 }),
    building: new THREE.MeshStandardMaterial({ color: 0x9fd0ff, emissive: 0x2a6ab0, emissiveIntensity: 0.35, transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false }),
    buildingEdge: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    puff: new THREE.MeshStandardMaterial({ color: 0xe9dccb, roughness: 1, transparent: true, depthWrite: false }),
    breath: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, depthWrite: false, emissive: 0x9fc8ff, emissiveIntensity: 0.3 }),
  };
  return RM;
}

// ---------- the bedroom, in metres. Floor at y=0; open side faces +z ----------
// rug x[-2.5,1.5] z[-2.4,1.2]; bed x[-1.97,-0.23] z[-2.4,-0.13], top ~0.6
export const BED = { x0: -1.97, x1: -0.23, z0: -2.4, z1: -0.13, top: 0.6, bottom: 0.22 };
export function bedroom() {
  const R = roomMaterials();
  const g = new THREE.Group();
  const floor = mesh(new THREE.PlaneGeometry(8, 8), R.floor, [0, -0.0005, 0], [-Math.PI / 2, 0, 0]); g.add(floor);
  const rug = mesh(new THREE.PlaneGeometry(4, 3.6), R.carpet, [-0.5, 0.0004, -0.6], [-Math.PI / 2, 0, 0]);
  rug.material = R.carpet.clone(); rug.material.map = R.carpet.map.clone(); rug.material.map.needsUpdate = true; rug.material.map.repeat.set(40, 36);
  g.add(rug);
  const edge = mesh(new THREE.PlaneGeometry(4.12, 3.72), R.rugEdge, [-0.5, 0.0002, -0.6], [-Math.PI / 2, 0, 0]); g.add(edge);
  // walls
  const wall = (w, p, ry) => { const m = mesh(new THREE.PlaneGeometry(w, 2.7), R.wall, p, [0, ry, 0]); g.add(m); const sk = mesh(new THREE.BoxGeometry(w, 0.1, 0.02), R.skirting, [0, -1.3, 0.01]); m.add(sk); return m; };
  wall(8, [0, 1.35, -2.42], 0);
  wall(8, [-3.2, 1.35, 0], Math.PI / 2);
  wall(8, [3.2, 1.35, 0], -Math.PI / 2);
  wall(8, [0, 1.35, 3.6], Math.PI);
  // window on the back wall
  const win = mesh(new THREE.PlaneGeometry(1.1, 1.2), R.window, [1.2, 1.5, -2.41]); g.add(win);
  for (const [w, h, x, y] of [[1.22, 0.06, 1.2, 2.1], [1.22, 0.06, 1.2, 0.9], [0.06, 1.26, 0.62, 1.5], [0.06, 1.26, 1.78, 1.5], [0.04, 1.2, 1.2, 1.5], [1.1, 0.04, 1.2, 1.5]])
    g.add(mesh(new THREE.BoxGeometry(w, h, 0.05), R.skirting, [x, y, -2.39]));
  // bed
  const B = BED;
  const duvet = mesh(new RoundedBoxGeometry(B.x1 - B.x0, B.top - B.bottom, B.z1 - B.z0, 6, 0.07), R.duvet, [(B.x0 + B.x1) / 2, (B.top + B.bottom) / 2, (B.z0 + B.z1) / 2]);
  g.add(duvet); g.userData.duvet = duvet;
  const frame = mesh(new THREE.BoxGeometry(B.x1 - B.x0 - 0.04, 0.12, B.z1 - B.z0 - 0.04), R.bedWood, [(B.x0 + B.x1) / 2, 0.19, (B.z0 + B.z1) / 2]); g.add(frame);
  for (const x of [B.x0 + 0.06, B.x1 - 0.06]) for (const z of [B.z0 + 0.06, B.z1 - 0.06])
    g.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.14, 24), R.bedWood, [x, 0.07, z]));
  for (const x of [-1.5, -0.7]) g.add(mesh(new RoundedBoxGeometry(0.62, 0.14, 0.4, 4, 0.06), R.pillow, [x, B.top + 0.05, -2.15]));
  const head = mesh(new THREE.BoxGeometry(B.x1 - B.x0, 1.0, 0.06), R.bedWood, [(B.x0 + B.x1) / 2, 0.6, -2.37]); g.add(head);
  // nightstand + lamp
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 0.42), R.bedWood, [0.2, 0.275, -2.18]));
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.3, 16), R.skirting, [0.2, 0.7, -2.2]));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 24, 1, true), R.lampShade, [0.2, 0.9, -2.2]));
  return shadow(g);
}

// place a room so that real-world point `anchor` (metres) sits at the origin, scaled
export function placeRoom(room, anchor, scale = GIANT) {
  room.scale.setScalar(scale);
  room.position.set(-anchor[0] * scale, -anchor[1] * scale, -anchor[2] * scale);
}

// ---------- carpet tufts (giant units), bend away from pushers ----------
export function tufts({ w = 16, d = 12, spacing = 0.5, h = [2.3, 3.2], r = [0.07, 0.11], seed = 3, cx = 0, cz = 0, colors = [0x1f7f86, 0x2a95a0, 0x176a72, 0x3bb0b8] } = {}) {
  const R = roomMaterials();
  const geo = new THREE.CapsuleGeometry(1, 1, 3, 8); geo.translate(0, 1.5, 0);
  const rnd = rng(seed);
  const items = [];
  for (let x = -w / 2; x <= w / 2; x += spacing) for (let z = -d / 2; z <= d / 2; z += spacing) {
    items.push({
      x: cx + x + (rnd() - 0.5) * spacing * 0.9, z: cz + z + (rnd() - 0.5) * spacing * 0.9,
      h: h[0] + rnd() * (h[1] - h[0]), r: r[0] + rnd() * (r[1] - r[0]),
      lx: (rnd() - 0.5) * 0.25, lz: (rnd() - 0.5) * 0.25, ph: rnd() * 6.28, c: colors[Math.floor(rnd() * colors.length)],
    });
  }
  const im = new THREE.InstancedMesh(geo, R.tuft, items.length);
  im.castShadow = im.receiveShadow = true;
  const col = new THREE.Color();
  items.forEach((it, i) => { col.setHex(it.c); col.offsetHSL(0, 0, (rnd() - 0.5) * 0.06); im.setColorAt(i, col); });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = new THREE.Vector3(), p = new THREE.Vector3(), s = new THREE.Vector3();
  im.items = items;
  // pushers: [{x, z, r, k}] tufts within r lean away by up to k radians; hide: [{x,z,r}] tufts removed
  im.update = (t, pushers = [], { sway = 0.04, hide = [] } = {}) => {
    items.forEach((it, i) => {
      let tx = it.lx + Math.sin(t * 1.3 + it.ph) * sway, tz = it.lz + Math.cos(t * 1.1 + it.ph) * sway;
      let hidden = false;
      for (const h of hide) if ((it.x - h.x) ** 2 + (it.z - h.z) ** 2 < h.r * h.r) hidden = true;
      for (const P of pushers) {
        const dx = it.x - P.x, dz = it.z - P.z, dd = Math.hypot(dx, dz);
        if (dd < P.r && dd > 1e-4) { const k = P.k * (1 - dd / P.r) ** 0.7; tx += dx / dd * k; tz += dz / dd * k; }
      }
      const ang = Math.hypot(tx, tz);
      ax.set(tz, 0, -tx); if (ang > 1e-5) ax.multiplyScalar(1 / ang); else ax.set(1, 0, 0);
      q.setFromAxisAngle(ax, ang);
      p.set(it.x, 0, it.z); s.set(it.r, hidden ? 0.0001 : it.h / 3, it.r);
      m4.compose(p, q, s); im.setMatrixAt(i, m4);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  im.update(0);
  return im;
}

// ---------- water ----------
// a resting drop: dome whose base sits on y=0. radius rx, height ~hy
export function waterDome(rx = 2.2, hy = 2.1) {
  const R = roomMaterials();
  const th = Math.PI * 0.62;
  const geo = new THREE.SphereGeometry(1, 96, 48, 0, Math.PI * 2, 0, th);
  const m = new THREE.Mesh(geo, R.water);
  const lift = -Math.cos(th); // bottom ring at y = cos(th)
  m.userData.setSize = (sx, sy) => { m.scale.set(sx, sy, sx); m.position.y = lift * sy; };
  m.userData.setSize(rx, hy / (1 + lift));
  m.userData.dims = [rx, hy / (1 + lift)];
  m.castShadow = false; m.receiveShadow = false;
  return m;
}
export function waterBall(r = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32), roomMaterials().water);
  return m;
}

// ---------- crumb ----------
export function crumb(size = 0.5, seed = 4) {
  const R = roomMaterials();
  let geo = new THREE.IcosahedronGeometry(size, 5); geo.deleteAttribute('normal'); geo.deleteAttribute('uv'); geo = mergeVertices(geo);
  const p = geo.attributes.position, r = rng(seed);
  const bumps = Array.from({ length: 16 }, () => [new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.15 + r() * 0.35]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    let k = 0.85; for (const [b, a] of bumps) k += a * Math.max(0, n.dot(b)) ** 6 - 0.05 * Math.max(0, -n.dot(b));
    k += 0.06 * Math.sin(n.x * 23 + seed) * Math.sin(n.y * 19) * Math.sin(n.z * 21);
    v.multiplyScalar(k); v.y *= 0.75; v.x *= 1.15; p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, R.crumb));
  // bitten face: lighter inside
  const bite = new THREE.Mesh(new THREE.SphereGeometry(size * 0.62, 24, 16), R.crumbIn); bite.position.set(0, size * 0.15, size * 0.55); bite.scale.set(1, 0.85, 0.35); g.add(bite);
  return shadow(g);
}

// small falling bits (deterministic)
export function bits(n = 14, { seed = 6, size = 0.05, mat = null, spread = 1, up = 1.5, gravity = -9.8, detail = 0 } = {}) {
  const R = roomMaterials(), r = rng(seed);
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const P = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat || R.crumb); m.castShadow = true;
    const s = size * (0.5 + r()); m.scale.setScalar(s); g.add(m);
    P.push({ m, v: new THREE.Vector3((r() - 0.5) * spread, up * (0.3 + r()), (r() - 0.5) * spread), spin: new THREE.Vector3(r() * 9, r() * 9, r() * 9), delay: r() * 0.15 });
  }
  g.update = (t, floorY = -Infinity) => {
    for (const { m, v, spin, delay } of P) {
      const tt = t - delay; m.visible = tt > 0;
      if (tt <= 0) continue;
      m.position.set(v.x * tt, Math.max(floorY, v.y * tt + 0.5 * gravity * tt * tt), v.z * tt);
      m.rotation.set(spin.x * tt, spin.y * tt, spin.z * tt);
    }
  };
  g.update(-1);
  return g;
}

// soft dust / breath puff: update(t since burst)
export function puff(n = 10, { seed = 8, size = 0.3, spread = 1.5, rise = 0.6, life = 1.4, mat = null } = {}) {
  const R = roomMaterials(), r = rng(seed);
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const P = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, (mat || R.puff).clone());
    const a = r() * Math.PI * 2;
    P.push({ m, d: new THREE.Vector3(Math.cos(a), 0.2 + r() * 0.6 * rise, Math.sin(a)).multiplyScalar(spread * (0.5 + r() * 0.7)), s: size * (0.6 + r() * 0.8), l: life * (0.7 + r() * 0.5) });
    g.add(m);
  }
  g.update = (t) => {
    for (const { m, d, s, l } of P) {
      const k = Math.max(0, t) / l; m.visible = t > 0 && k < 1;
      const e = 1 - (1 - Math.min(1, k)) ** 3;
      m.position.copy(d).multiplyScalar(e);
      m.scale.setScalar(s * (0.4 + 1.4 * e));
      m.material.opacity = 0.5 * (1 - k) ** 1.5;
    }
  };
  g.update(-1);
  return g;
}

// ---------- cat (real proportions, sitting height ~1.25 units; scale up) ----------
function sph(r, mat, p = [0, 0, 0], s = [1, 1, 1], seg = 40) { return mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat, p, [0, 0, 0], s); }
export function catHead() {
  const R = roomMaterials();
  const h = new THREE.Group();
  h.add(sph(0.22, R.fur, [0, 0, 0], [1.12, 0.95, 1], 64));
  // tabby stripes on the forehead
  for (let i = -1; i <= 1; i++) { const st = sph(0.06, R.furDark, [i * 0.05, 0.15, 0.13], [0.3, 1.0, 0.5]); st.rotation.x = -0.6; h.add(st); }
  // cheeks + muzzle
  for (const s of [-1, 1]) h.add(sph(0.11, R.fur, [s * 0.12, -0.07, 0.08], [1.1, 0.85, 1]));
  for (const s of [-1, 1]) h.add(sph(0.065, R.furWhite, [s * 0.045, -0.09, 0.19], [1, 0.85, 0.9]));
  h.add(sph(0.06, R.furWhite, [0, -0.14, 0.16], [1, 0.7, 0.9]));
  const nose = mesh(new THREE.ConeGeometry(0.03, 0.03, 3), R.nose, [0, -0.045, 0.235], [Math.PI / 2 + 0.3, 0, Math.PI]); nose.scale.set(1.3, 1, 0.8); h.add(nose);
  // ears
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.ConeGeometry(0.09, 0.17, 4), R.fur, [s * 0.15, 0.22, -0.01], [0, Math.PI / 4, -s * 0.35]); e.scale.set(1, 1, 0.55); h.add(e);
    const ei = mesh(new THREE.ConeGeometry(0.06, 0.12, 4), R.nose, [s * 0.145, 0.21, 0.02], [0, Math.PI / 4, -s * 0.35]); ei.scale.set(1, 1, 0.3); h.add(ei);
  }
  // eyes (pupils on h.userData.pupils)
  const pupils = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * 0.085, 0.04, 0.165); eg.rotation.y = s * 0.35; h.add(eg);
    eg.add(sph(0.055, R.catIris, [0, 0, 0], [1, 0.85, 0.6], 48));
    const pu = sph(0.05, R.black, [0, 0, 0.021], [0.18, 0.95, 0.5], 32); eg.add(pu); pupils.push(pu);
    const hl = sph(0.012, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), [-0.018, 0.022, 0.036]); eg.add(hl);
    const lid = mesh(new THREE.TorusGeometry(0.056, 0.008, 8, 40), R.furDark, [0, 0, 0.004]); lid.scale.set(1, 0.85, 1); eg.add(lid);
  }
  h.userData.pupils = pupils;
  h.userData.setPupil = (k) => pupils.forEach(p => p.scale.set(0.18 + 0.72 * k, 0.95, 0.5));
  // whiskers
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const w = mesh(new THREE.CylinderGeometry(0.0018, 0.0008, 0.32, 6), R.whisker, [s * 0.2, -0.1 + i * 0.022, 0.15], [0, 0, s * (Math.PI / 2 + (i - 1) * 0.18)]);
    w.rotation.y = -s * 0.3; h.add(w);
  }
  return shadow(h);
}
export function catBody() {
  const R = roomMaterials();
  const g = new THREE.Group();
  g.add(sph(0.3, R.fur, [0, 0.36, -0.05], [1, 1.25, 1.15], 64));
  g.add(sph(0.2, R.furWhite, [0, 0.5, 0.17], [1, 1.3, 0.7]));
  for (const s of [-1, 1]) {
    g.add(sph(0.2, R.fur, [s * 0.18, 0.18, -0.08], [0.8, 0.9, 1.3]));
    const leg = mesh(new THREE.CapsuleGeometry(0.055, 0.42, 8, 16), R.fur, [s * 0.1, 0.27, 0.2]); g.add(leg);
    g.add(sph(0.07, R.furWhite, [s * 0.1, 0.035, 0.25], [1, 0.6, 1.3]));
    for (let i = 0; i < 3; i++) { const st = sph(0.05, R.furDark, [s * 0.27, 0.4 + i * 0.12, -0.05], [0.25, 0.4, 1.3]); g.add(st); }
  }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.08, -0.3], [0.25, 0.04, -0.2], [0.38, 0.05, 0.05], [0.3, 0.06, 0.25]].map(v => new THREE.Vector3(...v))), 40, 0.05, 12), R.fur);
  g.add(tail);
  const head = catHead(); head.position.set(0, 0.98, 0.1); g.add(head); g.userData.head = head;
  return shadow(g);
}

// ---------- spider leg (giant units), tip at the group origin, leg rises toward +y/+x ----------
export function spiderLeg(seed = 2) {
  const R = roomMaterials(), r = rng(seed);
  const g = new THREE.Group();
  const segs = [[0.12, 2.2], [0.17, 3.0], [0.2, 3.4]]; // tarsus, tibia, femur (from the tip up)
  let parent = g;
  const joints = [];
  const hairGeo = new THREE.CylinderGeometry(0.012, 0.004, 1, 4); hairGeo.translate(0, 0.5, 0);
  segs.forEach(([rad, len], i) => {
    const j = new THREE.Group(); parent.add(j); joints.push(j);
    const seg = mesh(new THREE.CapsuleGeometry(rad, len, 6, 14), R.spider, [0, len / 2, 0]); j.add(seg);
    const band = mesh(new THREE.CylinderGeometry(rad * 1.08, rad * 1.08, len * 0.18, 14), R.spiderBand, [0, len * 0.75, 0]); j.add(band);
    const n = 70;
    const hairs = new THREE.InstancedMesh(hairGeo, R.hair, n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, y = r() * len;
      e.set(Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1 - 0.3); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(Math.sin(a) * rad, y, Math.cos(a) * rad), q, new THREE.Vector3(1, 0.25 + r() * 0.35, 1));
      hairs.setMatrixAt(k, m4);
    }
    j.add(hairs);
    const next = new THREE.Group(); next.position.y = len; j.add(next); parent = next;
  });
  if (true) { const claw = mesh(new THREE.ConeGeometry(0.06, 0.25, 8), R.black, [0, -0.1, 0], [Math.PI, 0, 0]); joints[0].add(claw); }
  g.userData.joints = joints;
  return shadow(g);
}

// ---------- 14-storey building ghost (giant units), floors appear with update(k 0..1) ----------
export function building(floors = 14, fh = 3, w = 9) {
  const R = roomMaterials();
  const g = new THREE.Group();
  const winTex = canvasTex(256, (c, S) => {
    c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, S, S);
    c.fillStyle = '#fff6c8';
    for (let i = 0; i < 4; i++) c.fillRect(14 + i * 60, 70, 40, 110);
  }, [1, 1]);
  const winMat = new THREE.MeshBasicMaterial({ map: winTex, transparent: true, toneMapped: false, depthWrite: false, color: 0xfff0b0 });
  const F = [];
  for (let i = 0; i < floors; i++) {
    const f = new THREE.Group(); f.position.y = i * fh + fh / 2; g.add(f);
    f.add(mesh(new THREE.BoxGeometry(w, fh * 0.98, w), R.building));
    for (const [x, z, ry] of [[0, w / 2 + 0.01, 0], [w / 2 + 0.01, 0, Math.PI / 2]]) f.add(mesh(new THREE.PlaneGeometry(w, fh), winMat, [x, 0, z], [0, ry, 0]));
    f.add(mesh(new THREE.BoxGeometry(w + 0.25, 0.18, w + 0.25), R.buildingEdge, [0, fh / 2, 0]));
    F.push(f);
  }
  g.update = (k) => F.forEach((f, i) => {
    const a = Math.min(1, Math.max(0, k * floors - i));
    f.visible = a > 0; f.scale.set(1, Math.max(0.001, a), 1); f.position.y = i * fh + fh / 2 * a + (fh / 2) * (1 - a) * 0;
  });
  g.update(1);
  return g;
}

// glowing rings that sweep down the body while shrinking
export function rings(n = 3) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.015, 8, 64), new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    m.rotation.x = Math.PI / 2; g.add(m);
  }
  return g;
}
