// TEN YEARS OF WAR COULDN'T BREAK TROY. ONE WOODEN HORSE DID. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Aegean coast: the sea to the west, Anatolia to the east, Troy walled on
// its hill, the Greek camp on the beach below, and Tenedos island offshore.
// This is the LEGEND as told by Homer and Virgil, not documented history:
// after ten years of siege, Odysseus's wooden horse is dragged inside the
// gates, and Troy falls in a single night.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Anatolia fills the
// right side, Troy stands walled at (830,950), the Greek camp sits on the
// beach at (620,1250), and Tenedos island lies offshore at (240,1300) where
// the fleet hides. The horse is dragged from the beach up to Troy's gates.
const ANATOLIA = [[660, 490], [1005, 490], [1005, 1330], [900, 1430], [700, 1430], [640, 1200], [640, 700]];
const TENEDOS = [[180, 1250], [300, 1230], [330, 1330], [200, 1360]];
const HORSE_ROUTE = [[620, 1240], [700, 1150], [770, 1060], [810, 990]];
const FLEET_OUT = [[500, 1150], [350, 1200], [250, 1280]];
const FLEET_BACK = [[250, 1280], [400, 1180], [560, 1120]];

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

// The wooden horse: plank body, head and mane, four legs, wheels, and a
// trapdoor in the belly. open 0..1 swings the trapdoor down.
function horse(x, y, s = 1, dir = 1, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 110, 60, '#8A6A48');
  circle(118, -42, 34, '#8A6A48');
  line([[118, -72], [132, -96]], P.ink, 6);
  line([[100, -70], [112, -94]], P.ink, 6);
  line([[118, -42], [150, -30]], P.ink, 5);
  line([[-30, -50], [80, -62]], P.ink, 6);
  line([[-110, 10], [-140, 40]], P.ink, 6);
  for (const lx of [-70, -25, 25, 70]) line([[lx, 40], [lx, 78]], P.ink, 10);
  circle(-60, 82, 16, P.ink);
  circle(60, 82, 16, P.ink);
  // the trapdoor in the belly
  ctx.save(); ctx.translate(0, 20); ctx.rotate(open * 1.1);
  cut(P_rr(-38, -18, 76, 36, 4), '#5E4630', { shadow: 0.4, edge: 3 });
  ctx.restore();
  ctx.restore();
}

// Troy: square walls, four corner towers, a gold dome over the citadel, and
// a gate at the bottom. gate 0..1 swings the two gate doors open.
function troyWalls(x, y, s = 1, gate = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-95, -95, 190, 190, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-95, -95, 190, 190);
  for (const [tx, ty] of [[-95, -95], [95, -95], [-95, 95], [95, 95]]) cut(P_circ(tx, ty, 20), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(() => { ctx.beginPath(); ctx.arc(0, -10, 30, Math.PI, TAU); ctx.closePath(); }, P.gold, { shadow: 0.5, edge: 3 });
  cut(P_rr(-30, -10, 60, 50, 4), P.stone, { shadow: 0.4, edge: 3 });
  // the gate at the bottom wall
  ctx.save(); ctx.translate(-28, 95); ctx.rotate(-gate * 1.4);
  cut(P_rr(0, -52, 28, 52, 3), P.sepia, { shadow: 0.4, edge: 3 });
  ctx.restore();
  ctx.save(); ctx.translate(28, 95); ctx.rotate(gate * 1.4);
  cut(P_rr(-28, -52, 28, 52, 3), P.sepia, { shadow: 0.4, edge: 3 });
  ctx.restore();
  ctx.restore();
}

function tent(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-50, 0], [0, -70], [50, 0]]), P.sepia, { shadow: 0.5, edge: 3 });
  line([[0, -70], [0, -95]], P.ink, 4);
  cut(P_poly([[0, -95], [22, -88], [0, -80]]), P.crimson, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

// A sea serpent rising from the water: a wavy ink line with a head.
function serpent(x, y, s, ph) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push([-90 + i * 22, -Math.sin(i * 0.9 + ph) * 22 - i * 6]);
  ctx.strokeStyle = P.seaDark; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const pt of pts) ctx.lineTo(pt[0], pt[1]);
  ctx.stroke();
  circle(pts[8][0] + 14, pts[8][1] - 8, 12, P.seaDark);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// night 0..1 darkens the scene; gate 0..1 opens Troy's gate.
function troyMap(o = {}) {
  const { night = 0, gate = 0, cityLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(ANATOLIA), P.land, { shadow: 0.7, edge: 5 });
  K.label('ANATOLIA', 880, 540, 20);
  cut(P_poly(TENEDOS), P.land, { shadow: 0.7, edge: 5 });
  K.label('TENEDOS', 255, 1295, 16);
  K.label('AEGEAN SEA', 350, 700, 20);
  troyWalls(830, 950, 1, gate);
  if (cityLabel) K.label('TROY', 830, 1085, 26);
  K.compass(180, 1340, 0.5);
  if (night > 0) {
    ctx.save(); ctx.globalAlpha = night * 0.45; ctx.fillStyle = '#1E2A4A'; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · The story goes, Troy's walls stood for ten long years.
  { const st = Wd('story', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Aegean coast, Troy walled on its hill, walls glow gold', draw(lt, d, t) {
      troyMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      ctx.strokeStyle = P.gold; ctx.lineWidth = 10; ctx.strokeRect(830 - 95, 950 - 95, 190, 190);
      ctx.restore();
      if (lt > st) K.slip('TEN LONG YEARS', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · No army could break them, so Odysseus dreamed a trick.
  { const st = cut_(1), od = Wd('odysseus', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 1000], zoom: 0.13, note: 'Odysseus stands before Troy, arm raised, THE LEGEND ribbon', draw(lt, d, t) {
      troyMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 600, y: 1150, h: 300, role: 'king', dir: 1, arm: 55 });
      ctx.restore();
      K.ribbon('THE LEGEND', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > od) K.slip('ODYSSEUS', 540, 1490, eob(seg(lt, od, od + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + od, 'pop'); }

  // 3 · The Greeks built a giant wooden horse, hollow inside.
  { const st = cut_(2), wo = Wd('wooden', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1100], zoom: 0.13, note: 'the giant wooden horse pops up on the beach below Troy', draw(lt, d, t) {
      troyMap();
      const hs = eob(seg(lt, 0.1, 0.55));
      horse(560, 1150, hs * 1.1, 1, 0);
      K.figure({ x: 380, y: 1250, h: 200, role: 'worker', dir: 1, arm: 40 });
      K.figure({ x: 740, y: 1260, h: 200, role: 'worker', dir: -1, arm: 40 });
      if (lt > wo) K.slip('THE WOODEN HORSE', 540, 1490, eob(seg(lt, wo, wo + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'boing', { gain: 0.5 }); }

  // 4 · They hid their best warriors in its belly, in the dark.
  { const st = cut_(3), wa = Wd('warriors', 3) - st;
    add({ id: 'S04', at: st, cam: [560, 1150], zoom: 0.14, note: 'warriors climb into the horse belly, the trapdoor swings open', draw(lt, d, t) {
      troyMap({ cityLabel: false });
      horse(560, 1150, 1.1, 1, eob(seg(lt, 0.15, 0.5)));
      const cs = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.globalAlpha = cs;
      K.figure({ x: 480, y: 1240, h: 190, role: 'guard', dir: 1, arm: 60 });
      K.figure({ x: 660, y: 1240, h: 190, role: 'guard', dir: -1, arm: 60 });
      ctx.restore();
      if (lt > wa) K.slip('HIDDEN WARRIORS', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 5 · They called it a gift for Athena, goddess of wisdom.
  { const st = cut_(4), at = Wd('athena', 4) - st;
    add({ id: 'S05', at: st, cam: [560, 1150], zoom: 0.13, note: 'a gold star shines over the horse, a priest kneels before it', draw(lt, d, t) {
      troyMap({ cityLabel: false });
      horse(560, 1150, 1.1, 1, 0);
      const gs = eob(seg(lt, 0.15, 0.5));
      ctx.save(); ctx.globalAlpha = gs; ctx.translate(560, 990); ctx.scale(gs, gs);
      cut(P_poly([[0, -46], [12, -14], [46, -14], [19, 8], [28, 42], [0, 22], [-28, 42], [-19, 8], [-46, -14], [-12, -14]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      K.figure({ x: 760, y: 1250, h: 220, role: 'scholar', dir: -1, arm: 30 });
      if (lt > at) K.slip('GIFT FOR ATHENA', 540, 1490, eob(seg(lt, at, at + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + at, 'sparkle', { dur: 1 }); }

  // 6 · Then they burned their camp and sailed away, out of sight.
  { const st = cut_(5), sa = Wd('sailed', 5) - st;
    add({ id: 'S06', at: st, cam: [450, 1150], zoom: 0.12, note: 'the camp burns, Greek ships sail away toward Tenedos', draw(lt, d, t) {
      troyMap();
      tent(560, 1300, 0.9); tent(660, 1330, 0.8);
      // camp fire flickers
      for (let i = 0; i < 4; i++) {
        const fx = 610 + Math.sin(t * 5 + i * 2.1) * 26;
        const fy = 1300 - ((t * 70 + i * 31) % 60);
        ctx.save(); ctx.globalAlpha = 0.9; circle(fx, fy, 7, i % 2 ? P.gold : P.crimson); ctx.restore();
      }
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa2] = pathPt(FLEET_OUT, p);
      K.ship(sx, sy, 0.22, clamp(sa2, -0.2, 0.2));
      const pp = clamp(p - 0.3);
      if (pp > 0) { const [tx, ty, ta] = pathPt(FLEET_OUT, pp); K.ship(tx, ty, 0.18, clamp(ta, -0.2, 0.2)); }
      if (lt > sa) K.slip('THE GREEKS ARE GONE', 540, 1490, eob(seg(lt, sa, sa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + sa, 'pop'); }

  // 7 · One man stayed behind: Sinon, to sell the lie.
  { const st = cut_(6), si = Wd('sinon', 6) - st;
    add({ id: 'S07', at: st, cam: [750, 1000], zoom: 0.14, note: 'Sinon stands alone before Troy gates, arms open, pleading', draw(lt, d, t) {
      troyMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 700, y: 1150, h: 280, role: 'merchant', dir: 1, arm: 65 });
      ctx.restore();
      if (lt > si) K.slip('SINON', 540, 1490, eob(seg(lt, si, si + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + si, 'pop'); }

  // 8 · Laocoon warned them, but no one listened to him.
  { const st = cut_(7), la = Wd('laocoon', 7) - st;
    add({ id: 'S08', at: st, cam: [650, 1050], zoom: 0.13, note: 'Laocoon warns with raised spear as sea serpents rise from the water', draw(lt, d, t) {
      troyMap();
      K.figure({ x: 600, y: 1180, h: 280, role: 'guard', dir: 1, arm: 70 });
      line([[640, 900], [640, 760]], P.ink, 6);
      cut(P_poly([[640, 760], [655, 790], [640, 800], [625, 790]]), P.ink, { shadow: 0.3, edge: 2 });
      serpent(300, 900, 0.9, t * 2);
      serpent(380, 1000, 0.7, t * 2 + 1.5);
      K.figure({ x: 780, y: 1200, h: 200, role: 'worker', dir: -1 });
      if (lt > la) K.slip('NO ONE LISTENED', 540, 1490, eob(seg(lt, la, la + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + la, 'pop'); }

  // 9 · The Trojans dragged the horse through their own gates.
  { const st = cut_(8), dr = Wd('dragged', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 1100], zoom: 0.12, note: 'the horse rolls up the hill to Troy on a crimson route, Trojans pull the ropes', draw(lt, d, t) {
      troyMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(HORSE_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [hx, hy] = pathPt(HORSE_ROUTE, clamp(p - 0.08));
      horse(hx, hy - 20, 0.9, 1, 0);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - 0.18 - i * 0.1);
        if (pp > 0) { const [sx, sy] = pathPt(HORSE_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 170, role: 'worker', dir: 1, walk: t * 8 }); }
      }
      if (lt > dr) K.slip('INSIDE THE WALLS', 540, 1490, eob(seg(lt, dr, dr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + dr, 'pop'); }

  // 10 · That night, the hidden men slipped out and opened the gates.
  { const st = cut_(9), ni = Wd('night', 9) - st;
    add({ id: 'S10', at: st, cam: [800, 1000], zoom: 0.14, note: 'night falls, the trapdoor opens, hidden men slip out and swing the gates wide', draw(lt, d, t) {
      troyMap({ night: eio(seg(lt, 0.05, 0.4)), gate: eob(seg(lt, 0.45, 0.85)) });
      horse(700, 1150, 0.9, 1, eob(seg(lt, 0.2, 0.5)));
      const ms = eob(seg(lt, 0.35, 0.65));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 640, y: 1220, h: 190, role: 'guard', dir: 1, walk: t * 6 });
      K.figure({ x: 760, y: 1220, h: 190, role: 'guard', dir: -1, walk: t * 6 + 1 });
      ctx.restore();
      if (lt > ni) K.slip('THE GATES OPEN', 540, 1490, eob(seg(lt, ni, ni + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ni, 'thud'); }

  // 11 · The Greek fleet sailed back, and Troy fell before dawn.
  { const st = cut_(10), tr = Wd('troy', 10) - st;
    add({ id: 'S11', at: st, cam: [600, 1100], zoom: 0.12, note: 'the fleet sails back from Tenedos as fire glows inside Troy', draw(lt, d, t) {
      troyMap({ gate: 1 });
      const p = eio(clamp(lt / (d * 0.85)));
      const [sx, sy, sa2] = pathPt(FLEET_BACK, p);
      K.ship(sx, sy, 0.26, clamp(sa2, -0.2, 0.2));
      const pp = clamp(p - 0.3);
      if (pp > 0) { const [tx, ty, ta] = pathPt(FLEET_BACK, pp); K.ship(tx, ty, 0.2, clamp(ta, -0.2, 0.2)); }
      // fire inside Troy
      ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 5);
      circle(830, 950, 70, P.crimson);
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const fx = 800 + i * 30 + Math.sin(t * 4 + i) * 8;
        const fy = 920 - ((t * 60 + i * 29) % 50);
        ctx.save(); ctx.globalAlpha = 0.9; circle(fx, fy, 6, P.gold); ctx.restore();
      }
      if (lt > tr) K.slip('TROY FELL', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + tr, 'thud'); }

  // 12 · So remember, the deadliest gift is the one you welcome in.
  { const st = cut_(11), we = Wd('welcome', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the horse stands alone inside the ruined walls', draw(lt, d, t) {
      troyMap({ gate: 1 });
      horse(700, 1150, 0.8, 1, 0);
      K.seal(880, 400, lt > we ? eob(seg(lt, we, we + 0.3)) * 1.1 : 0, 'T');
      if (lt > we) K.slip('BEWARE THE GIFT', 540, 1490, eob(seg(lt, we, we + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + we, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
