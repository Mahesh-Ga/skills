import * as THREE from 'three';
import { makeHuman } from './human.js';
import { materials } from './materials.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';
// ---------- helpers ----------
export const WARM = { top: 0xf2e4d0, mid: 0xf0d8b8, horizon: 0xecd0ac, floorC: 0xc89c70 };
export function stage(makeStage, { shadowSize = 8, sunDir = [-3, 6, 4], fog = [120, 1100], sky = WARM } = {}) {
  const scene = makeStage({ shadowSize, sunDir });
  scene.children.forEach(c => { if (c.isMesh && c.material.isShadowMaterial) c.visible = false; });
  const u = scene.userData.sky.material.uniforms;
  for (const k in sky) u[k].value.set(sky[k]);
  if (fog) scene.fog = new THREE.Fog(sky.horizon, fog[0], fog[1]);
  scene.traverse(o => { if (o.isHemisphereLight) { o.color.set(0xfff1de); o.groundColor.set(0x9a8068); o.intensity = 0.9; } });
  return scene;
}
// move the sun's shadow box to follow the action
export function aimSun(scene, center, size, dir = [-3, 6, 4], dist = 40) {
  const key = scene.userData.key, d = V(...dir).normalize();
  key.target.position.copy(center); key.position.copy(center).addScaledVector(d, dist);
  const c = key.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 0.5; c.far = dist * 2.5;
  c.updateProjectionMatrix(); key.target.updateMatrixWorld();
}
export function bigCam(fov) { const c = cam(fov); c.near = 0.03; c.far = 3000; return c; }
// circles along the camera->target line, to clear carpet fibres out of the view
export function corridor(from, to, r = 0.75, n = 7, skip = 0) {
  const out = [];
  for (let i = skip; i <= n; i++) { const k = i / n; out.push({ x: lerp(from.x, to.x, k), z: lerp(from.z, to.z, k), r }); }
  return out;
}
export const yawTo = (dx, dz) => Math.atan2(dx, dz);
export function idle(t, k = 1) { return Math.sin(t * 1.6) * 0.012 * k; }
export const STAND = {
  lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0],
  lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07],
};
export function pose(h, t, extra = {}) {
  const p = { ...STAND, ...extra };
  p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0];
  h.setPose(p);
}
export function walkPose(ph, extra = {}) {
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
export const crouch = (k) => ({
  ...STAND, drop: -0.24 * k, spine: [0.3 * k, 0, 0], neck: [-0.15 * k, 0, 0],
  lHip: [-0.7 * k, 0, 0.12], rHip: [-0.7 * k, 0, -0.12], lKn: [1.25 * k, 0, 0], rKn: [1.25 * k, 0, 0], lAn: [-0.55 * k, 0, 0], rAn: [-0.55 * k, 0, 0],
  lSh: [-0.4 * k, 0, 0.16 + 0.5 * k], rSh: [-0.4 * k, 0, -0.16 - 0.5 * k],
});
// hero = the shrunken you
export function hero() { return makeHuman('casual'); }


// hero with own shirt colour / own skin (so a shot can tint it)
export function person(shirt = null, { ownSkin = false } = {}) {
  const h = makeHuman('casual'); const M = materials();
  const sh = shirt != null ? M.shirt.clone() : null; if (sh) sh.color.set(shirt);
  const sk = ownSkin ? M.skin.clone() : null;
  h.root.traverse(o => { if (!o.isMesh) return; if (sh && o.material === M.shirt) o.material = sh; if (sk && o.material === M.skin) o.material = sk; });
  h.skin = sk; return h;
}
