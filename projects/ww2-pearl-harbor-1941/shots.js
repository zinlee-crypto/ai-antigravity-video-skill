// PEARL HARBOR: NINETY MINUTES THAT DRAGGED AMERICA INTO WAR. (Paper Atlas)
// 19 shots, one per script line. Everything is cut paper on a parchment map of
// the Pacific: the island of Oahu sits in a wide blue sea, the American fleet
// lies at anchor in Pearl Harbor, six dark Japanese carriers wait 230 miles
// to the north — and then the sky fills with planes.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
const OAHU = [[560, 850], [700, 820], [800, 900], [820, 1050], [750, 1180], [620, 1180], [540, 1050], [530, 950]];
const JP_CARRIERS = [[380, 700], [450, 690], [520, 700], [590, 690], [660, 700], [730, 690]];
const ATTACK_ROUTE = [[555, 705], [600, 820], [640, 950], [660, 1060]];
const SHIP_X = [590, 611, 632, 653, 674, 695, 716, 737];
const SHIP_Y = 1115;
const ARIZONA = 4;
const FUEL = [[760, 1150], [788, 1165], [762, 1182]];
const US_CARRIERS = [[920, 880], [945, 930], [920, 980]];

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

function carrier(x, y, s, colour) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-30, -8, 60, 16, 4), colour, { shadow: 0.6, edge: 3 });
  cut(P_rr(5, -20, 14, 12, 3), colour, { shadow: 0.5, edge: 2 });
  ctx.restore();
}

function ship(x, y, s, colour, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-20, -6, 40, 12, 4), colour, { shadow: 0.5, edge: 3 });
  cut(P_rr(-8, -14, 16, 8, 3), colour, { shadow: 0.4, edge: 2 });
  line([[8, -14], [8, -24]], P.ink, 4);
  ctx.restore();
}

function planeDot(x, y, a, s, colour) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  cut(P_poly([[0, -9], [7, 7], [-7, 7]]), colour, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

function xMark(x, y, s, colour) {
  ctx.save(); ctx.strokeStyle = colour; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke(); ctx.restore();
}

function burst(x, y, r) {
  ctx.save(); ctx.globalAlpha = 0.85; circle(x, y, r, P.gold); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.9; circle(x, y, r * 0.6, P.crimson); ctx.restore();
}

function smoke(x, y, t) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const yy = y - 20 - i * 26 - ((t * 24 + i * 40) % 60);
    ctx.globalAlpha = 0.55 - i * 0.12;
    circle(x - 14 + i * 14, yy, 16 + i * 4, P.stoneDark);
  }
  ctx.restore();
}

function drawShips(sunk = [], sunkAlpha = 1) {
  for (let i = 0; i < 8; i++) {
    const a = sunk.includes(i) ? sunkAlpha : 1;
    const yy = sunk.includes(i) ? SHIP_Y + 12 : SHIP_Y;
    ship(SHIP_X[i], yy, 0.9, P.ink, a);
  }
}

// The base map. Drawn once per shot; shots add carriers, planes and slips.
// Pass sunk ship indexes (e.g. [ARIZONA]) to draw them faded and low.
function pacificMap(sunk = [], sunkAlpha = 1) {
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // Japan, far to the north-west, off the main scene
  circle(150, 540, 16, '#4A3A2C'); circle(180, 562, 12, '#4A3A2C'); circle(128, 576, 10, '#4A3A2C');
  K.label('JAPAN', 170, 615, 26);
  // the island of Oahu
  cut(P_poly(OAHU), P.land, { shadow: 0.7, edge: 5 });
  K.label('OAHU', 760, 880, 28);
  // Pearl Harbor: a bay in the south of the island, Ford Island inside it
  ell(665, 1100, 115, 48, P.sea);
  ell(665, 1082, 85, 20, P.land);
  drawShips(sunk, sunkAlpha);
  // planes parked on the airfields
  for (const [px, py] of [[640, 950], [665, 945], [690, 955], [585, 1160], [610, 1165], [635, 1155]]) circle(px, py, 6, P.ink);
  // the fuel farm, and the dry dock
  for (const [fx, fy] of FUEL) circle(fx, fy, 10, P.stoneDark);
  K.label('FUEL', 810, 1195, 22);
  cut(P_rr(560, 1175, 70, 18, 3), P.stoneDark, { shadow: 0.5, edge: 3 });
  K.label('DRY DOCK', 560, 1205, 18);
  K.slip('PEARL HARBOR', 700, 1245, 0.8, 0.02, 26);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · On a quiet Sunday morning, December seventh, nineteen forty-one,
  add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.08, note: 'wide calm Pacific, Oahu in the blue sea, a soft morning sun', draw(lt, d, t) {
    pacificMap();
    ctx.save(); ctx.globalAlpha = 0.8 + 0.1 * Math.sin(t); circle(880, 300, 36, P.gold); ctx.restore();
    K.ribbon('DEC 7, 1941', 540, 340, eob(seg(lt, 0.1, 0.5)), 90);
    K.slip('A QUIET SUNDAY MORNING', 540, 1490, eob(seg(lt, 0.4, 0.7)), -0.02, 44);
  } });
  cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 });

  // 2 · the American fleet lay at anchor in Pearl Harbor, Hawaii.
  { const st = cut_(1), fl = Wd('fleet', 1) - st;
    add({ id: 'S02', at: st, cam: [680, 1000], zoom: 0.14, note: 'zoom to Battleship Row, eight ships at anchor in the bay', draw(lt, d, t) {
      pacificMap();
      if (lt > fl) K.slip('THE FLEET AT ANCHOR', 540, 1490, eob(seg(lt, fl, fl + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fl, 'pop'); }

  // 3 · No one expected war. America was still at peace.
  { const st = cut_(2), wa = Wd('war', 2) - st;
    add({ id: 'S03', at: st, cam: [680, 1000], zoom: 0.14, note: 'a small white flag on Oahu — no one expected war', draw(lt, d, t) {
      pacificMap();
      line([[700, 860], [700, 925]], P.ink, 5);
      cut(P_poly([[700, 860], [745, 872], [700, 884]]), '#F7EFDC', { shadow: 0.4, edge: 3 });
      if (lt > wa) K.slip('NO ONE EXPECTED WAR', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 4 · Then, just before eight, the sky filled with planes.
  { const st = cut_(3), ei = Wd('eight', 3) - st;
    add({ id: 'S04', at: st, cam: [600, 900], zoom: 0.12, note: 'six dark Japanese carriers fade in to the north of Oahu', draw(lt, d, t) {
      pacificMap();
      const a = eob(seg(lt, 0.1, 0.4));
      ctx.save(); ctx.globalAlpha = a;
      for (const [cx, cy] of JP_CARRIERS) carrier(cx, cy, 1, '#3E2C1E');
      ctx.restore();
      ctx.save(); ctx.globalAlpha = a; K.label('JAPANESE CARRIERS', 555, 645, 26); ctx.restore();
      K.ribbon('7:48 AM', 540, 340, eob(seg(lt, 0.1, 0.4)), 85);
      if (lt > ei) K.slip('JUST BEFORE EIGHT', 540, 1490, eob(seg(lt, ei, ei + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ei, 'pop'); }

  // 5 · Three hundred fifty-three Japanese planes, launched from six carriers,
  { const st = cut_(4), fi = Wd('fifty-three', 4) - st;
    add({ id: 'S05', at: st, cam: [600, 900], zoom: 0.12, note: 'a dark route sweeps south and a swarm of planes streams along it', draw(lt, d, t) {
      pacificMap();
      for (const [cx, cy] of JP_CARRIERS) carrier(cx, cy, 1, '#3E2C1E');
      K.label('JAPANESE CARRIERS', 555, 645, 26);
      const p = eio(clamp(lt / (d * 0.7)));
      route(ATTACK_ROUTE, p, P.ink);
      for (let i = 0; i < 12; i++) {
        const [px, py, pa] = pathPt(ATTACK_ROUTE, clamp(p - i * 0.05));
        if (p - i * 0.05 > 0) planeDot(px, py, pa + Math.PI / 2, 1, '#3E2C1E');
      }
      if (lt > fi) K.slip('353 PLANES', 540, 1490, eob(seg(lt, fi, fi + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + fi, 'pop'); }

  // 6 · two hundred thirty miles north of the islands.
  { const st = cut_(5), th = Wd('thirty', 5) - st;
    add({ id: 'S06', at: st, cam: [660, 1000], zoom: 0.13, note: 'the planes reach Oahu, the route is complete', draw(lt, d, t) {
      pacificMap();
      for (const [cx, cy] of JP_CARRIERS) carrier(cx, cy, 1, '#3E2C1E');
      route(ATTACK_ROUTE, 1, P.ink);
      for (let i = 0; i < 8; i++) {
        const [px, py, pa] = pathPt(ATTACK_ROUTE, 0.72 + i * 0.035);
        planeDot(px, py, pa + Math.PI / 2, 1, '#3E2C1E');
      }
      if (lt > th) K.slip('230 MILES NORTH', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 7 · Wave after wave, they dove on the battleships in the harbor.
  { const st = cut_(6), dv = Wd('dove', 6) - st;
    add({ id: 'S07', at: st, cam: [680, 1050], zoom: 0.14, note: 'planes dive onto Battleship Row, small bursts on three ships', draw(lt, d, t) {
      pacificMap();
      route(ATTACK_ROUTE, 1, P.ink);
      for (let i = 0; i < 6; i++) {
        const [px, py, pa] = pathPt(ATTACK_ROUTE, 0.85 + i * 0.025);
        planeDot(px, py, pa + Math.PI / 2, 1, '#3E2C1E');
      }
      for (const si of [1, 3, 6]) burst(SHIP_X[si], SHIP_Y, 14 + 6 * Math.sin(t * 3 + si));
      if (lt > dv) K.slip('WAVE AFTER WAVE', 540, 1490, eob(seg(lt, dv, dv + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + dv, 'thud'); }

  // 8 · The USS Arizona took a direct hit — and exploded.
  { const st = cut_(7), ar = Wd('arizona', 7) - st;
    add({ id: 'S08', at: st, cam: [680, 1050], zoom: 0.14, note: 'a huge burst over the Arizona, smoke rising', draw(lt, d, t) {
      pacificMap();
      const r = 20 + 60 * eob(seg(lt, 0.1, 0.5));
      burst(SHIP_X[ARIZONA], SHIP_Y, r);
      smoke(SHIP_X[ARIZONA], SHIP_Y - 10, t);
      if (lt > ar) K.slip('USS ARIZONA', 540, 1490, eob(seg(lt, ar, ar + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + ar, 'pop'); }

  // 9 · One thousand one hundred seventy-seven men died on that one ship.
  { const st = cut_(8), se = Wd('seventy-seven', 8) - st;
    add({ id: 'S09', at: st, cam: [680, 1050], zoom: 0.14, note: 'the Arizona fades and sinks low, smoke still rising', draw(lt, d, t) {
      pacificMap([ARIZONA], 0.4);
      smoke(SHIP_X[ARIZONA], SHIP_Y - 10, t);
      if (lt > se) K.slip('1,177 MEN', 540, 1490, eob(seg(lt, se, se + 0.3)), 0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + se, 'thud'); }

  // 10 · In ninety minutes, it was over.
  { const st = cut_(9), ni = Wd('ninety', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.08, note: 'wide again — smoke over the harbor, four ships crossed out', draw(lt, d, t) {
      pacificMap([ARIZONA], 0.4);
      smoke(SHIP_X[ARIZONA], SHIP_Y - 10, t);
      for (const si of [0, 2, 4, 6]) xMark(SHIP_X[si], SHIP_Y, 14, P.crimson);
      if (lt > ni) K.slip('NINETY MINUTES', 540, 1490, eob(seg(lt, ni, ni + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ni, 'pop'); }

  // 11 · Eight battleships damaged. Four sunk. One hundred eighty-eight planes destroyed.
  { const st = cut_(10), de = Wd('destroyed', 10) - st;
    add({ id: 'S11', at: st, cam: [680, 1050], zoom: 0.14, note: 'the damage tally — four ships crossed, planes on the ground crossed', draw(lt, d, t) {
      pacificMap([ARIZONA], 0.4);
      for (const si of [0, 2, 4, 6]) xMark(SHIP_X[si], SHIP_Y, 14, P.crimson);
      for (const [px, py] of [[640, 950], [665, 945], [690, 955]]) xMark(px, py, 10, P.crimson);
      if (lt > de) K.slip('8 DAMAGED. 4 SUNK.', 540, 1490, eob(seg(lt, de, de + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de, 'thud'); }

  // 12 · Two thousand four hundred three Americans were dead.
  { const st = cut_(11), th2 = Wd('three', 11) - st;
    add({ id: 'S12', at: st, cam: [680, 1050], zoom: 0.14, note: 'quiet harbour, the toll slip', draw(lt, d, t) {
      pacificMap([ARIZONA], 0.4);
      smoke(SHIP_X[ARIZONA], SHIP_Y - 10, t * 0.4);
      if (lt > th2) K.slip('2,403 DEAD', 540, 1490, eob(seg(lt, th2, th2 + 0.3)), -0.02, 48);
    } });
    cue(st, 'whoosh'); cue(st + th2, 'thud'); }

  // 13 · But Japan had missed two things.
  { const st = cut_(12), mi = Wd('missed', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 900], zoom: 0.08, note: 'wide map — three royal-blue US carriers appear at sea, gold pulses', draw(lt, d, t) {
      pacificMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2); circle(930, 930, 90, P.gold); ctx.restore();
      for (const [cx, cy] of US_CARRIERS) carrier(cx, cy, 0.9, P.royal);
      K.label('U.S. CARRIERS', 930, 845, 24);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2); circle(775, 1165, 55, P.gold); ctx.restore();
      if (lt > mi) K.slip('BUT JAPAN MISSED TWO THINGS', 540, 1490, eob(seg(lt, mi, mi + 0.3)), 0.02, 38);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 14 · The American aircraft carriers were out at sea — untouched.
  { const st = cut_(13), se2 = Wd('sea', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 900], zoom: 0.08, note: 'the US carriers glow gold — untouched', draw(lt, d, t) {
      pacificMap();
      ctx.save(); ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 2); circle(930, 930, 95, P.gold); ctx.restore();
      for (const [cx, cy] of US_CARRIERS) carrier(cx, cy, 0.9, P.royal);
      K.label('U.S. CARRIERS', 930, 845, 24);
      if (lt > se2) K.slip('CARRIERS UNTOUCHED', 540, 1490, eob(seg(lt, se2, se2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + se2, 'pop'); }

  // 15 · And the fuel depots, the dry docks, the repair yards — never hit.
  { const st = cut_(14), de2 = Wd('depots', 14) - st;
    add({ id: 'S15', at: st, cam: [680, 1100], zoom: 0.13, note: 'the fuel farm and dry dock glow gold — never hit', draw(lt, d, t) {
      pacificMap();
      ctx.save(); ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 2);
      circle(775, 1165, 55, P.gold); circle(595, 1184, 55, P.gold);
      ctx.restore();
      if (lt > de2) K.slip('FUEL NEVER HIT', 540, 1490, eob(seg(lt, de2, de2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + de2, 'pop'); }

  // 16 · The fleet could be rebuilt. The carriers could still fight.
  { const st = cut_(15), re = Wd('rebuilt', 15) - st;
    add({ id: 'S16', at: st, cam: [680, 1050], zoom: 0.14, note: 'the ships stand whole again — the fleet could be rebuilt', draw(lt, d, t) {
      pacificMap();
      if (lt > re) K.slip('THE FLEET COULD BE REBUILT', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 17 · The next day, America declared war.
  { const st = cut_(16), wa2 = Wd('war', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 900], zoom: 0.08, note: 'DEC 8, 1941 ribbon, America declares war', draw(lt, d, t) {
      pacificMap();
      K.ribbon('DEC 8, 1941', 540, 340, eob(seg(lt, 0.1, 0.4)), 90);
      if (lt > wa2) K.slip('AMERICA DECLARES WAR', 540, 1490, eob(seg(lt, wa2, wa2 + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa2, 'thud'); }

  // 18 · A date which will live in infamy.
  { const st = cut_(17), in_ = Wd('infamy', 17) - st;
    add({ id: 'S18', at: st, cam: [540, 900], zoom: 0.08, note: 'the famous words as a big slip, wax seal stamps', draw(lt, d, t) {
      pacificMap();
      if (lt > in_) K.slip('A DATE WHICH WILL LIVE IN INFAMY', 540, 1490, eob(seg(lt, in_, in_ + 0.3)), 0.02, 36);
      K.seal(880, 400, lt > in_ ? eob(seg(lt, in_, in_ + 0.3)) * 1.1 : 0, 'P');
    } });
    cue(st, 'whoosh'); cue(st + in_, 'sparkle', { dur: 1 }); }

  // 19 · Pearl Harbor woke a sleeping giant — and sealed Japan's fate.
  { const st = cut_(18), gi = Wd('giant', 18) - st;
    add({ id: 'S19', at: st, cam: [540, 900], zoom: 0.08, note: 'timeline DEC 7 to DEC 8, 1941, the giant awakens', draw(lt, d, t) {
      pacificMap();
      const p = eio(clamp(lt / (d * 0.9)));
      K.timeline(['DEC 7, 1941', 'DEC 8, 1941'], 150, 300, 780, p, p > 0.9 ? 1 : 0);
      if (lt > gi) K.slip('A SLEEPING GIANT AWAKENS', 540, 1490, eob(seg(lt, gi, gi + 0.3)), -0.02, 44);
      K.seal(880, 400, lt > gi ? eob(seg(lt, gi, gi + 0.3)) * 1.1 : 0, 'P');
    } });
    cue(st, 'whoosh'); cue(st + gi, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
