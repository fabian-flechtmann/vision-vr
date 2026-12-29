// The Widerstände (`exec berufe 9`), BERUFE.EXE 02DD:64A1 and the routines it
// runs, 02DD:5E72..64A0, followed line for line; variables keep their DS
// addresses as names, the tables come from the data segment.
//
// Pick the parts: a part is shown on the left, a 6 x 4 tray of parts on the
// right holds `BERUF_2` (at most 24) of it among others. Clicking a part in
// the tray takes it out (and counts it, right or wrong); clicking the button
// under the part shown ends it. `BERUF_3` says which parts: 0-2 keys
// (TASTEN.GRA), 3-5 chips (CHIPS.GRA), 6-8 resistors (WIDER.GRA, the
// target shown by its colour bands). BBACK_1 the seconds, BBACK_2 the parts
// taken, BBACK_3 the right ones among them; Esc writes the same, and BREAK 1.
// BBACK_4, the workbench's: how many of the part the tray holds (below).

import { startGame } from './lib-game.js';

const s16v = (v) => (v << 16) >> 16;

// The CPU's idiv: truncating, and a divisor of 0 is int 0 -- Borland's
// handler prints "Divide error" and ends the program (before ROCKVAR.DAT).
class DivideError extends Error {}
const quot = (a, b) => { if (!b) throw new DivideError(); return Math.trunc(a / b); };
const rem = (a, b) => { if (!b) throw new DivideError(); return a % b; };

export const port = {
  async start(args) {
    const { params, done, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const level = s16v(Number(params.BERUF_3) || 0);   // 64CF: CBB7 "BERUF_3"
    const file = level >= 0 && level <= 8 ? ['tasten', 'chips', 'wider'][Math.floor(level / 3)] : null;
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putwid', banks: file ? { bank: `${file}.gra` } : {}, pointer: true,
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    // The whole segment: the game's variables are past the initialised
    // data (the tray DS:2400..2417, the count 2418, the part 241A), and the
    // tray's filling can run over them (see 5E72).
    const { ds, s8, u16, s16, w16 } = g.seg;

    const { pic: P, work: Wk, screen: S } = vga;

    // 64A1: srand(the BIOS ticks) -- the page's rand stands for it.
    // C634 "PUTWID": the palette and the picture (startGame; C7D8, the ramp, at 62BF).
    // 64B7: [2418] = BERUF_2, at most 24 (a signed compare: 0 or less stays).
    w16(0x2418, s16v(Number(params.BERUF_2) || 0));
    if (s16(0x2418) > 0x18) w16(0x2418, 0x18);

    // The empty tray into the work buffer (5E96..5EB9, the same in all
    // three): rows 0-1 at 0,0, rows 2-3 at A0h,0.
    const keepTray = () => {
      vga.clearWork();                        // BEE4
      vga.copy(P, Wk, 0x9a, 0x22, 0x84, 0x3c, 0, 0);
      vga.copy(P, Wk, 0x9a, 0x4e, 0x84, 0x36, 0xa0, 0);
    };
    // BERUF_2 of the part, at random gaps (5EC9): the first at 0..24/n, each
    // next 1..24/n+1 on. Nothing keeps it inside the 24 places: past them
    // it writes the count [2418] and the part [241A] themselves (the loop
    // reads them back), as on the PC.
    const placeTarget = () => {
      let si = 0;
      let di = rem(rand(), quot(0x18, s16(0x2418)) + 1);
      while (si < s16(0x2418)) {
        ds[(di + 0x2400) & 0xffff] = ds[0x241a];
        si += 1;
        const r = rand();
        di = (di + rem(r, quot(0x18, s16(0x2418)) + 1) + 1) & 0xffff;
      }
    };
    // The other places (5F0A): a random part n < mod; above `max`, or the
    // one looked for, the place stays empty (FFh). A place already 0 counts
    // as free, so a part of number 0 is drawn over.
    const fillOthers = (mod, max) => {
      for (let si = 0; si < 0x18; si++) {
        if (s8(0x2400 + si) !== 0) continue;
        ds[0x2400 + si] = rem(rand(), mod) & 0xff;
        if (s8(0x2400 + si) > max || s8(0x2400 + si) === s16(0x241a)) ds[0x2400 + si] = 0xff;
      }
    };

    // 5E72: the keys.
    const keys = () => {
      w16(0x241a, rem(rand(), 9) + 1);
      vga.cel(P, u16(0x241a) + 0x35, 0x37, 0x52, true);
      keepTray();
      w16(0x241a, ds[0xba0 + u16(0x241a)]);   // the key's number in the tray (7: 0)
      placeTarget();
      fillOthers(0x1e, 0x1a);
      for (let si = 0; si < 4; si++) {
        for (let di = 0; di < 6; di++) {
          const v = s8(0x2400 + si * 6 + di);
          let mask = 1;                       // bp-4
          if (v === -1) continue;
          if (v === 0) mask = 0;
          vga.cel(P, v + (rand() & mask) * 0x1a, di * 0x16 + 0x9d, si * 0x16 + 0x25, true);
        }
      }
      vga.move(S, 0, P, 0, 0xfa00);
    };
    // 5FB7: the chips.
    const chips = () => {
      w16(0x241a, rem(rand(), 8) + 1);
      vga.cel(P, ds[0xbaa + u16(0x241a)], 0x37, 0x52, true);
      keepTray();
      placeTarget();
      fillOthers(0x0a, 8);
      for (let si = 0; si < 4; si++) {
        for (let di = 0; di < 6; di++) {
          const v = s8(0x2400 + si * 6 + di);
          if (v === -1) continue;
          vga.cel(P, ds[(0xbb3 + (rand() & 1) * 9 + v) & 0xffff], di * 0x16 + 0x9d, si * 0x16 + 0x25, true);
        }
      }
      vga.move(S, 0, P, 0, 0xfa00);
    };
    // C130 / C1E2: cel n's shape in one colour, to the picture, plain or
    // upside down (C1E2 starts at row y + h, as C056/C05B do).
    const shadow = (colour, n, x, y, flip) => vga.silhouette(P, colour, n, x, y, flip);
    // 60EC: the resistors. The one looked for is the big one at 41h,4Ch,
    // its eleven 2-pixel rows of bands from DS:0BC5 (BEFA, opaque).
    const resistors = () => {
      w16(0x241a, rem(rand(), 0x1d) + 1);
      let si = u16(0x241a) * 0xb + 0xbc5;
      vga.cel(P, 0x50, 0x41, 0x4c, true);
      for (let di = 0; di < 0xb; di++, si++) vga.cel(P, ds[si] + 0x51, 0x41, di * 2 + 0x56, false);
      keepTray();
      placeTarget();
      fillOthers(0x25, 0x1e);
      for (let si2 = 0; si2 < 4; si2++) {
        for (let di = 0; di < 6; di++) {
          const v = s8(0x2400 + si2 * 6 + di);
          if (v === -1) continue;
          const way = rem(rand(), 2);
          if (way !== 0 && way !== 1) continue;
          const x = di * 0x16 + rem(rand(), 0xa) + 0x9d;   // bp-4
          const y = si2 * 0x16 + 0x22;                     // bp-6
          if (way === 0) {
            shadow(0x58, v, x, y, false);                  // C130
            vga.cel(P, v, x + 2, y, true);                 // BF8A
          } else {
            shadow(0x58, v, x, y, true);                   // C1E2
            vga.celFlip(P, v, x + 2, y);                   // C05B: C056's code, to the picture
          }
        }
      }
      vga.move(S, 0, P, 0, 0xfa00);
    };

    // 64D5: the switch on BERUF_3 (unsigned: above 8 or below 0 nothing is
    // drawn and the tray is the BSS's zeros -- every place a part 0, the
    // part looked for 0 too).
    try {
      if (file) {
        vga.cels = g.banks.bank;           // C6DD -> [2332]
        if (file === 'tasten') keys();
        else if (file === 'chips') chips();
        else resistors();
      }
    } catch (err) {
      if (!(err instanceof DivideError)) throw err;
      g.quit();
      setTimeout(() => done({}), 0);          // BERUF_2 0: "Divide error", nothing written
      return () => {};
    }

    music.play('rfjobmus');                   // 6511: D24D "SONGS\RFJOBMUS.CMF", D2F7
    // 651B: pixels; C7E7(0, 20h, 130h, 90h); 0000:0DCA(A0h, 5Ah).
    const input = g.input({ x0: 0, x1: 0x130, y0: 0x20, y1: 0x90 }, { x: 0xa0, y: 0x5a });

    // (the workbench's, BBACK_4: the places holding the part looked for, as a click counts it -- not always BERUF_2:
    // step 3 may put copies past the 24 places, and key 7's are none (README, "Changed from the original"; Zeng's
    // script pays for all of them, exportgame.py))
    let inTray = 0;
    for (let i = 0; i < 0x18; i++) if (ds[0x2400 + i] !== 0xff && s8(0x2400 + i) === s16(0x241a)) inTray += 1;

    let frames = 0;                           // [0D26]:[0D28]
    debug.vars = {
      level, file,
      get count() { return s16(0x2418); },
      inTray,
      get part() { return s16(0x241a); },
      get tray() { return [...ds.slice(0x2400, 0x2418)]; },
      get clicks() { return s16(0xd2a); },
      get right() { return s16(0xd2c); },
      get frames() { return frames; },
      get pointer() { return { x: input.x, y: input.y }; },
    };
    const arrowAt = (x, y) => vga.pointer(S, 0, x, y);   // C769 -> BF94

    // 62B9: the loop.
    function* game() {
      // di and bp-6, the pointer's last place: not set before the first
      // restore (whatever the registers and stack held). The picture is on
      // the screen then, so the restore changes nothing wherever it is.
      let di = 0;
      let by = 0;                             // bp-6
      for (;;) {
        frames += 1;                          // 62CA: between the two waits
        yield;
        vga.restore(di, by, 0xe, 0x12, di, by);   // CFEB: 14 x 18, the arrow is 16 x 16
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) { result.BREAK = 1; break; }   // 630E
        di = input.x;
        by = input.y;
        arrowAt(di, by);
        if (input.buttons & 0xff) w16(0xd2e, 1);   // [209C]: any button
        if (input.buttons & 0xff) continue;
        if (s16(0xd2e) === 0) continue;
        // 6349: let go -- over the button, done.
        if (di >= 0x4e && di <= 0x6a && by >= 0x7e && by <= 0x89) {
          sounds.fx(5, 0x14);                 // fx 20
          break;
        }
        w16(0xd2e, 0);
        if (di < 0x9a || by < 0x22 || di >= 0x11e || by >= 0x7a) continue;
        const col = Math.trunc((input.x - 0x9a) / 0x16);   // bp-2
        const row = Math.trunc((input.y - 0x22) / 0x16);   // bp-4
        const at = 0x2400 + col + row * 6;
        if (ds[at] === 0xff) continue;
        sounds.fx(5, 0x14);                   // 63C0: fx 20
        if (s8(at) === s16(0x241a)) w16(0xd2c, u16(0xd2c) + 1);   // the right one
        w16(0xd2a, u16(0xd2a) + 1);
        frames += 1;
        yield;
        // 63F4: the place set to 0, not FFh: it can be clicked again, and
        // counts again (a key 0 is the part looked for -- key 7).
        ds[at] = 0;
        const sx = row > 1 ? 0xa0 : 0;
        vga.copy(Wk, S, col * 0x16 + sx, (row & 1) * 0x16, 0x16, 0x16, col * 0x16 + 0x9a, row * 0x16 + 0x22);   // CE69
        vga.copy(Wk, P, col * 0x16 + sx, (row & 1) * 0x16, 0x16, 0x16, col * 0x16 + 0x9a, row * 0x16 + 0x22);   // CE64
        arrowAt(di, by);
      }
      // 646E: 0000:194B, the frames / 70.
      return { ...result, BBACK_1: Math.floor(frames / 0x46) & 0xffff, BBACK_2: s16(0xd2a), BBACK_3: s16(0xd2c), BBACK_4: inTray };
    }

    return g.run(game);
  },
};
