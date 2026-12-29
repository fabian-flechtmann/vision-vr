// RockInvaders (GAMES\ROCKINV.EXE, the games hall's hot spot 2, "RockInvaders,
// echt Spacig"): a space-invaders game. Three rows of nine invaders march
// to and fro and down, a saucer crosses the top now and then, six shields
// stand over the ship. The ship follows the mouse (int 33h, the button
// fires); the arrow keys move it too, Enter fires, Esc ends the game.
// Ported from the unpacked image (tools/extractarcade.py); addresses are
// image offsets in segment 0000 (DS 0B3A). docs/arcade/rockinv.md.
//
// Data (DS): lives [0000] (3), the fire flags of this frame [0002]; the two
// shots at 0003 (x) / 0005 (y) / 0007 (on); the ten bombs on at 0009, y at
// 040E, x at 0418; the score 0013 and the high score 001A (six ASCII
// digits); the bombs' phase [0022]; the step by level 0024; the fire latch
// [002A]; the bomb timer [002C] and slot [002E] ([0030] counts, unread);
// the bomb columns 0032; points 004B (the saucer, 200) and 0052 (an
// invader, 10); the picture buffer [006E] and the work buffer [0070]; the
// mouse: present [0072], x [0073], y [0075], buttons [0077], no-shift
// flag [0078]; the move [0402]/[0404], the level the rows move by
// [0406]; the invaders 0422 (three rows of ten sprite numbers, FFh dead);
// [0440] they landed, [0442] the row phase, [0444] the level, the saucer x
// [0446] (8000h: none) and timer [0448], the ship x [044A], invaders left
// [044C], the direction [044E], the rows' y 0450 and x 0456, the sprite
// bank [045E].

import { startArcade, gfx, addScore as addScoreAt } from './lib-arcade.js';

const A000 = 0xa000;
const BG = 0x027a;              // the playfield picture in the image (rows 32..143); [006E] in play
const PIC = 0x0bc0;             // [006E] while a wave is set up: the picture with the invaders, past the stack
const WORK = 0x1480;            // [0070]: the work buffer, and the shields' mask (rows 0Ah..)
const BANK = 0x016d;            // [045E]: the sprites
const NONE = 0x8000;            // no saucer

export const port = {
  async start(args) {
    const g = await startArcade(args, 'rockinv');
    const { mem, ds, screen, keys, pit, music } = g;
    const b = (o) => ds.u8(o);
    const i16 = (o) => ds.s16(o);
    const set = (o, v) => ds.w16(o, v);
    const s16 = (v) => (v << 16) >> 16;
    // The graphics library, segment 015A (checked against lib-arcade's gfx:
    // the same code). fill 0025; copy 005C by its entries 003E ([006E] to
    // the screen), 0048 ([006E] to [0070]), 0052 ([0070] to the screen);
    // sprite 00C9 from the bank [045E] by 00C3 (the screen), 0120 ([006E]),
    // 0126 ([0070]).
    const fill = (seg, color, h, w, y, x) => gfx.fill(mem, seg, color, h, w, y, x);
    const toScreen = (dy, dx, h, w, sy, sx) => gfx.copy(mem, A000, ds.u16(0x6e), dy, dx, h, w, sy, sx);
    const toWork = (dy, dx, h, w, sy, sx) => gfx.copy(mem, ds.u16(0x70), ds.u16(0x6e), dy, dx, h, w, sy, sx);
    const workOut = (dy, dx, h, w, sy, sx) => gfx.copy(mem, A000, ds.u16(0x70), dy, dx, h, w, sy, sx);
    const sprite = (y, x, n) => gfx.sprite(mem, A000, ds.u16(0x45e), y, x, n);
    const spritePic = (y, x, n) => gfx.sprite(mem, ds.u16(0x6e), ds.u16(0x45e), y, x, n);
    const spriteWork = (y, x, n) => gfx.sprite(mem, ds.u16(0x70), ds.u16(0x45e), y, x, n);
    const at = (y, x) => (y * 0x140 + x) & 0xffff;
    const plot = (y, x, c) => mem.w8(A000, at(y, x), c);
    const bgAt = (y, x) => mem.u8(BG, at(y, x));
    const bankWord = (o) => mem.u16(BANK, o);
    let frames = 0;
    const retrace = function* () { frames++; yield; };

    // 10BF: the mouse -- reset; there (AX=FFFFh): [0072] = FFh, the handler
    // (10ED), and the position >> 3 into [0073] / [0075].
    const mouse = g.mouse();
    mouse.handler = (bl, cx, dx) => {
      ds.w8(0x77, bl); set(0x75, dx); set(0x73, cx);       // 10ED
    };
    ds.w8(0x72, 0xff);
    set(0x73, mouse.x >> 3);
    set(0x75, mouse.y >> 3);
    // 1314: the position into [0073] / [0075] and to the driver ([0078] is 1:
    // not shifted).
    const setMouse = (x, y) => { set(0x75, y); set(0x73, x); mouse.setPos(x, y); };

    if (args.debug) {
      args.debug.vars = {
        get lives() { return i16(0); }, get score() { return ds.str(0x13); }, get high() { return ds.str(0x1a); },
        get shipX() { return i16(0x44a); }, get mouseX() { return i16(0x73); }, get buttons() { return b(0x77); },
        get left() { return i16(0x44c); }, get level() { return i16(0x444); }, get dir() { return i16(0x44e); },
        get rowsX() { return [0, 1, 2].map((r) => i16(0x456 + r * 2)); },
        get rowsY() { return [0, 1, 2].map((r) => i16(0x450 + r * 2)); },
        get invaders() { return [0, 1, 2].map((r) => { let s = ''; for (let c = 0; c < 10; c++) s += b(0x422 + r * 10 + c) === 0xff ? '.' : '#'; return s; }); },
        get ufo() { return i16(0x446); }, get ufoTimer() { return i16(0x448); },
        get shots() { return [0, 1].map((i) => (b(i + 7) ? [b(i + 3), b(i + 5)] : null)); },
        get bombs() { const o = []; for (let i = 0; i < 10; i++) if (b(i + 9)) o.push([b(i + 0x418), b(i + 0x40e)]); return o; },
        get frames() { return frames; }, get phase() { return phase; }, get events() { return events.slice(-20); },
        get pitCount() { return pit.count; },
      };
    }
    let phase = 'start';
    const events = [];                            // for the tests: what hit what, at which frame
    const note = (what, o = {}) => events.push({ what, frame: frames, ...o });

    // 0259: the six digits at src (DS) added into the score 0013, with carry.
    const addScore = (src) => addScoreAt(ds, 0x13, src);   // (lib-arcade.js addScore)

    // 0072: the high score (y 6Eh) and the score (77h) as digit sprites, and
    // a ship for each life past the first, right to left from x 0FCh.
    const scores = () => {
      for (let si = 0, di = 0x111; di !== 0x12f; si++, di += 5) {
        sprite(0x6e, di, (b(0x1a + si) + 0xffe6) & 0xffff);
        sprite(0x77, di, (b(0x13 + si) + 0xffe6) & 0xffff);
      }
      if (i16(0) > 1) {
        for (let si = (i16(0) * 0x14 + 0xd4) & 0xffff; si !== 0xe8; si = (si - 0x14) & 0xffff) sprite(0x84, si, 0x10);
      }
    };

    // 0297: the score through the work buffer.
    const showScore = () => {
      toWork(0, 0, 7, 0x1e, 0x57, 0x111);
      for (let si = 0, di = 0; di !== 0x1e; si++, di += 5) spriteWork(0, di, (b(0x13 + si) + 0xffe6) & 0xffff);
      workOut(0x77, 0x111, 7, 0x1e, 0, 0);
    };

    // 00DB: a wave (and each life): the shields' mask cleared, the last
    // column dead, the shots and bombs off, the picture copied to [006E]
    // (0BC0) with 27 invaders of random looks (rand() & 3 of each row's
    // four), six shields (also into the mask, [0070] at y 0Ah) and the ship;
    // onto the screen; the scores; the saucer in rand() % 500 + 2000 frames;
    // the strip of the bottom row into the work buffer.
    const wave = () => {
      for (let i = 0; i < 0x2710; i++) mem.w8(WORK, i, 0);           // 1442 setmem
      ds.w8(0x43f, 0xff); ds.w8(0x435, 0xff); ds.w8(0x42b, 0xff);
      set(7, 0);
      for (let i = 0; i < 10; i++) ds.w8(9 + i, 0);
      for (let i = 0; i < 0x8c00; i++) mem.w8(PIC, i, mem.u8(BG, i));
      for (let si = 0xe, di = 0; si < 0xd4; di++, si += 0x16) {
        let v = g.rand() & 3;
        ds.w8(di + 0x422, v); spritePic(0x15, si, v);
        v = (g.rand() & 3) + 4;
        ds.w8(di + 0x42c, v); spritePic(0x24, si, v);
        v = (g.rand() & 3) + 8;
        ds.w8(di + 0x436, v); spritePic(0x33, si, v);
      }
      set(0x45a, 0xe); set(0x458, 0xe); set(0x456, 0xe);
      set(0x450, 0x35); set(0x452, 0x44); set(0x454, 0x53);
      set(0x44e, 1);
      set(0x44c, 0x1b);
      set(0x442, 0xffff);
      set(0x440, 0); set(0x444, 0);
      for (let si = 0xe; si < 0xf2; si += 0x26) {
        spritePic(0x54, si, 0x12);
        spriteWork(0xa, si, 0x12);
      }
      spritePic(0x61, 0x7b, 0x10);
      for (let i = 0; i < 0x8c00; i++) mem.w8(A000, 0x2800 + i, mem.u8(PIC, i));
      scores();
      set(0x448, (g.rand() % 0x1f4) + 0x7d0);
      set(0x446, NONE);
      toWork(0x14, 0x28, 0xd, 0xdc, 0x33, 9);
    };

    // 02EE: the title over the field; the keys there are flushed, then a key
    // or a button starts -- the key is left in the buffer, so the game's
    // first frame reads it (Enter fires a shot, Esc ends) -- and the button
    // is waited out. The title wiped from [006E]; the mouse to x 0F6h.
    function* title() {
      phase = 'title';
      sprite(0x5e, 0x57, 0x14);
      while (keys.hit()) keys.get();
      while (!keys.hit() && !b(0x77)) yield;
      while (b(0x77)) yield;
      toScreen(0x5e, 0x57, 0xc, 0x45, 0x3e, 0x57);
      setMouse(0xf6, 0);
      set(0x44a, 0x7b);
    }

    // The end of a life: the game over sprite and a key or a button (0871,
    // 0CAD; the key is not taken), or 70 retraces (08B3, 0CEB).
    function* lost() {
      if (i16(0) === 0) {
        phase = 'over';
        sprite(0x52, 0x4b, 0x15);
        while (keys.hit()) keys.get();
        while (!keys.hit() && !b(0x77)) yield;
        return;
      }
      phase = 'hit';
      for (let di = 0; di < 0x46; di++) yield* retrace();
    }

    // 0361: the two shots, a pixel up a frame (colours 40h, 4Fh; the
    // picture back behind them). Under y 34h the saucer, over 74h the
    // shields, between the invaders.
    const shots = () => {
      for (let di = 0; di < 2; di++) {
        if (!b(di + 7)) continue;
        const x = b(di + 3);                                   // [bp-2]
        const y = (b(di + 5) + 0xff) & 0xff;
        ds.w8(di + 5, y);
        let draw = true;
        if (y < 0x29) {                                        // 038B: off the top
          ds.w8(di + 7, 0);
          plot(y + 1, x, bgAt(y - 0x1f, x));
          draw = false;
        } else if (y < 0x34) {                                 // 03DB: the saucer, its sprite's pixel
          const ufo = i16(0x446);
          if (x >= ufo && s16(ufo + 0x19) > x) {
            const bx = (bankWord(0x26) + x + 2 - ufo + (y - 0x28) * 0x19) & 0xffff;
            if (mem.u8(BANK, bx)) {
              set(0x448, (g.rand() % 0x64) + 0x9c4);
              addScore(0x4b);
              note('saucer', { x, y });
              toScreen(0x29, ufo, 0xb, 0x19, 9, ufo);
              set(0x446, NONE);
              ds.w8(di + 7, 0);
              continue;                                        // 046A: no tail wiped
            }
          }
        } else if (y > 0x74) {                                 // 046D: a shield in the mask (a row up: y - 6Bh)
          if (mem.u8(WORK, at(y - 0x6b, x))) {
            toScreen(y - 1, x - 1, 3, 3, y - 0x21, x - 1);
            fill(WORK, 0, 3, 3, y - 0x6b, x - 1);
            ds.w8(di + 7, 0);
            draw = false;
          }
        } else if (y >= i16(0x450) && y <= i16(0x454) + 0xa) { // 04E6: the invaders
          const si = y >= i16(0x454) ? 2 : y >= i16(0x452) ? 1 : 0;
          const dy = y - i16(0x450 + si * 2);                  // [bp-8]
          if (dy < 9) {
            const rel = s16(x - i16(0x456 + si * 2));
            const q = Math.trunc(rel / 0x16);                  // idiv: a column left of the row is column 0
            const r = rel % 0x16;                              // [bp-6], negative there
            if (r < 0xa && q < 0xa && q >= 0) {
              const idx = si * 10 + q;                         // [bp-4]
              const n = b(idx + 0x422);
              if (n !== 0xff && mem.u8(BANK, (bankWord(n << 1) + dy * 10 + r + 2) & 0xffff)) {
                ds.w8(idx + 0x422, 0xff);
                addScore(0x52);
                note('invader', { row: si, col: q, x, y });
                const cx = i16(0x456 + si * 2) + (idx % 10) * 0x16;
                const ry = i16(0x450 + si * 2);
                toScreen(ry, cx, 0xc, 0xc, ry - 0x20, cx);
                ds.w8(di + 7, 0);
                set(0x44c, i16(0x44c) - 1);
                // 0615: the table at 06D0 -- 16, 8, 2, 1 left: level 1, 2, 3, 4.
                const lv = { 1: 4, 2: 3, 8: 2, 16: 1 }[i16(0x44c)];
                if (lv) set(0x444, lv);
                continue;                                      // 06C1: the 12 x 12 wipe took the tail
              }
            }
          }
        }
        if (draw) { plot(y, x, 0x40); plot(y + 1, x, 0x4f); }  // 0652
        plot(y + 2, x, bgAt(y - 0x1e, x));                     // 0685: the tail
      }
    };

    // 06E0: the bombs, a pixel down every second frame (odd slots on the
    // other frames); the shields (mask a row up, 3 tall), the ship (its
    // sprite's pixel -- mirrored, see below), the bottom at 85h.
    function* bombs() {
      set(0x22, ds.u16(0x22) ^ 1);
      for (let di = 0; di < 0xa; di++) {
        if (!b(di + 9)) continue;
        const x = b(di + 0x418);                               // [bp-2]
        if (((di & 1) ^ ds.u16(0x22)) !== 0) ds.w8(di + 0x40e, (b(di + 0x40e) + 1) & 0xff);
        const y = b(di + 0x40e);
        if (y > 0x85) {                                        // 071B
          ds.w8(di + 9, 0);
          plot(y - 1, x, bgAt(y - 0x21, x));
          plot(y, x, bgAt(y - 0x20, x));
          continue;
        }
        if (y > 0x74 && y <= 0x7c) {                           // 078E
          if (mem.u8(WORK, at(y - 0x6b, x))) {
            toScreen(y - 1, x, 3, 1, y - 0x21, x);
            fill(WORK, 0, 3, 1, y - 0x6b, x);
            ds.w8(di + 9, 0);
            continue;
          }
        } else if (y >= 0x81 && y <= 0x85) {                   // 07FF: the ship
          const sx = i16(0x44a);
          if (x >= sx && sx + 0xf >= x) {
            // 082D: off + ship x + 2 - x -- the column counted from the
            // ship's left edge backwards: row r's column 0 at the ship's
            // left edge, the rest from the row above (or the bytes before
            // the sprite).
            const bx = (bankWord(0x20) + sx + 2 - x + ((y - 0x81) << 4)) & 0xffff;
            if (mem.u8(BANK, bx)) {
              note('ship', { x, y });
              set(0, i16(0) - 1);
              set(0x44c, 0);
              yield* lost();
              return;
            }
          }
        }
        plot(y, x, 0x4f);                                      // 08CD
        plot(y + 1, x, 0x40);
        plot(y - 1, x, bgAt(y - 0x21, x));
      }
    }

    // 0949: the saucer a pixel left, through the work buffer (clipped at
    // x 9 and 0ECh); gone at -11h.
    const saucer = () => {
      set(0x446, i16(0x446) - 1);
      const si = i16(0x446);
      toWork(0x15, 0, 0xa, 0x1a, 9, si);
      spriteWork(0x14, 0, 0x13);
      if (si > 0xd2) workOut(0x29, si, 0xa, 0xec - si, 0x15, 0);
      else if (si < 9) workOut(0x29, 9, 0xa, si + 0x11, 0x15, 9 - si);
      else workOut(0x29, si, 0xa, 0x1a, 0x15, 0);
      if (si === -0x11) set(0x446, NONE);
    };

    // 09D4: one row of invaders a call -- the bottom one, then the middle,
    // then the top ([0442] 0, 1, 2); at level 1 and up again in phases 3..5.
    // The bottom row decides the move: the level's step (0024) right or
    // left, or 2 down and back at the edges (the rightmost / leftmost live
    // column against x 0ECh / 0Ah, measured from the top row's x). The row
    // is drawn into the strip in the work buffer (its picture laid there
    // beforehand) and copied out; the next row's picture is laid in after.
    function* invaders() {
      set(0x442, i16(0x442) + 1);
      if (i16(0x442) >= 6) set(0x442, 0);
      let di;
      if (i16(0x442) >= 3) {
        if (i16(0x406) === 0) return;
        di = 5;
      } else di = 2;
      di -= i16(0x442);
      const off = di * 10;                                     // [bp-2]
      let bx4 = 0x2d - i16(0x456 + di * 2);                    // [bp-4]
      let bx6 = 0x14 - i16(0x450 + di * 2);                    // [bp-6]
      for (let si = 0; si < 0xa; si++) {                       // 0A3F: the next of each one's four looks
        const a = 0x422 + off + si;
        if (b(a) === 0xff) continue;
        const v = (b(a) + 1) & 0xff;
        ds.w8(a, v);
        if (!(v & 3)) ds.w8(a, (v + 0xfc) & 0xff);
      }
      const dead = (c) => b(c + 0x422) === 0xff && b(c + 0x42c) === 0xff && b(c + 0x436) === 0xff;
      if (di === 2) {
        const step = () => b(0x24 + i16(0x444));
        if (i16(0x44e) > 0) {
          let si = 9;
          while (si >= 0 && dead(si)) si--;
          if (si < 0) { set(0x404, 0xffff); return; }
          set(0x406, i16(0x444));
          if (si * 0x16 + i16(0x456) + step() + 0xa < 0xec) { set(0x402, step()); set(0x404, 0); }
          else { set(0x402, 0); set(0x404, 2); set(0x44e, 0xffff); }
        } else {
          let si = 0;
          while (si < 0xa && dead(si)) si++;
          if (si > 9) { set(0x404, 0xffff); return; }
          set(0x406, i16(0x444));
          if (si * 0x16 + i16(0x456) - step() > 0xa) { set(0x402, -step()); set(0x404, 0); }
          else { set(0x402, 0); set(0x404, 2); set(0x44e, 1); }
        }
      }
      if (i16(0x404) === -1) return;
      set(0x456 + di * 2, i16(0x456 + di * 2) + i16(0x402));
      set(0x450 + di * 2, i16(0x450 + di * 2) + i16(0x404));
      bx4 += i16(0x456 + di * 2);
      bx6 += i16(0x450 + di * 2);
      let cx = 0;
      for (let si = 0; si < 0xa; si++) if (b(0x422 + off + si) !== 0xff) cx++;
      if (cx !== 0) {
        for (let si = 0; si < 0xa; si++) {
          const n = b(0x422 + off + si);
          if (n !== 0xff) spriteWork(bx6, bx4 + si * 0x16, n);
        }
        const rx = i16(0x456 + di * 2);
        const ry = i16(0x450 + di * 2);
        const dy = ry - i16(0x404);
        if (rx < 9) workOut(dy, 9, 0xc, rx + 0xc9, 0x14, bx4 + 9 - rx);
        else if (rx > 0x15) workOut(dy, rx - bx4 + 0x28, 0xc, 0xf1 - rx, 0x14, 0x28);
        else workOut(dy, rx - bx4 + 0x28, 0xc, 0xdc, 0x14, 0x28);
        // 0C5C: low enough, they eat the shields' mask (not the picture).
        if (ry >= 0x6a) fill(WORK, 0, 0xa, 0x140, ry - 0x6a, 0);
        if (ry >= 0x77) {                                      // 0C91: landed
          note('landed', { row: di });
          set(0x440, 1);
          set(0, i16(0) - 1);
          set(0x44c, 0);
          yield* lost();
          return;
        }
      }
      // 0D05: the picture of the row that moves next into the strip.
      const next = [[0x45a, 0x454], [0x456, 0x450], [0x458, 0x452]][di];
      toWork(0x14, 0x28, 0xc, 0xdc, i16(next[1]) - 0x20, i16(next[0]) - 5);
    }

    // 0D58: a life -- a retrace a frame -- until no invader is left, the
    // ship is hit, they land, or Esc.
    function* play() {
      phase = 'play';
      for (;;) {
        ds.w8(2, b(0x72) ? b(0x77) : 0);                       // the buttons
        if (keys.hit()) {
          let k = keys.get();
          if (k & 0xff) k &= 0xff;
          // 0D89: the table at 0F70.
          if (k === 0x0d) ds.w8(2, 1);                         // 0DC7: Enter fires
          else if (k === 0x1b) { set(0, 0); return; }          // 0DCE: Esc: no lives
          else if (k === 0x4b00) { if (i16(0x73) > 0xa) setMouse(i16(0x73) - 4, 0); }   // 0D9F
          else if (k === 0x4d00) { if (i16(0x73) < 0xda) setMouse(i16(0x73) + 4, 0); }  // 0DB7
        }
        yield* retrace();                                      // 0DDC
        toScreen(0x81, i16(0x44a), 5, 0x10, 0x61, i16(0x44a)); // the ship's place wiped
        set(0x44a, i16(0x73) >> 1);
        sprite(0x81, i16(0x44a), 0x10);
        if (!(b(2) & 1)) set(0x2a, 0);
        if ((b(2) & 1) && i16(0x2a) === 0) {                   // 0E35: a shot, if one is free
          set(0x2a, 1);
          for (let si = 0; si < 2; si++) {
            if (b(si + 7)) continue;
            ds.w8(si + 3, (b(0x44a) + 7) & 0xff);
            ds.w8(si + 5, 0x7f);
            ds.w8(si + 7, 1);
            break;
          }
        }
        set(0x2c, i16(0x2c) + 1);
        if (i16(0x2c) === 0x11) {                              // 0E6E: a bomb every 17 frames
          set(0x2c, 0);
          set(0x2e, i16(0x2e) + 1);
          if (i16(0x2e) === 0xa) set(0x2e, 0);
          const si = i16(0x2e);
          ds.w8(si + 9, 1);                                    // the slot's bomb, if still falling, starts over
          const c = b(si + 0x32);                              // its column (0032: 9 2 5 1 3 6 4 8 7 0)
          const drop = (ry, rx) => {
            ds.w8(si + 0x40e, (b(ry) + 0xc) & 0xff);
            ds.w8(si + 0x418, (b(rx) + c * 0x16 + 5) & 0xff);
          };
          if (b(c + 0x436) !== 0xff) drop(0x454, 0x45a);       // the lowest live invader of the column
          else if (b(c + 0x42c) !== 0xff) drop(0x452, 0x458);
          else if (b(c + 0x422) !== 0xff) drop(0x450, 0x456);
          else ds.w8(si + 9, 0);
          set(0x30, i16(0x30) + 1);
          if (i16(0x30) === 0x28) set(0x30, 0);
        }
        set(0x448, i16(0x448) - 1);
        if (i16(0x448) === 0) {                                // 0F18: the saucer comes in at the right
          set(0x446, 0xec);
          set(0x448, (g.rand() % 0x64) + 0x8b6);
        }
        if (ds.u16(0x446) !== NONE) saucer();
        yield* invaders();
        if (i16(0x440)) return;
        shots();
        yield* bombs();
        showScore();
        if (i16(0x44c) === 0) return;                          // 0F63
        phase = 'play';
      }
    }

    function* game() {
      // 0021: VGA; mode 13h kept; the sprite bank; the DAC, all 256 from DS:00A2.
      set(0x45e, BANK);
      screen.setDac(0, 0x100, ds.seg, 0xa2);
      // 0F80 main: srand(0040:006C); the mouse's range (x 12h..1BAh, y 0..0)
      // and mickey ratio (4, 4); the high score from SAVE\ROCKINV.SCR (6 bytes
      // to 001A); the song unless `nosound`.
      g.srand(mem.u16(0x40, 0x6c));
      mouse.rangeY(0, 0);
      mouse.rangeX(0x12, 0x1ba);
      const saved = g.score.read();
      if (saved) for (let i = 0; i < 6; i++) ds.w8(0x1a + i, saved.charCodeAt(i) & 0xff);
      if (g.sound) {
        // 1103: FXDRIVER there, the song handed to it; PIT 0 to 0; start.
        set(0x82, 1);
        pit.out(0); pit.out(0);
        music.start();
      }
      // 101E: a wave and its title, then play, while lives are left.
      do {
        set(0x6e, PIC);
        wave();
        yield* title();
        set(0x6e, BG);
        yield* play();
      } while (i16(0) !== 0);
      // 103A: a better score is written back.
      const score = ds.str(0x13);
      const high = ds.str(0x1a);
      const better = score > high;
      if (better) g.score.write(score);
      phase = 'end';
      return { score: Number(score), high: Number(better ? score : high), record: better };
    }

    return g.run(game);
  },
};
