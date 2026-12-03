// THE GERMANS THOUGHT THEY WERE DEAD. THEN THEY STOOD UP AND CHARGED. (Paper Atlas)
// 12 shots, one per script line. One shared parchment map of Osowiec Fortress
// in 1915: the fortress on its island between the river and the marshes, the
// German lines to the west, the Russian trenches inside the walls. Told without
// gore: wounded men rise and charge, nothing graphic is shown.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The fortress island
// sits in the middle, the river runs down the east side, the marshes spread
// south, and the German lines mass on the west.
const FORT = [[430, 780], [650, 730], [760, 850], [720, 1080], [560, 1180], [440, 1050]];
const RIVER = [[820, 470], [880, 470], [860, 1430], [800, 1430]];
const MARSH = [[300, 1250], [700, 1230], [760, 1430], [280, 1430]];
const GERMAN_ROUTE = [[180, 950], [300, 950], [420, 950]];
const CHARGE_ROUTE = [[560, 1000], [420, 970], [300, 950]];
const RETREAT_ROUTE = [[300, 950], [180, 900], [120, 820]];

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

// A paper gas cloud: soft grey-green puffs drifting over the map.
function gasCloud(x, y, s, drift) {
  ctx.save(); ctx.translate(x + drift, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.85;
  cut(P_circ(0, 0, 70), P.forest, { shadow: 0.4, edge: 4 });
  cut(P_circ(70, 20, 55), P.seaDark, { shadow: 0.4, edge: 4 });
  cut(P_circ(-70, 25, 50), P.seaDark, { shadow: 0.4, edge: 4 });
  ctx.restore();
}

// A Russian defender with a cloth wrapped around his face (a pale band
// across the head). h is the figure height; the head sits ~0.84*h above y.
function defender(x, y, h, dir, walk) {
  K.figure({ x, y, h, role: 'guard', dir, walk });
  const s = h / 640, hy = y - 540 * s;
  ctx.save(); ctx.translate(x, hy); ctx.scale(s, s);
  cut(P_rr(-58, -16, 116, 32, 8), P.edge, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function osowiecMap(o = {}) {
  const { gas = 0, camp = false, fortLabel = true } = o;
  K.parchment(12);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // the river east, the marshes south
  cut(P_poly(RIVER), P.seaDark, { shadow: 0.5, edge: 4 });
  cut(P_poly(MARSH), P.forest, { shadow: 0.5, edge: 4 });
  K.label('RIVER BIEBRZA', 845, 950, 18);
  K.label('THE MARSHES', 520, 1360, 20);
  // the fortress island
  cut(P_poly(FORT), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.stoneDark; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(430, 780); ctx.lineTo(650, 730); ctx.lineTo(760, 850); ctx.lineTo(720, 1080); ctx.lineTo(560, 1180); ctx.lineTo(440, 1050); ctx.closePath(); ctx.stroke();
  if (fortLabel) K.label('OSOWIEC', 590, 950, 28);
  if (camp) {
    for (const [tx, ty] of [[180, 800], [230, 1080], [170, 1220]]) {
      ctx.save(); ctx.translate(tx, ty);
      cut(P_poly([[-50, 0], [0, -70], [50, 0]]), P.sepia, { shadow: 0.5, edge: 3 });
      ctx.restore();
    }
    K.label('GERMAN LINES', 210, 1300, 20);
  }
  if (gas > 0) {
    gasCloud(620, 850, 1.1, gas * 60);
    gasCloud(480, 1000, 0.9, gas * 40);
    gasCloud(700, 1100, 0.8, gas * 50);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen fifteen, a fortress in Poland refused to fall.
  { const st = Wd('fifteen', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Osowiec fortress between river and marshes', draw(lt, d, t) {
      osowiecMap();
      K.ribbon('1915', 540, 340, eob(seg(lt, 0.1, 0.4)));
      if (lt > st) K.slip('A FORTRESS IN POLAND', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Osowiec guarded the road between two rivers, and Germany wanted it.
  { const st = cut_(1), os = Wd('osowiec', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.12, note: 'the road runs through the fortress, German camp appears to the west', draw(lt, d, t) {
      osowiecMap({ camp: true });
      line([[70, 950], [430, 950]], P.ink, 5);
      line([[760, 950], [1010, 950]], P.ink, 5);
      K.label('THE ROAD', 300, 900, 20);
      if (lt > os) K.slip('OSOWIEC', 540, 1490, eob(seg(lt, os, os + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + os, 'pop'); }

  // 3 · The Germans had tried twice before, and twice they failed.
  { const st = cut_(2), tw = Wd('twice', 2) - st;
    add({ id: 'S03', at: st, cam: [400, 950], zoom: 0.13, note: 'two crimson arrows strike the fortress wall and break', draw(lt, d, t) {
      osowiecMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.7)));
      for (const ry of [850, 1050]) {
        const route = [[180, ry], [300, ry], [425, ry]];
        const head = K.dashedRoute(route, p);
        if (p > 0.9) {
          ctx.save(); ctx.translate(440, ry); ctx.rotate(0.6);
          line([[-16, -16], [16, 16]], P.crimson, 8);
          line([[-16, 16], [16, -16]], P.crimson, 8);
          ctx.restore();
        } else if (p > 0.05) headAt(head, P.crimson, 0.9);
      }
      if (lt > tw) K.slip('TWICE THEY FAILED', 540, 1490, eob(seg(lt, tw, tw + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.7 }); cue(st + tw, 'thud'); }

  // 4 · At dawn on the sixth of August, they unleashed poison gas.
  { const st = cut_(3), da = Wd('dawn', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.12, note: 'a pale sun rises over the fortress, 6 AUG 1915 ribbon', draw(lt, d, t) {
      osowiecMap({ camp: true });
      const sy = lerp(700, 560, eob(seg(lt, 0.1, 0.6)));
      ctx.save(); ctx.globalAlpha = 0.9;
      cut(P_circ(540, sy, 55), '#EFC66A', { shadow: 0.4, edge: 4 });
      ctx.restore();
      K.ribbon('6 AUG 1915', 540, 340, eob(seg(lt, 0.15, 0.45)), 72);
      if (lt > da) K.slip('AT DAWN', 540, 1490, eob(seg(lt, da, da + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop'); }

  // 5 · A cloud of chlorine and bromine rolled over the Russian trenches.
  { const st = cut_(4), cl = Wd('cloud', 4) - st;
    add({ id: 'S05', at: st, cam: [590, 950], zoom: 0.12, note: 'grey-green gas clouds roll across the fortress island', draw(lt, d, t) {
      const p = eio(clamp(lt / (d * 0.85)));
      osowiecMap({ gas: p });
      if (lt > cl) K.slip('POISON GAS', 540, 1490, eob(seg(lt, cl, cl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.6 }); cue(st + cl, 'pop'); }

  // 6 · The garrison had no gas masks to save them.
  { const st = cut_(5), ma = Wd('masks', 5) - st;
    add({ id: 'S06', at: st, cam: [590, 1000], zoom: 0.13, note: 'defenders stand in the gas with cloths over their faces', draw(lt, d, t) {
      osowiecMap({ gas: 0.7 });
      defender(500, 1050, 260, 1, 0);
      defender(620, 1100, 240, -1, 0);
      defender(700, 1000, 220, 1, 0);
      if (lt > ma) K.slip('NO GAS MASKS', 540, 1490, eob(seg(lt, ma, ma + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop'); }

  // 7 · Hundreds fell. Only about a hundred men could still stand.
  { const st = cut_(6), hu = Wd('hundred', 6) - st;
    add({ id: 'S07', at: st, cam: [590, 1000], zoom: 0.12, note: 'fallen markers fade across the fortress, a few defenders still stand', draw(lt, d, t) {
      osowiecMap({ gas: 0.4 });
      const p = eob(seg(lt, 0.15, 0.6));
      for (let i = 0; i < 14; i++) {
        const fx = 460 + rnd(i + 5) * 260;
        const fy = 800 + rnd(i + 21) * 300;
        ctx.save(); ctx.globalAlpha = 0.7 * p;
        line([[fx - 14, fy], [fx + 14, fy]], P.ink, 6);
        ctx.restore();
      }
      defender(560, 1080, 260, 1, 0);
      defender(660, 1050, 240, 1, 0);
      if (lt > hu) K.slip('A HUNDRED STOOD', 540, 1490, eob(seg(lt, hu, hu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'thud'); }

  // 8 · Seven thousand German soldiers advanced, expecting no resistance.
  { const st = cut_(7), se = Wd('seven', 7) - st;
    add({ id: 'S08', at: st, cam: [400, 950], zoom: 0.12, note: 'crimson arrow sweeps in from the German lines, soldiers march', draw(lt, d, t) {
      osowiecMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(GERMAN_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 4; i++) {
        const pp = clamp(p - i * 0.1);
        if (pp > 0) { const [sx, sy] = pathPt(GERMAN_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > se) K.slip('SEVEN THOUSAND', 540, 1490, eob(seg(lt, se, se + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 9 · Then the wounded men rose, wrapped in rags, and charged.
  { const st = cut_(8), wo = Wd('wounded', 8) - st;
    add({ id: 'S09', at: st, cam: [430, 980], zoom: 0.13, note: 'the defenders rise and charge west with bayonets fixed', draw(lt, d, t) {
      osowiecMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CHARGE_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.14);
        if (pp > 0) {
          const [sx, sy] = pathPt(CHARGE_ROUTE, pp);
          defender(sx, sy + 40, 200, -1, t * 10);
          // fixed bayonet
          line([[sx - 60, sy - 90], [sx - 110, sy - 130]], P.ink, 5);
        }
      }
      if (lt > wo) K.slip('THE WOUNDED ROSE', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.8 }); cue(st + wo, 'pop'); }

  // 10 · The Germans froze at the sight, then broke and ran.
  { const st = cut_(9), fr = Wd('froze', 9) - st;
    add({ id: 'S10', at: st, cam: [300, 950], zoom: 0.13, note: 'German soldiers turn and run back west along a dashed route', draw(lt, d, t) {
      osowiecMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(RETREAT_ROUTE, p);
      if (p > 0.05) headAt(head, P.sepia, 1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.14);
        if (pp > 0) { const [sx, sy] = pathPt(RETREAT_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: -1, walk: t * 12 }); }
      }
      defender(430, 1010, 220, -1, t * 8);
      if (lt > fr) K.slip('BROKE AND RAN', 540, 1490, eob(seg(lt, fr, fr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fr, 'pop'); }

  // 11 · The fortress held that day, and the dead men had won.
  { const st = cut_(10), he = Wd('held', 10) - st;
    add({ id: 'S11', at: st, cam: [590, 950], zoom: 0.12, note: 'a banner rises over the intact fortress walls', draw(lt, d, t) {
      osowiecMap();
      const bs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = bs;
      line([[590, 1000], [590, 760]], P.ink, 6);
      ctx.save(); ctx.translate(590, 770); ctx.scale(1 + 0.06 * Math.sin(t * 3), 1);
      cut(P_poly([[0, 0], [110, -28], [0, -56]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      ctx.restore();
      defender(500, 1100, 240, 1, 0);
      defender(680, 1100, 240, -1, 0);
      if (lt > he) K.slip('THE FORTRESS HELD', 540, 1490, eob(seg(lt, he, he + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + he, 'pop'); }

  // 12 · So remember, sometimes the fallen refuse to stay down.
  { const st = cut_(11), fa = Wd('fallen', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the fortress stands, wax seal', draw(lt, d, t) {
      osowiecMap({ fortLabel: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      defender(590, 1150, 300, 1, 0);
      ctx.restore();
      K.seal(880, 400, lt > fa ? eob(seg(lt, fa, fa + 0.3)) * 1.1 : 0, 'O');
      if (lt > fa) K.slip('THE FALLEN REFUSE', 540, 1490, eob(seg(lt, fa, fa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
