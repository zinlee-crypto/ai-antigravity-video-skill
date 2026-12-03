// ROME SENT ITS LARGEST ARMY EVER TO CANNAE. HANNIBAL TURNED IT INTO A TRAP. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Italy: Rome top-centre, the boot running down to the heel, Cannae on the
// Apulian coast by the Aufidus river, the Adriatic to the east. Rome marches
// south in a deep block; Hannibal bends his line into a crescent, lets the
// centre give way, and his cavalry closes the ring behind them.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Italy is a
// diagonal band from top-centre to bottom-centre, the Adriatic to its east,
// Rome at (420,620), Cannae at (450,1150) by the Aufidus river. The Roman
// march runs Rome → Cannae. The Carthaginian crescent bulges north toward
// the Romans at y ~920, then sags south into a pocket at y ~1080.
const ITALY = [[250, 490], [520, 490], [580, 700], [500, 900], [540, 1100], [480, 1300], [400, 1430], [300, 1430], [330, 1250], [280, 1050], [220, 850], [180, 650]];
const AUFIDUS = [[380, 1080], [520, 1120]];
const MARCH_ROUTE = [[420, 640], [460, 800], [470, 950], [455, 1120]];
const CRESCENT = [[300, 1000], [400, 940], [500, 920], [600, 940], [700, 1000]];
const POCKET = [[300, 1000], [400, 1060], [500, 1080], [600, 1060], [700, 1000]];
const CAV_LEFT = [[300, 1000], [220, 950], [210, 850], [330, 830]];
const CAV_RIGHT = [[700, 1000], [780, 950], [790, 850], [670, 830]];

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

// A block of Roman legionaries: a tight grid of crimson shields.
function romanBlock(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      cut(P_rr(-70 + c * 38, -50 + r * 38, 30, 30, 5), P.crimson, { shadow: 0.4, edge: 2 });
    }
  }
  ctx.restore();
}

// The Carthaginian line through pts: a gold spine with a figure on each point.
function carthLine(pts, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.globalAlpha = sc;
  ctx.strokeStyle = P.gold; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const pt of pts) ctx.lineTo(pt[0], pt[1]);
  ctx.stroke();
  for (const pt of pts) circle(pt[0], pt[1], 10, P.ink);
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
// sunset 0..1 lowers a gold sun and darkens the field.
function cannaeMap(o = {}) {
  const { sunset = 0, cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ITALY), P.land, { shadow: 0.7, edge: 5 });
  K.label('ADRIATIC SEA', 800, 700, 20);
  K.label('ITALY', 330, 780, 20);
  circle(420, 620, 9, P.crimson);
  if (cityLabels) K.label('ROME', 420, 670, 20);
  circle(450, 1150, 9, P.crimson);
  if (cityLabels) K.label('CANNAE', 450, 1200, 20);
  ctx.save(); ctx.strokeStyle = P.seaDark; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(AUFIDUS[0][0], AUFIDUS[0][1]);
  for (const pt of AUFIDUS) ctx.lineTo(pt[0], pt[1]);
  ctx.stroke(); ctx.restore();
  if (cityLabels) K.label('AUFIDUS RIVER', 450, 1065, 14);
  K.compass(180, 1340, 0.5);
  if (sunset > 0) {
    ctx.save(); ctx.globalAlpha = sunset * 0.9;
    cut(P_circ(880, 560, 70), '#EFC66A', { shadow: 0.4, edge: 5 });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = sunset * 0.25; ctx.fillStyle = '#7A2E3A'; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Two years after the Alps, Rome raised its largest army ever.
  { const st = Wd('largest', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Italy, Rome glows at the top, 216 BC ribbon', draw(lt, d, t) {
      cannaeMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(420, 620, 16, P.gold);
      ctx.restore();
      K.ribbon('216 BC', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('LARGEST ARMY EVER', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Eighty-six thousand Romans marched south to crush Hannibal.
  { const st = cut_(1), ei = Wd('eighty', 1) - st;
    add({ id: 'S02', at: st, cam: [450, 900], zoom: 0.12, note: 'Roman blocks march south along a crimson route toward Cannae', draw(lt, d, t) {
      cannaeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(MARCH_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) { const [sx, sy] = pathPt(MARCH_ROUTE, pp); romanBlock(sx, sy, 0.8); }
      }
      if (lt > ei) K.slip('86,000 ROMANS', 540, 1490, eob(seg(lt, ei, ei + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ei, 'pop'); }

  // 3 · Hannibal had fifty thousand, and a plan no one expected.
  { const st = cut_(2), fi = Wd('fifty', 2) - st;
    add({ id: 'S03', at: st, cam: [500, 1000], zoom: 0.13, note: 'Hannibal stands before his smaller army at Cannae', draw(lt, d, t) {
      cannaeMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 500, y: 1120, h: 300, role: 'king', dir: 1, arm: 50 });
      cut(P_circ(500, 867, 48), P.crimson, { shadow: 0.5, edge: 4 });
      circle(500, 849, 8, P.gold);
      ctx.restore();
      romanBlock(500, 760, 0.7);
      if (lt > fi) K.slip('50,000 — AND A PLAN', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 4 · He bent his centre forward, like a crescent moon.
  { const st = cut_(3), cr = Wd('crescent', 3) - st;
    add({ id: 'S04', at: st, cam: [500, 980], zoom: 0.13, note: 'the Carthaginian line bends forward into a crescent bulging at the Romans', draw(lt, d, t) {
      cannaeMap();
      carthLine(CRESCENT, eob(seg(lt, 0.1, 0.5)));
      const cs = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.globalAlpha = cs;
      cut(P_circ(880, 560, 34), '#EFC66A', { shadow: 0.4, edge: 4 });
      ctx.restore();
      romanBlock(500, 760, 0.7);
      if (lt > cr) K.slip('THE CRESCENT', 540, 1490, eob(seg(lt, cr, cr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'pop'); }

  // 5 · His weakest stood in the middle, his best on the wings.
  { const st = cut_(4), mi = Wd('middle', 4) - st;
    add({ id: 'S05', at: st, cam: [500, 980], zoom: 0.13, note: 'small figures hold the bulging centre, tall veterans anchor both wings', draw(lt, d, t) {
      cannaeMap();
      carthLine(CRESCENT, 1);
      const ws = eob(seg(lt, 0.1, 0.4));
      ctx.save(); ctx.globalAlpha = ws;
      K.figure({ x: 500, y: 1010, h: 180, role: 'guard', dir: -1 });
      K.figure({ x: 440, y: 1015, h: 170, role: 'guard', dir: -1 });
      K.figure({ x: 560, y: 1015, h: 170, role: 'guard', dir: -1 });
      ctx.restore();
      const bs = eob(seg(lt, 0.35, 0.65));
      ctx.save(); ctx.globalAlpha = bs;
      K.figure({ x: 300, y: 1090, h: 260, role: 'king', dir: 1 });
      K.figure({ x: 700, y: 1090, h: 260, role: 'king', dir: -1 });
      ctx.restore();
      if (lt > mi) K.slip('WEAK CENTRE, STRONG WINGS', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 6 · The Romans charged straight in, hungry for the kill.
  { const st = cut_(5), ch = Wd('charged', 5) - st;
    add({ id: 'S06', at: st, cam: [500, 950], zoom: 0.12, note: 'the Roman block drives south into the crescent, dust rising', draw(lt, d, t) {
      cannaeMap();
      carthLine(CRESCENT, 1);
      const p = eio(clamp(lt / (d * 0.85)));
      const by = lerp(700, 850, p);
      romanBlock(500, by, 0.9);
      K.figure({ x: 500, y: 1010, h: 180, role: 'guard', dir: -1 });
      if (lt > ch) K.slip('THE CHARGE', 540, 1490, eob(seg(lt, ch, ch + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.7 }); cue(st + ch, 'pop'); }

  // 7 · His centre gave way, slowly, drawing them deeper inside.
  { const st = cut_(6), de = Wd('deeper', 6) - st;
    add({ id: 'S07', at: st, cam: [500, 980], zoom: 0.12, note: 'the crescent sags into a pocket as the Romans push deeper inside', draw(lt, d, t) {
      cannaeMap();
      const sag = eio(clamp(lt / (d * 0.8)));
      const mid = CRESCENT.map((pt, i) => {
        const k = i === 2 ? sag : (i === 1 || i === 3 ? sag * 0.6 : 0);
        return [pt[0], pt[1] + k * 160];
      });
      carthLine(mid, 1);
      romanBlock(500, 950, 0.9);
      if (lt > de) K.slip('DRAWN DEEPER', 540, 1490, eob(seg(lt, de, de + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de, 'pop'); }

  // 8 · Then his cavalry swept around and closed the ring behind them.
  { const st = cut_(7), ca = Wd('cavalry', 7) - st;
    add({ id: 'S08', at: st, cam: [500, 950], zoom: 0.12, note: 'cavalry routes sweep around both flanks and close behind the Romans', draw(lt, d, t) {
      cannaeMap();
      carthLine(POCKET, 1);
      romanBlock(500, 980, 0.9);
      const p = eio(clamp(lt / (d * 0.85)));
      const h1 = K.dashedRoute(CAV_LEFT, p);
      const h2 = K.dashedRoute(CAV_RIGHT, p);
      if (p > 0.05) { headAt(h1, P.crimson, 1); headAt(h2, P.crimson, 1); }
      if (lt > ca) K.slip('THE RING CLOSES', 540, 1490, eob(seg(lt, ca, ca + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ca, 'pop'); }

  // 9 · The Romans were trapped, with nowhere left to run.
  { const st = cut_(8), tr = Wd('trapped', 8) - st;
    add({ id: 'S09', at: st, cam: [500, 980], zoom: 0.13, note: 'a crimson ring closes around the Roman block, no gap left', draw(lt, d, t) {
      cannaeMap();
      carthLine(POCKET, 1);
      romanBlock(500, 980, 0.9);
      const rs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = rs; ctx.strokeStyle = P.crimson; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(500, 980, 260, 170, 0, 0, TAU); ctx.stroke(); ctx.restore();
      if (lt > tr) K.slip('TRAPPED', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'thud'); }

  // 10 · By sunset, seventy thousand lay dead, by Polybius's count.
  { const st = cut_(9), su = Wd('sunset', 9) - st;
    add({ id: 'S10', at: st, cam: [500, 980], zoom: 0.12, note: 'the sun sets over the field, fallen Roman shields scattered', draw(lt, d, t) {
      cannaeMap({ sunset: eio(seg(lt, 0.05, 0.5)) });
      carthLine(POCKET, 0.5);
      const fall = eio(seg(lt, 0.2, 0.7));
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(420 + i * 80, 1010 + (i % 2) * 30); ctx.rotate(fall * (i % 2 ? 0.8 : -0.8));
        cut(P_rr(-16, -10, 32, 20, 3), P.crimson, { shadow: 0.4, edge: 2 });
        ctx.restore();
      }
      if (lt > su) K.slip('70,000 DEAD — POLYBIUS', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + su, 'thud'); }

  // 11 · One consul fell that day; the other fled the field.
  { const st = cut_(10), co = Wd('consul', 10) - st;
    add({ id: 'S11', at: st, cam: [500, 1000], zoom: 0.13, note: 'Paullus falls with his banner, Varro rides away from the field', draw(lt, d, t) {
      cannaeMap({ sunset: 0.6 });
      const fall = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.translate(420, 1080); ctx.rotate(fall * 0.9);
      K.figure({ x: 0, y: 0, h: 260, role: 'king', dir: 1, arm: 70 });
      ctx.restore();
      const by = 950 + fall * 120;
      line([[560, 1080], [560, 900]], P.ink, 6);
      ctx.save(); ctx.translate(560, by); ctx.rotate(0.15 + fall * 0.5);
      cut(P_poly([[0, 0], [90, -25], [0, -50]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      const p = eio(clamp(lt / (d * 0.85)));
      const [vx, vy] = pathPt([[700, 1000], [800, 850], [900, 700]], p);
      K.figure({ x: vx, y: vy, h: 170, role: 'guard', dir: 1, walk: t * 8 });
      if (lt > co) K.slip('PAULLUS FELL', 540, 1490, eob(seg(lt, co, co + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + co, 'thud'); }

  // 12 · So remember, the trap that wins is the one you walk into.
  { const st = cut_(11), tr2 = Wd('trap', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the crescent and the ring still drawn on the field', draw(lt, d, t) {
      cannaeMap();
      carthLine(POCKET, 0.8);
      ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = P.crimson; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(500, 980, 260, 170, 0, 0, TAU); ctx.stroke(); ctx.restore();
      K.seal(880, 400, lt > tr2 ? eob(seg(lt, tr2, tr2 + 0.3)) * 1.1 : 0, 'C');
      if (lt > tr2) K.slip('THE TRAP THAT WINS', 540, 1490, eob(seg(lt, tr2, tr2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + tr2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
