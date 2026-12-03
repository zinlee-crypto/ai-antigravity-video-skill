// SEVEN WARNINGS, TWENTY LIFEBOATS, ONE ICEBERG — THE NIGHT THE TITANIC SANK. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the North Atlantic in April 1912: the ice field at the top, the liner's route
// from Southampton to New York, the iceberg waiting on it, and the Carpathia
// racing in after the ship is gone.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The whole map is
// the North Atlantic; the ice field is a pale band at the top, Southampton
// sits bottom-left, New York mid-right, and the route runs between them
// straight through the iceberg at (700, 930).
const ICEFIELD = [[80, 480], [1000, 480], [1000, 640], [700, 660], [400, 630], [80, 600]];
const ROUTE = [[150, 1050], [400, 1000], [650, 950], [950, 900]];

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

// The liner, side view: black hull, white deck, four gold funnels, portholes.
function liner(x, y, s = 1, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  cut(P_poly([[-220, 0], [220, 0], [180, 55], [-180, 55]]), P.ink, { shadow: 0.7, edge: 4 });
  cut(P_rr(-190, -55, 380, 55, 8), P.edge, { shadow: 0.6, edge: 4 });
  for (const fx of [-120, -40, 40, 120]) cut(P_rr(fx - 14, -105, 28, 52, 6), P.gold, { shadow: 0.5, edge: 3 });
  for (let i = 0; i < 8; i++) circle(-160 + i * 46, -28, 7, P.ink);
  ctx.restore();
}

// A lifeboat, with a few paper figures aboard.
function lifeboat(x, y, s = 1, people = 2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-55, 0], [55, 0], [40, 22], [-40, 22]]), P.sepia, { shadow: 0.5, edge: 3 });
  for (let i = 0; i < people; i++) circle(-25 + i * 25, -14, 9, P.skin);
  ctx.restore();
}

// An iceberg: a pale jagged peak with dark cracks.
function iceberg(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-90, 40], [-50, -110], [0, -60], [50, -130], [100, 40]]), P.edge, { shadow: 0.7, edge: 4 });
  line([[-50, -110], [-20, 40]], P.seaDark, 4);
  line([[50, -130], [20, 40]], P.seaDark, 4);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add the ship, the iceberg and slips.
function titanicMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ICEFIELD), P.edge, { shadow: 0.5, edge: 4 });
  K.label('ICE FIELD', 540, 540, 20);
  K.label('NORTH ATLANTIC', 540, 1380, 22);
  circle(150, 1050, 9, P.crimson);
  if (cityLabels) K.label('SOUTHAMPTON', 150, 1100, 16);
  circle(950, 900, 9, P.crimson);
  if (cityLabels) K.label('NEW YORK', 950, 950, 16);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen twelve, the Titanic was called unsinkable.
  { const st = Wd('twelve', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the North Atlantic, the liner waits at Southampton, 1912 ribbon', draw(lt, d, t) {
      titanicMap();
      liner(400, 1000, 0.7);
      K.ribbon('1912', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('CALLED UNSINKABLE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · The largest liner afloat sailed from Southampton to New York.
  { const st = cut_(1), li = Wd('liner', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson route runs Southampton to New York, the liner sails along it', draw(lt, d, t) {
      titanicMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      const [sx, sy, sa] = pathPt(ROUTE, p);
      liner(sx, sy, 0.7, clamp(sa, -0.15, 0.15));
      if (lt > li) K.slip('LARGEST LINER', 540, 1490, eob(seg(lt, li, li + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + li, 'pop'); }

  // 3 · Seven ice warnings reached the ship that April day.
  { const st = cut_(2), wa = Wd('warnings', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'seven small ICE slips pop up one by one along the route', draw(lt, d, t) {
      titanicMap();
      liner(400, 1000, 0.7);
      for (let i = 0; i < 7; i++) {
        const [wx, wy] = pathPt(ROUTE, 0.15 + i * 0.11);
        K.slip('ICE', wx, wy - 70, eob(seg(lt, 0.05 + i * 0.08, 0.2 + i * 0.08)), 0, 30);
      }
      if (lt > wa) K.slip('SEVEN WARNINGS', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 4 · Yet she raced on at twenty-two knots through the dark.
  { const st = cut_(3), kn = Wd('knots', 3) - st;
    add({ id: 'S04', at: st, cam: [600, 950], zoom: 0.13, note: 'the liner races under a pale moon, speed lines streaming behind her', draw(lt, d, t) {
      titanicMap();
      circle(850, 600, 34, P.edge);
      liner(600, 950, 0.8);
      ctx.save(); ctx.globalAlpha = 0.6;
      for (let i = 0; i < 3; i++) {
        const ly = 920 + i * 22;
        const lx = 300 - ((t * 260 + i * 120) % 260);
        line([[lx, ly], [lx + 90, ly]], P.edge, 5);
      }
      ctx.restore();
      if (lt > kn) K.slip('TWENTY-TWO KNOTS', 540, 1490, eob(seg(lt, kn, kn + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + kn, 'pop'); }

  // 5 · At eleven forty, a lookout cried out: iceberg ahead.
  { const st = cut_(4), ic = Wd('iceberg', 4) - st;
    add({ id: 'S05', at: st, cam: [650, 950], zoom: 0.15, note: 'the iceberg looms ahead of the liner on the dark route', draw(lt, d, t) {
      titanicMap();
      iceberg(700, 900, eob(seg(lt, 0.1, 0.5)));
      liner(420, 980, 0.7);
      if (lt > ic) K.slip('ICEBERG AHEAD', 540, 1490, eob(seg(lt, ic, ic + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ic, 'pop'); }

  // 6 · She turned too late, and the ice tore open her side.
  { const st = cut_(5), la = Wd('late', 5) - st;
    add({ id: 'S06', at: st, cam: [650, 950], zoom: 0.13, note: 'the liner turns hard beside the iceberg, a crimson gash on her hull', draw(lt, d, t) {
      titanicMap();
      liner(580, 960, 0.75, -0.18);
      iceberg(790, 900, 0.9);
      line([[500, 990], [660, 1010]], P.crimson, 6);
      if (lt > la) K.slip('TURNED TOO LATE', 540, 1490, eob(seg(lt, la, la + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + la, 'thud'); }

  // 7 · She was built to survive four flooded compartments, no more.
  { const st = cut_(6), fo = Wd('four', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.13, note: 'the liner in close-up, water rises inside her hull past the fourth compartment', draw(lt, d, t) {
      titanicMap({ cityLabels: false });
      liner(540, 950, 1.0);
      const wp = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = P.seaDark;
      ctx.fillRect(350, 1005 - 45 * wp, 380, 45 * wp);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
      for (const cx of [445, 540, 635]) line([[cx, 950], [cx, 1005]]);
      ctx.restore();
      if (lt > fo) K.slip('FOUR COMPARTMENTS', 540, 1490, eob(seg(lt, fo, fo + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 8 · Twenty lifeboats waited for more than two thousand souls.
  { const st = cut_(7), lb = Wd('lifeboats', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1000], zoom: 0.12, note: 'lifeboats ring the liner, each carrying only a few figures', draw(lt, d, t) {
      titanicMap();
      liner(540, 900, 0.6);
      lifeboat(300, 1100, 0.9, 2);
      lifeboat(450, 1150, 0.9, 1);
      lifeboat(620, 1120, 0.9, 2);
      lifeboat(780, 1080, 0.9, 1);
      lifeboat(880, 1150, 0.9, 2);
      if (lt > lb) K.slip('TWENTY LIFEBOATS', 540, 1490, eob(seg(lt, lb, lb + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + lb, 'pop'); }

  // 9 · Many boats left half empty as the ship went down.
  { const st = cut_(8), em = Wd('empty', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1000], zoom: 0.12, note: 'the liner tilts bow-down into the sea, half-empty boats drift away', draw(lt, d, t) {
      titanicMap();
      liner(540, 1000, 0.7, -0.35);
      lifeboat(300, 1150, 0.9, 1);
      lifeboat(800, 1150, 0.9, 1);
      lifeboat(880, 1050, 0.8, 0);
      if (lt > em) K.slip('HALF EMPTY', 540, 1490, eob(seg(lt, em, em + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + em, 'pop'); }

  // 10 · At two twenty, she sank, and fifteen hundred lives were lost.
  { const st = cut_(9), li = Wd('lives', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.1, note: 'the sea is empty now, only a few lifeboats remain, 15 April 1912 ribbon', draw(lt, d, t) {
      titanicMap();
      lifeboat(400, 1100, 0.9, 2);
      lifeboat(600, 1150, 0.9, 1);
      lifeboat(800, 1080, 0.9, 2);
      K.ribbon('15 APRIL 1912', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > li) K.slip('FIFTEEN HUNDRED LIVES', 540, 1490, eob(seg(lt, li, li + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + li, 'thud'); }

  // 11 · The Carpathia raced through the ice and saved seven hundred ten.
  { const st = cut_(10), ca = Wd('carpathia', 10) - st;
    add({ id: 'S11', at: st, cam: [700, 1000], zoom: 0.12, note: 'the Carpathia sails in along a dashed route toward the lifeboats', draw(lt, d, t) {
      titanicMap();
      const p = eio(clamp(lt / (d * 0.85)));
      K.dashedRoute([[950, 900], [800, 950], [650, 1000]], p);
      const [sx, sy, sa] = pathPt([[950, 900], [800, 950], [650, 1000]], p);
      liner(sx, sy, 0.7, clamp(sa, -0.15, 0.15));
      lifeboat(450, 1150, 0.9, 2);
      lifeboat(550, 1200, 0.9, 1);
      if (lt > ca) K.slip('THE CARPATHIA', 540, 1490, eob(seg(lt, ca, ca + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ca, 'pop'); }

  // 12 · So remember, no ship is unsinkable.
  { const st = cut_(11), un = Wd('unsinkable', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a gold seal settles over the empty Atlantic', draw(lt, d, t) {
      titanicMap({ cityLabels: false });
      K.seal(880, 400, lt > un ? eob(seg(lt, un, un + 0.3)) * 1.1 : 0, 'T');
      if (lt > un) K.slip('NO SHIP IS UNSINKABLE', 540, 1490, eob(seg(lt, un, un + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + un, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
