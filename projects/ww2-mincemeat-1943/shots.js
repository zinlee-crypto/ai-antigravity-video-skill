// A DEAD MAN FOOLED HITLER — OPERATION MINCEMEAT, 1943. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the western Mediterranean: England top-left, Spain down the left, the sea in
// the middle, Sardinia and Sicily lower-right, Greece upper-right, North Africa
// along the bottom. A dead Welshman becomes Major Martin, his briefcase of fake
// letters sails to Spain, Hitler swallows the lie, and Sicily falls.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. England sits
// top-left, Spain down the left, Sardinia and Sicily lower-right, Greece
// upper-right, North Africa along the bottom edge. Huelva is on Spain's
// south-west coast at (300,1080); London is at (250,570).
const ENGLAND = [[110, 490], [360, 490], [400, 560], [340, 640], [180, 650], [110, 580]];
const SPAIN = [[110, 860], [420, 850], [460, 1000], [400, 1180], [180, 1200], [110, 1050]];
const ITALY = [[760, 700], [830, 700], [810, 900], [870, 1060], [820, 1090], [770, 950], [740, 800]];
const SICILY = [[800, 1180], [940, 1170], [960, 1230], [880, 1260], [800, 1240]];
const SARDINIA = [[640, 980], [700, 970], [710, 1050], [660, 1060]];
const GREECE = [[880, 700], [1010, 700], [1010, 880], [950, 950], [880, 880]];
const AFRICA = [[70, 1350], [1010, 1350], [1010, 1430], [70, 1430]];
const SUB_ROUTE = [[250, 620], [200, 800], [240, 1000], [300, 1080]];
const LETTER_ROUTE = [[300, 1080], [330, 950], [600, 700], [900, 540]];
const TROOP_GREECE = [[950, 540], [940, 660]];
const TROOP_SARDINIA = [[700, 700], [680, 940]];
const INVASION_ROUTE = [[500, 1380], [650, 1330], [780, 1270], [870, 1220]];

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

// A body lying flat on the paper: uniform, head, boots. sc 0..1 fades it in.
function lyingBody(x, y, s, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  cut(P_rr(-110, -26, 220, 52, 14), P.royal, { shadow: 0.6, edge: 4 });
  cut(P_circ(128, 0, 26), P.skin, { shadow: 0.5, edge: 3 });
  cut(P_rr(-128, -14, 26, 28, 4), '#3A2E22', { shadow: 0.4, edge: 2 });
  cut(P_circ(-60, 0, 9), P.gold, { shadow: 0.3, edge: 2 });
  cut(P_circ(-30, 0, 9), P.gold, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A briefcase chained to a wrist: dark leather, gold clasp, handle.
function briefcase(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-70, -45, 140, 90, 8), '#4A3226', { shadow: 0.7, edge: 4 });
  cut(P_rr(-14, -58, 28, 16, 4), P.gold, { shadow: 0.4, edge: 2 });
  cut(P_rr(-22, -14, 44, 28, 4), P.gold, { shadow: 0.4, edge: 2 });
  line([[-70, 0], [70, 0]], P.ink, 3);
  ctx.restore();
}

// A folded paper letter with writing lines, slight rotation.
function letter(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-55, -70, 110, 140, 4), P.edge, { shadow: 0.6, edge: 3 });
  for (let i = 0; i < 5; i++) line([[-40, -48 + i * 24], [40 - (i % 2) * 18, -48 + i * 24]], P.ink, 3);
  cut(P_circ(30, 52, 12), P.crimson, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// A submarine: grey hull, conning tower, periscope. rot follows the route.
function submarine(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(0, 0, 110, 26, '#5A6068');
  cut(P_rr(-20, -52, 50, 30, 6), '#5A6068', { shadow: 0.5, edge: 3 });
  line([[10, -52], [10, -72]], P.ink, 5);
  circle(-95, 0, 8, P.ink);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function mincemeatMap(o = {}) {
  const { sicilyGlow = false } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ENGLAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('ENGLAND', 250, 560, 22);
  circle(250, 570, 9, P.crimson);
  if (true) K.label('LONDON', 250, 620, 16);
  cut(P_poly(SPAIN), P.land, { shadow: 0.7, edge: 5 });
  K.label('SPAIN', 280, 1000, 24);
  circle(300, 1080, 9, P.crimson);
  K.label('HUELVA', 300, 1130, 16);
  cut(P_poly(ITALY), P.land, { shadow: 0.7, edge: 5 });
  K.label('ITALY', 800, 800, 20);
  cut(P_poly(SARDINIA), P.land, { shadow: 0.7, edge: 5 });
  K.label('SARDINIA', 675, 1100, 16);
  cut(P_poly(SICILY), P.land, { shadow: 0.7, edge: 5 });
  if (sicilyGlow) {
    ctx.save(); ctx.globalAlpha = 0.35;
    cut(P_poly(SICILY), P.crimson, { shadow: 0, edge: 0 });
    ctx.restore();
  }
  K.label('SICILY', 880, 1210, 20);
  cut(P_poly(GREECE), P.land, { shadow: 0.7, edge: 5 });
  K.label('GREECE', 945, 800, 20);
  cut(P_poly(AFRICA), P.land, { shadow: 0.7, edge: 5 });
  K.label('NORTH AFRICA', 540, 1395, 20);
  K.label('MEDITERRANEAN SEA', 560, 1300, 18);
  K.compass(920, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Sicily was the obvious target. Hitler knew it too.
  { const st = Wd('obvious', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Mediterranean, Sicily glows red at the centre', draw(lt, d, t) {
      mincemeatMap({ sicilyGlow: true });
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(880, 1210, 18, P.crimson);
      ctx.restore();
      if (lt > st) K.slip('THE OBVIOUS TARGET', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · So Britain built a lie — and gave it a dead man's face.
  { const st = cut_(1), li = Wd('lie', 1) - st;
    add({ id: 'S02', at: st, cam: [400, 800], zoom: 0.13, note: 'two intelligence officers at a table in London, a body lies between them', draw(lt, d, t) {
      mincemeatMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 330, y: 830, h: 260, role: 'scholar', dir: 1, arm: 40 });
      K.figure({ x: 650, y: 830, h: 260, role: 'scholar', dir: -1, arm: 40 });
      ctx.restore();
      // the table, and the body lying on it
      cut(P_rr(300, 900, 380, 26, 6), '#5E4630', { shadow: 0.6, edge: 3 });
      lyingBody(490, 880, 0.9, eob(seg(lt, 0.3, 0.7)));
      K.ribbon('1943', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > li) K.slip('BUILT A LIE', 540, 1490, eob(seg(lt, li, li + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + li, 'pop'); }

  // 3 · His name was Glyndwr Michael, a homeless Welshman.
  { const st = cut_(2), gl = Wd('glyndwr', 2) - st;
    add({ id: 'S03', at: st, cam: [500, 900], zoom: 0.13, note: 'a lone man in worn clothes walks a London street, 1939 ribbon fades', draw(lt, d, t) {
      mincemeatMap();
      K.figure({ x: 500, y: 950, h: 280, role: 'worker', dir: 1 });
      // worn coat: a grey patch over the worker's robe
      cut(P_rr(470, 800, 60, 120, 8), '#6B6B6B', { shadow: 0.4, edge: 3 });
      if (lt > gl) K.slip('GLYNDWR MICHAEL', 540, 1490, eob(seg(lt, gl, gl + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + gl, 'pop'); }

  // 4 · They dressed him as Major William Martin, Royal Marines.
  { const st = cut_(3), ma = Wd('martin', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.14, note: 'the same body, now in a Royal Marines uniform with gold buttons and cap', draw(lt, d, t) {
      mincemeatMap();
      lyingBody(540, 1000, 1.15, eob(seg(lt, 0.1, 0.5)));
      // the officer's cap over the head
      const cs = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.globalAlpha = cs;
      cut(P_rr(640, 950, 70, 26, 8), P.royal, { shadow: 0.5, edge: 3 });
      cut(P_circ(675, 950, 10), P.gold, { shadow: 0.4, edge: 2 });
      ctx.restore();
      if (lt > ma) K.slip('MAJOR WILLIAM MARTIN', 540, 1490, eob(seg(lt, ma, ma + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop'); }

  // 5 · They gave him a sweetheart, a photo, and a briefcase.
  { const st = cut_(4), br = Wd('briefcase', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.13, note: 'a photo, a love letter and a briefcase are laid beside the uniform', draw(lt, d, t) {
      mincemeatMap();
      lyingBody(540, 900, 1.0, 1);
      // a small photo of the sweetheart
      const ps = eob(seg(lt, 0.15, 0.45));
      ctx.save(); ctx.translate(400, 1080); ctx.scale(ps, ps);
      cut(P_rr(-40, -55, 80, 110, 4), P.edge, { shadow: 0.6, edge: 3 });
      cut(P_circ(0, -10, 22), P.skin, { shadow: 0.4, edge: 2 });
      cut(P_rr(-24, 30, 48, 26, 4), P.wine, { shadow: 0.4, edge: 2 });
      ctx.restore();
      letter(680, 1080, 0.7, 0.12);
      briefcase(540, 1120, 0.9, -0.05);
      if (lt > br) K.slip('A BRIEFCASE', 540, 1490, eob(seg(lt, br, br + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }
  // 6 · Inside it, fake letters pointed to Greece and Sardinia.
  { const st = cut_(5), gr = Wd('greece', 5) - st;
    add({ id: 'S06', at: st, cam: [700, 900], zoom: 0.12, note: 'two letters open on the map, crimson arrows point to Greece and Sardinia', draw(lt, d, t) {
      mincemeatMap();
      letter(450, 850, 0.9, -0.08);
      letter(650, 880, 0.9, 0.1);
      const p = eio(clamp(lt / (d * 0.85)));
      if (p > 0.05) {
        ctx.save(); ctx.globalAlpha = p;
        line([[700, 850], [900, 800]], P.crimson, 6);
        line([[700, 870], [690, 980]], P.crimson, 6);
        ctx.restore();
        headAt([900, 800, Math.atan2(800 - 850, 900 - 700)], P.crimson, 1);
        headAt([690, 980, Math.atan2(980 - 870, 690 - 700)], P.crimson, 1);
      }
      if (lt > gr) K.slip('GREECE AND SARDINIA', 540, 1490, eob(seg(lt, gr, gr + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + gr, 'pop'); }

  // 7 · A submarine slipped his body off the coast of Spain.
  { const st = cut_(6), su = Wd('submarine', 6) - st;
    add({ id: 'S07', at: st, cam: [300, 850], zoom: 0.12, note: 'a submarine slides down the Atlantic coast toward Huelva on a dashed route', draw(lt, d, t) {
      mincemeatMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(SUB_ROUTE, p);
      if (p > 0.05) headAt(head, P.royal, 1);
      const [sx, sy, sa] = pathPt(SUB_ROUTE, clamp(p - 0.05));
      if (p > 0.05) submarine(sx, sy, 0.55, clamp(sa, -0.6, 0.6));
      if (lt > su) K.slip('A SUBMARINE', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + su, 'pop'); }

  // 8 · On the thirtieth of April, a fisherman found him.
  { const st = cut_(7), fi = Wd('fisherman', 7) - st;
    add({ id: 'S08', at: st, cam: [350, 1050], zoom: 0.14, note: 'a fisherman in a small boat pulls the body from the water off Huelva, 30 April 1943 ribbon', draw(lt, d, t) {
      mincemeatMap();
      const bob = Math.sin(t * 2) * 8;
      lyingBody(330, 1080 + bob, 0.8, 1);
      K.ship(480, 1130, 0.3, 0.05);
      K.figure({ x: 480, y: 1080, h: 170, role: 'sailor', dir: -1, arm: 55 });
      K.ribbon('30 APRIL 1943', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > fi) K.slip('A FISHERMAN FOUND HIM', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 9 · The Germans read the letters — and believed every word.
  { const st = cut_(8), be = Wd('believed', 8) - st;
    add({ id: 'S09', at: st, cam: [600, 800], zoom: 0.12, note: 'a dashed route carries the letters from Huelva to Berlin, a German officer reads them', draw(lt, d, t) {
      mincemeatMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(LETTER_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [lx, ly] = pathPt(LETTER_ROUTE, clamp(p - 0.08));
      if (p > 0.1) letter(lx, ly, 0.55, 0.1);
      K.figure({ x: 900, y: 700, h: 260, role: 'guard', dir: -1, arm: 45 });
      cut(P_circ(900, 480, 26), P.crimson, { shadow: 0.5, edge: 3 });
      K.label('BERLIN', 900, 530, 18);
      if (lt > be) K.slip('THEY BELIEVED IT', 540, 1490, eob(seg(lt, be, be + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + be, 'pop'); }

  // 10 · Hitler moved his armies to Greece and Sardinia.
  { const st = cut_(9), hi = Wd('hitler', 9) - st;
    add({ id: 'S10', at: st, cam: [800, 850], zoom: 0.12, note: 'crimson arrows sweep German troops toward Greece and Sardinia, away from Sicily', draw(lt, d, t) {
      mincemeatMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const h1 = K.dashedRoute(TROOP_GREECE, p);
      const h2 = K.dashedRoute(TROOP_SARDINIA, p);
      if (p > 0.05) { headAt(h1, P.crimson, 1); headAt(h2, P.crimson, 1); }
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.2);
        if (pp > 0) { const [gx, gy] = pathPt(TROOP_GREECE, pp); K.figure({ x: gx, y: gy + 30, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.2);
        if (pp > 0) { const [sx, sy] = pathPt(TROOP_SARDINIA, pp); K.figure({ x: sx, y: sy + 30, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > hi) K.slip('HITLER MOVED ARMIES', 540, 1490, eob(seg(lt, hi, hi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + hi, 'pop'); }

  // 11 · On the tenth of July, the Allies landed in Sicily.
  { const st = cut_(10), ju = Wd('july', 10) - st;
    add({ id: 'S11', at: st, cam: [700, 1250], zoom: 0.13, note: 'paper ships sail from North Africa to Sicily, 10 July 1943 ribbon', draw(lt, d, t) {
      mincemeatMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(INVASION_ROUTE, p);
      K.ship(sx, sy, 0.34, clamp(sa, -0.2, 0.2));
      const pp = clamp(p - 0.3);
      if (pp > 0) { const [tx, ty, ta] = pathPt(INVASION_ROUTE, pp); K.ship(tx, ty, 0.26, clamp(ta, -0.2, 0.2)); }
      K.ribbon('10 JULY 1943', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > ju) K.slip('LANDED IN SICILY', 540, 1490, eob(seg(lt, ju, ju + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ju, 'pop'); }

  // 12 · So remember, a dead man won a battle he never fought.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, Sicily stands free of troops, a seal stamps the lie', draw(lt, d, t) {
      mincemeatMap();
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'M');
      if (lt > re) K.slip('A DEAD MAN WON', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
