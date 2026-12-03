// ONE MISREAD SENTENCE BROUGHT DOWN THE BERLIN WALL — 9 NOVEMBER 1989. (Paper Atlas)
// 12 shots, one per script line. One shared parchment map of divided Berlin:
// West Berlin on the left, East Berlin on the right, the Wall running down the
// middle, the Brandenburg Gate at its heart and the Bornholmer Street crossing
// at the top. No invented dialogue: the quoted words are Schabowski's own.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. West Berlin fills
// the left half, East Berlin the right half, and the Wall runs down x=540
// from y=500 to y=1400. Bornholmer Street crossing sits at the top of the
// Wall, the Brandenburg Gate at its middle.
const WEST = [[110, 560], [520, 560], [520, 1360], [110, 1360]];
const EAST = [[560, 560], [970, 560], [970, 1360], [560, 1360]];
const WALL_TOP = 500, WALL_BOTTOM = 1400, WALL_X = 540;
const GATE_Y = 950, CROSS_Y = 620;
const NEWS_ROUTES = [
  [[540, 950], [540, 700], [540, 620]],
  [[540, 950], [700, 950], [900, 950]],
  [[540, 950], [540, 1150], [540, 1300]],
];
const CROWD_ROUTE = [[700, 620], [540, 620], [420, 620]];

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

// The Wall: a stone-grey band down the middle of the city. gap 0..1 opens a
// break around the Bornholmer crossing (y 560-700).
function drawWall(gap = 0) {
  const g0 = 560, g1 = 700;
  ctx.save(); ctx.strokeStyle = P.stoneDark; ctx.lineWidth = 16; ctx.lineCap = 'butt';
  if (gap <= 0) { line([[WALL_X, WALL_TOP], [WALL_X, WALL_BOTTOM]], P.stoneDark, 16); }
  else {
    line([[WALL_X, WALL_TOP], [WALL_X, g0]], P.stoneDark, 16);
    line([[WALL_X, g1], [WALL_X, WALL_BOTTOM]], P.stoneDark, 16);
  }
  ctx.restore();
  // watchtowers along the wall
  for (const wy of [800, 1150]) {
    cut(P_rr(WALL_X - 16, wy - 60, 32, 60, 4), P.stone, { shadow: 0.5, edge: 3 });
    cut(P_rr(WALL_X - 24, wy - 92, 48, 36, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
  }
  if (gap > 0) {
    for (let i = 0; i < 4; i++) {
      const fy = g0 + 20 + i * 32 + gap * 60;
      const fx = WALL_X + ((i % 2) ? 22 : -22) * gap;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(gap * (i % 2 ? 0.8 : -0.8));
      cut(P_rr(-14, -9, 28, 18, 3), P.stone, { shadow: 0.4, edge: 2 });
      ctx.restore();
    }
  }
}

// The Brandenburg Gate: six columns and a roof, astride the Wall.
function brandenburg(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-110, -90, 220, 26, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
  for (const cx of [-90, -54, -18, 18, 54, 90]) cut(P_rr(cx - 9, -64, 18, 120, 3), P.stone, { shadow: 0.4, edge: 2 });
  cut(P_rr(-110, 56, 220, 14, 3), P.stoneDark, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// A press-conference desk with microphones.
function pressDesk(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-130, 0, 260, 60, 6), P.sepia, { shadow: 0.6, edge: 3 });
  for (const mx of [-60, 0, 60]) {
    line([[mx, 0], [mx, -60]], P.ink, 5);
    circle(mx, -68, 12, P.ink);
  }
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function berlinMap(o = {}) {
  const { gap = 0, gate = true, crowd = 0, labels = true } = o;
  K.parchment(6);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(WEST), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(EAST), P.parchDark, { shadow: 0.7, edge: 5 });
  if (labels) {
    K.label('WEST BERLIN', 310, 700, 24);
    K.label('EAST BERLIN', 770, 700, 24);
    K.label('BORNHOLMER STR.', 770, 600, 18);
  }
  drawWall(gap);
  if (gate) brandenburg(WALL_X, GATE_Y, 0.9);
  // the crossing checkpoint at the top of the wall
  cut(P_rr(WALL_X - 40, CROSS_Y - 30, 80, 60, 4), P.stone, { shadow: 0.5, edge: 3 });
  if (crowd > 0) {
    for (let i = 0; i < 12; i++) {
      const cx = 620 + rnd(i + 2) * 260;
      const cy = 560 + rnd(i + 8) * 200;
      ctx.save(); ctx.globalAlpha = 0.9 * crowd; circle(cx, cy, 13, P.ink); ctx.restore();
    }
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · For twenty-eight years, a wall cut one city in two.
  { const st = Wd('years', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of divided Berlin, the wall glows stone-grey', draw(lt, d, t) {
      berlinMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      line([[WALL_X, WALL_TOP], [WALL_X, WALL_BOTTOM]], P.stoneDark, 22);
      ctx.restore();
      K.ribbon('1961 — 1989', 540, 340, eob(seg(lt, 0.1, 0.4)), 64);
      if (lt > st) K.slip('ONE CITY IN TWO', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Berlin was divided, and families were torn apart.
  { const st = cut_(1), be = Wd('berlin', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.13, note: 'two figures reach for each other across the wall', draw(lt, d, t) {
      berlinMap({ labels: false });
      K.figure({ x: 420, y: 1050, h: 280, role: 'merchant', dir: 1, arm: 70 });
      K.figure({ x: 660, y: 1050, h: 280, role: 'queen', dir: -1, arm: 70 });
      if (lt > be) K.slip('BERLIN DIVIDED', 540, 1490, eob(seg(lt, be, be + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + be, 'pop'); }

  // 3 · On the ninth of November, nineteen eighty-nine, the pressure broke.
  { const st = cut_(2), no = Wd('november', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'crowds press against the wall from the east, 9 NOV 1989 ribbon', draw(lt, d, t) {
      const p = eob(seg(lt, 0.1, 0.6));
      berlinMap({ crowd: p });
      K.ribbon('9 NOV 1989', 540, 340, eob(seg(lt, 0.15, 0.45)), 72);
      if (lt > no) K.slip('THE PRESSURE BROKE', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + no, 'thud'); }

  // 4 · That evening, spokesman Günter Schabowski faced the press.
  { const st = cut_(3), sc = Wd('schabowski', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.13, note: 'Schabowski at the press desk, microphones in front of him', draw(lt, d, t) {
      berlinMap({ labels: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 1000, h: 300, role: 'scholar', dir: 1, arm: 25 });
      ctx.restore();
      pressDesk(540, 1050, 0.9);
      if (lt > sc) K.slip('SCHABOWSKI', 540, 1490, eob(seg(lt, sc, sc + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sc, 'pop'); }

  // 5 · He had just been handed a note about new travel rules.
  { const st = cut_(4), no2 = Wd('note', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.14, note: 'a paper note slides across the desk into his hand', draw(lt, d, t) {
      berlinMap({ labels: false });
      K.figure({ x: 540, y: 1000, h: 300, role: 'scholar', dir: 1, arm: 45 });
      pressDesk(540, 1050, 0.9);
      const nx = lerp(700, 590, eob(seg(lt, 0.1, 0.6)));
      K.slip('NEW TRAVEL RULES', nx, 1010, eob(seg(lt, 0.1, 0.4)), 0.05, 34);
      if (lt > no2) K.slip('THE NOTE', 540, 1490, eob(seg(lt, no2, no2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + no2, 'pop'); }

  // 6 · The rules were meant to start the next day, with papers.
  { const st = cut_(5), ne = Wd('next', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'a timeline from 9 NOV to 10 NOV, the marker rests on the 10th', draw(lt, d, t) {
      berlinMap({ labels: false });
      K.timeline(['9 NOV', '10 NOV'], 240, 1150, 600, eob(seg(lt, 0.2, 0.6)), 1);
      K.label('MEANT FOR TOMORROW', 540, 1300, 26);
      if (lt > ne) K.slip('NEXT DAY', 540, 1490, eob(seg(lt, ne, ne + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'pop'); }

  // 7 · But a reporter asked when, and Schabowski paused.
  { const st = cut_(6), as = Wd('asked', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.13, note: 'a reporter raises his hand, a question mark hangs over the desk', draw(lt, d, t) {
      berlinMap({ labels: false });
      K.figure({ x: 540, y: 1000, h: 300, role: 'scholar', dir: 1, arm: 15 });
      pressDesk(540, 1050, 0.9);
      K.figure({ x: 350, y: 1150, h: 220, role: 'merchant', dir: 1, arm: 80 });
      K.label('?', 420, 850, 72, P.crimson);
      if (lt > as) K.slip('WHEN?', 540, 1490, eob(seg(lt, as, as + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + as, 'pop'); }

  // 8 · As far as I know, he said, effective immediately, without delay.
  { const st = cut_(7), im = Wd('immediately', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.12, note: 'gold ribbon IMMEDIATELY bursts over the map', draw(lt, d, t) {
      berlinMap({ labels: false });
      K.figure({ x: 540, y: 1000, h: 300, role: 'scholar', dir: 1, arm: 60 });
      pressDesk(540, 1050, 0.9);
      K.ribbon('IMMEDIATELY', 540, 340, eob(seg(lt, 0.1, 0.5)), 80);
      if (lt > im) K.slip('WITHOUT DELAY', 540, 1490, eob(seg(lt, im, im + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + im, 'boing', { gain: 0.5 }); }

  // 9 · Within minutes, the news spread, and crowds rushed to the wall.
  { const st = cut_(8), mi = Wd('minutes', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson routes radiate from the gate to every crossing', draw(lt, d, t) {
      berlinMap({ crowd: 0.6 });
      const p = eio(clamp(lt / (d * 0.85)));
      for (const route of NEWS_ROUTES) {
        const head = K.dashedRoute(route, p);
        if (p > 0.05) headAt(head, P.crimson, 0.9);
      }
      if (lt > mi) K.slip('THE NEWS SPREAD', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + mi, 'pop'); }

  // 10 · At Bornholmer Street, the guards opened the gates that night.
  { const st = cut_(9), bo = Wd('bornholmer', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 750], zoom: 0.14, note: 'the wall breaks open at Bornholmer Street, crowds stream through', draw(lt, d, t) {
      const gap = eob(seg(lt, 0.2, 0.7));
      berlinMap({ gap, crowd: 0.8 });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CROWD_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.14);
        if (pp > 0) { const [sx, sy] = pathPt(CROWD_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'merchant', dir: -1, walk: t * 9 }); }
      }
      K.ribbon('THAT NIGHT', 540, 340, eob(seg(lt, 0.1, 0.4)), 64);
      if (lt > bo) K.slip('THE GATES OPENED', 540, 1490, eob(seg(lt, bo, bo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + bo, 'thud'); }

  // 11 · People climbed the wall, and strangers hugged like family.
  { const st = cut_(10), cl = Wd('climbed', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.13, note: 'figures stand on top of the wall and embrace across it', draw(lt, d, t) {
      berlinMap({ gap: 1 });
      const rise = eob(seg(lt, 0.1, 0.6));
      ctx.save(); ctx.globalAlpha = rise;
      K.figure({ x: 500, y: 900, h: 240, role: 'merchant', dir: 1, arm: 70 });
      K.figure({ x: 580, y: 900, h: 240, role: 'queen', dir: -1, arm: 70 });
      ctx.restore();
      K.figure({ x: 420, y: 1150, h: 220, role: 'worker', dir: 1, arm: 40 });
      K.figure({ x: 660, y: 1150, h: 220, role: 'guard', dir: -1, arm: 40 });
      if (lt > cl) K.slip('PEOPLE CLIMBED', 540, 1490, eob(seg(lt, cl, cl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'pop'); }

  // 12 · One misread sentence had brought a wall down.
  { const st = cut_(11), mi2 = Wd('misread', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the wall lies in pieces, wax seal', draw(lt, d, t) {
      const loop = Math.abs(Math.sin(t * 0.9));
      berlinMap({ gap: 0.6 + loop * 0.4, labels: false });
      K.seal(880, 400, lt > mi2 ? eob(seg(lt, mi2, mi2 + 0.3)) * 1.1 : 0, 'B');
      if (lt > mi2) K.slip('A WALL CAME DOWN', 540, 1490, eob(seg(lt, mi2, mi2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mi2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
