// ONE SPEECH STARTED TWO HUNDRED YEARS OF WAR — THE CRUSADES. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the medieval Mediterranean: western Europe top-left, the sea in the middle,
// Anatolia and Constantinople upper-right, the Levant coast lower-right with
// Jerusalem and Acre. One speech at Clermont sends armies marching two
// thousand miles; kingdoms rise, Saladin takes the city back, Richard fails
// to retake it, and Acre falls in 1291 — but Jerusalem still stands.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Europe (France)
// sits top-left, Anatolia upper-right with Constantinople at its west edge,
// the Levant coast runs down the right side, Jerusalem inland at (905,1180),
// Acre on the coast at (975,1000). The march route runs Clermont →
// Constantinople → Antioch → down the coast → Jerusalem.
const EUROPE = [[95, 490], [430, 490], [470, 620], [400, 760], [220, 790], [95, 680]];
const ANATOLIA = [[640, 500], [990, 495], [1005, 620], [920, 690], [720, 670], [640, 600]];
const LEVANT = [[860, 700], [1005, 700], [1005, 1330], [880, 1330], [835, 1150], [835, 850]];
const MARCH_ROUTE = [[285, 635], [500, 600], [685, 585], [760, 660], [880, 800], [930, 950], [905, 1150]];
const SALADIN_ROUTE = [[900, 1030], [910, 1090], [905, 1140]];
const SHIP_PATH = [[300, 1150], [480, 1100], [700, 1030], [880, 980]];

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

// A thin gold line drawn progressively along pts (the single line from Clermont).
function goldRoute(pts, p) {
  const lens = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); tot += l; }
  let left = tot * clamp(p);
  ctx.save(); ctx.strokeStyle = P.gold; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const k = Math.min(1, left / lens[i - 1]);
    ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k));
    left -= lens[i - 1];
  }
  ctx.stroke(); ctx.restore();
}

// Jerusalem: square walls, four corner towers, a gold dome. Banner is drawn
// separately by the shots that need one.
function jerusalemWalls(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-55, -55, 110, 110, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-55, -55, 110, 110);
  for (const [tx, ty] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) cut(P_circ(tx, ty, 16), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(() => { ctx.beginPath(); ctx.arc(0, 5, 26, Math.PI, TAU); ctx.closePath(); }, P.gold, { shadow: 0.5, edge: 3 });
  cut(P_rr(-26, 5, 52, 40, 4), P.stone, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A banner pole rising from the top of the walls at (x, y); sc 0..1 pops it in.
function jerusalemBanner(x, y, color, sc) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  line([[0, 0], [0, -95]], P.ink, 5);
  cut(P_poly([[0, -95], [70, -78], [0, -60]]), color, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Acre: small square harbour walls. crumble 0..1 opens a gap on the east wall
// and drops paper pieces of it.
function acreWalls(x, y, crumble = 0) {
  ctx.save(); ctx.translate(x, y);
  cut(P_rr(-40, -40, 80, 80, 5), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  const g0 = -20, g1 = 24;
  line([[-40, -40], [40, -40]]);
  line([[-40, -40], [-40, 40]]);
  line([[-40, 40], [40, 40]]);
  if (crumble <= 0) line([[40, -40], [40, 40]]);
  else { line([[40, -40], [40, g0]]); line([[40, g1], [40, 40]]); }
  for (const [tx, ty] of [[-40, -40], [40, -40], [-40, 40], [40, 40]]) cut(P_circ(tx, ty, 12), P.stoneDark, { shadow: 0.5, edge: 3 });
  if (crumble > 0) {
    for (let i = 0; i < 4; i++) {
      const fy = -20 + i * 14 + crumble * 70;
      const fx = 40 + ((i % 2) ? 18 : -8) * crumble;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(crumble * (i % 2 ? 0.8 : -0.8));
      cut(P_rr(-12, -8, 24, 16, 3), P.stoneDark, { shadow: 0.4, edge: 2 });
      ctx.restore();
    }
  }
  ctx.restore();
}

function crown(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-30, 12], [-30, -12], [-15, 2], [0, -16], [15, 2], [30, -12], [30, 12]]), P.gold, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

function cross(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-14, 0], [14, 0]], P.gold, 6);
  line([[0, -18], [0, 14]], P.gold, 6);
  ctx.restore();
}

function crossedSwords(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-70, -60], [70, 60]], P.ink, 9);
  line([[70, -60], [-70, 60]], P.ink, 9);
  cut(P_rr(-84, 48, 28, 14, 5), P.gold, { shadow: 0.4, edge: 2 });
  cut(P_rr(56, 48, 28, 14, 5), P.gold, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

function deadTree(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -90]], '#5E4630', 10);
  line([[0, -50], [-45, -95]], '#5E4630', 6);
  line([[0, -65], [40, -110]], '#5E4630', 6);
  line([[0, -80], [-15, -125]], '#5E4630', 5);
  ctx.restore();
}

function bowl(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-26, -8], [26, -8], [16, 14], [-16, 14]]), P.sepia, { shadow: 0.4, edge: 3 });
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

// Saladin on horseback: horse first, then a robed figure seated on the
// saddle, a gold turban drawn over the crown.
function mountedSaladin(x, y) {
  horse(x, y, 1.0, 1);
  K.figure({ x, y: y - 25, h: 200, role: 'king', dir: 1 });
  cut(P_circ(x, y - 200, 34), P.gold, { shadow: 0.5, edge: 4 });
  circle(x, y - 208, 6, P.crimson);
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// banner: null | 'gold' | 'green' — the flag over Jerusalem's walls.
// cityLabels=false hides the small place labels where a shot is busy.
function crusadesMap(o = {}) {
  const { banner = null, acreCrumble = 0, seaLabel = true, cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(EUROPE), P.land, { shadow: 0.7, edge: 5 });
  K.label('FRANCE', 280, 540, 22);
  circle(285, 635, 9, P.crimson);
  if (cityLabels) K.label('CLERMONT', 285, 700, 16);
  cut(P_poly(ANATOLIA), P.land, { shadow: 0.7, edge: 5 });
  K.label('ANATOLIA', 870, 545, 18);
  circle(685, 585, 9, P.crimson);
  if (cityLabels) K.label('CONSTANTINOPLE', 660, 530, 16);
  cut(P_poly(LEVANT), P.land, { shadow: 0.7, edge: 5 });
  if (seaLabel) K.label('MEDITERRANEAN SEA', 480, 1350, 20);
  jerusalemWalls(905, 1180, 1);
  if (cityLabels) K.label('JERUSALEM', 905, 1255, 20);
  acreWalls(975, 1000, acreCrumble);
  if (cityLabels) K.label('ACRE', 975, 1055, 16);
  if (cityLabels) K.label('LEVANT', 920, 1315, 18);
  if (banner === 'gold') jerusalemBanner(905, 1125, P.gold, 1);
  if (banner === 'green') jerusalemBanner(905, 1125, P.green, 1);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · One speech. Two hundred years of war.
  { const st = Wd('speech', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map from Europe to the Holy Land, a single gold line starts at Clermont', draw(lt, d, t) {
      crusadesMap();
      goldRoute(MARCH_ROUTE, eio(clamp(lt / (d * 0.9))));
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(285, 635, 13, P.gold);
      ctx.restore();
      if (lt > st) K.slip('ONE SPEECH', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In ten ninety-five, a pope promised forgiveness to all who marched.
  { const st = cut_(1), fo = Wd('forgiveness', 1) - st;
    add({ id: 'S02', at: st, cam: [400, 700], zoom: 0.14, note: 'Pope Urban II addresses a crowd at Clermont, 1095 ribbon', draw(lt, d, t) {
      crusadesMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 430, y: 900, h: 300, role: 'scholar', dir: 1, arm: 50 });
      ctx.restore();
      // gold mitre over the scholar's cap (head centre ~y 647)
      ctx.save(); ctx.globalAlpha = ms;
      ctx.translate(430, 647);
      cut(P_poly([[-36, 8], [0, -82], [36, 8]]), P.gold, { shadow: 0.5, edge: 3 });
      circle(0, -30, 7, P.crimson);
      ctx.restore();
      // the crowd, listening
      K.figure({ x: 290, y: 960, h: 200, role: 'worker', dir: 1 });
      K.figure({ x: 580, y: 960, h: 200, role: 'merchant', dir: -1 });
      K.figure({ x: 690, y: 970, h: 180, role: 'guard', dir: -1 });
      K.ribbon('1095', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > fo) K.slip('POPE URBAN II', 540, 1490, eob(seg(lt, fo, fo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 3 · Peasants, knights, and kings walked two thousand miles.
  { const st = cut_(2), th = Wd('thousand', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.11, note: 'crimson route snakes from France through Constantinople toward Jerusalem, figures march', draw(lt, d, t) {
      crusadesMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(MARCH_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(MARCH_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > th) K.slip('TWO THOUSAND MILES', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + th, 'pop'); }

  // 4 · Hunger and sickness stalked them, mile after mile.
  { const st = cut_(3), si = Wd('sickness', 3) - st;
    add({ id: 'S04', at: st, cam: [700, 700], zoom: 0.13, note: 'the route fades, a withered tree and empty bowls by the roadside, the march slows', draw(lt, d, t) {
      crusadesMap();
      ctx.save(); ctx.globalAlpha = 0.45;
      K.dashedRoute(MARCH_ROUTE, 0.9);
      ctx.restore();
      deadTree(820, 615);
      bowl(790, 650);
      bowl(850, 640);
      K.figure({ x: 600, y: 640, h: 170, role: 'guard', dir: 1, walk: t * 2 });
      K.figure({ x: 740, y: 660, h: 160, role: 'worker', dir: 1, walk: t * 2 + 1 });
      if (lt > si) K.slip('MILE AFTER MILE', 540, 1490, eob(seg(lt, si, si + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + si, 'pop'); }

  // 5 · In ten ninety-nine, they reached Jerusalem — and took it.
  { const st = cut_(4), tk = Wd('took', 4) - st;
    add({ id: 'S05', at: st, cam: [900, 1150], zoom: 0.15, note: 'Jerusalem on the map, a gold banner rises over its walls', draw(lt, d, t) {
      crusadesMap();
      jerusalemBanner(905, 1125, P.gold, eob(seg(lt, 0.15, 0.5)));
      if (lt > tk) K.slip('15 JULY 1099', 540, 1490, eob(seg(lt, tk, tk + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tk, 'thud'); }

  // 6 · They built kingdoms far from home.
  { const st = cut_(5), ki = Wd('kingdoms', 5) - st;
    add({ id: 'S06', at: st, cam: [900, 1000], zoom: 0.12, note: 'four gold crowns appear along the coast: Edessa, Antioch, Tripoli, Jerusalem', draw(lt, d, t) {
      crusadesMap();
      const spots = [
        { x: 855, y: 765, tx: 'EDESSA', lx: 855, ly: 803, a: 0.1 },
        { x: 905, y: 840, tx: 'ANTIOCH', lx: 905, ly: 878, a: 0.22 },
        { x: 945, y: 895, tx: 'TRIPOLI', lx: 945, ly: 930, a: 0.34 },
        { x: 905, y: 1110, tx: null, lx: 0, ly: 0, a: 0.46 },
      ];
      for (const s of spots) {
        const sc = eob(seg(lt, s.a, s.a + 0.25));
        crown(s.x, s.y, sc);
        if (s.tx) { ctx.save(); ctx.globalAlpha = sc; K.label(s.tx, s.lx, s.ly, 16); ctx.restore(); }
      }
      if (lt > ki) K.slip('FOUR KINGDOMS', 540, 1490, eob(seg(lt, ki, ki + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ki, 'pop'); }

  // 7 · Then came Saladin, and in eleven eighty-seven the city fell.
  { const st = cut_(6), fe = Wd('fell', 6) - st;
    add({ id: 'S07', at: st, cam: [880, 1080], zoom: 0.13, note: 'Saladin on horseback, arrows sweep to Jerusalem, the gold banner falls and a green one rises', draw(lt, d, t) {
      crusadesMap();
      mountedSaladin(870, 1010);
      const p = eio(clamp(lt / (d * 0.8)));
      const head = K.dashedRoute(SALADIN_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      // the gold banner falls
      const drop = eio(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.translate(905, 1125); ctx.rotate(drop * 1.2); ctx.globalAlpha = 1 - drop * 0.7;
      line([[0, 0], [0, -95]], P.ink, 5);
      cut(P_poly([[0, -95], [70, -78], [0, -60]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      // a green banner rises in its place
      jerusalemBanner(905, 1125, P.green, eob(seg(lt, 0.55, 0.9)));
      if (lt > fe) K.slip('2 OCTOBER 1187', 540, 1490, eob(seg(lt, fe, fe + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + fe, 'thud'); }

  // 8 · Richard the Lionheart sailed to take it back.
  { const st = cut_(7), li = Wd('lionheart', 7) - st;
    add({ id: 'S08', at: st, cam: [600, 1050], zoom: 0.13, note: 'paper ships sail across the Mediterranean toward Acre, Richard leads', draw(lt, d, t) {
      crusadesMap({ seaLabel: false });
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(SHIP_PATH, p);
      K.ship(sx, sy, 0.32, clamp(sa, -0.2, 0.2));
      const pp = clamp(p - 0.25);
      if (pp > 0) { const [tx, ty, ta] = pathPt(SHIP_PATH, pp); K.ship(tx, ty, 0.25, clamp(ta, -0.2, 0.2)); }
      if (lt > li) K.slip('RICHARD THE LIONHEART', 540, 1490, eob(seg(lt, li, li + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + li, 'pop'); }

  // 9 · Three years of war — and he never retook the city.
  { const st = cut_(8), ne = Wd('never', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.12, note: 'timeline 1189 to 1192, two swords cross, Jerusalem stays beyond reach', draw(lt, d, t) {
      crusadesMap();
      crossedSwords(540, 760, eob(seg(lt, 0.1, 0.4)));
      jerusalemWalls(880, 720, 0.7);
      K.label('JERUSALEM', 880, 790, 16);
      ctx.save(); ctx.globalAlpha = 0.5;
      K.dashedRoute([[900, 950], [890, 860], [882, 800]], 0.55);
      ctx.restore();
      K.timeline([1189, 1190, 1191, 1192], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 3);
      if (lt > ne) K.slip('NEVER RETOOK IT', 540, 1490, eob(seg(lt, ne, ne + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'pop'); }

  // 10 · In twelve ninety-one, Acre fell. The dream was over.
  { const st = cut_(9), ov = Wd('over', 9) - st;
    add({ id: 'S10', at: st, cam: [960, 1000], zoom: 0.15, note: 'Acre on the coast, its walls crumble and its banner falls', draw(lt, d, t) {
      crusadesMap({ acreCrumble: eob(seg(lt, 0.3, 0.8)) });
      const drop = eio(seg(lt, 0.25, 0.75));
      ctx.save(); ctx.translate(975, 960); ctx.rotate(drop * 1.1); ctx.globalAlpha = 1 - drop * 0.7;
      line([[0, 0], [0, -80]], P.ink, 5);
      cut(P_poly([[0, -80], [55, -66], [0, -52]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > ov) K.slip('18 MAY 1291', 540, 1490, eob(seg(lt, ov, ov + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ov, 'thud'); }

  // 11 · Two hundred years, nine crusades, for one city.
  { const st = cut_(10), cr = Wd('crusades', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1095 to 1291 stretches across the map, nine small crosses along it', draw(lt, d, t) {
      crusadesMap();
      K.timeline([1095, 1150, 1200, 1250, 1291], 120, 950, 840, eio(clamp(lt / (d * 0.85))), 4);
      for (let i = 0; i < 9; i++) {
        const cx = 120 + 840 * i / 8;
        cross(cx, 950, eob(seg(lt, 0.05 + i * 0.06, 0.25 + i * 0.06)) * 0.75);
      }
      if (lt > cr) K.slip('NINE CRUSADES', 540, 1490, eob(seg(lt, cr, cr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'pop'); }

  // 12 · So remember, the city outlasted them all.
  { const st = cut_(11), ou = Wd('outlasted', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, Jerusalem still standing, the crusader banners gone', draw(lt, d, t) {
      crusadesMap();
      K.seal(880, 400, lt > ou ? eob(seg(lt, ou, ou + 0.3)) * 1.1 : 0, 'J');
      if (lt > ou) K.slip('JERUSALEM STANDS', 540, 1490, eob(seg(lt, ou, ou + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ou, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
