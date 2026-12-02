// BARBAROSSA: HOW HITLER'S GREATEST INVASION BROKE BEFORE MOSCOW. (Paper Atlas)
// 138 shots, one per script line. Everything is cut paper on a parchment map of
// the Eastern Front: Germany is DARK in the west, the Soviet Union is LIGHT in
// the east. Three dark arrows strike in June 1941 — north to Leningrad, centre
// to Moscow, south to Kiev. Rings close at Minsk, Smolensk, Kiev, Bryansk and
// Vyazma. Then the mud, then the winter, then the Red Army strikes back.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// Germany is dark, the Soviet Union is light; their shared edge is the front.
const GERMANY = [[110, 540], [420, 510], [470, 650], [450, 850], [430, 1050], [400, 1250], [300, 1360], [150, 1340], [100, 1100], [95, 750]];
const USSR = [[470, 650], [520, 520], [990, 490], [995, 900], [960, 1180], [820, 1380], [700, 1400], [520, 1360], [400, 1250], [430, 1050], [450, 850]];
const VOLGA = [[860, 500], [845, 700], [860, 900], [830, 1050], [850, 1250], [830, 1400]];
const ARROW_N = [[470, 650], [520, 540]];
const ARROW_C = [[470, 650], [450, 760], [540, 700], [590, 730], [620, 600]];
const ARROW_S = [[450, 850], [470, 1020]];
const DIVERSION = [[540, 700], [500, 850], [470, 1020]];
const TYPHOON = [[540, 700], [590, 730], [620, 600]];
const COUNTER_N = [[620, 600], [560, 650], [500, 700], [450, 700]];
const COUNTER_S = [[620, 600], [590, 720], [540, 800], [500, 850]];
const RETREAT = [[620, 600], [520, 640], [430, 700]];
const PINCER_N = [[490, 490], [530, 520], [560, 545]];
const PINCER_S = [[490, 710], [530, 670], [560, 645]];
const SUPPLY = [[200, 700], [400, 680], [620, 600]];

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

// A dashed route in any colour, drawn up to p, with an arrowhead. Returns head.
function route(pts, p, colour, width = 10) {
  if (p <= 0) return null;
  const head = pathPt(pts, p);
  ctx.save(); ctx.globalAlpha = 0.95;
  ctx.setLineDash([26, 18]); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  let left = p, drawn = false;
  for (let i = 1; i < pts.length && !drawn; i++) {
    const segLen = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const tot = pts.slice(1).reduce((a, q, j) => a + Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1]), 0);
    const frac = segLen / tot;
    if (left >= frac) { ctx.lineTo(pts[i][0], pts[i][1]); left -= frac; }
    else { ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], left / frac), lerp(pts[i - 1][1], pts[i][1], left / frac)); drawn = true; }
  }
  ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  headAt(head, colour, 0.9);
  return head;
}

function tank(x, y, s, dir = 1, body = '#3E2C1E', turret = '#5E4630') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-70, -30, 140, 60, 10), body, { shadow: 0.6, edge: 4 });
  cut(P_rr(-30, -58, 60, 32, 8), turret, { shadow: 0.5, edge: 3 });
  line([[30, -45], [92, -45]], P.ink, 10);
  for (let i = -2; i <= 2; i++) circle(i * 28, 24, 12, P.ink);
  ctx.restore();
}

function ruins(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [ox, oy, w, h] of [[-95, 10, 50, 80], [-35, -15, 60, 110], [35, 5, 55, 75], [95, -10, 45, 95], [-120, 45, 40, 55]]) {
    cut(P_rr(ox, oy - h, w, h, 4), P.stoneDark, { shadow: 0.6, edge: 4 });
    cut(P_poly([[ox, oy - h], [ox + w * 0.5, oy - h - 18], [ox + w, oy - h]]), P.stone, { shadow: 0.4, edge: 3 });
  }
  ctx.restore();
}

function snow(t) {
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const x = 120 + rnd(i) * 820;
    const y = 500 + ((rnd(i + 40) * 900 + t * 70) % 900);
    circle(x, y, 5, 'rgba(247,239,220,0.9)');
  }
  ctx.restore();
}

function planeDot(x, y, a, s, colour) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  cut(P_poly([[0, -9], [7, 7], [-7, 7]]), colour, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

function burst(x, y, r) {
  ctx.save(); ctx.globalAlpha = 0.85; circle(x, y, r, P.gold); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.9; circle(x, y, r * 0.6, P.crimson); ctx.restore();
}

function xMark(x, y, s, colour) {
  ctx.save(); ctx.strokeStyle = colour; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke(); ctx.restore();
}

// A dashed crimson encirclement ring, drawn up to progress p.
function ring(cx, cy, r, p) {
  if (p <= 0) return;
  ctx.save(); ctx.setLineDash([22, 16]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU * p); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}

// A dashed crimson defence arc on the WEST side of a city (facing the attack),
// drawn up to progress p. West half only, so it never crosses the city label.
function defRing(cx, cy, r, p) {
  if (p <= 0) return;
  ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI / 2, Math.PI / 2 + Math.PI * p); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}

function mud(a) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = P.sepia; ctx.fillRect(70, 470, 940, 960); ctx.restore();
}

function frost(a) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#C7D8DC'; ctx.fillRect(70, 470, 940, 960); ctx.restore();
}

function haze(a) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = P.edge; ctx.fillRect(70, 470, 940, 960); ctx.restore();
}

function rain(t) {
  ctx.save();
  for (let i = 0; i < 20; i++) {
    const x = 120 + rnd(i) * 820;
    const y = 500 + ((rnd(i + 20) * 900 + t * 400) % 900);
    line([[x, y], [x - 8, y + 22]], P.seaDark, 4);
  }
  ctx.restore();
}

function factoryBox(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-16, -10, 32, 20, 2), P.stoneDark, { shadow: 0.4, edge: 2 });
  cut(P_poly([[-16, -10], [0, -22], [16, -10]]), P.stone, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add routes, rings, figures and slips.
function easternMap() {
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(USSR), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(GERMANY), '#4A3A2C', { shadow: 0.7, edge: 5 });
  K.label('GERMANY', 250, 700, 34, P.edge);
  K.label('U.S.S.R.', 760, 650, 36);
  // the River Volga, running past Stalingrad
  line(VOLGA, P.seaDark, 12);
  K.label('VOLGA', 905, 900, 26);
  // Moscow, the prize — crimson dot, label above it
  circle(620, 600, 14, P.crimson);
  K.label('MOSCOW', 620, 572, 28);
  // Leningrad, on the northern coast
  circle(520, 540, 12, P.crimson);
  K.label('LENINGRAD', 370, 492, 26);
  // Kiev, in the south
  circle(470, 1020, 12, P.crimson);
  K.label('KIEV', 470, 1150, 28);
  // towns on the road to Moscow — small dots, named by the slips
  circle(450, 760, 7, P.ink);
  circle(540, 700, 7, P.ink);
  circle(590, 730, 7, P.ink);
  circle(570, 850, 7, P.ink);
  // Stalingrad, on the Volga (for later in the war)
  circle(830, 1050, 14, P.crimson);
  K.slip('STALINGRAD', 590, 1240, 0.85, 0.02, 28);
  // Kursk, in the salient
  circle(560, 780, 10, P.ink);
  // oil fields, far to the south-east
  circle(870, 1190, 8, P.ink); circle(895, 1210, 8, P.ink); circle(865, 1225, 8, P.ink);
  K.label('OIL', 880, 1252, 24);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── ACT 1 · THE GAMBLE (lines 1–26) ──

  // 1 · In the summer of nineteen forty-one, Europe was already at war.
  { const st = cut_(0), su = Wd('summer', 0) - st;
    add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.08, note: 'wide parchment map of the Eastern Front, 1941 ribbon', draw(lt, d, t) {
      easternMap();
      K.ribbon('1941', 540, 340, eob(seg(lt, 0.1, 0.5)));
      if (lt > su) K.slip('EUROPE AT WAR', 540, 1490, eob(seg(lt, su, su + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · But in the east, there was an uneasy peace.
  { const st = cut_(1), pe = Wd('peace', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'the wide map, quiet before the storm', draw(lt, d, t) {
      easternMap();
      if (lt > pe) K.slip('UNEASY PEACE', 540, 1490, eob(seg(lt, pe, pe + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pe, 'pop'); }

  // 3 · Two years earlier, Hitler and Stalin had signed a pact.
  { const st = cut_(2), pa = Wd('pact', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.08, note: 'two figures face each other on the map — the pact', draw(lt, d, t) {
      easternMap();
      K.figure({ x: 450, y: 1100, h: 200, role: 'guard', dir: 1, arm: 40 });
      K.figure({ x: 650, y: 1100, h: 200, role: 'worker', dir: -1, arm: 40 });
      if (lt > pa) K.slip('THE PACT', 540, 1490, eob(seg(lt, pa, pa + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + pa, 'pop'); }

  // 4 · They promised not to attack each other.
  { const st = cut_(3), pr = Wd('promised', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'the two figures, hands raised in promise', draw(lt, d, t) {
      easternMap();
      K.figure({ x: 450, y: 1100, h: 200, role: 'guard', dir: 1, arm: 40 });
      K.figure({ x: 650, y: 1100, h: 200, role: 'worker', dir: -1, arm: 40 });
      if (lt > pr) K.slip('A PROMISE', 540, 1490, eob(seg(lt, pr, pr + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'pop'); }

  // 5 · It was a lie both men knew would not last.
  { const st = cut_(4), li = Wd('lie', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.08, note: 'the two figures turn their backs on each other', draw(lt, d, t) {
      easternMap();
      K.figure({ x: 450, y: 1100, h: 200, role: 'guard', dir: -1, arm: 10 });
      K.figure({ x: 650, y: 1100, h: 200, role: 'worker', dir: 1, arm: 10 });
      if (lt > li) K.slip('A LIE', 540, 1490, eob(seg(lt, li, li + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + li, 'thud'); }

  // 6 · On the eighteenth of December, nineteen forty, Hitler signed Directive Twenty-One.
  { const st = cut_(5), di = Wd('directive', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'DEC 1940 ribbon, the secret directive', draw(lt, d, t) {
      easternMap();
      K.ribbon('DEC 1940', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > di) K.slip('DIRECTIVE 21', 540, 1490, eob(seg(lt, di, di + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop'); }

  // 7 · The plan had a codename: Barbarossa.
  { const st = cut_(6), ba = Wd('barbarossa', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.08, note: 'the codename stamps in, big', draw(lt, d, t) {
      easternMap();
      if (lt > ba) K.slip('BARBAROSSA', 540, 1490, eob(seg(lt, ba, ba + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ba, 'thud'); }

  // 8 · Named for a medieval emperor — Frederick Barbarossa.
  { const st = cut_(7), fr = Wd('frederick', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.08, note: 'a paper king stands on the map', draw(lt, d, t) {
      easternMap();
      K.figure({ x: 540, y: 1000, h: 240, role: 'king', dir: 1 });
      if (lt > fr) K.slip('FREDERICK BARBAROSSA', 540, 1490, eob(seg(lt, fr, fr + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + fr, 'pop'); }

  // 9 · The goal was simple, and terrifying.
  { const st = cut_(8), si = Wd('simple', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.08, note: 'the goal, plain and terrible', draw(lt, d, t) {
      easternMap();
      if (lt > si) K.slip('SIMPLE. TERRIFYING.', 540, 1490, eob(seg(lt, si, si + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + si, 'pop'); }

  // 10 · Crush the Soviet Union in a single quick campaign.
  { const st = cut_(9), cr = Wd('crush', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.08, note: 'Germany glows crimson — the whole country is the target', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.15 + 0.08 * Math.sin(t * 2); cut(P_poly(GERMANY), P.crimson, { shadow: 0, edge: 0 }); ctx.restore();
      if (lt > cr) K.slip('CRUSH THE U.S.S.R.', 540, 1490, eob(seg(lt, cr, cr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'thud'); }

  // 11 · Hitler believed it would take six to eight weeks.
  { const st = cut_(10), sx = Wd('six', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.08, note: 'six to eight weeks — the timetable slip', draw(lt, d, t) {
      easternMap();
      if (lt > sx) K.slip('SIX TO EIGHT WEEKS', 540, 1490, eob(seg(lt, sx, sx + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sx, 'pop'); }

  // 12 · The prize was everything: land, grain, oil, and living space.
  { const st = cut_(11), oi = Wd('oil', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'the oil fields pulse gold in the south-east', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 2); circle(880, 1210, 45, P.gold); ctx.restore();
      if (lt > oi) K.slip('LAND. GRAIN. OIL.', 540, 1490, eob(seg(lt, oi, oi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + oi, 'pop'); }

  // 13 · On the twenty-second of June, nineteen forty-one, at three fifteen in the morning,
  { const st = cut_(12), ju = Wd('twenty-second', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 900], zoom: 0.08, note: 'JUN 22, 1941 ribbon, the morning of the invasion', draw(lt, d, t) {
      easternMap();
      K.ribbon('JUN 22, 1941', 540, 340, eob(seg(lt, 0.1, 0.4)), 90);
      if (lt > ju) K.slip('3:15 AM', 540, 1490, eob(seg(lt, ju, ju + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ju, 'pop'); }

  // 14 · the sky over the Soviet border split open.
  { const st = cut_(13), bo = Wd('border', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 900], zoom: 0.08, note: 'bursts all along the border', draw(lt, d, t) {
      easternMap();
      burst(470, 650, 30 + 12 * Math.sin(t * 3));
      burst(450, 850, 30 + 12 * Math.sin(t * 3 + 1));
      burst(460, 1050, 30 + 12 * Math.sin(t * 3 + 2));
      if (lt > bo) K.slip('THE BORDER SPLIT OPEN', 540, 1490, eob(seg(lt, bo, bo + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + bo, 'pop'); }

  // 15 · More than three million German and Axis troops poured across.
  { const st = cut_(14), mi = Wd('million', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 900], zoom: 0.08, note: 'three dark arrows pour across the front', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      route(ARROW_N, p, P.ink);
      route(ARROW_C, p, P.ink);
      route(ARROW_S, p, P.ink);
      if (lt > mi) K.slip('3 MILLION MEN', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + mi, 'pop'); }

  // 16 · Along a front eighteen hundred miles long,
  { const st = cut_(15), ei = Wd('eighteen', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 900], zoom: 0.08, note: 'the three arrows run the whole front', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, 1, P.ink);
      route(ARROW_C, 1, P.ink);
      route(ARROW_S, 1, P.ink);
      if (lt > ei) K.slip('1,800 MILES', 540, 1490, eob(seg(lt, ei, ei + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ei, 'pop'); }

  // 17 · from the Baltic Sea in the north to the Black Sea in the south.
  { const st = cut_(16), ba2 = Wd('baltic', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 900], zoom: 0.08, note: 'Baltic to Black Sea, the whole front', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, 1, P.ink);
      route(ARROW_C, 1, P.ink);
      route(ARROW_S, 1, P.ink);
      if (lt > ba2) K.slip('BALTIC TO BLACK SEA', 540, 1490, eob(seg(lt, ba2, ba2 + 0.3)), -0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + ba2, 'pop'); }

  // 18 · It was the largest land invasion in human history.
  { const st = cut_(17), la = Wd('largest', 17) - st;
    add({ id: 'S18', at: st, cam: [540, 900], zoom: 0.08, note: 'the largest invasion — the whole map', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, 1, P.ink);
      route(ARROW_C, 1, P.ink);
      route(ARROW_S, 1, P.ink);
      if (lt > la) K.slip('THE LARGEST INVASION', 540, 1490, eob(seg(lt, la, la + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + la, 'thud'); }

  // 19 · Three army groups, three targets.
  { const st = cut_(18), th = Wd('three', 18) - st;
    add({ id: 'S19', at: st, cam: [540, 900], zoom: 0.08, note: 'three arrows, three targets', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, 1, P.ink);
      route(ARROW_C, 1, P.ink);
      route(ARROW_S, 1, P.ink);
      if (lt > th) K.slip('THREE ARMIES', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 20 · In the north, Army Group North drove toward Leningrad.
  { const st = cut_(19), le = Wd('leningrad', 19) - st;
    add({ id: 'S20', at: st, cam: [520, 540], zoom: 0.14, note: 'zoom north, the arrow drives on Leningrad', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      route(ARROW_N, p, P.ink);
      if (lt > le) K.slip('TOWARD LENINGRAD', 540, 1490, eob(seg(lt, le, le + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + le, 'pop'); }

  // 21 · In the center, Army Group Centre aimed straight for Moscow.
  { const st = cut_(20), mo = Wd('moscow', 20) - st;
    add({ id: 'S21', at: st, cam: [620, 600], zoom: 0.14, note: 'zoom to Moscow, the centre arrow aims at the capital', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      route(ARROW_C, p, P.ink);
      if (lt > mo) K.slip('STRAIGHT FOR MOSCOW', 540, 1490, eob(seg(lt, mo, mo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + mo, 'pop'); }

  // 22 · In the south, Army Group South pushed into Ukraine, toward Kiev.
  { const st = cut_(21), ki = Wd('kiev', 21) - st;
    add({ id: 'S22', at: st, cam: [470, 1020], zoom: 0.14, note: 'zoom south, the arrow pushes toward Kiev', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      route(ARROW_S, p, P.ink);
      if (lt > ki) K.slip('TOWARD KIEV', 540, 1490, eob(seg(lt, ki, ki + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ki, 'pop'); }

  // 23 · The Soviet Union had millions of men and thousands of tanks.
  { const st = cut_(22), mi2 = Wd('millions', 22) - st;
    add({ id: 'S23', at: st, cam: [540, 900], zoom: 0.08, note: 'crimson Soviet tanks mass on the eastern land', draw(lt, d, t) {
      easternMap();
      tank(700, 800, 0.6, 1, P.crimson, '#7E2420');
      tank(750, 900, 0.6, -1, P.crimson, '#7E2420');
      tank(700, 1000, 0.6, 1, P.crimson, '#7E2420');
      if (lt > mi2) K.slip('MILLIONS OF MEN', 540, 1490, eob(seg(lt, mi2, mi2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi2, 'pop'); }

  // 24 · But they were not ready — and Stalin had forbidden any provocation.
  { const st = cut_(23), re = Wd('ready', 23) - st;
    add({ id: 'S24', at: st, cam: [540, 900], zoom: 0.08, note: 'the Soviet tanks fade — not ready', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.4;
      tank(700, 800, 0.6, 1, P.crimson, '#7E2420');
      tank(750, 900, 0.6, -1, P.crimson, '#7E2420');
      tank(700, 1000, 0.6, 1, P.crimson, '#7E2420');
      ctx.restore();
      if (lt > re) K.slip('NOT READY', 540, 1490, eob(seg(lt, re, re + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 25 · The Red Army stood at the border, waiting, unprepared.
  { const st = cut_(24), wa = Wd('waiting', 24) - st;
    add({ id: 'S25', at: st, cam: [470, 800], zoom: 0.12, note: 'Soviet soldiers wait along the border', draw(lt, d, t) {
      easternMap();
      K.figure({ x: 480, y: 800, h: 180, role: 'worker', dir: -1 });
      K.figure({ x: 470, y: 950, h: 180, role: 'worker', dir: -1 });
      K.figure({ x: 480, y: 1100, h: 180, role: 'worker', dir: -1 });
      if (lt > wa) K.slip('WAITING. UNPREPARED.', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 26 · And in the first hours, the blow fell like a hammer through glass.
  { const st = cut_(25), ha = Wd('hammer', 25) - st;
    add({ id: 'S26', at: st, cam: [540, 900], zoom: 0.08, note: 'bursts all along the border again — the blow falls', draw(lt, d, t) {
      easternMap();
      burst(470, 650, 30 + 12 * Math.sin(t * 3));
      burst(450, 850, 30 + 12 * Math.sin(t * 3 + 1));
      burst(460, 1050, 30 + 12 * Math.sin(t * 3 + 2));
      if (lt > ha) K.slip('LIKE A HAMMER', 540, 1490, eob(seg(lt, ha, ha + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + ha, 'pop'); }

  // ── ACT 2 · THE BLITZ (lines 27–56) ──

  // 27 · On the first day alone, the Luftwaffe destroyed more than a thousand Soviet planes.
  { const st = cut_(26), th = Wd('thousand', 26) - st;
    add({ id: 'S27', at: st, cam: [540, 900], zoom: 0.08, note: 'plane triangles dive along the border', draw(lt, d, t) {
      easternMap();
      for (let i = 0; i < 8; i++) {
        const [px, py, pa] = pathPt([[420, 600], [480, 800], [460, 1100]], (i / 8 + t * 0.05) % 1);
        planeDot(px, py, pa + Math.PI / 2, 1, '#3E2C1E');
      }
      if (lt > th) K.slip('1,000 PLANES — DAY ONE', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + th, 'pop'); }

  // 28 · Most of them never left the ground.
  { const st = cut_(27), gr = Wd('ground', 27) - st;
    add({ id: 'S28', at: st, cam: [540, 900], zoom: 0.08, note: 'grounded planes crossed out on the eastern land', draw(lt, d, t) {
      easternMap();
      for (const [px, py] of [[700, 800], [750, 900], [700, 1000], [800, 850], [850, 950]]) {
        planeDot(px, py, 0, 1, P.ink);
        xMark(px, py, 10, P.crimson);
      }
      if (lt > gr) K.slip('NEVER LEFT THE GROUND', 540, 1490, eob(seg(lt, gr, gr + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'thud'); }

  // 29 · Caught on their airfields, burning where they stood.
  { const st = cut_(28), ai = Wd('airfields', 28) - st;
    add({ id: 'S29', at: st, cam: [540, 900], zoom: 0.08, note: 'small bursts on the airfields', draw(lt, d, t) {
      easternMap();
      burst(700, 800, 18 + 6 * Math.sin(t * 3));
      burst(750, 900, 18 + 6 * Math.sin(t * 3 + 1));
      burst(700, 1000, 18 + 6 * Math.sin(t * 3 + 2));
      if (lt > ai) K.slip('BURNING ON THE GROUND', 540, 1490, eob(seg(lt, ai, ai + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + ai, 'pop'); }

  // 30 · With the sky in German hands, the panzers drove deep.
  { const st = cut_(29), de = Wd('deep', 29) - st;
    add({ id: 'S30', at: st, cam: [540, 900], zoom: 0.08, note: 'dark tanks nudge east along the centre arrow', draw(lt, d, t) {
      easternMap();
      route(ARROW_C, eio(clamp(lt / (d * 0.7))), P.ink);
      const n = Math.sin(t * 2) * 10;
      tank(500 + n, 800, 0.7, 1);
      tank(550 + n, 850, 0.7, 1);
      if (lt > de) K.slip('PANZERS DROVE DEEP', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + de, 'pop'); }

  // 31 · Fast tanks, racing ahead of the infantry, closing the trap behind them.
  { const st = cut_(30), tr = Wd('trap', 30) - st;
    add({ id: 'S31', at: st, cam: [540, 900], zoom: 0.08, note: 'two short pincers converge on Minsk', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      route([[420, 700], [450, 760]], p, P.ink);
      route([[420, 820], [450, 760]], p, P.ink);
      if (lt > tr) K.slip('CLOSING THE TRAP', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + tr, 'pop'); }

  // 32 · At Minsk, by the end of June, two hundred fifty thousand Soviet soldiers were encircled.
  { const st = cut_(31), fi = Wd('fifty', 31) - st;
    add({ id: 'S32', at: st, cam: [450, 760], zoom: 0.14, note: 'the crimson ring closes around Minsk', draw(lt, d, t) {
      easternMap();
      ring(450, 760, 70, eio(clamp(lt / (d * 0.8))));
      if (lt > fi) K.slip('250,000 ENCIRCLED', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'thud'); }

  // 33 · An entire army, gone in a week.
  { const st = cut_(32), we = Wd('week', 32) - st;
    add({ id: 'S33', at: st, cam: [450, 760], zoom: 0.14, note: 'the Minsk ring fades — the army is gone', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.35; ring(450, 760, 70, 1); ctx.restore();
      if (lt > we) K.slip('GONE IN A WEEK', 540, 1490, eob(seg(lt, we, we + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + we, 'pop'); }

  // 34 · The panzers did not stop. They turned east, toward Smolensk.
  { const st = cut_(33), sm = Wd('smolensk', 33) - st;
    add({ id: 'S34', at: st, cam: [540, 700], zoom: 0.13, note: 'the arrow turns east from Minsk to Smolensk', draw(lt, d, t) {
      easternMap();
      route([[450, 760], [540, 700]], eio(clamp(lt / (d * 0.7))), P.ink);
      if (lt > sm) K.slip('TOWARD SMOLENSK', 540, 1490, eob(seg(lt, sm, sm + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + sm, 'pop'); }

  // 35 · At Smolensk, another one hundred eighty thousand were taken prisoner.
  { const st = cut_(34), ei2 = Wd('eighty', 34) - st;
    add({ id: 'S35', at: st, cam: [540, 700], zoom: 0.13, note: 'the crimson ring closes around Smolensk', draw(lt, d, t) {
      easternMap();
      ring(540, 700, 60, eio(clamp(lt / (d * 0.8))));
      if (lt > ei2) K.slip('180,000 PRISONERS', 540, 1490, eob(seg(lt, ei2, ei2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ei2, 'thud'); }

  // 36 · The road to Moscow was opening, mile by mile.
  { const st = cut_(35), ro = Wd('road', 35) - st;
    add({ id: 'S36', at: st, cam: [540, 700], zoom: 0.13, note: 'the arrow runs on from Smolensk toward Moscow', draw(lt, d, t) {
      easternMap();
      route([[540, 700], [590, 730], [620, 600]], eio(clamp(lt / (d * 0.7))), P.ink);
      if (lt > ro) K.slip('THE ROAD OPENS', 540, 1490, eob(seg(lt, ro, ro + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ro, 'pop'); }

  // 37 · In the south, the advance was just as brutal.
  { const st = cut_(36), br = Wd('brutal', 36) - st;
    add({ id: 'S37', at: st, cam: [470, 1020], zoom: 0.14, note: 'zoom south, the arrow runs on Kiev', draw(lt, d, t) {
      easternMap();
      route(ARROW_S, 1, P.ink);
      if (lt > br) K.slip('JUST AS BRUTAL', 540, 1490, eob(seg(lt, br, br + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }

  // 38 · At Kiev, in September, the Red Army suffered five hundred thousand casualties.
  { const st = cut_(37), fv = Wd('five', 37) - st;
    add({ id: 'S38', at: st, cam: [470, 1020], zoom: 0.14, note: 'the great ring closes around Kiev', draw(lt, d, t) {
      easternMap();
      ring(470, 1020, 90, eio(clamp(lt / (d * 0.8))));
      if (lt > fv) K.slip('500,000 CASUALTIES', 540, 1490, eob(seg(lt, fv, fv + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fv, 'thud'); }

  // 39 · Half a million men — killed, wounded, or captured.
  { const st = cut_(38), mi3 = Wd('million', 38) - st;
    add({ id: 'S39', at: st, cam: [470, 1020], zoom: 0.14, note: 'the Kiev ring holds, then fades', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.5; ring(470, 1020, 90, 1); ctx.restore();
      if (lt > mi3) K.slip('HALF A MILLION MEN', 540, 1490, eob(seg(lt, mi3, mi3 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi3, 'pop'); }

  // 40 · In the north, German armor raced five hundred miles in three weeks.
  { const st = cut_(39), fv2 = Wd('five', 39) - st;
    add({ id: 'S40', at: st, cam: [520, 540], zoom: 0.14, note: 'tanks race north toward Leningrad', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, eio(clamp(lt / (d * 0.7))), P.ink);
      const n = Math.sin(t * 3) * 12;
      tank(480 + n, 600, 0.6, 1);
      tank(520 + n, 640, 0.6, 1);
      if (lt > fv2) K.slip('500 MILES IN 3 WEEKS', 540, 1490, eob(seg(lt, fv2, fv2 + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fv2, 'pop'); }

  // 41 · By mid-July, they stood sixty miles from Leningrad.
  { const st = cut_(40), sx2 = Wd('sixty', 40) - st;
    add({ id: 'S41', at: st, cam: [520, 540], zoom: 0.14, note: 'tanks halt sixty miles short of Leningrad', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, 1, P.ink);
      tank(480, 580, 0.6, 1);
      tank(520, 620, 0.6, 1);
      if (lt > sx2) K.slip('60 MILES FROM LENINGRAD', 540, 1490, eob(seg(lt, sx2, sx2 + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + sx2, 'pop'); }

  // 42 · But the city would not fall. The Germans cut it off instead.
  { const st = cut_(41), fa = Wd('fall', 41) - st;
    add({ id: 'S42', at: st, cam: [520, 540], zoom: 0.14, note: 'the siege ring closes around Leningrad', draw(lt, d, t) {
      easternMap();
      ring(520, 540, 80, eio(clamp(lt / (d * 0.8))));
      if (lt > fa) K.slip('CUT OFF INSTEAD', 540, 1490, eob(seg(lt, fa, fa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'thud'); }

  // 43 · And so began a siege that would last eight hundred seventy-two days.
  { const st = cut_(42), si2 = Wd('siege', 42) - st;
    add({ id: 'S43', at: st, cam: [520, 540], zoom: 0.14, note: 'the siege ring holds, 872 DAYS ribbon', draw(lt, d, t) {
      easternMap();
      ring(520, 540, 80, 1);
      K.ribbon('872 DAYS', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > si2) K.slip('A SIEGE BEGINS', 540, 1490, eob(seg(lt, si2, si2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + si2, 'pop'); }

  // 44 · Nearly nine hundred days of hunger, cold, and shelling.
  { const st = cut_(43), hu = Wd('hunger', 43) - st;
    add({ id: 'S44', at: st, cam: [520, 540], zoom: 0.14, note: 'light snow over the besieged city', draw(lt, d, t) {
      easternMap();
      ring(520, 540, 80, 1);
      snow(t * 0.3);
      if (lt > hu) K.slip('HUNGER. COLD. SHELLING.', 540, 1490, eob(seg(lt, hu, hu + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'pop'); }

  // 45 · By the end of August, the panzers were two hundred twenty miles from Moscow.
  { const st = cut_(44), tw = Wd('twenty', 44) - st;
    add({ id: 'S45', at: st, cam: [620, 600], zoom: 0.14, note: 'dark tanks mass west of Moscow', draw(lt, d, t) {
      easternMap();
      tank(500, 650, 0.7, 1);
      tank(540, 680, 0.7, 1);
      if (lt > tw) K.slip('220 MILES FROM MOSCOW', 540, 1490, eob(seg(lt, tw, tw + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'pop'); }

  // 46 · The capital was almost in reach.
  { const st = cut_(45), re2 = Wd('reach', 45) - st;
    add({ id: 'S46', at: st, cam: [620, 600], zoom: 0.14, note: 'the Moscow dot pulses gold — almost in reach', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 2); circle(620, 600, 45, P.gold); ctx.restore();
      if (lt > re2) K.slip('ALMOST IN REACH', 540, 1490, eob(seg(lt, re2, re2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + re2, 'pop'); }

  // 47 · The generals begged Hitler: strike now, take Moscow.
  { const st = cut_(46), be = Wd('begged', 46) - st;
    add({ id: 'S47', at: st, cam: [620, 600], zoom: 0.14, note: 'Moscow, the generals beg to strike now', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 2); circle(620, 600, 45, P.gold); ctx.restore();
      if (lt > be) K.slip('STRIKE NOW', 540, 1490, eob(seg(lt, be, be + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + be, 'pop'); }

  // 48 · But Hitler had other plans.
  { const st = cut_(47), pl = Wd('plans', 47) - st;
    add({ id: 'S48', at: st, cam: [540, 900], zoom: 0.08, note: 'wide map — other plans', draw(lt, d, t) {
      easternMap();
      if (lt > pl) K.slip('OTHER PLANS', 540, 1490, eob(seg(lt, pl, pl + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + pl, 'pop'); }

  // 49 · He turned the tanks south, toward Ukraine.
  { const st = cut_(48), uk = Wd('ukraine', 48) - st;
    add({ id: 'S49', at: st, cam: [540, 900], zoom: 0.08, note: 'the diversion route bends south to Ukraine', draw(lt, d, t) {
      easternMap();
      route(DIVERSION, eio(clamp(lt / (d * 0.7))), P.ink);
      if (lt > uk) K.slip('SOUTH, TO UKRAINE', 540, 1490, eob(seg(lt, uk, uk + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + uk, 'pop'); }

  // 50 · The drive on Moscow would have to wait.
  { const st = cut_(49), wa2 = Wd('wait', 49) - st;
    add({ id: 'S50', at: st, cam: [540, 900], zoom: 0.08, note: 'the Moscow arrow fades, the diversion stands', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.35; route(ARROW_C, 1, P.ink); ctx.restore();
      route(DIVERSION, 1, P.ink);
      if (lt > wa2) K.slip('MOSCOW MUST WAIT', 540, 1490, eob(seg(lt, wa2, wa2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa2, 'pop'); }

  // 51 · It was a delay of five weeks.
  { const st = cut_(50), de2 = Wd('delay', 50) - st;
    add({ id: 'S51', at: st, cam: [540, 900], zoom: 0.08, note: '5 WEEKS ribbon — the fateful delay', draw(lt, d, t) {
      easternMap();
      K.ribbon('5 WEEKS', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > de2) K.slip('A DELAY OF 5 WEEKS', 540, 1490, eob(seg(lt, de2, de2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + de2, 'pop'); }

  // 52 · Five weeks the Soviet Union would use well.
  { const st = cut_(51), we2 = Wd('weeks', 51) - st;
    add({ id: 'S52', at: st, cam: [540, 900], zoom: 0.08, note: 'the delay, used well', draw(lt, d, t) {
      easternMap();
      if (lt > we2) K.slip('FIVE WEEKS — USED WELL', 540, 1490, eob(seg(lt, we2, we2 + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + we2, 'pop'); }

  // 53 · Meanwhile, the German advance rolled on, unstoppable — or so it seemed.
  { const st = cut_(52), un = Wd('unstoppable', 52) - st;
    add({ id: 'S53', at: st, cam: [540, 900], zoom: 0.08, note: 'all three arrows run the whole front again', draw(lt, d, t) {
      easternMap();
      route(ARROW_N, 1, P.ink);
      route(ARROW_C, 1, P.ink);
      route(ARROW_S, 1, P.ink);
      if (lt > un) K.slip('UNSTOPPABLE?', 540, 1490, eob(seg(lt, un, un + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + un, 'pop'); }

  // 54 · Town after town, river after river, falling to the panzers.
  { const st = cut_(53), to = Wd('town', 53) - st;
    add({ id: 'S54', at: st, cam: [540, 900], zoom: 0.08, note: 'ruins rise on the eastern land', draw(lt, d, t) {
      easternMap();
      ruins(600, 900, 0.5);
      if (lt > to) K.slip('TOWN AFTER TOWN', 540, 1490, eob(seg(lt, to, to + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + to, 'thud'); }

  // 55 · The Red Army was losing millions of men.
  { const st = cut_(54), mi4 = Wd('millions', 54) - st;
    add({ id: 'S55', at: st, cam: [540, 900], zoom: 0.08, note: 'the wide map, heavy losses', draw(lt, d, t) {
      easternMap();
      if (lt > mi4) K.slip('LOSING MILLIONS', 540, 1490, eob(seg(lt, mi4, mi4 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi4, 'pop'); }

  // 56 · But Russia is vast, and vastness itself is a weapon.
  { const st = cut_(55), va = Wd('vast', 55) - st;
    add({ id: 'S56', at: st, cam: [540, 900], zoom: 0.08, note: 'the vast eastern land fills the frame', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.12 + 0.06 * Math.sin(t); cut(P_poly(USSR), P.gold, { shadow: 0, edge: 0 }); ctx.restore();
      if (lt > va) K.slip('VASTNESS IS A WEAPON', 540, 1490, eob(seg(lt, va, va + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + va, 'pop'); }

  // ── ACT 3 · MOSCOW PREPARES (lines 57–70) ──

  // 57 · While the panzers fought in Ukraine, Moscow prepared.
  { const st = cut_(56), pr2 = Wd('prepared', 56) - st;
    add({ id: 'S57', at: st, cam: [620, 600], zoom: 0.14, note: 'zoom to Moscow — the city prepares', draw(lt, d, t) {
      easternMap();
      if (lt > pr2) K.slip('MOSCOW PREPARED', 540, 1490, eob(seg(lt, pr2, pr2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pr2, 'pop'); }

  // 58 · The Soviets dug trenches, built defenses, and moved factories.
  { const st = cut_(57), tr2 = Wd('trenches', 57) - st;
    add({ id: 'S58', at: st, cam: [620, 600], zoom: 0.14, note: 'crimson defence arcs rise west of Moscow', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      defRing(620, 600, 70, p);
      defRing(620, 600, 110, p);
      if (lt > tr2) K.slip('TRENCHES. DEFENSES.', 540, 1490, eob(seg(lt, tr2, tr2 + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + tr2, 'pop'); }

  // 59 · Fifteen hundred factories were taken apart and shipped east,
  { const st = cut_(58), fa2 = Wd('factories', 58) - st;
    add({ id: 'S59', at: st, cam: [620, 600], zoom: 0.14, note: 'factory boxes slide east across the map', draw(lt, d, t) {
      easternMap();
      const q = eio(clamp(lt / d));
      factoryBox(700 + q * 120, 700, 1);
      factoryBox(700 + q * 120, 750, 1);
      factoryBox(700 + q * 120, 800, 1);
      if (lt > fa2) K.slip('1,500 FACTORIES EAST', 540, 1490, eob(seg(lt, fa2, fa2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fa2, 'pop'); }

  // 60 · beyond the Ural Mountains, beyond the reach of German bombers.
  { const st = cut_(59), ur = Wd('ural', 59) - st;
    add({ id: 'S60', at: st, cam: [540, 900], zoom: 0.08, note: 'wide map — the boxes reach the far east', draw(lt, d, t) {
      easternMap();
      factoryBox(880, 700, 1);
      factoryBox(900, 750, 1);
      factoryBox(880, 800, 1);
      if (lt > ur) K.slip('BEYOND THE URALS', 540, 1490, eob(seg(lt, ur, ur + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ur, 'pop'); }

  // 61 · New tanks rolled off the lines — the T-34.
  { const st = cut_(60), t34 = Wd('t-34', 60) - st;
    add({ id: 'S61', at: st, cam: [620, 600], zoom: 0.14, note: 'crimson T-34s roll out around Moscow', draw(lt, d, t) {
      easternMap();
      tank(700, 720, 0.6, 1, P.crimson, '#7E2420');
      tank(750, 760, 0.6, -1, P.crimson, '#7E2420');
      tank(700, 810, 0.6, 1, P.crimson, '#7E2420');
      if (lt > t34) K.slip('THE T-34', 540, 1490, eob(seg(lt, t34, t34 + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + t34, 'pop'); }

  // 62 · Fast, tough, and better than anything the Germans had.
  { const st = cut_(61), fa3 = Wd('fast', 61) - st;
    add({ id: 'S62', at: st, cam: [620, 600], zoom: 0.14, note: 'the T-34s nudge forward, fast and tough', draw(lt, d, t) {
      easternMap();
      const n = Math.sin(t * 3) * 10;
      tank(700 + n, 720, 0.6, 1, P.crimson, '#7E2420');
      tank(750 - n, 760, 0.6, -1, P.crimson, '#7E2420');
      tank(700 + n, 810, 0.6, 1, P.crimson, '#7E2420');
      if (lt > fa3) K.slip('FAST. TOUGH. BETTER.', 540, 1490, eob(seg(lt, fa3, fa3 + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + fa3, 'pop'); }

  // 63 · One thousand of them were ready to defend the capital.
  { const st = cut_(62), th2 = Wd('thousand', 62) - st;
    add({ id: 'S63', at: st, cam: [620, 600], zoom: 0.14, note: 'five T-34s stand ready around Moscow', draw(lt, d, t) {
      easternMap();
      tank(700, 720, 0.6, 1, P.crimson, '#7E2420');
      tank(760, 760, 0.6, -1, P.crimson, '#7E2420');
      tank(700, 810, 0.6, 1, P.crimson, '#7E2420');
      tank(760, 840, 0.6, -1, P.crimson, '#7E2420');
      tank(660, 760, 0.6, 1, P.crimson, '#7E2420');
      if (lt > th2) K.slip('1,000 T-34s READY', 540, 1490, eob(seg(lt, th2, th2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th2, 'pop'); }

  // 64 · A million Soviet troops gathered around Moscow.
  { const st = cut_(63), mi5 = Wd('million', 63) - st;
    add({ id: 'S64', at: st, cam: [620, 600], zoom: 0.14, note: 'Soviet soldiers gather west of Moscow', draw(lt, d, t) {
      easternMap();
      K.figure({ x: 500, y: 700, h: 170, role: 'worker', dir: 1 });
      K.figure({ x: 540, y: 780, h: 170, role: 'worker', dir: 1 });
      K.figure({ x: 480, y: 650, h: 170, role: 'worker', dir: 1 });
      K.figure({ x: 560, y: 820, h: 170, role: 'worker', dir: 1 });
      if (lt > mi5) K.slip('A MILLION TROOPS', 540, 1490, eob(seg(lt, mi5, mi5 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi5, 'pop'); }

  // 65 · The city itself became a fortress.
  { const st = cut_(64), fo = Wd('fortress', 64) - st;
    add({ id: 'S65', at: st, cam: [620, 600], zoom: 0.14, note: 'defence arcs and soldiers — a fortress', draw(lt, d, t) {
      easternMap();
      defRing(620, 600, 70, 1);
      defRing(620, 600, 110, 1);
      K.figure({ x: 500, y: 700, h: 170, role: 'worker', dir: 1 });
      K.figure({ x: 540, y: 780, h: 170, role: 'worker', dir: 1 });
      if (lt > fo) K.slip('A FORTRESS', 540, 1490, eob(seg(lt, fo, fo + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'thud'); }

  // 66 · Streets barricaded, buildings turned into strongpoints.
  { const st = cut_(65), ba3 = Wd('barricaded', 65) - st;
    add({ id: 'S66', at: st, cam: [620, 600], zoom: 0.16, note: 'ruins rise at Moscow — barricades', draw(lt, d, t) {
      easternMap();
      ruins(620, 660, 0.6);
      if (lt > ba3) K.slip('BARRICADES', 540, 1490, eob(seg(lt, ba3, ba3 + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ba3, 'thud'); }

  // 67 · And still the Germans came, closer every week.
  { const st = cut_(66), cl = Wd('closer', 66) - st;
    add({ id: 'S67', at: st, cam: [620, 600], zoom: 0.14, note: 'dark tanks approach Moscow again', draw(lt, d, t) {
      easternMap();
      const n = Math.sin(t * 2) * 8;
      tank(480 + n, 680, 0.7, 1);
      tank(520 + n, 720, 0.7, 1);
      if (lt > cl) K.slip('CLOSER EVERY WEEK', 540, 1490, eob(seg(lt, cl, cl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'pop'); }

  // 68 · In October, Hitler gave the order: take Moscow before winter.
  { const st = cut_(67), oc = Wd('october', 67) - st;
    add({ id: 'S68', at: st, cam: [540, 900], zoom: 0.08, note: 'OCT 1941 ribbon — the order to take Moscow', draw(lt, d, t) {
      easternMap();
      K.ribbon('OCT 1941', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > oc) K.slip('TAKE MOSCOW BEFORE WINTER', 540, 1490, eob(seg(lt, oc, oc + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + oc, 'pop'); }

  // 69 · The operation had a name: Typhoon.
  { const st = cut_(68), ty = Wd('typhoon', 68) - st;
    add({ id: 'S69', at: st, cam: [540, 900], zoom: 0.08, note: 'the name stamps in — Typhoon', draw(lt, d, t) {
      easternMap();
      if (lt > ty) K.slip('TYPHOON', 540, 1490, eob(seg(lt, ty, ty + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ty, 'thud'); }

  // 70 · On the second of October, nineteen forty-one, Typhoon began.
  { const st = cut_(69), se = Wd('second', 69) - st;
    add({ id: 'S70', at: st, cam: [540, 900], zoom: 0.08, note: 'OCT 2, 1941 ribbon — Typhoon begins', draw(lt, d, t) {
      easternMap();
      K.ribbon('OCT 2, 1941', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > se) K.slip('TYPHOON BEGINS', 540, 1490, eob(seg(lt, se, se + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop'); }

  // ── ACT 4 · TYPHOON, MUD, WINTER (lines 71–110) ──

  // 71 · One million men, seventeen hundred tanks, aimed at the capital.
  { const st = cut_(70), mi6 = Wd('million', 70) - st;
    add({ id: 'S71', at: st, cam: [540, 700], zoom: 0.13, note: 'the Typhoon arrow drives on Moscow, tanks massing', draw(lt, d, t) {
      easternMap();
      route(TYPHOON, eio(clamp(lt / (d * 0.7))), P.ink);
      tank(480, 680, 0.7, 1);
      tank(530, 720, 0.7, 1);
      tank(580, 760, 0.7, 1);
      tank(500, 780, 0.7, 1);
      if (lt > mi6) K.slip('1 MILLION MEN. 1,700 TANKS.', 540, 1490, eob(seg(lt, mi6, mi6 + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + mi6, 'pop'); }

  // 72 · The first assault was devastating.
  { const st = cut_(71), de3 = Wd('devastating', 71) - st;
    add({ id: 'S72', at: st, cam: [540, 700], zoom: 0.13, note: 'bursts around Bryansk and Vyazma', draw(lt, d, t) {
      easternMap();
      burst(580, 790, 26 + 10 * Math.sin(t * 3));
      burst(540, 700, 22 + 8 * Math.sin(t * 3 + 1));
      if (lt > de3) K.slip('DEVASTATING', 540, 1490, eob(seg(lt, de3, de3 + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + de3, 'pop'); }

  // 73 · At Bryansk and Vyazma, the Germans encircled whole Soviet armies.
  { const st = cut_(72), br2 = Wd('bryansk', 72) - st;
    add({ id: 'S73', at: st, cam: [580, 790], zoom: 0.13, note: 'the great ring closes around Bryansk and Vyazma', draw(lt, d, t) {
      easternMap();
      ring(580, 790, 90, eio(clamp(lt / (d * 0.8))));
      if (lt > br2) K.slip('BRYANSK AND VYAZMA', 540, 1490, eob(seg(lt, br2, br2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + br2, 'thud'); }

  // 74 · More than six hundred thousand soldiers were captured.
  { const st = cut_(73), sx3 = Wd('six', 73) - st;
    add({ id: 'S74', at: st, cam: [580, 790], zoom: 0.13, note: 'the ring holds — six hundred thousand captured', draw(lt, d, t) {
      easternMap();
      ring(580, 790, 90, 1);
      if (lt > sx3) K.slip('600,000 CAPTURED', 540, 1490, eob(seg(lt, sx3, sx3 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sx3, 'thud'); }

  // 75 · The road to Moscow seemed open at last.
  { const st = cut_(74), op = Wd('open', 74) - st;
    add({ id: 'S75', at: st, cam: [620, 600], zoom: 0.14, note: 'the Typhoon arrow runs clear to Moscow', draw(lt, d, t) {
      easternMap();
      route(TYPHOON, 1, P.ink);
      if (lt > op) K.slip('THE ROAD SEEMED OPEN', 540, 1490, eob(seg(lt, op, op + 0.3)), -0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + op, 'pop'); }

  // 76 · Ten days later, German units were ninety miles from the capital.
  { const st = cut_(75), ni = Wd('ninety', 75) - st;
    add({ id: 'S76', at: st, cam: [620, 600], zoom: 0.14, note: 'a dark tank ninety miles out from Moscow', draw(lt, d, t) {
      easternMap();
      tank(520, 640, 0.7, 1);
      if (lt > ni) K.slip('90 MILES FROM MOSCOW', 540, 1490, eob(seg(lt, ni, ni + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ni, 'pop'); }

  // 77 · Ninety miles. A few days' drive.
  { const st = cut_(76), ni2 = Wd('ninety', 76) - st;
    add({ id: 'S77', at: st, cam: [620, 600], zoom: 0.14, note: 'ninety miles — so close', draw(lt, d, t) {
      easternMap();
      tank(520, 640, 0.7, 1);
      if (lt > ni2) K.slip('NINETY MILES', 540, 1490, eob(seg(lt, ni2, ni2 + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ni2, 'pop'); }

  // 78 · But then, the sky opened — and the rain came down.
  { const st = cut_(77), ra = Wd('rain', 77) - st;
    add({ id: 'S78', at: st, cam: [540, 900], zoom: 0.08, note: 'rain streaks fall across the whole map', draw(lt, d, t) {
      easternMap();
      rain(t);
      if (lt > ra) K.slip('THE RAIN CAME DOWN', 540, 1490, eob(seg(lt, ra, ra + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ra, 'pop'); }

  // 79 · Not the enemy the Germans had planned for.
  { const st = cut_(78), en = Wd('enemy', 78) - st;
    add({ id: 'S79', at: st, cam: [540, 900], zoom: 0.08, note: 'rain keeps falling — the unplanned enemy', draw(lt, d, t) {
      easternMap();
      rain(t);
      if (lt > en) K.slip('NOT THE PLANNED ENEMY', 540, 1490, eob(seg(lt, en, en + 0.3)), -0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + en, 'pop'); }

  // 80 · Rain, and mud.
  { const st = cut_(79), mu = Wd('mud', 79) - st;
    add({ id: 'S80', at: st, cam: [540, 900], zoom: 0.08, note: 'a brown mud wash creeps over the map', draw(lt, d, t) {
      easternMap();
      rain(t);
      mud(0.15 + 0.05 * Math.sin(t));
      if (lt > mu) K.slip('RAIN. AND MUD.', 540, 1490, eob(seg(lt, mu, mu + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + mu, 'pop'); }

  // 81 · The autumn rains turned the roads into rivers of mud.
  { const st = cut_(80), ri = Wd('rivers', 80) - st;
    add({ id: 'S81', at: st, cam: [540, 900], zoom: 0.08, note: 'the mud wash deepens over the roads', draw(lt, d, t) {
      easternMap();
      rain(t);
      mud(0.25);
      if (lt > ri) K.slip('RIVERS OF MUD', 540, 1490, eob(seg(lt, ri, ri + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ri, 'pop'); }

  // 82 · The Russians call it Rasputitsa — the quagmire season.
  { const st = cut_(81), ra2 = Wd('rasputitsa', 81) - st;
    add({ id: 'S82', at: st, cam: [540, 900], zoom: 0.08, note: 'the word stamps in over the mud', draw(lt, d, t) {
      easternMap();
      mud(0.25);
      if (lt > ra2) K.slip('RASPUTITSA', 540, 1490, eob(seg(lt, ra2, ra2 + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + ra2, 'thud'); }

  // 83 · Tanks sank to their axles. Trucks drowned in the mud.
  { const st = cut_(82), ax = Wd('axles', 82) - st;
    add({ id: 'S83', at: st, cam: [540, 700], zoom: 0.13, note: 'two dark tanks sunk low in the mud', draw(lt, d, t) {
      easternMap();
      mud(0.25);
      tank(500, 795, 0.7, 1);
      tank(560, 835, 0.7, 1);
      ctx.save(); ctx.globalAlpha = 0.5; ell(500, 800, 90, 22, P.sepia); ell(560, 840, 90, 22, P.sepia); ctx.restore();
      if (lt > ax) K.slip('SANK TO THEIR AXLES', 540, 1490, eob(seg(lt, ax, ax + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ax, 'thud'); }

  // 84 · Horses died in harness, pulling guns that would not move.
  { const st = cut_(83), ha2 = Wd('harness', 83) - st;
    add({ id: 'S84', at: st, cam: [540, 700], zoom: 0.13, note: 'mud everywhere, nothing moves', draw(lt, d, t) {
      easternMap();
      mud(0.25);
      tank(500, 795, 0.7, 1);
      if (lt > ha2) K.slip('GUNS THAT WOULD NOT MOVE', 540, 1490, eob(seg(lt, ha2, ha2 + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + ha2, 'pop'); }

  // 85 · The advance slowed to a crawl.
  { const st = cut_(84), cr2 = Wd('crawl', 84) - st;
    add({ id: 'S85', at: st, cam: [540, 900], zoom: 0.08, note: 'the arrows fade in the mud', draw(lt, d, t) {
      easternMap();
      mud(0.25);
      ctx.save(); ctx.globalAlpha = 0.4; route(ARROW_C, 1, P.ink); ctx.restore();
      if (lt > cr2) K.slip('SLOWED TO A CRAWL', 540, 1490, eob(seg(lt, cr2, cr2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr2, 'pop'); }

  // 86 · Men pushed, pulled, and cursed — and gained a mile a day.
  { const st = cut_(85), mi7 = Wd('mile', 85) - st;
    add({ id: 'S86', at: st, cam: [540, 900], zoom: 0.08, note: 'mud, and a mile a day', draw(lt, d, t) {
      easternMap();
      mud(0.25);
      if (lt > mi7) K.slip('A MILE A DAY', 540, 1490, eob(seg(lt, mi7, mi7 + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + mi7, 'pop'); }

  // 87 · The panzers that had raced across Russia now crawled.
  { const st = cut_(86), cr3 = Wd('crawled', 86) - st;
    add({ id: 'S87', at: st, cam: [540, 900], zoom: 0.08, note: 'one dark tank barely nudges in the mud', draw(lt, d, t) {
      easternMap();
      mud(0.25);
      tank(520 + Math.sin(t * 1.5) * 3, 720, 0.7, 1);
      if (lt > cr3) K.slip('NOW THEY CRAWLED', 540, 1490, eob(seg(lt, cr3, cr3 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr3, 'pop'); }

  // 88 · And ahead of them, the Soviet defenses grew stronger.
  { const st = cut_(87), st2 = Wd('stronger', 87) - st;
    add({ id: 'S88', at: st, cam: [620, 600], zoom: 0.14, note: 'defence arcs grow around Moscow', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      defRing(620, 600, 70, p);
      defRing(620, 600, 110, p);
      if (lt > st2) K.slip('DEFENSES GREW STRONGER', 540, 1490, eob(seg(lt, st2, st2 + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + st2, 'pop'); }

  // 89 · Every day of mud was a day Moscow used to prepare.
  { const st = cut_(88), pr3 = Wd('prepare', 88) - st;
    add({ id: 'S89', at: st, cam: [620, 600], zoom: 0.14, note: 'defence arcs and soldiers — Moscow prepares', draw(lt, d, t) {
      easternMap();
      defRing(620, 600, 70, 1);
      defRing(620, 600, 110, 1);
      K.figure({ x: 500, y: 700, h: 170, role: 'worker', dir: 1 });
      K.figure({ x: 540, y: 780, h: 170, role: 'worker', dir: 1 });
      if (lt > pr3) K.slip('MOSCOW PREPARED', 540, 1490, eob(seg(lt, pr3, pr3 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pr3, 'pop'); }

  // 90 · By mid-November, the ground finally froze.
  { const st = cut_(89), fr2 = Wd('froze', 89) - st;
    add({ id: 'S90', at: st, cam: [540, 900], zoom: 0.08, note: 'a pale frost wash replaces the mud, NOV 1941 ribbon', draw(lt, d, t) {
      easternMap();
      frost(0.15);
      K.ribbon('NOV 1941', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > fr2) K.slip('THE GROUND FROZE', 540, 1490, eob(seg(lt, fr2, fr2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fr2, 'pop'); }

  // 91 · The mud turned to iron, and the tanks could move again.
  { const st = cut_(90), ir = Wd('iron', 90) - st;
    add({ id: 'S91', at: st, cam: [540, 900], zoom: 0.08, note: 'frost ground, dark tanks nudge forward again', draw(lt, d, t) {
      easternMap();
      frost(0.15);
      const n = Math.sin(t * 2) * 8;
      tank(500 + n, 700, 0.7, 1);
      tank(550 + n, 740, 0.7, 1);
      if (lt > ir) K.slip('MUD TURNED TO IRON', 540, 1490, eob(seg(lt, ir, ir + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ir, 'pop'); }

  // 92 · The Germans launched one last attempt to encircle Moscow.
  { const st = cut_(91), at = Wd('attempt', 91) - st;
    add({ id: 'S92', at: st, cam: [620, 600], zoom: 0.14, note: 'two dark pincers reach for Moscow', draw(lt, d, t) {
      easternMap();
      frost(0.12);
      const p = eio(clamp(lt / (d * 0.7)));
      route(PINCER_N, p, P.ink);
      route(PINCER_S, p, P.ink);
      if (lt > at) K.slip('ONE LAST ATTEMPT', 540, 1490, eob(seg(lt, at, at + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + at, 'pop'); }
