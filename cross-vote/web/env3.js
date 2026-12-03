// ---------- cross-vote reel props: field, two-logo jersey, ballot box, scoreboard, whistle, book, gavel, scale ----------
const PURP = '#7a4bc4', GRN = '#2fb36b', AYE = '#3fbf5f', NOE = '#e0453a';
const TEAM_P = { cols: [PURP, PURP], hat: 'none', belt: false };
const TEAM_G = { cols: [GRN, GRN], hat: 'none', belt: false };
const REF = { cols: ['#222026', '#f6f1e8'], hat: 'none', belt: false };
const GREY = { cols: ['#9aa0ab', '#9aa0ab'], hat: 'none', belt: false };

function fieldBG(ctx, cam, t) {
  applyCam(ctx, cam, .1); drawSky(ctx, '#3ea6ee', '#c9ecfb', -300, 900);
  applyCam(ctx, cam, .15); drawCloud(ctx, 200 + t * 8, 260, 110, 1); drawCloud(ctx, 820 + t * 5, 180, 80, 2);
  applyCam(ctx, cam, .4);
  // stands
  rrect(ctx, -900, 560, 2900, 220, 0); fillStroke(ctx, '#d9d2c3', 7);
  for (let r = 0; r < 3; r++) for (let i = -20; i < 50; i++) { circle(ctx, i * 46 + (r % 2) * 23, 600 + r * 55, 15); fillStroke(ctx, ['#f2b52a', '#e0392f', '#2f63c9', '#f6f1e8'][(i + r) % 4], 3); }
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 780, 0, 2300); g.addColorStop(0, '#7bc96a'); g.addColorStop(1, '#3f9a4c');
  ctx.fillStyle = g; ctx.fillRect(-2200, 780, 5500, 3200);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let i = -10; i < 20; i++) if (i % 2) ctx.fillRect(i * 160, 780, 160, 2000);
  line(ctx, -2200, 780, 3300, 780, 7);
  line(ctx, -2200, 1000, 3300, 1000, 6, 'rgba(255,255,255,.8)');
}
function studioBG(ctx, t, c1, c2) { raysBG(ctx, t, c1, c2, 540, 820); }

// ---- logos (made up: star for purple team, crescent for green team) ----
function logoStar(ctx, x, y, r, col = PURP) { circle(ctx, x, y, r); fillStroke(ctx, '#fff', r * .16); star5(ctx, x, y + r * .05, r * .62, 0, col); }
function logoMoon(ctx, x, y, r, col = GRN) {
  circle(ctx, x, y, r); fillStroke(ctx, '#fff', r * .16);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * .62, 0, TAU); ctx.arc(x + r * .3, y - r * .18, r * .5, 0, TAU, true); ctx.fillStyle = col; ctx.fill('evenodd'); ctx.restore();
}
function stitches(ctx, x0, y0, x1, y1, n, w) {
  ctx.save(); ctx.lineWidth = w; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k); ctx.beginPath(); ctx.moveTo(x - w * 2.2, y - w * 1.2); ctx.lineTo(x + w * 2.2, y + w * 1.2); ctx.stroke(); }
  ctx.restore();
}
// logos on a drawStick figure's chest; kind: 'P', 'G' or 'PG' (both stitched together)
function chestLogo(ctx, o, kind) {
  const s = o.s, f = o.flip || 1, bob = o.bob || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * f, s * (o.squash || 1)); ctx.rotate(o.lean || 0); ctx.translate(0, bob);
  if (kind === 'PG') {
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, -.62, .125, .35, [0, .1, .12, 0]); ctx.fillStyle = GRN; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.roundRect(-.125, -.62, .25, .35, [.1, .1, .12, .12]); ctx.lineWidth = .017; ctx.strokeStyle = INK; ctx.stroke();
    stitches(ctx, 0, -.6, 0, -.29, 7, .006);
    logoStar(ctx, -.06, -.5, .042); logoMoon(ctx, .06, -.5, .042);
  } else if (kind === 'P') logoStar(ctx, .045, -.5, .042);
  else logoMoon(ctx, .045, -.5, .042);
  ctx.restore();
}
// standalone jersey (end card, balance scale); split = two halves stitched
function drawJersey(ctx, x, y, s, rot = 0, split = true, spinX = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * spinX, s);
  const shape = () => { ctx.beginPath(); ctx.moveTo(-60, -150); ctx.quadraticCurveTo(0, -120, 60, -150); ctx.lineTo(150, -100); ctx.lineTo(120, -20); ctx.lineTo(85, -40); ctx.lineTo(85, 150); ctx.lineTo(-85, 150); ctx.lineTo(-85, -40); ctx.lineTo(-120, -20); ctx.lineTo(-150, -100); ctx.closePath(); };
  shape(); ctx.fillStyle = PURP; ctx.fill();
  if (split) { ctx.save(); shape(); ctx.clip(); ctx.fillStyle = GRN; ctx.fillRect(0, -200, 200, 400); ctx.restore(); }
  ctx.save(); shape(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,50,.18)'; ctx.fillRect(40, -200, 200, 400); ctx.restore();
  shape(); fillStroke(ctx, null, 8);
  ctx.beginPath(); ctx.moveTo(-60, -150); ctx.quadraticCurveTo(0, -95, 60, -150); fillStroke(ctx, '#f6f1e8', 7);
  if (split) { stitches(ctx, 0, -128, 0, 146, 10, 4.5); logoStar(ctx, -42, -50, 30); logoMoon(ctx, 42, -50, 30); }
  else logoStar(ctx, 0, -50, 32);
  text(ctx, '10', 0, 55, 70, '#fff', INK, 9); text(ctx, '10', 0, 55, 70, '#fff', INK, 0);
  ctx.restore();
}
function voteCard(ctx, x, y, s, col, label, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -55, -75, 110, 150, 12); fillStroke(ctx, col, 6);
  text(ctx, label, 0, 0, 40, '#fff', INK, 8); text(ctx, label, 0, 0, 40, '#fff', INK, 0);
  ctx.restore();
}
function ballotBox(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 230, 30); ctx.fillStyle = 'rgba(30,20,40,.25)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-200, -300); ctx.lineTo(200, -300); ctx.lineTo(200, 0); ctx.closePath(); fillStroke(ctx, '#e8edf3', 8);
  ctx.beginPath(); ctx.moveTo(-200, -300); ctx.lineTo(-150, -360); ctx.lineTo(250, -360); ctx.lineTo(200, -300); ctx.closePath(); fillStroke(ctx, '#ffffff', 8);
  ctx.beginPath(); ctx.moveTo(200, 0); ctx.lineTo(250, -60); ctx.lineTo(250, -360); ctx.lineTo(200, -300); ctx.closePath(); fillStroke(ctx, '#c5ceda', 8);
  rrect(ctx, -60, -340, 140, 18, 8); fillStroke(ctx, '#3a3340', 5);
  rrect(ctx, -150, -210, 300, 90, 14); fillStroke(ctx, '#2f63c9', 6);
  text(ctx, 'VOTE', 0, -163, 64, '#fff', INK, 0);
  ctx.restore();
}
function stamp(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -26, -190, 52, 120, 14); fillStroke(ctx, '#8a5226', 6);
  circle(ctx, 0, -205, 44); fillStroke(ctx, '#a0602e', 6);
  rrect(ctx, -100, -80, 200, 70, 12); fillStroke(ctx, '#3a3340', 6);
  ctx.restore();
}
function stampMark(ctx, x, y, s, rot, txt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -330, -70, 660, 140, 18); ctx.lineWidth = 12; ctx.strokeStyle = '#d23a32'; ctx.stroke();
  text(ctx, txt, 0, 4, 72, '#d23a32', INK, 0);
  ctx.restore();
}
function scoreboard(ctx, x, y, ayes, noes, glow) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -440, -230, 880, 460, 40); fillStroke(ctx, '#2b2734', 10);
  rrect(ctx, -410, -200, 400, 400, 26); fillStroke(ctx, '#1d1a24', 6);
  rrect(ctx, 10, -200, 400, 400, 26); fillStroke(ctx, '#1d1a24', 6);
  text(ctx, 'AYES', -210, -130, 62, AYE); text(ctx, 'NOES', 210, -130, 62, NOE);
  ctx.save(); if (glow) { ctx.shadowColor = AYE; ctx.shadowBlur = 40 * glow; }
  text(ctx, String(ayes), -210, 40, 170, '#eaffef'); ctx.restore();
  text(ctx, String(noes), 210, 40, 170, '#ffeaea');
  ctx.restore();
}
function heart(ctx, x, y, r, col = '#ff5a7a') {
  ctx.beginPath(); ctx.moveTo(x, y + r * .9);
  ctx.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .7, y - r * 1.3, x, y - r * .45);
  ctx.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r * .9); ctx.closePath();
  fillStroke(ctx, col, r * .12);
  ellipse(ctx, x - r * .55, y - r * .45, r * .2, r * .12, -.6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
}
function whistle(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -10, -18, 60, 26, 8); fillStroke(ctx, '#d0d6de', 5); circle(ctx, -14, 4, 22); fillStroke(ctx, '#e2e7ee', 5); circle(ctx, -14, 4, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
function arrowCard(ctx, x, y, s, txt, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-190, -55); ctx.lineTo(110, -55); ctx.lineTo(110, -100); ctx.lineTo(220, 0); ctx.lineTo(110, 100); ctx.lineTo(110, 55); ctx.lineTo(-190, 55); ctx.closePath(); fillStroke(ctx, '#ffd23a', 8);
  text(ctx, txt, -30, 3, 54, INK); ctx.restore();
}
function chair(ctx, x, y, s, col = SEAT) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -70, 0, -70, -150, 12); line(ctx, 70, 0, 70, -150, 12);
  rrect(ctx, -95, -330, 190, 200, 30); fillStroke(ctx, col, 8);
  rrect(ctx, -105, -170, 210, 50, 16); fillStroke(ctx, dark(col), 8);
  ctx.restore();
}
function lawBook(ctx, x, y, s, rot, txt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -200, -130, 400, 260, 18); fillStroke(ctx, '#b0302a', 9);
  rrect(ctx, -200, 105, 400, 30, 8); fillStroke(ctx, '#f6f1e8', 7);
  rrect(ctx, -150, -90, 300, 150, 12); fillStroke(ctx, '#e8c04a', 6);
  const L = txt.split('\n'); L.forEach((l, i) => text(ctx, l, 0, -15 + (i - (L.length - 1) / 2) * 46, 34, INK));
  ctx.restore();
}
function gavel(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -14, 0, 28, 260, 12); fillStroke(ctx, '#a0602e', 6);
  rrect(ctx, -110, -60, 220, 90, 26); fillStroke(ctx, '#8a5226', 7);
  rrect(ctx, -80, -60, 22, 90, 6); fillStroke(ctx, '#e8c04a', 4); rrect(ctx, 58, -60, 22, 90, 6); fillStroke(ctx, '#e8c04a', 4);
  ctx.restore();
}
function scroll(ctx, x, y, s, open, lines) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const h = 40 + 380 * open;
  rrect(ctx, -170, -20, 340, h, 8); fillStroke(ctx, '#fff4d6', 7);
  lines.forEach((l, i) => { if ((i + 1) * 70 < h - 30) text(ctx, l, 0, 50 + i * 70, i === 0 ? 50 : 34, INK, INK, 0, 'Poppins', 700); });
  for (const yy of [-20, h - 20]) { rrect(ctx, -195, yy - 22, 390, 44, 22); fillStroke(ctx, '#e8d7a8', 7); }
  ctx.restore();
}
// balance scale; tilt > 0 means the right pan is lower
function balance(ctx, x, y, s, tilt, leftFn, rightFn) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -110, 380, 220, 40, 16); fillStroke(ctx, '#8a5226', 7);
  rrect(ctx, -18, -40, 36, 430, 12); fillStroke(ctx, '#c98545', 7);
  ctx.save(); ctx.rotate(tilt);
  rrect(ctx, -360, -60, 720, 30, 14); fillStroke(ctx, '#e8c04a', 7);
  ctx.restore();
  circle(ctx, 0, -45, 34); fillStroke(ctx, '#e8c04a', 7);
  for (const side of [-1, 1]) {
    const px = side * 340 * Math.cos(tilt), py = -45 + side * 340 * Math.sin(tilt);
    line(ctx, px, py, px - 110, py + 230, 5); line(ctx, px, py, px + 110, py + 230, 5);
    ctx.beginPath(); ctx.moveTo(px - 150, py + 230); ctx.quadraticCurveTo(px, py + 300, px + 150, py + 230); ctx.closePath(); fillStroke(ctx, '#e8c04a', 7);
    ctx.save(); ctx.translate(px, py + 230); (side < 0 ? leftFn : rightFn)(ctx); ctx.restore();
  }
  ctx.restore();
}
function dustFight(ctx, x, y, r, t) {
  const R = rng(5);
  for (let i = 0; i < 6; i++) { const a = t * 6 + i * TAU / 6, d = r * .75; const lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * .7; line(ctx, x + Math.cos(a) * d * .4, y + Math.sin(a) * d * .3, lx, ly, 16); circle(ctx, lx, ly, 16); ctx.fillStyle = i % 2 ? INK : HEAD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  puff(ctx, x, y, r, t, '#f3efe6', Math.floor(t * 8) % 5 + 1, 1);
  for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.6; star5(ctx, x + Math.cos(a) * r * 1.1, y - r * .6 + Math.sin(a * 1.3) * 40, 26, a, '#ffe14d'); }
}
