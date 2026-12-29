// The Roboter (`exec berufe 2`), BERUFE.EXE 02DD:274E and the routines it
// runs, 02DD:20B9..27AD, followed line for line; variables keep their DS
// addresses as names, the level tables come from the data segment.
//
// Wire the robot: a maze (`P<level>.GRA`, `BERUF_3` 0..5 -- above 5 the
// game quits at once, writing nothing) between two connectors, a start and
// a goal drawn at random from the level's pairs. Hold the button and the
// pointer is put at the wire's end and slowed to a quarter; the wire follows
// it, pixel by pixel. Touching a wall (colour 39h) takes the wire back four
// pixels and counts a mistake, until the button is let go and pressed again.
// The goal ends it: BBACK_1 the seconds taken, BBACK_2 the mistakes; Esc
// writes the same, and BREAK 1.

import { startGame, originalMouse } from './lib-game.js';
import { host } from './vga.js';

const WALL = 0x39;
export const GRAB = 8;                        // how near the wire's end a press must be (the page's rule; VR's game room shows it)
const MAZE_X = 0xb3;
const MAZE_Y = 0x2a;

class Goal extends Error {}                   // 0000:28D5, longjmp(DS:2362, 1)

export const robot = {
  async start(args) {
    const { params, done, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const level = Number(params.BERUF_3) || 0;   // 20C9 -> [2354]
    if (level > 5 || level < 0) {                // 20D6: exit(1), before ROCKVAR is written
      setTimeout(() => done({}), 0);
      return () => {};
    }
    // C634 "PUTROBOT"; D24D "SONGS\RFJOBMUS.CMF".
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putrobot', banks: { maze: `p${level}.gra`, robot: 'robot.gra' },
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16 } = g.seg;
    const { pic: P, work: Wk, screen: S } = vga;

    // 20B9: the maze, and a start and goal drawn from the level's pairs.
    const recs = u16(0x4e8 + 2 * level);
    const pairs = u16(0x524 + 2 * level);
    const r = rand() % u8(0x530 + level);       // 2104: rand() % n
    const pair = [u8(pairs + 2 * r), u8(pairs + 2 * r + 1)];             // [234E], [234F]
    const from = [...ds.slice(recs + 6 * pair[0], recs + 6 * pair[0] + 6)];   // [235C..2361]
    const to = [...ds.slice(recs + 6 * pair[1], recs + 6 * pair[1] + 6)];     // [2356..235B]
    vga.cels = g.banks.maze;
    vga.cel(P, 0, MAZE_X, MAZE_Y, true);
    // 2176: ROBOT.GRA; the connectors, the wire's end at the start's middle.
    vga.cels = g.banks.robot;
    if (from[4] === 0) vga.cel(P, 3, 0xaa, ((from[1] + from[3]) >> 1) + 0x24, true);
    else if (from[4] === 1) vga.cel(P, 4, 0x11e, ((from[1] + from[3]) >> 1) + 0x24, true);
    // (the start's connector, for a host to light up -- VR's game room, while a press would start the wire)
    const startCel = from[4] === 0 || from[4] === 1
      ? { cel: g.banks.robot[from[4] === 0 ? 3 : 4], x: from[4] === 0 ? 0xaa : 0x11e, y: ((from[1] + from[3]) >> 1) + 0x24 } : null;
    if (to[4] === 0) vga.cel(P, 4, 0xaa, ((to[1] + to[3]) >> 1) + 0x24, true);
    else if (to[4] === 1) vga.cel(P, 3, 0x11e, ((to[1] + to[3]) >> 1) + 0x24, true);
    let penX = ((from[0] + from[2]) >> 1) + MAZE_X;   // [2352]
    let penY = ((from[1] + from[3]) >> 1) + MAZE_Y;   // [2350]
    vga.move(S, 0, P, 0, 0xfa00);

    // C7E7, 0000:0DCA: the pointer over the board, at 240,90.
    // Relative and slowed while drawing only with ?mouse=original (lib-game).
    const original = originalMouse();
    const input = g.input({ x0: 0xa0, x1: 0x122, y0: 0x23, y1: 0x90 }, { x: 0xf0, y: 0x5a },
      { x: 0, y: 0 }, original);
    input.step = 2;                           // [1EEA] (254D)
    music.play('rfjobmus');                   // D2F7

    // The wire's last five points and what was under them (x [2380..],
    // y [237B..], colour [2376..]): a wall takes it back to the oldest.
    const trail = Array.from({ length: 5 }, () => ({ x: penX, y: penY, c: P[penY * 320 + penX] }));
    let state = 0;                            // [53C]: 0 up, 1 drawing, 2 hit a wall
    let mistakes = 0;                         // [53A]
    let frames = 0;                           // [53E]
    let ox = 0; let oy = 0;                   // [536], [538]
    debug.vars = {
      level, pair, get pen() { return { x: penX, y: penY }; }, get state() { return state; },
      get mistakes() { return mistakes; }, get frames() { return frames; },
      get pointer() { return { x: input.x, y: input.y }; },
      goal: { x0: to[0] + MAZE_X, y0: to[1] + MAZE_Y, x1: to[2] + MAZE_X, y1: to[3] + MAZE_Y },
      start: startCel, startPen: { x: penX, y: penY }, get dac() { return vga.dac; },
    };

    // 2210: one pixel of wire.
    const plot = (x, y) => {
      const c = P[y * 320 + x];
      if (c === WALL) {
        penX = trail[4].x;
        penY = trail[4].y;
        for (let i = 0; i < 4; i++) {
          vga.put(P, trail[i].y * 320 + trail[i].x, trail[i].c);
          vga.put(S, trail[i].y * 320 + trail[i].x, trail[i].c);
          trail[i] = { x: penX, y: penY & 0xff, c: trail[4].c };
        }
        return 1;
      }
      for (let i = 4; i > 0; i--) trail[i] = trail[i - 1];
      trail[0] = { x, y: y & 0xff, c };
      vga.put(P, y * 320 + x, 1);
      vga.put(S, y * 320 + x, 1);
      penX = x;
      penY = y;
      if (to[0] + MAZE_X <= penX && to[2] + MAZE_X >= penX && to[1] + MAZE_Y <= penY && to[3] + MAZE_Y >= penY) {
        throw new Goal();
      }
      return 0;
    };
    // 2363: the wire from its end to the pointer -- straight, or along the
    // longer axis with the other from the end it has reached. At exactly
    // 45 degrees it does not move. (C's / truncates.)
    const div = (a, b) => Math.trunc(a / b);
    const sign = (n) => div(n, Math.abs(n));
    const wire = (x, y) => {
      if (penX === x && penY !== y) {
        const d = sign(y - penY);
        for (let s = penY + d; s !== y + d; s += d) if (plot(x, s)) return 1;
        return 0;
      }
      if (penY === y && penX !== x) {
        const d = sign(x - penX);
        for (let s = penX + d; s !== x + d; s += d) if (plot(s, y)) return 1;
        return 0;
      }
      if (Math.abs(penX - x) < Math.abs(penY - y)) {
        const d = sign(y - penY);
        for (let s = penY + d; s !== y + d; s += d) {
          if (plot(div(((s - penY) * (x - penX)) << 16 >> 16, y - penY) + penX, s)) return 1;
        }
        return 0;
      }
      if (Math.abs(penX - x) > Math.abs(penY - y)) {
        const d = sign(x - penX);
        for (let s = penX + d; s !== x + d; s += d) {
          if (plot(s, div(((s - penX) * (y - penY)) << 16 >> 16, x - penX) + penY)) return 1;
        }
        return 0;
      }
      return 0;
    };

    // 24F8: the loop, a retrace a turn.
    function* game() {
      for (;;) {
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {     // D506: Esc
          result.BREAK = 1;
          break;
        }
        const x = input.x;
        const y = input.y;
        const dy = oy >= y ? 0x1e : 0;
        // (a host drawing the pointer itself -- VR's game room, vga.js `host.own`: the hand with the pen (cel 0 at
        // x, y - 11h) handed to it, not drawn here, nothing under it put back -- over the whole back wall; the wire
        // is in the picture and on the screen both. The pen's tip -- the nib, the cel's (0, 11h) -- is the game's
        // point itself, where the wire is drawn: the host's pointer that point, no aim (the user's)
        if (host.own) {
          host.pointer = { cel: vga.cels[0], n: 0, dac: vga.dac, ox: 0, oy: -0x11, t: performance.now() };
          yield;
          frames += 1;
        } else {
        vga.copy(P, Wk, ox, oy - 0x11, 0x1d, 0x1d, 0x1e, dy);
        vga.copy(P, Wk, x, y - 0x11, 0x1d, 0x1d, 0x82, 0x14);
        vga.cel(Wk, 0, 0x82, 0x14, true);
        // 25CA: (it compares the old x with the new y too)
        if (ox - 0x1d < x && ox + 0x1d > x && ox - 0x1d < y && ox + 0x1d > y) {
          vga.cel(Wk, 0, 0x1e - ox + x, dy + y - oy, true);
        }
        yield;
        frames += 1;
        vga.copy(Wk, S, 0x1e, dy, 0x1d, 0x1d, ox, oy - 0x11);
        vga.copy(Wk, S, 0x82, 0x14, 0x1d, 0x1d, x, y - 0x11);
        }
        ox = x;
        oy = y;
        const down = input.buttons & 1;
        if (!down) {
          if (state === 1) sounds.fx(5, 0x14);
          state = 0;
          input.speed(8);
        }
        // 2690: the press puts the pointer at the wire's end (0000:0DCA) and
        // slows it. Following the cursor, the page cannot move it: a press
        // takes the wire up only within a few pixels of its end.
        const grab = original || (Math.abs(x - penX) <= GRAB && Math.abs(y - penY) <= GRAB);
        if (down && state === 0 && grab) {
          sounds.fx(5, 0x14);
          state = 1;
          input.setPos(penX, penY);
          input.speed(0x20);
        } else if (state === 1 && down && !(x === penX && y === penY)) {
          if (x < MAZE_X || x >= 0x11c || y < MAZE_Y || y >= 0x87) state = 2;   // off the board
          else {
            try {
              state += wire(x, y);
            } catch (e) {
              if (!(e instanceof Goal)) throw e;
              return { ...result, BBACK_1: Math.floor(frames / 0x46), BBACK_2: mistakes };
            }
            if (state === 2) mistakes += 1;
          }
        }
        if (state === 2) {                    // 2714: fx 5 and its note off at once
          sounds.fx(5, 5, 0);
          input.latch();
        }
      }
      return { ...result, BBACK_1: Math.floor(frames / 0x46), BBACK_2: mistakes };   // 2726
    }

    return g.run(game);
  },
};
