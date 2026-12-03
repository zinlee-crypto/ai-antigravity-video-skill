// HE KILLED ONE AMBASSADOR. GENGHIS KHAN ERASED HIS WHOLE EMPIRE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Central Asia in 1218-1221: the Mongol steppe top-right, Khwarazmia centre-left
// with Otrar on its eastern edge, Bukhara and Samarkand to the south, and the
// Caspian Sea bottom-left, where the fleeing shah dies alone on an island.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The steppe sits
// top-right, Khwarazmia fills the centre-left, the Caspian is a sea-coloured
// inlet bottom-left, Otrar guards the eastern edge, Bukhara and Samarkand
// lie to the south, and the army route runs steppe → Otrar → Bukhara → Samarkand.
const STEPPE = [[640, 480], [1010, 480], [1010, 700], [760, 720], [640, 620]];
const KHWARAZMIA = [[110, 600], [600, 560], [660, 800], [600, 1100], [520, 1300], [180, 1320], [100, 1000]];
const CASPIAN = [[110, 1160], [280, 1140], [320, 1300], [140, 1330]];
const ARMY_ROUTE = [[850, 600], [620, 690], [330, 800], [380, 950], [430, 1060], [540, 1100]];
const CARAVAN_ROUTE = [[850, 600], [620, 690], [330, 800]];
const SHAH_ROUTE = [[540, 1100], [420, 1180], [300, 1220], [210, 1245]];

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

function tent(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-50, 0], [0, -70], [50, 0]]), P.sepia, { shadow: 0.5, edge: 3 });
  line([[0, -70], [0, -95]], P.ink, 4);
  cut(P_poly([[0, -95], [22, -88], [0, -80]]), P.crimson, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

function horse(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 60, 32, '#6B4A2E');
  circle(64, -18, 20, '#6B4A2E');
  line([[70, -34], [82, -52]], P.ink, 5);
  line([[-40, 22], [-40, 48]], P.ink, 7);
  line([[40, 22], [40, 48]], P.ink, 7);
  cut(P_rr(-30, -38, 60, 26, 6), P.crimson, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A seized merchant's sack of goods.
function sack(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-24, -18], [24, -18], [18, 20], [-18, 20]]), P.sepia, { shadow: 0.5, edge: 3 });
  line([[-24, -18], [24, -18]], P.ink, 4);
  ctx.restore();
}

// Otrar: square walls, four corner towers. crumble 0..1 opens a gap on the
// east wall and drops paper pieces of it.
function otrarWalls(x, y, crumble = 0) {
  ctx.save(); ctx.translate(x, y);
  cut(P_rr(-55, -55, 110, 110, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  const g0 = -20, g1 = 24;
  line([[-55, -55], [55, -55]]);
  line([[-55, -55], [-55, 55]]);
  line([[-55, 55], [55, 55]]);
  if (crumble <= 0) line([[55, -55], [55, 55]]);
  else { line([[55, -55], [55, g0]]); line([[55, g1], [55, 55]]); }
  for (const [tx, ty] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) cut(P_circ(tx, ty, 15), P.stoneDark, { shadow: 0.5, edge: 3 });
  if (crumble > 0) {
    for (let i = 0; i < 4; i++) {
      const fy = -20 + i * 14 + crumble * 70;
      const fx = 55 + ((i % 2) ? 18 : -8) * crumble;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(crumble * (i % 2 ? 0.8 : -0.8));
      cut(P_rr(-12, -8, 24, 16, 3), P.stoneDark, { shadow: 0.4, edge: 2 });
      ctx.restore();
    }
  }
  ctx.restore();
}

// A banner pole rising from a city marker; sc 0..1 pops it in.
function cityBanner(x, y, color, sc) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  line([[0, 0], [0, -80]], P.ink, 5);
  cut(P_poly([[0, -80], [55, -66], [0, -52]]), color, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Genghis on horseback: horse first, then a robed figure seated on the
// saddle, a crimson fur hat drawn over the crown.
function mountedKhan(x, y) {
  horse(x, y, 1.0, 1);
  K.figure({ x, y: y - 25, h: 200, role: 'king', dir: 1 });
  cut(P_circ(x, y - 200, 34), P.crimson, { shadow: 0.5, edge: 4 });
  circle(x, y - 208, 6, P.gold);
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// fadeEmpire 0..1 fades Khwarazmia as the empire is erased.
function khwarazmiaMap(o = {}) {
  const { otrarCrumble = 0, cityLabels = true, camp = false, fadeEmpire = 0 } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(STEPPE), P.forest, { shadow: 0.7, edge: 5 });
  K.label('MONGOL STEPPE', 830, 530, 20);
  ctx.save(); if (fadeEmpire > 0) ctx.globalAlpha = 1 - fadeEmpire * 0.6;
  cut(P_poly(KHWARAZMIA), P.land, { shadow: 0.7, edge: 5 });
  ctx.restore();
  cut(P_poly(CASPIAN), P.sea, { shadow: 0.5, edge: 4 });
  K.label('CASPIAN SEA', 215, 1305, 16);
  circle(210, 1245, 8, P.land);
  if (cityLabels) K.label('KHWARAZMIA', 400, 920, 22);
  otrarWalls(330, 800, otrarCrumble);
  if (cityLabels) K.label('OTRAR', 330, 878, 18);
  circle(430, 1060, 9, P.crimson);
  if (cityLabels) K.label('BUKHARA', 430, 1105, 16);
  circle(540, 1100, 9, P.crimson);
  if (cityLabels) K.label('SAMARKAND', 540, 1145, 16);
  circle(300, 660, 9, P.crimson);
  if (cityLabels) K.label('GURGANJ', 300, 700, 16);
  if (camp) {
    tent(780, 560, 0.85); tent(860, 640, 0.9);
    K.label('MONGOL CAMP', 820, 700, 18);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In twelve eighteen, Genghis Khan wanted trade, not war.
  { const st = Wd('trade', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Central Asia, the Mongol steppe glows, 1218 ribbon', draw(lt, d, t) {
      khwarazmiaMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(850, 600, 13, P.gold);
      ctx.restore();
      K.ribbon('1218', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('TRADE, NOT WAR', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · He sent a caravan of merchants to the Khwarazmian Empire.
  { const st = cut_(1), ca = Wd('caravan', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 700], zoom: 0.13, note: 'merchant figures walk the caravan route from the steppe toward Otrar', draw(lt, d, t) {
      khwarazmiaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CARAVAN_ROUTE, p);
      if (p > 0.05) headAt(head, P.gold, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(CARAVAN_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'merchant', dir: 1, walk: t * 8 }); }
      }
      if (lt > ca) K.slip('A CARAVAN', 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ca, 'pop'); }

  // 3 · At Otrar, the governor seized the goods and killed the merchants.
  { const st = cut_(2), ot = Wd('otrar', 2) - st;
    add({ id: 'S03', at: st, cam: [400, 850], zoom: 0.14, note: 'the governor of Otrar stands over seized sacks of merchant goods', draw(lt, d, t) {
      khwarazmiaMap();
      K.figure({ x: 330, y: 970, h: 260, role: 'king', dir: 1, arm: 45 });
      sack(230, 950, 1);
      sack(430, 955, 0.9);
      sack(330, 1000, 0.8);
      if (lt > ot) K.slip('OTRAR 1218', 540, 1490, eob(seg(lt, ot, ot + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ot, 'pop'); }

  // 4 · Genghis sent three envoys to demand the governor be punished.
  { const st = cut_(3), th = Wd('three', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.12, note: 'three envoys walk toward the shah, who waits in his gold crown', draw(lt, d, t) {
      khwarazmiaMap();
      K.figure({ x: 720, y: 1050, h: 280, role: 'king', dir: -1 });
      for (let i = 0; i < 3; i++) {
        K.figure({ x: 440 + i * 70, y: 1060 + (i % 2) * 20, h: 190, role: i === 1 ? 'scholar' : 'merchant', dir: 1, walk: t * 6 });
      }
      if (lt > th) K.slip('THREE ENVOYS', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 5 · The shah killed one envoy and shaved the other two.
  { const st = cut_(4), ki = Wd('killed', 4) - st;
    add({ id: 'S05', at: st, cam: [650, 1000], zoom: 0.14, note: 'the shah stands over a fallen envoy, a broken seal beside him', draw(lt, d, t) {
      khwarazmiaMap({ cityLabels: false });
      K.figure({ x: 720, y: 1000, h: 280, role: 'king', dir: -1, arm: 50 });
      ctx.save(); ctx.translate(540, 1120); ctx.rotate(1.2);
      K.figure({ x: 0, y: 0, h: 200, role: 'merchant', dir: 1 });
      ctx.restore();
      K.seal(620, 900, eob(seg(lt, 0.2, 0.5)), 'X');
      if (lt > ki) K.slip('ONE ENVOY KILLED', 540, 1490, eob(seg(lt, ki, ki + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ki, 'thud'); }

  // 6 · To Genghis, an ambassador was sacred and untouchable.
  { const st = cut_(5), sa = Wd('sacred', 5) - st;
    add({ id: 'S06', at: st, cam: [700, 700], zoom: 0.13, note: 'Genghis Khan on horseback, a gold seal glowing above him', draw(lt, d, t) {
      khwarazmiaMap();
      mountedKhan(700, 760);
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      K.seal(700, 480, 1, 'G');
      ctx.restore();
      if (lt > sa) K.slip('SACRED AND UNTOUCHABLE', 540, 1490, eob(seg(lt, sa, sa + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + sa, 'pop'); }

  // 7 · He turned his whole army west and marched on Khwarazmia.
  { const st = cut_(6), ar = Wd('army', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.11, note: 'crimson route sweeps from the steppe to Otrar, horsemen ride behind it', draw(lt, d, t) {
      khwarazmiaMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ARMY_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(ARMY_ROUTE, pp); horse(sx, sy + 30, 0.8, 1); K.figure({ x: sx, y: sy, h: 160, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > ar) K.slip('THE WHOLE ARMY', 540, 1490, eob(seg(lt, ar, ar + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ar, 'pop'); }

  // 8 · Otrar fell after five months, and its governor was taken alive.
  { const st = cut_(7), fe = Wd('fell', 7) - st;
    add({ id: 'S08', at: st, cam: [330, 800], zoom: 0.15, note: 'Otrar on the map, its east wall crumbles into paper pieces', draw(lt, d, t) {
      khwarazmiaMap({ otrarCrumble: eob(seg(lt, 0.3, 0.8)) });
      if (lt > fe) K.slip('OTRAR FELL', 540, 1490, eob(seg(lt, fe, fe + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fe, 'thud'); }

  // 9 · Bukhara and Samarkand fell, one city after another.
  { const st = cut_(8), bu = Wd('bukhara', 8) - st;
    add({ id: 'S09', at: st, cam: [480, 1080], zoom: 0.13, note: 'the banners of Bukhara and Samarkand fall one after the other', draw(lt, d, t) {
      khwarazmiaMap();
      const drop1 = eio(seg(lt, 0.15, 0.5));
      ctx.save(); ctx.translate(430, 1010); ctx.rotate(drop1 * 1.2); ctx.globalAlpha = 1 - drop1 * 0.7;
      line([[0, 0], [0, -80]], P.ink, 5);
      cut(P_poly([[0, -80], [55, -66], [0, -52]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      const drop2 = eio(seg(lt, 0.45, 0.8));
      ctx.save(); ctx.translate(540, 1050); ctx.rotate(drop2 * 1.2); ctx.globalAlpha = 1 - drop2 * 0.7;
      line([[0, 0], [0, -80]], P.ink, 5);
      cut(P_poly([[0, -80], [55, -66], [0, -52]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > bu) K.slip('BUKHARA AND SAMARKAND', 540, 1490, eob(seg(lt, bu, bu + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'thud'); }

  // 10 · The shah fled and died alone on an island in the Caspian Sea.
  { const st = cut_(9), di = Wd('died', 9) - st;
    add({ id: 'S10', at: st, cam: [350, 1200], zoom: 0.13, note: 'a lone paper ship sails to the island in the Caspian Sea', draw(lt, d, t) {
      khwarazmiaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(SHAH_ROUTE, p);
      K.ship(sx, sy, 0.2, clamp(sa, -0.3, 0.3));
      K.figure({ x: 210, y: 1230, h: 120, role: 'king', dir: 1 });
      if (lt > di) K.slip('DIED ALONE', 540, 1490, eob(seg(lt, di, di + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + di, 'pop'); }

  // 11 · In two years, an empire that ruled Central Asia was gone.
  { const st = cut_(10), go = Wd('gone', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1218 to 1221, Khwarazmia fades from the map', draw(lt, d, t) {
      khwarazmiaMap({ fadeEmpire: eio(seg(lt, 0.2, 0.8)) });
      K.timeline([1218, 1219, 1220, 1221], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 3);
      if (lt > go) K.slip('AN EMPIRE GONE', 540, 1490, eob(seg(lt, go, go + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + go, 'pop'); }

  // 12 · So remember, never kill the messenger.
  { const st = cut_(11), me = Wd('messenger', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a gold seal settles over the empty steppe', draw(lt, d, t) {
      khwarazmiaMap({ cityLabels: false });
      K.seal(880, 400, lt > me ? eob(seg(lt, me, me + 0.3)) * 1.1 : 0, 'G');
      if (lt > me) K.slip('NEVER KILL THE MESSENGER', 540, 1490, eob(seg(lt, me, me + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + me, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
