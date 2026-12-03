// ELEVEN HUNDRED ARTISTS FOOLED HITLER'S ARMY WITH RUBBER TANKS. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// north-west Europe: England top-left across the Channel, France below it with
// Normandy on its coast, Germany to the east, and the Rhine river running down
// between them. A fake army of rubber tanks, loudspeakers and false radio
// traffic marches from Normandy to the Rhine — and the real army slips across.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. England sits
// top-left across the Channel, France fills the centre with Normandy on
// its north coast, Germany stands to the east, and the Rhine river runs
// down between France and Germany. The deception route runs Normandy →
// the Rhine, where two fake divisions guard a real crossing.
const ENGLAND = [[95, 490], [380, 490], [400, 580], [250, 620], [95, 580]];
const FRANCE = [[95, 700], [480, 640], [640, 780], [600, 1080], [380, 1240], [180, 1180], [95, 950]];
const GERMANY = [[720, 620], [1000, 620], [1005, 1300], [760, 1300], [700, 1050], [690, 800]];
const RHINE = [[715, 640], [700, 850], [725, 1050], [710, 1300]];
const ROUTE = [[250, 780], [400, 880], [550, 950], [680, 1010], [800, 1060]];
const CROSSING = [[620, 1010], [700, 1030], [780, 1050]];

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

// An inflatable tank: paper body, turret and barrel. wobble 0..1 squashes it
// like rubber, so it can inflate on screen.
function rubberTank(x, y, s, wobble = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + wobble * 0.08), s * (1 - wobble * 0.12));
  cut(P_rr(-90, -28, 180, 56, 18), P.green, { shadow: 0.6, edge: 4 });
  cut(P_circ(10, -28, 34), P.green, { shadow: 0.5, edge: 4 });
  line([[40, -28], [120, -28]], P.ink, 8);
  circle(-60, 34, 14, P.ink); circle(0, 34, 14, P.ink); circle(60, 34, 14, P.ink);
  ctx.restore();
}

// A sound truck: paper truck with a big speaker cone on its back.
function speakerTruck(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-110, -20, 150, 60, 8), P.sepia, { shadow: 0.6, edge: 4 });
  cut(P_rr(40, -55, 70, 95, 8), P.stoneDark, { shadow: 0.5, edge: 4 });
  circle(-70, 48, 16, P.ink); circle(70, 48, 16, P.ink);
  // the speaker cone, pointing forward
  cut(P_poly([[110, -55], [170, -95], [170, -15]]), P.crimson, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Expanding sound arcs from (x, y); p 0..1 grows them.
function soundArcs(x, y, p, n = 3) {
  for (let i = 0; i < n; i++) {
    const r = 40 + ((p * 260 + i * 85) % 260);
    ctx.save(); ctx.globalAlpha = 0.85 - (r / 300) * 0.7; ctx.strokeStyle = P.crimson; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, r, -0.9, 0.9); ctx.stroke(); ctx.restore();
  }
}

// A small flag on a pole; colour and scale pop it in.
function flag(x, y, color, sc) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  line([[0, 0], [0, -110]], P.ink, 5);
  cut(P_poly([[0, -110], [80, -90], [0, -70]]), color, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// river=true draws the Rhine; cityLabels=false hides the place labels.
function europeMap(o = {}) {
  const { river = true, cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ENGLAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('ENGLAND', 240, 545, 20);
  cut(P_poly(FRANCE), P.land, { shadow: 0.7, edge: 5 });
  K.label('FRANCE', 330, 900, 24);
  circle(250, 780, 9, P.crimson);
  if (cityLabels) K.label('NORMANDY', 250, 830, 16);
  cut(P_poly(GERMANY), P.land, { shadow: 0.7, edge: 5 });
  K.label('GERMANY', 850, 850, 22);
  if (river) {
    ctx.save(); ctx.strokeStyle = P.seaDark; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(RHINE[0][0], RHINE[0][1]);
    for (let i = 1; i < RHINE.length; i++) ctx.lineTo(RHINE[i][0], RHINE[i][1]);
    ctx.stroke(); ctx.restore();
    if (cityLabels) K.label('RHINE', 760, 1150, 18);
  }
  if (cityLabels) K.label('ENGLISH CHANNEL', 480, 600, 18);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen forty-four, America sent an army that never existed.
  { const st = Wd('army', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of north-west Europe, ghostly rubber tanks flicker over France', draw(lt, d, t) {
      europeMap();
      // the ghost army: pale, flickering tank shapes
      ctx.save(); ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 3);
      rubberTank(350, 900, 0.7);
      rubberTank(500, 1000, 0.6);
      ctx.restore();
      K.ribbon('1944', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('AN ARMY THAT NEVER EXISTED', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 36);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · They were called the Ghost Army, eleven hundred men strong.
  { const st = cut_(1), gh = Wd('ghost', 1) - st;
    add({ id: 'S02', at: st, cam: [400, 900], zoom: 0.13, note: 'a row of artists and soldiers stands on the map, Ghost Army ribbon', draw(lt, d, t) {
      europeMap();
      const roles = ['scholar', 'merchant', 'worker', 'guard', 'sailor'];
      for (let i = 0; i < 5; i++) {
        const sc = eob(seg(lt, 0.1 + i * 0.08, 0.3 + i * 0.08));
        ctx.save(); ctx.globalAlpha = sc;
        K.figure({ x: 220 + i * 130, y: 1000, h: 220, role: roles[i], dir: 1 });
        ctx.restore();
      }
      K.ribbon('GHOST ARMY', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > gh) K.slip('ELEVEN HUNDRED MEN', 540, 1490, eob(seg(lt, gh, gh + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + gh, 'pop'); }

  // 3 · Artists and designers, recruited from art schools.
  { const st = cut_(2), ar = Wd('artists', 2) - st;
    add({ id: 'S03', at: st, cam: [450, 900], zoom: 0.13, note: 'an artist paints a tank on paper while designers sketch beside him', draw(lt, d, t) {
      europeMap({ cityLabels: false });
      K.figure({ x: 380, y: 980, h: 280, role: 'scholar', dir: 1, arm: 45 });
      K.figure({ x: 580, y: 990, h: 240, role: 'merchant', dir: -1, arm: 30 });
      // the palette
      cut(P_circ(300, 1050, 42), P.parch, { shadow: 0.5, edge: 3 });
      circle(285, 1035, 9, P.crimson); circle(315, 1035, 9, P.gold); circle(300, 1065, 9, P.green);
      // the painted tank on paper
      ctx.save(); ctx.translate(700, 950); ctx.rotate(-0.06);
      cut(P_rr(-110, -70, 220, 140, 6), P.edge, { shadow: 0.5, edge: 3 });
      rubberTank(0, 0, 0.45);
      ctx.restore();
      if (lt > ar) K.slip('ARTISTS AND DESIGNERS', 540, 1490, eob(seg(lt, ar, ar + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'pop'); }

  // 4 · Their tanks were made of rubber, and weighed ninety-three pounds.
  { const st = cut_(3), ru = Wd('rubber', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.14, note: 'a rubber tank inflates on the map, wobbling like a balloon', draw(lt, d, t) {
      europeMap();
      const infl = eob(seg(lt, 0.1, 0.6));
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * infl;
      rubberTank(540, 950, 0.4 + 0.9 * infl, Math.sin(t * 5) * 0.5 + 0.5);
      ctx.restore();
      if (lt > ru) K.slip('RUBBER TANKS', 540, 1490, eob(seg(lt, ru, ru + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ru, 'boing', { gain: 0.5 }); }

  // 5 · From a quarter-mile away, no one could tell.
  { const st = cut_(4), aw = Wd('away', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.12, note: 'a distant observer peers through a spyglass at the rubber tank', draw(lt, d, t) {
      europeMap();
      rubberTank(700, 900, 0.55);
      // dashed sight lines from the observer to the tank
      ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(300, 950); ctx.lineTo(620, 905); ctx.stroke(); ctx.restore();
      K.figure({ x: 300, y: 980, h: 240, role: 'guard', dir: 1 });
      circle(340, 880, 22, P.gold);
      if (lt > aw) K.slip('NO ONE COULD TELL', 540, 1490, eob(seg(lt, aw, aw + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + aw, 'pop'); }

  // 6 · Giant speakers blasted the sounds of tanks on the move.
  { const st = cut_(5), sp = Wd('speakers', 5) - st;
    add({ id: 'S06', at: st, cam: [500, 950], zoom: 0.13, note: 'a sound truck rolls along, crimson sound arcs bursting from its speaker', draw(lt, d, t) {
      europeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [tx, ty] = pathPt(ROUTE, clamp(p * 0.4));
      speakerTruck(tx, ty, 0.8, 1);
      soundArcs(tx + 150, ty - 55, (t * 0.5) % 1);
      if (lt > sp) K.slip('GIANT SPEAKERS', 540, 1490, eob(seg(lt, sp, sp + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + sp, 'pop'); }

  // 7 · Fake radio traffic told the Germans a division was coming.
  { const st = cut_(6), ra = Wd('radio', 6) - st;
    add({ id: 'S07', at: st, cam: [700, 900], zoom: 0.13, note: 'a radio mast sends out rings of fake traffic toward Germany', draw(lt, d, t) {
      europeMap();
      // the radio mast
      line([[450, 1050], [450, 800]], P.ink, 6);
      line([[450, 800], [380, 880]], P.ink, 4);
      line([[450, 800], [520, 880]], P.ink, 4);
      circle(450, 790, 10, P.crimson);
      soundArcs(450, 790, (t * 0.4) % 1);
      K.figure({ x: 620, y: 1050, h: 220, role: 'guard', dir: -1 });
      if (lt > ra) K.slip('FAKE RADIO', 540, 1490, eob(seg(lt, ra, ra + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ra, 'pop'); }

  // 8 · From Normandy to the Rhine, they staged more than twenty deceptions.
  { const st = cut_(7), no = Wd('normandy', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson route sweeps from Normandy to the Rhine, figures march behind it', draw(lt, d, t) {
      europeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > no) K.slip('TWENTY DECEPTIONS', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + no, 'pop'); }

  // 9 · At the Rhine, they faked two divisions — thirty thousand men.
  { const st = cut_(8), rh = Wd('rhine', 8) - st;
    add({ id: 'S09', at: st, cam: [800, 1000], zoom: 0.14, note: 'two flags rise over the Rhine, rubber tanks mass behind them', draw(lt, d, t) {
      europeMap();
      flag(700, 950, P.crimson, eob(seg(lt, 0.1, 0.4)));
      flag(850, 980, P.gold, eob(seg(lt, 0.25, 0.55)));
      rubberTank(700, 1080, 0.5);
      rubberTank(860, 1100, 0.5);
      K.ribbon('30,000 MEN', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > rh) K.slip('THIRTY THOUSAND', 540, 1490, eob(seg(lt, rh, rh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + rh, 'pop'); }

  // 10 · Real troops crossed the river, and met almost no resistance.
  { const st = cut_(9), tr = Wd('troops', 9) - st;
    add({ id: 'S10', at: st, cam: [720, 1030], zoom: 0.13, note: 'real soldiers cross the Rhine on the dashed route, the far bank is empty', draw(lt, d, t) {
      europeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CROSSING, p);
      if (p > 0.05) headAt(head, P.green, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(CROSSING, pp); K.figure({ x: sx, y: sy + 30, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > tr) K.slip('ALMOST NO RESISTANCE', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + tr, 'pop'); }

  // 11 · Their secret stayed hidden for fifty years, until nineteen ninety-six.
  { const st = cut_(10), hi = Wd('hidden', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'a sealed envelope over the map, 1996 ribbon, the seal cracks open', draw(lt, d, t) {
      europeMap();
      const open = eio(seg(lt, 0.3, 0.8));
      // the sealed envelope
      ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.04);
      cut(P_rr(-180, -120, 360, 240, 8), P.edge, { shadow: 0.7, edge: 4 });
      line([[-180, -120], [0, 20]], P.ink, 3);
      line([[180, -120], [0, 20]], P.ink, 3);
      ctx.restore();
      K.seal(540, 900, (1 - open) * 1.1, 'G');
      K.ribbon('1996', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > hi) K.slip('SECRET HIDDEN', 540, 1490, eob(seg(lt, hi, hi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + hi, 'pop'); }

  // 12 · So remember, sometimes the bravest weapon is a lie.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the ghost tanks fade away, a single gold seal remains', draw(lt, d, t) {
      europeMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      rubberTank(400, 950, 0.6);
      rubberTank(650, 1000, 0.55);
      ctx.restore();
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'G');
      if (lt > re) K.slip('THE BRAVEST WEAPON', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
