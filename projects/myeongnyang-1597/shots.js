// THIRTEEN SHIPS AGAINST ONE HUNDRED THIRTY-THREE — AND THE STRAIT ITSELF FOUGHT BACK. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Myeongnyang Strait in 1597: Jindo Island to the south-west, the Korean
// mainland to the north-east, and between them a narrow, roaring channel
// whose currents run ten knots and turn every three hours. Admiral Yi
// Sun-sin holds the strait with thirteen warships against a Japanese fleet
// ten times larger — and the turning tide does the rest.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Jindo Island fills
// the south-west, the mainland the north-east, and the strait is the narrow
// water gap between them, running from the south (bottom) to the north (top)
// around x 430-640. The Japanese enter from the south; the Korean line holds
// across the strait at y ~950.
const JINDO = [[70, 900], [380, 950], [430, 1200], [300, 1430], [70, 1430]];
const MAINLAND = [[620, 470], [1010, 470], [1010, 900], [700, 850], [640, 650]];
const STRAIT_SOUTH = [[540, 1430], [540, 1250], [540, 1100]];
const STRAIT_NORTH = [[540, 950], [540, 700], [540, 480]];
const CURRENT_DOWN = [[540, 500], [540, 750], [540, 1000], [540, 1250], [540, 1420]];
const CURRENT_UP = [[540, 1420], [540, 1150], [540, 900], [540, 650], [540, 500]];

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

// A swirling current arrow in the strait: a curved dashed line with a head.
function currentArrow(y, dir, p) {
  const pts = dir > 0 ? [[480, y], [540, y + 40], [600, y]] : [[600, y], [540, y + 40], [480, y]];
  const head = K.dashedRoute(pts, p);
  if (p > 0.05) headAt(head, P.seaDark, 0.7);
}

// The Korean battle line: n small ships in a row across the strait at y.
function koreanLine(n, y, sc = 1) {
  for (let i = 0; i < n; i++) {
    const sx = 430 + i * 22;
    K.ship(sx, y, 0.14 * sc, 0);
  }
}

// The base map. Drawn once per shot; shots add ships, currents and slips.
function myeongnyangMap(o = {}) {
  const { islandLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(JINDO), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(MAINLAND), P.land, { shadow: 0.7, edge: 5 });
  if (islandLabel) {
    K.label('JINDO ISLAND', 230, 1150, 22);
    K.label('KOREAN MAINLAND', 830, 600, 20);
    K.label('MYEONGNYANG STRAIT', 540, 1010, 18);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In fifteen ninety-seven, Japan invaded Korea again.
  { const st = Wd('japan', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the strait between Jindo Island and the mainland, 1597 ribbon', draw(lt, d, t) {
      myeongnyangMap();
      K.ribbon('1597', 540, 340, eob(seg(lt, 0.15, 0.45)));
      const p = eio(clamp(lt / (d * 0.9)));
      const head = K.dashedRoute(STRAIT_SOUTH, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      if (lt > st) K.slip('JAPAN INVADED', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · The Korean fleet was shattered, its admiral disgraced.
  { const st = cut_(1), sh = Wd('shattered', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.12, note: 'broken ship pieces drift on the sea, a fallen banner, the fleet in ruins', draw(lt, d, t) {
      myeongnyangMap();
      // drifting wreckage
      for (let i = 0; i < 4; i++) {
        const wx = 400 + i * 90 + Math.sin(t + i) * 12;
        const wy = 800 + (i % 2) * 220;
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(0.4 * (i % 2 ? 1 : -1) + Math.sin(t * 0.5 + i) * 0.1);
        cut(P_rr(-40, -8, 80, 16, 4), '#5E4630', { shadow: 0.4, edge: 3 });
        ctx.restore();
      }
      // a fallen banner
      ctx.save(); ctx.translate(700, 800); ctx.rotate(0.9);
      line([[0, 0], [0, -80]], P.ink, 5);
      cut(P_poly([[0, -80], [55, -66], [0, -52]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > sh) K.slip('FLEET SHATTERED', 540, 1490, eob(seg(lt, sh, sh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'thud'); }

  // 3 · Yi Sun-sin was given back command — and twelve ships.
  { const st = cut_(2), tw = Wd('twelve', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.13, note: 'Admiral Yi stands on the shore, twelve warships appear in a line across the strait', draw(lt, d, t) {
      myeongnyangMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 380, y: 1150, h: 280, role: 'sailor', dir: 1, arm: 45 });
      ctx.restore();
      for (let i = 0; i < 12; i++) {
        const sc = eob(seg(lt, 0.05 + i * 0.05, 0.3 + i * 0.05));
        if (sc > 0) K.ship(430 + i * 22, 950, 0.14 * sc, 0);
      }
      if (lt > tw) K.slip('TWELVE SHIPS', 540, 1490, eob(seg(lt, tw, tw + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'pop'); }

  // 4 · A thirteenth ship joined him before the battle.
  { const st = cut_(3), th = Wd('thirteenth', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.13, note: 'twelve ships hold the line, a thirteenth sails in from the south to join them', draw(lt, d, t) {
      myeongnyangMap();
      koreanLine(12, 950);
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt([[540, 1420], [540, 1200], [694, 950]], p);
      K.ship(sx, sy, 0.14, clamp(sa, -0.3, 0.3));
      if (lt > th) K.slip('A THIRTEENTH SHIP', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + th, 'pop'); }

  // 5 · He chose a strait so narrow, so loud, it roared.
  { const st = cut_(4), na = Wd('narrow', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.15, note: 'close-up of the narrow strait, current arrows swirl between the two shores', draw(lt, d, t) {
      myeongnyangMap();
      const p = eio(clamp(lt / (d * 0.85)));
      currentArrow(700, 1, p);
      currentArrow(850, -1, p);
      currentArrow(1150, 1, p);
      currentArrow(1300, -1, p);
      // the shores close in
      ctx.save(); ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 2);
      cut(P_poly([[70, 900], [430, 950], [430, 1430], [70, 1430]]), P.forest, { shadow: 0, edge: 0 });
      cut(P_poly([[640, 470], [1010, 470], [1010, 900], [640, 850]]), P.forest, { shadow: 0, edge: 0 });
      ctx.restore();
      if (lt > na) K.slip('SO NARROW, SO LOUD', 540, 1490, eob(seg(lt, na, na + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + na, 'pop'); }

  // 6 · Its currents ran ten knots and turned every three hours.
  { const st = cut_(5), kn = Wd('knots', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'the current arrows flip direction mid-shot, a small tide clock turns', draw(lt, d, t) {
      myeongnyangMap();
      const flip = seg(lt, 0.3, 0.7);
      const dir = flip < 0.5 ? 1 : -1;
      const p = eio(clamp(lt / (d * 0.9)));
      currentArrow(700, dir, p);
      currentArrow(1000, dir, p);
      currentArrow(1250, dir, p);
      // tide clock: a gold dial whose hand turns with the tide
      cut(P_circ(850, 650, 55), P.parch, { shadow: 0.5, edge: 4 });
      ctx.save(); ctx.translate(850, 650); ctx.rotate(-Math.PI / 2 + flip * Math.PI);
      line([[0, 0], [0, -45]], P.ink, 5);
      ctx.restore();
      K.label('3 HOURS', 850, 730, 16);
      if (lt > kn) K.slip('TEN KNOTS', 540, 1490, eob(seg(lt, kn, kn + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + kn, 'pop'); }

  // 7 · On the sixteenth of September, the Japanese came.
  { const st = cut_(6), se = Wd('september', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.12, note: 'Japanese ships enter the strait from the south, 16 SEPT 1597 ribbon', draw(lt, d, t) {
      myeongnyangMap();
      K.ribbon('16 SEPT 1597', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 4; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy, sa] = pathPt(STRAIT_SOUTH, pp); K.ship(sx - 60 + (i % 2) * 120, sy, 0.16, clamp(sa, -0.2, 0.2)); }
      }
      koreanLine(13, 950, 0.9);
      if (lt > se) K.slip('THE JAPANESE CAME', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 8 · One hundred thirty-three warships sailed into the strait.
  { const st = cut_(7), wa = Wd('warships', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1000], zoom: 0.11, note: 'a great fleet of Japanese ships crowds into the narrow strait, sails up', draw(lt, d, t) {
      myeongnyangMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 10; i++) {
        const pp = clamp(p - i * 0.07);
        if (pp > 0) {
          const [sx, sy] = pathPt([[540 - (i % 3) * 60, 1430], [540 - (i % 3) * 60, 1150], [540 - (i % 3) * 60, 1000]], pp);
          K.ship(sx, sy, 0.15, 0);
        }
      }
      koreanLine(13, 950, 0.9);
      if (lt > wa) K.slip('ONE HUNDRED THIRTY-THREE', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + wa, 'pop'); }

  // 9 · The current turned, and the great ships collided.
  { const st = cut_(8), tu = Wd('turned', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1100], zoom: 0.13, note: 'the tide turns, Japanese ships swing around and crash into each other', draw(lt, d, t) {
      myeongnyangMap();
      const turn = eio(seg(lt, 0.2, 0.8));
      for (let i = 0; i < 5; i++) {
        const sx = 460 + (i % 3) * 80;
        const sy = 1050 + Math.floor(i / 3) * 130;
        K.ship(sx, sy, 0.15, (i % 2 ? 1 : -1) * turn * 0.9);
      }
      koreanLine(13, 950, 0.9);
      if (lt > tu) K.slip('THE CURRENT TURNED', 540, 1490, eob(seg(lt, tu, tu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tu, 'thud'); }

  // 10 · Yi's cannons fired while the Japanese could not steer.
  { const st = cut_(9), st2 = Wd('steer', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1000], zoom: 0.12, note: 'gold cannon flashes burst from the Korean line while Japanese ships drift helplessly', draw(lt, d, t) {
      myeongnyangMap();
      koreanLine(13, 950);
      for (let i = 0; i < 4; i++) {
        const fx = 480 + i * 60;
        const fl = Math.max(0, Math.sin(t * 5 + i * 1.7));
        ctx.save(); ctx.globalAlpha = fl;
        circle(fx, 1020, 18 + fl * 10, P.gold);
        ctx.restore();
      }
      for (let i = 0; i < 3; i++) {
        K.ship(480 + i * 90, 1150 + (i % 2) * 60, 0.15, 0.4 * Math.sin(t + i));
      }
      if (lt > st2) K.slip('COULD NOT STEER', 540, 1490, eob(seg(lt, st2, st2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + st2, 'pop'); }

  // 11 · Thirty-one Japanese ships were destroyed. None of his were lost.
  { const st = cut_(10), sh = Wd('ships', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1100], zoom: 0.12, note: 'Japanese ships sink and list in the strait, the Korean line stands unbroken', draw(lt, d, t) {
      myeongnyangMap();
      for (let i = 0; i < 4; i++) {
        const sx = 450 + i * 80;
        const sy = 1100 + (i % 2) * 120;
        const sink = eob(seg(lt, 0.1 + i * 0.12, 0.5 + i * 0.12));
        ctx.save(); ctx.translate(sx, sy + sink * 40); ctx.rotate(sink * 0.5); ctx.globalAlpha = 1 - sink * 0.4;
        K.ship(0, 0, 0.15, 0);
        ctx.restore();
      }
      koreanLine(13, 950);
      if (lt > sh) K.slip('THIRTY-ONE SHIPS', 540, 1490, eob(seg(lt, sh, sh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'thud'); }

  // 12 · So remember, the sea obeys the one who knows it.
  { const st = cut_(11), se = Wd('sea', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the strait calm again, a gold seal over the water', draw(lt, d, t) {
      myeongnyangMap();
      koreanLine(13, 950, 0.9);
      K.seal(880, 400, lt > se ? eob(seg(lt, se, se + 0.3)) * 1.1 : 0, 'Y');
      if (lt > se) K.slip('THE SEA OBEYS', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + se, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
