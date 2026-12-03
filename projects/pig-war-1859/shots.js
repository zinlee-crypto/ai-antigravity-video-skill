// ONE PIG ATE A FARMER'S POTATOES. TWO NATIONS NEARLY WENT TO WAR. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the San Juan Islands: Vancouver Island top-left, San Juan Island in the
// middle, Haro Strait to its west, Rosario Strait and Washington to the east.
// One pig in a potato patch brings two empires to the brink.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Vancouver Island
// sits top-left, San Juan Island in the centre, the Washington mainland on
// the lower-right edge. Haro Strait runs west of San Juan, Rosario east.
const VANCOUVER = [[95, 490], [430, 490], [470, 620], [400, 760], [220, 790], [95, 680]];
const SANJUAN = [[560, 800], [760, 780], [820, 950], [760, 1150], [580, 1120], [520, 950]];
const MAINLAND = [[870, 1080], [1010, 1080], [1010, 1430], [870, 1430]];
const US_ROUTE = [[950, 1250], [820, 1180], [720, 1120]];
const UK_ROUTE = [[300, 700], [450, 800], [540, 880]];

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

// The pig: pink body, snout, curly tail, floppy ear.
function pig(x, y, s, dir = 1, down = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(down); ctx.scale(s * dir, s);
  ell(0, 0, 40, 24, '#D89A8A');
  circle(44, -6, 14, '#D89A8A');
  circle(56, -4, 6, '#C97E6E');
  line([[-40, -8], [-52, -20]], '#C97E6E', 5);
  line([[-24, 18], [-24, 40]], P.ink, 5);
  line([[24, 18], [24, 40]], P.ink, 5);
  cut(P_poly([[36, -18], [48, -30], [50, -14]]), '#C97E6E', { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A small flag on a pole: 'us' stripes, 'uk' cross.
function flag(x, y, s, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -90]], P.ink, 5);
  if (kind === 'us') {
    cut(P_rr(0, -90, 70, 44, 3), '#B22234', { shadow: 0.4, edge: 2 });
    for (let i = 0; i < 3; i++) cut(P_rr(0, -90 + i * 14, 70, 7, 1), P.edge, { shadow: 0.3, edge: 0 });
    cut(P_rr(0, -90, 28, 22, 2), P.royal, { shadow: 0.3, edge: 2 });
  } else {
    cut(P_rr(0, -90, 70, 44, 3), P.edge, { shadow: 0.4, edge: 2 });
    line([[35, -90], [35, -46]], P.crimson, 8);
    line([[0, -68], [70, -68]], P.crimson, 8);
  }
  ctx.restore();
}

// A field cannon on wheels.
function cannon(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[-30, 10], [50, -6]], P.ink, 10);
  cut(P_circ(-30, 10, 12), P.stoneDark, { shadow: 0.5, edge: 3 });
  circle(0, 26, 14, P.ink);
  ctx.restore();
}

// The potato patch on San Juan: green rows with gold potatoes.
function potatoPatch(x, y, eaten = 0) {
  ctx.save(); ctx.translate(x, y);
  cut(P_rr(-55, -35, 110, 70, 6), P.forest, { shadow: 0.5, edge: 4 });
  for (let i = 0; i < 5; i++) {
    if (i < eaten) continue;
    circle(-36 + i * 18, 0, 9, P.gold);
  }
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// camps=true marks the American Camp (south) and English Camp (north).
function pigMap(o = {}) {
  const { camps = false, cityLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(VANCOUVER), P.land, { shadow: 0.7, edge: 5 });
  K.label('VANCOUVER ISLAND', 280, 540, 20);
  cut(P_poly(SANJUAN), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabel) K.label('SAN JUAN ISLAND', 670, 990, 16);
  cut(P_poly(MAINLAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('WASHINGTON', 940, 1250, 18);
  K.label('HARO STRAIT', 460, 1000, 16);
  K.label('ROSARIO STRAIT', 915, 880, 14);
  if (camps) {
    circle(660, 1100, 9, P.crimson);
    K.label('AMERICAN CAMP', 700, 1145, 13);
    circle(700, 830, 9, P.royal);
    K.label('ENGLISH CAMP', 800, 800, 13);
  }
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In eighteen fifty-nine, one pig nearly started a war.
  { const st = Wd('pig', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the San Juan Islands, one pig in a potato patch', draw(lt, d, t) {
      pigMap();
      potatoPatch(620, 900, 0);
      pig(620, 880, 0.9, 1);
      if (lt > st) K.slip('ONE PIG', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · San Juan Island was claimed by America and Britain.
  { const st = cut_(1), ju = Wd('juan', 1) - st;
    add({ id: 'S02', at: st, cam: [670, 950], zoom: 0.13, note: 'an American flag and a British flag pop up over the same island', draw(lt, d, t) {
      pigMap();
      flag(600, 960, eob(seg(lt, 0.1, 0.4)), 'us');
      flag(730, 960, eob(seg(lt, 0.25, 0.55)), 'uk');
      if (lt > ju) K.slip('CLAIMED BY BOTH', 540, 1490, eob(seg(lt, ju, ju + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ju, 'pop'); }

  // 3 · On the fifteenth of June, a pig ate Lyman Cutlar's potatoes.
  { const st = cut_(2), jn = Wd('june', 2) - st;
    add({ id: 'S03', at: st, cam: [640, 900], zoom: 0.15, note: 'close on the potato patch, the pig eats the potatoes one by one, Cutlar approaches', draw(lt, d, t) {
      pigMap({ cityLabel: false });
      const eaten = Math.min(5, Math.floor(lt / (d * 0.9) * 5));
      potatoPatch(620, 920, eaten);
      pig(620, 900, 1.1, 1);
      K.figure({ x: 800, y: 980, h: 280, role: 'worker', dir: -1, arm: 30 });
      K.ribbon('15 JUNE 1859', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > jn) K.slip('ATE THE POTATOES', 540, 1490, eob(seg(lt, jn, jn + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + jn, 'pop'); }

  // 4 · Cutlar shot it, and the pig's owner demanded payment.
  { const st = cut_(3), sh = Wd('shot', 3) - st;
    add({ id: 'S04', at: st, cam: [640, 920], zoom: 0.14, note: 'Cutlar with his rifle, the pig lies on its side, a coin purse appears', draw(lt, d, t) {
      pigMap({ cityLabel: false });
      potatoPatch(620, 950, 5);
      K.figure({ x: 560, y: 1000, h: 280, role: 'worker', dir: 1, arm: 45 });
      line([[600, 940], [680, 900]], P.ink, 7);
      // the shot: a small puff, then the pig on its side
      const fall = eio(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.globalAlpha = 1 - fall;
      circle(680, 900, 18, P.gold);
      ctx.restore();
      pig(720, 990, 1, 1, fall * 1.5);
      // the demanded payment: a coin purse
      ctx.save(); ctx.translate(830, 900); ctx.rotate(-0.3);
      cut(P_rr(-30, -20, 60, 40, 10), P.wine, { shadow: 0.5, edge: 3 });
      circle(0, -20, 10, P.parch);
      ctx.restore();
      if (lt > sh) K.slip('DEMANDED PAYMENT', 540, 1490, eob(seg(lt, sh, sh + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); }

  // 5 · General Harney sent sixty-four soldiers under Captain Pickett.
  { const st = cut_(4), ha = Wd('harney', 4) - st;
    add({ id: 'S05', at: st, cam: [700, 1050], zoom: 0.12, note: 'American route from the mainland, soldiers land on San Juan', draw(lt, d, t) {
      pigMap({ camps: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(US_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(US_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: -1, walk: t * 8 }); }
      }
      if (lt > ha) K.slip('GENERAL HARNEY', 540, 1490, eob(seg(lt, ha, ha + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ha, 'pop'); }

  // 6 · Governor Douglas sent three warships to throw them out.
  { const st = cut_(5), dg = Wd('douglas', 5) - st;
    add({ id: 'S06', at: st, cam: [500, 950], zoom: 0.13, note: 'three British warships sail into Haro Strait', draw(lt, d, t) {
      pigMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) { const [sx, sy] = pathPt(UK_ROUTE, pp); K.ship(sx, sy, 0.2, 0.1); }
      }
      if (lt > dg) K.slip('THREE WARSHIPS', 540, 1490, eob(seg(lt, dg, dg + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + dg, 'pop'); }

  // 7 · By August, four hundred sixty-one Americans faced five warships.
  { const st = cut_(6), am = Wd('americans', 6) - st;
    add({ id: 'S07', at: st, cam: [640, 1000], zoom: 0.11, note: 'the standoff: American soldiers and cannons on the island, five British ships offshore', draw(lt, d, t) {
      pigMap({ camps: true });
      K.figure({ x: 620, y: 1080, h: 240, role: 'guard', dir: 1 });
      K.figure({ x: 700, y: 1100, h: 240, role: 'guard', dir: 1 });
      K.figure({ x: 770, y: 1080, h: 230, role: 'guard', dir: -1 });
      cannon(660, 1150, 0.8);
      cannon(740, 1160, 0.8, 0.1);
      for (let i = 0; i < 5; i++) {
        const sc = eob(seg(lt, 0.1 + i * 0.08, 0.3 + i * 0.08));
        if (sc > 0) K.ship(380 + (i % 2) * 40, 850 + i * 90, 0.16 * sc + 0.02, 0.08);
      }
      if (lt > am) K.slip('461 AMERICANS', 540, 1490, eob(seg(lt, am, am + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + am, 'pop'); }

  // 8 · Admiral Baynes refused to start a war over a pig.
  { const st = cut_(7), ba = Wd('baynes', 7) - st;
    add({ id: 'S08', at: st, cam: [500, 950], zoom: 0.13, note: 'Admiral Baynes on his flagship, white beard, waving the warships off', draw(lt, d, t) {
      pigMap();
      K.ship(430, 980, 0.28, 0.05);
      K.figure({ x: 430, y: 900, h: 220, role: 'king', dir: 1, arm: 50 });
      // white beard
      cut(P_circ(430, 800, 26), P.edge, { shadow: 0.4, edge: 3 });
      K.ship(480, 1080, 0.2, 0.08);
      if (lt > ba) K.slip('WAR OVER A PIG', 540, 1490, eob(seg(lt, ba, ba + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ba, 'pop'); }

  // 9 · President Buchanan sent General Scott to calm things down.
  { const st = cut_(8), bu = Wd('buchanan', 8) - st;
    add({ id: 'S09', at: st, cam: [640, 1000], zoom: 0.13, note: 'General Scott stands between an American and a British officer, both lowering their arms', draw(lt, d, t) {
      pigMap({ camps: true });
      K.figure({ x: 500, y: 1050, h: 260, role: 'guard', dir: 1, arm: 20 });
      K.figure({ x: 660, y: 1050, h: 290, role: 'scholar', dir: 1, arm: 50 });
      K.figure({ x: 810, y: 1050, h: 260, role: 'guard', dir: -1, arm: 20 });
      if (lt > bu) K.slip('GENERAL SCOTT', 540, 1490, eob(seg(lt, bu, bu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'pop'); }

  // 10 · Both sides shared the island until the dispute was settled.
  { const st = cut_(9), sh2 = Wd('shared', 9) - st;
    add({ id: 'S10', at: st, cam: [660, 1000], zoom: 0.11, note: 'both camps fly their flags, American south, British north', draw(lt, d, t) {
      pigMap({ camps: true });
      flag(660, 1080, eob(seg(lt, 0.1, 0.4)), 'us');
      flag(700, 810, eob(seg(lt, 0.25, 0.55)), 'uk');
      if (lt > sh2) K.slip('SHARED THE ISLAND', 540, 1490, eob(seg(lt, sh2, sh2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sh2, 'pop'); }

  // 11 · Twelve years later, Kaiser Wilhelm gave the island to America.
  { const st = cut_(10), wi = Wd('wilhelm', 10) - st;
    add({ id: 'S11', at: st, cam: [640, 950], zoom: 0.12, note: 'the Kaiser in his crown points to the American flag, 1872 ribbon', draw(lt, d, t) {
      pigMap({ camps: true });
      K.figure({ x: 620, y: 1000, h: 300, role: 'king', dir: 1, arm: 50 });
      flag(760, 1000, eob(seg(lt, 0.3, 0.6)), 'us');
      K.ribbon('1872', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > wi) K.slip('KAISER WILHELM', 540, 1490, eob(seg(lt, wi, wi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wi, 'pop'); }

  // 12 · So remember, the only casualty of the Pig War was the pig.
  { const st = cut_(11), ca = Wd('casualty', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the pig stands alone in the potato patch, a small memorial', draw(lt, d, t) {
      pigMap();
      potatoPatch(620, 920, 0);
      pig(620, 900, 1.2, 1);
      K.seal(880, 400, lt > ca ? eob(seg(lt, ca, ca + 0.3)) * 1.1 : 0, 'P');
      if (lt > ca) K.slip('THE ONLY CASUALTY', 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
