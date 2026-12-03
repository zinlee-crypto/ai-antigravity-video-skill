// THE DEADLIEST PILOT IN THE SKY WAS ONLY TWENTY-FIVE — THE RED BARON. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Western Front in northern France: Belgium top, France below, the Somme
// river running diagonally, the front line in dashed crimson, Vaux-sur-Somme
// where the red triplane fell on 21 April 1918. A red hunter appears in 1916,
// racks up eighty victories, leads the Flying Circus — and dies at twenty-five,
// the question of who fired the fatal shot still open.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_circ, P_poly } = K;

// ── geography (one shared map, so every shot lines up) ──
// The land rect is (70,470,940,960): x 70-1010, y 470-1430. Belgium sits top,
// France below, the Somme river runs diagonally from upper-left to lower-right,
// Vaux-sur-Somme on its bank at (700, 900). The front line runs from (300, 620)
// to (940, 1180). The German airfield is at (820, 620).
const BELGIUM = [[120, 500], [980, 500], [980, 640], [700, 700], [300, 690], [120, 620]];
const FRANCE = [[120, 700], [700, 720], [980, 660], [1000, 1330], [120, 1330]];
const SOMME_RIVER = [[180, 560], [350, 700], [520, 800], [700, 900], [860, 1060], [960, 1260]];
const FRONT_LINE = [[300, 620], [480, 760], [660, 880], [820, 1020], [940, 1180]];
const CHASE_PATH = [[250, 700], [450, 780], [620, 860], [700, 900]];
const FALL_PATH = [[700, 900], [740, 980], [760, 1060]];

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

// A paper triplane, side view: tail, fuselage, three stacked wings, propeller.
// dir 1 flies right, -1 flies left. colour crimson for the Baron, royal for Allies.
function triplane(x, y, s = 1, dir = 1, colour = P.crimson) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_poly([[-78, 0], [-108, -24], [-108, 24]]), colour, { shadow: 0.5, edge: 3 });
  ell(0, 0, 82, 20, colour);
  cut(P_rr(-36, -62, 72, 15, 5), colour, { shadow: 0.5, edge: 3 });
  cut(P_rr(-36, -8, 72, 15, 5), colour, { shadow: 0.5, edge: 3 });
  cut(P_rr(-36, 46, 72, 15, 5), colour, { shadow: 0.5, edge: 3 });
  circle(12, -16, 11, P.ink);
  line([[88, -18], [88, 18]], P.ink, 5);
  cut(P_circ(0, 0, 12), P.edge, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// A small tally row: n short vertical marks in ink, grouped in fives.
function tally(n, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < n; i++) {
    const gx = (i % 5) * 22, gy = Math.floor(i / 5) * 26;
    if (i % 5 === 4) line([[gx - 66, gy + 16], [gx, gy - 16]], P.ink, 4);
    else line([[gx, gy - 14], [gx, gy + 14]], P.ink, 4);
  }
  ctx.restore();
}

// A ground machine-gun post: sandbag ring and a gunner figure.
function gunPost(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 34), P.stoneDark, { shadow: 0.5, edge: 3 });
  line([[0, -10], [46, -34]], P.ink, 7);
  K.figure({ x: -8, y: 26, h: 130, role: 'guard', dir: 1 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add planes, tallies and slips.
function redBaronMap(o = {}) {
  const { frontLine = true, cityLabels = true } = o;
  K.parchment(7);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(BELGIUM), P.parchDark, { shadow: 0.6, edge: 5 });
  K.label('BELGIUM', 560, 560, 20);
  cut(P_poly(FRANCE), P.land, { shadow: 0.6, edge: 5 });
  // the Somme river, a sea-blue ribbon across the map
  ctx.save(); ctx.strokeStyle = P.seaDark; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath();
  SOMME_RIVER.forEach((pt, i) => (i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])));
  ctx.stroke(); ctx.restore();
  K.label('SOMME', 420, 760, 18, P.seaDark);
  if (frontLine) {
    ctx.save(); ctx.globalAlpha = 0.85;
    K.dashedRoute(FRONT_LINE, 1);
    ctx.restore();
    K.label('FRONT LINE', 480, 700, 16, P.crimson);
  }
  circle(700, 900, 9, P.crimson);
  if (cityLabels) K.label('VAUX-SUR-SOMME', 700, 955, 16);
  circle(820, 620, 9, P.gold);
  if (cityLabels) K.label('AIRFIELD', 820, 665, 16);
  if (cityLabels) K.label('FRANCE', 400, 1300, 22);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen sixteen, a new hunter appeared over France.
  { const st = Wd('hunter', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Western Front, a red triplane slides in from the left', draw(lt, d, t) {
      redBaronMap();
      const px = lerp(-160, 540, eio(clamp(lt / (d * 0.8))));
      triplane(px, 820, 0.9, 1, P.crimson);
      if (lt > st) K.slip('NEW HUNTER', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · His name was Manfred von Richthofen. He painted his plane red.
  { const st = cut_(1), rd = Wd('red', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.13, note: 'the Baron stands by his red triplane, 1916 ribbon', draw(lt, d, t) {
      redBaronMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 430, y: 950, h: 300, role: 'guard', dir: 1, arm: 30 });
      ctx.restore();
      // crimson cap over the figure's head (head centre ~y 697)
      ctx.save(); ctx.globalAlpha = ms;
      cut(P_circ(430, 697, 34), P.crimson, { shadow: 0.5, edge: 4 });
      ctx.restore();
      triplane(700, 880, 1.0, 1, P.crimson);
      K.ribbon('1916', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > rd) K.slip('MANFRED VON RICHTHOFEN', 540, 1490, eob(seg(lt, rd, rd + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + rd, 'pop'); }

  // 3 · Enemy pilots feared that red flash in the sky.
  { const st = cut_(2), fl = Wd('flash', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.12, note: 'a grey Allied plane flees, the red triplane chases it down a dashed route', draw(lt, d, t) {
      redBaronMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [ax, ay] = pathPt(CHASE_PATH, clamp(p + 0.12));
      triplane(ax, ay - 60, 0.7, 1, P.royal);
      const [rx, ry] = pathPt(CHASE_PATH, p);
      triplane(rx, ry + 40, 0.9, 1, P.crimson);
      const head = K.dashedRoute(CHASE_PATH, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      if (lt > fl) K.slip('RED FLASH', 540, 1490, eob(seg(lt, fl, fl + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.7 }); cue(st + fl, 'pop'); }

  // 4 · Victory after victory, he shot down eighty Allied aircraft.
  { const st = cut_(3), ei = Wd('eighty', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.11, note: 'tally marks fill the map in rows, the red triplane above them', draw(lt, d, t) {
      redBaronMap({ frontLine: false });
      const shown = Math.floor(eio(clamp(lt / (d * 0.85))) * 40);
      tally(shown, 220, 640, 1.0);
      tally(Math.max(0, shown - 20), 220, 900, 1.0);
      triplane(540, 1180, 1.0, 1, P.crimson);
      if (lt > ei) K.slip('EIGHTY VICTORIES', 540, 1490, eob(seg(lt, ei, ei + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ei, 'pop'); }

  // 5 · No pilot in the war ever matched that number.
  { const st = cut_(4), ma = Wd('matched', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.12, note: 'timeline 1916 to 1918, the red tally towers over the grey Allied tally', draw(lt, d, t) {
      redBaronMap();
      K.timeline([1916, 1917, 1918], 200, 950, 680, eio(clamp(lt / (d * 0.85))), 2);
      tally(16, 300, 720, 0.8);
      K.label('80', 330, 660, 40, P.crimson);
      tally(8, 700, 720, 0.8);
      K.label('ALLIES', 730, 660, 20);
      triplane(540, 1150, 0.9, 1, P.crimson);
      if (lt > ma) K.slip('NO ONE MATCHED HIM', 540, 1490, eob(seg(lt, ma, ma + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop'); }

  // 6 · He led the Flying Circus, Germany's most feared fighter wing.
  { const st = cut_(5), ci = Wd('circus', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 850], zoom: 0.11, note: 'a formation of red triplanes sweeps across the map in a V', draw(lt, d, t) {
      redBaronMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const spots = [[-0.25, -90], [0, 0], [0.25, -90], [-0.5, -180], [0.5, -180]];
      for (const [off, dy] of spots) {
        const [fx, fy] = pathPt(CHASE_PATH, clamp(p + off));
        if (p + off > 0) triplane(fx, fy + dy, 0.7, 1, P.crimson);
      }
      if (lt > ci) K.slip('FLYING CIRCUS', 540, 1490, eob(seg(lt, ci, ci + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.5, gain: 0.7 }); cue(st + ci, 'pop'); }

  // 7 · His red triplane became legend, though most kills came before it.
  { const st = cut_(6), tr = Wd('triplane', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.14, note: 'one big red triplane centre frame, a smaller grey Albatros behind it', draw(lt, d, t) {
      redBaronMap({ frontLine: false });
      const sc = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = 0.85;
      triplane(300, 1150, 0.55, 1, P.royal);
      ctx.restore();
      ctx.save(); ctx.translate(540, 850); ctx.scale(sc, sc); ctx.translate(-540, -850);
      triplane(540, 850, 1.5, 1, P.crimson);
      ctx.restore();
      if (lt > tr) K.slip('RED TRIPLANE', 540, 1490, eob(seg(lt, tr, tr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'pop'); }

  // 8 · But on April twenty-first, nineteen eighteen, his luck ran out.
  { const st = cut_(7), lu = Wd('luck', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.13, note: 'ribbon 21 April 1918, the red triplane low over the Somme, the sky darkens', draw(lt, d, t) {
      redBaronMap();
      ctx.save(); ctx.globalAlpha = 0.25 * eio(clamp(lt / (d * 0.7)));
      ctx.fillStyle = P.ink; ctx.fillRect(70, 470, 940, 960);
      ctx.restore();
      triplane(540, 800, 1.0, 1, P.crimson);
      K.ribbon('21 APRIL 1918', 540, 340, eob(seg(lt, 0.15, 0.45)), 84);
      if (lt > lu) K.slip('HIS LUCK RAN OUT', 540, 1490, eob(seg(lt, lu, lu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + lu, 'thud'); }

  // 9 · Chasing one last enemy over the Somme, he was shot down.
  { const st = cut_(8), sh = Wd('shot', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 950], zoom: 0.14, note: 'the red triplane dives low over the Somme toward the ground guns', draw(lt, d, t) {
      redBaronMap();
      const p = eio(clamp(lt / (d * 0.8)));
      const [px, py, pa] = pathPt(FALL_PATH, p);
      ctx.save(); ctx.translate(px, py); ctx.rotate(clamp(pa, 0, 1.1)); ctx.translate(-px, -py);
      triplane(px, py, 0.95, 1, P.crimson);
      ctx.restore();
      gunPost(640, 1120, 1);
      gunPost(860, 1140, 0.9);
      if (lt > sh) K.slip('SHOT DOWN', 540, 1490, eob(seg(lt, sh, sh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + sh, 'thud'); }

  // 10 · Who fired the fatal bullet is still debated today.
  { const st = cut_(9), de = Wd('debated', 9) - st;
    add({ id: 'S10', at: st, cam: [700, 950], zoom: 0.13, note: 'two arrows converge on the fallen triplane: one from the sky, one from the ground', draw(lt, d, t) {
      redBaronMap();
      triplane(760, 1060, 0.8, 1, P.crimson);
      const p = eio(clamp(lt / (d * 0.8)));
      const skyHead = K.dashedRoute([[540, 700], [660, 880], [740, 1020]], p);
      if (p > 0.05) headAt(skyHead, P.royal, 1);
      const groundHead = K.dashedRoute([[640, 1180], [700, 1130], [745, 1085]], p);
      if (p > 0.05) headAt(groundHead, P.crimson, 1);
      K.label('FROM THE SKY?', 520, 700, 18, P.royal);
      K.label('FROM THE GROUND?', 700, 1240, 18, P.crimson);
      if (lt > de) K.slip('STILL DEBATED', 540, 1490, eob(seg(lt, de, de + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de, 'pop'); }

  // 11 · He was twenty-five, with eighty victories to his name.
  { const st = cut_(10), vi = Wd('victories', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1892 to 1918, a short life against a long tally of eighty', draw(lt, d, t) {
      redBaronMap({ frontLine: false });
      K.timeline([1892, 1900, 1910, 1918], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 3);
      K.label('BORN 1892', 200, 1010, 18);
      K.label('DIED 1918', 880, 1010, 18);
      tally(40, 220, 640, 1.0);
      K.label('80 VICTORIES', 540, 590, 28, P.crimson);
      if (lt > vi) K.slip('TWENTY-FIVE YEARS OLD', 540, 1490, eob(seg(lt, vi, vi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + vi, 'pop'); }

  // 12 · The deadliest pilot in the sky was only twenty-five.
  { const st = cut_(11), de2 = Wd('deadliest', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, one small red triplane alone in a wide sky, the seal closes it', draw(lt, d, t) {
      redBaronMap({ frontLine: false });
      triplane(540, 820, 0.7, 1, P.crimson);
      K.seal(880, 400, lt > de2 ? eob(seg(lt, de2, de2 + 0.3)) * 1.1 : 0, 'R');
      if (lt > de2) K.slip('ONLY TWENTY-FIVE', 540, 1490, eob(seg(lt, de2, de2 + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + de2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
