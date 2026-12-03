// ---------- cross-vote reel: shot list (times read from WORDS) ----------
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const C = (base, extra) => Object.assign({}, base, extra);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });
const tip = (t, sp = 6) => ({ L: [.25 + Math.sin(t * sp) * .35, -.5 - Math.max(0, Math.sin(t * sp)) * .6], R: [.25 - Math.sin(t * sp) * .35, -.5 - Math.max(0, -Math.sin(t * sp)) * .6] });
const END = WORDS[WORDS.length - 1].e + 1.6;
const B = [0]; for (let i = 1; i < 15; i++) B.push(LS(i) - .1); B.push(END);
// two lines share one shot near the end
const SHOTS = [];
const fig = (base, o, logo) => (ctx) => { drawStick(ctx, C(base, o)); if (logo) chestLogo(ctx, C(base, o), logo); };
const pill = (ctx, x, y, str, col = '#fff', size = 44, a = 1) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + 60; rrect(ctx, -w / 2, -size * .8, w, size * 1.6, size * .8); fillStroke(ctx, col, 6); text(ctx, str, 0, 2, size, INK); ctx.restore(); };
const bigText = (ctx, str, x, y, size, col = '#fff', a = 1, rot = 0) => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(a, a); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; text(ctx, str, 0, 0, size, col, INK, size * .14); ctx.shadowColor = 'transparent'; text(ctx, str, 0, 0, size, col, INK, 0); ctx.restore(); };

// 0: hook. A purple team holds up purple cards; one teammate turns round, his jersey has both logos, and he raises a green card
SHOTS.push({ start: B[0], end: B[1], tr: 'whip', draw(ctx, lt, t) {
  const tt = WD(0, 'dusri'), tv = WD(0, 'vote');
  const hh = handheld(t, 4); const cam = { x: 540 + hh[0], y: 930 + hh[1], z: 1.02 + lt * .05, r: 0 };
  fieldBG(ctx, cam, t); applyCam(ctx, cam, 1);
  const turned = t > tt; const shock = t > tv + .1;
  [[190, 1180, 360], [890, 1180, 360]].forEach(([x, y, s], j) => {
    const o = { x, y, s, flip: j ? -1 : 1, arms: { L: [.3, -.1], R: [2.5, .3] }, face: { eyes: shock ? 'wide' : 'normal', look: [j ? -.8 : .8, 0], mouth: shock ? 'o' : 'smile', browUp: shock ? 1 : 0 } };
    drawStick(ctx, C(TEAM_P, o)); chestLogo(ctx, C(TEAM_P, o), 'P');
    voteCard(ctx, x + (j ? -1 : 1) * 105, y - .98 * s, .9, PURP, 'P', (j ? .15 : -.15));
  });
  const k = clamp((t - tt) / .3);
  const o = { x: 540, y: 1230, s: 430, flip: turned ? 1 : -1, squash: 1 - Math.sin(k * Math.PI) * .05, arms: t > tv ? { L: [.3, -.1], R: [2.6, .3] } : { L: [.3, -.1], R: [.3, -.1] },
    face: turned ? { eyes: 'normal', look: [.4, 0], mouth: 'grin', browOne: 1 } : { eyes: 'normal', mouth: 'smile', look: [-.8, 0] } };
  drawStick(ctx, C(TEAM_P, o)); chestLogo(ctx, C(TEAM_P, o), turned ? 'PG' : 'P');
  if (t > tv) { const p = backOut(clamp((t - tv) / .3)); voteCard(ctx, 540 + 120, 1230 - 1.02 * 430 - 40 * p, .95 * p, GRN, 'G', .12); }
  if (shock) for (let i = 0; i < 2; i++) text(ctx, '!', [210, 870][i], 640 - clamp((t - tv) / .3) * 20, 110, '#ffd23a', INK, 14);
} });

// 1: "Delimitation Bill": the stamp slams onto the ballot box
SHOTS.push({ start: B[1], end: B[2], tr: 'whip', draw(ctx, lt, t) {
  const ts = WD(1, 'bill');
  studioBG(ctx, t, '#f2a65a', '#f7c07f');
  const sk = t > ts ? shake(t, 14 * Math.exp(-(t - ts) * 6), 3) : [0, 0];
  const cam = { x: 540 + sk[0], y: 960 + sk[1], z: 1 + lt * .04, r: 0 }; applyCam(ctx, cam, 1);
  ballotBox(ctx, 520, 1180, 1.1);
  const fall = clamp((t - (ts - .35)) / .35);
  if (t < ts + .25) stamp(ctx, 560, lerp(-200, 760, easeIn(fall)), 1.2);
  else stamp(ctx, 560, lerp(760, 380, easeOut(clamp((t - ts - .25) / .4))), 1.2);
  if (t > ts) { const a = backOut(clamp((t - ts) / .2)); stampMark(ctx, 540, 640, .82 * a, -.06, 'DELIMITATION BILL'); if (t - ts < .4) { ctx.save(); ctx.globalAlpha = 1 - (t - ts) / .4; burst(ctx, 540, 640, 300, 12, '#ffe14d', 4); ctx.restore(); } }
} });

// 2: scoreboard 363 vs 166
SHOTS.push({ start: B[2], end: B[3], tr: 'whip', draw(ctx, lt, t) {
  const t3 = WD(2, '363'), t1 = WD(2, '166'), tp = WD(2, 'paas');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1 + lt * .03, r: 0 };
  chamberBG(ctx, cam); applyCam(ctx, cam, 1);
  const ay = Math.round(kf(t, [[t3 - .3, 0], [t3 + .6, 363]], easeOut)), no = Math.round(kf(t, [[t1 - .2, 0], [t1 + .6, 166]], easeOut));
  scoreboard(ctx, 540, 700, ay, no, t > tp ? clamp((t - tp) / .3) : 0);
  if (t > tp) { const a = backOut(clamp((t - tp) / .35)); ctx.save(); ctx.translate(540, 1030); ctx.scale(a, a); ctx.rotate(-.05); burst(ctx, 0, 0, 160, 12, AYE, 3, .75); text(ctx, 'PAAS', 0, 4, 64, '#fff', INK, 10); text(ctx, 'PAAS', 0, 4, 64, '#fff', INK, 0); ctx.restore(); }
} });

// 3: the horseshoe. Opposition seats are red; a handful flicker green with "?" tags
const OPP = HS.map((s, i) => i).filter(i => HS[i].x < -40);
const SUS = (() => { const R = rng(31); const pick = []; while (pick.length < 9) { const i = OPP[Math.floor(R() * OPP.length)]; if (!pick.includes(i) && HS[i].row > 3) pick.push(i); } return pick; })();
SHOTS.push({ start: B[3], end: B[4], tr: 'whip', draw(ctx, lt, t) {
  const tr = WD(3, 'reports'), t5 = WD(3, '5'), tk = WD(3, 'khilaaf');
  const hh = handheld(t, 3); const z = kf(t, [[B[3], 1.0], [t5, 1.0], [tk + .4, 1.35]]);
  const cam = { x: lerp(540, 380, clamp((t - t5) / 1.5)) + hh[0], y: 860 + hh[1], z, r: 0 };
  chamberBG(ctx, cam); applyCam(ctx, cam, 1);
  const flick = i => SUS.indexOf(i) >= 0 && t > t5 + SUS.indexOf(i) * .12 && (Math.sin(t * 14 + i) > -.3 || t > tk);
  drawHorseshoe(ctx, 540, 900, .9, { n: 543, mp: () => 1, col: i => flick(i) ? AYE : HS[i].x < -40 ? NOE : AYE, bob: i => flick(i) ? -Math.abs(Math.sin(t * 9 + i)) * 4 : 0 });
  SUS.forEach((i, j) => { if (t > t5 + j * .12) { const a = backOut(clamp((t - t5 - j * .12) / .25)); text(ctx, '?', 540 + HS[i].x * .9, 900 + HS[i].y * .9 - 46 - 6 * Math.sin(t * 5 + j), 46 * a, '#ffd23a', INK, 8); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  pill(ctx, 540, 300, 'reports ke mutabik', '#fff', 46, backOut(clamp((t - tr) / .3)));
  const ba = backOut(clamp((t - t5) / .3)); if (ba > 0) { ctx.save(); ctx.translate(800, 470); ctx.scale(ba, ba); ctx.rotate(.08); burst(ctx, 0, 0, 150, 12, '#ffd23a', 6, .78); text(ctx, '5 se 10', 0, 4, 52, INK); ctx.restore(); }
} });

// 4: "zameer se vote": an anonymous MP with a glowing heart
SHOTS.push({ start: B[4], end: B[5], tr: 'cut', draw(ctx, lt, t) {
  const tz = WD(4, 'zameer');
  studioBG(ctx, t, '#f7a7b8', '#fbc4cf');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .05, r: 0 }; applyCam(ctx, cam, 1);
  const o = { x: 540, y: 1250, s: 560, arms: { L: { ik: [.02, -.48], bend: -1 }, R: [.3, -.1] }, face: { eyes: t > tz ? 'happy' : 'normal', mouth: 'smile', blush: true }, blush: true };
  drawStick(ctx, C(GREY, o));
  const hp = t > tz ? 1 + .15 * Math.abs(Math.sin((t - tz) * 7)) : backOut(clamp(lt / .4));
  if (t > tz) { ctx.save(); ctx.globalAlpha = .4; circle(ctx, 540, 1250 - .47 * 560, 120 * hp); ctx.fillStyle = '#fff6a8'; ctx.fill(); ctx.restore(); }
  heart(ctx, 540, 1250 - .47 * 560, 52 * hp);
  const ba = backOut(clamp((t - LS(4) - .1) / .3)); if (ba > 0) { ctx.save(); ctx.translate(560, 470); ctx.scale(ba, ba); bubble(ctx, 0, 0, 440, 120, -20, 150, 'zameer se vote!', 46); ctx.restore(); }
  if (t > tz) for (let i = 0; i < 4; i++) sparkle(ctx, 540 + Math.cos(i * 1.6 + t) * 190, 960 + Math.sin(i * 1.6 + t) * 150, 26, clamp(Math.sin(t * 6 + i)));
} });

// 5: "saaf mana kar diya": another MP shakes his head and waves a "NO" slip
SHOTS.push({ start: B[5], end: B[6], tr: 'whip', draw(ctx, lt, t) {
  studioBG(ctx, t, '#9fb6f0', '#bccbf5');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.04 + lt * .04, r: 0 }; applyCam(ctx, cam, 1);
  const shk = Math.sin(t * 16) * .12;
  drawStick(ctx, C(GREY, { x: 540, y: 1250, s: 560, headTilt: shk, arms: { L: [.3, -.1], R: [2.4 + Math.sin(t * 10) * .2, .4] }, face: { eyes: 'squint', mouth: 'flat', browAng: .3 } }));
  voteCard(ctx, 540 + .27 * 560 + 20, 1250 - 1.0 * 560, 1.05, NOE, 'NO', Math.sin(t * 10) * .15);
  const ba = backOut(clamp((t - LS(5)) / .3)); if (ba > 0) { ctx.save(); ctx.translate(380, 470); ctx.scale(ba, ba); bubble(ctx, 0, 0, 400, 120, 120, 150, 'maine nahi kiya!', 44); ctx.restore(); }
} });

// 6: allies fight: dust cloud, "betrayal!"
SHOTS.push({ start: B[6], end: B[7], tr: 'whip', draw(ctx, lt, t) {
  const tb = WD(6, 'bhid'), tbe = WD(6, 'betrayal');
  studioBG(ctx, t, '#f2a65a', '#f7c07f');
  const sk = t > tb ? shake(t, 7, 3) : [0, 0]; const cam = { x: 540 + sk[0], y: 960 + sk[1], z: 1.02 + lt * .03, r: 0 }; applyCam(ctx, cam, 1);
  const k = clamp((t - LS(6)) / Math.max(.1, tb - LS(6)));
  if (t < tb) {
    drawStick(ctx, C(TEAM_P, { x: lerp(260, 430, easeIn(k)), y: 1230, s: 440, lean: .15 * k, arms: { L: [1.6, -.2], R: [1.6, -.2] }, legs: walkLegs(t, 14), face: { eyes: 'squint', mouth: 'teeth', browAng: .45 } }));
    const o2 = { x: lerp(820, 650, easeIn(k)), y: 1230, s: 440, flip: -1, lean: .15 * k, arms: { L: [1.6, -.2], R: [1.6, -.2] }, legs: walkLegs(t + .3, 14), face: { eyes: 'squint', mouth: 'teeth', browAng: .45 } };
    drawStick(ctx, C(TEAM_P, o2)); chestLogo(ctx, C(TEAM_P, o2), 'P');
  } else dustFight(ctx, 540, 1000, 260, t);
  const a1 = backOut(clamp((t - tbe) / .3)); if (a1 > 0) { ctx.save(); ctx.translate(320, 470); ctx.scale(a1, a1); bubble(ctx, 0, 0, 380, 120, 120, 170, 'betrayal!', 54, '#ffe0e0'); ctx.restore(); }
  const a2 = backOut(clamp((t - tbe - .45) / .3)); if (a2 > 0) { ctx.save(); ctx.translate(780, 600); ctx.scale(a2, a2); bubble(ctx, 0, 0, 360, 110, -80, 150, 'hisaab do!', 48); ctx.restore(); }
} });

// 7: the twist. Two players walk across in the open with a sign
SHOTS.push({ start: B[7], end: B[8], tr: 'cut', draw(ctx, lt, t) {
  const tw = WD(7, 'twist'), tn = WD(7, 'ncp'), tk = WD(7, 'khulkar');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 930 + hh[1], z: 1.02 + lt * .03, r: 0 };
  fieldBG(ctx, cam, t); applyCam(ctx, cam, 1);
  const wk = clamp((t - tn + .2) / 2.6);
  for (let j = 0; j < 2; j++) {
    const x = lerp(120, 560, ease(wk)) + j * 170, walking = wk > 0 && wk < 1;
    drawStick(ctx, C(GREY, { x, y: 1210 + j * 30, s: 360, arms: { L: [.3, -.1], R: j === 0 ? [2.3, .3] : [.3, -.1] }, legs: walking ? walkLegs(t + j, 9, .45) : POSE.idle.legs, face: { eyes: 'normal', mouth: 'smile', look: [.5, 0] } }));
  }
  const sx = lerp(120, 560, ease(wk)); if (wk > 0) sign(ctx, sx + 80, 1210 - 1.05 * 360 - 120, 340, 140, 'khulkar\nsupport', 46, Math.sin(t * 4) * .04);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ta = backOut(clamp((t - tw) / .35));
  bigText(ctx, 'TWIST', 540, 330, 150, '#ffd23a', ta, -.06);
  pill(ctx, 540, 500, 'NCP (SP)  +  DMK', '#fff', 50, backOut(clamp((t - tn) / .3)));
} });

// 8: cross-voting (sneaky) vs party's official decision (open)
SHOTS.push({ start: B[8], end: B[9], tr: 'whip', draw(ctx, lt, t) {
  const tc = WD(8, 'crossvoting'), tp = WD(8, 'party');
  studioBG(ctx, t, '#a7dcc0', '#c4ead4');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .03, r: 0 }; applyCam(ctx, cam, 1);
  line(ctx, 540, 300, 540, 1250, 6, 'rgba(34,28,34,.35)');
  // left: tiptoeing cross-voter, crossed out
  const o = { x: 290 + Math.sin(t * 3) * 20, y: 1150, s: 360, legs: tip(t, 7), arms: { L: [1.2, -1.6], R: [1.2, -1.6] }, face: { eyes: 'normal', look: [.8, 0], mouth: 'smirk' }, lean: .1 };
  drawStick(ctx, C(TEAM_P, o)); chestLogo(ctx, C(TEAM_P, o), 'PG');
  pill(ctx, 290, 520, 'cross-vote', '#ffd6d6', 44, backOut(clamp((t - tc) / .3)));
  if (t > tc + .3) { const a = clamp((t - tc - .3) / .2); line(ctx, 160, 420, lerp(160, 420, a), lerp(420, 620, a), 16, NOE); if (a >= 1) line(ctx, 420, 420, 160, 620, 16, NOE); }
  // right: open decision with a stamp of approval
  drawStick(ctx, C(GREY, { x: 790, y: 1150, s: 360, arms: { L: [.3, -.1], R: [2.4, .3] }, face: { eyes: 'normal', mouth: 'smile' } }));
  scroll(ctx, 790, 340, .62, clamp((t - tp) / .4), ['party ka', 'official', 'faisla']);
  if (t > tp + .5) { const a = backOut(clamp((t - tp - .5) / .25)); ctx.save(); ctx.translate(900, 620); ctx.scale(a, a); circle(ctx, 0, 0, 60); fillStroke(ctx, AYE, 7); ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-6, 24); ctx.lineTo(30, -22); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
} });

// 9: the whip. A referee blows the whistle and points everyone one way
SHOTS.push({ start: B[9], end: B[10], tr: 'whip', draw(ctx, lt, t) {
  const tw = WD(9, 'whip'), ts = WD(9, 'side');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 930 + hh[1], z: 1.02 + lt * .03, r: 0 };
  fieldBG(ctx, cam, t); applyCam(ctx, cam, 1);
  const blow = t > tw && t < tw + .6;
  drawStick(ctx, C(REF, { x: 300, y: 1230, s: 470, arms: { L: { ik: [.03, -.73], bend: -1 }, R: t > ts ? [1.7, 0] : [.3, -.1] }, face: { eyes: blow ? 'squint' : 'normal', mouth: 'o' } }));
  whistle(ctx, 300 + 20, 1230 - .73 * 470, 1.2, -.2);
  if (blow) for (let i = 0; i < 3; i++) { const a = (t - tw) * 3 + i * .3; ctx.save(); ctx.globalAlpha = clamp(1 - a + .3); ctx.beginPath(); ctx.arc(330, 870, 60 + i * 40 + (t - tw) * 120, -.8, .3); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
  if (t > ts) arrowCard(ctx, 540, 520, backOut(clamp((t - ts) / .3)), 'EK SIDE');
  for (let j = 0; j < 3; j++) { const turn = t > ts + j * .12; const o = { x: 620 + j * 150, y: 1200, s: 280, flip: turn ? 1 : (j % 2 ? -1 : 1), face: { eyes: 'normal', mouth: turn ? 'flat' : 'smile', look: [turn ? .8 : 0, 0] } }; drawStick(ctx, C(TEAM_P, o)); chestLogo(ctx, C(TEAM_P, o), 'P'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); pill(ctx, 540, 300, 'party whip', '#fff', 50, backOut(clamp((t - tw) / .3)));
} });

// 10: break the whip, lose the seat
SHOTS.push({ start: B[10], end: B[11], tr: 'whip', draw(ctx, lt, t) {
  const tt = WD(10, 'todi'), tl = WD(10, 'law'), ts = WD(10, 'seat');
  studioBG(ctx, t, '#f7c873', '#fbd994');
  const sk = t > ts ? shake(t, 10 * Math.exp(-(t - ts) * 5), 3) : [0, 0]; const cam = { x: 540 + sk[0], y: 960 + sk[1], z: 1 + lt * .03, r: 0 }; applyCam(ctx, cam, 1);
  const pull = clamp((t - ts) / .3), fall = clamp((t - ts - .15) / .35);
  chair(ctx, 620 + pull * 700, 1250, 1.3);
  const o = { x: 600, y: lerp(1250 - 150 * 1.3 + 160, 1290, easeIn(fall)), s: 430, lean: -fall * .9, flip: t > tt ? -1 : 1, legs: { L: [1.4, -1.5], R: [1.3, -1.4] }, arms: fall > 0 ? POSE.handsUp.arms : { L: [.3, -.1], R: [.3, -.1] },
    face: { eyes: fall > 0 ? 'x' : 'normal', mouth: fall > 0 ? 'o' : 'smirk', look: [-.6, 0] }, shadow: false };
  drawStick(ctx, C(TEAM_P, o)); chestLogo(ctx, C(TEAM_P, o), 'PG');
  if (fall >= 1 && t - ts < .9) for (let i = 0; i < 3; i++) star5(ctx, 600 + Math.cos(t * 6 + i * 2) * 120, 1020 + Math.sin(t * 6 + i * 2) * 30, 24, t * 4, '#ffe14d');
  const ba = clamp((t - tl + .3) / .35); if (ba > 0) lawBook(ctx, 540, lerp(-200, 470, easeOut(ba)), .9, -.06 + (1 - ba) * .4, 'ANTI-DEFECTION\nLAW');
} });

// 11: but first: a petition to the Speaker, and a hearing
SHOTS.push({ start: B[11], end: B[12], tr: 'whip', draw(ctx, lt, t) {
  const tsp = WD(11, 'speaker'), tpe = WD(11, 'petition'), tsu = WD(11, 'sunwai');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.02 + lt * .025, r: 0 };
  chamberBG(ctx, cam); applyCam(ctx, cam, 1);
  rrect(ctx, 520, 690, 320, 420, 40); fillStroke(ctx, SEAT, 8);
  drawStick(ctx, C(GREY, { x: 680, y: 1180, s: 400, cols: ['#3b4a7a', '#3b4a7a'], face: { eyes: 'normal', mouth: 'flat', look: [-.6, 0] }, arms: { L: [.3, -.1], R: t > tsu ? [2.2 + Math.sin(t * 9) * .3, .2] : [.4, -.2] } }));
  rrect(ctx, 460, 1010, 440, 150, 16); fillStroke(ctx, '#b87333', 8);
  pill(ctx, 680, 610, 'Speaker', '#fff', 42, backOut(clamp((t - tsp) / .3)));
  if (t > tsu) { const g = Math.sin(clamp((t - tsu) / .3) * Math.PI); gavel(ctx, 900, 960, .8, -1.1 + g * .7); if (t - tsu > .1 && t - tsu < .5) burst(ctx, 960, 1060, 60, 9, '#ffe14d', 3); }
  scroll(ctx, 240, 420, .9, clamp((t - tpe) / .5), ['petition', 'party → Speaker', 'MP ki sunwai']);
  if (t > tsu) pill(ctx, 260, 1020, 'sunwai', '#ffd23a', 50, backOut(clamp((t - tsu) / .3)));
} });

// 12-13: the balance: jersey vs zameer, it tips one way then the other
SHOTS.push({ start: B[12], end: B[14], tr: 'whip', draw(ctx, lt, t) {
  const t1 = WD(12, 'party'), t2 = LS(13);
  studioBG(ctx, t, '#c6b2ef', '#d8c9f5');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1 + lt * .02, r: 0 }; applyCam(ctx, cam, 1);
  const tilt = kf(t, [[B[12], 0], [t1, 0], [t1 + .6, -.2, elastic], [t2, -.2], [t2 + .6, .2, elastic]]);
  balance(ctx, 540, 540, .9, tilt, c => drawJersey(c, 0, -110, .55, 0, false), c => heart(c, 0, -60, 70));
  pill(ctx, 230, 330, 'party', '#fff', 46, 1); pill(ctx, 850, 330, 'zameer', '#ffd6e0', 46, 1);
  const l = t < t2;
  const oL = { x: 230, y: 1240, s: 330, arms: l ? { L: [.3, -.1], R: [2.4, .3] } : POSE.idle.arms, face: { eyes: 'normal', mouth: l ? 'grin' : 'flat', look: [.6, 0] } };
  drawStick(ctx, C(TEAM_P, oL)); chestLogo(ctx, C(TEAM_P, oL), 'P');
  drawStick(ctx, C(GREY, { x: 850, y: 1240, s: 330, flip: -1, arms: !l ? { L: [.3, -.1], R: [2.4, .3] } : POSE.idle.arms, face: { eyes: 'normal', mouth: !l ? 'grin' : 'flat', look: [.6, 0] } }));
  const a1 = l ? backOut(clamp((t - LS(12)) / .3)) : 0, a2 = !l ? backOut(clamp((t - t2) / .3)) : 0;
  if (a1 > 0) { ctx.save(); ctx.translate(400, 880); ctx.scale(a1, a1); bubble(ctx, 0, 0, 460, 96, -150, 105, 'party ke saath raho', 38); ctx.restore(); }
  if (a2 > 0) { ctx.save(); ctx.translate(680, 880); ctx.scale(a2, a2); bubble(ctx, 0, 0, 420, 96, 150, 105, 'MP janta ka hai', 40); ctx.restore(); }
} });

// 14: end card: the two-logo jersey spins in
SHOTS.push({ start: B[14], end: B[15], tr: 'cut', draw(ctx, lt, t) {
  const tj = WD(14, 'jersey'), tz = WD(14, 'zameer');
  studioBG(ctx, t, '#f2a65a', '#f7c07f');
  const hh = handheld(t, 3); const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .03, r: 0 }; applyCam(ctx, cam, 1);
  const sp = clamp(lt / .9); const spin = Math.cos((1 - easeOut(sp)) * Math.PI * 4);
  drawJersey(ctx, 540, 780, 1.6 * backOut(clamp(lt / .5)), Math.sin(t * 2) * .05, true, spin);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigText(ctx, 'jersey', 300, 330, 110, '#fff', backOut(clamp((t - tj) / .3)), -.06);
  bigText(ctx, 'ya zameer?', 680, 450, 100, '#ffd23a', backOut(clamp((t - tz) / .3)), .04);
  const ba = backOut(clamp((t - tz - .5) / .35));
  if (ba > 0) { ctx.save(); ctx.translate(540, 1120 + Math.sin(t * 6) * 8); ctx.scale(ba, ba); rrect(ctx, -230, -55, 460, 110, 55); fillStroke(ctx, '#ffffff', 7); text(ctx, 'comment karo', 0, 2, 50, INK); ctx.restore(); }
} });
