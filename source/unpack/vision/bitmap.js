// VISION bitmap codecs. Ported from tools/vision/bitmap.py (the layouts documented there and in docs/format.md).
// Pixels are 8-bit indices into a 256-entry VGA palette of 6-bit components, scaled by 255/63 (sixToEight). A resource is an
// optional 768-byte palette and one or more frames: `flat` (an opaque rectangle, RLE) or `sparse` (a transparent
// overlay of runs at a stride of 320). Nothing says which: `flat` is tried first, as it self-validates strictly.
//
// A palette here is a Uint8Array(768) of RGB. A sparse frame's `cells` (a dict of screen offset -> index in the
// Python) are its runs, { data, runs: [pos, src, n, ...] }: n pixels at screen offset pos are data[src..src+n) --
// the offsets only ever grow, so no pixel is written twice and the runs say the same as the dict.

export const SCREEN_W = 320;
export const PALETTE_SIZE = 768;
export const GREY = new Uint8Array(768).map((_, i) => (i / 3) | 0);
const u16 = (d, p) => d[p] | (d[p + 1] << 8);

/** [palette, pixelDataOffset]; the palette null when absent. */
export function readPalette(data) {
  if (data.length >= PALETTE_SIZE) {
    let ok = true;
    for (let i = 0; i < PALETTE_SIZE; i++) if (data[i] >= 64) { ok = false; break; }
    if (ok) {
      const pal = new Uint8Array(PALETTE_SIZE);
      for (let i = 0; i < PALETTE_SIZE; i++) pal[i] = sixToEight(data[i]);
      return [pal, PALETTE_SIZE];
    }
  }
  return [null, 0];
}

/** A VGA DAC value (0..63) in 8 bits, v * 255 / 63 rounded to the nearest: tools/vision/bitmap.py six_to_eight
 *  (shared/vga.js for the pages). */
export const sixToEight = (v) => Math.floor((v * 255 + 31) / 63);

/** A standalone .pal's bytes. Short palettes are padded to 256 entries (grey). */
export function loadPalette(b) {
  const n = Math.min(256, Math.max(0, Math.ceil((b.length - 2) / 3))), pal = GREY.slice();
  for (let i = 0; i < n * 3; i++) pal[i] = sixToEight(b[i]);
  return pal;
}

/** [pixels, nextOffset]: 0xff introduces (u8 count, u8 value), any other byte a literal pixel; until w*h pixels.
 *  The pixels null when the stream does not give exactly w*h (short: it ran out; long: a run overshot) -- all the
 *  callers ask, and probing a sparse frame as flat then costs no buffer. */
export function decodeFlat(data, p, w, h) {
  const n = w * h, len = data.length, p0 = p;
  let k = 0;
  while (k < n && p < len) {
    if (data[p++] === 0xff) { if (p + 1 >= len) break; k += data[p]; p += 2; } else k++;
  }
  if (k !== n) return [null, p];
  const out = new Uint8Array(n);
  for (let q = p0, o = 0; o < n;) {
    const c = data[q++];
    if (c === 0xff) { out.fill(data[q + 1], o, o + data[q]); o += data[q]; q += 2; } else out[o++] = c;
  }
  return [out, p];
}

/** [cells, nextOffset, origin] or null: a u16 offset (y * 320 + x), then tokens: 0x00 + u16 n leaves n pixels
 *  (n == 0 ends the frame); else u8 lo, u8 hi and that many literal pixels. */
export function decodeSparse(data, p, end) {
  if (p + 2 > end) return null;
  let pos = u16(data, p);
  const origin = [pos % SCREEN_W, (pos / SCREEN_W) | 0];
  p += 2;
  const runs = [];
  while (p < end) {
    const lo = data[p++];
    if (lo === 0) {
      if (p + 2 > end) return null;
      const n = u16(data, p);
      p += 2;
      if (n === 0) return [{ data, runs }, p, origin];
      pos += n;
    } else {
      if (p >= end) return null;
      const n = lo | (data[p] << 8);
      p++;
      if (p + n > end) return null;
      runs.push(pos, p, n);
      p += n;
      pos += n;
    }
  }
  return runs.length ? [{ data, runs }, p, origin] : null;
}

/** A sparse cel read as ROCK.EXE's blitter reads it (008D:1325): a start offset, then runs -- a pixel count (a word),
 *  the pixels, one pad byte, a skip (a word) -- until a skip of 0. Unlike decodeSparse a count whose low byte is 0
 *  is a count (the full-band frames of maxplo.gra, stars.gra, dream2a.gra). For a cel at a known offset. */
export function decodeSparseBlit(data, p, end) {
  if (p + 2 > end) return null;
  let pos = u16(data, p);
  const origin = [pos % SCREEN_W, (pos / SCREEN_W) | 0];
  p += 2;
  const runs = [];
  for (;;) {
    if (p + 2 > end) return null;
    const n = u16(data, p);
    p += 2;
    if (p + n + 3 > end) return null;
    if (n) runs.push(pos, p, n);
    p += n + 1;
    pos += n;
    const skip = u16(data, p);
    p += 2;
    if (skip === 0) return runs.length ? [{ data, runs }, p, origin] : null;
    pos += skip;
  }
}

/** A sparse frame reduced to [w, h, cells, x0, y0]. (A run across a row's end holds x 319 and x 0.) */
export function crop(cells) {
  const r = cells.runs;
  let x0 = SCREEN_W, x1 = -1, y0 = Infinity, y1 = -1;
  for (let i = 0; i < r.length; i += 3) {
    const a = r[i], b = a + r[i + 2] - 1, ya = (a / SCREEN_W) | 0, yb = (b / SCREEN_W) | 0;
    const xa = ya === yb ? a % SCREEN_W : 0, xb = ya === yb ? b % SCREEN_W : SCREEN_W - 1;
    if (xa < x0) x0 = xa;
    if (xb > x1) x1 = xb;
    if (ya < y0) y0 = ya;
    if (yb > y1) y1 = yb;
  }
  return [x1 - x0 + 1, y1 - y0 + 1, cells, x0, y0];
}

/** Each frame: [kind, w, h, payload, origin, palette]; payload the pixels for 'flat', [cells, x0, y0] for 'sparse'. */
export function* frames(data) {
  let [pal, p] = readPalette(data);
  if (data.length - p === 64000) {   // raw full screen, no dimensions
    yield ['flat', 320, 200, data.subarray(p, p + 64000), [0, 0], pal];
    return;
  }
  while (p < data.length - 4) {
    const w = u16(data, p), h = u16(data, p + 2);
    if (w > 0 && w <= 1024 && h > 0 && h <= 1024) {
      const [px, q] = decodeFlat(data, p + 4, w, h);
      if (px) {
        yield ['flat', w, h, px, [0, 0], pal];
        p = q + 2;
        continue;
      }
    }
    const got = decodeSparse(data, p, data.length);
    if (!got) break;
    const [cells0, q, origin] = got;
    const [cw, ch, cells, x0, y0] = crop(cells0);
    yield ['sparse', cw, ch, [cells, x0, y0], origin, pal];
    p = q;
  }
}

/** One frame as a picture: RGB for flat, RGBA for sparse (clear where no cell). */
export function toImage(kind, w, h, payload, pal) {
  if (pal == null) pal = GREY;
  if (kind === 'flat') {
    const n = w * h, out = new Uint8Array(n * 3);
    for (let i = 0, o = 0; i < n; i++, o += 3) { const c = payload[i] * 3; out[o] = pal[c]; out[o + 1] = pal[c + 1]; out[o + 2] = pal[c + 2]; }
    return { width: w, height: h, channels: 3, data: out };
  }
  const [{ data, runs }, x0, y0] = payload, out = new Uint8Array(w * h * 4);
  for (let i = 0; i < runs.length; i += 3) {
    const pos = runs[i], src = runs[i + 1], n = runs[i + 2];
    for (let j = 0; j < n; j++) {
      const off = pos + j, o = (((off / SCREEN_W) | 0) - y0) * w + (off % SCREEN_W) - x0, c = data[src + j] * 3;
      out[o * 4] = pal[c]; out[o * 4 + 1] = pal[c + 1]; out[o * 4 + 2] = pal[c + 2]; out[o * 4 + 3] = 255;
    }
  }
  return { width: w, height: h, channels: 4, data: out };
}
