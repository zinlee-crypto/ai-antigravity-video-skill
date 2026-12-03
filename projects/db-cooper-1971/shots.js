// HE JUMPED INTO A STORM WITH $200,000 — AND WAS NEVER FOUND. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of the Pacific Northwest in 1971: Portland in the south, Seattle in the
// north, the Columbia River along the bottom, dark forests in between, and
// the flight path of Northwest Orient Airlines Flight 305 running north to
// Seattle, then south into the storm. Nothing is invented: his name was
// never real, and his fate is still unknown.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The Pacific coast
// runs down the left edge, Portland sits at (300,1150), Seattle at (320,650),
// the Columbia River is a sea-coloured band along the bottom, and the dark
// forests fill the middle-right. The flight route runs Portland → Seattle,
// then south again into the night.
const COAST = [[120, 470], [100, 800], [140, 1100], [110, 1430]];
const PORTLAND = [300, 1150];
const SEATTLE = [320, 650];
const RIVER = [[70, 1330], [400, 1300], [700, 1340], [1010, 1300]];
const FLIGHT_NORTH = [[300, 1150], [310, 900], [320, 650]];
const FLIGHT_SOUTH = [[320, 650], [420, 850], [540, 1000], [620, 1150]];
const FOREST_SPOTS = [[650, 750], [780, 850], [700, 1050], [850, 1150], [600, 1250], [900, 700]];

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

// A paper aeroplane: fuselage, wings, tail. rot in radians.
function plane(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_poly([[-70, 0], [70, -14], [90, 0], [70, 14]]), P.edge, { shadow: 0.6, edge: 4 });
  cut(P_poly([[-10, -8], [30, -70], [55, -70], [25, -6]]), P.crimson, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-10, 8], [25, 60], [50, 60], [20, 6]]), P.crimson, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-70, 0], [-50, -28], [-38, -28], [-48, 0]]), P.royal, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A dark pine tree.
function pine(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[0, -90], [42, -20], [-42, -20]]), P.forest, { shadow: 0.4, edge: 3 });
  cut(P_poly([[0, -120], [32, -60], [-32, -60]]), P.forest, { shadow: 0.4, edge: 3 });
  line([[0, -20], [0, 10]], '#5E4630', 8);
  ctx.restore();
}

// A parachute canopy with lines down to a small figure.
function parachute(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(() => { ctx.beginPath(); ctx.arc(0, 0, 90, Math.PI, TAU); ctx.closePath(); }, P.crimson, { shadow: 0.6, edge: 4 });
  line([[-80, 0], [-20, 110]], P.ink, 4);
  line([[80, 0], [20, 110]], P.ink, 4);
  line([[0, 0], [0, 110]], P.ink, 4);
  K.figure({ x: 0, y: 170, h: 130, role: 'merchant', dir: 1 });
  ctx.restore();
}

// A stack of paper money: gold-edged notes.
function moneyStack(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) cut(P_rr(-55, 18 - i * 16, 110, 14, 3), P.gold, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A briefcase, open, showing red sticks and wires inside.
function briefcase(x, y, s = 1, open = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (open) {
    cut(P_poly([[-55, -10], [55, -10], [55, -55], [-55, -55]]), P.wine, { shadow: 0.5, edge: 3 });
    for (let i = 0; i < 3; i++) line([[-30 + i * 30, -50], [-30 + i * 30, -18]], P.crimson, 8);
    line([[-40, -30], [40, -30]], P.ink, 3);
  }
  cut(P_rr(-55, -10, 110, 60, 8), '#4A3A2C', { shadow: 0.6, edge: 4 });
  cut(P_rr(-18, -22, 36, 14, 5), P.ink, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// A rain cloud with falling drops.
function stormCloud(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [cx, cy, cr] of [[-40, 0, 42], [0, -18, 52], [45, 0, 40]]) circle(cx, cy, cr, P.stoneDark);
  ctx.save(); ctx.strokeStyle = P.royal; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const dx = -60 + i * 30;
    const dy = 50 + ((t * 120 + i * 47) % 70);
    ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx - 8, dy + 22); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function northwestMap(o = {}) {
  const { forest = true, cityLabels = true } = o;
  K.parchment(4);
  cut(P_rr(70, 470, 940, 960, 10), P.land, { shadow: 0.7, edge: 5 });
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 70, 960); ctx.restore();
  K.label('PACIFIC', 105, 950, 18);
  ctx.save(); ctx.strokeStyle = P.sea; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(RIVER[0][0], RIVER[0][1]);
  for (let i = 1; i < RIVER.length; i++) ctx.lineTo(RIVER[i][0], RIVER[i][1]);
  ctx.stroke(); ctx.restore();
  K.label('COLUMBIA RIVER', 620, 1300, 18);
  if (forest) for (const [fx, fy] of FOREST_SPOTS) pine(fx, fy, 0.9);
  circle(PORTLAND[0], PORTLAND[1], 9, P.crimson);
  circle(SEATTLE[0], SEATTLE[1], 9, P.crimson);
  if (cityLabels) { K.label('PORTLAND', 300, 1210, 20); K.label('SEATTLE', 320, 600, 20); }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · One man. Two hundred thousand dollars. Gone.
  { const st = Wd('man', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Pacific Northwest, a lone paper plane crosses it', draw(lt, d, t) {
      northwestMap();
      const px = lerp(180, 880, eio(clamp(lt / (d * 0.9))));
      plane(px, 900 + Math.sin(t * 1.5) * 12, 0.9, 0.08);
      if (lt > st) K.slip('ONE MAN', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · November twenty-fourth, nineteen seventy-one: a quiet man boarded a plane.
  { const st = cut_(1), no = Wd('november', 1) - st;
    add({ id: 'S02', at: st, cam: [400, 950], zoom: 0.13, note: 'a man in a dark suit stands at Portland, 24 NOV 1971 ribbon', draw(lt, d, t) {
      northwestMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 380, y: 1120, h: 280, role: 'merchant', dir: 1 });
      ctx.restore();
      K.ribbon('24 NOV 1971', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > no) K.slip('PORTLAND, 1971', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + no, 'pop'); }

  // 3 · He called himself Dan Cooper, briefcase in hand.
  { const st = cut_(2), da = Wd('dan', 2) - st;
    add({ id: 'S03', at: st, cam: [450, 1000], zoom: 0.13, note: 'the man in the suit holds a briefcase, a paper ticket beside him', draw(lt, d, t) {
      northwestMap();
      K.figure({ x: 420, y: 1080, h: 280, role: 'merchant', dir: 1, arm: 40 });
      briefcase(520, 1150, 0.9, false);
      ctx.save(); ctx.translate(650, 1050); ctx.rotate(0.12);
      cut(P_rr(-70, -45, 140, 90, 6), P.edge, { shadow: 0.5, edge: 3 });
      K.label('FLIGHT 305', 650, 1050, 26);
      ctx.restore();
      if (lt > da) K.slip('DAN COOPER', 540, 1490, eob(seg(lt, da, da + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop'); }

  // 4 · Minutes after takeoff, he passed a note: he had a bomb.
  { const st = cut_(3), nt = Wd('note', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.12, note: 'the man passes a small white note to the flight attendant, his briefcase open', draw(lt, d, t) {
      northwestMap();
      K.figure({ x: 400, y: 1050, h: 280, role: 'merchant', dir: 1, arm: 55 });
      K.figure({ x: 680, y: 1050, h: 260, role: 'queen', dir: -1, arm: 40 });
      const nx = lerp(480, 600, eob(seg(lt, 0.15, 0.6)));
      ctx.save(); ctx.translate(nx, 980); ctx.rotate(0.1);
      cut(P_rr(-45, -30, 90, 60, 5), P.edge, { shadow: 0.5, edge: 3 });
      ctx.restore();
      briefcase(540, 1180, 0.7, true);
      if (lt > nt) K.slip('HE HAD A BOMB', 540, 1490, eob(seg(lt, nt, nt + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + nt, 'pop'); }

  // 5 · He demanded two hundred thousand dollars and four parachutes.
  { const st = cut_(4), de = Wd('demanded', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.12, note: 'a stack of money and four parachute canopies appear on the map', draw(lt, d, t) {
      northwestMap();
      moneyStack(420, 950, 1.2);
      for (let i = 0; i < 4; i++) {
        const px = 620 + (i % 2) * 110;
        const py = 880 + Math.floor(i / 2) * 130;
        const sc = eob(seg(lt, 0.1 + i * 0.12, 0.3 + i * 0.12));
        ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc);
        cut(() => { ctx.beginPath(); ctx.arc(0, 0, 48, Math.PI, TAU); ctx.closePath(); }, P.crimson, { shadow: 0.5, edge: 3 });
        ctx.restore();
      }
      if (lt > de) K.slip('$200,000', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de, 'pop'); }

  // 6 · In Seattle, the passengers walked free. The money came aboard.
  { const st = cut_(5), se = Wd('seattle', 5) - st;
    add({ id: 'S06', at: st, cam: [400, 750], zoom: 0.13, note: 'passengers walk away from the plane at Seattle, money is carried aboard', draw(lt, d, t) {
      northwestMap();
      plane(320, 700, 1.0, 0);
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) K.figure({ x: 420 + pp * 220, y: 820 + i * 40, h: 170, role: 'worker', dir: 1, walk: t * 8 });
      }
      moneyStack(320, 850, 0.9);
      if (lt > se) K.slip('PASSENGERS FREE', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop'); }

  // 7 · He ordered the crew to fly south, low and slow.
  { const st = cut_(6), so = Wd('south', 6) - st;
    add({ id: 'S07', at: st, cam: [500, 900], zoom: 0.12, note: 'the plane flies south along a crimson dashed route into the dark', draw(lt, d, t) {
      northwestMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(FLIGHT_SOUTH, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      const [px, py, pa] = pathPt(FLIGHT_SOUTH, p);
      plane(px, py, 0.9, clamp(pa, -0.2, 0.9));
      if (lt > so) K.slip('FLY SOUTH', 540, 1490, eob(seg(lt, so, so + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + so, 'pop'); }

  // 8 · Somewhere over dark forests, he opened the rear door.
  { const st = cut_(7), fo = Wd('forests', 7) - st;
    add({ id: 'S08', at: st, cam: [650, 1000], zoom: 0.14, note: 'the plane over the dark pines, its rear stair drops open', draw(lt, d, t) {
      northwestMap();
      plane(620, 850, 1.1, 0.15);
      const drop = eob(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.translate(545, 880); ctx.rotate(0.5 * drop);
      cut(P_rr(-10, 0, 20, 90 * drop + 4, 4), P.sepia, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > fo) K.slip('THE REAR DOOR', 540, 1490, eob(seg(lt, fo, fo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 9 · He jumped into a stormy night, never seen again.
  { const st = cut_(8), ju = Wd('jumped', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.12, note: 'a crimson parachute drops through storm clouds over the forest', draw(lt, d, t) {
      northwestMap();
      stormCloud(350, 620, 1.0, t);
      stormCloud(750, 700, 0.9, t + 2);
      const fall = eio(clamp(lt / (d * 0.9)));
      parachute(560, 750 + fall * 350, 0.8);
      if (lt > ju) K.slip('NEVER SEEN AGAIN', 540, 1490, eob(seg(lt, ju, ju + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ju, 'pop'); }

  // 10 · In nineteen eighty, a boy found five thousand eight hundred dollars on a riverbank.
  { const st = cut_(9), ei = Wd('eighty', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1200], zoom: 0.14, note: 'a boy on the Columbia riverbank finds a rotting bundle of bills, 1980 ribbon', draw(lt, d, t) {
      northwestMap();
      K.figure({ x: 450, y: 1240, h: 220, role: 'worker', dir: 1, arm: 50 });
      const bs = eob(seg(lt, 0.2, 0.5));
      ctx.save(); ctx.translate(620, 1300); ctx.scale(bs, bs); ctx.rotate(0.15);
      cut(P_rr(-70, -35, 140, 70, 8), P.gold, { shadow: 0.6, edge: 4 });
      K.label('$5,800', 620, 1300, 26);
      ctx.restore();
      K.ribbon('1980', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ei) K.slip('$5,800 FOUND', 540, 1490, eob(seg(lt, ei, ei + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ei, 'pop'); }

  // 11 · It matched the ransom money. The rest was never found.
  { const st = cut_(10), ma = Wd('matched', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'the small bundle beside a huge empty outline of the missing money, a question mark', draw(lt, d, t) {
      northwestMap();
      moneyStack(380, 950, 1.0);
      ctx.save(); ctx.globalAlpha = 0.5; ctx.setLineDash([12, 10]); ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
      ctx.strokeRect(620, 850, 220, 180); ctx.setLineDash([]); ctx.restore();
      K.label('?', 730, 990, 90);
      if (lt > ma) K.slip('THE REST NEVER FOUND', 540, 1490, eob(seg(lt, ma, ma + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop'); }

  // 12 · So remember, his name was never real. His fate is still unknown.
  { const st = cut_(11), un = Wd('unknown', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the plane is gone, only the route and a gold seal remain', draw(lt, d, t) {
      northwestMap({ cityLabels: false });
      ctx.save(); ctx.globalAlpha = 0.5;
      K.dashedRoute(FLIGHT_NORTH, 1);
      K.dashedRoute(FLIGHT_SOUTH, 1);
      ctx.restore();
      K.seal(880, 400, lt > un ? eob(seg(lt, un, un + 0.3)) * 1.1 : 0, 'C');
      if (lt > un) K.slip('FATE STILL UNKNOWN', 540, 1490, eob(seg(lt, un, un + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + un, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
