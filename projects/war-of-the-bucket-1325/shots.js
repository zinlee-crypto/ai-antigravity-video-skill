// TWO CITIES WENT TO WAR. THE TROPHY WAS A BUCKET. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of Emilia-Romagna in 1325: Modena north-west, Bologna south-east, the
// battlefield of Zappolino between them, and Monteveglio south of Bologna.
// Two rival cities, one fortress, one battle, one wooden bucket.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The land is the
// plain of Emilia-Romagna. Modena sits north-west at (300,700), Bologna
// south-east at (850,1150), Zappolino between them at (580,930), and the
// fortress of Monteveglio south of Bologna at (760,1300).
const LAND = [[110, 500], [980, 490], [1000, 900], [950, 1400], [400, 1400], [90, 1200], [85, 700]];
const MARCH_ROUTE = [[300, 700], [450, 820], [580, 930], [720, 1040], [850, 1150]];
const BOLOGNA_ROUTE = [[850, 1150], [720, 1040], [580, 930]];
const RACE_ROUTE = [[850, 1150], [760, 1180], [680, 1210]];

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

// A wooden bucket: trapezoid body, rim, and a rope handle arc.
function bucket(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-34, -28], [34, -28], [26, 30], [-26, 30]]), P.sepia, { shadow: 0.6, edge: 4 });
  line([[-34, -28], [34, -28]], P.ink, 5);
  line([[-30, -8], [30, -8]], P.ink, 3);
  line([[-28, 12], [28, 12]], P.ink, 3);
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -28, 34, Math.PI, TAU); ctx.stroke(); ctx.restore();
  ctx.restore();
}

// A walled town: square walls, four corner towers, a gate.
function townWalls(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-58, -58, 116, 116, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-58, -58, 116, 116);
  for (const [tx, ty] of [[-58, -58], [58, -58], [-58, 58], [58, 58]]) cut(P_circ(tx, ty, 16), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_rr(-14, 30, 28, 28, 4), P.ink, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The Ghirlandina tower of Modena: tall square tower, arched top, spire.
function tower(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-30, -190, 60, 190, 4), P.stone, { shadow: 0.7, edge: 5 });
  cut(P_poly([[-30, -190], [0, -250], [30, -190]]), P.stoneDark, { shadow: 0.5, edge: 3 });
  circle(0, -235, 8, P.gold);
  cut(P_rr(-18, -150, 36, 24, 4), P.ink, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

function crossedSwords(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-70, -60], [70, 60]], P.ink, 9);
  line([[70, -60], [-70, 60]], P.ink, 9);
  cut(P_rr(-84, 48, 28, 14, 5), P.gold, { shadow: 0.4, edge: 2 });
  cut(P_rr(56, 48, 28, 14, 5), P.gold, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function bucketMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(LAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('EMILIA-ROMAGNA', 540, 520, 20);
  townWalls(300, 700, 0.9);
  if (cityLabels) K.label('MODENA', 300, 790, 22);
  townWalls(850, 1150, 0.9);
  if (cityLabels) K.label('BOLOGNA', 850, 1240, 22);
  circle(580, 930, 9, P.crimson);
  if (cityLabels) K.label('ZAPPOLINO', 580, 985, 16);
  circle(760, 1300, 9, P.crimson);
  if (cityLabels) K.label('MONTEVEGLIO', 760, 1355, 16);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Two Italian cities went to war over a bucket.
  { const st = Wd('cities', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Emilia-Romagna, Modena and Bologna marked, a little bucket glints between them', draw(lt, d, t) {
      bucketMap();
      const bs = 0.85 + 0.15 * Math.sin(t * 3);
      bucket(580, 1060, bs);
      if (lt > st) K.slip('TWO CITIES', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Bologna and Modena had hated each other for centuries.
  { const st = cut_(1), mo = Wd('modena', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.11, note: 'a Bolognese guard and a Modenese guard face off across the map, arms crossed', draw(lt, d, t) {
      bucketMap({ cityLabels: false });
      K.figure({ x: 380, y: 900, h: 280, role: 'guard', dir: 1, arm: 60 });
      K.figure({ x: 720, y: 1100, h: 280, role: 'guard', dir: -1, arm: 60 });
      K.label('MODENA', 380, 800, 20);
      K.label('BOLOGNA', 720, 1000, 20);
      if (lt > mo) K.slip('HATED EACH OTHER', 540, 1490, eob(seg(lt, mo, mo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'pop'); }

  // 3 · One backed the pope. The other backed the emperor.
  { const st = cut_(2), po = Wd('pope', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.11, note: 'a pope with a gold mitre on one side, an emperor with a crown on the other', draw(lt, d, t) {
      bucketMap({ cityLabels: false });
      K.figure({ x: 380, y: 900, h: 300, role: 'scholar', dir: 1, arm: 50 });
      ctx.save(); ctx.translate(380, 647);
      cut(P_poly([[-36, 8], [0, -82], [36, 8]]), P.gold, { shadow: 0.5, edge: 3 });
      circle(0, -30, 7, P.crimson);
      ctx.restore();
      K.figure({ x: 720, y: 1100, h: 300, role: 'king', dir: -1, arm: 50 });
      K.label('THE POPE', 380, 800, 20);
      K.label('THE EMPEROR', 720, 1000, 20);
      if (lt > po) K.slip('GUELPH VS GHIBELLINE', 540, 1490, eob(seg(lt, po, po + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + po, 'pop'); }

  // 4 · In thirteen twenty-five, Modena seized a fortress called Monteveglio.
  { const st = cut_(3), mv = Wd('monteveglio', 3) - st;
    add({ id: 'S04', at: st, cam: [700, 1200], zoom: 0.14, note: 'the fortress of Monteveglio, a crimson banner rises over it, 1325 ribbon', draw(lt, d, t) {
      bucketMap();
      townWalls(760, 1300, 1.1);
      const bs = eob(seg(lt, 0.15, 0.5));
      ctx.save(); ctx.translate(760, 1240); ctx.scale(bs, bs);
      line([[0, 0], [0, -95]], P.ink, 5);
      cut(P_poly([[0, -95], [70, -78], [0, -60]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      K.ribbon('1325', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > mv) K.slip('MONTEVEGLIO SEIZED', 540, 1490, eob(seg(lt, mv, mv + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mv, 'pop'); }

  // 5 · Bologna raised an army of thirty-two thousand men.
  { const st = cut_(4), ar = Wd('army', 4) - st;
    add({ id: 'S05', at: st, cam: [850, 1100], zoom: 0.13, note: 'a crowd of Bolognese soldiers gathers at Bologna, spears up', draw(lt, d, t) {
      bucketMap();
      const spots = [[780, 1080], [880, 1060], [820, 1000], [920, 1140], [760, 1160]];
      for (let i = 0; i < spots.length; i++) {
        const sc = eob(seg(lt, 0.05 + i * 0.08, 0.25 + i * 0.08));
        ctx.save(); ctx.globalAlpha = sc;
        K.figure({ x: spots[i][0], y: spots[i][1], h: 200, role: 'guard', dir: -1 });
        ctx.restore();
      }
      if (lt > ar) K.slip('THIRTY-TWO THOUSAND', 540, 1490, eob(seg(lt, ar, ar + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'pop'); }

  // 6 · Seven thousand Modenese met them at Zappolino.
  { const st = cut_(5), za = Wd('zappolino', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'a small crimson column marches from Modena to Zappolino, outnumbered', draw(lt, d, t) {
      bucketMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(MARCH_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(MARCH_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > za) K.slip('SEVEN THOUSAND', 540, 1490, eob(seg(lt, za, za + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + za, 'pop'); }

  // 7 · On the fifteenth of November, the small army won.
  { const st = cut_(6), no = Wd('november', 6) - st;
    add({ id: 'S07', at: st, cam: [580, 950], zoom: 0.15, note: 'crossed swords over Zappolino, 15 NOVEMBER 1325 ribbon, the Bolognese rout', draw(lt, d, t) {
      bucketMap();
      crossedSwords(580, 930, eob(seg(lt, 0.1, 0.4)));
      const p = eio(clamp(lt / (d * 0.8)));
      const [rx, ry] = pathPt(BOLOGNA_ROUTE, p);
      K.figure({ x: rx, y: ry + 30, h: 180, role: 'guard', dir: 1, walk: t * 10 });
      K.ribbon('15 NOVEMBER 1325', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > no) K.slip('THE SMALL ARMY WON', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + no, 'thud'); }

  // 8 · About two thousand men were killed on both sides.
  { const st = cut_(7), th = Wd('thousand', 7) - st;
    add({ id: 'S08', at: st, cam: [580, 950], zoom: 0.13, note: 'the field after the battle, fallen banners, the map goes quiet', draw(lt, d, t) {
      bucketMap();
      ctx.save(); ctx.globalAlpha = 0.85;
      for (let i = 0; i < 3; i++) {
        const fx = 480 + i * 100, fy = 880 + (i % 2) * 90;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.5 + i * 0.3);
        line([[0, 0], [0, -80]], P.ink, 5);
        cut(P_poly([[0, -80], [55, -66], [0, -52]]), P.wine, { shadow: 0.5, edge: 3 });
        ctx.restore();
      }
      ctx.restore();
      if (lt > th) K.slip('TWO THOUSAND DEAD', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + th, 'thud'); }

  // 9 · Then they staged a race outside Bologna's gates.
  { const st = cut_(8), ra = Wd('race', 8) - st;
    add({ id: 'S09', at: st, cam: [800, 1150], zoom: 0.14, note: 'Modenese soldiers run a mocking race outside Bologna’s walls, a gold ribbon at the finish', draw(lt, d, t) {
      bucketMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.25);
        if (pp > 0) { const [sx, sy] = pathPt(RACE_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 12 }); }
      }
      const [fx, fy] = pathPt(RACE_ROUTE, 1);
      line([[fx, fy - 60], [fx, fy + 40]], P.ink, 5);
      cut(P_poly([[fx, fy - 60], [fx + 70, fy - 44], [fx, fy - 28]]), P.gold, { shadow: 0.5, edge: 3 });
      if (lt > ra) K.slip('A RACE AT THE GATES', 540, 1490, eob(seg(lt, ra, ra + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + ra, 'pop'); }

  // 10 · And they stole a wooden bucket from a well.
  { const st = cut_(9), wo = Wd('wooden', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.16, note: 'close-up of the wooden bucket by a well, a soldier lifts it with a grin', draw(lt, d, t) {
      bucketMap({ cityLabels: false });
      // the well: stone ring and little roof
      cut(P_circ(540, 1000, 70), P.stoneDark, { shadow: 0.7, edge: 5 });
      cut(P_circ(540, 1000, 46), P.seaDark, { shadow: 0.4, edge: 3 });
      line([[480, 1000], [480, 830]], P.ink, 6);
      line([[600, 1000], [600, 830]], P.ink, 6);
      cut(P_poly([[460, 830], [540, 770], [620, 830]]), P.sepia, { shadow: 0.5, edge: 3 });
      const bs = eob(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.globalAlpha = bs;
      bucket(700, 950, 1.3);
      ctx.restore();
      K.figure({ x: 380, y: 1080, h: 280, role: 'guard', dir: 1, arm: 55 });
      if (lt > wo) K.slip('A WOODEN BUCKET', 540, 1490, eob(seg(lt, wo, wo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'boing', { gain: 0.5 }); }

  // 11 · The bucket became their trophy, kept in Modena ever since.
  { const st = cut_(10), tr = Wd('trophy', 10) - st;
    add({ id: 'S11', at: st, cam: [400, 800], zoom: 0.14, note: 'the Ghirlandina tower in Modena, the bucket on display inside, gold seal', draw(lt, d, t) {
      bucketMap({ cityLabels: false });
      tower(300, 900, 1.1);
      K.label('MODENA', 300, 1000, 22);
      const bs = eob(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.globalAlpha = bs;
      bucket(300, 760, 0.9);
      ctx.restore();
      K.seal(880, 400, lt > tr ? eob(seg(lt, tr, tr + 0.3)) * 1.1 : 0, 'M');
      if (lt > tr) K.slip('THE TROPHY', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'sparkle', { dur: 1 }); }

  // 12 · So remember, pride can start a war over nothing.
  { const st = cut_(11), no2 = Wd('nothing', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the bucket sits between the two cities, small and silly', draw(lt, d, t) {
      bucketMap();
      const bob = Math.sin(t * 2) * 8;
      bucket(580, 1060 + bob, 1);
      if (lt > no2) K.slip('WAR OVER NOTHING', 540, 1490, eob(seg(lt, no2, no2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + no2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
