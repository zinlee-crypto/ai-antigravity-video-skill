// SIX THOUSAND ENGLISHMEN IN THE MUD BROKE AN ARMY FIVE TIMES THEIR SIZE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the field at Agincourt in 1415: a narrow ploughed field between the Wood of
// Tramecourt (west) and the Wood of Agincourt (east), rain-soaked and thick
// with mud. The small English army waits at the south end behind sharpened
// stakes; the great French army advances from the north and sinks in the mud.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The field rect is (70,470,940,960): x 70-1010, y 470-1430. The woods fill
// the west (x 70-300) and east (x 780-1010) edges; the open field runs down
// the middle (x 300-780). The French advance from the north (y ~600) toward
// the English line at the south (y ~1250); the stakes stand at y 1180 and
// the mud lies thick across the middle of the field.
const WEST_WOOD = [[70, 470], [300, 470], [290, 900], [300, 1430], [70, 1430]];
const EAST_WOOD = [[780, 470], [1010, 470], [1010, 1430], [780, 1430], [790, 900]];
const FRENCH_ROUTE = [[540, 650], [540, 850], [540, 1050], [540, 1160]];
const LEFT_CAV = [[350, 700], [380, 900], [400, 1100]];
const RIGHT_CAV = [[730, 700], [700, 900], [680, 1100]];
const MUD_SPOTS = [[450, 950, 120, 50], [620, 1000, 140, 55], [540, 850, 100, 40], [480, 1100, 110, 45], [650, 1150, 90, 40]];
const LEFT_TREES = [[140, 600], [200, 800], [130, 1050], [220, 1200], [160, 1350]];
const RIGHT_TREES = [[940, 600], [880, 800], [950, 1050], [870, 1200], [930, 1350]];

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

function tree(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -30]], '#5E4630', 7);
  cut(P_circ(0, -48, 26), P.green, { shadow: 0.4, edge: 3 });
  cut(P_circ(-14, -30, 16), P.green, { shadow: 0.3, edge: 2 });
  cut(P_circ(14, -30, 16), P.green, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

function horse(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 60, 32, '#6B4A2E');
  circle(64, -18, 20, '#6B4A2E');
  line([[70, -34], [82, -52]], P.ink, 5);
  line([[-40, 22], [-40, 48]], P.ink, 7);
  line([[40, 22], [40, 48]], P.ink, 7);
  cut(P_rr(-30, -38, 60, 26, 6), P.crimson, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A row of sharpened stakes at y 1180, appearing one by one as prog goes 0..1.
function stakesRow(prog) {
  for (let i = 0; i < 12; i++) {
    const x = 380 + i * 30;
    const sc = eob(seg(prog, i / 12, i / 12 + 0.15));
    if (sc <= 0) continue;
    ctx.save(); ctx.translate(x, 1180); ctx.scale(sc, sc);
    cut(P_poly([[-9, 0], [0, -34], [9, 0]]), P.sepia, { shadow: 0.4, edge: 2 });
    ctx.restore();
  }
}

// An arrow volley: arrows fly from the English line toward the French, p 0..1.
function arrowVolley(p) {
  for (let i = 0; i < 12; i++) {
    const sx = 380 + i * 30, sy = 1220;
    const ex = 420 + i * 22, ey = 780;
    const q = clamp(p * 1.4 - i * 0.05);
    if (q <= 0) continue;
    const ax = lerp(sx, ex, q), ay = lerp(sy, ey, q) - Math.sin(q * Math.PI) * 60;
    line([[ax - 16, ay + 12], [ax, ay]], P.ink, 3);
    line([[ax - 16, ay + 12], [ax - 24, ay + 8]], P.gold, 3);
  }
}

// Rain: fixed diagonal streaks sliding down the field with time t.
function rain(t) {
  ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = P.royal; ctx.lineWidth = 2;
  for (let i = 0; i < 20; i++) {
    const x = 100 + ((i * 97) % 880);
    const y = 500 + ((i * 137 + t * 240) % 900);
    line([[x, y], [x - 8, y + 26]]);
  }
  ctx.restore();
}

// A fallen banner: pole and flag lying flat on the field.
function fallenBanner(x, y, color, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  line([[0, 0], [70, 0]], P.ink, 5);
  cut(P_poly([[70, 0], [70, -34], [110, -17]]), color, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// stakes 0..1 shows that much of the stakes row; mud=true adds the mud spots.
function agincourtMap(o = {}) {
  const { stakes = 0, mud = true, fieldLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(WEST_WOOD), P.forest, { shadow: 0.5, edge: 5 });
  cut(P_poly(EAST_WOOD), P.forest, { shadow: 0.5, edge: 5 });
  for (const [tx, ty] of LEFT_TREES) tree(tx, ty, 0.9);
  for (const [tx, ty] of RIGHT_TREES) tree(tx, ty, 0.9);
  K.label('TRAMECOURT WOOD', 185, 950, 14);
  K.label('AGINCOURT WOOD', 895, 950, 14);
  K.label('AGINCOURT', 540, 505, 20);
  if (mud) {
    for (const [mx, my, rx, ry] of MUD_SPOTS) {
      ctx.save(); ctx.globalAlpha = 0.5;
      ell(mx, my, rx, ry, '#6B4A2E');
      ctx.restore();
    }
  }
  if (fieldLabel) K.label('THE FIELD', 540, 900, 18);
  stakesRow(stakes);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if mud could defeat an army of knights?
  { const st = Wd('mud', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the field between two woods, the mud glistens', draw(lt, d, t) {
      agincourtMap();
      ctx.save(); ctx.globalAlpha = 0.2 + 0.12 * Math.sin(t * 2);
      for (const [mx, my, rx, ry] of MUD_SPOTS) ell(mx, my, rx, ry, P.edge);
      ctx.restore();
      if (lt > st) K.slip('MUD BEAT KNIGHTS', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · On Saint Crispin's Day, fourteen fifteen, Henry faced France.
  { const st = cut_(1), fo = Wd('fourteen', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.13, note: 'Henry V stands on the field, 25 October 1415 ribbon', draw(lt, d, t) {
      agincourtMap({ fieldLabel: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 1100, h: 300, role: 'king', dir: 1 });
      ctx.restore();
      K.ribbon('25 OCTOBER 1415', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > fo) K.slip('HENRY V', 540, 1490, eob(seg(lt, fo, fo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 3 · Six thousand English stood against perhaps thirty thousand French.
  { const st = cut_(2), th = Wd('thirty', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'a small English line at the south end faces a much larger French host at the north', draw(lt, d, t) {
      agincourtMap();
      K.label('ENGLISH', 540, 1355, 18);
      K.label('FRENCH', 540, 565, 18);
      for (const ex of [420, 480, 540, 600, 660]) K.figure({ x: ex, y: 1280, h: 170, role: 'guard', dir: -1 });
      for (const [fx, fy] of [[420, 620], [540, 620], [660, 620], [450, 700], [540, 700], [630, 700], [480, 780], [540, 780], [600, 780]]) {
        K.figure({ x: fx, y: fy, h: 160, role: 'guard', dir: 1 });
      }
      if (lt > th) K.slip('SIX THOUSAND VS THIRTY', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 4 · Rain had turned the ploughed field between two woods to thick mud.
  { const st = cut_(3), mu = Wd('mud', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.12, note: 'rain streaks fall over the field, the mud darkens and spreads', draw(lt, d, t) {
      agincourtMap();
      rain(t);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 1.5);
      for (const [mx, my, rx, ry] of MUD_SPOTS) ell(mx, my, rx * 1.1, ry * 1.1, '#4A3423');
      ctx.restore();
      if (lt > mu) K.slip('THICK MUD', 540, 1490, eob(seg(lt, mu, mu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mu, 'pop'); }

  // 5 · Henry's archers drove sharpened stakes into the ground before them.
  { const st = cut_(4), sk = Wd('stakes', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1150], zoom: 0.14, note: 'archers hammer sharpened stakes into the ground in a row before the English line', draw(lt, d, t) {
      agincourtMap({ stakes: eio(clamp(lt / (d * 0.85))), fieldLabel: false });
      K.figure({ x: 430, y: 1260, h: 220, role: 'guard', dir: -1, arm: 45 });
      K.figure({ x: 650, y: 1260, h: 220, role: 'guard', dir: -1, arm: 45 });
      // a mallet striking a stake
      const ha = 0.2 + 0.6 * Math.abs(Math.sin(t * 4));
      ctx.save(); ctx.translate(500, 1180); ctx.rotate(ha);
      line([[0, 0], [0, -55]], P.ink, 7);
      cut(P_rr(-18, -72, 36, 18, 5), P.ink, { shadow: 0.4, edge: 2 });
      ctx.restore();
      if (lt > sk) K.slip('SHARPENED STAKES', 540, 1490, eob(seg(lt, sk, sk + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sk, 'pop'); }

  // 6 · Then the longbows sang, and arrows fell like rain.
  { const st = cut_(5), lo = Wd('longbows', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.12, note: 'a volley of arrows arcs from the English line toward the French', draw(lt, d, t) {
      agincourtMap({ stakes: 1 });
      const p = eio(clamp(lt / (d * 0.85)));
      arrowVolley(p);
      for (const ax of [420, 540, 660]) {
        K.figure({ x: ax, y: 1280, h: 200, role: 'guard', dir: -1, arm: 60 });
        // longbow in the archer's hands
        ctx.save(); ctx.translate(ax + 30, 1150);
        ctx.strokeStyle = P.ink; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 55, -1.1, 1.1); ctx.stroke();
        line([[20, -48], [20, 48]], P.ink, 2);
        ctx.restore();
      }
      if (lt > lo) K.slip('THE LONGBOWS', 540, 1490, eob(seg(lt, lo, lo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + lo, 'pop'); }

  // 7 · The French cavalry charged — and broke on the stakes.
  { const st = cut_(6), ca = Wd('cavalry', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.12, note: 'French horsemen charge down both flanks and rear up at the row of stakes', draw(lt, d, t) {
      agincourtMap({ stakes: 1 });
      const p = eio(clamp(lt / (d * 0.85)));
      const rear = eio(seg(lt, 0.65, 0.95)) * -0.45;
      for (const route of [LEFT_CAV, RIGHT_CAV]) {
        const [hx, hy, ha] = pathPt(route, p);
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(rear);
        horse(0, 0, 0.9, 1);
        ctx.restore();
        const pp = clamp(p - 0.2);
        if (pp > 0) { const [tx, ty] = pathPt(route, pp); horse(tx, ty, 0.8, 1); }
      }
      if (lt > ca) K.slip('BROKE ON THE STAKES', 540, 1490, eob(seg(lt, ca, ca + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ca, 'thud'); }

  // 8 · Knights in sixty pounds of steel sank to their knees in mud.
  { const st = cut_(7), si = Wd('sixty', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1000], zoom: 0.13, note: 'French men-at-arms tilt and sink into the mud, knee-deep, armour weighing them down', draw(lt, d, t) {
      agincourtMap();
      const sink = eio(seg(lt, 0.2, 0.8));
      for (const [kx, ky, tilt] of [[450, 980, 0.12], [540, 1030, -0.1], [630, 990, 0.14]]) {
        ctx.save(); ctx.translate(kx, ky + sink * 45); ctx.rotate(tilt * (1 + sink));
        K.figure({ x: 0, y: 0, h: 230, role: 'guard', dir: -1, arm: 25 });
        ctx.restore();
        ctx.save(); ctx.globalAlpha = 0.6;
        ell(kx, ky + 10 + sink * 45, 55, 18, '#6B4A2E');
        ctx.restore();
      }
      if (lt > si) K.slip('SIXTY POUNDS OF STEEL', 540, 1490, eob(seg(lt, si, si + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + si, 'thud'); }

  // 9 · They could not swing a sword. They could not stand.
  { const st = cut_(8), sw = Wd('swing', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1000], zoom: 0.13, note: 'knights lie fallen in the mud, English men-at-arms advance on foot', draw(lt, d, t) {
      agincourtMap();
      for (const [fx, fy, rot] of [[450, 1010, 1.35], [560, 1060, -1.4], [640, 1000, 1.3]]) {
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
        K.figure({ x: 0, y: 0, h: 220, role: 'guard', dir: 1, arm: 10 });
        ctx.restore();
      }
      const adv = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const ex = 420 + i * 120;
        K.figure({ x: ex, y: 1280 - adv * 120, h: 200, role: 'guard', dir: -1, walk: t * 8 });
      }
      if (lt > sw) K.slip('COULD NOT STAND', 540, 1490, eob(seg(lt, sw, sw + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sw, 'thud'); }

  // 10 · Thousands of Frenchmen fell, and the flower of their nobility with them.
  { const st = cut_(9), th2 = Wd('thousands', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'fallen banners and crowns lie across the muddy field', draw(lt, d, t) {
      agincourtMap();
      fallenBanner(420, 950, P.crimson, 0.15);
      fallenBanner(620, 1050, P.royal, -0.2);
      fallenBanner(540, 1150, P.gold, 0.3);
      for (const [cx, cy] of [[480, 900], [580, 980], [520, 1100]]) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.3);
        cut(P_poly([[-26, 10], [-26, -10], [-13, 2], [0, -14], [13, 2], [26, -10], [26, 10]]), P.gold, { shadow: 0.5, edge: 3 });
        ctx.restore();
      }
      if (lt > th2) K.slip('THOUSANDS FELL', 540, 1490, eob(seg(lt, th2, th2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th2, 'thud'); }

  // 11 · English losses were small — only hundreds.
  { const st = cut_(10), hu = Wd('hundreds', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1150], zoom: 0.13, note: 'the small English line still stands at the south end, the northern field empty', draw(lt, d, t) {
      agincourtMap({ fieldLabel: false });
      fallenBanner(600, 900, P.crimson, 0.4);
      for (const ex of [420, 480, 540, 600, 660]) K.figure({ x: ex, y: 1280, h: 180, role: 'guard', dir: -1 });
      if (lt > hu) K.slip('ONLY HUNDREDS', 540, 1490, eob(seg(lt, hu, hu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'pop'); }

  // 12 · So remember, the ground you stand on can win the battle.
  { const st = cut_(11), gr = Wd('ground', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, a crimson banner settles over the field, the mud still glistens', draw(lt, d, t) {
      agincourtMap();
      const bs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = bs;
      line([[540, 1150], [540, 900]], P.ink, 6);
      ctx.save(); ctx.translate(540, 910); ctx.scale(1 + 0.08 * Math.sin(t * 3), 1);
      cut(P_poly([[0, 0], [110, -28], [0, -56]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      ctx.restore();
      K.seal(880, 400, lt > gr ? eob(seg(lt, gr, gr + 0.3)) * 1.1 : 0, 'A');
      if (lt > gr) K.slip('THE GROUND WINS', 540, 1490, eob(seg(lt, gr, gr + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
