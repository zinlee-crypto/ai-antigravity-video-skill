// LIECHTENSTEIN SENT 80 SOLDIERS TO WAR. 81 CAME HOME. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of the Alps in 1866: Vaduz at the bottom of the valley, the mountain pass
// at the top, Italy beyond it, the Tyrol below. Eighty men march up to guard
// the pass, find the war already decided, drink wine in the mountains, and
// march home — counting eighty-one.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The valley floor
// fills the rect, two snowy peaks guard the pass at the top, Vaduz sits at
// the bottom, Italy lies beyond the pass. The march route runs Vaduz → pass.
const VALLEY = [[70, 470], [1010, 470], [1010, 1430], [70, 1430]];
const PEAK_L = [[120, 470], [430, 470], [300, 720], [150, 700]];
const PEAK_R = [[650, 470], [960, 470], [930, 700], [780, 720]];
const ROUTE = [[540, 1230], [545, 1050], [535, 850], [540, 660]];
const ROUTE_HOME = [[540, 660], [535, 850], [545, 1050], [540, 1230]];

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

// Two crossed swords, for the battle that decided the war.
function crossedSwords(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-70, -60], [70, 60]], P.ink, 9);
  line([[70, -60], [-70, 60]], P.ink, 9);
  cut(P_rr(-84, 48, 28, 14, 5), P.gold, { shadow: 0.4, edge: 2 });
  cut(P_rr(56, 48, 28, 14, 5), P.gold, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// Vaduz Castle: a small keep with two towers above the town.
function vaduzCastle(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-60, -40, 120, 80, 5), P.stone, { shadow: 0.7, edge: 5 });
  cut(P_rr(-75, -80, 34, 120, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_rr(41, -80, 34, 120, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-60, -40], [0, -90], [60, -40]]), P.crimson, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A flag on a pole at the pass. colour is the flag colour.
function passFlag(x, y, colour, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  line([[0, 0], [0, -110]], P.ink, 5);
  cut(P_poly([[0, -110], [75, -92], [0, -74]]), colour, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A wine goblet on a little table.
function goblet(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-26, -40], [26, -40], [14, 0], [-14, 0]]), P.wine, { shadow: 0.5, edge: 3 });
  line([[0, 0], [0, 30]], P.ink, 5);
  line([[-22, 30], [22, 30]], P.ink, 5);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function liechtensteinMap(o = {}) {
  const { flag = null, castle = true } = o;
  K.parchment(4);
  cut(P_poly(VALLEY), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(PEAK_L), P.stone, { shadow: 0.7, edge: 5 });
  cut(P_poly(PEAK_R), P.stone, { shadow: 0.7, edge: 5 });
  // snow caps
  cut(P_poly([[230, 470], [370, 470], [300, 580]]), P.edge, { shadow: 0.4, edge: 3 });
  cut(P_poly([[710, 470], [850, 470], [780, 580]]), P.edge, { shadow: 0.4, edge: 3 });
  K.label('THE ALPS', 250, 780, 20);
  K.label('ITALY', 540, 520, 22);
  K.label('TYROL', 230, 1080, 20);
  if (flag) passFlag(540, 640, flag, 1);
  if (castle) vaduzCastle(540, 1240, 0.9);
  K.label('VADUZ', 540, 1345, 22);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In eighteen sixty-six, war shook Europe, and tiny Liechtenstein sent soldiers.
  { const st = Wd('eighteen', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Alps, Vaduz at the bottom, the pass at the top, 1866 ribbon', draw(lt, d, t) {
      liechtensteinMap();
      K.ribbon('1866', 540, 340, eob(seg(lt, 0.15, 0.45)));
      // the tiny country, circled in gold
      ctx.save(); ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 2);
      ctx.strokeStyle = P.gold; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(540, 1240, 130, 0, TAU); ctx.stroke();
      ctx.restore();
      if (lt > st) K.slip('TINY LIECHTENSTEIN', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · The country sent eighty men — almost its whole army.
  { const st = cut_(1), ei = Wd('eighty', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.11, note: 'eighty ink dots in ranks on the map, one row at a time, almost the whole army', draw(lt, d, t) {
      liechtensteinMap();
      const shown = Math.floor(eio(clamp(lt / (d * 0.85))) * 80);
      const cols = 8, rows = 10;
      for (let i = 0; i < shown; i++) {
        const dx = 540 + (i % cols - (cols - 1) / 2) * 46;
        const dy = 950 + (Math.floor(i / cols) - (rows - 1) / 2) * 46;
        circle(dx, dy, 13, P.ink);
      }
      K.label('80', 540, 700, 60);
      if (lt > ei) K.slip('EIGHTY MEN', 540, 1490, eob(seg(lt, ei, ei + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ei, 'pop'); }

  // 3 · They marched south to guard a mountain pass.
  { const st = cut_(2), ma = Wd('marched', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson route climbs from Vaduz to the pass, soldiers march up it', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > ma) K.slip('A MOUNTAIN PASS', 540, 1490, eob(seg(lt, ma, ma + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ma, 'pop'); }

  // 4 · Their job: stop the Italians from crossing into the Tyrol.
  { const st = cut_(3), it = Wd('italians', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.14, note: 'the pass from above, Liechtenstein guards on one side, Italian soldiers waiting on the other', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      K.figure({ x: 430, y: 760, h: 220, role: 'guard', dir: 1 });
      K.figure({ x: 650, y: 760, h: 220, role: 'guard', dir: -1 });
      // the Italians, beyond the pass
      K.figure({ x: 470, y: 560, h: 200, role: 'guard', dir: 1 });
      K.figure({ x: 610, y: 560, h: 200, role: 'guard', dir: -1 });
      // a green banner on the Italian side
      ctx.save(); ctx.translate(540, 560); ctx.rotate(0.1);
      cut(P_poly([[0, 0], [70, -18], [0, -36]]), P.green, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > it) K.slip('INTO THE TYROL', 540, 1490, eob(seg(lt, it, it + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + it, 'pop'); }

  // 5 · But the war was already decided before they arrived.
  { const st = cut_(4), de = Wd('decided', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.12, note: 'a paper slip carries the news from the north, 3 JULY 1866 ribbon, the march slows', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      const p = eio(clamp(lt / (d * 0.85)));
      ctx.save(); ctx.globalAlpha = 0.5;
      K.dashedRoute(ROUTE, 0.9);
      ctx.restore();
      const [nx, ny] = pathPt(ROUTE, clamp(p * 0.4));
      // the news slip, floating down the route
      ctx.save(); ctx.translate(nx, ny - 60); ctx.rotate(-0.06);
      cut(P_rr(-130, -45, 260, 90, 6), P.edge, { shadow: 0.6, edge: 4 });
      K.label('WAR DECIDED', 0, 0, 30);
      ctx.restore();
      K.ribbon('3 JULY 1866', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > de) K.slip('ALREADY DECIDED', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de, 'pop'); }

  // 6 · Prussia had already crushed Austria at Koniggratz.
  { const st = cut_(5), pr = Wd('prussia', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'two swords cross over the northern map, one falls, the other stands', draw(lt, d, t) {
      liechtensteinMap();
      crossedSwords(540, 800, eob(seg(lt, 0.1, 0.4)));
      // the fallen sword of Austria
      const drop = eio(seg(lt, 0.3, 0.8));
      ctx.save(); ctx.translate(700, 900); ctx.rotate(drop * 1.2); ctx.globalAlpha = 1 - drop * 0.6;
      line([[-60, -50], [60, 50]], P.ink, 8);
      ctx.restore();
      K.label('KÖNIGGRÄTZ', 540, 980, 26);
      if (lt > pr) K.slip('AT KONIGGRATZ', 540, 1490, eob(seg(lt, pr, pr + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'thud'); }

  // 7 · So eighty men sat in the mountains and drank wine.
  { const st = cut_(6), wi = Wd('wine', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.13, note: 'soldiers lounge on the mountainside, a wine goblet between them, pipe smoke curling', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      K.figure({ x: 420, y: 850, h: 200, role: 'guard', dir: 1, arm: 20 });
      K.figure({ x: 660, y: 850, h: 200, role: 'worker', dir: -1, arm: 20 });
      goblet(540, 900, 1.1);
      // pipe smoke curling up
      for (let i = 0; i < 4; i++) {
        const sy = 760 - ((t * 30 + i * 40) % 120);
        ctx.save(); ctx.globalAlpha = 0.6; circle(420 + Math.sin(t * 2 + i) * 14, sy, 8, P.edge); ctx.restore();
      }
      if (lt > wi) K.slip('DRANK WINE', 540, 1490, eob(seg(lt, wi, wi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wi, 'pop'); }

  // 8 · Not one shot fired. Not one man lost.
  { const st = cut_(7), sh = Wd('shot', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.12, note: 'a great zero stands over the map, a musket rests unfired, 0 SHOTS FIRED ribbon', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      const zs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = zs;
      K.label('0', 540, 900, 220, P.ink);
      ctx.restore();
      K.label('SHOTS FIRED', 540, 1020, 40);
      // the unfired musket, leaning on a rock
      ctx.save(); ctx.translate(760, 1080); ctx.rotate(0.5);
      line([[0, 0], [0, -150]], P.ink, 8);
      cut(P_rr(-12, -170, 24, 30, 4), P.ink, { shadow: 0.4, edge: 2 });
      ctx.restore();
      K.ribbon('0 SHOTS FIRED', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > sh) K.slip('NOT ONE SHOT', 540, 1490, eob(seg(lt, sh, sh + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); }

  // 9 · They marched home to Vaduz and counted eighty-one men.
  { const st = cut_(8), va = Wd('vaduz', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.11, note: 'the crimson route runs home to Vaduz, the soldiers march back down it', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ROUTE_HOME, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(ROUTE_HOME, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      // one extra figure in gold, marching at the back
      const pp = clamp(p - 0.36);
      if (pp > 0) {
        const [sx, sy] = pathPt(ROUTE_HOME, pp);
        K.figure({ x: sx, y: sy + 30, h: 180, role: 'merchant', dir: 1, walk: t * 8 });
        circle(sx, sy - 130, 14, P.gold);
      }
      if (lt > va) K.slip('COUNTED EIGHTY-ONE', 540, 1490, eob(seg(lt, va, va + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + va, 'pop'); }

  // 10 · Some say an Italian friend liked them so much, he came home.
  { const st = cut_(9), it = Wd('italian', 9) - st;
    add({ id: 'S10', at: st, cam: [700, 1000], zoom: 0.14, note: 'two soldiers greet the new friend, who wears a green cap and carries a little bag', draw(lt, d, t) {
      liechtensteinMap();
      K.figure({ x: 540, y: 1050, h: 260, role: 'guard', dir: 1, arm: 50 });
      K.figure({ x: 780, y: 1050, h: 260, role: 'merchant', dir: -1, arm: 50 });
      // the green cap of the new Italian friend (head centre ~y 830)
      cut(P_circ(780, 838, 42), P.green, { shadow: 0.5, edge: 4 });
      // his little travelling bag
      cut(P_rr(830, 1080, 50, 40, 6), P.sepia, { shadow: 0.5, edge: 3 });
      line([[830, 1080], [855, 1050]], P.ink, 4);
      if (lt > it) K.slip('AN ITALIAN FRIEND', 540, 1490, eob(seg(lt, it, it + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + it, 'pop'); }

  // 11 · Two years later, the prince disbanded the army for good.
  { const st = cut_(10), di = Wd('disbanded', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1866 to 1868, the soldiers walk away in different directions', draw(lt, d, t) {
      liechtensteinMap({ castle: false });
      K.timeline([1866, 1868], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 1);
      K.figure({ x: 350, y: 1100, h: 180, role: 'guard', dir: -1, walk: t * 5 });
      K.figure({ x: 540, y: 1150, h: 180, role: 'worker', dir: 1, walk: t * 5 + 1 });
      K.figure({ x: 730, y: 1100, h: 180, role: 'merchant', dir: 1, walk: t * 5 + 2 });
      // the prince watches from the castle hill
      vaduzCastle(540, 700, 0.7);
      if (lt > di) K.slip('DISBANDED', 540, 1490, eob(seg(lt, di, di + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop'); }

  // 12 · So remember, the smallest army won by never fighting.
  { const st = cut_(11), sm = Wd('smallest', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the pass flag waves, a seal stamps the lesson', draw(lt, d, t) {
      liechtensteinMap({ flag: P.crimson });
      K.seal(880, 400, lt > sm ? eob(seg(lt, sm, sm + 0.3)) * 1.1 : 0, 'L');
      if (lt > sm) K.slip('NEVER FIGHTING', 540, 1490, eob(seg(lt, sm, sm + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sm, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
