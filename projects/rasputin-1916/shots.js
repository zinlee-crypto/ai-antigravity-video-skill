// THEY POISONED, SHOT, AND DROWNED RASPUTIN — BUT THE FAMOUS STORY IS MOSTLY A LIE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Russia in 1916: the land fills the top, the Nevka River runs along the bottom,
// and the Moika Palace stands in St Petersburg. The legend is shown as a tale —
// cakes, bullets, the frozen river — then the autopsy and the forensic review
// answer it with paper and a seal.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Russia fills the
// top of the map, the Nevka River is the sea showing along the bottom,
// the Moika Palace stands at St Petersburg, and the compass sits bottom-left.
const RUSSIA = [[80, 480], [1000, 480], [1000, 1080], [850, 1180], [200, 1180], [80, 1050]];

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

// The Moika Palace: a stone block with columns and a gold dome.
function palace(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-90, -40, 180, 110, 6), P.stone, { shadow: 0.7, edge: 5 });
  cut(() => { ctx.beginPath(); ctx.arc(0, -40, 34, Math.PI, TAU); ctx.closePath(); }, P.gold, { shadow: 0.5, edge: 3 });
  for (const cx of [-60, -20, 20, 60]) cut(P_rr(cx - 6, -20, 12, 90, 3), P.edge, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A plate of pink petit fours.
function cakes(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 70), P.edge, { shadow: 0.6, edge: 4 });
  for (const [cx, cy] of [[-30, -10], [0, -18], [30, -8], [-12, 18], [18, 16]]) {
    cut(P_circ(cx, cy, 16), '#E8A0A8', { shadow: 0.4, edge: 3 });
  }
  ctx.restore();
}

// A wine glass.
function wineGlass(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-18, -30], [18, -30], [0, 0]]), P.wine, { shadow: 0.4, edge: 3 });
  line([[0, 0], [0, 30]], P.ink, 4);
  line([[-14, 30], [14, 30]], P.ink, 4);
  ctx.restore();
}

// A gold starburst: one shot, drawn where a bullet struck.
function burst(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    line([[Math.cos(a) * 10, Math.sin(a) * 10], [Math.cos(a) * 34, Math.sin(a) * 34]], P.gold, 6);
  }
  circle(0, 0, 10, P.crimson);
  ctx.restore();
}

// The autopsy report: a paper sheet with ruled lines and a wax seal.
function report(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-80, -110, 160, 220, 6), P.edge, { shadow: 0.7, edge: 4 });
  for (let i = 0; i < 5; i++) line([[-55, -70 + i * 32], [55, -70 + i * 32]], P.ink, 3);
  K.seal(0, 70, 1, 'A');
  ctx.restore();
}

// An open book: Yusupov's memoirs.
function book(x, y, s = 1, open = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * open, s);
  cut(P_rr(-110, -70, 110, 140, 6), P.edge, { shadow: 0.6, edge: 4 });
  cut(P_rr(0, -70, 110, 140, 6), P.edge, { shadow: 0.6, edge: 4 });
  for (let i = 0; i < 4; i++) {
    line([[-90, -40 + i * 30], [-20, -40 + i * 30]], P.ink, 3);
    line([[20, -40 + i * 30], [90, -40 + i * 30]], P.ink, 3);
  }
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, cakes, bursts and slips.
function rasputinMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(RUSSIA), P.land, { shadow: 0.7, edge: 5 });
  K.label('RUSSIA', 540, 580, 26);
  K.label('NEVKA RIVER', 540, 1380, 20);
  palace(600, 850, 1);
  circle(600, 760, 9, P.crimson);
  if (cityLabels) K.label('ST PETERSBURG', 600, 1010, 20);
  if (cityLabels) K.label('MOIKA PALACE', 600, 1040, 16);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen sixteen, one man held the tsar's ear.
  { const st = Wd('sixteen', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Russia, St Petersburg glows, 1916 ribbon', draw(lt, d, t) {
      rasputinMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(600, 760, 13, P.gold);
      ctx.restore();
      K.ribbon('1916', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('NINETEEN SIXTEEN', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Grigori Rasputin, a Siberian peasant, advised the tsarina.
  { const st = cut_(1), ra = Wd('rasputin', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 900], zoom: 0.14, note: 'Rasputin the scholar stands with the tsar and tsarina at the palace', draw(lt, d, t) {
      rasputinMap({ cityLabels: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 450, y: 1010, h: 280, role: 'scholar', dir: 1, arm: 40 });
      K.figure({ x: 700, y: 1010, h: 280, role: 'king', dir: -1 });
      K.figure({ x: 830, y: 1020, h: 260, role: 'queen', dir: -1 });
      ctx.restore();
      if (lt > ra) K.slip('GRIGORI RASPUTIN', 540, 1490, eob(seg(lt, ra, ra + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ra, 'pop'); }

  // 3 · Nobles feared his power and decided he had to die.
  { const st = cut_(2), no = Wd('nobles', 2) - st;
    add({ id: 'S03', at: st, cam: [600, 900], zoom: 0.13, note: 'three nobles huddle and whisper, one raises his arm', draw(lt, d, t) {
      rasputinMap();
      K.figure({ x: 480, y: 1010, h: 260, role: 'king', dir: 1 });
      K.figure({ x: 640, y: 1020, h: 270, role: 'guard', dir: 1, arm: 60 });
      K.figure({ x: 790, y: 1010, h: 250, role: 'merchant', dir: -1 });
      if (lt > no) K.slip('HE HAD TO DIE', 540, 1490, eob(seg(lt, no, no + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + no, 'pop'); }

  // 4 · Prince Yusupov lured him to his palace one December night.
  { const st = cut_(3), yu = Wd('yusupov', 3) - st;
    add({ id: 'S04', at: st, cam: [600, 950], zoom: 0.14, note: 'Yusupov beckons Rasputin toward the palace door at night', draw(lt, d, t) {
      rasputinMap({ cityLabels: false });
      ctx.save(); ctx.globalAlpha = 0.85;
      circle(880, 560, 34, P.edge);
      ctx.restore();
      K.figure({ x: 460, y: 1010, h: 270, role: 'king', dir: 1, arm: 45 });
      K.figure({ x: 700, y: 1010, h: 260, role: 'scholar', dir: -1, walk: t * 4 });
      if (lt > yu) K.slip('PRINCE YUSUPOV', 540, 1490, eob(seg(lt, yu, yu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + yu, 'pop'); }

  // 5 · The legend says poisoned cakes and wine could not kill him.
  { const st = cut_(4), po = Wd('poisoned', 4) - st;
    add({ id: 'S05', at: st, cam: [600, 1000], zoom: 0.14, note: 'a table set with pink cakes and wine, a question mark hangs over it', draw(lt, d, t) {
      rasputinMap();
      cut(P_rr(400, 1050, 360, 26, 6), P.sepia, { shadow: 0.6, edge: 3 });
      cakes(540, 1010, 1);
      wineGlass(700, 1000, 1);
      wineGlass(420, 1000, 1);
      K.label('?', 540, 930, 56, P.crimson);
      if (lt > po) K.slip('POISONED CAKES', 540, 1490, eob(seg(lt, po, po + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + po, 'pop'); }

  // 6 · Then bullets, so the story goes, could not kill him either.
  { const st = cut_(5), bu = Wd('bullets', 5) - st;
    add({ id: 'S06', at: st, cam: [600, 900], zoom: 0.13, note: 'three gold starbursts flash, Rasputin stumbles as the story tells it', draw(lt, d, t) {
      rasputinMap({ cityLabels: false });
      const spots = [[500, 850], [620, 820], [720, 880]];
      for (let i = 0; i < 3; i++) {
        burst(spots[i][0], spots[i][1], eob(seg(lt, 0.1 + i * 0.15, 0.3 + i * 0.15)));
      }
      const stumble = eio(seg(lt, 0.3, 0.8));
      ctx.save(); ctx.translate(600, 1060); ctx.rotate(stumble * 0.25);
      K.figure({ x: 0, y: 0, h: 260, role: 'scholar', dir: 1, arm: 60 });
      ctx.restore();
      if (lt > bu) K.slip('COULD NOT KILL HIM', 540, 1490, eob(seg(lt, bu, bu + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'pop'); }

  // 7 · Finally, the legend says, they threw him in the frozen river.
  { const st = cut_(6), ri = Wd('river', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1250], zoom: 0.13, note: 'the Nevka River in winter, pale ice shards drift on dark water', draw(lt, d, t) {
      rasputinMap();
      for (let i = 0; i < 5; i++) {
        const ix = 200 + i * 170;
        const iy = 1230 + (i % 2) * 60;
        ctx.save(); ctx.translate(ix, iy); ctx.rotate((i % 2 ? 0.4 : -0.35) + Math.sin(t + i) * 0.05);
        cut(P_rr(-55, -14, 110, 28, 6), P.edge, { shadow: 0.4, edge: 3 });
        ctx.restore();
      }
      if (lt > ri) K.slip('THE FROZEN RIVER', 540, 1490, eob(seg(lt, ri, ri + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ri, 'pop'); }

  // 8 · But the autopsy found no poison in his body at all.
  { const st = cut_(7), au = Wd('autopsy', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.13, note: 'a scholar reads the autopsy report, sealed and ruled, beside the palace', draw(lt, d, t) {
      rasputinMap();
      K.figure({ x: 420, y: 1010, h: 270, role: 'scholar', dir: 1, arm: 40 });
      report(700, 960, eob(seg(lt, 0.1, 0.45)));
      if (lt > au) K.slip('NO POISON FOUND', 540, 1490, eob(seg(lt, au, au + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + au, 'pop'); }

  // 9 · A forensic review says the fatal shot came before the river.
  { const st = cut_(8), fa = Wd('fatal', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.12, note: 'one gold starburst above the palace, a dashed line runs down to the river', draw(lt, d, t) {
      rasputinMap();
      burst(600, 850, eob(seg(lt, 0.1, 0.4)));
      ctx.save(); ctx.globalAlpha = 0.6;
      K.dashedRoute([[600, 900], [600, 1050], [600, 1220]], 0.7);
      ctx.restore();
      if (lt > fa) K.slip('THE FATAL SHOT', 540, 1490, eob(seg(lt, fa, fa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'pop'); }

  // 10 · The poison, the escape, the drowning — mostly one man's tale.
  { const st = cut_(9), ta = Wd('tale', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.13, note: 'an open book, the memoirs, its pages turn in the light', draw(lt, d, t) {
      rasputinMap();
      book(540, 1010, 1, eob(seg(lt, 0.1, 0.5)));
      if (lt > ta) K.slip("ONE MAN'S TALE", 540, 1490, eob(seg(lt, ta, ta + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ta, 'pop'); }

  // 11 · Yusupov told the story himself, years after the murder.
  { const st = cut_(10), ye = Wd('years', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1916 to 1928, the memoir appears at the end of the line', draw(lt, d, t) {
      rasputinMap();
      K.timeline([1916, 1920, 1924, 1928], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 3);
      book(880, 700, 0.55, eob(seg(lt, 0.5, 0.8)));
      if (lt > ye) K.slip('YEARS AFTER', 540, 1490, eob(seg(lt, ye, ye + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ye, 'pop'); }

  // 12 · So remember, the legend outlived the man.
  { const st = cut_(11), le = Wd('legend', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a gold seal settles over St Petersburg', draw(lt, d, t) {
      rasputinMap({ cityLabels: false });
      K.seal(880, 400, lt > le ? eob(seg(lt, le, le + 0.3)) * 1.1 : 0, 'R');
      if (lt > le) K.slip('THE LEGEND OUTLIVED', 540, 1490, eob(seg(lt, le, le + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + le, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
