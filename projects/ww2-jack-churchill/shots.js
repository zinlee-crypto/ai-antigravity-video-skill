// HE FOUGHT HITLER'S WAR WITH A SWORD, A BOW — AND BAGPIPES. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// wartime Europe: France bottom-left, Norway top, Italy bottom-right with
// Sicily below it, and Yugoslavia on the right. Jack Churchill marches across
// it with his sword, his longbow and his bagpipes — from France to Dunkirk,
// to Norway, Sicily, Salerno and Brac, then out of Sachsenhausen on foot.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. France sits
// bottom-left, Norway top, Italy bottom-right with Sicily below it,
// Yugoslavia on the right edge. The North Sea is top-centre, the
// Mediterranean bottom-centre.
const FRANCE = [[95, 700], [400, 650], [470, 800], [420, 1000], [200, 1050], [95, 900]];
const NORWAY = [[500, 490], [990, 490], [1005, 600], [800, 620], [600, 600], [500, 550]];
const ITALY = [[700, 1050], [830, 1050], [880, 1200], [820, 1330], [760, 1250], [700, 1150]];
const SICILY = [[760, 1380], [860, 1380], [850, 1420], [770, 1420]];
const YUGOSLAVIA = [[880, 700], [1005, 700], [1005, 1000], [900, 1000], [850, 850]];
const NORWAY_ROUTE = [[250, 680], [420, 600], [620, 560]];
const SICILY_ROUTE = [[350, 950], [550, 1100], [700, 1250]];
const BRAC_ROUTE = [[700, 900], [820, 880], [930, 870]];
const WALK_ROUTE = [[930, 870], [850, 800], [780, 950], [720, 1100], [700, 1250]];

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

// A basket-hilted broadsword, drawn pointing up from (x, y).
function sword(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_poly([[-8, -90], [8, -90], [6, 10], [-6, 10]]), P.edge, { shadow: 0.5, edge: 3 });
  line([[-8, -90], [0, -112], [8, -90]], P.edge, 4);
  cut(P_rr(-26, 10, 52, 12, 5), P.gold, { shadow: 0.5, edge: 3 });
  cut(P_rr(-8, 22, 16, 34, 6), '#5E4630', { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A longbow with its string, drawn upright at (x, y).
function bow(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); ctx.strokeStyle = '#5E4630'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 80, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9); ctx.stroke(); ctx.restore();
  line([[Math.sin(0.9) * 80, -Math.cos(0.9) * 80], [-Math.sin(0.9) * 80, -Math.cos(0.9) * 80]], P.ink, 3);
  ctx.restore();
}

// Bagpipes: a tartan bag, three drones and a chanter.
function bagpipes(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_circ(0, 0, 42), P.green, { shadow: 0.5, edge: 4 });
  line([[-30, -30], [-70, -95]], P.ink, 8);
  line([[0, -40], [-10, -110]], P.ink, 8);
  line([[30, -30], [60, -95]], P.ink, 8);
  circle(-70, -95, 8, P.gold); circle(-10, -110, 8, P.gold); circle(60, -95, 8, P.gold);
  line([[20, 35], [45, 95]], P.ink, 8);
  ctx.restore();
}

// Jack himself: a guard figure with sword, bow and bagpipes at his side.
function jack(x, y, h = 280, dir = 1, pipes = true) {
  K.figure({ x, y, h, role: 'guard', dir });
  sword(x + 62 * dir, y - h * 0.28, 0.8, dir * 0.15);
  bow(x - 70 * dir, y - h * 0.3, 0.55, -dir * 0.1);
  if (pipes) bagpipes(x + 10, y - h * 0.55, 0.5, dir * 0.2);
}

// A small paper landing craft.
function landingCraft(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-90, -10], [90, -10], [60, 35], [-60, 35]]), P.sepia, { shadow: 0.6, edge: 4 });
  line([[-90, -10], [90, -10]], P.ink, 4);
  ctx.restore();
}

// A prison camp: watchtower and barbed fence.
function camp(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-160, 60], [160, 60]], P.ink, 6);
  for (let i = -2; i <= 2; i++) line([[i * 60, 60], [i * 60, -40]], P.ink, 5);
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-160, -40);
  for (let i = 0; i < 8; i++) ctx.lineTo(-160 + i * 46, i % 2 ? -58 : -28);
  ctx.stroke(); ctx.restore();
  cut(P_rr(120, -140, 70, 100, 6), P.stoneDark, { shadow: 0.6, edge: 4 });
  cut(P_poly([[110, -140], [200, -140], [155, -185]]), P.crimson, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function jackMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(FRANCE), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) { K.label('FRANCE', 280, 820, 22); K.label('DUNKIRK', 250, 700, 16); }
  circle(250, 680, 9, P.crimson);
  cut(P_poly(NORWAY), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('NORWAY', 750, 545, 22);
  circle(620, 560, 9, P.crimson);
  if (cityLabels) K.label('VAGSOY', 620, 600, 16);
  cut(P_poly(ITALY), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) { K.label('ITALY', 790, 1150, 20); K.label('SALERNO', 830, 1240, 16); }
  cut(P_poly(SICILY), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('SICILY', 810, 1405, 16);
  cut(P_poly(YUGOSLAVIA), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('BRAC', 930, 905, 16);
  circle(930, 870, 9, P.crimson);
  K.label('NORTH SEA', 480, 520, 18);
  K.label('MEDITERRANEAN', 480, 1400, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if a soldier went to war with a sword?
  { const st = Wd('war', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of wartime Europe, a sword, a bow and bagpipes appear over it', draw(lt, d, t) {
      jackMap();
      const sc = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = sc;
      sword(540, 950, 1.4 * sc, 0.1 + 0.05 * Math.sin(t * 2));
      bow(400, 980, 1.1 * sc, -0.1);
      bagpipes(690, 900, 1.1 * sc, 0.2);
      ctx.restore();
      if (lt > st) K.slip('WENT TO WAR', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Jack Churchill did — sword, longbow, and bagpipes.
  { const st = cut_(1), ja = Wd('jack', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.13, note: 'Jack Churchill stands on the map, sword in hand, bow on his back, pipes under his arm', draw(lt, d, t) {
      jackMap({ cityLabels: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      jack(540, 1080, 340, 1);
      ctx.restore();
      if (lt > ja) K.slip('MAD JACK', 540, 1490, eob(seg(lt, ja, ja + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ja, 'pop'); }

  // 3 · In France, they say his arrow felled a German sergeant.
  { const st = cut_(2), fr = Wd('france', 2) - st;
    add({ id: 'S03', at: st, cam: [300, 850], zoom: 0.14, note: 'Jack draws his bow in France, an arrow flies across the field', draw(lt, d, t) {
      jackMap();
      jack(280, 950, 300, 1, false);
      const ax = lerp(360, 560, eio(seg(lt, 0.2, 0.7)));
      ctx.save(); ctx.translate(ax, 800); ctx.rotate(0.12);
      line([[-30, 0], [30, 0]], P.ink, 5);
      cut(P_poly([[30, 0], [12, -8], [12, 8]]), P.crimson, { shadow: 0.4, edge: 2 });
      ctx.restore();
      K.figure({ x: 600, y: 950, h: 200, role: 'guard', dir: -1 });
      if (lt > fr) K.slip('THEY SAY HIS ARROW FELLED', 540, 1490, eob(seg(lt, fr, fr + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + fr, 'pop'); }

  // 4 · Any officer without his sword is improperly dressed.
  { const st = cut_(3), of = Wd('officer', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.13, note: 'Jack raises his sword high, the blade catches the light', draw(lt, d, t) {
      jackMap({ cityLabels: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 1080, h: 320, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      const sa = eob(seg(lt, 0.15, 0.45));
      ctx.save(); ctx.globalAlpha = sa;
      sword(620, 780, 1.5, 0.5 + 0.08 * Math.sin(t * 2));
      ctx.restore();
      if (lt > of) K.slip('IMPROPERLY DRESSED', 540, 1490, eob(seg(lt, of, of + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + of, 'pop'); }

  // 5 · At Dunkirk he fought on, then joined the Commandos.
  { const st = cut_(4), du = Wd('dunkirk', 4) - st;
    add({ id: 'S05', at: st, cam: [300, 800], zoom: 0.13, note: 'at Dunkirk, soldiers wade to the waiting ships, Jack last to leave', draw(lt, d, t) {
      jackMap();
      K.ship(200, 620, 0.22, 0.05);
      K.ship(330, 600, 0.18, -0.05);
      for (let i = 0; i < 3; i++) {
        K.figure({ x: 180 + i * 70, y: 820 + (i % 2) * 30, h: 170, role: 'guard', dir: 1, walk: t * 6 + i });
      }
      jack(420, 900, 260, 1, false);
      if (lt > du) K.slip('DUNKIRK', 540, 1490, eob(seg(lt, du, du + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + du, 'pop'); }

  // 6 · In Norway, he leapt ashore playing the bagpipes.
  { const st = cut_(5), no = Wd('norway', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.12, note: 'the landing craft reaches Vagsoy, Jack leaps ashore playing the pipes, 1941 ribbon', draw(lt, d, t) {
      jackMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(NORWAY_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      const [cx, cy] = pathPt(NORWAY_ROUTE, clamp(p - 0.05));
      landingCraft(cx, cy + 40, 0.9);
      if (p > 0.7) {
        ctx.save(); ctx.globalAlpha = eob(seg(lt, 0.6, 0.85));
        jack(620, 700, 280, 1);
        ctx.restore();
      }
      K.ribbon('1941', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > no) K.slip('PLAYING THE BAGPIPES', 540, 1490, eob(seg(lt, no, no + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + no, 'pop'); }

  // 7 · In Sicily, sword at his waist, bow around his neck.
  { const st = cut_(6), si = Wd('sicily', 6) - st;
    add({ id: 'S07', at: st, cam: [780, 1250], zoom: 0.14, note: 'Jack lands in Sicily, sword at his waist and bow around his neck', draw(lt, d, t) {
      jackMap();
      const p = eio(clamp(lt / (d * 0.85)));
      K.dashedRoute(SICILY_ROUTE, p);
      const [jx, jy] = pathPt(SICILY_ROUTE, p);
      jack(jx, jy + 60, 280, 1);
      if (lt > si) K.slip('SWORD AT HIS WAIST', 540, 1490, eob(seg(lt, si, si + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + si, 'pop'); }

  // 8 · At Salerno, he and one corporal took forty-two prisoners.
  { const st = cut_(7), sa = Wd('salerno', 7) - st;
    add({ id: 'S08', at: st, cam: [800, 1200], zoom: 0.14, note: 'at Salerno, Jack and one corporal march a long line of prisoners down the pass', draw(lt, d, t) {
      jackMap();
      jack(700, 1150, 280, 1, false);
      K.figure({ x: 780, y: 1180, h: 240, role: 'guard', dir: 1 });
      for (let i = 0; i < 6; i++) {
        K.figure({ x: 860 + i * 24, y: 1190 + (i % 2) * 14, h: 150, role: 'worker', dir: -1, walk: t * 5 + i });
      }
      K.ribbon('42', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > sa) K.slip('FORTY-TWO PRISONERS', 540, 1490, eob(seg(lt, sa, sa + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sa, 'pop'); }

  // 9 · On Brac, he played on as the Germans closed in.
  { const st = cut_(8), br = Wd('brac', 8) - st;
    add({ id: 'S09', at: st, cam: [900, 850], zoom: 0.14, note: 'on Brac, Jack plays his pipes alone as German soldiers close in from both sides', draw(lt, d, t) {
      jackMap();
      jack(930, 1000, 300, 1);
      const adv = eio(seg(lt, 0.2, 0.8));
      K.figure({ x: lerp(760, 830, adv), y: 1010, h: 200, role: 'guard', dir: 1, walk: t * 6 });
      K.figure({ x: lerp(1080, 1010, adv), y: 1010, h: 200, role: 'guard', dir: -1, walk: t * 6 + 1 });
      if (lt > br) K.slip('PLAYED ON', 540, 1490, eob(seg(lt, br, br + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }

  // 10 · Captured, he tunnelled out of Sachsenhausen camp.
  { const st = cut_(9), tu = Wd('tunnelled', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'the camp fence and watchtower, a tunnel line runs under the wire', draw(lt, d, t) {
      jackMap({ cityLabels: false });
      camp(540, 900, 1.1);
      const tp = eio(clamp(lt / (d * 0.85)));
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.moveTo(430, 960);
      ctx.lineTo(430 + tp * 220, 960 + tp * 60); ctx.stroke(); ctx.restore();
      if (tp > 0.6) {
        ctx.save(); ctx.globalAlpha = eob(seg(lt, 0.6, 0.85));
        jack(680, 1060, 220, 1, false);
        ctx.restore();
      }
      if (lt > tu) K.slip('TUNNELLED OUT', 540, 1490, eob(seg(lt, tu, tu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tu, 'pop'); }

  // 11 · He walked a hundred and fifty kilometres to freedom.
  { const st = cut_(10), hu = Wd('hundred', 10) - st;
    add({ id: 'S11', at: st, cam: [800, 1000], zoom: 0.12, note: 'Jack walks a long crimson road south through the mountains to freedom', draw(lt, d, t) {
      jackMap();
      const p = eio(clamp(lt / (d * 0.9)));
      const head = K.dashedRoute(WALK_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [wx, wy] = pathPt(WALK_ROUTE, p);
      K.figure({ x: wx, y: wy + 30, h: 200, role: 'guard', dir: 1, walk: t * 8 });
      // mountains along the road
      for (const [mx, my] of [[820, 950], [760, 1050], [840, 1150]]) {
        cut(P_poly([[mx - 50, my], [mx, my - 70], [mx + 50, my]]), P.stoneDark, { shadow: 0.5, edge: 4 });
        cut(P_poly([[mx - 18, my - 44], [mx, my - 70], [mx + 18, my - 44]]), P.edge, { shadow: 0.3, edge: 2 });
      }
      if (lt > hu) K.slip('150 KILOMETRES', 540, 1490, eob(seg(lt, hu, hu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + hu, 'pop'); }

  // 12 · So remember, courage needs no modern weapon.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, Jack stands tall, sword, bow and pipes around him', draw(lt, d, t) {
      jackMap({ cityLabels: false });
      jack(540, 1050, 340, 1);
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'J');
      if (lt > re) K.slip('NO MODERN WEAPON', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
