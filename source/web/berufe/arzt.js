// The Arzt (`exec berufe 20`), BERUFE.EXE 02DD:84E0 and the routines it
// runs, 02DD:7CC0..84DF (7CC0 the shuffle, 7CFA the waiting room, 7DC9 the
// loop), followed line for line; variables keep their DS addresses as
// names, the tables are read from the data segment.
//
// Mr. Med's appointment book: patients wait on the chairs at the left
// (ARZT.GRA cels 4..23, shuffled), the week's calendar is at the right --
// five days (Monday..Friday) of four times (9, 11, 14, 16 o'clock), the
// slots `a`..`t`; some are taken already (an X, cel 18h). A right click on
// a patient (on a chair or in a slot) shows what he says (a line of
// ARZT<BERUF_3>.DAT, in the font) while the button is held; a left click
// takes him up, a left click on a free slot books him there, anywhere
// else puts him back on his chair, and a click on a booked one takes him
// out again. The button at the lower right ends it.
//
// BBACK_1 the seconds taken; BBACK_2 the mistakes: patients not booked, or
// booked into a slot not in their list. That is a deliberate change from
// the original (README, *Changed from the original*): as shipped (8495) it
// counts only the patients not booked. Esc writes BREAK 1 and the same.

import { startGame, cbb7 } from './lib-game.js';
import { Font, loadText, atoi, cstr, text } from './lib-font.js';

// DS tables. The calendar's 20 slots (a..t, by day then time): x word
// 1074, y byte 109C. The chairs (20, four a row): x 10B0, y 10C4, and where
// each chair's empty background is kept in the picture's bottom rows (x
// word 10D8, y byte 1100). Then, by patient: his cel 1114 (4..23, shuffled
// by 7CC0), the slot letter he is booked in 1128 ('A' + slot, 0 none),
// by slot: who is in it 113C (patient + 1, FFh taken from the start, 0
// free), by patient again: off his chair 1150.
const SX = 0x1074;
const SY = 0x109c;
const CHX = 0x10b0;
const CHY = 0x10c4;
const BKX = 0x10d8;
const BKY = 0x1100;
const CEL = 0x1114;
const BOOKED = 0x1128;
const SLOT = 0x113c;
const AWAY = 0x1150;

export const port = {
  async start(args) {
    const { params, getvar = null, assets, done, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const g = await startGame(args, { song: 'rfjobmus', picture: 'putarzt', banks: { bank: 'arzt.gra' }, pointer: true });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16, s16, w16, w8, inc32, u32 } = g.seg;

    // 84E0: srand(0040:006C) (0000:1BED: `rand` stands in); [209D] 1.
    const { pic: P, work: Wk, screen: S } = vga;
    const font = await Font.load(vga, ds, assets);   // C8A4 "FONT.GRA" -> [2866]
    vga.cels = g.banks.bank;               // C6DD "ARZT.GRA" -> [2332]
    // C634 "PUTARZT": its palette, its picture (startGame).
    // CBB7 "BERUF_3" -> [25AA]; sprintf(bp-18h, "ARZT%i.DAT", it) (0000:2A5E).
    w16(0x25aa, read('BERUF_3'));
    const name = `ARZT${s16(0x25aa)}.DAT`;
    // C968: the file's lines, T[0] their count. No such file (a level past
    // 3, or below 0): C968's CD8D shows it and exits before ROCKVAR.DAT is
    // written -- nothing comes back.
    let T;
    try {
      T = await loadText(assets, name);
    } catch {
      debug.vars = {};                        // the file C968 could not open
      g.quit();
      done({});
      return () => {};
    }
    // [25AC] the table; [bp-4] = T + 8: an index into T from here on.
    const at = (i) => T[i];                   // a far pointer read from the heap: past the table, unknown

    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7
    const fx = () => sounds.fx(5, 0x14);   // D415(5, 14h): fx 20

    // 7CC0: 200 swaps of the patients' cels, rand() % 20 each.
    for (let di = 0; di < 0xc8; di++) {
      const si = rand() % 0x14;
      const dx = rand() % 0x14;
      const cl = ds[CEL + si];
      ds[CEL + si] = ds[CEL + dx];
      ds[CEL + dx] = cl;
    }
    // 8550: which of the file's sets: rand() % atoi(T[1]) (all four files
    // have one: 0). Each set is a count n, the taken slots and n pairs of
    // lines: skipped by (2n + 2) entries.
    let si = rand() % atoi(at(1));            // idiv: a count of 0 would be a divide error
    let p = 2;                                // [bp-4]
    for (; si !== 0; si--) p += atoi(at(p)) * 2 + 2;
    const base = p + 2;                       // [25AC]: the pairs, T[base + 2i] what patient i says, T[base + 2i + 1] his slots
    w16(0x25a8, atoi(at(p)));                 // the number of patients
    // 85BB: the slots taken from the start, from the last letter down
    // (di = c - 61h in 16 bits: unchecked).
    {
      const taken = at(p + 1) || new Uint8Array(0);
      for (let k = taken.length - 1; k >= 0; k--) {
        const di = (taken[k] + 0xff9f) & 0xffff;
        w8(SLOT + di, 0xff);
        vga.cel(P, 0x18, (u16(SX + 2 * di) + 4) & 0xffff, u8(SY + di) + 3, true);   // BF8A
      }
    }
    // C7E7(9, 20h, 12Ch, 8Fh), 0000:0DCA(A0h, 5Ah).
    const input = g.input({ x0: 9, x1: 0x12c, y0: 0x20, y1: 0x8f }, { x: 0xa0, y: 0x5a });

    // A face: the patient's cel and a random feature (cel rand() & 3) on it.
    const face = (cel, x, y) => {
      vga.cel(P, cel, x + 2, y, true);        // BF8A
      const c = rand() & 3;
      const fxx = x + rand() % 6 + 7;
      const fy = y + rand() % 3;
      vga.cel(P, c, fxx, fy, true);           // BF8A
    };

    // 7CFA: the waiting room. Each chair's empty background kept in the
    // picture's bottom rows (CE55, picture to picture), a black square, the
    // patient; the picture's first 150 rows to the screen (0000:29B7), the
    // rest of the screen black (10F9:002F).
    for (let i = 0; i < s16(0x25a8); i++) {
      const x = u8(CHX + i);
      const y = u8(CHY + i);
      vga.copy(P, P, x, y, 0x12, 0x12, u16(BKX + 2 * i), u8(BKY + i));
      vga.fill(P, x, y + 2, 0x10, 0x10, 0);
      face(u8(CEL + i), x, y);
    }
    vga.move(S, 0, P, 0, 0xbb80);
    vga.fill(S, 0, 0x96, 0x140, 0x32, 0);

    debug.vars = {
      0x25aa: s16(0x25aa),                    // the level
      0x25a8: s16(0x25a8),                    // patients
      get 0x1114() { return [...ds.slice(CEL, CEL + 20)]; },
      get 0x1128() { return [...ds.slice(BOOKED, BOOKED + 20)]; },
      get 0x113c() { return [...ds.slice(SLOT, SLOT + 20)]; },
      get 0x1150() { return [...ds.slice(AWAY, AWAY + 20)]; },
      get 0x1168() { return s16(0x1168); },   // the patient carried, -1 none
      get 0x116e() { return s16(0x116e); },   // booked (less taken out)
      get 0x1172() { return s16(0x1172); },   // a text shown
      get 0x1174() { return u32(0x1174); },   // frames
      get 0x6e() { return shown; },           // the lines last drawn on the strip at y 6Eh, as text
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });
    let shown = [];

    const frame = () => inc32(0x1174);             // [1174]:[1176] += 1
    const X = () => s16(0x1164);
    const Y = () => s16(0x1166);
    const arrowAt = (x, y) => {               // C769
      vga.pointer(S, 0, x, y);
    };
    // The pointer, or the patient carried (BEFF: opaque, on the screen).
    const pointer = () => {
      if (s16(0x116a) === -1) arrowAt(X(), Y());
      else vga.cel(S, u8(CEL + u16(0x1168)), X() - 8, Y() - 8, false);
    };

    // 8207: the patient carried back to his chair.
    function back() {
      fx();
      const i = u16(0x1168);
      w16(0x1168, -1);
      w8(AWAY + i, 0);
      const x = u8(CHX + i);
      const y = u8(CHY + i);
      vga.fill(P, x, y + 2, 0x10, 0x10, 0);
      face(u8(CEL + i), x, y);
      vga.restore(x, y, 0x12, 0x12, x, y);    // CFEB
    }

    // 7DC9: the loop.
    function* game() {
      // C7D8 (the ramp: set with the palette).
      for (;;) {
        // 7DD2
        frame();
        yield;
        if (s16(0x116a) === -1) vga.restore(X(), Y(), 0x12, 0x10, X(), Y());
        else vga.restore(X() - 8, Y() - 8, 0x12, 0x12, X() - 8, Y() - 8);
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          break;
        }
        w16(0x1164, input.x);
        w16(0x1166, input.y);
        w16(0x116a, s16(0x1168));
        pointer();
        const btn = input.buttons;            // [209C]
        if (!(btn & 3)) {
          // 7EA5: let go -- after a text, the strip back from the work buffer.
          if (s16(0x116c) === 2 && s16(0x1172) !== 0) {
            vga.copy(Wk, P, 0, 0, 0x140, 0x28, 0, 0x6e);   // CE64
            yield;
            frame();
            vga.restore(0, 0x6e, 0x140, 0x28, 0, 0x6e);    // CFEB
            pointer();
          }
          w16(0x116c, 0);
        }
        if (btn & 1) {
          if (s16(0x116c) !== 0) continue;
          // 7F37: the button at the lower right.
          if (X() >= 0x11e && Y() >= 0x86) { fx(); break; }
          w16(0x116c, 1);
          if (s16(0x1168) === -1) {
            // 7F61: a patient off his chair.
            let took = false;
            for (let i = 0; i < s16(0x25a8); i++) {
              const x = u8(CHX + i);
              const y = u8(CHY + i);
              if (x > X() || x + 0x14 <= X() || y > Y() || y + 0x13 <= Y() || u8(AWAY + i) !== 0) continue;
              fx();
              w8(AWAY + i, 1);
              w16(0x1168, i);
              vga.copy(P, P, u16(BKX + 2 * i), u8(BKY + i), 0x12, 0x12, x, y);   // CE55: the empty chair
              vga.restore(x, y, 0x12, 0x12, x, y);   // CFEB
              took = true;
              break;
            }
            if (took) continue;
          }
          // 8009: the calendar.
          let hit = false;
          for (let i = 0; i < 0x14; i++) {
            const sx = s16(SX + 2 * i);
            const sy = u8(SY + i);
            if (sx > X() || sx + 0x18 <= X() || sy > Y() || sy + 0x17 <= Y()) continue;
            hit = true;
            if (s16(0x1168) === -1) {
              // 8062: one taken out of his slot (any non-zero: an FFh one
              // taken from the start too, as patient FEh).
              if (u8(SLOT + i) > 0) {
                fx();
                w16(0x1168, u8(SLOT + i) - 1);
                w8(SLOT + i, 0);
                w8(BOOKED + u16(0x1168), 0);
                const x = (u16(SX + 2 * i) + 4) & 0xffff;
                const y = u8(SY + i) + 2;
                vga.fill(P, x, y, 0x12, 0x12, 0x40);
                yield;
                frame();
                vga.fill(S, x, y, 0x12, 0x12, 0x40);
                w16(0x116e, s16(0x116e) - 1);
                arrowAt(X(), Y());            // C769
              }
            } else if (u8(SLOT + i) === 0) {
              // 8107: booked.
              fx();
              w8(SLOT + i, u16(0x1168) + 1);
              w8(BOOKED + u16(0x1168), i + 0x41);
              const x = (u16(SX + 2 * i) + 4) & 0xffff;
              const y = u8(SY + i) + 4;
              vga.fill(P, x, y, 0x10, 0x10, 0);
              face(u8(CEL + u16(0x1168)), x, y - 2);
              yield;
              frame();
              vga.restore(x, y - 2, 0x12, 0x12, x, y - 2);   // CFEB
              w16(0x116e, s16(0x116e) + 1);
              // 81D4: the twentieth -- as shipped on to 8207 with him still carried: drawn back on his chair as well,
              // and free there, in the slot and on the chair at once. The workbench's (README, "Changed from the
              // original"; the user's): booked as any other.
              vga.cel(S, u8(CEL + u16(0x1168)), X() - 8, Y() - 8, false);   // BEFF
              w16(0x1168, -1);
            }
            break;
          }
          if (hit) continue;
          // 8207: nowhere -- the one carried back to his chair.
          if (s16(0x1168) === -1) continue;
          back();
          continue;
        }
        if (btn & 2) {
          // 82A1: what a patient says, while the right button is held.
          if (s16(0x116c) !== 0) continue;
          w16(0x116c, 2);
          let t = s16(0x1168);
          if (t === -1) {
            for (let i = 0; i < s16(0x25a8); i++) {
              const x = u8(CHX + i);
              const y = u8(CHY + i);
              if (x > X() || x + 0x13 <= X() || y > Y() || y + 0x13 <= Y() || u8(AWAY + i) !== 0) continue;
              t = i;
              break;
            }
            if (t === -1) {
              for (let i = 0; i < 0x14; i++) {
                const sx = s16(SX + 2 * i);
                const sy = u8(SY + i);
                if (sx > X() || sx + 0x18 <= X() || sy > Y() || sy + 0x17 <= Y() || u8(SLOT + i) === 0) continue;
                t = u8(SLOT + i) - 1;
                break;
              }
            }
          }
          if (t === -1) { w16(0x1172, 0); continue; }
          w16(0x1172, 1);
          vga.copy(P, Wk, 0, 0x6e, 0x140, 0x28, 0, 0);   // CE5C: the strip kept
          // memset(bp-56h, 0, 80), strcpy(it, T[base + 2t]); every '|' a NUL.
          // (A patient FEh -- a slot taken from the start -- reads a pointer
          // from past the table: unknown memory, here nothing.)
          const buf = new Uint8Array(0x100);
          const src = at((base + 2 * t) & 0xffff) || new Uint8Array(0);
          buf.set(cstr(src).subarray(0, 0xff));
          for (let j = cstr(buf).length; j >= 0; j--) if (buf[j] === 0x7c) buf[j] = 0;
          shown = [];
          let y = 0x6e;
          let q = 0;
          while (buf[q]) {
            font.string(P, buf, 3, y, q);     // [1BB8] 147F: C85E(str, y, 3)
            font.string(S, buf, 3, y, q);     // [1BB8] A000
            shown.push(text(cstr(buf, q)));
            pointer();
            q += cstr(buf, q).length + 1;     // 0000:17CC: past the NUL
            y += 0xa;
          }
        }
      }
      // 8475: CC44 "BBACK_1" (frames / 70, 0000:194B); then 8495: for each
      // patient, strchr(T[base + 2i + 1], [1128 + i]) (0000:2AE0) counted
      // when found. As shipped that counts only the unbooked: a booking is
      // 'A' + slot (8121), the lists are 'a'.., and strchr finds a 0 at the
      // string's end -- so a wrong booking was no mistake. Changed (README):
      // a mistake is a patient not booked, or booked into a slot whose
      // letter ('a' + slot) is not in his list.
      const n = u32(0x1174);
      const back1 = Math.trunc(n / 0x46) & 0xffff;
      for (let i = 0; i < s16(0x25a8); i++) {
        const list = at(base + 2 * i + 1);
        if (!list) continue;
        const c = u8(BOOKED + i);
        const slot = c - 0x41 + 0x61;               // the slot, as the list writes it
        if (c === 0 || !cstr(list).includes(slot)) w16(0x1170, s16(0x1170) + 1);
      }
      return { ...result, BBACK_1: (back1 << 16) >> 16, BBACK_2: s16(0x1170) };
    }

    return g.run(game);
  },
};
