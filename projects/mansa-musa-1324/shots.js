// HE GAVE AWAY SO MUCH GOLD, GOLD ITSELF LOST ITS VALUE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of Africa in 1324: Mali in the west, the Sahara in the middle, Egypt and
// the Nile on the right, the Mediterranean along the top, and Mecca off to
// the east. Mansa Musa's caravan crosses the desert, floods Cairo with gold,
// and the price of gold falls — from twenty-five silver coins to barely
// twenty-two — until he borrows gold back to lift it again.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The Mediterranean
// is the sea strip along the top, Mali is the green west, the Sahara fills
// the middle, Egypt is the land on the right with the Nile running down it,
// and the caravan route runs from Mali across the desert to Cairo.
const MALI = [[70, 700], [360, 660], [390, 1000], [300, 1260], [70, 1260]];
const EGYPT = [[640, 600], [1010, 600], [1010, 1300], [700, 1300], [620, 1000]];
const NILE = [[770, 600], [810, 600], [800, 1300], [760, 1300]];
const CARAVAN_ROUTE = [[280, 1050], [450, 980], [600, 880], [730, 780], [840, 710]];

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

// A camel: body, hump, neck and head, four legs.
function camel(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 55, 30, '#8A6A48');
  circle(0, -35, 18, '#8A6A48');
  line([[48, -10], [70, -45]], '#8A6A48', 12);
  circle(74, -50, 12, '#8A6A48');
  line([[-35, 20], [-35, 48]], P.ink, 6);
  line([[35, 20], [35, 48]], P.ink, 6);
  ctx.restore();
}

// A pyramid on the desert.
function pyramid(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-70, 0], [0, -90], [70, 0]]), P.stone, { shadow: 0.6, edge: 4 });
  ctx.restore();
}

// A balance scale: one gold coin on the left pan, n silver coins on the right.
function balanceScale(x, y, s, silverN) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -110], [0, 20]], P.ink, 7);
  line([[-95, -95], [95, -95]], P.ink, 6);
  line([[-95, -95], [-95, -40]], P.ink, 4);
  line([[95, -95], [95, -40]], P.ink, 4);
  cut(P_poly([[-125, -40], [-65, -40], [-95, -10]]), P.sepia, { shadow: 0.4, edge: 3 });
  cut(P_poly([[65, -40], [125, -40], [95, -10]]), P.sepia, { shadow: 0.4, edge: 3 });
  cut(P_circ(-95, -52, 14), P.gold, { shadow: 0.4, edge: 2 });
  for (let i = 0; i < silverN; i++) {
    const cx = 95 + (i % 3 - 1) * 16, cy = -52 - Math.floor(i / 3) * 16;
    cut(P_circ(cx, cy, 9), P.edge, { shadow: 0.3, edge: 2 });
  }
  ctx.restore();
}

// A gold coin pile: a small mound of gold circles.
function goldPile(x, y, n) {
  for (let i = 0; i < n; i++) {
    const cx = x + (i % 4) * 28, cy = y + Math.floor(i / 4) * 26;
    cut(P_circ(cx, cy, 11), P.gold, { shadow: 0.4, edge: 2 });
  }
}

// Cairo: small square walls on the Nile.
function cairoWalls(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-55, -55, 110, 110, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-55, -55, 110, 110);
  for (const [tx, ty] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) cut(P_circ(tx, ty, 14), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_rr(-20, -20, 40, 40, 4), P.stone, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function africaMap(o = {}) {
  const { pyramids = false } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = P.parchDark; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 110); ctx.restore();
  K.label('MEDITERRANEAN SEA', 540, 530, 20);
  cut(P_poly(MALI), P.forest, { shadow: 0.7, edge: 5 });
  K.label('MALI', 210, 950, 24);
  cut(P_poly(EGYPT), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(NILE), P.sea, { shadow: 0.4, edge: 4 });
  K.label('NILE', 785, 1100, 18);
  K.label('EGYPT', 900, 1050, 22);
  K.label('SAHARA', 500, 1150, 22);
  K.label('MECCA →', 930, 640, 18);
  if (pyramids) { pyramid(700, 900, 0.8); pyramid(830, 930, 0.6); }
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In thirteen twenty-four, Mali's king set out for Mecca.
  { const st = Wd('thirteen', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Africa, the caravan gathers in Mali, 1324 ribbon', draw(lt, d, t) {
      africaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [cx, cy] = pathPt(CARAVAN_ROUTE, p * 0.3);
      camel(cx, cy, 0.9);
      K.figure({ x: 250, y: 1080, h: 220, role: 'king', dir: 1, walk: t * 6 });
      K.ribbon('1324', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('THIRTEEN TWENTY-FOUR', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Mansa Musa ruled the richest gold lands on earth.
  { const st = cut_(1), go = Wd('gold', 1) - st;
    add({ id: 'S02', at: st, cam: [300, 950], zoom: 0.13, note: 'Mansa Musa in gold before the gold fields of Mali, coins piled at his feet', draw(lt, d, t) {
      africaMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 280, y: 1000, h: 300, role: 'king', dir: 1 });
      ctx.restore();
      // gold crown over the king
      ctx.save(); ctx.globalAlpha = ms;
      ctx.translate(280, 745);
      cut(P_poly([[-32, 12], [-32, -12], [-16, 2], [0, -16], [16, 2], [32, -12], [32, 12]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      goldPile(180, 1120, 8);
      goldPile(330, 1140, 8);
      if (lt > go) K.slip('RICHEST GOLD LANDS', 540, 1490, eob(seg(lt, go, go + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + go, 'pop'); }

  // 3 · His caravan stretched sixty thousand strong across the Sahara.
  { const st = cut_(2), si = Wd('sixty', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'a crimson route snakes across the Sahara, camels and figures march along it', draw(lt, d, t) {
      africaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CARAVAN_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.2);
        if (pp > 0) { const [sx, sy] = pathPt(CARAVAN_ROUTE, pp); camel(sx, sy - 10, 0.8); K.figure({ x: sx + 70, y: sy + 20, h: 150, role: 'worker', dir: 1, walk: t * 8 }); }
      }
      if (lt > si) K.slip('SIXTY THOUSAND', 540, 1490, eob(seg(lt, si, si + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + si, 'pop'); }

  // 4 · Camels carried gold, and servants carried golden staffs.
  { const st = cut_(3), st2 = Wd('staffs', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.13, note: 'a camel loaded with gold sacks, servants walk beside it holding tall golden staffs', draw(lt, d, t) {
      africaMap();
      camel(450, 950, 1.1);
      // gold sacks on the camel's back
      cut(P_rr(415, 890, 40, 30, 8), P.gold, { shadow: 0.5, edge: 3 });
      cut(P_rr(460, 885, 40, 30, 8), P.gold, { shadow: 0.5, edge: 3 });
      K.figure({ x: 600, y: 960, h: 200, role: 'worker', dir: 1, walk: t * 6 });
      // the golden staff in the servant's hand
      line([[640, 960], [640, 800]], P.gold, 7);
      cut(P_circ(640, 795, 10), P.gold, { shadow: 0.4, edge: 2 });
      K.figure({ x: 330, y: 970, h: 190, role: 'worker', dir: 1, walk: t * 6 + 1 });
      line([[295, 970], [295, 820]], P.gold, 7);
      cut(P_circ(295, 815, 10), P.gold, { shadow: 0.4, edge: 2 });
      if (lt > st2) K.slip('GOLDEN STAFFS', 540, 1490, eob(seg(lt, st2, st2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + st2, 'pop'); }

  // 5 · In Cairo, he gave gold to everyone — officials, scholars, beggars.
  { const st = cut_(4), ev = Wd('everyone', 4) - st;
    add({ id: 'S05', at: st, cam: [850, 850], zoom: 0.14, note: 'Cairo on the Nile, Mansa Musa hands gold coins to a crowd of officials and scholars', draw(lt, d, t) {
      africaMap({ pyramids: true });
      cairoWalls(850, 720, 0.9);
      K.figure({ x: 760, y: 900, h: 260, role: 'king', dir: 1, arm: 50 });
      K.figure({ x: 620, y: 940, h: 200, role: 'scholar', dir: 1 });
      K.figure({ x: 920, y: 940, h: 200, role: 'merchant', dir: -1 });
      K.figure({ x: 990, y: 950, h: 180, role: 'worker', dir: -1 });
      // gold coins changing hands
      const drop = eob(seg(lt, 0.3, 0.7));
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.globalAlpha = drop;
        cut(P_circ(700 + i * 40, 980 + drop * 40, 10), P.gold, { shadow: 0.3, edge: 2 });
        ctx.restore();
      }
      if (lt > ev) K.slip('GAVE GOLD TO EVERYONE', 540, 1490, eob(seg(lt, ev, ev + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ev, 'pop'); }

  // 6 · He spent so freely that gold began to lose its value.
  { const st = cut_(5), va = Wd('value', 5) - st;
    add({ id: 'S06', at: st, cam: [850, 900], zoom: 0.13, note: 'gold coins spill across the Cairo market, a great arrow points down', draw(lt, d, t) {
      africaMap({ pyramids: true });
      goldPile(700, 950, 12);
      goldPile(880, 1000, 12);
      // the falling arrow
      const ap = eob(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.globalAlpha = ap;
      line([[950, 700], [950, 700 + 180 * ap]], P.crimson, 8);
      ctx.save(); ctx.translate(950, 700 + 180 * ap); ctx.rotate(Math.PI);
      cut(P_poly([[0, 0], [-30, -24], [-30, 24]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      ctx.restore();
      if (lt > va) K.slip('GOLD LOST ITS VALUE', 540, 1490, eob(seg(lt, va, va + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + va, 'pop'); }

  // 7 · Before his visit, one gold coin bought twenty-five silver.
  { const st = cut_(6), co = Wd('coin', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.12, note: 'a balance scale, one gold coin against twenty-five silver coins', draw(lt, d, t) {
      africaMap();
      balanceScale(540, 1050, 1.15, 25);
      K.label('25 SILVER', 640, 1180, 20);
      if (lt > co) K.slip('ONE GOLD COIN', 540, 1490, eob(seg(lt, co, co + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + co, 'pop'); }

  // 8 · Afterward, it bought barely twenty-two — and traders rejoiced.
  { const st = cut_(7), ba = Wd('barely', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.12, note: 'the same scale, now only twenty-two silver coins, merchants celebrate', draw(lt, d, t) {
      africaMap();
      balanceScale(540, 1050, 1.15, 22);
      K.label('22 SILVER', 640, 1180, 20);
      K.figure({ x: 300, y: 1050, h: 200, role: 'merchant', dir: 1, arm: 60 });
      K.figure({ x: 780, y: 1050, h: 200, role: 'merchant', dir: -1, arm: 60 });
      if (lt > ba) K.slip('BARELY TWENTY-TWO', 540, 1490, eob(seg(lt, ba, ba + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ba, 'pop'); }

  // 9 · The low price lingered, felt from Cairo to Europe.
  { const st = cut_(8), li = Wd('lingered', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.1, note: 'gold arrows spread from Cairo across the map, west to Mali and north to Europe', draw(lt, d, t) {
      africaMap();
      const p = eio(clamp(lt / (d * 0.85)));
      ctx.save(); ctx.globalAlpha = 0.8;
      const h1 = K.dashedRoute([[850, 720], [600, 800], [350, 900]], p);
      const h2 = K.dashedRoute([[850, 720], [700, 620], [540, 560]], p);
      const h3 = K.dashedRoute([[850, 720], [950, 700], [1000, 640]], p);
      ctx.restore();
      if (p > 0.1) { headAt(h1, P.gold, 0.9); headAt(h2, P.gold, 0.9); headAt(h3, P.gold, 0.9); }
      if (lt > li) K.slip('LOW PRICE LINGERED', 540, 1490, eob(seg(lt, li, li + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + li, 'pop'); }

  // 10 · Musa saw the damage — and borrowed gold back to lift the price.
  { const st = cut_(9), ba2 = Wd('back', 9) - st;
    add({ id: 'S10', at: st, cam: [850, 900], zoom: 0.13, note: 'Mansa Musa borrows gold back from a Cairo merchant, the coins flow toward him', draw(lt, d, t) {
      africaMap({ pyramids: true });
      K.figure({ x: 760, y: 920, h: 260, role: 'king', dir: 1, arm: 50 });
      K.figure({ x: 930, y: 920, h: 240, role: 'merchant', dir: -1, arm: 50 });
      // the borrowed coins flow back to Musa
      const fp = eio(clamp(lt / (d * 0.8)));
      for (let i = 0; i < 4; i++) {
        const cx = lerp(900, 800, clamp(fp - i * 0.15));
        ctx.save(); ctx.globalAlpha = fp > i * 0.15 ? 1 : 0;
        cut(P_circ(cx, 1010 + (i % 2) * 20, 10), P.gold, { shadow: 0.3, edge: 2 });
        ctx.restore();
      }
      if (lt > ba2) K.slip('BORROWED GOLD BACK', 540, 1490, eob(seg(lt, ba2, ba2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ba2, 'pop'); }

  // 11 · Lenders charged high interest — and he paid it all.
  { const st = cut_(10), al = Wd('all', 10) - st;
    add({ id: 'S11', at: st, cam: [850, 900], zoom: 0.13, note: 'the lenders count their coins with delight, a tall pile of gold grows', draw(lt, d, t) {
      africaMap({ pyramids: true });
      goldPile(700, 1000, 16);
      K.figure({ x: 900, y: 920, h: 240, role: 'merchant', dir: -1, arm: 45 });
      K.figure({ x: 760, y: 940, h: 230, role: 'king', dir: 1, arm: 40 });
      if (lt > al) K.slip('HE PAID IT ALL', 540, 1490, eob(seg(lt, al, al + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + al, 'pop'); }

  // 12 · So remember, even generosity can break a market.
  { const st = cut_(11), br = Wd('break', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the caravan trail glows gold, a seal settles over Mali', draw(lt, d, t) {
      africaMap();
      ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2);
      K.dashedRoute(CARAVAN_ROUTE, 1);
      ctx.restore();
      K.seal(880, 400, lt > br ? eob(seg(lt, br, br + 0.3)) * 1.1 : 0, 'M');
      if (lt > br) K.slip('GENEROSITY CAN BREAK', 540, 1490, eob(seg(lt, br, br + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + br, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
