// RockMan (GAMES\ROCKMAN.EXE, the games hall's hot spot 3): a maze game --
// RockMan eats the dots of a 29 x 13 maze while four ghosts wander it; a
// power pill makes them edible for 500 retraces. The arrows or the keypad
// (8 2 4 6) steer, Esc ends the game. Ported from the unpacked image
// (tools/extractarcade.py); addresses are image offsets in segment 0000
// (DS 01F7, image offset 1F70 + DS offset). docs/arcade/rockman.md.
//
// Data (DS): the ghosts' start records 0000 (4 x 1Ch), the lives [0070],
// the score 0072 and the high score 0079 (six ASCII digits each), the
// points 0080 (a ghost: 100 x [0083]), 00FD (a dot, 10), 0104 (a power
// pill, 100), 010B (a star, 200), RockMan's start record 0088, the ghosts'
// ways out of the house 009E..00D5 (dx, dy words) with their counts 00D6 and
// pointers 00DA, the ghosts' step period by level 00E2, the DAC 9C20.
// Beyond the image: the mode [9F82], which maze [9F84] (the level's low
// bit), the power timer [9F86], the dots left [9F88], the map 9F8A (31 x 15
// bytes, column-major: x * 15 + y; FFh wall, 0 eaten, 1 dot, 2 power pill,
// 3 star; a sprite's cell (x, y) is at 9F9A + x * 15 + y), the ghosts
// A15C (4 x 1Ch), RockMan A1CC, the sprite bank's segment [A1E2] = 0120.
//
// A ghost (1Ch bytes): +0 x, +2 y (cells), +4 / +6 its pixel x / y, +8 its
// mode (1 to the house's middle, 2 on its way out, 0 free), +A frightened,
// +C the animation (0..7), +E / +10 where it was drawn, +12 the step
// within a cell (0..7), +14 dx, +16 dy, +18 its way out, +1A its count.
// RockMan (A1CC): x, y, pixel x [A1D0], y [A1D2], animation [A1D4], drawn
// at [A1D6] / [A1D8], facing [A1DA] (0 right, 1 left, 9 Esc), step [A1DC],
// dx [A1DE], dy [A1E0].

import { startArcade, gfx, addScore as addScoreAt } from './lib-arcade.js';

const A000 = 0xa000;
const GHOSTS = 0xa15c;
const GHOSTS_END = 0xa1cc;
const MAP = 0x9f9a;            // 9F8A + 15 + 1: the cell (0, 0)

export const port = {
  async start(args) {
    const g = await startArcade(args, 'rockman');
    const { mem, ds, screen, keys, pit, music } = g;
    const i16 = (o) => ds.s16(o);
    const u16 = (o) => ds.u16(o);
    const set = (o, v) => ds.w16(o, v);
    const pic = () => u16(0x126);                 // [0126] = 0C56: the maze's picture, past the stack
    const work = () => u16(0x128);                // [0128] = 1516: the work buffer (and the song's)
    const bank = () => u16(0xa1e2);
    const sprite = (dst, y, x, n) => gfx.sprite(mem, dst, bank(), y, x, n);
    const cell = (x, y) => (Math.imul(x, 15) + y + MAP) & 0xffff;   // imul dx (15), add, [bx - 6066h]
    const lives = () => i16(0x70);
    const power = () => i16(0x9f86);

    // 0107:0125 (0107:012B): a sprite mirrored -- drawn right to left, from
    // x + w down to x + 1 (not in lib-arcade's gfx: RockMan facing left).
    const mirrored = (dst, y, x, n) => {
      const seg = bank();
      let si = mem.u16(seg, (n << 1) & 0xffff);
      const rows = mem.u8(seg, si);
      const w = mem.u8(seg, si + 1);
      si += 2;
      const bx = ((y & 0xff) << 8) | ((y >> 8) & 0xff);          // xchg bh, bl
      let di = ((bx >> 2) + bx + x + w) & 0xffff;
      for (let r = 0; r < (rows || 256); r++) {
        for (let i = 0; i < (w || 0x10000); i++, si++, di = (di - 1) & 0xffff) {
          const c = mem.u8(seg, si);
          if (c) mem.w8(dst, di, c);
        }
        di = (di + 0x140 + w) & 0xffff;
      }
    };

    if (args.debug) {
      const ghost = (i) => {
        const b = GHOSTS + i * 0x1c;
        return { x: i16(b), y: i16(b + 2), px: i16(b + 4), py: i16(b + 6), mode: i16(b + 8), scared: i16(b + 0xa) };
      };
      args.debug.vars = {
        get level() { return level; }, get frames() { return frames; },
        get lives() { return lives(); }, get score() { return ds.str(0x72); }, get high() { return ds.str(0x79); },
        get dots() { return i16(0x9f88); }, get power() { return power(); },
        get player() { return { x: i16(0xa1cc), y: i16(0xa1ce), px: i16(0xa1d0), py: i16(0xa1d2), facing: i16(0xa1da),
          dx: i16(0xa1de), dy: i16(0xa1e0) }; },
        get ghosts() { return [0, 1, 2, 3].map(ghost); },
        get map() {
          const rows = [];
          for (let y = 0; y < 13; y++) {
            let s = '';
            for (let x = 0; x < 29; x++) s += '.o*'[ds.u8(cell(x, y)) - 1] || (ds.u8(cell(x, y)) ? '#' : ' ');
            rows.push(s);
          }
          return rows;
        },
        get pitCount() { return pit.count; },
      };
    }
    let level = 0;
    let frames = 0;

    // 00CF: the six digits at src added into the score 0072, with carry.
    const addScore = (src) => addScoreAt(ds, 0x72, src);   // (lib-arcade.js addScore)

    // 0065: the high score (y 6Eh) and the score (77h) as digit sprites
    // (the digit - 18h), then a RockMan (sprite 2) for each life but the
    // one in play, at y 84h, from x F0h + 8 * (lives - 1) down to F8h.
    const scores = () => {
      for (let si = 0, di = 0x111; di !== 0x12f; si++, di += 5) {
        sprite(A000, 0x6e, di, (ds.u8(0x79 + si) + 0xffe8) & 0xffff);
        sprite(A000, 0x77, di, (ds.u8(0x72 + si) + 0xffe8) & 0xffff);
      }
      if (lives() > 1) {
        for (let si = (lives() << 3) + 0xe8; si !== 0xf0; si -= 8) sprite(A000, 0x84, si, 2);
      }
    };

    // 010D: the score through the work buffer: the picture under it (0107:0044),
    // the digits (0107:0186), back to the screen (0107:004E).
    const showScore = () => {
      gfx.copy(mem, work(), pic(), 0, 0, 7, 0x1e, 0x57, 0x111);
      for (let si = 0, di = 0; di !== 0x1e; si++, di += 5) sprite(work(), 0, di, (ds.u8(0x72 + si) + 0xffe8) & 0xffff);
      gfx.copy(mem, A000, work(), 0x77, 0x111, 7, 0x1e, 0, 0);
    };

    // 0164: the ghosts (0000, 70h bytes) and RockMan (0088, 16h) to their starts.
    const resetActors = () => {
      for (let i = 0; i < 0x70; i++) ds.w8(0xa15c + i, ds.u8(i));
      for (let i = 0; i < 0x16; i++) ds.w8(0xa1cc + i, ds.u8(0x88 + i));
    };

    // 0181: each one wiped where it was drawn -- 8 x 7 of the picture (its
    // rows are the screen's less 20h) back on the screen (0107:003A).
    const erase = () => {
      gfx.copy(mem, A000, pic(), i16(0xa1d8), i16(0xa1d6), 7, 8, i16(0xa1d8) - 0x20, i16(0xa1d6));
      for (let si = GHOSTS; si < GHOSTS_END; si += 0x1c) {
        gfx.copy(mem, A000, pic(), i16(si + 0x10), i16(si + 0xe), 7, 8, i16(si + 0x10) - 0x20, i16(si + 0xe));
      }
    };

    // 01CF: the ghosts, then RockMan, drawn where they are (and that kept
    // for the wipe). Ghost i is sprites 4i + 4.. (four frames: the
    // animation / 2); a frightened one 14h.., and in the last A0h retraces
    // of the power pill it flashes back every 20 (an even twentieth: 14h).
    const draw = () => {
      set(0xa1d6, u16(0xa1d0));
      set(0xa1d8, u16(0xa1d2));
      for (let si = GHOSTS, di = 4; si < GHOSTS_END; si += 0x1c, di += 4) {
        set(si + 0xe, u16(si + 4));
        set(si + 0x10, u16(si + 6));
        let cx = di;
        if (i16(si + 0xa) !== 0) {
          if (power() > 0xa0 || !(Math.trunc(power() / 0x14) & 1)) cx = 0x14;
        }
        sprite(A000, i16(si + 6), i16(si + 4), (cx + (i16(si + 0xc) >> 1)) & 0xffff);
      }
      const n = i16(0xa1d4) >> 1;
      if (i16(0xa1da) === 0) sprite(A000, i16(0xa1d2), i16(0xa1d0), n);
      else mirrored(A000, i16(0xa1d2), i16(0xa1d0), n);           // 0107:0125
    };

    // 0DF3: the pictures' run-length packing: the first byte is the escape;
    // escape, a count word, a byte: the byte count times; count 0 ends.
    const unpack = (dseg, src, sseg) => {
      let si = src;
      let di = 0;
      const esc = mem.u8(sseg, si++);
      for (;;) {
        const al = mem.u8(sseg, si++);
        if (al !== esc) { mem.w8(dseg, di++, al); continue; }
        const n = mem.u16(sseg, si); si += 2;
        if (!n) return di;
        const v = mem.u8(sseg, si++);
        for (let k = 0; k < n; k++) mem.w8(dseg, di++, v);
      }
    };

    // 0268 level(n): the map all wall (setmem 0F0E), the maze -- DS:0152 on
    // odd levels, DS:4D7C on even ones -- unpacked into [0126], read off it
    // (the pixel at 8x, 8y - 1 of each cell: colour 0Ah a dot, 0Bh a power
    // pill, 0Ch a star, counted; anything else wall), shown at rows 32..143
    // (A000:2800), the scores and lives, the ghosts and RockMan.
    const setupLevel = (n) => {
      for (let i = 0; i < 0x1d1; i++) ds.w8(0x9f8a + i, 0xff);
      set(0x9f88, 0);
      set(0x9f86, 0);
      set(0x9f84, n & 1);
      unpack(0x0c56, u16(0x9f84) ? 0x152 : 0x4d7c, ds.seg);
      for (let x = 1, col = 0x8c8, row = 0x9f9a; x < 0x1e; x++, col += 8, row += 0xf) {
        for (let y = 1, di = col, si = row; y < 0xe; y++, di += 0xa00, si++) {
          const c = mem.u8(0x0c56, di);
          if (c === 0xa || c === 0xb || c === 0xc) {
            ds.w8(si, (c + 0xf7) & 0xff);
            set(0x9f88, u16(0x9f88) + 1);
          } else ds.w8(si, 0xff);
        }
      }
      for (let i = 0; i < 0x8c00; i++) mem.w8(A000, 0x2800 + i, mem.u8(0x0c56, i));
      scores();
      draw();
    };

    // 033E open(ghost): the ways open from its cell -- 1 left, 2 right, 4 up,
    // 8 down (a cell not below 0) -- less the way back.
    const open = (si) => {
      let cx = 0;
      const at = Math.imul(i16(si), 15) + i16(si + 2);
      if (ds.s8(at - 0x6075) >= 0) cx |= 1;          // 9F8B: x - 1
      if (ds.s8(at - 0x6057) >= 0) cx |= 2;          // 9FA9: x + 1
      if (ds.s8(at - 0x6067) >= 0) cx |= 4;          // 9F99: y - 1
      if (ds.s8(at - 0x6065) >= 0) cx |= 8;          // 9F9B: y + 1
      const dx = u16(si + 0x14);
      if (dx === 0xffff) cx &= ~2;
      else if (dx === 1) cx &= ~1;
      const dy = u16(si + 0x16);
      if (dy === 0xffff) cx &= ~8;
      else if (dy === 1) cx &= ~4;
      return cx;
    };
    // 03C3: the bits set.
    const bits = (v) => { let bx = 0; for (let dx = v; dx; dx >>= 1) bx += dx & 1; return bx; };
    // 03E0 nth(mask, n): the n-th (from 0) set bit of mask.
    const nth = (cx, n) => {
      let bx = n;
      let dx = 1;
      while (bx >= 0) {
        while (!(cx & dx)) dx = (dx << 1) & 0xffff;
        bx--;
        dx = (dx << 1) & 0xffff;
      }
      return dx >> 1;
    };
    // The jump tables 0622 / 0612: a way's bit to dx, dy (others: unchanged).
    const go = (way, si) => {
      if (way === 1) { set(si + 0x14, -1); set(si + 0x16, 0); }
      else if (way === 2) { set(si + 0x14, 1); set(si + 0x16, 0); }
      else if (way === 4) { set(si + 0x16, -1); set(si + 0x14, 0); }
      else if (way === 8) { set(si + 0x16, 1); set(si + 0x14, 0); }
    };

    // 0403: the ghosts a step on. Between cells a pixel on (8 a cell). At a
    // cell: mode 1 to x 14 (0Eh) along the row; there one of two ways out
    // of the house, rand() & 1, the maze's pair (00DA[r], 00D6[r] cells, r
    // + 2 * [9F84]), walked through the walls; then free: of the ways open
    // but back one, a dead end turns back, one is taken, more: rand() % n.
    const ghostsStep = () => {
      for (let b = GHOSTS; b < GHOSTS_END; b += 0x1c) {
        if (i16(b + 0x12) !== 0) {
          set(b + 0x12, i16(b + 0x12) + 1);
          if (i16(b + 0x12) === 8) {
            set(b + 0x12, 0);
            set(b, i16(b) + i16(b + 0x14));
            set(b + 2, i16(b + 2) + i16(b + 0x16));
          }
          set(b + 4, i16(b + 4) + i16(b + 0x14));
          set(b + 6, i16(b + 6) + i16(b + 0x16));
          set(b + 0xc, (i16(b + 0xc) + 1) & 7);
          continue;
        }
        if (i16(b + 8) === 1) {
          if (i16(b) !== 0xe) {
            set(b + 0x16, 0);
            set(b + 0x14, i16(b) < 0xe ? 1 : -1);
          } else {
            set(b + 8, 2);
            const r = (g.rand() & 1) + (u16(0x9f84) << 1);           // 04AA
            set(b + 0x18, u16(0xda + r * 2));
            set(b + 0x1a, ds.u8(0xd6 + r));
          }
        }
        if (i16(b + 8) === 2) {
          // 04DF: the next (dx, dy) of the way. The count runs to -1, so one
          // more than it says is read: the last only as the way it came (033E),
          // as mode 0 then picks at once.
          const p = u16(b + 0x18);
          set(b + 0x14, u16(p));
          set(b + 0x16, u16(p + 2));
          set(b + 0x18, p + 4);
          set(b + 0x1a, i16(b + 0x1a) - 1);
          if (i16(b + 0x1a) === -1) set(b + 8, 0);
        }
        if (i16(b + 8) === 0) {
          const mask = open(b);
          const n = bits(mask);
          if (n === 0) {
            set(b + 0x14, -i16(b + 0x14));
            set(b + 0x16, -i16(b + 0x16));
          } else if (n === 1) {
            go(mask, b);                                         // 0622[mask - 1]
          } else {
            const r = g.rand() % n;                              // 0582: idiv
            go(nth(mask, r), b);                                 // 0612[way - 1]
          }
        }
        // 05C6: a step, if it goes anywhere.
        const dx = i16(b + 0x14);
        if ((dx | i16(b + 0x16)) !== 0) {
          set(b + 4, i16(b + 4) + dx);
          set(b + 6, i16(b + 6) + i16(b + 0x16));
          set(b + 0x12, 1);
          set(b + 0xc, (i16(b + 0xc) + 1) & 7);
        }
      }
    };

    // 0632: RockMan a step on. Between cells a pixel on. At a cell: the
    // keys typed since (int 16h, the last one counts; none: on as before),
    // what is on the cell eaten (into the picture: 8 x 8 of colour 0 at 8x
    // + 5, 8y + 4), and stopped by a wall ahead.
    const playerStep = () => {
      if (i16(0xa1dc) !== 0) {
        set(0xa1dc, i16(0xa1dc) + 1);
        if (i16(0xa1dc) === 8) {
          set(0xa1dc, 0);
          set(0xa1cc, i16(0xa1cc) + i16(0xa1de));
          set(0xa1ce, i16(0xa1ce) + i16(0xa1e0));
        }
        set(0xa1d0, i16(0xa1d0) + i16(0xa1de));
        set(0xa1d2, i16(0xa1d2) + i16(0xa1e0));
        set(0xa1d4, (i16(0xa1d4) + 1) & 7);
        return;
      }
      let k = 0;
      while (keys.hit()) k = keys.get();
      if (k & 0xff) k &= 0xff;
      if (k === 0x38 || k === 0x4800) { set(0xa1de, 0); set(0xa1e0, -1); }              // 06D0: up
      else if (k === 0x32 || k === 0x5000) { set(0xa1de, 0); set(0xa1e0, 1); }         // 06DE: down
      else if (k === 0x34 || k === 0x4b00) { set(0xa1da, 1); set(0xa1de, -1); set(0xa1e0, 0); }   // 06EC: left
      else if (k === 0x36 || k === 0x4d00) { set(0xa1da, 0); set(0xa1de, 1); set(0xa1e0, 0); }    // 0700: right
      else if (k === 0x1b) set(0xa1da, 9);                                              // 0714: Esc
      const here = cell(i16(0xa1cc), i16(0xa1ce));
      const what = ds.s8(here);
      if (what === 1 || what === 2 || what === 3) {
        if (what === 1) addScore(0xfd);                              // 0742: a dot, 10
        else if (what === 2) {                                       // 078F: a power pill, 100
          set(0x9f86, 0x1f4);
          for (let si = GHOSTS; si < GHOSTS_END; si += 0x1c) set(si + 0xa, 1);
          addScore(0x104);
          ds.w8(0x83, 1);
        } else addScore(0x10b);                                      // 07F5: a star, 200
        gfx.fill(mem, pic(), 0, 8, 8, (i16(0xa1ce) << 3) + 4, (i16(0xa1cc) << 3) + 5);
        ds.w8(here, 0);
        set(0x9f88, i16(0x9f88) - 1);
      }
      // 083F: a wall (FFh) ahead stops it.
      const ahead = (Math.imul(i16(0xa1cc) + i16(0xa1de), 15) + i16(0xa1ce) + i16(0xa1e0) + MAP) & 0xffff;
      if (ds.u8(ahead) === 0xff) { set(0xa1e0, 0); set(0xa1de, 0); }
      if ((i16(0xa1de) | i16(0xa1e0)) !== 0) {
        set(0xa1d0, i16(0xa1d0) + i16(0xa1de));
        set(0xa1d2, i16(0xa1d2) + i16(0xa1e0));
        set(0xa1dc, i16(0xa1dc) + 1);
        set(0xa1d4, (i16(0xa1d4) + 1) & 7);
      }
    };

    // 0889: the title panel (sprite 22h) over the maze until a key -- int 16h
    // 01h only: the key is left for RockMan's first step.
    function* title() {
      gfx.copy(mem, work(), A000, 0, 0, 0xc, 0x45, 0x5e, 0x57);
      sprite(A000, 0x5e, 0x57, 0x22);
      while (!keys.hit()) yield;
      gfx.copy(mem, A000, work(), 0x5e, 0x57, 0xc, 0x45, 0, 0);
    }

    // 08DB: a ghost on RockMan -- within 8 pixels on the same row or column.
    // Frightened while the power lasts: it is eaten (back to one of the four
    // starts, rand() & 3, 100 x [0083]); else a life is lost. The last one:
    // "game over" (sprite 23h) until a key (left in the buffer).
    // cwd; xor ax, dx; sub ax, dx: |v| in 16 bits (8000h stays negative), compared signed.
    const abs16 = (v) => { const a = (v << 16) >> 16; return a < 0 ? ((-a) << 16) >> 16 : a; };
    function* collide() {
      for (let si = GHOSTS; si < GHOSTS_END; si += 0x1c) {
        const ax = i16(si + 4);
        const ay = i16(si + 6);
        const px = i16(0xa1d0);
        const py = i16(0xa1d2);
        const hit = (abs16(ax - px) < 8 && ay === py) || (abs16(ay - py) < 8 && ax === px);
        if (!hit) continue;
        if (power() !== 0 && i16(si + 0xa) !== 0) {
          // 09C2: eaten.
          erase();
          const src = Math.imul(g.rand() & 3, 0x1c);
          for (let i = 0; i < 0x1c; i++) ds.w8(si + i, ds.u8(src + i));     // memcpy 0EEA
          draw();
          addScore(0x80);
          ds.w8(0x83, ds.u8(0x83) + 1);
          continue;
        }
        // 092C: caught.
        set(0x70, lives() - 1);
        if (lives() !== 0) {
          const dx = (lives() << 3) + 0xf0;                    // the life icon off (0107:003A)
          gfx.copy(mem, A000, pic(), 0x84, dx, 8, 8, 0x64, dx);
        }
        // 0956: meant as 46h retraces, but dx is 3DAh again each time round,
        // so 3DBh < 46h fails at once: one.
        yield;
        if (lives() !== 0) {
          erase();
          resetActors();
          draw();
          yield* title();
          continue;
        }
        sprite(A000, 0x52, 0x4b, 0x23);
        while (keys.hit()) keys.get();
        while (!keys.hit()) yield;
        return;
      }
    }

    // 0A02 play(level): until the dots are gone, the lives, or Esc. Each
    // retrace: RockMan a step every third (every second while the power
    // lasts), the ghosts every 00E2[level] (4, 3, 3, 2 x 6, 1, 1, and from 12
    // on the byte after the table, 56h); then, in the retrace, wipe, draw,
    // the score, the ghosts on RockMan.
    function* play(n) {
      const si = n > 0xc ? 0xc : n;
      let di = 3;
      let wait = ds.u8(0xe2 + si);                         // [bp-2]
      set(0xa1e0, 0); set(0xa1de, 0); set(0xa1dc, 0);
      for (;;) {
        if (--di === 0) {
          di = power() !== 0 ? 2 : 3;
          playerStep();
        }
        wait = (wait - 1) & 0xffff;
        if (wait === 0) {
          wait = ds.u8(0xe2 + si);
          ghostsStep();
        }
        yield;                                             // 0A59: the retrace
        frames++;
        erase();
        draw();
        showScore();
        yield* collide();
        if (lives() === 0) return;                         // 0A7A
        if (power() !== 0) {
          set(0x9f86, power() - 1);
          if (power() === 0) for (let b = GHOSTS; b < GHOSTS_END; b += 0x1c) set(b + 0xa, 0);
        }
        ds.w8(0x83, 1);                                    // 0A9C: every retrace -- see 08DB
        if (i16(0x9f88) === 0) return;
        if (i16(0xa1da) === 9) { set(0x70, 0); return; }
      }
    }

    function* game() {
      // 0AC0 main: srand(0040:006C); SAVE\ROCKMAN.SCR's six bytes to 0079
      // (opened read-write, not checked: no file, nothing read).
      g.srand(mem.u16(0x40, 0x6c));
      const saved = g.score.read();
      if (saved) for (let i = 0; i < 6; i++) ds.w8(0x79 + i, saved.charCodeAt(i) & 0xff);
      // 0BF0: an empty command tail -- no `nosound` -- and FXDRIVER there
      // ([0132]): songs\rockman.cmf to [0130]:[012E], handed over through a
      // hooked int 21h; PIT 0 to 0 (out 40h twice); the song starts.
      if (g.sound) {
        set(0x132, 1);
        pit.out(0); pit.out(0);
        music.start();
      }
      // 0CFA hooks int 1Ch (0CEB counts ticks in [A1E4]); 0D54 / 0D7E hold
      // FXDRIVER's timer around each retrace's drawing and give it the tick
      // it missed -- the song keeps its time, nothing to port.
      // 001A: VGA, mode 13h kept if it is on (from ROCK.EXE it is), the
      // sprite bank 0120, the DAC (0E22: int 10h 1012h, all 256 from 9C20).
      ds.w8(0x9f82, 0x13);
      set(0xa1e2, 0x120);
      screen.setDac(0, 0x100, ds.seg, 0x9c20);
      let si = 1;
      do {
        resetActors();
        level = si;
        setupLevel(si);
        yield* title();
        ds.w8(0x83, 1);
        yield* play(si);
        si++;
      } while (lives() !== 0);
      // 0B65: strcmp(score, high) > 0 -- the score written back.
      let cmp = 0;
      for (let i = 0; ; i++) {
        const a = ds.u8(0x72 + i);
        const b = ds.u8(0x79 + i);
        if (a !== b) { cmp = a - b; break; }
        if (!b) break;
      }
      const score = ds.str(0x72);
      const high = ds.str(0x79);
      if (cmp > 0) g.score.write(score);
      // 0CD7: the song off, PIT 0 back to 0.
      if (u16(0x132)) { music.stop(); pit.out(0); pit.out(0); }
      return { score: Number(score), high: Number(cmp > 0 ? score : high), record: cmp > 0, level: si - 1 };
    }

    return g.run(game);
  },
};
