// A WHOLE CITY DANCED UNTIL IT DROPPED — AND NOBODY KNOWS WHY. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map
// of Strasbourg in July 1518: a cobbled street in the old town, the Rhine
// to the east, the cathedral watching over it. One woman starts dancing,
// the city joins her, and five hundred years later nobody knows why.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. Strasbourg old
// town fills the middle; the Rhine runs down the right edge; the cathedral
// stands at (700,900); the cobbled street runs from the west gate to the
// market square at (540,1000).
const TOWN = [[150, 520], [820, 520], [860, 900], [800, 1380], [200, 1380], [140, 900]];
const RIVER = [[880, 470], [1005, 470], [1005, 1430], [900, 1430], [880, 1000]];
const STREET = [[180, 1000], [360, 1000], [540, 1000], [720, 1000], [860, 1000]];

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

// A dancer: a figure with arms raised, swaying side to side, motion arcs.
function dancer(x, y, s = 1, phase = 0, t = 0) {
  const sway = Math.sin(t * 3 + phase) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(s, s);
  K.figure({ x: 0, y: 0, h: 240, role: 'worker', dir: 1, arm: 70 + 20 * Math.sin(t * 3 + phase) });
  // motion arcs around the dancer
  ctx.save(); ctx.strokeStyle = P.gold; ctx.lineWidth = 4; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.arc(0, -120, 90 + 20 * Math.sin(t * 3 + phase), -0.6, 0.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -120, 120, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// A fallen dancer: a figure lying flat on the cobbles.
function fallen(x, y, s = 1, rot = 0.15) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2 + rot); ctx.scale(s, s);
  K.figure({ x: 0, y: 0, h: 220, role: 'worker', dir: 1, arm: 10 });
  ctx.restore();
}

// A wooden stage: platform on legs with a little canopy.
function stage(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-120, -20, 240, 40, 6), P.sepia, { shadow: 0.6, edge: 4 });
  line([[-100, 20], [-100, 60]], P.ink, 6);
  line([[100, 20], [100, 60]], P.ink, 6);
  line([[-110, -20], [-110, -110]], P.ink, 5);
  line([[110, -20], [110, -110]], P.ink, 5);
  cut(P_poly([[-130, -110], [0, -160], [130, -110]]), P.crimson, { shadow: 0.5, edge: 3 });
  ctx.restore();
}

// A loaf of rye bread on a board.
function loaf(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-70, -10, 140, 20, 6), P.sepia, { shadow: 0.5, edge: 3 });
  ell(0, -30, 55, 28, '#8A6A48');
  line([[-30, -48], [-10, -42]], P.parch, 4);
  line([[5, -52], [28, -44]], P.parch, 4);
  ctx.restore();
}

// A stalk of rye with dark ergot grains.
function rye(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -110]], P.forest, 5);
  for (let i = 0; i < 5; i++) {
    const gy = -40 - i * 14;
    cut(P_poly([[-8, gy], [0, gy - 16], [8, gy]]), P.ink, { shadow: 0.3, edge: 2 });
  }
  ctx.restore();
}

// The cathedral: tall spire over a square body.
function cathedral(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-60, -120, 120, 120, 4), P.stone, { shadow: 0.7, edge: 5 });
  cut(P_poly([[-60, -120], [0, -240], [60, -120]]), P.stoneDark, { shadow: 0.5, edge: 3 });
  circle(0, -225, 8, P.gold);
  cut(P_rr(-14, -90, 28, 50, 10), P.ink, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
function strasbourgMap(o = {}) {
  const { cityLabels = true } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(RIVER), P.seaDark, { shadow: 0.5, edge: 4 });
  if (cityLabels) K.label('THE RHINE', 945, 900, 18);
  cut(P_poly(TOWN), P.land, { shadow: 0.7, edge: 5 });
  // the cobbled street across the town
  ctx.save(); ctx.strokeStyle = P.stoneDark; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(STREET[0][0], STREET[0][1]);
  for (let i = 1; i < STREET.length; i++) ctx.lineTo(STREET[i][0], STREET[i][1]);
  ctx.stroke(); ctx.restore();
  cathedral(700, 900, 0.9);
  if (cityLabels) K.label('CATHEDRAL', 700, 950, 16);
  if (cityLabels) K.label('STRASBOURG', 540, 560, 24);
  K.compass(180, 1340, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In July fifteen eighteen, one woman started dancing.
  { const st = Wd('dancing', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Strasbourg, one lone woman dancing on the cobbled street', draw(lt, d, t) {
      strasbourgMap();
      dancer(540, 1030, 1, 0, t);
      K.ribbon('JULY 1518', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > st) K.slip('ONE WOMAN DANCING', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 40);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Frau Troffea danced in the street and could not stop.
  { const st = cut_(1), tr = Wd('troffea', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.15, note: 'close-up of Frau Troffea dancing, her husband reaching out, unable to stop her', draw(lt, d, t) {
      strasbourgMap({ cityLabels: false });
      dancer(480, 1050, 1.3, 0, t);
      K.figure({ x: 700, y: 1080, h: 260, role: 'merchant', dir: -1, arm: 55 });
      if (lt > tr) K.slip('FRAU TROFFEA', 540, 1490, eob(seg(lt, tr, tr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'pop'); }

  // 3 · Within a week, more than thirty people had joined her.
  { const st = cut_(2), th = Wd('thirty', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.13, note: 'three more dancers join her on the street, a crowd gathers at the edges', draw(lt, d, t) {
      strasbourgMap();
      const spots = [[360, 1030], [540, 1030], [720, 1030]];
      for (let i = 0; i < spots.length; i++) {
        const sc = eob(seg(lt, 0.05 + i * 0.12, 0.3 + i * 0.12));
        ctx.save(); ctx.globalAlpha = sc;
        dancer(spots[i][0], spots[i][1], 1, i * 1.3, t);
        ctx.restore();
      }
      K.figure({ x: 250, y: 1150, h: 180, role: 'worker', dir: 1 });
      K.figure({ x: 830, y: 1150, h: 180, role: 'merchant', dir: -1 });
      if (lt > th) K.slip('MORE THAN THIRTY', 540, 1490, eob(seg(lt, th, th + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 4 · By August, hundreds were dancing, day and night, without rest.
  { const st = cut_(3), au = Wd('august', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.11, note: 'the whole street full of dancers, day turning to night over the town', draw(lt, d, t) {
      strasbourgMap();
      const spots = [[280, 1000], [400, 1080], [540, 980], [660, 1080], [780, 1000], [340, 880], [700, 880]];
      for (let i = 0; i < spots.length; i++) dancer(spots[i][0], spots[i][1], 0.85, i * 1.1, t);
      const night = eio(seg(lt, 0.3, 0.8));
      ctx.save(); ctx.globalAlpha = night * 0.25; ctx.fillStyle = P.ink; ctx.fillRect(70, 470, 940, 960); ctx.restore();
      K.ribbon('AUGUST 1518', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > au) K.slip('HUNDREDS DANCING', 540, 1490, eob(seg(lt, au, au + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + au, 'pop'); }

  // 5 · Some danced until they dropped from exhaustion.
  { const st = cut_(4), dr = Wd('dropped', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.13, note: 'dancers still moving while two lie fallen on the cobbles beside them', draw(lt, d, t) {
      strasbourgMap();
      dancer(380, 1020, 1, 0, t);
      dancer(700, 1020, 1, 1.5, t);
      const fall = eio(seg(lt, 0.2, 0.7));
      ctx.save(); ctx.globalAlpha = fall;
      fallen(540, 1150, 1, 0.1);
      fallen(800, 1150, 0.9, -0.2);
      ctx.restore();
      if (lt > dr) K.slip('DANCED UNTIL THEY DROPPED', 540, 1490, eob(seg(lt, dr, dr + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'thud'); }

  // 6 · The city first banned music, then hired musicians.
  { const st = cut_(5), mu = Wd('musicians', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.13, note: 'a crossed-out drum, then musicians with pipes and drums arrive', draw(lt, d, t) {
      strasbourgMap();
      dancer(400, 1030, 0.9, 0, t);
      dancer(680, 1030, 0.9, 1.2, t);
      // a drum with a red cross over it: the ban
      const ban = eob(seg(lt, 0.1, 0.4));
      ctx.save(); ctx.globalAlpha = ban;
      cut(P_circ(540, 850, 46), P.parch, { shadow: 0.5, edge: 4 });
      line([[510, 880], [570, 820]], P.crimson, 8);
      line([[510, 820], [570, 880]], P.crimson, 8);
      ctx.restore();
      // the musicians arrive
      const ms = eob(seg(lt, 0.45, 0.8));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 300, y: 1150, h: 220, role: 'merchant', dir: 1, arm: 45 });
      K.figure({ x: 780, y: 1150, h: 220, role: 'scholar', dir: -1, arm: 45 });
      ctx.restore();
      if (lt > mu) K.slip('THEN HIRED MUSICIANS', 540, 1490, eob(seg(lt, mu, mu + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mu, 'pop'); }

  // 7 · They built stages, hoping dancing would cure dancing.
  { const st = cut_(6), sg = Wd('stages', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.13, note: 'a wooden stage rises on the square, dancers climb onto it', draw(lt, d, t) {
      strasbourgMap();
      const ss = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ss;
      stage(540, 1080, 1);
      ctx.restore();
      dancer(480, 1000, 0.9, 0, t);
      dancer(600, 1000, 0.9, 1.4, t);
      if (lt > sg) K.slip('STAGES TO CURE DANCING', 540, 1490, eob(seg(lt, sg, sg + 0.3)), -0.02, 36);
    } });
    cue(st, 'whoosh'); cue(st + sg, 'pop'); }

  // 8 · It only made things worse. More people joined in.
  { const st = cut_(7), wo = Wd('worse', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.11, note: 'the crowd swells, a crimson arrow sweeps more townsfolk onto the street', draw(lt, d, t) {
      strasbourgMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute([[180, 800], [360, 900], [540, 1000]], p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      const spots = [[280, 1000], [400, 1080], [540, 980], [660, 1080], [780, 1000], [340, 880], [700, 880], [480, 1150], [620, 1150]];
      for (let i = 0; i < spots.length; i++) {
        const sc = eob(seg(lt, 0.05 + i * 0.05, 0.25 + i * 0.05));
        ctx.save(); ctx.globalAlpha = sc;
        dancer(spots[i][0], spots[i][1], 0.8, i * 1.1, t);
        ctx.restore();
      }
      if (lt > wo) K.slip('MORE PEOPLE JOINED', 540, 1490, eob(seg(lt, wo, wo + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + wo, 'pop'); }

  // 9 · The dancing lasted for weeks, into September, without stopping.
  { const st = cut_(8), se = Wd('september', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 950], zoom: 0.12, note: 'timeline July to September stretches across the town, dancers still moving', draw(lt, d, t) {
      strasbourgMap();
      dancer(400, 1150, 0.9, 0, t);
      dancer(680, 1150, 0.9, 1.2, t);
      K.timeline([1518, 1518, 1518, 1518], 140, 700, 800, eio(clamp(lt / (d * 0.85))), 3);
      K.label('JULY', 180, 660, 18);
      K.label('AUGUST', 480, 660, 18);
      K.label('SEPTEMBER', 830, 660, 18);
      if (lt > se) K.slip('WEEKS WITHOUT STOPPING', 540, 1490, eob(seg(lt, se, se + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop'); }

  // 10 · Was it poisoned bread, or fear, or faith?
  { const st = cut_(9), br = Wd('bread', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.13, note: 'a loaf of rye bread on the table, a worried townsman, a question mark over the cathedral', draw(lt, d, t) {
      strasbourgMap({ cityLabels: false });
      loaf(540, 1000, 1.4);
      K.figure({ x: 360, y: 1100, h: 260, role: 'merchant', dir: 1, arm: 60 });
      K.figure({ x: 730, y: 1100, h: 260, role: 'scholar', dir: -1, arm: 60 });
      const qs = eob(seg(lt, 0.2, 0.5));
      ctx.save(); ctx.globalAlpha = qs;
      K.label('?', 700, 700, 90, P.crimson);
      ctx.restore();
      if (lt > br) K.slip('POISONED BREAD?', 540, 1490, eob(seg(lt, br, br + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); }

  // 11 · Some blame ergot fungus. Others blame mass hysteria.
  { const st = cut_(10), er = Wd('ergot', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'rye stalks with dark ergot grains on one side, a worried crowd on the other', draw(lt, d, t) {
      strasbourgMap();
      for (let i = 0; i < 4; i++) rye(300 + i * 70, 1150, 1.1);
      K.label('ERGOT', 410, 1230, 20);
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(700 + i * 90, 1080); ctx.rotate(0.1 * (i - 1));
        K.figure({ x: 0, y: 0, h: 200, role: 'worker', dir: 1, arm: 30 });
        ctx.restore();
      }
      K.label('MASS HYSTERIA', 790, 1230, 20);
      if (lt > er) K.slip('ERGOT OR HYSTERIA?', 540, 1490, eob(seg(lt, er, er + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + er, 'pop'); }

  // 12 · So remember, five hundred years on, we still don't know.
  { const st = cut_(11), kn = Wd('know', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, the street is empty at last, one dancer’s shadow remains', draw(lt, d, t) {
      strasbourgMap();
      ctx.save(); ctx.globalAlpha = 0.5;
      dancer(540, 1030, 1, 0, t);
      ctx.restore();
      K.seal(880, 400, lt > kn ? eob(seg(lt, kn, kn + 0.3)) * 1.1 : 0, 'S');
      if (lt > kn) K.slip("WE STILL DON'T KNOW", 540, 1490, eob(seg(lt, kn, kn + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + kn, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
