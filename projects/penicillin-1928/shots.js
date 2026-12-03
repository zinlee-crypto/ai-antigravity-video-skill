// HE FORGOT TO CLEAN HIS LAB. THE MOULD IN THE DISH SAVED MILLIONS. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// London in 1928: the Thames winding through the city, St Mary's Hospital
// marked where Fleming worked, Oxford to the west where Florey and Chain
// later turned his mould into a medicine. A petri dish is the hero of the
// story: clean, then mouldy, then the bacteria around the mould die.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. The Thames is a
// wide sea-coloured band winding across it. St Mary's Hospital stands at
// (620,760); Oxford sits to the west at (200,620); the lab bench is drawn
// as a paper strip at the bottom of the map.
const THAMES = [[70, 980], [300, 930], [540, 1000], [780, 940], [1010, 1020]];
const HOSPITAL = [620, 760];
const OXFORD = [200, 620];
const OXFORD_ROUTE = [[560, 900], [380, 780], [230, 660]];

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

// A petri dish. mould 0..1 grows the green Penicillium blob; clear 0..1
// fades the bacteria dots away around it.
function petriDish(x, y, s, mould = 0, clear = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 115), P.edge, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 115, 0, TAU); ctx.stroke();
  ctx.save(); ctx.globalAlpha = 1 - clear * 0.85;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const r = 55 + (i % 3) * 18;
    circle(Math.cos(a) * r, Math.sin(a) * r, 6, P.sepia);
  }
  ctx.restore();
  if (mould > 0) {
    ctx.save(); ctx.globalAlpha = mould;
    for (const [mx, my, mr] of [[-22, -12, 36], [16, 6, 30], [0, 28, 24], [28, -22, 18]]) circle(mx, my, mr, '#5A7A3A');
    ctx.restore();
  }
  ctx.restore();
}

// A small paper mouse: body, head, ear, tail. upright=true rears it up.
function mouse(x, y, s, dir = 1, upright = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.rotate(upright ? -0.5 : 0);
  ell(0, 0, 55, 30, '#8A7A66');
  circle(52, -14, 20, '#8A7A66');
  circle(46, -32, 10, P.skin);
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, 10); ctx.quadraticCurveTo(-95, 20, -105, -5); ctx.stroke(); ctx.restore();
  line([[-30, 24], [-30, 44]], P.ink, 6);
  line([[30, 24], [30, 44]], P.ink, 6);
  ctx.restore();
}

// A stack of paper money: gold-edged notes.
function moneyStack(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) cut(P_rr(-55, 18 - i * 16, 110, 14, 3), P.gold, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A Nobel-style medal: gold disc on a crimson ribbon.
function medal(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-30, -90], [30, -90], [12, -20], [-12, -20]]), P.crimson, { shadow: 0.5, edge: 3 });
  cut(P_circ(0, 30, 55), P.gold, { shadow: 0.7, edge: 4 });
  circle(0, 30, 12, P.ink);
  ctx.restore();
}

// A small hospital building with a cross on its roof.
function hospital(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-70, -40, 140, 110, 6), P.stone, { shadow: 0.7, edge: 5 });
  line([[-8, -78], [8, -78]], P.crimson, 10);
  line([[0, -86], [0, -70]], P.crimson, 10);
  for (const wx of [-40, 0, 40]) cut(P_rr(wx - 12, -10, 24, 34, 3), P.ink, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, dishes and slips.
function londonMap(o = {}) {
  const { bench = false, cityLabel = true } = o;
  K.parchment(4);
  cut(P_rr(70, 470, 940, 960, 10), P.land, { shadow: 0.7, edge: 5 });
  ctx.save(); ctx.strokeStyle = P.sea; ctx.lineWidth = 58; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(THAMES[0][0], THAMES[0][1]);
  for (let i = 1; i < THAMES.length; i++) ctx.lineTo(THAMES[i][0], THAMES[i][1]);
  ctx.stroke(); ctx.restore();
  K.label('THAMES', 780, 1000, 20);
  hospital(HOSPITAL[0], HOSPITAL[1], 1);
  if (cityLabel) K.label("ST MARY'S HOSPITAL", 620, 880, 20);
  K.label('LONDON', 540, 560, 28);
  circle(OXFORD[0], OXFORD[1], 9, P.crimson);
  K.label('OXFORD', 200, 680, 20);
  if (bench) {
    cut(P_rr(120, 1180, 800, 90, 8), P.sepia, { shadow: 0.6, edge: 4 });
    K.label('THE LAB BENCH', 520, 1230, 20);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · One dirty dish. Millions of lives saved.
  { const st = Wd('dirty', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of London, the Thames winding through, one petri dish glowing', draw(lt, d, t) {
      londonMap();
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      petriDish(620, 1050, 0.9, 0.6, 0.4);
      ctx.restore();
      if (lt > st) K.slip('ONE DIRTY DISH', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In nineteen twenty-eight, a London scientist went on holiday.
  { const st = cut_(1), ni = Wd('nineteen', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.12, note: 'Fleming walks away from the hospital carrying a suitcase, 1928 ribbon', draw(lt, d, t) {
      londonMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [fx, fy] = pathPt([[620, 900], [450, 1050], [300, 1150]], p);
      K.figure({ x: fx, y: fy, h: 240, role: 'scholar', dir: -1, walk: t * 8 });
      cut(P_rr(fx + 60, fy - 10, 70, 50, 6), P.sepia, { shadow: 0.5, edge: 3 });
      K.ribbon('1928', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ni) K.slip('LONDON, 1928', 540, 1490, eob(seg(lt, ni, ni + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ni, 'pop'); }

  // 3 · Alexander Fleming left his dishes unwashed on the bench.
  { const st = cut_(2), fl = Wd('fleming', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.12, note: 'Fleming at the lab bench, a stack of unwashed dishes beside him', draw(lt, d, t) {
      londonMap({ bench: true });
      K.figure({ x: 420, y: 1100, h: 280, role: 'scholar', dir: 1, arm: 30 });
      for (let i = 0; i < 3; i++) petriDish(700 + i * 12, 1150 - i * 6, 0.45, 0, 0);
      if (lt > fl) K.slip('FLEMING LEFT', 540, 1490, eob(seg(lt, fl, fl + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fl, 'pop'); }

  // 4 · When he returned, a green mould had grown on one dish.
  { const st = cut_(3), re = Wd('returned', 3) - st;
    add({ id: 'S04', at: st, cam: [620, 1000], zoom: 0.15, note: 'close-up of one dish, the green mould grows across it', draw(lt, d, t) {
      londonMap({ cityLabel: false });
      petriDish(620, 1020, 1.5, eob(seg(lt, 0.15, 0.7)), 0);
      K.figure({ x: 350, y: 1150, h: 220, role: 'scholar', dir: 1, arm: 40 });
      if (lt > re) K.slip('GREEN MOULD', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 5 · Around the mould, the deadly bacteria had died.
  { const st = cut_(4), mo = Wd('mould', 4) - st;
    add({ id: 'S05', at: st, cam: [620, 1000], zoom: 0.15, note: 'the dish again, bacteria dots fade away in a clear ring around the mould', draw(lt, d, t) {
      londonMap({ cityLabel: false });
      petriDish(620, 1020, 1.5, 1, eio(clamp(lt / (d * 0.85))));
      if (lt > mo) K.slip('THE BACTERIA DIED', 540, 1490, eob(seg(lt, mo, mo + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'pop'); }

  // 6 · The mould was killing germs. Fleming named it penicillin.
  { const st = cut_(5), pe = Wd('penicillin', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'Fleming holds up the dish, a paper label reads PENICILLIN', draw(lt, d, t) {
      londonMap();
      K.figure({ x: 420, y: 1050, h: 280, role: 'scholar', dir: 1, arm: 55 });
      petriDish(700, 1000, 1.0, 1, 0.8);
      K.slip('PENICILLIN', 700, 1180, eob(seg(lt, 0.15, 0.45)), 0.02, 44);
      if (lt > pe) K.slip('HE NAMED IT', 540, 1490, eob(seg(lt, pe, pe + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pe, 'pop'); }

  // 7 · He published his findings in nineteen twenty-nine. Nobody listened.
  { const st = cut_(6), pu = Wd('published', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.12, note: 'a paper with 1929 on it drifts down and is ignored, Fleming turns away', draw(lt, d, t) {
      londonMap();
      const drop = eio(seg(lt, 0.1, 0.6));
      ctx.save(); ctx.translate(620, 700 + drop * 350); ctx.rotate(0.1 + drop * 0.4);
      cut(P_rr(-90, -120, 180, 240, 6), P.edge, { shadow: 0.6, edge: 4 });
      K.label('1929', 620, 700 + drop * 350, 44);
      ctx.restore();
      K.figure({ x: 350, y: 1150, h: 240, role: 'scholar', dir: -1, arm: 10 });
      if (lt > pu) K.slip('NOBODY LISTENED', 540, 1490, eob(seg(lt, pu, pu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pu, 'pop'); }

  // 8 · He could not purify it. The miracle stayed locked away.
  { const st = cut_(7), pu2 = Wd('purify', 7) - st;
    add({ id: 'S08', at: st, cam: [620, 1000], zoom: 0.14, note: 'the dish sits dim behind a paper padlock, Fleming looks on', draw(lt, d, t) {
      londonMap({ cityLabel: false });
      ctx.save(); ctx.globalAlpha = 0.55;
      petriDish(620, 1020, 1.2, 0.8, 0.5);
      ctx.restore();
      // a paper padlock over the dish
      ctx.save(); ctx.translate(620, 1020);
      cut(P_rr(-45, -10, 90, 70, 8), P.gold, { shadow: 0.6, edge: 4 });
      ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -10, 28, Math.PI, TAU); ctx.stroke();
      circle(0, 25, 10, P.ink);
      ctx.restore();
      if (lt > pu2) K.slip('LOCKED AWAY', 540, 1490, eob(seg(lt, pu2, pu2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pu2, 'pop'); }

  // 9 · Then Oxford stepped in. Florey and Chain took up the fight.
  { const st = cut_(8), ox = Wd('oxford', 8) - st;
    add({ id: 'S09', at: st, cam: [420, 800], zoom: 0.12, note: 'a crimson route runs from London to Oxford, two scholars march along it', draw(lt, d, t) {
      londonMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(OXFORD_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.18);
        if (pp > 0) { const [sx, sy] = pathPt(OXFORD_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'scholar', dir: -1, walk: t * 8 }); }
      }
      if (lt > ox) K.slip('OXFORD STEPPED IN', 540, 1490, eob(seg(lt, ox, ox + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ox, 'pop'); }

  // 10 · In nineteen forty, they tested it on mice — and the mice lived.
  { const st = cut_(9), mi = Wd('mice', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1000], zoom: 0.13, note: 'two paper mice by a vial, one rears up alive, 1940 ribbon', draw(lt, d, t) {
      londonMap();
      mouse(420, 1080, 1.0, 1, false);
      const up = eob(seg(lt, 0.3, 0.7));
      ctx.save(); ctx.globalAlpha = 0.4 + 0.6 * up;
      mouse(700, 1080, 1.0, -1, up > 0.5);
      ctx.restore();
      cut(P_rr(540, 980, 40, 90, 8), P.sea, { shadow: 0.5, edge: 3 });
      K.ribbon('1940', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > mi) K.slip('THE MICE LIVED', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 11 · Soon it healed the wounded, and in nineteen forty-five came the Nobel Prize.
  { const st = cut_(10), no = Wd('nobel', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'a gold medal rises over the map, 1945 ribbon, three figures stand together', draw(lt, d, t) {
      londonMap();
      medal(540, 950, eob(seg(lt, 0.15, 0.5)));
      K.figure({ x: 330, y: 1150, h: 220, role: 'scholar', dir: 1 });
      K.figure({ x: 540, y: 1180, h: 220, role: 'scholar', dir: 1 });
      K.figure({ x: 750, y: 1150, h: 220, role: 'scholar', dir: -1 });
      K.ribbon('1945', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > no) K.slip('NOBEL PRIZE 1945', 540, 1490, eob(seg(lt, no, no + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + no, 'pop'); }

  // 12 · So remember, sometimes a mistake saves the world.
  { const st = cut_(11), mi2 = Wd('mistake', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the dish glows green again, a gold seal settles', draw(lt, d, t) {
      londonMap({ cityLabel: false });
      ctx.save(); ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 2);
      petriDish(620, 1000, 1.1, 1, 0.8);
      ctx.restore();
      K.seal(880, 400, lt > mi2 ? eob(seg(lt, mi2, mi2 + 0.3)) * 1.1 : 0, 'P');
      if (lt > mi2) K.slip('A MISTAKE SAVES THE WORLD', 540, 1490, eob(seg(lt, mi2, mi2 + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + mi2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
