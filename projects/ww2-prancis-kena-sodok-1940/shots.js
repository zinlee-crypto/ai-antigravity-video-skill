// FRANCE BUILT THE PERFECT WALL. GERMANY JUST WALKED AROUND IT. (Paper Atlas)
// 11 shots, one per script line. Everything is cut paper on a parchment map of
// Western Europe: the Maginot forts face EAST, the Allies wait in the NORTH,
// and the crimson German route comes through the Ardennes forest in the south
// of Belgium, crosses at Sedan, then turns WEST behind the Allied armies.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
const BRITAIN = [[110, 540], [210, 510], [270, 580], [230, 670], [140, 650], [100, 590]];
const GERMANY = [[720, 500], [970, 490], [990, 880], [930, 1080], [800, 1060], [730, 900], [700, 700], [700, 580]];
const FRANCE = [[360, 720], [600, 690], [700, 740], [740, 900], [800, 1060], [740, 1240], [560, 1340], [380, 1300], [280, 1120], [260, 900], [300, 770]];
const BELGIUM = [[430, 560], [620, 540], [680, 610], [640, 690], [520, 700], [420, 670], [390, 600]];
const ARDENNES = [[520, 610], [700, 600], [720, 720], [540, 730]];
const ALLIED_PATH = [[480, 1060], [500, 880], [510, 720], [520, 620]];
const GERMAN_PATH = [[680, 640], [690, 770], [640, 830], [520, 860]];
const GERMAN_WEST = [[690, 770], [560, 830], [420, 860], [280, 840]];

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

function tree(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-30, 0], [0, -70], [30, 0]]), P.forest, { shadow: 0.4, edge: 3 });
  cut(P_rr(-6, 0, 12, 30, 4), '#5E4630', { shadow: 0, edge: 0 });
  ctx.restore();
}

function fort(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-35, -25, 70, 50, 6), P.stoneDark, { shadow: 0.6, edge: 4 });
  cut(P_circ(0, -25, 22), P.stone, { shadow: 0.5, edge: 4 });
  line([[0, -25], [58, -25]], P.ink, 8);
  ctx.restore();
}

function drawForts(p) {
  if (p <= 0) return;
  line([[745, 830], [745, 1090]], P.ink, 5);
  for (const [i, y] of [[0, 860], [1, 970], [2, 1080]]) fort(745, y, eob(seg(p, i * 0.25, i * 0.25 + 0.5)));
}

function tank(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-70, -30, 140, 60, 10), '#3E2C1E', { shadow: 0.6, edge: 4 });
  cut(P_rr(-30, -58, 60, 32, 8), '#5E4630', { shadow: 0.5, edge: 3 });
  line([[30, -45], [92, -45]], P.ink, 10);
  for (let i = -2; i <= 2; i++) circle(i * 28, 24, 12, P.ink);
  ctx.restore();
}

function headAt(head, colour, s = 1) {
  const [x, y, a] = head;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  cut(P_poly([[0, 0], [-36, -22], [-36, 22]]), colour, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

function royalRoute(pts, p) {
  if (p <= 0) return;
  const head = pathPt(pts, p);
  ctx.save(); ctx.globalAlpha = 0.95;
  ctx.setLineDash([26, 18]); ctx.strokeStyle = P.royal; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  // draw only up to the head point, segment by segment
  let left = p, drawn = false;
  for (let i = 1; i < pts.length && !drawn; i++) {
    const segLen = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const tot = pts.slice(1).reduce((a, q, j) => a + Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1]), 0);
    const frac = segLen / tot;
    if (left >= frac) { ctx.lineTo(pts[i][0], pts[i][1]); left -= frac; }
    else { ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], left / frac), lerp(pts[i - 1][1], pts[i][1], left / frac)); drawn = true; }
  }
  ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  headAt(head, P.royal, 0.9);
}

// The base map. forts=true draws the Maginot forts (S02 animates them in instead).
function franceMap(forts = true) {
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  K.label('CHANNEL', 330, 500, 26);
  cut(P_poly(BRITAIN), P.land, { shadow: 0.7, edge: 5 });
  K.label('BRITAIN', 185, 600, 26);
  cut(P_poly(GERMANY), P.land, { shadow: 0.7, edge: 5 });
  K.label('GERMANY', 850, 700, 38);
  cut(P_poly(FRANCE), P.land, { shadow: 0.7, edge: 5 });
  K.label('FRANCE', 500, 1180, 40);
  cut(P_poly(BELGIUM), P.land, { shadow: 0.7, edge: 5 });
  K.label('BELGIUM', 435, 592, 28);
  // the River Meuse, running past Sedan
  line([[720, 700], [690, 770], [700, 860], [670, 950]], P.seaDark, 12);
  // the Ardennes forest, in the south of Belgium
  cut(P_poly(ARDENNES), P.forest, { shadow: 0.5, edge: 5 });
  for (const [x, y, s] of [[560, 660, 0.8], [610, 640, 1], [660, 665, 0.85], [580, 705, 0.9], [640, 705, 0.75], [690, 690, 0.7]]) tree(x, y, s);
  K.label('ARDENNES', 610, 585, 30);
  // Sedan, on the Meuse at the edge of the forest
  circle(690, 770, 14, P.crimson);
  K.slip('SEDAN', 600, 920, 0.85, 0.03, 28);
  // Paris
  circle(470, 1060, 12, P.ink);
  K.label('PARIS', 470, 1010, 30);
  if (forts) drawForts(1);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · After the First World War, France felt safest in Europe.
  add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.08, note: 'parchment map of Western Europe, France glows gold, 1918 ribbon', draw(lt, d, t) {
    franceMap();
    ctx.save(); ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 2); cut(P_poly(FRANCE), P.gold, { shadow: 0, edge: 0 }); ctx.restore();
    K.ribbon('1918', 540, 340, eob(seg(lt, 0.1, 0.5)));
    K.slip('SAFEST IN EUROPE', 540, 1490, eob(seg(lt, 0.4, 0.7)), -0.02, 44);
  } });
  cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 });

  // 2 · So they built the Maginot Line, steel and concrete on the German border.
  { const st = cut_(1), mg = Wd('maginot', 1) - st;
    add({ id: 'S02', at: st, cam: [740, 950], zoom: 0.14, note: 'zoom to the eastern border, Maginot forts pop in facing east', draw(lt, d, t) {
      franceMap(false);
      drawForts(eob(seg(lt, 0.15, 0.7)));
      K.ribbon('1930s', 540, 340, eob(seg(lt, 0.1, 0.4)), 90);
      K.slip('MAGINOT LINE', 620, 1300, lt > mg ? eob(seg(lt, mg, mg + 0.3)) : 0, -0.03, 30);
      K.slip('STEEL + CONCRETE', 540, 1490, eob(seg(lt, 0.5, 0.8)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mg, 'pop'); }

  // 3 · No German army, they were sure, could ever break through it.
  { const st = cut_(2), su = Wd('sure', 2) - st;
    add({ id: 'S03', at: st, cam: [740, 950], zoom: 0.12, note: 'a crimson arrow from Germany stops dead at the forts', draw(lt, d, t) {
      franceMap();
      const p = eio(clamp(lt / (d * 0.7)));
      const head = K.dashedRoute([[970, 950], [820, 950]], p);
      if (p > 0.9) headAt(head, P.crimson, 1);
      if (lt > su) {
        ctx.save(); ctx.strokeStyle = P.crimson; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(790, 900); ctx.lineTo(850, 960); ctx.moveTo(850, 900); ctx.lineTo(790, 960); ctx.stroke(); ctx.restore();
        K.slip('TOO STRONG', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 44);
      }
    } });
    cue(st, 'whoosh'); cue(st + su, 'pop'); }

  // 4 · And if Germany attacked again, it would come from the north, through Belgium,
  { const st = cut_(3), no = Wd('north', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.1, note: 'blue Allied route marches north into Belgium, a guard walks it', draw(lt, d, t) {
      franceMap();
      const p = eio(clamp(lt / (d * 0.9)));
      royalRoute(ALLIED_PATH, p);
      const [gx, gy] = pathPt(ALLIED_PATH, p);
      K.figure({ x: gx, y: gy + 40, h: 240, role: 'guard', dir: 1, walk: t * 8 });
      K.ribbon('PLAN D', 540, 340, eob(seg(lt, 0.1, 0.4)), 90);
      if (lt > no) K.slip('TO THE NORTH', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + no, 'pop'); }

  // 5 · so their best troops marched north to wait there.
  { const st = cut_(4), wa = Wd('wait', 4) - st;
    add({ id: 'S05', at: st, cam: [520, 650], zoom: 0.12, note: 'three guards stand in Belgium, facing north, waiting', draw(lt, d, t) {
      franceMap();
      for (const [x, y] of [[430, 650], [520, 650], [610, 650]]) K.figure({ x, y, h: 220, role: 'guard', dir: 1 });
      K.slip('BEST TROOPS', 540, 400, eob(seg(lt, 0.1, 0.35)), -0.02, 46);
      if (lt > wa) K.slip('WAITING...', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 6 · But the Ardennes forest was left almost empty.
  { const st = cut_(5), em = Wd('empty', 5) - st;
    add({ id: 'S06', at: st, cam: [610, 680], zoom: 0.14, note: 'zoom into the Ardennes: thick forest, one lone guard at its edge', draw(lt, d, t) {
      franceMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2); cut(P_poly(ARDENNES), P.forest, { shadow: 0, edge: 0 }); ctx.restore();
      K.figure({ x: 730, y: 740, h: 220, role: 'guard', dir: -1 });
      K.slip('THE FOREST', 540, 340, eob(seg(lt, 0.1, 0.35)), -0.02, 46);
      if (lt > em) K.slip('ALMOST EMPTY', 540, 1490, eob(seg(lt, em, em + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + em, 'pop'); }

  // 7 · Everyone said no tank could drive through those trees.
  { const st = cut_(6), ta = Wd('tank', 6) - st;
    add({ id: 'S07', at: st, cam: [610, 680], zoom: 0.12, note: 'a tank noses at the forest edge under a NO TANK CAN PASS slip', draw(lt, d, t) {
      franceMap();
      tank(600, 790, eob(seg(lt, 0.1, 0.5)) * 0.7, 1);
      K.slip('NO TANK CAN PASS', 540, 340, lt > ta ? eob(seg(lt, ta, ta + 0.3)) : 0, -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ta, 'boing', { gain: 0.5 }); }

  // 8 · On the tenth of May, nineteen forty, Germany came through exactly there,
  { const st = cut_(7), th = Wd('through', 7) - st;
    add({ id: 'S08', at: st, cam: [610, 750], zoom: 0.12, note: 'crimson Panzer route bursts through the Ardennes, MAY 10, 1940 ribbon', draw(lt, d, t) {
      franceMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(GERMAN_PATH, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      if (p > 0.25) { const [tx, ty] = pathPt(GERMAN_PATH, clamp(p - 0.2)); tank(tx, ty + 30, 0.7, 1); }
      K.ribbon('MAY 10, 1940', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > th) K.slip('THROUGH THE TREES', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + th, 'pop'); }

  // 9 · crossed at Sedan, then turned west, behind the Allied armies.
  { const st = cut_(8), se = Wd('sedan', 8) - st, be = Wd('behind', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 850], zoom: 0.1, note: 'the crimson route crosses Sedan and cuts west, behind the blue Allied line', draw(lt, d, t) {
      franceMap();
      royalRoute(ALLIED_PATH, 1);
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(GERMAN_WEST, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      if (p > 0.25) { const [tx, ty] = pathPt(GERMAN_WEST, clamp(p - 0.2)); tank(tx, ty + 30, 0.7, 1); }
      if (lt > se) K.slip('SEDAN CROSSED', 540, 340, eob(seg(lt, se, se + 0.3)), -0.02, 44);
      if (lt > be) K.slip('BEHIND THEM', 540, 1490, eob(seg(lt, be, be + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop'); cue(st + be, 'thud'); }

  // 10 · The great wall was never attacked.
  { const st = cut_(9), ne = Wd('never', 9) - st;
    add({ id: 'S10', at: st, cam: [740, 950], zoom: 0.12, note: 'the Maginot forts stand idle in the east while the crimson route passes far behind them', draw(lt, d, t) {
      franceMap();
      ctx.save(); ctx.globalAlpha = 0.85; K.dashedRoute(GERMAN_WEST, 1); ctx.restore();
      K.figure({ x: 650, y: 1060, h: 260, role: 'guard', dir: 1, arm: lt > ne ? 60 : 10 });
      if (lt > ne) K.slip('NEVER ATTACKED', 540, 1490, eob(seg(lt, ne, ne + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'thud'); }

  // 11 · Six weeks later, the safest country had fallen.
  { const st = cut_(10), si = Wd('six', 10) - st, fa = Wd('fallen', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.08, note: 'timeline MAY 10 to JUN 22, 1940, SIX WEEKS slip, wax seal stamps', draw(lt, d, t) {
      franceMap();
      ctx.save(); ctx.globalAlpha = 0.3; cut(P_poly(FRANCE), P.crimson, { shadow: 0, edge: 0 }); ctx.restore();
      const p = eio(clamp(lt / (d * 0.9)));
      K.timeline(['MAY 10', 'JUN 22'], 150, 300, 780, p, p > 0.9 ? 1 : 0);
      if (lt > si) K.slip('SIX WEEKS', 540, 1490, eob(seg(lt, si, si + 0.3)), 0.02, 48);
      K.seal(880, 400, lt > fa ? eob(seg(lt, fa, fa + 0.3)) * 1.1 : 0, 'F');
    } });
    cue(st, 'whoosh'); cue(st + si, 'pop'); cue(st + fa, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
