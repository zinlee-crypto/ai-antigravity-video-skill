// AN ARMY DEFEATED ITSELF BEFORE THE ENEMY ARRIVED — KARÁNSEBES, 1788. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the country around Karánsebes in 1788: the Timiș River winds down the map,
// the town sits east of the river, the Austrian camp spreads west of it, and
// the Ottoman army is far away to the south-east, off the map. The tale is
// told as the famous story — no precise death toll is ever stated.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The land rect is (70,470,940,960): x 70-1010, y 470-1430. The Timiș River
// runs from the top edge down to the bottom edge, the town of Karánsebes
// sits east of it at (640, 900), the Austrian camp spreads west of it, and
// forested hills rise in the north-east.
const RIVER = [[150, 470], [260, 700], [330, 900], [420, 1100], [520, 1430]];
const HILLS = [[820, 490], [1005, 490], [1005, 700], [880, 690], [800, 600]];
const CAMP_ROUTE = [[90, 1000], [220, 980], [330, 960]];
const CROSS_ROUTE = [[300, 950], [420, 920], [520, 900]];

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

function tent(x, y, s, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  cut(P_poly([[-50, 0], [0, -70], [50, 0]]), P.sepia, { shadow: 0.5, edge: 3 });
  line([[0, -70], [0, -95]], P.ink, 4);
  cut(P_poly([[0, -95], [22, -88], [0, -80]]), P.crimson, { shadow: 0.3, edge: 2 });
  ctx.restore();
}

function horse(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ell(0, 0, 60, 32, '#6B4A2E');
  circle(64, -18, 20, '#6B4A2E');
  line([[70, -34], [82, -52]], P.ink, 5);
  line([[-40, 22], [-40, 48]], P.ink, 7);
  line([[40, 22], [40, 48]], P.ink, 7);
  cut(P_rr(-30, -38, 60, 26, 6), P.crimson, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

function barrel(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-24, -30, 48, 60, 10), '#6B4A2E', { shadow: 0.5, edge: 3 });
  line([[-24, -10], [24, -10]], P.ink, 3);
  line([[-24, 10], [24, 10]], P.ink, 3);
  ctx.restore();
}

function flash(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    cut(P_poly([[0, 0], [Math.cos(a - 0.18) * 46, Math.sin(a - 0.18) * 46], [Math.cos(a + 0.18) * 46, Math.sin(a + 0.18) * 46]]), P.gold, { shadow: 0.4, edge: 2 });
  }
  circle(0, 0, 14, P.edge);
  ctx.restore();
}

function townWalls(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-55, -55, 110, 110, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-55, -55, 110, 110);
  for (const [tx, ty] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) cut(P_circ(tx, ty, 16), P.stoneDark, { shadow: 0.5, edge: 3 });
  cut(P_rr(-20, -20, 40, 40, 4), P.stone, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// camp=false hides the tents where a shot is busy; night=true dims the map.
function karansebesMap(o = {}) {
  const { camp = false, night = false, townLabel = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(HILLS), P.forest, { shadow: 0.5, edge: 5 });
  K.label('HILLS', 910, 560, 18);
  line(RIVER, P.sea, 46);
  line(RIVER, P.seaDark, 8);
  K.label('TIMIS RIVER', 330, 1240, 20);
  townWalls(640, 900, 1);
  if (townLabel) K.label('KARANSEBES', 640, 985, 20);
  if (camp) {
    tent(210, 900, 0.85); tent(250, 1210, 0.9); tent(350, 1220, 0.85); tent(180, 1150, 0.8);
    K.label('AUSTRIAN CAMP', 280, 1290, 22);
  }
  K.label('OTTOMANS — FAR TO THE SOUTH-EAST', 700, 1400, 16);
  if (night) {
    ctx.save(); ctx.globalAlpha = 0.38; ctx.fillStyle = P.ink; ctx.fillRect(70, 470, 940, 960); ctx.restore();
    circle(920, 560, 34, P.edge);
    ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(920, 560, 34, 0, TAU); ctx.stroke(); ctx.restore();
  }
  K.compass(150, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · One army. No enemy. A battle that should never have happened.
  { const st = Wd('army', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Karánsebes, the river winds past the town, the camp is quiet', draw(lt, d, t) {
      karansebesMap({ camp: true });
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2);
      circle(640, 900, 13, P.gold);
      ctx.restore();
      if (lt > st) K.slip('ONE ARMY, NO ENEMY', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In September seventeen eighty-eight, Austria marched against the Ottomans.
  { const st = cut_(1), se = Wd('seventeen', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.11, note: 'crimson route marches into the camp, soldiers on foot, 1788 ribbon', draw(lt, d, t) {
      karansebesMap({ camp: true });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CAMP_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(CAMP_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      K.ribbon('1788', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > se) K.slip('MARCHED TO WAR', 540, 1490, eob(seg(lt, se, se + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + se, 'pop'); }

  // 3 · Near Karánsebes, a hundred thousand soldiers camped by the river.
  { const st = cut_(2), th = Wd('thousand', 2) - st;
    add({ id: 'S03', at: st, cam: [450, 1000], zoom: 0.12, note: 'the camp fills with tents and soldiers along the river bank', draw(lt, d, t) {
      karansebesMap({ camp: true });
      for (let i = 0; i < 5; i++) {
        const sc = eob(seg(lt, 0.05 + i * 0.08, 0.25 + i * 0.08));
        ctx.save(); ctx.globalAlpha = sc;
        K.figure({ x: 180 + i * 55, y: 1050 + (i % 2) * 60, h: 150, role: 'guard', dir: 1 });
        ctx.restore();
      }
      if (lt > th) K.slip('A HUNDRED THOUSAND', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 4 · The story goes, their hussars crossed the river and found schnapps.
  { const st = cut_(3), so = Wd('story', 3) - st;
    add({ id: 'S04', at: st, cam: [420, 950], zoom: 0.13, note: 'hussars on horseback cross the river toward barrels of schnapps', draw(lt, d, t) {
      karansebesMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [hx, hy] = pathPt(CROSS_ROUTE, p);
      horse(hx, hy, 0.9, 1);
      K.figure({ x: hx, y: hy - 20, h: 170, role: 'guard', dir: 1 });
      const pp = clamp(p - 0.25);
      if (pp > 0) { const [tx, ty] = pathPt(CROSS_ROUTE, pp); horse(tx, ty, 0.8, 1); }
      barrel(560, 880, 1); barrel(610, 920, 0.9); barrel(580, 950, 0.8);
      if (lt > so) K.slip('THE STORY GOES', 540, 1490, eob(seg(lt, so, so + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + so, 'pop'); }

  // 5 · They drank. Then infantry came, demanding a share.
  { const st = cut_(4), dr = Wd('drank', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.13, note: 'hussars drink around the barrels while infantry march in from the west', draw(lt, d, t) {
      karansebesMap();
      barrel(520, 900, 1); barrel(570, 940, 0.9); barrel(600, 890, 0.85);
      K.figure({ x: 480, y: 960, h: 200, role: 'sailor', dir: 1, arm: 40 });
      K.figure({ x: 640, y: 970, h: 200, role: 'guard', dir: -1, arm: 40 });
      const p = eio(clamp(lt / (d * 0.8)));
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) { const [sx, sy] = pathPt(CROSS_ROUTE, pp); K.figure({ x: sx - 60, y: sy + 60, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > dr) K.slip('THEY DRANK', 540, 1490, eob(seg(lt, dr, dr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'pop'); }

  // 6 · One shot rang out — and the fighting began.
  { const st = cut_(5), sh = Wd('shot', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.14, note: 'a gold muzzle flash bursts between the two groups, figures recoil', draw(lt, d, t) {
      karansebesMap();
      barrel(520, 900, 1); barrel(570, 940, 0.9);
      K.figure({ x: 480, y: 960, h: 200, role: 'sailor', dir: 1, arm: 60 });
      K.figure({ x: 640, y: 970, h: 200, role: 'guard', dir: -1, arm: 60 });
      const fs = eob(seg(lt, 0.15, 0.45));
      if (fs > 0) flash(560, 880, fs * 1.4);
      for (let i = 0; i < 3; i++) {
        const sx = 560 + Math.sin(t * 5 + i * 2.1) * 60;
        const sy = 830 - ((t * 70 + i * 41) % 60);
        ctx.save(); ctx.globalAlpha = 0.7; circle(sx, sy, 9, P.sea); ctx.restore();
      }
      if (lt > sh) K.slip('ONE SHOT', 540, 1490, eob(seg(lt, sh, sh + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'thud'); }

  // 7 · Someone shouted Turks. In the dark, every shadow looked like the enemy.
  { const st = cut_(6), tu = Wd('turks', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 950], zoom: 0.12, note: 'night falls on the map, soldiers run in the dark, shadows loom', draw(lt, d, t) {
      karansebesMap({ camp: true, night: true });
      for (let i = 0; i < 3; i++) {
        const rx = 300 + i * 180 + Math.sin(t * 3 + i) * 20;
        K.figure({ x: rx, y: 1080 + (i % 2) * 80, h: 170, role: 'guard', dir: 1, walk: t * 10 });
      }
      ctx.save(); ctx.globalAlpha = 0.5;
      ell(700, 800, 90, 130, P.ink);
      ell(820, 1150, 70, 110, P.ink);
      ctx.restore();
      if (lt > tu) K.slip('TURKS! TURKS!', 540, 1490, eob(seg(lt, tu, tu + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tu, 'pop'); }

  // 8 · Austrians fired on Austrians, while the Ottomans were miles away.
  { const st = cut_(7), au = Wd('austrians', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.12, note: 'two groups of Austrians fire at each other across the camp in the dark', draw(lt, d, t) {
      karansebesMap({ camp: true, night: true });
      K.figure({ x: 300, y: 1050, h: 200, role: 'guard', dir: 1, arm: 70 });
      K.figure({ x: 300, y: 1180, h: 200, role: 'guard', dir: 1, arm: 70 });
      K.figure({ x: 760, y: 1050, h: 200, role: 'guard', dir: -1, arm: 70 });
      K.figure({ x: 760, y: 1180, h: 200, role: 'guard', dir: -1, arm: 70 });
      const fl = 0.5 + 0.5 * Math.sin(t * 9);
      if (fl > 0.4) { flash(430, 1000, fl); flash(630, 1120, fl * 0.9); }
      if (lt > au) K.slip('FIRED ON EACH OTHER', 540, 1490, eob(seg(lt, au, au + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + au, 'thud'); }

  // 9 · Officers shouted halt, and frightened men heard Allah instead.
  { const st = cut_(8), ha = Wd('halt', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.13, note: 'an officer shouts with raised arm, sound rings out, soldiers turn in fear', draw(lt, d, t) {
      karansebesMap({ camp: true, night: true });
      K.figure({ x: 540, y: 1050, h: 280, role: 'king', dir: 1, arm: 70 });
      for (let i = 1; i <= 3; i++) {
        const r = 90 + i * 45 + ((t * 60) % 45);
        ctx.save(); ctx.globalAlpha = 0.7 - i * 0.18; ctx.strokeStyle = P.gold; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(540, 950, r, -0.6, 0.9); ctx.stroke(); ctx.restore();
      }
      K.figure({ x: 380, y: 1180, h: 170, role: 'guard', dir: -1, walk: t * 6 });
      K.figure({ x: 700, y: 1180, h: 170, role: 'guard', dir: 1, walk: t * 6 });
      if (lt > ha) K.slip('HALT! ALLAH!', 540, 1490, eob(seg(lt, ha, ha + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ha, 'pop'); }

  // 10 · By morning, the army was broken. The emperor had fled.
  { const st = cut_(9), mo = Wd('morning', 9) - st;
    add({ id: 'S10', at: st, cam: [450, 1000], zoom: 0.12, note: 'dawn over a wrecked camp, fallen tents, the emperor thrown from his horse by the creek', draw(lt, d, t) {
      karansebesMap();
      tent(210, 950, 0.85, 0.5); tent(260, 1210, 0.9, -0.45); tent(350, 1150, 0.8, 0.35);
      const fall = eio(seg(lt, 0.2, 0.8));
      ctx.save(); ctx.translate(430, 1150); ctx.rotate(fall * 0.8);
      K.figure({ x: 0, y: 0, h: 240, role: 'king', dir: 1, arm: 70 });
      ctx.restore();
      horse(480, 1200, 0.85, 1);
      if (lt > mo) K.slip('THE ARMY BROKE', 540, 1490, eob(seg(lt, mo, mo + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'thud'); }

  // 11 · Two days later, the Ottomans walked in and took the town.
  { const st = cut_(10), da = Wd('days', 10) - st;
    add({ id: 'S11', at: st, cam: [640, 950], zoom: 0.13, note: 'Ottoman soldiers march into Karánsebes unopposed, two days later', draw(lt, d, t) {
      karansebesMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute([[1000, 1250], [820, 1100], [700, 980]], p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt([[1000, 1250], [820, 1100], [700, 980]], pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: -1, walk: t * 8 }); }
      }
      K.ribbon('TWO DAYS LATER', 540, 340, eob(seg(lt, 0.1, 0.4)), 70);
      if (lt > da) K.slip('THE TOWN FELL', 540, 1490, eob(seg(lt, da, da + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + da, 'pop'); }

  // 12 · So remember, the deadliest enemy can be panic itself.
  { const st = cut_(11), pa = Wd('panic', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the town stands quiet, a dark shadow of panic drifts over the camp', draw(lt, d, t) {
      karansebesMap();
      const drift = Math.sin(t * 0.8) * 40;
      ctx.save(); ctx.globalAlpha = 0.35;
      ell(540 + drift, 1050, 220, 130, P.ink);
      ctx.restore();
      K.seal(880, 400, lt > pa ? eob(seg(lt, pa, pa + 0.3)) * 1.1 : 0, 'K');
      if (lt > pa) K.slip('PANIC ITSELF', 540, 1490, eob(seg(lt, pa, pa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + pa, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
