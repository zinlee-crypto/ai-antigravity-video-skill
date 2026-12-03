// THE CHAIN STOPPED HIS FLEET. SO HE SAILED SEVENTY SHIPS OVER A HILL. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Constantinople in 1453: the city sits on its peninsula between the Golden Horn
// (north) and the Sea of Marmara (south), the Bosphorus to the east, and the triple
// Theodosian Walls guarding the land side to the west. This video is about the
// ships, not the cannon: a great iron chain bars the Golden Horn, so Mehmed has
// seventy ships hauled overland on greased logs, over the hill behind Galata,
// and into the harbour behind the chain. (A fresh standalone video — the older
// constantinople-1453 video told the cannon story instead.)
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

// Greased logs laid across the overland route: short crosswise timbers.
function logsAlong(pts, n = 9) {
  for (let i = 0; i < n; i++) {
    const [lx, ly, la] = pathPt(pts, i / (n - 1));
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(la + Math.PI / 2);
    line([[-18, 0], [18, 0]], '#5E4630', 6);
    ctx.restore();
  }
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// hornLabel=false hides the GOLDEN HORN label where ships sail over it.
function constantinopleMap(o = {}) {
  const { walls = true, crumble = 0, chain = false, hill = false, cityLabel = true, hornLabel = true } = o;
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
  if (hornLabel) K.label('GOLDEN HORN', 840, 695, 20);
  K.label('BOSPHORUS', 960, 880, 18);
  K.label('SEA OF MARMARA', 700, 1400, 22);
  if (walls) drawWalls(crumble);
  if (chain) {
    for (let i = 0; i <= 8; i++) {
      const q = i / 8;
      circle(lerp(CHAIN[0][0], CHAIN[1][0], q), lerp(CHAIN[0][1], CHAIN[1][1], q), 7, P.ink);
    }
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if a fleet sailed over dry land?
  { const st = Wd('fleet', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Constantinople, the Golden Horn shimmers', draw(lt, d, t) {
      constantinopleMap();
      ctx.save(); ctx.globalAlpha = 0.2 + 0.12 * Math.sin(t * 2);
      ctx.fillStyle = P.edge; ctx.fillRect(700, 640, 260, 110);
      ctx.restore();
      if (lt > st) K.slip('SAIL OVER LAND', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In 1453, a twenty-one-year-old wanted Constantinople.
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

  // 3 · His ships could not pass. An iron chain barred the Golden Horn.
  { const st = cut_(2), ch = Wd('chain', 2) - st;
    add({ id: 'S03', at: st, cam: [850, 700], zoom: 0.15, note: 'the great iron chain across the Horn mouth, Ottoman ships waiting outside it', draw(lt, d, t) {
      constantinopleMap({ chain: true });
      K.ship(975, 720, 0.12, 0.08);
      K.ship(980, 800, 0.12, -0.06);
      if (lt > ch) K.slip('THE GREAT CHAIN', 540, 1490, eob(seg(lt, ch, ch + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'pop'); }

  // 4 · The chain floated on logs, too strong to break.
  { const st = cut_(3), sg = Wd('strong', 3) - st;
    add({ id: 'S04', at: st, cam: [940, 700], zoom: 0.18, note: 'close-up of the chain links floating on wooden booms, a ship bow presses against them', draw(lt, d, t) {
      constantinopleMap({ chain: true });
      for (let i = 0; i <= 8; i++) {
        const q = i / 8;
        circle(lerp(CHAIN[0][0], CHAIN[1][0], q), lerp(CHAIN[0][1], CHAIN[1][1], q), 12, P.ink);
        ctx.save(); ctx.globalAlpha = 0.5;
        cut(P_rr(lerp(CHAIN[0][0], CHAIN[1][0], q) - 16, lerp(CHAIN[0][1], CHAIN[1][1], q) + 8, 32, 12, 4), P.sepia, { shadow: 0.3, edge: 2 });
        ctx.restore();
      }
      K.ship(995, 700, 0.14, 0.1);
      if (lt > sg) K.slip('TOO STRONG TO BREAK', 540, 1490, eob(seg(lt, sg, sg + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sg, 'thud'); }

  // 5 · Mehmed built a road of greased logs over the hill.
  { const st = cut_(4), gr = Wd('greased', 4) - st;
    add({ id: 'S05', at: st, cam: [870, 560], zoom: 0.14, note: 'the green hill behind Galata, greased logs appear one by one along the overland route', draw(lt, d, t) {
      constantinopleMap({ hill: true });
      const n = Math.floor(eio(clamp(lt / (d * 0.8))) * 9) + 1;
      logsAlong(OVERLAND, Math.min(n, 9));
      K.dashedRoute(OVERLAND, eio(clamp(lt / (d * 0.85))));
      if (lt > gr) K.slip('GREASED LOGS', 540, 1490, eob(seg(lt, gr, gr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'pop'); }

  // 6 · On the twenty-second of April, seventy ships left the water.
  { const st = cut_(5), se = Wd('seventy', 5) - st;
    add({ id: 'S06', at: st, cam: [870, 560], zoom: 0.14, note: 'paper ships slide over the green hill on greased logs, sails up, 22 April ribbon', draw(lt, d, t) {
      constantinopleMap({ hill: true });
      const p = eio(clamp(lt / (d * 0.85)));
      logsAlong(OVERLAND, 9);
      K.dashedRoute(OVERLAND, p);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.3);
        if (pp > 0) { const [sx, sy, sa] = pathPt(OVERLAND, pp); K.ship(sx, sy, 0.16, clamp(sa, -0.35, 0.35)); }
      }
      K.ribbon('22 APRIL 1453', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > se) K.slip('SEVENTY SHIPS', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 7 · Oxen and men hauled them over the ridge.
  { const st = cut_(6), oxn = Wd('oxen', 6) - st;
    add({ id: 'S07', at: st, cam: [870, 560], zoom: 0.14, note: 'oxen pull a paper ship on its cradle up the hill, workers push behind it', draw(lt, d, t) {
      constantinopleMap({ hill: true });
      logsAlong(OVERLAND, 9);
      const [sx, sy, sa] = pathPt(OVERLAND, 0.55);
      const [hx, hy] = pathPt(OVERLAND, 0.78);
      const [wx, wy] = pathPt(OVERLAND, 0.35);
      ox(hx + 30, hy + 30, 0.8);
      ox(hx + 100, hy + 34, 0.75);
      K.ship(sx, sy, 0.17, clamp(sa, -0.35, 0.35));
      K.figure({ x: wx, y: wy + 30, h: 150, role: 'worker', dir: 1, walk: t * 8 });
      K.figure({ x: wx - 60, y: wy + 40, h: 140, role: 'worker', dir: 1, walk: t * 8 + 1 });
      if (lt > oxn) K.slip('OXEN AND MEN', 540, 1490, eob(seg(lt, oxn, oxn + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + oxn, 'pop'); }

  // 8 · All night they crept toward the Golden Horn.
  { const st = cut_(7), ni = Wd('night', 7) - st;
    add({ id: 'S08', at: st, cam: [870, 560], zoom: 0.14, note: 'night over the hill, a pale moon, ships creeping down the far slope on the logs', draw(lt, d, t) {
      constantinopleMap({ hill: true });
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#2A2438'; ctx.fillRect(0, 0, W, H); ctx.restore();
      // moon and stars above the map
      circle(180, 280, 42, P.edge);
      circle(165, 268, 10, P.parchDark);
      circle(195, 292, 7, P.parchDark);
      for (const [sx, sy] of [[300, 180], [420, 260], [700, 160], [880, 240], [980, 180], [540, 140]]) circle(sx, sy, 5, P.gold);
      const p = eio(clamp(lt / (d * 0.85)));
      logsAlong(OVERLAND, 9);
      K.dashedRoute(OVERLAND, p);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.35);
        if (pp > 0) { const [sx, sy, sa] = pathPt(OVERLAND, pp); K.ship(sx, sy, 0.15, clamp(sa, -0.35, 0.35)); }
      }
      if (lt > ni) K.slip('ALL NIGHT', 540, 1490, eob(seg(lt, ni, ni + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.6 }); cue(st + ni, 'pop'); }

  // 9 · At dawn, defenders woke to enemy ships inside their harbour.
  { const st = cut_(8), da = Wd('dawn', 8) - st;
    add({ id: 'S09', at: st, cam: [850, 720], zoom: 0.15, note: 'dawn in the Golden Horn, Ottoman ships now float inside the harbour behind the chain, a defender stares', draw(lt, d, t) {
      constantinopleMap({ chain: true, hornLabel: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.ship(820, 700, 0.14, 0.05);
      K.ship(885, 725, 0.14, -0.05);
      ctx.restore();
      K.figure({ x: 700, y: 870, h: 220, role: 'guard', dir: 1, arm: 55 });
      if (lt > da) K.slip('INSIDE THE HARBOUR', 540, 1490, eob(seg(lt, da, da + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop'); }

  // 10 · His great cannon shook the walls. The chain guarded nothing now.
  { const st = cut_(9), ca = Wd('cannon', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.16, note: 'close-up of the giant bronze bombard, a stone ball flies toward the walls', draw(lt, d, t) {
      constantinopleMap({ cityLabel: false });
      cannon(540, 980, 1.6);
      const flash = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
      ctx.save(); ctx.globalAlpha = flash;
      circle(700, 980, 30, P.gold);
      ctx.restore();
      const bx = lerp(720, 500, eio(seg(lt, 0.3, 0.8)));
      circle(bx, 980, 34, P.stoneDark);
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, 980, 34, 0, TAU); ctx.stroke(); ctx.restore();
      if (lt > ca) K.slip('THE GREAT CANNON', 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'boing', { gain: 0.5 }); }

  // 11 · The city fell on the twenty-ninth of May. Its last emperor died fighting.
  { const st = cut_(10), ma = Wd('may', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'gold ribbon 29 MAY 1453, part of the wall crumbles, the last emperor falls', draw(lt, d, t) {
      constantinopleMap({ crumble: eob(seg(lt, 0.3, 0.8)), cityLabel: false });
      K.ribbon('29 MAY 1453', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      const fall = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.translate(650, 1180); ctx.rotate(fall * 0.9);
      K.figure({ x: 0, y: 0, h: 280, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      if (lt > ma) K.slip('THE LAST EMPEROR', 540, 1490, eob(seg(lt, ma, ma + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'thud'); }

  // 12 · Remember, the boldest road is the one no one expects.
  { const st = cut_(11), bo = Wd('boldest', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a crimson banner settles over the city, ships rest in the Horn', draw(lt, d, t) {
      constantinopleMap({ cityLabel: false });
      K.ship(830, 705, 0.12, 0.05);
      K.ship(890, 725, 0.12, -0.05);
      const bs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = bs;
      line([[690, 1120], [690, 880]], P.ink, 6);
      ctx.save(); ctx.translate(690, 890); ctx.scale(1 + 0.08 * Math.sin(t * 3), 1);
      cut(P_poly([[0, 0], [110, -28], [0, -56]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      ctx.restore();
      K.seal(880, 400, lt > bo ? eob(seg(lt, bo, bo + 0.3)) * 1.1 : 0, 'S');
      if (lt > bo) K.slip('THE BOLDEST ROAD', 540, 1490, eob(seg(lt, bo, bo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bo, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
