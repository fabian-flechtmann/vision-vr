// The Platinen (`exec berufe 3`), BERUFE.EXE 02DD:313B and the routines it
// runs, 02DD:27AE..313A, followed line for line; variables keep their DS
// addresses as names, the level tables come from the data segment.
//
// Solder a circuit board: `PLAT<level+1>.GRA` (`BERUF_3` 0..8) has pads
// ([2390], x y) and the links between them ([238E], pad numbers from 1).
// Press on a pad and drag along a link: the trace grows from the pad
// towards the pointer (the mouse slowed to a third meanwhile), and reaching
// the pad at its other end solders it. Leaving the link's corridor, or
// letting go before the end, is a mistake and takes the trace away. Letting
// go over the "done" corner (x 78..106, y from 129) ends it: BBACK_1 the
// mistakes, BBACK_2 the links left, BBACK_3 the seconds; Esc writes the same
// with BREAK 1.

import { startGame, originalMouse } from './lib-game.js';
import { host } from './vga.js';

const BOARD_X = 0x7b;
const BOARD_Y = 0x2c;

export const platine = {
  async start(args) {
    const { params } = args;
    const level = Number(params.BERUF_3) || 0;   // 27B7
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putplat', banks: { plat: `plat${level + 1}.gra`, hand: 'phand.gra' }, pointer: true,
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16, s16, w16 } = g.seg;

    const { pic: P, work: Wk, screen: S } = vga;
    // 313B: C7D8 (the ramp), C634 "PUTPLAT".
    // 27AE: the board and its picture of the circuit; the level's tables.
    vga.cels = g.banks.plat;
    vga.cel(P, 0, BOARD_X, BOARD_Y, true);
    vga.cel(P, 1, 0x24, 0x4e, true);
    w16(0x2392, u16(0x858 + 2 * level));      // pads, links
    w16(0x2390, u16(0x86a + 2 * level));
    w16(0x238e, u16(0x87c + 2 * level));
    vga.move(S, 0, P, 0, 0xfa00);
    const handCels = g.banks.hand;         // PHAND.GRA
    vga.cels = handCels;

    const pads = () => u8(0x2392);
    const links = () => u8(0x2393);
    const pad = (i) => ({ x: u8(u16(0x2390) + 2 * i), y: u8(u16(0x2390) + 2 * i + 1) });
    const linkAt = (e) => u16(0x238e) + 2 * e;

    // C7E7, 0000:0DCA.
    // Relative and slowed while drawing only with ?mouse=original (lib-game).
    const input = g.input({ x0: 0, x1: 0x122, y0: 0x23, y1: 0x8f }, { x: 0xa0, y: 0x5a }, { x: 0, y: 0 }, originalMouse());
    input.step = 2;                           // [1EEA] (2DCA)
    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7

    let frames = 0;                           // [8B4]
    let mistakes = 0;                         // [8B2]
    let soldered = 0;                         // [8B8]
    debug.vars = {
      level, get pads() { return pads(); }, get links() { return links(); },
      get soldered() { return soldered; }, get mistakes() { return mistakes; }, get frames() { return frames; },
      get pointer() { return { x: input.x, y: input.y }; },
      get done() { return [...ds.slice(0x88e, 0x88e + links())]; },
      padAt: (i) => { const p = pad(i); return { x: p.x + BOARD_X + 2, y: p.y + BOARD_Y + 2 }; },
    };

    // 2839: the pad under the pointer, the last first; -1 for none.
    const padHere = () => {
      const px = s16(0x8ae);
      const py = s16(0x8b0);
      for (let i = pads() - 1; i >= 0; i--) {
        const p = pad(i);
        if (p.x + 0x7b <= px && p.x + 0x7f >= px && p.y + 0x2c <= py && p.y + 0x30 >= py) return i;
      }
      return -1;
    };
    // The two ends of link e, the upper left one first (2961 and others).
    const ends = (e) => {
      let a = pad(u8(linkAt(e)) - 1);
      let b = pad(u8(linkAt(e) + 1) - 1);
      if (a.x > b.x || a.y > b.y) [a, b] = [b, a];
      return [a, b];
    };
    // 2895: the link from pad n whose corridor the pointer is in (turning
    // the link round in the table so that n comes first).
    const linkHere = (n) => {
      const px = s16(0x8ae);
      const py = s16(0x8b0);
      for (let e = links() - 1; e >= 0; e--) {
        const at = linkAt(e);
        if (u8(at + 1) === n + 1) { const t = ds[at]; ds[at] = ds[at + 1]; ds[at + 1] = t; }
        if (u8(at) !== n + 1) continue;
        let p = pad(u8(at + 1) - 1);
        let q = pad(n);
        if (p.x > q.x || p.y > q.y) [p, q] = [q, p];
        if (p.x + 0x7b <= px && q.x + 0x7f >= px && p.y + 0x2c <= py && q.y + 0x30 >= py) return e;
      }
      return -1;
    };
    // 2961 / 29F2: keep the corridor's picture in the work buffer at 200,0,
    // and put it back.
    const keep = (e) => {
      const [a, b] = ends(e);
      vga.copy(P, Wk, a.x + 0x7b, a.y + 0x2b, b.x - a.x + 5, b.y - a.y + 5, 0xc8, 0);
    };
    const unsolder = (e) => {
      const [a, b] = ends(e);
      vga.copy(Wk, P, 0xc8, 0, b.x - a.x + 5, b.y - a.y + 5, a.x + 0x7b, a.y + 0x2b);
      vga.copy(Wk, S, 0xc8, 0, b.x - a.x + 5, b.y - a.y + 5, a.x + 0x7b, a.y + 0x2b);
    };
    // 10F9:007E and 0048: a line down (len > 0) or up, right or left. A
    // vertical one of length 0 wraps its counter and runs 65536 times.
    const vline = (x, y, len, c) => {
      let di = (y * 320 + x) & 0xffff;
      const step = len > 0 ? 320 : -320;
      const n = len === 0 ? 0x10000 : Math.abs(len);
      for (let i = 0; i < n; i++) { vga.put(P, di, c); di = (di + step) & 0xffff; }
    };
    const hline = (x, y, len, c) => {
      let di = (y * 320 + x) & 0xffff;
      const step = len > 0 ? 1 : -1;
      for (let i = 0; i < Math.abs(len); i++) { vga.put(P, di, c); di = (di + step) & 0xffff; }
    };
    // 2ABD: the trace from pad n towards (x, y), along its column if the
    // pointer is in it, else along its row, into the picture; then the
    // screen, and the hand on it.
    function* trace(n, y, x) {
      const p = pad(n);
      const si = p.x + 0x7c;
      const di = p.y + 0x2c;
      if (si - 1 <= x && si + 3 >= x) {
        if (y < di) {
          vline(si, di - 1, y - di, 0x13); vline(si + 1, di - 1, y - di, 0x17); vline(si + 2, di - 1, y - di, 0x13);
          yield;
          vga.restore(si, y, 4, di - y, si, y);
        } else {
          vline(si, di + 3, y - di - 3, 0x13); vline(si + 1, di + 3, y - di - 3, 0x17); vline(si + 2, di + 3, y - di - 3, 0x13);
          yield;
          vga.restore(si, di + 3, 4, y - di - 3, si, di + 3);
        }
      } else if (x < si) {
        hline(si - 1, di, x - si, 0x13); hline(si - 1, di + 1, x - si, 0x17); hline(si - 1, di + 2, x - si, 0x13);
        yield;
        vga.restore(x, di, si - x + 1, 3, x, di);
      } else {
        hline(si + 3, di, x - si - 3, 0x13); hline(si + 3, di + 1, x - si - 3, 0x17); hline(si + 3, di + 2, x - si - 3, 0x13);
        yield;
        vga.restore(si + 3, di, x - si - 2, 3, si + 3, di);
      }
      if (!host.own) vga.cel(S, 0, s16(0x8ae), s16(0x8b0) - 0x13, true);   // (the host's own: not drawn here)
      frames += 1;
    }
    // 2D0D: whether the pointer is on link e's other end from pad n.
    const atOtherEnd = (n, e) => {
      const at = linkAt(e);
      const other = u8(at) === n + 1 ? u8(at + 1) : u8(at);
      return padHere() === other - 1;
    };
    // 2D4D: the whole trace between pads a and b, from the upper left one.
    function* solder(a, b) {
      const p = pad(a);
      const q = pad(b);
      if (p.x < q.x || (p.x === q.x && p.y < q.y)) yield* trace(a, q.y + 0x2c, q.x + 0x7c);
      else if (p.x > q.x || p.y > q.y) yield* trace(b, p.y + 0x2c, p.x + 0x7c);
    }

    // 2DC4: the loop.
    function* game() {
      let drawing = 0;                        // bp-2
      let pressed = 0;                        // bp-4
      for (;;) {
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) { result.BREAK = 1; break; }
        const si = input.x;
        const di = input.y;
        const ox = s16(0x8ae);
        const oy = s16(0x8b0);
        // (a host drawing the pointer itself -- VR's game room, vga.js `host.own`: the soldering hand (PHAND cel 0 at
        // x, y - 13h) over the board, 2 pixels round it -- the original's from x 115 on, over half the screen -- else
        // the EXE's arrow (at x, y - 3), handed to it, neither drawn here nor what was under them put back -- the
        // traces are in the picture and on the screen both: the user's)
        if (host.own) {
          const B = g.banks.plat[0], onBoard = B && si >= BOARD_X - 2 && si <= BOARD_X + B.w + 1 && di >= BOARD_Y - 2 && di <= BOARD_Y + B.h + 1;
          // (the host's pointer the iron's tip, the cel's (0, 18) -- the game's point a row under it, as the original
          // draws the hand (its tip a row over the point): the pads' and the corridors' tests (5 rows, from the pad's
          // top) then centred on the tip, the user's)
          host.pointer = onBoard ? { cel: handCels[0], n: 'hand', dac: vga.dac, ox: 0, oy: -0x13, t: performance.now() }
            : { cel: vga.pointerCels[0], n: 'arrow', dac: vga.dac, ox: 0, oy: -3, t: performance.now() };
          host.aim = onBoard ? { dx: 0, dy: 1 } : { dx: 0, dy: 0 };
          yield;
          frames += 1;
        } else if (si >= 0x73 || ox >= 0x73) {
          vga.copy(P, Wk, ox, oy - 0x13, 0x1e, 0x20, 0x28, 0x20);
          vga.copy(P, Wk, si, di - 0x13, 0x1e, 0x20, 0x82, 0x1e);
          if (si >= 0x73) vga.cel(Wk, 0, 0x82, 0x1e, true);
          else vga.pointer(Wk, 0, 0x82, 0x2e);      // C78E
          if (ox - 0x20 < si && ox + 0x20 > si && oy - 0x20 < di && oy + 0x20 > di) {
            if (si >= 0x73) vga.cel(Wk, 0, 0x28 - ox + si, 0x20 - oy + di, true);
            else vga.pointer(Wk, 0, 0x28 - ox + si, 0x30 - ox + di);   // (x for y)
          }
          yield;
          frames += 1;
          vga.copy(Wk, S, 0x28, 0x20, 0x1e, 0x20, ox, oy - 0x13);
          vga.copy(Wk, S, 0x82, 0x1e, 0x1e, 0x20, si, di - 0x13);
        } else {
          yield;
          frames += 1;
          vga.restore(ox, oy - 3, 0x10, 0x10, ox, oy - 3);
          vga.pointer(S, 0, si, di - 3);             // C769
        }
        w16(0x8ae, si);
        w16(0x8b0, di);
        const down = input.buttons & 1;
        if (!down && pressed) {
          // 2F55: let go over the corner -- done.
          if (si >= 0x4e && si <= 0x6a && di >= 0x81 && si <= 0x8c) break;
          pressed = 0;
          if (s16(0x8bc) !== -1) {
            mistakes += 1;
            drawing = 0;
            input.speed(8);
            unsolder(s16(0x8bc));
            sounds.fx(5, 0x16);                   // fx 22
          }
        }
        if (!down) continue;
        if (!pressed) {
          // 2FB2: a press -- on a pad, the trace starts there.
          pressed = 1;
          const n = padHere();
          w16(0x8ba, n);
          if (n < 0) { input.latch(); continue; }
          sounds.fx(5, 0x14);                     // fx 20
          w16(0x8bc, -1);
          drawing = 1;
          ds[0x8be] = 0;
          input.speed(0x18);
          continue;
        }
        if (!drawing) {
          if (ds[0x8be]) { sounds.fx(5, 5, 0); }   // 30EF: fx 5, cut
          continue;
        }
        const from = s16(0x8ba);
        let fail = false;
        if (s16(0x8bc) === -1) {
          if (padHere() === from) continue;
          const e = linkHere(from);
          w16(0x8bc, e);
          if (e === -1) {
            mistakes += 1;
            drawing = 0;
            input.speed(8);
            fail = true;
          } else if (ds[0x88e + e] === 0) {
            keep(e);
            continue;
          } else {
            drawing = 0;                        // 304C: soldered already
            w16(0x8bc, -1);
            input.speed(8);
            sounds.fx(5, 0x14);
            input.latch();
            continue;
          }
        } else if (linkHere(from) !== s16(0x8bc)) {
          mistakes += 1;                        // 306A: out of the corridor
          drawing = 0;
          input.speed(8);
          unsolder(s16(0x8bc));
          fail = true;
        } else if (!atOtherEnd(from, s16(0x8bc))) {
          yield* trace(from, s16(0x8b0), s16(0x8ae));
          continue;
        } else {
          yield* solder(from, padHere());       // 30AC: there
          drawing = 0;
          ds[0x88e + s16(0x8bc)] = 1;
          soldered += 1;
          w16(0x8bc, -1);
          input.speed(8);
          sounds.fx(5, 0x14);
          input.latch();
          continue;
        }
        if (fail) {                             // 3025: fx 5 and its note off
          sounds.fx(5, 5, 0);
          ds[0x8be] = 1;
          input.latch();
        }
      }
      // 30FE
      return { ...result, BBACK_2: links() - soldered, BBACK_1: mistakes, BBACK_3: Math.floor(frames / 0x46) };
    }

    return g.run(game);
  },
};
