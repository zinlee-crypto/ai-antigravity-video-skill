// COLUMBUS SHRANK THE EARTH BY A QUARTER — AND FOUND A NEW WORLD. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of the Atlantic: Europe top-left, Asia stretched far to the east on the
// right, Japan (Cipangu) sitting far too close to Europe. Columbus mixed up
// two different miles, shrank the Earth by a quarter, and sailed west on
// the 3rd of August 1492 — finding land on the 12th of October, in the
// Bahamas, and dying in 1506 still believing it was Asia.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Europe sits
// top-left, Asia stretched east on the right, Cipangu (Japan as Columbus
// imagined it) far too close to Europe, the Canary Islands off the
// European coast, and the Bahamas low in the Atlantic where land was found.
const EUROPE = [[95, 490], [400, 490], [440, 640], [360, 800], [210, 820], [95, 690]];
const ASIA = [[700, 500], [1000, 500], [1005, 820], [900, 900], [760, 820], [700, 660]];
const JAPAN = [[600, 600], [660, 590], [680, 630], [640, 660], [600, 640]];
const BAHAMAS = [[300, 1050], [360, 1040], [380, 1080], [330, 1100], [295, 1075]];
const AMERICAS = [[430, 950], [520, 940], [560, 1050], [520, 1250], [440, 1240], [410, 1080]];
const SHORT_ROUTE = [[430, 790], [520, 700], [615, 640]];
const LONG_ROUTE = [[430, 790], [560, 720], [720, 660], [880, 620], [990, 600]];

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

// A small palm tree on an island: trunk and three fronds.
function palm(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -70]], '#5E4630', 8);
  ell(-28, -78, 30, 10, P.forest);
  ell(28, -78, 30, 10, P.forest);
  ell(0, -88, 30, 10, P.forest);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add routes, ships and slips.
// japan=true shows Cipangu close to Europe (Columbus's map); americas=true
// reveals the real continent in the middle of the Atlantic (shot 12).
function columbusMap(o = {}) {
  const { japan = true, americas = false, cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(EUROPE), P.land, { shadow: 0.7, edge: 5 });
  K.label('EUROPE', 260, 560, 24);
  cut(P_poly(ASIA), P.land, { shadow: 0.7, edge: 5 });
  K.label('ASIA', 850, 560, 24);
  if (japan) {
    cut(P_poly(JAPAN), P.land, { shadow: 0.7, edge: 5 });
    if (cityLabels) K.label('CIPANGU', 640, 700, 18);
  }
  if (americas) {
    cut(P_poly(AMERICAS), P.forest, { shadow: 0.7, edge: 5 });
    K.label('AMERICA', 490, 1120, 20);
  }
  circle(430, 790, 9, P.crimson);
  if (cityLabels) K.label('CANARY ISLANDS', 430, 845, 16);
  K.label('ATLANTIC OCEAN', 520, 1350, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if one wrong number changed the world?
  { const st = Wd('number', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Atlantic, a giant red question mark hangs over the ocean', draw(lt, d, t) {
      columbusMap();
      ctx.save(); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 2);
      K.label('?', 540, 950, 200, P.crimson);
      ctx.restore();
      if (lt > st) K.slip('ONE WRONG NUMBER', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Everyone knew the Earth was round. Columbus thought it small.
  { const st = cut_(1), ro = Wd('round', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.12, note: 'two paper globes side by side: his small Earth and the real, bigger Earth', draw(lt, d, t) {
      columbusMap({ japan: false });
      // his Earth: small globe
      cut(P_circ(400, 950, 95), P.land, { shadow: 0.7, edge: 5 });
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(400, 950, 95, 0, TAU); ctx.stroke(); ctx.restore();
      K.label('HIS EARTH', 400, 1090, 20);
      // the real Earth: bigger globe
      cut(P_circ(760, 950, 150), P.seaDark, { shadow: 0.7, edge: 5 });
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(760, 950, 150, 0, TAU); ctx.stroke(); ctx.restore();
      K.label('REAL EARTH', 760, 1140, 20);
      if (lt > ro) K.slip('THE EARTH WAS ROUND', 540, 1490, eob(seg(lt, ro, ro + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ro, 'pop'); }

  // 3 · He read an old star book, and mixed up two miles.
  { const st = cut_(2), mi = Wd('miles', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.13, note: 'an old star book opens, two measuring sticks below it: short Roman mile, long Arabic mile', draw(lt, d, t) {
      columbusMap({ japan: false });
      // the old star book
      cut(P_rr(440, 700, 200, 130, 8), P.parchDark, { shadow: 0.7, edge: 5 });
      line([[540, 700], [540, 830]], P.ink, 4);
      for (let i = 0; i < 4; i++) {
        line([[460, 730 + i * 22], [520, 730 + i * 22]], P.ink, 3);
        line([[560, 730 + i * 22], [620, 730 + i * 22]], P.ink, 3);
      }
      circle(590, 745, 6, P.gold);
      // the two miles: short Roman stick, long Arabic stick
      line([[380, 950], [580, 950]], P.crimson, 10);
      K.label('ROMAN MILE', 480, 990, 20);
      line([[380, 1060], [700, 1060]], P.gold, 10);
      K.label('ARABIC MILE', 540, 1100, 20);
      if (lt > mi) K.slip('TWO DIFFERENT MILES', 540, 1490, eob(seg(lt, mi, mi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 4 · One tiny mistake shrank the Earth by a quarter.
  { const st = cut_(3), qu = Wd('quarter', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.13, note: 'a paper globe shrinks by a quarter as a red slice is cut away from it', draw(lt, d, t) {
      columbusMap({ japan: false });
      const shrink = eio(seg(lt, 0.15, 0.7));
      const r = lerp(150, 112, shrink);
      cut(P_circ(540, 950, r), P.land, { shadow: 0.7, edge: 5 });
      ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(540, 950, r, 0, TAU); ctx.stroke(); ctx.restore();
      // the quarter that was cut away, fading out
      ctx.save(); ctx.globalAlpha = (1 - shrink) * 0.7;
      cut(P_poly([[540, 950], [690, 950], [690, 800], [540, 800]]), P.crimson, { shadow: 0.4, edge: 3 });
      ctx.restore();
      K.label('25% SMALLER', 540, 1150, 26, P.crimson);
      if (lt > qu) K.slip('A QUARTER SMALLER', 540, 1490, eob(seg(lt, qu, qu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + qu, 'pop'); }

  // 5 · On his map, Asia stretched east, and Japan slid closer.
  { const st = cut_(4), as = Wd('asia', 4) - st;
    add({ id: 'S05', at: st, cam: [800, 700], zoom: 0.13, note: 'Asia stretches eastward on the map and the island of Cipangu slides closer to Europe', draw(lt, d, t) {
      columbusMap({ japan: false });
      const p = eio(clamp(lt / (d * 0.85)));
      // a gold arrow grows eastward across Asia: the continent stretched
      const ax = 700 + p * 260;
      line([[700, 640], [ax, 640]], P.gold, 8);
      if (p > 0.05) headAt([ax, 640, 0], P.gold, 0.9);
      ctx.save(); ctx.globalAlpha = p;
      K.label('STRETCHED 30 DEGREES EAST', 850, 690, 16);
      ctx.restore();
      // Cipangu slides closer to Europe
      const jx = lerp(720, 640, p);
      ctx.save(); ctx.translate(jx - 640, 0);
      cut(P_poly(JAPAN), P.land, { shadow: 0.7, edge: 5 });
      ctx.restore();
      ctx.save(); ctx.globalAlpha = p;
      K.label('CIPANGU', jx, 700, 18);
      ctx.restore();
      if (lt > as) K.slip('ASIA STRETCHED EAST', 540, 1490, eob(seg(lt, as, as + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + as, 'pop'); }

  // 6 · Japan was two thousand four hundred nautical miles away.
  { const st = cut_(5), na = Wd('nautical', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.12, note: 'a short dashed route from the Canaries to Cipangu, labelled 2,400', draw(lt, d, t) {
      columbusMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(SHORT_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      K.label('2,400', 520, 660, 30, P.crimson);
      if (lt > na) K.slip('2,400 MILES', 540, 1490, eob(seg(lt, na, na + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + na, 'pop'); }

  // 7 · The real distance: ten thousand six hundred. Four times farther.
  { const st = cut_(6), fa = Wd('farther', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.11, note: 'the dashed route keeps going far past Cipangu, off the edge of the map, labelled 10,600', draw(lt, d, t) {
      columbusMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(LONG_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      // the short route, faded, for comparison
      ctx.save(); ctx.globalAlpha = 0.35;
      K.dashedRoute(SHORT_ROUTE, 1);
      ctx.restore();
      K.label('10,600', 820, 600, 30, P.crimson);
      if (lt > fa) K.slip('10,600 MILES', 540, 1490, eob(seg(lt, fa, fa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fa, 'pop'); }

  // 8 · On the third of August, fourteen ninety-two, he sailed west.
  { const st = cut_(7), au = Wd('august', 7) - st;
    add({ id: 'S08', at: st, cam: [400, 800], zoom: 0.14, note: '1492 ribbon, three paper ships wait at the Canary Islands, sails ready', draw(lt, d, t) {
      columbusMap();
      K.ribbon('1492', 540, 340, eob(seg(lt, 0.15, 0.45)));
      K.ship(340, 820, 0.28, 0.05);
      K.ship(420, 860, 0.24, -0.04);
      K.ship(490, 830, 0.2, 0.08);
      if (lt > au) K.slip('3 AUGUST 1492', 540, 1490, eob(seg(lt, au, au + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + au, 'pop'); }

  // 9 · Three little ships: the Nina, the Pinta, and the Santa Maria.
  { const st = cut_(8), ni = Wd('nina', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.12, note: 'three ships sail west along the dashed route, each with its name beneath it', draw(lt, d, t) {
      columbusMap();
      const p = eio(clamp(lt / (d * 0.85)));
      K.dashedRoute(SHORT_ROUTE, p);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.18);
        if (pp > 0) {
          const [sx, sy, sa] = pathPt(SHORT_ROUTE, pp);
          K.ship(sx, sy, 0.26 - i * 0.03, clamp(sa, -0.2, 0.2));
        }
      }
      K.label('NINA', 480, 760, 18);
      K.label('PINTA', 540, 720, 18);
      K.label('SANTA MARIA', 600, 680, 18);
      if (lt > ni) K.slip('THREE LITTLE SHIPS', 540, 1490, eob(seg(lt, ni, ni + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ni, 'pop'); }

  // 10 · On the twelfth of October, land appeared in the Bahamas.
  { const st = cut_(9), oc = Wd('october', 9) - st;
    add({ id: 'S10', at: st, cam: [340, 1080], zoom: 0.15, note: 'a small green island with a palm tree pops out of the Atlantic, a ship approaches it', draw(lt, d, t) {
      columbusMap();
      const sc = eob(seg(lt, 0.15, 0.55));
      ctx.save(); ctx.translate(340, 1080); ctx.scale(sc, sc);
      cut(P_poly(BAHAMAS.map(([x, y]) => [x - 340, y - 1080])), P.forest, { shadow: 0.7, edge: 5 });
      ctx.restore();
      palm(340, 1075, sc);
      K.label('BAHAMAS', 340, 1150, 20);
      K.ship(520, 980, 0.22, -0.15);
      if (lt > oc) K.slip('12 OCTOBER 1492', 540, 1490, eob(seg(lt, oc, oc + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + oc, 'pop'); }

  // 11 · He died in fifteen oh six, still believing he found Asia.
  { const st = cut_(10), fi = Wd('fifteen', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: '1506 ribbon, Columbus stands over the Bahamas labelled ASIA with a question mark', draw(lt, d, t) {
      columbusMap();
      K.ribbon('1506', 540, 340, eob(seg(lt, 0.15, 0.45)));
      K.figure({ x: 540, y: 980, h: 280, role: 'scholar', dir: 1, arm: 30 });
      K.label('ASIA?', 340, 1150, 26, P.crimson);
      if (lt > fi) K.slip('DIED BELIEVING', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 12 · So remember, a wrong map can still discover a new world.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the real Americas rise in the middle of the Atlantic between the two old worlds', draw(lt, d, t) {
      columbusMap({ americas: true });
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'C');
      if (lt > re) K.slip('A NEW WORLD', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
