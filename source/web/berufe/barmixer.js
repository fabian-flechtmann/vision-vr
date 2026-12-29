// The Barmixer (`exec berufe 36`), BERUFE.EXE 02DD:BC6E and the one routine
// it runs, 02DD:B202..BC65, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Jaques's bar: a recipe card on the clipboard at the left (cel BERUF_3 of
// VORGLAS.GRA) shows a cocktail. Take a glass from the shelf (one of four),
// fill it under the three bottles (a click under a spout; two pours at
// most), turn it upside down with the right button while it is empty and
// dip it into the sugar for a rim, put it down on the counter; then take
// an olive, an orange slice, a straw or an umbrella (a straw or an
// umbrella, not both) to it. The bell on the clipboard ends it: BBACK_1
// the seconds, BBACK_2 1 if glass, rim, filling and garnish are the
// card's. Esc writes the same and BREAK 1.

import { startGame, cbb7 } from './lib-game.js';

const RECIPE = 0x1974;                        // 9 x 8 bytes: olive, rim, orange, straw, umbrella, filling, glass, 0
const SHELF = 0x19bc;                         // the four glasses on the shelf: x0, y0, x1, y1 (bytes)
const RIM = 0x19cc;                           // per glass (4 bytes): the rim's x, y, y upside down, cel
const GW = 0x19f8;                            // per glass: width (byte)
const GH = 0x19fd;                            // per glass: height (byte)
const SPOUT = 0x1a20;                         // the three bottles' x (words)
const PUT_X = 0x1a26;                         // per glass (signed bytes): x on the counter - 78h, ...
const POUR_X0 = 0x1a26;                       // ... and from where under a spout it pours,
const POUR_X1 = 0x1a2b;                       // to where,
const POUR_TO = 0x1a30;                       // and where the pointer is put then
const MIX = 0x1a36;                           // the bottles' tables (words): filling -> filling;
                                              // also (bytes, from 6) the cels carried in states 6..8

export const port = {
  async start(args) {
    const { params, getvar = null } = args;   // rand: srand is called, rand never (0000:1BED only)
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putmix', pointer: true,
      banks: { vorglas: 'vorglas.gra', barmixer: 'barmixer.gra', glas1: 'glas1.gra', glas2: 'glas2.gra', glas3: 'glas3.gra', glas4: 'glas4.gra' },
    });
    const { vga, debug, music, result, toggles } = g;
    const { u8, s8, u16, s16, w8, w16, inc32, u32 } = g.seg;
    // Changed from the original (README.md): level 8's card shows the
    // balloon glass (VORGLAS cel 8), but its record asks for glass 4, the
    // tumbler -- the only card of the nine its record disagrees with. The
    // record now asks for glass 3, as drawn.
    w8(RECIPE + (8 << 3) + 6, 3);

    const { pic: P, work: Wk, screen: S } = vga;
    const barCels = g.banks.barmixer;      // [2812]
    const glassCels = [1, 2, 3, 4].map((n) => g.banks[`glas${n}`]);    // GLAS1..4.GRA
    let glassBank = null;                     // [2814]

    // BC6E: CBB7 "BERUF_3" -> [2810]; srand(0040:006C); [209D] 1 (pixels).
    w16(0x2810, read('BERUF_3'));
    const L = u16(0x2810);                    // a bx index: 16 bits, unchecked
    // C634 "PUTMIX": its palette, its picture (startGame).

    // (No effects in this game.)
    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7

    // C6DD "VORGLAS.GRA" -> [2332]: the clipboard (cel 9), the card (cel
    // BERUF_3: 0..8 are cards, 9 the clipboard again, past 10 the EXE read
    // whatever its offsets point at -- nothing here), the bell (cel 0Ah),
    // all on the picture skipping 0 (BF8A); then C74C frees the bank.
    vga.cels = g.banks.vorglas;
    vga.cel(P, 9, 4, 0x22, true);
    {
      const sl = (L << 16) >> 16;             // jle / jne: signed
      const k = (sl > 2 ? 1 : 0) + (sl === 3 ? 1 : 0);
      vga.cel(P, L, 0x28 - (k << 2), 0x46, true);
    }
    vga.cel(P, 0xa, 0x32, 0x7d, true);
    // C6DD "BARMIXER.GRA" -> [2812]; the picture to the screen (0000:29B7).
    vga.move(S, 0, P, 0, 0xfa00);
    // C7E7(0, 21h, 136h, 8Ch), 0000:0DCA(A0h, 5Ah).
    const input = g.input({ x0: 0, x1: 0x136, y0: 0x21, y1: 0x8c }, { x: 0xa0, y: 0x5a });

    const pointer = (x, y) => vga.pointer(S, 0, x, y);   // C769
    const frames = () => inc32(0x19f4);            // [19F4]:[19F6] += 1

    debug.vars = {                            // by DS address
      0x2810: L,                              // the level
      get 0x19e2() { return s16(0x19e2); },   // 0 no glass, 1..4 the glass held, 5 it is down, 6..9 a garnish held
      get 0x19e4() { return u16(0x19e4); },   // the filling: the glass's cel, 0 empty
      get 0x19f0() { return u16(0x19f0); },   // upside down
      get 0x19f2() { return u16(0x19f2); },   // the sugar rim
      get 0x19e6() { return u16(0x19e6); },   // the olive
      get 0x19e8() { return u16(0x19e8); },   // the orange slice
      get 0x19ea() { return u16(0x19ea); },   // the straw
      get 0x19ec() { return u16(0x19ec); },   // the umbrella
      get 0x280e() { return u16(0x280e); },   // the glass put down
      get 0x19f4() { return u32(0x19f4); },   // frames
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });

    // B202: the game, one routine.
    function* game() {
      let si = 0x96;                          // the old pointer: si set,
      let di = 0;                             // di the caller's (the screen is the picture then)
      // C7D8: the ramp (set with the palette).
      for (;;) {                              // B20E
        input.latch();                        // D61D
        input.latchRight();                   // D647: space's right click, one turn
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;                              // to BBE3: the results all the same
        }
        frames();                             // B240
        if (!(input.buttons & 1)) w16(0x19e0, 0);   // [19E0]: the press seen
        let st = s16(0x19e2);
        if (st === 0 || st === 5) {
          // B268: the arrow.
          yield;
          vga.restore(si, di, 0x10, 0x10, si, di);   // CFEB
          si = input.x;
          di = input.y;
          pointer(si, di);
          // The bell: a new press ends the game.
          if ((input.buttons & 1) && !u16(0x19e0) && di >= 0x7d && si >= 0x32 && si <= 0x3e) break;
        } else if (st <= 4) {
          // B2CD: the glass held, its top left at the pointer. Both places,
          // the new (bp-6, bp-8) and the old (si, di), are put together
          // in the work buffer, at 0,0 and 8Ch,1Eh, then copied to the screen.
          vga.cels = glassBank;               // [2332] = [2814]
          const nx = input.x;                 // bp-6
          const ny = input.y;                 // bp-8
          const w = u8(GW + st);
          const h = u8(GH + st);
          const r = RIM + (st << 2);
          vga.copy(P, Wk, nx, ny, w, h, 0, 0);          // CE5C
          vga.copy(P, Wk, si, di, w, h, 0x8c, 0x1e);    // CE5C
          const glassAt = (x, y) => {
            if (!u16(0x19f0)) {
              vga.cel(Wk, u16(0x19e4), x, y, true);     // BF8F
              if (u16(0x19f2)) {
                vga.cels = barCels;
                vga.cel(Wk, u8(r + 3), u8(r) + x, u8(r + 1) + y, true);
              }
            } else {
              vga.celFlip(Wk, u16(0x19e4), x, y);       // C056: upside down
              if (u16(0x19f2)) {
                vga.cels = barCels;
                vga.celFlip(Wk, u8(r + 3), u8(r) + x, u8(r + 2) + y);
              }
            }
          };
          glassAt(0, 0);
          vga.cels = glassBank;
          // B3B3: where the old place overlaps the new one the glass goes
          // into the old one too. The last test has si for di (si + h >
          // the new y): kept.
          if (si - w < nx && si + w > nx && di - h < ny && si + h > ny) {
            glassAt((nx + 0x8c - si) & 0xffff, (ny + 0x1e - di) & 0xffff);
          }
          vga.cels = glassBank;
          yield;                              // B4DD
          let cw = w;
          if (si + cw > 0x140) cw = 0x140 - si;
          vga.copy(Wk, S, 0x8c, 0x1e, cw, h, si, di);   // CE69: the old place
          cw = w;
          if (nx + cw > 0x140) cw = 0x140 - nx;
          vga.copy(Wk, S, 0, 0, cw, h, nx, ny);         // CE69: the new one
          si = nx;
          di = ny;
          // B55E: the right button turns an empty glass over, once a press.
          if (!(input.buttons & 2)) w16(0x19ee, 0);
          if ((input.buttons & 2) && !u16(0x19ee) && !u16(0x19e4)) {
            w16(0x19ee, 1);
            w16(0x19f0, u16(0x19f0) ? 0 : 1);
          }
          if (u16(0x19f0)) {
            // B59B: upside down, a click on the sugar gives the rim (once);
            // nothing else is seen.
            if (!(input.buttons & 1)) continue;
            if (u16(0x19f2)) continue;
            if (si < 0x90 || si > 0xbc || di < 0x60 || di > 0x6a) continue;
            w16(0x19f2, 1);
            input.setPos(0xa4, 0x63);         // 0000:0DCA
            continue;
          }
        } else if (st >= 6 && st <= 8) {
          // B5F2: an olive, an orange slice, a straw at the pointer.
          yield;
          vga.restore(si, di, 0x10, 0x19, si, di);
          vga.cels = barCels;                 // [2332] = [2812]
          const cel = u8(MIX + st);           // 13h, 11h, 10h
          si = input.x;
          di = input.y;
          vga.cel(S, cel, si, di, true);      // BF94
        } else if (st === 9) {
          // B634: an umbrella (its colour by the level) on a stick.
          yield;
          vga.restore(si, di, 0x1c, 0x12, si, di);
          vga.restore(si + 4, di + 0x11, 0xa, 0xd, si + 4, di + 0x11);
          vga.cels = barCels;
          const cel = u8(0x1a63 + L);
          si = input.x;
          di = input.y;
          vga.cel(S, cel, si, di, true);
          vga.cel(S, 0x14, si + 4, di + 0xb, true);
        }

        // B6A1: a new press of the left button.
        if (!(input.buttons & 1)) continue;
        if (u16(0x19e0)) continue;
        w16(0x19e0, 1);
        st = s16(0x19e2);
        if (st === 0) {
          // A glass from the shelf: GLAS<n>.GRA -> [2814] (sprintf "GLAS%i.GRA").
          for (let i = 1; i < 5; i++) {
            const b = SHELF + ((i - 1) << 2);
            w16(0x280c, b);
            if (u8(b) <= si && u8(b + 2) >= si && u8(b + 1) <= di && u8(b + 3) >= di) {
              w16(0x19e2, i);
              glassBank = glassCels[i - 1];   // C6DD
              break;
            }
          }
          continue;
        }
        if (st <= 4) {
          const w = u8(GW + st);
          const h = u8(GH + st);
          if (si <= 0x95 && di <= 0x5b && !u16(0x19e4)) {
            // B74A: an empty glass back to the shelf.
            frames();
            yield;
            vga.restore(si, di, w, h, si, di);
            glassBank = null;                 // C74C
            w16(0x19e2, 0);
            continue;
          }
          if (u16(0x19e4) && si > 0x64 && si < 0x95 && di > 0x50) {
            // B7B2: a full glass down on the counter, into the picture.
            vga.restore(si, di, w, h, si, di);
            const bp2 = (s8(PUT_X + st) + 0x78) & 0xffff;
            const bp4 = (0x85 - h) & 0xffff;
            vga.cel(P, u16(0x19e4), bp2, bp4, true);    // BF8A
            if (u16(0x19f2)) {
              vga.cels = barCels;
              const r = RIM + (st << 2);
              vga.cel(P, u8(r + 3), u8(r) + bp2, u8(r + 1) + bp4, true);
              vga.cels = glassBank;
            }
            vga.restore(bp2, bp4, w, h, bp2, bp4);
            Object.assign(input.win, { x0: 0, y0: 0x21, x1: 0x132, y1: 0x8c });   // C7E7(0, 21h, 132h, 8Ch)
            w16(0x280e, st);
            w16(0x19e2, 5);
            continue;
          }
          // B876: under a spout -- every bottle is tried, none breaks the loop.
          for (let i = 0; i < 3; i++) {
            const x = s16(SPOUT + 2 * i);
            if (x + s8(POUR_X0 + st) <= si && x + s8(POUR_X1 + st) >= si && di >= 0x4c && di <= 0x53
              && s16(0x19e4) < 0xa) {
              input.setPos((x + s8(POUR_TO + st)) & 0xffff, 0x52);
              w16(0x19e4, u8(u16(MIX + 2 * i) + u16(0x19e4)));
            }
          }
          continue;
        }
        if (st === 5) {
          // B904: a garnish picked up; later tests win.
          if (si <= 0x13c && di <= 0x85 && ((si >= 0x121 && di >= 0x7f) || (si >= 0x12f && di >= 0x77))) w16(0x19e2, 7);
          if (si >= 0xc7 && si <= 0xe7 && di >= 0x76 && di <= 0x85) w16(0x19e2, 6);
          if (si >= 0xe9 && si <= 0x101 && di >= 0x50 && di <= 0x85) w16(0x19e2, 8);
          // si >= 66h where di is meant: always true here, kept.
          if (si > 0x101 && si <= 0x122 && si >= 0x66 && di <= 0x85) w16(0x19e2, 9);
          continue;
        }
        // B992: a garnish held. Back to its place (the olive's and the
        // orange's lower rows stay on the screen: no CFEB for them) ...
        if ((st === 7 && si <= 0x13c && di <= 0x85 && si >= 0x121 && di >= 0x6e)
          || (st === 6 && si >= 0xc7 && si <= 0xe7 && di >= 0x6c && di <= 0x85)) w16(0x19e2, 5);
        if (s16(0x19e2) === 8 && si >= 0xe9 && si <= 0x101 && di >= 0x46 && di <= 0x85) {
          w16(0x19e2, 5);
          vga.restore(si, di + 0x10, 0x10, 0xa, si, di + 0x10);
        }
        if (s16(0x19e2) === 9 && si > 0x101 && si <= 0x122 && si >= 0x66 && di <= 0x85) {
          w16(0x19e2, 5);
          vga.restore(si, di, 0x1c, 0x1c, si, di);
        }
        // BA3C: ... or onto the glass (jump table 02DD:BC66).
        if (!(si > 0x64 && si < 0x95 && di > 0x50)) continue;
        switch ((s16(0x19e2) - 6) & 0xffff) {
          case 0:
            if (!u16(0x19e6)) {
              w16(0x19e6, 1);
              w16(0x19e2, 5);
              vga.restore(si, di + 0x10, 0x10, 0xa, si, di + 0x10);
            }
            break;
          case 1:
            if (!u16(0x19e8)) {
              w16(0x19e8, 1);
              w16(0x19e2, 5);
              vga.restore(si, di + 0x10, 0x10, 0xa, si, di + 0x10);
            }
            break;
          case 2:
            if (!u16(0x19ea) && !u16(0x19ec)) {
              w16(0x19ea, 1);
              w16(0x19e2, 5);
              vga.restore(si, di + 0x10, 0x10, 0xa, si, di + 0x10);
            }
            break;
          case 3:
            if (!u16(0x19ea) && !u16(0x19ec)) {
              w16(0x19ec, 1);
              w16(0x19e2, 5);
              vga.restore(si, di, 0x1c, 0x1c, si, di);
            }
            break;
          default: break;
        }
        // BAD9: what the glass has, into the picture ([2332] is BARMIXER's
        // here), by the glass put down g = [280E].
        const g = u16(0x280e);
        if (u16(0x19ea)) {                    // the straw: two cels
          vga.cel(P, 0xf, u8(0x1a4e + g), u8(0x1a52 + g), true);
          vga.cel(P, u8(0x1a5e + g), u8(0x1a56 + g), u8(0x1a5a + g), true);
        }
        if (u16(0x19e6)) vga.cel(P, 0x13, u8(0x1a46 + g), u8(0x1a4a + g), true);   // the olive
        if (u16(0x19e8)) vga.cel(P, 0x12, u8(0x1a3e + g), u8(0x1a42 + g), true);   // the orange slice
        if (u16(0x19ec)) {                    // the umbrella: a stick, its top (also to the screen)
          vga.cel(P, u8(0x1a76 + g), u8(0x1a7b + g), u8(0x1a80 + g), true);
          vga.cel(P, u8(0x1a63 + L), u8(0x1a6c + g), u8(0x1a71 + g), true);
          vga.cel(S, u8(0x1a63 + L), u8(0x1a6c + g), u8(0x1a71 + g), true);
        }
        yield;
        vga.restore(0x64, 0x64, 0x28, 0x1e, 0x64, 0x64);
        pointer(si, di);
        frames();
      }
      // BBE3: BBACK_1 the seconds (0000:194B, the long division by 70),
      // BBACK_2 the card against the drink.
      const n = u32(0x19f4) | 0;
      const rec = (RECIPE + (L << 3)) & 0xffff;
      const ok = u8(rec) === u16(0x19e6) && u8(rec + 2) === u16(0x19e8) && u8(rec + 3) === u16(0x19ea)
        && u8(rec + 4) === u16(0x19ec) && u8(rec + 1) === u16(0x19f2) && u8(rec + 6) === u16(0x280e)
        && u8(rec + 5) === u16(0x19e4);
      return { ...result, BBACK_1: Math.trunc(n / 0x46), BBACK_2: ok ? 1 : 0 };
    }

    return g.run(game);
  },
};
