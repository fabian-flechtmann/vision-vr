// What the games hall's programs share (GAMES\*.EXE, docs/arcade/PORTING.md):
// real-mode memory with the program's own image in it, the VGA screen and
// DAC, the graphics library in its far segment (Rocktris 00E7, RockOut 0117,
// RockMan 0107, RockInvaders 015A), the BIOS keyboard, the PIT, FXDRIVER's
// song, the high-score file and Borland's rand. The four Rock* games link
// the same library and runtime (the same code at different addresses);
// Logical has its own. Addresses below are Rocktris's unless they say
// otherwise -- each port cites its own.
//
//   const g = await startArcade(args, 'rocktris');
//   const { mem, ds } = g;          // mem.u8(seg, off) ...; ds.u8(off) the data segment
//   g.screen                        // A000 shown on the canvas, the DAC
//   g.keys.hit() / g.keys.get()     // int 16h 01h / 00h
//   return g.run(game);             // runGame on the screen; done(result)

import { pageMusic, runGame, borlandRand, volume, paintIndexed } from '../berufe/vga.js';
import { chipSound } from '../../vr/chipsound.js';


export const ASSETS = '../assets/arcade/';
const SCREEN = 0xa0000;
const SIZE = 64000;

let tableCache = null;
/** assets/arcade/games.json (tools/extractarcade.py). */
export async function arcadeTable() {
  tableCache ||= fetch(`${ASSETS}games.json`).then((r) => (r.ok ? r.json() : { games: {}, missing: r.status }))
    .catch((e) => ({ games: {}, missing: String(e) }));
  const table = await tableCache;
  if (table.missing) tableCache = null;   // (not there: asked again next time -- kept, the games hall stayed empty for good)
  return table;
}

/**
 * The PC's first megabyte, the program loaded at segment 0 (its addresses
 * are the image's own). DOS's allocations (int 21h 48h) come after the
 * image and its stack. Writes into A000 mark the pixel drawn: the screen's
 * untouched pixels stay transparent, over the room, as the game leaves
 * ROCK.EXE's picture where it does not draw.
 *
 * The BIOS data area (0040:0000..00FF, linear 400h..4FFh) is kept apart:
 * loaded at 0, the image's own bytes lie there, and the games read the
 * keyboard flags (0040:0017) and the tick (0040:006C) at those addresses.
 * Nothing in the images reads its own bytes there.
 */
export class Memory {
  constructor(image, top) {
    this.image = new Uint8Array(0x100000);
    this.image.set(image, 0);
    this.bios = new Uint8Array(0x100000);       // only 400h..4FFh is used
    this.m = this.image;
    this.drawn = new Uint8Array(SIZE);
    this.free = (top + 15) >> 4;           // the next free paragraph
  }

  lin(seg, off) { return ((seg << 4) + (off & 0xffff)) & 0xfffff; }
  ram(a) { return a >= 0x400 && a < 0x500 ? this.bios : this.m; }
  mark(at, n = 1) {
    if (at + n <= SCREEN || at >= SCREEN + SIZE) return;
    const a = Math.max(at, SCREEN) - SCREEN;
    this.drawn.fill(1, a, Math.min(at + n - SCREEN, SIZE));
  }
  u8(seg, off) { const a = this.lin(seg, off); return this.ram(a)[a]; }
  s8(seg, off) { return (this.u8(seg, off) << 24) >> 24; }
  u16(seg, off) { return this.u8(seg, off) | (this.u8(seg, off + 1) << 8); }
  s16(seg, off) { return (this.u16(seg, off) << 16) >> 16; }
  w8(seg, off, v) { const a = this.lin(seg, off); this.ram(a)[a] = v; this.mark(a); }
  w16(seg, off, v) { this.w8(seg, off, v & 0xff); this.w8(seg, off + 1, (v >> 8) & 0xff); }
  /** A C string at seg:off. */
  str(seg, off) {
    let s = '';
    for (let i = 0; i < 0x10000; i++) { const c = this.u8(seg, off + i); if (!c) break; s += String.fromCharCode(c); }
    return s;
  }
  /** int 21h 48h: paragraphs, the segment. */
  alloc(paras) { const seg = this.free; this.free += paras; return seg; }
  /** Accessors bound to one segment (the data segment, mostly). */
  at(seg) {
    const m = this;
    return {
      seg,
      u8: (o) => m.u8(seg, o), s8: (o) => m.s8(seg, o), u16: (o) => m.u16(seg, o), s16: (o) => m.s16(seg, o),
      w8: (o, v) => m.w8(seg, o, v), w16: (o, v) => m.w16(seg, o, v), str: (o) => m.str(seg, o),
    };
  }
}

/** A000 on the canvas through the DAC (6-bit), opaque where drawn. */
export class Screen {
  constructor(canvas, mem) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.image = this.ctx.createImageData(320, 200);
    this.mem = mem;
    this.dac = new Uint8Array(768);
  }

  /** int 10h 1012h (0BFE): `count` colours from `first`, 3 bytes each at seg:off. */
  setDac(first, count, seg, off) {
    for (let i = 0; i < count * 3; i++) this.dac[(first * 3 + i) % 768] = this.mem.u8(seg, off + i) & 63;
  }

  present() {
    paintIndexed(this.image, this.dac, this.mem.m, SCREEN, this.mem.drawn, SIZE);   // (berufe/vga.js: a lookup a pixel)
    this.ctx.putImageData(this.image, 0, 0);
  }
}

/**
 * The graphics library (Rocktris 00E7). Coordinates are in pixels, a row
 * 140h bytes. The arguments are C's -- the stack's order, [bp+6] first,
 * the reverse of the pushes.
 */
export const gfx = {
  /** 00E7:0025 fill(seg, color, h, w, y, x): a w x h block of `color` at x, y (h 0 is 65536 rows, as `dec bp; jne`). */
  fill(mem, seg, color, h, w, y, x) {
    let row = ((y << 6) + ((y & 0xff) << 8) + x) & 0xffff;   // 0005: (y << 6) + (y << 8), y's low byte
    let n = h & 0xffff || 0x10000;
    while (n--) {
      for (let i = 0; i < w; i++) mem.w8(seg, row + i, color);
      row = (row + 0x140) & 0xffff;
    }
  },

  /** 00E7:0063 copy(dy, dx, h, w, sy, sx): h rows of w bytes from src (sx, sy) to dst (dx, dy); h or w 0
   * copies nothing. Its entries pick the segments: 003E the screen to the screen, 0046 [3B2] to [3B4],
   * 0050 [3B4] to the screen, 005A the screen to [3B4]. */
  copy(mem, dst, src, dy, dx, h, w, sy, sx) {
    let s = (((sy & 0xffff) << 6) + ((sy & 0xff) << 8) + sx) & 0xffff;
    let d = (((dy & 0xffff) << 6) + ((dy & 0xff) << 8) + dx) & 0xffff;
    if (!(h & 0xffff) || !(w & 0xffff)) return;
    for (let r = 0; r < (h & 0xffff); r++) {
      for (let i = 0; i < w; i++) mem.w8(dst, d + i, mem.u8(src, s + i));
      s = (s + 0x140) & 0xffff;
      d = (d + 0x140) & 0xffff;
    }
  },

  /** 00E7:00D0 sprite(y, x, n): sprite n of the bank at `bank` (the segment in the game's [74C]: a
   * word table at 0, an offset each; there u8 height, u8 width, the rows) to dst at x, y, 0
   * transparent. 00CA draws to the screen, 0127 to [3B4]. */
  sprite(mem, dst, bank, y, x, n) {
    let si = mem.u16(bank, (n << 1) & 0xffff);
    const rows = mem.u8(bank, si);
    const w = mem.u8(bank, si + 1) || 0x10000;               // `loop` with CX 0: 65536 bytes
    si += 2;
    const bx = ((y & 0xff) << 8) | ((y >> 8) & 0xff);          // xchg bh, bl
    let di = ((bx >> 2) + bx + x) & 0xffff;                    // di = bx/4 + bx + x
    for (let r = 0; r < (rows || 256); r++) {
      for (let i = 0; i < w; i++, si++, di++) {
        const c = mem.u8(bank, si);
        if (c) mem.w8(dst, di, c);
      }
      di = (di + 0x140 - w) & 0xffff;
    }
  },
};

// The BIOS keyboard: what int 16h returns, scan code high, ASCII low. The
// numeric keypad gives its digits while NumLock is on (0040:0017 bit 5, which
// a game may set), else the cursor keys; ah 00h reads the grey keys as their
// keypad twins (E0 becomes 00).
const SCAN = {
  Escape: [0x01, 0x1b], Backspace: [0x0e, 8], Tab: [0x0f, 9], Enter: [0x1c, 13], NumpadEnter: [0x1c, 13], Space: [0x39, 0x20],
  ArrowUp: [0x48, 0], ArrowDown: [0x50, 0], ArrowLeft: [0x4b, 0], ArrowRight: [0x4d, 0],
  Home: [0x47, 0], End: [0x4f, 0], PageUp: [0x49, 0], PageDown: [0x51, 0], Insert: [0x52, 0], Delete: [0x53, 0],
  F1: [0x3b, 0], F2: [0x3c, 0], F3: [0x3d, 0], F4: [0x3e, 0], F5: [0x3f, 0], F6: [0x40, 0], F7: [0x41, 0], F8: [0x42, 0],
  F9: [0x43, 0], F10: [0x44, 0], Minus: [0x0c, 0x2d], Equal: [0x0d, 0x3d], NumpadAdd: [0x4e, 0x2b], NumpadSubtract: [0x4a, 0x2d],
  NumpadMultiply: [0x37, 0x2a], Comma: [0x33, 0x2c], Period: [0x34, 0x2e], Slash: [0x35, 0x2f],
};
const DIGIT_SCAN = [0x0b, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a];
const LETTER_SCAN = { a: 0x1e, b: 0x30, c: 0x2e, d: 0x20, e: 0x12, f: 0x21, g: 0x22, h: 0x23, i: 0x17, j: 0x24, k: 0x25,
  l: 0x26, m: 0x32, n: 0x31, o: 0x18, p: 0x19, q: 0x10, r: 0x13, s: 0x1f, t: 0x14, u: 0x16, v: 0x2f, w: 0x11, x: 0x2d,
  y: 0x15, z: 0x2c };
// Keypad: scan, digit, and the cursor key it is without NumLock.
const PAD = { Numpad7: 0x47, Numpad8: 0x48, Numpad9: 0x49, Numpad4: 0x4b, Numpad5: 0x4c, Numpad6: 0x4d,
  Numpad1: 0x4f, Numpad2: 0x50, Numpad3: 0x51, Numpad0: 0x52, NumpadDecimal: 0x53 };

/** A key event as int 16h would hand it over, or null. `numLock` the BIOS flag. */
export function biosKey(e, numLock) {
  const code = e.code || '';
  if (code in PAD) {
    const scan = PAD[code];
    if (!numLock) return scan === 0x4c ? null : scan << 8;      // keypad 5 without NumLock: nothing
    const ch = code === 'NumpadDecimal' ? '.' : code.slice(6);
    return (scan << 8) | ch.charCodeAt(0);
  }
  if (code in SCAN) {
    const [scan, ascii] = SCAN[code];
    return (scan << 8) | ascii;
  }
  if (/^Digit\d$/.test(code)) {
    const d = Number(code[5]);
    return (DIGIT_SCAN[d] << 8) | (e.key.length === 1 ? e.key.charCodeAt(0) : 0x30 + d);
  }
  if (/^Key[A-Z]$/.test(code)) {
    const scan = LETTER_SCAN[code[3].toLowerCase()];
    const ch = e.key.length === 1 ? e.key.charCodeAt(0) & 0xff : code.charCodeAt(3) + 0x20;
    return (scan << 8) | (e.ctrlKey ? ch & 0x1f : ch);
  }
  return null;
}

/** int 16h: the type-ahead buffer (15 keys, as the BIOS's). `flags` is 0040:0017. */
export class Keys {
  constructor(mem) {
    this.mem = mem;
    this.buf = [];
    this.off = [];
    const down = (e) => {
      if (e.repeat && this.noRepeat) return;
      const k = biosKey(e, this.mem.u8(0x40, 0x17) & 0x20);
      if (k === null) return;
      if (this.buf.length < 15) this.buf.push(k);
      e.preventDefault();
    };
    document.addEventListener('keydown', down);
    this.off.push(() => document.removeEventListener('keydown', down));
  }

  /** int 16h 01h: is there a key (ZF clear), without taking it. */
  hit() { return this.buf.length > 0; }
  /** int 16h 00h: the next key -- the ports wait for one with `while (!keys.hit()) yield;`. */
  get() { return this.buf.shift() ?? 0; }
  /** A key for a test (`k:` steps send the browser's events instead). */
  push(word) { this.buf.push(word); }
  dispose() { for (const f of this.off) f(); }
}

/**
 * The mouse driver, as much of int 33h as the games call: 00h reset (the
 * cursor to the middle, the handler gone), 04h the position, 07h / 08h the
 * range (min and max swapped if given the other way, as the driver does),
 * 0Ch the handler -- `handler(buttons, x, y)` on every move and button.
 * The page's pointer over the canvas is the cursor, absolutely (as BERUFE's
 * ports take it), clamped to the range: its pixel times `xScale` is the
 * driver's x -- 2 for mode 13h's virtual 640-wide x, which the Rock* games
 * halve; 1 for Logical, which sets its range in pixels.
 */
export class Mouse {
  constructor(canvas, { xScale = 2 } = {}) {
    this.xScale = xScale;
    this.handler = null;
    this.off = [];
    this.reset();
    if (!canvas) return;
    const on = (type, fn) => { canvas.addEventListener(type, fn); this.off.push(() => canvas.removeEventListener(type, fn)); };
    const place = (e) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.floor((e.clientX - r.left) * 320 / r.width), py = Math.floor((e.clientY - r.top) * 200 / r.height);
      this.at = { x: px, y: py };   // (the pixel pointed at, before the range: a host drawing the cursor puts it against this)
      this.setPos(px * this.xScale, py);
    };
    // The buttons held, from every event: a second button pressed or let go
    // while one is down comes as a pointermove (Pointer Events), and the
    // bits are int 33h's (1 left, 2 right, 4 middle). The pointer is
    // captured on a press, so a release off the canvas still arrives.
    // Only a move places the cursor: a click where it stands keeps the
    // position a game set (04h, RockInvaders' arrow keys). The handler's
    // mask (1Fh: moves, left and right) leaves out the middle button.
    const held = (e) => {
      const was = this.buttons;
      this.buttons = e.buttons & 7;
      return ((was ^ this.buttons) & 3) !== 0;
    };
    on('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const moved = !this.last || this.last.x !== e.clientX || this.last.y !== e.clientY;
      this.last = { x: e.clientX, y: e.clientY };
      if (moved && r.width) place(e);
      if (held(e) || moved) this.event();
    });
    on('pointerdown', (e) => {
      if (held(e)) this.event();
      e.preventDefault();
      try { canvas.setPointerCapture?.(e.pointerId); } catch { /* a synthetic event */ }
    });
    on('pointerup', (e) => { if (held(e)) this.event(); });
    on('contextmenu', (e) => e.preventDefault());
  }

  event() { this.handler?.(this.buttons, this.x, this.y); }
  /** 00h: the driver's state after a reset. Returns AX (FFFFh: there). */
  reset() {
    this.handler = null;
    this.buttons = 0;
    this.minX = 0; this.maxX = 639; this.minY = 0; this.maxY = 199;
    this.x = 320; this.y = 100;
    return 0xffff;
  }
  /** 04h: the cursor to x, y, inside the range (the handler is not called). */
  setPos(x, y) {
    this.x = Math.max(this.minX, Math.min(this.maxX, x));
    this.y = Math.max(this.minY, Math.min(this.maxY, y));
  }
  /** 07h / 08h. */
  rangeX(a, b) { this.minX = Math.min(a, b); this.maxX = Math.max(a, b); this.setPos(this.x, this.y); }
  rangeY(a, b) { this.minY = Math.min(a, b); this.maxY = Math.max(a, b); this.setPos(this.x, this.y); }
  dispose() { for (const f of this.off) f(); this.off = []; this.handler = null; }
}

/** Borland C's getch on int 16h (0BDB): an extended key comes as 0, then its scan code. */
export class Getch {
  constructor(keys) { this.keys = keys; this.pending = 0; }
  /** kbhit (0BC9). */
  hit() { return this.pending !== 0 || this.keys.hit(); }
  /** getch: call only after hit(). */
  get() {
    if (this.pending) { const p = this.pending; this.pending = 0; return p; }
    const k = this.keys.get();
    if ((k & 0xff) === 0) this.pending = k >> 8;
    return k & 0xff;
  }
}

/**
 * PIT channel 0 as the games program it: `out 40h, al` twice, low byte then
 * high (the BIOS's mode, lobyte/hibyte). The count sets the song's tempo:
 * the renders play at count 0 (65536, 0B54), so the player runs at
 * 65536 / count -- the pitch kept, as a faster timer leaves it.
 */
export class Pit {
  constructor(music) { this.music = music; this.hi = false; this.lo = 0; this.count = 0x10000; }
  out(al) {
    if (!this.hi) { this.lo = al & 0xff; this.hi = true; return; }
    this.hi = false;
    this.count = ((al & 0xff) << 8 | this.lo) || 0x10000;
    this.music.rate(0x10000 / this.count);
  }
}

/** FXDRIVER's song as the games start it (0A96, 0B73): on the page's driver (vr/chipsound.js); `rate` the game's
 *  own timer (PIT 0 reprogrammed: the driver's ticks that much faster). */
export class Music {
  constructor(player, tune) { this.player = player; this.tune = tune; this.on = false; this.speed = 1; }
  start() { this.on = true; this.player.play(this.tune); this.rate(this.speed); }
  stop() { if (this.on) this.player.stop(); this.on = false; }
  rate(r) {
    this.speed = r;
    if (this.on) chipSound.speed(r);
  }
}

/**
 * The high-score file, six ASCII digits, kept in the browser. The games
 * open SAVE\<NAME>.SCR -- `chdir("SAVE")` from the directory they run in,
 * which from the games hall is the game's own -- and the game ships none
 * there (the GAMES\*.SCR it ships are found only when a game runs from
 * inside GAMES, where there is no SAVE). So there is no file at first, and
 * `read()` gives null: the game keeps its own initial string.
 */
export class ScoreFile {
  constructor(key, shipped) { this.key = `arcade.${key}.scr`; this.shipped = shipped; }
  read() {
    try { return globalThis.localStorage?.getItem(this.key) ?? null; } catch { return null; }
  }
  write(text) { try { globalThis.localStorage?.setItem(this.key, text); } catch { /* private mode */ } }
  reset() { try { globalThis.localStorage?.removeItem(this.key); } catch { /* */ } }
}

/** The BIOS tick (0040:006C) the games seed rand with: ticks since midnight. */
export function biosTicks(now = new Date()) {
  const ms = ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000 + now.getMilliseconds();
  return Math.floor(ms * 1193182 / 65536 / 1000) & 0xffff;
}

/**
 * The start-up every port shares: the image, memory, screen, keys, music,
 * score file. `args` the port's start() arguments: canvas, assets, done,
 * debug, music (the page's player), seed (a test's), sound (false: the
 * program's `nosound`).
 */
export async function startArcade(args, key) {
  const { canvas, debug = {}, music: player = null } = args;
  const table = await arcadeTable();
  const info = table.games[key];
  if (!info) throw new Error(`no ${key} in assets/arcade/games.json (make arcade)`);
  // (its image not there -- a 404's page read as the program, run as code: an error instead)
  const r = await fetch(`${ASSETS}bin/${key}.img`);
  if (!r.ok) throw new Error(`no assets/arcade/bin/${key}.img (${r.status}; make arcade)`);
  const image = new Uint8Array(await r.arrayBuffer());
  const top = info.ss * 16 + info.sp;
  const mem = new Memory(image, Math.max(image.length, top));
  const g = {
    info, mem, ds: mem.at(info.ds), debug,
    screen: new Screen(canvas, mem),
    music: new Music(player || pageMusic, key === 'logical' ? null : key),
    score: new ScoreFile(key, info.score),
    sound: args.sound !== false,
    result: {},
  };
  g.keys = new Keys(mem);
  g.getch = new Getch(g.keys);
  g.pit = new Pit(g.music);
  // srand(0040:006C); a test's `aseed=` fixes it.
  g.ticks = args.seed ?? biosTicks();
  mem.w16(0x40, 0x6c, g.ticks);
  g.srand = (seed) => { g.rand = borlandRand(seed); };
  g.rand = borlandRand(1);
  debug.mem = mem;
  debug.score = g.score;
  let ended = false;
  const mice = [];
  /** int 33h on the canvas (`Mouse`), released when the game ends. */
  g.mouse = (opts) => { const m = new Mouse(canvas, opts); mice.push(m); return m; };
  g.finish = () => {
    if (ended) return;
    ended = true;
    g.keys.dispose();
    for (const m of mice) m.dispose();
    g.music.stop();
    chipSound.speed(1);
  };
  /** runGame on the screen; done(result) at the end. Returns stop. */
  g.run = (gen) => {
    const stop = runGame(g.screen, gen, (r) => { g.finish(); args.done?.({ ...g.result, ...(r || {}) }); });
    return () => { stop(); g.finish(); };
  };
  g.volume = volume;
  return g;
}

/** The six ASCII digits at `src` added into the score's six at `score`, both in `ds`, with carry -- as every hall
 *  program does it (Rocktris 00C9, Rockout 01B9, Rockman 00CF, Rockinv 0259): from the last digit back, a digit past
 *  '9' wrapped and one carried into the one before it, the first never carried out of. */
export function addScore(ds, score, src) {
  let di = 5, dx = src + 5, si = score + 5;
  do {
    ds.w8(si, (ds.u8(si) + ds.u8(dx)) & 0xff);
    if (ds.u8(si) > 0x39 && di !== 0) {
      ds.w8(si, (ds.u8(si) + 0xf6) & 0xff);
      ds.w8(di + score - 1, (ds.u8(di + score - 1) + 1) & 0xff);
    }
    dx--; si--; di--;
  } while (si !== score - 1);
}
