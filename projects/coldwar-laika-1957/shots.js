// A STRAY DOG WAS THE FIRST TRAVELLER IN SPACE — LAIKA, 1957. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on one shared
// parchment sky: gold stars above, a big blue-green Earth below, a dashed
// crimson orbit looping around it, Moscow and Baikonur marked on the globe.
// A stray dog from Moscow rides Sputnik 2 into orbit on 3 November 1957,
// becomes the first living creature to circle the Earth — and was never
// meant to come home. The world was told she lived for days; the truth,
// that she died of overheating within hours, stayed hidden for 45 years.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_circ, P_poly } = K;

// ── geography (one shared sky, so every shot lines up) ──
// Earth is a big circle centred at (540, 1750) with radius 480, so its top
// arc fills the lower third of the frame. The orbit is an ellipse centred
// at (540, 1000), rx 420, ry 320. Moscow sits on the globe at (470, 1380),
// Baikonur at (700, 1420). Stars are fixed gold dots in the upper sky.
const EARTH = { x: 540, y: 1750, r: 480 };
const ORBIT = { x: 540, y: 1000, rx: 420, ry: 320 };
const STARS = [[150, 560], [300, 620], [880, 580], [950, 760], [120, 820], [420, 540], [760, 660], [200, 1050], [940, 1080], [620, 560], [90, 620], [1010, 900]];

function ellipsePts(cx, cy, rx, ry, n = 48) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = i / n * TAU; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return pts;
}

function pathPt(pts, p) {
  p = clamp(p);
  const lens = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); tot += l; }
  let left = tot * p;
  for (let i = 1; i < pts.length; i++) {
    if (left <= lens[i - 1]) { const k = left / lens[i - 1]; return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; }
    left -= lens[i - 1];
  }
  const n = pts.length - 1; return [...pts[n], Math.atan2(pts[n][1] - pts[n - 1][1], pts[n][0] - pts[n - 1][0])];
}

function headAt(head, colour, s = 1) {
  const [x, y, a] = head;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  cut(P_poly([[0, 0], [-36, -22], [-36, 22]]), colour, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Laika, a small paper dog: body, head, pricked ears, snout, tail, white chest.
function laikaDog(x, y, s = 1, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  line([[-52, -8], [-80, -32]], P.ink, 6);
  ell(0, 0, 56, 30, P.sepia);
  ell(18, 12, 30, 14, P.edge);
  line([[-34, 24], [-34, 48]], P.ink, 6);
  line([[34, 24], [34, 48]], P.ink, 6);
  cut(P_poly([[46, -38], [60, -60], [70, -36]]), P.sepia, { shadow: 0.4, edge: 3 });
  circle(58, -22, 22, P.sepia);
  ell(78, -18, 14, 9, P.stoneDark);
  circle(64, -28, 3, P.ink);
  ctx.restore();
}

// Sputnik 2: a cone-topped capsule with a gold porthole and antennae.
function capsule(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[-14, -70], [-30, -108]], P.ink, 4);
  line([[14, -70], [30, -108]], P.ink, 4);
  cut(P_poly([[-30, 40], [30, 40], [0, -70]]), P.stoneDark, { shadow: 0.6, edge: 3 });
  cut(P_rr(-36, 30, 72, 62, 8), P.stone, { shadow: 0.6, edge: 3 });
  cut(P_circ(0, 58, 14), P.gold, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Sputnik 1: a small polished sphere with four trailing antennae.
function sputnikOne(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-20, 20], [-70, 70]], P.ink, 4);
  line([[20, 20], [70, 70]], P.ink, 4);
  line([[-24, 8], [-72, 20]], P.ink, 4);
  line([[24, 8], [72, 20]], P.ink, 4);
  cut(P_circ(0, 0, 34), P.stoneDark, { shadow: 0.6, edge: 3 });
  cut(P_circ(-10, -10, 12), P.edge, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A red heat sun: crimson rays around a gold disc, for the overheating cabin.
function heatSun(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    line([[Math.cos(a) * 52, Math.sin(a) * 52], [Math.cos(a) * 88, Math.sin(a) * 88]], P.crimson, 7);
  }
  cut(P_circ(0, 0, 46), P.gold, { shadow: 0.6, edge: 3 });
  ctx.restore();
}

// The base sky. Drawn once per shot; shots add the dog, the capsule and slips.
function laikaMap(o = {}) {
  const { orbit = true, cityLabels = true } = o;
  K.parchment(11);
  for (const [sx, sy] of STARS) { circle(sx, sy, 6, P.gold); }
  cut(P_circ(EARTH.x, EARTH.y, EARTH.r), P.sea, { shadow: 0.7, edge: 5 });
  ctx.save();
  ctx.beginPath(); ctx.arc(EARTH.x, EARTH.y, EARTH.r, 0, TAU); ctx.clip();
  cut(P_poly([[380, 1330], [560, 1300], [640, 1400], [560, 1500], [400, 1480]]), P.forest, { shadow: 0.4, edge: 3 });
  cut(P_poly([[620, 1360], [760, 1340], [820, 1420], [700, 1480]]), P.land, { shadow: 0.4, edge: 3 });
  ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(EARTH.x, EARTH.y, EARTH.r, 0, TAU); ctx.stroke();
  circle(470, 1380, 9, P.crimson);
  if (cityLabels) K.label('MOSCOW', 470, 1330, 16);
  circle(700, 1420, 9, P.gold);
  if (cityLabels) K.label('BAIKONUR', 700, 1470, 16);
  if (cityLabels) K.label('EARTH', 540, 1620, 22);
  if (orbit) {
    ctx.save(); ctx.globalAlpha = 0.85;
    K.dashedRoute(ellipsePts(ORBIT.x, ORBIT.y, ORBIT.rx, ORBIT.ry), 1);
    ctx.restore();
  }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen fifty-seven, the Space Race had just begun.
  { const st = Wd('race', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment sky, Earth below, stars above, a 1957 ribbon', draw(lt, d, t) {
      laikaMap({ orbit: false });
      K.ribbon('1957', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('SPACE RACE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · The Soviet Union had just launched the world's first satellite.
  { const st = cut_(1), sa = Wd('satellite', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.12, note: 'Sputnik 1, a small sphere with antennae, beeps above the Earth', draw(lt, d, t) {
      laikaMap({ orbit: false });
      const by = 900 - eio(clamp(lt / (d * 0.7))) * 120;
      sputnikOne(540, by, 1.0);
      const ring = eob(seg(lt, 0.2, 0.6));
      if (ring > 0) {
        ctx.save(); ctx.globalAlpha = 0.8 * (1 - ring);
        ctx.strokeStyle = P.gold; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(540, by, 50 + ring * 90, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      if (lt > sa) K.slip('FIRST SATELLITE', 540, 1490, eob(seg(lt, sa, sa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sa, 'pop'); }

  // 3 · Now they wanted more: a living creature in orbit.
  { const st = cut_(2), cr = Wd('creature', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'the dashed orbit loop draws itself around the Earth', draw(lt, d, t) {
      laikaMap({ orbit: false });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ellipsePts(ORBIT.x, ORBIT.y, ORBIT.rx, ORBIT.ry), p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      if (lt > cr) K.slip('LIVING CREATURE', 540, 1490, eob(seg(lt, cr, cr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.5, gain: 0.7 }); cue(st + cr, 'pop'); }

  // 4 · They chose Laika, a stray dog from the streets of Moscow.
  { const st = cut_(3), la = Wd('laika', 3) - st;
    add({ id: 'S04', at: st, cam: [480, 1300], zoom: 0.14, note: 'Laika the small dog stands on the globe by Moscow, a figure reaches for her', draw(lt, d, t) {
      laikaMap({ orbit: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 640, y: 1420, h: 220, role: 'worker', dir: -1, arm: 45 });
      ctx.restore();
      laikaDog(420, 1400, 1.0, 1);
      if (lt > la) K.slip('LAIKA', 540, 1490, eob(seg(lt, la, la + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + la, 'pop'); }

  // 5 · On the third of November, Sputnik Two carried her into space.
  { const st = cut_(4), no = Wd('november', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1100], zoom: 0.12, note: 'the capsule lifts off from Baikonur, flame below, rising into the sky', draw(lt, d, t) {
      laikaMap({ orbit: false });
      const lift = eio(clamp(lt / (d * 0.8)));
      const cy = lerp(1400, 780, lift);
      capsule(700, cy, 1.1, 0);
      if (lift < 0.9) {
        ctx.save(); ctx.globalAlpha = 0.9;
        cut(P_poly([[680, cy + 95], [720, cy + 95], [700, cy + 150 + 30 * Math.sin(t * 14)]]), P.gold, { shadow: 0.5, edge: 3 });
        ctx.restore();
      }
      K.dashedRoute([[700, 1420], [700, 1150], [700, 900]], clamp(lift * 1.2));
      K.ribbon('3 NOVEMBER 1957', 540, 340, eob(seg(lt, 0.15, 0.45)), 84);
      if (lt > no) K.slip('SPUTNIK TWO', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + no, 'pop'); }

  // 6 · She became the first living creature to orbit Earth.
  { const st = cut_(5), ea = Wd('earth', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.12, note: 'the capsule rides the dashed orbit loop around the Earth', draw(lt, d, t) {
      laikaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [cx, cy, ca] = pathPt(ellipsePts(ORBIT.x, ORBIT.y, ORBIT.rx, ORBIT.ry), p);
      capsule(cx, cy, 0.9, clamp(ca, -0.6, 0.6));
      if (lt > ea) K.slip('FIRST IN ORBIT', 540, 1490, eob(seg(lt, ea, ea + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ea, 'pop'); }

  // 7 · But there was no way home. No return was ever planned.
  { const st = cut_(6), ho = Wd('home', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.12, note: 'the capsule alone on its orbit, the return arrow to Earth crossed out', draw(lt, d, t) {
      laikaMap();
      capsule(540, 680, 0.9, 0);
      const p = eio(clamp(lt / (d * 0.8)));
      const head = K.dashedRoute([[540, 760], [540, 1000], [520, 1230]], p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      // a crimson cross over the return path
      const xs = eob(seg(lt, 0.4, 0.7));
      if (xs > 0) {
        ctx.save(); ctx.globalAlpha = xs;
        line([[480, 1180], [580, 1280]], P.crimson, 9);
        line([[580, 1180], [480, 1280]], P.crimson, 9);
        ctx.restore();
      }
      if (lt > ho) K.slip('NO WAY HOME', 540, 1490, eob(seg(lt, ho, ho + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ho, 'thud'); }

  // 8 · Within hours, her tiny cabin overheated, and Laika died.
  { const st = cut_(7), hr = Wd('hours', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.13, note: 'the heat sun burns over the capsule, the sky darkens around it', draw(lt, d, t) {
      laikaMap();
      ctx.save(); ctx.globalAlpha = 0.3 * eio(clamp(lt / (d * 0.7)));
      ctx.fillStyle = P.crimson; ctx.fillRect(70, 470, 940, 960);
      ctx.restore();
      heatSun(880, 640, eob(seg(lt, 0.1, 0.5)));
      capsule(540, 900, 1.0, 0.15);
      if (lt > hr) K.slip('WITHIN HOURS', 540, 1490, eob(seg(lt, hr, hr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + hr, 'thud'); }

  // 9 · The world was told she lived for days in orbit.
  { const st = cut_(8), da = Wd('days', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.12, note: 'a paper newspaper sheet with ruled lines, the capsule still circling above it', draw(lt, d, t) {
      laikaMap();
      const sc = eob(seg(lt, 0.1, 0.45));
      ctx.save(); ctx.translate(540, 900); ctx.scale(sc, sc);
      cut(P_rr(-220, -150, 440, 300, 6), P.edge, { shadow: 0.7, edge: 5 });
      for (let i = 0; i < 5; i++) line([[-190, -100 + i * 48], [190, -100 + i * 48]], P.ink, 4);
      ctx.restore();
      K.label('SHE LIVES ON', 540, 800, 26);
      capsule(880, 700, 0.6, 0.4);
      if (lt > da) K.slip('LIVED FOR DAYS', 540, 1490, eob(seg(lt, da, da + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop'); }

  // 10 · The truth stayed hidden for forty-five years.
  { const st = cut_(9), hi = Wd('hidden', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1957 to 2002 stretches across the sky, the truth revealed at the end', draw(lt, d, t) {
      laikaMap({ orbit: false });
      K.timeline([1957, 1970, 1985, 2002], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 3);
      K.label('LAUNCHED', 200, 1010, 18);
      K.label('TRUTH REVEALED', 880, 1010, 18);
      capsule(540, 700, 0.8, 0);
      if (lt > hi) K.slip('FORTY-FIVE YEARS', 540, 1490, eob(seg(lt, hi, hi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + hi, 'pop'); }

  // 11 · Her flight proved a living body could survive launch.
  { const st = cut_(10), ln = Wd('launch', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'Laika rides the orbit again, small and bright against the stars', draw(lt, d, t) {
      laikaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [cx, cy, ca] = pathPt(ellipsePts(ORBIT.x, ORBIT.y, ORBIT.rx, ORBIT.ry), p);
      capsule(cx, cy, 0.9, clamp(ca, -0.6, 0.6));
      laikaDog(300, 1250, 0.8, 1);
      if (lt > ln) K.slip('SURVIVED LAUNCH', 540, 1490, eob(seg(lt, ln, ln + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ln, 'pop'); }

  // 12 · Laika opened the road to the stars, and paid with her life.
  { const st = cut_(11), li = Wd('life', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'the sky pulls back, Laika small among the stars, the seal closes it', draw(lt, d, t) {
      laikaMap();
      laikaDog(540, 1000, 1.1, 1);
      K.seal(880, 400, lt > li ? eob(seg(lt, li, li + 0.3)) * 1.1 : 0, 'L');
      if (lt > li) K.slip('PAID WITH HER LIFE', 540, 1490, eob(seg(lt, li, li + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + li, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
