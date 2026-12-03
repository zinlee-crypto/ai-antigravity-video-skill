// THE SHORTEST WAR IN HISTORY LASTED THIRTY-EIGHT MINUTES. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Zanzibar Town: the island of Unguja on the west, the harbour and the Indian
// Ocean to the east, the Sultan's palace on the seafront facing five British
// warships. A throne, an ultimatum, and thirty-eight minutes of gunfire.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Unguja island fills
// the west, its wiggly east coast is the Stone Town seafront, the palace
// stands on the coast at (640,900), and the harbour water lies to the east.
const COAST = [[70, 470], [700, 470], [740, 700], [700, 900], [760, 1100], [700, 1430], [70, 1430]];
const CONSULATE_ROUTE = [[640, 950], [500, 1050], [380, 1120]];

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

// The Sultan's palace on the seafront: stone block, gold dome, flag pole.
// flag=false leaves the pole bare for the falling-flag shot.
function palace(x, y, s, flagUp = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-90, -70, 180, 140, 6), P.land, { shadow: 0.7, edge: 5 });
  cut(P_rr(-60, -110, 120, 50, 6), P.stone, { shadow: 0.5, edge: 3 });
  cut(() => { ctx.beginPath(); ctx.arc(0, -110, 30, Math.PI, TAU); ctx.closePath(); }, P.gold, { shadow: 0.5, edge: 3 });
  line([[0, -140], [0, -190]], P.ink, 5);
  if (flagUp) cut(P_poly([[0, -190], [55, -178], [0, -166]]), P.crimson, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A flame: crimson outside, gold inside, flickering with t.
function flame(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = 1 + 0.15 * Math.sin(t * 6);
  cut(P_poly([[-20, 0], [0, -50 * f], [20, 0]]), P.crimson, { shadow: 0.4, edge: 2 });
  cut(P_poly([[-10, 0], [0, -30 * f], [10, 0]]), P.gold, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// A shore cannon pointing out to sea.
function shoreGun(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[-20, 0], [45, 0]], P.ink, 9);
  cut(P_circ(-20, 0, 11), P.stoneDark, { shadow: 0.5, edge: 3 });
  circle(0, 20, 12, P.ink);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// consulate=true marks the German consulate inland.
function zanzibarMap(o = {}) {
  const { consulate = false, cityLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(COAST), P.land, { shadow: 0.7, edge: 5 });
  K.label('ZANZIBAR', 350, 550, 26);
  if (cityLabel) K.label('STONE TOWN', 420, 950, 18);
  K.label('INDIAN OCEAN', 880, 1250, 20);
  K.label('HARBOR', 880, 600, 18);
  if (consulate) {
    cut(P_rr(320, 1100, 120, 80, 6), P.stone, { shadow: 0.7, edge: 5 });
    K.label('GERMAN CONSULATE', 380, 1210, 14);
  }
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In eighteen ninety-six, a war lasted thirty-eight minutes.
  { const st = Wd('minutes', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Zanzibar Town, the palace on the seafront, 1896 ribbon', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1);
      K.ribbon('1896', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('THIRTY-EIGHT MINUTES', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Two days before, Sultan Khalid had taken the throne of Zanzibar.
  { const st = cut_(1), kh = Wd('khalid', 1) - st;
    add({ id: 'S02', at: st, cam: [640, 900], zoom: 0.14, note: 'Sultan Khalid in a gold turban stands on the palace steps', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 860, 0.9);
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 640, y: 1030, h: 280, role: 'king', dir: 1 });
      cut(P_circ(640, 812, 40), P.gold, { shadow: 0.5, edge: 4 });
      circle(640, 800, 7, P.crimson);
      ctx.restore();
      if (lt > kh) K.slip('SULTAN KHALID', 540, 1490, eob(seg(lt, kh, kh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + kh, 'pop'); }

  // 3 · Britain ordered him out by nine in the morning.
  { const st = cut_(2), ni = Wd('nine', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'a sealed ultimatum letter pops up over the map, 9:00 AM ribbon', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1);
      const sc = eob(seg(lt, 0.15, 0.5));
      ctx.save(); ctx.translate(400, 950); ctx.scale(sc, sc); ctx.rotate(-0.06);
      cut(P_rr(-70, -95, 140, 190, 6), P.edge, { shadow: 0.7, edge: 4 });
      line([[-50, -60], [50, -60]], P.ink, 3);
      line([[-50, -30], [50, -30]], P.ink, 3);
      line([[-50, 0], [20, 0]], P.ink, 3);
      K.seal(0, 55, 1, 'B');
      ctx.restore();
      K.ribbon('9:00 AM', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > ni) K.slip('ORDERED HIM OUT', 540, 1490, eob(seg(lt, ni, ni + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ni, 'pop'); }

  // 4 · Khalid refused, and barricaded himself inside his palace.
  { const st = cut_(3), re = Wd('refused', 3) - st;
    add({ id: 'S04', at: st, cam: [640, 950], zoom: 0.13, note: 'Khalid and his defenders guard the palace, shore guns point at the harbour', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 860, 0.9);
      K.figure({ x: 640, y: 1030, h: 260, role: 'king', dir: 1 });
      K.figure({ x: 520, y: 1050, h: 220, role: 'guard', dir: 1 });
      K.figure({ x: 760, y: 1050, h: 220, role: 'guard', dir: -1 });
      shoreGun(560, 1120, 0.8, 0.1);
      shoreGun(730, 1120, 0.8, -0.1);
      if (lt > re) K.slip('KHALID REFUSED', 540, 1490, eob(seg(lt, re, re + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 5 · Five British warships aimed their guns at the palace.
  { const st = cut_(4), wa = Wd('warships', 4) - st;
    add({ id: 'S05', at: st, cam: [800, 950], zoom: 0.12, note: 'five British warships appear one by one in the harbour', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1);
      for (let i = 0; i < 5; i++) {
        const sc = eob(seg(lt, 0.1 + i * 0.1, 0.35 + i * 0.1));
        if (sc > 0) K.ship(850 + (i % 2) * 40, 680 + i * 130, 0.18 * sc + 0.02, -0.05);
      }
      if (lt > wa) K.slip('FIVE WARSHIPS', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 6 · At nine-oh-two, the ships opened fire.
  { const st = cut_(5), fi = Wd('fire', 5) - st;
    add({ id: 'S06', at: st, cam: [800, 900], zoom: 0.13, note: 'muzzle flashes burst from the warships, 9:02 AM ribbon', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1);
      for (let i = 0; i < 5; i++) {
        const sx = 850 + (i % 2) * 40, sy = 680 + i * 130;
        K.ship(sx, sy, 0.18, -0.05);
        const fl = 0.5 + 0.5 * Math.abs(Math.sin(t * 8 + i * 1.7));
        ctx.save(); ctx.globalAlpha = fl;
        circle(sx - 60, sy, 20, P.gold);
        circle(sx - 60, sy, 10, P.crimson);
        ctx.restore();
      }
      K.ribbon('9:02 AM', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > fi) K.slip('SHIPS OPENED FIRE', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'boing', { gain: 0.5 }); }

  // 7 · The palace caught fire, and the royal yacht Glasgow sank.
  { const st = cut_(6), gl = Wd('glasgow', 6) - st;
    add({ id: 'S07', at: st, cam: [640, 900], zoom: 0.14, note: 'flames on the palace roof, the royal yacht Glasgow heels over and sinks', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1);
      flame(580, 790, eob(seg(lt, 0.1, 0.4)), t);
      flame(660, 780, eob(seg(lt, 0.2, 0.5)), t + 1);
      flame(720, 800, eob(seg(lt, 0.3, 0.6)), t + 2);
      // the Glasgow sinks: heels over and slides down
      const sink = eio(seg(lt, 0.25, 0.9));
      K.ship(830, 1050 + sink * 90, 0.16, -0.05 - sink * 0.5);
      if (lt > gl) K.slip('GLASGOW SANK', 540, 1490, eob(seg(lt, gl, gl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + gl, 'thud'); }

  // 8 · By nine-forty, the flag was down, and the guns fell silent.
  { const st = cut_(7), fl = Wd('flag', 7) - st;
    add({ id: 'S08', at: st, cam: [640, 900], zoom: 0.14, note: 'the palace flag falls from its pole, 9:40 AM ribbon', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1, false);
      // the flag falls and fades
      const drop = eio(seg(lt, 0.2, 0.7));
      ctx.save(); ctx.translate(640, 710); ctx.rotate(drop * 1.4); ctx.globalAlpha = 1 - drop * 0.7;
      line([[0, 0], [0, -50]], P.ink, 5);
      cut(P_poly([[0, -50], [55, -38], [0, -26]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      K.ribbon('9:40 AM', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > fl) K.slip('FLAG WAS DOWN', 540, 1490, eob(seg(lt, fl, fl + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fl, 'thud'); }

  // 9 · Five hundred Zanzibaris were killed or wounded.
  { const st = cut_(8), hu = Wd('hundred', 8) - st;
    add({ id: 'S09', at: st, cam: [640, 950], zoom: 0.12, note: 'the ruined palace, grey broken walls and drifting smoke', draw(lt, d, t) {
      zanzibarMap();
      // ruined palace: broken walls
      ctx.save(); ctx.translate(640, 900);
      cut(P_rr(-90, -70, 180, 140, 6), P.stone, { shadow: 0.7, edge: 5 });
      cut(P_rr(-90, -70, 90, 60, 4), P.stoneDark, { shadow: 0.5, edge: 3 });
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        const fy = 820 + i * 22;
        ctx.save(); ctx.translate(640 + ((i % 2) ? 40 : -40), fy); ctx.rotate(i % 2 ? 0.4 : -0.4);
        cut(P_rr(-16, -10, 32, 20, 3), P.stoneDark, { shadow: 0.4, edge: 2 });
        ctx.restore();
      }
      // drifting smoke
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.globalAlpha = 0.5;
        circle(600 + i * 50, 780 - ((t * 20 + i * 40) % 60), 16, P.edge);
        ctx.restore();
      }
      if (lt > hu) K.slip('FIVE HUNDRED', 540, 1490, eob(seg(lt, hu, hu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + hu, 'thud'); }

  // 10 · One British sailor was wounded — and he recovered.
  { const st = cut_(9), sa = Wd('sailor', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.12, note: 'a single British sailor stands on deck, bandaged head, giving a wave', draw(lt, d, t) {
      zanzibarMap();
      K.ship(700, 900, 0.3, 0);
      K.figure({ x: 700, y: 820, h: 240, role: 'sailor', dir: 1, arm: 50 });
      // bandage around the head
      cut(P_circ(700, 655, 24), P.edge, { shadow: 0.4, edge: 3 });
      if (lt > sa) K.slip('AND HE RECOVERED', 540, 1490, eob(seg(lt, sa, sa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sa, 'pop'); }

  // 11 · Khalid fled to the German consulate, and a new sultan replaced him.
  { const st = cut_(10), fl2 = Wd('fled', 10) - st;
    add({ id: 'S11', at: st, cam: [500, 1050], zoom: 0.12, note: 'Khalid walks the dashed route to the German consulate, a new sultan stands at the palace', draw(lt, d, t) {
      zanzibarMap({ consulate: true });
      palace(640, 860, 0.9);
      K.figure({ x: 640, y: 1030, h: 260, role: 'king', dir: 1 });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CONSULATE_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [kx, ky] = pathPt(CONSULATE_ROUTE, p);
      K.figure({ x: kx, y: ky + 20, h: 200, role: 'king', dir: -1, walk: t * 8 });
      if (lt > fl2) K.slip('NEW SULTAN', 540, 1490, eob(seg(lt, fl2, fl2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fl2, 'pop'); }

  // 12 · So remember, thirty-eight minutes was all it took.
  { const st = cut_(11), mi = Wd('minutes', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the harbour is quiet, the palace flag flies again', draw(lt, d, t) {
      zanzibarMap();
      palace(640, 900, 1);
      K.seal(880, 400, lt > mi ? eob(seg(lt, mi, mi + 0.3)) * 1.1 : 0, 'Z');
      if (lt > mi) K.slip('THIRTY-EIGHT MINUTES', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
