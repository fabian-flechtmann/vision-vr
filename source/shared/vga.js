// The VGA's colours: a palette entry's 6-bit channels (0..63) in the 8 bits a page draws with.

/** A VGA DAC value (0..63) in 8 bits: v * 255 / 63 rounded to the nearest -- the steps of 5 among the 4s spread
 *  evenly, each value within half a step of the exact one; as the exports have it (tools/vision/bitmap.py
 *  six_to_eight). Its top 6 bits are v again (`>> 2`). */
export const sixToEight = (v) => Math.floor((v * 255 + 31) / 63);

// (the screen to its picture: the DAC's 256 colours worked out once a draw (sixToEight) --
// each pixel then one lookup and one 32-bit store, not three divisions; a big-endian machine the bytes as before)
const LITTLE = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
const dacLut = new Uint32Array(256);
/** `count` pixels of `src` from `off` (palette indices) into `image` (ImageData) by the 6-bit `dac`; a pixel not
 *  `drawn` transparent (`drawn` null: all drawn). The berufe's and the games hall's screens (web/berufe/vga.js,
 *  lib-arcade.js), the rooms' indexed pictures -- the dreams, Rocky's lair (web/app.js, vr/main.js drawIndexed). */
export function paintIndexed(image, dac, src, off, drawn, count) {
  const out = image.data;
  if (!LITTLE) {
    for (let i = 0, o = 0; i < count; i++, o += 4) {
      const p = src[off + i] * 3;
      out[o] = sixToEight(dac[p] & 63); out[o + 1] = sixToEight(dac[p + 1] & 63); out[o + 2] = sixToEight(dac[p + 2] & 63);
      out[o + 3] = !drawn || drawn[i] ? 255 : 0;
    }
    return;
  }
  for (let c = 0; c < 256; c++) {
    const p = c * 3;
    // (6 bits each, as the DAC takes them: a value over 63 -- a byte not masked -- spilled into the next channel here)
    dacLut[c] = sixToEight(dac[p] & 63) | (sixToEight(dac[p + 1] & 63) << 8) | (sixToEight(dac[p + 2] & 63) << 16);
  }
  const o32 = image.u32 ?? (image.u32 = new Uint32Array(out.buffer, out.byteOffset, out.length >> 2));
  if (!drawn) { for (let c = 0; c < 256; c++) dacLut[c] = (dacLut[c] | 0xff000000) >>> 0; for (let i = 0; i < count; i++) o32[i] = dacLut[src[off + i]]; return; }
  for (let i = 0; i < count; i++) o32[i] = drawn[i] ? (dacLut[src[off + i]] | 0xff000000) >>> 0 : dacLut[src[off + i]];
}

/** A 6-bit palette (768) as a script leaves it at `t` ms: the `color` entries written ({ n, rgb }), each `cycle` range
 *  ({ a, b, speed, dir, t0 }) turned by its step now (cycleStep) -- direction 1 a colour to the next higher entry, the
 *  last's to the first (0EC8:6B2C). Only those in force passed (the caller's to pick). Into `out` (a 768-byte buffer,
 *  kept by the caller: no arrays made a draw -- Rocky's lair cycles dozens of times a second), returned. The rooms'
 *  indexed pictures (web/app.js, vr/main.js drawIndexed). */
const turnTmp = new Uint8Array(768);
export function cyclePalette(pal0, colors, cycles, t, out = new Uint8Array(768)) {
  out.set(pal0);
  for (const c of colors) { out[c.n * 3] = c.rgb[0]; out[c.n * 3 + 1] = c.rgb[1]; out[c.n * 3 + 2] = c.rgb[2]; }
  for (const c of cycles) {
    const steps = cycleStep(c, t);
    if (!steps) continue;
    const len = c.b - c.a + 1, at = c.a * 3;
    turnTmp.set(out.subarray(at, at + len * 3));
    for (let j = 0; j < len; j++) {
      const from = (c.dir ? (j - steps + len) % len : (j + steps) % len) * 3, to = at + j * 3;
      out[to] = turnTmp[from]; out[to + 1] = turnTmp[from + 1]; out[to + 2] = turnTmp[from + 2];
    }
  }
  return out;
}

/** A cel (`{ w, h, px }`, index 0 clear) into a 320 x 200 screen of indices `px` at (x0, y0), cut at its edges -- a
 *  `mega`'s frame drawn into video memory (web/app.js, vr/main.js). */
export function blitCel(px, cel, x0, y0) {
  for (let y = 0; y < cel.h; y++) {
    const sy = y0 + y;
    if (sy < 0 || sy >= 200) continue;
    for (let x = 0; x < cel.w; x++) { const v = cel.px[y * cel.w + x], sx = x0 + x; if (v && sx >= 0 && sx < 320) px[sy * 320 + sx] = v; }
  }
}

/** A retrace, ms: the VGA's 70 a second -- ROCK.EXE's tick (a `wait n`, a cel's `ticks`, a fade's and a cycle's steps). */
export const TICK_MS = 1000 / 70;
/** `fade in|out n` (0EC8:6CB5, 6D87; docs/format.md): above 10 each channel n - 10 of its 63 steps a retrace, else a step
 *  every 12 - n retraces -- `fade 15` 0.19 s, `fade 10` 1.8 s, the dreams' `fade 5` 6.3 s. { step, per (retraces),
 *  steps, ms }: both pages' (web/app.js fadeShape, vr/main.js veilTo). */
export function fadeSteps(n) {
  const step = n > 10 ? n - 10 : 1, per = n > 10 ? 1 : 12 - n, steps = Math.ceil(63 / step);
  return { step, per, steps, ms: steps * per * TICK_MS };
}
/** A `cycle a b speed` range's step at `t` ms: an entry every `speed` retraces since its `t0` (-Infinity: long since),
 *  round its b - a + 1 entries (0EC8:6B2C) -- 0 before its start, and for a range of one. cyclePalette's, and what VR
 *  compares to redraw (vr/main.js cycleMoved). */
export function cycleStep(c, t) {
  if (c.b <= c.a) return 0;
  const since = Math.max(0, c.t0 === -Infinity ? t + 1e7 : t - c.t0);
  return Math.floor(since / (c.speed * TICK_MS)) % (c.b - c.a + 1);
}
