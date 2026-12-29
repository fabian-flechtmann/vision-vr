// The Fischer -- Dora Dolphin's fish breeding (`exec berufe 19`), BERUFE.EXE
// 02DD:7BF4 and the routines it runs, 02DD:7414..7BF3, followed line for
// line; the variables keep their DS addresses as names, the tables come
// from the data segment itself (`assets/berufe/bin/ds.bin`).
//
// The Algen's game with a twist: three fish of four kinds swim across the
// tank (x 9Bh..129h), and one kind -- shown in the frame on the left -- is
// the one wanted. The suction pipe follows the mouse sideways (half speed);
// holding the button draws the fish under it up, and one that reaches the
// pipe's mouth is caught: the wanted kind counts in BBACK_2, any other in
// BBACK_1. It goes up the pipe, comes down the chute into the small tank
// on the left, swims out of it, and comes back as a new fish. The game
// lasts BERUF_2 seconds (35 turns of two retraces each); BERUF_3 (0..8) the
// level, which picks the fish bank (FISHANI<n>.GRA) and the head-up
// pictures. Esc ends it early with BREAK 1 and BBACK_3 the seconds left.

import { borlandRand } from './vga.js';
import { startGame } from './lib-game.js';

// The three fish, 0Ch bytes each from DS:2570 to 2594: +0 type (0..3), +2
// the way it swims (-1 left, 1 right), +4 a counter for its frames, +6 x,
// +8 y, +A state: 0 swimming, 0Eh caught this turn, 0Dh..2 going up the
// pipe, 1 at the top, -14h..-6 coming down the chute, -5 out of it, -2
// swimming in the small tank.
const FISH = [0x2570, 0x257c, 0x2588];

export const port = {
  async start(args) {
    const { params, getvar = null } = args;
    let { rand = () => Math.floor(Math.random() * 0x8000) } = args;
    // CBB7: the form's value, else the game state's.
    const get = (name) => Number(getvar ? getvar(name) : params[name]) || 0;
    const sx16 = (v) => (v << 16) >> 16;
    const div = (a, b) => sx16(Math.trunc(a / b));     // idiv: truncates

    // 7BF4: CBB7("BERUF_3") -> [25A4]; sprintf(bp-14h, "FISHANI%i.GRA", it).
    const level = sx16(get('BERUF_3'));
    // C634 "PUTFISH": PUTFISH.PAL to the DAC (0..127), PUTFISH.PIC into the
    // picture. The game does not set the ramp (C7D8). D24D
    // "SONGS\RFINDUST.CMF" (when it loads, PIT 0 is set to C8C8h).
    const g = await startGame(args, {
      song: 'rfindust', pit: 200, picture: 'putfish',   // PIT 0 C8C8h: 7C40
      banks: { kran: 'fishkran.gra', ani: `fishani${level}.gra` },
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16, s16, w16 } = g.seg;
    const inc = (a, n = 1) => w16(a, s16(a) + n);
    w16(0x25a4, level);

    const { pic: P, work: Wk, screen: S } = vga;
    // C6DD "FISHKRAN.GRA" -> [25A2], C6DD the fish bank -> [25A0]; [2332]
    // says which one the cel drawers use.
    const useBank = (b) => { vga.cels = g.banks[b]; };

    // BF42: a cel mirrored, opaque, into the work buffer (a pixel right);
    // CEEC: work buffer to the screen, skipping 0; CF65 the same turned
    // round (both count their rows in a byte).
    const celMirrorOpaque = (n, x, y) => vga.celMirror(Wk, n, x, y, false);
    const overScreen = (sx, sy, w, h, dx, dy) => vga.copy(Wk, S, sx, sy, w, h, dx, dy, true);
    const overScreenTurned = (sx, sy, w, h, dx, dy) => vga.copyTurned(Wk, S, sx, sy, w, h, dx, dy);

    // 74F7: the wanted kind (rand() % 3, before srand, from the start-up
    // seed DS:22AA = 1: the first rand() is 15Ah, always kind 1); the pipe's
    // lower end (rows 2Dh..38h of cel 9) and the chute's lid (cel 10) into
    // the picture, at the chute on the left; the picture to the screen.
    const first = borlandRand(1);
    const setupPicture = () => {
      w16(0x25a6, first() % 3);
      useBank('kran');
      vga.cel(Wk, 9, 0, 0, false);                        // BEF5
      vga.copy(Wk, P, 0, 0x2d, 0xe, 0xc, 0x57, 0x57);    // CE64
      vga.cel(P, 0xa, 0x57, 0x63, true);                  // BF8A
      vga.move(S, 0, P, 0, 0xfa00);                       // 0000:29B7
    };
    setupPicture();

    // srand(0040:006C) -- the page's rand() stands for it from here on.
    // `?bseed=N` (this module's own test hook): srand(N) and Borland's rand
    // from there, as the original does with the clock -- rng=fixed's
    // rand() of 0 only ever brings kind 0, never the wanted one.
    const seed = new URLSearchParams(globalThis.location?.search || '').get('bseed');
    if (seed !== null && seed !== '') rand = borlandRand(Number(seed));

    // 7C56: [2332] = the fish bank; BF94: the wanted kind's picture (cels
    // 0..2, 68x31) on the screen at 20h,2Bh, skipping 0.
    useBank('ani');
    vga.cel(S, s16(0x25a6), 0x20, 0x2b, true);
    // [209D] 1 (pixels); C7E7(AFh, 0, 113h, 0): x 175..275 on one line;
    // 0000:0DCA puts the pointer at 235; 0000:0C06(10h, 18h): half speed
    // across.
    const input = g.input({ x0: 0xaf, x1: 0x113, y0: 0, y1: 0 }, { x: 0xeb, y: 0 }, { x: 0, y: 0 }, true);
    input.speed(0x10);
    music.play(g.tune);                   // D2F7; D359 hooks the timer tick

    // D415(9, 5) / D46E(9): fx 5 (timbre 20, note 2Bh) on channel 9 -- a
    // rhythm voice once the song is in rhythm mode, the top cymbal -- while
    // the pipe moves (as the Algen's); counted for the dump too.
    const motor = { starts: 0, cuts: 0 };
    const fx9 = () => { if (g.fxOn) motor.starts += 1; sounds.fx(9, 5); };
    const cut9 = () => { motor.cuts += 1; sounds.stop(9); };

    let left = 0;                             // 7B6B: si, the turns left
    let clock = null;
    const presses = [];                       // for tests: [frame, buttons] as they change
    let lastButtons = 0;
    const note = () => {
      if (clock && input.buttons !== lastButtons) {
        lastButtons = input.buttons;
        presses.push([Math.round(clock.now() / (1000 / 70)), lastButtons]);
      }
    };
    debug.vars = {
      get level() { return s16(0x25a4); },
      get wanted() { return s16(0x25a6); },
      get left() { return left; },
      get pipe() { return s16(0xfb6); },
      get pointer() { return input.x; },
      get wrong() { return s16(0xfb8); },
      get right() { return s16(0xfba); },
      get motor() { return { ...motor }; },
      get presses() { return presses.slice(-40); },
      get fish() {
        return FISH.map((f) => ({ type: s16(f), dir: s16(f + 2), n: s16(f + 4), x: s16(f + 6), y: s16(f + 8), state: s16(f + 0xa) }));
      },
    };

    // 7A79(di): the pipe coming down into the tank (1) or going up out of
    // it (-1), a row a retrace.
    function* lower(di) {
      fx9();                                  // D415(9, 5)
      useBank('kran');
      vga.clearWork();                        // BEE4
      vga.cel(Wk, 9, 0, 0, false);            // the pipe
      vga.cel(Wk, 0xc, 0, 0x2d, false);       // its end without the nozzle
      vga.cel(Wk, 0xc, 0, 0x2e, false);
      let si = di > 0 ? -0x19 : 0x1f;
      const end = di > 0 ? 0x20 : -0x19;      // bp-2
      while (si !== end) {
        yield;                                // 7AC7: the next retrace
        const p = s16(0xfb6);
        vga.copy(Wk, S, 0, 0x20 - si, 0xe, si + 0x19, p, 0x20);   // CE69
        if (si > 0x14) vga.cel(S, 0x2c - si, p, 0x4d, false);     // the nozzle, cels 23..13
        if (di === -1) vga.restore(p, si + 0x39, 0xe, 2, p, si + 0x39);
        si += di;
      }
      // 7B33: still in that retrace.
      if (di === 1) vga.cel(S, 9, s16(0xfb6), 0x20, false);
      else vga.restore(s16(0xfb6), 0x20, 0xe, 2, s16(0xfb6), 0x20);
      cut9();                                 // D46E(9)
    }

    // 7414: the work buffer -- every swimming frame (mirrored ones, going
    // left, at x 0..90 a pixel right; plain ones at 120..210; y frame * 20),
    // the pipe at 300,0 and the head-up pictures the level gives each kind
    // (DS:0FFC[level * 4 + type], three frames each) at y 3Dh, 20 apart.
    const setup = () => {
      let n = 4;                              // bp-2
      useBank('ani');
      vga.clearWork();
      for (let di = 0; di < 0x78; di += 0x1e) for (let si = 0; si < 0x3c; si += 0x14) celMirrorOpaque(n++, di, si);
      n = 4;
      for (let di = 0x78; di < 0xf0; di += 0x1e) for (let si = 0; si < 0x3c; si += 0x14) vga.cel(Wk, n++, di, si, false);
      useBank('kran');
      vga.cel(Wk, 9, 0x12c, 0, false);
      let x = 0;                              // bp-4
      for (let si = 0; si < 4; si++) {
        let c = u8(0xffc + s16(0x25a4) * 4 + si);
        for (let di = 0; di < 3; di++) { vga.cel(Wk, c++, x, 0x3d, false); x += 0x14; }
      }
    };

    // 74C4: the four fish at DS:0FCC (0Ch bytes each) get a random kind;
    // the first three of them are the fish (0000:29B7 copies 30h bytes, the
    // fourth lands on 2594..259F, unused).
    const place = () => {
      for (let si = 0; si < 4; si++) w16(0xfcc + si * 0xc, rand() % 4);
      for (let i = 0; i < 0x30; i++) ds[0x2570 + i] = ds[0xfcc + i];
    };

    // The swimming frame of a fish: its column in the work buffer by way and
    // kind (DS:0FC4[way * 4 + type]) and its row by the counter (DS:0FBC:
    // 0, 20, 40, 20).
    const frameX = (f) => u8(0xfc4 + s16(f + 2) * 4 + s16(f));
    const frameY = (f) => u8(0xfbc + (div(s16(f + 4), 7) & 3));

    // 7544: the fish, one step (every other retrace).
    const fishes = () => {
      // Off the screen where they were.
      for (const si of FISH) {
        const a = s16(si + 0xa);
        if ((a >= -2 && a <= 0) || a === 0xe) {
          const cx = s16(si + 8);
          let dx = u16(si + 6);
          if (a >= 0) { if (dx < 0x9b) dx = 0x9b; } // unsigned (jae): not left of the tank
          else if (dx >= 0x60) dx = 0x60;           // the small tank: not right of it (jb)
          vga.restore(dx, cx, 0x1e, 0x11, dx, cx);  // CFEB
          if (a === 0xe) {
            w16(si + 8, 0x50);
            inc(si + 0xa, -1);
          }
        } else if (s16(si + 8) < 0x64) {
          if (a > 0) {                        // in the pipe, where it is now
            const dx = s16(0xfb6) - 3;
            vga.restore(dx, 0x59, 0x16, s16(si + 8) - 0x40, dx, 0x59);
          } else {                            // in the chute
            vga.restore(0x57, 0x63, 0x13, s16(si + 8) - 0x40, 0x57, 0x63);
          }
        }
      }
      vga.copy(Wk, S, 0x12c, 0x35, 0xe, 4, s16(0xfb6), 0x55);   // 75DC: the mouth
      for (const si of FISH) {
        if (s16(si) < 0) continue;
        const a = s16(si + 0xa);
        if (a === 0) {
          inc(si + 4);
          let pulled = false;
          if (input.buttons & 1) {
            const p = s16(0xfb6);
            const di = (s16(si + 8) - 0x5a) >> 1;          // sar
            if (s16(si + 6) > p - di - 0xf && s16(si + 6) < p + di - 1) {
              pulled = true;
              if (s16(si + 8) > 0x57) {
                inc(si + 8, -2);
                if (s16(si + 6) < p - 8) inc(si + 6);
                if (s16(si + 6) > p - 8) inc(si + 6, -1);
              } else {
                // 7657: caught -- [0FBA] the wanted kind, [0FB8] the others.
                inc(0xfb8 + 2 * (s16(si) === s16(0x25a6) ? 1 : 0));
                w16(si + 0xa, 0xe);
              }
            }
          }
          if (!pulled) inc(si + 6, s16(si + 2));            // 7675
          // 767B: drawn, cut at the tank's sides (9Bh, 129h).
          const x = s16(si + 6);
          const y = s16(si + 8);
          if (x >= 0x7d && x <= 0x129) {
            if (x < 0x9b) overScreen(frameX(si) + 0x9b - x, frameY(si), x - 0x7d, 0x11, 0x9b, y);
            else if (x + 0x1e > 0x129) overScreen(frameX(si), frameY(si), 0x129 - x, 0x11, x, y);
            else overScreen(frameX(si), frameY(si), 0x1e, 0x11, x, y);
          }
          // 773C: out of the tank on the left or right, it turns -- two
          // times in three with a new depth, a new kind, a little further.
          if (s16(si + 2) === -1 && s16(si + 6) < 0x7a) {
            w16(si + 2, 1);
            if (rand() % 3) {
              w16(si + 8, (rand() % 0xd) + 0x64);
              w16(si, rand() & 3);
              inc(si + 6, -(rand() % 0x14));
            }
          } else if (s16(si + 2) === 1 && s16(si + 6) > 0x12c) {
            w16(si + 2, -1);
            if (rand() % 3) {
              w16(si + 8, (rand() % 0xd) + 0x64);
              w16(si, rand() & 3);
              inc(si + 6, rand() % 0x14);
            }
          }
          vga.copy(Wk, S, 0x12c, 0x35, 0xe, 4, s16(0xfb6), 0x55);   // 77D1: the mouth over it
        } else if (a > 1) {
          // 77E6: going up the pipe, head first, a row a step: the head-up
          // picture by kind and counter (type * 60 + (n / 7 & 3) * 20 -- a
          // 3 is the next kind's first frame).
          inc(si + 0xa, -1);
          if (s16(si + 8) <= 0x44) continue;
          const sx = s16(si) * 0x3c + (div(s16(si + 4), 7) & 3) * 0x14;
          overScreen(sx, 0x52 - s16(si + 0xa), 0xf, s16(si + 8) - 0x44, s16(0xfb6) - 1, 0x59);
          inc(si + 8, -1);
          inc(si + 4);
        } else if (a === 1) {
          w16(si + 0xa, -0x14);               // 7836: into the chute
          w16(si + 8, 0x45);
        } else if (a < -5) {
          // 7849: down the chute, head first (turned round), at 56h,63h.
          inc(si + 0xa);
          const sx = s16(si) * 0x3c + (div(s16(si + 4), 7) & 3) * 0x14;
          overScreenTurned(sx, 0x3d, 0xf, s16(si + 8) - 0x44, 0x56, 0x63);
          inc(si + 8);
          inc(si + 4);
        } else if (a === -5) {
          w16(si + 8, 0x65);                  // 7886: in the small tank
          w16(si + 6, 0x54);
          w16(si + 0xa, -2);
        } else {
          // 7898: swimming in the small tank (x 3Dh..7Eh) the way it came.
          inc(si + 4);
          inc(si + 6, s16(si + 2));
          const x = s16(si + 6);
          const y = s16(si + 8);
          if (x >= 0x1f && x <= 0x7e) {
            if (x < 0x3d) overScreen(frameX(si) + 0x3d - x, frameY(si), x - 0x1f, 0x11, 0x3d, y);
            else if (x + 0x1e > 0x7e) overScreen(frameX(si), frameY(si), 0x7e - x, 0x11, x, y);
            else overScreen(frameX(si), frameY(si), 0x1e, 0x11, x, y);
          }
          // 795C: out of it, a new fish -- one of the four at DS:0FCC, of a
          // new random kind.
          if (x < 0x1c || x > 0x81) {
            const t = 0xfcc + (rand() & 3) * 0xc;
            for (let i = 0; i < 0xc; i++) ds[si + i] = ds[t + i];
            w16(si, rand() & 3);
          }
        }
      }
    };

    // 799E: the pipe after the pointer, 2 pixels a step, and its lamp.
    const pipe = () => {
      ds[0x256e] = 0;
      const mx = input.x;                     // [2098]
      let moved = false;
      if (mx < s16(0xfb6)) {
        inc(0xfb6, -2);
        const p = s16(0xfb6);
        vga.restore(p + 0xe, 0x20, 3, 0x39, p + 0xe, 0x20);   // 3 wide: a word, 2 columns
        vga.cel(S, 9, p, 0x20, false);
        moved = true;
      } else if (s16(0xfb6) + 0xe < mx) {
        const p = s16(0xfb6);
        vga.restore(p - 2, 0x20, 4, 0x39, p - 2, 0x20);
        inc(0xfb6, 2);
        vga.cel(S, 9, s16(0xfb6), 0x20, false);
        moved = true;
      } else {
        ds[0x1021] = 0;
        cut9();                               // D46E(9), every step it stands
      }
      if (moved) {
        ds[0x256e] = 1;
        if (!ds[0x1021]) { ds[0x1021] = 1; fx9(); }
      }
      // 7A40: the lamp (cel 11) while the button is down; once it has been
      // pressed ([1020] is never cleared) the pipe is drawn again every step
      // it stands with the button up, which takes the lamp off.
      if (input.buttons & 1) {
        vga.cel(S, 0xb, s16(0xfb6) + 7, 0x3c, false);
        ds[0x1020] = input.buttons & 1;
      } else if (ds[0x1020] && !ds[0x256e]) {
        vga.cel(S, 9, s16(0xfb6), 0x20, false);
      }
    };

    // (the workbench's: the shift over once Dora's top pay is sure -- over 6 of the wanted kind and under 2 others,
    // 01800703's `bback_2>6 and bback_1<2` -- as when the time is up; then 12 turns more, the button let go, for the
    // last one's way up the pipe. README, "Changed from the original")
    const sure = () => s16(0xfba) > 6 && s16(0xfb8) < 2;

    // 7B6B: BERUF_2 seconds of 35 turns, two retraces a turn.
    function* play() {
      input.step = 4;                         // [1EEA]
      left = sx16(get('BERUF_2') * 0x23);
      while (left !== 0) {
        yield;                                // D3B8, the retrace
        note();
        fishes();
        const k = input.key();                // int 16h, D506
        if (k !== null && input.handle(k, toggles)) {
          result.BREAK = 1;                   // CC44("BREAK", 1)
          result.BBACK_3 = div(left, 0x23);   // CC44("BBACK_3", si / 35)
          return;
        }
        yield;
        note();
        pipe();
        left = sx16(left - 1);
        if (sure()) break;
      }
      if (!sure()) return;
      for (let i = 0; i < 12; i++) {
        yield;
        input.buttons = 0;
        note();
        fishes();
        yield;
        note();
      }
    }

    function* game(c) {
      clock = c;
      yield* lower(1);                        // 7C92
      setup();                                // 7414 (it sets [2332] to the kran bank)
      place();                                // 74C4
      yield* play();                          // 7B6B
      yield* lower(-1);
      // 7CA5: CC44("BBACK_1", [0FB8]), CC44("BBACK_2", [0FBA]); D39A.
      return { ...result, BBACK_1: s16(0xfb8), BBACK_2: s16(0xfba) };
    }

    return g.run(game);                       // main: D318
  },
};
