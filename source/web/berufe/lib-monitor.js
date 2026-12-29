// The monitor games' screen (Hacker, Werbung, Info-Assistent): VGA mode
// 12h and BERUFE.EXE's text unit for it, followed line for line from the
// EXE (segment 0000 unless an address says 02DD).
//
// The mode: 0000:16A4(12h) sets BIOS mode 12h -- 640x480, 16 colours, four
// planes, 80 bytes a row; text in 8x16 cells, 80 columns by 30 rows. 02DD:
// BD31 reads HIMONI1..4.PLA and HIMONI.PAL into segment 147F, BE19 unpacks
// each plane (0000:183A) to A000:1810 under its map mask: 1810h = 77 rows
// of 80 bytes, so the 640x269 picture covers rows 77..345 (the monitor's
// grey screen, colour 5, x ~76..596). The attribute palette is all 0 while
// the planes are drawn (DS:1ACE), then the DAC 0..15 from HIMONI.PAL and
// the identity (DS:1ADF).
//
// The text: not FONT.GRA but the BIOS's 8x16 font (int 10h 1130h BH=6, the
// pointer kept in DS:210E by 0000:1480), drawn by the unit's own cputs
// (0000:15AC, through [232E] from 0000:1369 in a graphics mode): each cell
// opaque, the glyph's bits in the low nibble of the attribute [2DDC], the
// rest in the high nibble (write mode 2, the bit mask twice). The font
// here is DOSBox's copy of the IBM VGA 8x16 ROM font (int10_font_16).
// The cursor is the unit's int 10h hook (0000:14B8): on every AH=1 / AH=2
// it XORs an `_` (AX=0A5Fh, BL|80h) off the old place and onto the new,
// in the colour fg ^ bg -- unless the shape is 0E00h (hidden).
//
// Usage:
//   import { Monitor, Crt, MonitorInput, monitorScreen } from './lib-monitor.js';
//   const mon = new Monitor(canvas);              // resizes it to 640x480
//   const input = new MonitorInput(canvas, ds);   // the mouse driver and the BIOS keys
//   const crt = new Crt(mon, ds, input);          // the text unit, its state in ds
//   ds[0x2ddc] = 0; crt.textMode(0x12);           // 0000:16A4
//   await monitorScreen(crt, assets);             // 02DD:BD31 + BE19
//   crt.window(11, 6, 74, 21);                    // 0000:124A
//   crt.cputs(bytes);                             // 0000:1369
//   yield* crt.edit(20, charset, buf, buf);       // 0000:0232, in a runGame generator
//
// `ds` is the port's 64K data segment (ds.bin set in): the unit keeps its
// variables where the EXE does ([2DDC] the attribute, [2DDA]/[2DD8] the
// window, [1FB4..1FBB] the editor's flags, [2DCA] how it ended, [2098]..
// [209D] the mouse), so a port reads and sets them as the original does.

import { FRAME_MS, host } from './vga.js';
import { CP437_HI as CP437, cp437, bytesOf, upcase } from './lib-font.js';
import { sixToEight } from '../../shared/vga.js';

export const MW = 640;
export const MH = 480;
const PLANE = 0x10000;                        // bytes a plane: offsets wrap here

/** BIOS ticks (0040:006C, 18.2 a second) at `ms` on the game's clock. */
export const ticksAt = (ms) => Math.floor(ms * 1193182 / 65536 / 1000);

// The EGA palette mode 12h starts with (attribute registers), and its DAC.
const EGA_ATTR = [0, 1, 2, 3, 4, 5, 0x14, 7, 0x38, 0x39, 0x3a, 0x3b, 0x3c, 0x3d, 0x3e, 0x3f];

/** The marks' colours (`Monitor.paint`): 1 a mended line's ground, 2 a spoiled line's, 3 a faulty character; 4, 5 a
 *  scrollbar's track and thumb; 6 a faulty character on a spoiled line. */
export const PAINT = [null, [178, 240, 178], [140, 112, 0], [204, 0, 0], [158, 158, 158], [84, 84, 84], [255, 150, 150]];   // (2: dark yellow, the white text 4.7 : 1 on it -- the user's; 6 a faulty character on it, light red)   // (4, 5: a scrollbar's track and thumb, on the monitor's light strip)

/** The VGA in mode 12h: `px` one colour (0..15) per pixel of the 64K
 * planes (byte offset * 8 + bit, bit 0 the leftmost), so offsets past the
 * 480 rows that show are kept as on the card; `dac` 6-bit, `attr` the
 * attribute palette (17 with the overscan). */
export class Monitor {
  constructor(canvas) {
    canvas.width = MW;
    canvas.height = MH;
    // Both modes fill the same 4:3 screen: shown at the page's 320x200
    // shape (the stage and the room scale by width).
    canvas.style.aspectRatio = '320 / 200';
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.image = this.ctx.createImageData(MW, MH);
    this.px = new Uint8Array(PLANE * 8);
    this.dac = new Uint8Array(768);
    this.attr = new Uint8Array(17);
    this.mode = 0x13;
    this.cur = { row: 0, col: 0 };          // the BIOS cursor, page 0 (0040:0050)
    this.blank = true;                        // mode 13h again: nothing of ours shows
  }

  /** int 10h AH=0: mode 12h clears the planes and loads the EGA palette;
   * mode 13h (the games' end) is the end of this screen. */
  setMode(m) {
    this.mode = m & 0x7f;
    this.cur = { row: 0, col: 0 };
    if (this.mode === 0x12) {
      if (!(m & 0x80)) this.px.fill(0);
      this.attr.set(EGA_ATTR);
      this.attr[16] = 0;
      for (let i = 0; i < 64; i++) {
        // the 64 EGA colours: rgbRGB
        const r = ((i >> 2) & 1) * 42 + ((i >> 5) & 1) * 21;
        const g = ((i >> 1) & 1) * 42 + ((i >> 4) & 1) * 21;
        const b = (i & 1) * 42 + ((i >> 3) & 1) * 21;
        this.dac.set([r, g, b], i * 3);
      }
      this.blank = false;
    } else {
      this.blank = true;
    }
  }

  /** int 10h 1010h: one DAC register. */
  setDac(n, r, g, b) { this.dac.set([r & 63, g & 63, b & 63], (n & 0xff) * 3); }

  /** int 10h 1012h: `count` DAC registers from `start`. */
  setDacBlock(start, rgb, count) {
    for (let i = 0; i < count * 3; i++) this.dac[(start * 3 + i) % 768] = rgb[i] & 63;
  }

  /** int 10h 1002h: the 16 attribute registers and the overscan. */
  setAttrs(regs) { this.attr.set(regs.subarray(0, 17)); }

  /** The 8 pixels of plane byte `off` (all four planes). */
  getByte(off) { const o = (off & 0xffff) * 8; return this.px.subarray(o, o + 8); }

  /** int 10h AH=6 / AH=7 in a planar mode (8x16 cells): the window rows
   * ch..dh, columns cl..dl moved up (AH=6) or down by `n` rows, the rows
   * left filled with colour bh. The window is clipped to the screen's 30
   * rows and 80 columns (as DOSBox's BIOS does); n = 0, or more than the
   * window, clears it. */
  scroll(n, bh, top, left, bottom, right, down = false) {
    if (bottom > 29) bottom = 29;
    if (right > 79) right = 79;
    if (top > bottom || left > right) return;
    const rows = bottom - top + 1;
    if (n === 0 || n > rows) n = rows;
    const colour = bh & 0x0f;
    const px = this.px;
    const x0 = left * 8;
    const x1 = (right + 1) * 8;
    const line = (y) => y * MW;
    if (!down) {
      for (let y = top * 16; y < (bottom + 1 - n) * 16; y++) px.copyWithin(line(y) + x0, line(y + n * 16) + x0, line(y + n * 16) + x1);
      for (let y = (bottom + 1 - n) * 16; y < (bottom + 1) * 16; y++) px.fill(colour, line(y) + x0, line(y) + x1);
    } else {
      for (let y = (bottom + 1) * 16 - 1; y >= (top + n) * 16; y--) px.copyWithin(line(y) + x0, line(y - n * 16) + x0, line(y - n * 16) + x1);
      for (let y = top * 16; y < (top + n) * 16; y++) px.fill(colour, line(y) + x0, line(y) + x1);
    }
  }

  /** int 10h AH=9 / AH=0Ah in mode 12h: `count` characters at the cursor
   * from the BIOS font, colour bl -- set bits bl, the others 0; bl bit 7
   * XORs the set bits instead (the others unchanged). The cursor stays. */
  writeChar(c, bl, count = 1) {
    let { row, col } = this.cur;
    for (let k = 0; k < count; k++) {
      const base = row * 0x500 + col;
      for (let r = 0; r < 16; r++) {
        const bits = FONT16[(c & 0xff) * 16 + r];
        const p = this.getByte(base + r * 0x50);
        for (let b = 0; b < 8; b++) {
          const on = (bits >> (7 - b)) & 1;
          if (bl & 0x80) { if (on) p[b] ^= bl & 0x0f; } else p[b] = on ? bl & 0x0f : 0;
        }
      }
      col++;
    }
  }

  /** A text cell as 0000:15AC draws it: 16 rows of the glyph, set bits
   * colour fg, the rest bg (write mode 2 under the bit mask, then its
   * complement), at plane offset `off` (row * 500h + column). */
  cell(off, c, fg, bg) {
    for (let r = 0; r < 16; r++) {
      const bits = FONT16[(c & 0xff) * 16 + r];
      const p = this.getByte(off + r * 0x50);
      for (let b = 0; b < 8; b++) p[b] = (bits >> (7 - b)) & 1 ? fg : bg;
    }
  }

  /** The picture `pic` (indices, `w` wide, w / 8 bytes a row) at plane
   * offset `off`, as 0000:183A under the four map masks puts it. */
  blit(off, pic, w, h) {
    const bpr = w / 8;
    for (let y = 0; y < h; y++) {
      for (let xb = 0; xb < bpr; xb++) {
        const p = this.getByte(off + y * 0x50 + xb);
        for (let b = 0; b < 8; b++) p[b] = pic[y * w + xb * 8 + b] & 0x0f;
      }
    }
  }

  /** For the dump and the tests: text row `row` (0..29) read back from the
   * planes -- each 8x16 cell matched against the font in its two colours
   * (a cell that is no glyph is `?`, an empty one a blank). */
  textRow(row) {
    let s = '';
    for (let col = 0; col < 80; col++) {
      const cells = [];
      for (let r = 0; r < 16; r++) cells.push(this.getByte(row * 0x500 + col + r * 0x50));
      const fg = cells.flatMap((p) => [...p]);
      const colours = [...new Set(fg)];
      let found = null;
      if (colours.length === 1) found = 0x20;
      else if (colours.length === 2) {
        for (const ink of colours) {
          for (let c = 0x21; c < 0x100 && found === null; c++) {
            let ok = true;
            for (let r = 0; r < 16 && ok; r++) {
              const bits = FONT16[c * 16 + r];
              for (let b = 0; b < 8; b++) if (((bits >> (7 - b)) & 1) !== (cells[r][b] === ink ? 1 : 0)) { ok = false; break; }
            }
            if (ok) found = c;
          }
          if (found !== null) break;
        }
      }
      s += found === null ? '?' : found < 0x80 ? String.fromCharCode(found) : CP437[found - 0x80];
    }
    return s.replace(/\s+$/, '');
  }

  /** For the dump: per text row a..b, the colours in it (a set, as a
   * string of hex digits). */
  inks(a = 0, b = 29) {
    const out = [];
    for (let r = a; r <= b; r++) {
      const seen = new Set(this.px.subarray(r * 16 * MW, (r + 1) * 16 * MW));
      out.push([...seen].sort((x, y) => x - y).map((c) => c.toString(16)).join(''));
    }
    return out;
  }

  /** The text rows a..b, for the dump. */
  text(a = 0, b = 29) {
    const out = [];
    for (let r = a; r <= b; r++) out.push(this.textRow(r));
    return out;
  }

  present() {
    const out = this.image.data;
    if (this.blank) { out.fill(0); for (let i = 3; i < out.length; i += 4) out[i] = 255; this.ctx.putImageData(this.image, 0, 0); return; }
    const { px, dac, attr } = this;
    const rgb = new Uint8Array(48);
    for (let c = 0; c < 16; c++) {
      const d = (attr[c] & 0x3f) * 3;
      for (let k = 0; k < 3; k++) rgb[c * 3 + k] = sixToEight(dac[d + k]);
    }
    // (`paint`: a mark over a pixel, its colour from PAINT -- VR's game room's marks on the Info-Assistent's lines)
    const pt = this.paint;
    for (let i = 0, o = 0; i < MW * MH; i++, o += 4) {
      if (pt && pt[i]) { const q = PAINT[pt[i]]; out[o] = q[0]; out[o + 1] = q[1]; out[o + 2] = q[2]; out[o + 3] = 255; continue; }
      const c = px[i] * 3;
      out[o] = rgb[c];
      out[o + 1] = rgb[c + 1];
      out[o + 2] = rgb[c + 2];
      out[o + 3] = 255;
    }
    // (`arrow`: a pointer over the picture, not in the planes -- { x, y, ds }, the Info-Assistent's arrow from DS:1B80
    // (the mask, 10 big-endian words) and DS:1B94 (the image): VR's game room's for the Werbung, which draws none)
    const a = this.arrow?.();
    if (a) {
      for (let r = 0; r < 10; r++) {
        const mask = (a.ds[0x1b80 + 2 * r] << 8) | a.ds[0x1b81 + 2 * r], img = a.ds[0x1b94 + r] << 8;
        for (let b = 0; b < 16; b++) {
          const x = a.x + b, y = a.y + r;
          if (x >= MW || y >= MH) continue;
          const on = (img >> (15 - b)) & 1, keep = (mask >> (15 - b)) & 1;
          if (keep && !on) continue;
          const o = (y * MW + x) * 4, c = on ? 45 : 0;   // (colour 15 or 0, as D051's OR / AND)
          out[o] = rgb[c]; out[o + 1] = rgb[c + 1]; out[o + 2] = rgb[c + 2];
        }
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }
}

// Characters a browser key gives, in code page 437 (the game's): cp437 and
// bytesOf (and upcase) are lib-font.js's, exported here as well.
export { cp437, bytesOf, upcase };

// int 16h AH=0: what the BIOS gives for the keys without a character (the
// scan code in the high byte, 0 in the low).
const SCAN = {
  F1: 0x3b, F2: 0x3c, F3: 0x3d, F4: 0x3e, F5: 0x3f, F6: 0x40, F7: 0x41, F8: 0x42, F9: 0x43, F10: 0x44,
  Home: 0x47, ArrowUp: 0x48, PageUp: 0x49, ArrowLeft: 0x4b, Clear: 0x4c, ArrowRight: 0x4d, End: 0x4f,
  ArrowDown: 0x50, PageDown: 0x51, Insert: 0x52, Delete: 0x53,
};
const CTRL_SCAN = { ArrowLeft: 0x73, ArrowRight: 0x74, End: 0x75, PageDown: 0x76, Home: 0x77, PageUp: 0x84 };
const ASCII = { Enter: 0x0d, Escape: 0x1b, Backspace: 0x08, Tab: 0x09 };

/**
 * The mouse driver and the keyboard as the monitor games have them: the
 * driver's virtual screen is mode 12h's 640x480; its handler (0000:0E6B,
 * installed by 0000:0E2F at start-up, [2096] / [2097] 1) writes the
 * position to [2098] / [209A] -- divided by 8 unless [209D] is 1 -- and
 * the buttons to [209C], then calls the user routine (here `onEvent`).
 * The keys wait in the BIOS buffer (int 16h) as AX: the character, or 0
 * and the scan code.
 */
export class MonitorInput {
  constructor(canvas, ds) {
    this.canvas = canvas;
    this.ds = ds;
    this.keys = [];
    this.x = 320;                             // the driver's own position
    this.y = 240;
    this.held = 0;
    this.win = { x0: 0, x1: MW - 1, y0: 0, y1: MH - 1 };   // int 33h 7 / 8
    this.hidden = 1;                          // int 33h: shown at 0, after a reset hidden (-1)
    this.onEvent = null;
    ds[0x2096] = 1;                           // 0000:0E2F: a driver is there
    ds[0x2097] = 1;
    // 0000:0E2F read the position (int 33h 3) in mode 13h's 640x200, the
    // centre, divided by 8.
    this.w16(0x2098, 320 >> 3);
    this.w16(0x209a, 100 >> 3);
    this.handlers = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      this.handlers.push(() => target.removeEventListener(type, fn, opts));
    };
    const place = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) * MW / r.width);
      const y = Math.floor((e.clientY - r.top) * MH / r.height);
      // (a host drawing the pointer itself -- VR's game room, vga.js `host`: not kept in the game's window -- to the
      // screen's edge, the game's arrow cut there, not wrapped round: infoassi.js)
      const w = host.direct ? { x0: 0, x1: MW - 1, y0: 0, y1: MH - 1 } : this.win;
      this.x = Math.max(w.x0, Math.min(w.x1, x));
      this.y = host.direct && host.park ? MH - 1 : Math.max(w.y0, Math.min(w.y1, y));
      if (host.direct) { host.at = { x: this.x, y: this.y }; host.inWindow = true; }   // (the whole screen its: infoassi.js's OK)
    };
    on(canvas, 'pointermove', (e) => { place(e); this.event(); });
    on(canvas, 'pointerdown', (e) => {
      place(e);
      if (e.button === 0) this.held |= 1;
      if (e.button === 2) this.held |= 2;
      try { canvas.setPointerCapture?.(e.pointerId); } catch { /* (a host's own events -- VR's game room: no such pointer) */ }
      e.preventDefault();
      this.event();
    });
    on(canvas, 'pointerup', (e) => {
      place(e);
      if (e.button === 0) this.held &= ~1;
      if (e.button === 2) this.held &= ~2;
      this.event();
    });
    on(canvas, 'contextmenu', (e) => e.preventDefault());
    on(document, 'keydown', (e) => {
      const code = this.code(e);
      if (code === null) return;
      this.keys.push(code);
      e.preventDefault();
    });
  }

  w16(a, v) { this.ds[a] = v & 0xff; this.ds[a + 1] = (v >> 8) & 0xff; }

  /** 0000:0E6B, on every movement and button. */
  event() {
    const ds = this.ds;
    if (!ds[0x2096]) return;
    const px = !!ds[0x209d];
    ds[0x209c] = this.held;
    this.w16(0x209a, px ? this.y : this.y >> 3);
    this.w16(0x2098, px ? this.x : this.x >> 3);
    this.onEvent?.(this.x, this.y, this.held);
  }

  /** The BIOS's AX for a key: ASCII (umlauts in code page 437), or the
   * scan code << 8. */
  code(e) {
    if (/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return null;
    if (e.ctrlKey && CTRL_SCAN[e.key]) return CTRL_SCAN[e.key] << 8;
    if (e.key in ASCII) return ASCII[e.key];
    if (e.key in SCAN) return SCAN[e.key] << 8;
    if ([...e.key].length === 1) {
      const c = cp437(e.key);
      if (c === null) return null;
      if (e.ctrlKey && c >= 0x40 && c < 0x80) return c & 0x1f;
      return c;
    }
    return null;
  }

  /** int 16h AH=1: is a key waiting. */
  peek() { return this.keys.length ? this.keys[0] : null; }

  /** int 16h AH=0, a key there is. */
  key() { return this.keys.length ? this.keys.shift() : null; }

  /** int 33h 1 / 2. */
  show() { this.hidden = Math.min(0, this.hidden + 1); }
  hide() { this.hidden -= 1; }

  /** int 33h 7 / 8 (0000:0DF4, via 02DD:C7E7): the driver's window, in
   * its 640x480 coordinates. */
  window(x0, x1, y0, y1) {
    this.win = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) };
    this.x = Math.max(this.win.x0, Math.min(this.win.x1, this.x));
    this.y = Math.max(this.win.y0, Math.min(this.win.y1, this.y));
  }

  /** int 33h 4 (0000:0DCA): the position, [2098]/[209A] set as given. */
  setPos(x, y) {
    const px = !!this.ds[0x209d];
    this.w16(0x209a, y);
    this.w16(0x2098, x);
    this.x = px ? x : x << 3;
    this.y = px ? y : y << 3;
  }

  dispose() {
    for (const off of this.handlers) off();
    this.handlers = [];
  }
}

/**
 * Segment 0000's text unit in a graphics mode, its state in `ds`:
 *   [2DDC] the attribute (low nibble the text, high the background)
 *   [2DDA] the window's top-left (low byte the column, high the row, 0-based)
 *   [2DD8] its bottom-right
 *   [210C] / [210D] cputs's colours; [2107]/[2108]/[210A] the cursor drawn
 *   (colour, place, shape); [20DE] 1: the next hook call does not erase it
 *   [1FEA] the cursor-off nesting, [2DD4] the shape kept
 *   [209E] the scan code of an extended key, for the next getch
 *   the editor (0232): [1FB4] the pad character, [1FB5] a Pascal string of
 *   one (the character inserted, [1FB6]), [1FB7] Esc / Up / Down / ... /
 *   a click off the field end it, [1FB8] trim trailing blanks, [1FB9]
 *   clear the field on the first character typed, [1FBA] the field's
 *   attribute (FFh: [2DCC]), [1FBB] a click ends it too, [1FBC] 20 more
 *   keys that end it, [1FE8] the button taken as held at the start; [2DCA]
 *   how it ended.
 * cs:147E (the shape the hook was last given) is `this.shape`.
 */
export class Crt {
  constructor(mon, ds, input) {
    this.mon = mon;
    this.ds = ds;
    this.input = input;
    this.shape = 0x0e00;                      // cs:147E
    this.clock = { now: () => 0 };            // the generator's (runGame)
  }

  u16(a) { return this.ds[a] | (this.ds[a + 1] << 8); }
  w16(a, v) { this.ds[a] = v & 0xff; this.ds[a + 1] = (v >> 8) & 0xff; }

  /** 0040:006C. */
  ticks() { return ticksAt(this.clock.now()); }

  /** The mode's entry in DS:20A0 (non-zero: a graphics mode this unit
   * draws in itself). */
  graphic() { return this.ds[0x20a0 + this.mon.mode] !== 0; }

  // -- int 10h through the hook (0000:14B8) --------------------------------

  /** AH=2: the cursor there (dh row, dl column), then 14EC. */
  setCursor(dx) {
    this.mon.cur = { row: (dx >> 8) & 0xff, col: dx & 0xff };
    this.hook();
  }

  /** AH=1: the shape kept in cs:147E, 14EC, then the BIOS (which ignores
   * it in a graphics mode). */
  setShape(cx) {
    this.shape = cx & 0xffff;
    this.hook();
  }

  /** AH=3: the BIOS's position, and cs:147E as the shape. */
  getCursor() { return { dx: (this.mon.cur.row << 8) | this.mon.cur.col, cx: this.shape }; }

  /** 0000:14EC: in a graphics mode, the old cursor XORed off (unless
   * [20DE] says it already is), the new one noted and XORed on. */
  hook() {
    const ds = this.ds;
    if (!this.graphic()) return;
    if (ds[0x20de] === 0) this.drawCursor();
    ds[0x20de] = 0;
    this.w16(0x2108, this.getCursor().dx);
    const a = ds[0x2ddc];
    ds[0x2107] = (a & 0x0f) ^ (a >> 4);
    this.w16(0x210a, this.shape);
    this.drawCursor();
  }

  /** 0000:154E: unless the shape is 0E00h, `_` XORed at [2108] in colour
   * [2107] (int 10h AX=0A5Fh, BL | 80h), the BIOS cursor put back. */
  drawCursor() {
    if (this.u16(0x210a) === 0x0e00) return;
    const was = this.mon.cur;
    const p = this.u16(0x2108);
    this.mon.cur = { row: p >> 8, col: p & 0xff };
    this.mon.writeChar(0x5f, this.ds[0x2107] | 0x80, 1);
    this.mon.cur = was;
  }

  /** 0000:1549: the cursor off before cputs draws ([20DE] 1). */
  cursorAway() {
    this.ds[0x20de] = 1;
    this.drawCursor();
  }

  // -- the unit ----------------------------------------------------------

  /** 0000:16A4: a mode from DS:20A0's list -- the window the whole screen
   * less the last column ([2DD8] = (rows - 1, columns - 2)), the shape
   * 0E00h, int 10h AH=0, 0F9F. */
  textMode(m) {
    const ds = this.ds;
    if (ds[0x20a0 + m] === 0) return;
    this.w16(0x2dda, 0);
    const ax = ((ds[0x20f3 + m] << 8) | ds[0x20df + m]) - 0x102;
    this.w16(0x2dd8, ax);
    this.shape = 0x0e00;
    this.mon.setMode(m);
    this.clrscr();
  }

  /** 0000:0F9F clrscr: the window filled with [2DDC] (int 10h AX=0600h:
   * in a graphics mode BH is the colour), the cursor to its corner. */
  clrscr() {
    const tl = this.u16(0x2dda);
    const br = this.u16(0x2dd8);
    this.mon.scroll(0, this.ds[0x2ddc], tl >> 8, tl & 0xff, br >> 8, br & 0xff);
    this.setCursor(tl);
  }

  /** 0000:0F83 clreol: from the cursor to the window's right edge, on its
   * row, filled with [2DDC]. */
  clreol() {
    const { dx } = this.getCursor();
    this.mon.scroll(0, this.ds[0x2ddc], dx >> 8, dx & 0xff, dx >> 8, this.ds[0x2dd8]);
  }

  /** 0000:124A window(x1, y1, x2, y2), 1-based; the cursor to its corner. */
  window(x1, y1, x2, y2) {
    const dx = (((y1 & 0xff) << 8) | (x1 & 0xff)) - 0x101;
    const cx = (((y2 & 0xff) << 8) | (x2 & 0xff)) - 0x101;
    this.w16(0x2dda, dx);
    this.w16(0x2dd8, cx);
    this.setCursor(dx & 0xffff);
  }

  /** 0000:0FC1 gotoxy(x, y), 1-based in the window (bytes; 16-bit
   * arithmetic as the code does it). */
  gotoxy(x, y) {
    let dx = this.u16(0x2dda);
    const dl = ((dx & 0xff) + (x & 0xff)) & 0xff;
    const dh = ((dx >> 8) + (y & 0xff)) & 0xff;
    dx = (((dh << 8) | dl) - 0x101) & 0xffff;
    this.setCursor(dx);
  }

  /** 0000:102F: the cursor in the window, 1-based: al the column, ah the
   * row (as a word: col | row << 8). */
  wherexy() {
    return (this.getCursor().dx - this.u16(0x2dda) + 0x101) & 0xffff;
  }

  /** 0000:15AC (cputs in a graphics mode, via 1369): to the NUL or the
   * end. LF a row down (scrolling the window up in the background colour
   * at its bottom), CR to the window's left, BS a column back; anything
   * else a cell, wrapping at the right edge. The cursor follows at the
   * end (the hook), not on the way. */
  cputs(str, at = 0) {
    const ds = this.ds;
    const a = ds[0x2ddc];
    ds[0x210c] = a & 0x0f;
    ds[0x210d] = a >> 4;
    this.cursorAway();
    let { dx: cx } = this.getCursor();
    let ch = cx >> 8;
    let cl = cx & 0xff;
    const left = ds[0x2dda];
    const scroll = () => {                    // 1586
      if (ch > ds[0x2dd9]) {
        const tl = this.u16(0x2dda);
        this.mon.scroll(1, ds[0x210d], tl >> 8, tl & 0xff, ds[0x2dd9], ds[0x2dd8]);
        ch = (ch - 1) & 0xff;
      }
    };
    const place = () => { this.mon.cur = { row: ch, col: cl }; };   // 1600: the BIOS's own AH=2
    for (let i = at; ; i++) {
      const c = i < str.length ? str[i] : 0;
      if (c === 0x0a) { ch = (ch + 1) & 0xff; scroll(); place(); continue; }
      if (c === 0x0d) { cl = left; place(); continue; }
      if (c === 0x08) { cl = (cl - 1) & 0xff; place(); continue; }
      if (c === 0) break;
      this.mon.cell((ch * 0x500 + cl) & 0xffff, c, ds[0x210c], ds[0x210d]);
      cl = (cl + 1) & 0xff;
      if (cl > ds[0x2dd8]) {
        ch = (ch + 1) & 0xff;
        cl = left;
        scroll();
      }
    }
    this.setCursor((ch << 8) | cl);
  }

  /** 0000:0D28 putch: a string of one. */
  putch(c) { this.cputs([c & 0xff]); }

  /** 0000:0D3F: cputs in attribute `attr`, [2DDC] put back. */
  cputsAttr(str, attr) {
    const was = this.ds[0x2ddc];
    this.ds[0x2ddc] = attr;
    this.cputs(str);
    this.ds[0x2ddc] = was;
  }

  /** 0000:11FB: a Pascal string (its length byte first) with cputs -- to
   * its first NUL, as cputs goes. */
  writeP(p) { this.cputs(p.subarray(1, 1 + p[0])); }

  // -- the keyboard (0000:0FE3 / 0FF5) ---------------------------------------

  /** 0FE3 keypressed: a scan code kept, or int 16h AH=1. */
  keypressed() { return this.ds[0x209e] !== 0 || this.input.peek() !== null; }

  /** 0FF5 getch: the scan code kept, or int 16h AH=0 -- an extended key's
   * 0 now, its scan code ([209E]) next time. Only called with a key there. */
  getch() {
    const ds = this.ds;
    const al = ds[0x209e];
    ds[0x209e] = 0;
    if (al) return al;
    const ax = this.input.key() ?? 0;
    if ((ax & 0xff) === 0) ds[0x209e] = (ax >> 8) & 0xff;
    return ax & 0xff;
  }

  /** int 16h AH=0 as the games call it at the end (<<TASTE>>): a key. */
  * waitKey() {
    for (;;) {
      const k = this.input.key();
      if (k !== null) return k;
      yield;
    }
  }

  /** 0000:2136 delay(ms). */
  * delay(ms) {
    yield { until: this.clock.now() + ms };
  }

  // -- the cursor's shape (0000:09C9..0A93) ----------------------------------

  /** 09C9: off -- the first time the shape kept in [2DD4]; [1FEA] + 1. */
  cursorOff() {
    const ds = this.ds;
    if (ds[0x1fea] === 0) this.w16(0x2dd4, this.getCursor().cx);
    ds[0x1fea] = (ds[0x1fea] + 1) & 0xff;
    this.setShape(0x0e00);
  }

  /** 09F1: on again at the outermost level (the shape [2DD4]). */
  cursorOn() {
    const ds = this.ds;
    if (ds[0x1fea] <= 1) {
      ds[0x1fea] = 0;
      this.setShape(this.u16(0x2dd4));
    } else ds[0x1fea] -= 1;
  }

  /** 09EC: on, whatever the nesting. */
  cursorReset() {
    this.ds[0x1fea] = 0;
    this.cursorOn();
  }

  /** 0A11: the block cursor (overwrite), 000Eh. */
  cursorBlock() {
    if (this.ds[0x1fea] === 0) this.setShape(0x000e);
    else this.w16(0x2dd4, 0x000e);
  }

  /** 0A2D: the line cursor (insert): 0607h (0C0Dh in mode 7). */
  cursorLine() {
    const cx = this.mon.mode === 7 ? 0x0c0d : 0x0607;
    if (this.ds[0x1fea] === 0) this.setShape(cx);
    else this.w16(0x2dd4, cx);
  }

  /** 0A55: the state to put back: the shape and the nesting. */
  cursorState() {
    if (this.ds[0x1fea] === 0) return { shape: this.getCursor().cx, nest: 0 };
    return { shape: this.u16(0x2dd4), nest: this.ds[0x1fea] };
  }

  /** 0A75. */
  cursorRestore({ shape, nest }) {
    this.w16(0x2dd4, shape);
    this.ds[0x1fea] = nest;
    if (nest === 0) this.setShape(shape);
  }

  // -- the line editor ---------------------------------------------------

  /** 0000:0205: is `ax` one of the 20 words at DS:1FBC (0 never). */
  exitKey(ax) {
    if (ax === 0) return false;
    for (let i = 0; i < 0x14; i++) if (this.u16(0x1fbc + 2 * i) === ax) return true;
    return false;
  }

  /**
   * 0000:0232: a line edited in place at the cursor, `maxlen` cells wide,
   * only the characters in `charset` (a C string: strchr, 0000:2AE0) typed.
   * `dst` / `src` Pascal strings (Uint8Array(256), the length first; they
   * may be one). A generator: it polls the keyboard and the button once a
   * frame. Ends with [2DCA]: 0 Enter, 7 Esc, 8 a click off the field (7 +
   * the flag at bp-5), 1..6 Up Down Ctrl-Left Ctrl-Right PgUp PgDn, else
   * the key (FFxxh for a character) -- Esc and the others only while
   * [1FB7] is set (else Esc clears the field and returns without setting
   * [2DCA]).
   */
  * edit(maxlen, charset, dst, src) {
    const ds = this.ds;
    const s8 = (v) => (v << 24) >> 24;
    const inSet = (c) => { for (let i = 0; ; i++) { const x = i < charset.length ? charset[i] : 0; if (x === c) return true; if (x === 0) return false; } };
    let ins = 1;                              // bp-0Dh
    let btn = ds[0x1fe8] ? ds[0x1fe8] : ds[0x209c] & 1;   // bp-0Ch
    const attr0 = ds[0x2ddc];                 // bp-0Bh
    const saved = this.cursorState();         // bp-0Ah / bp-8 (0A55)
    const at = this.wherexy();
    const col0 = at & 0xff;                   // bp-4
    const row0 = at >> 8;                     // bp-3
    this.cursorReset();                       // 09EC
    this.cursorLine();                        // 0A2D
    this.cursorOff();                         // 09C9
    this.input.hide();
    if (ds[0x1fba] === 0xff) ds[0x2dcc] = ((ds[0x2ddc] >> 4) + ((ds[0x2ddc] << 4) & 0xff)) & 0x7f;
    pcopy(dst, src, 1, maxlen);               // 104C
    if (s8(ds[0x1fba]) >= 0) ds[0x2ddc] = ds[0x1fba];
    if (ds[0x1fb9]) ds[0x2ddc] = ds[0x2dcc];
    this.writeP(dst);                         // 11FB
    ds[0x2ddc] = s8(ds[0x1fba]) >= 0 ? ds[0x1fba] : attr0;
    let di;
    for (di = dst[0]; di < maxlen; di++) this.putch(ds[0x1fb4]);
    this.input.show();
    di = dst[0];
    let si = di + 1;
    const home = () => this.gotoxy(col0, row0);
    const there = () => this.gotoxy((col0 + si - 1) & 0xff, row0);
    // 031A / 0479: a click on the field's row, within it, puts the cursor
    // there ([2098]/[209A] in the units the mouse is in: cells of 8x8
    // unless [209D]).
    const click = () => {
      const left = ds[0x2dda];
      const top = ds[0x2ddb];
      const mx = ds[0x2098];
      if (row0 + top - 1 !== ds[0x209a]) return false;
      if (col0 + left - 1 > mx) return false;
      if (col0 + left + maxlen - 1 <= mx) return false;
      si = mx - col0 - left + 2;
      if (si > di) si = di + 1;
      return true;
    };
    if (btn) click();
    there();
    let key;
    let scan;
    let ext;
    for (;;) {
      // 039A
      this.cursorOn();                        // 09F1
      ext = 0;                                // bp-5
      for (;;) {
        yield;                                // the port: one poll a frame
        key = 0x0a;
        if (this.keypressed()) key = this.getch();
        btn = ds[0x209c] & 1;
        if (btn) {
          if (ds[0x1fb7] || ds[0x1fbb]) { key = 0x1b; ext = 1; } else key = 7;
        }
        if (key !== 0x0a) break;
      }
      this.cursorOff();                       // 09C9
      if (ds[0x1fb9]) {
        if (inSet(key) && key !== 0) {
          home();
          this.input.hide();
          for (di = 1; di <= maxlen; di++) this.putch(ds[0x1fb4]);
          this.input.show();
          home();
          dst[0] = 0;
          di = 0;
          si = 1;
        } else {
          home();
          this.input.hide();
          this.writeP(dst);
          this.input.show();
        }
      }
      ds[0x1fb9] = 0;
      if (btn && click()) {
        there();
        key = 0xff;
        ext = 0;
      }
      scan = 0;                               // bp-1
      if (key === 0) {
        scan = this.getch();
        key = 0xff;
      }
      switch (scan) {
        case 0x47: si = 1; home(); break;     // Home
        case 0x4b: if (si > 1) { si--; there(); } break;
        case 0x4d: if (di + 1 > si) { si++; there(); } break;
        case 0x4f: si = di + 1; this.gotoxy((col0 + di) & 0xff, row0); break;   // End
        case 0x52:                            // Ins
          ins = ins ? 0 : 1;
          if (!ins) this.cursorBlock(); else this.cursorLine();
          break;
        case 0x53:                            // Del
          if (di + 1 !== si) {
            pdelete(dst, si, 1);
            home();
            this.input.hide();
            this.writeP(dst);
            this.putch(ds[0x1fb4]);
            this.input.show();
            di--;
            there();
          }
          break;
        case 0x77:                            // Ctrl-Home: the field emptied
          dst[0] = 0;
          home();
          this.input.hide();
          for (di = 1; di <= maxlen; di++) this.putch(ds[0x1fb4]);
          this.input.show();
          home();
          di = 0;
          si = 1;
          break;
        default: break;
      }
      // 0638
      if (key === 7) key = 0xff;
      else if (key === 8) {
        if (si !== 1) {
          di--;
          si--;
          pdelete(dst, si, 1);
          this.input.hide();
          home();
          this.writeP(dst);
          this.putch(ds[0x1fb4]);
          this.input.show();
          there();
        }
      } else if (key === 0x1b && !ds[0x1fb7]) {
        // 065F: Esc without [1FB7] -- emptied (or, after a click, shown
        // again), padded with blanks, and out without [2DCA] or [2DDC].
        if (!ext) {
          dst[0] = 0;
          home();
          this.input.hide();
          for (di = 0; di < maxlen; di++) this.putch(0x20);
        } else {
          home();
          this.input.hide();
          this.writeP(dst);
          for (; di < maxlen; di++) this.putch(0x20);
        }
        this.input.show();
        this.cursorRestore(saved);            // 0908
        return dst;
      }
      // 071A: a character of the set.
      if (inSet(key) && (maxlen > di || (si <= di && !ins))) {
        if (ins) {
          ds[0x1fb6] = key;
          pinsert(ds.subarray(0x1fb5), dst, si);   // 113E
          di++;
        } else {
          dst[si] = key;
          if (si > di) { di++; dst[0]++; }
        }
        home();
        this.input.hide();
        si++;
        this.writeP(dst);
        this.input.show();
        there();
      }
      // 07AA
      if (key === 0xff) key = 0;
      if (key === 0x0d) break;
      if (key === 0x1b || [0x48, 0x50, 0x49, 0x51, 0x73, 0x74].includes(scan) || this.exitKey(((scan << 8) | key) & 0xffff)) {
        if (ds[0x1fb7]) break;
      }
    }
    // 0808: shown once more, blanks after it.
    home();
    this.input.hide();
    this.writeP(dst);
    for (si = di; si < maxlen; si++) this.putch(0x20);
    this.input.show();
    let r;
    if (key === 0x0d) r = 0;
    else if (key === 0x1b) r = ext + 7;
    else {
      r = { 0x48: 1, 0x50: 2, 0x73: 3, 0x74: 4, 0x49: 5, 0x51: 6 }[scan];
      if (r === undefined) {
        r = ((scan << 8) | key) & 0xffff;
        if (r < 0x100) r |= 0xff00;
      }
    }
    this.w16(0x2dca, r);
    ds[0x2ddc] = attr0;                       // 08E3
    if (ds[0x1fb8]) while (dst[dst[0]] === 0x20) dst[0]--;
    this.cursorRestore(saved);                // 0908 (0A75)
    return dst;
  }
}

// -- Pascal strings (segment 0000's string unit) -----------------------------

/** 0000:104C copy(src, index, count) into dst (they may be one). */
export function pcopy(dst, src, index, count) {
  const len = src[0];
  let n = len - index;
  if (n < 0) n = 0;
  else {
    n += 1;
    if (n > count) n = count;
  }
  const part = src.slice(index, index + n);
  dst[0] = n;
  dst.set(part, 1);
  return dst;
}

/** 0000:10DC delete(s, index, count). */
export function pdelete(s, index, count) {
  if (count === 0) return s;
  const len = s[0];
  if (len < index) return s;
  const end = index + count;
  if (end > 0xff || len < end) { s[0] = (index - 1) & 0xff; return s; }
  s.copyWithin(index, end, len + 1);
  s[0] = len - count;
  return s;
}

/** 0000:113E insert(src, dst, index): dst's length grows by src's (in a
 * byte), the tail moved up from index (an index past the end appends). */
export function pinsert(src, dst, index) {
  const ah = src[0];
  let dh = dst[0];
  const newLen = (dh + ah) & 0xff;
  dst[0] = newLen;
  let idx = index;
  let n;
  if (dh - idx < 0) { idx = dh + 1; n = 0; } else n = dh - idx + 1;
  for (let k = n - 1; k >= 0; k--) dst[(idx + ah + k) & 0xff] = dst[(idx + k) & 0xff];
  for (let k = 0; k < src[0]; k++) dst[(idx + k) & 0xff] = src[1 + k];
  return dst;
}

/** 0000:10B2: a C string as a Pascal one (its length in a byte). */
export function ptoP(c) {
  const p = new Uint8Array(256);
  let n = 0;
  while (n < c.length && c[n]) { p[1 + (n & 0xff)] = c[n]; n++; }
  p[0] = n & 0xff;
  return p;
}

/** 0000:1199: two Pascal strings compared: 0 the same, -1 / 1. */
export function pcompare(a, b) {
  const n = Math.min(a[0], b[0]);
  for (let i = 1; i <= n; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  if (a[0] === b[0]) return 0;
  return a[0] < b[0] ? -1 : 1;
}

/** 0000:0C92: a Pascal string upper-cased (a..z, and the code page's
 * ü é ä å ç æ ö ñ, 0000:0CCC) into dst. */
export function pupper(dst, src) {
  const n = src[0];
  dst[0] = n;
  for (let i = 1; i <= n; i++) dst[i] = upcase(src[i]);
  return dst;
}

// -- the screen -------------------------------------------------------------

const fetchBytes = (url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`no file ${url}`))))
  .then((b) => new Uint8Array(b));

/** (VR's game room -- vga.js `host.direct` -- only: the monitor's I/O button, bottom left, an OK -- the Info-Assistent's
 *  and the Werbung's way to hand in early, the user's) Where it is, in screen pixels, and its drawing on the planes. */
export const OK = { x0: 25, x1: 58, y0: 320, y1: 342 };
export function drawOk(mon) {
  const P = mon.px, at = (x, y) => y * 640 + x, face = P[at(40, 326)], ink = P[at(31, 331)];
  for (let y = 329; y <= 339; y++) for (let x = 27; x <= 56; x++) P[at(x, y)] = face;
  // (O and K, seven rows, strokes two pixels wide, as the I/O's)
  const O = ['.oooo.', 'oo..oo', 'oo..oo', 'oo..oo', 'oo..oo', 'oo..oo', '.oooo.'];
  const K = ['oo..oo', 'oo.oo.', 'oooo..', 'ooo...', 'oooo..', 'oo.oo.', 'oo..oo'];
  [[O, 34], [K, 43]].forEach(([g, x0]) => g.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'o') P[at(x0 + c, 331 + r)] = ink; })));
}

/**
 * 02DD:BD31 + BE19: the monitor. DAC 0 black (0000:140C), the window one
 * row and column larger ([2DD8] + 101h), [2DDC] 0 and clrscr (the whole
 * screen black), the attribute registers all 0 (DS:1ACE), the four planes
 * to A000:1810 (here the combined `himoni.bin`), the DAC 0..15 from
 * HIMONI.PAL (0000:1772), the attribute registers 0..15 (DS:1ADF).
 */
export async function monitorScreen(crt, assets) {
  const [pic, pal] = await Promise.all([fetchBytes(`${assets}bin/himoni.bin`), fetchBytes(`${assets}bin/himoni.pal`)]);
  const { mon, ds } = crt;
  mon.setDac(0, 0, 0, 0);
  crt.w16(0x2dd8, crt.u16(0x2dd8) + 0x101);
  ds[0x2ddc] = 0;
  crt.clrscr();
  mon.setAttrs(ds.subarray(0x1ace));
  mon.blit(0x1810, pic, MW, pic.length / MW);
  mon.setDacBlock(0, pal, 0x10);
  mon.setAttrs(ds.subarray(0x1adf));
}

export { FRAME_MS };

// int 10h 1130h BH=6: the VGA BIOS's 8x16 font (DOSBox's copy, int10_font_16).
const FONT16_B64 = ''
  + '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'
  + 'AAAAAAAAAAAAAP7AwMDAAAAAAAAAAAAAAAD+BgYGBgAAAAAAAMDAwsbMGDBgzpsGDB8AAADAwMLGzBgwZs6WPgYGAAAAABgYABgY'
  + 'GDw8PBgAAAAAAAAAAAA2bNhsNgAAAAAAAAAAAAAA2Gw2bNgAAAAAAAARRBFEEUQRRBFEEUQRRBFEVapVqlWqVapVqlWqVapVqt13'
  + '3Xfdd9133Xfdd9133XcYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGPgYGBgYGBgYGBgYGBgY+Bj4GBgYGBgYGBg2NjY2NjY29jY2NjY2'
  + 'NjY2AAAAAAAAAP42NjY2NjY2NgAAAAAA+Bj4GBgYGBgYGBg2NjY2NvYG9jY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NgAAAAAA/gb2'
  + 'NjY2NjY2NjY2NjY2NvYG/gAAAAAAAAAANjY2NjY2Nv4AAAAAAAAAABgYGBgY+Bj4AAAAAAAAAAAAAAAAAAAA+BgYGBgYGBgYGBgY'
  + 'GBgYGB8AAAAAAAAAABgYGBgYGBj/AAAAAAAAAAAAAAAAAAAA/xgYGBgYGBgYGBgYGBgYGB8YGBgYGBgYGAAAAAAAAAD/AAAAAAAA'
  + 'AAAYGBgYGBgY/xgYGBgYGBgYGBgYGBgfGB8YGBgYGBgYGDY2NjY2NjY3NjY2NjY2NjY2NjY2NjcwPwAAAAAAAAAAAAAAAAA/MDc2'
  + 'NjY2NjY2NjY2NjY29wD/AAAAAAAAAAAAAAAAAP8A9zY2NjY2NjY2NjY2NjY3MDc2NjY2NjY2NgAAAAAA/wD/AAAAAAAAAAA2NjY2'
  + 'NvcA9zY2NjY2NjY2GBgYGBj/AP8AAAAAAAAAADY2NjY2Njb/AAAAAAAAAAAAAAAAAP8A/xgYGBgYGBgYAAAAAAAAAP82NjY2NjY2'
  + 'NjY2NjY2NjY/AAAAAAAAAAAYGBgYGB8YHwAAAAAAAAAAAAAAAAAfGB8YGBgYGBgYGAAAAAAAAAA/NjY2NjY2NjY2NjY2NjY2/zY2'
  + 'NjY2NjY2GBgYGBj/GP8YGBgYGBgYGBgYGBgYGBj4AAAAAAAAAAAAAAAAAAAAHxgYGBgYGBgY/////////////////////wAAAAAA'
  + 'AAD////////////w8PDw8PDw8PDw8PDw8PDwDw8PDw8PDw8PDw8PDw8PD/////////8AAAAAAAAAAAAAAAAAAHbc2NjY3HYAAAAA'
  + 'AAB4zMzM2MzGxsbMAAAAAAAA/sbGwMDAwMDAwAAAAAAAAAAA/mxsbGxsbGwAAAAAAAAA/sZgMBgwYMb+AAAAAAAAAAAAftjY2NjY'
  + 'cAAAAAAAAAAAZmZmZmZ8YGDAAAAAAAAAAHbcGBgYGBgYAAAAAAAAAH4YPGZmZjwYfgAAAAAAAAA4bMbG/sbGbDgAAAAAAAA4bMbG'
  + 'xmxsbGzuAAAAAAAAHjAYDD5mZmZmPAAAAAAAAAAAAH7b29t+AAAAAAAAAAAAAwZ+29vzfmDAAAAAAAAAHDBgYHxgYGAwHAAAAAAA'
  + 'AAB8xsbGxsbGxsYAAAAAAAAAAP4AAP4AAP4AAAAAAAAAAAAYGH4YGAAA/wAAAAAAAAAwGAwGDBgwAH4AAAAAAAAADBgwYDAYDAB+'
  + 'AAAAAAAADhsbGBgYGBgYGBgYGBgYGBgYGBgYGNjY2HAAAAAAAAAAABgYAH4AGBgAAAAAAAAAAAAAdtwAdtwAAAAAAAAAOGxsOAAA'
  + 'AAAAAAAAAAAAAAAAAAAAABgYAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAADwwMDAwM7GxsPBwAAAAAANhsbGxsbAAAAAAAAAAAAABw'
  + '2DBgyPgAAAAAAAAAAAAAAAAAfHx8fHx8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
const FONT16 = Uint8Array.from(atob(FONT16_B64), (c) => c.charCodeAt(0));
