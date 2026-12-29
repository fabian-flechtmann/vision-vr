// Logical (GAMES\LOG.EXE, "Der LOGICAL-Automat von Rainbow Arts", the games
// hall's hot spot 5): Rainbow Arts' Logical (1991, Christoph Oelckers) in a
// five-level version. Marbles roll along the rail at the top and drop into
// the spinners below; the right button turns a spinner, the left one shoots
// a marble out of it through the pipes into the next. Four marbles of one
// colour in a spinner clear it; a level is done when every spinner is clear.
// Ported line for line from the unpacked image (tools/extractarcade.py):
// addresses are image offsets in segment 0000, DS 43B3. docs/arcade/logical.md.
//
// Not the Rock* library: its own graphics routines are near, in the code
// segment (4D9A..4F08, the marble blitters 3F4F..4D4C); segment 04F0 is
// Borland's small runtime (setmem 000C, mouse range 0020, kbhit 0044, file
// calls 0068..0096, mouse position 00AA, srand 00D3, rand 00E4, itoa 018C,
// ltoa 01D3). The program never calls int 10h and writes the DAC through
// 3C8h/3C9h itself; it has a mouse handler (int 33h 0Ch, 3D07) and plays
// with the keyboard (2567) only without a mouse. No sound at all: no
// FXDRIVER, no port 61h.
//
// Data (DS): [0] the work picture's segment (2452, the title picture at
// first), [2] the graphics sheet (14B2), [4] / [6] the marbles clipped in
// the pipes (3972 / 33F2), font and frame pieces in segment 0512; [000A]
// the palette (0530 the title's, 07E4 the game's, 64 colours); [000E] lives,
// [010E] the score (long), [0012] the high score (long) and [0016] the games
// played -- the 6 bytes of SAVE\LOGICAL.INF. The levels: 058C + level * 100
// (40 cells of type and parameter from +2, the time at +52h and +51h, the
// name from +53h); the cells as played: types 14C1, parameters 1498, the
// spinners' slots 1470 (top), 1420 (left), 13F8 (right), 1448 (bottom), done
// 13A8, turning 13D0. Marbles 0..4 (0 the one on the rail): x 1566 (word), y
// 1560, colour 1546, dx 1541, dy 153C, cell 1537, in play 14FC, last drawn
// at 1556 / 1550; [1502] how many in the pipes. Cell geometry: x 02F0, right
// 0342, centre 0392 (words), y 03E2, bottom 040B, centre 0433.

import { startArcade } from './lib-arcade.js';
import { host } from '../berufe/vga.js';

const A000 = 0xa000;
const FONT = 0x0512;            // the font and frame pieces (image 5120)
const NONE = 0xffff;

// The unrolled marble blitters, each a list of (offset, bytes) runs copied
// from source + offset to destination + offset (both move together in all
// of them). Generated from the code by a trace of its movsb / movsw and
// pointer adds (3F4F the marble's background back from [0], 3FDE the
// cursor's, 4112 the cursor from the sheet, 425A the time bar's end, 4298
// a marble from the sheet, 4343 a slot's marble, 460E a whole marble from
// [4] / [6], 445C..45F2 cut at the bottom / top, 46CF..49C1 at the right,
// 4A1D..4D19 at the left -- a marble going into or out of a pipe).
const BLIT = {
  0x3f4f: [2, 6, 321, 8, 640, 10, 960, 10, 1280, 10, 1600, 10, 1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x3fde: [0, 1, 7, 1, 14, 1, 321, 1, 327, 1, 333, 1, 642, 1, 646, 3, 652, 1, 963, 1, 966, 3, 971, 1, 1284, 1,
    1286, 3, 1290, 1, 1605, 5, 1922, 11, 2240, 15, 2562, 11, 2885, 5, 3204, 1, 3206, 3, 3210, 1, 3523, 1, 3526, 3,
    3531, 1, 3842, 1, 3846, 3, 3852, 1, 4161, 1, 4167, 1, 4173, 1, 4480, 1, 4487, 1, 4494, 1],
  0x425a: [0, 1, 319, 3, 638, 5],
  0x4343: [2, 4, 321, 6, 640, 8, 960, 8, 1280, 8, 1600, 8, 1920, 8, 2241, 6, 2562, 4],
  0x445c: [2, 6, 321, 8, 640, 10, 960, 10, 1280, 10, 1600, 10, 1920, 10, 2240, 10, 2561, 8],
  0x4485: [2, 6, 321, 8, 640, 10, 960, 10, 1280, 10, 1600, 10, 1920, 10, 2240, 10],
  0x44a7: [2, 6, 321, 8, 640, 10, 960, 10, 1280, 10, 1600, 10, 1920, 10],
  0x44c6: [2, 6, 321, 8, 640, 10, 960, 10, 1280, 10, 1600, 10],
  0x44e2: [2, 6, 321, 8, 640, 10, 960, 10, 1280, 10],
  0x44fb: [2, 6, 321, 8, 640, 10, 960, 10],
  0x4512: [2, 6, 321, 8, 640, 10],
  0x4526: [2, 6, 321, 8],
  0x4537: [2, 6],
  0x4545: [321, 8, 640, 10, 960, 10, 1280, 10, 1600, 10, 1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x4573: [640, 10, 960, 10, 1280, 10, 1600, 10, 1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x4585: [960, 10, 1280, 10, 1600, 10, 1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x4597: [1280, 10, 1600, 10, 1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x45a9: [1600, 10, 1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x45bb: [1920, 10, 2240, 10, 2561, 8, 2882, 6],
  0x45cd: [2240, 10, 2561, 8, 2882, 6],
  0x45df: [2561, 8, 2882, 6],
  0x45f2: [2882, 6],
  0x46cf: [2, 6, 321, 8, 640, 9, 960, 9, 1280, 9, 1600, 9, 1920, 9, 2240, 9, 2561, 8, 2882, 6],
  0x4740: [2, 6, 321, 7, 640, 8, 960, 8, 1280, 8, 1600, 8, 1920, 8, 2240, 8, 2561, 7, 2882, 6],
  0x47ab: [2, 5, 321, 6, 640, 7, 960, 7, 1280, 7, 1600, 7, 1920, 7, 2240, 7, 2561, 6, 2882, 5],
  0x4814: [2, 4, 321, 5, 640, 6, 960, 6, 1280, 6, 1600, 6, 1920, 6, 2240, 6, 2561, 5, 2882, 4],
  0x4875: [2, 3, 321, 4, 640, 5, 960, 5, 1280, 5, 1600, 5, 1920, 5, 2240, 5, 2561, 4, 2882, 3],
  0x48d4: [2, 2, 321, 3, 640, 4, 960, 4, 1280, 4, 1600, 4, 1920, 4, 2240, 4, 2561, 3, 2882, 2],
  0x492b: [2, 1, 321, 2, 640, 3, 960, 3, 1280, 3, 1600, 3, 1920, 3, 2240, 3, 2561, 2, 2882, 1],
  0x4980: [321, 1, 640, 2, 960, 2, 1280, 2, 1600, 2, 1920, 2, 2240, 2, 2561, 1],
  0x49c1: [640, 1, 960, 1, 1280, 1, 1600, 1, 1920, 1, 2240, 1],
  0x4a1d: [2, 6, 321, 8, 641, 9, 961, 9, 1281, 9, 1601, 9, 1921, 9, 2241, 9, 2561, 8, 2882, 6],
  0x4a8e: [2, 6, 322, 7, 642, 8, 962, 8, 1282, 8, 1602, 8, 1922, 8, 2242, 8, 2562, 7, 2882, 6],
  0x4af9: [3, 5, 323, 6, 643, 7, 963, 7, 1283, 7, 1603, 7, 1923, 7, 2243, 7, 2563, 6, 2883, 5],
  0x4b64: [4, 4, 324, 5, 644, 6, 964, 6, 1284, 6, 1604, 6, 1924, 6, 2244, 6, 2564, 5, 2884, 4],
  0x4bc7: [5, 3, 325, 4, 645, 5, 965, 5, 1285, 5, 1605, 5, 1925, 5, 2245, 5, 2565, 4, 2885, 3],
  0x4c28: [6, 2, 326, 3, 646, 4, 966, 4, 1286, 4, 1606, 4, 1926, 4, 2246, 4, 2566, 3, 2886, 2],
  0x4c81: [7, 1, 327, 2, 647, 3, 967, 3, 1287, 3, 1607, 3, 1927, 3, 2247, 3, 2567, 2, 2887, 1],
  0x4cd8: [328, 1, 648, 2, 968, 2, 1288, 2, 1608, 2, 1928, 2, 2248, 2, 2568, 1],
  0x4d19: [649, 1, 969, 1, 1289, 1, 1609, 1, 1929, 1, 2249, 1],
};
BLIT[0x4112] = BLIT[0x3fde];    // the cursor: the same shape
BLIT[0x4298] = BLIT[0x3f4f];    // a marble: the same shape
BLIT[0x460e] = BLIT[0x3f4f];
BLIT[0x4606] = BLIT[0x460e];    // 4606: 460E from [6] (in the tables at DS:0D6C..)
BLIT[0x460b] = BLIT[0x460e];    // 460B: 460E from [4]
BLIT[0x4d4c] = [];              // nothing (the marble is all in the pipe)
for (const e of [0x46cf, 0x4740, 0x47ab, 0x4814, 0x4875, 0x48d4, 0x492b, 0x4980, 0x49c1, 0x4a1d, 0x4a8e, 0x4af9,
  0x4b64, 0x4bc7, 0x4c28, 0x4c81, 0x4cd8, 0x4d19, 0x445c, 0x4485, 0x44a7, 0x44c6, 0x44e2, 0x44fb, 0x4512, 0x4526,
  0x4537, 0x4545, 0x4573, 0x4585, 0x4597, 0x45a9, 0x45bb, 0x45cd, 0x45df, 0x45f2]) if (!BLIT[e]) throw new Error(`blit ${e}`);

/** SAVE\LOGICAL.INF: the high score (long) and the games played, 6 bytes at DS:0012, in the browser. */
class InfFile {
  constructor() { this.key = 'arcade.logical.inf'; }
  read() {
    try {
      const s = globalThis.localStorage?.getItem(this.key);
      return s && /^[0-9a-f]{12}$/.test(s) ? s.match(/../g).map((h) => parseInt(h, 16)) : null;
    } catch { return null; }
  }
  write(bytes) {
    try { globalThis.localStorage?.setItem(this.key, bytes.map((b) => b.toString(16).padStart(2, '0')).join('')); } catch { /* */ }
  }
}

export const port = {
  /** For the tab: the high score in SAVE\LOGICAL.INF (a long, little-endian, at its start), and forgetting it. */
  high: {
    read() { const b = new InfFile().read(); return b ? ((b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] << 24)) >>> 0) : null; },
    reset() { try { globalThis.localStorage?.removeItem(new InfFile().key); } catch { /* */ } },
  },
  async start(args) {
    const g = await startArcade(args, 'logical');
    const { mem, ds, screen, keys } = g;
    const B = (o) => ds.u8(o & 0xffff);
    const SB = (o) => ds.s8(o & 0xffff);
    const W = (o) => ds.u16(o & 0xffff);
    const SW = (o) => ds.s16(o & 0xffff);
    const setB = (o, v) => ds.w8(o & 0xffff, v & 0xff);
    const setW = (o, v) => ds.w16(o & 0xffff, v & 0xffff);
    const s16 = (v) => (v << 16) >> 16;
    const STACK = g.info.ss;                    // 4516: the program's stack, for its local buffers
    const q = new URLSearchParams(globalThis.location?.search || '');
    const hasMouse = q.get('amouse') !== '0';   // a test's `amouse=0`: no driver (int 33h 00h gives 0)
    const inf = new InfFile();
    const state = { phase: 'start', level: 0, result: 0, frames: 0, beaten: 0 };

    // ---- the screen ------------------------------------------------------

    /** (y << 6) + (y << 8) + x, y's low byte for the second (the row of every routine). */
    const lin = (y, x) => (((y << 6) + ((y & 0xff) << 8) + x) & 0xffff);
    const runs = (addr, dst, di, src, si) => {
      const r = BLIT[addr];
      for (let k = 0; k < r.length; k += 2) {
        for (let j = 0, o = r[k]; j < r[k + 1]; j++) mem.w8(dst, (di + o + j) & 0xffff, mem.u8(src, (si + o + j) & 0xffff));
      }
    };

    // 4DAB / 4DB0 copy(sx, sy, w, h, x, y): a block from the sheet [2] to
    // [0] / the screen, w / 2 words a row (4DBF); 4D9A the same from the
    // font segment to [0].
    const copyWords = (dst, src, sx, sy, w, h, x, y) => {
      let si = lin(sy, sx);
      let di = lin(y, x);
      const n = (w & 0xffff) >> 1;
      for (let r = (h & 0xffff) || 0x10000; r > 0; r--) {
        for (let k = 0; k < n * 2; k++) mem.w8(dst, (di + k) & 0xffff, mem.u8(src, (si + k) & 0xffff));
        si = (si + 0x140) & 0xffff;
        di = (di + 0x140) & 0xffff;
      }
    };
    const toWork = (sx, sy, w, h, x, y) => copyWords(W(0), W(2), sx, sy, w, h, x, y);      // 4DAB
    const toScreen = (sx, sy, w, h, x, y) => copyWords(A000, W(2), sx, sy, w, h, x, y);    // 4DB0
    const fontToWork = (sx, sy, w, h, x, y) => copyWords(W(0), FONT, sx, sy, w, h, x, y);  // 4D9A
    // 4E3D transparent(sx, sy, w, h, x, y): 0 is not drawn; h a byte. 4E16
    // from the font to [0], 4E28 from the sheet to [0], 4E2D to the screen.
    const transparent = (dst, src, sx, sy, w, h, x, y) => {
      let si = lin(sy, sx);
      let di = lin(y, x);
      for (let r = (h & 0xff) || 0x100; r > 0; r--) {
        for (let k = 0, n = (w & 0xffff) || 0x10000; k < n; k++) {
          const c = mem.u8(src, (si + k) & 0xffff);
          if (c) mem.w8(dst, (di + k) & 0xffff, c);
        }
        si = (si + 0x140) & 0xffff;
        di = (di + 0x140) & 0xffff;
      }
    };
    const fontMask = (sx, sy, w, h, x, y) => transparent(W(0), FONT, sx, sy, w, h, x, y);   // 4E16
    const maskWork = (sx, sy, w, h, x, y) => transparent(W(0), W(2), sx, sy, w, h, x, y);   // 4E28
    const maskScreen = (sx, sy, w, h, x, y) => transparent(A000, W(2), sx, sy, w, h, x, y); // 4E2D
    // 4E9D shadow(sx, sy, w, h, x, y): where the sheet's pixel has bit 5
    // clear, bit 5 set in [0] (the palette's darker half).
    const shadow = (sx, sy, w, h, x, y) => {
      const dst = W(0);
      const src = W(2);
      let si = lin(sy, sx);
      let di = lin(y, x);
      for (let r = (h & 0xffff) || 0x10000; r > 0; r--) {
        for (let k = 0, n = (w & 0xffff) || 0x10000; k < n; k++) {
          const a = (di + k) & 0xffff;
          mem.w8(dst, a, mem.u8(dst, a) | (~mem.u8(src, (si + k) & 0xffff) & 0x20));
        }
        si = (si + 0x140) & 0xffff;
        di = (di + 0x140) & 0xffff;
      }
    };
    // 3DBE: the font to [0], colour 1Dh as 40h (the text the DAC then fades).
    const fontLit = (sx, sy, w, h, x, y) => {
      const dst = W(0);
      let si = lin(sy, sx);
      let di = lin(y, x);
      for (let r = (h & 0xff) || 0x100; r > 0; r--) {
        for (let k = 0, n = (w & 0xffff) || 0x10000; k < n; k++) {
          const c = mem.u8(FONT, (si + k) & 0xffff);
          mem.w8(dst, (di + k) & 0xffff, c === 0x1d ? 0x40 : c);
        }
        si = (si + 0x140) & 0xffff;
        di = (di + 0x140) & 0xffff;
      }
    };
    /** 40F9 memcpy(dst, src, words): rep movsw. */
    const movsw = (dseg, doff, sseg, soff, n) => {
      for (let k = 0; k < n * 2; k++) mem.w8(dseg, (doff + k) & 0xffff, mem.u8(sseg, (soff + k) & 0xffff));
    };
    /** 04F0:000C setmem(seg:off, len, value). */
    const setmem = (seg, off, len, v) => { for (let k = 0; k < len; k++) mem.w8(seg, (off + k) & 0xffff, v); };
    // 4D76: both pictures cleared (A000, then [0]); 4D87 only [0].
    const clearWork = () => setmem(W(0), 0, 0xfa00, 0);
    const clearBoth = () => { setmem(A000, 0, 0xfa00, 0); clearWork(); };
    const toFront = () => movsw(A000, 0, W(0), 0, 0x7d00);   // 0033 / 0A97 / 0162: [0] to the screen

    // The marble routines: 3F4F(x, y) the background back from [0], 4295
    // (colour, x, y) a marble from the sheet (its offset cs:4286[colour]),
    // 3FDE (x, y) the cursor's background back, 4112 (x, y) the cursor,
    // 4336 / 433B / 4340 (sx, sy, x, y) a slot's marble to [2] / [0] / A000,
    // 425A(seg, off) the time bar's rounded end.
    const unball = (x, y) => runs(0x3f4f, A000, lin(y, x), W(0), lin(y, x));
    const ball = (colour, x, y) => runs(0x4298, A000, lin(y, x), W(2), mem.u16(0, (0x4286 + colour * 2) & 0xffff));
    // (a host drawing the pointer itself -- VR's game room, vga.js `host.own`: the cursor handed to it, not drawn here,
    // nothing under it put back -- over the whole back wall, at the ray each frame, as the jobs' pointers: the user's)
    const uncursor = (x, y) => { if (!host.own) runs(0x3fde, A000, lin(y, x), W(0), lin(y, x)); };
    const cursor = (x, y) => { if (host.own) handCursor(x, y); else runs(0x4112, A000, lin(y, x), W(2), 0x9470); };
    // (the cursor as a cel for the host: 4112's runs read from the sheet -- every pixel they copy its own, colour 0 as
    // 255, the host's transparent; the DAC with 255 as 0's)
    let cursorCel = null;
    const dac = new Uint8Array(768);
    const handCursor = (x, y) => {
      if (!cursorCel) {
        const r = BLIT[0x4112], at = [];
        for (let k = 0; k < r.length; k += 2) for (let j = 0; j < r[k + 1]; j++) { const o = r[k] + j; at.push([o % 320, Math.floor(o / 320), mem.u8(W(2), (0x9470 + o) & 0xffff)]); }
        const w = Math.max(...at.map((a) => a[0])) + 1, h = Math.max(...at.map((a) => a[1])) + 1, px = new Uint8Array(w * h);
        for (const [x, y, v] of at) px[y * w + x] = v || 255;
        cursorCel = { w, h, px };
      }
      dac.set(screen.dac); dac.set(screen.dac.subarray(0, 3), 765);
      // (where it is against the pixel pointed at: the board's range keeps it in, the ray may be past it)
      const at = (hasMouse && mouse.at) || { x, y };
      host.pointer = { cel: cursorCel, n: 'logical', dac, ox: x - at.x, oy: y - at.y, t: performance.now() };
    };
    const slotTo = (seg) => (sx, sy, x, y) => runs(0x4343, seg(), lin(y, x), W(2), lin(sy, sx));
    const slotSheet = slotTo(() => W(2));       // 4336
    const slotWork = slotTo(() => W(0));        // 433B
    const slotScreen = slotTo(() => A000);      // 4340
    const barEnd = (seg, off) => runs(0x425a, seg, off, W(2), 0x7502);
    // 460B (src, x, y): from [4]; the tables' entries (4606, 445C..) from [6].
    const pipeBall = (addr, src, x, y) => BLIT[addr] && runs(addr === 0x460b ? 0x460e : addr, A000, lin(y, x), addr === 0x460b ? W(4) : W(6), src);
    // 3E84(x, y): six pixels down to the left, bit 5 set in [0] and on the screen (the marble's timer).
    const tick = (x, y) => {
      let bx = lin(y, x);
      for (let k = 0; k < 6; k++) {
        const c = mem.u8(W(0), bx) | 0x20;
        mem.w8(W(0), bx, c);
        mem.w8(A000, bx, c);
        bx = (bx + 0x13f) & 0xffff;
      }
    };
    // 3EBE(x, y, seg): [0] at half size into seg at x, y (every other pixel and row; 160 x 100).
    const thumb = (x, y, seg) => {
      let si = 0;
      let di = (0x140 * y + x) & 0xffff;
      for (let r = 0; r < 0x64; r++) {
        for (let k = 0; k < 0xa0; k++, si += 2, di++) mem.w8(seg, di & 0xffff, mem.u8(W(0), si & 0xffff));
        si += 0x140;
        di += 0xa0;
      }
    };
    // 3EF5: colour 40h back to 1Dh all over the screen.
    const unlight = () => { for (let i = 0; i < 0xfa00; i++) if (mem.u8(A000, i) === 0x40) mem.w8(A000, i, 0x1d); };

    // The DAC (ports 3C8h / 3C9h): 4D53 64 colours from seg:off; one colour.
    const setPal64 = (seg, off) => { for (let i = 0; i < 0xc0; i++) screen.dac[i] = mem.u8(seg, off + i) & 63; };
    const setColour = (i, r, gg, b) => { screen.dac[i * 3] = r & 63; screen.dac[i * 3 + 1] = gg & 63; screen.dac[i * 3 + 2] = b & 63; };
    const fadeTo = function* (di) {
      // [000A]'s palette * di / 64 (imul, idiv by 40h) into a buffer, the retrace, the DAC.
      const pal = W(0xa);
      const tmp = [];
      for (let si = 0; si < 0xc0; si++) tmp.push(Math.trunc(B(pal + si) * di / 0x40));
      yield;
      for (let i = 0; i < 0xc0; i++) screen.dac[i] = tmp[i] & 63;
    };
    const fadeIn = function* () { for (let di = 0; di <= 0x40; di++) yield* fadeTo(di); };     // 3B96
    const fadeOut = function* () { for (let di = 0x40; di >= 0; di--) yield* fadeTo(di); };    // 3BE5
    // 0485 / 04CC: colour 40h (the summary's text) a grey from [pal + 9] up
    // to [pal + 57h] / down, a step every two retraces.
    const lightUp = function* () {
      const bx = W(0xa);
      for (let cl = B(bx + 9), ch = B(bx + 0x57); cl <= ch; cl = (cl + 1) & 0xff) {
        setColour(0x40, cl, cl, cl);
        yield; yield;
        if (cl === 0xff) break;
      }
    };
    const lightDown = function* () {
      const bx = W(0xa);
      for (let ch = B(bx + 9), cl = B(bx + 0x57); cl >= ch; cl = (cl - 1) & 0xff) {
        setColour(0x40, cl, cl, cl);
        yield; yield;
        if (cl === 0) break;      // jae with ch 0 would never end; the palettes have 20h
      }
    };

    // ---- text --------------------------------------------------------------

    /** 02F4 text(x, y, seg:off): the 8 x 7 font, [010A] apart; via 3DBE (lit) once [010C] is set. */
    const text = (x, y, seg, off) => {
      let si = x;
      for (;;) {
        let bx = mem.u8(seg, off & 0xffff);
        off++;
        if (!bx) return;
        let cx = 0xa1;
        if (bx >= 0x41 && bx <= 0x5a) bx -= 0x40;
        else if (bx >= 0x61 && bx <= 0x7a) bx -= 0x60;
        else if (bx >= 0x30 && bx <= 0x3a) bx -= 0x15;
        else if (bx === 0x21) bx = 0x26;
        else if (bx === 0x3f) bx = 0x27;
        else if (bx === 0x20) bx = 0;
        else if (bx === 0x2d) { bx = 0x26; cx = 0x9a; }
        else if (bx === 0x25) { bx = 0x27; cx = 0x9a; }
        else if (bx === 0x2b) { bx = 0x26; cx = 0x93; }
        else if (bx === 0x2a) { bx = 0x27; cx = 0x93; }
        else if (bx === 0x3d) { bx = 0x27; cx = 0x8c; }
        else bx = 0;
        const ax = (bx * 8) & 0xffff;
        if (W(0x10c) === 0) fontToWork(ax, cx, 8, 7, si, y);
        else fontLit(ax, cx, 8, 7, si, y);
        si = (si + W(0x10a)) & 0xffff;
      }
    };
    /** 03E0 bigText(x, y, seg:off): the 16 x 16 font, transparent, into [0]. */
    const bigText = (x, y, seg, off) => {
      let si = x;
      for (;;) {
        let bx = mem.u8(seg, off & 0xffff);
        off++;
        if (!bx) return;
        let cx = 0xa8;
        if (bx >= 0x41 && bx <= 0x5a) bx -= 0x40;
        else if (bx >= 0x61 && bx <= 0x7a) bx -= 0x60;
        else if (bx >= 0x30 && bx <= 0x39) bx -= 0x15;
        else if (bx === 0x20) bx = 0;
        else if (bx === 0x21) bx = 0x25;
        else if (bx === 0x2e) bx = 0x27;
        else if (bx === 0x2c) bx = 0x26;
        else bx = 0;
        bx = (bx * 0x10) & 0xffff;
        if (s16(bx) >= 0x140) { bx -= 0x140; cx += 0x10; }
        fontMask(bx, cx, 0x10, 0x10, si, y);
        si = (si + 0x10) & 0xffff;
      }
    };
    /** 04F0:010A __longtoa: the digits (radix, signed) and a NUL to seg:off. */
    const longtoa = (value, seg, off, radix, signed) => {
      if (radix > 0x24 || radix < 2) { mem.w8(seg, off, 0); return; }
      let v = value >>> 0;
      if (signed && (value | 0) < 0) { mem.w8(seg, off++, 0x2d); v = (-(value | 0)) >>> 0; }
      const digits = [];
      do { digits.push(v % radix); v = Math.floor(v / radix); } while (v);
      for (let i = digits.length - 1; i >= 0; i--) {
        const d = digits[i];
        mem.w8(seg, off++, d < 10 ? d + 0x30 : d - 10 + 0x61);
      }
      mem.w8(seg, off, 0);
    };
    const itoa = (value, seg, off, radix) => longtoa(radix === 10 ? s16(value) : value & 0xffff, seg, off, radix, true);  // 018C
    const ltoa = (value, seg, off, radix) => longtoa(value | 0, seg, off, radix, radix === 10);                         // 01D3

    // ---- input -------------------------------------------------------------

    const mouse = g.mouse({ xScale: 1 });   // its range is in pixels
    const rand = () => g.rand();                 // 04F0:00E4 (also through [02EC])
    const kbhit = () => keys.hit();              // 04F0:0044: int 16h 01h
    const getkey = () => keys.get();             // int 16h 00h
    const flushKeys = () => { while (kbhit()) getkey(); };
    // The shift keys in 0040:0017 (the keyboard play's shots, 2652..).
    const shift = (e) => {
      if (e.key !== 'Shift') return;
      const bit = e.code === 'ShiftRight' ? 1 : 2;
      const f = mem.u8(0x40, 0x17);
      mem.w8(0x40, 0x17, e.type === 'keydown' ? f | bit : f & ~bit);
    };
    document.addEventListener('keydown', shift);
    document.addEventListener('keyup', shift);
    const stopInput = () => {
      mouse.dispose();
      document.removeEventListener('keydown', shift);
      document.removeEventListener('keyup', shift);
    };

    // 3D1B: int 33h 00h; with a driver [0516] = [0517] = 1, the handler
    // (0Ch, mask 1Fh, 3D07), [051C] = 0, the position (03h) to [0518] / [051A].
    const mouseInit = () => {
      if (!hasMouse) return;
      setB(0x516, 1);
      setB(0x517, 1);
      mouse.handler = (bl, cx, dx) => { setB(0x51c, bl); setW(0x51a, dx); setW(0x518, cx); };   // 3D07
      setB(0x51c, 0);
      setW(0x518, mouse.x);
      setW(0x51a, mouse.y);
    };
    // 04F0:0020 (y max, x max, y min, x min): int 33h 08h, then 07h.
    const mouseRange = (ymax, xmax, ymin, xmin) => { if (hasMouse) { mouse.rangeY(ymin, ymax); mouse.rangeX(xmin, xmax); } };
    // 04F0:00AA (y, x): [051A] / [0518], and int 33h 04h with them * 8 unless [0010].
    const mousePos = (y, x) => {
      setW(0x51a, y);
      setW(0x518, x);
      if (B(0x10) === 0) { y = (y << 3) & 0xffff; x = (x << 3) & 0xffff; }
      if (hasMouse) mouse.setPos(x, y);
    };

    // ---- the level -----------------------------------------------------------

    const cx0 = (c) => W(0x2f0 + c * 2);         // a cell's left, top, centre
    const cy0 = (c) => B(0x3e2 + c);

    // 0C7D: the level's state cleared (13A8..161F), [1620] 0, [1530] 1518h.
    const initLevel = () => {
      setmem(ds.seg, 0x13a8, 0x1620 - 0x13a8, 0);
      setB(0x1620, 0);
      setW(0x1530, 0x1518);
    };

    // 3248 drawCell(type, cell): its tile into [0], the pipes' open ends
    // closed where the neighbour does not connect, and what is on it.
    const drawCell = (di, si) => {
      const x = cx0(si);
      const y = cy0(si);
      const kind = B(0x4f4 + di);
      switch (kind) {
        case 0: toWork((rand() % 3) * 0x28, 0, 0x24, 0x24, x, y); break;            // 326A: three plain tiles
        case 1: toWork((rand() & 1) * 0x28 + 0xc8, 0, 0x24, 0x24, x, y); break;      // 3299
        case 2: toWork((rand() & 1) * 0x28 + 0x78, 0, 0x24, 0x24, x, y); break;      // 32C5
        case 3: toWork(0x118, 0, 0x24, 0x24, x, y); break;                         // 32F1
        default: toWork(B(0x509 + kind), 0x26, 0x24, 0x24, x, y);                    // 3311
      }
      if (si === 0x28) return;
      const below = () => B(W(0x160e) + si * 2 + 0x10);   // the level's type of the cell below
      const right = () => B(W(0x160e) + si * 2 + 2);       // and of the one to the right
      if (di === 0xe || di === 0xf || di === 0x11) {      // 3343: the top
        if (si < 8 || B(0x45b + B(si + 0x14b9)) === 0) toWork(0, 0, 0x24, 0xa, x, y);
      }
      if (di === 0xe || di === 0xf || di === 0x10) {      // 338B: the bottom
        if (si > 0x1f || B(0x474 + below()) === 0) toWork(0, 0x1a, 0x24, 0xa, x, y + 0x1a);
      }
      if (di === 0xe || di === 0x10 || di === 0x11) {     // 33E0: the left
        if ((si & 7) === 0 || B(0x4a6 + B(si + 0x14c0)) === 0) toWork(0, 0, 0xa, 0x24, x, y);
      }
      if (di === 0xf || di === 0x10 || di === 0x11) {     // 3429: the right
        if ((si & 7) === 7 || B(0x48d + right()) === 0) toWork(0x1a, 0, 0xa, 0x24, x + 0x1a, y);
      }
      if (di === 9 || di === 0xa) {                       // 3484: up and down
        if (si > 0x1f || B(0x4bf + below()) === 0) toWork(0, 0x1a, 0x24, 0xa, x, y + 0x1a);
        if (si < 8 || B(0x4bf + B(si + 0x14b9)) === 0) toWork(0, 0, 0x24, 0xa, x, y);
      }
      if (di === 8 || di === 0xa) {                       // 3509: left and right
        if ((si & 7) === 0 || B(0x4d8 + B(si + 0x14c0)) === 0) toWork(0, 0, 0xa, 0x24, x, y);
        if ((si & 7) === 7 || B(0x4d8 + right()) === 0) toWork(0x1a, 0, 0xa, 0x24, x + 0x1a, y);
      }
      // 3595: by type (the table at 3931).
      switch (di) {
        case 5: case 6: case 7:                           // 35A9: a colour filter
          shadow(0x60, 0x8f, 0x16, 0x16, x + 0xa, y + 0xa);
          maskWork(0x40, 0x8f, 0x16, 0x16, x + 7, y + 7);
          maskWork(B(si + 0x1498) * 16 + 0x90, 0x79, 9, 9, x + 0xe, y + 0xe);
          break;
        case 8: shadow(0xe0, 0x8f, 0x16, 0x16, x + 0xa, y + 0xa); maskWork(0x80, 0x8f, 0x16, 0x16, x + 7, y + 7); break;  // 362B
        case 9: shadow(0xe0, 0x8f, 0x16, 0x16, x + 0xa, y + 0xa); maskWork(0xa0, 0x8f, 0x16, 0x16, x + 7, y + 7); break;  // 367D
        case 10: shadow(0xe0, 0x8f, 0x16, 0x16, x + 0xa, y + 0xa); maskWork(0xc0, 0x8f, 0x16, 0x16, x + 7, y + 7); break; // 36CF
        case 11: case 12: case 13:                        // 3721: a colour changer
          shadow(0x132, 0xbb, 0xc, 0xc, x + 0xf, y + 0xf);
          maskWork(B(si + 0x1498) * 16 + 0x30, 0x6e, 0xc, 0xc, x + 0xc, y + 0xc);
          break;
        case 14: case 15: case 16: case 17:               // 383A: a one-way arrow
          shadow(0x12c, 0xb4, 0x12, 0x12, x + 0xc, y + 0xc);
          toWork(0xf0, 0x26, 0x12, 0x12, x + 9, y + 9);
          toWork(B(di + 0x504), 0x7d, 8, 8, x + 0xe, y + 0xe);
          break;
        case 18: setW(0x161c, si); break;                 // 381C: the marbles-in-play display
        case 19: setW(0x1616, si); break;                 // 3830: the time bar
        case 20: setW(0x161a, si); break;                 // 3826: the colour order
        case 21: {                                        // 377D: the colour sequence (three)
          let c = B(si + 0x1498);
          setB(0x1620, c);
          setW(0x161e, si);
          maskWork(c * 16 + 0x90, 0x79, 9, 9, x + 0xe, y + 5);
          c = (c & 3) + 1;
          maskWork(c * 16 + 0x90, 0x79, 9, 9, x + 0xe, y + 0xe);
          c = (c & 3) + 1;
          maskWork(c * 16 + 0x90, 0x79, 9, 9, x + 0xe, y + 0x17);
          break;
        }
        case 23:                                          // 38B5: the next marble
          setW(0x1612, si);
          shadow(0x12c, 0xb4, 0x12, 0x12, x + 0xc, y + 0xc);
          toWork(0xf0, 0x26, 0x12, 0x12, x + 9, y + 9);
          maskWork(0x40, 0x6e, 0xc, 0xc, x + 0xc, y + 0xc);
          break;
        default: break;                                   // 22 and the rest: nothing
      }
    };

    // 395F: where the pipes meet a spinner: the entries from the rail (types
    // 1, 16h, 18h on the top row), the spinners' sides closed where nothing
    // connects.
    const drawLinks = () => {
      for (let si = 0; si < 8; si++) {
        const t = B(si + 0x14c1);
        if (t === 1 || t === 0x16 || t === 0x18) toWork(0xc0, 0x6a, 0x12, 6, cx0(si) + 9, 0xa);
      }
      for (let si = 0; si < 0x28; si++) {
        if (B(si + 0x14c1) !== 1) continue;
        const x = cx0(si);
        const y = cy0(si);
        if (si >= 8 && B(0x4bf + B(si + 0x14b9)) === 0) toWork(0x118, 0xa7, 0x10, 4, x + 0xa, y);
        if (B(0x4bf + B(si + 0x14c9)) === 0 || si >= 0x20) toWork(0x118, 0xa3, 0x10, 4, x + 0xa, y + 0x20);
        if (B(0x4d8 + B(si + 0x14c0)) === 0 || (si & 7) === 0) toWork(0x118, 0x82, 4, 0x10, x, y + 0xa);
        if (B(0x4d8 + B(si + 0x14c2)) === 0 || (si & 7) === 7) toWork(0x118, 0x92, 4, 0x10, x + 0x20, y + 0xa);
      }
    };

    // 3ABD buildLevel(level): the level's cells into 14C1 / 1498, the
    // spinners' slots empty (others "done"), each cell drawn into [0].
    const buildLevel = (level) => {
      setW(0x160e, 0x58c + level * 100 + 2);
      clearWork();
      toWork(0, 0xaf, 0x120, 0x10, 0x10, 0);           // the rail
      setW(0x1612, NONE); setW(0x161e, NONE); setW(0x161c, NONE); setW(0x161a, NONE); setW(0x1616, NONE);
      setW(0x1614, B(W(0x160e) + 0x50));                 // the time: bar rows
      setW(0x1618, B(W(0x160e) + 0x4f));                 // the marble's timer: retraces a pixel
      for (let k = 0, di = 0; k !== 0x50; k += 2, di++) {
        setB(di + 0x1498, B(W(0x160e) + k + 1));
        const t = B(W(0x160e) + k);
        setB(di + 0x14c1, t);
        const v = t === 1 ? 0 : 1;
        for (const o of [0x13a8, 0x1448, 0x13f8, 0x1420, 0x1470, 0x13d0]) setB(di + o, v);
        drawCell(t, di);
      }
      drawLinks();
      setW(0x4f2, level);
    };

    // 0CA0: a new marble at the rail's right end, its colour the one shown
    // in the next-marble cell (and a new one shown there), else random.
    const newRailBall = () => {
      if (W(0x1612) !== NONE) {
        setB(0x1546, B(0x1610));
        const ax = (rand() & 3) + 1;
        setW(0x1610, ax);
        const c = W(0x1612);
        toWork(ax * 16 + 0x30, 0x6e, 0xc, 0xc, cx0(c) + 0xc, cy0(c) + 0xc);
        toScreen(ax * 16 + 0x30, 0x6e, 0xc, 0xc, cx0(c) + 0xc, cy0(c) + 0xc);
      } else {
        setB(0x1546, (rand() & 3) + 1);
      }
      setW(0x1566, 0x127);
      setB(0x1560, 3);
      setB(0x1550, 3);
      setB(0x1541, 0xff);
      setB(0x153c, 0);
      setW(0x157a, 0);
      setW(0x1574, 0x134);
      toWork(0, 0xaf, 0x120, 0xb, 0x10, 0);
      toScreen(0, 0xaf, 0x120, 0xb, 0x10, 0);
    };

    // 0D86: the colour order's four marbles (14F8 top, 14F9 left, 14FA right, 14FB bottom).
    const drawOrder = () => {
      const di = W(0x161a);
      const one = (o, dx, dy) => {
        const c = B(o);
        maskWork(B(0x2a2 + c), B(0x2a8 + c), 9, 9, cx0(di) + dx, cy0(di) + dy);
        maskScreen(B(0x2a2 + c), B(0x2a8 + c), 9, 9, cx0(di) + dx, cy0(di) + dy);
      };
      one(0x14f9, 5, 0xe);
      one(0x14fa, 0x17, 0xe);
      one(0x14f8, 0xe, 5);
      one(0x14fb, 0xe, 0x17);
    };
    // 0F11: a new order (four random colours); 0F55: none, for 1518h retraces.
    const newOrder = () => {
      setW(0x1530, 0);
      setB(0x14f7, 1);
      for (const o of [0x14f8, 0x14f9, 0x14fa, 0x14fb]) setB(o, (rand() & 3) + 1);
      drawOrder();
    };
    const noOrder = () => {
      setW(0x1530, 0x1518);
      for (const o of [0x14f7, 0x14f8, 0x14f9, 0x14fa, 0x14fb]) setB(o, 0);
      drawOrder();
    };

    // 0F75: the rail's marble a pixel along, turning at x 10h and 127h.
    const moveRail = () => {
      setW(0x1566, W(0x1566) + SB(0x1541));
      if (SB(0x1541) === -1 && W(0x1566) === 0x10) setB(0x1541, 1);
      if (SB(0x1541) === 1 && W(0x1566) === 0x127) setB(0x1541, 0xff);
    };

    // 113B: a free marble (the highest of 1..4), the display's count; 0 when four are out.
    const allocBall = () => {
      if (W(0x1502) === 4) return 0;
      for (let si = 4; si !== 0; si--) {
        if (B(si + 0x14fc) !== 0) continue;
        setB(si + 0x14fc, 1);
        setW(0x1502, W(0x1502) + 1);
        if (SW(0x161c) >= 0) {
          const c = W(0x161c);
          const di = cx0(c) + 7;
          const y = cy0(c) + W(0x1502) * 5 + 4;
          toWork(0xc0, 0x72, 0x16, 3, di, y);
          toScreen(0xc0, 0x72, 0x16, 3, di, y);
        }
        return si;
      }
      return B(0x14fd);   // 11D9: ax is still marble 1's flag (only when [1502] is off)
    };
    // 11DF: the marble gone (into a slot, or out of the board).
    const freeBall = (si) => {
      setB(si + 0x14fc, 0);
      if (SW(0x161c) >= 0) {
        const c = W(0x161c);
        const x = cx0(c) + 7;
        const y = cy0(c) + W(0x1502) * 5 + 4;
        toWork(0xa0, 0x72, 0x16, 3, x, y);
        toScreen(0xa0, 0x72, 0x16, 3, x, y);
      }
      setW(0x1502, W(0x1502) - 1);
    };

    // 0FA5: the rail's marble over a cell's centre: into a spinner's top
    // slot if it is free (and a new one on the rail), or down a pipe (types
    // 16h, 18h) as marble 1, the others moved up, if fewer than 3 are out.
    const dropRail = () => {
      for (let c = 0; c < 8; c++) {
        if (W(0x392 + c * 2) - 5 !== W(0x1566)) continue;
        if (B(0x14c1 + c) === 1) {
          if (B(c + 0x13d0) !== 0) return;
          const bl = B(c + 0x1470);
          if (bl !== 0 && bl < 5) return;
          const si = B(0x1546);
          setB(c + 0x1470, si);
          slotWork(B(0x2a2 + si), 0x79, cx0(c) + 0xe, cy0(c) + 5);
          slotScreen(B(0x2a2 + si), 0x79, cx0(c) + 0xe, cy0(c) + 5);
          newRailBall();
        }
        const t = B(0x14c1 + c);
        if (t === 0x16 || t === 0x18) {
          if (SW(0x1502) > 2) return;
          let si = allocBall();
          if (si === 0) return;
          if (si > 1) {
            for (let di = si * 2; di !== 2; di -= 2, si--) {
              setW(di + 0x1566, W(di + 0x1564));
              setB(si + 0x1560, B(si + 0x155f));
              setB(si + 0x1546, B(si + 0x1545));
              setB(si + 0x1541, B(si + 0x1540));
              setB(si + 0x153c, B(si + 0x153b));
              setB(si + 0x1537, B(si + 0x1536));
              setB(si + 0x14fc, B(si + 0x14fb));
            }
          }
          setB(0x14fd, 1);
          setW(0x1568, W(0x1566));
          setB(0x1561, B(0x1560));
          setB(0x1547, B(0x1546));
          setB(0x1542, 0);
          setB(0x153d, 1);
          setB(0x1538, c);
          newRailBall();
        }
      }
    };

    // 1110: marbles 1..4 a pixel along (dx to x, dy to y).
    const moveBalls = () => {
      for (let si = 1; si <= 4; si++) {
        if (B(si + 0x14fc) === 0) continue;
        setW(0x1566 + si * 2, W(0x1566 + si * 2) + SB(si + 0x1541));
        setB(si + 0x1560, B(si + 0x1560) + B(si + 0x153c));
      }
    };

    // 1257: marble i in its cell: into the next cell at the edges (out of
    // the board: gone), into a spinner's slot (or back if it is full or
    // turning), back from a filter of another colour, and at a cell's centre
    // what the cell does (teleport, change colour, the arrows).
    const step = (di) => {
      const cell = B(0x1537 + di);
      if (B(di + 0x14fc) === 0) return;
      const x = () => SW(0x1566 + di * 2);
      const y = () => B(0x1560 + di);
      const dx = () => SB(0x1541 + di);
      const dy = () => SB(0x153c + di);
      if (dx() === -1 && x() <= s16(W(0x2f0 + cell * 2) - 5)) {
        setB(0x1537 + di, B(0x1537 + di) - 1);
        if ((B(0x1537 + di) & 7) === 7) setB(0x1537 + di, 0x32);
      }
      if (dx() === 1 && x() >= s16(W(0x342 + cell * 2) - 5)) {
        setB(0x1537 + di, B(0x1537 + di) + 1);
        if ((B(0x1537 + di) & 7) === 0) setB(0x1537 + di, 0x32);
      }
      if (dy() === -1 && y() <= B(0x3e2 + cell) - 5) setB(0x1537 + di, B(0x1537 + di) + 0xf8);
      if (dy() === 1 && y() >= B(0x40b + cell) - 5) setB(0x1537 + di, B(0x1537 + di) + 8);
      if (B(0x1537 + di) > 0x27) freeBall(di);
      // 1342: the cell it was in at the start
      if (B(cell + 0x14c1) === 1) {
        const into = (slot, ox, oy) => {
          setB(cell + slot, B(0x1546 + di));
          freeBall(di);
          const c = B(cell + slot);
          slotWork(B(0x2a2 + c), B(0x2a8 + c), cx0(cell) + ox, cy0(cell) + oy);
        };
        const free = (slot) => { const bl = B(cell + slot); return (bl === 0 || bl === 5) && B(cell + 0x13d0) === 0; };
        if (dx() === 1) {                               // 1359: the left slot
          if (W(0x1566 + di * 2) !== ((cx0(cell) + 5) & 0xffff)) return;
          if (free(0x1420)) into(0x1420, 5, 0xe); else setB(0x1541 + di, 0xff);
          return;
        }
        if (dx() === -1) {                              // 1406: the right slot
          if (W(0x1566 + di * 2) !== ((cx0(cell) + 0x16) & 0xffff)) return;
          if (free(0x13f8)) into(0x13f8, 0x17, 0xe); else setB(0x1541 + di, 1);
          return;
        }
        if (dy() === 1) {                               // 14B3: the top slot
          if (y() !== cy0(cell) + 5) return;
          if (free(0x1470)) into(0x1470, 0xe, 5); else setB(0x153c + di, 0xff);
          return;
        }
        if (dy() === -1) {                              // 155D: the bottom slot
          if (y() !== cy0(cell) + 0x16) return;
          if (free(0x1448)) into(0x1448, 0xe, 0x17); else setB(0x153c + di, 1);
          return;
        }
      }
      // 15FD: a filter lets only its colour by, 11 pixels before the centre.
      const t = B(cell + 0x14c1);
      if (t === 5 || t === 6 || t === 7) {
        let hit = s16(W(0x392 + cell * 2) - 5 - dx() * 0xb) === s16(W(0x1566 + di * 2)) && dy() === 0;
        if (!hit) hit = B(0x433 + cell) - 5 - dy() * 0xb === y() && dx() === 0;
        if (hit && B(0x1546 + di) !== B(cell + 0x1498)) {
          setB(0x1541 + di, -dx());
          setB(0x153c + di, -dy());
        }
      }
      // 1695: at the centre.
      if (W(0x1566 + di * 2) !== ((W(0x392 + cell * 2) - 5) & 0xffff)) return;
      if (y() !== B(0x433 + cell) - 5) return;
      const k = t - 8;
      if (k < 0 || k > 0x10) return;
      const jump = (bx) => {
        setB(0x1537 + di, bx);
        setB(0x1560 + di, B(0x433 + bx) - 5);
        setW(0x1566 + di * 2, W(0x392 + bx * 2) - 5);
      };
      const find = (dir, a, b) => {
        for (let n = 0, bx = cell; n < 0x28; n++) {
          bx += dir;
          if (bx >= 0x28) bx = 0;
          if (bx < 0) bx = 0x27;
          const tt = B(bx + 0x14c1);
          if (tt === a || tt === b) { jump(bx); return true; }
        }
        return false;
      };
      switch (t) {
        case 8: case 9: case 10:                          // 16E1: teleport to the next of its kind
          if (dx() === 1 && find(1, 8, 0xa)) return;
          if (dx() === -1 && find(-1, 8, 0xa)) return;
          if (dy() === -1 && find(-1, 9, 0xa)) return;
          if (dy() === 1) find(1, 9, 0xa);
          return;
        case 11: case 12: case 13: setB(0x1546 + di, B(cell + 0x1498)); return;     // 1862
        case 14: setB(0x1541 + di, 1); setB(0x153c + di, 0); return;                 // 187C
        case 15: setB(0x1541 + di, 0xff); setB(0x153c + di, 0); return;              // 1895
        case 16: setB(0x1541 + di, 0); setB(0x153c + di, 0xff); return;              // 18AE
        case 24: if (dy() === 0) return;                                             // 18C7, then
        // falls through
        case 17: case 22: setB(0x1541 + di, 0); setB(0x153c + di, 1); return;        // 18D8: down
        default: return;
      }
    };

    // 1913: the cell under the cursor ([1534] + 8, [1532] + 8), or -1.
    const cellAt = () => {
      let dx = s16(W(0x1534) + 8);
      let si = 0;
      for (let di = 0; di !== 0x10; di += 2, si++) {
        if (SW(0x2f0 + di) < dx && SW(0x342 + di) >= dx) break;
      }
      if (si === 8) return NONE;
      dx = s16(W(0x1532) + 8);
      for (; si < 0x28; si += 8) {
        if (B(0x3e2 + si) < dx && B(0x40b + si) >= dx) return si;
      }
      return NONE;
    };

    // 1970 turn(cell): the right button on a spinner that is not turning:
    // its marbles a quarter round (top from the right, right from the bottom,
    // bottom from the left, left from the top) and the animation (2125). With
    // a mouse [1572] holds it until the button is let go.
    const turn = (si) => {
      if (!(W(0x1572) === 0 || B(0x516) === 0)) return;
      if (!(B(0x1536) & 2)) return;
      if (W(0x150c) !== 0) return;
      if (B(si + 0x13d0) !== 0) return;
      if (B(si + 0x14c1) !== 1) return;
      setB(si + 0x13d0, 1);
      const cl = B(si + 0x1470);
      setB(si + 0x1470, B(si + 0x13f8));
      setB(si + 0x13f8, B(si + 0x1448));
      setB(si + 0x1448, B(si + 0x1420));
      setB(si + 0x1420, cl);
      setW(0x150e, si);
      setW(0x150c, (W(0x150a) & 1) + 0xb);
      if (W(0x158a) === 0) setW(0x1572, 1);
    };

    // 19EB shoot(cell): the left button on a spinner's side: that slot's
    // marble out into the pipe there, if the neighbour takes it ([14F6]
    // holds it until the button is let go).
    const shoot = (cell) => {
      const si = W(0x1534);
      const cy = SW(0x1532);
      if (B(0x14f6) !== 0 && !(B(0x1536) & 1)) setB(0x14f6, 0);
      if (!(B(0x1536) & 1)) return;
      if (B(cell + 0x13d0) !== 0) return;
      if (B(cell + 0x14c1) !== 1) return;
      if (B(0x14f6) !== 0) return;
      setB(0x14f6, 1);
      const x0 = SW(0x2f0 + cell * 2);
      const y0 = B(0x3e2 + cell);
      const sx = s16(si);
      const out = (slot, x, y, dx, dy, ox, oy) => {
        const n = allocBall();
        if (n === 0) return;
        setW(0x1566 + n * 2, x);
        setB(n + 0x1560, y);
        setB(n + 0x1541, dx);
        setB(n + 0x153c, dy);
        setB(n + 0x1546, B(cell + slot));
        if (slot === 0x1470) {                            // 1B07..1B32: the top slot written twice
          setB(cell + slot, B(cell + 0x13a8) ? 5 : 0);
          setB(n + 0x1537, cell);
        } else setB(n + 0x1537, cell);
        setB(cell + slot, B(cell + 0x13a8) ? 5 : 0);
        const c = B(cell + slot);
        slotWork(B(0x2a2 + c), B(0x2a8 + c), cx0(cell) + ox, y0 + oy);
      };
      const ok = (slot) => { const c = B(cell + slot); return c !== 0 && c !== 5; };
      if (x0 + 6 < sx && x0 + 0x10 > sx && y0 - 5 < cy && y0 + 8 > cy) {               // 1A45: the top
        if (cell < 8) return;
        if (B(0x2cc + B(cell + 0x14b9)) === 0) return;
        if (!ok(0x1470)) return;
        out(0x1470, W(0x392 + cell * 2) - 5, y0 + 4, 0, 0xff, 0xe, 5);
        return;
      }
      if (x0 + 6 < sx && x0 + 0x10 > sx && y0 + 0xd < cy && y0 + 0x1b > cy) {          // 1B76: the bottom
        if (cell > 0x1f) return;
        if (B(0x2cc + B(cell + 0x14c9)) === 0) return;
        if (!ok(0x1448)) return;
        out(0x1448, W(0x392 + cell * 2) - 5, y0 + 0x17, 0, 1, 0xe, 0x17);
        return;
      }
      if (x0 - 3 < sx && x0 + 7 > sx && y0 + 4 < cy && y0 + 0x12 > cy) {               // 1C93: the left
        if ((cell & 7) === 0) return;
        if (B(0x2b3 + B(cell + 0x14c0)) === 0) return;
        if (!ok(0x1420)) return;
        out(0x1420, x0 + 4, B(0x433 + cell) - 5, 0xff, 0, 5, 0xe);
        return;
      }
      if (x0 + 0xf < sx && x0 + 0x19 > sx && y0 + 4 < cy && y0 + 0x12 > cy) {          // 1DB1: the right
        if ((cell & 7) === 7) return;
        if (B(0x2b3 + B(cell + 0x14c2)) === 0) return;
        if (!ok(0x13f8)) return;
        out(0x13f8, x0 + 0x17, B(0x433 + cell) - 5, 1, 0, 0x17, 0xe);
      }
    };

    // 1ECE: a spinner with four marbles of one colour (or the colour order's
    // four, or the sequence's colour) is done: its slots 5, the explosion.
    const checkFull = () => {
      let order = 0;
      if (W(0x150a) !== 0) return;
      let si = 0;
      for (; si < 0x28; si++) {
        if (B(si + 0x14c1) !== 1) continue;
        const top = B(si + 0x1470);
        const left = B(si + 0x1420);
        const rt = B(si + 0x13f8);
        const bot = B(si + 0x1448);
        const still = B(si + 0x13d0) === 0;
        if (B(0x14f7) !== 0) {                            // 1EF4: the colour order
          order = 1;
          if (top === B(0x14f8) && left === B(0x14f9) && rt === B(0x14fa) && bot === B(0x14fb) && still) {
            setW(0x29e, W(0x29e) + 1);                    // a colour job
            break;
          }
          continue;
        }
        const al = B(0x1620);
        if (al !== 0) {                                   // 1F45: the sequence
          if (al === top && al === left && al === rt && al === bot && still) {
            setB(0x1620, (al & 3) + 1);
            setW(0x1506, W(0x1506) + 1);
            if (W(0x1506) === 3) setB(0x1620, 0);
            const c = W(0x161e);
            const y = cy0(c) + W(0x1506) * 9 - 4;
            maskWork(0x90, 0x83, 9, 9, cx0(c) + 0xe, y);
            maskScreen(0x90, 0x83, 9, 9, cx0(c) + 0xe, y);
            break;
          }
          continue;
        }
        if (top === 0 || top === 5) continue;             // 1FF3: one colour
        if (left === top && rt === top && bot === top && still) break;
      }
      if (si === 0x28) return;
      for (const o of [0x1470, 0x13f8, 0x1420, 0x1448]) setB(si + o, 5);
      setB(si + 0x13a8, 1);
      setB(si + 0x13d0, 1);
      setW(0x1508, si);
      setW(0x150a, (W(0x150c) & 3) + 0x18);
      if (order) noOrder();
    };

    // 2061: the explosion's frames (sheet 2AE[], 26 x 26) every fourth
    // count down of [150A], the spinner free again at 3.
    const explode = () => {
      const si = W(0x1508);
      const di = W(0x150a);
      if (W(0x150a) === 0) return;
      setW(0x150a, W(0x150a) - 1);
      const k = W(0x150a) - 3;
      if (k < 0 || k > 0x11) return;
      if (k === 0) { setW(0x150a, 0); setB(si + 0x13d0, 0); return; }       // 20F2
      if (k !== 1 && k !== 5 && k !== 9 && k !== 13 && k !== 17) return;
      const bx = (di >> 2) - 1;
      toWork(B(0x2ae + bx), 0x4f, 0x1a, 0x1a, cx0(si) + 5, cy0(si) + 5);
      toScreen(B(0x2ae + bx), 0x4f, 0x1a, 0x1a, cx0(si) + 5, cy0(si) + 5);
    };

    // 2125: the turn's frames: the marbles drawn into the sheet's four
    // turning spinners (at 9, 7, 5, 3), each shown the count after; the
    // cursor again over it.
    const turning = () => {
      const di = W(0x150e);
      if (W(0x150c) === 0) return;
      setW(0x150c, W(0x150c) - 1);
      const k = W(0x150c) - 1;
      if (k < 0 || k > 8) return;
      const balls = (list) => {
        for (const [o, x, y] of list) { const c = B(di + o); slotSheet(B(0x2a2 + c), B(0x2a8 + c), x, y); }
      };
      const show = (sx, sy) => {
        toWork(sx, sy, 0x1a, 0x1a, cx0(di) + 5, cy0(di) + 5);
        toScreen(sx, sy, 0x1a, 0x1a, cx0(di) + 5, cy0(di) + 5);
      };
      switch (k) {
        case 0: setW(0x150c, 0); setB(di + 0x13d0, 0); return;                                    // 24B2
        case 8: balls([[0x1470, 0x31, 0x75], [0x1420, 0x26, 0x70], [0x1448, 0x21, 0x7b], [0x13f8, 0x2c, 0x80]]); return; // 214D
        case 6: balls([[0x1470, 0xf, 0x92], [0x1420, 3, 0x92], [0x1448, 3, 0x9e], [0x13f8, 0xf, 0x9e]]); return;       // 21DE
        case 4: balls([[0x1470, 0x2c, 0x90], [0x1420, 0x21, 0x95], [0x1448, 0x26, 0xa0], [0x13f8, 0x31, 0x9b]]); return; // 2265
        case 2: balls([[0x13f8, 0x12, 0x78], [0x1470, 9, 0x6f], [0x1420, 0, 0x78], [0x1448, 9, 0x81]]); return;       // 22F6
        case 7: show(0x20, 0x6f); break;                  // 237C
        case 5: show(0, 0x8f); break;                     // 23CB
        case 3: show(0x20, 0x8f); break;                  // 2418
        case 1: show(0, 0x6f); break;                     // 2466
        default: return;
      }
      if (W(0x158a) === 0) cursor(W(0x1534), W(0x1532));   // 24C3
    };

    // 24EB: every spinner done (and no explosion): the time bonus's percent
    // [02A0] from what is left of the time bar, and 1.
    const levelDone = () => {
      const cx = 0x189c;                                  // the mouse's count, also without one
      if (W(0x150a) !== 0) return 0;
      let si = 0;
      while (si < 0x28 && B(si + 0x13a8) !== 0) si++;
      if (si !== 0x28) return 0;
      if (B(0x2e5) === 0 || W(0x1616) === NONE) setW(0x2a0, 0x64);
      setW(0x1614, Math.imul(W(0x1614), cx));
      setW(0x1576, Math.imul(W(0x1576), cx) + W(0x1578) - cx);
      if (SW(0x1616) > -1) setW(0x2a0, Math.floor(((W(0x1576) * 0x64) >>> 0) / W(0x1614)));
      else setW(0x2a0, 0x64);
      return 1;
    };

    // 2802: marbles 1..4 drawn; in a filter, teleporter, changer or arrow
    // cell (types 5..11h) cut where the cell's pipes hide them: the tables
    // at DS 0D44.. (by colour, then offset in the cell) give the source in
    // [4] / [6] and 0D6C.. the routine.
    const drawBalls = () => {
      for (let i = 1; i <= 4; i++) {
        if (B(0x14fc + i) === 0) {
          if (B(0x522) === 0) movsw(ds.seg, 0x15ab, ds.seg, 0x15ab, 0x31);   // 2AC7: a slow machine's delay
          continue;
        }
        const cell = B(0x1537 + i);
        const x = W(0x1566 + i * 2);
        const y = B(0x1560 + i);
        const colour = B(0x1546 + i);
        const table = (base, off) => W(W(base + colour * 2) + off * 2);   // 43E9
        const t = B(0x14c1 + cell) - 5;
        if (cell >= 0x28 || t < 0 || t > 0xc) { ball(colour, x, y); continue; }   // 2AB3
        const offY = (y - cy0(cell) + 5) & 0xffff;
        const offX = (x - cx0(cell) + 5) & 0xffff;
        const fixed = (vt, ht) => {
          if (B(0x153c + i) !== 0) { const r = table(vt, offY); if (r !== 0xffff) pipeBall(0x460b, r, x, y); }
          else if (B(0x1541 + i) !== 0) { const r = table(ht, offX); if (r !== 0xffff) pipeBall(0x460b, r, x, y); }
        };
        const routed = (vt, vf, ht, hf) => {
          if (B(0x153c + i) !== 0) pipeBall(W(vf + offY * 2), table(vt, offY), x, y);
          else if (B(0x1541 + i) !== 0) pipeBall(W(hf + offX * 2), table(ht, offX), x, y);
        };
        if (t <= 2) fixed(0xd62, 0xd58);                              // 28FB: filters
        else if (t <= 5) fixed(0xd44, 0xd4e);                         // 2864: teleporters
        else if (t <= 8) routed(0x107e, 0xefa, 0x139a, 0x1216);       // 2A25: changers
        else routed(0xef0, 0xd6c, 0x120c, 0x1088);                    // 2992: arrows
      }
    };

    // The time bar (type 13h cell): its rows, from the sheet's 65E0 (full)
    // and 8160 (empty), at 8C3h into the cell, two columns 1B80h apart.
    const bar = {};
    const barRow = () => {
      movsw(A000, bar.e2, W(2), bar.s2, 0x10);
      movsw(W(0), bar.w2, W(2), bar.s2, 0x10);
      movsw(A000, bar.e1, W(2), bar.s1, 0x10);
      movsw(W(0), bar.w1, W(2), bar.s1, 0x10);
    };

    // 2567: a key without a mouse: the cursor a cell (or with Shift a shot
    // that way: [051C] 1), 5 / Enter / J turns ([051C] 2), Esc ends, space /
    // P pauses. 4 for Esc, else 0.
    const keyPlay = function* () {
      let si = getkey();
      if (si & 0xff) si &= 0xff;
      const shifted = () => mem.u8(0x40, 0x17) & 3;
      const up = [0x38, 0x49, 0x55, 0x69, 0x75, 0x4800];
      const left = [0x34, 0x48, 0x68, 0x4b00];
      const right = [0x36, 0x4b, 0x6b, 0x4d00];
      const down = [0x32, 0x4d, 0x4e, 0x6d, 0x6e, 0x5000];
      if (up.includes(si)) {
        if (!shifted()) { if (SW(0x51a) > 0x24) setW(0x51a, W(0x51a) - 0x24); } else { setW(0x1532, W(0x51a) - 10); setB(0x51c, 1); }
      } else if (left.includes(si)) {
        if (!shifted()) { if (SW(0x518) > 0x24) setW(0x518, W(0x518) - 0x24); } else { setW(0x1534, W(0x518) - 10); setB(0x51c, 1); }
      } else if (right.includes(si)) {
        if (!shifted()) { if (SW(0x518) < 0x10e) setW(0x518, W(0x518) + 0x24); } else { setW(0x1534, W(0x518) + 10); setB(0x51c, 1); }
      } else if (down.includes(si)) {
        if (!shifted()) { if (SW(0x51a) < 0xa4) setW(0x51a, W(0x51a) + 0x24); } else { setW(0x1532, W(0x51a) + 10); setB(0x51c, 1); }
      } else if (si === 0x35 || si === 0x0d || si === 0x4a || si === 0x6a) {
        setB(0x51c, 2);
      } else if (si === 0x1b) {                           // 2724
        yield* fadeOut();
        setW(0x2a0, 0);
        return 4;
      } else if (si === 0x20 || si === 0x50 || si === 0x70) {   // 2742: pause
        const was = W(0);
        setW(0, A000);
        yield* fadeOut();
        setmem(A000, 0, 0xfa00, 0);
        bigText(0x78, 0x5c, ds.seg, 0x2e6);
        setW(0, was);
        state.phase = 'pause';
        yield* fadeIn();
        while (!(kbhit() || B(0x51c))) yield;
        yield* fadeOut();
        toFront();
        for (let k = 0; k < 5; k++) {
          if (B(k + 0x14fc) !== 0 || k === 0) ball(B(k + 0x1546), W(0x1556 + k * 2), B(k + 0x1550));
        }
        yield* fadeIn();
        flushKeys();
        state.phase = 'level';
      }
      return 0;
    };

    // 2B1C play(): one level; 1 done, 2 the marble's time out, 3 the
    // level's time out, 4 aborted (Esc).
    function* play() {
      let left = 0xd;                                     // [bp-1Ch]: the bar's rows still full + 3
      const per = B(0x516) ? 0x189c : 0x3138;             // [bp-1Eh]: retraces a row of the bar
      setW(0x1610, (rand() % 3) + 1);
      setW(0x158a, 0);
      setW(0x29e, 0);
      setB(0x2e5, 0);
      setW(0x1570, 0xffff);
      mousePos(0xc, 0x11);
      setW(0x518, 0x86);
      setW(0x51a, 0x62);
      {
        const bx = W(0x1616);
        const ax = (B(0x3e2 + bx) * 0x140 + W(0x2f0 + ((bx << 1) & 0xffff)) + 0x8c3) & 0xffff;
        bar.e1 = ax; bar.e2 = (ax + 0x1b80) & 0xffff;    // [bp-6] / [bp-0Ah] on A000
        bar.w1 = ax; bar.w2 = (ax + 0x1b80) & 0xffff;    // [bp-12h] / [bp-0Eh] in [0]
        bar.s1 = 0x65e0; bar.s2 = 0x8160;                // [bp-1Ah] / [bp-16h] in the sheet
      }
      const barStep = () => {
        bar.s2 = (bar.s2 - 0x140) & 0xffff; bar.w2 = (bar.w2 - 0x140) & 0xffff; bar.e2 = (bar.e2 - 0x140) & 0xffff;
        bar.s1 = (bar.s1 + 0x140) & 0xffff; bar.w1 = (bar.w1 + 0x140) & 0xffff; bar.e1 = (bar.e1 + 0x140) & 0xffff;
      };
      newRailBall();
      setW(0x1578, 0);
      setW(0x1574, 0x134);
      if (W(0x161a) !== NONE) newOrder();
      if (SW(0x1618) > 0x14) setW(0x1618, 0x14);
      if (B(0x516) === 0) setW(0x1618, W(0x1618) + (SW(0x1618) >> 1) + 1);
      if (W(0x1616) !== NONE) {
        if (W(0x1614) > 0xa) setW(0x1614, 0xa);
        if (W(0x1614) === 0) setW(0x1614, 1);
        setW(0x1576, W(0x1614));
        for (let k = 0xa; k > W(0x1614); k--) {           // 2C30: the rows a shorter time has not
          barRow();
          barStep();
          left--;
        }
        barEnd(A000, bar.e2 - 0x271);
        barEnd(W(0), bar.w2 - 0x271);
      }
      yield* fadeIn();
      setW(0x1510, 0);
      setB(0x1536, 0);
      for (;;) {
        // 2CD1
        if (!(B(0x1536) & 2)) setW(0x1572, 0);
        for (let k = 1; k <= 4; k++) { setW(0x1556 + k * 2, W(0x1566 + k * 2)); setB(0x1550 + k, B(0x1560 + k)); }
        moveRail();
        moveBalls();
        dropRail();
        for (let si = 1; si < 5; si++) step(si);
        const at = cellAt();
        turn(at);
        shoot(at);
        checkFull();
        explode();
        turning();
        if (W(0x161a) !== NONE && W(0x1530) !== 0) {
          setW(0x1530, W(0x1530) - 1);
          if (W(0x1530) === 0) newOrder();
        }
        yield;                                            // 2D4C: the retrace
        state.frames++;
        setW(0x1510, 0);
        setW(0x157a, W(0x157a) + 1);
        if (W(0x157a) === W(0x1618) && W(0x1618) !== 0) {
          // 2D6E: the rail marble's timer, a tick along the rail's top
          setW(0x157a, 0);
          tick(W(0x1574), 5);
          setW(0x1574, W(0x1574) - 1);
          if (W(0x1574) < 8) {
            for (let k = 0; k < 0x8c; k++) yield;
            yield* fadeOut();
            setW(0x2a0, 0);
            return 2;
          }
        }
        if (B(0x522)) {                                   // 2DC7: a fast machine: the rail marble now
          unball(W(0x1556), B(0x1550));
          setW(0x1556, W(0x1566));
          setB(0x1550, B(0x1560));
          ball(B(0x1546), W(0x1556), B(0x1550));
        }
        for (let si = 1; si <= 4; si++) unball(W(0x1556 + si * 2), B(si + 0x1550));
        uncursor(W(0x154e), W(0x154c));
        drawBalls();
        setW(0x1534, W(0x518));                           // cli .. sti
        setW(0x1532, W(0x51a));
        if (B(0x516) === 0) {
          // 2E35: no mouse: NumLock on, the key
          if (!(mem.u8(0x40, 0x17) & 0x20)) mem.w8(0x40, 0x17, mem.u8(0x40, 0x17) | 0x20);
          setB(0x51c, 0);
          setB(0x1536, 0);
          if (kbhit() && (yield* keyPlay()) !== 0) return 4;
        }
        setB(0x1536, B(0x51c));                           // 2E73
        if (kbhit()) {
          const k = getkey() & 0xff;
          if (k === 0x1b) {                               // 2EA8
            yield* fadeOut();
            setW(0x2a0, 0);
            return 4;
          }
          if (k === 0x50 || k === 0x70 || k === 0x20) {   // 2EC6: pause
            const si = W(0);
            setW(0, A000);
            yield* fadeOut();
            setmem(A000, 0, 0xfa00, 0);
            bigText(0x78, 0x5c, ds.seg, 0x2e6);
            setW(0, si);
            state.phase = 'pause';
            yield* fadeIn();
            while (!(kbhit() || B(0x51c))) yield;
            yield* fadeOut();
            toFront();
            for (let k2 = 0; k2 < 5; k2++) {
              if (B(k2 + 0x14fc) !== 0 || k2 === 0) {
                setW(0x1556 + k2 * 2, W(0x1566 + k2 * 2));
                setB(0x1550 + k2, B(0x1560 + k2));
                ball(B(k2 + 0x1546), W(0x1556 + k2 * 2), B(0x1550 + k2));
              }
            }
            yield* fadeIn();
            flushKeys();
            state.phase = 'level';
          }
        }
        // 2F81: the cursor
        setW(0x154e, W(0x518));
        setW(0x154c, W(0x51a));
        cursor(W(0x518), W(0x51a));
        if (!B(0x522)) {                                  // 2F97: a slow machine: the rail marble here
          unball(W(0x1556), B(0x1550));
          setW(0x1556, W(0x1566));
          setB(0x1550, B(0x1560));
          ball(B(0x1546), W(0x1556), B(0x1550));
        }
        if (W(0x1616) !== NONE) {
          setW(0x1578, W(0x1578) + 1);
          if (W(0x1578) === per) {                        // 2FDF: a row of the bar empties
            setW(0x1578, 0);
            setW(0x1576, W(0x1576) - 1);
            if (W(0x1576) === 0) {
              for (let k = 0; k < 0x8c; k++) yield;
              yield* fadeOut();
              setW(0x2a0, 0);
              return 3;
            }
            barRow();
            barStep();
            barEnd(A000, bar.e2 - 0x271);
            barEnd(W(0), bar.w2 - 0x271);
            left--;
          }
          // 30B4: three sparkles in the bar's full part
          for (let n = 0; n < 3; n++) {
            const row = rand() % left;                    // idiv [bp-1Ch]: the remainder
            const si = (row * 0x140 - left * 0x140 + 0xf) & 0xffff;
            const c = (rand() & 1) + 0x15;
            mem.w8(A000, (bar.e2 + si) & 0xffff, c);
            mem.w8(W(0), (bar.w2 + si) & 0xffff, c);
          }
        }
        if (levelDone()) break;
      }
      // 317E: done: every spinner explodes, even cells then odd ones.
      const boom = function* (c) {
        setW(0x1508, c);
        setW(0x150a, 0x16);
        while (W(0x150a) !== 0) {
          yield;
          explode();
          if ((W(0x150a) & 3) === 0 && SW(0x150a) > 3) setW(0x150a, W(0x150a) - 3);
        }
      };
      for (let c = 0; c < 0x28; c += 2) if (B(c + 0x14c1) === 1) yield* boom(c);
      for (let c = 0x27; c > 0; c -= 2) if (B(c + 0x14c1) === 1) yield* boom(c);
      yield* fadeOut();
      return 1;
    }

    // 3C34: the summary's frame into [0]: the stone tiles (font segment
    // 35h, 11h, 64 x 50), the bars at the top and bottom, the sides.
    const frame = () => {
      for (let si = 0; si < 0xc8; si += 0x32) for (let di = 0; di < 0x140; di += 0x40) fontToWork(0x35, 0x11, 0x40, 0x32, di, si);
      for (let si = 0x100; si >= 0; si -= 0x40) {
        fontToWork(0xe1, 0x41, 0x42, 2, si, 0);
        fontToWork(0xe1, 0x44, 0x42, 2, si, 0xc6);
      }
      for (let si = 2; si < 0xc4; si += 0x31) {
        fontToWork(0x2f, 2, 2, 0x30, 0, si);
        fontToWork(0x32, 2, 2, 0x30, 0x13e, si);
      }
    };
    // 3CD6(table, n): n calls from a table of 14 bytes (the routine, its six arguments).
    const calls = (si, n) => {
      const f = { 0x4d9a: fontToWork, 0x4dab: toWork, 0x4e16: fontMask };
      for (; n !== 0; n--, si += 0xe) f[W(si)](W(si + 2), W(si + 4), W(si + 6), W(si + 8), W(si + 0xa), W(si + 0xc));
    };

    // 0513 summary(level, result): the level's picture at half size in a
    // stone frame, what happened ("Make it!!" first, "You made it!!",
    // "You failed!!"), the lives, the level's number and name, and after a
    // level done the bonuses (time, marbles left, colour jobs) added to the
    // score -- a life more every 10000 -- the lines in turn, lit up and
    // down, until a key or a button. Esc there ends the game (lives 0).
    function* summary(level, result) {
      state.phase = 'summary';
      const sp = 0x200;                                   // the frame's locals on the stack: bp
      let bonus = 0;                                      // [bp-8]
      let n = 0;                                          // [bp-6]: marbles left
      for (let di = 1; di < 5; di++) if (B(di + 0x14fc) !== 0) n++;
      for (let di = 0; di < 0x28; di++) {
        if (B(di + 0x14c1) !== 1) continue;
        for (const o of [0x1470, 0x1420, 0x13f8, 0x1448]) { const al = B(di + o); if (al > 0 && al < 5) n++; }
      }
      if (SW(0x2a0) > 0x64) setW(0x2a0, 0x64);
      if (n > 0xa) n = 0xa;
      clearBoth();
      buildLevel(level);                                  // 3B85 -> 3ABD(level, 1)
      thumb(0, 0, A000);
      frame();
      const saved = W(2);
      setW(2, A000);
      for (let di = 9; di <= 0x55; di += 0x26) {
        fontToWork(0xde, 0x87, 0x20, 0x16, 9, di);
        fontToWork(0xe2, 0x87, 0x20, 0x16, 0x7b, di);
        for (let k = 0x1d; k < 0x81; k += 0x14) fontToWork(0xe3, 0x87, 0x16, 0x16, k, di);
      }
      calls(0x112, 7);                                    // the picture's frame; 4DAB takes the thumbnail from A000 ([2])
      for (let di = 0x14; di < 0x12c; di += 0x14) fontToWork(0xe3, 0x87, 0x14, 0x16, di, 0x7d);
      for (let di = 0x14; di < 0x60; di += 0xa) {
        fontMask(0xe0, 0x8b, 3, 0xa, 0xa5, di);
        fontMask(0xfd, 0x8c, 3, 0xa, 0x138, di);
      }
      for (let di = 0xa8; di < 0x138; di += 0x10) {
        fontMask(0xe8, 0x89, 0x10, 3, di, 7);
        fontMask(0xe8, 0x98, 0x10, 3, di, 0x6c);
      }
      setW(2, saved);
      text(0xe, 0x10, ds.seg, result > 1 ? 0x1f2 : level === 1 ? 0x202 : 0x211);
      text(0xe, 0x36, ds.seg, 0x221);
      // The level's name (+53h, 15 bytes + 3Ch) to the stack, then DS:14EE.
      const name = sp - 0x54;
      const ptr = 0x58c + level * 100 + 0x53;
      setW(0x10a, 7);
      for (let di = 0; di < 0xf; di++) mem.w8(STACK, name + di, B(ptr + di) + 0x3c);
      mem.w8(STACK, sp - 0x45, 0);
      itoa(level + 0x64, STACK, sp - 0x40, 10);
      if (mem.u8(STACK, sp - 0x3f) === 0x30) mem.w8(STACK, sp - 0x3f, 0x20);
      text(0xe, 0x5c, STACK, sp - 0x3f);
      text(0x1c, 0x5c, ds.seg, 0x227);
      text(0x23, 0x5c, STACK, name);
      movsw(ds.seg, 0x14ee, STACK, name, 8);
      let di = 0;
      while (B(di + 0x14ee) !== 0) di++;
      di--;
      while (B(di + 0x14ee) === 0x20) di--;
      setB(di + 0x14ef, 0);
      setW(0x10a, 8);
      const won = result === 1 && level !== 1;
      if (won) {
        // 07E0: the bonus lines' numbers (itoa of value + 1000 and so on, the leading 1 and the NULs blanked)
        itoa(W(0x2a0) + 0x3e8, ds.seg, 0x182, 10);
        itoa(W(0x2a0) + 0x3e8, ds.seg, 0x190, 10);
        itoa(n + 0x64, ds.seg, 0x1a9, 10);
        itoa(0x6e - n, ds.seg, 0x1b5, 10);
        itoa(W(0x29e) + 0x3e8, ds.seg, 0x1c9, 10);
        itoa(W(0x29e) * 5 + 0x3e8, ds.seg, 0x1d5, 10);
        setB(0x1a9, 0x2d);
        if (B(0x1aa) === 0x30) setB(0x1aa, 0x20);
        for (const o of [0x1d5, 0x1cd, 0x1b5, 0x1c9, 0x1ac, 0x186, 0x182, 0x190]) setB(o, 0x20);
        for (const o of [0x1d9, 0x1b8, 0x194]) setB(o, 0x30);
        if (B(0x183) === 0x30) {
          setB(0x183, 0x20); setB(0x191, 0x20);
          if (B(0x184) === 0x30) { setB(0x192, 0x20); setB(0x184, 0x20); }
        }
        if (B(0x1d6) === 0x30) {
          setB(0x1d6, 0x20);
          if (B(0x1d7) === 0x30) {
            setB(0x1d7, 0x20);
            if (B(0x1d8) === 0x30) { setB(0x1d9, 0x20); setB(0x1d8, 0x20); }
          }
        }
        if (B(0x1ca) === 0x30) {
          setB(0x1ca, 0x20);
          if (B(0x1cb) === 0x30) setB(0x1cb, 0x20);
        }
        bonus = (W(0x2a0) * 0xa + W(0x29e) * 0x1f4 + 0x3e8 - n * 0x64) & 0xffff;
        if (n === 0) bonus = (bonus + 0xfa0) & 0xffff;    // perfect: 5000 with the 1000
        else if (n === 1) bonus = (bonus + 0x44c) & 0xffff;   // semi-perfect: 2000 with the 900
        // 0949: the score, a life for each 10000 passed (six at most)
        const before = Math.floor((ds.u16(0x10e) + ds.u16(0x110) * 0x10000) / 0x2710);
        const score = (ds.u16(0x10e) + ds.u16(0x110) * 0x10000 + bonus) >>> 0;
        setW(0x10e, score & 0xffff);
        setW(0x110, score >>> 16);
        setW(0xe, W(0xe) + (Math.floor(score / 0x2710) - before));
        if (SW(0xe) > 6) setW(0xe, 6);
      }
      // 097B: the lives, the score
      for (let k = 0, x = 0x4c; k < SW(0xe); k++, x += 0xc) maskWork(0xa0, 0x79, 9, 9, x, 0x36);
      ltoa((ds.u16(0x10e) + ds.u16(0x110) * 0x10000 + 0xf4240) >>> 0, ds.seg, 0x1ea, 10);
      setB(0x1ea, 0x20);
      for (let o = 0x1eb; o <= 0x1ef && B(o) === 0x30; o++) setB(o, 0x20);
      bigText(8, 0xa0, ds.seg, 0x1de);
      const grey = B(W(0xa) + 0x57);
      setColour(0x40, grey, grey, grey);
      if (result === 1) { if (level !== 1) text(0x18, 0x84, ds.seg, 0x174); }
      else if (result === 2) text(0x68, 0x84, ds.seg, 0x229);
      else if (result === 3) text(0x64, 0x84, ds.seg, 0x238);
      else if (result === 4) text(0x6c, 0x84, ds.seg, 0x248);
      setW(0x10c, 1);
      toFront();
      yield* fadeIn();
      flushKeys();
      setB(0x51c, 0);
      const work = W(0);
      setW(0x14ea, A000);
      setW(0, A000);                                      // the lines now straight to the screen
      const hold = function* () {                         // 0B4E: 100 retraces, or a key / a button
        for (let k = 0; k < 0x64; k++) {
          if (kbhit() || B(0x51c) !== 0) return true;
          yield;
        }
        return false;
      };
      if (won) text(0x18, 0x84, ds.seg, 0x174);           // 0ADE: once more, lit, on the screen
      out: for (;;) {
        if (won) {                                        // 0AFA
          yield* lightDown();
          if (n === 0) text(0x18, 0x84, ds.seg, 0x256);
          else if (n === 1) text(0x1c, 0x84, ds.seg, 0x27a);
          else text(0x1c, 0x84, ds.seg, 0x198);
          yield* lightUp();
        }
        if (yield* hold()) break out;
        if (W(0x29e) !== 0) {
          if (won) {
            yield* lightDown();
            text(0x1c, 0x84, ds.seg, 0x1bb);
            yield* lightUp();
          }
          if (yield* hold()) break out;
        }
        if (won) {
          yield* lightDown();
          text(0x18, 0x84, ds.seg, 0x174);
          yield* lightUp();
        }
        if (yield* hold()) break out;
      }
      // 0C30
      setW(0x10c, 0);
      if (kbhit() && (getkey() & 0xff) === 0x1b) setW(0xe, 0);
      flushKeys();
      setW(0, work);
      unlight();
      yield* fadeOut();
      clearBoth();
    }

    // 0033: [0] to the screen, faded in; 004C: faded out, both cleared.
    const show = function* () { toFront(); yield* fadeIn(); };
    const hide = function* () { yield* fadeOut(); clearBoth(); };
    const waitAny = function* () { while (!(kbhit() || B(0x51c) !== 0)) yield; };
    const score = () => (ds.u16(0x10e) + ds.u16(0x110) * 0x10000) >>> 0;
    const high = () => (ds.u16(0x12) + ds.u16(0x14) * 0x10000) >>> 0;

    // 0053 main.
    function* game() {
      // 001B: int 24h; 3E2B the processor (a 386: [0524] 7, [0522] 1, the
      // faster drawing order); 3D1B the mouse.
      setB(0x524, 7);
      setW(0x522, 1);
      mouseInit();
      // SAVE\LOGICAL.INF: 6 bytes to DS:0012 (open 3D02h; no file: nothing read).
      const saved = inf.read();
      if (saved) saved.forEach((b, i) => setB(0x12 + i, b));
      g.srand(mem.u16(0x40, 0x6c));
      setW(0xa, 0x7e4);
      if (W(0x104) !== 0) setW(0x106, 0);
      setPal64(ds.seg, 0x18);                             // 4D53: all black
      setW(0xa, 0x530);
      state.phase = 'title';
      yield* show();                                      // the title picture, in [0] from the start
      while (!(kbhit() || B(0x51c) !== 0)) yield;
      flushKeys();
      yield* hide();
      setW(0xa, 0x7e4);
      yield* hide();                                      // 00E4
      mouseRange(0xb4, 0x121, 0x10, 0x10);
      let di = 0;
      setW(0x10e, 0);
      setW(0x110, 0);
      setW(0xe, 3);
      let si = 1;
      let won = false;
      let beaten = 0;                                     // (ours: the levels won, for the hall's script -- BBACK_1 below)
      while (si < 6) {
        clearBoth();
        // 0113: a level with no cells is the end
        let cx = 0;
        while (cx < 0x50 && B(si * 100 + 0x58c + cx) === 0) cx += 2;
        if (cx === 0x50) { bigText(0x28, 0x5e, ds.seg, 0xe9); won = true; break; }
        state.level = si;
        yield* summary(si, di);
        if (W(0xe) === 0) break;
        initLevel();
        buildLevel(si);
        toFront();
        state.phase = 'level';
        di = yield* play();
        state.result = di;
        if (di === 1) { beaten++; state.beaten = beaten; }
        if (di > 1) { si--; setW(0xe, W(0xe) - 1); }
        if (W(0xe) === 0) break;
        si++;
      }
      if (!won) {
        clearBoth();
        if (si === 6) {                                   // 019E: all five done
          state.level = si;
          yield* summary(si, di);
          bigText(0x28, 0x5e, ds.seg, 0xe9);
          won = true;
        }
      }
      if (!won) {
        bigText(0x58, 0x5e, ds.seg, 0xf9);                // 01B6 "game over", shown (0033)
        state.phase = 'gameover';
        yield* show();
      }
      // 01C9 / 0246: a better score is the high score; it, the games played
      // and won-or-not go past the picture at A000:FA00 (nothing in ROCK.EXE
      // reads them that we know of).
      const record = score() > high();
      if (record) { setW(0x12, ds.u16(0x10e)); setW(0x14, ds.u16(0x110)); }
      mem.w16(A000, 0xfa02, W(0x14));
      mem.w16(A000, 0xfa00, W(0x12));
      setW(0x16, W(0x16) + 1);
      mem.w16(A000, 0xfa04, W(0x16));
      mem.w16(A000, 0xfa06, won ? 1 : 0);
      if (won) {
        state.phase = 'won';
        yield* show();                                    // 0298: "congratulations"
      }
      yield* waitAny();
      yield* hide();
      // 02AE: the file written back (create 3Ch, 6 bytes), int 33h 00h, exit.
      const bytes = [];
      for (let i = 0; i < 6; i++) bytes.push(B(0x12 + i));
      inf.write(bytes);
      mouse.handler = null;
      stopInput();
      state.phase = 'end';
      // (BBACK_1, ours: the levels won, written back as a job's result -- the original writes nothing ROCK.EXE
      // reads; Tom invites you to the Schattenspielo once you have won one, not after any three games: the user's,
      // tools/exportgame.py REPLACED_LINES spielo)
      return { score: score(), high: high(), record, won, BBACK_1: beaten };
    }

    if (args.debug) {
      const slots = (c) => [B(c + 0x1470), B(c + 0x1420), B(c + 0x13f8), B(c + 0x1448)];
      args.debug.vars = {
        get phase() { return state.phase; },
        get level() { return state.level; },
        get result() { return state.result; },
        get lives() { return SW(0xe); },
        get score() { return score(); },
        get high() { return high(); },
        get games() { return W(0x16); },
        get frames() { return state.frames; },
        get cells() { const a = []; for (let c = 0; c < 0x28; c++) a.push(B(c + 0x14c1)); return a; },
        get spinners() {
          const o = {};
          for (let c = 0; c < 0x28; c++) {
            if (B(c + 0x14c1) === 1) o[c] = { slots: slots(c), done: B(c + 0x13a8), turning: B(c + 0x13d0) };
          }
          return o;
        },
        get balls() {
          const a = [];
          for (let i = 0; i < 5; i++) {
            a.push({ on: i === 0 ? 1 : B(0x14fc + i), x: SW(0x1566 + i * 2), y: B(0x1560 + i), colour: B(0x1546 + i),
              dx: SB(0x1541 + i), dy: SB(0x153c + i), cell: B(0x1537 + i) });
          }
          return a;
        },
        get out() { return W(0x1502); },
        get cursor() { return [W(0x518), W(0x51a), B(0x51c)]; },
        get time() { return W(0x1576); },
        get railTimer() { return W(0x1574); },
        get mouse() { return B(0x516); },
        get latches() { return { turn: W(0x1572), turnAnim: W(0x150c), shot: B(0x14f6), buttons: B(0x1536), boom: W(0x150a) }; },
      };
    }

    const stop = g.run(game);
    // (`result`: what it has written so far -- a door left by (VR's job room), the game ended there: its levels won)
    return Object.assign(() => { stop(); stopInput(); }, { result: () => ({ BBACK_1: state.beaten }) });
  },
};
