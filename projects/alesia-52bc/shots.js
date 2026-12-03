// CAESAR BUILT TWO WALLS AT ONCE — ONE TO CAGE AN ARMY, ONE TO STOP ITS RESCUE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Alesia in 52 BC: a hill fort on Mont Auxois, ringed by two rivers, with
// Vercingetorix and his army inside. Caesar answers with two rings of
// fortification — an inner wall to cage the city, an outer wall to face the
// relief army — and between the rings the Romans wait, trapped between two
// enemies, until the relief breaks and Vercingetorix surrenders.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map area is (70,470,940,960): x 70-1010, y 470-1430. Alesia sits on its
// hill at the centre (540,950). Two rivers run down either side of the hill.
// The inner wall is a gold ring of radius 190 around the hill; the outer wall
// a gold ring of radius 330. Roman camps sit between the rings. The relief
// army masses outside the outer wall, to the north and east.
const HILL = [[440, 800], [640, 800], [680, 950], [640, 1100], [440, 1100], [400, 950]];
const RIVER_W = [[150, 470], [260, 470], [300, 800], [260, 1100], [300, 1430], [180, 1430]];
const RIVER_E = [[820, 470], [920, 470], [880, 800], [920, 1100], [860, 1430], [760, 1430]];
const RELIEF_ROUTE = [[900, 500], [820, 700], [800, 880]];
const RIDER_ROUTE = [[540, 800], [540, 650], [540, 500]];
const SALLY_ROUTE = [[540, 800], [540, 700], [540, 620]];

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

// A gold ring (wall) of radius r around the hill; p 0..1 draws it progressively.
function wallRing(r, p, colour = P.gold) {
  ctx.save(); ctx.strokeStyle = colour; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(540, 950, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p)); ctx.stroke();
  ctx.restore();
  // watchtowers around the ring
  const n = Math.max(0, Math.floor(clamp(p) * 8));
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / 8) * TAU;
    cut(P_rr(540 + Math.cos(a) * r - 12, 950 + Math.sin(a) * r - 12, 24, 24, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
  }
}

// A small Roman tent between the walls.
function tent(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-50, 0], [0, -70], [50, 0]]), P.sepia, { shadow: 0.5, edge: 3 });
  line([[0, -70], [0, -95]], P.ink, 4);
  cut(P_poly([[0, -95], [22, -88], [0, -80]]), P.crimson, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// Alesia: square walls, four corner towers, a gold roof. Banner drawn separately.
function alesiaWalls(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-55, -55, 110, 110, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-55, -55, 110, 110);
  for (const [tx, ty] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) cut(P_circ(tx, ty, 16), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(() => { ctx.beginPath(); ctx.arc(0, 5, 26, Math.PI, TAU); ctx.closePath(); }, P.gold, { shadow: 0.5, edge: 3 });
  cut(P_rr(-26, 5, 52, 40, 4), P.stone, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// inner 0..1 draws the inner wall ring, outer 0..1 the outer wall ring.
function alesiaMap(o = {}) {
  const { inner = 0, outer = 0, hillLabel = true } = o;
  K.parchment(4);
  cut(P_poly([[70, 470], [1010, 470], [1010, 1430], [70, 1430]]), P.land, { shadow: 0, edge: 0 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(RIVER_W), P.sea, { shadow: 0.5, edge: 4 });
  cut(P_poly(RIVER_E), P.sea, { shadow: 0.5, edge: 4 });
  K.label('RIVER', 225, 700, 18);
  K.label('RIVER', 850, 700, 18);
  cut(P_poly(HILL), P.stone, { shadow: 0.7, edge: 5 });
  alesiaWalls(540, 950, 1);
  if (hillLabel) K.label('ALESIA', 540, 1060, 24);
  if (inner > 0) wallRing(190, inner);
  if (outer > 0) wallRing(330, outer);
  if (inner > 0.5 && outer > 0.5) {
    tent(300, 800, 0.7); tent(780, 1150, 0.7); tent(760, 700, 0.65);
    K.label('ROMAN CAMPS', 300, 860, 16);
  }
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In fifty-two BC, Gaul rose against Rome.
  { const st = Wd('rose', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Gaul, Alesia on its hill between two rivers, 52 BC ribbon', draw(lt, d, t) {
      alesiaMap();
      K.ribbon('52 BC', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('GAUL ROSE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Vercingetorix united the tribes and defied Caesar.
  { const st = cut_(1), ve = Wd('vercingetorix', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.13, note: 'Vercingetorix in a gold torc stands on the hill, Gallic warriors gather around him', draw(lt, d, t) {
      alesiaMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 990, h: 300, role: 'king', dir: 1 });
      // gold torc around the neck (head centre ~y 737)
      ctx.save(); ctx.strokeStyle = P.gold; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(540, 800, 34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.restore();
      ctx.restore();
      for (const fx of [430, 650]) {
        K.figure({ x: fx, y: 1010, h: 200, role: 'guard', dir: 1 });
      }
      if (lt > ve) K.slip('VERCINGETORIX', 540, 1490, eob(seg(lt, ve, ve + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ve, 'pop'); }

  // 3 · Beaten in the open field, he fell back to Alesia.
  { const st = cut_(2), al = Wd('alesia', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.12, note: 'Gallic warriors retreat along a crimson route into the hill fort', draw(lt, d, t) {
      alesiaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute([[540, 1420], [540, 1200], [540, 1060]], p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt([[540, 1420], [540, 1200], [540, 1060]], pp); K.figure({ x: sx - 50, y: sy, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > al) K.slip('FELL BACK TO ALESIA', 540, 1490, eob(seg(lt, al, al + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + al, 'pop'); }

  // 4 · Alesia stood on a hill, ringed by two rivers.
  { const st = cut_(3), ri = Wd('rivers', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.15, note: 'close-up of the hill fort, the two rivers gleaming on either side', draw(lt, d, t) {
      alesiaMap();
      ctx.save(); ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 2);
      cut(P_poly(RIVER_W), P.seaDark, { shadow: 0, edge: 0 });
      cut(P_poly(RIVER_E), P.seaDark, { shadow: 0, edge: 0 });
      ctx.restore();
      K.figure({ x: 480, y: 1010, h: 200, role: 'guard', dir: 1 });
      K.figure({ x: 600, y: 1010, h: 200, role: 'guard', dir: -1 });
      if (lt > ri) K.slip('RINGED BY RIVERS', 540, 1490, eob(seg(lt, ri, ri + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ri, 'pop'); }

  // 5 · Caesar could not storm it, so he built a wall.
  { const st = cut_(4), wa = Wd('wall', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.12, note: 'Caesar in a crimson cloak surveys the hill, the first gold ring begins to rise', draw(lt, d, t) {
      alesiaMap({ inner: eio(clamp(lt / (d * 0.9))) * 0.4 });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 800, y: 1250, h: 280, role: 'king', dir: -1, arm: 45 });
      // crimson cloak
      cut(P_poly([[770, 1060], [830, 1060], [855, 1250], [745, 1250]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > wa) K.slip('HE BUILT A WALL', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 6 · Eighteen kilometres of wall to cage the city in.
  { const st = cut_(5), ki = Wd('kilometres', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.11, note: 'the inner gold ring closes around the hill, watchtowers pop up along it', draw(lt, d, t) {
      alesiaMap({ inner: eio(clamp(lt / (d * 0.9))) });
      for (const fx of [430, 650]) K.figure({ x: fx, y: 1010, h: 180, role: 'guard', dir: 1 });
      if (lt > ki) K.slip('EIGHTEEN KILOMETRES', 540, 1490, eob(seg(lt, ki, ki + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ki, 'pop'); }

  // 7 · Then a second wall, twenty-one kilometres, facing out.
  { const st = cut_(6), se = Wd('second', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.1, note: 'a second, wider gold ring closes around the first, facing the open country', draw(lt, d, t) {
      alesiaMap({ inner: 1, outer: eio(clamp(lt / (d * 0.9))) });
      if (lt > se) K.slip('A SECOND WALL', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 8 · One wall held the Gauls in, one kept rescue out.
  { const st = cut_(7), re = Wd('rescue', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.11, note: 'both rings stand complete, arrows from inside and outside both stop at the walls', draw(lt, d, t) {
      alesiaMap({ inner: 1, outer: 1 });
      const p = eio(clamp(lt / (d * 0.8)));
      const h1 = K.dashedRoute(SALLY_ROUTE, p);
      if (p > 0.05) headAt(h1, P.crimson, 0.9);
      const h2 = K.dashedRoute(RELIEF_ROUTE, p);
      if (p > 0.05) headAt(h2, P.crimson, 0.9);
      K.figure({ x: 540, y: 990, h: 220, role: 'king', dir: 1 });
      if (lt > re) K.slip('ONE WALL IN, ONE OUT', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + re, 'pop'); }

  // 9 · Vercingetorix sent riders out to summon a relief army.
  { const st = cut_(8), ri = Wd('riders', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.13, note: 'riders slip out through the unfinished wall at night and gallop north', draw(lt, d, t) {
      alesiaMap({ inner: 1, outer: 0.85 });
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.2);
        if (pp > 0) { const [sx, sy] = pathPt(RIDER_ROUTE, pp); K.figure({ x: sx, y: sy + 20, h: 160, role: 'guard', dir: 1, walk: t * 10 }); }
      }
      if (lt > ri) K.slip('SENT RIDERS OUT', 540, 1490, eob(seg(lt, ri, ri + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + ri, 'pop'); }

  // 10 · A quarter of a million Gauls came to break the siege.
  { const st = cut_(9), mi = Wd('million', 9) - st;
    add({ id: 'S10', at: st, cam: [800, 700], zoom: 0.12, note: 'a great host of Gallic warriors masses outside the outer wall, banners high', draw(lt, d, t) {
      alesiaMap({ inner: 1, outer: 1 });
      for (let i = 0; i < 6; i++) {
        const fx = 780 + (i % 3) * 70;
        const fy = 560 + Math.floor(i / 3) * 110;
        const sc = eob(seg(lt, 0.05 + i * 0.08, 0.3 + i * 0.08));
        ctx.save(); ctx.globalAlpha = sc;
        K.figure({ x: fx, y: fy, h: 170, role: 'guard', dir: -1 });
        ctx.restore();
      }
      if (lt > mi) K.slip('A QUARTER MILLION', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 11 · Caught between two walls, the relief army broke.
  { const st = cut_(10), br = Wd('broke', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'the relief attacks from outside, the garrison sallies from inside, and both are driven back', draw(lt, d, t) {
      alesiaMap({ inner: 1, outer: 1 });
      const p = eio(clamp(lt / (d * 0.8)));
      const h1 = K.dashedRoute(RELIEF_ROUTE, p);
      if (p > 0.05) headAt(h1, P.crimson, 1);
      const h2 = K.dashedRoute(SALLY_ROUTE, p);
      if (p > 0.05) headAt(h2, P.crimson, 1);
      // Caesar rides to the weak point
      const [cx, cy] = pathPt([[300, 1200], [600, 1000], [800, 800]], p);
      K.figure({ x: cx, y: cy, h: 240, role: 'king', dir: 1, walk: t * 8 });
      // the relief scatters
      for (let i = 0; i < 3; i++) {
        const pp = clamp(1 - p + i * 0.1);
        const [sx, sy] = pathPt([[850, 650], [950, 550], [990, 500]], pp);
        K.figure({ x: sx, y: sy, h: 150, role: 'guard', dir: 1, walk: t * 8 });
      }
      if (lt > br) K.slip('THE ARMY BROKE', 540, 1490, eob(seg(lt, br, br + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + br, 'thud'); }

  // 12 · Vercingetorix surrendered, and Gaul fell to Rome.
  { const st = cut_(11), ve = Wd('vercingetorix', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.1, note: 'map pulls back, Vercingetorix lays down his arms before Caesar, a Roman seal settles', draw(lt, d, t) {
      alesiaMap({ inner: 1, outer: 1 });
      const kneel = eio(seg(lt, 0.2, 0.7));
      ctx.save(); ctx.translate(540, 1010); ctx.scale(1, 1 - kneel * 0.25);
      K.figure({ x: 0, y: 0, h: 240, role: 'king', dir: 1, arm: 20 });
      ctx.restore();
      // his sword, laid down
      ctx.save(); ctx.translate(620, 1040); ctx.rotate(0.4 + kneel * 0.5);
      line([[0, 0], [0, -90]], P.ink, 6);
      ctx.restore();
      K.seal(880, 400, lt > ve ? eob(seg(lt, ve, ve + 0.3)) * 1.1 : 0, 'R');
      if (lt > ve) K.slip('GAUL FELL TO ROME', 540, 1490, eob(seg(lt, ve, ve + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ve, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
