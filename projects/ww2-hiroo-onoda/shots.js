// THE WAR ENDED IN 1945. HE FOUGHT ON UNTIL 1974. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Lubang Island in the Philippines: a small jungle island south-west of Luzon,
// with its airfield on the north coast and forested mountains inland. Onoda
// lands in December 1944, is ordered never to surrender, retreats into the
// jungle with three comrades, ignores the leaflets, loses his men one by one,
// and waits twenty-nine years until his old commander flies back to free him.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Lubang sits
// centre-left, Luzon upper-right across the strait, a small islet below.
// The airfield strip is on Lubang's north coast; the forested mountains
// fill the island's interior, where Onoda hid for twenty-nine years.
const LUBANG = [[180, 720], [400, 650], [560, 720], [540, 900], [430, 1010], [260, 990], [170, 860]];
const LUZON = [[700, 490], [1000, 490], [1005, 720], [880, 780], [730, 720], [690, 590]];
const ISLET = [[640, 900], [720, 880], [740, 940], [660, 960]];
const JUNGLE_A = [[260, 780], [380, 750], [420, 830], [300, 860]];
const JUNGLE_B = [[380, 880], [480, 860], [500, 950], [400, 970]];
const LANDING_ROUTE = [[620, 700], [480, 700], [380, 730]];
const JUNGLE_ROUTE = [[320, 860], [380, 820], [430, 780]];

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

// A small paper leaflet drifting down, tumbling gently.
function leaflet(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-22, -30, 44, 60, 3), P.edge, { shadow: 0.4, edge: 2 });
  line([[-14, -14], [14, -14]], P.ink, 3);
  line([[-14, 0], [14, 0]], P.ink, 3);
  line([[-14, 14], [4, 14]], P.ink, 3);
  ctx.restore();
}

// A jungle tree: trunk and three paper fronds.
function tree(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -60]], '#5E4630', 8);
  cut(P_poly([[0, -60], [-45, -95], [-5, -70]]), P.forest, { shadow: 0.4, edge: 2 });
  cut(P_poly([[0, -60], [45, -95], [5, -70]]), P.forest, { shadow: 0.4, edge: 2 });
  cut(P_poly([[0, -60], [0, -115], [-18, -72]]), P.green, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// jungle=false hides the forest patches where a shot is busy.
function lubangMap(o = {}) {
  const { jungle = true, cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(LUZON), P.land, { shadow: 0.7, edge: 5 });
  K.label('LUZON', 840, 600, 24);
  cut(P_poly(ISLET), P.land, { shadow: 0.5, edge: 4 });
  cut(P_poly(LUBANG), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('LUBANG ISLAND', 360, 700, 20);
  K.label('PHILIPPINES', 700, 1400, 22);
  if (jungle) {
    cut(P_poly(JUNGLE_A), P.forest, { shadow: 0.5, edge: 4 });
    cut(P_poly(JUNGLE_B), P.forest, { shadow: 0.5, edge: 4 });
    tree(300, 830, 0.9); tree(430, 920, 1.0); tree(360, 900, 0.7);
    K.label('JUNGLE', 380, 850, 18);
  }
  // the airfield strip on the north coast
  ctx.save(); ctx.translate(400, 690); ctx.rotate(-0.06);
  cut(P_rr(-90, -8, 180, 16, 4), P.stoneDark, { shadow: 0.4, edge: 3 });
  ctx.restore();
  if (cityLabels) K.label('AIRFIELD', 400, 660, 16);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · The war ended in nineteen forty-five. He kept fighting.
  { const st = Wd('ended', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Lubang Island, a gold 1945 ribbon, the jungle pulses', draw(lt, d, t) {
      lubangMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(360, 850, 60, P.gold);
      ctx.restore();
      K.ribbon('1945', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('WAR ENDED 1945', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · His name was Hiroo Onoda, a young officer from Japan.
  { const st = cut_(1), on = Wd('onoda', 1) - st;
    add({ id: 'S02', at: st, cam: [420, 900], zoom: 0.13, note: 'young Onoda in uniform stands on the island, his name slip', draw(lt, d, t) {
      lubangMap({ jungle: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 400, y: 950, h: 300, role: 'guard', dir: 1 });
      ctx.restore();
      tree(300, 900, 0.8); tree(500, 920, 0.9);
      if (lt > on) K.slip('HIROO ONODA', 540, 1490, eob(seg(lt, on, on + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + on, 'pop'); }

  // 3 · In December nineteen forty-four, he landed on Lubang Island.
  { const st = cut_(2), de = Wd('december', 2) - st;
    add({ id: 'S03', at: st, cam: [500, 750], zoom: 0.13, note: 'a paper ship sails in from the strait toward Lubang, 1944 ribbon', draw(lt, d, t) {
      lubangMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(LANDING_ROUTE, p);
      K.ship(sx, sy, 0.28, clamp(sa, -0.2, 0.2));
      K.ribbon('1944', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > de) K.slip('LUBANG ISLAND', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + de, 'pop'); }

  // 4 · His commander ordered: never surrender, never die by your own hand.
  { const st = cut_(3), su = Wd('surrender', 3) - st;
    add({ id: 'S04', at: st, cam: [450, 900], zoom: 0.13, note: 'the commander faces Onoda and gives the order, a crimson seal', draw(lt, d, t) {
      lubangMap({ jungle: false, cityLabels: false });
      K.figure({ x: 330, y: 950, h: 300, role: 'king', dir: 1, arm: 50 });
      K.figure({ x: 560, y: 960, h: 260, role: 'guard', dir: -1 });
      K.seal(450, 720, eob(seg(lt, 0.15, 0.45)) * 1.0, 'T');
      tree(280, 1000, 0.8); tree(650, 1000, 0.8);
      if (lt > su) K.slip('NEVER SURRENDER', 540, 1490, eob(seg(lt, su, su + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + su, 'pop'); }

  // 5 · Weeks later, American troops landed, and the island fell.
  { const st = cut_(4), fe = Wd('fell', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.12, note: 'ships arrive from the strait, soldiers march onto the airfield', draw(lt, d, t) {
      lubangMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(LANDING_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(LANDING_ROUTE, pp); K.figure({ x: sx, y: sy + 40, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      K.ship(700, 640, 0.2, 0.05);
      if (lt > fe) K.slip('THE ISLAND FELL', 540, 1490, eob(seg(lt, fe, fe + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fe, 'thud'); }

  // 6 · Onoda and three comrades vanished into the jungle.
  { const st = cut_(5), ju = Wd('jungle', 5) - st;
    add({ id: 'S06', at: st, cam: [400, 850], zoom: 0.13, note: 'four soldiers walk the jungle path into the forest and fade among the trees', draw(lt, d, t) {
      lubangMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 4; i++) {
        const pp = clamp(p - i * 0.1);
        if (pp > 0) { const [sx, sy] = pathPt(JUNGLE_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 160, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > ju) K.slip('INTO THE JUNGLE', 540, 1490, eob(seg(lt, ju, ju + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ju, 'pop'); }

  // 7 · Leaflets fell from the sky, saying the war was over.
  { const st = cut_(6), le = Wd('leaflets', 6) - st;
    add({ id: 'S07', at: st, cam: [400, 850], zoom: 0.13, note: 'white leaflets drift down over the jungle, Onoda watches from the trees', draw(lt, d, t) {
      lubangMap();
      for (let i = 0; i < 6; i++) {
        const lx = 250 + i * 55 + Math.sin(t * 1.5 + i * 2.0) * 12;
        const ly = 620 + ((t * 55 + i * 83) % 320);
        leaflet(lx, ly, 0.8, Math.sin(t + i) * 0.4);
      }
      K.figure({ x: 430, y: 950, h: 180, role: 'guard', dir: -1 });
      if (lt > le) K.slip('LEAFLETS FELL', 540, 1490, eob(seg(lt, le, le + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + le, 'pop'); }

  // 8 · He called them enemy tricks, and stayed in the jungle.
  { const st = cut_(7), tr = Wd('tricks', 7) - st;
    add({ id: 'S08', at: st, cam: [400, 880], zoom: 0.14, note: 'Onoda alone in the deep jungle, a leaflet crumpled at his feet', draw(lt, d, t) {
      lubangMap();
      K.figure({ x: 400, y: 950, h: 280, role: 'guard', dir: 1 });
      // the crumpled leaflet at his feet
      ctx.save(); ctx.translate(480, 1010); ctx.rotate(0.5);
      cut(P_rr(-24, -16, 48, 32, 8), P.edge, { shadow: 0.4, edge: 2 });
      ctx.restore();
      tree(280, 950, 1.0); tree(520, 940, 0.9);
      if (lt > tr) K.slip('ENEMY TRICKS', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'pop'); }

  // 9 · One by one, his comrades surrendered or died.
  { const st = cut_(8), di = Wd('died', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.12, note: 'timeline 1950, 1954, 1972 — three comrades fade away one by one', draw(lt, d, t) {
      lubangMap({ jungle: false });
      K.timeline([1950, 1954, 1972], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 2);
      const spots = [
        { x: 300, y: 800, a: 0.1 },
        { x: 540, y: 800, a: 0.35 },
        { x: 780, y: 800, a: 0.6 },
      ];
      for (const s of spots) {
        const fade = 1 - eio(seg(lt, s.a, s.a + 0.3));
        ctx.save(); ctx.globalAlpha = Math.max(0, fade);
        K.figure({ x: s.x, y: s.y, h: 200, role: 'guard', dir: 1 });
        ctx.restore();
      }
      if (lt > di) K.slip('ONE BY ONE', 540, 1490, eob(seg(lt, di, di + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop'); }

  // 10 · For twenty-nine years, he fought a war already over.
  { const st = cut_(9), ye = Wd('years', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.11, note: 'timeline 1945 to 1974 stretches across the map, a lone figure walks it', draw(lt, d, t) {
      lubangMap();
      K.timeline([1945, 1955, 1965, 1974], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 3);
      const wx = lerp(200, 880, eio(clamp(lt / (d * 0.9))));
      K.figure({ x: wx, y: 820, h: 170, role: 'guard', dir: 1, walk: t * 6 });
      K.ribbon('29 YEARS', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > ye) K.slip('TWENTY-NINE YEARS', 540, 1490, eob(seg(lt, ye, ye + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ye, 'pop'); }

  // 11 · Then a young traveller found him, and fetched his old commander.
  { const st = cut_(10), tv = Wd('traveller', 10) - st;
    add({ id: 'S11', at: st, cam: [450, 880], zoom: 0.13, note: 'a young traveller meets Onoda in the jungle clearing, they shake hands', draw(lt, d, t) {
      lubangMap({ jungle: false });
      tree(280, 900, 0.9); tree(620, 920, 0.9);
      K.figure({ x: 380, y: 950, h: 270, role: 'merchant', dir: 1, arm: 40 });
      K.figure({ x: 540, y: 960, h: 270, role: 'guard', dir: -1, arm: 40 });
      if (lt > tv) K.slip('A TRAVELLER', 540, 1490, eob(seg(lt, tv, tv + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tv, 'pop'); }

  // 12 · On the ninth of March, his commander came back — and he surrendered.
  { const st = cut_(11), ma = Wd('march', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the old commander returns, Onoda lays down his sword, 9 March 1974', draw(lt, d, t) {
      lubangMap({ jungle: false });
      K.figure({ x: 430, y: 980, h: 280, role: 'king', dir: 1, arm: 50 });
      const bow = eio(seg(lt, 0.2, 0.7));
      ctx.save(); ctx.translate(650, 980); ctx.rotate(bow * 0.5);
      K.figure({ x: 0, y: 0, h: 270, role: 'guard', dir: -1 });
      ctx.restore();
      // the sword laid down on the ground
      ctx.save(); ctx.translate(560, 1080); ctx.rotate(0.35 + bow * 0.4);
      line([[0, 0], [110, 0]], P.ink, 6);
      line([[110, 0], [130, -8]], P.gold, 6);
      ctx.restore();
      K.ribbon('9 MARCH 1974', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      K.seal(880, 400, lt > ma ? eob(seg(lt, ma, ma + 0.3)) * 1.1 : 0, 'O');
      if (lt > ma) K.slip('HE SURRENDERED', 540, 1490, eob(seg(lt, ma, ma + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
