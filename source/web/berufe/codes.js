// Codes (`exec berufe 25`), BERUFE.EXE 02DD:9913 and the routines it runs,
// 02DD:9324..9912, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// A cryptogram: a rhyme from CODES.DAT (line 2 * BERUF_3), upper-cased,
// each letter shown as one of 29 symbols (A..Z, Ä, Ö, Ü, shuffled by 500
// random swaps). The letters of the next line (the hint) are filled in
// from the start. Drag a letter from the alphabet at the bottom onto a
// symbol: every slot with that symbol gets it. A click on a filled slot
// clears that symbol again. The button at the lower right ends it:
// BBACK_2 1 if the first 50 slots are right, BBACK_1 the seconds. Esc
// writes the same, and BREAK 1.

import { startGame, cbb7 } from './lib-game.js';
import { bytesOf, strupr, toupper } from './lib-font.js';

// The text files are decoded to UTF-8 (assets/berufe/text): bytesOf takes
// them back to the code page the game reads them in. strupr is 0000:12AB,
// toupper 0000:0CFD (lib-font.js).

const PERM = 0x2604;        // the 29 letters, shuffled: a symbol's letter
const GUESS = 0x2624;       // by slot: the symbol of the letter put there, FEh none, FFh fixed
const TRUE = 0x26ba;        // by slot: the symbol of its letter, FFh none / fixed
const TEXT = 0x2750;        // the rhyme, upper-cased
const XS = 0x140e;          // slot x, words (26 a row)
const YS = 0x14de;          // slot y, bytes
const ABC = 0x13f0;         // the alphabet bar's letters, A..Z Ä Ö Ü

export const port = {
  async start(args) {
    const { params, getvar = null, assets, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, { song: 'rfjobmus', picture: 'putcode', banks: { bank: 'codes.gra' }, pointer: true });
    const { vga, debug, music, sounds, result, toggles } = g;
    const text = await fetch(`${assets}text/codes.dat.txt`).then((r) => (r.ok ? r.text() : Promise.reject(new Error('codes.dat'))));
    const { ds, u8, s8, u16, w16, s16 } = g.seg;
    const strlen = (a) => { let n = 0; while (ds[(a + n) & 0xffff]) n++; return n; };
    const strcpy = (a, b) => { ds.set(b, a); ds[a + b.length] = 0; };

    // 9913: [209D] 1 (pixels).
    const { pic: P, work: Wk, screen: S } = vga;
    vga.cels = g.banks.bank;               // C6DD "CODES.GRA" -> [2332]
    // C634 "PUTCODE": its palette, its picture; C7D8 the ramp (startGame).
    // srand(0040:006C) (0000:1BED): `rand` stands in.
    // C968 "CODES.DAT": the lines up to TEXTENDE; [27E6] points at line 1.
    const lines = [];
    for (const l of text.split('\n')) {
      if (l === 'TEXTENDE') break;
      lines.push(bytesOf(l.replace(/\r$/, '')));
    }
    // A line past the file is a pointer the reader never set: an empty one
    // here (see docs/berufe/codes.md).
    const line = (n) => lines[n] || new Uint8Array(0);

    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7
    const pen = () => sounds.fx(5, 0x14);   // D415(5, 14h)

    const xs = (si) => u16(XS + si * 2);
    const ys = (si) => u8(YS + si);

    // 9324: the symbol of a letter, 1Dh if it is none.
    const symbol = (ch) => {
      for (let si = 0; si < 0x1d; si++) if (u8(PERM + si) === (ch & 0xff)) return si;
      return 0x1d;
    };
    // The letter cel: the code - 24h, Ä Ö Ü as 5Bh..5Dh.
    const letterCel = (ch) => ({ 0x8e: 0x5b, 0x99: 0x5c, 0x9a: 0x5d }[ch] ?? ch) - 0x24;

    // 9347: the rhyme, the symbols, the slots.
    {
      w16(0x2622, (read('BERUF_3') * 2) & 0xffff);   // CBB7 "BERUF_3" * 2
      strcpy(TEXT, line(s16(0x2622)));        // 0000:2B4D
      strcpy(TEXT, strupr(ds.slice(TEXT, TEXT + strlen(TEXT))));   // 0000:12AB
      for (let i = 0; i < 0x1a; i++) ds[PERM + i] = 0x41 + i;
      ds[0x261e] = 0x8e;
      ds[0x261f] = 0x99;
      ds[0x2620] = 0x9a;
      for (let i = 0; i < 0x1f4; i++) {       // 500 swaps, rand() % 29 each
        const a = rand() % 0x1d;
        const si = rand() % 0x1d;
        const c = ds[PERM + si];
        ds[PERM + si] = ds[PERM + a];
        ds[PERM + a] = c;
      }
      const n = strlen(TEXT);
      if (n > 0x1a) {                         // a second row: its frame
        vga.cel(P, 0x3a, 0x1f, 0x42, true);
        vga.cel(P, 0x3b, 0x9a, 0x42, true);
      }
      if (n > 0x34) {                         // a third
        vga.cel(P, 0x3a, 0x22, 0x65, true);
        vga.cel(P, 0x3b, 0x9d, 0x65, true);
      }
      vga.copy(P, Wk, 0, 0x23, 0x140, 0x64, 0, 0);   // CE5C: rows 35..134 kept, empty
      for (let i = n; i < 0x96; i++) { ds[GUESS + i] = 0xff; ds[TRUE + i] = 0xff; }
      for (let i = 0; i < n; i++) {
        const al = symbol(u8(TEXT + i));
        ds[TRUE + i] = al;
        ds[GUESS + i] = 0xfe;
        if (al === 0x1d) { ds[GUESS + i] = 0xff; ds[TRUE + i] = 0xff; }
      }
    }
    // 9497: the symbols on the picture.
    for (let si = 0; strlen(TEXT) > si; si++) {
      const cx = s8(TRUE + si) & 0xffff;
      if (cx < 0x1d) vga.cel(P, cx, xs(si), ys(si), true);
    }
    // ([1BB8], the font's buffer, set to the picture: unused here.)
    // 98AC: the hint's letters filled in.
    {
      const hint = strupr(line(u16(0x2622) + 1).slice(0, 0x1d));   // bp-1E
      for (let si = strlen(TEXT) - 1; si >= 0; si--) {
        if (!hint.includes(u8(TEXT + si))) continue;   // 0000:2AE0 strchr
        // 984D
        const dx = toupper(u8(TEXT + si));
        ds[GUESS + si] = 0xff;
        ds[TRUE + si] = 0xff;
        vga.cel(P, letterCel(dx), xs(si), ys(si) + 0x0a, true);
      }
    }
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7

    // C7E7(0, 23h, 131h, 8Fh), 0000:0DCA(D9h, 6Eh).
    const input = g.input({ x0: 0, x1: 0x131, y0: 0x23, y1: 0x8f }, { x: 0xd9, y: 0x6e });

    debug.vars = {
      get 0x2604() { return [...ds.slice(PERM, PERM + 0x1d)]; },
      get 0x2624() { return [...ds.slice(GUESS, GUESS + strlen(TEXT))]; },
      get 0x26ba() { return [...ds.slice(TRUE, TRUE + strlen(TEXT))]; },
      get 0x2750() { return [...ds.slice(TEXT, TEXT + strlen(TEXT))]; },
      get 0x1546() { return u16(0x1546) + u16(0x1548) * 0x10000; },   // frames
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });

    // 94D4(letter, symbol): the letter into every slot of the symbol.
    const place = (letter, sym) => {
      const bp2 = symbol(letter);
      if (bp2 === 0x1d) return;
      for (let si = strlen(TEXT); si >= 0; si--) {
        if (s8(TRUE + si) !== sym) continue;
        ds[GUESS + si] = bp2;
        vga.cel(P, (letterCel(letter) & 0xffff), xs(si), ys(si) + 0x0a, true);   // BF8A
        vga.restore(xs(si), ys(si), 0x0a, 0x18, xs(si), ys(si));   // CFEB
      }
    };
    // 957E(symbol): every slot of the symbol emptied again.
    const clear = (sym) => {
      for (let si = strlen(TEXT); si >= 0; si--) {
        if (s8(TRUE + si) !== sym) continue;
        ds[GUESS + si] = 0xfe;
        vga.copy(Wk, P, xs(si), ys(si) - 0x19, 0x0a, 0x0c, xs(si), ys(si) + 0x0a);   // CE64
        vga.restore(xs(si), ys(si), 0x0a, 0x18, xs(si), ys(si));   // CFEB
      }
    };
    const pointer = (x, y) => {               // C769
      vga.pointer(S, 0, x, y);
    };
    // A slot under the pointer: its x up to the next slot's (so a row's
    // last, whose next is the next row's first, never), `h` rows from its y.
    const under = (si, di, y, h) => xs(si) <= di && s16(XS + si * 2 + 2) > di && ys(si) <= y && ys(si) + h > y;

    // 95FB: the loop, a retrace a turn.
    function* game() {
      let held = -1;                          // bp-4: the letter dragged
      let state = 0;                          // bp-5: 1 pressed, 2 a slot cleared
      input.step = 5;                         // [1EEA]
      let di = 0;                             // di, bp-2: not set before the
      let y = 0;                              // first turn (the screen is the picture then)
      for (;;) {
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;
        }
        const f = (u16(0x1546) + u16(0x1548) * 0x10000 + 1) >>> 0;   // [1546]:[1548] += 1
        w16(0x1546, f & 0xffff);
        w16(0x1548, f >>> 16);
        yield;
        vga.restore(di, y, 0x0e, 0x12, di, y);   // CFEB: under the old arrow
        vga.restore(di - 2, y - 3, 0x0a, 0x0b, di - 2, y - 3);   // under the old letter
        di = input.x;
        y = input.y;
        if (held >= 0) vga.cel(S, held + 0x1d, di - 2, y - 3, true);   // BF94
        pointer(di, y);
        const down = input.buttons & 1;
        if (!down && state === 2) state = 0;
        if (down && state === 0) {
          state = 1;                          // 96D8: a new press
          if (y > 0x82) {
            if (di >= 0x19 && di < 0x101) {   // the alphabet
              pen();
              held = Math.trunc((di - 0x17) / 8);
            }
            if (di > 0x121) break;            // the button
          }
          for (let si = strlen(TEXT) - 1; si >= 0; si--) {
            if (!under(si, di, y, 0x18) || u8(GUESS + si) === 0xfe || u8(TRUE + si) === 0xff) continue;
            pen();
            clear(s8(TRUE + si));
            pointer(di, y);
            state = 2;
            break;
          }
          continue;
        }
        if (down || state !== 1) continue;
        state = 0;                            // 9791: let go
        for (let si = strlen(TEXT) - 1; si >= 0; si--) {
          if (!under(si, di, y, 0x0c) || u8(GUESS + si) !== 0xfe || u8(TRUE + si) === 0xff) continue;
          pen();
          place(u8(ABC + held), s8(TRUE + si));   // held -1: DS:13EF, 0 -- nothing
          pointer(di, y);
          break;
        }
        held = -1;
      }
      // 9811: right if the first 32h slots are (0000:298F memcmp).
      let same = 1;
      for (let i = 0; i < 0x32; i++) if (ds[GUESS + i] !== ds[TRUE + i]) { same = 0; break; }
      const n = u16(0x1546) + s16(0x1548) * 0x10000;
      return { ...result, BBACK_2: same, BBACK_1: Math.trunc(n / 0x46) & 0xffff };   // 0000:194B
    }

    return g.run(game);
  },
};
