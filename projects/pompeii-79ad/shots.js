// POMPEII: THE CITY THAT VANISHED IN A SINGLE DAY — AND WAS FOUND FROZEN IN TIME. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Bay of Naples in 79 AD: the sea fills the west, the Italian coast runs
// down the right side, Vesuvius rises inland, Pompeii sits at its foot near
// the shore, Herculaneum and Naples lie to the north, and Misenum watches
// from across the bay. One quiet morning the mountain wakes, ash falls, a
// burning wind sweeps the city, and the world forgets it for seventeen
// centuries — until diggers find it again in 1748.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The Italian coast
// is the land polygon on the right; Vesuvius stands at (700,900), Pompeii at
// (470,1050) near the shore, Herculaneum at (520,780), Naples at (500,600),
// and Misenum is the small headland across the bay at (200,570).
const LAND = [[430, 470], [1010, 470], [1010, 1430], [430, 1430], [390, 1250], [420, 1050], [380, 850], [410, 650], [390, 540]];
const MISENUM = [[110, 520], [280, 500], [310, 580], [220, 640], [110, 600]];
const FLEE_ROUTE = [[470, 1080], [350, 1160], [240, 1210], [160, 1260]];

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

// Vesuvius: a brown cone with a green skirt. smoke 0..1 grows a grey cloud
// above the peak, shaped like a pine tree — a tall trunk and spreading branches.
function volcano(x, y, s = 1, smoke = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-150, 90], [-40, -110], [0, -130], [40, -110], [150, 90]]), '#7A5A3E', { shadow: 0.7, edge: 5 });
  cut(P_poly([[-150, 90], [-90, 20], [90, 20], [150, 90]]), P.forest, { shadow: 0.4, edge: 4 });
  cut(P_poly([[-40, -110], [0, -130], [40, -110], [18, -70], [-18, -70]]), P.parch, { shadow: 0.4, edge: 3 });
  if (smoke > 0) {
    ctx.save(); ctx.globalAlpha = 0.9;
    const puffs = [[0, -180, 55], [-60, -230, 48], [60, -230, 48], [-110, -280, 55], [110, -280, 55], [0, -310, 60], [-160, -330, 45], [160, -330, 45]];
    for (const [px, py, pr] of puffs) {
      const r = pr * (0.5 + 0.5 * smoke);
      cut(P_circ(px, py, r), P.stone, { shadow: 0.3, edge: 3 });
    }
    ctx.restore();
  }
  ctx.restore();
}

// Pompeii: square walls, a forum and small houses. buried 0..1 covers the
// town in a grey ash mound and hides its roofs.
function pompeiiTown(x, y, s = 1, buried = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-70, -55, 140, 110, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-70, -55, 140, 110);
  for (const [tx, ty] of [[-70, -55], [70, -55], [-70, 55], [70, 55]]) cut(P_circ(tx, ty, 12), P.stoneDark, { shadow: 0.5, edge: 3 });
  if (buried <= 0) {
    cut(P_rr(-45, -30, 40, 30, 4), P.stone, { shadow: 0.4, edge: 3 });
    cut(P_rr(5, -30, 40, 30, 4), P.stone, { shadow: 0.4, edge: 3 });
    cut(P_poly([[-45, -30], [-25, -48], [-5, -30]]), P.crimson, { shadow: 0.4, edge: 2 });
    cut(P_poly([[5, -30], [25, -48], [45, -30]]), P.crimson, { shadow: 0.4, edge: 2 });
    cut(P_rr(-20, 5, 40, 35, 4), P.gold, { shadow: 0.4, edge: 3 });
  } else {
    ctx.save(); ctx.globalAlpha = 0.95;
    cut(P_poly([[-78, 55], [-60, -10], [0, -38], [60, -10], [78, 55]]), P.stone, { shadow: 0.5, edge: 4 });
    ctx.restore();
  }
  ctx.restore();
}

// Falling ash: grey dots drifting down over the map, density by p.
function ashFall(p, t) {
  ctx.save();
  for (let i = 0; i < 40; i++) {
    const ax = 90 + ((i * 173 + t * 12) % 900);
    const ay = 480 + ((i * 211 + t * 160) % 940);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.45 * p;
    circle(ax, ay, 4 + (i % 3), P.stoneDark);
    ctx.restore();
  }
  ctx.restore();
}

// The pyroclastic surge: a dark rolling cloud sweeping in from Vesuvius.
function surgeCloud(p) {
  ctx.save(); ctx.globalAlpha = 0.85 * p;
  const cx = lerp(700, 470, p);
  for (const [ox, oy, r] of [[0, 0, 120], [-90, 30, 90], [90, 30, 90], [-40, -70, 80], [50, -60, 80]]) {
    cut(P_circ(cx + ox, 1010 + oy, r), '#6E5A48', { shadow: 0.4, edge: 3 });
  }
  ctx.restore();
}

// A small Roman house, used for the streets the diggers uncover.
function house(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-30, -20, 60, 40, 4), P.stone, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-34, -20], [0, -46], [34, -20]]), P.crimson, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, smoke and slips.
// buried 0..1 buries Pompeii under ash; dark 0..1 darkens the sky.
function pompeiiMap(o = {}) {
  const { buried = 0, dark = 0, smoke = 0, townLabel = true } = o;
  K.parchment(7);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(MISENUM), P.land, { shadow: 0.7, edge: 5 });
  K.label('MISENUM', 205, 575, 18);
  cut(P_poly(LAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('BAY OF NAPLES', 250, 1250, 20);
  K.label('NAPLES', 500, 555, 20);
  circle(500, 600, 8, P.crimson);
  K.label('HERCULANEUM', 520, 735, 18);
  circle(520, 780, 8, P.crimson);
  volcano(700, 900, 1, smoke);
  K.label('VESUVIUS', 700, 1080, 22);
  pompeiiTown(470, 1050, 1, buried);
  if (townLabel) K.label('POMPEII', 470, 1160, 22);
  K.compass(900, 1330, 0.5);
  if (dark > 0) {
    ctx.save(); ctx.globalAlpha = 0.35 * dark; ctx.fillStyle = '#3E2C1E'; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In seventy-nine, a mountain watched a busy Roman city.
  { const st = Wd('busy', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Bay of Naples, Vesuvius quiet, Pompeii by the shore', draw(lt, d, t) {
      pompeiiMap();
      // market life: figures around Pompeii
      K.figure({ x: 380, y: 1130, h: 170, role: 'merchant', dir: 1, walk: t * 4 });
      K.figure({ x: 560, y: 1140, h: 160, role: 'worker', dir: -1, walk: t * 4 + 1 });
      K.figure({ x: 470, y: 1180, h: 150, role: 'guard', dir: 1 });
      if (lt > st) K.slip('A BUSY ROMAN CITY', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Pompeii was full of markets and temples, thousands of lives.
  { const st = cut_(1), th = Wd('thousands', 1) - st;
    add({ id: 'S02', at: st, cam: [470, 1080], zoom: 0.14, note: 'close on Pompeii, houses and a temple, figures crowd the streets', draw(lt, d, t) {
      pompeiiMap();
      house(350, 1240, 0.9);
      house(600, 1240, 0.9);
      house(350, 950, 0.8);
      K.figure({ x: 420, y: 1200, h: 170, role: 'merchant', dir: 1, arm: 30 });
      K.figure({ x: 540, y: 1200, h: 170, role: 'queen', dir: -1 });
      K.figure({ x: 650, y: 1180, h: 160, role: 'worker', dir: 1, walk: t * 5 });
      if (lt > th) K.slip('THOUSANDS OF LIVES', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 3 · Then one morning, the mountain woke, and the sky turned black.
  { const st = cut_(2), bl = Wd('black', 2) - st;
    add({ id: 'S03', at: st, cam: [620, 950], zoom: 0.12, note: 'smoke column rises from Vesuvius, the sky darkens over the bay', draw(lt, d, t) {
      pompeiiMap({ dark: eio(seg(lt, 0.2, 0.8)), smoke: eob(seg(lt, 0.1, 0.6)) });
      if (lt > bl) K.slip('THE SKY TURNED BLACK', 540, 1490, eob(seg(lt, bl, bl + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'rumble', { dur: 1.2, gain: 0.6 }); cue(st + bl, 'pop'); }

  // 4 · Pliny the Younger watched a cloud rise like a pine tree.
  { const st = cut_(3), pi = Wd('pine', 3) - st;
    add({ id: 'S04', at: st, cam: [450, 750], zoom: 0.13, note: 'Pliny at Misenum across the bay, the pine-tree cloud over Vesuvius, 79 AD ribbon', draw(lt, d, t) {
      pompeiiMap({ smoke: 1 });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 210, y: 700, h: 280, role: 'scholar', dir: 1, arm: 45 });
      ctx.restore();
      // the pine-tree cloud: tall trunk, spreading branches
      ctx.save(); ctx.globalAlpha = 0.85;
      cut(P_rr(680, 640, 40, 130, 10), P.stone, { shadow: 0.4, edge: 3 });
      cut(P_circ(620, 620, 55), P.stone, { shadow: 0.4, edge: 3 });
      cut(P_circ(780, 620, 55), P.stone, { shadow: 0.4, edge: 3 });
      cut(P_circ(700, 580, 60), P.stoneDark, { shadow: 0.4, edge: 3 });
      ctx.restore();
      K.ribbon('79 AD', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > pi) K.slip('A PINE TREE', 540, 1490, eob(seg(lt, pi, pi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pi, 'pop'); }

  // 5 · Ash and stone rained for hours, and roofs began to fall.
  { const st = cut_(4), fa = Wd('fall', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.12, note: 'ash falls thick over Pompeii, roofs sag under the weight', draw(lt, d, t) {
      pompeiiMap({ dark: 0.5, smoke: 1 });
      ashFall(eio(clamp(lt / (d * 0.9))), t);
      // a roof tile slipping off a house
      const ry = 1020 + eio(seg(lt, 0.3, 0.8)) * 60;
      ctx.save(); ctx.translate(500, ry); ctx.rotate(eio(seg(lt, 0.3, 0.8)) * 0.6);
      cut(P_rr(-24, -10, 48, 20, 3), P.crimson, { shadow: 0.4, edge: 2 });
      ctx.restore();
      if (lt > fa) K.slip('ROOFS BEGAN TO FALL', 540, 1490, eob(seg(lt, fa, fa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'thud'); }

  // 6 · Thousands fled, but many stayed, clutching what they loved.
  { const st = cut_(5), st2 = Wd('stayed', 5) - st;
    add({ id: 'S06', at: st, cam: [400, 1150], zoom: 0.13, note: 'figures flee along the road from Pompeii, others stay by their doors', draw(lt, d, t) {
      pompeiiMap({ dark: 0.5, smoke: 1 });
      ashFall(0.7, t);
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) { const [sx, sy] = pathPt(FLEE_ROUTE, pp); K.figure({ x: sx, y: sy + 20, h: 170, role: 'worker', dir: -1, walk: t * 9 }); }
      }
      // one who stayed, holding a small bundle
      K.figure({ x: 560, y: 1130, h: 180, role: 'merchant', dir: -1, arm: 55 });
      circle(585, 1050, 14, P.gold);
      if (lt > st2) K.slip('MANY STAYED', 540, 1490, eob(seg(lt, st2, st2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + st2, 'pop'); }

  // 7 · Before dawn, a burning wind swept the city.
  { const st = cut_(6), wi = Wd('wind', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.11, note: 'the dark surge rolls down from Vesuvius and swallows Pompeii', draw(lt, d, t) {
      pompeiiMap({ dark: 0.7, smoke: 1 });
      surgeCloud(eio(clamp(lt / (d * 0.8))));
      if (lt > wi) K.slip('A BURNING WIND', 540, 1490, eob(seg(lt, wi, wi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'rumble', { dur: 1.4, gain: 0.7 }); cue(st + wi, 'thud'); }

  // 8 · Pompeii was buried under ash, and the world forgot it.
  { const st = cut_(7), fo = Wd('forgot', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1000], zoom: 0.12, note: 'the town is gone under a smooth grey mound, only Vesuvius stands above it', draw(lt, d, t) {
      pompeiiMap({ buried: eob(seg(lt, 0.1, 0.6)), townLabel: false });
      K.label('POMPEII', 470, 1160, 22);
      if (lt > fo) K.slip('THE WORLD FORGOT', 540, 1490, eob(seg(lt, fo, fo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 9 · For seventeen centuries, no one knew the city was there.
  { const st = cut_(8), ce = Wd('centuries', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 79 to 1748 stretches across the buried map, the mound stays still', draw(lt, d, t) {
      pompeiiMap({ buried: 1, townLabel: false });
      K.label('POMPEII', 470, 1160, 22);
      K.timeline([79, 500, 1000, 1500, 1748], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 4);
      if (lt > ce) K.slip('SEVENTEEN CENTURIES', 540, 1490, eob(seg(lt, ce, ce + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ce, 'pop'); }

  // 10 · Then, in seventeen forty-eight, diggers found streets and homes.
  { const st = cut_(9), di = Wd('seventeen', 9) - st;
    add({ id: 'S10', at: st, cam: [470, 1100], zoom: 0.14, note: 'diggers with shovels uncover houses and a street, 1748 ribbon', draw(lt, d, t) {
      pompeiiMap({ buried: 1 - eob(seg(lt, 0.2, 0.7)), townLabel: false });
      house(350, 1240, eob(seg(lt, 0.2, 0.5)));
      house(600, 1240, eob(seg(lt, 0.35, 0.65)));
      K.figure({ x: 420, y: 1200, h: 200, role: 'worker', dir: 1, arm: 60 });
      K.figure({ x: 620, y: 1210, h: 190, role: 'worker', dir: -1, arm: 40 });
      // shovels
      line([[430, 1150], [400, 1220]], P.ink, 6);
      line([[610, 1160], [640, 1225]], P.ink, 6);
      K.ribbon('1748', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > di) K.slip('DIGGERS FOUND IT', 540, 1490, eob(seg(lt, di, di + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop'); }

  // 11 · The ash had kept bread, frescoes, even footprints.
  { const st = cut_(10), br = Wd('bread', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1100], zoom: 0.13, note: 'a loaf of bread, a painted fresco and footprints in the ash, preserved', draw(lt, d, t) {
      pompeiiMap({ buried: 0 });
      // a loaf of bread on a table
      cut(P_rr(300, 1150, 120, 40, 10), P.sepia, { shadow: 0.6, edge: 3 });
      cut(P_circ(360, 1130, 34), '#B98A4A', { shadow: 0.5, edge: 3 });
      // a fresco: red panel with a gold figure
      cut(P_rr(600, 1060, 140, 110, 6), P.crimson, { shadow: 0.6, edge: 4 });
      K.figure({ x: 670, y: 1140, h: 90, role: 'queen', dir: 1 });
      // footprints in the ash
      for (let i = 0; i < 4; i++) {
        ell(480 + i * 40, 1300 + (i % 2) * 12, 12, 20, P.stoneDark);
      }
      if (lt > br) K.slip('BREAD, FRESCOES, FOOTPRINTS', 540, 1490, eob(seg(lt, br, br + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }

  // 12 · So remember, a city can die in a day, yet never vanish.
  { const st = cut_(11), va = Wd('vanish', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, Pompeii stands again under Vesuvius, a gold seal settles', draw(lt, d, t) {
      pompeiiMap();
      K.seal(880, 400, lt > va ? eob(seg(lt, va, va + 0.3)) * 1.1 : 0, 'P');
      if (lt > va) K.slip('NEVER TRULY VANISH', 540, 1490, eob(seg(lt, va, va + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + va, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
