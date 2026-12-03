// A DRIVER TOOK ONE WRONG TURN. IT STARTED A WAR THAT KILLED MILLIONS. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Sarajevo on 28 June 1914: the Miljacka river, the Appel Quay running beside
// it, the Town Hall at one end, the hospital at the other, and Franz Joseph
// Street turning right at the corner where the car stopped.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_circ, P_poly } = K;

// ── geography (one shared map, so every shot lines up) ──
// The Miljacka river is the band y 600-720. The Appel Quay runs along its
// south bank at y≈870, from the Town Hall (left) to the hospital (right).
// Franz Joseph Street turns right off the quay at x≈700 and runs down to
// y≈1250. The Latin Bridge crosses the river at x≈700.
const RIVER = [70, 600, 940, 120];
const QUAY = [[150, 870], [1000, 870]];
const HOSPITAL_ROUTE = [[150, 870], [1000, 870]];
const WRONG_TURN = [[150, 870], [700, 870], [700, 1240]];
const CORNER = [700, 870];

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

// The open touring car of the archduke, drawn from above at an angle.
function motorCar(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-95, -38, 190, 76, 18), P.ink, { shadow: 0.6, edge: 4 });
  cut(P_rr(-60, -26, 120, 52, 12), P.wine, { shadow: 0.4, edge: 3 });
  circle(-62, 44, 18, P.ink);
  circle(62, 44, 18, P.ink);
  circle(-62, -44, 18, P.ink);
  circle(62, -44, 18, P.ink);
  ctx.restore();
}

// A small paper bomb with a sparking fuse.
function bomb(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 24), P.ink, { shadow: 0.5, edge: 3 });
  line([[16, -16], [34, -34]], P.ink, 5);
  ctx.save(); ctx.globalAlpha = 0.9; circle(38, -38, 8, P.gold); ctx.restore();
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function sarajevoMap(o = {}) {
  const { hallLabel = true, hospLabel = true } = o;
  K.parchment(9);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // the Miljacka river
  ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = P.sea; ctx.fillRect(RIVER[0], RIVER[1], RIVER[2], RIVER[3]); ctx.restore();
  K.label('MILJACKA RIVER', 330, 660, 20);
  // the Latin Bridge
  cut(P_rr(660, 600, 80, 120, 4), P.stone, { shadow: 0.6, edge: 4 });
  K.label('LATIN BRIDGE', 700, 545, 16);
  // the Appel Quay and Franz Joseph Street
  line(QUAY, P.parchDark, 34);
  line(QUAY, P.ink, 3);
  line([[700, 870], [700, 1250]], P.parchDark, 30);
  line([[700, 870], [700, 1250]], P.ink, 3);
  K.label('APPEL QUAY', 420, 925, 20);
  K.label('FRANZ JOSEPH ST', 830, 1080, 18);
  // the Town Hall (left) and the hospital (right)
  cut(P_rr(120, 960, 130, 100, 6), P.stone, { shadow: 0.6, edge: 4 });
  cut(P_poly([[120, 960], [185, 900], [250, 960]]), P.stoneDark, { shadow: 0.5, edge: 3 });
  if (hallLabel) K.label('TOWN HALL', 185, 1110, 18);
  cut(P_rr(880, 800, 110, 140, 6), P.edge, { shadow: 0.6, edge: 4 });
  cut(P_rr(925, 830, 20, 20, 3), P.crimson, { shadow: 0.4, edge: 2 });
  cut(P_rr(925, 890, 20, 20, 3), P.crimson, { shadow: 0.4, edge: 2 });
  if (hospLabel) K.label('HOSPITAL', 935, 990, 18);
  K.label('SARAJEVO', 540, 1400, 26);
  K.compass(920, 500, 0.4);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Sarajevo, June nineteen fourteen. An archduke came to visit.
  { const st = Wd('archduke', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Sarajevo, the river, the quay, the town hall', draw(lt, d, t) {
      sarajevoMap();
      K.ribbon('28 JUNE 1914', 540, 340, eob(seg(lt, 0.1, 0.45)), 80);
      if (lt > st) K.slip('SARAJEVO, 1914', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Seven assassins waited along his route, guns and bombs ready.
  { const st = cut_(1), as = Wd('assassins', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.12, note: 'seven dark figures wait spaced along the Appel Quay', draw(lt, d, t) {
      sarajevoMap();
      const spots = [[200, 960], [320, 960], [440, 960], [560, 960], [660, 960], [780, 960], [900, 960]];
      spots.forEach(([sx, sy], i) => {
        const sc = eob(seg(lt, 0.05 + i * 0.08, 0.25 + i * 0.08));
        if (sc > 0) { ctx.save(); ctx.globalAlpha = sc; K.figure({ x: sx, y: sy, h: 170, role: 'guard', dir: 1 }); ctx.restore(); }
      });
      if (lt > as) K.slip('SEVEN ASSASSINS', 540, 1490, eob(seg(lt, as, as + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + as, 'pop'); }

  // 3 · The first threw a bomb. It bounced off and wounded others.
  { const st = cut_(2), bo = Wd('bomb', 2) - st;
    add({ id: 'S03', at: st, cam: [420, 900], zoom: 0.14, note: 'a bomb arcs from an assassin toward the car and bursts behind it', draw(lt, d, t) {
      sarajevoMap();
      motorCar(430, 870, 0.8);
      K.figure({ x: 300, y: 960, h: 200, role: 'guard', dir: 1, arm: 70 });
      // the bomb arcs from the thrower to behind the car
      const bp = eio(clamp(lt / (d * 0.5)));
      const bx = lerp(320, 560, bp);
      const by = 930 - Math.sin(bp * Math.PI) * 130;
      bomb(bx, by, 1);
      if (bp >= 1) {
        const es = eob(seg(lt, d * 0.5, d * 0.5 + 0.3));
        ctx.save(); ctx.globalAlpha = es;
        cut(P_circ(560, 900, 50), P.gold, { shadow: 0.5, edge: 4 });
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6;
          line([[560, 900], [560 + Math.cos(a) * 80, 900 + Math.sin(a) * 80]], P.crimson, 5);
        }
        ctx.restore();
      }
      if (lt > bo) K.slip('THE BOMB MISSED', 540, 1490, eob(seg(lt, bo, bo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + bo, 'boing', { gain: 0.5 }); }

  // 4 · The archduke survived, but he refused to leave the city.
  { const st = cut_(3), re = Wd('refused', 3) - st;
    add({ id: 'S04', at: st, cam: [300, 1000], zoom: 0.13, note: 'the crowned archduke stands by the town hall, refusing to leave', draw(lt, d, t) {
      sarajevoMap();
      motorCar(300, 870, 0.8);
      K.figure({ x: 300, y: 1080, h: 300, role: 'king', dir: 1, arm: 45 });
      if (lt > re) K.slip('HE REFUSED TO LEAVE', 540, 1490, eob(seg(lt, re, re + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 5 · He chose to visit the wounded in hospital instead.
  { const st = cut_(4), wo = Wd('wounded', 4) - st;
    add({ id: 'S05', at: st, cam: [850, 900], zoom: 0.13, note: 'the hospital at the far end of the quay, a wounded man inside', draw(lt, d, t) {
      sarajevoMap();
      const p = eio(clamp(lt / (d * 0.8)));
      const head = K.dashedRoute(HOSPITAL_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      K.figure({ x: 880, y: 1010, h: 190, role: 'worker', dir: -1, arm: 10 });
      if (lt > wo) K.slip('VISIT THE WOUNDED', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + wo, 'pop'); }

  // 6 · But nobody told his driver the route had changed.
  { const st = cut_(5), dr = Wd('driver', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.12, note: 'the planned route runs straight along the quay, but the driver is not told', draw(lt, d, t) {
      sarajevoMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(HOSPITAL_ROUTE, p);
      if (p > 0.05) headAt(head, P.gold, 1.1);
      // the driver, shrugging, beside the car at the town hall
      motorCar(200, 870, 0.8);
      K.figure({ x: 320, y: 1000, h: 220, role: 'merchant', dir: 1, arm: 60 });
      if (lt > dr) K.slip('NOBODY TOLD THE DRIVER', 540, 1490, eob(seg(lt, dr, dr + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + dr, 'pop'); }

  // 7 · The driver turned right, down Franz Joseph Street.
  { const st = cut_(6), fr = Wd('franz', 6) - st;
    add({ id: 'S07', at: st, cam: [700, 1000], zoom: 0.14, note: 'the car turns right off the quay down Franz Joseph Street', draw(lt, d, t) {
      sarajevoMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [cx, cy] = pathPt(WRONG_TURN, p);
      const head = K.dashedRoute(WRONG_TURN, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      motorCar(cx, cy, 0.8, p > 0.55 ? Math.PI / 2 : 0);
      if (lt > fr) K.slip('THE WRONG TURN', 540, 1490, eob(seg(lt, fr, fr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fr, 'pop'); }

  // 8 · The car stopped to turn back, right in front of Gavrilo Princip.
  { const st = cut_(7), pr = Wd('princip', 7) - st;
    add({ id: 'S08', at: st, cam: [700, 950], zoom: 0.15, note: 'the car stalls at the corner, Princip steps out of the crowd', draw(lt, d, t) {
      sarajevoMap();
      // the car judders to a stop
      const jx = Math.sin(t * 30) * 3 * (lt < 0.4 ? 1 : 0);
      ctx.save(); ctx.translate(jx, 0);
      motorCar(700, 920, 0.9, Math.PI / 2);
      ctx.restore();
      const ps = eob(seg(lt, 0.2, 0.55));
      ctx.save(); ctx.globalAlpha = ps;
      K.figure({ x: 800, y: 1010, h: 280, role: 'guard', dir: -1, arm: 75 });
      ctx.restore();
      if (lt > pr) K.slip('RIGHT IN FRONT OF PRINCIP', 540, 1490, eob(seg(lt, pr, pr + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'thud'); }

  // 9 · Princip fired twice. The archduke and his wife were dead.
  { const st = cut_(8), tw = Wd('twice', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 950], zoom: 0.14, note: 'two crimson flashes at the corner, the car falls still', draw(lt, d, t) {
      sarajevoMap();
      motorCar(700, 920, 0.9, Math.PI / 2);
      K.figure({ x: 800, y: 1010, h: 280, role: 'guard', dir: -1, arm: 75 });
      for (let i = 0; i < 2; i++) {
        const fs = eob(seg(lt, 0.1 + i * 0.25, 0.25 + i * 0.25));
        if (fs > 0) {
          ctx.save(); ctx.globalAlpha = fs;
          cut(P_circ(745, 950 - i * 30, 30), P.crimson, { shadow: 0.5, edge: 4 });
          ctx.restore();
        }
      }
      // the royal couple slump in the car
      const sl = eob(seg(lt, 0.5, 0.9));
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * sl;
      cut(P_circ(690, 905, 26), P.skin, { shadow: 0.4, edge: 3 });
      cut(P_circ(712, 935, 26), P.skin, { shadow: 0.4, edge: 3 });
      ctx.restore();
      if (lt > tw) K.slip('TWO SHOTS', 540, 1490, eob(seg(lt, tw, tw + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'thud'); }

  // 10 · Austria blamed Serbia, and the alliances pulled every power in.
  { const st = cut_(9), al = Wd('alliances', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.1, note: 'crimson arrows spread out from Sarajevo across the map', draw(lt, d, t) {
      sarajevoMap();
      const arms = [[[540, 1000], [300, 700]], [[540, 1000], [800, 650]], [[540, 1000], [250, 1250]], [[540, 1000], [850, 1300]]];
      arms.forEach(([a, b], i) => {
        const p = eio(clamp(seg(lt, 0.05 + i * 0.12, 0.45 + i * 0.12)));
        if (p > 0) { const head = K.dashedRoute([a, b], p); if (p > 0.05) headAt(head, P.crimson, 0.9); }
      });
      K.label('VIENNA', 300, 670, 20, P.crimson);
      K.label('BERLIN', 800, 620, 20, P.crimson);
      K.label('PARIS', 250, 1280, 20, P.crimson);
      K.label('LONDON', 850, 1330, 20, P.crimson);
      if (lt > al) K.slip('THE ALLIANCES', 540, 1490, eob(seg(lt, al, al + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + al, 'pop'); }

  // 11 · Within six weeks, Europe was at war.
  { const st = cut_(10), wa = Wd('war', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.1, note: 'a timeline runs from June to August 1914, the marker reaches war', draw(lt, d, t) {
      sarajevoMap();
      K.timeline(['28 JUN', 'JULY', 'AUG'], 190, 1000, 700, eio(clamp(lt / (d * 0.9))), 2);
      K.ribbon('AUGUST 1914', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > wa) K.slip('EUROPE AT WAR', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'thud'); }

  // 12 · One wrong turn, and millions would never come home.
  { const st = cut_(11), mi = Wd('millions', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the wrong-turn corner glows crimson, a seal settles', draw(lt, d, t) {
      sarajevoMap({ hallLabel: false, hospLabel: false });
      ctx.save(); ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 2);
      cut(P_circ(700, 870, 90), P.crimson, { shadow: 0.4, edge: 5 });
      ctx.restore();
      motorCar(700, 920, 0.9, Math.PI / 2);
      K.seal(880, 400, lt > mi ? eob(seg(lt, mi, mi + 0.3)) * 1.1 : 0, 'S');
      if (lt > mi) K.slip('ONE WRONG TURN', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
