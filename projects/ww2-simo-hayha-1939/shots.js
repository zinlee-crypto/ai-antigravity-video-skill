// THE WHITE DEATH — SIMO HAYHA, THE SNIPER WITH NO SCOPE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Kollaa front in Finland, winter 1939-1940: a snowfield under dark pine
// forest, the Kollaa River running down the middle, the Soviet advance from
// the east, and one small white figure waiting in the snow, rifle in hand.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The snowfield
// covers the whole map, pine forest crowds the north and south edges, the
// Kollaa River runs north-south around x 640-760, the Soviet route pushes
// in from the east, and the Finnish line holds west of the river.
const KOLLAA = [[700, 470], [770, 470], [710, 1430], [640, 1430]];
const SOVIET_ROUTE = [[1010, 950], [900, 960], [800, 950], [770, 940]];
const FINNISH_LINE = [[600, 520], [600, 1380]];
const PINES_N = [[120, 540], [220, 500], [320, 545], [460, 505], [560, 540], [880, 510], [960, 545]];
const PINES_S = [[140, 1360], [260, 1390], [420, 1355], [580, 1390], [760, 1360], [900, 1390]];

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

// A snow-covered pine: three stacked triangles, dark green on white.
function pine(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-34, 0], [0, -70], [34, 0]]), P.forest, { shadow: 0.4, edge: 3 });
  cut(P_poly([[-26, -50], [0, -110], [26, -50]]), P.forest, { shadow: 0.4, edge: 3 });
  cut(P_poly([[-18, -90], [0, -140], [18, -90]]), P.forest, { shadow: 0.4, edge: 3 });
  line([[0, 0], [0, 22]], '#5E4630', 6);
  ctx.restore();
}

// A falling snowflake: six small arms.
function snowflake(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 3);
    line([[-12, 0], [12, 0]], P.ink, 3);
    ctx.restore();
  }
  ctx.restore();
}

// Simo in his white camouflage: a white hooded cloak, face in shadow,
// rifle across his body. prone=true lays him flat behind a snowbank.
function whiteSniper(x, y, s = 1, prone = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (!prone) {
    cut(P_poly([[-42, 60], [0, -90], [42, 60]]), P.edge, { shadow: 0.6, edge: 4 });
    cut(P_circ(0, -70, 26), P.edge, { shadow: 0.5, edge: 3 });
    cut(P_circ(0, -70, 14), '#3A2E22', { shadow: 0.3, edge: 2 });
    line([[-50, 10], [50, -20]], P.ink, 7);
    cut(P_rr(38, -32, 22, 10, 3), P.ink, { shadow: 0.3, edge: 2 });
  } else {
    ell(0, 0, 70, 18, P.edge);
    cut(P_circ(62, -6, 18), P.edge, { shadow: 0.5, edge: 3 });
    line([[-60, -14], [110, -14]], P.ink, 6);
  }
  ctx.restore();
}

// A bolt-action rifle, lying flat: barrel, stock, iron sights.
function rifle(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[-110, 0], [110, 0]], P.ink, 8);
  cut(P_rr(-110, -6, 60, 14, 4), '#5E4630', { shadow: 0.4, edge: 2 });
  line([[-70, 0], [-70, -18]], P.ink, 5);
  line([[80, 0], [80, -14]], P.ink, 5);
  ctx.restore();
}

// Tally marks: groups of five, drawn progressively with p 0..1.
function tally(x, y, groups, p) {
  const total = groups * 5;
  const shown = Math.floor(clamp(p) * total);
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < shown; i++) {
    const g = Math.floor(i / 5), k = i % 5;
    const gx = g * 70, kx = k * 14;
    if (k < 4) line([[gx + kx, 0], [gx + kx, -34]], P.ink, 4);
    else line([[gx - 4, 6], [gx + 48, -40]], P.ink, 4);
  }
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function kollaaMap(o = {}) {
  const { soviet = false } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = P.edge; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(KOLLAA), P.sea, { shadow: 0.5, edge: 4 });
  K.label('KOLLAA RIVER', 705, 900, 18);
  for (const [px, py] of PINES_N) pine(px, py, 0.9);
  for (const [px, py] of PINES_S) pine(px, py, 0.9);
  // the Finnish line west of the river
  line(FINNISH_LINE, P.royal, 5);
  K.label('FINNISH LINE', 600, 500, 16);
  K.label('FINLAND', 400, 700, 24);
  K.label('SOVIET UNION', 900, 700, 20);
  if (soviet) {
    for (let i = 0; i < 3; i++) K.figure({ x: 880 + i * 40, y: 1050 + (i % 2) * 40, h: 180, role: 'guard', dir: -1, walk: 0 });
  }
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In the winter of nineteen thirty-nine, Russia invaded Finland.
  { const st = Wd('nineteen', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Kollaa front, snowfield and pines, the Soviet route glows red', draw(lt, d, t) {
      kollaaMap({ soviet: true });
      const p = eio(clamp(lt / (d * 0.9)));
      const head = K.dashedRoute(SOVIET_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      K.ribbon('1939', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('RUSSIA INVADED', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · A quiet farmer named Simo picked up his rifle.
  { const st = cut_(1), fa = Wd('farmer', 1) - st;
    add({ id: 'S02', at: st, cam: [500, 900], zoom: 0.13, note: 'a small white figure stands in the snow, rifle across his body', draw(lt, d, t) {
      kollaaMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      whiteSniper(500, 950, 1.3);
      ctx.restore();
      if (lt > fa) K.slip('A QUIET FARMER', 540, 1490, eob(seg(lt, fa, fa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'pop'); }

  // 3 · He fought in snow deeper than a man stands tall.
  { const st = cut_(2), de = Wd('deeper', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.13, note: 'the sniper lies prone behind a snowbank taller than he is', draw(lt, d, t) {
      kollaaMap();
      // deep snowdrifts, waist-high and higher
      cut(P_poly([[200, 1150], [880, 1150], [820, 1000], [260, 1000]]), P.edge, { shadow: 0.5, edge: 4 });
      whiteSniper(540, 1080, 1.2, true);
      rifle(540, 1050, 1.0, 0);
      if (lt > de) K.slip('SNOW DEEPER', 540, 1490, eob(seg(lt, de, de + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de, 'pop'); }

  // 4 · In cold of minus forty, he waited, dressed in white.
  { const st = cut_(3), fo = Wd('forty', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.12, note: 'snowflakes drift down over the white figure, the map turns cold blue', draw(lt, d, t) {
      kollaaMap();
      ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = P.royal; ctx.fillRect(70, 470, 940, 960); ctx.restore();
      whiteSniper(540, 1000, 1.3);
      for (let i = 0; i < 8; i++) {
        const fx = 200 + i * 90;
        const fy = 600 + ((t * 60 + i * 137) % 700);
        snowflake(fx, fy, 0.8 + (i % 3) * 0.2);
      }
      if (lt > fo) K.slip('MINUS FORTY', 540, 1490, eob(seg(lt, fo, fo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 5 · He used no scope — just iron sights and patience.
  { const st = cut_(4), sc = Wd('scope', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.16, note: 'close-up of the rifle, its small iron sights, no scope anywhere', draw(lt, d, t) {
      kollaaMap();
      rifle(540, 950, 2.0, 0);
      // the iron sights, front and rear, picked out in gold
      circle(540 + 160, 950 - 28, 8, P.gold);
      circle(540 - 140, 950 - 36, 8, P.gold);
      if (lt > sc) K.slip('NO SCOPE', 540, 1490, eob(seg(lt, sc, sc + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sc, 'boing', { gain: 0.5 }); }

  // 6 · A scope would fog, and glint, and give him away.
  { const st = cut_(5), fg = Wd('fog', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.13, note: 'a telescopic scope on the snow, fogging up, its lens glinting gold, crossed out in red', draw(lt, d, t) {
      kollaaMap();
      // the scope: a long tube with a round lens
      ctx.save(); ctx.translate(540, 950); ctx.rotate(-0.1);
      cut(P_rr(-110, -22, 220, 44, 20), '#5A6068', { shadow: 0.6, edge: 4 });
      cut(P_circ(112, 0, 26), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      // the glint star on the lens
      const gl = 0.6 + 0.4 * Math.sin(t * 4);
      ctx.save(); ctx.globalAlpha = gl;
      cut(P_poly([[652, 920], [660, 940], [680, 950], [660, 960], [652, 980], [644, 960], [624, 950], [644, 940]]), P.gold, { shadow: 0, edge: 0 });
      ctx.restore();
      // the red cross over the whole scope
      const xs = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.globalAlpha = xs;
      line([[430, 850], [650, 1050]], P.crimson, 10);
      line([[650, 850], [430, 1050]], P.crimson, 10);
      ctx.restore();
      if (lt > fg) K.slip('WOULD FOG', 540, 1490, eob(seg(lt, fg, fg + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fg, 'pop'); }

  // 7 · He held snow in his mouth, so his breath stayed hidden.
  { const st = cut_(6), mo = Wd('mouth', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.15, note: 'the white figure close up, a pinch of snow at his mouth, no breath cloud', draw(lt, d, t) {
      kollaaMap();
      whiteSniper(540, 950, 1.6);
      // a pinch of snow at the mouth
      const ps = eob(seg(lt, 0.2, 0.5));
      ctx.save(); ctx.globalAlpha = ps;
      cut(P_circ(540, 900, 16), P.edge, { shadow: 0.4, edge: 3 });
      ctx.restore();
      if (lt > mo) K.slip('SNOW IN MOUTH', 540, 1490, eob(seg(lt, mo, mo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'pop'); }

  // 8 · Five kills a day, sometimes a dozen, alone in the dark.
  { const st = cut_(7), ki = Wd('kills', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.12, note: 'tally marks appear on the paper, five by five, while the sniper waits alone', draw(lt, d, t) {
      kollaaMap();
      whiteSniper(350, 1000, 1.1, true);
      tally(480, 850, 5, eio(clamp(lt / (d * 0.85))));
      if (lt > ki) K.slip('FIVE KILLS A DAY', 540, 1490, eob(seg(lt, ki, ki + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ki, 'pop'); }

  // 9 · The Russians named him the White Death.
  { const st = cut_(8), ru = Wd('russians', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.13, note: 'the white figure rises out of the snow, tall and still, a crimson shadow behind him', draw(lt, d, t) {
      kollaaMap({ soviet: true });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      whiteSniper(540, 980, 1.8);
      ctx.restore();
      if (lt > ru) K.slip('THE WHITE DEATH', 540, 1490, eob(seg(lt, ru, ru + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ru, 'pop'); }

  // 10 · They sent artillery and snipers. None could find him.
  { const st = cut_(9), ar = Wd('artillery', 9) - st;
    add({ id: 'S10', at: st, cam: [700, 900], zoom: 0.12, note: 'shells burst in the forest, Soviet searchers comb the trees, the white figure is gone', draw(lt, d, t) {
      kollaaMap();
      // shell bursts: gold stars that flash in the pines
      for (let i = 0; i < 3; i++) {
        const bx = 300 + i * 220;
        const by = 650 + (i % 2) * 200;
        const fl = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i * 2));
        ctx.save(); ctx.globalAlpha = fl;
        cut(P_poly([[bx, by - 30], [bx + 10, by - 10], [bx + 30, by], [bx + 10, by + 10], [bx, by + 30], [bx - 10, by + 10], [bx - 30, by], [bx - 10, by - 10]]), P.gold, { shadow: 0.5, edge: 2 });
        ctx.restore();
      }
      K.figure({ x: 850, y: 1100, h: 180, role: 'guard', dir: -1, walk: t * 4 });
      K.figure({ x: 920, y: 1180, h: 180, role: 'guard', dir: -1, walk: t * 4 + 1 });
      if (lt > ar) K.slip('NONE COULD FIND HIM', 540, 1490, eob(seg(lt, ar, ar + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'pop'); }

  // 11 · In March, a sniper's bullet tore his face — and he lived.
  { const st = cut_(10), bu = Wd('bullet', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.14, note: 'the white figure falls in the snow, a bandage appears, he rises again', draw(lt, d, t) {
      kollaaMap();
      const fall = eio(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.translate(540, 1050); ctx.rotate(fall * 1.1);
      whiteSniper(0, 0, 1.3);
      ctx.restore();
      // the bandage, appearing as he rises
      const bs = eob(seg(lt, 0.6, 0.9));
      ctx.save(); ctx.globalAlpha = bs;
      cut(P_rr(520, 1000, 60, 22, 8), P.edge, { shadow: 0.4, edge: 3 });
      ctx.restore();
      if (lt > bu) K.slip("A SNIPER'S BULLET", 540, 1490, eob(seg(lt, bu, bu + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'thud'); }

  // 12 · So remember, one quiet man held back an army.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the white figure stands alone in the snowfield, a seal stamps his name', draw(lt, d, t) {
      kollaaMap();
      whiteSniper(540, 1000, 1.4);
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'S');
      if (lt > re) K.slip('ONE QUIET MAN', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
