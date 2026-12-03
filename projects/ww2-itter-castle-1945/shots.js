// THE DAY AMERICANS AND GERMANS FOUGHT TOGETHER — CASTLE ITTER, 1945. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Tyrol valley in Austria: green hills, the road from Kufstein in the north
// down to Worgl, and Itter Castle on its hill. French prisoners wait inside,
// the SS guards flee, a German major drives under a white flag to the Americans,
// and enemies hold one castle together against the SS.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. Kufstein is north
// at the top, Worgl village mid-map, Itter Castle on its hill at (700,880),
// the Inn valley runs down the middle, and the SS attack comes from the south.
const HILLS_W = [[70, 470], [330, 470], [300, 700], [180, 900], [70, 850]];
const HILLS_E = [[760, 470], [1010, 470], [1010, 900], [880, 1000], [800, 700]];
const HILLS_S = [[70, 1250], [400, 1180], [700, 1250], [1010, 1200], [1010, 1430], [70, 1430]];
const ROAD = [[540, 500], [560, 700], [620, 820], [700, 900]];
const SS_ROUTE = [[950, 1300], [850, 1150], [790, 1000]];
const RELIEF_ROUTE = [[540, 500], [560, 700], [620, 820], [700, 900]];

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

// Itter Castle on its hill: stone walls, two towers, a gate, a flag pole.
// flag: null | 'white' | 'gold' — the flag flying over the keep.
function castle(x, y, s = 1, flag = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_poly([[-160, 60], [160, 60], [110, -40], [-110, -40]]), P.forest, { shadow: 0.5, edge: 5 });
  cut(P_rr(-130, -90, 260, 150, 6), P.stone, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-130, -90, 260, 150);
  cut(P_rr(-160, -160, 60, 220, 6), P.stoneDark, { shadow: 0.6, edge: 4 });
  cut(P_rr(100, -160, 60, 220, 6), P.stoneDark, { shadow: 0.6, edge: 4 });
  cut(P_rr(-30, -10, 60, 70, 6), '#3A2E22', { shadow: 0.5, edge: 3 });
  cut(P_rr(-95, -60, 40, 40, 4), P.ink, { shadow: 0.4, edge: 2 });
  cut(P_rr(55, -60, 40, 40, 4), P.ink, { shadow: 0.4, edge: 2 });
  line([[0, -90], [0, -190]], P.ink, 5);
  if (flag === 'white') cut(P_poly([[0, -190], [70, -172], [0, -154]]), P.edge, { shadow: 0.5, edge: 3 });
  if (flag === 'gold') cut(P_poly([[0, -190], [70, -172], [0, -154]]), P.gold, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A Sherman tank: hull, turret, barrel, star.
function tank(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-70, -20, 140, 44, 10), '#5A6068', { shadow: 0.7, edge: 4 });
  cut(P_rr(-30, -48, 60, 32, 8), '#6B7178', { shadow: 0.5, edge: 3 });
  line([[30, -36], [95, -36]], P.ink, 8);
  circle(-10, 2, 12, P.edge);
  ctx.save(); ctx.fillStyle = P.ink; ctx.font = 'bold 16px serif'; ctx.textAlign = 'center'; ctx.fillText('★', -10, 8); ctx.restore();
  circle(-45, 30, 12, P.ink);
  circle(45, 30, 12, P.ink);
  ctx.restore();
}

// A white flag on a pole, carried or planted.
function whiteFlag(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -110]], P.ink, 5);
  cut(P_poly([[0, -110], [80, -92], [0, -74]]), P.edge, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function itterMap(o = {}) {
  const { flag = null, castleScale = 1 } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(HILLS_W), P.forest, { shadow: 0.6, edge: 5 });
  cut(P_poly(HILLS_E), P.forest, { shadow: 0.6, edge: 5 });
  cut(P_poly(HILLS_S), P.forest, { shadow: 0.6, edge: 5 });
  // the valley road from Kufstein to the castle
  line(ROAD, P.parch, 14);
  ctx.save(); ctx.strokeStyle = P.sepia; ctx.lineWidth = 2; ctx.setLineDash([12, 10]); line(ROAD, P.sepia, 2); ctx.setLineDash([]); ctx.restore();
  K.label('KUFSTEIN', 540, 520, 18);
  circle(540, 500, 8, P.crimson);
  K.label('WORGL', 600, 760, 18);
  circle(600, 740, 8, P.ink);
  K.label('INN VALLEY', 400, 1150, 20);
  castle(700, 880, castleScale, flag);
  K.label('ITTER CASTLE', 700, 1010, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · Three days before the war ended, enemies became allies.
  { const st = Wd('before', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Tyrol valley, Itter Castle on its hill, 1945 ribbon', draw(lt, d, t) {
      itterMap();
      K.ribbon('1945', 540, 340, eob(seg(lt, 0.15, 0.45)));
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(700, 880, 16, P.gold);
      ctx.restore();
      if (lt > st) K.slip('THREE DAYS BEFORE', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Inside Itter Castle, France's former leaders were prisoners.
  { const st = cut_(1), ca = Wd('castle', 1) - st;
    add({ id: 'S02', at: st, cam: [700, 880], zoom: 0.14, note: 'the castle close up, French prisoners in fine coats stand inside its walls', draw(lt, d, t) {
      itterMap({ castleScale: 1.15 });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 620, y: 900, h: 220, role: 'king', dir: 1 });
      K.figure({ x: 700, y: 910, h: 210, role: 'scholar', dir: 1 });
      K.figure({ x: 780, y: 900, h: 220, role: 'merchant', dir: -1 });
      ctx.restore();
      if (lt > ca) K.slip("FRANCE'S FORMER LEADERS", 540, 1490, eob(seg(lt, ca, ca + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'pop'); }

  // 3 · The SS guards had fled. The prisoners feared execution.
  { const st = cut_(2), gu = Wd('guards', 2) - st;
    add({ id: 'S03', at: st, cam: [650, 950], zoom: 0.13, note: 'SS guards march away down the road, the castle gate stands empty', draw(lt, d, t) {
      itterMap();
      const p = eio(clamp(lt / (d * 0.8)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) { const [gx, gy] = pathPt([[700, 950], [560, 800], [540, 560]], pp); K.figure({ x: gx, y: gy, h: 180, role: 'guard', dir: -1, walk: t * 8 }); }
      }
      // the empty gate, dark and open
      cut(P_rr(670, 870, 60, 70, 6), '#1E1A16', { shadow: 0.5, edge: 3 });
      if (lt > gu) K.slip('THE GUARDS FLED', 540, 1490, eob(seg(lt, gu, gu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.6 }); cue(st + gu, 'pop'); }

  // 4 · A German major, Josef Gangl, chose to defy the SS.
  { const st = cut_(3), ga = Wd('gangl', 3) - st;
    add({ id: 'S04', at: st, cam: [600, 800], zoom: 0.14, note: 'Major Gangl in German uniform turns away from the SS, white flag in hand', draw(lt, d, t) {
      itterMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 600, y: 850, h: 300, role: 'guard', dir: 1, arm: 45 });
      ctx.restore();
      whiteFlag(660, 800, eob(seg(lt, 0.3, 0.6)));
      if (lt > ga) K.slip('MAJOR JOSEF GANGL', 540, 1490, eob(seg(lt, ga, ga + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ga, 'pop'); }

  // 5 · He drove under a white flag to find the Americans.
  { const st = cut_(4), fl = Wd('flag', 4) - st;
    add({ id: 'S05', at: st, cam: [580, 700], zoom: 0.12, note: 'a jeep with a white flag drives up the road toward Kufstein', draw(lt, d, t) {
      itterMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [jx, jy, ja] = pathPt(ROAD, p);
      // the jeep, driving up the road
      ctx.save(); ctx.translate(jx, jy); ctx.rotate(clamp(ja, -0.5, 0.5)); ctx.scale(0.8, 0.8);
      cut(P_rr(-50, -18, 100, 36, 8), '#5A6068', { shadow: 0.6, edge: 3 });
      circle(-28, 24, 12, P.ink); circle(28, 24, 12, P.ink);
      ctx.restore();
      whiteFlag(jx + 20, jy - 20, 0.7);
      const head = K.dashedRoute(ROAD, p);
      if (p > 0.05) headAt(head, P.edge, 0.8);
      if (lt > fl) K.slip('UNDER A WHITE FLAG', 540, 1490, eob(seg(lt, fl, fl + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fl, 'pop'); }

  // 6 · Lieutenant Jack Lee took one tank — and said yes.
  { const st = cut_(5), le = Wd('lee', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 600], zoom: 0.13, note: 'a Sherman tank at Kufstein, Lieutenant Lee stands on it, cigar in hand', draw(lt, d, t) {
      itterMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      tank(540, 620, 1.1, 1);
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 560, h: 200, role: 'guard', dir: 1, arm: 60 });
      ctx.restore();
      if (lt > le) K.slip('JACK LEE', 540, 1490, eob(seg(lt, le, le + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + le, 'pop'); }

  // 7 · Fourteen Americans, ten Germans, and the prisoners held the castle.
  { const st = cut_(6), fo = Wd('fourteen', 6) - st;
    add({ id: 'S07', at: st, cam: [700, 880], zoom: 0.13, note: 'Americans and Germans stand shoulder to shoulder on the castle walls', draw(lt, d, t) {
      itterMap({ flag: 'white', castleScale: 1.1 });
      K.figure({ x: 600, y: 830, h: 200, role: 'guard', dir: 1, arm: 40 });
      K.figure({ x: 680, y: 840, h: 200, role: 'guard', dir: 1, arm: 40 });
      K.figure({ x: 760, y: 840, h: 200, role: 'guard', dir: -1, arm: 40 });
      K.figure({ x: 820, y: 830, h: 200, role: 'scholar', dir: -1, arm: 40 });
      tank(700, 990, 0.9, 1);
      if (lt > fo) K.slip('FOURTEEN AMERICANS', 540, 1490, eob(seg(lt, fo, fo + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + fo, 'pop'); }

  // 8 · Then the SS attacked — outnumbered, five to one.
  { const st = cut_(7), ss = Wd('ss', 7) - st;
    add({ id: 'S08', at: st, cam: [800, 1100], zoom: 0.12, note: 'crimson arrows sweep up from the south, SS troops advance on the castle', draw(lt, d, t) {
      itterMap({ flag: 'white' });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(SS_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 4; i++) {
        const pp = clamp(p - i * 0.1);
        if (pp > 0) { const [sx, sy] = pathPt(SS_ROUTE, pp); K.figure({ x: sx, y: sy + 20, h: 170, role: 'guard', dir: -1, walk: t * 8 }); }
      }
      if (lt > ss) K.slip('FIVE TO ONE', 540, 1490, eob(seg(lt, ss, ss + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ss, 'pop'); }

  // 9 · Gangl died shielding a prisoner from a sniper's bullet.
  { const st = cut_(8), ga2 = Wd('gangl', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 900], zoom: 0.14, note: 'Gangl falls shielding a prisoner, the white flag still flying over the castle', draw(lt, d, t) {
      itterMap({ flag: 'white' });
      const fall = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.translate(640, 920); ctx.rotate(fall * 1.0);
      K.figure({ x: 0, y: 0, h: 240, role: 'guard', dir: 1, arm: 70 });
      ctx.restore();
      K.figure({ x: 760, y: 920, h: 220, role: 'king', dir: -1 });
      if (lt > ga2) K.slip('GANGL DIED', 540, 1490, eob(seg(lt, ga2, ga2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ga2, 'thud'); }

  // 10 · Then American reinforcements arrived, and the SS broke.
  { const st = cut_(9), re = Wd('reinforcements', 9) - st;
    add({ id: 'S10', at: st, cam: [580, 700], zoom: 0.12, note: 'American tanks roll down the road to the castle, the SS arrows fade', draw(lt, d, t) {
      itterMap({ flag: 'white' });
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.25);
        if (pp > 0) { const [tx, ty, ta] = pathPt(RELIEF_ROUTE, pp); tank(tx, ty + 30, 0.85, 1); }
      }
      if (lt > re) K.slip('REINFORCEMENTS ARRIVED', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + re, 'pop'); }

  // 11 · The castle held. The prisoners lived to see freedom.
  { const st = cut_(10), he = Wd('held', 10) - st;
    add({ id: 'S11', at: st, cam: [700, 880], zoom: 0.13, note: 'the castle stands in gold light, the prisoners walk out free', draw(lt, d, t) {
      itterMap({ flag: 'gold', castleScale: 1.1 });
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      cut(P_circ(700, 880, 260), P.gold, { shadow: 0, edge: 0 });
      ctx.restore();
      K.figure({ x: 620, y: 1000, h: 200, role: 'king', dir: 1, walk: t * 5 });
      K.figure({ x: 700, y: 1010, h: 200, role: 'scholar', dir: 1, walk: t * 5 });
      K.figure({ x: 780, y: 1000, h: 200, role: 'merchant', dir: -1, walk: t * 5 });
      if (lt > he) K.slip('THE CASTLE HELD', 540, 1490, eob(seg(lt, he, he + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + he, 'pop'); }

  // 12 · So remember, even enemies can choose the same side.
  { const st = cut_(11), rm = Wd('remember', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the castle on its hill, a gold flag over it, a seal stamps the story', draw(lt, d, t) {
      itterMap({ flag: 'gold' });
      K.seal(880, 400, lt > rm ? eob(seg(lt, rm, rm + 0.3)) * 1.1 : 0, 'I');
      if (lt > rm) K.slip('SAME SIDE', 540, 1490, eob(seg(lt, rm, rm + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + rm, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
