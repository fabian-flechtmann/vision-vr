// The Chemie (`exec berufe 12`), BERUFE.EXE 02DD:6A10 and the routines it
// runs, 02DD:6886..6A0F, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Mr. Med's molecule archive: his sketch of a molecule on the clipboard at
// the left, four boxes of models at the right (cels 1..4 of CHEMIE<n>.GRA,
// n = BERUF_3). Click the box that holds the sketched molecule; the first
// click on any box ends the game. BBACK_1 the seconds taken, BBACK_2 the
// box's bit of DS:0E4E[BERUF_3] (non-zero: a right box); Esc writes the
// same (BBACK_2 0) and BREAK 1.

import { startGame, cbb7 } from './lib-game.js';

export const port = {
  async start(args) {
    const { params, getvar = null } = args;   // rand: srand is called, rand never (0000:1BED only)
    const read = cbb7(params, getvar);         // CBB7
    // 6A10: CBB7 "BERUF_3" -> [2432]; sprintf(bp-10h, "CHEMIE%i.GRA", it)
    // (0000:2A5E); srand(0040:006C).
    const level = read('BERUF_3') & 0xffff;
    // "%i" of a negative level is "-1" and so on: no such file (C6DD fails).
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putchem', banks: { bank: `chemie${(level << 16) >> 16}.gra` }, pointer: true,
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { u8, u16, w16, s16 } = g.seg;
    w16(0x2432, level);

    const { pic: P, screen: S } = vga;
    vga.cels = g.banks.bank;               // C6DD -> [2332]
    // C634 "PUTCHEM": its palette, its picture (startGame).

    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7

    // 6886: the boxes and the sketch into the picture (BF8A, skipping 0),
    // then the picture to the screen. bx = [2432], unchecked: a level past
    // 8 reads on into the next table.
    {
      const L = u16(0x2432);
      vga.cel(P, 1, 0x94, u8(0xe84 + L), true);           // the box at the upper left
      vga.cel(P, 2, 0x109, u8(0xe7b + L), true);          // upper right
      vga.cel(P, 3, u8(0xe69 + L), u8(0xe72 + L), true);  // lower left
      vga.cel(P, 4, 0x106, 0x69, true);                   // lower right
      vga.cel(P, 0, u8(0xe57 + L), u8(0xe60 + L), true);  // the sketch on the clipboard
      vga.move(S, 0, P, 0, 0xfa00);           // 0000:29B7
    }

    // [209D] 1; C7E7(0, 21h, 136h, 90h), 0000:0DCA(A0h, 50h).
    const input = g.input({ x0: 0, x1: 0x136, y0: 0x21, y1: 0x90 }, { x: 0xa0, y: 0x50 });

    debug.vars = {
      0x2432: u16(0x2432),                    // the level
      get 0xe90() { return s16(0xe90); },     // the box clicked, -1 none
      get 0xe92() { return u16(0xe92); },     // frames
      0xe4e: u8(0xe4e + u16(0x2432)),         // the right boxes, a bit each
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });

    // 68FB: the loop, a retrace a turn.
    function* game() {
      let si = 0;                             // the old arrow: main's si/di before
      let di = 0;                             // the first turn (the screen is the picture then)
      for (;;) {
        // C7D8: the ramp, again every turn (setPalette holds it already).
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;                              // to 69D8: the results all the same
        }
        w16(0xe92, u16(0xe92) + 1);           // inc word [E92]
        yield;
        vga.restore(si, di, 0x0e, 0x12, si, di);   // CFEB: under the old arrow
        si = input.x;                         // [2098]
        di = input.y;                         // [209A]
        vga.pointer(S, 0, si, di);   // C769
        // [209C] as a byte: any button (Enter's and space's toggles too).
        if (input.buttons & 0xff) w16(0xe8e, 1);
        if (!(input.buttons & 0xff) && u16(0xe8e)) {   // a release
          w16(0xe8e, 0);
          // Later boxes win where the boxes overlap (they do not here).
          if (si >= 0x70 && si <= 0xe1 && di <= 0x5f) w16(0xe90, 0);
          if (si >= 0xe3 && di <= 0x58) w16(0xe90, 1);
          if (si >= 0x72 && si <= 0xdd && di >= 0x60) w16(0xe90, 2);
          if (si >= 0xe6 && di >= 0x5b) w16(0xe90, 3);
        }
        if (s16(0xe90) >= 0) break;
      }
      // 69D8
      sounds.fx(5, 0x14);                     // D415(5, 14h); main cuts it at once (D46E(5))
      const bback1 = Math.trunc(s16(0xe92) / 0x46);       // idiv: signed
      // dx = 1 << cl, cl = [E90]: -1 is a count of 255, masked to 31 by the
      // 286+ -- 0 in 16 bits.
      const bit = (1 << (u8(0xe90) & 0x1f)) & 0xffff;
      const bback2 = u8(0xe4e + u16(0x2432)) & bit;
      return { ...result, BBACK_1: bback1, BBACK_2: bback2 };
    }

    return g.run(game);
  },
};
