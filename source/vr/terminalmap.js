// The info terminal's plan in the Blender look: the floor you are on, drawn from its cells as
// the workbench's map draws it (web/app.js renderMap, the lift's plans' way) -- each ring
// round the core, the sectors in the plans' colours, green round gangx 20 at the top and on
// clockwise as gangx falls; the corridors as lines between neighbouring cells, along a ring
// and out to the next; the stairs a `T`; you a magenta dot -- in single pixels, on the
// terminal's circle as the original's hand-drawn plans are (infoterm.par, LEV_*.GRA).
import * as THREE from 'three';
import { floorCells, W } from './corridor.js';
import { PLAN_FIXES } from './planfixes.js';
import { layGlyphs, widthOf as fontWidth } from '../shared/gamefont.js';
import { CELL, isStairs, standable, RING_MIN, RING_MAX, HUB, sectorColour } from '../shared/levels.js';
import { canvasTexture } from './textures.js';

const SIZE = 93;                                     // (px across: infoterm.pi's circle)
const PAD = { x: 90, y: 24 };                        // (round it, for a mark's lines over the panel: the canvas's
                                                     // margin, its quad's too -- texture.userData.span)
/** A plan's canvas: SIZE square and PAD round it, drawn as if SIZE alone (its origin moved). */
function planCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE + 2 * PAD.x; canvas.height = SIZE + 2 * PAD.y;
  const ctx = canvas.getContext('2d');
  ctx.translate(PAD.x, PAD.y);
  const texture = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' });
  texture.userData.span = [canvas.width / SIZE, canvas.height / SIZE];
  return { canvas, ctx, texture };
}

// (font 2 -- `2:infoterm`, the LCD glyphs in the terminal's greys: its lit pixels and the darker border
// round them, as the original's; loaded once, `then` told when it is)
let lcdSheet = null; const lcdWaiting = [];
// (the pictures the terminals draw from -- every floor's plans, the fonts' sheets -- one image each, shared: all of them
// fetched at the first load, preloadImages; a floor's terminal built later finds them there)
const IMAGES = new Map();
export function sharedImage(url) {
  let im = IMAGES.get(url);
  if (!im) { im = new Image(); im.src = url; IMAGES.set(url, im); }
  return im;
}
/** `fn` with the image at `url` once it is in (now, if it is). */
export function withImage(url, fn) { const im = sharedImage(url); if (im.complete && im.naturalWidth) fn(im); else im.addEventListener('load', () => fn(im), { once: true }); }
/** Every image in `urls` fetched (sharedImage): resolves when all are in (or failed). */
export function preloadImages(urls) {
  return Promise.all(urls.map((u) => { const im = sharedImage(u); return im.complete ? null : new Promise((ok) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); }); }));
}

function lcdFont(font, then) {
  if (!font) return null;
  if (lcdSheet) return lcdSheet;
  lcdWaiting.push(then);
  if (lcdWaiting.length === 1) {
    lcdSheet = { font, data: null };
    withImage(`../assets/game/${font.sheets['2:infoterm']}`, (im) => {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      lcdSheet.data = x.getImageData(0, 0, c.width, c.height);
      lcdWaiting.forEach((f) => f());
    });
  }
  return lcdSheet;
}
const widthOf = (lcd, line) => fontWidth(lcd.font, line, lcd.font.widths1);
/** A line of the LCD's font 1 put dot by dot (`dot(X, Y, rgb)`), its glyphs placed as the game's text routine does
 *  (shared/gamefont.js layGlyphs) -- not past the circle's edge and its margin. */
function write(dot, lcd, line, x, y) {
  const { font, data } = lcd;
  layGlyphs(font, line, x, font.widths1, ([gx, gy, , gh], x0, gw) => {
    for (let yy = 0; yy < gh; yy++) for (let xx = 0; xx < gw; xx++) {
      const k = ((gy + yy) * data.width + gx + xx) * 4;
      if (data.data[k + 3] === 0) continue;
      const X = x0 + xx; const Y = y + yy;
      if (X < -PAD.x || Y < -PAD.y || X >= SIZE + PAD.x || Y >= SIZE + PAD.y) continue;   // (over the circle's edge: so)
      dot(X, Y, [data.data[k], data.data[k + 1], data.data[k + 2]]);
    }
  });
}
/** A place (x, y) marked as the original does (0EC8:5F4C): `lines` -- the name, "Level N <sector>" --
 *  from (x - 1, y - 6) on, a line every 9 pixels below it; left of x 90 of infoterm.pi (60 here) each
 *  from there, else each ending there; a 2 x 2 dot at the place, red and white by turns (`blink`).
 *  In the circle's lowest fifth (MARK_ABOVE) the lines over it instead, the same way round -- below,
 *  they ran off the terminal (E19's Wendy Whopper); past the circle's right, as much further left. */
const MARK_ABOVE = 0.8 * SIZE;
function markAt(dot, lcd, lines, x, y, blink) {
  if (lcd?.data) {
    const at = x - 1;
    const first = y > MARK_ABOVE ? y - 2 - 9 * lines.length : y - 6 + 9;   // (above: as far off the dot as below it, a row)
    const widths = lines.map((line) => widthOf(lcd, line));
    const xs = widths.map((w) => (at < 90 - 30 ? at : at - w));
    const over = Math.max(0, ...xs.map((x0, k) => x0 + widths[k] - SIZE));   // (past the circle's right: as much left, the lines together)
    lines.forEach((line, k) => write(dot, lcd, line, xs[k] - over, first + 9 * k));
  }
  const rgb = blink ? [255, 255, 255] : [255, 0, 0];
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(x + dx, y + dy, rgb);
}
const sectorOf = (dx, dy) => (Math.abs(dx) < Math.abs(dy) ? (dy < 0 ? ' grün' : ' gelb') : (dx > 0 ? ' rot' : ' blau'));   // (0EC8:5F5F)

/** The floor `etage`'s plan on a canvas (SIZE square): `{ texture, mark(gangx, gangy, door, t) }` --
 *  mark draws you there (0: nowhere), and the door picked on the list (`door`: its name, its cell's
 *  gangx, gangy, or null) as the original marks it (0EC8:5F4C): its name and "Level N <sector>" under its place in font 2
 *  (`font`, its sheet `2:infoterm`), left of x 90 from it, else up to it; a dot there, red and white
 *  by turns, 20 ticks each (`t` ms). */
export function terminalMap(levels, etage, font, drawn = null) {   // (drawn(gangx, gangy): which cells drawn)
  const cells = floorCells(levels, etage);
  const { canvas, ctx, texture } = planCanvas();
  const at = (gangx, gangy) => cells?.[gangy * W + (gangx - 1)];
  // (each sector turned on the column of its longest radial corridor: web/app.js sectorAnchors)
  const anchors = [0, 1, 2, 3].map((band) => {
    let best = 20 * band || 80; let most = 0;
    for (let o = -2; o <= 2; o++) {
      const gangx = ((20 * band + o - 1 + 80) % 80) + 1;
      let n = 0;
      for (let gangy = RING_MIN; gangy <= RING_MAX; gangy++) if (standable(at(gangx, gangy))) n++;
      if (n > most || (n === most && o === 0)) { most = n; best = gangx; }
    }
    return best;
  });
  const c = SIZE / 2; const R = 40;                  // (the outer ring a little in from the circle's edge)
  const ring = (gangy) => R * (HUB + (1 - HUB) * ((gangy - 0.5) / RING_MAX));
  const point = (gangx, gangy) => {
    const band = Math.floor(((gangx + 9) % 80) / 20);
    const off = ((gangx - anchors[band] + 120) % 80) - 40;
    const angle = -Math.PI / 2 - (band - 1) * (Math.PI / 2) - off * (Math.PI / 40);
    const r = ring(gangy);
    return { angle, r, x: c + r * Math.cos(angle), y: c + r * Math.sin(angle) };
  };
  const dot = (x, y, rgb) => { ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1); };
  const base = () => {
    ctx.clearRect(0, 0, SIZE, SIZE);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {   // (the core: grey, dithered)
      if (Math.hypot(x + 0.5 - c, y + 0.5 - c) < R * HUB) dot(x, y, (x + y) % 2 ? [139, 145, 150] : [109, 115, 120]);
    }
    if (!cells) return;
    const next = (gangx, gangy) => { let q = gangx; for (let k = 0; k < 80; k++) { q = (q % 80) + 1; if (at(q, gangy) !== CELL.SOLID) return q; } return gangx; };
    const stairs = [];
    const ok = (gx, gy) => standable(at(gx, gy)) && (!drawn || drawn(gx, gy));
    for (let gangy = RING_MIN; gangy <= RING_MAX; gangy++) for (let gangx = 1; gangx <= 80; gangx++) {
      const v = at(gangx, gangy);
      if (!ok(gangx, gangy)) continue;
      if (isStairs(v)) stairs.push(point(gangx, gangy));
      const p = point(gangx, gangy); const rgb = sectorColour(gangx);
      let joined = false;
      const qx = next(gangx, gangy);
      if (qx !== gangx && ok(qx, gangy)) {   // (along the ring, the short way round)
        const q = point(qx, gangy); let a0 = p.angle; let a1 = q.angle;
        while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
        while (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
        const n = Math.ceil(Math.abs(a1 - a0) * p.r * 2) + 1;
        for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; dot(c + p.r * Math.cos(a), c + p.r * Math.sin(a), rgb); }
        joined = true;
      }
      if (gangy < RING_MAX && ok(gangx, gangy + 1)) {   // (out to the next ring)
        const q = point(gangx, gangy + 1); const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) * 2) + 1;
        for (let k = 0; k <= n; k++) dot(p.x + ((q.x - p.x) * k) / n, p.y + ((q.y - p.y) * k) / n, rgb);
        joined = true;
      }
      if (!joined) dot(p.x, p.y, rgb);
    }
    for (const s of stairs) {                        // (a T, white: the plans' stairs)
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [0, 0], [0, 1]]) dot(s.x + dx, s.y + dy, [255, 255, 255]);
    }
  };
  base();
  const plain = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let shown = null;
  const lcd = lcdFont(font, () => { shown = null; });
  return {
    texture,
    mark(gangx, gangy, door = null, t = 0) {
      const blink = Math.floor(t / ((20 * 1000) / 70)) % 2;   // (20 ticks of 70 a second)
      const key = `${gangx}/${gangy}|${door ? `${door.name}/${blink}` : ''}`;
      if (key === shown) return;
      shown = key;
      ctx.putImageData(plain, 0, 0);
      if (door && (door.gangx || door.plan)) {       // (the room picked: at its door, else its directory place)
        const p = door.gangx ? point(door.gangx, door.gangy) : { x: door.plan.x - 30, y: door.plan.y - 41 };
        const x = Math.floor(p.x); const y = Math.floor(p.y);
        // (and under it "Level N <sector>": the sector by its place off the plan's middle, the larger
        // way deciding -- 0EC8:5F5F)
        const sector = sectorOf(p.x - c, p.y - c);
        markAt(dot, lcd, [door.name, `Level ${etage}${sector}`], x, y, blink);
      }
      if (gangx && gangy && at(gangx, gangy) !== undefined && at(gangx, gangy) !== CELL.SOLID) {   // (you: 2 x 2 magenta, the plans' dot)
        const p = point(gangx, gangy);
        ctx.fillStyle = '#c02cb0'; ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 2);
      }
      texture.needsUpdate = true;
    },
  };
}

/**
 * The original's plan for a terminal, as `infoterm.par` picks it (its INIT, lines 3..80): the bank by
 * the sector you stand in (gangx: red, green, blue, yellow), the picture the floor's -- or another, its
 * "you are here" elsewhere, for some floors' parts. { bank, tom } (scenes.json `plans`).
 */
export function terminalPlanOf(etage, gangx, gangy) {
  let tom = etage;
  if (gangx < 11 || gangx > 70) {
    if (etage > 4 && etage < 11 && gangy > 15) tom += 38;
    return { bank: 'lev_red', tom };
  }
  if (gangx < 31) {
    if (etage > 4 && etage < 11) {
      if (etage === 6 || etage === 7 || etage === 8) { if (gangx > 26) tom += 38; }
      else if (gangy < 15) tom += 38;
    }
    if (etage === 19 && gangx < 21) tom = 49;
    return { bank: 'lev_gren', tom };
  }
  if (gangx < 51) {
    if (etage > 4 && etage < 9) {
      if (gangy < 15) tom += 38;
      else if (etage === 6 && gangx > 46) tom = 51;
    }
    if (etage === 9 && gangx > 40) tom = 47;
    if (etage === 14 && gangy > 8) tom = gangx < 40 ? 48 : 49;
    if (etage === 17 && gangx > 41) tom = 50;
    return { bank: 'lev_blue', tom };
  }
  if ((etage === 9 || etage === 10) && gangy > 15) tom += 34;
  if (etage > 12 && etage < 18 && gangy > 12) tom += 32;
  if (etage === 20 && gangy > 12) tom = 50;
  return { bank: 'lev_yell', tom };
}

/** The original's hand-drawn plan (`plan`: { png, x, y }, drawn at (x, 32 + y) on infoterm.pi, its
 *  circle 93 pixels across from (30, 41)) on a canvas, cut to the circle: `{ texture, mark(gangx,
 *  gangy, door, t) }` as terminalMap's -- you its own (the picture's mark), the door picked at its
 *  directory entry's place (`door.plan`, infoterm.pi's x, y; none: not marked); the picture's
 *  mistakes put right first (vr/planfixes.js). */
export function terminalPlanMap(plan, font, etage, key = '', cell = '') {   // (key: its bank/tom, PLAN_FIXES'; cell: its terminal's gangx/gangy)
  const { canvas, ctx, texture } = planCanvas();
  let plain = null; let shown = null;
  withImage(`../assets/game/${plan.png}`, (img) => {
    ctx.save(); ctx.beginPath(); ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, 2 * Math.PI); ctx.clip();
    ctx.drawImage(fixedPlan(img, key, cell), plan.x - 30 - FIX_MARGIN, 32 + plan.y - 41 - FIX_MARGIN);
    ctx.restore();
    plain = ctx.getImageData(0, 0, canvas.width, canvas.height); shown = null;
  });
  const lcd = lcdFont(font, () => { shown = null; });
  const dot = (x, y, rgb) => { ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1); };
  return {
    texture,
    mark(gangx, gangy, door = null, t = 0) {
      if (!plain) return;
      const blink = Math.floor(t / ((20 * 1000) / 70)) % 2;
      const at = door?.plan;
      const key = at ? `${door.name}/${blink}` : '';
      if (key === shown) return;
      shown = key;
      ctx.putImageData(plain, 0, 0);
      if (at) markAt(dot, lcd, [door.name, `Level ${etage}${sectorOf(at.x - 76, at.y - 87)}`], at.x - 30, at.y - 41, blink);
      texture.needsUpdate = true;
    },
  };
}

/** A plan's picture with PLAN_FIXES[key] made: each `{ from: [x, y, w, h], to: [x, y], what }` moves the
 *  pixels of `what` ('stairs' the white T, 'you' the magenta mark) in that box to there (the plan
 *  picture's own pixels), the box's left behind see-through, or with what it hid (`fill`: [dx, dy, r, g, b])
 *  -- on a canvas FIX_MARGIN larger round it. */
const FIX_MARGIN = 8;                                // (round the picture: a mark moved past its edge kept)
function fixedPlan(img, key, cell) {
  const fixes = [...(PLAN_FIXES[key] || []), ...(PLAN_FIXES[`${key}@${cell}`] || [])];   // (the picture's; its terminal's mark)
  const M = FIX_MARGIN;
  const c = document.createElement('canvas'); c.width = img.naturalWidth + 2 * M; c.height = img.naturalHeight + 2 * M;
  const x = c.getContext('2d'); x.drawImage(img, M, M);
  const d = x.getImageData(0, 0, c.width, c.height);
  const is = { stairs: (r, g, b) => Math.min(r, g, b) > 230, you: (r, g, b) => (r > 150 && b > 120 && g < 90) || r + g + b < 60 };   // (the mark: its dark middle too)
  const moved = [];                                  // (all lifted first, then all put down: one onto another's place)
  for (const { from: [x0, y0, w, h], to: [x1, y1], what } of fixes) {
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const k = ((y0 + M + yy) * c.width + x0 + M + xx) * 4;
      if (d.data[k + 3] && is[what](d.data[k], d.data[k + 1], d.data[k + 2])) { moved.push([x1 + M + xx, y1 + M + yy, d.data.slice(k, k + 4)]); d.data[k + 3] = 0; }
    }
  }
  for (const { from: [x0, y0], fill = [] } of fixes) {   // (what a mark hid put back: the floor's lines there, vr/planfixes.js)
    for (const [dx, dy, r, g, b] of fill) d.data.set([r, g, b, 255], ((y0 + M + dy) * c.width + x0 + M + dx) * 4);
  }
  for (const [X, Y, px] of moved) if (X >= 0 && Y >= 0 && X < c.width && Y < c.height) d.data.set(px, (Y * c.width + X) * 4);
  // (another floor's, seen from a terminal not on it -- VR's up and down, vr/main.js termFloor: its "you are here", the
  // pink mark the picture has for that floor's own terminal, taken out -- its pink, and its dark middle within its box)
  if (cell === null) {
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
    for (let k = 0; k < d.data.length; k += 4) { const [r, g, b, a2] = d.data.slice(k, k + 4); if (a2 && r > 150 && b > 120 && g < 90) { const X = (k / 4) % c.width, Y = Math.floor(k / 4 / c.width); x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); } }
    if (x1 >= 0 && x1 - x0 < 12 && y1 - y0 < 12) for (let Y = y0 - 1; Y <= y1 + 1; Y++) for (let X = x0 - 1; X <= x1 + 1; X++) {
      const k = (Y * c.width + X) * 4; if (k < 0 || k >= d.data.length) continue;
      if (d.data[k + 3] && is.you(d.data[k], d.data[k + 1], d.data[k + 2])) d.data[k + 3] = 0;
    }
  }
  x.putImageData(d, 0, 0);
  return c;
}
