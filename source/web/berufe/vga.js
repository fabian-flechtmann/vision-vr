// BERUFE.EXE's screen and its two off-screen buffers, with the library's
// drawing routines, so a ported game can be written the way the original
// draws: the picture buffer (segment 147F, `[1B2C]`), the work buffer (241F,
// `[1B2E]`) and the screen (A000), 320x200 colour indices each. Addresses are
// in segment 02DD unless they say otherwise.

import { chipSound, chipData } from '../../vr/chipsound.js';
import { paintIndexed } from '../../shared/vga.js';

export { paintIndexed };   // (the games hall's too: lib-arcade.js)
export const W = 320;
export const H = 200;
const SIZE = W * H;

/** A cel bank (unpacked `.gra`): u16 offsets, then per cel u8 height, u8
 * width, the rows (tools/vision/berufe.py). */
export function parseBank(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = dv.getUint16(0, true) / 2;
  const cels = [];
  for (let k = 0; k < count; k++) {
    const at = dv.getUint16(2 * k, true);
    const h = bytes[at];
    const w = bytes[at + 1];
    cels.push({ w, h, px: bytes.subarray(at + 2, at + 2 + w * h) });
  }
  return cels;
}

/** A host that draws the pointer itself -- VR's game room (vr/gameroom.js); off for the workbench: `direct` the
 * pointer where the event puts it, not kept in the game's window nor slowed (a window one pixel across on an axis --
 * the cranes' -- kept on it); `own` the EXE's pointer cels not drawn but noted in `pointer` (which, its colours, where
 * against the pointer, when) -- `at` the pointer the game was last given. */
export const host = { direct: false, own: false, pointer: null, at: { x: 0, y: 0 }, paused: false, park: false, inWindow: true, aim: { dx: 0, dy: 0 }, manual: null, scroll: null, backdrop: null };
// (`scroll`: the picture's row at the top of the game's window, where a game scrolls one taller than it -- the U-boat's
// rides (boot.js): VR's game room moves its screen up the wall with it, the whole picture's height; null: none.
// `backdrop`: that whole picture, `{ px, dac }` -- its pixels (W x H palette indices) and the live DAC: the wall round
// the screen, dimmed)
// (`aim`: from where the host's pointer is to the game's point -- a game drawing its pointer so that a part of it, not
// its point, is under the host's: the Algenautomat's fingertips)
// (`inWindow`: the host's pointer over the game's own window -- outside it the game's pointer parked, the host's own cursor shown)
// (`park`: the move the host sends while its own cursor is off the game -- the pointer to the bottom row, not kept in)
// (`paused`: the host's menu open -- no frame stepped, the game's own clock (its frames) held, its song held: runFrames)

export class Vga {
  /** `cleared`: the room's script blanked the screen before the game (`grafix`: 008D:0D50 zeroes the DAC and A000) --
   *  every pixel index 0, none left showing the room. */
  constructor(canvas, { cleared = false } = {}) {
    this.ctx = canvas.getContext('2d');
    this.image = this.ctx.createImageData(W, H);
    this.pic = new Uint8Array(SIZE);      // 147F
    this.work = new Uint8Array(SIZE);     // 241F
    this.screen = new Uint8Array(SIZE);   // A000
    this.dac = new Uint8Array(768);       // 6-bit, as the DAC holds it
    this.cels = [];                       // the bank [2332] points at
    this.pointerCels = [];                // the EXE's own pointer bank, 1171:0000 (pointer.gra)
    // BERUFE does not clear the screen: what a game has not drawn yet is
    // what was there before it, so it is left transparent (over the room).
    this.drawn = new Uint8Array(SIZE);
    if (cleared) this.drawn.fill(1);
  }

  /** Every write goes through here: offsets wrap in the 64K segment as on
   * the PC, and past the buffer's end they are dropped. */
  put(buf, d, v) {
    d &= 0xffff;
    if (d >= buf.length) return;
    buf[d] = v;
    if (buf === this.screen) this.drawn[d] = 1;
  }

  /** `.pal` entries 0..127 and the ramp at 248..255 (C67C, C7E1), 6-bit. */
  setPalette(lower, ramp) {
    this.dac.fill(0);
    this.dac.set(lower.subarray(0, 384), 0);
    this.dac.set(ramp.subarray(0, 24), 248 * 3);
  }

  /** The cel drawers, by the buffer they write: BEF5/BF42/BF8F the work
   * buffer, BEFA/BF8A the picture, BEFF/BF94 the screen; the first of each
   * pair opaque, BF8A..BF94 skip colour 0. Rows are 320 apart, nothing is
   * clipped. */
  cel(buf, n, x, y, transparent) {
    const c = this.cels[n];
    if (!c) return;
    const cut = host.direct;              // (the host's: cut at the screen's sides, not wrapped onto the next row -- `host`)
    for (let r = 0, si = 0; r < c.h; r++) {
      const row = (y + r) * W + x;
      for (let k = 0; k < c.w; k++, si++) {
        const v = c.px[si];
        if (cut && (x + k < 0 || x + k >= W)) continue;
        if (!transparent || v) this.put(buf, row + k, v);
      }
    }
  }

  /** BFEE (work, skipping 0), BF42 (work, opaque: `transparent` false):
   * mirrored left to right. Like the original it lands a pixel right of x
   * (it starts at x + w). */
  celMirror(buf, n, x, y, transparent = true) {
    const c = this.cels[n];
    if (!c) return;
    for (let r = 0, si = 0; r < c.h; r++) {
      for (let k = 0; k < c.w; k++, si++) {
        const v = c.px[si];
        if (host.direct && (x + c.w - k < 0 || x + c.w - k >= W)) continue;
        if (!transparent || v) this.put(buf, (y + r) * W + x + c.w - k, v);
      }
    }
  }

  /** C769 (cel 0, the arrow, to the screen), C78E (cel 0 to the work
   * buffer), C7B3 (cel 1, the hand, to the screen): the EXE's pointer bank
   * (1171:0000) put in [2332] for one BF94 / BF8F, skipping 0, and the
   * game's bank back. */
  pointer(buf, n, x, y) {
    if (host.own) { host.pointer = { cel: this.pointerCels[n], n, dac: this.dac, ox: x - host.at.x, oy: y - host.at.y, t: performance.now() }; return; }
    const was = this.cels;
    this.cels = this.pointerCels;
    this.cel(buf, n, x, y, true);
    this.cels = was;
  }

  /** The library's row for a y in its cel and shape routines: `xchg bh,bl`
   * and (bx >> 2) + bx -- y * 320 for 0..255, anything else lands
   * elsewhere (a y of -1 is 3FFEh, row 51). */
  static row(y) {
    const bx = ((y & 0xff) << 8) | ((y >> 8) & 0xff);
    return ((bx >> 2) + bx) & 0xffff;
  }

  /** C12B (to `buf` = the far block [2334]), C130 (the picture), C135 (the
   * screen): cel n's shape in one colour, where the cel is not 0. C1E2
   * (`flip`, the picture): the same upside down, starting at row y + h as
   * C056 does. */
  silhouette(buf, colour, n, x, y, flip = false) {
    const c = this.cels[n];
    if (!c) return;
    let di = (Vga.row(y) + x + (flip ? c.h * W : 0)) & 0xffff;
    const next = flip ? -(W + c.w) : W - c.w;
    for (let r = 0, si = 0; r < c.h; r++) {
      for (let k = 0; k < c.w; k++, si++) {
        if (c.px[si]) this.put(buf, di, colour);
        di = (di + 1) & 0xffff;
      }
      di = (di + next) & 0xffff;
    }
  }

  /** C192(value, cel, x, y): where cel n is not 0, the picture's byte gets
   * `value` added (in a byte). */
  shade(value, n, x, y) {
    const c = this.cels[n];
    if (!c) return;
    let di = (Vga.row(y) + x) & 0xffff;
    for (let r = 0, si = 0; r < c.h; r++) {
      for (let k = 0; k < c.w; k++, si++) {
        if (c.px[si]) this.put(this.pic, di, (this.pic[di] + value) & 0xff);
        di = (di + 1) & 0xffff;
      }
      di = (di + W - c.w) & 0xffff;
    }
  }

  /** C24B(cel, x, y): where cel n is not 0, the picture's byte put back
   * from `src` (the far block [2334] points at, holding the picture's rows
   * from 70 on: read 5780h before). */
  unshape(src, n, x, y) {
    const c = this.cels[n];
    if (!c) return;
    let di = (Vga.row(y) + x) & 0xffff;
    for (let r = 0, si = 0; r < c.h; r++) {
      for (let k = 0; k < c.w; k++, si++) {
        if (c.px[si]) this.put(this.pic, di, src[(di - 0x5780) & 0xffff]);
        di = (di + 1) & 0xffff;
      }
      di = (di + W - c.w) & 0xffff;
    }
  }

  /** C056 (work, skipping 0): upside down, a row lower (it starts at row
   * y + h). C0C1 (`mirror`): turned round, a pixel right and a row down. */
  celFlip(buf, n, x, y, mirror = false) {
    const c = this.cels[n];
    if (!c) return;
    for (let r = 0, si = 0; r < c.h; r++) {
      for (let k = 0; k < c.w; k++, si++) {
        const v = c.px[si];
        if (v) this.put(buf, (y + c.h - r) * W + x + (mirror ? c.w - k : k), v);
      }
    }
  }

  /** A w x h block, row by row (args sx, sy, w, h, dx, dy): CE4E (work to
   * work), CE55 (picture to picture), CE5C (picture to work), CE64 (work
   * to picture), CE69 (work to screen), CE45 (the backup [2334] to the
   * picture). With `over`, skipping colour 0 -- CED6 (picture to work),
   * CEDE (the backup to the picture), CEE7 (work to picture), CEEC (work
   * to screen), all CEF2's code, whose row count is a byte (CF31). */
  copy(src, dst, sx, sy, w, h, dx, dy, over = false) {
    if (over) h &= 0xff;
    if (!w || !h) return;
    let si = (sy * W + sx) & 0xffff;
    let di = (dy * W + dx) & 0xffff;
    const cut = host.direct;              // (the host's: columns past the screen's side left out, not wrapped -- `host`)
    for (let r = 0; r < h; r++) {
      for (let k = 0; k < w; k++) {
        if (cut && (sx + k >= W || dx + k >= W)) continue;
        const s = (si + k) & 0xffff;
        const v = s < src.length ? src[s] : 0;
        if (!over || v) this.put(dst, di + k, v);
      }
      si = (si + W) & 0xffff;
      di = (di + W) & 0xffff;
    }
  }

  copyOver(src, dst, sx, sy, w, h, dx, dy) {
    this.copy(src, dst, sx, sy, w, h, dx, dy, true);
  }

  /** CF65: work buffer to the screen skipping 0, turned round: it reads
   * from row sy + h, column sx + w backwards (row sy and column sx are
   * never read), writing forwards. Its row count is a byte, as CEF2's. */
  copyTurned(src, dst, sx, sy, w, h, dx, dy) {
    const rows = h & 0xff;
    w &= 0xffff;
    if (!rows || !w) return;
    let si = (Math.imul(W, h & 0xffff) + w + sy * W + sx) & 0xffff;
    let di = (dy * W + dx) & 0xffff;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < w; k++) {
        const s = (si - k) & 0xffff;
        const v = s < src.length ? src[s] : 0;
        if (v) this.put(dst, di + k, v);
      }
      si = (si - W) & 0xffff;
      di = (di + W) & 0xffff;
    }
  }

  /** CFEB: the picture to the screen in words -- an odd width loses its
   * last column. Its row count is not checked: 0 or less wraps (0 is
   * 65536 rows), as on the PC. */
  restore(sx, sy, w, h, dx, dy) {
    const words = (w & 0xffff) >> 1;
    if (!words) return;
    const rows = (h & 0xffff) || 0x10000;
    let si = (sy * W + sx) & 0xffff;
    let di = (dy * W + dx) & 0xffff;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < words * 2; k++) {
        const s = (si + k) & 0xffff;
        this.put(this.screen, di + k, s < SIZE ? this.pic[s] : 0);
      }
      si = (si + W) & 0xffff;
      di = (di + W) & 0xffff;
    }
  }

  /** 0000:29B7(dstoff, dstseg, srcoff, srcseg, n): n bytes. */
  move(dst, dOff, src, sOff, n) {
    for (let i = 0; i < n; i++) {
      const s = sOff + i;
      this.put(dst, dOff + i, s < src.length ? src[s] : 0);
    }
  }

  /** 10F9:002F: fill a block of a buffer with one colour. */
  fill(buf, x, y, w, h, colour) {
    for (let r = 0; r < h; r++) {
      const base = (y + r) * W + x;
      for (let k = 0; k < w; k++) this.put(buf, base + k, colour);
    }
  }

  /** BEE4: the work buffer's first 4268h words to 0. */
  clearWork() {
    this.work.fill(0, 0, 0x84d0);
  }

  /** 0000:140C(n, r, g, b): one DAC colour (int 10h 1010h; the DAC keeps
   * six bits). */
  setDac(n, r, g, b) {
    this.dac.set([r & 63, g & 63, b & 63], (n & 0xff) * 3);
  }

  /** 0000:1436(start, buffer, count): `count` DAC colours read back (int
   * 10h 1017h; the count a byte), as a copy. */
  dacRead(start, count) {
    const a = (start & 0xff) * 3;
    return this.dac.slice(a, a + (count & 0xff) * 3);
  }

  /** 0000:1772(start, buffer, count): `count` DAC colours from `rgb` (int
   * 10h 1012h). C7D8 is 1772(F8h, DS:1EFE, 8), the ramp. */
  dacWrite(start, rgb, count) {
    for (let i = 0; i < count * 3; i++) this.dac[((start & 0xff) * 3 + i) % 768] = rgb[i] & 63;
  }

  present() {
    paintIndexed(this.image, this.dac, this.screen, 0, this.drawn, SIZE);
    this.ctx.putImageData(this.image, 0, 0);
  }
}

/** The palette files as 6-bit bytes: `palettes.json` holds them as 8-bit
 * (sixToEight), which this inverts exactly. */
export function sixBit(rgbList, count) {
  const out = new Uint8Array(count * 3);
  rgbList.slice(0, count).forEach((c, i) => {
    for (let k = 0; k < 3; k++) out[i * 3 + k] = Math.round(c[k] * 63 / 255);
  });
  return out;
}

/**
 * The mouse and keyboard the way BERUFE's library sees them. The driver's
 * handler (0000:0E6B) sets the position [2098]/[209A] and the buttons [209C]
 * on every event; the position is in pixels ([209D] 1) and kept inside the
 * window the game sets (C7E7 -> 0000:0DF4). Keys wait in the BIOS buffer
 * until the game reads one (int 16h).
 */
export class Input {
  /** `win` the window in the game's coordinates; `shift` what the game
   * adds to them where it draws its pointer (the U-boot's play area is
   * 32 rows down), so the drawn pointer sits under the real one. */
  constructor(canvas, win, start, shift = { x: 0, y: 0 }, relative = false) {
    this.canvas = canvas;
    this.win = win;                       // { x0, x1, y0, y1 }
    this.x = start.x;
    this.y = start.y;
    this.buttons = 0;
    this.held = 0;                        // the mouse's own state ([1EEE])
    this.keyClick = false;                // [1EEC]: Enter pressed a button
    this.keyRight = false;                // [1EF0]: space pressed the right one
    this.keys = [];
    this.mods = 0;                        // 0040:0017 bits 0..3: shift, ctrl, alt
    // `relative`: a game that puts the pointer somewhere (0000:0DCA) and
    // slows the mouse (0000:0C06, int 33h 0Fh) -- the Roboter, while the
    // wire is drawn. The DOS mouse had no screen edge, so while it is
    // slowed the pointer is locked (the press is the gesture the browser
    // wants) and moves by the mouse's movement, a mickey a screen pixel
    // and the game's ratio on top; otherwise it is under the cursor.
    this.relative = relative;
    this.ratio = 1;
    this.slowed = false;
    this.fx = start.x;
    this.fy = start.y;
    this.lastClient = null;
    this.handlers = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      this.handlers.push(() => target.removeEventListener(type, fn, opts));
    };
    const place = (e) => {
      const r = canvas.getBoundingClientRect();
      if (host.direct) {   // (the host's: where it is, no window, no slowing -- see `host`)
        const px = Math.floor((e.clientX - r.left) * W / r.width) - shift.x + (host.park ? 0 : host.aim.dx);
        const py = Math.floor((e.clientY - r.top) * H / r.height) - shift.y + (host.park ? 0 : host.aim.dy);
        // (within the game's window as it is -- no slowing; outside it the pointer parked on the bottom row, out of
        // sight, as when the host's cursor is off the game: the games put back the picture under their pointer from
        // their background, and over what is drawn only on the screen -- the Algenautomat's counters beside its
        // window -- that erased it, the user's. A window one pixel across on an axis, the cranes', kept on it; the
        // drawing cut at the screen's sides, not wrapped round -- cel, copy)
        // (a window that is a line -- the Algen's and the Fischer's pipe, x 175..275 at one height: the pointer is the
        // machine, kept on it as the original keeps it, never parked -- its pipe not past the pool, the user's)
        if (win.y0 === win.y1 || win.x0 === win.x1) {
          this.x = Math.max(win.x0, Math.min(win.x1, px));
          this.y = Math.max(win.y0, Math.min(win.y1, py));
          this.fx = this.x; this.fy = this.y;
          host.at = { x: this.x, y: this.y }; host.inWindow = !host.park;
          return;
        }
        const inside = px >= win.x0 && px <= win.x1 && py >= win.y0 && py <= win.y1;
        host.inWindow = host.park || inside;
        const park = host.park || !inside;
        this.x = Math.max(0, Math.min(W - 1, px));
        this.y = park ? H - 1 : Math.max(0, Math.min(H - 1, py));
        this.fx = this.x; this.fy = this.y;
        host.at = { x: this.x, y: this.y };
        return;
      }
      if (this.relative && this.slowed) {
        let dx = 0;
        let dy = 0;
        if (document.pointerLockElement === canvas) {
          dx = e.movementX || 0;
          dy = e.movementY || 0;
        } else if (this.lastClient) {         // no lock: the cursor's own way
          dx = e.clientX - this.lastClient.x;
          dy = e.clientY - this.lastClient.y;
        }
        this.lastClient = { x: e.clientX, y: e.clientY };
        this.fx = Math.max(win.x0, Math.min(win.x1, this.fx + dx * this.ratio));
        this.fy = Math.max(win.y0, Math.min(win.y1, this.fy + dy * this.ratio));
        this.x = Math.floor(this.fx);
        this.y = Math.floor(this.fy);
        return;
      }
      this.lastClient = { x: e.clientX, y: e.clientY };
      const px = Math.floor((e.clientX - r.left) * W / r.width) - shift.x;
      const py = Math.floor((e.clientY - r.top) * H / r.height) - shift.y;
      this.x = Math.max(win.x0, Math.min(win.x1, px));
      this.y = Math.max(win.y0, Math.min(win.y1, py));
      this.fx = this.x;
      this.fy = this.y;
    };
    const unlock = () => { if (document.pointerLockElement === canvas) document.exitPointerLock?.(); };
    this.unlock = unlock;
    on(canvas, 'pointermove', (e) => { place(e); this.buttons = this.held; });
    on(canvas, 'pointerdown', (e) => {
      place(e);
      if (e.button === 0) this.held |= 1;
      if (e.button === 2) this.held |= 2;
      this.buttons = this.held;
      try { canvas.setPointerCapture?.(e.pointerId); } catch { /* (a host's own events -- VR's game room: no such pointer) */ }
      if (this.relative && e.button === 0 && !host.direct) {
        try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* refused: the cursor's way */ }
      }
      e.preventDefault();
    });
    on(canvas, 'pointerup', (e) => {
      place(e);
      if (e.button === 0) this.held &= ~1;
      if (e.button === 2) this.held &= ~2;
      this.buttons = this.held;
      if (this.relative && e.button === 0) unlock();
    });
    on(canvas, 'contextmenu', (e) => e.preventDefault());
    const mods = (e) => {
      this.mods = (e.shiftKey ? 3 : 0) | (e.ctrlKey ? 4 : 0) | (e.altKey ? 8 : 0);
    };
    on(document, 'keyup', (e) => { mods(e); if (/^(Shift|Control|Alt)$/.test(e.key)) e.preventDefault(); });
    on(document, 'keydown', (e) => {
      mods(e);
      if (/^(Shift|Control|Alt)$/.test(e.key)) { e.preventDefault(); return; }
      const code = KEYS[e.key] ?? (e.key.length === 1 ? e.key.charCodeAt(0) : null);
      if (code === null || code === undefined) return;
      this.keys.push(code);
      e.preventDefault();
    });
  }

  /** 0000:0DCA: the pointer put somewhere. */
  setPos(x, y) {
    this.x = x; this.y = y; this.fx = x; this.fy = y;
  }

  /** 0000:0C06(h, v): mickeys per 8 pixels; the driver's 8 is speed 1. */
  speed(h) {
    this.ratio = 8 / h;
    this.slowed = h > 8;
  }

  /** D61D, every turn: after Enter has pressed the button for one turn,
   * the mouse's own state is back. */
  latch() {
    if (this.keyClick) {
      this.buttons = (this.buttons & ~1) | this.held;
      this.keyClick = false;
    }
  }

  /** D647, every turn in the games that call it: after space has pressed
   * the right button for one turn, the mouse's own right button is back. */
  latchRight() {
    if (this.keyRight) {
      this.buttons = (this.buttons & ~2) | (this.held & 2);
      this.keyRight = false;
    }
  }

  /** int 16h: the next key, as the game takes it (ASCII, or the scan code
   * in the high byte for a key without one). */
  key() {
    return this.keys.length ? this.keys.shift() : null;
  }

  /**
   * D506, a key the library handles itself: Esc ends the game (1), Enter
   * and space toggle the left and right button, the arrows move the
   * pointer 8 pixels ([1EEA]) inside the window, M and E switch music and
   * effects (D48F, D4D5). Enter and space while the mouse's button is up
   * also set the latch D61D / D647 undo. Returns 1 for Esc, else 0.
   */
  handle(code, toggles) {
    const step = this.step || 8;          // [1EEA]
    const { x0, x1, y0, y1 } = this.win;
    switch (code) {
      case 0x1b: return 1;
      case 0x0d:
        if (!this.held) this.keyClick = true;
        this.buttons ^= 1;
        break;
      case 0x20:
        if (!(this.held & 2)) this.keyRight = true;   // [1EF2] up
        this.buttons ^= 2;
        break;
      case 0x4d: case 0x6d: toggles.music?.(); break;
      case 0x45: case 0x65: toggles.fx?.(); break;
      case 0x4800: if (y0 + step < this.y) this.setPos(this.x, this.y - step); break;
      case 0x5000: if (y1 - step > this.y) this.setPos(this.x, this.y + step); break;
      case 0x4b00: if (x0 + step < this.x) this.setPos(this.x - step, this.y); break;
      case 0x4d00: if (x1 - step > this.x) this.setPos(this.x + step, this.y); break;
      default: break;
    }
    return 0;
  }

  dispose() {
    this.unlock?.();
    for (const off of this.handlers) off();
    this.handlers = [];
  }
}

const KEYS = {
  Escape: 0x1b, Enter: 0x0d, ' ': 0x20,
  ArrowUp: 0x4800, ArrowLeft: 0x4b00, ArrowRight: 0x4d00, ArrowDown: 0x5000,
  Home: 0x4700, PageUp: 0x4900, End: 0x4f00, PageDown: 0x5100, Clear: 0x4c00,
};

/** 0000:1BED srand / 0000:1BFE rand, Borland's: the seed (DS:22AA, 22AC)
 * times 15A4E35h plus 1, the high word's low 15 bits. A new process starts
 * from 1; srand(n) sets it to n. Returns rand(). */
export function borlandRand(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 0x15a4e35) + 1) >>> 0;
    return (s >>> 16) & 0x7fff;
  };
}

/** Wait for the vertical retrace: the games are paced by it, 70 a second. */
export const FRAME_MS = 1000 / 70;

/**
 * Run `step` once per retrace, catching up after a slow frame (at most a
 * few), and show the screen. Timers rather than animation frames: they keep
 * the 70 Hz in a background tab's budget and under a headless run's virtual
 * time alike. Returns a stop function. `step` returns true when the game is
 * over.
 */
export function runFrames(vga, step, onEnd) {
  // (a port that throws: logged, the game over -- `onEnd(error)`: its listeners, pointer and music gone with it, the
  // script that started it on, not waiting for ever)
  let failed = null;
  const guarded = () => { try { return step(); } catch (e) { console.error('minigame:', e); failed = e; return true; } };
  // (a test's own clock -- `host.manual` a list: the game's frames stepped by the script, one call a retrace, not by
  // timers; a bot's reactions counted in frames, the page's load left out)
  if (host.manual) {
    let done = false;
    const one = () => { if (done) return true; done = guarded(); vga.present(); if (done) onEnd(failed); return done; };
    host.manual.push(one);
    return () => { done = true; };
  }
  let last = performance.now();
  let owed = 0;
  let timer = 0;
  let over = false;
  const tick = () => {
    const now = performance.now();
    if (host.paused) { last = now; timer = setTimeout(tick, FRAME_MS); return; }   // (held: the time away not owed)
    owed = Math.min(owed + (now - last) / FRAME_MS, 4);
    last = now;
    while (owed >= 1 && !over) {
      owed -= 1;
      over = guarded();
    }
    vga.present();
    if (over) { onEnd(failed); return; }
    timer = setTimeout(tick, FRAME_MS);
  };
  timer = setTimeout(tick, FRAME_MS);
  return () => { over = true; clearTimeout(timer); };
}

/**
 * A game written as a generator, the way the original is written: it
 * yields where the code waits for the retrace (`yield` -- the next frame)
 * or for the BIOS's timed wait (int 15h 8300h: `yield { ms }`, counted from
 * when it was set, see `timer`). Returns a stop function; `onEnd(value)`
 * gets what the generator returns.
 */
export function runGame(vga, gen, onEnd) {
  let frame = 0;
  let until = 0;
  const clock = { now: () => frame * FRAME_MS };
  const it = gen(clock);
  const step = () => {
    frame += 1;
    if (clock.now() < until) return false;
    // A timed wait already over goes on at once, as the flag is already set.
    for (;;) {
      const r = it.next();
      if (r.done) { result = r.value; return true; }
      until = r.value?.until ?? 0;
      if (!until || until > clock.now()) return false;
    }
  };
  let result;
  return runFrames(vga, step, (failed) => onEnd(failed ? { BREAK: 1 } : result));   // (failed: given up, as the player's way out)
}

/** The page's one volume slider (`#music-volume`), for music and effects
 * alike, as the rest of the page uses it. 0 is silence. */
export const volume = () => Number(document.getElementById('music-volume')?.value || 0) / 100;

const liveSounds = new Set();

/** A song's name as the ports ask for it -- `rfjobmus-berufe`: the song at BERUFE's own divisor, 200 (BERUFE.EXE
 *  loads its songs so: `make` rendered them so once) -- as the driver plays it: [song, divisor or null]. */
const songOf = (tune) => { const m = /^(.*)-berufe$/.exec(tune || ''); return m ? [m[1], 200] : [tune, null]; };

/**
 * A game's song (BERUFE's D24D/D2F7) on the page's FXDRIVER (vr/chipsound.js), at the slider's volume. `paused` is
 * whether the game has it on (M toggles it), not whether it sounds: at volume 0 the workbench stops it.
 */
export const pageMusic = {
  wanted: null,
  play(tune) { this.wanted = tune; this.refresh(true); },
  stop() {
    // (only a game's song: none asked for, the chip may be playing the page's own -- VR's game room left after the
    // U-boat's ride, its script's `song load rfindust` already on: stopped, the tower silent after, the user's)
    if (!this.wanted) return;
    this.wanted = null;
    chipSound.stop();
  },
  get paused() { return !this.wanted; },
  /** The song's state for the pages' dumps: its name as asked, the volume, whether it plays. */
  state() { const st = chipSound.state(); return { song: this.wanted && st.tune ? this.wanted : null, volume: st.volume }; },
  refresh(restart = false) {
    const v = volume();
    chipSound.volumes(v, v);
    if (v) chipSound.resume();
    // (at 0 the workbench stops it; a host -- VR's game room, `host.direct` -- keeps it on, unheard: turned up, it is
    // where it has got to, the user's)
    if (!this.wanted || (!v && !host.direct)) { if (chipSound.playing) chipSound.stop(); return; }
    const [song, divisor] = songOf(this.wanted);
    if (restart || chipSound.playing !== song || chipSound.divisor !== divisor) chipSound.play(song, { divisor });
  },
};

/** The slider moved while a game plays: its song and effects follow. */
export function refreshGameAudio() {
  if (pageMusic.wanted) pageMusic.refresh();
  else { const v = volume(); chipSound.volumes(v, v); if (v) chipSound.resume(); }
}

/** The effects on FXDRIVER channels, on the page's driver: a new one on a channel keys the last off and on again.
 *  `song` the CMF the game loaded (D24D), whose instruments its effects play with -- loaded if the driver has
 *  another (BERUFE loads it, its music on or off). */
export class Sounds {
  constructor(base, song = null) {
    this.base = base;
    this.song = song;
    this.cuts = new Map();                // (channel -> the pending cut's timer)
    this.channels = new Set();            // (the channels it played on: stopAll's -- a port leaves one ringing by taking it out)
    this.on = true;
    this.played = [];                     // for the dump: what played, how loud
    liveSounds.add(this);
  }

  /** fx n with `song`'s instruments, by name, for the dump: `fx<n>-<song>` played on, `fx<n>cut-<song>` cut at once
   *  (D415 then D46E), `fx<n>cut<f>-<song>` cut f retraces later. */
  static effect(n, song, cut = null) {
    return `fx${n}${cut === null ? '' : cut === 0 ? 'cut' : `cut${cut}`}-${song}`;
  }

  /** D415(channel, n): entry n of DS:1E8A (timbre, note) on the channel, volume 127, bend 32, with the game's song's
   *  instruments; `cut` the retraces until the game's D46E(channel) cuts it (0: at once); `level` the channel's volume
   *  a game sets right after (int 64h AX 0Ch: the Lollis' 60h, 65h). */
  fx(channel, n, cut = null, level = 127) {
    this.stop(channel);
    const v = volume();
    if (!this.on || !v) return;
    chipData.then((d) => {
      const e = d?.berufeFx?.[n];
      if (!e) return;
      if (this.song && chipSound.loaded !== this.song && !pageMusic.wanted) chipSound.load(this.song, { divisor: 200 });
      chipSound.volumes(v, v); chipSound.resume();
      chipSound.so([[channel, e[0], level, 32, e[1]]]);
      this.channels.add(channel);
      if (cut !== null) this.cuts.set(channel, setTimeout(() => { this.cuts.delete(channel); chipSound.off([channel]); }, (cut * 1000) / 70));
    });
    this.played.push({ name: Sounds.effect(n, this.song, cut), volume: v });
  }

  refresh() {}

  stop(channel) {
    clearTimeout(this.cuts.get(channel)); this.cuts.delete(channel);
    if (this.channels.delete(channel)) chipSound.off([channel]);
  }

  stopAll() {
    for (const ch of [...this.channels]) this.stop(ch);
  }

  dispose() {
    this.stopAll();
    liveSounds.delete(this);
  }
}
