// The clouds over a picture's sky -- the pages' both (web/app.js drawRoom, vr/main.js tickClouds; whether a room has
// them, its script: `wolk` run since it started, web/app.js roomViewNow, vr/roomscript.js).
//
// ROCK.EXE's `wolk grafix\wolke.pic rows wait step` (0EC8:4CB9 the command, 6E5B a step, from the scene loop after
// each retrace's start, 06F0..06FB -> 6EE8 -> 6F08): the LBS-Zentrale's at the Jobvermittlung's and the Sparkasse's
// counters and their nearer views (89 4 319; its INIT's `wolk 0 0 0 0` off on the panorama), the Pilsstube's (89 4
// 319), the Vulcano's (89 3 319; not at 18..19, its `el`), the Ruinen's (89 5 1), the Wald's (89 6 1) -- off as every
// room starts (0EC8:00BE). `wolke.pic` kept off the screen, the palette's first 384 bytes -- entries 0..127, the
// room's -- saved and put back over its own (the copy's count bytes, 026E:0ED0), so 128..255 wolke's, on the screen at
// once; every (wait + 1)th step its offset `step` on, mod 320 (319 a pixel the other way: drifting right; 1 left);
// then in rows 32..32+rows-1 every pixel of an entry 120..247 -- the picture's sky, its blue and its clouds -- takes
// wolke's pixel at its column plus the offset, wrapped (its entries 130..148: wolke's own colours, as extracted).
// Below those rows the sky's pixels stay, in wolke's colours where their entry is 128 or more. The pictures only as
// extracted, so their sky by its colours (WOLK_SKY) -- no other pixel of them has one (the Pilsstube's one pixel of
// 127, white as its 143, left out). The people cut out over it are left whole (README "Changed from the original").
//
// Its pace the machine's: the main loop (0EC8:01A9) one frame a pass, the frame (0622 -> 06F0) waiting for the retrace
// (026E:0E89, no other delay), so the `wait` passes the offset stays one retrace each, then the copy -- 28,480 pixels at
// 7 to 9 instructions, some 225,000 instructions: at DOSBox's 3,000 a millisecond (its default for real mode) 75 ms,
// so the next pass 6 retraces on: a pixel every wait + 6 retraces, 7 a second at the LBS-Zentrale (on a fast machine
// every wait + 1, 14) -- the user's, 2026-12-22: the original's clouds, not the real sky; not as fast as 14, as in
// DOSBox.

import { TICK_MS } from './vga.js';

/** By picture: [r, g, b] of each of its sky entries (120..247, used in rows 32..143), then wolke's colour of that entry
 *  (128 and up; none under). */
export const WOLK_SKY = {
    'jobmit.pic': [[36, 170, 231, 36, 170, 231], [57, 178, 231, 73, 219, 251], [81, 186, 235, 85, 227, 255], [105, 194, 239, 109, 231, 255], [150, 215, 243, 158, 239, 255], [174, 223, 247, 178, 243, 255], [202, 235, 247, 202, 247, 255], [227, 243, 251, 227, 251, 255], [255, 255, 255, 255, 255, 255]],
    'sparmit.pic': [[36, 170, 231, 36, 170, 231], [61, 178, 231, 36, 182, 239], [89, 190, 235, 36, 198, 247], [117, 202, 239, 36, 219, 255], [146, 210, 243, 85, 227, 255], [162, 219, 243, 109, 231, 255], [174, 223, 247, 134, 235, 255], [206, 235, 247, 178, 243, 255], [223, 243, 251, 202, 247, 255], [255, 255, 255, 255, 255, 255]],
    'jobnah.pic': [[36, 170, 231, 36, 170, 231], [57, 178, 231, 73, 219, 251], [81, 186, 235, 85, 227, 255], [105, 194, 239, 109, 231, 255], [125, 206, 239, 134, 235, 255], [150, 215, 243, 158, 239, 255], [174, 223, 247, 178, 243, 255], [202, 235, 247, 202, 247, 255], [227, 243, 251, 227, 251, 255], [255, 255, 255, 255, 255, 255]],
    'sparnah.pic': [[36, 170, 231, 36, 170, 231], [61, 178, 231, 36, 182, 239], [77, 186, 235, 36, 190, 243], [105, 194, 239, 36, 206, 251], [134, 206, 239, 73, 219, 251], [146, 210, 243, 85, 227, 255], [174, 223, 247, 134, 235, 255], [206, 235, 247, 178, 243, 255], [223, 243, 251, 202, 247, 255], [255, 255, 255, 255, 255, 255]],
    'wald.pic': [[57, 178, 231, 36, 182, 239], [69, 186, 235, 36, 190, 243], [97, 194, 239, 36, 206, 251], [125, 206, 239, 73, 219, 251], [142, 210, 243, 85, 227, 255], [174, 223, 247, 134, 235, 255], [202, 235, 247, 178, 243, 255], [219, 243, 251, 202, 247, 255], [227, 255, 255, 255, 255, 255]],
    'pils.pic': [[77, 186, 235, 36, 190, 243], [89, 190, 235, 36, 198, 247], [105, 194, 239, 36, 206, 251], [117, 202, 239, 36, 219, 255], [134, 206, 239, 73, 219, 251], [146, 210, 243, 85, 227, 255], [162, 219, 243, 109, 231, 255], [174, 223, 247, 134, 235, 255], [190, 231, 247, 158, 239, 255], [206, 235, 247, 178, 243, 255], [223, 243, 251, 202, 247, 255], [235, 247, 251, 227, 251, 255], [255, 255, 255, 255, 255, 255]],
    'ruinen.pic': [[85, 162, 239, 36, 170, 231], [109, 174, 239, 36, 190, 243], [125, 182, 243, 36, 206, 251], [150, 194, 247, 85, 227, 255], [158, 198, 247, 109, 231, 255], [166, 206, 247, 134, 235, 255], [182, 215, 251, 178, 243, 255], [202, 227, 255, 227, 251, 255], [239, 243, 255, 255, 255, 255]],
    'vulcano.pic': [[36, 170, 231, 36, 170, 231], [61, 178, 231, 36, 182, 239], [89, 190, 235, 36, 198, 247], [105, 194, 239, 36, 206, 251], [117, 202, 239, 36, 219, 255], [146, 210, 243, 85, 227, 255], [162, 219, 243, 109, 231, 255], [174, 223, 247, 134, 235, 255], [206, 235, 247, 178, 243, 255], [223, 243, 251, 202, 247, 255], [255, 255, 255, 255, 255, 255]]
};

/** The retraces the copy of the clouds takes (DOSBox's pace): a step every `wait` + this. */
export const WOLK_COPY = 6;

/** wolke's offset at `ms` (a clock in milliseconds) for `wolk` ({ rows, wait, step }). */
export function wolkOffset(ms, wolk) {
  const steps = Math.floor(ms / (TICK_MS * (wolk.wait + WOLK_COPY)));
  return (((steps * wolk.step) % 320) + 320) % 320;
}

/** A picture's sky as places and colours: `px` its RGBA (320 x 200), `cols` its WOLK_SKY entry -- { at, to }: each sky
 *  pixel's place from row 32 on (row * 320 + x, rows 32..143), wolke's colour there as 0xRRGGBB (-1: none). */
export function wolkMask(px, cols) {
  const key = (r, g, b) => (r << 16) | (g << 8) | b;
  const sky = new Map(cols.map((c) => [key(c[0], c[1], c[2]), c.length > 3 ? key(c[3], c[4], c[5]) : -1]));
  const at = [], to = [];
  for (let i = 0; i < 320 * 112; i++) {
    const j = (i + 32 * 320) * 4, c = sky.get(key(px[j], px[j + 1], px[j + 2]));
    if (c !== undefined) { at.push(i); to.push(c); }
  }
  return { at: Int32Array.from(at), to: Int32Array.from(to) };
}

/** The clouds drawn into `out` (RGBA, 320 x 112: rows 32..143) at offset `off`: in the first `rows` rows each sky
 *  pixel wolke's (`clouds`, RGBA 320 x 200) at its column plus the offset, wrapped; under them the sky in wolke's
 *  colours where it has one; the rest left as it is. */
export function wolkFill(out, clouds, mask, off, rows) {
  const { at, to } = mask, n = Math.min(rows, 112);
  for (let k = 0; k < at.length; k++) {
    const i = at[k], x = i % 320, y = (i - x) / 320, t = i * 4;
    if (y < n) { const s = ((y + 32) * 320 + ((x + off) % 320)) * 4; out[t] = clouds[s]; out[t + 1] = clouds[s + 1]; out[t + 2] = clouds[s + 2]; out[t + 3] = 255; }
    else if (to[k] >= 0) { out[t] = to[k] >> 16; out[t + 1] = (to[k] >> 8) & 255; out[t + 2] = to[k] & 255; out[t + 3] = 255; }
  }
}
