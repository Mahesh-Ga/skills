// ---------- Lok Sabha chamber, India map, calculator, ice ----------
const SEAT = '#2f9e5b', PINK = '#e0448a', NORTH_C = '#f6c445', SOUTH_C = '#4cc3b0';
const darkCache = {};
const dark = c => darkCache[c] || (darkCache[c] = mix(c, '#000000', .28));
const W_ = (line, i = 0) => WORDS.filter(w => w.line === line)[i];
const LS = line => W_(line, 0).s;
const WD = (line, txt) => WORDS.find(w => w.line === line && w.w.toLowerCase().replace(/[^a-z0-9%]/g, '') === txt).s;

// ---- backgrounds ----
function chamberBG(ctx, cam) {
  applyCam(ctx, cam, .2);
  let g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, '#f8eacb'); g.addColorStop(1, '#efd29d');
  ctx.fillStyle = g; ctx.fillRect(-1600, -1600, 4300, 4200);
  for (let i = 0; i < 6; i++) {
    const x = -460 + i * 400, y = 40;
    ctx.beginPath(); ctx.moveTo(x - 95, y + 360); ctx.lineTo(x - 95, y + 95); ctx.arc(x, y + 95, 95, Math.PI, 0); ctx.lineTo(x + 95, y + 360); ctx.closePath(); fillStroke(ctx, '#bfe6f8', 7);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(x - 70, y + 400); ctx.lineTo(x - 20, y - 20); ctx.lineTo(x + 10, y - 20); ctx.lineTo(x - 40, y + 400); ctx.fill(); ctx.restore();
    line(ctx, x, y, x, y + 360, 6); line(ctx, x - 95, y + 200, x + 95, y + 200, 6);
  }
  applyCam(ctx, cam, .45);
  rrect(ctx, -1600, 520, 4300, 270, 0); fillStroke(ctx, '#b87333', 7);
  for (let i = -14; i < 30; i++) { rrect(ctx, i * 110 + 12, 548, 86, 214, 8); fillStroke(ctx, '#c98545', 4); }
  applyCam(ctx, cam, 1);
  g = ctx.createLinearGradient(0, 760, 0, 2300); g.addColorStop(0, '#79b873'); g.addColorStop(1, '#3f8a4c');
  ctx.fillStyle = g; ctx.fillRect(-2200, 770, 5500, 3200); line(ctx, -2200, 770, 3300, 770, 7);
}
function raysBG(ctx, t, c1 = '#74c3ef', c2 = '#9fd6f5', cx = 540, cy = 760) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .06); ctx.fillStyle = c2;
  for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2600, i * TAU / 18, i * TAU / 18 + TAU / 36); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const g = ctx.createRadialGradient(cx, cy, 80, cx, cy, 1150); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---- Lok Sabha horseshoe: up to 850 seats, inner rows first, each row filled from its middle out ----
const HS = (() => {
  const seats = [], sp = 22, dr = 25, a0 = Math.PI - .32, a1 = TAU + .32; let k = 0;
  while (seats.length < 850) {
    const rx = 130 + k * dr, ry = rx * .6, n = Math.floor((a1 - a0) * (rx + ry) / 2 / sp);
    const slots = [...Array(n).keys()].map(j => a0 + (j + .5) / n * (a1 - a0)).sort((p, q) => Math.abs(p - 1.5 * Math.PI) - Math.abs(q - 1.5 * Math.PI));
    for (const a of slots) { if (seats.length >= 850) break; seats.push({ x: Math.cos(a) * rx, y: Math.sin(a) * ry, row: k, a }); }
    k++;
  }
  return seats;
})();
const HS_ORDER = HS.map((s, i) => i).sort((p, q) => HS[p].y - HS[q].y);
const VESTS = ['#f6f1e8', '#8a5a3c', '#3b4a7a', '#6b6f7a', '#a0522d', '#5b6b4a'];
function drawSeat(ctx, x, y, p, col, mp, bob, i) {
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  rrect(ctx, -9, -21, 18, 19, 5); fillStroke(ctx, col, 2.4);
  if (mp > 0) {
    ctx.save(); ctx.translate(0, bob); ctx.scale(mp, mp);
    rrect(ctx, -7, -17, 14, 13, 6); fillStroke(ctx, VESTS[i % VESTS.length], 2.2);
    circle(ctx, 0, -23, 7); fillStroke(ctx, HEAD, 2.2);
    ctx.restore();
  }
  rrect(ctx, -10.5, -5, 21, 8, 3); fillStroke(ctx, dark(col), 2.4);
  ctx.restore();
}
function drawHorseshoe(ctx, cx, cy, sc, o = {}) {
  const n = o.n == null ? 543 : o.n;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  const rows = HS[Math.max(0, Math.ceil(n) - 1)].row;
  const R = 130 + rows * 25 + 28;
  ellipse(ctx, 0, 6, R, R * .6 + 14); fillStroke(ctx, '#4f9a5a', 6);
  ellipse(ctx, 0, 14, 100, 52); fillStroke(ctx, '#6fb36d', 4);
  for (const i of HS_ORDER) {
    if (i >= n) continue;
    const p = o.pop ? o.pop(i) : 1; if (p <= .01) continue;
    const s = HS[i];
    drawSeat(ctx, s.x, s.y, p, o.col ? o.col(i) : SEAT, o.mp ? o.mp(i) : 0, o.bob ? o.bob(i) : 0, i);
  }
  // Speaker's chair and table in the middle
  rrect(ctx, -26, -44, 52, 52, 10); fillStroke(ctx, SEAT, 3.5);
  rrect(ctx, -60, 6, 120, 34, 6); fillStroke(ctx, '#b87333', 3.5);
  rrect(ctx, -52, 12, 104, 8, 3); fillStroke(ctx, '#c98545', 2.5);
  ctx.restore();
}

// ---- women MP's hair ----
function hairBack(ctx, x, y, s) { const hx = x, hy = y - .765 * s, hr = .19 * s; circle(ctx, hx + hr * .55, hy - hr * .85, hr * .42); fillStroke(ctx, '#2b1d1a', s * .017); }
function hairFront(ctx, x, y, s) {
  const hx = x, hy = y - .765 * s, hr = .19 * s;
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.02, Math.PI + .42, -.42);
  ctx.quadraticCurveTo(hx + hr * .3, hy - hr * .55, hx, hy - hr * .62); ctx.quadraticCurveTo(hx - hr * .4, hy - hr * .5, hx - hr * .92, hy - hr * .4); ctx.closePath();
  fillStroke(ctx, '#2b1d1a', s * .017);
  ellipse(ctx, hx - hr * .35, hy - hr * .8, hr * .22, hr * .07, -.3); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
}
const MP = (vest, extra) => Object.assign({ cols: ['#f6f1e8', '#f6f1e8'], hat: 'none', belt: false, vest }, extra);

// ---- India map ----
const MAP_PAL = ['#f3e3c3', '#ecd8b2', '#f7ebcd', '#e8d5b8', '#f1ddb9'];
function hashStr(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
INDIA.states.forEach(st => { st.base = MAP_PAL[hashStr(st.n) % MAP_PAL.length]; });
const MAP_MID = [(INDIA.bbox[0] + INDIA.bbox[2]) / 2, (INDIA.bbox[1] + INDIA.bbox[3]) / 2];
function groupCenter(g) { let A = 0, x = 0, y = 0; INDIA.states.forEach(s => { if (s.g === g) { A += s.a; x += s.c[0] * s.a; y += s.c[1] * s.a; } }); return [x / A, y / A]; }
const NC = groupCenter('north'), SC = groupCenter('south');
function statePath(ctx, st) { ctx.beginPath(); for (const r of st.p) { ctx.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i], r[i + 1]); ctx.closePath(); } }
// m = {x, y, sc}: where the map centre sits on screen and its scale
const mapPt = (m, p) => [m.x + (p[0] - MAP_MID[0]) * m.sc, m.y + (p[1] - MAP_MID[1]) * m.sc];
function drawIndia(ctx, m, o = {}) {
  ctx.save(); ctx.translate(m.x, m.y); ctx.scale(m.sc, m.sc); ctx.translate(-MAP_MID[0], -MAP_MID[1]);
  const look = st => (o.state ? o.state(st) : null) || {};
  const place = (st, s, fn) => { const k = s.sc || 1; ctx.save(); ctx.translate(st.c[0] + (s.dx || 0), st.c[1] + (s.dy || 0)); ctx.scale(k, k); ctx.translate(-st.c[0], -st.c[1]); fn(k); ctx.restore(); };
  // drop shadow, then a thick outer outline, then fills with thin state borders
  ctx.save(); ctx.translate(9 / m.sc, 13 / m.sc); ctx.fillStyle = 'rgba(25,20,45,.25)';
  INDIA.states.forEach(st => place(st, look(st), () => { statePath(ctx, st); ctx.fill(); })); ctx.restore();
  INDIA.states.forEach(st => place(st, look(st), k => { statePath(ctx, st); ctx.lineWidth = 11 / m.sc / k; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); }));
  for (const grp of ['other', 'south', 'north']) for (const st of INDIA.states) if (st.g === grp) {
    const s = look(st);
    place(st, s, k => {
      statePath(ctx, st); ctx.fillStyle = s.fill || st.base; ctx.fill();
      if (s.glow) { ctx.save(); statePath(ctx, st); ctx.clip(); ctx.fillStyle = `rgba(255,255,255,${s.glow})`; ctx.fillRect(st.c[0] - 400, st.c[1] - 400, 800, 230); ctx.restore(); }
      if (s.puff > 0) { statePath(ctx, st); ctx.lineWidth = 7 / m.sc / k; ctx.strokeStyle = INK; ctx.stroke(); }
      statePath(ctx, st); ctx.lineWidth = 2.6 / m.sc / k; ctx.strokeStyle = INK; ctx.stroke();
    });
  }
  ctx.restore();
}
function mapFace(ctx, m, p, F, f, dy = 0) {
  const [x, y] = mapPt(m, p); ctx.save(); ctx.translate(x, y + dy); const k = F * m.sc; ctx.scale(k, k);
  drawFace(ctx, 0, 0, .19, f, {}, undefined); ctx.restore();
}
// little population heads on a state
function crowd(ctx, m, st, n, p, t, seed) {
  if (p <= 0) return; const R = rng(seed + hashStr(st.n) % 997); const rad = Math.sqrt(st.a) * .28;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * rad, k = backOut(clamp(p * 1.6 - i / n * .6));
    if (k <= 0) continue;
    const [x, y] = mapPt(m, [st.c[0] + Math.cos(a) * d, st.c[1] + Math.sin(a) * d * .8]);
    const bob = Math.abs(Math.sin(t * 7 + i * 1.7)) * 4;
    ctx.save(); ctx.translate(x, y - bob); ctx.scale(k, k);
    rrect(ctx, -8, -4, 16, 14, 6); fillStroke(ctx, VESTS[i % VESTS.length], 2.4);
    circle(ctx, 0, -10, 8); fillStroke(ctx, HEAD, 2.4); ctx.restore();
  }
}

// ---- calculator character: x,y = feet, s = 1 is about 300 x 500 ----
function drawCalc(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx || 1), s * (o.sy || 1));
  ellipse(ctx, 0, 0, 170, 26); ctx.fillStyle = 'rgba(30,20,40,.22)'; ctx.fill();
  // legs + feet
  for (const side of [-1, 1]) { line(ctx, side * 60, -60, side * 66, -12, 16); ellipse(ctx, side * 80, -10, 30, 14); ctx.fillStyle = INK; ctx.fill(); }
  // arms
  const arms = o.arms || { L: [-150, -230, -205, -150], R: [150, -230, 205, -150] };
  for (const k of ['L', 'R']) { const a = arms[k]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + a[2]) / 2 + (k === 'L' ? -20 : 20), (a[1] + a[3]) / 2, a[2], a[3]); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); circle(ctx, a[2], a[3], 18); fillStroke(ctx, HEAD, 6); }
  // body
  const body = () => rrect(ctx, -150, -520, 300, 470, 46);
  body(); fillStroke(ctx, '#5b74e0', 9);
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(20,10,60,.2)'; ctx.fillRect(70, -540, 120, 520); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-140, -510, 26, 440); ctx.restore();
  // screen
  rrect(ctx, -118, -345, 236, 100, 16); fillStroke(ctx, o.screenCol || '#c9e8a2', 7);
  const st = o.screen == null ? '0' : String(o.screen);
  const fs = Math.min(74, 200 / Math.max(2.6, st.length * .6));
  text(ctx, st, 96, -293, fs, '#2c3a22', INK, 0, 'Poppins', 700, 'right');
  // buttons
  const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
  keys.forEach((kk, i) => {
    const c = i % 4, r = Math.floor(i / 4); const bx = -118 + c * 62, by = -228 + r * 42;
    const press = o.press === i ? 4 : 0; const col = c === 3 ? '#ff8a3d' : kk === '=' ? '#ffd23a' : '#f6f1e8';
    rrect(ctx, bx, by + press, 52, 32, 9); fillStroke(ctx, col, 5);
    text(ctx, kk, bx + 26, by + 17 + press, 22, INK, INK, 0, 'Poppins', 700);
  });
  // face on the top bezel
  ctx.save(); ctx.translate(0, -440); ctx.scale(560, 560); drawFace(ctx, 0, 0, .19, o.face || {}, { t }, undefined); ctx.restore();
  // sweat
  const sw = o.sweat || 0;
  if (sw > 0) {
    for (let i = 0; i < 4; i++) {
      const ph = (t * (1.1 + i * .23) + i * .37) % 1; const side = i % 2 ? 1 : -1;
      const sx = side * (128 + (i > 1 ? 26 : 0)), sy = -470 + ph * 170;
      if (i < Math.ceil(sw * 4)) sweat(ctx, sx + side * ph * 30, sy, 22 + 10 * sw, 1 - ph * .7);
    }
    sweat(ctx, -100, -470, 26 * sw, sw);
  }
  ctx.restore();
}

// ---- ice block over the map, 0..1 ----
function iceOver(ctx, m, p, t) {
  if (p <= 0) return;
  const [x0, y0] = mapPt(m, [INDIA.bbox[0], INDIA.bbox[1]]), [x1, y1] = mapPt(m, [INDIA.bbox[2], INDIA.bbox[3]]);
  const pad = 40, X = x0 - pad, Y = y0 - pad, Wd = x1 - x0 + pad * 2, Hd = y1 - y0 + pad * 2;
  const top = Y + Hd * (1 - easeOut(clamp(p)));
  ctx.save(); ctx.beginPath(); ctx.rect(X - 20, top, Wd + 40, Hd + 40); ctx.clip();
  rrect(ctx, X, Y, Wd, Hd, 40); ctx.fillStyle = 'rgba(200,240,255,.55)'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#2f6f99'; ctx.stroke();
  ctx.save(); rrect(ctx, X, Y, Wd, Hd, 40); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  for (let i = 0; i < 3; i++) { const sx = X + 80 + i * 230; ctx.beginPath(); ctx.moveTo(sx, Y + Hd); ctx.lineTo(sx + 300, Y); ctx.lineTo(sx + 300 + 40 + i * 15, Y); ctx.lineTo(sx + 40 + i * 15, Y + Hd); ctx.fill(); }
  // cracks
  ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineCap = 'round';
  [[.2, .3], [.75, .6], [.4, .85]].forEach(([u, v], j) => { const R = rng(40 + j); let cx = X + Wd * u, cy = Y + Hd * v; ctx.beginPath(); ctx.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (R() - .5) * 120; cy += (R() - .3) * 70; ctx.lineTo(cx, cy); } ctx.stroke(); });
  ctx.restore();
  // icicles along the bottom
  for (let i = 0; i < 9; i++) { const ix = X + 60 + i * (Wd - 120) / 8, L = 40 + (i * 37 % 50); ctx.beginPath(); ctx.moveTo(ix - 18, Y + Hd - 4); ctx.lineTo(ix, Y + Hd + L); ctx.lineTo(ix + 18, Y + Hd - 4); ctx.closePath(); fillStroke(ctx, '#d8f4ff', 5, '#2f6f99'); }
  ctx.restore();
  // frost sparkles
  for (let i = 0; i < 7; i++) { const R = rng(90 + i); const a = (Math.sin(t * 3 + i * 2) * .5 + .5) * p; sparkle(ctx, X + R() * Wd, Math.max(top, Y + R() * Hd), 16 + R() * 14, a); }
}
function timerPill(ctx, x, y, s, year, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(a);
  rrect(ctx, -200, -64, 400, 128, 64); fillStroke(ctx, '#ffffff', 8);
  circle(ctx, -120, 0, 40); fillStroke(ctx, '#ffd23a', 7); line(ctx, -120, 0, -120, -24, 7); line(ctx, -120, 0, -102, 10, 7);
  text(ctx, String(year), 50, 4, 84, INK, INK, 0, 'Poppins', 700);
  ctx.restore();
}
function bubble(ctx, x, y, w, h, tx, ty, str, size = 46, fill = '#fff') {
  const bx = x + (tx - x) * .3;
  const tail = () => { ctx.beginPath(); ctx.moveTo(bx - 28, y + h / 2 - 10); ctx.lineTo(tx, ty); ctx.lineTo(bx + 28, y + h / 2 - 10); ctx.closePath(); };
  tail(); fillStroke(ctx, fill, 7);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 34); fillStroke(ctx, fill, 7);
  tail(); ctx.fillStyle = fill; ctx.fill();
  text(ctx, str, x, y + 2, size, INK, INK, 0, 'Poppins', 700);
}
function sign(ctx, x, y, w, h, str, size, rot = 0, fill = '#fff8e6') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  line(ctx, 0, h / 2, 0, h / 2 + 120, 14, '#8a5226');
  rrect(ctx, -w / 2, -h / 2, w, h, 16); fillStroke(ctx, fill, 7);
  const lines = str.split('\n'); lines.forEach((L, i) => text(ctx, L, 0, (i - (lines.length - 1) / 2) * size * 1.1, size, INK, INK, 0, 'Poppins', 700));
  ctx.restore();
}
