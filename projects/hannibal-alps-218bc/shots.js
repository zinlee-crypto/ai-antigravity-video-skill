// ROME THOUGHT THE ALPS WOULD STOP HIM. HANNIBAL BROUGHT ELEPHANTS. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the western Mediterranean: Spain bottom-left, Gaul top-centre, the Rhone
// river, the Alps as a wall of white peaks, and Italy with the Po Valley to
// the right. Hannibal marches from Cartagena, ferries his elephants across
// the Rhone, climbs through snow and ambush, and comes down into Italy.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Spain sits
// bottom-left, Gaul top-centre, Italy fills the right side, and the Alps
// stand as peaks between Gaul and Italy. The Rhone flows south from Gaul to
// the sea. The march route runs Cartagena → Pyrenees → Rhone → Alps → Po
// Valley, and the Trebia lies in the Po Valley near (800, 1000).
const SPAIN = [[95, 900], [350, 880], [420, 1000], [380, 1250], [200, 1400], [95, 1350]];
const GAUL = [[380, 490], [700, 490], [720, 650], [600, 780], [420, 760], [360, 620]];
const ITALY = [[760, 700], [1005, 700], [1005, 1430], [850, 1430], [780, 1200], [740, 950]];
const RHONE = [[520, 780], [505, 950], [485, 1150]];
const MARCH_ROUTE = [[300, 1100], [420, 1000], [520, 900], [600, 850], [680, 900], [760, 980], [850, 1080]];
const ALPS_PEAKS = [[610, 980], [680, 860], [750, 990], [820, 880]];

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

// A snow-capped Alpine peak: grey triangle, white cap.
function mountain(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-70, 0], [0, -110], [70, 0]]), P.stoneDark, { shadow: 0.5, edge: 4 });
  cut(P_poly([[-28, -68], [0, -110], [28, -68], [12, -52], [0, -64], [-12, -52]]), P.edge, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A war elephant: grey body, big ear, trunk, tusks, four legs.
function elephant(x, y, s = 1, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 70, 46, P.stoneDark);
  circle(68, -18, 28, P.stoneDark);
  cut(P_circ(58, -28, 20), P.stone, { shadow: 0.3, edge: 2 });
  line([[92, -6], [104, 34], [92, 52]], P.stoneDark, 10);
  line([[88, 4], [104, 14]], P.edge, 5);
  line([[-70, -10], [-92, 22]], P.stoneDark, 6);
  for (const lx of [-45, -15, 20, 50]) line([[lx, 30], [lx, 56]], P.ink, 9);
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

// The base map. Drawn once per shot; shots add figures, routes and slips.
// peaks 0..1 raises the Alps; snow 0..1 starts the snowfall.
function hannibalMap(o = {}) {
  const { peaks = 1, snow = 0, cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(SPAIN), P.land, { shadow: 0.7, edge: 5 });
  K.label('SPAIN', 250, 1100, 22);
  circle(300, 1100, 9, P.crimson);
  if (cityLabels) K.label('CARTAGENA', 280, 1170, 16);
  cut(P_poly(GAUL), P.land, { shadow: 0.7, edge: 5 });
  K.label('GAUL', 540, 600, 22);
  cut(P_poly(ITALY), P.land, { shadow: 0.7, edge: 5 });
  K.label('ITALY', 880, 800, 22);
  if (cityLabels) K.label('ROME', 880, 1300, 20);
  if (cityLabels) K.label('PO VALLEY', 850, 1150, 16);
  // the Rhone river, flowing south to the sea
  ctx.save(); ctx.strokeStyle = P.seaDark; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(RHONE[0][0], RHONE[0][1]);
  for (const pt of RHONE) ctx.lineTo(pt[0], pt[1]);
  ctx.stroke(); ctx.restore();
  K.label('RHONE', 545, 1000, 16);
  if (peaks > 0) {
    for (const [px, py] of ALPS_PEAKS) {
      ctx.save(); ctx.translate(px, py); ctx.scale(1, peaks);
      ctx.translate(-px, -py);
      mountain(px, py, 1);
      ctx.restore();
    }
    K.label('THE ALPS', 715, 800, 20);
  }
  K.compass(180, 1340, 0.5);
  if (snow > 0) {
    ctx.save(); ctx.globalAlpha = snow;
    for (let i = 0; i < 24; i++) {
      const sx = 620 + ((i * 67) % 320);
      const sy = 700 + ((i * 113) % 380);
      circle(sx, sy, 4, P.edge);
    }
    ctx.restore();
  }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In two eighteen BC, Rome ruled the sea and felt safe.
  { const st = Wd('eighteen', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the western Mediterranean, Rome glows on the Italian coast', draw(lt, d, t) {
      hannibalMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(880, 1300, 16, P.gold);
      ctx.restore();
      if (lt > st) K.slip('218 BC', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · But Hannibal of Carthage had a plan to strike Rome itself.
  { const st = cut_(1), ha = Wd('hannibal', 1) - st;
    add({ id: 'S02', at: st, cam: [450, 1000], zoom: 0.13, note: 'Hannibal stands at Cartagena, 218 BC ribbon', draw(lt, d, t) {
      hannibalMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 380, y: 1150, h: 300, role: 'king', dir: 1, arm: 50 });
      cut(P_circ(380, 905, 48), P.crimson, { shadow: 0.5, edge: 4 });
      circle(380, 887, 8, P.gold);
      ctx.restore();
      K.ribbon('218 BC', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ha) K.slip('HANNIBAL OF CARTHAGE', 540, 1490, eob(seg(lt, ha, ha + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ha, 'pop'); }

  // 3 · He would march his army overland, straight through the Alps.
  { const st = cut_(2), al = Wd('alps', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson route sweeps from Spain toward the Alps, soldiers march', draw(lt, d, t) {
      hannibalMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(MARCH_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(MARCH_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > al) K.slip('OVER THE ALPS', 540, 1490, eob(seg(lt, al, al + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + al, 'pop'); }

  // 4 · Thirty-eight thousand foot, eight thousand horse, thirty-seven elephants.
  { const st = cut_(3), el = Wd('elephants', 3) - st;
    add({ id: 'S04', at: st, cam: [500, 1000], zoom: 0.12, note: 'the column marches: soldiers, horsemen, and war elephants in line', draw(lt, d, t) {
      hannibalMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.18);
        if (pp > 0) { const [sx, sy] = pathPt(MARCH_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      const [ex, ey] = pathPt(MARCH_ROUTE, clamp(p - 0.55));
      if (p > 0.55) elephant(ex, ey + 10, 0.85, 1);
      const [ex2, ey2] = pathPt(MARCH_ROUTE, clamp(p - 0.72));
      if (p > 0.72) elephant(ex2, ey2 + 10, 0.7, 1);
      if (lt > el) K.slip('37 ELEPHANTS', 540, 1490, eob(seg(lt, el, el + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + el, 'pop'); }

  // 5 · At the Rhone, he ferried the elephants over on rafts.
  { const st = cut_(4), rh = Wd('rhone', 4) - st;
    add({ id: 'S05', at: st, cam: [520, 1000], zoom: 0.14, note: 'an elephant stands on a timber raft crossing the Rhone', draw(lt, d, t) {
      hannibalMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const rx = lerp(560, 450, p);
      ctx.save(); ctx.translate(rx, 1000);
      cut(P_rr(-90, 40, 180, 26, 6), '#5E4630', { shadow: 0.6, edge: 3 });
      ctx.restore();
      elephant(rx, 980, 0.8, 1);
      elephant(rx + 130, 1030, 0.6, 1);
      if (lt > rh) K.slip('THE RHONE', 540, 1490, eob(seg(lt, rh, rh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + rh, 'pop'); }

  // 6 · Then the mountains rose: snow, ice, and narrow paths.
  { const st = cut_(5), mo = Wd('mountains', 5) - st;
    add({ id: 'S06', at: st, cam: [700, 900], zoom: 0.14, note: 'the Alpine peaks rise and snow begins to fall over the pass', draw(lt, d, t) {
      hannibalMap({ peaks: eob(seg(lt, 0.05, 0.5)), snow: eio(seg(lt, 0.3, 0.8)) });
      const [px, py] = pathPt(MARCH_ROUTE, 0.62);
      K.figure({ x: px, y: py + 30, h: 170, role: 'guard', dir: 1, walk: t * 4 });
      if (lt > mo) K.slip('SNOW AND ICE', 540, 1490, eob(seg(lt, mo, mo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'pop'); }

  // 7 · Ambushers rolled rocks down on his long, strung-out column.
  { const st = cut_(6), ro = Wd('rocks', 6) - st;
    add({ id: 'S07', at: st, cam: [700, 900], zoom: 0.13, note: 'ambushers on the heights roll rocks down onto the column below', draw(lt, d, t) {
      hannibalMap({ snow: 0.7 });
      K.figure({ x: 680, y: 830, h: 180, role: 'worker', dir: 1, arm: 60 });
      K.figure({ x: 790, y: 850, h: 180, role: 'worker', dir: -1, arm: 60 });
      for (let i = 0; i < 4; i++) {
        const fall = ((t * 0.7 + i * 0.25) % 1);
        const rx = 700 + i * 28 - fall * 30;
        const ry = 880 + fall * 160;
        circle(rx, ry, 14, P.stoneDark);
      }
      K.figure({ x: 700, y: 1010, h: 170, role: 'guard', dir: 1, walk: t * 6 });
      if (lt > ro) K.slip('AMBUSH IN THE PASS', 540, 1490, eob(seg(lt, ro, ro + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ro, 'thud'); }

  // 8 · Men and horses slipped from icy tracks and fell.
  { const st = cut_(7), sl = Wd('slipped', 7) - st;
    add({ id: 'S08', at: st, cam: [700, 950], zoom: 0.13, note: 'soldiers slip and tumble on the icy track, one horse goes over the edge', draw(lt, d, t) {
      hannibalMap({ snow: 0.8 });
      const fall = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.translate(660, 990); ctx.rotate(fall * 0.9);
      K.figure({ x: 0, y: 0, h: 180, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      ctx.save(); ctx.translate(780, 1030); ctx.rotate(fall * 0.7);
      elephant(0, 0, 0.7, 1);
      ctx.restore();
      K.figure({ x: 560, y: 1010, h: 170, role: 'guard', dir: 1, walk: t * 3 });
      if (lt > sl) K.slip('ICY TRACKS', 540, 1490, eob(seg(lt, sl, sl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sl, 'thud'); }

  // 9 · Fifteen days later, he reached Italy with nearly half his army gone.
  { const st = cut_(8), fi = Wd('fifteen', 8) - st;
    add({ id: 'S09', at: st, cam: [850, 1080], zoom: 0.13, note: 'the survivors straggle down into the Po Valley, 15 DAYS ribbon', draw(lt, d, t) {
      hannibalMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy] = pathPt(MARCH_ROUTE, 0.85 + p * 0.15);
      K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 6 });
      K.figure({ x: sx - 70, y: sy + 50, h: 160, role: 'guard', dir: 1, walk: t * 6 + 1 });
      K.ribbon('15 DAYS', 540, 340, eob(seg(lt, 0.15, 0.45)), 90);
      if (lt > fi) K.slip('HALF THE ARMY GONE', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 10 · Most of his elephants were gone, but Rome was stunned.
  { const st = cut_(9), su = Wd('stunned', 9) - st;
    add({ id: 'S10', at: st, cam: [850, 1150], zoom: 0.13, note: 'one last elephant in the Po Valley, Rome trembles on the coast', draw(lt, d, t) {
      hannibalMap();
      elephant(800, 1080, 0.8, 1);
      K.figure({ x: 880, y: 1250, h: 200, role: 'king', dir: -1, arm: 70 });
      ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3);
      circle(880, 1300, 16, P.crimson);
      ctx.restore();
      if (lt > su) K.slip('ROME WAS STUNNED', 540, 1490, eob(seg(lt, su, su + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + su, 'pop'); }

  // 11 · Within weeks, he smashed Rome at Trebia.
  { const st = cut_(10), tr = Wd('trebia', 10) - st;
    add({ id: 'S11', at: st, cam: [800, 1000], zoom: 0.14, note: 'crossed swords over the Trebia river, Roman soldiers fall in the snow', draw(lt, d, t) {
      hannibalMap();
      crossedSwords(800, 950, eob(seg(lt, 0.1, 0.4)));
      const fall = eio(seg(lt, 0.3, 0.8));
      ctx.save(); ctx.translate(740, 1080); ctx.rotate(fall * 0.9);
      K.figure({ x: 0, y: 0, h: 190, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      ctx.save(); ctx.translate(870, 1090); ctx.rotate(fall * 0.8);
      K.figure({ x: 0, y: 0, h: 190, role: 'guard', dir: -1, arm: 70 });
      ctx.restore();
      K.figure({ x: 800, y: 900, h: 220, role: 'king', dir: 1, arm: 50 });
      if (lt > tr) K.slip('TREBIA, DECEMBER 218 BC', 540, 1490, eob(seg(lt, tr, tr + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'thud'); }

  // 12 · So remember, the impossible road is the one nobody guards.
  { const st = cut_(11), im = Wd('impossible', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the march route glows across the Alps', draw(lt, d, t) {
      hannibalMap();
      ctx.save(); ctx.globalAlpha = 0.7;
      K.dashedRoute(MARCH_ROUTE, 1);
      ctx.restore();
      K.seal(880, 400, lt > im ? eob(seg(lt, im, im + 0.3)) * 1.1 : 0, 'H');
      if (lt > im) K.slip('THE IMPOSSIBLE ROAD', 540, 1490, eob(seg(lt, im, im + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + im, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
