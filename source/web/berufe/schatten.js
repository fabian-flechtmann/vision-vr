// The Schatten (`exec berufe 13`), BERUFE.EXE 02DD:6EF0 and the routines it
// runs, 02DD:6A80..6EEF, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Shadows: a figure of 56 tiles (8 rows of 7) from DATA\SCHATTEN.DAT is
// shown on the left as a shadow (the picture darkened under each tile). Four
// tile shapes stand in a column in the middle; drag one with the left button
// onto the empty 7x8 grid on the right, turn the one held with the right
// button, a left click on a grid cell clears it. The button at the lower
// right ends it: BBACK_1 1 if every cell matches the shadow, BBACK_2 the
// cells that do not, BBACK_3 those that do, BBACK_4 the seconds. Esc writes
// the same and BREAK 1.

import { startGame, cbb7 } from './lib-game.js';

const GRID = 0x243a;                          // the player's cells, 8 rows of 7 (BSS)
const REC = 0x2472;                           // the record read, 8 rows of 7 (BSS)
const SY0 = 0xed8;                            // the four shapes: y from (byte) ...
const SY1 = 0xedc;                            // ... to (byte), x 6Fh..78h
const SPIECE = 0xee0;                         // the piece each one gives (1..13, cel n-1)
const TURN = 0xee4;                           // the piece a right click turns n into

export const port = {
  async start(args) {
    const { params, getvar = null } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, { song: 'rfjobmus', picture: 'putshade', banks: { bank: 'schatten.gra' }, files: { dat: 'data/schatten.dat' }, pointer: true });
    const { vga, debug, music, sounds, result, toggles } = g;
    const dat = g.files.dat;
    const { ds, u8, u16, s16, w16, inc32, u32 } = g.seg;

    // 6EF0: srand(0040:006C) (0000:1BED; rand is never called after);
    // [209D] 1 (pixels); C6DD "SCHATTEN.GRA" -> [2332].
    const { pic: P, work: Wk, screen: S } = vga;
    vga.cels = g.banks.bank;

    // 6A80: 1051:0002 open("DATA\SCHATTEN.DAT", 0) (-1: CD8D, the error and
    // exit); 0000:1B8C lseek(fd, BERUF_3 * 38h, 0) -- the product in 16
    // bits, the high word pushed 0, so unsigned; 1051:0065 read(fd, DS:2472,
    // 38h); 1051:00A3 close. Past the end nothing is read and the record
    // stays all 0 (BSS).
    const level = read('BERUF_3');            // CBB7 "BERUF_3"
    const off = (level * 0x38) & 0xffff;
    if (off < dat.length) ds.set(dat.subarray(off, off + 0x38), REC);

    // C634 "PUTSHADE": its palette, its picture (startGame).

    const fx = () => sounds.fx(5, 0x14);   // D415(5, 14h): fx 20 of RFJOBMUS
    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7

    // 6ACD: the four shapes (BF8A), then the record's shadow, row si, column di.
    vga.cel(P, 0, 0x6f, 0x25, true);
    vga.cel(P, 3, 0x6f, 0x36, true);
    vga.cel(P, 5, 0x6f, 0x42, true);
    vga.cel(P, 0xb, 0x6f, 0x52, true);
    for (let si = 0; si < 8; si++) {
      for (let di = 0; di < 7; di++) {
        const n = u8(REC + si * 7 + di);
        if (n) vga.shade(-3, n - 1, di * 10 + 0x18, si * 10 + 0x2d);   // C192: three colours darker
      }
    }
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7
    vga.clearWork();                          // BEE4
    // CE5C: the empty grid kept in the work buffer, its upper four rows
    // (y 2Fh..56h) at 0,0, the lower four (57h..7Eh) at 50h,0.
    vga.copy(P, Wk, 0xaf, 0x2f, 0x46, 0x28, 0, 0);
    vga.copy(P, Wk, 0xaf, 0x57, 0x46, 0x28, 0x50, 0);
    // C7E7(0, 21h, 130h, 90h), 0000:0DCA(A0h, 5Ah).
    const input = g.input({ x0: 0, x1: 0x130, y0: 0x21, y1: 0x90 }, { x: 0xa0, y: 0x5a });

    // 6B81(x, y): the grid cell under x,y -- column [2434], row [2436],
    // [2438] its x -- and its corner; off the grid [2438] -1 (the column
    // and row keep what they had) and x-5, y-5.
    const cell = (x, y) => {
      for (let di = 0x2f; di < 0x7f; di += 10) {
        for (let si = 0xaf; si < 0xf5; si += 10) {
          if (x >= si && si + 10 > x && y >= di && di + 10 > y) {
            w16(0x2434, Math.trunc((si - 0xaf) / 10));
            w16(0x2436, Math.trunc((di - 0x2f) / 10));
            w16(0x2438, si);
            return [si, di];
          }
        }
      }
      w16(0x2438, -1);
      return [x - 5, y - 5];
    };
    const at = () => GRID + s16(0x2436) * 7 + s16(0x2434);
    const pointer = (x, y) => vga.pointer(S, 0, x, y);   // C769
    const frames = () => inc32(0xecc);             // [ECC]:[ECE] += 1

    debug.vars = {
      level, record: off / 0x38,
      get grid() { return [...Array(8).keys()].map((r) => [...ds.slice(GRID + 7 * r, GRID + 7 * r + 7)]); },
      get want() { return [...Array(8).keys()].map((r) => [...ds.slice(REC + 7 * r, REC + 7 * r + 7)]); },
      get held() { return s16(0xed2); },
      get pieces() { return [...ds.slice(SPIECE, SPIECE + 4)]; },
      get frames() { return u32(0xecc); },
      get pointer() { return { x: input.x, y: input.y, buttons: input.buttons }; },
    };

    // 6BFA: the loop.
    function* game() {
      input.step = 5;                         // [1EEA]
      ds.fill(0, GRID, GRID + 0x38);          // 0000:29DB setmem(DS:243A, 38h, 0)
      // C7D8: the ramp (set with the palette).
      let x = 0;                              // [bp-2], [bp-4]: not set before the first
      let y = 0;                              // turn (the screen is the picture then)
      for (;;) {
        input.latchRight();                   // D647: space's right click, one turn
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;
        }
        frames();
        yield;
        if (s16(0xed2)) {                     // the piece held: its cell back
          const [cx, cy] = cell(x, y);
          vga.restore(cx, cy, 0xa, 0xa, cx, cy);
        }
        vga.restore(x, y, 0xe, 0x12, x, y);   // CFEB: under the old arrow
        x = input.x;
        y = input.y;
        if (s16(0xed2)) {                     // BF94: the piece held, on its cell or at the pointer
          const [cx, cy] = cell(x, y);
          vga.cel(S, s16(0xed2) - 1, cx, cy, true);
        }
        pointer(x, y);
        // 6CBD: the right button turns the piece held, once a press.
        if (!(input.buttons & 2)) w16(0xed4, 0);
        if ((input.buttons & 2) && !s16(0xed4)) {
          w16(0xed4, 1);
          if (s16(0xed2)) {
            fx();
            const n = u8(TURN + s16(0xed2));
            w16(0xed2, n);
            if (s16(0xed6) >= 0) ds[SPIECE + s16(0xed6)] = n;   // the shape it came from gives it from now on (one off the grid: none)
          }
        }
        // (the workbench's -- README, "Changed from the original", the user's: a click takes a piece, the next puts it
        // down; the original's drag, a press taking it and the release putting it down (6D01), no more. Held: a click
        // on an empty cell places it, on a full one the two change places, on the shapes it is given back; right, it
        // turns (6CBD, above). Not held: a click on a shape takes its piece, on a placed one takes that up.)
        if (!(input.buttons & 1) && s16(0xed0)) w16(0xed0, 0);   // (the release: only the press's latch)
        // 6DAB: a new press of the left button alone.
        if ((input.buttons & 0xff) !== 1 || s16(0xed0)) continue;
        w16(0xed0, 1);
        if (y >= 0x64 && y <= 0x6e && x >= 0x128) break;   // the button
        let shape = -1;
        for (let si = 0; si < 4; si++) {
          if (input.x >= 0x6f && u8(SY0 + si) <= input.y && input.x <= 0x78 && u8(SY1 + si) >= input.y) { shape = si; break; }
        }
        const [si, di] = cell(x, y);
        const onGrid = s16(0x2438) >= 0;
        // the cell's empty ground back from the work buffer (6E2B, CE64)
        const clear = () => {
          ds[at()] = 0;
          if (di < 0x57) vga.copy(Wk, P, si - 0xaf, di - 0x2f, 0xa, 0xa, si, di);
          else vga.copy(Wk, P, si - 0x5f, di - 0x57, 0xa, 0xa, si, di);
        };
        if (s16(0xed2)) {
          if (shape >= 0) {                   // given back: gone, as the original's drop off the grid
            fx();
            yield;
            vga.restore(si, di, 0xa, 0xa, si, di);
            pointer(x, y);
            w16(0xed2, 0);
            frames();
          } else if (onGrid) {                // put down -- on a full cell, that one taken up in its place
            fx();
            const old = u8(at());
            if (old) clear();
            ds[at()] = u8(0xed2);
            vga.cel(P, s16(0xed2) - 1, si, di, true);   // BF8A
            yield;
            vga.restore(si, di, 0xa, 0xa, si, di);
            pointer(x, y);
            if (old) { w16(0xed6, -1); w16(0xed2, old); } else w16(0xed2, 0);
            frames();
          }
          continue;
        }
        if (shape >= 0) {                     // a shape's piece taken
          fx();
          w16(0xed6, shape);
          w16(0xed2, u8(SPIECE + shape));
          continue;
        }
        // 6E2B: a cell clicked is cleared, the empty grid back from the work buffer -- its piece taken up, held as one
        // from a shape is (`[0ED6]` -1: turning it changes no shape)
        if (!onGrid || !u8(at())) continue;
        fx(); w16(0xed6, -1); w16(0xed2, u8(at()));
        clear();
        frames();
        yield;
        vga.restore(si, di, 0xa, 0xa, si, di);
        pointer(x, y);
      }
      // 6EAA, 6B35: every cell against the record, [EC8] those that differ,
      // [ECA] those that match (empty ones too).
      let wrong = 0;
      let right = 0;
      for (let i = 0; i < 0x38; i++) { if (ds[REC + i] === ds[GRID + i]) right += 1; else wrong += 1; }
      w16(0xec8, wrong);
      w16(0xeca, right);
      const n = u16(0xecc) + s16(0xece) * 0x10000;
      return {                                // CC44; 0000:194B the long division
        ...result, BBACK_1: wrong ? 0 : 1, BBACK_2: s16(0xec8), BBACK_3: s16(0xeca), BBACK_4: Math.trunc(n / 0x46),
      };
    }

    return g.run(game);
  },
};
