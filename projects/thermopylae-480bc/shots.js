// SEVEN THOUSAND GREEKS HELD A NARROW PASS FOR THREE DAYS. THEN ONE MAN BETRAYED THEM. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Thermopylae in 480 BC: the Kallidromos mountains on the west, the Gulf of
// Malia on the east, and between them the narrow pass — the only road south.
// Xerxes marches down from the north, the Greeks hold the pass for three
// days, Ephialtes shows the Persians the hidden Anopaea path around the
// mountains, and Leonidas makes his last stand on a hill.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The mountains fill
// the west, the sea the east, and the pass is the land corridor between them,
// x 420-640, running north to south. The Persian route comes down the pass
// from the north; the Anopaea path loops west over the mountains and comes
// back down behind the Greek line; the last-stand hill sits at the south.
const MOUNTAINS = [[70, 470], [420, 470], [400, 700], [440, 900], [400, 1100], [430, 1430], [70, 1430]];
const PASS = [[420, 470], [640, 470], [640, 1430], [420, 1430]];
const PERSIAN_ROUTE = [[540, 480], [540, 650], [540, 800]];
const ANOPAEA = [[560, 650], [420, 600], [300, 660], [260, 900], [300, 1150], [420, 1200], [540, 1180]];
const RETREAT_ROUTE = [[540, 1050], [540, 1250], [540, 1420]];
const HILL = [[440, 1200], [640, 1200], [610, 1330], [470, 1330]];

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

// A round bronze shield with a boss, held by the phalanx.
function shield(x, y, s = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 42), P.gold, { shadow: 0.5, edge: 4 });
  circle(0, 0, 12, P.crimson);
  ctx.restore();
}

// A spear: long shaft with a bronze head, planted at an angle.
function spear(x, y, s = 1, rot = -0.15) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[0, 0], [0, -150]], P.ink, 6);
  cut(P_poly([[0, -175], [14, -140], [-14, -140]]), P.gold, { shadow: 0.4, edge: 2 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add figures, routes and slips.
// night=true darkens the map for the flanking march.
function thermopylaeMap(o = {}) {
  const { night = false, hill = false } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(PASS), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(MOUNTAINS), P.forest, { shadow: 0.7, edge: 5 });
  K.label('MT KALLIDROMOS', 240, 560, 20);
  K.label('GULF OF MALIA', 830, 700, 20);
  K.label('THERMOPYLAE', 530, 1010, 22);
  K.label('THE HOT GATES', 530, 1040, 16);
  K.label('TO ATHENS', 530, 1400, 16);
  if (hill) {
    cut(P_poly(HILL), P.stone, { shadow: 0.7, edge: 5 });
    K.label('THE HILL', 540, 1270, 18);
  }
  K.compass(900, 1330, 0.5);
  if (night) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = P.royal; ctx.fillRect(70, 470, 940, 960); ctx.restore(); }
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · What if one narrow mountain pass could stop an empire?
  { const st = Wd('pass', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Thermopylae, the narrow pass glows gold between mountain and sea', draw(lt, d, t) {
      thermopylaeMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      cut(P_poly([[500, 480], [580, 480], [580, 1420], [500, 1420]]), P.gold, { shadow: 0, edge: 0 });
      ctx.restore();
      if (lt > st) K.slip('ONE NARROW PASS', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · In four eighty BC, the Persian king Xerxes marched on Greece.
  { const st = cut_(1), xe = Wd('xerxes', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.13, note: 'Xerxes in a crimson turban stands at the north end of the pass, 480 BC ribbon', draw(lt, d, t) {
      thermopylaeMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 700, h: 300, role: 'king', dir: 1 });
      // crimson turban over the crown (head centre ~y 447, crown top ~y 381)
      cut(P_circ(540, 428, 48), P.crimson, { shadow: 0.5, edge: 4 });
      circle(540, 410, 8, P.gold);
      ctx.restore();
      K.ribbon('480 BC', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > xe) K.slip('XERXES MARCHED', 540, 1490, eob(seg(lt, xe, xe + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + xe, 'pop'); }

  // 3 · Seven thousand Greeks blocked the narrow pass at Thermopylae.
  { const st = cut_(2), th = Wd('thousand', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'a line of Greek hoplites with shields fills the pass, shoulder to shoulder', draw(lt, d, t) {
      thermopylaeMap();
      for (let i = 0; i < 5; i++) {
        const fx = 440 + i * 50;
        const sc = eob(seg(lt, 0.05 + i * 0.08, 0.3 + i * 0.08));
        ctx.save(); ctx.globalAlpha = sc;
        K.figure({ x: fx, y: 980, h: 190, role: 'guard', dir: 1 });
        ctx.restore();
        shield(fx, 930, sc * 0.8);
      }
      if (lt > th) K.slip('SEVEN THOUSAND', 540, 1490, eob(seg(lt, th, th + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  // 4 · Three hundred Spartans stood among them, led by Leonidas.
  { const st = cut_(3), le = Wd('leonidas', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.14, note: 'Leonidas in a crimson cloak stands tall in front of his three hundred Spartans', draw(lt, d, t) {
      thermopylaeMap();
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 540, y: 990, h: 300, role: 'king', dir: 1 });
      // crimson cloak behind the king
      cut(P_poly([[505, 800], [575, 800], [600, 990], [480, 990]]), P.crimson, { shadow: 0.5, edge: 3 });
      ctx.restore();
      for (const fx of [440, 640]) {
        K.figure({ x: fx, y: 1000, h: 210, role: 'guard', dir: 1 });
        shield(fx, 950, 0.8);
      }
      if (lt > le) K.slip('LEONIDAS OF SPARTA', 540, 1490, eob(seg(lt, le, le + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + le, 'pop'); }

  // 5 · For three days, they held the only road through the mountains.
  { const st = cut_(4), da = Wd('days', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.12, note: 'three gold suns rise over the pass, one for each day the Greeks held', draw(lt, d, t) {
      thermopylaeMap();
      for (let i = 0; i < 3; i++) {
        const sc = eob(seg(lt, 0.05 + i * 0.22, 0.3 + i * 0.22));
        const sx = 420 + i * 120;
        ctx.save(); ctx.globalAlpha = sc;
        cut(P_circ(sx, 620, 34), P.gold, { shadow: 0.5, edge: 4 });
        ctx.restore();
        ctx.save(); ctx.globalAlpha = sc; K.label('DAY ' + (i + 1), sx, 690, 18); ctx.restore();
      }
      K.figure({ x: 480, y: 1000, h: 200, role: 'guard', dir: 1 });
      K.figure({ x: 600, y: 1000, h: 200, role: 'guard', dir: -1 });
      shield(480, 950, 0.8); shield(600, 950, 0.8);
      if (lt > da) K.slip('THREE DAYS', 540, 1490, eob(seg(lt, da, da + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop'); }

  // 6 · Wave after wave broke against their shields and spears.
  { const st = cut_(5), wa = Wd('wave', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 850], zoom: 0.12, note: 'crimson arrows rush down the pass and break against the Greek shield wall', draw(lt, d, t) {
      thermopylaeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(PERSIAN_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      for (let i = 0; i < 2; i++) {
        const pp = clamp(p - i * 0.2);
        if (pp > 0) { const [sx, sy] = pathPt(PERSIAN_ROUTE, pp); K.figure({ x: sx - 60, y: sy + 30, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      for (const fx of [470, 540, 610]) {
        K.figure({ x: fx, y: 1000, h: 200, role: 'guard', dir: 1 });
        shield(fx, 950, 0.85);
        spear(fx + 30, 1010, 0.9);
      }
      if (lt > wa) K.slip('WAVE AFTER WAVE', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + wa, 'pop'); }

  // 7 · Then a Greek named Ephialtes showed the Persians a hidden mountain path.
  { const st = cut_(6), ep = Wd('ephialtes', 6) - st;
    add({ id: 'S07', at: st, cam: [400, 800], zoom: 0.13, note: 'Ephialtes points to the hidden Anopaea path winding over the mountains', draw(lt, d, t) {
      thermopylaeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(ANOPAEA, p * 0.45);
      if (p > 0.05) headAt(head, P.gold, 1);
      K.figure({ x: 470, y: 780, h: 260, role: 'scholar', dir: 1, arm: 60 });
      K.figure({ x: 620, y: 800, h: 240, role: 'king', dir: -1 });
      if (lt > ep) K.slip('EPHIALTES', 540, 1490, eob(seg(lt, ep, ep + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + ep, 'pop'); }

  // 8 · In the night, the Persians marched around them.
  { const st = cut_(7), ni = Wd('night', 7) - st;
    add({ id: 'S08', at: st, cam: [400, 900], zoom: 0.12, note: 'under a pale moon, the Persian column winds over the mountain path behind the Greeks', draw(lt, d, t) {
      thermopylaeMap({ night: true });
      cut(P_circ(880, 560, 40), P.edge, { shadow: 0.5, edge: 4 });
      const p = eio(clamp(lt / (d * 0.9)));
      const head = K.dashedRoute(ANOPAEA, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(ANOPAEA, pp); K.figure({ x: sx, y: sy + 30, h: 160, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      if (lt > ni) K.slip('IN THE NIGHT', 540, 1490, eob(seg(lt, ni, ni + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ni, 'pop'); }

  // 9 · Leonidas sent most of his army home to fight another day.
  { const st = cut_(8), le = Wd('leonidas', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1100], zoom: 0.12, note: 'Greek soldiers march away south down the pass while Leonidas stays behind', draw(lt, d, t) {
      thermopylaeMap();
      const p = eio(clamp(lt / (d * 0.85)));
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.12);
        if (pp > 0) { const [sx, sy] = pathPt(RETREAT_ROUTE, pp); K.figure({ x: sx - 40, y: sy, h: 170, role: 'guard', dir: 1, walk: t * 8 }); }
      }
      K.figure({ x: 540, y: 1000, h: 280, role: 'king', dir: 1, arm: 45 });
      if (lt > le) K.slip('SENT THEM HOME', 540, 1490, eob(seg(lt, le, le + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + le, 'pop'); }

  // 10 · He stayed with his Spartans and eleven hundred allies.
  { const st = cut_(9), st2 = Wd('stayed', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1150], zoom: 0.13, note: 'Leonidas and a small band stand on the hill as crimson arrows close in from both sides', draw(lt, d, t) {
      thermopylaeMap({ hill: true });
      K.figure({ x: 540, y: 1300, h: 280, role: 'king', dir: 1 });
      for (const fx of [450, 630]) {
        K.figure({ x: fx, y: 1310, h: 200, role: 'guard', dir: 1 });
        shield(fx, 1260, 0.8);
      }
      const p = eio(clamp(lt / (d * 0.8)));
      const h1 = K.dashedRoute([[540, 480], [540, 900], [540, 1150]], p);
      if (p > 0.05) headAt(h1, P.crimson, 1);
      const h2 = K.dashedRoute(ANOPAEA, p);
      if (p > 0.05) headAt(h2, P.crimson, 0.9);
      if (lt > st2) K.slip('ELEVEN HUNDRED', 540, 1490, eob(seg(lt, st2, st2 + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.4, gain: 0.6 }); cue(st + st2, 'pop'); }

  // 11 · Surrounded, they fought to the last man on a hill.
  { const st = cut_(10), su = Wd('surrounded', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1250], zoom: 0.14, note: 'on the hill, the last Greeks fall one by one, their spears and shields dropping', draw(lt, d, t) {
      thermopylaeMap({ hill: true });
      const fall = eio(seg(lt, 0.2, 0.8));
      for (let i = 0; i < 3; i++) {
        const fx = 450 + i * 90;
        ctx.save(); ctx.translate(fx, 1300); ctx.rotate(fall * (i % 2 ? 0.8 : -0.8));
        K.figure({ x: 0, y: 0, h: 200, role: 'guard', dir: 1, arm: 70 });
        ctx.restore();
      }
      spear(620, 1290, 0.9, 0.5 + fall * 0.6);
      shield(470, 1340, 0.8);
      if (lt > su) K.slip('TO THE LAST MAN', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + su, 'thud'); }

  // 12 · So remember, courage can outlive defeat.
  { const st = cut_(11), co = Wd('courage', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 950], zoom: 0.08, note: 'map pulls back, a gold seal over the pass, the narrow corridor glowing again', draw(lt, d, t) {
      thermopylaeMap();
      ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2);
      cut(P_poly([[500, 480], [580, 480], [580, 1420], [500, 1420]]), P.gold, { shadow: 0, edge: 0 });
      ctx.restore();
      K.seal(880, 400, lt > co ? eob(seg(lt, co, co + 0.3)) * 1.1 : 0, 'T');
      if (lt > co) K.slip('COURAGE OUTLIVES DEFEAT', 540, 1490, eob(seg(lt, co, co + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + co, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
