// THE WORLD WAS ONE VOTE FROM NUCLEAR WAR. ONE MAN SAID NO. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Caribbean in October 1962: Cuba sits at the top, American destroyers
// patrol the sea above, and the Soviet submarine B-59 hides deep below them.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_circ, P_poly } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Cuba is the land
// mass at the top. The American ships patrol the surface at y≈600. B-59
// hides deep at y≈1150. Depth charges fall between them.
const CUBA = [[140, 540], [420, 500], [700, 540], [760, 600], [620, 660], [340, 670], [150, 620]];
const SUB_X = 540, SUB_Y = 1150;
const PATROL = [[200, 620], [540, 600], [880, 620]];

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

// The Soviet submarine B-59, side view, conning tower on top.
function submarine(x, y, s, shake = 0) {
  ctx.save(); ctx.translate(x + shake, y); ctx.scale(s, s);
  ell(0, 0, 220, 42, '#4A3A2C');
  cut(P_rr(-40, -95, 80, 60, 8), '#4A3A2C', { shadow: 0.5, edge: 3 });
  cut(P_circ(-140, 0, 12), P.edge, { shadow: 0.3, edge: 2 });
  cut(P_circ(-60, 0, 12), P.edge, { shadow: 0.3, edge: 2 });
  cut(P_circ(20, 0, 12), P.edge, { shadow: 0.3, edge: 2 });
  cut(P_poly([[220, 0], [270, -30], [270, 30]]), '#4A3A2C', { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A nuclear torpedo: long cylinder with a crimson warhead tip.
function torpedo(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-140, -22, 240, 44, 20), P.stoneDark, { shadow: 0.6, edge: 4 });
  cut(P_poly([[100, -22], [150, 0], [100, 22]]), P.crimson, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-140, -22], [-175, -45], [-140, 0]]), P.ink, { shadow: 0.4, edge: 2 });
  cut(P_poly([[-140, 22], [-175, 45], [-140, 0]]), P.ink, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add ships, charges and slips.
// sub=false hides B-59 where a close-up replaces it.
function caribbeanMap(o = {}) {
  const { sub = true, cubaLabel = true, shake = 0 } = o;
  K.parchment(5);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // depth shading: darker as the water deepens
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = P.seaDark; ctx.fillRect(70, 1000, 940, 430); ctx.restore();
  cut(P_poly(CUBA), P.land, { shadow: 0.7, edge: 5 });
  if (cubaLabel) K.label('CUBA', 430, 590, 28);
  K.label('CARIBBEAN SEA', 540, 1400, 22);
  K.label('DEEP WATER', 850, 1240, 18);
  if (sub) submarine(SUB_X, SUB_Y, 1, shake);
  K.compass(920, 500, 0.4);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · October nineteen sixty-two. The world stood on the edge.
  { const st = Wd('edge', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Caribbean, Cuba at the top, the sea below', draw(lt, d, t) {
      caribbeanMap();
      K.ribbon('OCTOBER 1962', 540, 340, eob(seg(lt, 0.1, 0.45)), 80);
      if (lt > st) K.slip('THE WORLD ON EDGE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · American and Soviet missiles stared at each other over Cuba.
  { const st = cut_(1), cu = Wd('cuba', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.13, note: 'Cuba with missile shapes on it, American ships closing in from the sea', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      // missile shapes standing on Cuba
      for (const [mx, my] of [[330, 620], [480, 610], [620, 620]]) {
        const ms = eob(seg(lt, 0.1 + (mx - 330) * 0.0006, 0.4 + (mx - 330) * 0.0006));
        if (ms > 0) {
          ctx.save(); ctx.translate(mx, my); ctx.scale(ms, ms);
          cut(P_rr(-12, -80, 24, 80, 10), P.ink, { shadow: 0.5, edge: 3 });
          cut(P_poly([[0, -110], [-14, -78], [14, -78]]), P.crimson, { shadow: 0.4, edge: 2 });
          ctx.restore();
        }
      }
      K.ship(300, 760, 0.11, 0.05);
      K.ship(760, 780, 0.11, -0.05);
      if (lt > cu) K.slip('MISSILES OVER CUBA', 540, 1490, eob(seg(lt, cu, cu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cu, 'pop'); }

  // 3 · Beneath the sea, the Soviet submarine B-59 was hiding.
  { const st = cut_(2), su = Wd('submarine', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1150], zoom: 0.14, note: 'close on B-59 deep underwater, faint light from above', draw(lt, d, t) {
      caribbeanMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 1.5);
      cut(P_poly([[200, 470], [880, 470], [700, 1000], [380, 1000]]), '#EFC66A', { shadow: 0, edge: 0 });
      ctx.restore();
      submarine(SUB_X, SUB_Y, 1.15);
      if (lt > su) K.slip('SUBMARINE B-59', 540, 1490, eob(seg(lt, su, su + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + su, 'pop'); }

  // 4 · American destroyers dropped depth charges to force it up.
  { const st = cut_(3), ch = Wd('charges', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.12, note: 'destroyers above, depth charges sinking toward the submarine', draw(lt, d, t) {
      caribbeanMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(PATROL, p);
      if (p > 0.05) headAt(head, P.royal, 1);
      K.ship(300, 640, 0.12, 0.05);
      K.ship(760, 640, 0.12, -0.05);
      // depth charges sinking
      for (let i = 0; i < 4; i++) {
        const cy = 700 + ((t * 120 + i * 130) % 380);
        const cx = 340 + i * 120;
        ctx.save(); ctx.globalAlpha = 0.9; circle(cx, cy, 14, P.ink); ctx.restore();
        if (cy > 1040) {
          ctx.save(); ctx.globalAlpha = 0.5;
          cut(P_circ(cx, cy, 30), P.gold, { shadow: 0.4, edge: 3 });
          ctx.restore();
        }
      }
      if (lt > ch) K.slip('DEPTH CHARGES', 540, 1490, eob(seg(lt, ch, ch + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ch, 'thud'); }

  // 5 · The crew believed the war had begun.
  { const st = cut_(4), be = Wd('believed', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1150], zoom: 0.15, note: 'inside the shaking submarine, three officers crowd together', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      const shake = Math.sin(t * 22) * 6;
      submarine(SUB_X, SUB_Y, 1.15, shake);
      K.figure({ x: 430, y: 1150, h: 200, role: 'sailor', dir: 1, arm: 40 });
      K.figure({ x: 540, y: 1150, h: 200, role: 'guard', dir: 1, arm: 60 });
      K.figure({ x: 650, y: 1150, h: 200, role: 'sailor', dir: -1, arm: 40 });
      if (lt > be) K.slip('THEY BELIEVED WAR HAD BEGUN', 540, 1490, eob(seg(lt, be, be + 0.3)), -0.02, 34);
    } });
    cue(st, 'whoosh'); cue(st + be, 'thud'); }

  // 6 · The captain ordered a nuclear torpedo ready to fire.
  { const st = cut_(5), nu = Wd('nuclear', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1150], zoom: 0.15, note: 'close-up of the torpedo with its crimson warhead, ready in the tube', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      submarine(SUB_X, SUB_Y, 1.15);
      const tx = lerp(300, 540, eob(seg(lt, 0.1, 0.6)));
      torpedo(tx, 1150, 0.9);
      if (lt > nu) K.slip('NUCLEAR TORPEDO', 540, 1490, eob(seg(lt, nu, nu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + nu, 'boing', { gain: 0.5 }); }

  // 7 · The political officer agreed. Two votes said yes.
  { const st = cut_(6), vo = Wd('votes', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1150], zoom: 0.14, note: 'two officers raise their arms in agreement, the third stands still', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      submarine(SUB_X, SUB_Y, 1);
      K.figure({ x: 380, y: 1130, h: 230, role: 'guard', dir: 1, arm: 75 });
      K.figure({ x: 540, y: 1130, h: 230, role: 'merchant', dir: 1, arm: 75 });
      K.figure({ x: 700, y: 1130, h: 230, role: 'sailor', dir: -1, arm: 5 });
      // two crimson check marks over the agreeing officers
      for (const [cx, cy] of [[380, 850], [540, 850]]) {
        const cs = lt > vo ? eob(seg(lt, vo, vo + 0.25)) : 0;
        if (cs > 0) {
          ctx.save(); ctx.globalAlpha = cs;
          line([[cx - 25, cy], [cx - 5, cy + 22], [cx + 28, cy - 22]], P.crimson, 10);
          ctx.restore();
        }
      }
      if (lt > vo) K.slip('TWO VOTES SAID YES', 540, 1490, eob(seg(lt, vo, vo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + vo, 'pop'); }

  // 8 · But one more signature was needed, from Vasili Arkhipov.
  { const st = cut_(7), ar = Wd('arkhipov', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1100], zoom: 0.15, note: 'Arkhipov stands large in the centre, the third signature that was needed', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      submarine(SUB_X, SUB_Y, 1);
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 1150, h: 320, role: 'sailor', dir: 1, arm: 20 });
      ctx.restore();
      if (lt > ar) K.slip('VASILI ARKHIPOV', 540, 1490, eob(seg(lt, ar, ar + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'pop'); }

  // 9 · Arkhipov refused. He said surface first, and ask Moscow.
  { const st = cut_(8), re = Wd('refused', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1100], zoom: 0.14, note: 'Arkhipov holds out a flat hand, refusing, pointing up to the surface', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      submarine(SUB_X, SUB_Y, 1);
      K.figure({ x: 540, y: 1150, h: 300, role: 'sailor', dir: 1, arm: 80 });
      // an arrow pointing up to the surface
      const ay = 950 - Math.sin(t * 2) * 12;
      line([[540, ay + 40], [540, ay - 60]], P.gold, 8);
      cut(P_poly([[540, ay - 90], [510, ay - 45], [570, ay - 45]]), P.gold, { shadow: 0.5, edge: 3 });
      if (lt > re) K.slip('SURFACE FIRST', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 10 · The captain relented, and B-59 rose to the surface.
  { const st = cut_(9), su = Wd('surface', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.12, note: 'the submarine rises through the water toward the waiting destroyers', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      const p = eio(clamp(lt / (d * 0.9)));
      const sy = lerp(SUB_Y, 780, p);
      submarine(SUB_X, sy, 1);
      K.ship(300, 640, 0.12, 0.05);
      K.ship(760, 640, 0.12, -0.05);
      if (lt > su) K.slip('B-59 SURFACED', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + su, 'pop'); }

  // 11 · The torpedo was never fired, and the crisis passed.
  { const st = cut_(10), fi = Wd('fired', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 800], zoom: 0.12, note: 'calm sea, the surfaced submarine beside the destroyers, sun breaking through', draw(lt, d, t) {
      caribbeanMap({ sub: false });
      ctx.save(); ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 1.5);
      cut(P_circ(540, 560, 100), '#EFC66A', { shadow: 0.4, edge: 5 });
      ctx.restore();
      submarine(SUB_X, 800, 1);
      K.ship(300, 640, 0.12, 0.05);
      K.ship(760, 640, 0.12, -0.05);
      if (lt > fi) K.slip('NEVER FIRED', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 12 · One man said no, and the world survived.
  { const st = cut_(11), su2 = Wd('survived', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, a seal settles over the Caribbean, the sea is calm', draw(lt, d, t) {
      caribbeanMap({ cubaLabel: false });
      K.seal(880, 400, lt > su2 ? eob(seg(lt, su2, su2 + 0.3)) * 1.1 : 0, 'A');
      if (lt > su2) K.slip('ONE MAN SAID NO', 540, 1490, eob(seg(lt, su2, su2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + su2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
