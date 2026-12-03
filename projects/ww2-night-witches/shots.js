// THEY CUT THEIR ENGINES IN THE DARK — THE GERMANS CALLED THEM NIGHT WITCHES. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Eastern Front at night: a dark sky band with a gold moon over the top,
// German-held ground to the north with a railway and a fuel depot, the front
// line across the middle, and the Soviet airfield to the south. Paper Po-2
// biplanes fly the route from the airfield to the targets, cut their engines,
// and glide in on the wind.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The night sky band
// runs y 470-700, the land y 700-1430. The front line crosses at y 1000:
// German ground (railway at (300,810), fuel depot at (650,790)) lies north of
// it, the Soviet airfield at (820,1240) lies south. The flight route runs
// airfield → front → railway target.
const ROUTE = [[820, 1240], [600, 1080], [450, 920], [320, 830]];
const RAILWAY = [[180, 810], [420, 810]];
const STARS = [[150, 520], [260, 560], [380, 510], [480, 580], [600, 520], [720, 570], [820, 500], [950, 540], [200, 620], [560, 640], [760, 650], [940, 620]];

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

// The gold moon over the night sky band.
function moon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.3; circle(0, 0, 74, P.gold); ctx.globalAlpha = 1;
  cut(P_circ(0, 0, 48), P.edge, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A paper Po-2 biplane, drawn pointing +x. prop is the propeller angle;
// pass a fixed angle (engine off) or t-driven angle (engine running).
function biplane(x, y, s, rot = 0, prop = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-40, 6, 110, 14, 6), P.parch, { shadow: 0.4, edge: 3 });
  cut(P_rr(-70, -12, 130, 24, 10), P.sepia, { shadow: 0.5, edge: 3 });
  cut(P_rr(-50, -44, 120, 14, 6), P.parch, { shadow: 0.4, edge: 3 });
  line([[-30, -30], [-30, 6]], P.ink, 4);
  line([[40, -30], [40, 6]], P.ink, 4);
  cut(P_poly([[60, -8], [95, -22], [95, 4]]), P.sepia, { shadow: 0.4, edge: 3 });
  circle(-5, -14, 10, P.ink);
  ctx.save(); ctx.translate(-72, 0); ctx.rotate(prop);
  line([[0, -34], [0, 34]], P.ink, 6);
  ctx.restore();
  circle(-72, 0, 7, P.ink);
  ctx.restore();
}

// A small bomb, pointing +x.
function bomb(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 14, 8, P.ink);
  cut(P_poly([[12, -6], [22, 0], [12, 6]]), P.ink, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A bomb burst: gold rays and a crimson core. sc 0..1 pops it in.
function burst(x, y, s, sc) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * s, sc * s);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    line([[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(a) * 36, Math.sin(a) * 36]], P.gold, 6);
  }
  circle(0, 0, 17, P.crimson);
  circle(0, 0, 8, P.gold);
  ctx.restore();
}

// A five-pointed gold star.
function star5(x, y, r, color) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.45 : r;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  cut(P_poly(pts), color, { shadow: 0.5, edge: 3 });
}

// The base map. Drawn once per shot; shots add planes, routes and slips.
function nightWitchesMap(o = {}) {
  const { targets = true, labels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // night sky band with stars and moon
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.royal; ctx.fillRect(70, 470, 940, 230); ctx.restore();
  for (const [sx, sy] of STARS) circle(sx, sy, 4, P.edge);
  moon(890, 580, 1);
  // forest patches on the land
  cut(P_poly([[120, 1080], [260, 1060], [300, 1180], [180, 1260], [110, 1180]]), P.forest, { shadow: 0.5, edge: 5 });
  cut(P_poly([[880, 760], [990, 750], [1000, 860], [920, 900], [870, 830]]), P.forest, { shadow: 0.5, edge: 5 });
  if (targets) {
    // the railway: twin rails with ties
    line(RAILWAY, P.ink, 6);
    line([[180, 824], [420, 824]], P.ink, 6);
    for (let x = 190; x <= 410; x += 28) line([[x, 804], [x, 830]], P.ink, 4);
    if (labels) K.label('RAILWAY', 300, 862, 16);
    // the fuel depot: three round tanks
    for (const tx of [610, 655, 700]) { cut(P_circ(tx, 790, 20), P.stoneDark, { shadow: 0.5, edge: 3 }); }
    if (labels) K.label('FUEL DEPOT', 655, 838, 16);
  }
  // the front line: dashed crimson across the middle
  for (let x = 90; x < 990; x += 42) line([[x, 1000], [x + 24, 1000]], P.crimson, 5);
  if (labels) K.label('THE FRONT', 540, 972, 18);
  if (labels) K.label('GERMAN LINES', 540, 745, 18);
  // the Soviet airfield: runway strip and hangar
  cut(P_rr(740, 1215, 170, 26, 6), P.parchDark, { shadow: 0.5, edge: 3 });
  cut(P_poly([[880, 1215], [930, 1180], [980, 1215]]), P.sepia, { shadow: 0.5, edge: 3 });
  if (labels) K.label('SOVIET AIRFIELD', 825, 1295, 18);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen forty-two, Soviet women took to the night.
  { const st = Wd('women', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Eastern Front at night, the gold moon glows over the sky band', draw(lt, d, t) {
      nightWitchesMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      circle(890, 580, 60, P.gold);
      ctx.restore();
      if (lt > st) K.slip('SOVIET WOMEN', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · They flew the Po-2, a wooden crop-duster turned bomber.
  { const st = cut_(1), wo = Wd('wooden', 1) - st;
    add({ id: 'S02', at: st, cam: [750, 1100], zoom: 0.14, note: 'a paper Po-2 biplane on the airfield runway, a woman pilot beside it, 1942 ribbon', draw(lt, d, t) {
      nightWitchesMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      biplane(820, 1228, 0.9, 0, t * 6);
      K.figure({ x: 700, y: 1290, h: 220, role: 'queen', dir: 1 });
      ctx.restore();
      K.ribbon('1942', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > wo) K.slip('THE PO-2', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'pop'); }

  // 3 · No armour, no parachutes — just two bombs per plane.
  { const st = cut_(2), bo = Wd('bombs', 2) - st;
    add({ id: 'S03', at: st, cam: [820, 1200], zoom: 0.15, note: 'close-up of the Po-2 with two bombs slung under its wings', draw(lt, d, t) {
      nightWitchesMap();
      biplane(820, 1180, 1.15, 0, t * 6);
      const bs = eob(seg(lt, 0.15, 0.45));
      ctx.save(); ctx.globalAlpha = bs;
      bomb(790, 1225, 1);
      bomb(860, 1225, 1);
      ctx.restore();
      if (lt > bo) K.slip('TWO BOMBS', 540, 1490, eob(seg(lt, bo, bo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + bo, 'pop'); }

  // 4 · Near the target, they cut the engine and glided in silence.
  { const st = cut_(3), en = Wd('engine', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.12, note: 'the Po-2 glides along the crimson route, its propeller stopped dead', draw(lt, d, t) {
      nightWitchesMap();
      const p = eio(clamp(lt / (d * 0.9)));
      const head = K.dashedRoute(ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [px, py, pa] = pathPt(ROUTE, clamp(p - 0.04));
      // propeller frozen upright: the engine is off
      biplane(px, py, 0.8, pa, Math.PI / 2);
      if (lt > en) K.slip('CUT THE ENGINE', 540, 1490, eob(seg(lt, en, en + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + en, 'pop'); }

  // 5 · The Germans heard only a whisper, like a sweeping broom.
  { const st = cut_(4), wh = Wd('whisper', 4) - st;
    add({ id: 'S05', at: st, cam: [450, 850], zoom: 0.14, note: 'the Po-2 glides over the German lines, faint sound rings spread, a sentry looks up', draw(lt, d, t) {
      nightWitchesMap();
      const [px, py] = pathPt(ROUTE, 0.96);
      biplane(px, py, 0.8, -0.3, Math.PI / 2);
      // faint rings of sound drifting down from the silent plane
      for (let i = 0; i < 3; i++) {
        const rr2 = 30 + ((t * 40 + i * 45) % 130);
        ctx.save(); ctx.globalAlpha = 0.55 - rr2 / 300; ctx.strokeStyle = P.edge; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(px, py + 30, rr2, 0, TAU); ctx.stroke(); ctx.restore();
      }
      K.figure({ x: 380, y: 970, h: 200, role: 'guard', dir: -1, arm: 55 });
      if (lt > wh) K.slip('ONLY A WHISPER', 540, 1490, eob(seg(lt, wh, wh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wh, 'pop'); }

  // 6 · So the Germans named them Nachthexen — the Night Witches.
  { const st = cut_(5), na = Wd('nachthexen', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.12, note: 'two German sentries point up at the sky, NACHTHEXEN ribbon over the map', draw(lt, d, t) {
      nightWitchesMap();
      K.figure({ x: 420, y: 930, h: 220, role: 'guard', dir: 1, arm: 60 });
      K.figure({ x: 620, y: 940, h: 220, role: 'guard', dir: -1, arm: 60 });
      biplane(540, 780, 0.7, -0.2, Math.PI / 2);
      K.ribbon('NACHTHEXEN', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > na) K.slip('THE NIGHT WITCHES', 540, 1490, eob(seg(lt, na, na + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + na, 'pop'); }

  // 7 · Night after night, each crew flew up to eighteen missions.
  { const st = cut_(6), ei = Wd('eighteen', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.11, note: 'three Po-2s fly the route one after another, night after night', draw(lt, d, t) {
      nightWitchesMap();
      const p = eio(clamp(lt / (d * 0.85)));
      K.dashedRoute(ROUTE, p);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.28);
        if (pp > 0) { const [sx, sy, sa] = pathPt(ROUTE, pp); biplane(sx, sy, 0.7, sa, t * 6); }
      }
      if (lt > ei) K.slip('EIGHTEEN MISSIONS', 540, 1490, eob(seg(lt, ei, ei + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ei, 'pop'); }

  // 8 · They bombed railways and depots while the enemy slept.
  { const st = cut_(7), ra = Wd('railways', 7) - st;
    add({ id: 'S08', at: st, cam: [500, 820], zoom: 0.14, note: 'bomb bursts bloom over the railway and the fuel depot', draw(lt, d, t) {
      nightWitchesMap();
      biplane(500, 760, 0.7, -0.2, Math.PI / 2);
      burst(300, 810, 1, eob(seg(lt, 0.2, 0.55)));
      burst(655, 790, 1.1, eob(seg(lt, 0.35, 0.7)));
      if (lt > ra) K.slip('RAILWAYS AND DEPOTS', 540, 1490, eob(seg(lt, ra, ra + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + ra, 'thud'); }

  // 9 · By war's end, they had flown over twenty-three thousand sorties.
  { const st = cut_(8), th = Wd('thousand', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1942 to 1945 stretches across the map, 23,000 sorties in gold', draw(lt, d, t) {
      nightWitchesMap();
      K.timeline([1942, 1943, 1944, 1945], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 4);
      ctx.save(); ctx.globalAlpha = eob(seg(lt, 0.3, 0.6));
      K.label('23,000 SORTIES', 540, 1180, 44, P.crimson);
      ctx.restore();
      if (lt > th) K.slip('OVER 23,000 SORTIES', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 10 · Three thousand tons, dropped from a wooden trainer.
  { const st = cut_(9), th2 = Wd('thousand', 9) - st;
    add({ id: 'S10', at: st, cam: [700, 1150], zoom: 0.13, note: 'a stack of bombs on the airfield runway, three thousand tons in gold', draw(lt, d, t) {
      nightWitchesMap();
      const bs = eob(seg(lt, 0.1, 0.4));
      ctx.save(); ctx.globalAlpha = bs;
      bomb(700, 1150, 1.2);
      bomb(760, 1150, 1.2);
      bomb(730, 1110, 1.2);
      K.label('3,000 TONS', 730, 1240, 40, P.crimson);
      ctx.restore();
      biplane(880, 1228, 0.7, 0, t * 6);
      if (lt > th2) K.slip('THREE THOUSAND TONS', 540, 1490, eob(seg(lt, th2, th2 + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + th2, 'thud'); }

  // 11 · Thirty-two never came home, yet more than twenty became Heroes.
  { const st = cut_(10), he = Wd('heroes', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'a great gold star over the map, small stars for the fallen, Heroes of the Soviet Union', draw(lt, d, t) {
      nightWitchesMap();
      star5(540, 800, eob(seg(lt, 0.1, 0.4)) * 70, P.gold);
      for (let i = 0; i < 8; i++) {
        const sx = 330 + i * 60;
        star5(sx, 900, eob(seg(lt, 0.15 + i * 0.04, 0.35 + i * 0.04)) * 16, P.gold);
      }
      K.label('HEROES OF THE SOVIET UNION', 540, 980, 22);
      if (lt > he) K.slip('MORE THAN TWENTY HEROES', 540, 1490, eob(seg(lt, he, he + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + he, 'pop'); }

  // 12 · So remember, the night belonged to the witches.
  { const st = cut_(11), wi = Wd('witches', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, three Po-2s cross the moonlit sky, the night is theirs', draw(lt, d, t) {
      nightWitchesMap();
      for (let i = 0; i < 3; i++) {
        const bx = 250 + i * 280 + Math.sin(t * 0.7 + i * 2) * 20;
        const by = 560 + i * 40 + Math.cos(t * 0.5 + i) * 8;
        biplane(bx, by, 0.55, 0, Math.PI / 2);
      }
      K.seal(880, 400, lt > wi ? eob(seg(lt, wi, wi + 0.3)) * 1.1 : 0, 'N');
      if (lt > wi) K.slip('THE NIGHT BELONGED TO THE WITCHES', 540, 1490, eob(seg(lt, wi, wi + 0.3)), -0.02, 32);
    } });
    cue(st, 'whoosh'); cue(st + wi, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
