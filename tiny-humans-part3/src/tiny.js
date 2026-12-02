// Props for parts 2 and 3 (giant units: the 1 cm person is ~1.8 units tall, x170 real size)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, woodTexture, fabricTexture } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };
const sph = (r, mat, p = [0, 0, 0], s = [1, 1, 1], seg = 32) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat, p, [0, 0, 0], s);
function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// a capsule stretched between two points: m.ends(A, B)
const _up = V(0, 1, 0), _d = V(0, 0, 0);
export function limb(r, mat, seg = 10) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 4, seg), mat);
  m.castShadow = true;
  m.ends = (A, B, rs = 1) => {
    _d.subVectors(B, A); const L = Math.max(1e-4, _d.length());
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(_up, _d.multiplyScalar(1 / L));
    m.scale.set(rs, Math.max(1e-3, L - 2 * r * rs) , rs);  // capsule: length + caps
  };
  return m;
}

let TM = null;
export function tinyMaterials() {
  if (TM) return TM;
  const fab = fabricTexture();
  const notebook = canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#7fb0e8'; g.lineWidth = 4; for (let y = 40; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = '#e8707a'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, H); g.stroke();
  });
  const windows = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#7fb0e8'; g.lineWidth = 3; for (let y = 20; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#ffd77a'; g.strokeStyle = '#5a4a3a'; g.lineWidth = 6;
    for (const x of [40, 150]) { g.fillRect(x, 70, 66, 80); g.strokeRect(x, 70, 66, 80); g.beginPath(); g.moveTo(x + 33, 70); g.lineTo(x + 33, 150); g.stroke(); }
  });
  TM = {
    fab, notebook, windows,
    chitinAnt: new THREE.MeshPhysicalMaterial({ color: 0x4a1a10, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2 }),
    chitinDark: new THREE.MeshPhysicalMaterial({ color: 0x1c1a1c, roughness: 0.35, clearcoat: 0.8 }),
    flyGrey: new THREE.MeshStandardMaterial({ color: 0x55565c, roughness: 0.7, bumpMap: fab, bumpScale: 3 }),
    flyEye: new THREE.MeshPhysicalMaterial({ color: 0xb3201a, roughness: 0.25, clearcoat: 1, bumpMap: fab, bumpScale: 6 }),
    wing: new THREE.MeshPhysicalMaterial({ color: 0xdfe9f2, roughness: 0.1, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, iridescence: 1, iridescenceIOR: 1.5 }),
    mozzie: new THREE.MeshStandardMaterial({ color: 0x3a342e, roughness: 0.6 }),
    mozzieBand: new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: 0.6 }),
    belly: new THREE.MeshPhysicalMaterial({ color: 0x3a342e, roughness: 0.25, clearcoat: 1, emissive: 0x000000 }),
    eyeBlack: new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: 0.2, clearcoat: 1 }),
    silk: new THREE.MeshStandardMaterial({ color: 0xf4f6ff, roughness: 0.3, emissive: 0x9fb0d0, emissiveIntensity: 0.35 }),
    spider: new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.55, bumpMap: fab, bumpScale: 3 }),
    spiderPat: new THREE.MeshStandardMaterial({ color: 0x9a7a52, roughness: 0.6 }),
    metal: new THREE.MeshPhysicalMaterial({ color: 0xc9b37a, metalness: 1, roughness: 0.3 }),
    metalGrey: new THREE.MeshPhysicalMaterial({ color: 0xc4c6ca, metalness: 1, roughness: 0.35 }),
    paper: new THREE.MeshStandardMaterial({ map: notebook, roughness: 0.9 }),
    paperWin: new THREE.MeshStandardMaterial({ map: windows, roughness: 0.9, emissive: 0xffffff, emissiveMap: windows, emissiveIntensity: 0 }),
    paperEdge: new THREE.MeshStandardMaterial({ color: 0xf6f4ec, roughness: 0.9 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xe0503c, roughness: 0.8, bumpMap: fab, bumpScale: 2 }),
    roofBlue: new THREE.MeshStandardMaterial({ color: 0x3f7fd8, roughness: 0.8, bumpMap: fab, bumpScale: 2 }),
    toothpick: new THREE.MeshStandardMaterial({ map: woodTexture(44), color: 0xf0d2a0, roughness: 0.7 }),
    pencil: new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.45 }),
    pencilWood: new THREE.MeshStandardMaterial({ map: woodTexture(9), color: 0xf2c99a, roughness: 0.7 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x2c2c30, metalness: 0.4, roughness: 0.35 }),
    eraser: new THREE.MeshStandardMaterial({ color: 0xf08a9a, roughness: 0.8 }),
    rice: new THREE.MeshPhysicalMaterial({ color: 0xf6f2e6, roughness: 0.35, sheen: 0.5, sheenColor: new THREE.Color(0xffffff), clearcoat: 0.4, transmission: 0.15, thickness: 0.4 }),
    bowl: new THREE.MeshPhysicalMaterial({ color: 0x2f6fb8, roughness: 0.2, clearcoat: 1 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x55555c, roughness: 0.85, bumpMap: fab, bumpScale: 2 }),
    shoeRed: new THREE.MeshStandardMaterial({ color: 0xd8262f, roughness: 0.6 }),
    shoeWhite: new THREE.MeshStandardMaterial({ color: 0xf3f3f3, roughness: 0.6 }),
    matchbox: new THREE.MeshStandardMaterial({ color: 0x2a5bd7, roughness: 0.7 }),
    matchSide: new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 1, bumpMap: fab, bumpScale: 6 }),
    cap: new THREE.MeshPhysicalMaterial({ color: 0xe02a2a, roughness: 0.3, clearcoat: 1 }),
    glowWarm: new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false }),
  };
  return TM;
}

// ---------- ANT (faces +z, ~1.2 long, feet on y=0) ----------
export function ant() {
  const M = tinyMaterials();
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.add(sph(0.25, M.chitinAnt, [0, 0.36, -0.36], [1, 0.82, 1.3], 40));
  body.add(sph(0.06, M.chitinAnt, [0, 0.33, -0.08]));
  const th = mesh(new THREE.CapsuleGeometry(0.085, 0.26, 6, 16), M.chitinAnt, [0, 0.36, 0.08], [Math.PI / 2 - 0.25, 0, 0]); body.add(th);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.3); body.add(head);
  head.add(sph(0.15, M.chitinAnt, [0, 0, 0.06], [1.12, 0.95, 1], 40));
  for (const s of [-1, 1]) {
    head.add(sph(0.045, M.eyeBlack, [s * 0.13, 0.03, 0.08], [0.6, 1, 1]));
    const hl = sph(0.012, new THREE.MeshBasicMaterial({ color: 0xffffff }), [s * 0.155, 0.05, 0.1]); head.add(hl);
  }
  const mand = [];
  for (const s of [-1, 1]) {
    const mg = new THREE.Group(); mg.position.set(s * 0.06, -0.05, 0.18); head.add(mg);
    const m = mesh(new THREE.ConeGeometry(0.035, 0.18, 10), M.chitinAnt, [s * 0.02, 0, 0.08], [Math.PI / 2, 0, 0]); m.scale.set(1, 1, 0.5); mg.add(m);
    for (let i = 0; i < 3; i++) mg.add(mesh(new THREE.ConeGeometry(0.012, 0.035, 6), M.chitinDark, [-s * 0.01, 0, 0.05 + i * 0.04], [0, 0, s * Math.PI / 2]));
    mand.push([mg, s]);
  }
  const antL = [limb(0.014, M.chitinAnt), limb(0.012, M.chitinAnt), limb(0.014, M.chitinAnt), limb(0.012, M.chitinAnt)];
  antL.forEach(l => g.add(l));
  // legs: 3 pairs, two segments each
  const legs = [];
  for (const [z, a] of [[0.17, 0.55], [0.08, 0.05], [-0.01, -0.55]]) for (const s of [-1, 1]) {
    const f = limb(0.022, M.chitinAnt), tb = limb(0.017, M.chitinAnt); g.add(f, tb);
    legs.push({ f, tb, hip: V(s * 0.06, 0.31, z), a, s, ph: (s > 0 ? 0 : Math.PI) + (a > 0.3 || a < -0.3 ? 0 : Math.PI) });
  }
  shadow(g);
  g.userData = {
    body, head, mand, legs,
    // walk phase (radians), mandible open 0..1, rear 0..1 (lift the front)
    update(ph = 0, { open = 0.3, rear = 0, look = 0 } = {}) {
      body.rotation.x = -0.35 * rear; head.rotation.set(-0.2 * rear, look, 0);
      body.position.y = 0.02 * Math.abs(Math.sin(ph));
      g.updateMatrixWorld(true);
      for (const [mg, s] of mand) mg.rotation.y = s * (0.15 + 0.6 * open);
      for (const L of legs) {
        const sw = Math.sin(ph + L.ph), lift = Math.max(0, Math.cos(ph + L.ph)) * 0.08;
        const H = body.localToWorld(L.hip.clone()); g.worldToLocal(H);
        const dir = V(L.s * Math.cos(L.a + 0.25 * sw), 0, Math.sin(L.a + 0.25 * sw));
        const foot = V(L.hip.x + dir.x * 0.42, lift, L.hip.z + dir.z * 0.42);
        const knee = H.clone().add(V(dir.x * 0.22, 0.2, dir.z * 0.22));
        if (rear > 0 && L.a > 0.3) { foot.set(L.hip.x + L.s * 0.18, 0.25 + 0.2 * rear, 0.45); knee.set(L.hip.x + L.s * 0.25, 0.5, 0.25); }
        L.f.ends(H, knee); L.tb.ends(knee, foot);
      }
      const HP = head.localToWorld(V(0, 0.08, 0.12)); g.worldToLocal(HP);
      for (const s of [-1, 1]) {
        const base = HP.clone().add(V(s * 0.05, 0, 0));
        const elbow = base.clone().add(V(s * 0.12, 0.22, 0.05 + 0.03 * Math.sin(ph * 0.7)));
        const tip = elbow.clone().add(V(s * 0.08, -0.05, 0.28 + 0.04 * Math.sin(ph * 0.9 + s)));
        antL[s < 0 ? 0 : 2].ends(base, elbow); antL[s < 0 ? 1 : 3].ends(elbow, tip);
      }
    },
  };
  g.userData.update(0);
  return g;
}

// ---------- HOUSEFLY (faces +z, ~1.2 long) ----------
export function housefly() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(sph(0.24, M.flyGrey, [0, 0.42, 0.05], [1, 0.95, 1.1], 40));
  for (const x of [-0.07, 0.07]) g.add(mesh(new THREE.BoxGeometry(0.04, 0.02, 0.4), M.chitinDark, [x, 0.66, 0.05]));
  g.add(sph(0.22, M.flyGrey, [0, 0.38, -0.32], [1, 0.8, 1.3], 40));
  const head = new THREE.Group(); head.position.set(0, 0.45, 0.33); g.add(head);
  head.add(sph(0.16, M.flyGrey, [0, 0, 0], [1.2, 1, 0.8]));
  for (const s of [-1, 1]) head.add(sph(0.13, M.flyEye, [s * 0.12, 0.03, 0.03], [0.8, 1, 0.9], 40));
  head.add(limb(0.025, M.chitinDark)); head.children[head.children.length - 1].ends(V(0, -0.1, 0.06), V(0, -0.26, 0.12));
  const wings = [];
  for (const s of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(s * 0.1, 0.62, 0.05); g.add(wg);
    const w = mesh(new THREE.CircleGeometry(0.5, 32), M.wing, [s * 0.22, 0, -0.38], [-Math.PI / 2, 0, 0], [0.45, 1, 1]); w.rotation.z = s * 0.4; wg.add(w); wings.push([wg, s]);
  }
  for (const [z, a] of [[0.15, 0.6], [0.05, 0], [-0.05, -0.6]]) for (const s of [-1, 1]) {
    const f = limb(0.022, M.chitinDark), tb = limb(0.016, M.chitinDark); g.add(f, tb);
    const H = V(s * 0.1, 0.3, z), dir = V(s * Math.cos(a), 0, Math.sin(a));
    const K = H.clone().add(V(dir.x * 0.25, 0.08, dir.z * 0.25)), F = V(H.x + dir.x * 0.45, 0, H.z + dir.z * 0.45);
    f.ends(H, K); tb.ends(K, F);
  }
  shadow(g);
  g.userData.flap = (t, k = 1) => wings.forEach(([wg, s]) => { wg.rotation.z = s * 0.5 * k * Math.sin(t * 60); });
  return g;
}

// ---------- MOSQUITO (faces +z) — abdomen fills with blood: update(t, fill 0..1) ----------
export function mosquito() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(sph(0.12, M.mozzie, [0, 0.62, 0.05], [1, 1.1, 1.3], 32));
  const ab = new THREE.Group(); ab.position.set(0, 0.6, -0.08); ab.rotation.x = -0.35; g.add(ab);
  const belly = mesh(new THREE.CapsuleGeometry(0.06, 0.42, 8, 20), M.belly.clone(), [0, 0, -0.28], [Math.PI / 2, 0, 0]); ab.add(belly);
  const bands = [];
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.TorusGeometry(0.062, 0.008, 6, 24), M.mozzieBand, [0, 0, -0.1 - i * 0.07]); ab.add(b); bands.push(b); }
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.2); g.add(head);
  head.add(sph(0.065, M.mozzie));
  for (const s of [-1, 1]) head.add(sph(0.045, M.eyeBlack, [s * 0.04, 0.01, 0.02]));
  const prob = limb(0.008, M.chitinDark); head.add(prob); prob.ends(V(0, -0.02, 0.05), V(0, -0.26, 0.4));
  for (const s of [-1, 1]) { const a = limb(0.006, M.mozzie); head.add(a); a.ends(V(s * 0.02, 0.03, 0.05), V(s * 0.08, 0.12, 0.3)); }
  const wings = [];
  for (const s of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(s * 0.06, 0.7, 0.05); g.add(wg);
    const w = mesh(new THREE.CircleGeometry(0.4, 24), M.wing, [s * 0.1, 0, -0.32], [-Math.PI / 2, 0, 0], [0.22, 1, 1]); w.rotation.z = s * 0.25; wg.add(w); wings.push([wg, s]);
  }
  const legs = [];
  for (const [z, a] of [[0.12, 0.9], [0.05, 0.1], [-0.02, -0.8]]) for (const s of [-1, 1]) {
    const f = limb(0.009, M.mozzie), tb = limb(0.007, M.mozzie); g.add(f, tb); legs.push({ f, tb, z, a, s });
  }
  shadow(g);
  g.userData = {
    head, prob,
    update(t, { fill = 0, flap = 1, perch = 0 } = {}) {
      wings.forEach(([wg, s]) => { wg.rotation.z = s * (0.15 + 0.55 * flap * Math.sin(t * 70)); });
      const k = fill;
      belly.scale.set(1 + 1.8 * k, 1 + 0.35 * k, 1 + 1.8 * k);
      belly.material.color.setRGB(lerp3(0.23, 0.75, k), lerp3(0.2, 0.06, k), lerp3(0.18, 0.08, k));
      belly.material.emissive.setRGB(0.35 * k, 0.0, 0.0);
      bands.forEach(b => { b.scale.setScalar(1 + 1.8 * k); b.visible = k < 0.6; });
      for (const L of legs) {
        const H = V(L.s * 0.05, 0.58, L.z), dir = V(L.s * Math.cos(L.a), 0, Math.sin(L.a));
        const hang = 1 - perch;
        const K = H.clone().add(V(dir.x * 0.3, 0.2 - 0.25 * hang, dir.z * 0.3));
        const F = V(H.x + dir.x * 0.75, lerp3(0, 0.05, hang) - 0.25 * hang, H.z + dir.z * 0.75 - 0.3 * hang);
        L.f.ends(H, K); L.tb.ends(K, F);
      }
    },
  };
  g.userData.update(0);
  return g;
}
const lerp3 = (a, b, k) => a + (b - a) * k;

// ---------- SPIDER WEB in the xy plane, deforms with uniforms: web.userData.u.{uDepth,uCenter,uSigma} ----------
export function web(R = 6, radials = 18, rings = 20, tube = 0.012) {
  const M = tinyMaterials();
  const geos = [];
  const r = rng(4);
  const ang = Array.from({ length: radials }, (_, i) => (i / radials) * Math.PI * 2 + (r() - 0.5) * 0.12);
  for (const a of ang) geos.push(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(Math.cos(a) * R, Math.sin(a) * R, 0)), 40, tube, 4, false));
  for (let k = 0; k < rings; k++) {
    const rr = R * (0.12 + 0.86 * k / rings);
    const pts = ang.map(a => V(Math.cos(a) * rr * (0.97 + r() * 0.06), Math.sin(a) * rr * (0.97 + r() * 0.06), 0));
    pts.push(pts[0].clone());
    const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    geos.push(new THREE.TubeGeometry(path, radials * 6, tube * 0.8, 4, false));
  }
  // frame threads out to the edges
  for (const a of [0.3, 1.9, 3.5, 5.0]) geos.push(new THREE.TubeGeometry(new THREE.LineCurve3(V(Math.cos(a) * R, Math.sin(a) * R, 0), V(Math.cos(a) * R * 2.2, Math.sin(a) * R * 2.2, 0)), 20, tube, 4, false));
  const geo = mergeGeometries(geos.map(g => { g.deleteAttribute('uv'); return g; }));
  const mat = M.silk.clone();
  const u = { uDepth: { value: 0 }, uCenter: { value: new THREE.Vector2() }, uSigma: { value: 2 }, uR: { value: R } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'uniform float uDepth, uSigma, uR; uniform vec2 uCenter;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 dd = transformed.xy - uCenter;
      float ww = exp(-dot(dd, dd) / (uSigma * uSigma)) * (1.0 - smoothstep(uR * 0.75, uR * 1.05, length(transformed.xy)));
      transformed.z -= uDepth * ww;`);
  };
  const m = new THREE.Mesh(geo, mat);
  m.userData.u = u; m.userData.R = R;
  m.userData.depthAt = (x, y) => { const dx = x - u.uCenter.value.x, dy = y - u.uCenter.value.y; return u.uDepth.value * Math.exp(-(dx * dx + dy * dy) / u.uSigma.value ** 2); };
  return m;
}

// ---------- SPIDER (faces +z, body ~1.7) ----------
export function spider() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(sph(0.38, M.spider, [0, 0.55, 0.25], [1, 0.75, 1.1], 40));
  g.add(sph(0.55, M.spider, [0, 0.7, -0.6], [0.9, 0.85, 1.2], 40));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(sph(0.07, M.spiderPat, [s * 0.15, 1.08 - i * 0.04, -0.4 - i * 0.22], [1, 0.4, 1.2]));
  for (let i = 0; i < 8; i++) { const x = ((i % 4) - 1.5) * 0.08, y = 0.72 + (i < 4 ? 0 : 0.07); g.add(sph(i % 4 === 1 || i % 4 === 2 ? 0.05 : 0.03, M.eyeBlack, [x, y, 0.62])); }
  for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.06, 0.25, 8), M.eyeBlack, [s * 0.08, 0.38, 0.62], [Math.PI, 0, 0]));
  const legs = [];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const f = limb(0.06, M.spider), tb = limb(0.045, M.spider), ts = limb(0.03, M.spider); g.add(f, tb, ts);
    legs.push({ f, tb, ts, s, a: 0.9 - i * 0.55, i });
  }
  shadow(g);
  g.userData.update = (t, { step = 0 } = {}) => {
    for (const L of legs) {
      const sw = Math.sin(t * 6 + L.i * 1.6 + (L.s > 0 ? 0 : 3)) * step;
      const a = L.a + 0.18 * sw;
      const dir = V(L.s * Math.cos(a), 0, Math.sin(a));
      const H = V(L.s * 0.2, 0.55, 0.25 + dir.z * 0.15);
      const K = H.clone().add(V(dir.x * 1.0, 0.9, dir.z * 1.0));
      const K2 = H.clone().add(V(dir.x * 1.9, 0.5, dir.z * 1.9));
      const F = V(H.x + dir.x * 2.4, Math.max(0, Math.cos(t * 6 + L.i)) * 0.2 * step, H.z + dir.z * 2.4);
      L.f.ends(H, K); L.tb.ends(K, K2); L.ts.ends(K2, F);
    }
  };
  g.userData.update(0);
  return g;
}

// ---------- BALANCE SCALE: update(tilt) ----------
export function balance() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.2, 0.3, 40), M.metal, [0, 0.15, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 20), M.metal, [0, 2.4, 0]));
  const beam = new THREE.Group(); beam.position.y = 4.6; g.add(beam);
  beam.add(mesh(new THREE.BoxGeometry(6.4, 0.16, 0.16), M.metal));
  beam.add(sph(0.2, M.metal));
  beam.add(mesh(new THREE.ConeGeometry(0.1, 0.8, 12), M.metal, [0, 0.4, 0]));
  const pans = [];
  for (const s of [-1, 1]) {
    const pan = new THREE.Group(); g.add(pan);
    pan.add(mesh(new THREE.CylinderGeometry(1.3, 1.05, 0.14, 48), M.metal));
    const strings = [0, 1, 2].map(() => { const l = limb(0.012, M.metalGrey, 6); g.add(l); return l; });
    pans.push({ pan, s, strings });
  }
  shadow(g);
  g.userData.pans = pans;
  g.userData.update = (tilt) => {
    beam.rotation.z = tilt;
    g.updateMatrixWorld(true);
    for (const P of pans) {
      const end = V(P.s * 3.1 * Math.cos(tilt), 4.6 + P.s * 3.1 * Math.sin(tilt), 0);
      P.pan.position.set(end.x, end.y - 3.0, 0);
      P.strings.forEach((l, i) => { const a = i / 3 * Math.PI * 2 + 0.5; l.ends(end, V(end.x + Math.cos(a) * 1.2, end.y - 3.0 + 0.07, Math.sin(a) * 1.2)); });
    }
  };
  g.userData.update(0);
  return g;
}

// ---------- PART 3 materials ----------
export function paperHouse(w = 4, h = 3.2, d = 4, roofMat = null, seed = 1) {
  const M = tinyMaterials();
  const g = new THREE.Group();
  const walls = mesh(new THREE.BoxGeometry(w, h, d), M.paperWin, [0, h / 2, 0]);
  g.add(walls);
  const rh = w * 0.45;
  const shape = new THREE.Shape(); shape.moveTo(-w / 2 - 0.25, 0); shape.lineTo(0, rh); shape.lineTo(w / 2 + 0.25, 0); shape.lineTo(w / 2 - 0.3, 0); shape.lineTo(0, rh - 0.5); shape.lineTo(-w / 2 + 0.3, 0);
  const roof = mesh(new THREE.ExtrudeGeometry(shape, { depth: d + 0.5, bevelEnabled: false }), roofMat || M.roof, [0, h, -d / 2 - 0.25]);
  g.add(roof);
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(0, rh - 0.45); tri.lineTo(w / 2, 0);
  for (const z of [d / 2, -d / 2]) g.add(mesh(new THREE.ShapeGeometry(tri), M.paperEdge, [0, h, z], [0, z > 0 ? 0 : Math.PI, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.8, 1.5, 0.05), M.roof, [0.6, 0.75, d / 2 + 0.03]));
  return shadow(g);
}
export function toothpick(len = 11, r = 0.17) {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, len - 2, 20), M.toothpick, [0, 0, 0]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(r, 1, 20), M.toothpick, [0, s * (len / 2 - 0.5), 0], [s < 0 ? Math.PI : 0, 0, 0]));
  return shadow(g); // along y, centred
}
export function pencil(len = 32) {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, len, 6), M.pencil, [0, 0, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.6, 2.2, 6), M.pencilWood, [0, len / 2 + 1.1, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.2, 0.75, 16), M.graphite, [0, len / 2 + 1.85, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 24), M.metalGrey, [0, -len / 2 - 0.6, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.3, 24), M.eraser, [0, -len / 2 - 1.85, 0]));
  return shadow(g); // along y
}
export function paperBoard(w = 2.4, h = 1.2, th = 0.017) {
  const M = tinyMaterials();
  const tex = M.notebook.clone(); tex.needsUpdate = true; tex.repeat.set(w / 3.4, h / 3.4);
  const m = mesh(new THREE.BoxGeometry(w, th, h), [M.paperEdge, M.paperEdge, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), M.paperEdge, M.paperEdge, M.paperEdge]);
  return shadow(m);
}
export function riceGrain() {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.85, 8, 20), tinyMaterials().rice);
  m.scale.set(1, 1, 0.8); m.castShadow = m.receiveShadow = true;
  return m; // along y
}
export function ricePile(n = 500, radius = 6, height = 4, seed = 3) {
  const r = rng(seed);
  const im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.17, 0.85, 4, 12), tinyMaterials().rice, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * radius;
    const y = height * (1 - rr / radius) ** 1.2 + (r() - 0.5) * 0.3;
    e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
    m4.compose(V(Math.cos(a) * rr, Math.max(0.15, y), Math.sin(a) * rr), q, V(1, 1, 0.8)); im.setMatrixAt(i, m4);
  }
  im.castShadow = im.receiveShadow = true;
  return im;
}
export function matchboxHouse() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(9, 3.4, 6), [M.matchSide, M.matchSide, M.matchbox, M.matchbox, M.matchbox, M.matchbox], [0, 1.7, 0]));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.add(mesh(new THREE.PlaneGeometry(1.1, 0.9), M.glowWarm, [-3.3 + i * 2.2, 1.0 + j * 1.4, 3.01]));
  return shadow(g);
}
export function capTower() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { const t = toothpick(7, 0.12); t.position.set(x, 3.5, z); g.add(t); }
  g.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.2, 48), M.cap, [0, 7.4, 0]));
  return shadow(g);
}
// running shoe sole seen from below (toe toward +z), real ~28 cm -> 48 units
export function shoe() {
  const M = tinyMaterials();
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, 7.5, 22, 0, Math.PI * 2);
  const sole = mesh(new THREE.ExtrudeGeometry(shape, { depth: 3, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8 }), M.rubber, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  g.add(sole);
  for (let i = -9; i <= 9; i++) g.add(mesh(new THREE.BoxGeometry(12, 0.8, 1.0), M.rubber, [0, -0.5, i * 2.2], [0, 0, 0], [Math.cos(i / 9 * 1.3) * 0.9 + 0.1, 1, 1]));
  const upper = mesh(new THREE.SphereGeometry(8.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.shoeWhite, [0, 3.5, 0], [0, 0, 0], [0.95, 1.2, 2.6]); g.add(upper);
  g.add(mesh(new THREE.BoxGeometry(17, 1.8, 46), M.shoeRed, [0, 3.0, 0], [0, 0, 0], [1, 1, 1]));
  return shadow(g);
}
