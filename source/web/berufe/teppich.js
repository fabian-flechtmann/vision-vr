// The Teppich (`exec berufe 6`), BERUFE.EXE 02DD:51CF and the routines it
// runs, 02DD:4A92..51CE, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Order the knots for a carpet: a pattern of tiles drawn from
// DATA\TEPPICH.DAT (a 3x3 one for BERUF_3 0..2, 4x4 from 3) is shown on the
// left; on the right are the fifteen tiles, each with a counter and an
// up/down arrow pair. Count each tile the pattern uses up to the right number
// (the total, under the counters, goes no higher than 9 or 16) and press
// "order": BBACK_1 is 1 if every count is right, else 0; BBACK_2 the seconds
// taken. Esc writes BREAK 1, BBACK_1 0 and the seconds.

import { startGame, cbb7 } from './lib-game.js';

// DS tables, 16 entries each (0..14 the tiles, 15 the total): the counter's
// x (word, 0A88) and y (byte, 0AA8), where its clean background is kept in
// the work buffer (x word 0AB8, y byte 0AD8). 0AE8: the first record of
// each level in TEPPICH.DAT (a level draws from [0AE8+2l] to [0AEA+2l]-1).
const CX = 0xa88;
const CY = 0xaa8;
const BX = 0xab8;
const BY = 0xad8;
const COUNTS = 0xa5a;                         // the player's counts, 16 bytes
const WANT = 0xa6a;                           // the pattern's counts, 16 bytes
const GRID = 0x23e4;                          // the record read, 4 rows of 4

export const port = {
  async start(args) {
    const { params, getvar = null, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, { song: 'rfjobmus', picture: 'puttepp', banks: { bank: 'teppich.gra' }, files: { dat: 'data/teppich.dat' }, pointer: true });
    const { vga, debug, music, sounds, result, toggles } = g;
    const dat = g.files.dat;
    const { ds, u8, u16, s16, w16 } = g.seg;
    const cx = (si) => u16(CX + 2 * si);
    const cy = (si) => u8(CY + si);

    // 51CF: C6DD "teppich.gra" -> [2332]; BEE4; srand(0040:006C) (0000:1BED:
    // `rand` stands in); [209D] 1 (pixels).
    const { pic: P, work: Wk, screen: S } = vga;
    vga.cels = g.banks.bank;
    vga.clearWork();
    // C634 "PUTTEPP": its palette, its picture (startGame).

    // D24D "SONGS\RFJOBMUS.CMF" (started by D2F7 below).

    // 4A92: the counters and the pattern.
    vga.clearWork();                          // BEE4
    for (let si = 0; si < 0x10; si++) {
      vga.copy(P, Wk, cx(si), cy(si), 0xd, 9, u16(BX + 2 * si), u8(BY + si));   // CE5C: keep the clean field
      vga.cel(P, 0xf, cx(si), cy(si), true);                                    // BF8A: "00"
      vga.cel(P, 0xf, cx(si) + 7, cy(si), true);
    }
    // 1051:0002 open("DATA\TEPPICH.DAT", 0) (-1: CD8D, the error and exit).
    const level = read('BERUF_3');            // CBB7 "BERUF_3" -> [23E2]
    w16(0x23e2, level);
    const lo = s16(0xae8 + 2 * level);
    const span = (s16(0xaea + 2 * level) - lo) << 16 >> 16;
    // 4B18: rand() % (hi - lo) + lo, idiv: the remainder takes the
    // dividend's sign, rand's never negative. A span of 0 would be a divide
    // error (no level has one).
    const rec = (lo + (span ? rand() % span : 0)) << 16 >> 16;   // di
    // 0000:1B8C lseek(fd, rec * 16, 0) (the shift in 16 bits, then cwd),
    // 1051:0065 read(fd, DS:23E4, 16), 1051:00A3 close. Past the end
    // nothing is read and the buffer keeps what it had.
    const off = ((rec << 4) << 16) >> 16;
    if (off >= 0) ds.set(dat.subarray(off, off + 16), GRID);
    // 0000:140C: int 10h 1010h, colour 40h to 20,20,20 (the grid's lines).
    vga.setDac(0x40, 0x14, 0x14, 0x14);
    // 10F9:0048 / 007E: a line across / down in the work buffer.
    const hline = (x, y, len, c) => { const d = y * 320 + x; for (let i = 0; i < len; i++) vga.put(Wk, d + i, c); };
    const vline = (x, y, len, c) => { const d = y * 320 + x; for (let i = 0; i < len; i++) vga.put(Wk, d + i * 320, c); };
    // 4B86: the jump table at 4D3C (`cmp bx,5 / ja`: unsigned, so levels
    // past 5 -- and below 0 -- get no lines at all).
    if ((level & 0xffff) <= 5) {
      if (level < 3) {                        // 4B8B: 3x3 (the last lines 9 apart, not 10)
        for (const y of [0x1d, 0x27, 0x31, 0x3a]) hline(0x19, y, 0x22, 0x40);
        for (const x of [0x1b, 0x25, 0x2f, 0x38]) vline(x, 0x1b, 0x22, 0x40);
      } else {                                // 4C0B: 4x4
        for (const y of [0x17, 0x21, 0x2b, 0x35, 0x3e]) hline(0x14, y, 0x2c, 0x40);
        for (const x of [0x16, 0x20, 0x2a, 0x34, 0x3d]) vline(x, 0x15, 0x2c, 0x40);
      }
    }
    // 4CB5: every tile of the record counted ([0A6A + tile - 1]) and drawn
    // into the work buffer, row si, column di (the 3x3 grid further in).
    for (let si = 0; si < 4; si++) {
      for (let di = 0; di < 4; di++) {
        const cel = u8(GRID + si * 4 + di) - 1;
        if (cel === -1) continue;
        ds[WANT + cel] = (ds[WANT + cel] + 1) & 0xff;
        if (s16(0x23e2) < 3) vga.cel(Wk, cel, di * 10 + 0x1b, si * 10 + 0x1d, true);
        else vga.cel(Wk, cel, di * 10 + 0x16, si * 10 + 0x17, true);
      }
    }
    vga.copyOver(Wk, P, 0x14, 0x14, 0x2e, 0x2e, 0x4e, 0x3c);   // CEE7: onto the picture, skipping 0
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7

    // 520E: C7D8 (the ramp); C7E7 the window; 0000:0DCA the pointer; D2F7.
    const input = g.input({ x0: 0x7f, x1: 0x12a, y0: 0x28, y1: 0x82 }, { x: 0xc8, y: 0x5a });
    music.play('rfjobmus');

    debug.vars = {
      level, record: rec,
      get grid() { return [0, 1, 2, 3].map((r) => [...ds.slice(GRID + 4 * r, GRID + 4 * r + 4)]); },
      get want() { return [...ds.slice(WANT, WANT + 16)]; },
      get counts() { return [...ds.slice(COUNTS, COUNTS + 16)]; },
      get total() { return s16(0xa7a); },
      get frames() { return s16(0xa7c); },
      get pointer() { return { x: input.x, y: input.y }; },
      // Where to click: counter n's up and down arrows; the order button.
      up: (n) => ({ x: cx(n) - 8, y: cy(n) }),
      down: (n) => ({ x: cx(n) - 8, y: cy(n) + 7 }),
      order: { x: 0x104, y: 0x75 },
    };

    const pointer = () => vga.pointer(S, 0, s16(0xa82), s16(0xa84));   // C769

    // 4D48: what the pointer is on, for a press only: [0A7E] 100 the order
    // button, 1..15 counter n + 1 with [0A80] -1 its up arrow, 1 its down
    // one; then the pointer on the screen.
    const hit = () => {
      w16(0xa7e, 0);
      const px = s16(0xa82);
      const py = s16(0xa84);
      if (px >= 0xf4 && px <= 0x11b && py >= 0x70 && py <= 0x7b) {
        w16(0xa7e, 0x64);
        w16(0xa80, 0);
      } else {
        for (let si = 0; si < 0xf; si++) {
          const dx = cx(si);
          if (dx - 12 > px || dx - 4 < px) continue;
          const dy = cy(si);
          if (dy - 2 <= py && dy + 2 >= py) { w16(0xa7e, si + 1); w16(0xa80, -1); }
          else if (dy + 5 <= py && dy + 9 >= py) { w16(0xa7e, si + 1); w16(0xa80, 1); }
        }
      }
      pointer();
      if (!(input.buttons & 1) || s16(0xa86) !== 0) w16(0xa7e, 0);
    };
    const frame = () => w16(0xa7c, s16(0xa7c) + 1);
    // An arrow's cel on the picture, a retrace, the same on the screen
    // (BF8A, BF94), the pointer again.
    function* arrowCel(cel, si, dy) {
      vga.cel(P, cel, cx(si) - 12, cy(si) + dy, true);
      yield;
      frame();
      vga.cel(S, cel, cx(si) - 12, cy(si) + dy, true);
      pointer();
    }
    // 50D3 / 515C: a counter's two digits on its clean field at work 0,0,
    // to the picture, a retrace, to the screen.
    function* counter(sx, sy, n, x, y) {
      vga.copy(Wk, Wk, sx, sy, 0xd, 9, 0, 0);                       // CE4E
      vga.cel(Wk, (n % 10) + 0xf, 7, 0, true);                      // BF8F
      vga.cel(Wk, Math.trunc(n / 10) + 0xf, 0, 0, true);
      vga.copy(Wk, P, 0, 0, 0xd, 9, x, y);                          // CE64
      yield;
      vga.copy(Wk, S, 0, 0, 0xd, 9, x, y);                          // CE69
      hit();
    }

    // 4E13: the loop.
    function* game() {
      input.step = 4;                         // [1EEA]
      for (;;) {
        yield;
        frame();
        vga.restore(s16(0xa82), s16(0xa84), 0x12, 0x12, s16(0xa82), s16(0xa84));   // CFEB
        w16(0xa82, input.x);
        w16(0xa84, input.y);
        hit();
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          return { ...result, BREAK: 1, BBACK_1: 0, BBACK_2: Math.trunc(s16(0xa7c) / 0x46) };
        }
        if (!(input.buttons & 1)) {
          // 4EAB: let go -- the arrow pressed comes up again.
          if (s16(0xa86) !== 0) {
            const si = s16(0xafc);
            if (si !== -1) {
              if (s16(0xafe) === 0) yield* arrowCel(0x1b, si, -2);
              else if (s16(0xafe) === 1) yield* arrowCel(0x1c, si, 5);
            }
          }
          w16(0xafc, -1);
          w16(0xa86, 0);
        }
        // 4F7B
        let si = s16(0xa7e);
        if (si === 0) continue;
        w16(0xa86, 1);
        if (si === 0x64) {
          // 4F93: ordered -- fx 20, the counts against the pattern's
          // (0000:298F memcmp, 16 bytes).
          sounds.fx(5, 0x14);
          let same = true;
          for (let i = 0; i < 0x10; i++) if (ds[COUNTS + i] !== ds[WANT + i]) same = false;
          return { ...result, BBACK_1: same ? 1 : 0, BBACK_2: Math.trunc(s16(0xa7c) / 0x46) };
        }
        if (si >= 0x10) continue;
        si -= 1;
        if (s16(0xa80) === 1 && ds[COUNTS + si] !== 0) {
          // 4FD8: down.
          sounds.fx(5, 0x14);
          w16(0xafc, si);
          w16(0xafe, 1);
          yield* arrowCel(0x1a, si, 5);
          ds[COUNTS + si] -= 1;
          w16(0xa7a, s16(0xa7a) - 1);
        }
        if (s16(0xa80) === -1 && (s16(0x23e2) < 3 ? 9 : 0x10) > s16(0xa7a)) {
          // 5065: up, while the total is under the grid's size.
          sounds.fx(5, 0x14);
          w16(0xafc, si);
          w16(0xafe, 0);
          yield* arrowCel(0x19, si, -2);
          ds[COUNTS + si] = (ds[COUNTS + si] + 1) & 0xff;
          w16(0xa7a, s16(0xa7a) + 1);
        }
        // 50D3: the counter and the total, pressed or not.
        yield* counter(u16(BX + 2 * si), u8(BY + si), ds[COUNTS + si], cx(si), cy(si));
        yield* counter(0x12c, 0x1e, s16(0xa7a), 0xe3, 0x72);
        w16(0xa7c, s16(0xa7c) + 2);
      }
    }

    return g.run(game);
  },
};
