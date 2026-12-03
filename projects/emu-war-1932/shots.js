// AUSTRALIA SENT MACHINE GUNS TO FIGHT TWENTY THOUSAND BIRDS. THE BIRDS WON. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Western Australia wheat belt: the Indian Ocean on the west, the wheat
// fields around Campion inland, a dam to the south, and the fences the emus
// tore open. Three soldiers with two Lewis guns face twenty thousand emus.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The Indian Ocean
// is the water strip on the west, the wheat belt fills the east, Campion sits
// in the middle of the gold wheat fields, and the dam lies to the south.
const COAST = [[300, 470], [380, 600], [310, 780], [370, 960], [300, 1140], [360, 1300], [330, 1430], [1010, 1430], [1010, 470]];
const WHEAT = [[450, 760], [840, 760], [860, 1020], [450, 1020]];
const EMU_ROUTE = [[150, 880], [400, 880], [620, 880], [850, 900]];
const TRUCK_ROUTE = [[200, 1050], [500, 1050], [850, 1050]];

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

// An emu: long neck, brown body, two running legs. run animates the legs.
function emu(x, y, s, dir = 1, run = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const lp = Math.sin(run) * 10;
  line([[-8, 10], [-8 + lp, 42]], P.ink, 5);
  line([[10, 10], [10 - lp, 42]], P.ink, 5);
  ell(0, 0, 34, 24, '#6B4A2E');
  line([[24, -14], [38, -52]], '#6B4A2E', 9);
  circle(42, -58, 11, '#4A3A2C');
  line([[50, -60], [62, -56]], P.ink, 4);
  line([[-30, -6], [-48, -18]], '#4A3A2C', 6);
  ctx.restore();
}

// A Lewis gun on its tripod, drum magazine on top.
function lewisGun(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[0, 0], [-30, 50]], P.ink, 6);
  line([[0, 0], [30, 50]], P.ink, 6);
  line([[0, 0], [0, 50]], P.ink, 6);
  line([[-10, 0], [70, 0]], P.ink, 10);
  circle(10, -14, 16, P.stoneDark);
  cut(P_rr(-24, -8, 20, 16, 4), '#4A3A2C', { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// A flatbed truck with a gun mounted on the back.
function truck(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-70, -30, 110, 44, 8), P.sepia, { shadow: 0.5, edge: 3 });
  cut(P_rr(40, -44, 50, 58, 8), P.royal, { shadow: 0.5, edge: 3 });
  circle(-40, 20, 16, P.ink);
  circle(50, 20, 16, P.ink);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// broken=true opens a gap in the wheat-field fence where the emus tore in.
function emuMap(o = {}) {
  const { broken = false, cityLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(COAST), P.land, { shadow: 0.7, edge: 5 });
  K.label('INDIAN OCEAN', 180, 950, 18);
  K.label('WESTERN AUSTRALIA', 650, 520, 24);
  cut(P_poly(WHEAT), P.gold, { shadow: 0.7, edge: 5 });
  K.label('WHEAT FIELDS', 650, 800, 20);
  // the fence along the top of the wheat field
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  if (!broken) { line([[450, 760], [860, 760]]); }
  else { line([[450, 760], [580, 760]]); line([[720, 760], [860, 760]]); }
  ctx.restore();
  for (const fx of [450, 580, 720, 860]) { line([[fx, 745], [fx, 775]], P.ink, 5); }
  if (broken) {
    ctx.save(); ctx.translate(650, 770); ctx.rotate(0.6);
    line([[0, 0], [0, 34]], P.ink, 5);
    ctx.restore();
  }
  // the dam south of the fields
  ell(720, 1180, 95, 42, P.seaDark);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(720, 1180, 95, 42, 0, 0, TAU); ctx.stroke();
  K.label('DAM', 720, 1250, 16);
  circle(620, 880, 9, P.crimson);
  if (cityLabel) K.label('CAMPION', 620, 930, 18);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen thirty-two, Australia declared war on birds.
  { const st = Wd('war', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the wheat belt, emus appear in the fields, 1932 ribbon', draw(lt, d, t) {
      emuMap();
      for (let i = 0; i < 3; i++) {
        const sc = eob(seg(lt, 0.1 + i * 0.12, 0.35 + i * 0.12));
        if (sc > 0) emu(500 + i * 140, 900 + (i % 2) * 60, sc * 0.9, 1, t * 3 + i);
      }
      K.ribbon('1932', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('DECLARED WAR', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Twenty thousand emus marched into the wheat fields.
  { const st = cut_(1), em = Wd('emus', 1) - st;
    add({ id: 'S02', at: st, cam: [640, 900], zoom: 0.13, note: 'crimson route sweeps across the wheat field, emus march along it', draw(lt, d, t) {
      emuMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(EMU_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(EMU_ROUTE, pp); emu(sx, sy + 20, 0.9, 1, t * 8 + i); }
      }
      if (lt > em) K.slip('TWENTY THOUSAND', 540, 1490, eob(seg(lt, em, em + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + em, 'pop'); }

  // 3 · They ate the crops and tore the fences.
  { const st = cut_(2), cr = Wd('crops', 2) - st;
    add({ id: 'S03', at: st, cam: [640, 900], zoom: 0.14, note: 'emus eat in the wheat field, the fence is broken open', draw(lt, d, t) {
      emuMap({ broken: true });
      emu(560, 880, 1, 1, t * 2);
      emu(700, 920, 0.9, -1, t * 2 + 1);
      emu(780, 860, 0.8, 1, t * 2 + 2);
      // pecked wheat stalks, bent over
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.translate(500 + i * 90, 960); ctx.rotate(0.5 + 0.1 * Math.sin(t * 2 + i));
        line([[0, 0], [0, -50]], P.sepia, 5);
        ctx.restore();
      }
      if (lt > cr) K.slip('ATE THE CROPS', 540, 1490, eob(seg(lt, cr, cr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'pop'); }

  // 4 · War veterans, the farmers begged the army for help.
  { const st = cut_(3), ve = Wd('veterans', 3) - st;
    add({ id: 'S04', at: st, cam: [640, 950], zoom: 0.13, note: 'farmer veterans stand in the field, one holds out a petition', draw(lt, d, t) {
      emuMap();
      K.figure({ x: 480, y: 980, h: 260, role: 'worker', dir: 1, arm: 45 });
      K.figure({ x: 640, y: 1000, h: 280, role: 'worker', dir: 1, arm: 30 });
      K.figure({ x: 790, y: 990, h: 250, role: 'merchant', dir: -1 });
      // the petition, a small paper sheet
      ctx.save(); ctx.translate(690, 900); ctx.rotate(-0.1);
      cut(P_rr(-30, -40, 60, 80, 4), P.edge, { shadow: 0.5, edge: 3 });
      line([[-18, -20], [18, -20]], P.ink, 3);
      line([[-18, 0], [18, 0]], P.ink, 3);
      line([[-18, 20], [5, 20]], P.ink, 3);
      ctx.restore();
      if (lt > ve) K.slip('WAR VETERANS', 540, 1490, eob(seg(lt, ve, ve + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ve, 'pop'); }

  // 5 · Major Meredith came with two Lewis guns, ten thousand rounds.
  { const st = cut_(4), me = Wd('meredith', 4) - st;
    add({ id: 'S05', at: st, cam: [620, 950], zoom: 0.14, note: 'Major Meredith stands by his Lewis guns and stacked ammunition boxes', draw(lt, d, t) {
      emuMap({ cityLabel: false });
      K.figure({ x: 560, y: 1000, h: 300, role: 'guard', dir: 1, arm: 20 });
      lewisGun(700, 1050, 0.9);
      lewisGun(830, 1080, 0.8, 0.1);
      // ammunition boxes
      cut(P_rr(680, 1130, 70, 44, 4), P.sepia, { shadow: 0.5, edge: 3 });
      cut(P_rr(760, 1130, 70, 44, 4), P.sepia, { shadow: 0.5, edge: 3 });
      cut(P_rr(720, 1086, 70, 44, 4), P.sepia, { shadow: 0.5, edge: 3 });
      if (lt > me) K.slip('MAJOR MEREDITH', 540, 1490, eob(seg(lt, me, me + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + me, 'pop'); }

  // 6 · Three men, two guns, against twenty thousand birds.
  { const st = cut_(5), mn = Wd('men', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.11, note: 'three soldiers on the left, a whole flock of emus on the right', draw(lt, d, t) {
      emuMap();
      K.figure({ x: 300, y: 950, h: 260, role: 'guard', dir: 1 });
      K.figure({ x: 400, y: 980, h: 240, role: 'guard', dir: 1 });
      K.figure({ x: 490, y: 960, h: 250, role: 'guard', dir: 1 });
      for (let i = 0; i < 6; i++) {
        const sc = eob(seg(lt, 0.1 + i * 0.06, 0.3 + i * 0.06));
        if (sc > 0) emu(640 + (i % 3) * 110, 860 + Math.floor(i / 3) * 130, sc * 0.7, 1, t * 4 + i);
      }
      if (lt > mn) K.slip('THREE MEN', 540, 1490, eob(seg(lt, mn, mn + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mn, 'pop'); }

  // 7 · On the second of November, the guns opened fire.
  { const st = cut_(6), no = Wd('november', 6) - st;
    add({ id: 'S07', at: st, cam: [620, 880], zoom: 0.14, note: 'Lewis gun fires at Campion, muzzle flash, emus scatter', draw(lt, d, t) {
      emuMap();
      lewisGun(480, 950, 1);
      // muzzle flash at the barrel tip
      const fl = 0.6 + 0.4 * Math.abs(Math.sin(t * 9));
      ctx.save(); ctx.globalAlpha = fl;
      circle(560, 950, 22, P.gold);
      circle(560, 950, 12, P.crimson);
      ctx.restore();
      emu(700, 880, 0.9, 1, t * 10);
      emu(800, 940, 0.85, 1, t * 10 + 2);
      emu(760, 820, 0.8, -1, t * 10 + 4);
      K.ribbon('2 NOV 1932', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > no) K.slip('SECOND OF NOVEMBER', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + no, 'pop'); }

  // 8 · A thousand emus reached a dam, and the gun jammed.
  { const st = cut_(7), ja = Wd('jammed', 7) - st;
    add({ id: 'S08', at: st, cam: [700, 1150], zoom: 0.14, note: 'a thousand emus crowd the dam, the Lewis gun jams, a red cross over it', draw(lt, d, t) {
      emuMap();
      for (let i = 0; i < 5; i++) {
        emu(560 + i * 70, 1120 + (i % 2) * 70, 0.8, 1, t * 2 + i);
      }
      lewisGun(620, 1300, 0.9, 0.15);
      // the jam: a red cross over the gun
      const xs = eob(seg(lt, 0.3, 0.6));
      if (xs > 0) {
        ctx.save(); ctx.translate(620, 1260); ctx.scale(xs, xs);
        line([[-22, -22], [22, 22]], P.crimson, 8);
        line([[22, -22], [-22, 22]], P.crimson, 8);
        ctx.restore();
      }
      if (lt > ja) K.slip('THE GUN JAMMED', 540, 1490, eob(seg(lt, ja, ja + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ja, 'pop'); }

  // 9 · A gun on a truck chased them. The birds ran faster.
  { const st = cut_(8), tr = Wd('truck', 8) - st;
    add({ id: 'S09', at: st, cam: [640, 1000], zoom: 0.12, note: 'the truck with its mounted gun bounces along a dusty route, emus race ahead', draw(lt, d, t) {
      emuMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(TRUCK_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [tx, ty] = pathPt(TRUCK_ROUTE, clamp(p - 0.05));
      const bounce = Math.abs(Math.sin(t * 7)) * 8;
      truck(tx, ty + 30 - bounce, 0.8, 1);
      lewisGun(tx - 10, ty - 20 - bounce, 0.55, -0.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p + 0.08 + i * 0.05);
        const [ex, ey] = pathPt(TRUCK_ROUTE, pp);
        emu(ex, ey - 10, 0.85, 1, t * 12 + i * 2);
      }
      if (lt > tr) K.slip('BIRDS RAN FASTER', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + tr, 'pop'); }

  // 10 · Twenty-five hundred rounds, barely two hundred birds.
  { const st = cut_(9), hu = Wd('hundred', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'a heap of spent bullets beside just two emus', draw(lt, d, t) {
      emuMap();
      // a heap of spent rounds
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          circle(380 + c * 22, 900 + r * 20, 7, P.ink);
        }
      }
      K.label('2,500 ROUNDS', 480, 1010, 20);
      emu(700, 900, 1, 1, t * 2);
      emu(820, 950, 0.9, -1, t * 2 + 1);
      if (lt > hu) K.slip('BARELY TWO HUNDRED', 540, 1490, eob(seg(lt, hu, hu + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'pop'); }

  // 11 · The army withdrew, returned, and quit on the tenth of December.
  { const st = cut_(10), de = Wd('december', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'the soldiers march off the map, 10 December ribbon', draw(lt, d, t) {
      emuMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(EMU_ROUTE, 1 - pp); K.figure({ x: sx, y: sy + 30, h: 200, role: 'guard', dir: -1, walk: t * 8 }); }
      }
      K.ribbon('10 DEC 1932', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > de) K.slip('QUIT IN DECEMBER', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + de, 'pop'); }

  // 12 · The farmers asked again in nineteen thirty-four, and got bounties instead.
  { const st = cut_(11), bo = Wd('bounties', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, timeline of refused requests 1932 to 1948, the birds keep the field', draw(lt, d, t) {
      emuMap();
      K.timeline([1932, 1934, 1943, 1948], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 4);
      emu(850, 1150, 1.1, 1, t * 3);
      K.seal(880, 400, lt > bo ? eob(seg(lt, bo, bo + 0.3)) * 1.1 : 0, 'E');
      if (lt > bo) K.slip('GOT BOUNTIES', 540, 1490, eob(seg(lt, bo, bo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + bo, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
