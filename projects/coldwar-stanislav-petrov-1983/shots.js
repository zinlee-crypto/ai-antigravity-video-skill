// THE COMPUTER SAID ATTACK. ONE MAN SAID NO — AND SAVED THE WORLD. (Paper Atlas)
// 12 shots, one per script line. One shared parchment map: the United States on
// the left, the Soviet Union on the right, a crimson missile arc between them,
// and the Serpukhov-15 bunker by Moscow where Petrov sat on duty.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. America fills the
// left, the Soviet Union the right, the Arctic arc runs over the top, and
// Moscow / Serpukhov-15 sits on the right-hand land.
const USA = [[110, 700], [260, 620], [380, 660], [400, 820], [360, 1020], [220, 1080], [120, 950]];
const USSR = [[620, 600], [780, 560], [950, 600], [990, 780], [960, 1050], [800, 1150], [640, 1060], [600, 800]];
const MISSILE_ARC = [[300, 700], [540, 520], [780, 640], [830, 760]];
const MOSCOW = [830, 800];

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

// Oko satellite: paper body, solar panels, blinking eye.
function satellite(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-90, -14, 180, 28, 4), P.royal, { shadow: 0.5, edge: 3 });
  cut(P_rr(-30, -50, 60, 100, 8), P.gold, { shadow: 0.6, edge: 3 });
  if (Math.sin(t * 4) > 0) { ctx.save(); ctx.globalAlpha = 0.9; circle(0, 0, 12, P.crimson); ctx.restore(); }
  ctx.restore();
}

// Ground radar dish, sweeping.
function radar(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, 60]], P.ink, 8);
  ctx.save(); ctx.rotate(-0.5 + 0.3 * Math.sin(t * 1.5));
  ctx.beginPath(); ctx.arc(0, -10, 70, Math.PI * 0.15, Math.PI * 0.85); ctx.closePath();
  cut(() => { ctx.beginPath(); ctx.arc(0, -10, 70, Math.PI * 0.15, Math.PI * 0.85); ctx.closePath(); }, P.stone, { shadow: 0.5, edge: 3 });
  ctx.restore();
  ctx.restore();
}

// The Serpukhov-15 bunker: a low concrete block with a door and a mast.
function bunker(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-110, -70, 220, 110, 8), P.stone, { shadow: 0.7, edge: 4 });
  cut(P_rr(-30, -30, 60, 70, 4), P.ink, { shadow: 0.4, edge: 3 });
  line([[90, -70], [90, -140]], P.ink, 6);
  circle(90, -150, 10, P.crimson);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function coldwarMap(o = {}) {
  const { arc = 0, missiles = 0, bunkerOn = true, radarOn = false, cityLabel = true } = o;
  K.parchment(9);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(USA), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(USSR), P.land, { shadow: 0.7, edge: 5 });
  K.label('AMERICA', 250, 850, 26);
  K.label('SOVIET UNION', 800, 1000, 26);
  if (cityLabel) {
    circle(MOSCOW[0], MOSCOW[1], 12, P.ink);
    K.label('MOSCOW', 830, 745, 24);
  }
  K.label('THE ARCTIC', 540, 520, 20);
  if (arc > 0) {
    const head = K.dashedRoute(MISSILE_ARC, arc);
    if (arc > 0.05) headAt(head, P.crimson, 1);
  }
  if (missiles > 0) {
    for (let i = 0; i < missiles; i++) {
      const [mx, my] = pathPt(MISSILE_ARC, 0.15 + i * 0.17);
      ctx.save(); ctx.globalAlpha = 0.9; circle(mx, my, 14, P.crimson); ctx.restore();
    }
  }
  if (bunkerOn) bunker(830, 900, 0.8);
  if (radarOn) radar(700, 1180, 0.9, 0);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · One night, a computer told Moscow it was under attack.
  { const st = Wd('night', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of two superpowers, the missile arc glows faintly', draw(lt, d, t) {
      coldwarMap();
      ctx.save(); ctx.globalAlpha = 0.2 + 0.1 * Math.sin(t * 2);
      K.dashedRoute(MISSILE_ARC, 1);
      ctx.restore();
      if (lt > st) K.slip('ONE NIGHT', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Just after midnight, the alarm screamed: missiles were coming.
  { const st = cut_(1), mi = Wd('midnight', 1) - st;
    add({ id: 'S02', at: st, cam: [830, 900], zoom: 0.14, note: 'the bunker flashes crimson, alarm bell rings over the map', draw(lt, d, t) {
      coldwarMap();
      const flash = 0.5 + 0.5 * Math.sin(t * 6);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.35 * flash;
      circle(830, 900, 150, P.crimson);
      ctx.restore();
      // alarm bell above the bunker
      ctx.save(); ctx.translate(830, 700); ctx.rotate(0.15 * Math.sin(t * 6));
      cut(P_poly([[-50, 0], [-40, -60], [40, -60], [50, 0]]), P.gold, { shadow: 0.5, edge: 3 });
      circle(0, 12, 12, P.ink);
      ctx.restore();
      K.ribbon('JUST AFTER MIDNIGHT', 540, 340, eob(seg(lt, 0.1, 0.4)), 64);
      if (lt > mi) K.slip('THE ALARM', 540, 1490, eob(seg(lt, mi, mi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'alarm', { dur: 1.2, gain: 0.7 }); cue(st + mi, 'pop'); }

  // 3 · Five American missiles, the screen said, heading for the Soviet Union.
  { const st = cut_(2), fi = Wd('five', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.12, note: 'crimson arc draws across the Arctic, five missile dots appear one by one', draw(lt, d, t) {
      const p = eio(clamp(lt / (d * 0.8)));
      const n = Math.min(5, Math.floor(p * 5) + 1);
      coldwarMap({ arc: p, missiles: n });
      satellite(540, 560, 0.55, t);
      if (lt > fi) K.slip('FIVE MISSILES', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fi, 'pop'); }

  // 4 · Lieutenant Colonel Stanislav Petrov was the officer on duty.
  { const st = cut_(3), pe = Wd('petrov', 3) - st;
    add({ id: 'S04', at: st, cam: [760, 950], zoom: 0.13, note: 'Petrov in uniform stands by the bunker, 1983 ribbon', draw(lt, d, t) {
      coldwarMap({ cityLabel: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 700, y: 1080, h: 300, role: 'guard', dir: 1 });
      ctx.restore();
      K.ribbon('26 SEPT 1983', 540, 340, eob(seg(lt, 0.15, 0.45)), 72);
      if (lt > pe) K.slip('STANISLAV PETROV', 540, 1490, eob(seg(lt, pe, pe + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pe, 'pop'); }

  // 5 · His orders were clear: report the attack, and launch the reply.
  { const st = cut_(4), cl = Wd('clear', 4) - st;
    add({ id: 'S05', at: st, cam: [700, 1000], zoom: 0.13, note: 'Petrov reaches for the red phone, the order slip glows', draw(lt, d, t) {
      coldwarMap({ cityLabel: false });
      K.figure({ x: 640, y: 1080, h: 300, role: 'guard', dir: 1, arm: 55 });
      // the red telephone on a small desk
      cut(P_rr(760, 1010, 110, 50, 8), P.sepia, { shadow: 0.6, edge: 3 });
      cut(P_circ(815, 990, 26), P.crimson, { shadow: 0.5, edge: 3 });
      line([[800, 1010], [770, 1060]], P.ink, 5);
      if (lt > cl) K.slip('ORDERS: REPORT', 540, 1490, eob(seg(lt, cl, cl + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'pop'); }

  // 6 · But Petrov hesitated. Five missiles made no sense at all.
  { const st = cut_(5), fi = Wd('five', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.12, note: 'five lone missile dots hang on the arc while Petrov thinks', draw(lt, d, t) {
      coldwarMap({ arc: 1, missiles: 5 });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 700, y: 1080, h: 280, role: 'guard', dir: -1, arm: 20 });
      ctx.restore();
      // a thought mark over Petrov
      K.label('?', 760, 800, 64, P.crimson);
      if (lt > fi) K.slip('FIVE MADE NO SENSE', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 7 · A real first strike would bring hundreds, not five.
  { const st = cut_(6), hu = Wd('hundreds', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.12, note: 'a swarm of faint dots fills the sky beside the five red ones', draw(lt, d, t) {
      coldwarMap({ arc: 1, missiles: 5 });
      const p = eob(seg(lt, 0.2, 0.7));
      for (let i = 0; i < 24; i++) {
        const fx = 180 + rnd(i + 3) * 720;
        const fy = 520 + rnd(i + 11) * 260;
        ctx.save(); ctx.globalAlpha = 0.45 * p; circle(fx, fy, 9, P.ink); ctx.restore();
      }
      if (lt > hu) K.slip('HUNDREDS, NOT FIVE', 540, 1490, eob(seg(lt, hu, hu + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'pop'); }

  // 8 · The system was brand new, and the ground radar showed nothing.
  { const st = cut_(7), ra = Wd('radar', 7) - st;
    add({ id: 'S08', at: st, cam: [700, 1100], zoom: 0.14, note: 'the radar dish sweeps an empty sky, the satellite blinks above', draw(lt, d, t) {
      coldwarMap({ radarOn: true });
      radar(700, 1180, 0.9, t);
      satellite(540, 560, 0.5, t);
      if (lt > ra) K.slip('RADAR: NOTHING', 540, 1490, eob(seg(lt, ra, ra + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ra, 'pop'); }

  // 9 · So he waited, and reported a false alarm instead.
  { const st = cut_(8), wa = Wd('waited', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 1000], zoom: 0.13, note: 'a paper clock ticks beside Petrov as he waits', draw(lt, d, t) {
      coldwarMap({ cityLabel: false });
      K.figure({ x: 620, y: 1080, h: 300, role: 'guard', dir: 1, arm: 10 });
      // the waiting clock
      ctx.save(); ctx.translate(830, 880);
      cut(P_circ(0, 0, 70), P.edge, { shadow: 0.6, edge: 4 });
      ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.stroke();
      const ha = -Math.PI / 2 + lt * 0.5;
      line([[0, 0], [Math.cos(ha) * 40, Math.sin(ha) * 40]], P.ink, 6);
      line([[0, 0], [Math.cos(ha * 2.2) * 55, Math.sin(ha * 2.2) * 55]], P.crimson, 5);
      ctx.restore();
      if (lt > wa) K.slip('HE WAITED', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'tick', { dur: 1.4, gain: 0.5 }); cue(st + wa, 'pop'); }

  // 10 · Minutes passed. No missiles came. The sky stayed empty.
  { const st = cut_(9), mi2 = Wd('missiles', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], zoom: 0.11, note: 'the crimson arc fades away, the sky over the map is empty', draw(lt, d, t) {
      coldwarMap({ arc: 1 - eob(seg(lt, 0.1, 0.7)) });
      ctx.save(); ctx.globalAlpha = 0.9;
      cut(P_circ(880, 600, 60), '#EFC66A', { shadow: 0.4, edge: 4 });
      ctx.restore();
      if (lt > mi2) K.slip('NO MISSILES CAME', 540, 1490, eob(seg(lt, mi2, mi2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi2, 'pop'); }

  // 11 · Sunlight on high clouds had fooled the satellites. He was right.
  { const st = cut_(10), su = Wd('sunlight', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.13, note: 'sunlight glints off paper clouds, the satellite looks down', draw(lt, d, t) {
      coldwarMap();
      // high clouds catching the sun
      for (let i = 0; i < 4; i++) {
        const cx = 300 + i * 150, cy = 600 + (i % 2) * 60;
        ctx.save(); ctx.globalAlpha = 0.95;
        cut(P_circ(cx, cy, 46), P.edge, { shadow: 0.4, edge: 3 });
        cut(P_circ(cx + 40, cy + 10, 34), P.edge, { shadow: 0.4, edge: 3 });
        ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2);
      line([[880, 560], [540, 640]], P.gold, 5);
      line([[880, 560], [420, 700]], P.gold, 5);
      ctx.restore();
      cut(P_circ(880, 560, 58), '#EFC66A', { shadow: 0.4, edge: 4 });
      satellite(540, 560, 0.5, t);
      if (lt > su) K.slip('SUNLIGHT FOOLED THEM', 540, 1490, eob(seg(lt, su, su + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + su, 'sparkle', { dur: 1 }); }

  // 12 · One man disobeyed the machine, and the world survived.
  { const st = cut_(11), wo = Wd('world', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, Petrov stands small before a calm world, wax seal', draw(lt, d, t) {
      coldwarMap({ cityLabel: false });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 1150, h: 320, role: 'guard', dir: 1, arm: 30 });
      ctx.restore();
      K.seal(880, 400, lt > wo ? eob(seg(lt, wo, wo + 0.3)) * 1.1 : 0, 'P');
      if (lt > wo) K.slip('THE WORLD SURVIVED', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
