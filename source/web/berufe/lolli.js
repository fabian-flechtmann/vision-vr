// The Lolli machine (`exec berufe 5`), BERUFE.EXE 02DD:49BD and the routines
// it runs, 02DD:39EC..4A91, followed line for line. The variables keep their
// addresses in DS (1198) as names; the level tables are read from DS.
//
// One lollipop cooker (BERUF_3 / 3 = 1, or 3 and more), two (2), or one
// without its thermometer (0). Each cooker gets its mass down the pipe,
// lifts it into the red heater and cooks it: the cook counter rises while
// the temperature is above 130 and falls at or below it; past the level's
// count the lamp blinks orange -- done. Pressing the green button then takes
// it out: a good lolli (BBACK_1 + 1). Left alone, the lamp turns red
// (overdone; taking it out now counts BBACK_2 + 1) and at last it burns
// (BBACK_2 + 2, taken out by itself). Over 170 for too long it is overdone
// at once. The temperature drifts by itself; the blue and red buttons take
// it down or up 10 while held. The game runs BERUF_2 * 23 turns (about
// BERUF_2 seconds) and writes BBACK_1, BBACK_2; Esc writes BREAK 1 and the
// seconds left in BBACK_3 as well. ALGEN counts the games: the tenth
// sends a little fellow along the pipe.

import { borlandRand } from './vga.js';
import { startGame } from './lib-game.js';

const s16 = (x) => (x << 16) >> 16;

// Dextra's five rounds, BERUF_3 5..9 (06030501: her counter + 5), as the workbench changes them (README, "Changed
// from the original"; measured with a perfect player, docs/berufe/lolli.md): as shipped level 5 could not pay the
// top rate even played perfectly, 6 was far too easy, 7 and 8 needed near-perfect play on two cookers, and 9 read
// past the tables -- every lolli overdone the turn it was done. Now two rounds on one cooker -- the old level 5,
// then the same cooking faster -- and the old levels 6..8 on two, their temperature drifting less often (+10
// turns); the times Dextra's script (exportgame.py ADDED_AFTER): 35, 30, 35, 30, 30 s -- 2 lollies a round on one
// cooker, 4 on two, all of them her top pay (CHANGED_CONDITIONS). At 130 and below a
// lolli's cooking stops rather than going back (461D, 46EE: 1 a turn on the right, 2 on the left). Group 1: the
// right machine with its thermometer; 2: both.
export const STORY = {   // (exported for tools/lollisim.js, which may try other values)
  5: { group: 1, cook: 140, done: 110, hot: 46, hold: 7, drift: 10 },
  6: { group: 1, cook: 120, done: 110, hot: 46, hold: 7, drift: 10 },
  7: { group: 2, cook: 160, done: 140, hot: 50, hold: 10, drift: 40 },
  8: { group: 2, cook: 140, done: 130, hot: 40, hold: 8, drift: 30 },
  9: { group: 2, cook: 120, done: 120, hot: 30, hold: 7, drift: 20 },
};
const TABLE = { 0x9ea: 'cook', 0x9f3: 'done', 0x9fc: 'hot', 0xa05: 'hold', 0x9c4: 'drift' };   // (DS:09EA.. by level)

export const port = {
  async start(args) {
    const { params, getvar = null } = args;
    // 49C7: BEE4 (below), C634 "PUTLOLLI" (the palette, the picture), C7D8
    // the ramp (452D); D24D "SONGS\RFINDUST.CMF".
    const g = await startGame(args, { song: 'rfindust', pit: 200, picture: 'putlolli', banks: { bank: 'lolli.gra' }, pointer: true });   // PIT 0 C8C8h: 49E7
    const { vga, debug, music, sounds, result, toggles } = g;
    const { u8 } = g.seg;
    const w16 = (a) => g.seg.s16(a);          // a word, signed
    const read = (name) => {                  // CBB7: -1 when it is not there
      if (name in params) return s16(Number(params[name]) || 0);
      return s16(getvar ? Number(getvar(name)) || 0 : 0);
    };

    const { pic: P, work: Wk, screen: S } = vga;
    vga.cels = g.banks.bank;                  // C6DD "LOLLI.GRA" -> [2332]

    // The game's variables by DS address: 09A8..09DE initialised (ds.bin),
    // 23CE.. in the BSS.
    const v = {};
    for (let a = 0x9a8; a <= 0x9de; a += 2) v[a] = w16(a);
    for (let a = 0x23ce; a <= 0x23e0; a += 2) v[a] = 0;
    debug.vars = v;
    // 49BD: srand([23D4]) (0000:1BED) before it has set it -- still 0:
    // the same draws every game.
    const rand = borlandRand(v[0x23d4]);

    // Library calls by name (pascal order: sx, sy, w, h, dx, dy; cel, x, y).
    const pw = (...a) => vga.copy(P, Wk, ...a);          // CE5C
    const wp = (...a) => vga.copy(Wk, P, ...a);          // CE64
    const ws = (...a) => vga.copy(Wk, S, ...a);          // CE69
    const ww = (...a) => vga.copy(Wk, Wk, ...a);         // CE4E
    const pp = (...a) => vga.copy(P, P, ...a);           // CE55
    const BEF5 = (n, x, y) => vga.cel(Wk, n, x, y, false);
    const BEFA = (n, x, y) => vga.cel(P, n, x, y, false);
    const BEFF = (n, x, y) => vga.cel(S, n, x, y, false);
    const BF8F = (n, x, y) => vga.cel(Wk, n, x, y, true);
    const BF8A = (n, x, y) => vga.cel(P, n, x, y, true);
    const BF94 = (n, x, y) => vga.cel(S, n, x, y, true);
    const BFEE = (n, x, y) => vga.celMirror(Wk, n, x, y);
    const C769 = (x, y) => vga.pointer(S, 0, x, y);   // the arrow
    const C7B3 = (x, y) => vga.pointer(S, 1, x, y);   // the hand

    vga.clearWork();                          // 49C7: BEE4

    // 39EC: the level and the machines on the picture, then the screen.
    v[0x23e0] = read('BERUF_3');
    const L = v[0x23e0];
    const S5 = STORY[L];                      // (Dextra's five rounds, the workbench's: STORY)
    v[0x23de] = S5 ? S5.group : Math.trunc(v[0x23e0] / 3);
    // The level tables, read past their end as on the PC: a level of 10
    // and more reads 09C4's from [09CE].. -- the live variables. The story's
    // five levels the workbench's own (STORY).
    const T = (table) => {
      if (S5 && TABLE[table]) return S5[TABLE[table]];
      const a = (table + L) & 0xffff;
      const w = a & ~1;
      if (w >= 0x9a8 && w <= 0x9de) return (v[w] >> (a & 1 ? 8 : 0)) & 0xff;
      return u8(a);
    };
    BF8A(0x19, 0xc8, 0x2c);                   // the right machine
    BF8A(5, 0xd2, 0x62);                      // its thermometer, "5" (150)
    if (v[0x23de] === 2) {
      BF8A(0x19, 0x3c, 0x2c);                 // and the left one
      BF8A(5, 0x46, 0x62);
    }
    if (v[0x23de] === 0) BF8A(0x1b, 0xca, 0x55);   // no thermometer, no buttons
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7

    // 49F1: the belt's row 79h twice into row B4h, 7 pixels on: what the
    // belt's two rows scroll from.
    pp(0, 0x79, 7, 1, 0, 0xb4);
    pp(0, 0x79, 0x140, 1, 7, 0xb4);

    // 4A12: ALGEN + 1 (CCB2); the tenth game has the visitor in the pipe.
    const algen = s16(read('ALGEN') + 1);
    result.ALGEN = algen;
    v[0x23d2] = algen === 10 ? 10 : 0;

    // C7E7 (0, 2D, 12C, 62), 0000:0DCA (A0, 5A).
    const input = g.input({ x0: 0, x1: 0x12c, y0: 0x2d, y1: 0x62 }, { x: 0xa0, y: 0x5a });
    // 4A48: the time, BERUF_2 * 23 turns.
    v[0x23d4] = s16(read('BERUF_2') * 0x17);
    // D24D "SONGS\RFINDUST.CMF", D2F7 starts it; D415(9, 5) and channel 9's
    // volume to 65h (4A57..4A6E): the rhythm voice, the top cymbal, held.
    music.play(g.tune);
    sounds.fx(9, 5, null, 0x65);

    // 3A54: the temperatures drift, every [9CE] turns.
    const drift = () => {
      if (v[0x23de] === 0) return;
      v[0x9ce] = s16(v[0x9ce] - 1);
      if (v[0x9ce] !== 0) return;
      v[0x9ce] = T(0x9c4);
      if (v[0x9ac] === 0) {
        const r = (rand() % 8) - 1;           // table 3AFA
        if (r >= 0 && r <= 2) { if (v[0x9a8] < 0xbe) v[0x9a8] += 10; } else if (r >= 3 && r <= 5) { if (v[0x9a8] > 0x64) v[0x9a8] -= 10; }
      }
      if (v[0x9ae] === 0) {
        const r = (rand() % 8) - 1;           // table 3AEE
        if (r >= 0 && r <= 2) { if (v[0x9aa] < 0xbe) v[0x9aa] += 10; } else if (r >= 3 && r <= 5) { if (v[0x9aa] > 0x64) v[0x9aa] -= 10; }
      }
    };

    // 3B06: the thermometers' tens, sprintf("%i%i", [9A8], [9AA]).
    const thermometers = () => {
      if (v[0x23de] === 0) return;
      const t = `${v[0x9a8]}${v[0x9aa]}`;
      const a = (t.charCodeAt(1) || 0) - 0x30;
      BF8A(a, 0xd2, 0x62);
      BF94(a, 0xd2, 0x62);
      if (v[0x23de] === 2) {
        const b = (t.charCodeAt(4) || 0) - 0x30;
        BF8A(b, 0x46, 0x62);
        BF94(b, 0x46, 0x62);
      }
    };

    // 3B6B(keep): the button under the pointer into [9BA] while the left
    // button is down; the pointer restored where it was (unless `keep`),
    // and drawn: the hand over a button, else the arrow.
    const pointer = (keep) => {
      const di = v[0x23d8];
      const si = v[0x23d6] + 1;
      let hit = 0;
      if (di >= 0xe5 && di <= 0xf2 && si >= 0x4d && si <= 0x56) hit = 1;   // right: take out
      if (v[0x23de] !== 0) {
        if (di >= 0xca && di <= 0xd4 && si >= 0x55 && si <= 0x5e) hit = 2; // right: cooler
        if (di >= 0xd7 && di <= 0xe1 && si >= 0x55 && si <= 0x5e) hit = 3; // right: hotter
      }
      if (v[0x23de] === 2) {
        if (di >= 0x5a && di <= 0x65 && si >= 0x4d && si <= 0x56) hit = 4; // left: take out
        if (di >= 0x3e && di <= 0x48 && si >= 0x55 && si <= 0x5e) hit = 5; // left: cooler
        if (di >= 0x4b && di <= 0x55 && si >= 0x55 && si <= 0x5e) hit = 6; // left: hotter
      }
      v[0x9ba] = input.buttons & 1 ? hit : 0;
      if (!keep) {
        if (v[0x23ce] === 0) vga.restore(v[0x23dc], v[0x23da], 0x12, 0x12, v[0x23dc], v[0x23da]);
        else vga.restore(v[0x23dc] - 8, v[0x23da] - 4, 0x12, 0x12, v[0x23dc] - 8, v[0x23da] - 4);
      }
      v[0x23ce] = hit;
      if (hit) C7B3(di - 8, si - 4);
      else C769(di, si);
    };

    // 3CA6: the tenth game's visitor along the top pipe, a step a turn.
    const visitor = () => {
      if (v[0x23d2] < 10) return;
      v[0x23d2] += 1;
      const si = v[0x23d2];
      const cel = () => u8(0x9d0 + (si & 7));
      let di;
      if (si > 0x0a && si <= 0x49) {
        di = 0x14e - 2 * si;
        pw(di, 0x25, 0x0c, 9, 0, 0x46);
        BF8F(cel(), 0, 0x46);
        ws(0, 0x46, 0x0c, 9, di, 0x25);
      }
      if (si >= 0x4a && si < 0x4d) {
        di = 0x14e - 2 * si;
        pw(di, 0x25, 0x18, 9, 0, 0x46);
        BF8F(cel(), 0, 0x46);
        ws(0, 0x46, 0x18, 9, di, 0x25);
      }
      if (si === 0x4b) v[0x9b4] = 1;          // the right machine starts over
      if (si > 0x4c && si < 0x8c) {
        di = si + 0x68;
        pw(di, 0x25, 0x0c, 9, 0, 0x46);
        BFEE(cel(), 2, 0x46);
        ws(0, 0x46, 0x0c, 9, di, 0x25);
      }
      if (si >= 0x8c && si <= 0x97) {
        di = 0xf3;
        pw(di, 0x25, 0x0c, 9, 0, 0x46);
        BF8F(cel(), 2, 0x46);
        ws(0, 0x46, 0x0c, 9, di, 0x25);
      }
      if (si > 0x98 && si <= 0xa4) {
        di = s16(si * 3 + 0xff2a);
        pw(di, 0x25, 0x0c, 0x0d, 0, 0x46);
        BFEE(cel(), 3, 0x46);
        ws(0, 0x46, 0x0c, 0x0d, di, 0x25);
      }
      if (si > 0xa4 && si <= 0xc4) {
        di = si + 0x73;
        pw(di, 0x25, 0x0c, 9, 0, 0x46);
        BFEE(cel(), 2, 0x46);
        ws(0, 0x46, 0x0c, 9, di, 0x25);
      }
      if (si === 0xc5) {
        vga.restore(0x137, 0x25, 0x0c, 9, 0x137, 0x25);
        v[0x23d2] = 0;
      }
    };

    // 3E6A: the machines' animations, a step a turn: [9B4] the right one,
    // [9B6] the left. From 1: the lolli of the last round rides off to the
    // right (not the first time, [9B8]), the mass runs along the pipe and
    // drops, the stand rises into the heater, which glows: cooking. From
    // -100: the stand goes down into the cooling bath, then from 1 again.
    const animate = () => {
      if (v[0x9b4] !== 0) {
        v[0x9b4] += 1;
        const si = v[0x9b4];
        let di = u8(0x9d7 - v[0x9ac]);        // the lolli: 0Eh good, 1Ch overdone, 1Eh burnt
        if (si > 0 && si < 0x0c && v[0x9b8] === 0) {
          pw(si + 0x101, 0x75, 0x0f, 4, 0, 0);
          BF8F(di + 1, 1, 0);
          ws(0, 0, 0x0f, 4, si + 0x101, 0x75);
        }
        if (si >= 0x0c && si < 0x48 && v[0x9b8] === 0) {
          pw(si + 0xf7, 0x75, 0x1e, 4, 0, 0);
          BF8F(di, 1, 0);
          ws(0, 0, si < 0x2a ? 0x1e : 0x48 - si, 4, si + 0xf7, 0x75);
        }
        if (si > 0 && si < 0x59) {
          di = si * 3;
          pw(di - 0x12, 0x27, 0x13, 5, 0, 0);
          BEF5(0x10, 3, 0);
          if (di <= 0x12) ws(0x12 - di, 0, di, 5, 0, 0x27);
          else ws(0, 0, 0x13, 5, di - 0x12, 0x27);
        }
        if (si === 0x59) {
          pw(0xf9, 0x27, 0x15, 0x0a, 0, 0);
          BF8F(0x12, 4, 0);
          ws(0, 0, 0x14, 0x0a, 0xf9, 0x27);
        }
        if (si === 0x5a) {
          pw(0xf9, 0x27, 0x19, 0x14, 0, 0);
          BF8F(0x13, 0x0b, 1);
          ws(0, 0, 0x19, 0x14, 0xf9, 0x27);
        }
        if (si === 0x5b) {
          pw(0x104, 0x27, 0x0a, 0x14, 0, 0);
          BF8F(0x11, 3, 5);
          ws(0, 0, 0x0a, 0x13, 0x104, 0x27);
          pw(0x104, 0x27, 0x0a, 0x3c, 0x64, 0);   // the picture there kept
        }
        if (si >= 0x5c && si < 0x67) {
          di = si * 3;
          wp(0x64, 0, 0x0a, 0x3c, 0x104, 0x27);
          pw(0x107, di - 0xe8, 5, 0x14, 0, 0x0a);
          BF8F(0x11, 0, 0x0d);
          if (di < 0x129) pw(0x107, 0x3a, 5, 6, 0, 0x12c - di);
          ws(0, 0x0a, 5, 0x14, 0x107, di - 0xe8);
          pointer(1);
          wp(0, 0x0a, 5, 0x14, 0x107, di - 0xe8);
        }
        if (si === 0x67) BEF5(0x18, 0x64, 0);
        if (si >= 0x67 && si < 0x8a) {
          ws(0x64, 0, 0x0e, si - 0x66, 0x104, 0xcd - si);
          pointer(1);
          wp(0x64, 0, 0x0e, si - 0x66, 0x104, 0xcd - si);
        }
        if (si === 0x8a) {
          BEFF(0x17, 0xfe, 0x40);
          BEFA(0x17, 0xfe, 0x40);
          v[0x9b4] = 0;
          v[0x9ac] = 0;
          v[0x9c0] = 0;
          v[0x9b8] = 0;
        }
        // Never: it is -100 only before the step that makes it -99.
        if (si === -0x64) BEF5(0x18, 0x64, 0);
        if (si >= -0x64 && si < -0x40) {
          BEF5(0x16, 0, 0);
          ww(0x64, 0, 0x0e, -0x3f - si, 6, si + 0x68);
          ws(0, 0, 0x18, 0x27, 0xfe, 0x40);
          pointer(1);
          wp(0, 0, 0x18, 0x27, 0xfe, 0x40);
        }
        if (si === -0x40) v[0x9b4] = 1;
      }
      if (v[0x9b6] !== 0) {                   // 4166: the left one
        v[0x9b6] += 1;
        const si = v[0x9b6];
        if (si === 2) v[0x23d0] = v[0x9ae];
        let di = u8(0x9d7 - v[0x23d0]);
        if (si > 0 && si < 0x0c && v[0x9b8] === 0) {
          pw(si + 0x75, 0x75, 0x0f, 4, 0, 0);
          BF8F(di + 1, 1, 0);
          ws(0, 0, 0x0f, 4, si + 0x75, 0x75);
        }
        if (si >= 0x0c && si < 0xd4 && v[0x9b8] === 0) {
          pw(si + 0x6b, 0x75, 0x1e, 4, 0, 0);
          BF8F(di, 1, 0);
          ws(0, 0, si < 0xb6 ? 0x1e : 0xd4 - si, 4, si + 0x6b, 0x75);
        }
        if (si > 0x0a && si < 0x34) {
          di = si * 3;
          pw(di - 0x30, 0x27, 0x13, 5, 0, 0);
          BEF5(0x10, 3, 0);
          if (di <= 0x30) ws(0x30 - di, 0, di - 0x1e, 5, 0, 0x27);
          else ws(0, 0, 0x13, 5, di - 0x30, 0x27);
        }
        if (si === 0x34) {
          pw(0x6c, 0x27, 0x15, 0x0a, 0, 0);
          BF8F(0x12, 4, 0);
          ws(0, 0, 0x14, 0x0a, 0x6c, 0x27);
        }
        if (si === 0x35) {
          pw(0x6d, 0x27, 0x19, 0x14, 0, 0);
          BF8F(0x13, 0x0b, 1);
          ws(0, 0, 0x19, 0x14, 0x6d, 0x27);
        }
        if (si === 0x36) {
          pw(0x78, 0x27, 0x0a, 0x14, 0, 0);
          BF8F(0x11, 3, 5);
          ws(0, 0, 0x0a, 0x13, 0x78, 0x27);
          pw(0x78, 0x27, 0x0a, 0x3c, 0x82, 0);
        }
        if (si >= 0x37 && si < 0x42) {
          di = si * 3;
          wp(0x82, 0, 0x0a, 0x3c, 0x78, 0x27);
          pw(0x7b, di - 0x79, 5, 0x14, 0, 0x0a);
          BF8F(0x11, 0, 0x0d);
          if (di < 0xba) pw(0x7b, 0x3a, 5, 6, 0, 0xbd - di);
          ws(0, 0x0a, 5, 0x14, 0x7b, di - 0x79);
          pointer(1);
          wp(0, 0x0a, 5, 0x14, 0x7b, di - 0x79);
        }
        if (si === 0x42) BEF5(0x18, 0x82, 0);
        if (si >= 0x42 && si < 0x65) {
          ws(0x82, 0, 0x0e, si - 0x41, 0x78, 0xa8 - si);
          pointer(1);
          wp(0x82, 0, 0x0e, si - 0x41, 0x78, 0xa8 - si);
        }
        if (si === 0x65) {
          BEFF(0x17, 0x72, 0x40);
          BEFA(0x17, 0x72, 0x40);
          v[0x9ae] = 0;
          v[0x9c2] = 0;
          if (v[0x9b8] !== 0) v[0x9b6] = 0;
        }
        if (si === 0xd4) v[0x9b6] = 0;        // the lolli has left the screen
        if (si === -0x64) BEF5(0x18, 0x82, 0);    // never, as on the right
        if (si >= -0x64 && si < -0x40) {
          BEF5(0x16, 0, 0);
          ww(0x82, 0, 0x0e, -0x3f - si, 6, si + 0x68);
          ws(0, 0, 0x18, 0x27, 0x72, 0x40);
          pointer(1);
          wp(0, 0, 0x18, 0x27, 0x72, 0x40);
        }
        if (si === -0x40) v[0x9b6] = 1;
      }
    };

    // 447C: the lamps: orange when done, red when overdone, blinking (40
    // turns, dark from the 21st).
    const lamps = () => {
      let si = v[0x9ac];
      if (si > 0) {
        if (si === 1) si = 0x14; else if (si === 2) si = 0x1a;
        v[0x9b0] += 1;
        if (v[0x9b0] === 0x28) v[0x9b0] = 0;
        if (v[0x9b0] === 0x15) si = 0x15;
        if (v[0x9b0] === 1 || v[0x9b0] === 0x15) {
          BF8A(si, 0xe7, 0x63);
          BF94(si, 0xe7, 0x63);
        }
      }
      si = v[0x9ae];
      if (si > 0) {
        if (si === 1) si = 0x14; else if (si === 2) si = 0x1a;
        v[0x9b2] += 1;
        if (v[0x9b2] === 0x28) v[0x9b2] = 0;
        if (v[0x9b2] === 0x15) si = 0x15;
        if (v[0x9b2] === 1 || v[0x9b2] === 0x15) {
          BF8A(si, 0x5b, 0x63);
          BF94(si, 0x5b, 0x63);
        }
      }
    };

    // 452D: the loop, a phase a retrace: 1 (the machines' state, the
    // buttons, the pointer), 3 (the belt), 2 (the animations), and again.
    let phase = 2;                            // bp-2
    let beltA = 0;                            // bp-4
    let beltB = 0;                            // bp-6
    let roller = 0;                           // bp-8
    let keyWas = 0;                           // bp-0A: the last key (and the loop's counter)
    let holdR = 0;                            // si: turns the right one's button is held
    let holdL = 0;                            // di: the left one's
    input.step = 4;                           // [1EEA]
    if (v[0x23de] === 2) v[0x9b6] = 1;

    const phase1 = () => {
      v[0x23dc] = v[0x23d8];
      v[0x23da] = v[0x23d6];
      v[0x23d8] = input.x;                    // [2098]
      v[0x23d6] = input.y;                    // [209A]
      input.latch();                          // D61D
      const k = input.key();
      if (k !== null) {
        keyWas = k;
        if (input.handle(k, toggles)) {       // D506: Esc
          result.BREAK = 1;                   // CC44("BREAK", 1)
          result.BBACK_3 = Math.trunc(v[0x23d4] / 0x17);
          return true;
        }
      }
      // 45EB: the last key (bp-0A, kept from a turn before too) M, or E with
      // the effects on ([298C]): D415(9, 5) again -- the rhythm voice, at
      // full volume this time (no 65h after it).
      { const kk = keyWas & 0xdf; if (kk === 0x4d || (kk === 0x45 && g.fxOn)) sounds.fx(9, 5); }
      v[0x23d4] = s16(v[0x23d4] - 1);
      drift();
      if (v[0x9ac] === 0) {                   // 461D: the right one cooking
        if (v[0x9a8] > 0x82) v[0x9c0] += 1;
        if (v[0x9a8] > 0xaa) {
          v[0x9dc] += 1;
          if (T(0x9fc) === v[0x9dc]) { v[0x9ac] = 2; v[0x9a8] = 0x96; return false; }
        } else v[0x9dc] = 0;
        if (v[0x9a8] <= 0x82 && !S5) v[0x9c0] -= 1;   // (the story's rounds: held, not undone -- STORY)
        if (T(0x9ea) < v[0x9c0]) { v[0x9ac] += 1; v[0x9c0] = 0; v[0x9a8] = 0x96; }
        if (v[0x9ba] === 2) {                 // cooler
          if (holdR > 0) holdR = 0;
          else {
            holdR -= 1;
            if (-T(0xa05) > holdR && v[0x9a8] > 0x64) { v[0x9a8] -= 10; holdR = 0; }
          }
        } else if (v[0x9ba] === 3) {          // hotter
          if (holdR < 0) holdR = 0;
          else {
            holdR += 1;
            if (T(0xa05) < holdR && v[0x9a8] < 0xbe) { v[0x9a8] += 10; holdR = 0; }
          }
        }
      }
      if (v[0x9ae] === 0) {                   // 46EE: the left one
        if (v[0x9aa] > 0x82) v[0x9c2] += 1;
        if (v[0x9aa] > 0xaa) {
          v[0x9de] += 1;
          if (T(0x9fc) === v[0x9de]) { v[0x9ae] = 2; v[0x9aa] = 0x96; return false; }
        } else v[0x9de] = 0;
        if (v[0x9aa] <= 0x82 && !S5) v[0x9c2] -= 2;   // two here, one on the right (the story's rounds: STORY)
        if (T(0x9ea) < v[0x9c2]) { v[0x9ae] += 1; v[0x9c2] = 0; v[0x9aa] = 0x96; }
        if (v[0x9ba] === 5) {
          if (holdL > 0) holdL = 0;
          else {
            holdL -= 1;
            if (-T(0xa05) > holdL && v[0x9aa] > 0x64) { v[0x9aa] -= 10; holdL = 0; }
          }
        } else if (v[0x9ba] === 6) {
          if (holdL < 0) holdL = 0;
          else {
            holdL += 1;
            if (T(0xa05) < holdL && v[0x9aa] < 0xbe) { v[0x9aa] += 10; holdL = 0; }
          }
        }
      }
      // 47C0: done, then overdone after the level's turns.
      if (v[0x9ac] === 1) {
        v[0x9c0] += 1;
        if (T(0x9f3) < v[0x9c0]) { v[0x9ac] = 2; v[0x9c0] = 0; }
      }
      if (v[0x9ae] === 1) {
        v[0x9c2] += 1;
        if (T(0x9f3) < v[0x9c2]) { v[0x9ae] = 2; v[0x9c0] = 0; }   // [9C0], the right one's (sic)
      }
      // 4812: overdone 200 turns, burnt: out by itself, two bad.
      if (v[0x9ac] === 2) {
        v[0x9c0] += 1;
        if (v[0x9c0] > 0xc8) { v[0x9ac] = -3; v[0x9c0] = 0; v[0x9b4] = -0x64; v[0x9be] += 2; }
      }
      if (v[0x9ae] === 2) {
        v[0x9c2] += 1;
        if (v[0x9c2] > 0xc8) { v[0x9ae] = -3; v[0x9c2] = 0; v[0x9b6] = -0x64; v[0x9be] += 2; }
      }
      thermometers();
      lamps();
      pointer(0);
      // 4871: the green button takes the lolli out.
      if (v[0x9ac] > 0 && v[0x9ba] === 1) {
        BF8A(0x15, 0xe7, 0x63);
        BF94(0x15, 0xe7, 0x63);
        if (v[0x9ac] === 1) v[0x9bc] += 1; else v[0x9be] += 1;
        v[0x9ac] = -v[0x9ac];
        v[0x9b4] = -0x64;
      }
      if (v[0x9ae] > 0 && v[0x9ba] === 4 && v[0x9b6] === 0) {
        BF8A(0x15, 0x5b, 0x63);
        BF94(0x15, 0x5b, 0x63);
        if (v[0x9ae] === 1) v[0x9bc] += 1; else v[0x9be] += 1;
        v[0x9ae] = -v[0x9ae];
        v[0x9b6] = -0x64;
      }
      return false;
    };

    const phase3 = () => {                    // 4923: the belt and its rollers
      beltA += 1;
      if (beltA === 7) beltA = 0;
      beltB -= 1;
      if (beltB < 0) beltB = 6;
      vga.restore(beltA, 0xb4, 0x140, 1, 0, 0x83);
      vga.restore(beltB, 0xb4, 0x140, 1, 0, 0x79);
      roller += 1;
      if (roller === 8) roller = 0;
      for (keyWas = 0; keyWas < 5; keyWas++) {
        BEFF((roller >> 1) + 0x0a, w16(0x9e0 + 2 * keyWas), 0x7c);
      }
    };

    debug.pointer = () => ({ x: v[0x23d8], y: v[0x23d6], button: v[0x9ba], buttons: input.buttons });
    const turn = () => {
      phase -= 1;
      if (phase === 0) phase = 3;
      if (phase === 1) {
        if (phase1()) return true;
      } else if (phase === 2) {
        animate();                            // 491A: 3E6A, 3CA6
        visitor();
      } else {
        phase3();
      }
      return v[0x23d4] <= 0;                  // 49AF
    };

    // 4A73: BBACK_1 the good ones, BBACK_2 the bad; D39A, D46E(9); main
    // stops the music (D318) and writes ROCKVAR.DAT (CD4A).
    return g.runFrames(turn, () => ({ ...result, BBACK_1: v[0x9bc], BBACK_2: v[0x9be] }));
  },
};
