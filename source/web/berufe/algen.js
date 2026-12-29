// The Algen -- Scotty's fish farm (`exec berufe 4`), BERUFE.EXE 02DD:3941
// and the routines it runs, 02DD:3180..3940, followed line for line; the
// variables keep their DS addresses as names, the tables come from the data
// segment itself (`assets/berufe/bin/ds.bin`).
//
// Three fish swim across the tank (x A0h..11Eh), mackerels (type 0) and
// small fish (type 1). The suction pipe above it follows the mouse sideways
// (slowed to half). Holding the button draws the fish whose middle is under
// the pipe up towards it, and one that reaches the pipe's mouth is caught:
// it counts (BBACK_1 the mackerels, BBACK_2 the small ones), is sucked up,
// lands on the belt on the left, and a new fish comes in from a side. A
// fish let go on the way up swims on where it is. The game lasts BERUF_2
// seconds (35 turns of two retraces each); BERUF_3 (0..8) is the level: the
// speed of the fish, of the pull and how wide it reaches. Esc ends it early
// with BREAK 1 and BBACK_3 the seconds that were left.

import { startGame } from './lib-game.js';

// [2DD2]: the CPU type 0000:0982 found at start-up, 7 for a 386 or later
// (what every machine that runs this today is). Below 7 the first fish is
// always a small one (3274, 34CB).
const CPU = 7;
// The three fish, 0Eh bytes each from DS:2394 to 23BE: +0 type, +2 the way
// it swims (-1 left, 1 right), +4 a counter for its frames, +6 x, +8 y, +A
// 0 swimming, 0Eh caught this turn, 0Dh going up the pipe.
const FISH = [0x2394, 0x23a2, 0x23b0];

export const port = {
  async start(args) {
    const { params, getvar = null, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    // CBB7: the form's value, else the game state's.
    const get = (name) => Number(getvar ? getvar(name) : params[name]) || 0;
    // 3941: C634 "PUTALG" -- PUTALG.PAL to the DAC (0..127), PUTALG.PIC into
    // the picture. The game does not set the ramp (C7D8); nothing it draws
    // uses 248..255. D24D "SONGS\RFINDUST.CMF".
    const g = await startGame(args, { song: 'rfindust', pit: 200, picture: 'putalg', banks: { bank: 'algani.gra' } });   // PIT 0 C8C8h: 397E
    const { vga, debug, music, sounds, result, toggles } = g;
    const { u8, u16, s16, w16 } = g.seg;
    const inc = (a, n = 1) => w16(a, s16(a) + n);
    const sx16 = (v) => (v << 16) >> 16;
    const div = (a, b) => sx16(Math.trunc(a / b));     // idiv: truncates

    const { pic: P, work: Wk, screen: S } = vga;
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7
    w16(0x23cc, get('BERUF_3'));              // CBB7("BERUF_3")
    vga.cels = g.banks.bank;               // C6DD("ALGANI.GRA") -> [2332]
    const level = () => s16(0x23cc);

    // D24D "SONGS\RFINDUST.CMF" (when it loads, PIT 0 is set to C8C8h:
    // the timer at 23.2 Hz instead of 18.2); srand(the BIOS clock) -- the
    // page's rand() stands for it.
    // [209D] 1 (pixels); C7E7(AFh, 0, 113h, 0): the pointer moves along a
    // line, x 175..275; 0000:0DCA puts it at 235; 0000:0C06(10h, 18h): 16
    // mickeys per 8 pixels across (half speed), 24 down.
    const input = g.input({ x0: 0xaf, x1: 0x113, y0: 0, y1: 0 }, { x: 0xeb, y: 0 }, { x: 0, y: 0 }, true);
    input.speed(0x10);
    music.play(g.tune);                   // D2F7; D359 hooks the timer tick

    // D415(9, 5) / D46E(9): fx 5 (timbre 20, note 2Bh) on channel 9 -- a
    // rhythm voice, the top cymbal, once the song is in rhythm mode -- while
    // the pipe moves; counted for the dump too.
    const motor = { starts: 0, cuts: 0 };
    const fx9 = () => { if (g.fxOn) motor.starts += 1; sounds.fx(9, 5); };
    const cut9 = () => { motor.cuts += 1; sounds.stop(9); };

    let left = 0;                             // 387A: si, the turns left
    debug.vars = {
      get level() { return level(); },
      get left() { return left; },
      get pipe() { return s16(0x90a); },
      get pointer() { return input.x; },
      get big() { return s16(0x90c); },
      get small() { return s16(0x90e); },
      get belt() { return s16(0x904); },
      get moving() { return s16(0x966); },
      get motor() { return { ...motor }; },
      get fish() {
        return FISH.map((f) => ({ type: s16(f), dir: s16(f + 2), n: s16(f + 4), x: s16(f + 6), y: s16(f + 8), state: s16(f + 0xa) }));
      },
    };

    // BF42: a cel mirrored, opaque, into the work buffer (a pixel right);
    // CE4E: work buffer to work buffer; CEEC: work buffer to the screen,
    // skipping 0 -- its row count is a byte (CF31).
    const celMirrorOpaque = (n, x, y) => vga.celMirror(Wk, n, x, y, false);
    const workToWork = (sx, sy, w, h, dx, dy) => vga.copy(Wk, Wk, sx, sy, w, h, dx, dy);
    const overScreen = (sx, sy, w, h, dx, dy) => vga.copy(Wk, S, sx, sy, w, h, dx, dy, true);

    // 378E(di): the pipe coming down into the tank (1) or going up out of
    // it (-1), a row a retrace.
    function* lower(di) {
      fx9();                                  // D415(9, 5)
      vga.clearWork();                        // BEE4
      vga.cel(Wk, 0x10, 0, 0, false);         // the pipe
      vga.cel(Wk, 0x13, 0, 0x2d, false);      // its end without the nozzle
      vga.cel(Wk, 0x13, 0, 0x2e, false);
      let si = di > 0 ? -0x19 : 0x1f;
      const end = di > 0 ? 0x20 : -0x19;      // bp-2
      while (si !== end) {
        yield;                                // 37D6: the next retrace
        const p = s16(0x90a);
        vga.copy(Wk, S, 0, 0x20 - si, 0xe, si + 0x19, p, 0x20);
        if (si > 0x14) vga.cel(S, 0x33 - si, p, 0x4d, false);     // the nozzle, cels 30..20
        if (di === -1) vga.restore(p, si + 0x39, 0xe, 2, p, si + 0x39);
        si += di;
      }
      // 3842: still in that retrace.
      if (di === 1) vga.cel(S, 0x10, s16(0x90a), 0x20, false);
      else vga.restore(s16(0x90a), 0x20, 0xe, 2, s16(0x90a), 0x20);
      cut9();                                 // D46E(9)
    }

    // 3180: the work buffer -- the pipe's mouth, every fish frame (each
    // mirrored one a pixel right) and three lengths of the belt.
    const setup = () => {
      vga.clearWork();
      vga.cel(Wk, 0x10, 0x12c, 0, false);
      workToWork(0x12c, 0x35, 0xe, 4, 0x12c, 0x1e);       // the mouth at 300,1Eh
      for (let si = 0; si < 3; si++) {
        vga.cel(Wk, si + 4, si * 0x22, 0, false);         // mackerels, to the right
        celMirrorOpaque(si + 4, si * 0x22 + 0x66, 0);     // to the left
        vga.cel(Wk, si + 7, si * 0x13 + 0xcc, 0, false);  // small fish
        celMirrorOpaque(si + 7, si * 0x13 + 0x105, 0);
        vga.cel(Wk, si + 0xa, si * 0xf, 0x14, false);     // head up
        vga.cel(Wk, si + 0xd, si * 0xa + 0x32, 0x14, false);
        vga.copy(P, Wk, 4, 0x6b, 0x64, 0xa, si * 0x64, 0x32);   // CE5C: the belt
        vga.copy(P, Wk, 0xd, 0x7e, 0x64, 1, si * 0x64, 0x3c);   // its edge
      }
      vga.copy(P, Wk, 4, 0x6b, 0x14, 0xa, 0x12c, 0x32);
    };

    // 3257: the three fish -- of a random kind, at y 100..111, those going
    // right from x 150 leftwards 40 apart, those going left from 300 on.
    const place = () => {
      let di = 0x96;
      let right = 0x12c;                      // bp-2
      for (const si of FISH) {
        w16(si, rand() & 1);
        if (CPU < 7 && si === FISH[0]) w16(si, 1);
        w16(si + 8, (rand() % 0xc) + 0x64);
        w16(si + 4, 0);
        w16(si + 0xa, 0);
        w16(si + 2, ((rand() & 1) << 1) - 1);
        if (s16(si + 2) > 0) { w16(si + 6, di); di -= 0x28; } else { w16(si + 6, right); right += 0x28; }
      }
    };

    // 32D9: the fish, one step (every other retrace).
    const fishes = () => {
      // Off the screen where they were.
      for (const di of FISH) {
        const a = s16(di + 0xa);
        if (a === 0 || a === 0xe) {
          const cx = s16(di + 8);
          let dx = u16(di + 6);
          if (dx < 0x7a) dx = 0x7a;           // unsigned (jae)
          const [w, h] = s16(di) ? [0x13, 0xb] : [0x20, 0x14];
          vga.restore(dx, cx, w, h, dx, cx);  // CFEB: words -- a small fish's 19th column stays
          if (a === 0xe) {
            w16(di + 8, s16(di) ? 0x56 : 0x4f);
            inc(di + 0xa, -1);
          }
        } else {
          const p = s16(0x90a);
          const h = (s16(di) ? 0x11 : 0x19) + s16(di + 8) - 0x57;
          vga.restore(p, 0x59, 0xe, h, p, 0x59);   // under the pipe, where it is now
        }
      }
      vga.copy(Wk, S, 0x12c, 0x1e, 0xe, 4, s16(0x90a), 0x55);  // the mouth
      for (const di of FISH) {
        const a = s16(di + 0xa);
        if (a === 0) {
          inc(di + 4);
          let pulled = false;
          if (input.buttons & 1) {
            const p = s16(0x90a);
            const t = s16(di);
            // How far from the pipe it is drawn: less the higher it is.
            const reach = div(s16(di + 8) - 0x5b, u8(0x953 + t * 9 + level()));   // bp-2
            if (s16(di + 6) > p - reach - 0xf && s16(di + 6) < p + reach - 1) {
              pulled = true;
              if (s16(di + 8) > 0x57) {
                inc(di + 8, -u8(0x941 + t * 9 + level()));
                if (s16(di + 6) < p - 8) inc(di + 6);
                if (s16(di + 6) > p - 8) inc(di + 6, -1);
              } else {
                inc(0x90c + 2 * t);           // caught: BBACK_1 / BBACK_2
                w16(di + 0xa, 0xe);
              }
            }
          }
          if (!pulled) inc(di + 6, s16(di + 2) << u8(0x938 + level()));   // 340B
          // 341B: drawn, cut at the tank's sides (A0h, 11Eh).
          const t = s16(di);
          const x = s16(di + 6);
          const y = s16(di + 8);
          const w = t ? 0x13 : 0x20;          // bp-2
          if (x >= 0xa0 - w && x <= 0x11e) {
            const frame = (((s16(di + 2) + 1) >> 1) + 2 * t) * 4 + (div(s16(di + 4), 7) & 3);
            const si = u16(0x910 + 2 * frame);
            const h = t ? 0xb : 0x14;
            if (x < 0xa0) overScreen(si + 0xa0 - x, 0, x + w - 0xa0, h, 0xa0, y);
            else if (x + w > 0x11e) overScreen(si, 0, 0x11e - x, h, x, y);
            else overScreen(si, 0, w, h, x, y);
          }
          // 34BA: out of the tank on the left or right, it turns -- a new
          // kind, and two times in three a new depth and a little further.
          if (s16(di + 2) === -1 && s16(di + 6) < 0x7d) {
            w16(di + 2, 1);
            if (CPU === 7 || di !== FISH[0]) w16(di, rand() & 1);
            if (rand() % 3) {
              w16(di + 8, (rand() % 0xd) + 0x64);
              inc(di + 6, -(rand() % 0x14));
            }
          } else if (s16(di + 2) === 1 && s16(di + 6) > 0x121) {
            w16(di + 2, -1);
            if (CPU === 7 || di !== FISH[0]) w16(di, rand() & 1);
            if (rand() % 3) {
              w16(di + 8, (rand() % 0xd) + 0x64);
              inc(di + 6, rand() % 0x14);
            }
          }
          vga.copy(Wk, S, 0x12c, 0x1e, 0xe, 4, s16(0x90a), 0x55);   // 357C: the mouth over it
        } else if (a !== 0xe) {
          // 359A: going up the pipe, head first, a row a step.
          const t = s16(di);
          const y = s16(di + 8);
          const h = y + (t ? -0x49 : -0x42);  // bp-2
          const w = t ? 7 : 9;
          if (h > 0) {
            const frame = t * 4 + (div(s16(di + 4), 7) & 3);
            overScreen(u8(0x930 + frame), 0x6e - y, w, h, s16(0x90a) + 3, 0x59);
            inc(di + 8, -1);
            inc(di + 4);
          } else {
            // 35F6: on the belt, and a new fish from a side.
            vga.cel(Wk, t, s16(0x904) + 0x78, t ? 0x35 : 0x32, true);   // BF8F
            w16(di + 0xa, 0);
            w16(di + 8, (rand() % 0xc) + 0x64);
            w16(di, rand() & 1);
            if (rand() & 1) { w16(di + 6, 0x78); w16(di + 2, 1); } else { w16(di + 6, 0x11e); w16(di + 2, -1); }
          }
        }
      }
    };

    // 3662: the pipe after the pointer, 2 pixels a step; its lamp; the belt.
    const pipe = () => {
      const mx = input.x;                     // [2098]
      if (mx < s16(0x90a)) {
        inc(0x90a, -2);
        const p = s16(0x90a);
        vga.restore(p + 0xe, 0x20, 3, 0x39, p + 0xe, 0x20);   // 3 wide: a word, 2 columns
        vga.cel(S, 0x10, p, 0x20, false);
        if (!s16(0x966)) { w16(0x966, 1); fx9(); }
      } else if (s16(0x90a) + 0xe < mx) {
        const p = s16(0x90a);
        vga.restore(p - 2, 0x20, 4, 0x39, p - 2, 0x20);
        inc(0x90a, 2);
        vga.cel(S, 0x10, s16(0x90a), 0x20, false);
        if (!s16(0x966)) { w16(0x966, 1); fx9(); }
      } else {
        w16(0x966, 0);
        cut9();                               // D46E(9), every step it stands
      }
      vga.cel(S, 0x12 - (input.buttons & 1), s16(0x90a) + 7, 0x3c, false);   // the lamp: 11h lit
      vga.copy(Wk, S, s16(0x904), 0x32, 0x75, 0xa, 4, 0x6b);   // the belt
      w16(0x908, s16(0x908) ^ 1);
      if (s16(0x908) & 1) {
        inc(0x904);
        if (s16(0x904) === 0xa0) {            // half of it on, the rest new
          w16(0x904, 0);
          workToWork(0xa0, 0x32, 0xa0, 0xa, 0, 0x32);
          vga.copy(P, Wk, 4, 0x6b, 0x64, 0xa, 0xa0, 0x32);
          vga.copy(P, Wk, 4, 0x6b, 0x3c, 0xa, 0x104, 0x32);
        }
      } else {
        inc(0x906, -1);
        if (s16(0x906) < 0) w16(0x906, 9);
        vga.copy(Wk, S, s16(0x906), 0x3c, 0x6c, 1, 0xd, 0x7e);   // its edge
      }
    };

    // (the workbench's: the shift over once Scotty's top pay is sure -- over 6 mackerels and under 2 small fish,
    // 02410703's `bback_1>6 and bback_2<2` -- as when the time is up: nothing after could raise it, more could only
    // spoil it. README, "Changed from the original")
    const sure = () => s16(0x90c) > 6 && s16(0x90e) < 2;
    let early = false;

    // 387A: BERUF_2 seconds of 35 turns, two retraces a turn; then on
    // until no fish is still going up the pipe.
    function* play() {
      input.step = 4;                         // [1EEA]
      left = sx16(get('BERUF_2') * 0x23);
      while (left !== 0) {
        yield;                                // D3B8, the retrace
        fishes();
        const k = input.key();                // int 16h, D506
        if (k !== null && input.handle(k, toggles)) {
          result.BREAK = 1;                   // CC44("BREAK", 1)
          result.BBACK_3 = div(left, 0x23);   // CC44("BBACK_3", si / 35)
          break;
        }
        yield;
        pipe();
        left = sx16(left - 1);
        if (sure()) { early = true; break; }
      }
      // 3932
      while (sx16(s16(0x239e) + s16(0x23ac) + s16(0x23ba)) !== 0) {
        yield;
        if (early) input.buttons = 0;         // (ended early: the button let go -- no fish more pulled)
        fishes();
        yield;
      }
    }

    function* game() {
      yield* lower(1);                        // 39BF
      setup();
      place();
      yield* play();
      yield* lower(-1);
      // 39D2: CC44("BBACK_1", [90C]), CC44("BBACK_2", [90E]); D39A.
      return { ...result, BBACK_1: s16(0x90c), BBACK_2: s16(0x90e) };
    }

    return g.run(game);                       // main: D318
  },
};
