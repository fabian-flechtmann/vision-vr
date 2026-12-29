// The Maschinen (`exec berufe 17`), BERUFE.EXE 02DD:7314 and the routines it
// runs, 02DD:6F7A..7313 and 73B0..7413, followed line for line; variables
// keep their DS addresses as names, the tables come from the data segment.
//
// Not a game to play: the museum's old machines shown, one of nine
// (`BERUF_3`, MASCH<n>.GRA drawn over PUTMASCH), and -- only if `BERUF_1` is
// not 0 -- set running: colours 16..47 cycled in four groups of eight, one
// step every 8 retraces, and on four of them a part's cels turned as well.
// `BERUF_2` the way it runs: 0 forward, 1 backward, anything above still.
// A mouse button or any key ends it. Nothing is written but main's BREAK 0.

import { startGame } from './lib-game.js';

const s16v = (v) => (v << 16) >> 16;

export const port = {
  async start(args) {
    const { params, getvar = null, done, debug = {} } = args;
    const read = (name) => s16v(Number(name in params ? params[name] : getvar ? getvar(name) : 0) || 0);

    // 7314: [209D] 1 (the mouse in pixels); [256C] = CBB7 "BERUF_3";
    // sprintf(bp-16h, "MASCH%i.GRA", [256C]); C6DD.
    const level = read('BERUF_3');
    if (level < 0 || level > 8) {
      // No MASCH<n>.GRA: C587's open fails, CD8D -- text mode, the message,
      // a key, exit(3) -- before ROCKVAR.DAT is written. (The jump table at
      // DS:0F48 has 9 entries and no bound check, but it is never reached.)
      debug.vars = { level, file: null };
      setTimeout(() => done({}), 0);
      return () => {};
    }
    // C634 "PUTMASCH": .pal to DAC 0..127 (1772), the picture to [1B2C].
    // No C7D8: 248..255 are left as they were (nothing here uses them). No
    // song, no effects: nothing to start or stop.
    const g = await startGame(args, {
      picture: 'putmasch', ramp: false, banks: { bank: `masch${level}.gra` }, sounds: false,
    });
    const { vga } = g;
    const { ds, u16, w16 } = g.seg;
    w16(0x256c, level);

    const { pic: P, screen: S } = vga;
    vga.cels = g.banks.bank;                  // -> [2332]

    // 1772(count 20h, DS:1F16, start 10h): colours 16..47 from the table
    // after the ramp (7001, 7023).
    const dacFrom1F16 = () => vga.dacWrite(0x10, ds.subarray(0x1f16), 0x20);

    // 7352: call [0F48 + 2 * level] -- the machine onto the picture.
    // BF8A(cel, x, y) skipping 0, BEFA opaque.
    const SETUP = [
      () => vga.cel(P, 0, 0xab, 0x4e, true),                          // 6F7A
      () => vga.cel(P, 0, 0xa8, 0x36, true),                          // 6F85
      () => vga.cel(P, 0, 0xaf, 0x3f, true),                          // 6F90
      () => {                                                         // 6F9B
        vga.cel(P, 0, 0x9e, 0x35, true);
        vga.cel(P, 2, 0x113, 0x79, true);
      },
      () => {                                                         // 6FB0
        vga.cel(P, 0, 0xd2, 0x41, true);
        vga.cel(P, 1, 0x95, 0x77, true);
        vga.cel(P, 6, 0x99, 0x50, false);
        vga.fill(P, 0xc0, 0x7b, 9, 1, 0x0b);  // 10F9:0048([1B2C], colour 0Bh, 9, y 7Bh, x C0h)
      },
      () => {                                                         // 6FE1
        vga.cel(P, 0, 0xb6, 0x4b, true);
        vga.cel(P, 1, 0xe1, 0x5b, false);
      },
      () => vga.cel(P, 0, 0xac, 0x2d, true),                          // 6FF6
      () => {                                                         // 7001
        dacFrom1F16();
        vga.cel(P, 4, 0x95, 0x2b, true);
        vga.cel(P, 0, 0x116, 0x36, false);
      },
      () => {                                                         // 7023
        dacFrom1F16();
        vga.cel(P, 0, 0xac, 0x3c, true);
        vga.cel(P, 1, 0xbe, 0x69, false);
      },
    ];
    SETUP[level]();
    vga.move(S, 0, P, 0, 0xfa00);             // 7356: 0000:29B7, picture -> screen

    // 736C: CBB7 "BERUF_1" -- 0 (as the story always has it): nothing runs.
    const beruf1 = read('BERUF_1');
    let beruf2 = null;                        // bp-2
    let routine = null;

    // 7045: DAC 16..47 read back (0000:1436, int 10h 1017h, 8 colours from
    // r*8) into DS:244C + 30h*r, r 2..5, each group twice (si 0 and 8: the
    // same start), so 24AC.. holds four rows of 16 for the cycle.
    const keepCycle = () => {
      for (let r = 2; r < 6; r++) {
        for (let si = 0; si < 0x10; si += 8) {
          ds.set(vga.dacRead(r << 3, 8), 0x244c + r * 0x30 + si * 3);
        }
      }
    };
    // 73B0 (dir -1) / 73E2 (+1): [0FB3] stepped, then from 24AC + 3*(it & 7)
    // eight colours of each row to DAC 10h.. (port 3C8h/3C9h).
    const cycle = (dir) => {
      w16(0xfb3, u16(0xfb3) + dir);
      const k = u16(0xfb3) & 7;
      let dac = 0x10 * 3;
      let si = 0x24ac + k * 3;
      for (let bx = 4; bx > 0; bx--) {
        for (let cx = 0; cx < 24; cx++) vga.dac[dac++] = ds[si++];
        si += 0x18;
      }
    };

    // [209C] or int 16h 1: a button held, or a key waiting.
    const input = g.input({ x0: 0, x1: 319, y0: 0, y1: 199 }, { x: 160, y: 100 });
    const ended = () => (input.buttons & 0xff) !== 0 || input.keys.length > 0;
    let frames = 0;
    let steps = 0;
    let cel = null;                           // si of the turning part
    const wait = function* (n) { for (let cx = 0; cx < n; cx++) { frames += 1; yield; } };
    const step = (dir) => { cycle(dir); steps += 1; };
    const turn = (n, x, y) => { cel = n; vga.cel(S, n, x, y, false); };   // BEFF

    // DS:0F62[9 * BERUF_2 + level]: the running machine, until ended().
    const ROUTINES = {
      0x7089: function* () { do { yield* wait(8); step(-1); } while (!ended()); },
      0x70be: function* () {
        let si = 4;
        do {
          yield* wait(7); step(-1); yield* wait(1);
          si = (si + 1) & 7;
          turn(si + 2, 0x99, 0x50);
        } while (!ended());
      },
      0x711a: function* () {
        let si = 0;
        let di = 3;                           // three turns before the first cel
        do {
          yield* wait(7); step(-1); yield* wait(1);
          si = (si + 1) & 7;
          if (di) di -= 1;
          else turn(ds[0xf5a + si], 0xe1, 0x5b);   // 02 03 01 01 01 01 03 02
        } while (!ended());
      },
      0x7182: function* () {
        let si = 0;
        do { yield* wait(7); step(-1); yield* wait(1); si = (si - 1) & 3; turn(si, 0x116, 0x36); } while (!ended());
      },
      0x71d8: function* () {
        let si = 0;
        do { yield* wait(7); step(-1); yield* wait(1); si = (si & 7) + 1; turn(si, 0xbe, 0x69); } while (!ended());
      },
      0x722e: function* () { do { yield* wait(8); step(1); } while (!ended()); },
      0x7263: function* () {},                // backward, levels 4 and 5: ret
      0x7264: function* () {
        let si = 0;
        do { yield* wait(7); step(1); yield* wait(1); si = (si + 1) & 3; turn(si, 0x116, 0x36); } while (!ended());
      },
      0x72ba: function* () {
        let si = 1;
        do { yield* wait(7); step(1); yield* wait(1); si = (si - 1) & 7; turn(si + 1, 0xbe, 0x69); } while (!ended());
      },
    };

    debug.vars = {
      level, file: `masch${level}`,
      get beruf1() { return beruf1; },
      get beruf2() { return beruf2; },
      get routine() { return routine; },
      get fb3() { return s16v(u16(0xfb3)); },
      get steps() { return steps; },
      get cel() { return cel; },
      get frames() { return frames; },
      get keys() { return input.keys.length; },
    };

    function* game() {
      if (beruf1 !== 0) {
        keepCycle();                          // 7377
        beruf2 = read('BERUF_2');             // 737A
        if (beruf2 <= 1) {                    // signed: a negative one indexes before the table
          const at = 0xf62 + beruf2 * 0x12 + level * 2;
          routine = u16(at & 0xffff);
          const r = ROUTINES[routine];
          if (r) yield* r();
          // (BERUF_2 < 0: a word of code or data before DS:0F62 is called --
          // not followed; the port runs nothing.)
          // 73A0: the keys left in the buffer read away.
          input.keys.length = 0;
        }
      }
      return { BREAK: 0 };                    // main's (0054); the game writes nothing
    }

    return g.run(game);
  },
};
