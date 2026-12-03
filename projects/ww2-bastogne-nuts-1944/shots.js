// SURROUNDED AND OUTNUMBERED, THEY ANSWERED WITH ONE WORD: NUTS! (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// the Ardennes in December 1944: dark forests, two roads crossing at Bastogne,
// the 101st Airborne rushing in from the west, a crimson German ring closing
// around the town, a white-flag ultimatum, one word of reply, supply planes
// over a clearing sky, and Patton's tanks breaking through from the south.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. Bastogne sits at
// the crossroads (540,950) where the east-west road (y 950) meets the
// north-south road (x 540). The 101st rushes in from the west along the road;
// the German ring closes around the town at radius 240; Patton's tanks break
// in from the south along the road.
const WEST_ROUTE = [[90, 950], [300, 950], [450, 950]];
const PATTON_ROUTE = [[540, 1420], [540, 1300], [560, 1180], [545, 1080]];
const FOREST_NW = [[90, 500], [320, 490], [350, 640], [200, 700], [90, 640]];
const FOREST_NE = [[760, 500], [1000, 495], [1005, 660], [860, 700], [740, 620]];
const FOREST_SW = [[90, 1150], [260, 1130], [300, 1300], [140, 1400], [90, 1300]];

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

// The German ring around Bastogne: a dashed crimson circle, radius 240.
// gap 0..1 opens a break at the south where Patton's tanks enter.
function germanRing(alpha, gap = 0) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.setLineDash([18, 14]);
  ctx.strokeStyle = P.crimson; ctx.lineWidth = 5;
  ctx.beginPath();
  if (gap <= 0) ctx.arc(540, 950, 240, 0, TAU);
  else ctx.arc(540, 950, 240, Math.PI / 2 + gap * 0.6, Math.PI / 2 - gap * 0.6 + TAU);
  ctx.stroke(); ctx.restore();
}

// Bastogne: square walls with four corner towers, at the crossroads.
function bastogneWalls(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-48, -48, 96, 96, 6), P.land, { shadow: 0.7, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(-48, -48, 96, 96);
  for (const [tx, ty] of [[-48, -48], [48, -48], [-48, 48], [48, 48]]) cut(P_circ(tx, ty, 14), P.stoneDark, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A paper tank, pointing +x.
function tank(x, y, s, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  cut(P_rr(-70, -26, 140, 52, 10), P.green, { shadow: 0.6, edge: 4 });
  cut(P_rr(-25, -52, 60, 30, 8), P.green, { shadow: 0.5, edge: 3 });
  line([[35, -42], [95, -42]], P.ink, 8);
  for (const wx of [-45, 0, 45]) circle(wx, 30, 12, P.ink);
  ctx.restore();
}

// A supply parachute: canopy, shroud lines, and a crate. sc 0..1 pops it in.
function parachute(x, y, s, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  cut(() => { ctx.beginPath(); ctx.arc(0, 0, 55, Math.PI, TAU); ctx.closePath(); }, P.edge, { shadow: 0.5, edge: 3 });
  line([[-50, 0], [-14, 70]], P.ink, 4);
  line([[50, 0], [14, 70]], P.ink, 4);
  line([[0, 0], [0, 70]], P.ink, 4);
  cut(P_rr(-16, 70, 32, 26, 4), P.sepia, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A simple transport plane, pointing +x.
function transport(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_rr(-80, -10, 160, 22, 10), P.parch, { shadow: 0.5, edge: 3 });
  cut(P_rr(-20, -6, 60, 60, 8), P.parch, { shadow: 0.4, edge: 3 });
  cut(P_poly([[70, -8], [100, -26], [100, 2]]), P.parch, { shadow: 0.4, edge: 3 });
  circle(-10, 2, 8, P.ink);
  ctx.restore();
}

// A white flag on a pole.
function whiteFlag(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -110]], P.ink, 5);
  cut(P_poly([[0, -110], [64, -96], [0, -80]]), P.edge, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// ring: 0..1 opacity of the German ring; gap opens the south break.
function bastogneMap(o = {}) {
  const { ring = 0, gap = 0, labels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = P.land; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(FOREST_NW), P.forest, { shadow: 0.5, edge: 5 });
  cut(P_poly(FOREST_NE), P.forest, { shadow: 0.5, edge: 5 });
  cut(P_poly(FOREST_SW), P.forest, { shadow: 0.5, edge: 5 });
  if (labels) K.label('ARDENNES', 210, 560, 20);
  if (labels) K.label('GERMANY', 880, 600, 18);
  // the two roads crossing at Bastogne
  line([[70, 950], [1010, 950]], P.sepia, 10);
  line([[540, 470], [540, 1430]], P.sepia, 10);
  germanRing(ring, gap);
  bastogneWalls(540, 950, 1);
  if (labels) K.label('BASTOGNE', 540, 1032, 22);
  if (labels) K.label('BELGIUM', 860, 1380, 20);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In December nineteen forty-four, Germany struck back in the Ardennes.
  { const st = Wd('december', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the Ardennes, dark forests, snow-dusted roads, December ribbon', draw(lt, d, t) {
      bastogneMap();
      K.ribbon('DECEMBER 1944', 540, 340, eob(seg(lt, 0.1, 0.4)), 80);
      if (lt > st) K.slip('THE ARDENNES', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · The target was Bastogne, a crossroads town in Belgium.
  { const st = cut_(1), ba = Wd('bastogne', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.14, note: 'the crossroads glow gold, Bastogne square at the centre of the map', draw(lt, d, t) {
      bastogneMap();
      ctx.save(); ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 2);
      line([[70, 950], [1010, 950]], P.gold, 14);
      line([[540, 470], [540, 1430]], P.gold, 14);
      ctx.restore();
      if (lt > ba) K.slip('A CROSSROADS TOWN', 540, 1490, eob(seg(lt, ba, ba + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ba, 'pop'); }

  // 3 · The 101st Airborne rushed in, and the Germans closed in.
  { const st = cut_(2), ai = Wd('airborne', 2) - st;
    add({ id: 'S03', at: st, cam: [400, 950], zoom: 0.13, note: 'paratroopers march in from the west along the road, a crimson arrow follows', draw(lt, d, t) {
      bastogneMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(WEST_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(WEST_ROUTE, pp); K.figure({ x: sx, y: sy + 30, h: 180, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > ai) K.slip('THE 101ST AIRBORNE', 540, 1490, eob(seg(lt, ai, ai + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ai, 'pop'); }

  // 4 · By the twentieth of December, Bastogne was surrounded.
  { const st = cut_(3), su = Wd('surrounded', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.12, note: 'the crimson German ring closes around Bastogne, the town sits alone inside it', draw(lt, d, t) {
      bastogneMap({ ring: eio(clamp(lt / (d * 0.8))) });
      K.figure({ x: 540, y: 800, h: 180, role: 'guard', dir: 1 });
      K.figure({ x: 700, y: 950, h: 180, role: 'guard', dir: -1 });
      if (lt > su) K.slip('SURROUNDED', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + su, 'thud'); }

  // 5 · Outnumbered more than two to one, the paratroopers held the line.
  { const st = cut_(4), ou = Wd('outnumbered', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.12, note: 'a long crimson line of German soldiers outside the ring, a short line of paratroopers inside', draw(lt, d, t) {
      bastogneMap({ ring: 1 });
      for (let i = 0; i < 6; i++) K.figure({ x: 220 + i * 130, y: 700, h: 160, role: 'guard', dir: 1 });
      K.figure({ x: 480, y: 1050, h: 180, role: 'guard', dir: 1 });
      K.figure({ x: 600, y: 1050, h: 180, role: 'guard', dir: -1 });
      if (lt > ou) K.slip('TWO TO ONE', 540, 1490, eob(seg(lt, ou, ou + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ou, 'pop'); }

  // 6 · On the twenty-second, the Germans demanded surrender within two hours.
  { const st = cut_(5), su2 = Wd('surrender', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.13, note: 'German officers under a white flag hand a paper ultimatum to an American paratrooper', draw(lt, d, t) {
      bastogneMap({ ring: 1 });
      K.figure({ x: 400, y: 1010, h: 220, role: 'guard', dir: 1 });
      whiteFlag(400, 900, 0.9);
      // the ultimatum paper, passed between them
      const ps = eob(seg(lt, 0.15, 0.45));
      ctx.save(); ctx.globalAlpha = ps;
      cut(P_rr(480, 880, 90, 60, 6), P.edge, { shadow: 0.5, edge: 3 });
      K.label('SURRENDER?', 525, 918, 18, P.crimson);
      ctx.restore();
      K.figure({ x: 660, y: 1010, h: 220, role: 'guard', dir: -1 });
      K.ribbon('22 DECEMBER 1944', 540, 340, eob(seg(lt, 0.1, 0.4)), 72);
      if (lt > su2) K.slip('DEMANDED SURRENDER', 540, 1490, eob(seg(lt, su2, su2 + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + su2, 'pop'); }

  // 7 · General McAuliffe read the ultimatum — and laughed.
  { const st = cut_(6), la = Wd('laughed', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.14, note: 'McAuliffe reads the paper, throws his head back and laughs, his arm raised', draw(lt, d, t) {
      bastogneMap({ ring: 1 });
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 1080, h: 300, role: 'guard', dir: 1, arm: 60 + 15 * Math.sin(t * 3) });
      ctx.restore();
      ctx.save(); ctx.globalAlpha = ms;
      cut(P_rr(620, 900, 90, 60, 6), P.edge, { shadow: 0.5, edge: 3 });
      K.label('SURRENDER?', 665, 938, 18, P.crimson);
      ctx.restore();
      if (lt > la) K.slip('AND LAUGHED', 540, 1490, eob(seg(lt, la, la + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + la, 'pop'); }

  // 8 · His reply was one word: NUTS!
  { const st = cut_(7), nu = Wd('nuts', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.13, note: 'a giant crimson NUTS! ribbon slams over the map', draw(lt, d, t) {
      bastogneMap({ ring: 1 });
      K.ribbon('NUTS!', 540, 340, eob(seg(lt, 0.05, 0.35)), 150);
      const ps = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.globalAlpha = ps;
      cut(P_rr(430, 1080, 220, 80, 8), P.edge, { shadow: 0.6, edge: 4 });
      K.label('NUTS!', 540, 1130, 44, P.crimson);
      ctx.restore();
      if (lt > nu) K.slip('ONE WORD', 540, 1490, eob(seg(lt, nu, nu + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + nu, 'boing', { gain: 0.5 }); }

  // 9 · The Germans did not understand, so an officer translated: go to hell.
  { const st = cut_(8), he = Wd('hell', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.13, note: 'two puzzled German officers with question marks, an American officer explains', draw(lt, d, t) {
      bastogneMap({ ring: 1 });
      K.figure({ x: 400, y: 1010, h: 220, role: 'guard', dir: 1 });
      K.figure({ x: 500, y: 1020, h: 200, role: 'guard', dir: 1 });
      K.label('?', 400, 830, 60, P.crimson);
      K.label('?', 500, 850, 48, P.crimson);
      K.figure({ x: 700, y: 1010, h: 220, role: 'guard', dir: -1, arm: 45 });
      if (lt > he) K.slip('GO TO HELL', 540, 1490, eob(seg(lt, he, he + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + he, 'pop'); }

  // 10 · Then the skies cleared, and supply planes dropped food and ammunition.
  { const st = cut_(9), su3 = Wd('supply', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.12, note: 'transport planes cross the sky, three parachutes drift down to Bastogne', draw(lt, d, t) {
      bastogneMap({ ring: 1 });
      const p = eio(clamp(lt / (d * 0.85)));
      const [tx, ty] = pathPt([[200, 650], [540, 620], [880, 650]], p);
      transport(tx, ty, 0.8, 0.05);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.18);
        if (pp > 0) parachute(380 + i * 160, lerp(700, 1050, eio(pp)), 0.8, eob(seg(lt, 0.1 + i * 0.12, 0.3 + i * 0.12)));
      }
      if (lt > su3) K.slip('SUPPLIES FROM THE SKY', 540, 1490, eob(seg(lt, su3, su3 + 0.3)), 0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + su3, 'pop'); }

  // 11 · On the twenty-sixth, Patton's tanks broke through and lifted the siege.
  { const st = cut_(10), ta = Wd('tanks', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1150], zoom: 0.13, note: 'Patton tanks roll up the south road, the German ring breaks open', draw(lt, d, t) {
      bastogneMap({ ring: 1, gap: eob(seg(lt, 0.4, 0.8)) });
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(PATTON_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.22);
        if (pp > 0) { const [kx, ky] = pathPt(PATTON_ROUTE, pp); tank(kx, ky - 10, 0.8, 1); }
      }
      K.ribbon('26 DECEMBER 1944', 540, 340, eob(seg(lt, 0.1, 0.4)), 72);
      if (lt > ta) K.slip("PATTON'S TANKS", 540, 1490, eob(seg(lt, ta, ta + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ta, 'thud'); }

  // 12 · So remember, Bastogne held — because one word refused to surrender.
  { const st = cut_(11), ho = Wd('held', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the ring is broken at the south, Bastogne stands', draw(lt, d, t) {
      bastogneMap({ ring: 0.9, gap: 1 });
      tank(545, 1150, 0.9, 1);
      K.figure({ x: 480, y: 1050, h: 200, role: 'guard', dir: 1, arm: 55 });
      K.figure({ x: 620, y: 1050, h: 200, role: 'guard', dir: -1, arm: 55 });
      K.seal(880, 400, lt > ho ? eob(seg(lt, ho, ho + 0.3)) * 1.1 : 0, 'B');
      if (lt > ho) K.slip('BASTOGNE HELD', 540, 1490, eob(seg(lt, ho, ho + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + ho, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
