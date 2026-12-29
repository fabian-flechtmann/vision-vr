// RockOut (GAMES\ROCKOUT.EXE, the games hall's hot spot 7, "RockOut, der
// Klassiker"): breakout on its side, like Rocktris -- the bricks at the
// left, the bat at the right (x 225) moving up and down, the ball between.
// The bat is the mouse (int 33h: reset, 0Ch a handler for moves and
// buttons, 4 / 7 / 8 position and range); Up / Down move it 4 pixels
// (through int 33h 4, so the mouse agrees), Enter or a button lets the ball
// go, Esc ends. Ported from the unpacked image (tools/extractarcade.py);
// addresses are image offsets in segment 0000 (DS 0AB0), the graphics
// library's in 0117. docs/arcade/rockout.md.
//
// Data (DS): the six levels 0004 (80 bytes each: brick[col * 8 + row], row
// 0 at the bottom), the score 01E4 and the high score 01EB (six ASCII
// digits), the balls [01F2], the ball x [01F4] / y [01F6], the brick hit
// last [01F8], the launch flag [01FA], the bat's bounce table 01FC (8 bytes
// a size), the brick's 10 points 021B, the buffers [025C] = 0B55 (the
// playfield, rows 32..143 of the screen) and [025E] = 1415 (work), the
// mouse: there [0260], x [0261], y [0263], buttons [0265], in pixels
// [0266]; the ball's step counters [05CC] (y) / [05CE] (x) and periods
// [05D0] / [05D2], the slow hits left [05D4], the ball's place on the bat
// [05D6], held [05D8] and the hold timer [05DA]; the hit slots 05DC..05E2,
// the bricks left [05E4], the directions [05E6] (y) / [05E8] (x), the
// ball / bat as drawn [05EA] / [05EC] / [05EE], the big bat [05F0], the
// sprite bank [05F4] = 09F0, the level 05F6 (80 bytes).

import { startArcade, gfx, addScore as addScoreAt } from './lib-arcade.js';

const A000 = 0xa000;
const PIC = 0x0130;             // the playfield picture in the image (00DC, 053E)

export const port = {
  async start(args) {
    const g = await startArcade(args, 'rockout');
    const { mem, ds, screen, keys, pit, music } = g;
    const i16 = (o) => ds.s16(o);
    const u16 = (o) => ds.u16(o);
    const set = (o, v) => ds.w16(o, v);
    const bank = () => u16(0x5f4);
    const sprite = (dst, y, x, n) => gfx.sprite(mem, dst, bank(), y, x, n & 0xffff);   // 0117:0126
    const copy = (dst, src, dy, dx, h, w, sy, sx) => gfx.copy(mem, dst, src, dy, dx, h, w, sy, sx);   // 0117:0073
    const fill = (seg, color, h, w, y, x) => gfx.fill(mem, seg, color, h, w, y, x);           // 0117:0029
    const mouse = g.mouse();
    let level = 0;

    if (args.debug) {
      args.debug.vars = {
        get bat() { return i16(0x263); }, get ballX() { return i16(0x1f4); }, get ballY() { return i16(0x1f6); },
        get balls() { return i16(0x1f2); }, get bricks() { return i16(0x5e4); }, get held() { return i16(0x5d8); },
        get holdTimer() { return i16(0x5da); }, get big() { return i16(0x5f0); }, get level() { return level; },
        get dirX() { return i16(0x5e8); }, get dirY() { return i16(0x5e6); }, get lastHit() { return i16(0x1f8); },
        get score() { return ds.str(0x1e4); }, get high() { return ds.str(0x1eb); },
        get board() { const rows = []; for (let r = 7; r >= 0; r--) { let s = ''; for (let c = 0; c < 10; c++) s += ds.u8(0x5f6 + c * 8 + r) || '.'; rows.push(s); } return rows; },
        get pitCount() { return pit.count; },
      };
    }

    // 0F08 (y, x): the bat's place -- [0263] / [0261] and int 33h 4 (in
    // pixels: [0266] 1, else times 8).
    const mouseSet = (y, x) => {
      set(0x263, y); set(0x261, x);
      const k = ds.u8(0x266) ? 0 : 3;
      mouse.setPos((x << k) & 0xffff, (y << k) & 0xffff);
    };
    // 0F32 (ymax, xmax, ymin, xmin): int 33h 8 and 7, the range.
    const mouseRange = (ymax, xmax, ymin, xmin) => {
      const k = ds.u8(0x266) ? 0 : 3;
      mouse.rangeY((ymin << k) & 0xffff, (ymax << k) & 0xffff);
      mouse.rangeX((xmin << k) & 0xffff, (xmax << k) & 0xffff);
    };

    // 0DBC (from the entry, before main): int 33h 0; there ([0260] = FFh),
    // the handler 0DEA for moves and buttons (mask 1Fh), the position (int
    // 33h 3) divided by 8 -- 0174 puts the bat elsewhere before it counts.
    if (mouse.reset() === 0xffff) {
      ds.w8(0x260, 0xff);
      mouse.handler = (bl, cx, dx) => {       // 0DEA: buttons, y, x as the driver gives them
        ds.w8(0x265, bl); set(0x263, dx); set(0x261, cx);
      };
      set(0x261, mouse.x >> 3);
      set(0x263, mouse.y >> 3);
    }

    // 0021: VGA (int 10h 1A00h) -- the page has it; mode 13h only if the
    // screen is not in it ([05F2] the old mode), which from ROCK.EXE it is.
    // The sprite bank [05F4] 09F0; the DAC, all 256 from DS:026A (0F6E).
    set(0x5f2, 0x13);
    set(0x5f4, 0x09f0);
    screen.setDac(0, 0x100, ds.seg, 0x26a);

    // 01B9: the six digits at far src added into the score 01E4, with carry.
    const addScore = (src) => addScoreAt(ds, 0x1e4, src);   // (lib-arcade.js addScore)

    // 0072: the high score (y 6Eh) and the score (77h) as digit sprites
    // (char - 22h), and a ball (sprite 0Bh) for each ball but the one in play.
    const scores = () => {
      for (let si = 0, di = 0x111; di !== 0x12f; si++, di += 5) {
        sprite(A000, 0x6e, di, ds.u8(0x1eb + si) - 0x22);
        sprite(A000, 0x77, di, ds.u8(0x1e4 + si) - 0x22);
      }
      if (i16(0x1f2) > 1) {
        for (let si = ((u16(0x1f2) << 3) + 0xe8) & 0xffff; si !== 0xf0; si = (si - 8) & 0xffff) sprite(A000, 0x84, si, 0xb);
      }
    };

    // 01F7: the score through the work buffer: the playfield under it
    // (0117:0056, [025C] to [025E]), the digits (017D), back (0060).
    const showScore = () => {
      copy(u16(0x25e), u16(0x25c), 0, 0, 7, 0x1e, 0x57, 0x111);
      for (let si = 0, di = 0; di !== 0x1e; si++, di += 5) sprite(u16(0x25e), 0, di, ds.u8(0x1e4 + si) - 0x22);
      copy(A000, u16(0x25e), 0x77, 0x111, 7, 0x1e, 0, 0);
    };

    // 0117:00DA (011A to [025C]): a sprite drawn whole, 0 included -- not
    // in lib-arcade's gfx.
    const spriteOpaque = (dst, y, x, n) => {
      const b = bank();
      let si = mem.u16(b, (n << 1) & 0xffff);
      let rows = mem.u8(b, si);                                // lodsw: al the height, ah the width
      const w = mem.u8(b, si + 1);
      si += 2;
      const bx = ((y & 0xff) << 8) | ((y >> 8) & 0xff);
      let di = ((bx >> 2) + bx + x) & 0xffff;
      do {
        for (let i = 0; i < w; i++, si++, di++) mem.w8(dst, di, mem.u8(b, si));
        di = (di + 0x140 - w) & 0xffff;
        rows = (rows - 1) & 0xffff;
      } while (rows);
    };

    // 0D5B probe(y, x, n): sprite n over [025E] at x, y; for each of its
    // pixels set, the flag of the colour under it, & 3 (CS:0D56..0D59).
    // Colour 4 & 3 is 0's flag, so the fourth slot's flag CS:0D5A is never
    // set. (It returns with `ret 8` for three words pushed; 0295 leaves
    // with `mov sp, bp` after popping si and di a word off -- harmless.)
    const flags = [0, 0, 0, 0, 0];                           // CS:0D56..0D5A (0D5A stays 0)
    const probe = (y, x, n) => {
      flags[0] = flags[1] = flags[2] = flags[3] = 0;
      const b = bank();
      const es = u16(0x25e);
      let si = mem.u16(b, (n << 1) & 0xffff);
      let ah = mem.u8(b, si);
      const w = mem.u8(b, si + 1);
      si += 2;
      const bx = ((y & 0xff) << 8) | ((y >> 8) & 0xff);
      let di = ((bx >> 2) + bx + x) & 0xffff;
      do {
        for (let i = 0; i < w; i++, si++, di = (di + 1) & 0xffff) {
          if (mem.u8(b, si)) flags[mem.u8(es, di) & 3] = 1;
        }
        di = (di + 0x140 - w) & 0xffff;
        ah = (ah - 1) & 0xff;
      } while (ah);
    };

    // 00DC: the level: the picture into [025C] (0B55, 8C00h bytes), the
    // bricks (type - 1, opaque) into it, counting all but 0 and 6 into
    // [05E4]; then onto the screen at row 32 (A000:2800), the scores.
    const drawLevel = () => {
      let k = 0;
      set(0x5e4, 0); set(0x5f0, 0);
      for (let i = 0; i < 0x8c00; i++) mem.w8(0x0b55, i, mem.u8(PIC, i));
      for (let x = 0x17; x < 0x5d; x += 7) {
        for (let y = 0x5c; y > 7; y -= 0xc, k++) {
          const t = ds.u8(0x5f6 + k);
          if (t) spriteOpaque(u16(0x25c), y, x, t - 1);
          if (t !== 0 && t !== 6) set(0x5e4, i16(0x5e4) + 1);
        }
      }
      for (let i = 0; i < 0x8c00; i++) mem.w8(A000, 0x2800 + i, mem.u8(0x0b55, i));
      scores();
    };

    // 0174: a new ball, held on the bat: the bat to y 46h, the ball at
    // x DEh, y 4Eh, going up and left a pixel a frame; held for 600 frames.
    const resetBall = () => {
      mouseSet(0x46, 0);
      set(0x1f6, 0x4e); set(0x1f4, 0xde);
      set(0x5e6, 0xffff); set(0x5e8, 0xffff);
      set(0x5d0, 1); set(0x5d2, 1); set(0x5d8, 1);
      set(0x5cc, 0); set(0x5ce, 0); set(0x5d4, 0);
      set(0x5da, 0x258);
      set(0x5d6, 8);
    };

    // 024E: the big bat (21 + 6 rows), the mouse's range 28h..6Dh.
    const bigBat = () => {
      set(0x5f0, 1);
      if (i16(0x263) > 0x6d) mouseSet(0x6d, 0);
      mouseRange(0x6d, 0, 0x28, 0);
    };
    // 027B: the small bat, the range 28h..73h.
    const smallBat = () => {
      set(0x5f0, 0);
      mouseRange(0x73, 0, 0x28, 0);
    };

    // 0295: the bricks against the ball. The brick whose cell holds the
    // ball's corner (x di..di+6, y si-16..si-5, si its bottom + 44) and its
    // three neighbours -- above (k+1), right (k+8), right above (k+9) --
    // are filled into [025E] in colours 1..4 and the ball probed over them;
    // the slots 05DC..05E2 hold the bricks touched (0: none), pruned by the
    // side the ball is on; the first is hit. Returns the brick, or -1.
    const hitBricks = () => {
      let k = 0;                                               // [bp-2]
      for (let di = 0x17; di < 0x5d; di += 7) {
        for (let si = 0x88; si > 0x33; si -= 0xc, k++) {
          if (!(si - 4 > i16(0x1f6))) continue;
          if (!(si - 0x10 <= i16(0x1f6))) continue;
          if (!(i16(0x1f4) >= di)) continue;
          if (!(di + 7 > i16(0x1f4))) continue;
          const b = (n) => ds.u8((0x5f6 + k + n) & 0xffff);
          const work = u16(0x25e);
          fill(work, b(0) ? 1 : 0, 0xc, 7, 0xc, 0);
          fill(work, b(1) ? 2 : 0, 0xc, 7, 0, 0);
          fill(work, b(8) ? 3 : 0, 0xc, 7, 0xc, 7);
          fill(work, b(9) ? 4 : 0, 0xc, 7, 0, 7);
          probe((i16(0x1f6) - si + 0x18) & 0xffff, (i16(0x1f4) - di) & 0xffff, 0xb);
          set(0x5dc, flags[1] && b(0) ? k : 0);
          set(0x5de, flags[2] && b(1) ? k + 1 : 0);
          set(0x5e0, flags[3] && b(8) ? k + 8 : 0);
          set(0x5e2, flags[4] && b(9) ? k + 9 : 0);           // CS:0D5A: never set
          if ((k & 7) === 7) { set(0x5e2, 0); set(0x5de, 0); }   // the top row: nothing above
          if (k >= 0x48) { set(0x5e2, 0); set(0x5e0, 0); }      // the last column: nothing right
          if (si - 13 < i16(0x1f6)) {                            // 0437: low in the cell
            if (u16(0x5dc)) set(0x5de, 0);
            if (u16(0x5e0)) set(0x5e2, 0);
          } else {
            if (u16(0x5de)) set(0x5dc, 0);
            if (u16(0x5e2)) set(0x5e0, 0);
          }
          if (di + 6 > i16(0x1f4)) {                             // 0478: left in the cell
            if (u16(0x5de)) set(0x5e2, 0);
            if (u16(0x5dc)) set(0x5e0, 0);
          } else {
            if (u16(0x5e2)) set(0x5de, 0);
            if (u16(0x5e0)) set(0x5dc, 0);
          }
          // 04B9: the slots in turn.
          let x = di;
          let y = si;
          for (let slot = 0, dx = 0x5dc; dx !== 0x5e4; dx += 2, slot++) {
            const hit = u16(dx);
            if (!hit) continue;
            if (hit === u16(0x1f8)) return hit;                // the one hit last frame: nothing
            if (slot > 1) x += 7;
            if (slot & 1) y -= 0xc;
            // 04EE: off the side it is nearer to.
            const across = i16(0x5e8) < 0 ? i16(0x1f4) - x - 7 : x - i16(0x1f4);
            const along = i16(0x5e6) < 0 ? i16(0x1f6) - y : y - 0xc - i16(0x1f6);
            if (((along << 16) >> 16) > ((across << 16) >> 16)) set(0x5e6, -i16(0x5e6));
            else set(0x5e8, -i16(0x5e8));
            const saved = u16(0x25e);
            set(0x25e, PIC);
            const t = ds.u8(0x5f6 + hit);
            // 0575: the brick gone -- the picture over it on the screen,
            // the ball again, the picture into [025C]; 10 points.
            const gone = () => {
              y -= 0x2c;
              copy(A000, u16(0x25e), y + 0x20, x, 0xc, 7, y, x);
              sprite(A000, i16(0x1f6), i16(0x1f4), 0xb);
              copy(u16(0x25c), u16(0x25e), y, x, 0xc, 7, y, x);
              ds.w8(0x5f6 + hit, 0);
              addScore(0x21b);
              set(0x5e4, i16(0x5e4) - 1);
            };
            switch (t - 1) {                                   // 055A: the table at CS:06D5
              case 0: case 1: case 2: case 3: gone(); break;
              case 4: ds.w8(0x5f6 + hit, 1); break;            // 055F: 5 becomes 1, drawn as it was
              case 5: break;                                   // 6: stays
              case 6: bigBat(); set(0x5d4, 0); set(0x5da, 0); gone(); break;            // 056A: 7 the big bat
              case 7: set(0x5da, 0xffff); smallBat(); set(0x5d4, 0); gone(); break;     // 05C9: 8 catch
              case 8: set(0x5d4, 0xa); set(0x5da, 0); smallBat(); gone(); break;        // 062B: 9 slow
              default: break;
            }
            set(0x25e, saved);
            return hit;
          }
          return 0xffff;
        }
      }
      return 0xffff;
    };

    // 06E7: the ball a step on; the walls, the bat, the bricks. -1 when it
    // went past the bat (a ball less), else 0.
    const moveBall = () => {
      if (u16(0x5d8)) return 0;
      set(0x5ce, i16(0x5ce) + 1);
      if (u16(0x5ce) === u16(0x5d2)) { set(0x5ce, 0); set(0x1f4, i16(0x1f4) + i16(0x5e8)); }
      set(0x5cc, i16(0x5cc) + 1);
      if (u16(0x5cc) === u16(0x5d0)) { set(0x5cc, 0); set(0x1f6, i16(0x1f6) + i16(0x5e6)); }
      if ((i16(0x1f6) <= 0x29 && i16(0x5e6) < 0) || (i16(0x1f6) >= 0x83 && i16(0x5e6) > 0)) set(0x5e6, -i16(0x5e6));
      if (i16(0x1f4) <= 9 && i16(0x5e8) < 0) set(0x5e8, -i16(0x5e8));
      const bat = i16(0x5ee);
      if (i16(0x1f4) >= 0xdd && i16(0x1f4) < 0xe2 && i16(0x1f6) >= bat
          && ((bat + i16(0x5f0) * 6 + 0x10) << 16 >> 16) >= i16(0x1f6) && i16(0x5e8) > 0) {
        // 07AF: off the bat; where it hit it sets the angle (01FC).
        const t = (i16(0x1f6) - bat) << 16 >> 16;
        set(0x5d6, t);
        if (u16(0x5da)) set(0x5d8, 1);                   // catching: held again
        set(0x5e8, -i16(0x5e8));
        const tab = 0x1fc + (u16(0x5f0) << 3);
        set(0x5d2, 1);
        if (i16(tab) > t) { set(0x5d0, 1); set(0x5e6, 0xffff); }
        else if (i16(tab + 2) > t) { set(0x5d0, 2); set(0x5e6, 0xffff); }
        else if (i16(tab + 4) > t) { set(0x5d0, 2); set(0x5e6, 1); }
        else { set(0x5d0, 1); set(0x5e6, 1); }
        if (u16(0x5d4)) {
          set(0x5d4, i16(0x5d4) - 1);
          if (u16(0x5d4)) { set(0x5d2, i16(0x5d2) + 1); set(0x5d0, u16(0x5d0) << 1); }   // slow: half speed
        }
      }
      if (i16(0x5cc) >= i16(0x5d0)) set(0x5cc, i16(0x5d0) - 1);   // 0851 (y only: [05CE] is not kept below [05D2])
      if (i16(0x1f4) > 0xe4) {
        // 0861: past the bat: a ball less, its sprite off the row (from [025C]).
        set(0x1f2, i16(0x1f2) - 1);
        if (u16(0x1f2)) {
          const x = ((u16(0x1f2) << 3) + 0xf0) & 0xffff;
          copy(A000, u16(0x25c), 0x84, x, 8, 8, 0x64, x);
        }
        return 0xffff;
      }
      set(0x1f8, hitBricks());
      return 0;
    };

    // 08A4: the bat (sprite 9, 10 big) at x E1h and the ball (0Bh), held or not.
    const draw = () => {
      if (u16(0x5d8)) {
        set(0x1f4, 0xde);
        set(0x1f6, i16(0x263) + i16(0x5d6));
      }
      set(0x5ee, u16(0x263));
      sprite(A000, u16(0x263), 0xe1, u16(0x5f0) + 9);
      set(0x5ec, u16(0x1f4));
      set(0x5ea, u16(0x1f6));
      sprite(A000, u16(0x1f6), u16(0x1f4), 0xb);
    };

    // 08EA: both off again, from [025C]: 8 x 8 for the ball, 7 x 27 for the bat.
    const erase = () => {
      copy(A000, u16(0x25c), u16(0x5ea), u16(0x5ec), 8, 8, (u16(0x5ea) - 0x20) & 0xffff, u16(0x5ec));
      copy(A000, u16(0x25c), u16(0x5ee), 0xe1, 0x1b, 7, (u16(0x5ee) - 0x20) & 0xffff, 0xe1);
    };

    // 0928: the panel (sprite 0Ch) at 57h, 5Eh until a key or a button --
    // the key is left for the game to read -- and the button let go.
    function* panel() {
      copy(u16(0x25e), A000, 0, 0, 0xc, 0x45, 0x5e, 0x57);
      sprite(A000, 0x5e, 0x57, 0xc);
      while (keys.hit()) keys.get();
      while (!keys.hit() && !ds.u8(0x265)) yield;
      while (ds.u8(0x265)) yield;
      copy(A000, u16(0x25e), 0x5e, 0x57, 0xc, 0x45, 0, 0);
    }

    // 099E: a level's play, until its bricks are gone or the balls.
    function* play() {
      resetBall();
      for (;;) {
        if (i16(0x5da) > 0) {
          set(0x5da, i16(0x5da) - 1);
          if (!u16(0x5da)) set(0x5d8, 0);                // 600 frames: it goes by itself
        }
        if (u16(0x5d8) && ds.u8(0x1fa)) {                // last frame's Enter or button: it goes
          set(0x5d8, 0);
          if (i16(0x5da) > 0) set(0x5da, 0);
        }
        ds.w8(0x1fa, ds.u8(0x260) ? ds.u8(0x265) : 0);
        if (keys.hit()) {
          let k = keys.get();
          if (k & 0xff) k &= 0xff;
          if (k === 0x4800) {                                  // 0A21: up
            if (i16(0x263) > 0x2b) mouseSet(i16(0x263) - 4, 0);
          } else if (k === 0x5000) {                           // 0A39: down
            if ((u16(0x5f0) ? 0x6a : 0x70) > i16(0x263)) mouseSet(i16(0x263) + 4, 0);
          } else if (k === 0x0d) {
            ds.w8(0x1fa, 1);
          } else if (k === 0x1b) {                             // 0A66: the end
            set(0x1f2, 0);
            return;
          }
        }
        // 0A73: 0E69 (the timer to FXDRIVER's own while waiting), the retrace.
        yield;
        const lost = moveBall();
        erase();
        if (!u16(0x1f2)) {
          // 0A8F: game over (sprite 0Dh) until a key -- left in the buffer -- or a button.
          sprite(A000, 0x52, 0x4b, 0xd);
          while (!keys.hit() && !ds.u8(0x265)) yield;
          return;
        }
        if (lost) {
          // 0ABE: the next ball, the panel, held 600 frames.
          resetBall();
          yield* panel();
          set(0x5da, 0x258);
          resetBall();
        }
        draw();
        // 0AD9: the retrace's end (the same retrace), 0E93, the score.
        showScore();
        if (!u16(0x5e4)) return;
      }
    }

    function* game() {
      // 0AF5 main: srand(0040:006C) (rand is never called), the mouse's
      // range, the high score from SAVE\ROCKOUT.SCR (6 bytes to 01EB).
      g.srand(mem.u16(0x40, 0x6c));
      mouseRange(0x73, 0, 0x28, 0);
      const saved = g.score.read();
      if (saved) for (let i = 0; i < 6; i++) ds.w8(0x1eb + i, saved.charCodeAt(i) & 0xff);
      if (g.sound) {
        // 0C5B (no command tail): FXDRIVER there, the song handed to it
        // ([023E] 1); PIT 0 to 0; start. 0E0F hooks int 1Ch.
        set(0x23e, 1);
        pit.out(0); pit.out(0);
        music.start();
      }
      // 0B91: the levels in turn, 0..5 and round again, until no ball is left.
      let si = 0;
      do {
        for (let i = 0; i < 0x50; i++) ds.w8(0x5f6 + i, ds.u8(si * 0x50 + 4 + i));   // 1036 memcpy
        level = si;
        si++;
        if (si === 6) si = 0;
        drawLevel();
        resetBall();
        draw();
        yield* panel();
        resetBall();
        smallBat();
        yield* play();
      } while (u16(0x1f2));
      // 0BD2: a better score is written back (strcmp).
      const score = ds.str(0x1e4);
      const high = ds.str(0x1eb);
      const better = score > high;
      if (better) g.score.write(score);
      // 0C3F: the song off (0D42: PIT 0 to 0), int 1Ch back, the mode back if it was not 13h.
      if (u16(0x23e)) { pit.out(0); pit.out(0); }
      return { score: Number(score), high: Number(better ? score : high), record: better };
    }

    return g.run(game);
  },
};
