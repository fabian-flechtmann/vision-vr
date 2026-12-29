// The Algenautomat (`exec berufe 0`), BERUFE.EXE 02DD:0991 and the routines
// it runs, 02DD:016C..0A8F, followed line for line. The variables keep their
// addresses in DS (1198) as names.
//
// Take algae from the tray on the right, drop them in the hopper; each load
// grows the pile in the press (at most 4). The lever presses the pile into a
// brick, which rides the belt to the QC check: a brick of one load counts
// against BERUF_2, one of three against BBACK_2, anything else -- or one no
// longer wanted -- drops off the belt. The game ends when both quotas are
// met, or with Esc (BREAK 1). Nothing else is written: the room script pays
// for the quotas it set (04200501, hot 33).

import { startGame } from './lib-game.js';
import { host } from './vga.js';

// DS:008B: a brick's height offset on the belt, by its size (1..4).
const BRICK_Y = [0, 6, 4, 3, 1];
// DS:009B, 009F, 00A3: the pile in the press by its size (1..4): the
// rows of the falling algae to restore, and where the pile cel goes.
const PILE_ROWS = [0, 0x12, 0x10, 0x08, 0x05];
const PILE_X = [0, 0x7e, 0x7e, 0x7d, 0x7d];
const PILE_Y = [0, 0x68, 0x64, 0x5c, 0x59];
// DS:00E5: the red of colours 68h..6Fh, a light running along them (0A65).
const RUNNER = [0x28, 0x28, 0x28, 0x28, 0x28, 0x28, 0x28, 0x37, 0x28, 0x28, 0x28, 0x28, 0x28, 0x28, 0x28];

export const algomat = {
  async start(args) {
    const { params } = args;
    // C634 "PUTMAT": PUTMAT.PAL to the DAC, PUTMAT.PIC into the picture;
    // RFUNTERW.CMF (D24D).
    const g = await startGame(args, { song: 'rfunterw', pit: 200, picture: 'putmat', banks: { bank: 'algomat.gra' } });   // PIT 0 C8C8h: 09B3
    const { vga, debug, music, sounds, result, toggles } = g;
    vga.cels = g.banks.bank;
    const { pic: P, work: Wk, screen: S } = vga;

    const v = {
      0x90: 0, 0x92: 0, 0x94: 0, 0x96: 0, 0x98: 0, 0x9a: 0,
      0xa8: 1, 0xaa: 0, 0xac: 0, 0xae: 0, 0xb0: 0, 0xf4: 0,
      0x2336: 0, 0x2338: 0, 0x233a: 0, 0x233c: 0,
    };

    debug.vars = v;

    // 016C: the machine at rest, on the picture and then the screen.
    vga.cel(P, 6, 0x4c, 0x77, false);         // QC lights off
    vga.cel(P, 8, 0x4c, 0x7e, false);
    vga.cel(P, 10, 0xd2, 0x70, false);        // the press's lamp off
    vga.copy(P, Wk, 0x2a, 0x84, 0x28, 8, 0, 0);
    vga.cel(P, 0x21, 0x2a, 0x84, true);       // the belt's front, for now
    vga.cel(P, 2, 0x1e, 0x86, false);         // the two wheels
    vga.cel(P, 2, 0x56, 0x86, false);
    vga.cel(P, 0x18, 0x71, 0x53, false);      // the press, empty
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7
    vga.copy(Wk, P, 0, 0, 0x28, 8, 0x2a, 0x84);

    // 0991: the quotas, at most 99 each, on the monitor.
    v[0x2336] = Math.min(99, Math.max(0, Number(params.BERUF_2) || 0));
    v[0x2338] = Math.min(99, Math.max(0, Number(params.BBACK_2) || 0));
    const digits = () => {
      const t = `${String(v[0x2336]).padStart(2, '0')}:${String(v[0x2338]).padStart(2, '0')}`;
      return [t.charCodeAt(0) - 14, t.charCodeAt(1) - 14, t.charCodeAt(3) - 14, t.charCodeAt(4) - 14];
    };
    {
      const [a, b, c, d] = digits();
      vga.cel(S, a, 0x49, 0x59, true);
      vga.cel(S, b, 0x50, 0x59, true);
      vga.cel(S, c, 0x49, 0x4d, true);
      vga.cel(S, d, 0x50, 0x4d, true);
    }
    // C7E7: the pointer stays over the machine; 0000:0DCA puts it at 235,91.
    const input = g.input({ x0: 0xa0, x1: 0x120, y0: 0x31, y1: 0x8d }, { x: 0xeb, y: 0x5b });
    // D2F7: the music (RFUNTERW.CMF, loaded by D24D), then D415(9, 5)
    // (0A5A): fx 5 on channel 9, a rhythm voice once the song is in rhythm
    // mode -- the top cymbal, record 20's first operator, held till the
    // game's end (D46E(9)) or E / M cut it.
    music.play(g.tune);
    sounds.fx(9, 5);

    // 01E6: algae falling into the press, one step a turn.
    const fall = () => {
      switch (v[0x90]) {
        case 3: vga.cel(S, 12, 0xa9, 0x38, true); break;
        case 4:
          vga.copy(P, Wk, 0x97, 0x33, 0x27, 0x13, 0, 0);
          vga.cel(Wk, 13, 0, 0, false);
          vga.copy(Wk, S, 0, 0, 0x27, 0x13, 0x97, 0x33);
          break;
        case 5:
          vga.cel(S, 14, 0x88, 0x3b, false);
          vga.restore(0x97, 0x33, 0x16, 0x0d, 0x97, 0x33);
          break;
        case 6:
          vga.cel(S, 15, 0x85, 0x54, true);
          vga.restore(0x88, 0x3b, 0x10, 0x0a, 0x88, 0x3b);
          break;
        case 7: {
          v[0x92] += 1;
          if (v[0x92] === 5) v[0x92] = 4;
          const si = v[0x92];
          vga.restore(0x85, 0x54, 0x0c, PILE_ROWS[si], 0x85, 0x54);
          vga.cel(S, si + 15, PILE_X[si], PILE_Y[si], false);
          v[0x90] = 0;
          return;
        }
        default: break;
      }
      v[0x90] += 1;
    };

    // 02C7: the press, by its step counter [94] (table 02DD:03A2).
    const press = () => {
      const si = v[0x92];
      const chamber = () => {               // 0325
        vga.cel(Wk, 0x19, 0, 0, false);
        if (si) vga.cel(Wk, si + 0x13, 0x12, 6, false);
        vga.copy(Wk, S, 0, 0, 0x30, 0x22, 0x71, 0x53);
      };
      switch (v[0x94]) {
        case 1:                               // 02F0
          sounds.fx(5, 7, 48);                // D415(5, 7), cut by 0365 48 retraces on
          vga.cel(S, 0x0b, 0xd2, 0x70, false);
          vga.cel(P, 0x0b, 0xd2, 0x70, false);
          vga.cel(S, 0x1b, 0xaa, 0x69, false);
          vga.cel(P, 0x1b, 0xaa, 0x69, false);
          break;
        case 7: chamber(); break;
        case 12:                              // 0350
          v[0x233c] = si;
          v[0x92] = 0;
          vga.cel(S, 0x1a, 0x71, 0x53, false);
          break;
        case 17:                              // 0365
          sounds.stop(5);                     // D46E(5): whatever is on 5
          v[0x96] = 0x6e;
          vga.cel(S, 0x1c, 0xaa, 0x69, false);
          vga.cel(P, 0x1c, 0xaa, 0x69, false);
          break;
        case 22: chamber(); break;
        case 27: vga.cel(S, 0x18, 0x71, 0x53, false); break;   // 0321
        case 62:                              // 037E
          vga.cel(S, 0x0a, 0xd2, 0x70, false);
          vga.cel(P, 0x0a, 0xd2, 0x70, false);
          v[0x94] = 0;
          return;
        default: break;
      }
      v[0x94] += 1;
    };

    // 03BE: the brick riding from the press to the QC check.
    const ride = () => {
      const si = v[0x96];
      const di = v[0x233c];
      v[0x96] -= 1;
      vga.copy(P, Wk, si, 0x78, 0x1b, 0x0c, 0, 0);
      vga.cel(Wk, di + 0x1c, 0, BRICK_Y[di], false);
      if (si > 0x54) vga.copy(P, Wk, 0x6e, 0x78, si - 0x53, 0x0c, 0x6e - si, 0);
      vga.copy(Wk, S, 0, 0, 0x1b, 0x0c, si, 0x78);
      if (si !== 0x30) return;
      sounds.fx(5, 0x22);                     // D415(5, 22h)
      v[0x96] = 0;
      v[0x233a] = di;
      if (di === 1 && v[0x2336]) {
        v[0x2336] -= 1;
        v[0x98] = 1;
        vga.cel(S, 7, 0x4c, 0x77, false);     // green
      } else if (di === 3 && v[0x2338]) {
        v[0x2338] -= 1;
        v[0x98] = 1;
        vga.cel(S, 7, 0x4c, 0x77, false);
      } else {
        v[0x9a] = 1;
        vga.cel(S, 9, 0x4c, 0x7e, false);     // red
        vga.cel(P, 9, 0x4c, 0x7e, false);
      }
      // 047A: the monitor again.
      vga.fill(Wk, 0, 0, 0x0e, 0x16, 0x48);
      const [a, b, c, d] = digits();
      vga.cel(Wk, a, 0, 0x0d, true);
      vga.cel(Wk, b, 7, 0x0d, true);
      vga.cel(Wk, c, 0, 1, true);
      vga.cel(Wk, d, 7, 1, true);
      vga.copy(Wk, S, 0, 0, 0x0e, 0x16, 0x49, 0x4c);
    };

    // 04F7: a good brick leaving to the left.
    const away = () => {
      const si = 0x30 - v[0x98];
      const di = v[0x233a];
      v[0x98] += 1;
      vga.copy(P, Wk, si, 0x78, 0x1b, 0x0c, 0, 0);
      vga.cel(Wk, di + 0x1c, 0, BRICK_Y[di], false);
      if (si < 0) vga.copy(Wk, S, -si, 0, si + 0x1b, 0x0c, 0, 0x78);
      else vga.copy(Wk, S, 0, 0, 0x1b, 0x0c, si, 0x78);
      if (si === -0x1a) v[0x98] = 0;
      if (si === 0x14) vga.cel(S, 6, 0x4c, 0x77, false);
    };

    // 0569: a bad one dropping behind the belt.
    const drop = () => {
      const si = v[0x9a];
      if (si >= 0x14) vga.cel(P, 8, 0x4c, 0x7e, false);
      vga.copy(P, Wk, 0x2a, 0x78, 0x28, 0x18, 0, 0);
      vga.cel(Wk, v[0x233a] + 0x1c, 6, BRICK_Y[v[0x233a]] + si, false);
      if (si > 0x14) vga.cel(Wk, 0x21, 0, 0x0c, true);
      vga.copy(Wk, S, 0, 0, 0x28, 0x18, 0x2a, 0x78);
      v[0x9a] += 2;
      if (si >= 0x1d) v[0x9a] = 0;
    };

    // 0A65: colours 68h..6Fh, the light one place on.
    const runner = () => {
      v[0xf4] = (v[0xf4] - 1) & 0xffff;
      const si = v[0xf4] & 7;
      for (let k = 0; k < 8; k++) {
        vga.dac[(0x68 + k) * 3] = RUNNER[si + k];
        vga.dac[(0x68 + k) * 3 + 1] = 0;
        vga.dac[(0x68 + k) * 3 + 2] = 0;
      }
    };

    // 05D3: one turn a retrace, in three phases.
    let x = input.x;                           // di, si
    let y = input.y;
    debug.pointer = () => ({ x, y, hand: v[0xac], buttons: input.buttons });
    const turn = () => {
      v[0xa8] += 1;
      if (v[0xa8] === 3) v[0xa8] = 0;
      if (v[0xa8] === 1) {
        if (v[0x90]) fall();
        if (v[0x94]) press();
        if (v[0x96]) ride();
        if (v[0x98]) away();
        if (v[0x9a]) drop();
      } else if (v[0xa8] === 2) {
        v[0xaa] -= 1;
        if (v[0xaa] === -1) v[0xaa] = 7;
        runner();
        const wheel = (v[0xaa] >> 1) + 2;
        vga.cel(S, wheel, 0x1e, 0x86, false);
        vga.cel(S, wheel, 0x56, 0x86, false);
      } else if (!v[0x90]) {
        if (pointer()) return true;
      }
      if (host.own && host.pointer) host.pointer.t = performance.now();   // (its hand held still meanwhile, as the original's: the host's kept)
      return v[0x2336] + v[0x2338] === 0;
    };

    // 0619..08E1: the pointer and the clicks.
    const pointer = () => {
      const ox = x;
      const oy = y;
      x = input.x;                            // read before the key: an
      y = input.y;                            // arrow shows next turn
      input.latch();
      const k = input.key();
      if (k !== null && input.handle(k, toggles)) {
        result.BREAK = 1;                     // CC44("BREAK", 1)
        return true;
      }
      const hand = v[0xac];                   // 1: holding algae
      const dyOld = oy < y ? 0 : 0x20;
      // (a host drawing the pointer itself -- VR's game room, vga.js `host.own`: the hand, empty (cel 0) or holding
      // algae (cel 1), handed to it, not drawn here, nothing under it put back -- over the whole back wall, the
      // counters beside the window not erased; drawn where the original draws it against its point (cel 0 at x,
      // y - 13h; cel 1 at x - 6, y - 14h: the full hand's fist where the empty one's was, its algae hanging left) --
      // its zones laid out for that point, the empty hand's left edge 19 rows down. The host's pointer the empty
      // hand's fingertips, just left of the fingers at the fist's top left, cel 0's (3, 7) -- the game's point that far
      // from them (`host.aim`), the same for both hands: no jump between them, one click point (the user's)
      if (host.own) {
        host.pointer = { cel: vga.cels[hand ? 1 : 0], n: hand ? 1 : 0, dac: vga.dac, ox: hand ? -6 : 0, oy: hand ? -0x14 : -0x13, t: performance.now() };
        host.aim = { dx: 0 - 3, dy: 0x13 - 7 };
      } else if (!hand) {
        vga.copy(P, Wk, ox - 6, oy - 0x13, 0x25, 0x20, 0x8c, dyOld);
        vga.copy(P, Wk, x, y - 0x13, 0x1e, 0x20, 0xe6, 0x1e);
        vga.cel(Wk, 0, 0xe6, 0x1e, true);
        if (ox - 0x26 < x && ox + 0x20 > x && oy - 0x20 < y && oy + 0x20 > y) {
          vga.cel(Wk, 0, 0x92 - ox + x, dyOld - oy + y, true);
        }
        vga.copy(Wk, S, 0xe6, 0x1e, 0x1e, 0x20, x, y - 0x13);
        vga.copy(Wk, S, 0x8c, dyOld, 0x25, 0x20, ox - 6, oy - 0x13);
      } else {
        vga.copy(P, Wk, ox - 6, oy - 0x14, 0x25, 0x20, 0x8c, dyOld);
        vga.copy(P, Wk, x - 6, y - 0x14, 0x25, 0x20, 0xe6, 0x1e);
        vga.cel(Wk, 1, 0xe6, 0x1e, true);
        if (ox - 0x26 < x && ox + 0x26 > x && oy - 0x20 < y && oy + 0x20 > y) {
          vga.cel(Wk, 1, 0x8c - ox + x, dyOld - oy + y, true);
        }
        vga.copy(Wk, S, 0xe6, 0x1e, 0x25, 0x20, x - 6, y - 0x14);
        vga.copy(Wk, S, 0x8c, dyOld, 0x25, 0x20, ox - 6, oy - 0x14);
      }
      if (!hand && v[0xb0]) {                 // 0722: dropped last turn
        v[0xb0] = 0;
        v[0x90] = 1;
      }
      const down = input.buttons & 1;
      if (down && !v[0xae]) {
        if (!hand) {
          if (x >= 0xf0 && y >= 0x7b && y <= 0x86) v[0xac] = 1;            // the tray
          if (x >= 0xaa && x <= 0xbc && y >= 0x73 && y <= 0x80             // the lever
              && v[0x92] && !v[0x94] && v[0x96] < 0x3c) v[0x94] = 1;
        } else {
          if (x >= 0xf0 && y >= 0x71 && y <= 0x86) v[0xac] = 0;            // back
          if (x >= 0xd6 && x <= 0xec && y >= 0x59 && y <= 0x6d) {          // the hopper
            v[0xac] = 0;
            v[0xb0] = 1;
          }
        }
      }
      if (down && !v[0xae]) v[0xae] = 1;
      if (!down) v[0xae] = 0;
      return false;
    };

    // The loop ends when the quotas are met (097F) -- at once if none is
    // set -- or on Esc; main then stops the music and silences channels 5
    // and 9 (02DD:010A..0114) and writes ROCKVAR.DAT (CD4A).
    return g.runFrames(turn, () => ({ ...result }));
  },
};
