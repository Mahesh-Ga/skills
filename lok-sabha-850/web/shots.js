// ---------- Lok Sabha 850: shot list (times in voiceover seconds, read from WORDS) ----------
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const C = (base, extra) => Object.assign({}, base, extra);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });
const END = WORDS[WORDS.length - 1].e + 2.1;
const B = [0, LS(1) - .1, LS(2) - .1, WD(2, 'aur') - .12, LS(3) - .1, LS(4) - .1, LS(5) - .1, LS(6) - .1, LS(7) - .1, WD(7, 'abhi') - .12, END];
const MAPM = { x: 470, y: 760, sc: .8 };
const stateLook = (st, northP, southP) => {
  if (st.g === 'north') return { sc: 1 + .13 * northP, fill: mix(st.base, NORTH_C, Math.min(1, northP * 1.5 + .0)), puff: northP, glow: .25 * northP };
  if (st.g === 'south') return { sc: 1 - .05 * southP, fill: mix(st.base, SOUTH_C, Math.min(1, southP * 1.5)) };
  return null;
};
const SHOTS = [];

// A: hook. The whole chamber is buzzing, then on "bahut badi" it inflates like a balloon
SHOTS.push({ start: B[0], end: B[1], tr: 'whip', draw(ctx, lt, t) {
  const tb = WD(0, 'bahut'), tbadi = WD(0, 'badi');
  const hh = handheld(t, 4); const boom = clamp((t - tbadi) / .5);
  const sk = t > tbadi ? shake(t, 16 * (1 - boom), 3, 1) : [0, 0];
  const cam = { x: 540 + hh[0] + sk[0], y: 930 + hh[1] + sk[1], z: 1.02 + lt * .04, r: Math.sin(t * .6) * .006 };
  chamberBG(ctx, cam);
  applyCam(ctx, cam, 1);
  const k = kf(t, [[tb, 1], [tb + .45, .9], [tbadi + .05, .9], [tbadi + .6, 1.32, elastic]]);
  if (boom > 0 && boom < 1) { ctx.save(); ctx.globalAlpha = 1 - boom; burst(ctx, 540, 860, 420 + boom * 500, 14, '#ffe14d', 3); ctx.restore(); }
  drawHorseshoe(ctx, 540, 980, k, { n: 543, mp: () => 1, bob: i => -Math.abs(Math.sin(t * (9 + i % 5) + i)) * (t < tbadi ? 5 : 2) });
  // a few shouting speech puffs before the boom
  if (t < tbadi) [[300, 640, 0], [770, 610, 1], [540, 520, 2]].forEach(([x, y, j]) => { const a = (Math.sin(t * 5 + j * 2) > .2) ? 1 : 0; if (a) { ctx.save(); ctx.translate(x, y); ctx.scale(.7, .7); bubble(ctx, 0, 0, 150, 90, 20, 80, ['!!', '?!', '...'][j], 50); ctx.restore(); } });
  // Speaker gets blown back
  drawStick(ctx, MP('#3b4a7a', { x: 540 + (boom > 0 ? -boom * 0 : 0), y: 1012, s: 130 * k, face: { eyes: t > tbadi ? 'wide' : 'normal', mouth: t > tbadi ? 'o' : 'flat', browUp: t > tbadi ? 1 : 0 }, arms: t > tbadi ? POSE.handsUp.arms : { L: [.3, -.1], R: [.3, -.1] }, shadow: false }));
} });

// B: the counter rolls 543 -> 850 while new rows pop in and the camera pulls out
SHOTS.push({ start: B[1], end: B[2], tr: 'whip', draw(ctx, lt, t) {
  const t0 = W_(1, 0).s + .35, t1 = WD(1, '850');
  const Nf = kf(t, [[t0, 543], [t1 + .15, 850]]);
  const hh = handheld(t, 3);
  const zc = kf(t, [[B[1], 1.12], [t0, 1.08], [t1 + .3, .9]]);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: zc, r: 0 };
  chamberBG(ctx, cam); applyCam(ctx, cam, 1);
  drawHorseshoe(ctx, 540, 1000, 1, { n: 850, pop: i => i < 543 ? 1 : backOut(clamp((Nf - i) / 18)), mp: i => i < 543 ? 1 : 0, col: i => i < 543 ? SEAT : '#3fc06e' });
  const tw = Math.sin(t * 2.2) * .7;
  drawStick(ctx, MP('#3b4a7a', { x: 540, y: 1012, s: 130, face: { eyes: 'wide', look: [tw, -.4], mouth: t > t1 ? 'o' : 'flat', browUp: 1 }, shadow: false, arms: t > t1 ? POSE.handsUp.arms : POSE.idle.arms }));
  // the number, in screen space
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const N = Math.round(Nf), hit = clamp((t - t1) / .35);
  const pop = t > t1 ? 1 + .25 * (1 - backOut(hit)) * -1 + .25 : 1;
  if (t > t1 && hit < 1) { ctx.save(); ctx.globalAlpha = 1 - hit; burst(ctx, 540, 330, 260 + hit * 160, 13, '#ffe14d', 9); ctx.restore(); }
  ctx.save(); ctx.translate(540, 330); ctx.scale(pop, pop);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  text(ctx, String(N), 0, 0, 200, N >= 850 ? '#ffd23a' : '#ffffff', INK, 22);
  ctx.shadowColor = 'transparent'; text(ctx, String(N), 0, 0, 200, N >= 850 ? '#ffd23a' : '#ffffff', INK, 0);
  text(ctx, 'seats', 0, 130, 64, '#ffffff', INK, 12); text(ctx, 'seats', 0, 130, 64, '#ffffff', INK, 0);
  ctx.restore();
} });

// C: "zyada seats, zyada MPs": benches stretch, MPs run in and plop down
const BENCH_ROWS = [{ y: 760, s: 230, n: 4 }, { y: 960, s: 275, n: 4 }, { y: 1170, s: 320, n: 3 }];
SHOTS.push({ start: B[2], end: B[3], tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 930 + hh[1], z: 1.05 + lt * .03, r: 0 };
  chamberBG(ctx, cam); applyCam(ctx, cam, 1);
  const grow = backOut(clamp(lt / .55)); const tMP = WD(2, 'zyada') ? W_(2, 2).s : B[2] + .6;
  BENCH_ROWS.forEach((row, r) => {
    const span = 980 * grow, bx0 = 540 - span / 2;
    // backrest
    rrect(ctx, bx0, row.y - row.s * .62, span, row.s * .26, 18); fillStroke(ctx, SEAT, 7);
    for (let j = 0; j < row.n; j++) {
      const k = r * 4 + j; const tin = tMP - .25 + k * .1 + r * .05;
      const p = clamp((t - tin) / .55); if (p <= 0) continue;
      const side = (k % 2) ? 1 : -1; const tx = 540 + (j - (row.n - 1) / 2) * (900 / row.n);
      const x = lerp(tx + side * 900, tx, easeOut(p)); const land = p >= 1;
      const hop = land ? Math.abs(Math.sin(clamp((t - tin - .55) / .3) * Math.PI)) * 18 * (1 - clamp((t - tin - .55) / .3)) : Math.abs(Math.sin((t - tin) * 18)) * 14;
      const fem = k % 3 === 0 && false;
      drawStick(ctx, MP(VESTS[(k * 2 + 1) % VESTS.length], { x, y: row.y - hop, s: row.s, flip: land ? 1 : -side, shadow: false,
        legs: land ? POSE.idle.legs : walkLegs(t, 16), arms: land ? (k % 3 === 1 ? POSE.handsUp.arms : POSE.idle.arms) : walkArms(t, 16),
        face: { eyes: land ? (k % 2 ? 'happy' : 'normal') : 'normal', mouth: land ? 'grin' : 'o', look: [land ? 0 : -side * .6, 0] } }));
    }
    // seat front panel hides the legs
    rrect(ctx, bx0 - 10, row.y - row.s * .34, span + 20, row.s * .4, 16); fillStroke(ctx, dark(SEAT), 7);
    ctx.save(); rrect(ctx, bx0 - 10, row.y - row.s * .34, span + 20, row.s * .4, 16); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx0, row.y - row.s * .34, span, row.s * .08); ctx.restore();
  });
} });

// D: "aur 33% seats women ke liye": a third of the seats turn pink, a badge pops, a woman MP waves
SHOTS.push({ start: B[3], end: B[4], tr: 'whip', draw(ctx, lt, t) {
  const t33 = WD(2, '33%');
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1 + lt * .04, r: 0 };
  chamberBG(ctx, cam); applyCam(ctx, cam, 1);
  const sweepP = clamp((t - t33) / .9);
  drawHorseshoe(ctx, 540, 820, .78, { n: 850, mp: () => 1, col: i => (i % 3 === 0 && (HS[i].a - (Math.PI - .32)) / (Math.PI + .64) < sweepP * 1.05) ? PINK : SEAT,
    bob: i => i % 3 === 0 && sweepP > 0 ? -Math.abs(Math.sin(t * 10 + i)) * 4 : 0 });
  // woman MP in the foreground
  const wv = Math.sin(t * 9) * .35;
  const x = 860, y = 1560, s = 760, inP = easeOut(clamp(lt / .4));
  ctx.save(); ctx.translate(0, (1 - inP) * 500);
  hairBack(ctx, x, y, s);
  drawStick(ctx, { x, y, s, cols: [PINK, '#f6c445'], hat: 'none', belt: false, shadow: false,
    arms: { L: [.3, -.1], R: t > t33 ? [2.6 + wv * .3, .5 + wv] : [.4, -.2] }, face: { eyes: t > t33 ? 'happy' : 'normal', mouth: 'grin', blush: true }, blush: true });
  hairFront(ctx, x, y, s);
  ctx.restore();
  // badge
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const bp = backOut(clamp((t - t33) / .35));
  if (bp > 0) {
    ctx.save(); ctx.translate(330, 330); ctx.scale(bp, bp); ctx.rotate(-.08);
    burst(ctx, 0, 0, 175, 12, PINK, 4, .78);
    text(ctx, '33%', 0, -8, 108, '#fff', INK, 16); text(ctx, '33%', 0, -8, 108, '#fff', INK, 0);
    text(ctx, 'women', 0, 72, 44, '#fff', INK, 10); text(ctx, 'women', 0, 72, 44, '#fff', INK, 0);
    ctx.restore();
    for (let i = 0; i < 5; i++) sparkle(ctx, 330 + Math.cos(i * 1.3) * 230, 330 + Math.sin(i * 1.3) * 190, 26, clamp(Math.sin(t * 6 + i * 2)) * bp);
  }
} });

// E: the catch. Whip to the cartoon map, a calculator drops in: "seats baatenge kaise?"
SHOTS.push({ start: B[4], end: B[5], tr: 'cut', draw(ctx, lt, t) {
  const tland = WD(3, 'catch'), tq = WD(3, 'kaise');
  raysBG(ctx, t);
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .025, r: 0 };
  applyCam(ctx, cam, 1);
  drawIndia(ctx, MAPM);
  const fall = clamp((t - (tland - .5)) / .5);
  const cy = fall < 1 ? lerp(-600, 1240, easeIn(fall)) : 1240;
  const sq = t > tland ? 1 - .22 * Math.exp(-(t - tland) * 9) * Math.cos((t - tland) * 30) : 1;
  if (t > tland && t < tland + .5) puff(ctx, 880, 1240, 90 * (1 + (t - tland) * 2), t, '#f3efe6', 4, 1 - (t - tland) * 2);
  const look = t > tq ? [-.8, -.3] : [0, 0];
  drawCalc(ctx, 890, cy, .56, { t, sy: sq, sx: 2 - sq, screen: t > tq ? '÷ ?' : '850', face: { eyes: t > tq ? 'normal' : (fall < 1 ? 'wide' : 'normal'), look, mouth: t > tq ? 'flat' : (fall < 1 ? 'o' : 'smile'), browOne: t > tq ? 1 : 0 },
    arms: t > tq ? { L: [-150, -230, -190, -330], R: [150, -230, 205, -150] } : undefined });
  if (t > tq) for (let i = 0; i < 3; i++) { const a = clamp((t - tq - i * .15) / .3); if (a > 0) text(ctx, '?', 760 + i * 70, 840 - i * 40 - a * 30, 80 + i * 10, '#fff', INK, 12); }
} });

// F: split by population: crowds pop up, the north puffs up and grins, the south shrinks and worries
SHOTS.push({ start: B[5], end: B[6], tr: 'whip', draw(ctx, lt, t) {
  const tp = WD(4, 'population'), tn = WD(4, 'northern'), tj = WD(4, 'jeet');
  raysBG(ctx, t);
  const hh = handheld(t, 3); const cam = { x: 520 + hh[0], y: 900 + hh[1], z: 1.04 + lt * .03, r: 0 };
  applyCam(ctx, cam, 1);
  const nP = backOut(clamp((t - tn) / .5)), sP = ease(clamp((t - tn - .2) / .6));
  drawIndia(ctx, MAPM, { state: st => stateLook(st, nP, sP) });
  const cp = clamp((t - tp) / .7);
  INDIA.states.forEach((st, i) => { if (st.a > 900) crowd(ctx, MAPM, st, st.g === 'north' ? 7 : st.g === 'south' ? 3 : 2, cp, t, i); });
  if (nP > .05) mapFace(ctx, MAPM, NC, 520 * nP, { eyes: t > tj ? 'happy' : 'normal', mouth: t > tj ? 'grin' : 'smile', blush: true }, 30);
  if (sP > .05) mapFace(ctx, MAPM, SC, 480 * sP, { eyes: 'wide', look: [0, -.6], mouth: 'frown', browAng: -.35 }, -40);
  if (t > tj) { const a = clamp((t - tj) / .4); for (let i = 0; i < 3; i++) { const [x, y] = mapPt(MAPM, [NC[0] - 160 + i * 170, NC[1] - 140]); ctx.save(); ctx.translate(x, y - a * 60 - i * 10); ctx.scale(backOut(a), backOut(a)); rrect(ctx, -70, -32, 140, 64, 30); fillStroke(ctx, '#ffffff', 6); text(ctx, '+seat', 0, 2, 34, '#2f9e5b'); ctx.restore(); } }
  drawCalc(ctx, 890, 1240, .56, { t, screen: t < tn ? String(Math.floor(140 + (t * 97 % 1) * 860)) + 'cr' : 'north +', press: Math.floor(t * 8) % 16, face: { eyes: 'normal', look: [-.9, -.2 + Math.sin(t * 4) * .2], mouth: 'flat' } });
} });

// G: both sides make their case
SHOTS.push({ start: B[6], end: B[7], tr: 'whip', draw(ctx, lt, t) {
  const tc = WD(5, 'control'), ts = WD(5, 'saza');
  raysBG(ctx, t, '#f7c873', '#fbd994');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .035, r: 0 };
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = .9; drawIndia(ctx, { x: 540, y: 620, sc: .72 }, { state: st => stateLook(st, .6, .6) }); ctx.restore();
  // south speaker: arms crossed, gets fired up on "saza"
  const angry = t > ts;
  const sk = angry ? shake(t, 5, 3) : [0, 0];
  drawStick(ctx, MP(SOUTH_C, { x: 300 + sk[0], y: 1240, s: 440, cols: [SOUTH_C, SOUTH_C], vest: null,
    arms: angry ? { L: [2.3, .5], R: [2.3, .5] } : { L: { ik: [.1, -.43], bend: -1 }, R: { ik: [-.1, -.45], bend: -1 } },
    face: { eyes: 'normal', look: [.3, 0], mouth: angry ? 'teeth' : 'flat', browAng: angry ? .45 : .2 } }));
  if (angry) { puff(ctx, 240, 760 - (t - ts) * 80, 40, t, '#ffffff', 8, clamp(1 - (t - ts))); puff(ctx, 370, 760 - (t - ts) * 90, 34, t, '#ffffff', 9, clamp(1 - (t - ts))); }
  const ba = backOut(clamp((t - LS(5) - .05) / .3));
  if (ba > 0) { ctx.save(); ctx.translate(320, 520); ctx.scale(ba, ba); bubble(ctx, 0, 0, 480, 130, -10, 150, angry ? 'saza kyun?!' : 'humne control kiya!', 42); ctx.restore(); }
  // north speaker holds a sign and shrugs
  const shrug = t > ts + .25 ? Math.sin(clamp((t - ts - .25) / .5) * Math.PI) : 0;
  drawStick(ctx, MP(NORTH_C, { x: 790, y: 1240, s: 440, flip: -1, cols: [NORTH_C, NORTH_C], vest: null, bob: -shrug * .02,
    arms: { L: [.7 + shrug * .2, 1.6 + shrug * .3], R: [1.6, -1.2] }, face: { eyes: 'normal', look: [.3, 0], mouth: shrug > .2 ? 'smirk' : 'smile', browUp: shrug } }));
  const sa = backOut(clamp((t - tc + .3) / .35));
  if (sa > 0) { ctx.save(); ctx.translate(845, 640); ctx.scale(sa, sa); sign(ctx, 0, 0, 330, 160, '1 insaan\n= 1 vote', 46, .06); ctx.restore(); }
} });

// H: "share freeze hai, 2051 tak": the map freezes in an ice block, a timer counts to 2051, the calculator starts sweating
SHOTS.push({ start: B[7], end: B[8], tr: 'cut', draw(ctx, lt, t) {
  const tf = WD(6, 'freeze'), ty = WD(6, '2051'), tt = WD(6, 'tak');
  raysBG(ctx, t, '#8fd0ef', '#b5e2f7');
  const hh = handheld(t, 3); const fz = t > tf ? shake(t, 6 * Math.exp(-(t - tf) * 4), 3) : [0, 0];
  const cam = { x: 520 + hh[0] + fz[0], y: 900 + hh[1] + fz[1], z: 1.03 + lt * .03, r: 0 };
  applyCam(ctx, cam, 1);
  const ice = clamp((t - tf + .1) / .5);
  drawIndia(ctx, MAPM, { state: st => ({ fill: mix(st.base, '#cdefff', ice * .55) }) });
  iceOver(ctx, MAPM, ice, t);
  const yr = Math.round(kf(t, [[ty - .1, 2026], [tt + .2, 2051]], x => x));
  const pa = backOut(clamp((t - ty + .35) / .35));
  timerPill(ctx, 470, 255, pa, yr, pa);
  const swt = clamp((t - tt) / .6);
  drawCalc(ctx, 900, 1240, .56, { t, screen: '2051', sweat: swt, face: { eyes: 'wide', look: [-.7, -.6], mouth: swt > .3 ? 'teeth' : 'flat', browAng: -.3 * swt } });
} });

// I: "uske baad? yeh hisaab": close on the calculator, sweating hard
SHOTS.push({ start: B[8], end: B[9], tr: 'cut', draw(ctx, lt, t) {
  raysBG(ctx, t, '#f2a65a', '#f7c07f', 540, 860);
  const sk = shake(t, 4 + lt * 3, 2.5);
  const cam = { x: 540 + sk[0], y: 900 + sk[1], z: 1 + lt * .06, r: 0 };
  applyCam(ctx, cam, 1);
  const dart = Math.sin(t * 7) > 0 ? .8 : -.8;
  drawCalc(ctx, 540, 1235, 1.3, { t, screen: Math.floor(t * 3) % 2 ? '2051 + ?' : '? ? ?', sweat: 1, face: { eyes: 'wide', look: [dart, -.2], mouth: 'teeth', browAng: -.4 },
    arms: { L: [-150, -230, -230, -300], R: [150, -230, 230, -300] } });
} });

// J: "abhi kisi ne nahi lagaya": ERROR, it blows up, then the end card
const BITS = (() => { const R = rng(77); return [...Array(16)].map((_, i) => ({ vx: (R() - .5) * 1700, vy: -600 - R() * 1100, rot: (R() - .5) * 14, k: ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'][i] })); })();
SHOTS.push({ start: B[9], end: B[10], tr: 'cut', draw(ctx, lt, t) {
  const te = WD(7, 'kisi'), tx = WD(7, 'lagaya') + .4;
  raysBG(ctx, t, '#f2a65a', '#f7c07f', 540, 860);
  const pre = t < tx;
  const sk = pre ? shake(t, 8 + (t - B[9]) * 9, 3) : shake(t, 30 * Math.exp(-(t - tx) * 5), 3);
  const cam = { x: 540 + sk[0], y: 900 + sk[1], z: 1.08 + lt * .02, r: 0 };
  applyCam(ctx, cam, 1);
  if (pre) {
    const err = t > te;
    drawCalc(ctx, 540, 1235, 1.3, { t, screen: err ? (Math.floor(t * 6) % 2 ? 'ERROR' : '') : '? ? ?', screenCol: err ? '#ff9a8a' : '#c9e8a2', sweat: 1,
      face: { eyes: err ? 'spiral' : 'wide', mouth: 'teeth', browAng: -.4 }, sx: 1 + Math.sin(t * 40) * .02 * (err ? 1 : 0), arms: { L: [-150, -230, -230, -320], R: [150, -230, 230, -320] } });
  } else {
    const e = t - tx;
    const fl = clamp(1 - e / .25); if (fl > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fl; ctx.fillStyle = '#fff8d0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (e < .6) { ctx.save(); ctx.globalAlpha = clamp(1 - e / .6); burst(ctx, 540, 900, 300 + e * 900, 14, '#ffd23a', 6); burst(ctx, 540, 900, 180 + e * 600, 11, '#ff8a3d', 7); ctx.restore(); }
    BITS.forEach((b, i) => { const x = 540 + b.vx * e, y = 900 + b.vy * e + 1500 * e * e; if (y > 2100) return; ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot * e); rrect(ctx, -40, -26, 80, 52, 12); fillStroke(ctx, i % 4 === 3 ? '#ff8a3d' : '#f6f1e8', 6); text(ctx, b.k, 0, 2, 34, INK); ctx.restore(); });
    puff(ctx, 540, 960, 260 + e * 60, t, '#e9e4da', 12, clamp(1.4 - e * .9));
    puff(ctx, 420, 1080, 170, t, '#f3efe6', 13, clamp(1.2 - e * .9));
    // end card
    const ca = backOut(clamp((e - .55) / .4));
    if (ca > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.save(); ctx.translate(540, 640); ctx.scale(ca, ca); ctx.rotate(-.04);
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      text(ctx, 'fair', 0, -95, 150, '#ffffff', INK, 20); text(ctx, 'ya unfair?', 0, 70, 120, '#ffd23a', INK, 18);
      ctx.shadowColor = 'transparent'; text(ctx, 'fair', 0, -95, 150, '#ffffff', INK, 0); text(ctx, 'ya unfair?', 0, 70, 120, '#ffd23a', INK, 0);
      ctx.restore();
      const ba = backOut(clamp((e - .9) / .4));
      if (ba > 0) {
        const by = 960 + Math.sin(t * 6) * 12;
        ctx.save(); ctx.translate(540, by); ctx.scale(ba, ba);
        rrect(ctx, -230, -55, 460, 110, 55); fillStroke(ctx, '#ffffff', 7); text(ctx, 'comment karo', 0, 2, 50, INK);
        ctx.beginPath(); ctx.moveTo(-34, 70); ctx.lineTo(34, 70); ctx.lineTo(34, 120); ctx.lineTo(70, 120); ctx.lineTo(0, 185); ctx.lineTo(-70, 120); ctx.lineTo(-34, 120); ctx.closePath(); fillStroke(ctx, '#ffd23a', 7);
        ctx.restore();
      }
    }
  }
} });
