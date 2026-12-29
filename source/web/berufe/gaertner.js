// The Gärtner (`exec berufe 11`), BERUFE.EXE 02DD:682E and the routines it
// runs, 02DD:654E..682D, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Weed Rasta's flower bed: eighteen plants in four rows, the one to pull
// shown on the sign at the left (kind [241C] = DS:0DF0[BERUF_3]); BERUF_2 of
// the eighteen are that kind, the rest one of two others (DS:0DF5 + 2 *
// BERUF_3), shuffled. A click on a plant pulls it, right or wrong; a click
// on the button at the lower right ends it. BBACK_1 the seconds taken,
// BBACK_2 the right ones pulled, BBACK_3 the wrong ones; Esc writes the
// same, and BREAK 1.

import { startGame, cbb7 } from './lib-game.js';

// DS tables, 18 bytes each, by slot: x 0D84, y 0D96, the size's cel 0DA8
// (0 the back row .. 3 the front), and where a click takes it -- x from
// 0DBA to 0DCC, y from 0DDE to 18h (all from the slot's corner).
const SLOTS = 0x12;
const BED = 0x241d;                           // the kinds by slot, FFh pulled

export const port = {
  async start(args) {
    const { params, getvar = null, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, { song: 'rfjobmus', picture: 'putgart1', banks: { bank: 'gaertner.gra' }, pointer: true });
    const { vga, debug, music, sounds, result, toggles } = g;
    // The whole segment: the bed lives past the initialised data (241C..).
    const { ds, u8, s8, u16, w16, s16, inc32, u32 } = g.seg;

    // 682E: CBB7 "BERUF_3" to [2430] -- never read again: 65B7 reads it
    // once more for itself. srand(0040:006C) (0000:1BED): `rand` stands in.
    w16(0x2430, read('BERUF_3'));
    const { pic: P, work: Wk, screen: S } = vga;
    vga.cels = g.banks.bank;               // C6DD "GAERTNER.GRA" -> [2332]
    // C634 "PUTGART1": its palette, its picture (startGame).

    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7

    const plant = (si) => {                   // BF8A: kind * 4 + size + 2 at the slot
      vga.cel(P, ((s8(BED + si) * 4 + u8(0xda8 + si) + 2) & 0xffff), u8(0xd84 + si), u8(0xd96 + si), true);
    };

    // 65B7: the bed.
    {
      const di = read('BERUF_3');             // CBB7 "BERUF_3"
      vga.cel(P, 0, 0x0a, 0x32, true);        // the sign
      vga.copy(P, Wk, 0x3e, 0x52, 0xba, 0x37, 0, 0);   // CE5C: the bed without plants
      ds[0x241c] = u8(0xdf0 + di);            // the kind to pull
      // On the sign, the biggest: the original's 3Ch, 1Ah -- above the sign, to its right, x and y as if swapped; at
      // 1Ah, 3Ch it is the sign's middle (the workbench's: README, "Changed from the original").
      vga.cel(P, (u8(0x241c) * 4 + 5) & 0xffff, 0x1a, 0x3c, true);
      vga.cel(P, 1, 0x120, 0x82, true);       // the button
      for (let si = 0; si < SLOTS; si++) ds[BED + si] = u8(0xdf5 + di * 2 + (rand() & 1));
      // BERUF_2 of them the kind to pull: slots N..1 (slot 0 never; a
      // count past 17 writes on past the bed, a negative one round the
      // segment, as `dec si / jne` does).
      for (let si = read('BERUF_2') & 0xffff; si !== 0; si = (si - 1) & 0xffff) ds[(BED + si) & 0xffff] = ds[0x241c];
      for (let si = 0; si < 0x1f4; si++) {   // 500 swaps, rand() % 18 each
        const a = rand() % SLOTS;
        const b = rand() % SLOTS;
        const c = ds[BED + b];
        ds[BED + b] = ds[BED + a];
        ds[BED + a] = c;
      }
      for (let si = SLOTS - 1; si >= 0; si--) plant(si);
      vga.move(S, 0, P, 0, 0xfa00);           // 0000:29B7
    }

    // C7E7(0, 21h, 134h, 90h), 0000:0DCA(A0h, 50h).
    const input = g.input({ x0: 0, x1: 0x134, y0: 0x21, y1: 0x90 }, { x: 0xa0, y: 0x50 });

    // Numbers only (the tests read them as DS addresses).
    debug.vars = {
      0x241c: u8(0x241c),                     // the kind to pull
      get 0x241d() { return [...ds.slice(BED, BED + SLOTS)].map((k) => (k === 0xff ? -1 : k)); },   // the bed
      get 0xe02() { return u16(0xe02); },     // right ones pulled
      get 0xe04() { return u16(0xe04); },     // wrong ones
      get 0xe06() { return u32(0xe06); },   // frames
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });
    const frames = () => inc32(0xe06);             // [E06]:[E08] += 1

    // 654E: the bed again without the pulled one, at the next retrace.
    function* replant() {
      vga.copy(Wk, P, 0, 0, 0xba, 0x37, 0x3e, 0x52);   // CE64
      for (let si = SLOTS - 1; si >= 0; si--) if (s8(BED + si) >= 0) plant(si);
      yield;
      vga.restore(0x3e, 0x52, 0xba, 0x37, 0x3e, 0x52);   // CFEB
    }

    // 66BA: the loop, a retrace a turn.
    function* game() {
      let ox = 0;                             // [bp-2] and di: not set before
      let di = 0;                             // the first turn (the screen is the picture then)
      for (;;) {
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;
        }
        frames();
        yield;
        vga.restore(ox, di, 0x0e, 0x12, ox, di);   // CFEB: under the old arrow
        ox = input.x;
        di = input.y;
        vga.pointer(S, 0, ox, di);   // C769
        if (!(input.buttons & 1)) w16(0xe00, 0);
        if (!(input.buttons & 1)) continue;
        if (u16(0xe00)) continue;
        w16(0xe00, 1);                        // a new press
        for (let si = 0; si < SLOTS; si++) {
          if (u8(BED + si) === 0xff) continue;
          const x = u8(0xd84 + si);
          const y = u8(0xd96 + si);
          if (x + u8(0xdba + si) > ox || x + u8(0xdcc + si) < ox || y + u8(0xdde + si) > di || y + 0x18 < di) continue;
          sounds.fx(5, 0x14);                 // D415(5, 14h): fx 20
          if (u8(BED + si) === u8(0x241c)) w16(0xe02, u16(0xe02) + 1);
          else w16(0xe04, u16(0xe04) + 1);
          ds[BED + si] = 0xff;
          yield* replant();
          frames();
          break;
        }
        // 67D8: the button.
        if (ox < 0x120 || di <= 0x82 || di >= 0x8c) continue;
        sounds.fx(5, 0x14);                   // D415(5, 14h); main cuts it at once (D46E(5))
        break;
      }
      // 67FB
      const n = u16(0xe06) + s16(0xe08) * 0x10000;
      return { ...result, BBACK_1: Math.trunc(n / 0x46), BBACK_2: s16(0xe02), BBACK_3: s16(0xe04) };
    }

    return g.run(game);
  },
};
