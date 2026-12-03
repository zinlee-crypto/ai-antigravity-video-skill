// ROANOKE: 115 PEOPLE VANISHED. THE ONLY CLUE WAS A SINGLE WORD. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of the Atlantic in 1587–1590: England top-left, the ocean in the middle,
// the North Carolina coast on the right, Roanoke Island just off the coast,
// and Croatoan Island to the south. English families land, their governor
// sails home for supplies, war keeps him away three years, and when he
// returns the settlement is empty — one word carved in a post, three letters
// in a tree, no cross, no bodies, no answer.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. England is the
// small land top-left, the North Carolina coast is the land on the right,
// Roanoke Island sits just off the coast at (650,845), Croatoan Island lies
// to the south at (560,1130), and the Atlantic fills the middle.
const ENGLAND = [[120, 500], [300, 490], [330, 560], [200, 600], [120, 560]];
const COAST = [[700, 470], [1010, 470], [1010, 1430], [700, 1430], [660, 1200], [680, 1000], [640, 800], [660, 600], [700, 520]];
const ROANOKE = [[600, 800], [680, 790], [700, 850], [660, 900], [600, 870]];
const CROATOAN = [[480, 1120], [620, 1100], [640, 1140], [500, 1160]];
const VOYAGE = [[330, 560], [450, 650], [560, 750], [630, 820]];
const SOUTH_ROUTE = [[650, 900], [620, 1000], [580, 1100]];
const RETURN_ROUTE = [[630, 820], [560, 750], [450, 650], [330, 560]];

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

// The Roanoke settlement: a wooden palisade square with houses inside.
// empty=true leaves the houses standing but takes the people away.
function colony(x, y, s = 1, empty = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = P.sepia; ctx.lineWidth = 7; ctx.strokeRect(-55, -55, 110, 110);
  for (let i = -2; i <= 2; i++) {
    line([[-55 + i * 22, -55], [-55 + i * 22, -70]], P.sepia, 5);
  }
  cut(P_rr(-38, -30, 34, 28, 4), P.stone, { shadow: 0.4, edge: 3 });
  cut(P_rr(4, -30, 34, 28, 4), P.stone, { shadow: 0.4, edge: 3 });
  cut(P_poly([[-38, -30], [-21, -46], [-4, -30]]), P.crimson, { shadow: 0.4, edge: 2 });
  cut(P_poly([[4, -30], [21, -46], [38, -30]]), P.crimson, { shadow: 0.4, edge: 2 });
  cut(P_rr(-18, 5, 36, 30, 4), P.gold, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A tall wooden post with a word carved across it.
function carvedPost(x, y, word, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-16, -130, 32, 260, 6), '#6B4A2E', { shadow: 0.7, edge: 4 });
  cut(P_circ(0, -130, 16), '#6B4A2E', { shadow: 0.4, edge: 3 });
  ctx.restore();
  K.label(word, x, y - 10, 34, P.ink);
}

// A bare tree with letters carved on its trunk.
function carvedTree(x, y, word, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -140]], '#5E4630', 12);
  line([[0, -80], [-55, -140]], '#5E4630', 7);
  line([[0, -100], [50, -160]], '#5E4630', 7);
  line([[0, -120], [-20, -180]], '#5E4630', 6);
  ctx.restore();
  K.label(word, x, y - 60, 30, P.ink);
}

// Storm clouds over the sea.
function stormClouds(p, t) {
  ctx.save(); ctx.globalAlpha = 0.8 * p;
  for (let i = 0; i < 5; i++) {
    const cx = 250 + i * 130 + Math.sin(t + i) * 12;
    cut(P_circ(cx, 700 + (i % 2) * 50, 70), '#6E5A48', { shadow: 0.4, edge: 3 });
  }
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// empty=true shows the settlement with no people; armada=true adds Spanish ships.
function roanokeMap(o = {}) {
  const { empty = false, armada = false } = o;
  K.parchment(9);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ENGLAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('ENGLAND', 220, 550, 20);
  cut(P_poly(COAST), P.land, { shadow: 0.7, edge: 5 });
  K.label('NORTH CAROLINA', 860, 700, 18);
  cut(P_poly(ROANOKE), P.land, { shadow: 0.7, edge: 5 });
  colony(650, 845, 1, empty);
  K.label('ROANOKE', 650, 950, 20);
  cut(P_poly(CROATOAN), P.land, { shadow: 0.7, edge: 5 });
  K.label('CROATOAN', 560, 1180, 18);
  K.label('ATLANTIC OCEAN', 380, 1300, 20);
  if (armada) {
    K.ship(300, 800, 0.28, 0.1);
    K.ship(420, 880, 0.28, -0.08);
    K.ship(350, 980, 0.24, 0.15);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In fifteen eighty-seven, English families crossed an ocean for a home.
  { const st = Wd('home', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Atlantic, a ship sails from England toward Roanoke', draw(lt, d, t) {
      roanokeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(VOYAGE, p);
      K.ship(sx, sy, 0.3, clamp(sa, -0.2, 0.2));
      K.dashedRoute(VOYAGE, p);
      if (lt > st) K.slip('A NEW HOME', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); cue(0, 'slide', { dur: 1.6, gain: 0.6 }); }

  // 2 · One hundred fifteen settlers landed on Roanoke Island.
  { const st = cut_(1), fi = Wd('fifteen', 1) - st;
    add({ id: 'S02', at: st, cam: [650, 850], zoom: 0.14, note: 'close on Roanoke Island, the palisade rises, families gather', draw(lt, d, t) {
      roanokeMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 560, y: 920, h: 180, role: 'merchant', dir: 1, walk: t * 4 });
      K.figure({ x: 740, y: 920, h: 180, role: 'queen', dir: -1 });
      K.figure({ x: 650, y: 950, h: 150, role: 'worker', dir: 1 });
      ctx.restore();
      K.ribbon('1587', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > fi) K.slip('ONE HUNDRED FIFTEEN', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 3 · Governor John White sailed back to England for supplies.
  { const st = cut_(2), su = Wd('supplies', 2) - st;
    add({ id: 'S03', at: st, cam: [500, 700], zoom: 0.12, note: 'John White stands on Roanoke as his ship turns back toward England', draw(lt, d, t) {
      roanokeMap();
      K.figure({ x: 650, y: 920, h: 220, role: 'scholar', dir: 1, arm: 40 });
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(RETURN_ROUTE, p);
      K.ship(sx, sy, 0.28, clamp(sa, -0.2, 0.2));
      K.dashedRoute(RETURN_ROUTE, p);
      if (lt > su) K.slip('SAILED FOR SUPPLIES', 540, 1490, eob(seg(lt, su, su + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.6 }); cue(st + su, 'pop'); }

  // 4 · War with Spain kept ships home for three long years.
  { const st = cut_(3), ye = Wd('years', 3) - st;
    add({ id: 'S04', at: st, cam: [400, 800], zoom: 0.12, note: 'Spanish Armada ships fill the Atlantic, England holds its fleet, 1588 ribbon', draw(lt, d, t) {
      roanokeMap({ armada: true });
      // crossed swords over the sea: war blocks the way home
      ctx.save(); ctx.translate(450, 850); ctx.scale(eob(seg(lt, 0.1, 0.4)), eob(seg(lt, 0.1, 0.4)));
      line([[-70, -60], [70, 60]], P.ink, 9);
      line([[70, -60], [-70, 60]], P.ink, 9);
      ctx.restore();
      K.ribbon('1588', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ye) K.slip('THREE LONG YEARS', 540, 1490, eob(seg(lt, ye, ye + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ye, 'thud'); }

  // 5 · In fifteen ninety, White returned to an empty settlement.
  { const st = cut_(4), em = Wd('empty', 4) - st;
    add({ id: 'S05', at: st, cam: [650, 850], zoom: 0.14, note: 'White steps ashore on Roanoke, the palisade stands but no one is there', draw(lt, d, t) {
      roanokeMap({ empty: true });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 560, y: 950, h: 220, role: 'scholar', dir: 1, arm: 55 });
      ctx.restore();
      K.ribbon('1590', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > em) K.slip('AN EMPTY SETTLEMENT', 540, 1490, eob(seg(lt, em, em + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + em, 'pop'); }

  // 6 · No people, no bodies, no sign of battle, only silence.
  { const st = cut_(5), si = Wd('silence', 5) - st;
    add({ id: 'S06', at: st, cam: [650, 850], zoom: 0.13, note: 'the empty palisade, houses standing, no smoke, no footprints, only silence', draw(lt, d, t) {
      roanokeMap({ empty: true });
      // an abandoned house door, ajar
      ctx.save(); ctx.globalAlpha = 0.6 + 0.2 * Math.sin(t * 1.5);
      cut(P_rr(636, 872, 28, 34, 3), P.ink, { shadow: 0.3, edge: 2 });
      ctx.restore();
      if (lt > si) K.slip('ONLY SILENCE', 540, 1490, eob(seg(lt, si, si + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + si, 'pop'); }

  // 7 · But one word was carved in a post: CROATOAN.
  { const st = cut_(6), cr = Wd('croatoan', 6) - st;
    add({ id: 'S07', at: st, cam: [650, 850], zoom: 0.15, note: 'close on the palisade post, the word CROATOAN carved across it', draw(lt, d, t) {
      roanokeMap({ empty: true });
      const sc = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = sc;
      carvedPost(650, 1000, 'CROATOAN', 1.4);
      ctx.restore();
      if (lt > cr) K.slip('CROATOAN', 540, 1490, eob(seg(lt, cr, cr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'pop'); }

  // 8 · Three letters, C-R-O, carved in a nearby tree.
  { const st = cut_(7), le = Wd('letters', 7) - st;
    add({ id: 'S08', at: st, cam: [650, 850], zoom: 0.14, note: 'a bare tree beside the palisade, C-R-O carved on its trunk', draw(lt, d, t) {
      roanokeMap({ empty: true });
      const sc = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = sc;
      carvedTree(780, 980, 'C-R-O', 1.1);
      ctx.restore();
      if (lt > le) K.slip('C-R-O', 540, 1490, eob(seg(lt, le, le + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + le, 'pop'); }

  // 9 · White told them: carve where you go, add a cross in danger.
  { const st = cut_(8), cr2 = Wd('cross', 8) - st;
    add({ id: 'S09', at: st, cam: [650, 850], zoom: 0.14, note: 'the post again, a cross that should have been there fades away — there is none', draw(lt, d, t) {
      roanokeMap({ empty: true });
      carvedPost(650, 1000, 'CROATOAN', 1.2);
      // the cross that was never carved: a faint outline that fades out
      const fade = 1 - eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.globalAlpha = 0.7 * fade;
      line([[650, 800], [650, 880]], P.gold, 8);
      line([[620, 820], [680, 820]], P.gold, 8);
      ctx.restore();
      if (lt > cr2) K.slip('NO CROSS, NO DANGER SIGN', 540, 1490, eob(seg(lt, cr2, cr2 + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + cr2, 'pop'); }

  // 10 · There was no cross, so White believed they had moved in peace.
  { const st = cut_(9), pe = Wd('peace', 9) - st;
    add({ id: 'S10', at: st, cam: [600, 1000], zoom: 0.12, note: 'a dashed route turns south from Roanoke toward Croatoan Island, White looks hopeful', draw(lt, d, t) {
      roanokeMap({ empty: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(SOUTH_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      K.figure({ x: 650, y: 920, h: 200, role: 'scholar', dir: 1, arm: 45 });
      if (lt > pe) K.slip('MOVED IN PEACE', 540, 1490, eob(seg(lt, pe, pe + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + pe, 'pop'); }

  // 11 · Storms stopped him from sailing south to search for them.
  { const st = cut_(10), st3 = Wd('stopped', 10) - st;
    add({ id: 'S11', at: st, cam: [450, 800], zoom: 0.12, note: 'storm clouds roll over the Atlantic, White’s ship is tossed and turns back', draw(lt, d, t) {
      roanokeMap({ empty: true });
      stormClouds(eio(clamp(lt / (d * 0.8))), t);
      const bob = Math.sin(t * 3) * 14;
      const tilt = Math.sin(t * 2) * 0.18;
      K.ship(450, 850 + bob, 0.3, tilt);
      if (lt > st3) K.slip('STORMS STOPPED HIM', 540, 1490, eob(seg(lt, st3, st3 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'rumble', { dur: 1.2, gain: 0.6 }); cue(st + st3, 'thud'); }

  // 12 · So remember, they vanished, and no one knows why.
  { const st = cut_(11), kn = Wd('knows', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, Roanoke empty under a question mark, the mystery unsolved', draw(lt, d, t) {
      roanokeMap({ empty: true });
      K.seal(880, 400, lt > kn ? eob(seg(lt, kn, kn + 0.3)) * 1.1 : 0, '?');
      if (lt > kn) K.slip('NO ONE KNOWS WHY', 540, 1490, eob(seg(lt, kn, kn + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + kn, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
