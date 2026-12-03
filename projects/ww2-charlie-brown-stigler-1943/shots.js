// THE ENEMY PILOT WHO REFUSED TO FIRE — AND ESCORTED A BOMBER HOME. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the North Sea in December 1943: Germany on the right with Bremen, England
// on the left, and the sea between them. A shattered B-17 limps home across
// it — and the German fighter that should have finished it flies beside it
// instead, shielding it from the flak guns below.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Germany sits on
// the right with Bremen at its coast, England on the left, and the North Sea
// between them. The bomber's route runs from Bremen across the sea to England.
const GERMANY = [[600, 490], [1005, 490], [1005, 1150], [750, 1150], [600, 950], [600, 650]];
const ENGLAND = [[95, 700], [350, 700], [380, 950], [300, 1150], [95, 1150], [95, 900]];
const BOMBER_ROUTE = [[850, 700], [750, 800], [600, 880], [450, 950], [300, 1000]];
const ESCORT_ROUTE = [[700, 850], [600, 900], [480, 950], [380, 980]];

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

// The B-17 Flying Fortress: a big four-engine bomber, drawn flying left.
// damaged=true adds smoke trails and a tilt; deadEngines darkens engines.
function bomber(x, y, s = 1, rot = 0, damaged = false, deadEngines = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (damaged) {
    ctx.save(); ctx.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) {
      ell(90 + i * 55, 18 + ((i * 13) % 20), 34, 16, '#8A8A8A');
    }
    ctx.restore();
  }
  ell(0, 0, 110, 26, P.stone);
  cut(P_circ(-108, 0, 20), P.edge, { shadow: 0.4, edge: 3 });
  cut(P_rr(-30, -14, 120, 28, 8), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-20, -70], [60, -14], [60, 14], [-20, 70]]), P.sepia, { shadow: 0.5, edge: 3 });
  cut(P_poly([[95, -34], [125, -6], [95, 6]]), P.stoneDark, { shadow: 0.4, edge: 3 });
  cut(P_poly([[95, 6], [125, 6], [95, 34]]), P.stoneDark, { shadow: 0.4, edge: 3 });
  for (let i = 0; i < 4; i++) {
    const ex = -55 + i * 36;
    circle(ex, -20, 9, i < deadEngines ? P.ink : P.gold);
    circle(ex, 20, 9, i < deadEngines ? P.ink : P.gold);
  }
  ctx.restore();
}

// The Messerschmitt Bf 109: a small single-engine fighter, drawn flying left.
function fighter(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(0, 0, 62, 14, P.royal);
  cut(P_circ(-60, 0, 11), P.edge, { shadow: 0.4, edge: 3 });
  cut(P_poly([[-8, -44], [28, -10], [28, 10], [-8, 44]]), P.royal, { shadow: 0.5, edge: 3 });
  cut(P_poly([[48, -20], [66, -4], [48, 4]]), P.royal, { shadow: 0.4, edge: 3 });
  cut(P_poly([[48, 4], [66, 4], [48, 20]]), P.royal, { shadow: 0.4, edge: 3 });
  circle(-20, -6, 5, P.gold);
  ctx.restore();
}

// A flak burst: grey puffs with a gold flash.
function flak(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(-16, -8, 16, '#8A8A8A');
  circle(14, -14, 20, '#8A8A8A');
  circle(0, 12, 18, '#8A8A8A');
  circle(0, 0, 7, P.gold);
  ctx.restore();
}

// A flak gun on the coast, barrel pointing up at the sky.
function flakGun(x, y, s = 1, rot = -0.5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-30, -8, 60, 16, 5), P.ink, { shadow: 0.5, edge: 3 });
  line([[0, -8], [0, -70]], P.ink, 10);
  circle(0, 0, 12, P.stoneDark);
  ctx.restore();
}

// The Knight's Cross: a black cross with a gold rim.
function knightsCross(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-14, -52], [14, -52], [14, -14], [52, -14], [52, 14], [14, 14], [14, 52], [-14, 52], [-14, 14], [-52, 14], [-52, -14], [-14, -14]]), P.ink, { shadow: 0.6, edge: 4 });
  ctx.strokeStyle = P.gold; ctx.lineWidth = 4;
  ctx.strokeRect(-52, -52, 104, 104);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add planes, flak and slips.
function stiglerMap(o = {}) {
  const { cityLabels = true, guns = false } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(GERMANY), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) { K.label('GERMANY', 830, 560, 22); K.label('BREMEN', 850, 660, 20); }
  circle(850, 700, 9, P.crimson);
  if (guns) { flakGun(680, 920, 0.9); flakGun(760, 1000, 0.9); flakGun(620, 1010, 0.9); }
  cut(P_poly(ENGLAND), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) { K.label('ENGLAND', 220, 850, 22); K.label('SEETHING', 300, 1040, 16); }
  circle(300, 1000, 9, P.green);
  K.label('NORTH SEA', 480, 700, 22);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · On the twentieth of December, nineteen forty-three.
  { const st = Wd('december', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the North Sea, Germany right, England left, a date ribbon', draw(lt, d, t) {
      stiglerMap();
      K.ribbon('20 DECEMBER 1943', 540, 340, eob(seg(lt, 0.1, 0.45)), 80);
      if (lt > st) K.slip('TWENTIETH OF DECEMBER', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 36);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Charlie Brown flew his first mission over Bremen.
  { const st = cut_(1), ch = Wd('charlie', 1) - st;
    add({ id: 'S02', at: st, cam: [800, 700], zoom: 0.14, note: 'the B-17 Ye Olde Pub flies over Bremen, flak bursts around it', draw(lt, d, t) {
      stiglerMap();
      bomber(800, 720, 0.9, 0.06);
      for (let i = 0; i < 3; i++) {
        const fl = Math.abs(Math.sin(t * 3 + i * 2.1));
        if (fl > 0.45) flak(680 + i * 110, 620 + (i % 2) * 90, 0.5 + fl * 0.5);
      }
      if (lt > ch) K.slip('FIRST MISSION', 540, 1490, eob(seg(lt, ch, ch + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'pop'); }

  // 3 · His B-17, Ye Olde Pub, was torn apart in the sky.
  { const st = cut_(2), to = Wd('torn', 2) - st;
    add({ id: 'S03', at: st, cam: [700, 800], zoom: 0.13, note: 'the bomber, torn and smoking, dives low over the German coast', draw(lt, d, t) {
      stiglerMap();
      const dive = eio(seg(lt, 0.1, 0.7));
      bomber(lerp(820, 700, dive), lerp(700, 830, dive), 1.0, 0.1 + dive * 0.25, true, 1);
      flak(640, 720, 0.8);
      flak(880, 780, 0.6);
      if (lt > to) K.slip('TORN APART', 540, 1490, eob(seg(lt, to, to + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + to, 'thud'); }

  // 4 · Three engines failing, his tail gunner killed, his crew bleeding.
  { const st = cut_(3), fa = Wd('failing', 3) - st;
    add({ id: 'S04', at: st, cam: [650, 850], zoom: 0.14, note: 'close on the crippled bomber, three engines dark, smoke pouring out', draw(lt, d, t) {
      stiglerMap({ cityLabels: false });
      bomber(650, 850, 1.5, 0.12, true, 3);
      // a red cross marks the wounded crew inside
      ctx.save(); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 3);
      line([[600, 830], [640, 830]], P.crimson, 6);
      line([[620, 810], [620, 850]], P.crimson, 6);
      ctx.restore();
      if (lt > fa) K.slip('THREE ENGINES FAILING', 540, 1490, eob(seg(lt, fa, fa + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'thud'); }

  // 5 · Then a German fighter pulled alongside — Franz Stigler.
  { const st = cut_(4), fi = Wd('fighter', 4) - st;
    add({ id: 'S05', at: st, cam: [650, 850], zoom: 0.13, note: 'a small blue fighter closes in from behind and pulls alongside the bomber', draw(lt, d, t) {
      stiglerMap();
      bomber(650, 800, 1.0, 0.1, true, 3);
      const fp = eio(seg(lt, 0.1, 0.8));
      fighter(lerp(900, 700, fp), lerp(950, 920, fp), 0.9, 0.08);
      if (lt > fi) K.slip('FRANZ STIGLER', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 6 · One more kill would earn him the Knight's Cross.
  { const st = cut_(5), ki = Wd('kill', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'the Knights Cross medal appears above the fighter, gleaming, then fading', draw(lt, d, t) {
      stiglerMap({ cityLabels: false });
      bomber(600, 850, 0.9, 0.08, true, 3);
      fighter(680, 960, 0.8, 0.06);
      const ks = eob(seg(lt, 0.15, 0.5));
      ctx.save(); ctx.globalAlpha = ks;
      knightsCross(540, 620, 0.9);
      ctx.restore();
      if (lt > ki) K.slip("THE KNIGHT'S CROSS", 540, 1490, eob(seg(lt, ki, ki + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ki, 'pop'); }

  // 7 · But he saw the wounded men, and he could not fire.
  { const st = cut_(6), wo = Wd('wounded', 6) - st;
    add({ id: 'S07', at: st, cam: [650, 850], zoom: 0.14, note: 'the fighter draws level, its guns silent, Stigler looking into the bomber', draw(lt, d, t) {
      stiglerMap({ cityLabels: false });
      bomber(620, 800, 1.1, 0.08, true, 3);
      fighter(700, 930, 0.9, 0.06);
      // the guns stay silent: a small crossed-out burst
      ctx.save(); ctx.globalAlpha = 0.7;
      circle(620, 930, 16, P.edge);
      line([[608, 918], [632, 942]], P.crimson, 5);
      line([[632, 918], [608, 942]], P.crimson, 5);
      ctx.restore();
      if (lt > wo) K.slip('COULD NOT FIRE', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'pop'); }

  // 8 · Instead, he escorted the bomber past the German guns.
  { const st = cut_(7), in_ = Wd('instead', 7) - st;
    add({ id: 'S08', at: st, cam: [550, 900], zoom: 0.12, note: 'both planes fly together along the coast, the flak guns below stay silent', draw(lt, d, t) {
      stiglerMap({ guns: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ESCORT_ROUTE, p);
      if (p > 0.05) headAt(head, P.gold, 1);
      const [bx, by] = pathPt(BOMBER_ROUTE, clamp(0.15 + p * 0.5));
      bomber(bx, by, 0.9, 0.08, true, 3);
      const [fx, fy] = pathPt(ESCORT_ROUTE, p);
      fighter(fx, fy + 110, 0.8, 0.06);
      if (lt > in_) K.slip('ESCORTED PAST THE GUNS', 540, 1490, eob(seg(lt, in_, in_ + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + in_, 'pop'); }

  // 9 · He saluted, and flew home — the bomber lived.
  { const st = cut_(8), sa = Wd('saluted', 8) - st;
    add({ id: 'S09', at: st, cam: [450, 950], zoom: 0.13, note: 'over the open sea the fighter banks away in a salute, the bomber flies on', draw(lt, d, t) {
      stiglerMap();
      const p = eio(clamp(lt / (d * 0.85)));
      bomber(lerp(520, 380, p), 950, 0.9, 0.05, true, 3);
      const bank = eio(seg(lt, 0.4, 0.9));
      fighter(lerp(560, 620, p), lerp(1050, 1150, p), 0.85, 0.06 + bank * 0.9);
      if (lt > sa) K.slip('THE BOMBER LIVED', 540, 1490, eob(seg(lt, sa, sa + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sa, 'pop'); }

  // 10 · Both men kept the secret for more than forty years.
  { const st = cut_(9), se = Wd('secret', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.11, note: 'timeline 1943 to 1990, two small planes fading into the years', draw(lt, d, t) {
      stiglerMap({ cityLabels: false });
      K.timeline([1943, 1955, 1970, 1985, 1990], 140, 950, 800, eio(clamp(lt / (d * 0.85))), 4);
      ctx.save(); ctx.globalAlpha = 0.5;
      bomber(300, 800, 0.5, 0.05, false, 0);
      fighter(780, 800, 0.5, 0.05);
      ctx.restore();
      if (lt > se) K.slip('MORE THAN FORTY YEARS', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop'); }

  // 11 · In nineteen ninety, they met — and became friends.
  { const st = cut_(10), ni = Wd('ninety', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.13, note: 'two old pilots shake hands on the map, 1990 ribbon', draw(lt, d, t) {
      stiglerMap({ cityLabels: false });
      K.figure({ x: 450, y: 1000, h: 260, role: 'guard', dir: 1, arm: 45 });
      K.figure({ x: 630, y: 1000, h: 260, role: 'guard', dir: -1, arm: 45 });
      K.ribbon('1990', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > ni) K.slip('BECAME FRIENDS', 540, 1490, eob(seg(lt, ni, ni + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ni, 'pop'); }

  // 12 · So remember, mercy can fly higher than hate.
  { const st = cut_(11), re = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, both planes fly side by side over the sea', draw(lt, d, t) {
      stiglerMap({ cityLabels: false });
      const bob = Math.sin(t * 2) * 8;
      bomber(480, 850 + bob, 0.9, 0.05, false, 0);
      fighter(560, 980 - bob, 0.85, 0.05);
      K.seal(880, 400, lt > re ? eob(seg(lt, re, re + 0.3)) * 1.1 : 0, 'C');
      if (lt > re) K.slip('MERCY FLIES HIGHER', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
