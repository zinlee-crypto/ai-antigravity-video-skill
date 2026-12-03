// THE CIA SPENT MILLIONS ON A SPY CAT. IT CAUGHT ZERO SECRETS. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Washington, D.C. in the 1960s: a park near the Soviet embassy on Wisconsin
// Avenue, a surveillance van, and one small cat carrying a microphone, a
// transmitter, and an antenna woven into its tail.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The map rect is (70,470,940,960): x 70-1010, y 470-1430. A park fills the
// middle, Wisconsin Avenue runs down the right side, the Soviet embassy
// stands at the top right, and the surveillance van waits at the bottom.
const PARK = [[200, 600], [820, 600], [820, 1250], [200, 1250]];
const EMBASSY = [760, 500, 170, 110];
const CAT_ROUTE = [[540, 1230], [540, 1050], [600, 900], [700, 780]];
const VAN = [430, 1300];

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

// The cat: a paper tabby, drawn from simple shapes. wire=true draws the gold
// antenna wire along its spine into its tail; mic=true marks the ear microphone.
function cat(x, y, s = 1, dir = 1, o = {}) {
  const { wire = false, mic = false, sit = false, walk = null } = o;
  const bob = walk != null ? Math.sin(walk) * 4 : 0;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * dir, s);
  const fur = '#C8952F', dark = '#8A6A48';
  if (sit) {
    ell(0, -40, 55, 75, fur);
    circle(0, -130, 42, fur);
    cut(P_poly([[-38, -160], [-28, -200], [-8, -165]]), fur, { shadow: 0.4, edge: 3 });
    cut(P_poly([[38, -160], [28, -200], [8, -165]]), fur, { shadow: 0.4, edge: 3 });
    circle(-14, -138, 5, P.ink); circle(14, -138, 5, P.ink);
    // tail curled around the paws
    ctx.save(); ctx.strokeStyle = dark; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(45, -10, 45, -0.6, 1.8); ctx.stroke(); ctx.restore();
  } else {
    ell(0, -40, 95, 42, fur);
    circle(88, -70, 40, fur);
    cut(P_poly([[62, -100], [72, -138], [92, -104]]), fur, { shadow: 0.4, edge: 3 });
    cut(P_poly([[102, -104], [122, -136], [128, -98]]), fur, { shadow: 0.4, edge: 3 });
    circle(100, -78, 5, P.ink);
    line([[72, 0], [72, 22]], P.ink, 8); line([[-72, 0], [-72, 22]], P.ink, 8);
    line([[40, 0], [40, 22]], P.ink, 8); line([[-40, 0], [-40, 22]], P.ink, 8);
    // tail up, curved
    ctx.save(); ctx.strokeStyle = dark; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-90, -50); ctx.quadraticCurveTo(-150, -70, -140, -140); ctx.stroke(); ctx.restore();
  }
  if (wire) {
    ctx.save(); ctx.strokeStyle = P.gold; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-80, -70); ctx.quadraticCurveTo(0, -95, sit ? 40 : -140, sit ? -60 : -130); ctx.stroke(); ctx.restore();
  }
  if (mic) { circle(88, -70, 10, P.crimson); circle(88, -70, 4, P.gold); }
  ctx.restore();
}

function embassy(x, y, w, h) {
  cut(P_rr(x, y, w, h, 6), P.stone, { shadow: 0.7, edge: 4 });
  cut(P_poly([[x - 10, y], [x + w / 2, y - 50], [x + w + 10, y]]), P.crimson, { shadow: 0.5, edge: 3 });
  for (let i = 0; i < 3; i++) {
    cut(P_rr(x + 20 + i * 55, y + 30, 28, 40, 4), P.ink, { shadow: 0.3, edge: 2 });
  }
  line([[x + w / 2, y - 50], [x + w / 2, y - 95]], P.ink, 5);
  cut(P_poly([[x + w / 2, y - 95], [x + w / 2 + 45, y - 84], [x + w / 2, y - 73]]), P.crimson, { shadow: 0.3, edge: 2 });
}

function van(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-110, -70, 220, 110, 10), P.royal, { shadow: 0.7, edge: 4 });
  cut(P_rr(50, -50, 45, 35, 4), P.edge, { shadow: 0.3, edge: 2 });
  circle(-60, 44, 18, P.ink); circle(60, 44, 18, P.ink);
  // antenna on the roof
  line([[0, -70], [0, -120]], P.ink, 5);
  circle(0, -120, 8, P.crimson);
  ctx.restore();
}

function taxi(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-120, -50, 240, 90, 12), '#EFC66A', { shadow: 0.7, edge: 4 });
  cut(P_rr(-60, -95, 120, 50, 8), '#EFC66A', { shadow: 0.5, edge: 3 });
  cut(P_rr(-55, -88, 50, 36, 4), P.edge, { shadow: 0.3, edge: 2 });
  cut(P_rr(5, -88, 50, 36, 4), P.edge, { shadow: 0.3, edge: 2 });
  circle(-70, 44, 18, P.ink); circle(70, 44, 18, P.ink);
  ctx.restore();
}

function coin(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 34), P.gold, { shadow: 0.5, edge: 3 });
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.stroke(); ctx.restore();
  K.label('$', 0, 2, 34);
  ctx.restore();
}

function bird(x, y, s = 1, flap = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 30, 18, P.royal);
  circle(28, -8, 12, P.royal);
  const w = Math.sin(flap) * 0.5;
  ctx.save(); ctx.translate(-5, -8); ctx.rotate(-0.5 - w);
  cut(P_poly([[0, 0], [-45, -25], [-10, 5]]), P.royal, { shadow: 0.3, edge: 2 });
  ctx.restore();
  ctx.restore();
}

// The base map. Drawn once per shot; shots add the cat, the van and slips.
function dcMap(o = {}) {
  const { park = true, labels = true } = o;
  K.parchment(9);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  // streets
  ctx.save(); ctx.strokeStyle = 'rgba(62,44,30,0.25)'; ctx.lineWidth = 3;
  for (let x = 130; x <= 970; x += 120) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x, 1430); ctx.stroke(); }
  for (let y = 530; y <= 1370; y += 120) { ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(1010, y); ctx.stroke(); }
  ctx.restore();
  if (park) {
    cut(P_poly(PARK), P.forest, { shadow: 0.7, edge: 5 });
    // park paths
    line([[200, 900], [820, 900]], P.parchDark, 8);
    line([[510, 600], [510, 1250]], P.parchDark, 8);
    // a bench where the targets sit
    cut(P_rr(640, 840, 120, 22, 6), P.sepia, { shadow: 0.5, edge: 3 });
    line([[660, 862], [660, 900]], P.ink, 6); line([[740, 862], [740, 900]], P.ink, 6);
  }
  embassy(EMBASSY[0], EMBASSY[1], EMBASSY[2], EMBASSY[3]);
  if (labels) {
    K.label('WASHINGTON, D.C.', 540, 520, 24);
    K.label('SOVIET EMBASSY', 845, 650, 20);
    K.label('THE PARK', 350, 700, 22);
    K.label('WISCONSIN AVE', 960, 1050, 18);
  }
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · In the nineteen sixties, the CIA had a wild idea.
  { const st = Wd('wild', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of Washington, a cat silhouette sits in the park, a gold seal', draw(lt, d, t) {
      dcMap();
      ctx.save(); ctx.globalAlpha = 0.9;
      cat(540, 1000, 2.2, 1, { sit: true });
      ctx.restore();
      K.ribbon('1960s', 540, 340, eob(seg(lt, 0.1, 0.4)));
      if (lt > st) K.slip('A WILD IDEA', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Turn a house cat into a living listening device.
  { const st = cut_(1), ca = Wd('cat', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 950], zoom: 0.13, note: 'the cat walks the park path toward the embassy, a listening ear glows gold', draw(lt, d, t) {
      dcMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const [cx, cy] = pathPt(CAT_ROUTE, p);
      cat(cx, cy, 1.1, 1, { walk: t * 8 });
      ctx.save(); ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 3);
      circle(cx + 95, cy - 70, 55, P.gold);
      ctx.restore();
      if (lt > ca) K.slip('A LIVING DEVICE', 540, 1490, eob(seg(lt, ca, ca + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ca, 'pop'); }

  // 3 · They hid a microphone inside the cat's ear.
  { const st = cut_(2), mi = Wd('microphone', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.16, note: 'close-up of the cat head, a crimson microphone dot in the ear, a surgeon figure', draw(lt, d, t) {
      dcMap({ park: false, labels: false });
      // operating table
      cut(P_rr(300, 1050, 480, 40, 8), P.stone, { shadow: 0.6, edge: 3 });
      line([[340, 1090], [340, 1250]], P.ink, 8); line([[740, 1090], [740, 1250]], P.ink, 8);
      cat(540, 1010, 1.6, 1, { mic: true });
      K.figure({ x: 880, y: 1150, h: 300, role: 'scholar', dir: -1, arm: 40 });
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.save(); ctx.globalAlpha = 0.4 + 0.4 * pulse;
      circle(540 + 88 * 1.6, 1010 - 70 * 1.6, 40, P.crimson);
      ctx.restore();
      if (lt > mi) K.slip('A MICROPHONE', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 4 · A transmitter at the base of its skull.
  { const st = cut_(3), tr = Wd('transmitter', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.16, note: 'the cat in profile, a gold wire runs from its skull down its spine', draw(lt, d, t) {
      dcMap({ park: false, labels: false });
      cat(540, 1000, 1.8, 1, { wire: true, mic: true });
      // the transmitter: a small gold box at the base of the skull
      const ts = eob(seg(lt, 0.2, 0.5));
      ctx.save(); ctx.globalAlpha = ts;
      cut(P_rr(610, 870, 60, 36, 6), P.gold, { shadow: 0.6, edge: 3 });
      ctx.restore();
      // radio waves from the transmitter
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.globalAlpha = 0.6 - i * 0.18; ctx.strokeStyle = P.crimson; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(640, 888, 40 + i * 30 + ((t * 30) % 30), -0.9, 0.9); ctx.stroke(); ctx.restore();
      }
      if (lt > tr) K.slip('A TRANSMITTER', 540, 1490, eob(seg(lt, tr, tr + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'pop'); }

  // 5 · An antenna woven through its fur, into its tail.
  { const st = cut_(4), an = Wd('antenna', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 950], zoom: 0.16, note: 'the cat tail glows gold, the antenna wire runs the whole spine to the tail tip', draw(lt, d, t) {
      dcMap({ park: false, labels: false });
      cat(540, 1000, 1.8, 1, { wire: true, mic: true });
      const glow = 0.5 + 0.3 * Math.sin(t * 3);
      ctx.save(); ctx.globalAlpha = glow; ctx.strokeStyle = P.gold; ctx.lineWidth = 20; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(540 - 90 * 1.8, 1000 - 50 * 1.8); ctx.quadraticCurveTo(540 - 150 * 1.8, 1000 - 70 * 1.8, 540 - 140 * 1.8, 1000 - 140 * 1.8); ctx.stroke(); ctx.restore();
      if (lt > an) K.slip('AN ANTENNA', 540, 1490, eob(seg(lt, an, an + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + an, 'pop'); }

  // 6 · The price, some say, was twenty million dollars.
  { const st = cut_(5), tw = Wd('twenty', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.13, note: 'gold coins pile up around the cat, a ribbon reads TWENTY MILLION', draw(lt, d, t) {
      dcMap();
      cat(540, 1050, 1.2, 1, { sit: true, wire: true });
      for (let i = 0; i < 5; i++) {
        const drop = eob(seg(lt, 0.15 + i * 0.12, 0.35 + i * 0.12));
        ctx.save(); ctx.globalAlpha = drop;
        coin(330 + i * 105, 1180 - (i % 2) * 40, 0.9);
        ctx.restore();
      }
      K.ribbon('TWENTY MILLION', 540, 340, eob(seg(lt, 0.1, 0.4)), 72);
      if (lt > tw) K.slip('SOME SAY', 540, 1490, eob(seg(lt, tw, tw + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'pop'); }

  // 7 · The cat was trained to walk toward Soviet targets.
  { const st = cut_(6), wa = Wd('walk', 6) - st;
    add({ id: 'S07', at: st, cam: [600, 900], zoom: 0.14, note: 'the cat walks the park path toward two figures on the bench by the embassy', draw(lt, d, t) {
      dcMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(CAT_ROUTE, p);
      if (p > 0.05) headAt(head, P.crimson, 1);
      const [cx, cy] = pathPt(CAT_ROUTE, p);
      cat(cx, cy, 1.1, 1, { walk: t * 8, wire: true });
      K.figure({ x: 680, y: 900, h: 220, role: 'scholar', dir: -1 });
      K.figure({ x: 760, y: 900, h: 220, role: 'merchant', dir: -1 });
      van(VAN[0], VAN[1], 0.7);
      if (lt > wa) K.slip('TOWARD SOVIET TARGETS', 540, 1490, eob(seg(lt, wa, wa + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + wa, 'pop'); }

  // 8 · But cats do what cats want, not what spies want.
  { const st = cut_(7), ca = Wd('cats', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.14, note: 'the cat veers off the path chasing a bird, the crimson route bends away', draw(lt, d, t) {
      dcMap();
      const p = eio(clamp(lt / (d * 0.8)));
      const veer = [[540, 1230], [500, 1050], [380, 950], [300, 850]];
      K.dashedRoute(veer, p);
      const [cx, cy] = pathPt(veer, p);
      cat(cx, cy, 1.1, -1, { walk: t * 10 });
      bird(280 + Math.sin(t * 2) * 20, 780 + Math.cos(t * 3) * 12, 1, t * 8);
      if (lt > ca) K.slip('CATS DO WHAT CATS WANT', 540, 1490, eob(seg(lt, ca, ca + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.2, gain: 0.7 }); cue(st + ca, 'pop'); }

  // 9 · The first field test ended when a taxi reportedly hit the cat.
  { const st = cut_(8), ta = Wd('taxi', 8) - st;
    add({ id: 'S09', at: st, cam: [700, 1000], zoom: 0.14, note: 'a yellow taxi speeds along Wisconsin Avenue as the cat steps toward the road', draw(lt, d, t) {
      dcMap();
      const tx = lerp(1010, 620, eio(seg(lt, 0.1, 0.7)));
      taxi(tx, 1080, 0.9);
      // motion lines behind the taxi
      for (let i = 0; i < 3; i++) {
        line([[tx + 130 + i * 30, 1060 + i * 18], [tx + 190 + i * 30, 1060 + i * 18]], P.ink, 5);
      }
      cat(560, 1150, 1.0, 1, { walk: t * 6 });
      if (lt > ta) K.slip('A TAXI', 540, 1490, eob(seg(lt, ta, ta + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ta, 'thud'); }

  // 10 · Some say the cat survived, and lived a long life.
  { const st = cut_(9), su = Wd('survived', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.14, note: 'the cat sits happily in the sun in the park, no wires, a butterfly above', draw(lt, d, t) {
      dcMap();
      ctx.save(); ctx.globalAlpha = 0.9;
      cut(P_circ(880, 600, 70), '#EFC66A', { shadow: 0.4, edge: 5 });
      ctx.restore();
      cat(540, 1000, 1.5, 1, { sit: true });
      bird(640 + Math.sin(t * 2) * 30, 820 + Math.cos(t * 2.5) * 15, 0.8, t * 8);
      if (lt > su) K.slip('THE CAT SURVIVED', 540, 1490, eob(seg(lt, su, su + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + su, 'pop'); }

  // 11 · In nineteen sixty-seven, the CIA gave up.
  { const st = cut_(10), ga = Wd('gave', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.13, note: 'a red X stamps over the cat file, gold ribbon 1967', draw(lt, d, t) {
      dcMap({ labels: false });
      K.ribbon('1967', 540, 340, eob(seg(lt, 0.1, 0.4)));
      // the project file, stamped shut
      cut(P_rr(380, 800, 320, 420, 6), P.edge, { shadow: 0.7, edge: 4 });
      K.label('ACOUSTIC KITTY', 540, 860, 26);
      cat(540, 1050, 1.1, 1, { sit: true });
      const xs = eob(seg(lt, 0.3, 0.6));
      ctx.save(); ctx.globalAlpha = xs; ctx.strokeStyle = P.crimson; ctx.lineWidth = 18; ctx.lineCap = 'round';
      line([[420, 840], [660, 1180]], P.crimson, 18);
      line([[660, 840], [420, 1180]], P.crimson, 18);
      ctx.restore();
      if (lt > ga) K.slip('THE CIA GAVE UP', 540, 1490, eob(seg(lt, ga, ga + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ga, 'thud'); }

  // 12 · Millions of dollars, one cat, and zero secrets.
  { const st = cut_(11), ze = Wd('zero', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the cat walks away past scattered coins, a gold seal', draw(lt, d, t) {
      dcMap();
      const p = eio(clamp(lt / (d * 0.8)));
      const [cx, cy] = pathPt([[300, 1150], [540, 1150], [800, 1150]], p);
      cat(cx, cy, 1.1, 1, { walk: t * 8 });
      coin(380, 1250, 0.8); coin(700, 1250, 0.8);
      K.seal(880, 400, lt > ze ? eob(seg(lt, ze, ze + 0.3)) * 1.1 : 0, 'K');
      if (lt > ze) K.slip('ZERO SECRETS', 540, 1490, eob(seg(lt, ze, ze + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + ze, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
