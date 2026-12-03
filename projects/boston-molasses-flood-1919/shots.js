// BOSTON DROWNED IN SYRUP. A 25-FOOT WAVE KILLED 21 PEOPLE. (Paper Atlas)
// 12 shots, one per script line. Everything is cut paper on a parchment map of
// Boston's North End in 1919: the harbour water on the right, the land on the
// left, Commercial Street running down from the giant molasses tank. The tank
// bursts at midday, a brown wave sweeps the streets, buildings crumble, and
// the court blames the company that built the tank too thin.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const { P, cut, P_rr, P_poly, P_circ } = K;

// ── geography (one shared map, so every shot lines up) ──
// The sea rect is (70,470,940,960): x 70-1010, y 470-1430. The North End land
// fills the left, Boston Harbour the right. The tank stands at (430, 650);
// Commercial Street runs down from it to the bottom of the map.
const LAND = [[70, 470], [760, 470], [760, 820], [620, 950], [600, 1430], [70, 1430]];
const TANK = [430, 650];
const STREET = [[430, 740], [430, 1000], [470, 1200], [470, 1430]];
const MOL = '#7A4A21';
const MOL_DARK = '#5E3517';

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

// The giant molasses tank: a steel cylinder with rivets. burst 0..1 splits
// the top open and leans the walls apart.
function tank(x, y, s = 1, burst = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-95, -70, 190, 150, 8), P.stone, { shadow: 0.7, edge: 5 });
  ctx.save(); ctx.globalAlpha = 0.9; ell(0, -70, 95, 26, P.stoneDark); ctx.restore();
  for (let i = 0; i < 4; i++) line([[-95, -30 + i * 35], [95, -30 + i * 35]], P.ink, 2);
  for (let i = 0; i < 7; i++) circle(-75 + i * 25, -70, 4, P.ink);
  if (burst > 0) {
    ctx.save(); ctx.translate(0, -70); ctx.rotate(-burst * 0.5);
    cut(P_rr(-95, -28, 95, 26, 6), P.stoneDark, { shadow: 0.5, edge: 3 });
    ctx.restore();
    ctx.save(); ctx.translate(0, -70); ctx.rotate(burst * 0.5);
    cut(P_rr(0, -28, 95, 26, 6), P.stoneDark, { shadow: 0.5, edge: 3 });
    ctx.restore();
  }
  ctx.restore();
}

// A blob of brown molasses, r its radius; wobble makes the edge drip.
function waveBlob(x, y, r, wobble = 0) {
  ctx.save(); ctx.translate(x, y);
  cut(P_circ(0, 0, r), MOL, { shadow: 0.6, edge: 4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + wobble;
    circle(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.28, MOL);
  }
  ctx.save(); ctx.globalAlpha = 0.5; circle(-r * 0.3, -r * 0.3, r * 0.35, MOL_DARK); ctx.restore();
  ctx.restore();
}

// A small paper building. tilt 0..1 leans it over and drops it.
function building(x, y, w, h, tilt = 0, colour = P.land) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.5);
  cut(P_rr(-w / 2, -h, w, h, 4), colour, { shadow: 0.6, edge: 4 });
  cut(P_poly([[-w / 2, -h], [0, -h - 22], [w / 2, -h]]), P.sepia, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// The firehouse, in crimson, with a little tower. tilt leans it off its base.
function firehouse(x, y, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.55);
  cut(P_rr(-55, -110, 110, 110, 5), P.crimson, { shadow: 0.7, edge: 5 });
  cut(P_rr(-18, -160, 36, 55, 4), P.crimson, { shadow: 0.5, edge: 3 });
  cut(P_rr(-30, -40, 60, 40, 4), P.parch, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

// The base map. Drawn once per shot; shots add the tank, the wave and slips.
function bostonMap(o = {}) {
  const { streets = true, wave = 0 } = o;
  K.parchment(4);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = P.sea; ctx.fillRect(70, 470, 940, 960); ctx.restore();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(70, 470, 940, 960);
  cut(P_poly(LAND), P.land, { shadow: 0.7, edge: 5 });
  K.label('NORTH END', 350, 540, 22);
  K.label('BOSTON HARBOUR', 860, 1300, 20);
  if (streets) {
    line([[300, 470], [300, 1430]], P.ink, 3);
    line([[70, 900], [640, 900]], P.ink, 3);
    line([[70, 1150], [610, 1150]], P.ink, 3);
    K.label('COMMERCIAL ST', 500, 1010, 16);
  }
  if (wave > 0) waveBlob(TANK[0], TANK[1] + 60, 60 + wave * 260, 0.2);
  K.compass(900, 1330, 0.5);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });

  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · A giant Boston tank held syrup for wartime alcohol.
  { const st = Wd('giant', 0);
    add({ id: 'S01', at: 0, cam: [540, 950], zoom: 0.1, note: 'parchment map of the North End, the giant tank stands by the harbour, 1919 ribbon', draw(lt, d, t) {
      bostonMap();
      tank(TANK[0], TANK[1], 1);
      K.label('MOLASSES', TANK[0], TANK[1] + 10, 20);
      K.ribbon('1919', 540, 340, eob(seg(lt, 0.15, 0.45)));
      if (lt > st) K.slip('A GIANT TANK', 540, 1490, eob(seg(lt, st, st + 0.3)), -0.02, 44);
    } });
    cue(0.1, 'whoosh'); cue(0.15, 'pop', { gain: 0.6 }); }

  // 2 · Fifty feet tall, with two point three million gallons of molasses.
  { const st = cut_(1), mi = Wd('million', 1) - st;
    add({ id: 'S02', at: st, cam: [430, 680], zoom: 0.16, note: 'close-up of the tank, a height arrow marks fifty feet, syrup drips from a seam', draw(lt, d, t) {
      bostonMap();
      tank(TANK[0], TANK[1], 1.15);
      // the fifty-foot height arrow
      line([[560, 565], [560, 745]], P.ink, 4);
      line([[545, 580], [560, 565], [575, 580]], P.ink, 4);
      line([[545, 730], [560, 745], [575, 730]], P.ink, 4);
      K.label('50 FEET', 640, 655, 20);
      // a slow drip from a leaking seam
      const dy = (t * 60) % 90;
      ctx.save(); ctx.globalAlpha = 0.9; circle(520, 700 + dy, 7, MOL); ctx.restore();
      if (lt > mi) K.slip('2.3 MILLION GALLONS', 540, 1490, eob(seg(lt, mi, mi + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop'); }

  // 3 · January fifteenth, nineteen nineteen, a warm day after a freezing week.
  { const st = cut_(2), wa = Wd('warm', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 950], zoom: 0.12, note: 'a gold sun rises over the map, a thermometer climbs, 15 JANUARY 1919 ribbon', draw(lt, d, t) {
      bostonMap();
      tank(TANK[0], TANK[1], 1);
      // the warm sun
      const sx = 850, sy = 620;
      ctx.save(); ctx.globalAlpha = 0.9; circle(sx, sy, 55, P.gold); ctx.restore();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        line([[sx + Math.cos(a) * 70, sy + Math.sin(a) * 70], [sx + Math.cos(a) * 95, sy + Math.sin(a) * 95]], P.gold, 5);
      }
      // the thermometer climbs from freezing to warm
      const th = eio(seg(lt, 0.2, 0.8));
      cut(P_rr(180, 700, 26, 160, 12), P.parch, { shadow: 0.5, edge: 3 });
      ctx.save(); ctx.globalAlpha = 0.9; cut(P_rr(185, 850 - th * 130, 16, 10 + th * 130, 6), P.crimson, { shadow: 0.3, edge: 2 }); ctx.restore();
      circle(193, 865, 20, P.crimson);
      K.ribbon('15 JANUARY 1919', 540, 340, eob(seg(lt, 0.15, 0.45)), 80);
      if (lt > wa) K.slip('A WARM DAY', 540, 1490, eob(seg(lt, wa, wa + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop'); }

  // 4 · At half past twelve, the tank burst. Syrup rushed out like a wave.
  { const st = cut_(3), ta = Wd('tank', 3) - st;
    add({ id: 'S04', at: st, cam: [430, 800], zoom: 0.13, note: 'the tank splits open, a brown wave bursts out and spreads down the street', draw(lt, d, t) {
      bostonMap({ wave: eob(seg(lt, 0.15, 0.7)) });
      tank(TANK[0], TANK[1], 1, eob(seg(lt, 0.1, 0.5)));
      // rivets fly like bullets
      for (let i = 0; i < 6; i++) {
        const rx = TANK[0] + Math.cos(i * 1.1 + 0.4) * (120 + lt * 260);
        const ry = TANK[1] + Math.sin(i * 1.1 + 0.4) * (60 + lt * 130);
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - lt * 0.9); circle(rx, ry, 6, P.ink); ctx.restore();
      }
      if (lt > ta) K.slip('THE TANK BURST', 540, 1490, eob(seg(lt, ta, ta + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'thud'); cue(st + ta, 'pop'); }

  // 5 · Twenty-five feet high at thirty-five miles an hour.
  { const st = cut_(4), tw = Wd('twenty', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.12, note: 'a crimson arrow races down Commercial Street, the brown wave follows it', draw(lt, d, t) {
      bostonMap();
      const p = eio(clamp(lt / (d * 0.85)));
      const head = K.dashedRoute(STREET, p);
      if (p > 0.05) headAt(head, P.crimson, 1.1);
      const [wx, wy] = pathPt(STREET, clamp(p - 0.08));
      if (p > 0.08) waveBlob(wx, wy, 90, t * 0.5);
      // a tall wave wall rising at the head of the flood
      const wh = eob(seg(lt, 0.2, 0.6)) * 130;
      if (wh > 10) cut(P_rr(wx - 70, wy - wh, 140, wh, 10), MOL, { shadow: 0.5, edge: 4 });
      if (lt > tw) K.slip('TWENTY-FIVE FEET HIGH', 540, 1490, eob(seg(lt, tw, tw + 0.3)), 0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + tw, 'pop'); }

  // 6 · It crushed buildings and knocked a firehouse off its foundation.
  { const st = cut_(5), fi = Wd('firehouse', 5) - st;
    add({ id: 'S06', at: st, cam: [430, 1000], zoom: 0.14, note: 'paper buildings lean and fall, the crimson firehouse tips off its base', draw(lt, d, t) {
      bostonMap();
      const fall = eio(seg(lt, 0.2, 0.8));
      waveBlob(430, 1150, 200 + fall * 60, t * 0.4);
      building(250, 900, 90, 130, fall * 0.7);
      building(600, 900, 80, 110, fall * 0.9);
      building(250, 1150, 90, 120, fall * 0.5);
      firehouse(600, 1150, fall);
      if (lt > fi) K.slip('A FIREHOUSE', 540, 1490, eob(seg(lt, fi, fi + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'thud'); }

  // 7 · People, horses, wagons — swept away in the sticky flood.
  { const st = cut_(6), ho = Wd('horses', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1100], zoom: 0.12, note: 'workers and a wagon tumble along in the brown flood, carried down the street', draw(lt, d, t) {
      bostonMap();
      const p = eio(clamp(lt / (d * 0.85)));
      waveBlob(430, 1150, 230, t * 0.4);
      for (let i = 0; i < 3; i++) {
        const pp = clamp(p - i * 0.15);
        if (pp > 0) {
          const [sx, sy] = pathPt(STREET, pp);
          ctx.save(); ctx.translate(sx, sy + 40); ctx.rotate(0.2 * Math.sin(t * 3 + i));
          K.figure({ x: 0, y: 0, h: 170, role: i === 1 ? 'merchant' : 'worker', dir: 1, walk: t * 6 });
          ctx.restore();
        }
      }
      // the wagon, tipped on its side in the syrup
      const [wx, wy] = pathPt(STREET, clamp(p - 0.45));
      ctx.save(); ctx.translate(wx + 90, wy + 60); ctx.rotate(0.5);
      cut(P_rr(-60, -12, 120, 24, 6), P.sepia, { shadow: 0.5, edge: 3 });
      circle(-35, 18, 15, P.ink); circle(35, 18, 15, P.ink);
      ctx.restore();
      if (lt > ho) K.slip('THE STICKY FLOOD', 540, 1490, eob(seg(lt, ho, ho + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: 1.6, gain: 0.7 }); cue(st + ho, 'pop'); }

  // 8 · Twenty-one killed, one hundred fifty injured.
  { const st = cut_(7), tw = Wd('twenty', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.11, note: 'the map darkens, a great 21 stands over the flooded streets, 150 injured below', draw(lt, d, t) {
      bostonMap({ wave: 0.55 });
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = P.ink; ctx.fillRect(70, 470, 940, 960); ctx.restore();
      const ns = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ns;
      K.label('21', 540, 900, 220, P.edge);
      ctx.restore();
      K.label('KILLED', 540, 1010, 44, P.edge);
      K.label('150 INJURED', 540, 1120, 40, P.edge);
      if (lt > tw) K.slip('TWENTY-ONE KILLED', 540, 1490, eob(seg(lt, tw, tw + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'thud'); }

  // 9 · Rescuers waded through waist-deep syrup, hardening like glue.
  { const st = cut_(8), re = Wd('rescuers', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1100], zoom: 0.13, note: 'rescuers wade waist-deep in the brown syrup, which hardens around their legs', draw(lt, d, t) {
      bostonMap();
      waveBlob(430, 1180, 240, t * 0.3);
      K.figure({ x: 350, y: 1120, h: 200, role: 'guard', dir: 1, walk: t * 2 });
      K.figure({ x: 540, y: 1160, h: 200, role: 'worker', dir: -1, walk: t * 2 + 1 });
      K.figure({ x: 700, y: 1120, h: 190, role: 'sailor', dir: 1, walk: t * 2 + 2 });
      // the syrup hardens waist-deep around them
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = MOL; ctx.fillRect(180, 1180, 560, 120); ctx.restore();
      line([[180, 1180], [740, 1180]], MOL_DARK, 4);
      if (lt > re) K.slip('HARDENING LIKE GLUE', 540, 1490, eob(seg(lt, re, re + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop'); }

  // 10 · Two weeks to clean up — the smell stayed for years.
  { const st = cut_(9), we = Wd('weeks', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 950], zoom: 0.1, note: 'workers scrub the streets with brooms, wavy smell lines rise for years after', draw(lt, d, t) {
      bostonMap();
      K.figure({ x: 350, y: 1050, h: 210, role: 'worker', dir: 1, arm: 40 + 20 * Math.sin(t * 3) });
      line([[390, 1080], [450, 1160]], P.ink, 6);
      K.figure({ x: 650, y: 1050, h: 210, role: 'worker', dir: -1, arm: 40 + 20 * Math.sin(t * 3 + 1) });
      line([[610, 1080], [550, 1160]], P.ink, 6);
      // the smell, rising in wavy lines
      for (let i = 0; i < 4; i++) {
        const sx = 300 + i * 140;
        const sy = 800 - ((t * 40 + i * 60) % 160);
        ctx.save(); ctx.globalAlpha = 0.7;
        line([[sx, sy + 40], [sx + 18, sy + 15], [sx - 6, sy - 10], [sx + 12, sy - 35]], P.sepia, 4);
        ctx.restore();
      }
      K.timeline([1919, 1925, 1935, 1945], 140, 1350, 800, eio(clamp(lt / (d * 0.85))), 0);
      if (lt > we) K.slip('SMELL FOR YEARS', 540, 1490, eob(seg(lt, we, we + 0.3)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + we, 'pop'); }

  // 11 · The court blamed the company: the tank was too thin, and it leaked.
  { const st = cut_(10), co = Wd('court', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 950], zoom: 0.12, note: 'a judge in robes over the map, the cracked tank behind him, the verdict slip', draw(lt, d, t) {
      bostonMap();
      tank(TANK[0], TANK[1], 0.8, 1);
      // a red cross over the cracked tank
      line([[330, 560], [530, 740]], P.crimson, 8);
      line([[530, 560], [330, 740]], P.crimson, 8);
      const ms = eob(seg(lt, 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = ms;
      K.figure({ x: 700, y: 1050, h: 320, role: 'scholar', dir: -1, arm: 45 });
      ctx.restore();
      // the verdict paper
      ctx.save(); ctx.translate(700, 1250); ctx.rotate(-0.05);
      cut(P_rr(-90, -60, 180, 120, 6), P.edge, { shadow: 0.6, edge: 4 });
      line([[ -60, -25], [60, -25]], P.ink, 3);
      line([[-60, 0], [60, 0]], P.ink, 3);
      line([[-60, 25], [20, 25]], P.ink, 3);
      ctx.restore();
      if (lt > co) K.slip('THE COURT BLAMED', 540, 1490, eob(seg(lt, co, co + 0.3)), -0.02, 40);
    } });
    cue(st, 'whoosh'); cue(st + co, 'thud'); }

  // 12 · So remember, even syrup can drown a city.
  { const st = cut_(11), dr = Wd('drown', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.08, note: 'map pulls back, the brown stain fades, a seal stamps the lesson', draw(lt, d, t) {
      bostonMap({ wave: 0.3 + 0.2 * Math.sin(t) });
      tank(TANK[0], TANK[1], 0.9, 0.4);
      K.seal(880, 400, lt > dr ? eob(seg(lt, dr, dr + 0.3)) * 1.1 : 0, 'B');
      if (lt > dr) K.slip('EVEN SYRUP', 540, 1490, eob(seg(lt, dr, dr + 0.3)), -0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
