// The Möbel (`exec berufe 32`), BERUFE.EXE 02DD:AA57 and the two routines
// it runs, 02DD:A707..AA56, followed line for line; variables keep their DS
// addresses (or the loop's bp offsets) as names, the tables are read from
// the data segment.
//
// Zsa Zsa's system furniture: the piece to build is drawn at the left
// (MOEBEL.GRA cel BERUF_3), the eight kinds of part lie on the shelf at the
// right (TISCHLER.GRA). A click on a part puts one on the bench in the
// middle, at a random place; a click on the bench takes the last one back;
// the Ok button below the bench ends it. BBACK_1 the seconds taken,
// BBACK_2 1 if the parts on the bench are exactly the piece's (DS:182A +
// 9 * BERUF_3), else 0. Esc writes the same, and BREAK 1.

import { startGame, cbb7 } from './lib-game.js';

// DS tables: the shelf's eight parts, x 180A (words), y 181A, height 1822
// (bytes); the parts each piece needs, 182A + 9 * level (nine bytes, the
// ninth always 0); the piece's drawing at 188D[level], 1896[level].
const PARTS = 8;
const COUNTS = 0x1884;                        // parts on the bench, by kind (9 bytes)
const MAX = 0x1e;                             // the three bp arrays hold 30

export const port = {
  async start(args) {
    const { params, getvar = null, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putmoebl', ramp: false, banks: { moebel: 'moebel.gra', tischler: 'tischler.gra' }, pointer: true,
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16, s16, w16, inc32, u32 } = g.seg;
    // (level 4's order, the two low compartments side by side (MOEBEL.GRA cel 4): 3 boards in the table, though
    // the drawing needs 4 -- two on top, two under, its top showing the seam (a board, part 6, one compartment wide);
    // the row looks like level 2's, the two stacked boxes' 3, half adapted. Now 4 -- README "Changed from the
    // original", the user's, 2026-12-22)
    if (u8(0x182a + 4 * 9 + 6) === 3) g.seg.w8(0x182a + 4 * 9 + 6, 4);

    const { pic: P, work: Wk, screen: S } = vga;
    const banks = {
      0x2806: g.banks.moebel,              // C6DD "MOEBEL.GRA"
      0x2804: g.banks.tischler,            // C6DD "TISCHLER.GRA"
    };

    const arrowAt = (x, y) => {               // C769: the EXE's arrow, BF94 skipping 0
      vga.pointer(S, 0, x, y);
    };
    const frames = () => inc32(0x187c);            // [187C]:[187E] += 1

    // AA57, the entry. srand(0040:006C) (0000:1BED): `rand` stands in.
    // [209D] 1: the mouse in pixels.
    vga.cels = banks[0x2804];                 // [2332] = [2804]
    // C634 "PUTMOEBL": DAC 0..127, the picture (startGame; the ramp black
    // until C7D8).
    w16(0x2802, read('BERUF_3'));             // CBB7 "BERUF_3" -> [2802]
    // A707: the shelf, each part's shadow (cel si + 8) 2,2 down and right
    // first, then the part, into the picture (BF8A).
    for (let si = 0; si < PARTS; si++) {
      vga.cel(P, si + 8, (s16(0x180a + si * 2) + 2) & 0xffff, u8(0x181a + si) + 2, true);
      vga.cel(P, si, s16(0x180a + si * 2), u8(0x181a + si), true);
    }
    vga.cels = banks[0x2806];                 // [2332] = [2806]
    {
      const bx = u16(0x2802);                 // the piece, BF8A at 188D[b], 1896[b]
      vga.cel(P, bx, u8(0x188d + bx), u8(0x1896 + bx), true);
    }
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7
    // C7E7(1, 21h, 12Ch, 93h): x 1..300, y 33..147; 0000:0DCA(A0h, 5Ah).
    const input = g.input({ x0: 1, x1: 0x12c, y0: 0x21, y1: 0x93 }, { x: 0xa0, y: 0x5a });
    // C74C([2806], 0) frees MOEBEL.GRA's bank.
    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7
    vga.cels = banks[0x2804];                 // [2332] = [2804]

    // A746's three byte arrays of 30, by item: x [bp-20h], y [bp-3Eh], the
    // kind [bp-5Ch].
    const bx20 = new Uint8Array(MAX);
    const bx3e = new Uint8Array(MAX);
    const bx5c = new Uint8Array(MAX);

    // Numbers only (the tests read them as DS addresses).
    debug.vars = {
      0x2802: u16(0x2802),                    // the level
      get 0x1880() { return u16(0x1880); },   // parts on the bench
      get 0x1884() { return [...ds.slice(COUNTS, COUNTS + 9)]; },   // by kind
      get 0x187c() { return u32(0x187c); },   // frames
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });

    // A746: the loop.
    function* game() {
      let si = 0x96;                          // the old arrow, x
      let di = 0;                             // and y: not set (whatever main left)
      vga.clearWork();                        // BEE4
      vga.copy(P, Wk, 0x6b, 0x29, 0x3c, 0x50, 0, 0);   // CE5C: the empty bench, 60x80 at 107,41
      g.c7d8();                               // C7D8: the ramp
      turn: for (;;) {
        // A764
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;
        }
        frames();
        yield;
        vga.restore(si, di, 0x12, 0x12, si, di);   // CFEB: under the old arrow
        si = input.x;
        di = input.y;
        arrowAt(si, di);
        if (!(input.buttons & 1)) w16(0x1882, 0);
        if (!(input.buttons & 1)) continue;
        if (u16(0x1882)) continue;
        w16(0x1882, 1);                       // a new press
        // A7F0: Ok, x 112..132, y 122..131 -- the end.
        if (si >= 0x70 && si <= 0x84 && di >= 0x7a && di <= 0x83) {
          sounds.fx(5, 0x14);                 // D415(5, 14h); main cuts it at once (D46E(5))
          break;
        }
        // A810: the bench, x 97..168, y 40..120, with a part on it: the last
        // one taken back.
        if (si >= 0x61 && si <= 0xa8 && di >= 0x28 && di <= 0x78 && u16(0x1880) !== 0) {
          sounds.fx(5, 0x14);                 // D415(5, 14h)
          vga.copy(Wk, Wk, 0, 0, 0x3c, 0x50, 0x64, 0);   // CE4E: the empty bench to 100,0
          w16(0x1880, u16(0x1880) - 1);
          // `dec byte [bx + 1884h]` with bx the item's number, not its kind
          // (kept: see the doc).
          ds[(COUNTS + u16(0x1880)) & 0xffff] = (ds[(COUNTS + u16(0x1880)) & 0xffff] - 1) & 0xff;
          for (let i = 0; i < u16(0x1880); i++) vga.cel(Wk, bx5c[i], bx20[i], bx3e[i], true);   // BF8F
          vga.copy(Wk, P, 0x64, 0, 0x3c, 0x50, 0x6b, 0x29);   // CE64
          frames();
          yield;
          vga.restore(0x6b, 0x29, 0x3c, 0x50, 0x6b, 0x29);   // CFEB
          arrowAt(si, di);                    // C769
        }
        // A8DA: the shelf -- the first part whose box (x - 1 .. x + 35,
        // y - 1 .. y + height + 1) holds the pointer.
        for (let i = 0; i < PARTS; i++) {     // [bp-2]
          const x = s16(0x180a + i * 2);
          const y = u8(0x181a + i);
          if (x - 1 > si || x + 0x23 < si || y - 1 > di || y + u8(0x1822 + i) + 1 < di) continue;
          sounds.fx(5, 0x14);                 // D415(5, 14h)
          if (u16(0x1880) === MAX) continue turn;   // the bench is full
          ds[COUNTS + i] = (ds[COUNTS + i] + 1) & 0xff;
          const n = u16(0x1880);
          bx20[n] = (rand() % 0x19 + 0x64) & 0xff;            // x 100..124
          bx3e[n] = (rand() % (0x50 - u8(0x1822 + i))) & 0xff;   // y 0..79 - height
          bx5c[n] = i;
          vga.cel(P, i, bx20[n] + 7, bx3e[n] + 0x29, true);   // BF8A
          frames();
          yield;
          vga.cel(S, i, bx20[n] + 7, bx3e[n] + 0x29, true);   // BF94
          w16(0x1880, n + 1);
          continue turn;
        }
      }
      // AA14
      const n = u16(0x187c) + s16(0x187e) * 0x10000;
      let same = 1;                           // 0000:298F memcmp(1884, 182A + 9 * level, 9)
      const row = (u16(0x2802) * 9 + 0x182a) & 0xffff;
      for (let i = 0; i < 9; i++) if (u8(COUNTS + i) !== u8(row + i)) same = 0;
      return { ...result, BBACK_1: Math.trunc(n / 0x46), BBACK_2: same };
    }

    return g.run(game);
  },
};
