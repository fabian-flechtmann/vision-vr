// Lolli 2, the lolli sorting desk (`exec berufe 35`), BERUFE.EXE 02DD:B109
// and the routines it runs, 02DD:AB03..B201 (between the Möbel's entry
// AA57..AB02 and the Barmixer's helper B202), followed line for line. The
// variables keep their DS (1198) addresses as names.
//
// A conveyor of lollies runs right to left under four rollers, one every
// 10 pixels. Most are good green ones (LOLLI1.GRA cel 1); now and then
// (11 in 596 draws) a broken or misshapen green one (2, 3) or an orange or
// burnt one (8..11) comes along. A click on a lolli takes it off the belt
// (its holder stays empty, cel 0): a bad one counts BBACK_2, a good one
// BBACK_4. What reaches the left end counts BBACK_1 (good) or BBACK_3
// (bad). The green and red arrows below change the belt's speed. The game
// runs BERUF_2 * 70 retraces (BERUF_2 seconds); Esc writes BREAK 1 and the
// seconds left in BBACK_5 as well.

import { borlandRand } from './vga.js';
import { startGame } from './lib-game.js';

const s16 = (x) => (x << 16) >> 16;
const STRIP = 0x2300;                         // 28 rows: the belt, picture rows 93..120
const BELT = 0x18f8;                          // 33 bytes, a cel per holder (FFh none)

export const port = {
  async start(args) {
    const { params, getvar = null } = args;
    // The underworld's sorting desk (`unter7`), changed in the workbench
    // (README.md, "Changed from the original"): no time to run out -- its 10
    // s never brought a bad lolli, the first being the 203rd -- and the game
    // ends on the first lolli taken off, the one you take with you.
    const takeOne = args.takeOne ?? args.site === 'unter7';
    // C634 "PUTLOLL1" (the ramp black until C7D8); D24D "SONGS\RFINDUST.CMF".
    const g = await startGame(args, {
      song: 'rfindust', pit: 200, picture: 'putloll1',   // PIT 0 C8C8h: B141
      ramp: false, banks: { bank: 'lolli1.gra' }, pointer: true,
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, s8, u16, s16: i16, w16 } = g.seg;
    const read = (name) => {                  // CBB7: -1 when it is not there
      if (name in params) return s16(Number(params[name]) || 0);
      if (getvar) { const v = getvar(name); if (v !== undefined && v !== null) return s16(Number(v) || 0); }
      return -1;
    };
    // 0000:1BFE: nothing in BERUFE seeds rand before this game: it starts
    // from the runtime's seed [22AC]:[22AA] = 1, and the belt brings the
    // same lollies every game.
    const rand = borlandRand(((u16(0x22ac) << 16) | u16(0x22aa)) >>> 0);

    const { pic: P, work: Wk, screen: S } = vga;
    vga.cels = g.banks.bank;                  // C6DD "LOLLI1.GRA" -> [2332]

    // Library calls by name (pascal order: cel, x, y; sx, sy, w, h, dx, dy).
    const BEFA = (n, x, y) => vga.cel(P, n, x, y, false);
    const BEFF = (n, x, y) => vga.cel(S, n, x, y, false);
    const BF8A = (n, x, y) => vga.cel(P, n, x, y, true);
    const BF8F = (n, x, y) => vga.cel(Wk, n, x, y, true);
    const CED6 = (...a) => vga.copy(P, Wk, ...a, true);   // picture -> work, skipping 0
    const C769 = (x, y) => vga.pointer(S, 0, x, y);    // the arrow, screen
    const C78E = (x, y) => vga.pointer(Wk, 0, x, y);   // the arrow, work
    const C7B3 = (x, y) => vga.pointer(S, 1, x, y);    // the hand, screen

    // D415(5, 14h): fx 20 (timbre 24, note 30h) with RFINDUST's instruments.
    // Channel 5 is not cut until main's D46E(5).
    const click = () => sounds.fx(5, 0x14);

    // B1D3: the running light, DAC 68h..6Fh: eight reds from DS:1963
    // ([1972] - [18DE]) & 7 on, green and blue 0.
    const B1D3 = () => {
      const si = (u16(0x1972) - u16(0x18de)) & 7;
      w16(0x1972, si);
      for (let i = 0; i < 8; i++) {
        vga.dac[(0x68 + i) * 3] = u8(0x1963 + si + i);
        vga.dac[(0x68 + i) * 3 + 1] = 0;
        vga.dac[(0x68 + i) * 3 + 2] = 0;
      }
    };

    // B109, the entry. 0000:23E1 malloc(2310h) for the belt's clean strip
    // (CDC6 if it fails -- never here); [209D] 1: the mouse in pixels.
    // C634 "PUTLOLL1": its palette, its picture (startGame).
    // D24D "SONGS\RFINDUST.CMF" (the PIT to C8C8h), D2F7, D359.
    music.play(g.tune);
    B1D3();
    g.c7d8();                                 // C7D8: the ramp
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7
    const saved = new Uint8Array(STRIP);      // [2334]:0 <- 147F:7440, 2300h bytes
    saved.set(P.subarray(0x7440, 0x7440 + STRIP));
    // C7E7(16h, 30h, 120h, 8Ch): x 22..288, y 48..140; 0000:0DCA(A0h, 5Ah).
    const input = g.input({ x0: 0x16, x1: 0x120, y0: 0x30, y1: 0x8c }, { x: 0xa0, y: 0x5a });
    w16(0x2808, read('BERUF_2') * 0x46);      // CBB7 "BERUF_2" * 70: the time in retraces
    // D415(9, 5) and channel 9's volume to 60h (int 64h, AX 0Ch): the
    // rhythm voice, the top cymbal, held.
    sounds.fx(9, 5, null, 0x60);

    // Numbers only (the tests read them as DS addresses).
    debug.vars = {
      get 0x18e2() { return i16(0x18e2); },   // the speed: 2 slow .. -1 fast
      get 0x18ee() { return i16(0x18ee); },   // the belt's offset, 0..-9
      get 0x18f0() { return i16(0x18f0); },   // good ones out at the end
      get 0x18f2() { return i16(0x18f2); },   // bad ones out at the end
      get 0x18f4() { return i16(0x18f4); },   // good ones taken off
      get 0x18f6() { return i16(0x18f6); },   // bad ones taken off
      get 0x18f8() { return [...ds.slice(BELT, BELT + 33)].map((b) => (b << 24) >> 24); },
      get 0x2808() { return i16(0x2808); },   // retraces left
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });

    // AB03: the button under the pointer into [280A] (1 the green arrow,
    // 2 the red one) -- kept only for a new press; the hand over one, else
    // the arrow, at [18E6], [18E8].
    const AB03 = () => {
      w16(0x280a, 0);
      const dx = i16(0x18e6);
      const bx = i16(0x18e8);
      if (dx >= 0x90 && dx <= 0x9d && bx >= 0x88 && bx <= 0x8f) w16(0x280a, 1);
      if (dx >= 0xab && dx <= 0xb8 && bx >= 0x88 && bx <= 0x8f) w16(0x280a, 2);
      if (u16(0x280a) !== 0) {
        w16(0x18ea, 1);
        C7B3(dx - 8, bx - 4);
        if (!(input.buttons & 1) || u16(0x18ec) !== 0) w16(0x280a, 0);
      } else {
        w16(0x18ea, 0);
        C769(dx, bx);
      }
      if (!(input.buttons & 1)) w16(0x18ec, 0);
    };

    // AC53 / AF99: the screen restored under the old pointer (the hand's
    // box 8 left, 4 up), the new position read, AB03.
    const pointer = () => {
      const x = i16(0x18e6);
      const y = i16(0x18e8);
      if (u16(0x18ea) !== 0) vga.restore(x - 8, y - 4, 0x12, 0x12, x - 8, y - 4);   // CFEB
      else vga.restore(x, y, 0x12, 0x12, x, y);
      w16(0x18e6, input.x);                   // [2098]
      w16(0x18e8, input.y);                   // [209A]
      AB03();
    };

    // ACD2 / B00F: a new press on the belt (y 94..120) takes the lolli in
    // the holder under it off: jump tables B0F3 / B0B1 by cel - 1.
    let taken = null;                       // takeOne: what came off, 'good' / 'bad'
    const takeOff = (sound) => {
      if (!(input.buttons & 1) || u16(0x18ec) !== 0 || i16(0x18e8) <= 0x5d || i16(0x18e8) >= 0x79) return null;
      w16(0x18ec, 1);
      const si = Math.trunc((i16(0x18e6) - i16(0x18ee)) / 10);
      const cel = s8(BELT + si);
      if (cel === 1) { w16(0x18f4, u16(0x18f4) + 1); if (sound) click(); taken = 'good'; }   // a good one
      else if (cel === 2 || cel === 3 || (cel >= 7 && cel <= 11)) {          // a bad one
        w16(0x18f6, u16(0x18f6) + 1);
        if (sound) click();
        taken = 'bad';
      }                                       // 0, 4..6, FFh: nothing
      if (cel > -1) ds[(BELT + si) & 0xffff] = 0;   // the empty holder
      return si;
    };

    // AB9E: the loop.
    function* game() {
      let si = 0;                             // the register: the last key stays in it
      let di = 0;
      // D3B8: the timer hook swapped in (D3E2 / D3B8 round every wait).
      for (;;) {
        if (i16(0x18e2) === 0) w16(0x18de, 2);          // ABA3
        else if (i16(0x18e2) === -1) w16(0x18de, 3);    // ABB3
        else {
          input.latch();                      // D61D
          const k = input.key();              // int 16h
          if (k !== null) {
            si = k & 0xffff;
            if (input.handle(si, toggles)) {  // D506: Esc
              result.BREAK = 1;               // CC44 "BREAK" 1
              result.BBACK_5 = Math.trunc(i16(0x2808) / 0x46);   // CC44 "BBACK_5" the seconds left
              break;
            }
          }
          // AC07: si & DFh 'M', or 'E' with effects on ([298C]): D415(9, 5),
          // the rhythm voice again, at full volume (no 60h after it). A key
          // kept in si from the turn before plays it too.
          { const kk = si & 0xdf; if (kk === 0x4d || (kk === 0x45 && g.fxOn)) sounds.fx(9, 5); }
          w16(0x18de, 1);                     // AC2A
          w16(0x18e4, u16(0x18e4) - 1);
          if (u16(0x18e4) !== 0) {
            // AC39: a turn with the belt standing.
            w16(0x2808, u16(0x2808) - 1);
            yield;
            pointer();
            const b = i16(0x280a);
            if (b === 1) { if (i16(0x18e2) < 2) w16(0x18e2, u16(0x18e2) + 1); click(); }    // slower
            else if (b === 2) { if (i16(0x18e2) > -1) w16(0x18e2, u16(0x18e2) - 1); click(); }   // faster
            const t = takeOff(true);
            if (t !== null) si = t;
            if (input.buttons & 1) w16(0x18ec, 1);   // AD34 -> B071
            if (takeOne ? taken : i16(0x2808) <= 0) break;       // B077
            continue;
          }
          w16(0x18e4, u16(0x18e2));           // AD41
        }
        // AD47: the belt moves [18DE] pixels.
        w16(0x18e0, u16(0x18e0) - u16(0x18de));
        if (i16(0x18e0) < 0) w16(0x18e0, u16(0x18e0) + 8);
        w16(0x2808, u16(0x2808) - 1);
        yield;
        B1D3();
        si = (i16(0x18e0) >> 1) + 4;          // the rollers, cels 4..7
        for (const x of [0x37, 0x7b, 0xbf, 0x105]) BEFF(si, x, 0x7c);
        for (const x of [0x37, 0x7b, 0xbf, 0x105]) BEFA(si, x, 0x7c);
        AB03();                               // at the old position
        w16(0x18ee, u16(0x18ee) - u16(0x18de));
        if (i16(0x18ee) <= -10) {
          w16(0x18ee, u16(0x18ee) + 10);
          // ADDC: the holder at the left end goes out (jump table B0DD).
          const out = s8(BELT);
          if (out === 1) w16(0x18f0, u16(0x18f0) + 1);
          else if (out === 2 || out === 3 || (out >= 7 && out <= 11)) w16(0x18f2, u16(0x18f2) + 1);
          ds.copyWithin(BELT, BELT + 1, BELT + 0x21);   // 0000:29B7: 18F8 <- 18F9, 20h bytes
          // AE0B: the new one at the right, rand() % 254h - 1 (table B0C7).
          const r = Math.trunc(rand() % 0x254) - 1;
          let n = 1;
          if (r === 0 || r === 1) n = 2;
          else if (r === 2 || r === 3) n = 3;
          else if (r === 4 || r === 5) n = 8;
          else if (r === 6 || r === 7) n = 9;
          else if (r === 8 || r === 9) n = 0xa;
          else if (r === 10) n = 0xb;
          ds[BELT + 0x20] = n;                // [1918]
        }
        // AE54: the strip built in the work buffer, 20 rows down while the
        // pointer is above it (y < 93), so the arrow's top fits.
        di = i16(0x18e8) < 0x5d ? 0x14 : 0;
        vga.move(Wk, di * 0x140, saved, 0, STRIP);
        for (si = 1; si < 0x20; si++) {
          if (u8(BELT + si) !== 0xff) BF8F(s8(BELT + si), s16(si * 10 + u16(0x18ee)), di);
        }
        // The two ends drawn on the picture at 0,170 and cut to the
        // strip's edges: x 10..17 to 0..7, 20..29 to 310..319 (CED6 skipping
        // 0), then that corner cleared (10F9:002F).
        if (s8(BELT) > -1) BF8A(s8(BELT), s16(u16(0x18ee) + 10), 0xaa);
        if (s8(BELT + 0x20) > -1) BF8A(s8(BELT + 0x20), s16(u16(0x18ee) + 0x1e), 0xaa);
        CED6(0xa, 0xaa, 8, 0x1c, 0, di);
        CED6(0x14, 0xaa, 0xa, 0x1c, 0x136, di);
        vga.fill(P, 0, 0xaa, 0x28, 0x1c, 0);
        vga.move(P, 0x7440, Wk, di * 0x140, STRIP);
        yield;
        w16(0x2808, u16(0x2808) - 1);         // AF3F
        // AF43: the arrow into the strip while it is on it (y 76..120).
        if (i16(0x18e8) > 0x4b && i16(0x18e8) < 0x79) C78E(i16(0x18e6), i16(0x18e8) + di - 0x5d);
        vga.move(S, 0x7440, Wk, di * 0x140, STRIP);
        yield;
        w16(0x2808, u16(0x2808) - 1);         // AF95
        pointer();                            // AF99
        // AFE8: the arrows again -- the other way round, and silent.
        const b = i16(0x280a);
        if (b === 1) { if (i16(0x18e2) > -1) w16(0x18e2, u16(0x18e2) - 1); }      // faster
        else if (b === 2) { if (i16(0x18e2) < 2) w16(0x18e2, u16(0x18e2) + 1); }  // slower
        const t = takeOff(false);
        if (t !== null) si = t;
        if (input.buttons & 1) w16(0x18ec, 1);   // B06A
        if (takeOne ? taken : i16(0x2808) <= 0) break;           // B077
      }
      // B081
      return {
        ...result,
        BBACK_1: i16(0x18f0), BBACK_2: i16(0x18f6), BBACK_3: i16(0x18f2), BBACK_4: i16(0x18f4),
      };
    }

    return g.run(game);                     // D46E(9), D39A; main: D318, D46E(5)
  },
};
