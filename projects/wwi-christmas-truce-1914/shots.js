// ENEMIES SANG CAROLS TOGETHER ON CHRISTMAS EVE. THEN THE GUNS CAME BACK. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Western Front in Flanders, Christmas 1914: two zigzag trench lines face
// each other across no man's land, German candles and fir trees on one side,
// British trenches on the other, and the men meet in the middle.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_circ, P_poly } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map is the strip of front near Ypres: German trench zigzags across
// y≈760, British trench across y≈1180, no man's land between them. A ruined
// wood stands at the left, a shattered farmhouse at the right.
const GERMAN_TRENCH = [[110, 760], [240, 730], [360, 770], [480, 735], [600, 765], [720, 730], [840, 765], [970, 740]];
const BRITISH_TRENCH = [[110, 1180], [240, 1210], [360, 1175], [480, 1205], [600, 1170], [720, 1200], [840, 1175], [970, 1205]];
const MEET_ROUTE = [[540, 1170], [540, 1010], [540, 830]];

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

// A small fir tree with candles on it.
function firTree(x, y, s, lit = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[0, -70], [-42, 10], [42, 10]]), P.forest, { shadow: 0.5, edge: 3 });
  cut(P_poly([[0, -110], [-30, -45], [30, -45]]), P.forest, { shadow: 0.5, edge: 3 });
  line([[-8, 10], [8, 10]], '#5E4630', 8);
  if (lit > 0) {
    ctx.save(); ctx.globalAlpha = lit;
    for (const [cx, cy] of [[-18, -20], [16, -30], [0, -60], [-8, 0]]) circle(cx, cy, 7, P.gold);
    ctx.restore();
  }
  ctx.restore();
}

// A small wooden cross, a field grave in no man's land.
function graveCross(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-7, -45, 14, 90, 4), P.sepia, { shadow: 0.5, edge: 3 });
  cut(P_rr(-28, -32, 56, 13, 4), P.sepia, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// trees=false hides the German fir trees where a figure stands on them.
function flandersMap(o = {}) {
  const { trees = true, germanLabel = true, britishLabel = true } = o;
  K.parchment(7);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // ruined wood at the left, shattered farmhouse at the right
  cut(P_poly([[120, 520], [220, 500], [260, 600], [180, 640], [110, 600]]), P.forest, { shadow: 0.6, edge: 5 });
  K.label('RUINED WOOD', 185, 570, 16);
  cut(P_rr(830, 1240, 130, 90, 6), P.stone, { shadow: 0.6, edge: 4 });
  cut(P_poly([[830, 1240], [895, 1180], [960, 1240]]), P.stoneDark, { shadow: 0.5, edge: 3 });
  K.label('FARMHOUSE', 895, 1360, 16);
  // the two trench lines
  line(GERMAN_TRENCH, P.sepia, 14);
  line(GERMAN_TRENCH, P.ink, 3);
  line(BRITISH_TRENCH, P.sepia, 14);
  line(BRITISH_TRENCH, P.ink, 3);
  if (germanLabel) K.label('GERMAN TRENCHES', 540, 690, 24);
  if (britishLabel) K.label('BRITISH TRENCHES', 540, 1290, 24);
  K.label("NO MAN'S LAND", 760, 980, 22, P.crimson);
  K.label('YPRES', 200, 1420, 20);
  if (trees) { firTree(300, 745, 0.9); firTree(700, 730, 0.85); firTree(880, 745, 0.8); }
  K.compass(920, 500, 0.4);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Christmas Eve, nineteen fourteen. The guns fell silent.
  { const st = Wd('silent', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Flanders front, two trench lines, snow falling', draw(lt, d, t) {
      flandersMap();
      // falling snow
      for (let i = 0; i < 14; i++) {
        const sx = 120 + ((i * 137 + t * 30) % 840);
        const sy = 500 + ((i * 211 + t * 60) % 900);
        ctx.save(); ctx.globalAlpha = 0.85; circle(sx, sy, 5, P.edge); ctx.restore();
      }
      K.ribbon('CHRISTMAS 1914', 540, 340, eob(seg(lt, 0.1, 0.45)), 80);
      if (lt > st) K.slip('THE GUNS FELL SILENT', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In Flanders, German soldiers lit candles and sang Silent Night.
  { const st = cut_(1), si = Wd('silent', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.13, note: 'German fir trees glow with candles, soldiers sing behind the trench', draw(lt, d, t) {
      flandersMap({ trees: false });
      const glow = 0.5 + 0.3 * Math.sin(t * 2);
      ctx.save(); ctx.globalAlpha = glow;
      for (const [tx, ty] of [[300, 745], [700, 730], [880, 745]]) circle(tx, ty - 40, 55, P.gold);
      ctx.restore();
      firTree(300, 745, 0.9, eob(seg(lt, 0.1, 0.5)));
      firTree(700, 730, 0.85, eob(seg(lt, 0.2, 0.6)));
      firTree(880, 745, 0.8, eob(seg(lt, 0.3, 0.7)));
      K.figure({ x: 420, y: 830, h: 200, role: 'guard', dir: 1, arm: 35 });
      K.figure({ x: 620, y: 830, h: 200, role: 'guard', dir: -1, arm: 35 });
      if (lt > si) K.slip('SILENT NIGHT', 540, 1490, eob(seg(lt, si, si + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + si, 'pop'); }

  // 3 · British soldiers answered with carols of their own.
  { const st = cut_(2), an = Wd('answered', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1120], zoom: 0.13, note: 'British soldiers behind their trench raise their voices in answer', draw(lt, d, t) {
      flandersMap();
      K.figure({ x: 420, y: 1260, h: 210, role: 'guard', dir: 1, arm: 40 });
      K.figure({ x: 620, y: 1260, h: 210, role: 'guard', dir: -1, arm: 40 });
      // carol notes floating up
      for (let i = 0; i < 3; i++) {
        const ny = 1080 - ((t * 50 + i * 60) % 180);
        ctx.save(); ctx.globalAlpha = 0.9; circle(430 + i * 90, ny, 9, P.ink); ctx.restore();
      }
      if (lt > an) K.slip('THE FIRST NOEL', 540, 1490, eob(seg(lt, an, an + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + an, 'pop'); }

  // 4 · Then men climbed out of the trenches and met in no man's land.
  { const st = cut_(3), tr = Wd('trenches', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 970], zoom: 0.12, note: 'a crimson route runs across no man\'s land as soldiers walk out to meet', draw(lt, d, t) {
      flandersMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(MEET_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.25);
        if (pp > 0) { const [sx, sy] = pathPt(MEET_ROUTE, pp); K.figure({ x: sx + (i ? 70 : -70), y: sy + 40, h: 190, role: 'guard', dir: i ? -1 : 1, walk: t * 8 }); }
      }
      if (lt > tr) K.slip("NO MAN'S LAND", 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + tr, 'pop'); }

  // 5 · They shook hands and traded whisky, jam, and cigarettes.
  { const st = cut_(4), wh = Wd('whisky', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 970], zoom: 0.14, note: 'two soldiers shake hands in no man\'s land, gift boxes between them', draw(lt, d, t) {
      flandersMap({ germanLabel: false, britishLabel: false });
      K.figure({ x: 420, y: 1060, h: 280, role: 'guard', dir: 1, arm: 55 });
      K.figure({ x: 660, y: 1060, h: 280, role: 'guard', dir: -1, arm: 55 });
      // gift boxes on the ground between them
      cut(P_rr(500, 1100, 70, 55, 6), P.crimson, { shadow: 0.6, edge: 3 });
      line([[535, 1100], [535, 1155]], P.gold, 6);
      cut(P_rr(585, 1120, 55, 42, 6), P.gold, { shadow: 0.6, edge: 3 });
      line([[612, 1120], [612, 1162]], P.crimson, 5);
      if (lt > wh) K.slip('GIFTS EXCHANGED', 540, 1490, eob(seg(lt, wh, wh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wh, 'pop'); }

  // 6 · Some even played football in the mud between the lines.
  { const st = cut_(5), fo = Wd('football', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 970], zoom: 0.13, note: 'a paper ball rolls between two soldiers in no man\'s land', draw(lt, d, t) {
      flandersMap();
      const bx = 540 + Math.sin(t * 2.2) * 130;
      K.figure({ x: 340, y: 1040, h: 240, role: 'guard', dir: 1, walk: t * 9 });
      K.figure({ x: 740, y: 1040, h: 240, role: 'guard', dir: -1, walk: t * 9 });
      // the ball rolls back and forth
      ctx.save(); ctx.translate(bx, 1080);
      cut(P_circ(0, 0, 26), P.edge, { shadow: 0.5, edge: 4 });
      ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke();
      ctx.restore();
      if (lt > fo) K.slip('A GAME OF FOOTBALL', 540, 1490, eob(seg(lt, fo, fo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'boing', { gain: 0.5 }); }

  // 7 · Together they buried the dead neither side could reach.
  { const st = cut_(6), bu = Wd('buried', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 970], zoom: 0.13, note: 'small wooden crosses rise in no man\'s land as soldiers bow their heads', draw(lt, d, t) {
      flandersMap();
      const rise = eob(seg(lt, 0.1, 0.6));
      graveCross(380, 1000, rise * 1);
      graveCross(540, 960, rise * 1.1);
      graveCross(700, 1000, rise * 0.95);
      K.figure({ x: 300, y: 1100, h: 220, role: 'guard', dir: 1, arm: 5 });
      K.figure({ x: 780, y: 1100, h: 220, role: 'guard', dir: -1, arm: 5 });
      if (lt > bu) K.slip('THE DEAD WERE BURIED', 540, 1490, eob(seg(lt, bu, bu + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'thud'); }

  // 8 · For one day, there was no hate on either side.
  { const st = cut_(7), ha = Wd('hate', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 970], zoom: 0.12, note: 'British and German soldiers stand shoulder to shoulder in the sun', draw(lt, d, t) {
      flandersMap();
      // winter sun breaks through
      ctx.save(); ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 1.5);
      cut(P_circ(540, 620, 110), '#EFC66A', { shadow: 0.4, edge: 5 });
      ctx.restore();
      K.figure({ x: 440, y: 1060, h: 280, role: 'guard', dir: 1, arm: 20 });
      K.figure({ x: 640, y: 1060, h: 280, role: 'guard', dir: -1, arm: 20 });
      if (lt > ha) K.slip('NO HATE THAT DAY', 540, 1490, eob(seg(lt, ha, ha + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ha, 'pop'); }

  // 9 · But the generals were furious and banned it ever happening again.
  { const st = cut_(8), fu = Wd('furious', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.12, note: 'a stern general stamps the order, a crimson seal slams down', draw(lt, d, t) {
      flandersMap();
      K.figure({ x: 540, y: 1050, h: 300, role: 'king', dir: 1, arm: 60 });
      const ss = lt > fu ? eob(seg(lt, fu, fu + 0.25)) * 1.1 : 0;
      K.seal(830, 700, ss, 'X');
      if (lt > fu) K.slip('NEVER AGAIN', 540, 1490, eob(seg(lt, fu, fu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fu, 'thud'); }

  // 10 · After Boxing Day, the meetings faded and the shells returned.
  { const st = cut_(9), sh = Wd('shells', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson shell bursts return over the trenches, the meeting is over', draw(lt, d, t) {
      flandersMap();
      for (let i = 0; i < 4; i++) {
        const bx = 260 + i * 180;
        const by = 700 + (i % 2) * 130;
        const bs = eob(seg(lt, 0.1 + i * 0.12, 0.3 + i * 0.12));
        if (bs > 0) {
          ctx.save(); ctx.globalAlpha = bs;
          cut(P_circ(bx, by, 34), P.crimson, { shadow: 0.5, edge: 4 });
          for (let k = 0; k < 5; k++) {
            const a = k * TAU / 5 + i;
            line([[bx, by], [bx + Math.cos(a) * 55, by + Math.sin(a) * 55]], P.gold, 5);
          }
          ctx.restore();
        }
      }
      if (lt > sh) K.slip('THE SHELLS RETURNED', 540, 1490, eob(seg(lt, sh, sh + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'thud'); }

  // 11 · The war ground on for four more years and millions died.
  { const st = cut_(10), mi = Wd('millions', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.1, note: 'a timeline runs from 1914 to 1918 across the map', draw(lt, d, t) {
      flandersMap();
      K.timeline([1914, 1915, 1916, 1917, 1918], 190, 1000, 700, eio(clamp(lt / (d * 0.9))), 4);
      if (lt > mi) K.slip('FOUR MORE YEARS', 540, 1490, eob(seg(lt, mi, mi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 12 · So remember, enemies once chose peace, if only for a day.
  { const st = cut_(11), pe = Wd('peace', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a lit fir tree glows between the trenches', draw(lt, d, t) {
      flandersMap({ germanLabel: false, britishLabel: false });
      const glow = 0.4 + 0.2 * Math.sin(t * 2);
      ctx.save(); ctx.globalAlpha = glow;
      cut(P_circ(540, 960, 130), P.gold, { shadow: 0.4, edge: 5 });
      ctx.restore();
      firTree(540, 1010, 1.6, 1);
      K.seal(880, 400, lt > pe ? eob(seg(lt, pe, pe + 0.3)) * 1.1 : 0, 'C');
      if (lt > pe) K.slip('PEACE, FOR A DAY', 540, 1490, eob(seg(lt, pe, pe + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pe, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
