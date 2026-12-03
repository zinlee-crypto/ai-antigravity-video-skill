// CONSTANTINOPLE'S WALLS HAD NEVER FALLEN. THEN A TWENTY-ONE-YEAR-OLD BROUGHT A CANNON. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Constantinople in 1453: the city sits on its peninsula between the Golden Horn
// (north) and the Sea of Marmara (south), the Bosphorus to the east, and the triple
// Theodosian Walls guarding the land side to the west. Mehmed's army camps outside
// the walls, Orban's great cannon is dragged up, and seventy ships cross a hill.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The city peninsula
// fills the middle, the Golden Horn is the water gap north of it, Galata sits
// across the Horn, the Bosphorus runs down the right edge, the hill behind
// Galata is the overland ship route, and the triple walls stand on the west.
const CITY = [[470, 800], [700, 740], [870, 790], [930, 960], [890, 1160], [720, 1270], [540, 1250], [460, 1010]];
const GALATA = [[810, 530], [970, 510], [1010, 570], [960, 630], [850, 625], [800, 580]];
const HILL = [[790, 450], [990, 440], [1010, 500], [920, 530], [810, 520]];
const OVERLAND = [[1005, 590], [950, 520], [870, 495], [810, 520], [790, 600], [785, 665]];
const ARMY_ROUTE = [[180, 1000], [300, 1000], [455, 1000]];
const CANNON_ROUTE = [[190, 1080], [320, 1060], [455, 1040]];
const CHAIN = [[930, 765], [955, 635]];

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

function ox(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 55, 30, '#5E4630');
  circle(58, -10, 20, '#5E4630');
  line([[50, -26], [38, -44]], P.edge, 5);
  line([[64, -28], [72, -46]], P.edge, 5);
  line([[-40, 20], [-40, 42]], P.ink, 7);
  line([[40, 20], [40, 42]], P.ink, 7);
  ctx.restore();
}

function cannon(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-90, -22, 180, 44, 20), '#5E4630', { shadow: 0.6, edge: 4 });
  cut(P_circ(92, 0, 26), '#4A3A2C', { shadow: 0.5, edge: 3 });
  cut(P_circ(-92, 0, 20), '#4A3A2C', { shadow: 0.4, edge: 3 });
  circle(-45, 34, 16, P.ink);
  circle(45, 34, 16, P.ink);
  ctx.restore();
}

// The triple Theodosian Walls: three gold lines on the west edge of the city.
// crumble 0..1 opens a gap (y 950-1080) and drops paper pieces of the wall.
function drawWalls(crumble = 0) {
  const g0 = 950, g1 = 1080;
  for (const wx of [452, 468, 484]) {
    if (crumble <= 0) line([[wx, 805], [wx, 1235]], P.gold, 6);
    else { line([[wx, 805], [wx, g0]], P.gold, 6); line([[wx, g1], [wx, 1235]], P.gold, 6); }
  }
  for (const wy of [900, 1050, 1180]) {
    if (crumble <= 0 || wy < g0 || wy > g1) cut(P_rr(468 - 14, wy - 14, 28, 28, 4), P.gold, { shadow: 0.5, edge: 3 });
  }
  if (crumble > 0) {
    for (let i = 0; i < 5; i++) {
      const fy = g0 + i * 26 + crumble * 90;
      const fx = 468 + ((i % 2) ? 26 : -26) * crumble;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(crumble * (i % 2 ? 0.9 : -0.9));
      cut(P_rr(-16, -10, 32, 20, 3), P.gold, { shadow: 0.4, edge: 2 });
      ctx.restore();
    }
  }
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// cityLabel=false hides the CONSTANTINOPLE label where a figure stands on it.
function constantinopleMap(o = {}) {
  const { walls = true, crumble = 0, chain = false, camp = false, hill = false, cityLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  if (hill) {
    cut(P_poly(HILL), P.forest, { shadow: 0.5, edge: 5 });
    K.label('THE HILL', 890, 468, 18);
  }
  cut(P_poly(GALATA), P.land, { shadow: 0.7, edge: 5 });
  K.label('GALATA', 900, 575, 24);
  cut(P_poly(CITY), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabel) K.label('CONSTANTINOPLE', 690, 1010, 28);
  K.label('GOLDEN HORN', 840, 695, 20);
  K.label('BOSPHORUS', 960, 880, 18);
  K.label('SEA OF MARMARA', 700, 1400, 22);
  if (walls) drawWalls(crumble);
  if (chain) {
    for (let i = 0; i <= 8; i++) {
      const q = i / 8;
      circle(lerp(CHAIN[0][0], CHAIN[1][0], q), lerp(CHAIN[0][1], CHAIN[1][1], q), 7, P.ink);
    }
  }
  if (camp) {
    tent(210, 900, 0.85); tent(250, 1210, 0.9); tent(350, 1220, 0.85);
    K.label('OTTOMAN CAMP', 300, 1290, 22);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if the strongest walls on earth never fell?
  { const st = Wd('strongest', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Constantinople, the triple walls glow gold', draw(lt, d, t) {
      constantinopleMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      for (const wx of [452, 468, 484]) line([[wx, 805], [wx, 1235]], P.gold, 10);
      ctx.restore();
      if (lt > st) K.slip('THE STRONGEST WALLS', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · That was Constantinople, and a twenty-one-year-old wanted it.
  { const st = cut_(1), tw = Wd('twenty', 1) - st;
    add({ id: 'S02', at: st, cam: [620, 950], zoom: 0.13, note: 'young Mehmed in a crimson turban appears over the map, 1453 ribbon', draw(lt, d, t) {
      constantinopleMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 620, y: 980, h: 300, role: 'king', dir: 1 });
      // crimson turban over the crown (head centre ~y 727, crown top ~y 661)
      cut(P_circ(620, 708, 48), P.crimson, { shadow: 0.5, edge: 4 });
      circle(620, 690, 8, P.gold);
      ctx.restore();
      K.ribbon('1453', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > tw) K.slip('MEHMED II, AGE 21', 540, 1490, eob(seg(lt, tw, tw + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'pop'); }

  // 3 · Mehmed brought seventy thousand men against eight thousand defenders.
  { const st = cut_(2), se = Wd('seventy', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.11, note: 'crimson arrow sweeps from the Ottoman camp to the walls, soldiers march', draw(lt, d, t) {
      constantinopleMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ARMY_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(ARMY_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > se) K.slip('SEVENTY THOUSAND', 540, 1490, eob(seg(lt, se, se + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 4 · But his real weapon was a cannon-maker named Orban.
  { const st = cut_(3), or = Wd('orban', 3) - st;
    add({ id: 'S04', at: st, cam: [650, 990], zoom: 0.14, note: 'Orban at his smithy, hammer striking, sparks flying', draw(lt, d, t) {
      constantinopleMap();
      K.figure({ x: 620, y: 990, h: 280, role: 'worker', dir: 1, arm: 20 + 40 * Math.abs(Math.sin(t * 4)) });
      // anvil
      cut(P_rr(700, 1030, 110, 30, 6), '#4A3A2C', { shadow: 0.6, edge: 3 });
      cut(P_rr(740, 1060, 30, 60, 4), '#4A3A2C', { shadow: 0.5, edge: 3 });
      // hammer striking the anvil
      const ha = 0.15 + 0.75 * Math.abs(Math.sin(t * 4));
      ctx.save(); ctx.translate(745, 1035); ctx.rotate(ha);
      line([[0, 0], [0, -70]], P.ink, 8);
      cut(P_rr(-22, -92, 44, 22, 6), P.ink, { shadow: 0.4, edge: 2 });
      ctx.restore();
      // sparks
      for (let i = 0; i < 5; i++) {
        const sx = 745 + Math.sin(t * 6 + i * 2.1) * 42;
        const sy = 1025 - ((t * 90 + i * 37) % 70);
        ctx.save(); ctx.globalAlpha = 0.9; circle(sx, sy, 5, P.gold); ctx.restore();
      }
      if (lt > or) K.slip('ORBAN, CANNON-MAKER', 540, 1490, eob(seg(lt, or, or + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + or, 'pop'); }

  // 5 · Orban offered it to the emperor, but the emperor could not pay.
  { const st = cut_(4), pa = Wd('pay', 4) - st;
    add({ id: 'S05', at: st, cam: [630, 1000], zoom: 0.13, note: 'Orban offers a small cannon to the crowned emperor, who shows an empty purse', draw(lt, d, t) {
      constantinopleMap({ cityLabel: false });
      K.figure({ x: 480, y: 1050, h: 260, role: 'worker', dir: 1, arm: 45 });
      cannon(630, 1120, 0.55);
      K.figure({ x: 780, y: 1050, h: 280, role: 'king', dir: -1, arm: 30 });
      // the empty purse, open, just below the emperor's outstretched hand
      ctx.save(); ctx.translate(705, 945); ctx.rotate(-0.5);
      cut(P_rr(-30, -20, 60, 40, 10), P.wine, { shadow: 0.5, edge: 3 });
      circle(0, -20, 10, P.parch);
      ctx.restore();
      if (lt > pa) K.slip('COULD NOT PAY', 540, 1490, eob(seg(lt, pa, pa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pa, 'pop'); }

  // 6 · Orban sold it to Mehmed, and sixty oxen dragged it.
  { const st = cut_(5), ox2 = Wd('oxen', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1050], zoom: 0.12, note: 'the great cannon rolls on a cart along a crimson route, pulled by oxen', draw(lt, d, t) {
      constantinopleMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.9)));
      const head = K.dashedRoute(CANNON_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [cx, cy] = pathPt(CANNON_ROUTE, clamp(p - 0.06));
      const [oxX, oxY] = pathPt(CANNON_ROUTE, clamp(p + 0.02));
      // cart with the cannon on it
      ctx.save(); ctx.translate(cx, cy + 40);
      cut(P_rr(-60, -8, 120, 18, 6), P.sepia, { shadow: 0.5, edge: 3 });
      circle(-35, 16, 14, P.ink); circle(35, 16, 14, P.ink);
      ctx.restore();
      cannon(cx, cy + 12, 0.6);
      ox(oxX + 40, oxY + 30, 0.8);
      ox(oxX + 110, oxY + 34, 0.75);
      if (lt > ox2) K.slip('SIXTY OXEN', 540, 1490, eob(seg(lt, ox2, ox2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ox2, 'pop'); }

  // 7 · Twenty-seven feet long, firing stones heavier than a man.
  { const st = cut_(6), tw = Wd('twenty', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.16, note: 'close-up of the giant bronze bombard, a stone ball rolls into the barrel', draw(lt, d, t) {
      constantinopleMap({ cityLabel: false });
      cannon(540, 980, 1.7);
      const bx = lerp(880, 700, eob(seg(lt, 0.2, 0.7)));
      circle(bx, 980, 48, P.stoneDark);
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, 980, 48, 0, TAU); ctx.stroke(); ctx.restore();
      if (lt > tw) K.slip('TWENTY-SEVEN FEET LONG', 540, 1490, eob(seg(lt, tw, tw + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.5 }); }

  // 8 · A chain blocked his ships, so he carried them over land.
  { const st = cut_(7), ch = Wd('chain', 7) - st;
    add({ id: 'S08', at: st, cam: [850, 700], zoom: 0.15, note: 'the Golden Horn, the great iron chain across its mouth, Ottoman ships waiting outside', draw(lt, d, t) {
      constantinopleMap({ chain: true });
      K.ship(970, 720, 0.12, 0.08);
      K.ship(975, 800, 0.12, -0.06);
      if (lt > ch) K.slip('THE GREAT CHAIN', 540, 1490, eob(seg(lt, ch, ch + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'pop'); }

  // 9 · Seventy ships sailed over a hill on greased logs.
  { const st = cut_(8), se = Wd('seventy', 8) - st;
    add({ id: 'S09', at: st, cam: [870, 560], zoom: 0.14, note: 'paper ships slide over the green hill on greased logs, sails up', draw(lt, d, t) {
      constantinopleMap({ hill: true });
      const p = eio(clamp(lt / (d * 0.85)));
      // greased logs under the route
      for (let i = 0; i < 9; i++) {
        const [lx, ly, la] = pathPt(OVERLAND, i / 8);
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(la + Math.PI / 2);
        line([[-18, 0], [18, 0]], '#5E4630', 6);
        ctx.restore();
      }
      K.dashedRoute(OVERLAND, p);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.3);
        if (pp > 0) { const [sx, sy, sa] = pathPt(OVERLAND, pp); K.ship(sx, sy, 0.16, clamp(sa, -0.35, 0.35)); }
      }
      if (lt > se) K.slip('SEVENTY SHIPS', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 10 · On the twenty-ninth of May, the walls fell.
  { const st = cut_(9), wa = Wd('walls', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'gold ribbon 29 MAY 1453, part of the wall crumbles into paper pieces', draw(lt, d, t) {
      constantinopleMap({ crumble: eob(seg(lt, 0.3, 0.8)) });
      K.ribbon('29 MAY 1453', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > wa) K.slip('THE WALLS FELL', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'thud'); }

  // 11 · The last emperor died fighting, and the empire was gone.
  { const st = cut_(10), em = Wd('emperor', 10) - st;
    add({ id: 'S11', at: st, cam: [700, 1050], zoom: 0.13, note: 'the last emperor falls, his purple banner drops', draw(lt, d, t) {
      constantinopleMap({ cityLabel: false });
      const fall = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.translate(650, 1180); ctx.rotate(fall * 0.9);
      K.figure({ x: 0, y: 0, h: 280, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      // the purple banner drops
      const by = 950 + fall * 170;
      line([[800, 1150], [800, 930]], P.ink, 6);
      ctx.save(); ctx.translate(800, by); ctx.rotate(0.15 + fall * 0.5);
      cut(P_poly([[0, 0], [90, -25], [0, -50]]), P.wine, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > em) K.slip('THE LAST EMPEROR', 540, 1490, eob(seg(lt, em, em + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + em, 'thud'); }

  // 12 · So remember, no wall lasts forever.
  { const st = cut_(11), fo = Wd('forever', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a crimson banner settles over the city, the wall rebuilds and crumbles again', draw(lt, d, t) {
      const loop = Math.abs(Math.sin(t * 0.9));
      constantinopleMap({ cityLabel: false, crumble: loop * 0.85 });
      // the crimson banner over the city
      const bs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = bs;
      line([[690, 1120], [690, 880]], P.ink, 6);
      ctx.save(); ctx.translate(690, 890); ctx.scale(1 + 0.08 * Math.sin(t * 3), 1);
      cut(P_poly([[0, 0], [110, -28], [0, -56]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      ctx.restore();
      K.seal(880, 400, lt > fo ? eob(seg(lt, fo, fo + 0.3)) * 1.1 : 0, 'C');
      if (lt > fo) K.slip('NO WALL LASTS FOREVER', 540, 1490, eob(seg(lt, fo, fo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
