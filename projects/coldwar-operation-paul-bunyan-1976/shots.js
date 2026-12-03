// TWO OFFICERS DIED OVER A TREE. SO AMERICA SENT AN ARMY TO CUT IT DOWN. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Korea in 1976: the peninsula between the Yellow Sea (west) and the East Sea
// (east), the crimson DMZ line across the middle, and the Joint Security Area
// at Panmunjom where one poplar tree blocked a checkpoint's view.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The peninsula fills
// the middle, the DMZ runs across it at y 950, and the JSA tree stands at
// (540, 950), between the two checkpoints.
const PENINSULA = [[200, 470], [880, 470], [1010, 700], [960, 1430], [330, 1430], [120, 1150], [140, 700]];
const DMZ_Y = 950;
const TREE_X = 540, TREE_Y = 950;
const CONVOY_ROUTE = [[180, 1250], [350, 1150], [480, 1010], [530, 965]];
const SKY_ROUTE = [[150, 620], [540, 560], [930, 620]];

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

// The poplar: a tall thin trunk and a narrow green canopy. fall 0..1 tips it over.
function poplar(x, y, s = 1, fall = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(fall * 1.35); ctx.scale(s, s);
  cut(P_rr(-14, -260, 28, 260, 8), '#5E4630', { shadow: 0.6, edge: 3 });
  cut(P_poly([[-70, -260], [0, -520], [70, -260], [40, -180], [-40, -180]]), P.forest, { shadow: 0.7, edge: 4 });
  cut(P_poly([[-45, -330], [0, -470], [45, -330]]), P.green, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

function stump(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-40, -70, 80, 70, 6), '#5E4630', { shadow: 0.6, edge: 3 });
  cut(P_circ(0, -70, 40), P.parchDark, { shadow: 0.4, edge: 3 });
  circle(0, -70, 14, P.sepia);
  ctx.restore();
}

function axeShape(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[0, 0], [0, -90]], P.ink, 8);
  cut(P_poly([[0, -90], [55, -80], [55, -55], [0, -60]]), P.stoneDark, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

function vehicle(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-70, -40, 140, 70, 8), P.sepia, { shadow: 0.6, edge: 3 });
  cut(P_rr(30, -70, 40, 40, 6), P.stoneDark, { shadow: 0.4, edge: 3 });
  circle(-40, 34, 16, P.ink); circle(40, 34, 16, P.ink);
  ctx.restore();
}

function heli(x, y, s = 1, bob = 0) {
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ell(0, 0, 70, 34, P.sepia);
  cut(P_poly([[60, -10], [130, -22], [130, -6], [60, 6]]), P.sepia, { shadow: 0.4, edge: 3 });
  line([[-90, -52], [90, -52]], P.ink, 7);
  line([[-30, -34], [-30, -52]], P.ink, 5);
  circle(-30, 36, 12, P.ink); circle(30, 36, 12, P.ink);
  ctx.restore();
}

function bomber(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 110, 22, P.ink);
  cut(P_poly([[-20, 0], [30, -70], [60, -70], [20, 0]]), P.ink, { shadow: 0.4, edge: 3 });
  cut(P_poly([[-20, 0], [30, 70], [60, 70], [20, 0]]), P.ink, { shadow: 0.4, edge: 3 });
  cut(P_poly([[100, -14], [140, 0], [100, 14]]), P.ink, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

function carrier(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-260, -30, 520, 60, 10), P.stoneDark, { shadow: 0.7, edge: 4 });
  cut(P_rr(120, -90, 90, 60, 8), P.sepia, { shadow: 0.5, edge: 3 });
  for (const px of [-180, -90, 0]) {
    ctx.save(); ctx.translate(px, -30); ctx.rotate(-0.1);
    ell(0, 0, 34, 10, P.ink);
    ctx.restore();
  }
  ctx.restore();
}

function checkpoint(x, y, s = 1, flagColour = P.royal) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-60, -90, 120, 90, 6), P.stone, { shadow: 0.6, edge: 3 });
  cut(P_poly([[-75, -90], [0, -150], [75, -90]]), P.crimson, { shadow: 0.5, edge: 3 });
  line([[0, -150], [0, -200]], P.ink, 5);
  cut(P_poly([[0, -200], [55, -188], [0, -176]]), flagColour, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function koreaMap(o = {}) {
  const { tree = true, fall = 0, dmz = true, labels = true } = o;
  K.parchment(6);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(PENINSULA), P.land, { shadow: 0.7, edge: 5 });
  if (dmz) {
    ctx.save(); ctx.setLineDash([26, 18]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(140, DMZ_Y); ctx.lineTo(990, DMZ_Y); ctx.stroke(); ctx.restore();
  }
  if (labels) {
    K.label('NORTH KOREA', 560, 600, 26);
    K.label('SOUTH KOREA', 560, 1330, 26);
    K.label('YELLOW SEA', 130, 1150, 18);
    K.label('EAST SEA', 950, 1150, 18);
    K.label('DMZ', 880, 920, 22, P.crimson);
    K.label('PANMUNJOM', 540, 830, 22);
  }
  if (tree) poplar(TREE_X, TREE_Y, 1, fall);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if one single tree nearly started a war?
  { const st = Wd('tree', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Korea, the DMZ line in crimson, one poplar glowing at Panmunjom', draw(lt, d, t) {
      koreaMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      circle(TREE_X, TREE_Y - 380, 130, P.gold);
      ctx.restore();
      if (lt > st) K.slip('ONE TREE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In Korea, one poplar blocked a checkpoint's view.
  { const st = cut_(1), vi = Wd('view', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.16, note: 'the tall poplar stands between two checkpoints, blocking the sightline', draw(lt, d, t) {
      koreaMap({ labels: false });
      checkpoint(300, 1010, 0.9);
      checkpoint(790, 1010, 0.9, P.crimson);
      ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = P.gold; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(300, 960); ctx.lineTo(790, 960); ctx.stroke(); ctx.restore();
      // the tree blocks the middle of the sightline
      ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2);
      cut(P_circ(540, 950, 60), P.crimson, { shadow: 0, edge: 3 });
      ctx.restore();
      K.label('BLOCKED', 540, 860, 30, P.crimson);
      if (lt > vi) K.slip('BLOCKED THE VIEW', 540, 1490, eob(seg(lt, vi, vi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + vi, 'pop'); }

  // 3 · On the eighteenth of August, soldiers went to trim it.
  { const st = cut_(2), au = Wd('august', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.15, note: 'a small work party with axes gathers at the foot of the poplar, 18 AUGUST 1976 ribbon', draw(lt, d, t) {
      koreaMap({ labels: false });
      K.ribbon('18 AUGUST 1976', 540, 340, eob(seg(lt, 0.1, 0.4)), 72);
      K.figure({ x: 420, y: 1010, h: 220, role: 'worker', dir: 1, arm: 30 });
      K.figure({ x: 660, y: 1010, h: 220, role: 'guard', dir: -1, arm: 20 });
      axeShape(470, 960, 0.8, 0.4);
      axeShape(620, 960, 0.8, -0.4);
      if (lt > au) K.slip('WENT TO TRIM IT', 540, 1490, eob(seg(lt, au, au + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + au, 'pop'); }

  // 4 · North Korean soldiers attacked them with axes.
  { const st = cut_(3), ax = Wd('axes', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.15, note: 'crimson flash, raised axes over the work party, no gore', draw(lt, d, t) {
      koreaMap({ labels: false });
      const flash = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = flash * 0.35; ctx.fillStyle = P.crimson; ctx.fillRect(70, 470, 940, 960); ctx.restore();
      K.figure({ x: 380, y: 1010, h: 230, role: 'guard', dir: 1, arm: 70 });
      K.figure({ x: 700, y: 1010, h: 230, role: 'guard', dir: -1, arm: 70 });
      const swing = 0.5 + 0.35 * Math.sin(t * 5);
      axeShape(430, 880, 1.1, swing);
      axeShape(650, 880, 1.1, -swing);
      if (lt > ax) K.slip('ATTACKED WITH AXES', 540, 1490, eob(seg(lt, ax, ax + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ax, 'thud'); }

  // 5 · Two American officers, Bonifas and Barrett, were killed.
  { const st = cut_(4), ki = Wd('killed', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.14, note: 'two officers stand at attention, gold stars above them, a crimson banner lowers', draw(lt, d, t) {
      koreaMap({ labels: false });
      K.figure({ x: 460, y: 1010, h: 260, role: 'guard', dir: 1 });
      K.figure({ x: 640, y: 1010, h: 260, role: 'guard', dir: -1 });
      for (const sx of [460, 640]) {
        const ss = eob(seg(lt, 0.2, 0.5));
        ctx.save(); ctx.globalAlpha = ss;
        cut(P_poly([[sx, 700], [sx + 12, 730], [sx + 44, 730], [sx + 19, 750], [sx + 28, 782], [sx, 762], [sx - 28, 782], [sx - 19, 750], [sx - 44, 730], [sx - 12, 730]]), P.gold, { shadow: 0.5, edge: 3 });
        ctx.restore();
      }
      if (lt > ki) K.slip('BONIFAS · BARRETT', 540, 1490, eob(seg(lt, ki, ki + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ki, 'thud'); }

  // 6 · Three days later, America answered with an army.
  { const st = cut_(5), ar = Wd('army', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.11, note: 'a crimson convoy route sweeps up to the tree, trucks roll in', draw(lt, d, t) {
      koreaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CONVOY_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.14);
        if (pp > 0) { const [vx, vy] = pathPt(CONVOY_ROUTE, pp); vehicle(vx, vy + 30, 0.8); }
      }
      K.ribbon('21 AUGUST 1976', 540, 340, eob(seg(lt, 0.1, 0.4)), 72);
      if (lt > ar) K.slip('AN ARMY', 540, 1490, eob(seg(lt, ar, ar + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ar, 'pop'); }

  // 7 · Eight hundred soldiers, twenty-three vehicles, chainsaws in hand.
  { const st = cut_(6), so = Wd('soldiers', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.13, note: 'rows of guards march in, engineers with chainsaws at the tree', draw(lt, d, t) {
      koreaMap({ labels: false });
      for (let i = 0; i < 4; i++) {
        K.figure({ x: 260 + i * 70, y: 1150, h: 200, role: 'guard', dir: 1, walk: t * 8 + i });
      }
      for (let i = 0; i < 3; i++) {
        K.figure({ x: 760 + i * 70, y: 1150, h: 200, role: 'guard', dir: -1, walk: t * 8 + i });
      }
      K.figure({ x: 460, y: 1010, h: 230, role: 'worker', dir: 1, arm: 45 });
      K.figure({ x: 620, y: 1010, h: 230, role: 'worker', dir: -1, arm: 45 });
      // chainsaw buzz: sawdust sparks at the trunk
      for (let i = 0; i < 5; i++) {
        const sx = 540 + Math.sin(t * 6 + i * 2.1) * 42;
        const sy = 940 - ((t * 90 + i * 37) % 70);
        ctx.save(); ctx.globalAlpha = 0.9; circle(sx, sy, 5, P.gold); ctx.restore();
      }
      if (lt > so) K.slip('EIGHT HUNDRED SOLDIERS', 540, 1490, eob(seg(lt, so, so + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + so, 'pop'); }

  // 8 · Above them, B-52 bombers, fighter jets, and helicopters.
  { const st = cut_(7), bo = Wd('bombers', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.12, note: 'B-52s and jets cross the sky above the map, helicopters circle the tree', draw(lt, d, t) {
      koreaMap();
      const p = eio(clamp(lt / (d * 0.8)));
      const [bx, by] = pathPt(SKY_ROUTE, p);
      bomber(bx, by, 1.1);
      bomber(bx - 180, by + 90, 0.8);
      heli(380, 760, 0.9, Math.sin(t * 2) * 8);
      heli(700, 700, 0.9, Math.cos(t * 2) * 8);
      heli(540, 640, 0.8, Math.sin(t * 2 + 1) * 8);
      if (lt > bo) K.slip('B-52 BOMBERS', 540, 1490, eob(seg(lt, bo, bo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + bo, 'pop'); }

  // 9 · Offshore, the aircraft carrier Midway waited for war.
  { const st = cut_(8), mi = Wd('midway', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1150], zoom: 0.12, note: 'the sea at the bottom of the map, the carrier Midway waits offshore', draw(lt, d, t) {
      koreaMap({ tree: false });
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.seaDark; ctx.fillRect(70, 1180, 940, 250); ctx.restore();
      // waves
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.strokeStyle = P.edge; ctx.lineWidth = 4; ctx.beginPath();
        for (let x = 100; x <= 980; x += 20) { const wy = 1230 + i * 60 + Math.sin(x * 0.02 + t * 2 + i) * 8; x === 100 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy); }
        ctx.stroke(); ctx.restore();
      }
      carrier(540, 1300, 0.85);
      K.label('USS MIDWAY', 540, 1400, 24);
      if (lt > mi) K.slip('THE MIDWAY', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 10 · In forty-two minutes, the tree was down.
  { const st = cut_(9), mi2 = Wd('minutes', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.14, note: 'the poplar tips over and falls, a gold ribbon counts 42 MINUTES', draw(lt, d, t) {
      koreaMap({ tree: false });
      const fall = eio(seg(lt, 0.25, 0.85));
      poplar(TREE_X, TREE_Y, 1, fall);
      K.ribbon('42 MINUTES', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (fall > 0.9) stump(TREE_X + 60, TREE_Y, 1);
      if (lt > mi2) K.slip('THE TREE WAS DOWN', 540, 1490, eob(seg(lt, mi2, mi2 + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mi2, 'thud'); }

  // 11 · Not one shot was fired, and North Korea backed down.
  { const st = cut_(10), sh = Wd('shot', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.13, note: 'guards on both sides stand still, watching, a white gap between them', draw(lt, d, t) {
      koreaMap({ tree: false });
      stump(TREE_X, TREE_Y, 0.9);
      K.figure({ x: 380, y: 1010, h: 240, role: 'guard', dir: 1, arm: 0 });
      K.figure({ x: 700, y: 1010, h: 240, role: 'guard', dir: -1, arm: 0 });
      // the quiet gap between the two sides
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = P.edge; ctx.fillRect(510, 700, 60, 320); ctx.restore();
      K.label('SILENCE', 540, 680, 26);
      if (lt > sh) K.slip('NOT ONE SHOT', 540, 1490, eob(seg(lt, sh, sh + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); }

  // 12 · So remember, that was the most expensive tree ever cut down.
  { const st = cut_(11), ex = Wd('expensive', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the stump stands alone with a gold seal, the DMZ line glows', draw(lt, d, t) {
      koreaMap({ tree: false });
      stump(TREE_X, TREE_Y, 1.1);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      ctx.setLineDash([26, 18]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(140, DMZ_Y); ctx.lineTo(990, DMZ_Y); ctx.stroke(); ctx.restore();
      K.seal(880, 400, lt > ex ? eob(seg(lt, ex, ex + 0.3)) * 1.1 : 0, 'P');
      if (lt > ex) K.slip('THE MOST EXPENSIVE TREE', 540, 1490, eob(seg(lt, ex, ex + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ex, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
