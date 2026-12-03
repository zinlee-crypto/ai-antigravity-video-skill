// A BEAR ENLISTED IN THE ARMY — AND CARRIED SHELLS AT MONTE CASSINO. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Wojtek's long journey: adopted in Iran in 1942, marching with the Polish
// II Corps through the Middle East and Egypt, sailing to Italy, carrying
// shells at Monte Cassino, and ending his days at Edinburgh Zoo in Scotland.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Iran sits
// top-right, Scotland top-left, Italy centre-right with Monte Cassino
// on its spine, Egypt bottom-left. The journey route winds from Iran
// down through Egypt, across to Italy, and up to Scotland.
const IRAN = [[720, 490], [1005, 490], [1005, 680], [800, 680], [720, 600]];
const SCOTLAND = [[95, 490], [350, 490], [380, 620], [200, 650], [95, 600]];
const ITALY = [[700, 800], [830, 800], [880, 1000], [820, 1250], [760, 1150], [700, 950]];
const EGYPT = [[95, 1150], [420, 1150], [420, 1330], [95, 1330]];
const JOURNEY = [[850, 580], [650, 750], [450, 950], [300, 1220], [550, 1150], [780, 1050], [700, 800], [450, 650], [250, 560]];
const MONTE = [800, 1050];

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

// Wojtek the bear: brown body, round head, small ears, standing on hind legs.
// s scales him; cub=true draws him small and sitting.
function bear(x, y, s = 1, dir = 1, cub = false) {
  const BROWN = '#6B4A2E', DARK = '#4A3220';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  if (cub) {
    ell(0, 0, 55, 45, BROWN);
    circle(30, -48, 32, BROWN);
    circle(8, -72, 12, BROWN); circle(52, -72, 12, BROWN);
    circle(8, -72, 6, P.skin); circle(52, -72, 6, P.skin);
    circle(44, -42, 12, P.skin);
    circle(22, -56, 4, P.ink); circle(42, -56, 4, P.ink);
    ell(-30, 35, 18, 12, DARK); ell(30, 35, 18, 12, DARK);
  } else {
    ell(0, 0, 70, 95, BROWN);
    circle(0, -110, 48, BROWN);
    circle(-32, -148, 16, BROWN); circle(32, -148, 16, BROWN);
    circle(-32, -148, 8, P.skin); circle(32, -148, 8, P.skin);
    circle(0, -96, 20, P.skin);
    circle(-18, -122, 6, P.ink); circle(18, -122, 6, P.ink);
    ell(-55, 60, 22, 34, DARK); ell(55, 60, 22, 34, DARK);
    ell(-72, -40, 20, 44, BROWN); ell(72, -40, 20, 44, BROWN);
  }
  ctx.restore();
}

// A wooden ammunition crate with a shell on top.
function crate(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-45, -30, 90, 60, 5), '#A67C52', { shadow: 0.6, edge: 4 });
  line([[-45, 0], [45, 0]], P.ink, 3);
  line([[-15, -30], [-15, 30]], P.ink, 3);
  line([[15, -30], [15, 30]], P.ink, 3);
  cut(P_circ(0, -52, 14), P.stoneDark, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// A paybook: a small open booklet with lines of writing.
function paybook(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-70, -45, 140, 90, 6), P.edge, { shadow: 0.6, edge: 4 });
  line([[0, -45], [0, 45]], P.ink, 3);
  for (let i = 0; i < 3; i++) {
    line([[-58, -28 + i * 20], [-12, -28 + i * 20]], P.ink, 3);
    line([[12, -28 + i * 20], [58, -28 + i * 20]], P.ink, 3);
  }
  ctx.restore();
}

// Monte Cassino: a mountain with the abbey on top.
function monteCassino(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-110, 40], [0, -120], [110, 40]]), P.stoneDark, { shadow: 0.6, edge: 5 });
  cut(P_poly([[-28, -88], [0, -120], [28, -88]]), P.edge, { shadow: 0.3, edge: 2 });
  cut(P_rr(-45, -160, 90, 45, 5), P.stone, { shadow: 0.6, edge: 4 });
  cut(P_poly([[-45, -160], [0, -190], [45, -160]]), P.crimson, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A gun burst: a gold star-burst for firing artillery.
function burst(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    line([[0, 0], [Math.cos(a) * 34, Math.sin(a) * 34]], P.gold, 7);
  }
  circle(0, 0, 12, P.crimson);
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function wojtekMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(IRAN), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) { K.label('IRAN', 880, 545, 22); K.label('HAMADAN', 860, 620, 16); }
  circle(850, 580, 9, P.crimson);
  cut(P_poly(SCOTLAND), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('SCOTLAND', 235, 545, 20);
  circle(250, 560, 9, P.crimson);
  if (cityLabels) K.label('EDINBURGH', 235, 610, 16);
  cut(P_poly(ITALY), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('ITALY', 790, 900, 20);
  monteCassino(MONTE[0], MONTE[1], 0.55);
  if (cityLabels) K.label('MONTE CASSINO', 800, 1150, 16);
  cut(P_poly(EGYPT), P.land, { shadow: 0.7, edge: 5 });
  if (cityLabels) K.label('EGYPT', 255, 1245, 20);
  K.label('MEDITERRANEAN', 480, 1400, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · An army with no home adopted a bear cub.
  { const st = Wd('home', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the long journey, a tiny bear cub sits in Iran', draw(lt, d, t) {
      wojtekMap();
      const p = eio(clamp(lt / (d * 0.9)));
      K.dashedRoute(JOURNEY, p * 0.15);
      const bs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = bs;
      bear(850, 620, 0.7 * bs, 1, true);
      ctx.restore();
      if (lt > st) K.slip('ADOPTED A CUB', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Polish soldiers found him in Iran, in nineteen forty-two.
  { const st = cut_(1), so = Wd('soldiers', 1) - st;
    add({ id: 'S02', at: st, cam: [850, 600], zoom: 0.14, note: 'Polish soldiers gather around the cub in Iran, 1942 ribbon', draw(lt, d, t) {
      wojtekMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 720, y: 660, h: 240, role: 'guard', dir: 1 });
      K.figure({ x: 960, y: 660, h: 240, role: 'guard', dir: -1 });
      ctx.restore();
      bear(850, 640, 0.8, 1, true);
      K.ribbon('1942', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > so) K.slip('IN IRAN', 540, 1490, eob(seg(lt, so, so + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + so, 'pop'); }

  // 3 · They named him Wojtek — the joyful warrior.
  { const st = cut_(2), wo = Wd('wojtek', 2) - st;
    add({ id: 'S03', at: st, cam: [850, 600], zoom: 0.13, note: 'the cub grows into a young bear, his name appears above him', draw(lt, d, t) {
      wojtekMap({ cityLabels: false });
      const grow = 0.7 + 0.5 * eio(seg(lt, 0.1, 0.8));
      bear(850, 680, grow, 1, false);
      if (lt > wo) K.slip('WOJTEK', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wo, 'pop'); }

  // 4 · He marched with them, drank beer, and wrestled.
  { const st = cut_(3), be = Wd('beer', 3) - st;
    add({ id: 'S04', at: st, cam: [600, 900], zoom: 0.12, note: 'Wojtek marches in step with the soldiers, a beer bottle beside him', draw(lt, d, t) {
      wojtekMap();
      const p = eio(clamp(lt / (d * 0.85)));
      K.dashedRoute(JOURNEY, p * 0.4);
      const [bx, by] = pathPt(JOURNEY, clamp(p * 0.4 - 0.02));
      bear(bx, by + 40, 0.9, 1, false);
      K.figure({ x: bx - 130, y: by + 60, h: 200, role: 'guard', dir: 1, walk: t * 8 });
      K.figure({ x: bx + 130, y: by + 60, h: 200, role: 'guard', dir: 1, walk: t * 8 + 1 });
      // a beer bottle
      ctx.save(); ctx.translate(bx + 200, by + 90);
      cut(P_rr(-14, -50, 28, 70, 6), P.green, { shadow: 0.5, edge: 3 });
      cut(P_rr(-8, -72, 16, 24, 4), P.green, { shadow: 0.4, edge: 2 });
      ctx.restore();
      if (lt > be) K.slip('DRANK BEER', 540, 1490, eob(seg(lt, be, be + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + be, 'pop'); }

  // 5 · But pets could not sail, so the army enlisted him.
  { const st = cut_(4), sa = Wd('sail', 4) - st;
    add({ id: 'S05', at: st, cam: [500, 1100], zoom: 0.12, note: 'a troop ship waits at sea, Wojtek climbs aboard with his papers', draw(lt, d, t) {
      wojtekMap();
      K.ship(480, 1150, 0.3, 0.04);
      K.ship(620, 1250, 0.22, -0.05);
      bear(380, 1250, 0.85, 1, false);
      paybook(300, 1100, 0.7, -0.15);
      if (lt > sa) K.slip('ARMY ENLISTED HIM', 540, 1490, eob(seg(lt, sa, sa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + sa, 'pop'); }

  // 6 · Private Wojtek — with paybook, rank, and rations.
  { const st = cut_(5), pr = Wd('private', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.13, note: 'Wojtek stands tall in uniform, his paybook open before him', draw(lt, d, t) {
      wojtekMap({ cityLabels: false });
      bear(540, 1000, 1.35, 1, false);
      // a private's chevron on his chest
      ctx.save(); ctx.translate(540, 960);
      cut(P_poly([[-40, 0], [0, -30], [40, 0], [40, 18], [0, -12], [-40, 18]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      paybook(760, 1150, 0.9, 0.1);
      if (lt > pr) K.slip('PRIVATE WOJTEK', 540, 1490, eob(seg(lt, pr, pr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'pop'); }

  // 7 · At Monte Cassino, the guns never stopped firing.
  { const st = cut_(6), ca = Wd('cassino', 6) - st;
    add({ id: 'S07', at: st, cam: [800, 1050], zoom: 0.15, note: 'Monte Cassino mountain and abbey, gun bursts flash around it', draw(lt, d, t) {
      wojtekMap();
      for (let i = 0; i < 4; i++) {
        const fl = Math.abs(Math.sin(t * 3 + i * 1.7));
        if (fl > 0.4) burst(660 + i * 90, 900 + (i % 2) * 80, 0.5 + fl * 0.5);
      }
      K.ribbon('MAY 1944', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > ca) K.slip('MONTE CASSINO', 540, 1490, eob(seg(lt, ca, ca + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'thud'); }

  // 8 · Wojtek carried crates of shells to the gunners.
  { const st = cut_(7), cr = Wd('carried', 7) - st;
    add({ id: 'S08', at: st, cam: [800, 1050], zoom: 0.13, note: 'Wojtek carries a heavy crate up the slope toward the guns', draw(lt, d, t) {
      wojtekMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [bx, by] = pathPt([[700, 1250], [760, 1150], [800, 1080]], p);
      bear(bx, by + 30, 1.0, 1, false);
      crate(bx + 30, by - 90, 0.9, 0.1);
      K.figure({ x: 880, y: 1150, h: 200, role: 'guard', dir: -1 });
      if (lt > cr) K.slip('CARRIED CRATES', 540, 1490, eob(seg(lt, cr, cr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + cr, 'pop'); }

  // 9 · Crates so heavy they took four men to lift.
  { const st = cut_(8), he = Wd('heavy', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1000], zoom: 0.12, note: 'four soldiers strain to lift one crate, while Wojtek lifts his alone', draw(lt, d, t) {
      wojtekMap({ cityLabels: false });
      for (let i = 0; i < 4; i++) {
        K.figure({ x: 300 + i * 80, y: 1050, h: 190, role: 'worker', dir: 1, arm: 45 + 10 * Math.sin(t * 4 + i) });
      }
      crate(460, 1150, 1.0);
      bear(780, 1000, 1.2, -1, false);
      crate(700, 900, 0.9, -0.1);
      if (lt > he) K.slip('FOUR MEN', 540, 1490, eob(seg(lt, he, he + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + he, 'pop'); }

  // 10 · For that service, they made him a corporal.
  { const st = cut_(9), co = Wd('corporal', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.13, note: 'two gold chevrons appear on Wojtek as he stands proud', draw(lt, d, t) {
      wojtekMap({ cityLabels: false });
      bear(540, 1000, 1.35, 1, false);
      const sc = eob(seg(lt, 0.2, 0.6));
      ctx.save(); ctx.translate(540, 950); ctx.scale(sc, sc);
      cut(P_poly([[-45, 0], [0, -34], [45, 0], [45, 18], [0, -16], [-45, 18]]), P.gold, { shadow: 0.5, edge: 3 });
      cut(P_poly([[-45, 30], [0, -4], [45, 30], [45, 48], [0, 14], [-45, 48]]), P.gold, { shadow: 0.5, edge: 3 });
      ctx.restore();
      if (lt > co) K.slip('A CORPORAL', 540, 1490, eob(seg(lt, co, co + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + co, 'pop'); }

  // 11 · His picture became the company's proud badge.
  { const st = cut_(10), pi = Wd('picture', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'the company badge: a circle with a bear carrying a shell, in gold', draw(lt, d, t) {
      wojtekMap({ cityLabels: false });
      const bs = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.translate(540, 950); ctx.scale(bs, bs);
      cut(P_circ(0, 0, 150), P.edge, { shadow: 0.7, edge: 6 });
      ctx.strokeStyle = P.crimson; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.stroke();
      bear(0, 30, 0.9, 1, false);
      crate(60, -60, 0.7, 0.2);
      ctx.restore();
      if (lt > pi) K.slip("COMPANY'S BADGE", 540, 1490, eob(seg(lt, pi, pi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + pi, 'pop'); }

  // 12 · He lived out his days at Edinburgh Zoo, until nineteen sixty-three.
  { const st = cut_(11), zo = Wd('zoo', 11) - st;
    add({ id: 'S12', at: st, cam: [300, 600], zoom: 0.12, note: 'map pulls back, Wojtek rests in Scotland, the journey route glows behind him', draw(lt, d, t) {
      wojtekMap();
      const p = eio(clamp(lt / (d * 0.85)));
      K.dashedRoute(JOURNEY, p);
      bear(250, 640, 1.1, 1, false);
      K.seal(880, 400, lt > zo ? eob(seg(lt, zo, zo + 0.3)) * 1.1 : 0, 'W');
      if (lt > zo) K.slip('EDINBURGH ZOO', 540, 1490, eob(seg(lt, zo, zo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + zo, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
