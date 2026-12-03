// THE EMPTY CITY: ONE SONG TURNED AWAY AN ARMY — ZHUGE LIANG, 228. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of Xicheng in 228: the walled city sits in the middle of a plain, a road
// runs north to the Wei army, and hills rise in the north. The story is told
// as the celebrated tale from Romance of the Three Kingdoms — not as
// documented history.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The land rect is (70,470,940,960): x 70-1010, y 470-1430. Xicheng stands
// at (540, 1000) with square walls and a gate tower on its north wall. The
// road runs north from the gate to the Wei approach at (540, 500), forested
// hills rise in the north corners, and a grain road runs south.
const ROAD = [[540, 500], [540, 700], [540, 870]];
const GRAIN_ROAD = [[540, 1130], [540, 1300], [460, 1420]];
const WEI_ROUTE = [[540, 500], [540, 650], [540, 800]];
const RETREAT_ROUTE = [[540, 800], [540, 650], [540, 500]];
const HILLS_NW = [[80, 490], [330, 490], [300, 620], [120, 620]];
const HILLS_NE = [[760, 490], [1000, 490], [980, 620], [790, 620]];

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

function cart(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-60, -20, 120, 40, 8), '#6B4A2E', { shadow: 0.5, edge: 3 });
  cut(P_rr(-50, -55, 100, 35, 8), P.gold, { shadow: 0.4, edge: 3 });
  circle(-35, 28, 16, P.ink);
  circle(35, 28, 16, P.ink);
  ctx.restore();
}

function musicNote(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 12, P.ink);
  line([[10, 0], [10, -48]], P.ink, 5);
  cut(P_poly([[10, -48], [34, -38], [34, -28], [10, -36]]), P.ink, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

function zither(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-70, -16, 140, 32, 12), '#6B4A2E', { shadow: 0.5, edge: 3 });
  for (let i = -2; i <= 2; i++) line([[-64, i * 5], [64, i * 5]], P.edge, 2);
  ctx.restore();
}

// Xicheng: square walls with corner towers and a gate tower on the north
// wall. gateOpen=true opens a gap in the north wall and swings the doors out.
function xichengWalls(x, y, gateOpen = false) {
  ctx.save(); ctx.translate(x, y);
  cut(P_rr(-130, -130, 260, 260, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 5;
  line([[-130, -130], [130, -130]]);
  line([[-130, -130], [-130, 130]]);
  line([[-130, 130], [130, 130]]);
  line([[130, -130], [130, 130]]);
  if (gateOpen) {
    ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = P.parch; ctx.fillRect(-32, -138, 64, 14); ctx.restore();
    ctx.save(); ctx.translate(-32, -130); ctx.rotate(-0.7);
    cut(P_rr(-6, -40, 12, 40, 3), '#6B4A2E', { shadow: 0.4, edge: 2 });
    ctx.restore();
    ctx.save(); ctx.translate(32, -130); ctx.rotate(0.7);
    cut(P_rr(-6, -40, 12, 40, 3), '#6B4A2E', { shadow: 0.4, edge: 2 });
    ctx.restore();
  } else {
    line([[-32, -130], [32, -130]]);
    cut(P_rr(-32, -130, 64, 14, 3), '#6B4A2E', { shadow: 0.4, edge: 2 });
  }
  for (const [tx, ty] of [[-130, -130], [130, -130], [-130, 130], [130, 130]]) cut(P_circ(tx, ty, 18), P.stoneDark, { shadow: 0.5, edge: 3 });
  // gate tower rising from the north wall
  cut(P_rr(-45, -185, 90, 60, 5), P.stone, { shadow: 0.6, edge: 4 });
  cut(P_poly([[-55, -185], [0, -225], [55, -185]]), P.crimson, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// Sima Yi on horseback: horse first, then a robed figure seated on the
// saddle, a gold turban drawn over the crown.
function mountedSima(x, y, dir = 1) {
  horse(x, y, 1.0, dir);
  K.figure({ x, y: y - 25, h: 200, role: 'king', dir });
  cut(P_circ(x, y - 200, 34), P.gold, { shadow: 0.5, edge: 4 });
  circle(x, y - 208, 6, P.crimson);
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// gateOpen opens the city gates; army=false hides the Wei host in the north.
function xichengMap(o = {}) {
  const { gateOpen = false, army = false } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(HILLS_NW), P.forest, { shadow: 0.5, edge: 5 });
  cut(P_poly(HILLS_NE), P.forest, { shadow: 0.5, edge: 5 });
  K.label('HILLS', 200, 545, 18);
  line(ROAD, P.sepia, 26);
  line(GRAIN_ROAD, P.sepia, 22);
  K.label('THE ROAD NORTH', 640, 620, 18);
  xichengWalls(540, 1000, gateOpen);
  K.label('XICHENG', 540, 1180, 22);
  if (army) {
    for (let i = 0; i < 6; i++) {
      K.figure({ x: 380 + i * 64, y: 560 + (i % 2) * 40, h: 130, role: 'guard', dir: 1 });
    }
    K.label('THE ARMY OF WEI', 540, 500, 18);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · One city. Almost no soldiers. An army on the march.
  { const st = Wd('city', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Xicheng, the walled city on a plain, the road north empty', draw(lt, d, t) {
      xichengMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(540, 1000, 13, P.gold);
      ctx.restore();
      if (lt > st) K.slip('ONE CITY', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In two twenty-eight, Zhuge Liang faced the army of Wei.
  { const st = cut_(1), ar = Wd('army', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.12, note: 'Zhuge Liang stands before the walls as the Wei host gathers in the north, 228 ribbon', draw(lt, d, t) {
      xichengMap({ army: true });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 900, h: 260, role: 'scholar', dir: 1 });
      ctx.restore();
      K.ribbon('228', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ar) K.slip('ZHUGE LIANG', 540, 1490, eob(seg(lt, ar, ar + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'pop'); }

  // 3 · His troops were gone, sent to move grain.
  { const st = cut_(2), tr = Wd('troops', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1150], zoom: 0.12, note: 'grain carts roll away down the southern road, the city empties', draw(lt, d, t) {
      xichengMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [cx, cy] = pathPt(GRAIN_ROAD, p);
      cart(cx, cy, 0.9, 1);
      const pp = clamp(p - 0.3);
      if (pp > 0) { const [tx, ty] = pathPt(GRAIN_ROAD, pp); cart(tx, ty, 0.8, 1); }
      K.figure({ x: 620, y: 1250, h: 160, role: 'worker', dir: 1, walk: t * 8 });
      if (lt > tr) K.slip('SENT TO MOVE GRAIN', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + tr, 'pop'); }

  // 4 · Then scouts cried: Sima Yi was coming with a hundred fifty thousand men.
  { const st = cut_(3), fi = Wd('fifty', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.12, note: 'Sima Yi on horseback leads a great host down the road toward the city', draw(lt, d, t) {
      xichengMap({ army: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(WEI_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      const [mx, my] = pathPt(WEI_ROUTE, clamp(p - 0.06));
      mountedSima(mx, my + 20, 1);
      if (lt > fi) K.slip('A HUNDRED FIFTY THOUSAND', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fi, 'pop'); }

  // 5 · Running meant death. Fighting meant death.
  { const st = cut_(4), ru = Wd('running', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.11, note: 'two dashed roads split from the city — one to the open field, one to the walls — both crossed out', draw(lt, d, t) {
      xichengMap();
      ctx.save(); ctx.globalAlpha = 0.7;
      K.dashedRoute([[540, 1000], [350, 1150], [220, 1300]], 0.9);
      K.dashedRoute([[540, 1000], [730, 1150], [860, 1300]], 0.9);
      ctx.restore();
      const xs = eob(seg(lt, 0.15, 0.45));
      for (const [xx, yy] of [[300, 1220], [780, 1220]]) {
        ctx.save(); ctx.translate(xx, yy); ctx.scale(xs, xs);
        line([[-40, -40], [40, 40]], P.crimson, 10);
        line([[40, -40], [-40, 40]], P.crimson, 10);
        ctx.restore();
      }
      if (lt > ru) K.slip('DEATH EITHER WAY', 540, 1490, eob(seg(lt, ru, ru + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ru, 'pop'); }

  // 6 · So Zhuge Liang did the last thing anyone expected.
  { const st = cut_(5), zh = Wd('zhuge', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.13, note: 'Zhuge Liang in his crane-feather cloak stands calm at the gate, two page boys beside him', draw(lt, d, t) {
      xichengMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 980, h: 300, role: 'scholar', dir: 1 });
      // white crane-feather cloak over the shoulders
      cut(P_poly([[500, 800], [580, 800], [600, 900], [480, 900]]), P.edge, { shadow: 0.4, edge: 3 });
      ctx.restore();
      K.figure({ x: 420, y: 1010, h: 150, role: 'worker', dir: 1 });
      K.figure({ x: 660, y: 1010, h: 150, role: 'worker', dir: -1 });
      if (lt > zh) K.slip('THE UNEXPECTED', 540, 1490, eob(seg(lt, zh, zh + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + zh, 'pop'); }

  // 7 · He opened every gate, lowered the banners, silenced the drums.
  { const st = cut_(6), ga = Wd('gate', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.13, note: 'the gates swing open, sweepers brush the road, the banners hang lowered', draw(lt, d, t) {
      xichengMap({ gateOpen: true });
      const op = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = op;
      K.figure({ x: 470, y: 900, h: 160, role: 'worker', dir: 1, walk: t * 4 });
      K.figure({ x: 610, y: 900, h: 160, role: 'worker', dir: -1, walk: t * 4 + 1 });
      // furled banners drooping from the gate tower
      line([[500, 790], [500, 830]], P.ink, 4);
      cut(P_poly([[500, 830], [540, 838], [500, 846]]), P.gold, { shadow: 0.4, edge: 2 });
      line([[580, 790], [580, 830]], P.ink, 4);
      cut(P_poly([[580, 830], [540, 838], [580, 846]]), P.gold, { shadow: 0.4, edge: 2 });
      ctx.restore();
      if (lt > ga) K.slip('EVERY GATE OPEN', 540, 1490, eob(seg(lt, ga, ga + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ga, 'pop'); }

  // 8 · Then he climbed the wall, sat down, and played his zither.
  { const st = cut_(7), wa = Wd('wall', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 850], zoom: 0.14, note: 'Zhuge Liang sits on the gate tower playing the zither, music notes drift up', draw(lt, d, t) {
      xichengMap({ gateOpen: true });
      K.figure({ x: 540, y: 800, h: 220, role: 'scholar', dir: 1, arm: 30 });
      zither(540, 830, 0.9);
      for (let i = 0; i < 3; i++) {
        const ny = 760 - ((t * 40 + i * 55) % 110);
        const nx = 600 + Math.sin(t * 2 + i * 2.1) * 25;
        ctx.save(); ctx.globalAlpha = 0.9; musicNote(nx, ny, 0.8); ctx.restore();
      }
      if (lt > wa) K.slip('HE PLAYED MUSIC', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 9 · As the tale is told, Sima Yi listened, and heard no fear.
  { const st = cut_(8), ta = Wd('tale', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 750], zoom: 0.13, note: 'Sima Yi rides close and listens, music notes floating between him and the wall', draw(lt, d, t) {
      xichengMap({ gateOpen: true });
      mountedSima(540, 640, 1);
      K.figure({ x: 540, y: 800, h: 180, role: 'scholar', dir: 1, arm: 20 });
      for (let i = 0; i < 3; i++) {
        const nx = 540 + Math.sin(t * 2 + i * 2.1) * 40;
        const ny = 700 - i * 30 + Math.sin(t * 3 + i) * 8;
        ctx.save(); ctx.globalAlpha = 0.9; musicNote(nx, ny, 0.7); ctx.restore();
      }
      if (lt > ta) K.slip('NO FEAR IN THE MUSIC', 540, 1490, eob(seg(lt, ta, ta + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ta, 'pop'); }

  // 10 · A careful man never gambles. This must be a trap.
  { const st = cut_(9), gm = Wd('gambles', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'behind the walls, hidden soldiers peek out — the ambush Sima Yi imagines', draw(lt, d, t) {
      xichengMap({ gateOpen: true });
      const pk = eob(seg(lt, 0.1, 0.5));
      for (let i = 0; i < 3; i++) {
        const px = 460 + i * 80;
        ctx.save(); ctx.globalAlpha = pk;
        K.figure({ x: px, y: 930, h: 170, role: 'guard', dir: 1 });
        ctx.restore();
      }
      K.label('?', 700, 900, 60, P.crimson);
      K.label('?', 380, 880, 48, P.crimson);
      if (lt > gm) K.slip('MUST BE A TRAP', 540, 1490, eob(seg(lt, gm, gm + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + gm, 'pop'); }

  // 11 · So the great army turned and marched away.
  { const st = cut_(10), am = Wd('army', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 750], zoom: 0.12, note: 'the Wei host turns around and marches back up the road north', draw(lt, d, t) {
      xichengMap({ gateOpen: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(RETREAT_ROUTE, p);
      if (p > 0.05) headAt(head, P.royal, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(RETREAT_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 170, role: 'guard', dir: -1, walk: t * 8 }); }
      }
      const [mx, my] = pathPt(RETREAT_ROUTE, clamp(p - 0.06));
      mountedSima(mx, my + 20, -1);
      if (lt > am) K.slip('THE ARMY TURNED', 540, 1490, eob(seg(lt, am, am + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + am, 'pop'); }

  // 12 · So remember, the bravest move can be standing still.
  { const st = cut_(11), sn = Wd('standing', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the gates stand open and the city is safe, music notes drift', draw(lt, d, t) {
      xichengMap({ gateOpen: true });
      K.figure({ x: 540, y: 800, h: 180, role: 'scholar', dir: 1, arm: 20 });
      const ny = 700 + Math.sin(t * 2) * 12;
      musicNote(620, ny, 0.8);
      K.seal(880, 400, lt > sn ? eob(seg(lt, sn, sn + 0.3)) * 1.1 : 0, 'Z');
      if (lt > sn) K.slip('STANDING STILL', 540, 1490, eob(seg(lt, sn, sn + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sn, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
