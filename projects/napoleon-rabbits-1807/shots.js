// NAPOLEON CONQUERED EUROPE. THEN A THOUSAND RABBITS BEAT HIM. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of a park outside Paris in the summer of 1807: a green field ringed with
// cages, Napoleon and his marshals in the middle, and one thousand tame
// rabbits who think the emperor has brought their lunch.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The park field
// is the big green lawn in the middle; cages ring its edges; Paris sits
// south-east; the imperial carriage waits at the field's east edge.
const FIELD = [[200, 560], [880, 560], [900, 1250], [220, 1250]];
const RABBIT_ROUTE = [[250, 800], [400, 850], [540, 900], [640, 950]];
const CHASE_ROUTE = [[640, 950], [760, 980], [860, 1010]];
const CAGES = [[250, 620], [450, 600], [650, 620], [830, 700], [850, 950], [830, 1180], [650, 1210], [450, 1220], [270, 1180], [230, 900]];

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

// A rabbit: round body, head, two long ears. hop 0..1 bounces it.
function rabbit(x, y, s = 1, hop = 0, dir = 1) {
  const by = y - Math.abs(Math.sin(hop)) * 14 * s;
  ctx.save(); ctx.translate(x, by); ctx.scale(s * dir, s);
  ell(0, 0, 30, 20, '#E8DCC8');
  circle(28, -14, 14, '#E8DCC8');
  line([[22, -26], [16, -52]], P.ink, 5);
  line([[32, -26], [34, -52]], P.ink, 5);
  circle(32, -16, 3, P.ink);
  ctx.restore();
}

// A cage: square bars with a little door.
function cage(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-34, -34, 68, 68, 4), P.land, { shadow: 0.5, edge: 4 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  line([[-34, -34], [34, -34]]);
  line([[-34, 34], [34, 34]]);
  line([[-34, -34], [-34, 34]]);
  line([[34, -34], [34, 34]]);
  line([[-11, -34], [-11, 34]]);
  line([[11, -34], [11, 34]]);
  ctx.restore();
}

// The imperial carriage: gold body, canopy, four wheels.
function carriage(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-90, -70, 180, 90, 14), P.gold, { shadow: 0.7, edge: 5 });
  cut(P_poly([[-90, -70], [0, -120], [90, -70]]), P.crimson, { shadow: 0.5, edge: 3 });
  cut(P_rr(-60, -50, 50, 40, 6), P.parch, { shadow: 0.4, edge: 3 });
  circle(-55, 40, 26, P.ink);
  circle(55, 40, 26, P.ink);
  circle(-55, 40, 10, P.gold);
  circle(55, 40, 10, P.gold);
  ctx.restore();
}

// A cabbage: green leaves and a pale heart.
function cabbage(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 30), P.green, { shadow: 0.5, edge: 3 });
  cut(P_circ(0, 4, 18), P.parch, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function rabbitMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(FIELD), P.forest, { shadow: 0.7, edge: 5 });
  K.label('THE PARK', 540, 600, 22);
  if (cityLabels) K.label('PARIS', 880, 1330, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Napoleon had just beaten Russia and signed a peace.
  { const st = Wd('peace', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the park outside Paris, Napoleon in the middle, a white flag of peace', draw(lt, d, t) {
      rabbitMap();
      K.figure({ x: 540, y: 950, h: 300, role: 'king', dir: 1, arm: 40 });
      const fs = eob(seg(lt, 0.15, 0.5));
      ctx.save(); ctx.translate(680, 900); ctx.scale(fs, fs);
      line([[0, 0], [0, -110]], P.ink, 5);
      cut(P_poly([[0, -110], [80, -92], [0, -74]]), P.parch, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > st) K.slip('SIGNED A PEACE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In the summer of eighteen oh seven, he wanted a hunt.
  { const st = cut_(1), hu = Wd('hunt', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.12, note: 'Napoleon points across the field, summer sun, 1807 ribbon', draw(lt, d, t) {
      rabbitMap();
      K.figure({ x: 540, y: 950, h: 300, role: 'king', dir: 1, arm: 60 });
      const ss = 0.9 + 0.1 * Math.sin(t * 2);
      ctx.save(); ctx.translate(880, 560); ctx.scale(ss, ss);
      cut(P_circ(0, 0, 40), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      K.ribbon('SUMMER 1807', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > hu) K.slip('HE WANTED A HUNT', 540, 1490, eob(seg(lt, hu, hu + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'pop'); }

  // 3 · His chief of staff, Berthier, arranged a thousand rabbits.
  { const st = cut_(2), th = Wd('thousand', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'Berthier bows to Napoleon, cages begin to appear around the field', draw(lt, d, t) {
      rabbitMap();
      K.figure({ x: 480, y: 950, h: 300, role: 'king', dir: 1, arm: 40 });
      K.figure({ x: 660, y: 970, h: 260, role: 'scholar', dir: -1, arm: 50 });
      for (let i = 0; i < 4; i++) {
        const sc = eob(seg(lt, 0.1 + i * 0.1, 0.3 + i * 0.1));
        ctx.save(); ctx.globalAlpha = sc;
        cage(CAGES[i][0], CAGES[i][1], 0.9);
        ctx.restore();
      }
      if (lt > th) K.slip('A THOUSAND RABBITS', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 4 · The rabbits waited in cages around a field near Paris.
  { const st = cut_(3), ca = Wd('cages', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.11, note: 'the full ring of cages around the field, a rabbit ear pokes out of each', draw(lt, d, t) {
      rabbitMap();
      for (let i = 0; i < CAGES.length; i++) {
        cage(CAGES[i][0], CAGES[i][1], 0.9);
        rabbit(CAGES[i][0], CAGES[i][1] - 30, 0.5, t * 2 + i);
      }
      if (lt > ca) K.slip('CAGES AROUND THE FIELD', 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'pop'); }

  // 5 · But Berthier's man bought tame rabbits, not wild ones.
  { const st = cut_(4), ta = Wd('tame', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.13, note: 'a tame rabbit sits calmly by a cabbage, a wild hare bolts the other way', draw(lt, d, t) {
      rabbitMap();
      rabbit(420, 950, 1.2, t * 1.5, 1);
      cabbage(420, 1020, 0.8);
      K.label('TAME', 420, 870, 20);
      const wx = lerp(700, 820, eio(seg(lt, 0.1, 0.8)));
      rabbit(wx, 950, 1.2, t * 9, 1);
      K.label('WILD', 760, 870, 20);
      if (lt > ta) K.slip('TAME, NOT WILD', 540, 1490, eob(seg(lt, ta, ta + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ta, 'pop'); }

  // 6 · The hungry rabbits thought the emperor brought lunch.
  { const st = cut_(5), lu = Wd('lunch', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.12, note: 'rabbits hop toward Napoleon along a crimson route, a cabbage floats over his head', draw(lt, d, t) {
      rabbitMap();
      K.figure({ x: 640, y: 950, h: 300, role: 'king', dir: -1, arm: 30 });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(RABBIT_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(RABBIT_ROUTE, pp); rabbit(sx, sy + 20, 0.9, t * 6 + i, 1); }
      }
      const cs = eob(seg(lt, 0.2, 0.5));
      ctx.save(); ctx.globalAlpha = cs;
      cabbage(640, 660, 0.9);
      ctx.restore();
      if (lt > lu) K.slip('HE BROUGHT LUNCH?', 540, 1490, eob(seg(lt, lu, lu + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + lu, 'pop'); }

  // 7 · When the cages opened, the rabbits charged at Napoleon.
  { const st = cut_(6), ch = Wd('charged', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.12, note: 'cage doors swing open, a wave of rabbits hops across the field at Napoleon', draw(lt, d, t) {
      rabbitMap();
      for (let i = 0; i < 4; i++) cage(CAGES[i][0], CAGES[i][1], 0.9);
      K.figure({ x: 640, y: 950, h: 300, role: 'king', dir: -1, arm: 70 });
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 6; i++) {
        const pp = clamp(p - i * 0.08);
        if (pp > 0) { const [sx, sy] = pathPt(RABBIT_ROUTE, pp); rabbit(sx + (i % 3) * 40 - 40, sy + 20 + (i % 2) * 50, 0.9, t * 8 + i, 1); }
      }
      if (lt > ch) K.slip('THE RABBITS CHARGED', 540, 1490, eob(seg(lt, ch, ch + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ch, 'pop'); }

  // 8 · They swarmed his legs, his boots, and his coat.
  { const st = cut_(7), le = Wd('legs', 7) - st;
    add({ id: 'S08', at: st, cam: [640, 950], zoom: 0.16, note: 'close-up of Napoleon, rabbits piled between his legs and nibbling his coat', draw(lt, d, t) {
      rabbitMap({ cityLabels: false });
      K.figure({ x: 640, y: 950, h: 320, role: 'king', dir: 1, arm: 80 });
      rabbit(600, 1180, 1.1, t * 7, 1);
      rabbit(690, 1190, 1.0, t * 7 + 1, -1);
      rabbit(640, 1100, 0.9, t * 7 + 2, 1);
      rabbit(560, 1120, 0.8, t * 7 + 3, 1);
      rabbit(730, 1120, 0.8, t * 7 + 4, -1);
      if (lt > le) K.slip('SWARMED HIS LEGS', 540, 1490, eob(seg(lt, le, le + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + le, 'boing', { gain: 0.5 }); }

  // 9 · His men beat them back with whips and riding crops.
  { const st = cut_(8), wh = Wd('whips', 8) - st;
    add({ id: 'S09', at: st, cam: [640, 950], zoom: 0.13, note: 'coachmen swing long whips, rabbits scatter a little, then regroup', draw(lt, d, t) {
      rabbitMap({ cityLabels: false });
      K.figure({ x: 640, y: 950, h: 300, role: 'king', dir: 1, arm: 80 });
      for (const gx of [480, 800]) {
        K.figure({ x: gx, y: 1000, h: 260, role: 'guard', dir: gx < 640 ? 1 : -1, arm: 40 + 40 * Math.abs(Math.sin(t * 5)) });
        const wa = 0.3 + 0.6 * Math.abs(Math.sin(t * 5));
        ctx.save(); ctx.translate(gx + (gx < 640 ? 60 : -60), 900); ctx.rotate(gx < 640 ? wa : -wa);
        line([[0, 0], [0, -90]], P.ink, 5);
        ctx.restore();
      }
      rabbit(420, 1150, 0.9, t * 6, -1);
      rabbit(860, 1150, 0.9, t * 6 + 1, 1);
      if (lt > wh) K.slip('WHIPS AND CROPS', 540, 1490, eob(seg(lt, wh, wh + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + wh, 'pop'); }

  // 10 · Napoleon fled to his carriage, and the rabbits followed.
  { const st = cut_(9), fl = Wd('fled', 9) - st;
    add({ id: 'S10', at: st, cam: [750, 1000], zoom: 0.13, note: 'Napoleon runs for the gold carriage, the rabbit wave follows in two wings', draw(lt, d, t) {
      rabbitMap();
      carriage(860, 1010, 1);
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CHASE_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [nx, ny] = pathPt(CHASE_ROUTE, clamp(p - 0.15));
      K.figure({ x: nx, y: ny + 10, h: 260, role: 'king', dir: 1, walk: t * 10 });
      for (let i = 0; i < 4; i++) {
        const pp = clamp(p - 0.3 - i * 0.08);
        if (pp > 0) { const [sx, sy] = pathPt(CHASE_ROUTE, pp); rabbit(sx, sy + 50 + (i % 2) * 40 - 20, 0.8, t * 8 + i, 1); }
      }
      if (lt > fl) K.slip('NAPOLEON FLED', 540, 1490, eob(seg(lt, fl, fl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fl, 'pop'); }

  // 11 · The conqueror of Europe retreated from bunnies.
  { const st = cut_(10), bu = Wd('bunnies', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.11, note: 'the carriage rolls away, the rabbits hold the field, a tiny white flag over the lawn', draw(lt, d, t) {
      rabbitMap();
      const cx = lerp(860, 980, eio(seg(lt, 0.1, 0.8)));
      carriage(cx, 1010, 0.9);
      for (let i = 0; i < 5; i++) rabbit(300 + i * 110, 900 + (i % 2) * 120, 1, t * 3 + i, 1);
      const fs = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.translate(540, 800); ctx.scale(fs, fs);
      line([[0, 0], [0, -90]], P.ink, 5);
      cut(P_poly([[0, -90], [65, -75], [0, -60]]), P.parch, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > bu) K.slip('RETREATED FROM BUNNIES', 540, 1490, eob(seg(lt, bu, bu + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bu, 'pop'); }

  // 12 · So remember, even emperors lose to lunch.
  { const st = cut_(11), lo = Wd('lose', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, one rabbit sits on the empty field next to a cabbage', draw(lt, d, t) {
      rabbitMap();
      rabbit(540, 1000, 1.4, t * 2, 1);
      cabbage(660, 1030, 1);
      K.seal(880, 400, lt > lo ? eob(seg(lt, lo, lo + 0.3)) * 1.1 : 0, 'N');
      if (lt > lo) K.slip('EVEN EMPERORS LOSE', 540, 1490, eob(seg(lt, lo, lo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + lo, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
