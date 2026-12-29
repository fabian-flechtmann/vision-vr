// Ported from tools/vision/mix.py: `.mix` scene compositions -- a room's picture, put together.
// 36-byte records (gametext.mixEntries): the first names the base picture (a .pic/.pi or another .mix), then the
// cel banks, then the cels placed -- their last five bytes u16 x, u8 y, u8 layer (1, 2, 4: full, half, quarter
// size), u8 mirrored (about the placement point). The first record's five are a tint instead: percentages for red,
// green, blue on palette entries 0..127 (ROCK.EXE 008D:0FC5) and a flag mirroring the base (026E:2E16).
// The cels carry no palette: they are drawn in the palette of the picture at the bottom of the scene.
// Pictures are { width, height, channels, data } (files.js); a palette a Uint8Array(768) (bitmap.js). The paths are
// a Files' (`files`, the first argument where the Python opens a file).

import * as gametext from './gametext.js';
import * as bitmap from './bitmap.js';
import * as celsMod from './cels.js';
import { path as osPath } from '../files.js';
import { rgba } from '../png.js';

/** `GRAFIX\braun.pic` -> `braun.pic`, lower case. */
export function stem(name) { const p = name.replace(/\\/g, '/').split('/'); return p[p.length - 1].toLowerCase(); }

/** The extracted PNG of a `.pic`/`.pi`, or null. */
export function picturePng(files, pngDir, name) {
  const s = stem(name).replace(/\./g, '_');
  // (glob's `${s}.png` and `${s}@*.png`, from the directory's index: files.js byStem)
  const cut = (files.byStem(pngDir).get(s) ?? []).filter((n) => n.endsWith('.png')).map((n) => osPath.join(pngDir, n));
  const hits = [...files.glob(osPath.join(pngDir, `${s}.png`)), ...cut].sort(gametext.cmp);
  return hits.length ? hits[0] : null;
}

/** [path, cropX, cropY] of a cel's PNG, or null. */
export function celPng(files, pngDir, bank, cel) {
  // (glob's `${bank}.${cel}@*.png`, its first, from the directory's index: files.js byStem)
  for (const n of files.byStem(pngDir).get(`${bank}.${cel}`) ?? []) {
    if (!n.endsWith('.png')) continue;
    const m = /@(\d+),(\d+)\.png$/.exec(n);
    return [osPath.join(pngDir, n), parseInt(m[1], 10), parseInt(m[2], 10)];
  }
  return null;
}

/** [base, [[bank, cel, x, y, layer, mirrored], ...]] of a `.mix`. */
export function records(data) {
  const entries = gametext.mixEntries(data);
  if (!entries.length) return [null, []];
  const base = entries[0][0], placed = [];
  let bank = null;
  for (const [name, tail] of entries.slice(1)) {
    if (name.toLowerCase().endsWith('.gra')) { bank = stem(name).replace(/\./g, '_'); continue; }
    placed.push([bank, name, tail[0] | (tail[1] << 8), tail[2], tail[3], tail[4]]);
  }
  return [base, placed];
}

/** Whether a `.mix` draws its base mirrored (its first record's byte 35). */
export const baseMirrored = (data) => data.length >= 36 && data[35] === 1;

/** [red, green, blue] percentages of a `.mix`'s first record. */
export function tint(data) {
  if (data.length < 36) return [100, 100, 100];
  const t = data.subarray(31, 36), r = t[0] | (t[1] << 8), g = t[2], b = t[3];
  return r && g && b ? [r, g, b] : [100, 100, 100];
}

const plain = (shade) => shade[0] === 100 && shade[1] === 100 && shade[2] === 100;

/** The palette of the picture a scene finally stands on, tinted by every `.mix` on the way down, or null. */
export function rootPalette(files, grafixDir, name, depth = 0, shade = [100, 100, 100]) {
  const p = osPath.join(grafixDir, stem(name));
  if (depth > 8 || !files.isFile(p)) return null;
  const data = files.read(p);
  if (name.toLowerCase().endsWith('.mix')) {
    const [base] = records(data), t = tint(data);
    shade = shade.map((a, i) => Math.floor((a * t[i]) / 100));
    return base ? rootPalette(files, grafixDir, base, depth + 1, shade) : null;
  }
  const pal = bitmap.readPalette(data)[0];
  if (!pal || plain(shade)) return pal;
  // Only entries 0..127 (unit 008D, 0FC5: the loop runs to 7F), each channel times its percentage / 100,
  // integer division, at most 63.
  const out = pal.slice();
  for (let i = 0; i < 128 * 3; i++) {
    const six = Math.round((pal[i] * 63) / 255);
    out[i] = bitmap.sixToEight(Math.min(63, Math.floor((six * shade[i % 3]) / 100)));
  }
  return out;
}

// (grafix_dir, bank) -> {name: [kind, w, h, payload]}, per Files
const BANKS = new WeakMap();
const banksOf = (files) => { let m = BANKS.get(files); if (!m) { m = new Map(); BANKS.set(files, m); } return m; };

/** [RGBA image, cropX, cropY] of a cel decoded from its bank in `pal`, or null. */
export function celImage(files, grafixDir, bank, name, pal) {
  const banks = banksOf(files), key = `${grafixDir}\0${bank}`;
  if (!banks.has(key)) {
    const p = bank ? osPath.join(grafixDir, bank.replace('_gra', '.gra')) : '';
    const found = new Map();
    if (p && files.isFile(p)) {
      const data = files.read(p);
      if (celsMod.isCelBank(data)) for (const [n, kind, w, h, payload] of celsMod.cels(data)) found.set(n, [kind, w, h, payload]);
    }
    banks.set(key, found);
  }
  const got = banks.get(key).get(name);
  if (!got || got[0] !== 'sparse') return null;
  const [kind, w, h, payload] = got;
  return [rgba(bitmap.toImage(kind, w, h, payload, pal)), payload[1], payload[2]];
}

const blank = (w, h, fill = [0, 0, 0, 0]) => {
  const data = new Uint8Array(w * h * 4);
  if (fill.some((v) => v)) for (let i = 0; i < data.length; i += 4) data.set(fill, i);
  return { width: w, height: h, channels: 4, data };
};
/** Image.FLIP_LEFT_RIGHT */
export function flipLeftRight(img) {
  const { width: w, height: h, channels: ch, data } = img, out = new Uint8Array(data.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (y * w + x) * ch, b = (y * w + w - 1 - x) * ch;
    for (let c = 0; c < ch; c++) out[b + c] = data[a + c];
  }
  return { width: w, height: h, channels: ch, data: out };
}
const div255 = (v) => { const t = v + 128; return (t + (t >> 8)) >> 8; };   // PIL's rounded v / 255
/** layer = Image.new('RGBA', size); layer.paste(im, (px, py), im); canvas.alpha_composite(layer) -- on `canvas`.
 *  (PIL's arithmetic; the cels' alpha is 0 or 255, where it comes down to a copy.) */
function compositeOver(canvas, im, px, py) {
  const W = canvas.width, H = canvas.height, d = canvas.data, s = im.data;
  for (let j = Math.max(0, -py); j < im.height && py + j < H; j++) {
    for (let i = Math.max(0, -px); i < im.width && px + i < W; i++) {
      const a = (j * im.width + i) * 4, b = ((py + j) * W + px + i) * 4, m = s[a + 3];
      if (!m) continue;
      if (m === 255) { d[b] = s[a]; d[b + 1] = s[a + 1]; d[b + 2] = s[a + 2]; d[b + 3] = 255; continue; }
      // paste through the mask onto a clear layer, then the over operator
      const sr = div255(s[a] * m), sg = div255(s[a + 1] * m), sb = div255(s[a + 2] * m), sa = div255(m * m);
      if (!sa) continue;
      const da = d[b + 3], oa = sa + div255(da * (255 - sa));
      const mix = (sc, dc) => Math.round((sc * sa + div255(dc * da) * (255 - sa)) / oa);
      d[b] = mix(sr, d[b]); d[b + 1] = mix(sg, d[b + 1]); d[b + 2] = mix(sb, d[b + 2]); d[b + 3] = oa;
    }
  }
}

/** One placed cel drawn onto an RGBA canvas as ROCK.EXE does (see render) -- or from its extracted PNG when it
 *  cannot be decoded. */
export function draw(canvas, files, pngDir, cel, grafixDir = null, pal = null) {
  const [bank, name, x, y, layer, mirrored] = cel;
  const done = pal && grafixDir ? render(files, grafixDir, bank, name, pal, layer, !!mirrored) : null;
  let im, px, cy;
  if (done) {
    let ox, oy;
    [im, ox, oy] = done;
    px = x + ox; cy = oy;
  } else {
    const found = celPng(files, pngDir, bank, name);
    if (!found) return false;
    let cx;
    [, cx, cy] = found;
    im = rgba(files.image(found[0]));
    if (mirrored) { im = flipLeftRight(im); px = x - cx - im.width + 1; } else px = x + cx;
  }
  if (done && (px < 0 || px + im.width > canvas.width)) {
    // The blitter writes the screen as one line of 320 * 200 bytes (008D:1325, no clipping per row): past the
    // right edge a cel goes on at the left, a row down (`indu035`'s left door); mirrored (137E) past the left
    // edge it goes on at the right, a row up (`unter2`'s right door).
    const w = canvas.width, h = canvas.height, src = im.data, dst = canvas.data;
    for (let j = 0; j < im.height; j++) for (let i = 0; i < im.width; i++) {
      const a = (j * im.width + i) * 4;
      if (src[a + 3]) {
        const at = (y + cy + j) * w + px + i;
        if (at >= 0 && at < w * h) dst.set(src.subarray(a, a + 4), at * 4);
      }
    }
    return true;
  }
  compositeOver(canvas, im, px, y + cy);
  return true;
}

/** [image, dx, dy] of a placed cel as ROCK.EXE draws it: the image and where its top left lands relative to the
 *  placement point (unit 008D: 1325/137E full size, 158D/16DC half, 1618/1770 quarter, normal/mirrored). At half
 *  (quarter) size only rows a multiple of 2 (4) from the placement point survive, within them every 2nd (4th)
 *  pixel counted from the stream's first one, at column floor(c / 2) (/ 4). Mirrored, columns run leftwards. */
export function render(files, grafixDir, bank, name, pal, layer = 1, mirrored = false) {
  const banks = banksOf(files), key = `${grafixDir}\0${bank}`;
  if (!banks.has(key)) celImage(files, grafixDir, bank, name, pal);   // fills the bank cache
  const got = banks.get(key)?.get(name);
  if (!got || got[0] !== 'sparse' || !pal) return null;
  const [{ data, runs }] = got[3];
  const step = layer === 2 || layer === 4 ? layer : 1;
  const start = runs.length ? runs[0] : 0;
  const xs = [], ys = [], vs = [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let k = 0; k < runs.length; k += 3) {
    for (let j = 0; j < runs[k + 2]; j++) {
      const off = runs[k] + j, r = Math.floor(off / 320), c = off % 320;
      if (step > 1 && (r % step || (off - start) % step)) continue;
      const col = Math.floor(c / step), X = mirrored ? -col : col, Y = Math.floor(r / step);
      xs.push(X); ys.push(Y); vs.push(data[runs[k + 1] + j]);
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
  }
  if (!xs.length) return null;
  const im = blank(x1 - x0 + 1, y1 - y0 + 1);
  for (let i = 0; i < xs.length; i++) {
    const o = ((ys[i] - y0) * im.width + xs[i] - x0) * 4, c = vs[i] * 3;
    im.data[o] = pal[c]; im.data[o + 1] = pal[c + 1]; im.data[o + 2] = pal[c + 2]; im.data[o + 3] = 255;
  }
  return [im, x0, y0];
}

/** A picture as RGBA, decoded in `pal` when given (a tinted palette), else from its extracted PNG. */
export function pictureImage(files, grafixDir, pngDir, name, pal = null) {
  const p = osPath.join(grafixDir, stem(name));
  if (pal && files.isFile(p)) {
    const first = bitmap.frames(files.read(p)).next().value;
    if (first && first[0] === 'flat') {
      const [kind, w, h, payload] = first;
      return rgba(bitmap.toImage(kind, w, h, payload, pal));
    }
  }
  const found = picturePng(files, pngDir, name);
  return found ? rgba(files.image(found)) : null;
}

/** The whole composition of a `.mix` (or picture) as one RGBA image. */
export function flatten(files, grafixDir, pngDir, name, depth = 0, pal = null) {
  if (pal === null && depth === 0) pal = rootPalette(files, grafixDir, name);
  if (!name.toLowerCase().endsWith('.mix')) return pictureImage(files, grafixDir, pngDir, name, pal);
  const p = osPath.join(grafixDir, stem(name));
  if (depth > 8 || !files.isFile(p)) return null;
  const data = files.read(p);
  const [base, placed] = records(data);
  let canvas = base ? flatten(files, grafixDir, pngDir, base, depth + 1, pal) : null;
  if (canvas === null) canvas = blank(320, 200, [0, 0, 0, 255]);
  else canvas = { ...canvas, data: canvas.data.slice() };   // (drawn on: not the PNG's own pixels)
  if (baseMirrored(data)) canvas = flipLeftRight(canvas);
  // In the file's order: neither sorting by layer puts the Exportlager's resistors and back door right.
  for (const cel of placed) draw(canvas, files, pngDir, cel, grafixDir, pal);
  return canvas;
}

/** [baseImage, [cel objects], Map i -> cel image] for a scene: the base flattened, the top record's cels left to
 *  place in `.mix` order (cel i is the `.vb`'s line i), each decoded in the scene's palette. */
export function scene(files, grafixDir, pngDir, name) {
  const data = files.read(osPath.join(grafixDir, stem(name)));
  const [base, placed] = records(data);
  const pal = rootPalette(files, grafixDir, name);
  let image = base ? flatten(files, grafixDir, pngDir, base, 0, pal) : null;
  if (image !== null && baseMirrored(data)) image = flipLeftRight(image);
  const cels = [], images = new Map();
  placed.forEach(([bank, cel, x, y, layer, mirrored], i) => {
    const found = celPng(files, pngDir, bank, cel);
    const done = pal ? render(files, grafixDir, bank, cel, pal, layer, !!mirrored) : null;
    if (done) images.set(i, done[0]);
    // Rendered as the game draws it, mirroring included: placed at its offset, no mirroring left to do.
    cels.push({ cel, bank, x, y, layer, mirrored: done ? false : !!mirrored,
      png: found ? osPath.basename(found[0]) : null,
      cx: done ? done[1] : found ? found[1] : 0, cy: done ? done[2] : found ? found[2] : 0 });
  });
  return [image, cels, images];
}
