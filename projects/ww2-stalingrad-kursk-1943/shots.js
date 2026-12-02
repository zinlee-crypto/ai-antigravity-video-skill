// THE EASTERN FRONT BROKE GERMANY IN TWO BATTLES. (Paper Atlas)
// 19 shots, one per script line. Everything is cut paper on a parchment map of
// the Eastern Front: Germany is DARK in the west, the Soviet Union is LIGHT in
// the east, the Volga runs past Stalingrad, and the crimson Soviet pincers
// close at Kalach — then the tanks clash at Kursk and the Red Army moves west.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// Germany is dark, the Soviet Union is light; their shared edge is the front.
const GERMANY = [[110, 540], [420, 510], [470, 650], [450, 850], [430, 1050], [400, 1250], [300, 1360], [150, 1340], [100, 1100], [95, 750]];
const USSR = [[470, 650], [520, 520], [990, 490], [995, 900], [960, 1180], [820, 1380], [700, 1400], [520, 1360], [400, 1250], [430, 1050], [450, 850]];
const VOLGA = [[860, 500], [845, 700], [860, 900], [830, 1050], [850, 1250], [830, 1400]];
const GERMAN_PUSH = [[470, 820], [620, 950], [830, 1050]];
const OIL_BRANCH = [[620, 950], [760, 1100], [870, 1200]];
const URANUS_N = [[680, 820], [710, 940], [735, 1020]];
const URANUS_S = [[690, 1290], [715, 1170], [740, 1080]];
const KURSK_N = [[520, 630], [545, 710], [560, 765]];
const KURSK_S = [[520, 930], [545, 850], [560, 795]];
const SOVIET_WEST = [[850, 1050], [650, 1000], [450, 950], [300, 900]];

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

// A dashed route in any colour, drawn up to p, with an arrowhead. Returns head.
function route(pts, p, colour, width = 10) {
  if (p <= 0) return null;
  const head = pathPt(pts, p);
  ctx.save(); ctx.globalAlpha = 0.95;
  ctx.setLineDash([26, 18]); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  let left = p, drawn = false;
  for (let i = 1; i < pts.length && !drawn; i++) {
    const segLen = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const tot = pts.slice(1).reduce((a, q, j) => a + Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1]), 0);
    const frac = segLen / tot;
    if (left >= frac) { ctx.lineTo(pts[i][0], pts[i][1]); left -= frac; }
    else { ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], left / frac), lerp(pts[i - 1][1], pts[i][1], left / frac)); drawn = true; }
  }
  ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  headAt(head, colour, 0.9);
  return head;
}

function tank(x, y, s, dir = 1, body = '#3E2C1E', turret = '#5E4630') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-70, -30, 140, 60, 10), body, { shadow: 0.6, edge: 4 });
  cut(P_rr(-30, -58, 60, 32, 8), turret, { shadow: 0.5, edge: 3 });
  line([[30, -45], [92, -45]], P.ink, 10);
  for (let i = -2; i <= 2; i++) circle(i * 28, 24, 12, P.ink);
  ctx.restore();
}

function ruins(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [ox, oy, w, h] of [[-95, 10, 50, 80], [-35, -15, 60, 110], [35, 5, 55, 75], [95, -10, 45, 95], [-120, 45, 40, 55]]) {
    cut(P_rr(ox, oy - h, w, h, 4), P.stoneDark, { shadow: 0.6, edge: 4 });
    cut(P_poly([[ox, oy - h], [ox + w * 0.5, oy - h - 18], [ox + w, oy - h]]), P.stone, { shadow: 0.4, edge: 3 });
  }
  ctx.restore();
}

function snow(t) {
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const x = 120 + rnd(i) * 820;
    const y = 500 + ((rnd(i + 40) * 900 + t * 70) % 900);
    circle(x, y, 5, 'rgba(247,239,220,0.9)');
  }
  ctx.restore();
}

// The base map. Drawn once per shot; shots add routes, figures and slips.
function easternMap() {
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(USSR), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(GERMANY), '#4A3A2C', { shadow: 0.7, edge: 5 });
  K.label('GERMANY', 250, 700, 34, P.edge);
  K.label('U.S.S.R.', 760, 650, 36);
  // the River Volga, running past Stalingrad
  line(VOLGA, P.seaDark, 12);
  K.label('VOLGA', 905, 900, 26);
  // Stalingrad, on the Volga
  circle(830, 1050, 14, P.crimson);
  K.slip('STALINGRAD', 590, 1240, 0.85, 0.02, 28);
  // Kursk, in the salient
  circle(560, 780, 12, P.crimson);
  // oil fields, far to the south-east
  circle(870, 1190, 8, P.ink); circle(895, 1210, 8, P.ink); circle(865, 1225, 8, P.ink);
  K.label('OIL', 880, 1252, 24);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In nineteen forty-two, the German army was deep inside Russia.
  add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.08, note: 'parchment map of the Eastern Front, dark Germany deep in the east, 1942 ribbon', draw(lt, d, t) {
    easternMap();
    ctx.save(); ctx.globalAlpha = 0.15 + 0.08 * Math.sin(t * 2); cut(P_poly(GERMANY), P.crimson, { shadow: 0, edge: 0 }); ctx.restore();
    K.ribbon('1942', 540, 340, eob(seg(lt, 0.1, 0.5)));
    K.slip('DEEP IN RUSSIA', 540, 1490, eob(seg(lt, 0.4, 0.7)), -0.02, 44);
  } });
  cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 });

  // 2 · They had taken vast land, but not the war.
  { const st = cut_(1), wa = Wd('war', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'the wide map, vast land — and a second slip for the twist', draw(lt, d, t) {
      easternMap();
      K.slip('VAST LAND', 540, 1490, eob(seg(lt, 0.1, 0.35)), -0.02, 44);
      if (lt > wa) K.slip('NOT THE WAR', 540, 400, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 3 · So Hitler ordered a push south, toward the oil fields,
  { const st = cut_(2), oi = Wd('oil', 2) - st;
    add({ id: 'S03', at: st, cam: [650, 1000], zoom: 0.12, note: 'dark German arrows push south to Stalingrad and the oil fields', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.7)));
      route(GERMAN_PUSH, p, P.ink);
      if (p > 0.4) route(OIL_BRANCH, eio(clamp((lt / d - 0.4) / 0.6)), P.ink);
      if (lt > oi) K.slip('TO THE OIL FIELDS', 540, 1490, eob(seg(lt, oi, oi + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + oi, 'pop'); }

  // 4 · and toward a city that carried Stalin's name.
  { const st = cut_(3), ci = Wd('city', 3) - st;
    add({ id: 'S04', at: st, cam: [800, 1050], zoom: 0.14, note: 'zoom to Stalingrad on the Volga', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.3 + 0.1 * Math.sin(t * 2); circle(830, 1050, 40, P.crimson); ctx.restore();
      if (lt > ci) K.slip('A CITY NAMED STALIN', 540, 1490, eob(seg(lt, ci, ci + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ci, 'pop'); }

  // 5 · Stalingrad.
  { const st = cut_(4);
    add({ id: 'S05', at: st, cam: [800, 1050], zoom: 0.16, note: 'the ruined city rises around the Stalingrad point', draw(lt, d, t) {
      easternMap();
      ruins(830, 1080, eob(seg(lt, 0.1, 0.6)) * 0.9);
      K.slip('STALINGRAD', 540, 1490, eob(seg(lt, 0.2, 0.5)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); }

  // 6 · A quick victory became the bloodiest urban battle in history.
  { const st = cut_(5), bl = Wd('bloodiest', 5) - st;
    add({ id: 'S06', at: st, cam: [800, 1050], zoom: 0.16, note: 'ruins, two soldiers face each other across the rubble', draw(lt, d, t) {
      easternMap();
      ruins(830, 1080, 0.9);
      K.figure({ x: 720, y: 1170, h: 220, role: 'guard', dir: 1, arm: 30 });
      K.figure({ x: 920, y: 1170, h: 220, role: 'worker', dir: -1, arm: 30 });
      if (lt > bl) K.slip('THE BLOODIEST BATTLE', 540, 1490, eob(seg(lt, bl, bl + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + bl, 'thud'); }

  // 7 · Street by street. Building by building. Room by room.
  { const st = cut_(6);
    add({ id: 'S07', at: st, cam: [800, 1050], zoom: 0.16, note: 'two tanks nudge back and forth through the rubble', draw(lt, d, t) {
      easternMap();
      ruins(830, 1080, 0.9);
      tank(700 + Math.sin(t * 2) * 15, 1150, 0.7, 1);
      tank(920 - Math.sin(t * 2) * 15, 1150, 0.7, -1, P.crimson, '#7E2420');
      K.slip('STREET BY STREET', 540, 1490, eob(seg(lt, 0.1, 0.35)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud'); }

  // 8 · In November, the Soviets struck back — not at the city, but around it.
  { const st = cut_(7), no = Wd('november', 7) - st;
    add({ id: 'S08', at: st, cam: [700, 1050], zoom: 0.12, note: 'two crimson pincers sweep in from the north and the south', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const h1 = K.dashedRoute(URANUS_N, p); if (p > 0.05) headAt(h1, P.crimson, 1.1);
      const h2 = K.dashedRoute(URANUS_S, p); if (p > 0.05) headAt(h2, P.crimson, 1.1);
      K.ribbon('NOV 1942', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > no) K.slip('OPERATION URANUS', 540, 1490, eob(seg(lt, no, no + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + no, 'pop'); }

  // 9 · Two great pincers closed behind the German army and trapped it.
  { const st = cut_(8), tr = Wd('trapped', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 1050], zoom: 0.12, note: 'the pincers meet and a crimson ring closes around Stalingrad', draw(lt, d, t) {
      easternMap();
      K.dashedRoute(URANUS_N, 1); K.dashedRoute(URANUS_S, 1);
      const p = eio(clamp(lt / (d * 0.8)));
      if (p > 0) {
        ctx.save(); ctx.setLineDash([22, 16]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(790, 1080, 115, 0, TAU * p); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      }
      if (lt > tr) K.slip('THE TRAP CLOSES', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'thud'); }

  // 10 · Two hundred fifty thousand men. Cut off. Freezing. Starving.
  { const st = cut_(9), fi = Wd('fifty', 9) - st;
    add({ id: 'S10', at: st, cam: [790, 1080], zoom: 0.14, note: 'the ring holds, snow falls on one lone guard inside', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.setLineDash([22, 16]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(790, 1080, 115, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      K.figure({ x: 790, y: 1130, h: 200, role: 'guard', dir: 1, arm: 10 });
      snow(t);
      if (lt > fi) K.slip('250,000 TRAPPED', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); }

  // 11 · By February, nineteen forty-three, the Sixth Army was gone.
  { const st = cut_(10), fe = Wd('february', 10) - st;
    add({ id: 'S11', at: st, cam: [790, 1080], zoom: 0.12, note: 'the ring fades, the pocket empties, FEB 1943 ribbon', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.35; ctx.setLineDash([22, 16]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(790, 1080, 115, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.45; cut(P_poly([[675, 965], [905, 965], [905, 1195], [675, 1195]]), P.parch, { shadow: 0, edge: 0 }); ctx.restore();
      snow(t * 0.5);
      K.ribbon('FEB 1943', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > fe) K.slip('THE 6TH ARMY — GONE', 540, 1490, eob(seg(lt, fe, fe + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fe, 'thud'); }

  // 12 · Five months later, Germany tried one last attack — at Kursk.
  { const st = cut_(11), ku = Wd('kursk', 11) - st;
    add({ id: 'S12', at: st, cam: [560, 780], zoom: 0.14, note: 'fast pan to Kursk in the salient, JUL 1943 ribbon', draw(lt, d, t) {
      easternMap();
      K.slip('KURSK', 560, 975, eob(seg(lt, 0.1, 0.35)), -0.02, 28);
      K.ribbon('JUL 1943', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > ku) K.slip('ONE LAST ATTACK', 540, 1490, eob(seg(lt, ku, ku + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ku, 'pop'); }

  // 13 · The largest tank battle the world had ever seen.
  { const st = cut_(12), la = Wd('largest', 12) - st;
    add({ id: 'S13', at: st, cam: [560, 780], zoom: 0.14, note: 'dark tanks and crimson tanks clash around Kursk', draw(lt, d, t) {
      easternMap();
      K.slip('KURSK', 560, 975, 1, -0.02, 28);
      const n = Math.sin(t * 3) * 12;
      tank(380 + n, 700, 0.7, 1); tank(430 + n, 780, 0.7, 1); tank(480 + n, 860, 0.7, 1);
      tank(740 - n, 700, 0.7, -1, P.crimson, '#7E2420'); tank(690 - n, 780, 0.7, -1, P.crimson, '#7E2420'); tank(640 - n, 860, 0.7, -1, P.crimson, '#7E2420');
      if (lt > la) K.slip('THE LARGEST TANK BATTLE', 540, 1490, eob(seg(lt, la, la + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + la, 'thud'); }

  // 14 · But the Soviets were ready: mines, guns, reserves waiting.
  { const st = cut_(13), re = Wd('ready', 13) - st;
    add({ id: 'S14', at: st, cam: [560, 780], zoom: 0.14, note: 'layered defence rings around Kursk, mine dots and guns', draw(lt, d, t) {
      easternMap();
      K.slip('KURSK', 560, 975, 1, -0.02, 28);
      ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 7;
      for (const r of [70, 110, 150]) { ctx.beginPath(); ctx.arc(560, 780, r, 0, TAU); ctx.stroke(); }
      ctx.setLineDash([]); ctx.restore();
      for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, r = 160 + rnd(i + 30) * 40; circle(560 + Math.cos(a) * r, 780 + Math.sin(a) * r, 6, P.ink); }
      for (const [gx, gy] of [[420, 700], [420, 860], [700, 700], [700, 860]]) { line([[gx - 20, gy], [gx + 20, gy]], P.ink, 8); circle(gx, gy, 10, P.ink); }
      if (lt > re) K.slip('MINES. GUNS. RESERVES.', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 15 · The German attack smashed into a wall and broke.
  { const st = cut_(14), br = Wd('broke', 14) - st;
    add({ id: 'S15', at: st, cam: [560, 780], zoom: 0.14, note: 'dark pincers stall at the defence rings, a crimson X marks the stop', draw(lt, d, t) {
      easternMap();
      K.slip('KURSK', 560, 975, 1, -0.02, 28);
      ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 7;
      for (const r of [70, 110, 150]) { ctx.beginPath(); ctx.arc(560, 780, r, 0, TAU); ctx.stroke(); }
      ctx.setLineDash([]); ctx.restore();
      const p = eio(clamp(lt / (d * 0.6))) * 0.7;
      route(KURSK_N, p, P.ink); route(KURSK_S, p, P.ink);
      if (p > 0.6) {
        ctx.save(); ctx.strokeStyle = P.crimson; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(520, 660); ctx.lineTo(580, 720); ctx.moveTo(580, 660); ctx.lineTo(520, 720); ctx.stroke(); ctx.restore();
      }
      if (lt > br) K.slip('THE WALL HELD', 540, 1490, eob(seg(lt, br, br + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + br, 'thud'); }

  // 16 · After Kursk, Germany never attacked in the East again.
  { const st = cut_(15), ne = Wd('never', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 900], zoom: 0.08, note: 'the dark arrow retreats west and fades', draw(lt, d, t) {
      easternMap();
      ctx.save(); ctx.globalAlpha = 0.7 - 0.4 * eo(clamp(lt / d));
      route([[560, 780], [450, 800], [350, 820]], eio(clamp(lt / (d * 0.8))), P.ink);
      ctx.restore();
      if (lt > ne) K.slip('NEVER AGAIN', 540, 1490, eob(seg(lt, ne, ne + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'pop'); }

  // 17 · From that day on, the Red Army only moved west.
  { const st = cut_(16), we = Wd('west', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 900], zoom: 0.08, note: 'the crimson route advances west across the whole front', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(SOVIET_WEST, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      if (lt > we) K.slip('ONLY WEST', 540, 1490, eob(seg(lt, we, we + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + we, 'pop'); }

  // 18 · Two battles. One city of ruins. One field of burned tanks.
  { const st = cut_(17);
    add({ id: 'S18', at: st, cam: [540, 900], zoom: 0.08, note: 'ruins at Stalingrad, burned tanks at Kursk, one slip', draw(lt, d, t) {
      easternMap();
      ruins(830, 1080, 0.6);
      ctx.save(); ctx.globalAlpha = 0.8; tank(520, 780, 0.5, 1); tank(610, 830, 0.5, -1); ctx.restore();
      K.slip('TWO BATTLES', 540, 1490, eob(seg(lt, 0.1, 0.35)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud'); }

  // 19 · And the Eastern Front was decided.
  { const st = cut_(18), de = Wd('decided', 18) - st;
    add({ id: 'S19', at: st, cam: [540, 900], zoom: 0.08, note: 'timeline NOV 1942 to JUL 1943, DECIDED slip, wax seal stamps', draw(lt, d, t) {
      easternMap();
      const p = eio(clamp(lt / (d * 0.9)));
      K.timeline(['NOV 1942', 'JUL 1943'], 150, 300, 780, p, p > 0.9 ? 1 : 0);
      if (lt > de) K.slip('DECIDED', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 48);
      K.seal(880, 400, lt > de ? eob(seg(lt, de, de + 0.3)) * 1.1 : 0, 'E');
    } });
    cue(st, 'whoosh'); cue(st + de, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
