// HE TOLD HIS KIDNAPPERS TO CHARGE MORE — THEN CRUCIFIED THEM ALL. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Aegean in 75 BC: the Cilician coast of Anatolia across the top, Miletus
// on the west coast at the left, the pirate island in the middle of the sea,
// and Rhodes down at the bottom-right. A young Caesar sails for Rhodes, is
// seized, laughs at his ransom, waits thirty-eight days, walks free — and
// comes straight back with a fleet.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Anatolia (Cilicia)
// runs along the top, Miletus sits on the left coast, the pirate island is
// mid-sea, Rhodes is the island bottom-right. The sailing route runs from
// Miletus to Rhodes; the pirates strike from their island to cut it off.
const ANATOLIA = [[70, 470], [1010, 470], [1010, 600], [700, 640], [420, 610], [70, 560]];
const MILETUS = [[70, 700], [300, 700], [330, 900], [210, 1010], [70, 950]];
const PIRATE_ISLE = [[470, 840], [580, 820], [625, 890], [545, 955], [455, 920]];
const RHODES = [[820, 1150], [950, 1130], [990, 1210], [900, 1290], [810, 1245]];
const SAIL_ROUTE = [[250, 960], [450, 1010], [650, 1080], [860, 1170]];
const INTERCEPT = [[545, 880], [600, 960], [650, 1050]];
const RETURN_ROUTE = [[250, 960], [400, 950], [540, 905]];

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

// A small pile of gold coins in a grid, with a label above it.
function coins(x, y, n, labelText) {
  for (let i = 0; i < n; i++) {
    const cx = x + (i % 5) * 30, cy = y + Math.floor(i / 5) * 30;
    cut(P_circ(cx, cy, 12), P.gold, { shadow: 0.4, edge: 2 });
  }
  K.label(labelText, x + 60, y - 30, 22);
}

// A plain wooden cross on a hill — no figure on it, no gore.
function woodenCross(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -90]], '#5E4630', 10);
  line([[-35, -55], [35, -55]], '#5E4630', 9);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function aegeanMap(o = {}) {
  const { isleLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ANATOLIA), P.land, { shadow: 0.7, edge: 5 });
  K.label('CILICIA', 880, 540, 22);
  K.label('ANATOLIA', 300, 540, 18);
  cut(P_poly(MILETUS), P.land, { shadow: 0.7, edge: 5 });
  K.label('MILETUS', 195, 860, 20);
  cut(P_poly(PIRATE_ISLE), P.land, { shadow: 0.7, edge: 5 });
  if (isleLabel) K.label('PIRATE ISLAND', 545, 1000, 16);
  cut(P_poly(RHODES), P.land, { shadow: 0.7, edge: 5 });
  K.label('RHODES', 895, 1215, 20);
  K.label('AEGEAN SEA', 700, 1400, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · A young Roman sailed to Rhodes — when Cilician pirates seized him.
  { const st = Wd('rhodes', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Aegean, a Roman ship sails from Miletus toward Rhodes', draw(lt, d, t) {
      aegeanMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(SAIL_ROUTE, p);
      K.ship(sx, sy, 0.3, clamp(sa, -0.2, 0.2));
      if (lt > st) K.slip('SAILING TO RHODES', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In seventy-five BC, pirates held Julius Caesar for ransom.
  { const st = cut_(1), ra = Wd('ransom', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 950], zoom: 0.13, note: 'a pirate ship cuts across the sailing route, 75 BC ribbon', draw(lt, d, t) {
      aegeanMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(INTERCEPT, p);
      K.ship(sx, sy, 0.3, clamp(sa, -0.3, 0.3));
      K.ship(650, 1080, 0.22, 0.1);
      K.ribbon('75 BC', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ra) K.slip('HELD FOR RANSOM', 540, 1490, eob(seg(lt, ra, ra + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ra, 'pop'); }

  // 3 · They demanded twenty talents. He laughed — and told them to ask fifty.
  { const st = cut_(2), fi = Wd('fifty', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'two piles of gold coins on the island, twenty talents and fifty talents', draw(lt, d, t) {
      aegeanMap({ isleLabel: false });
      coins(360, 900, 10, '20 TALENTS');
      const big = eob(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.globalAlpha = big;
      coins(640, 880, 25, '50 TALENTS');
      ctx.restore();
      if (lt > fi) K.slip('HE ASKED FIFTY', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 4 · For thirty-eight days, he ordered them about like a captain.
  { const st = cut_(3), ca = Wd('captain', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.14, note: 'Caesar stands tall on the pirate island, giving orders, pirates sit around him', draw(lt, d, t) {
      aegeanMap({ isleLabel: false });
      K.figure({ x: 545, y: 940, h: 280, role: 'king', dir: 1, arm: 55 });
      K.figure({ x: 420, y: 960, h: 180, role: 'sailor', dir: 1 });
      K.figure({ x: 670, y: 960, h: 180, role: 'sailor', dir: -1 });
      if (lt > ca) K.slip('LIKE A CAPTAIN', 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'pop'); }

  // 5 · He made them hear his poems — and promised to crucify them.
  { const st = cut_(4), po = Wd('poems', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.14, note: 'Caesar reads from a scroll, the pirates listen, a scroll unfurls', draw(lt, d, t) {
      aegeanMap({ isleLabel: false });
      K.figure({ x: 500, y: 940, h: 260, role: 'scholar', dir: 1, arm: 40 });
      // the unfurled scroll in front of him
      ctx.save(); ctx.translate(600, 1010); ctx.rotate(0.06);
      cut(P_rr(0, -30, 130, 60, 8), P.edge, { shadow: 0.5, edge: 3 });
      line([[15, -15], [115, -15]], P.ink, 3);
      line([[15, 0], [100, 0]], P.ink, 3);
      line([[15, 15], [110, 15]], P.ink, 3);
      ctx.restore();
      K.figure({ x: 700, y: 960, h: 180, role: 'sailor', dir: -1 });
      if (lt > po) K.slip('HEAR HIS POEMS', 540, 1490, eob(seg(lt, po, po + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + po, 'pop'); }

  // 6 · The pirates laughed. They thought he was only joking.
  { const st = cut_(5), jo = Wd('joking', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.14, note: 'the pirates laugh, rocking with mirth, Caesar watches calmly', draw(lt, d, t) {
      aegeanMap({ isleLabel: false });
      const rock = Math.sin(t * 5) * 0.08;
      ctx.save(); ctx.translate(430, 960); ctx.rotate(rock);
      K.figure({ x: 0, y: 0, h: 190, role: 'sailor', dir: 1, arm: 60 });
      ctx.restore();
      ctx.save(); ctx.translate(660, 960); ctx.rotate(-rock);
      K.figure({ x: 0, y: 0, h: 190, role: 'sailor', dir: -1, arm: 60 });
      ctx.restore();
      K.figure({ x: 545, y: 930, h: 240, role: 'king', dir: 1 });
      if (lt > jo) K.slip('ONLY JOKING', 540, 1490, eob(seg(lt, jo, jo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + jo, 'pop'); }

  // 7 · Then the ransom arrived, and Caesar walked free.
  { const st = cut_(6), fr = Wd('free', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.13, note: 'a ship brings a gold chest to the island, Caesar walks down to the shore', draw(lt, d, t) {
      aegeanMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa] = pathPt(SAIL_ROUTE, p * 0.55);
      K.ship(sx, sy, 0.26, clamp(sa, -0.2, 0.2));
      // the gold chest on the shore
      cut(P_rr(600, 950, 70, 45, 6), P.gold, { shadow: 0.6, edge: 4 });
      line([[600, 950], [670, 950]], P.ink, 4);
      const wx = lerp(545, 640, eob(seg(lt, 0.3, 0.8)));
      K.figure({ x: wx, y: 940, h: 240, role: 'king', dir: 1, walk: t * 8 });
      if (lt > fr) K.slip('CAESAR WALKED FREE', 540, 1490, eob(seg(lt, fr, fr + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fr, 'pop'); }

  // 8 · He raised a fleet at Miletus — and sailed back.
  { const st = cut_(7), fl = Wd('fleet', 7) - st;
    add({ id: 'S08', at: st, cam: [450, 950], zoom: 0.13, note: 'a crimson route runs from Miletus to the pirate island, Roman ships follow it', draw(lt, d, t) {
      aegeanMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(RETURN_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.25);
        if (pp > 0) { const [sx, sy, sa] = pathPt(RETURN_ROUTE, pp); K.ship(sx, sy, 0.24, clamp(sa, -0.25, 0.25)); }
      }
      if (lt > fl) K.slip('RAISED A FLEET', 540, 1490, eob(seg(lt, fl, fl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fl, 'pop'); }

  // 9 · He found them still anchored where they had held him.
  { const st = cut_(8), an = Wd('anchored', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.14, note: 'the pirate ships lie still at anchor off their island, unaware', draw(lt, d, t) {
      aegeanMap();
      K.ship(480, 830, 0.2, 0.05);
      K.ship(600, 820, 0.2, -0.05);
      K.ship(545, 780, 0.16, 0.02);
      // anchor ropes hanging into the water
      line([[480, 850], [480, 890]], P.ink, 4);
      line([[600, 840], [600, 880]], P.ink, 4);
      if (lt > an) K.slip('FOUND THEM ANCHORED', 540, 1490, eob(seg(lt, an, an + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + an, 'pop'); }

  // 10 · The governor hesitated — so Caesar acted himself.
  { const st = cut_(9), he = Wd('hesitated', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.13, note: 'the governor sits on his chair, hand raised in delay, Caesar turns away to act', draw(lt, d, t) {
      aegeanMap({ isleLabel: false });
      // the governor's chair and purse at Pergamon, on the Anatolian coast
      cut(P_rr(700, 520, 90, 60, 6), P.stone, { shadow: 0.6, edge: 4 });
      K.figure({ x: 745, y: 560, h: 220, role: 'king', dir: -1, arm: 70 });
      cut(P_rr(620, 560, 50, 35, 8), P.wine, { shadow: 0.5, edge: 3 });
      K.figure({ x: 480, y: 900, h: 250, role: 'guard', dir: 1, walk: t * 6 });
      if (lt > he) K.slip('GOVERNOR HESITATED', 540, 1490, eob(seg(lt, he, he + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + he, 'pop'); }

  // 11 · He crucified them all, exactly as he had promised.
  { const st = cut_(10), pr = Wd('promised', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.13, note: 'three plain wooden crosses rise on the island hill, the sea quiet behind them', draw(lt, d, t) {
      aegeanMap({ isleLabel: false });
      woodenCross(480, 950, eob(seg(lt, 0.1, 0.4)));
      woodenCross(545, 940, eob(seg(lt, 0.2, 0.5)));
      woodenCross(610, 950, eob(seg(lt, 0.3, 0.6)));
      if (lt > pr) K.slip('AS HE PROMISED', 540, 1490, eob(seg(lt, pr, pr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'thud'); }

  // 12 · So remember, never laugh at a hostage.
  { const st = cut_(11), la = Wd('laugh', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the Aegean calm again, a gold seal settles over Rhodes', draw(lt, d, t) {
      aegeanMap();
      K.seal(880, 400, lt > la ? eob(seg(lt, la, la + 0.3)) * 1.1 : 0, 'C');
      if (lt > la) K.slip('NEVER LAUGH', 540, 1490, eob(seg(lt, la, la + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + la, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
