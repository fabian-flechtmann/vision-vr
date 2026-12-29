// The Vasen (`exec berufe 22`), BERUFE.EXE 02DD:88F9 and the two routines it
// runs, 02DD:862A (the shelf) and 02DD:8808 (the loop), followed line for
// line; variables keep their DS addresses as names, the tables are read from
// the data segment.
//
// Karl's restoration job: a broken vase stands on the left, its hole shown;
// in a row on the right lie 3..5 shards (DS:11B2 by BERUF_3). Click (press
// and let go) on the one that fills the hole: BBACK_1 is what lay there --
// 0 for the right shard, else the wrong one's cel number (21..47) -- and
// BBACK_2 the seconds. VASEN keeps which of the nine vases have been shown
// (a bit each) so the next turn takes another. Esc writes BREAK 1 only.

import { startGame, cbb7 } from './lib-game.js';

// DS tables. By level (BERUF_3, 9 entries): 11B2 the shards in the row,
// 11BB how many of them are the vase's own look-alikes. By vase (0..8):
// 11C4 the first of its three look-alike cels. By vase / 3 (the shape):
// 11CD/11D0 where the vase's body goes, 11D3/11D6 where its broken top does.
const COUNT = 0x11b2;
const ALIKE = 0x11bb;
const FIRST = 0x11c4;
const ROW = 0x25b2;                           // the shards' cels, slot by slot

export const port = {
  async start(args) {
    const { params, getvar = null, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, { song: 'rfjobmus', picture: 'putvas', banks: { bank: 'vasen.gra' }, pointer: true });
    const { vga, debug, music, sounds, result, toggles } = g;
    // The whole segment: the row (25B2..) lives past the initialised data.
    const { ds, u8, u16, s16, w16 } = g.seg;

    // 88F9: srand(0040:006C) (0000:1BED: `rand` stands in); C6DD "VASEN.GRA"
    // -> [2332]; C634 "PUTVAS": its palette, its picture (startGame).
    const { pic: P, screen: S } = vga;
    vga.cels = g.banks.bank;

    // 862A: the shelf. Returns false where the original hangs.
    let vase = -1;                            // [bp-2]
    const shelf = () => {
      let si = read('VASEN') & 0xffff;        // CBB7 "VASEN"
      w16(0x25b0, read('BERUF_3'));           // CBB7 "BERUF_3" -> [25B0]
      const level = u16(0x25b0);
      if (si === 0x1ff) si = 0;               // all nine shown: start again
      // 864A: rand() % 9, then on to the next one not shown yet (it steps
      // before it looks: the drawn one itself comes last). A VASEN with all
      // nine bits and more set (not 1FFh) loops for ever.
      if ((si & 0x1ff) === 0x1ff) return false;
      let n = rand() % 9;
      do {
        n += 1;
        if (n === 9) n = 0;
      } while (si & (1 << n));
      vase = n;
      const shape = Math.trunc(n / 3);        // [bp-4]
      si |= 1 << n;
      result.VASEN = si;                      // CC44 "VASEN"
      vga.cel(P, shape, u8(0x11cd + shape), u8(0x11d0 + shape), true);    // BF8A: the body
      vga.cel(P, n + 3, u8(0x11d3 + shape), u8(0x11d6 + shape), true);    // BF8A: the broken top
      ds[ROW] = (n + 0xc) & 0xff;             // slot 0: the right shard
      // 86C9: then its look-alikes, FIRST[n] + 0, 1, ...
      let k = 0;                              // [bp-6]
      for (let c = u8(ALIKE + level); c !== 0; c--, k++) ds[(ROW + 1 + k) & 0xffff] = (u8(FIRST + n) + k) & 0xff;
      // 86F5: the rest any of the 27 others (15h..2Fh), the vase's own three
      // skipped by adding 3 and wrapping; repeats are possible.
      for (si = k + 1; u8(COUNT + level) > si; si++) {
        let r = rand() % 0x1b + 0x15;         // [bp-4]
        if (u8(FIRST + n) <= r && u8(FIRST + n) + 2 >= r) r += 3;
        if (r > 0x2f) r -= 0x1b;
        ds[(ROW + si) & 0xffff] = r & 0xff;
      }
      // 874C: 19 swaps of two slots, rand() % count each (a count of 0
      // would be a divide error; no level has one).
      const count = u8(COUNT + level);
      for (si = 1; si < 0x14; si++) {
        const a = rand() % count;
        const b = rand() % count;
        const c = ds[ROW + a];
        ds[ROW + a] = ds[ROW + b];
        ds[ROW + b] = c;
      }
      // 87A1: the row, 25 apart from x BAh: a stand (cel 30h) and the shard
      // on it; the right one's slot is set to 0 as it is drawn.
      for (si = 0, k = 0xba; u8(COUNT + level) > si; si++, k += 0x19) {
        vga.cel(P, 0x30, k - 4, 0x7e, true);  // BF8A
        vga.cel(P, u8(ROW + si), k, 0x76, true);
        if (u8(ROW + si) === n + 0xc) ds[ROW + si] = 0;
      }
      vga.move(S, 0, P, 0, 0xfa00);           // 0000:29B7
      return true;
    };
    const ok = shelf();

    // 891D: D24D "SONGS\RFJOBMUS.CMF", D2F7; [209D] 1; C7E7(0, 21h, 12Ch,
    // 90h); 0000:0DCA(A0h, 50h).
    music.play('rfjobmus');
    const input = g.input({ x0: 0, x1: 0x12c, y0: 0x21, y1: 0x90 }, { x: 0xa0, y: 0x50 });

    const count = () => u8(COUNT + u16(0x25b0));
    // Numbers only (the tests read them as DS addresses); -1 the vase.
    debug.vars = {
      [-1]: vase,
      0x25b0: u16(0x25b0),                    // the level
      get 0x25b2() { return [...ds.slice(ROW, ROW + count())]; },   // the row
      get 0x11dc() { return u16(0x11dc); },   // frames
      get 0x11da() { return u16(0x11da); },   // pressed
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });

    // 8808: the loop, a retrace a turn.
    function* game() {
      if (!ok) for (;;) yield;                // 8658: no vase left to take
      let di = 0;                             // di and [bp-2]: not set before the
      let oy = 0;                             // first turn (the screen is the picture then)
      for (;;) {
        // 8811
        input.latch();                        // D61D
        const key = input.key();
        if (key !== null && input.handle(key, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          return result;
        }
        yield;
        w16(0x11dc, u16(0x11dc) + 1);         // [11DC] the frames
        vga.restore(di, oy, 0x0e, 0x12, di, oy);   // CFEB: under the old arrow
        di = input.x;                         // [2098]
        oy = input.y;                         // [209A]
        vga.pointer(S, 0, di, oy);   // C769
        if (input.buttons) w16(0x11da, 1);    // [209C]: either button
        if (input.buttons) continue;
        if (u16(0x11da) === 0) continue;
        w16(0x11da, 0);                       // let go: which shard is it on?
        for (let si = 0; count() > si; si++) {
          if (!(si * 0x19 + 0xba < di && si * 0x19 + 0xd1 > di && di > 0x76 && oy < 0x8c)) continue;
          sounds.fx(6, 0x14);                 // D415(6, 14h): fx 20
          result.BBACK_1 = u8(ROW + si);      // CC44 "BBACK_1"
          result.BBACK_2 = Math.trunc(s16(0x11dc) / 0x46);   // CC44 "BBACK_2": seconds
          return result;
        }
      }
    }

    // main's D46E(5) and D46E(9) do not cut channel 6: the click's fx
    // rings on.
    g.onFinish(() => sounds.channels.delete(6));
    return g.run(game);
  },
};
