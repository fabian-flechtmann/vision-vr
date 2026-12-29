// Rocktris (GAMES\ROCKTRIS.EXE, the games hall's hot spot 6): a falling-
// block game turned on its side -- the pieces come in at the right and move
// left, the keypad's 4 drops one, 8 and 2 move it up and down, 5 turns it.
// Ported from the unpacked image (tools/extractarcade.py); addresses are
// image offsets in segment 0000 (DS 0B87). docs/arcade/rocktris.md.
//
// Data (DS): the board 0008 (13 bytes a column of the screen, 32 of them),
// the shapes 021C (19 pieces, 16 bytes, shape[p][j * 4 + i]), the turned
// piece 01FC[p], the spawn table 01CF, the sprite offsets 01D6 (x) / 01E9
// (y), the score 035C and the high score 0363 (six ASCII digits each), the
// piece [0746] (13h: none) at x [0744], y [0742], the speed [036A] and its
// count [036C], lines [0370], the timer byte [0372], the cleared rows'
// first [036E] and flags 0374.

import { startArcade, gfx, addScore as addScoreAt } from './lib-arcade.js';

const A000 = 0xa000;
const BG = 0x00fa;              // [03B2]: the playfield picture in the image
const NONE = 0x13;

export const port = {
  async start(args) {
    const g = await startArcade(args, 'rocktris');
    const { mem, ds, screen, keys, pit, music } = g;
    const work = ds.u16(0x3b4);                   // [03B4], past the stack (0C3B)
    const bg = ds.u16(0x3b2);                     // [03B2] = 00FA
    const i16 = (o) => ds.s16(o);
    const set = (o, v) => ds.w16(o, v);
    const sprite = (dst, y, x, n) => gfx.sprite(mem, dst, ds.u16(0x74c), y, x, n);
    const fill = (seg, color, h, w, y, x) => gfx.fill(mem, seg, color, h, w, y, x);
    const div7 = (v) => Math.trunc(v / 7);        // idiv by 7 after cwd
    const p = () => ds.u16(0x746);
    const shape = (piece, k) => ds.u8(0x21c + ((piece << 4) & 0xffff) + k);

    if (args.debug) {
      args.debug.vars = {
        get piece() { return p(); }, get x() { return i16(0x744); }, get y() { return i16(0x742); },
        get speed() { return i16(0x36a); }, get lines() { return i16(0x370); },
        get score() { return ds.str(0x35c); }, get high() { return ds.str(0x363); },
        get board() { const rows = []; for (let r = 0; r < 32; r++) { let s = ''; for (let c = 0; c < 13; c++) s += ds.u8(8 + r * 13 + c) ? '#' : '.'; rows.push(s); } return rows; },
        get pitCount() { return pit.count; },
      };
    }

    // 001A: VGA (int 10h 1A00h) -- the page always has it; mode 13h only
    // if the screen is not in it already, which from ROCK.EXE it is, so
    // nothing is cleared. The sprite bank [074C] 09BA; the DAC, all 256
    // from DS:03DC (0BFE: int 10h 1012h).
    set(0x74c, 0x09ba);
    screen.setDac(0, 0x100, ds.seg, 0x3dc);

    // 00C9: the six digits at far src added into the score 035C, with carry.
    const addScore = (src) => addScoreAt(ds, 0x35c, src);   // (lib-arcade.js addScore)

    // 006B: the high score (y 6Eh) and the score (77h) as digit sprites.
    const scores = () => {
      for (let si = 0, di = 0x111; di !== 0x12f; si++, di += 5) {
        sprite(A000, 0x6e, di, (ds.u8(0x363 + si) - 0x1b) & 0xffff);
        sprite(A000, 0x77, di, (ds.u8(0x35c + si) - 0x1b) & 0xffff);
      }
    };

    // 0107: the score through the work buffer: the background under it
    // (0046), the digits (0127), back to the screen (0050).
    const showScore = () => {
      gfx.copy(mem, work, bg, 0, 0, 7, 0x1e, 0x57, 0x111);
      for (let si = 0, di = 0; di !== 0x1e; si++, di += 5) sprite(work, 0, di, (ds.u8(0x35c + si) - 0x1b) & 0xffff);
      gfx.copy(mem, A000, work, 0x77, 0x111, 7, 0x1e, 0, 0);
    };

    // 01B5 collide(col, row, piece): any square of the piece on a set cell.
    const collide = (col, row, piece) => {
      let cx = ((piece << 4) + 0x21c) & 0xffff;
      let at = (row * 13 + col + 8) & 0xffff;
      for (let i = 0; i < 4; i++, cx++, at += 13) {
        for (let j = 0, si = cx, di = at; j < 4; j++, si += 4, di++) {
          if (ds.u8(si) && ds.u8(di)) return 1;
        }
      }
      return 0;
    };

    // 021D: a new piece at the right, rand() % 7 from 01CF; its result is
    // whether it already collides (the game is over).
    const newPiece = () => {
      set(0x744, 0xce);
      set(0x742, 0x47);
      set(0x746, ds.u8(0x1cf + (g.rand() % 7)));
      if (p() === 1 || p() === NONE) set(0x744, 0xd5);
      return collide(4, p() === 1 ? 0x1d : 0x1c, p());
    };

    // 026F: does it land -- at the left edge, or on a cell -- and then into the board.
    const land = () => {
      set(0x36e, 0xffff);
      const row = div7(i16(0x744) - 10);
      const col = div7(i16(0x742) - 0x2b);
      const x = i16(0x744);
      let lock = false;
      if (x === 0xa && p() === 0) lock = true;
      else if (x === 3 && !(p() & 1)) lock = true;
      else if (x === -4 && (p() & 1)) lock = true;
      else lock = collide(col, row - 1, p()) !== 0;
      if (!lock) return;
      for (let di = 0; di < 4; di++) {
        let si = (row * 13 + col + 8 + di * 13) & 0xffff;
        for (let dx = 0; dx !== 0x10; dx += 4, si++) {
          if (ds.u8(0x21c + ((p() << 4) & 0xffff) + dx + di)) ds.w8(si, 1);
        }
      }
      set(0x746, NONE);
      set(0x36e, row);
    };

    // 0324: full rows among the four landed on -- memcmp with the full row
    // at 020F, its low byte kept (0: full) -- scrolled out on the screen
    // and in the board; 100 a row, and every 10 rows faster.
    const clearRows = () => {
      for (let si = 0; si < 4; si++) {
        const r = i16(0x36e) + si;
        let al = 1;
        if (r >= 0) {
          let diff = 0;
          for (let k = 0; k < 13; k++) { diff = ds.u8(0x20f + k) - ds.u8((r * 13 + 8 + k) & 0xffff); if (diff) break; }
          al = diff & 0xff;
        }
        ds.w8(0x374 + si, al);
      }
      if (ds.u8(0x374) && ds.u8(0x375) && ds.u8(0x376) && ds.u8(0x377)) return;
      const full = (k) => ds.u8(0x374 + k);
      let si = 0;
      while (full(si) !== 0 && si < 4) si++;
      let di = si;
      while (full(si) === 0 && si < 4) si++;
      let n = si - di;                               // [bp-2]
      while (full(si) !== 0 && si < 4) si++;
      const next = si;                               // [bp-4]
      while (full(si) === 0 && si < 4) si++;
      const more = si - next;                        // [bp-6]
      const r0 = i16(0x36e);
      const memcpy = (dst, src, len) => { const t = []; for (let k = 0; k < len; k++) t.push(ds.u8((src + k) & 0xffff)); t.forEach((b, k) => ds.w8((dst + k) & 0xffff, b)); };
      if (next < 4) {
        // 03DC: the rows between two full groups.
        const w = next - di - n;
        gfx.copy(mem, A000, A000, 0x2b, (r0 + di) * 7 + 10, 0x5b, w * 7, 0x2b, (r0 + di + n) * 7 + 10);
        memcpy((r0 + di) * 13 + 8, (r0 + di + n) * 13 + 8, w * 13);
        di = next - n;
        n += more;
      }
      // 045B: everything above, down by n.
      const from = r0 + di;
      const top = from + n;
      gfx.copy(mem, A000, A000, 0x2b, from * 7 + 10, 0x5b, (0x20 - top) * 7, 0x2b, top * 7 + 10);
      memcpy(from * 13 + 8, top * 13 + 8, (0x20 - top) * 13);
      n += more;                                     // 04C6: added again -- the second group counts twice
      for (let k = 0; k < n * 13; k++) ds.w8(((0x20 - n) * 13 + 8 + k) & 0xffff, 0);   // 0D12 setmem
      const w8 = n * 7;
      fill(A000, ds.u16(0x73e), 0x5b, w8, 0x2b, 0xea - w8);
      ds.w8(0x37c, n & 0xff);                        // the hundreds of 0379
      addScore(0x379);
      set(0x370, i16(0x370) + n);
      if (i16(0x370) >= 0xa && i16(0x36a) > 0xa) {
        set(0x36a, i16(0x36a) - 5);
        set(0x370, i16(0x370) - 0xa);
        if (ds.u16(0x3be)) {                         // the music is on: the timer faster
          set(0x372, ds.u16(0x372) - 6); pit.out(ds.u16(0x372) & 0xff);
          set(0x372, ds.u16(0x372) - 6); pit.out(ds.u16(0x372) & 0xff);
        }
      }
    };

    // The piece in colour [0740] -- the background's, so it is wiped -- before it moves.
    const wipe = () => {
      for (let i = 0; i < 4; i++) {
        for (let si = 0, di = 0; di !== 0x1c; si++, di += 7) {
          if (shape(p(), i * 4 + si)) fill(A000, ds.u16(0x740), 7, 7, i16(0x742) + i * 7, i16(0x744) + di);
        }
      }
    };
    // Its sprite, over the squares (0907, 08D2).
    const draw = (piece) => sprite(A000, i16(0x742) + ds.u8(0x1e9 + piece), i16(0x744) + ds.u8(0x1d6 + piece), piece);

    const retrace = function* () { yield; };      // 3DA: the end of one, the start of the next

    // 0568: the game.
    function* play() {
      set(0x36c, i16(0x36a));
      for (;;) {
        mem.w8(0x40, 0x17, mem.u8(0x40, 0x17) | 0x20);   // NumLock on: the keypad gives digits
        yield* retrace();
        wipe();
        if (p() === NONE && newPiece()) {
          sprite(A000, 0x52, 0x4b, 0x14);           // game over
          while (!keys.hit()) yield;
          keys.get();
          return;
        }
        set(0x36c, i16(0x36c) - 1);
        if (i16(0x36c) === 0) { set(0x36c, i16(0x36a)); set(0x744, i16(0x744) - 7); }
        let dropping = false;
        if (keys.hit()) {
          let k = keys.get();
          if (k & 0xff) k &= 0xff;
          const x = () => i16(0x744);
          const y = () => i16(0x742);
          if (k === 0x1b) return;
          if (k === 0x38 || k === 0x4800) {                  // 0689: up
            if (y() > 0x2b || (y() === 0x2b && !(p() & 1))) {
              if (!collide(div7(y() - 0x32), div7(x() - 10), p())) set(0x742, y() - 7);
            }
          } else if (k === 0x32 || k === 0x5000) {           // 06D2: down
            let ok = y() < 0x6a;
            if (!ok) ok = (p() !== 1 && y() === 0x6a) || (p() === 0 && y() === 0x71);
            if (ok && !collide(div7(y() - 0x24), div7(x() - 10), p())) set(0x742, y() + 7);
          } else if (k === 0x35) {                           // 0728: turn
            let go = false;
            if (y() >= 0x2b && y() <= 0x6a) go = true;
            else if (y() === 0x71 && p() !== 0) go = true;
            if (go && !collide(div7(y() - 0x2b), div7(x() - 10), ds.u8(0x1fc + p()))) {   // 074A
              if (!(p() === 1 && x() > 0xce)) {
                set(0x746, ds.u8(0x1fc + p()));                                      // 0785
              } else if (y() === 0x24 && p() < 0x11 && !(p() & 1)) {
                // 0795..: a long piece at the right turned with a nudge. Only
                // piece 1 gets here, and it is odd, so this never runs.
                if (!collide(div7(y() - 0x32), div7(x() - 10), ds.u8(0x1fc + p()))) {
                  set(0x742, y() + 7); set(0x746, ds.u8(0x1fc + p()));
                } else if (y() === 0x71 && p() === 0
                    && !collide(div7(y() - 0x24), div7(x() - 10), ds.u8(0x1fc + p()))) {
                  set(0x742, y() - 7); set(0x746, ds.u8(0x1fc + p()));
                }
              }
            }
          } else if (k === 0x34 || k === 0x4b00) {           // 0847: drop
            dropping = true;
          }
        }
        if (dropping) {
          // 0847: wipe, land or move left, 10 points a step, until it lands.
          for (;;) {
            yield* retrace();
            wipe();
            const was = p();
            land();
            if (p() !== NONE) set(0x744, i16(0x744) - 7);
            addScore(0x38f);
            draw(was);
            if (p() === NONE) { clearRows(); break; }
          }
          continue;
        }
        // 0907: draw, land; 5 points for a landing, and the rows.
        draw(p());
        land();
        if (p() === NONE) { addScore(0x396); clearRows(); }
        showScore();
      }
    }

    function* game() {
      // 094F main: the command tail (`nosound`: no music), the high score
      // from SAVE\ROCKTRIS.SCR (6 bytes to 0363), srand(0040:006C), the
      // picture, the first piece, the song, the title, the game.
      const saved = g.score.read();
      if (saved) for (let i = 0; i < 6; i++) ds.w8(0x363 + i, saved.charCodeAt(i) & 0xff);
      g.srand(mem.u16(0x40, 0x6c));
      // 00A7: the playfield picture, rows 32..143, then the scores.
      for (let i = 0; i < 0x8c00; i++) mem.w8(A000, 0x2800 + i, mem.u8(BG, i));
      scores();
      set(0x740, mem.u8(BG, 0x1914));
      set(0x73e, mem.u8(BG, 0x259e));
      newPiece();
      if (g.sound) {
        // 0A96: FXDRIVER there, the song handed to it; PIT 0 to 0; start.
        set(0x3be, 1);
        pit.out(0); pit.out(0);
        music.start();
      }
      // 015E: the title over the board until a key.
      gfx.copy(mem, work, A000, 0, 0, 0xc, 0x45, 0x5e, 0x57);
      sprite(A000, 0x5e, 0x57, 0x13);
      while (keys.hit()) keys.get();
      while (!keys.hit()) yield;
      keys.get();
      gfx.copy(mem, A000, work, 0x5e, 0x57, 0xc, 0x45, 0, 0);
      yield* play();
      // 0A02: a better score is written back.
      const score = ds.str(0x35c);
      const high = ds.str(0x363);
      const better = score > high;
      if (better) g.score.write(score);
      return { score: Number(score), high: Number(better ? score : high), record: better };
    }

    return g.run(game);
  },
};
