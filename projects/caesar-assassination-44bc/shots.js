// TWENTY-THREE STABS ON THE IDES OF MARCH — THE DAY ROME'S REPUBLIC DIED. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Rome in 44 BC: the Tiber winding down the left, the Capitoline Hill, the
// Forum in the middle, and the Theatre of Pompey with its Curia where the
// Senate met on the Ides of March. Sixty senators plot, Casca strikes first,
// Caesar falls at Pompey's statue — and the Republic falls with him.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The Tiber winds
// down the left side, the Capitoline Hill rises top-left, the Forum sits in
// the middle, and the Theatre of Pompey with its Curia stands on the right.
// Caesar's last walk runs from the Forum to the Curia.
const TIBER = [[70, 700], [200, 760], [280, 900], [220, 1080], [300, 1250], [250, 1430], [70, 1430], [70, 700]];
const CAPITOL = [[330, 520], [520, 510], [560, 640], [450, 700], [330, 660]];
const FORUM = [[480, 850], [640, 840], [660, 1000], [500, 1010]];
const CURIA_ROUTE = [[560, 930], [660, 860], [760, 780]];
const POMPEY = [820, 760];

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

// A Roman temple: stone block, columns, triangular pediment.
function temple(x, y, s = 1, fill = P.stone) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-70, -60, 140, 120, 6), fill, { shadow: 0.7, edge: 5 });
  for (let i = -2; i <= 2; i++) line([[i * 28, -60], [i * 28, -110]], P.edge, 8);
  cut(P_poly([[-80, -110], [0, -150], [80, -110]]), P.stoneDark, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Pompey's statue: a robed stone figure on a pedestal. No blood, no body.
function statue(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-32, 0, 64, 30, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-26, 0], [26, 0], [16, -95], [-16, -95]]), P.stone, { shadow: 0.5, edge: 3 });
  circle(0, -112, 18, P.stone);
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -112, 18, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.restore();
}

// A short dagger: blade and handle, held at an angle.
function dagger(x, y, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[0, 0], [0, -55]], '#C9CDD2', 8);
  cut(P_rr(-14, 0, 28, 14, 4), '#5E4630', { shadow: 0.4, edge: 2 });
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

function crown(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-30, 12], [-30, -12], [-15, 2], [0, -16], [15, 2], [30, -12], [30, 12]]), P.gold, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function romeMap(o = {}) {
  const { forumLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(TIBER), P.sea, { shadow: 0.4, edge: 4 });
  K.label('TIBER', 190, 1100, 20);
  cut(P_poly(CAPITOL), P.stone, { shadow: 0.7, edge: 5 });
  K.label('CAPITOL', 440, 600, 20);
  cut(P_poly(FORUM), P.parchDark, { shadow: 0.6, edge: 5 });
  if (forumLabel) K.label('FORUM', 570, 930, 20);
  temple(POMPEY[0], POMPEY[1], 0.85);
  K.label('CURIA OF POMPEY', 820, 900, 18);
  K.label('ROME', 540, 1400, 24);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · On the fifteenth of March, Rome's ruler faced the Senate.
  { const st = Wd('march', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Rome, Caesar in purple walks from the Forum toward the Curia', draw(lt, d, t) {
      romeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy] = pathPt(CURIA_ROUTE, p * 0.5);
      K.figure({ x: sx, y: sy + 30, h: 260, role: 'king', dir: 1, walk: t * 8 });
      K.ribbon('15 MARCH 44 BC', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > st) K.slip('FIFTEENTH OF MARCH', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Caesar, dictator for life, was feared by sixty senators.
  { const st = cut_(1), li = Wd('life', 1) - st;
    add({ id: 'S02', at: st, cam: [560, 900], zoom: 0.13, note: 'Caesar crowned in gold before the Senate house, senators watch from the sides', draw(lt, d, t) {
      romeMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 570, y: 960, h: 300, role: 'king', dir: 1 });
      ctx.restore();
      crown(570, 700, ms);
      K.figure({ x: 380, y: 1000, h: 200, role: 'scholar', dir: 1 });
      K.figure({ x: 760, y: 1000, h: 200, role: 'merchant', dir: -1 });
      if (lt > li) K.slip('DICTATOR FOR LIFE', 540, 1490, eob(seg(lt, li, li + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + li, 'pop'); }

  // 3 · Brutus and Cassius led the plot.
  { const st = cut_(2), br = Wd('brutus', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.13, note: 'two senators whisper in the shadow of a column, daggers hidden', draw(lt, d, t) {
      romeMap({ forumLabel: false });
      K.figure({ x: 470, y: 950, h: 260, role: 'scholar', dir: 1, arm: 30 });
      K.figure({ x: 630, y: 950, h: 260, role: 'guard', dir: -1, arm: 30 });
      // a column between them, and a hidden dagger at its base
      line([[550, 780], [550, 1050]], P.stoneDark, 18);
      cut(P_rr(520, 760, 60, 24, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
      dagger(585, 1030, 0.5, 0.7);
      if (lt > br) K.slip('BRUTUS AND CASSIUS', 540, 1490, eob(seg(lt, br, br + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }

  // 4 · His wife dreamed of blood and begged him to stay.
  { const st = cut_(3), dr = Wd('dreamed', 3) - st;
    add({ id: 'S04', at: st, cam: [450, 700], zoom: 0.13, note: 'Calpurnia at home under a crescent moon, hands raised in warning', draw(lt, d, t) {
      romeMap();
      // crescent moon over the house
      circle(430, 560, 34, P.gold);
      circle(448, 552, 30, P.parch);
      K.figure({ x: 450, y: 900, h: 260, role: 'queen', dir: 1, arm: 55 });
      K.figure({ x: 620, y: 920, h: 240, role: 'king', dir: -1 });
      if (lt > dr) K.slip('WIFE DREAMED', 540, 1490, eob(seg(lt, dr, dr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'pop'); }

  // 5 · Decimus lured him in — the Senate would crown him king.
  { const st = cut_(4), ki = Wd('king', 4) - st;
    add({ id: 'S05', at: st, cam: [650, 850], zoom: 0.13, note: 'Decimus walks beside Caesar along a crimson route to the Curia, a crown gleams ahead', draw(lt, d, t) {
      romeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CURIA_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.18);
        if (pp > 0) { const [sx, sy] = pathPt(CURIA_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 220, role: i === 0 ? 'king' : 'guard', dir: 1, walk: t * 8 }); }
      }
      crown(820, 640, eob(seg(lt, 0.4, 0.7)));
      if (lt > ki) K.slip('CROWN HIM KING', 540, 1490, eob(seg(lt, ki, ki + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ki, 'pop'); }

  // 6 · At noon, Casca struck first — a glancing blow.
  { const st = cut_(5), ca = Wd('casca', 5) - st;
    add({ id: 'S06', at: st, cam: [800, 800], zoom: 0.15, note: 'inside the Curia, Casca raises a dagger toward the seated Caesar', draw(lt, d, t) {
      romeMap({ forumLabel: false });
      K.figure({ x: 820, y: 860, h: 280, role: 'king', dir: -1 });
      const strike = eob(seg(lt, 0.25, 0.55));
      ctx.save(); ctx.translate(700, 800); ctx.rotate(-0.4 + strike * 0.5);
      K.figure({ x: 0, y: 0, h: 260, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      dagger(745, 700, -0.5 + strike * 0.6, 1);
      if (lt > ca) K.slip('CASCA STRUCK FIRST', 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'thud'); }

  // 7 · Caesar fought back — until the wounds piled up.
  { const st = cut_(6), fo = Wd('fought', 6) - st;
    add({ id: 'S07', at: st, cam: [800, 800], zoom: 0.15, note: 'Caesar turns on his attackers, daggers closing in from every side', draw(lt, d, t) {
      romeMap({ forumLabel: false });
      K.figure({ x: 800, y: 870, h: 280, role: 'king', dir: 1, arm: 60 + 20 * Math.sin(t * 5) });
      for (let i = 0; i < 4; i++) {
        const a = -0.6 + i * 0.5;
        const dx = 660 + i * 90;
        dagger(dx, 720 + (i % 2) * 40, a, 0.8);
      }
      if (lt > fo) K.slip('CAESAR FOUGHT BACK', 540, 1490, eob(seg(lt, fo, fo + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'thud'); }

  // 8 · He saw Brutus — and covered his face with his toga.
  { const st = cut_(7), br = Wd('brutus', 7) - st;
    add({ id: 'S08', at: st, cam: [800, 800], zoom: 0.15, note: 'Caesar sees Brutus among them and draws his toga over his face', draw(lt, d, t) {
      romeMap({ forumLabel: false });
      K.figure({ x: 700, y: 870, h: 260, role: 'guard', dir: 1, arm: 45 });
      // Caesar, toga drawn up over his face, in purple
      ctx.save(); ctx.globalAlpha = 0.95;
      K.figure({ x: 850, y: 870, h: 270, role: 'king', dir: -1 });
      ctx.restore();
      cut(P_circ(850, 640, 42), P.wine, { shadow: 0.5, edge: 4 });
      if (lt > br) K.slip('HE SAW BRUTUS', 540, 1490, eob(seg(lt, br, br + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }

  // 9 · He fell at Pompey's statue, stabbed twenty-three times.
  { const st = cut_(8), tw = Wd('twenty', 8) - st;
    add({ id: 'S09', at: st, cam: [820, 800], zoom: 0.15, note: 'Pompey\u2019s statue stands over the fallen Caesar, twenty-three small marks on the floor', draw(lt, d, t) {
      romeMap({ forumLabel: false });
      statue(820, 780, 1);
      const fall = eio(seg(lt, 0.15, 0.7));
      ctx.save(); ctx.translate(820, 980); ctx.rotate(fall * 1.4);
      K.figure({ x: 0, y: 0, h: 250, role: 'king', dir: 1 });
      ctx.restore();
      // twenty-three small tally marks on the floor
      for (let i = 0; i < 23; i++) {
        const mx = 640 + (i % 8) * 42, my = 1080 + Math.floor(i / 8) * 34;
        ctx.save(); ctx.globalAlpha = eob(seg(lt, 0.1 + i * 0.02, 0.3 + i * 0.02));
        line([[mx, my], [mx + 10, my + 18]], P.crimson, 4);
        ctx.restore();
      }
      if (lt > tw) K.slip('TWENTY-THREE TIMES', 540, 1490, eob(seg(lt, tw, tw + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'thud'); }

  // 10 · Only one wound was fatal — but the republic was bleeding.
  { const st = cut_(9), fa = Wd('fatal', 9) - st;
    add({ id: 'S10', at: st, cam: [820, 850], zoom: 0.14, note: 'a physician with a scroll kneels by the statue, the Senate house dark behind him', draw(lt, d, t) {
      romeMap({ forumLabel: false });
      statue(820, 780, 0.9);
      K.figure({ x: 660, y: 950, h: 230, role: 'scholar', dir: 1, arm: 40 });
      // the physician's scroll
      cut(P_rr(700, 990, 90, 40, 6), P.edge, { shadow: 0.5, edge: 3 });
      line([[712, 1002], [778, 1002]], P.ink, 3);
      line([[712, 1014], [770, 1014]], P.ink, 3);
      if (lt > fa) K.slip('ONLY ONE FATAL', 540, 1490, eob(seg(lt, fa, fa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'pop'); }

  // 11 · They promised freedom — but civil war followed, and an emperor rose.
  { const st = cut_(10), em = Wd('emperor', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'two swords cross over Rome, a timeline runs 44 to 42 BC, a crown rises', draw(lt, d, t) {
      romeMap();
      crossedSwords(540, 760, eob(seg(lt, 0.1, 0.4)));
      K.timeline([44, 43, 42], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 2);
      K.label('BC', 960, 950, 18);
      crown(540, 1120, eob(seg(lt, 0.5, 0.8)));
      if (lt > em) K.slip('AN EMPEROR ROSE', 540, 1490, eob(seg(lt, em, em + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + em, 'pop'); }

  // 12 · So remember, the Republic died by its would-be saviours.
  { const st = cut_(11), di = Wd('died', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the Curia stands empty, a wax seal settles over Rome', draw(lt, d, t) {
      romeMap();
      K.seal(880, 400, lt > di ? eob(seg(lt, di, di + 0.3)) * 1.1 : 0, 'R');
      if (lt > di) K.slip('REPUBLIC DIED', 540, 1490, eob(seg(lt, di, di + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + di, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
