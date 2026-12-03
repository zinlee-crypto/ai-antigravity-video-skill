// PEPSI TRADED SODA FOR WARSHIPS — AND BRIEFLY OWNED A NAVY. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of the Atlantic: America top-left, the Soviet Union top-right, the ocean
// between them. A soda bottle crosses the sea, vodka pays for it, and in
// 1989 Moscow pays in warships instead — seventeen submarines and three
// surface ships, sold for scrap. The "sixth-largest navy" line is told as
// a joke, because that is what it was: Pepsi never commanded a fleet.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. America sits
// top-left, the Soviet Union top-right, the Atlantic between them. The
// bottle route runs from America to Moscow; the scrap route runs back
// west toward the Swedish scrapyards.
const AMERICA = [[95, 490], [390, 490], [430, 640], [360, 800], [210, 820], [95, 690]];
const USSR = [[640, 490], [995, 490], [1005, 720], [940, 860], [790, 830], [650, 700]];
const BOTTLE_ROUTE = [[400, 640], [520, 600], [640, 620]];
const SCRAP_ROUTE = [[700, 700], [520, 620], [380, 560]];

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

// A cut-paper soda bottle: cap, neck, body, white label band, red dot.
function bottle(x, y, s, body, capColor) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-14, -110, 28, 22, 4), capColor, { shadow: 0.4, edge: 3 });
  cut(P_rr(-12, -88, 24, 30, 4), body, { shadow: 0.4, edge: 3 });
  cut(P_rr(-34, -58, 68, 120, 16), body, { shadow: 0.6, edge: 4 });
  cut(P_rr(-34, -10, 68, 44, 6), P.edge, { shadow: 0.3, edge: 2 });
  circle(0, 12, 14, P.crimson);
  ctx.restore();
}

// A cut-paper submarine: grey hull, conning tower, periscope, portholes.
function submarine(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 90, 26, P.stoneDark);
  cut(P_rr(-14, -52, 28, 30, 6), P.stoneDark, { shadow: 0.5, edge: 3 });
  line([[0, -52], [0, -70]], P.ink, 4);
  circle(70, 0, 8, P.ink);
  circle(40, 0, 8, P.ink);
  ctx.restore();
}

// A gold coin with a pale centre.
function coin(x, y, r) {
  cut(P_circ(x, y, r), P.gold, { shadow: 0.5, edge: 3 });
  circle(x, y, r * 0.55, P.parch);
}

// The base map. Drawn once per shot; shots add bottles, ships and slips.
function pepsiMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(AMERICA), P.land, { shadow: 0.7, edge: 5 });
  K.label('AMERICA', 260, 560, 24);
  cut(P_poly(USSR), P.land, { shadow: 0.7, edge: 5 });
  K.label('SOVIET UNION', 830, 560, 24);
  circle(800, 640, 9, P.crimson);
  if (cityLabels) K.label('MOSCOW', 800, 690, 18);
  K.label('ATLANTIC OCEAN', 520, 1350, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if a soda company owned a navy?
  { const st = Wd('soda', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Atlantic, a giant Pepsi bottle floats over the ocean, fizz bubbles rise', draw(lt, d, t) {
      pepsiMap();
      bottle(540, 950, 1.6, P.royal, P.crimson);
      // fizz bubbles rising from the bottle
      for (let i = 0; i < 6; i++) {
        const bx = 540 + Math.sin(t * 3 + i * 1.7) * 70;
        const by = 830 - ((t * 60 + i * 47) % 220);
        ctx.save(); ctx.globalAlpha = 0.85; circle(bx, by, 9, P.edge); ctx.restore();
      }
      if (lt > st) K.slip('A SODA COMPANY', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In nineteen seventy-two, Pepsi became the Soviet Union's first American soft drink.
  { const st = cut_(1), se = Wd('seventy', 1) - st;
    add({ id: 'S02', at: st, cam: [700, 700], zoom: 0.14, note: 'a Pepsi bottle travels the dashed route from America to Moscow, 1972 ribbon', draw(lt, d, t) {
      pepsiMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(BOTTLE_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [bx, by] = pathPt(BOTTLE_ROUTE, clamp(p - 0.08));
      if (p > 0.05) bottle(bx, by, 0.9, P.royal, P.crimson);
      K.figure({ x: 800, y: 760, h: 220, role: 'merchant', dir: -1, arm: 40 });
      K.ribbon('1972', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > se) K.slip('FIRST IN THE USSR', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 3 · But Soviet money was worthless abroad, so Pepsi took vodka.
  { const st = cut_(2), vo = Wd('vodka', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'a ruble coin with a red cross over it, a green vodka bottle pops up beside it', draw(lt, d, t) {
      pepsiMap();
      // the worthless ruble: a gold coin crossed out in red
      coin(430, 950, 80);
      ctx.save(); ctx.globalAlpha = 0.9;
      line([[380, 900], [480, 1000]], P.crimson, 12);
      line([[480, 900], [380, 1000]], P.crimson, 12);
      ctx.restore();
      const bs = eob(seg(lt, 0.2, 0.55));
      ctx.save(); ctx.globalAlpha = bs;
      bottle(660, 950, 1.1, P.forest, P.gold);
      ctx.restore();
      if (lt > vo) K.slip('PAID IN VODKA', 540, 1490, eob(seg(lt, vo, vo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + vo, 'pop'); }

  // 4 · For every bottle, Russia paid with Stolichnaya vodka.
  { const st = cut_(3), so = Wd('stolichnaya', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.13, note: 'a Pepsi bottle and a vodka bottle swap places across the Atlantic, arrows both ways', draw(lt, d, t) {
      pepsiMap();
      const p = eio(clamp(lt / (d * 0.8)));
      const [px, py] = pathPt(BOTTLE_ROUTE, p);
      bottle(px, py, 0.8, P.royal, P.crimson);
      const [vx, vy] = pathPt(BOTTLE_ROUTE, 1 - p);
      bottle(vx, vy, 0.8, P.forest, P.gold);
      K.dashedRoute(BOTTLE_ROUTE, 1);
      if (lt > so) K.slip('BOTTLE FOR BOTTLE', 540, 1490, eob(seg(lt, so, so + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + so, 'pop'); }

  // 5 · A billion servings a year. Vodka could not keep up.
  { const st = cut_(4), bi = Wd('billion', 4) - st;
    add({ id: 'S05', at: st, cam: [800, 750], zoom: 0.13, note: 'a thirsty crowd in Moscow, bottles everywhere, one empty vodka bottle tipped over', draw(lt, d, t) {
      pepsiMap();
      K.figure({ x: 700, y: 800, h: 220, role: 'worker', dir: 1, arm: 50 });
      K.figure({ x: 830, y: 810, h: 210, role: 'merchant', dir: -1, arm: 45 });
      K.figure({ x: 920, y: 820, h: 190, role: 'guard', dir: -1 });
      bottle(700, 700, 0.6, P.royal, P.crimson);
      bottle(830, 695, 0.6, P.royal, P.crimson);
      // one empty vodka bottle, tipped over
      ctx.save(); ctx.translate(920, 720); ctx.rotate(1.35);
      bottle(0, 0, 0.55, P.forest, P.gold);
      ctx.restore();
      if (lt > bi) K.slip('A BILLION SERVINGS', 540, 1490, eob(seg(lt, bi, bi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bi, 'pop'); }

  // 6 · So in nineteen eighty-nine, Moscow offered something stranger: warships.
  { const st = cut_(5), wa = Wd('warships', 5) - st;
    add({ id: 'S06', at: st, cam: [800, 700], zoom: 0.13, note: '1989 ribbon, grey submarine silhouettes slide in from the Soviet side', draw(lt, d, t) {
      pepsiMap();
      K.ribbon('1989', 540, 340, eob(seg(lt, 0.15, 0.45)));
      const p = eio(clamp(lt / (d * 0.85)));
      const sx = lerp(1080, 780, p);
      submarine(sx, 760, 0.9, -1);
      submarine(lerp(1120, 860, clamp(p - 0.15)), 880, 0.8, -1);
      if (lt > wa) K.slip('MOSCOW OFFERED WARSHIPS', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + wa, 'pop'); }

  // 7 · Seventeen submarines, a cruiser, a frigate, and a destroyer.
  { const st = cut_(6), se = Wd('seventeen', 6) - st;
    add({ id: 'S07', at: st, cam: [700, 800], zoom: 0.12, note: 'three submarines and three paper warships on the sea, a big gold 17 above them', draw(lt, d, t) {
      pepsiMap({ cityLabels: false });
      submarine(500, 760, 0.8, 1);
      submarine(500, 880, 0.7, 1);
      submarine(500, 990, 0.6, 1);
      K.ship(820, 760, 0.22, 0.05);
      K.ship(830, 880, 0.2, -0.05);
      K.ship(820, 990, 0.18, 0.04);
      K.label('17', 660, 700, 90, P.gold);
      K.label('SUBMARINES', 660, 770, 22);
      if (lt > se) K.slip('SEVENTEEN SUBMARINES', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop'); }

  // 8 · Pepsi paid a hundred and fifty thousand dollars for each submarine.
  { const st = cut_(7), fi = Wd('fifty', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.14, note: 'a submarine with a pile of gold coins beside it, a price tag pops up', draw(lt, d, t) {
      pepsiMap();
      submarine(480, 950, 1.1, 1);
      coin(700, 1000, 42);
      coin(760, 1020, 36);
      coin(730, 950, 30);
      coin(790, 960, 26);
      if (lt > fi) K.slip('$150,000 EACH', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 9 · It never sailed one. It sold them all for scrap.
  { const st = cut_(8), sc = Wd('scrap', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.11, note: 'the ships sail west along a dashed route and fade, gold coins appear in their place', draw(lt, d, t) {
      pepsiMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(SCRAP_ROUTE, p);
      if (p > 0.05) headAt(head, P.gold, 1);
      const [sx, sy] = pathPt(SCRAP_ROUTE, p);
      ctx.save(); ctx.globalAlpha = 1 - p * 0.8;
      submarine(sx, sy, 0.8, -1);
      ctx.restore();
      const cs = eob(seg(lt, 0.5, 0.85));
      ctx.save(); ctx.globalAlpha = cs;
      coin(420, 560, 34);
      coin(360, 600, 28);
      ctx.restore();
      if (lt > sc) K.slip('SOLD FOR SCRAP', 540, 1490, eob(seg(lt, sc, sc + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + sc, 'pop'); }

  // 10 · The joke spread worldwide: Pepsi owned the sixth-largest navy.
  // (Told as a joke on purpose — the "sixth-largest navy" claim is a myth;
  // Pepsi never commanded a fleet. The wax seal with a 6 is the punchline.)
  { const st = cut_(9), jo = Wd('joke', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'a giant wax seal stamped with a 6, a laughing merchant beside it, the ships are gone', draw(lt, d, t) {
      pepsiMap();
      K.seal(540, 900, eob(seg(lt, 0.1, 0.5)) * 1.4, '6');
      K.figure({ x: 830, y: 980, h: 230, role: 'merchant', dir: -1, arm: 55 });
      if (lt > jo) K.slip('JUST A JOKE', 540, 1490, eob(seg(lt, jo, jo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + jo, 'pop'); }

  // 11 · A year later, a deal worth three billion, the biggest ever.
  { const st = cut_(10), bi = Wd('billion', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.12, note: '1990 ribbon, new oil tankers sail in and a mountain of gold coins grows', draw(lt, d, t) {
      pepsiMap();
      K.ribbon('1990', 540, 340, eob(seg(lt, 0.15, 0.45)));
      const p = eio(clamp(lt / (d * 0.8)));
      const [tx, ty] = pathPt(BOTTLE_ROUTE, p);
      K.ship(tx, ty, 0.3, 0.05);
      coin(540, 1080, 46);
      coin(610, 1100, 38);
      coin(470, 1100, 36);
      coin(575, 1020, 30);
      if (lt > bi) K.slip('THREE BILLION DOLLARS', 540, 1490, eob(seg(lt, bi, bi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.7 }); cue(st + bi, 'pop'); }

  // 12 · So remember, the Cold War ended with soda, vodka, and scrap.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, a Pepsi bottle, a vodka bottle and a gold coin sit side by side', draw(lt, d, t) {
      pepsiMap({ cityLabels: false });
      bottle(420, 1000, 0.9, P.royal, P.crimson);
      bottle(540, 1000, 0.9, P.forest, P.gold);
      coin(660, 1010, 44);
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'P');
      if (lt > re) K.slip('SODA, VODKA, SCRAP', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
