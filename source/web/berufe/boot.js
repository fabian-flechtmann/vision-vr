// The U-boot (`exec berufe 1`), BERUFE.EXE 02DD:1F6D and the routines it
// runs, 02DD:0A90..1F10, followed line for line. Each routine is a
// generator that yields where the original waits for the retrace (and for
// the BIOS's timed wait, `{ until }`), so the frames fall where they did.
// Variables in DS keep their addresses: the level tables are read from the
// data segment itself (`assets/berufe/bin/ds.bin`).
//
// `BOOT` says which: 0 Scotty's job -- out of the dock, knock every item
// loose (each takes some grabs) and back in; 1 the ride down to the
// underworld; 2 the ride back up. `BERUF_3` (0..8) is the job's level:
// 0-2 BOOTLEV1, 3-5 BOOTLEV2, 6-8 BOOTLEV3, each with its own items.
// The job writes BBACK_1 (walls hit), BBACK_2 (seconds taken, or the items
// left when you give up at the dock with Esc, and then BREAK 1).

import { startGame } from './lib-game.js';
import { host } from './vga.js';

// The BIOS's timed wait the rides use (0000:1450: int 15h 8300h, CX:DX
// 1:1704h microseconds).
const TIMER_MS = 0x11704 / 1000;

export const boot = {
  async start(args) {
    const { params } = args;
    const level = Math.max(0, Math.min(8, Number(params.BERUF_3) || 0));   // > 8 reads no picture name
    const mode = Number(params.BOOT) || 0;
    const levPic = ['bootlev1', 'bootlev2', 'bootlev3'][Math.floor(level / 3)];  // table 20A7
    // C634 "PUTBOOT": its palette, its picture; D24D "SONGS\RFUNTERW.CMF".
    // No effects (sounds: false).
    const g = await startGame(args, {
      song: 'rfunterw', pit: 200, picture: 'putboot',   // PIT 0 C8C8h: 1FF9
      banks: { bank: 'boot.gra' }, files: { lev: `bin/${levPic}.pic` }, sounds: false,
    });
    const { vga, debug, music, result } = g;
    // The whole segment: the game changes its tables, and keeps its own
    // variables past the initialised data (DS:2344.., the BSS).
    const { ds, u8, s8, u16, s16, w16 } = g.seg;
    vga.cels = g.banks.bank;
    const { pic: P, work: Wk, screen: S } = vga;
    const extra = new Uint8Array(0xfa64);     // farmalloc'd, [2334]
    // The level's picture into the extra buffer ([1B2C] pointed there),
    // laid over the picture skipping 0.
    vga.move(extra, 0, g.files.lev, 0, 64000);
    vga.copyOver(extra, P, 0, 0, 0x140, 0xc8, 0, 0);
    vga.cel(P, 0, 0xdf, 2, true);             // the dock's door, shut
    vga.move(extra, 0, P, 0, 0xaf64);         // kept without the items

    const toggleMusic = g.toggles.music;      // D48F
    debug.vars = {
      level, mode,
      get grabs() { return [...ds.slice(u16(0x2346), u16(0x2346) + 14)]; },   // FFh: loose
      get frames() { return u16(0x412) + u16(0x414) * 0x10000; },
    };

    const inc40e = () => w16(0x40e, u16(0x40e) + 1);
    const dec40e = () => w16(0x40e, u16(0x40e) - 1);
    const prop = () => u8(0x406 + (u16(0x40e) & 3));    // the propeller

    // 0AE5: the dock's door opening, the boat coming down inside it.
    function* dockOpen() {
      let si = -10;
      let di = 0x14;
      let cnt = 5;
      vga.clearWork();
      for (let n = 0; n < 0x9b; n++) {
        if (--cnt) { yield; continue; }
        cnt = 5;
        vga.cel(Wk, 1, 0x96, 0x14, false);
        si += 1;
        if (si > 0) {
          vga.cel(Wk, 2, 0x9b, si, true);
          inc40e();
          vga.cel(Wk, prop(), 0x9e, si + 10, true);
        }
        di -= 1;
        if (di > 0) vga.cel(Wk, 0, 0x96, di, true);
        yield;
        vga.copy(Wk, S, 0x96, 0x14, 0x2a, 0x11, 0xdf, 0x22);
      }
    }

    // 1108 / 0D11: out of the dock, the door closing behind; 0D11 goes on
    // down (`deeper`).
    function* dockLeave(deeper) {
      let si = 3;                             // the boat (0D11: di)
      let door = -11;
      let cnt = 5;
      yield* dockOpen();
      for (let n = 0; n < 0x80; n++) {
        if (--cnt) { yield; continue; }
        cnt = 4;
        vga.cel(Wk, 1, 0x96, 0x14, false);
        door += 1;
        if (door > 0) vga.cel(Wk, 0, 0x96, door, true);
        yield;
        if (door > 3) vga.copy(Wk, S, 0x96, 0x14, 0x2a, door - 3, 0xdf, 0x22);
        if (n < 0x50) {
          si += 1;
          vga.cel(Wk, 1, 0, 2, false);
          vga.copy(P, Wk, 0xe4, 0x13, 0x23, 0x14, 5, 0x13);
          vga.cel(Wk, 2, 5, si, true);
          inc40e();
          vga.cel(Wk, prop(), 8, si + 10, true);
          yield;
          vga.copy(Wk, S, 5, si, 0x22, 0x10, 0xe4, si + 0x20);
        } else if (deeper) {                  // 0DE8
          si += 1;
          vga.copy(P, Wk, 0xe4, si, 0x23, 0x14, 0, 0);
          vga.cel(Wk, 2, 0, 0, true);
          inc40e();
          vga.cel(Wk, prop(), 3, 0x0a, true);
          yield;
          vga.copy(Wk, S, 0, 0, 0x22, 0x10, 0xe4, si + 0x20);
        }
      }
      return { si, cnt };
    }

    // 0B8F: back into the dock, the door shutting.
    function* dockEnter() {
      let di = 0x14;
      let si = 0x16;
      let cnt = 5;
      for (let n = 0; n < 0x50; n++) {
        if (--cnt) { yield; continue; }
        cnt = 4;
        vga.cel(Wk, 1, 0x96, 0x14, false);
        di -= 1;
        if (di > 0) vga.cel(Wk, 0, 0x96, di, true);
        yield;
        if (di > 2) vga.copy(Wk, S, 0x96, 0x14, 0x2a, di - 2, 0xdf, 0x22);
        si -= 1;
        vga.cel(Wk, 1, 0, 2, false);
        vga.copy(P, Wk, 0xe2, 0x13, 0x25, 0x14, 3, 0x13);
        vga.cel(Wk, 2, 5, si, true);
        inc40e();
        vga.cel(Wk, prop(), 8, si + 10, true);
        yield;
        vga.copy(Wk, S, 3, si, 0x24, 0x12, 0xe2, si + 0x20);
      }
      si += 0x12;
      di -= 0x0b;
      for (let n = 0; n < 0x96; n++) {
        if (--cnt) { yield; continue; }
        cnt = 5;
        vga.cel(Wk, 1, 0x96, 0x14, false);
        si -= 1;
        if (si > 0) {
          vga.cel(Wk, 2, 0x9b, si, true);
          inc40e();
          vga.cel(Wk, prop(), 0x9e, si + 10, true);
        }
        di += 1;
        if (di > 0) vga.cel(Wk, 0, 0x96, di, true);
        yield;
        vga.copy(Wk, S, 0x96, 0x14, 0x2a, 0x11, 0xdf, 0x22);
      }
    }

    // 0D11: BOOT 1, down to the underworld: out of the dock and on down,
    // away to the left, then the view follows it down (the boat drawn into
    // the picture, 89 rows at the timer's pace).
    function* rideDown(clock) {
      let { si: y, cnt } = yield* dockLeave(true);
      let x = 0xe4;
      for (let n = 0; n < 0x118; n++) {
        if (--cnt) { yield; continue; }
        cnt = 5;
        y += 1;
        if (n > 0x5a) x -= 1;
        vga.copy(P, Wk, x, y, 0x23, 0x14, 0, 0);
        vga.cel(Wk, 2, 0, 0, true);
        inc40e();
        vga.cel(Wk, prop(), 3, 0x0a, true);
        yield;
        vga.copy(Wk, S, 0, 0, 0x22, 0x10, x, y + 0x20);
      }
      for (let s = 1; s < 0x59; s++) {
        const t0 = clock.now();
        x -= 1;
        vga.copy(P, Wk, x, y + s, 0x23, 0x14, 0, 0);
        vga.cel(P, 2, x, y + s, true);
        inc40e();
        vga.cel(P, prop(), x + 3, y + s + 10, true);
        yield;
        vga.move(S, 0x2800, P, s * 0x140, 0x8c00);
        host.scroll = s;                  // (the window's top row: VR's screen moved with it -- vga.js host)
        vga.copy(Wk, P, 0, 0, 0x23, 0x14, x, y + s);
        yield { until: t0 + TIMER_MS };
      }
      for (let i = 0; i < 0x1e; i++) yield;
    }

    // 0F99: BOOT 2, back up: from the underworld's entrance up and to the
    // right, the view following it up, and into the dock.
    function* rideUp(clock) {
      let y = 0x5a;
      let x = 0x67;
      let cnt = 5;
      for (let i = 0; i < 0x1e; i++) yield;
      for (let n = 0; n < 0x1a9; n++) {
        if (--cnt) { yield; continue; }
        cnt = 5;
        y -= 1;
        if (n > 0x64) x += 1;
        vga.copy(P, Wk, x, y + 0x58, 0x23, 0x14, 0, 0);
        vga.cel(Wk, 2, 0, 0, true);
        inc40e();
        vga.cel(Wk, prop(), 3, 0x0a, true);
        yield;
        vga.copy(Wk, S, 0, 0, 0x22, 0x12, x, y + 0x20);
      }
      for (let s = 0x58; s >= 0; s--) {
        const t0 = clock.now();
        if (x < 0xe4) x += 1;
        if (s < 0x11) { y += 1; dec40e(); }
        vga.copy(P, Wk, x, y + s, 0x23, 0x14, 0, 0);
        vga.cel(P, 2, x, y + s, true);
        inc40e();
        vga.cel(P, prop(), x + 3, y + s + 10, true);
        yield;
        vga.move(S, 0x2800, P, s * 0x140, 0x8c00);
        host.scroll = s;
        vga.copy(Wk, P, 0, 0, 0x23, 0x14, x, y + s);
        yield { until: t0 + TIMER_MS };
      }
      yield* dockEnter();
    }

    // 0A90: the level's tables, its items drawn into the picture.
    const setLevel = () => {
      w16(0x2346, u16(0x3da + 2 * level));    // grabs each item still takes
      w16(0x2344, u16(0x34a + 2 * level));    // the walls
      w16(0x2348, u16(0x232 + 2 * level));    // the items
      for (let k = 0, a = u16(0x2348); k < u8(0x244 + level); k++, a += 4) {
        vga.cel(P, u8(a + 3), s16(a), u8(a + 2), true);
      }
    };

    // 11FC: the pointer, an arrow for the way it would steer.
    // (a host drawing the pointer itself -- VR's game room, vga.js `host.own`: the arrow handed to it, the cel as 11FC
    // draws it -- mirrored a pixel right, upside down a row lower -- and not drawn here: the copies to the screen
    // then the picture and the boat alone, nothing of it to put back. Over the whole back wall, the user's)
    const ARROW = { 0x31: [0x10, 1, 0], 0x32: [0x0e, 0, 1], 0x33: [0x10, 0, 0], 0x34: [0x0f, 1, 0], 0x35: [0x11, 0, 0],
      0x36: [0x0f, 0, 0], 0x37: [0x10, 1, 1], 0x38: [0x0e, 0, 0], 0x39: [0x10, 0, 1] };
    const shapes = new Map();
    const hand = (code) => {
      const [n, mirror, flip] = ARROW[code] ?? [];
      const c = vga.cels[n];
      if (!c) { host.pointer = null; return; }
      if (!shapes.has(code)) {
        const px = new Uint8Array(c.w * c.h);
        for (let r = 0; r < c.h; r++) for (let k = 0; k < c.w; k++) px[(flip ? c.h - 1 - r : r) * c.w + (mirror ? c.w - 1 - k : k)] = c.px[r * c.w + k];
        shapes.set(code, { w: c.w, h: c.h, px });
      }
      host.pointer = { cel: shapes.get(code), n: code, dac: vga.dac, ox: mirror, oy: flip, t: performance.now() };
    };
    const arrow = (code, x, y) => {
      if (host.own) return;
      switch (code) {
        case 0x31: vga.celMirror(Wk, 0x10, x, y); break;
        case 0x32: vga.celFlip(Wk, 0x0e, x, y); break;
        case 0x33: vga.cel(Wk, 0x10, x, y, true); break;
        case 0x34: vga.celMirror(Wk, 0x0f, x, y); break;
        case 0x35: vga.cel(Wk, 0x11, x, y, true); break;
        case 0x36: vga.cel(Wk, 0x0f, x, y, true); break;
        case 0x37: vga.celFlip(Wk, 0x10, x, y, true); break;
        case 0x38: vga.cel(Wk, 0x0e, x, y, true); break;
        case 0x39: vga.celFlip(Wk, 0x10, x, y); break;
        default: break;
      }
    };

    // Table 1F11: the keys the job reads itself (int 16h, not D506): the
    // keypad's digits and the cursor block steer, 5 and Enter stop.
    const DIRS = {
      0x37: [-1, -1], 0x4700: [-1, -1], 0x38: [-1, 0], 0x4800: [-1, 0], 0x39: [-1, 1], 0x4900: [-1, 1],
      0x34: [0, -1], 0x4b00: [0, -1], 0x36: [0, 1], 0x4d00: [0, 1],
      0x31: [1, -1], 0x4f00: [1, -1], 0x32: [1, 0], 0x5000: [1, 0], 0x33: [1, 1], 0x5100: [1, 1],
    };

    let input = null;
    // 1263: the job.
    function* job() {
      let step = 5;                           // bp-12h, counts down from [418]
      yield* dockLeave(false);                // 1108
      let si = 0xe4; let psi = si; let pmx = si;
      let di = 0x16; let pdi = di; let pmy = di;
      let dy = 0; let dx = 0;
      let falling = 0; let ix = 0; let iy = 0;   // an item sinking: cel, where
      let hits = 0;
      let latch = 0;
      let code = 0;
      // 0000:0DCA(160, 57), C7E7: the pointer over the play area, which is
      // 32 rows down the screen.
      input = g.input({ x0: 0, x1: 0x131, y0: 0, y1: 0x6f }, { x: 0xa0, y: 0x39 }, { x: 0, y: 0x20 });
      debug.pointer = () => ({ x: input.x, y: input.y, boat: { x: si, y: di }, hits, falling, step });
      vga.fill(P, 0, 0x70, 0x140, 0x57, 0);   // below the play area, black
      const s416 = () => s16(0x416);
      const r418 = () => u16(0x418);
      const frames = () => u16(0x412) + u16(0x414) * 0x10000;
      const addFrames = (n) => { const f = frames() + n; w16(0x412, f & 0xffff); w16(0x414, f >>> 16); };
      const steer = (ndy, ndx) => {
        if (!(dy === ndy && dx === ndx)) { w16(0x416, -1); w16(0x418, 4); }
        dy = ndy; dx = ndx;
      };

      // 1AF2 / 1E15: back up to the dock and in.
      function* home() {
        vga.restore(pmx, pmy, 0x12, 0x12, pmx, pmy + 0x20);
        vga.cel(S, 2, si, di + 0x20, true);
        do {
          if (si < 0xe4) si += 1;
          if (si > 0xe4) si -= 1;
          if (di > 0x16) di -= 1;
          if (di < 0x16) di += 1;
          for (let i = 0; i < 4; i++) yield;
          addFrames(5);
          vga.copy(P, Wk, si - 1, di - 1, 0x24, 0x14, 0, 0);
          vga.cel(Wk, 2, 1, 1, true);
          inc40e();
          vga.cel(Wk, prop(), 4, 0x0b, true);
          yield;
          vga.copy(Wk, S, 0, 0, 0x24, 0x14, si - 1, di + 0x1f);
        } while (!(si === 0xe4 && di === 0x16));
        yield* dockEnter();
      }

      for (;;) {
        // 12C1
        if (--step === 0) { step = r418(); inc40e(); }
        if (falling) { iy += 1; if (iy > 0x70) falling = 0; }
        vga.copy(P, Wk, si - 1, di - 1, 0x26, 0x16, 0x14, 0x14);
        const grab = (input.buttons & 2) || (input.mods & 0x0f) ? 1 : 0;   // right button, shift/ctrl/alt
        const claw = grab ? u8(0x40a + (u16(0x40e) & 3)) : 6;
        if (grab) { dy = 0; dx = 0; w16(0x418, 4); w16(0x416, -1); }
        const pr = prop();
        if (falling) {
          vga.copy(P, Wk, ix, iy - 1, 0x12, 0x13, 0x104, 0x13);
          vga.cel(Wk, falling, 0x104, 0x14, true);
          if (si - 15 < ix && di - 19 < iy && si + 35 > ix && di + 22 > iy) {
            vga.cel(Wk, falling, 0x15 - si + ix, 0x15 - di + iy, true);
          }
          if (ix - 35 < si && iy - 18 < di && ix + 18 > si && iy + 18 > di) {
            vga.cel(Wk, 2, 0x104 - ix + si, 0x14 - iy + di, true);
            vga.cel(Wk, pr, 0x107 - ix + si, 0x1e - iy + di, true);
            vga.cel(Wk, claw, 0x104 - ix + si, 0x21 - iy + di, true);
          }
        }
        vga.cel(Wk, 2, 0x15, 0x15, true);
        vga.cel(Wk, pr, 0x18, 0x1f, true);
        vga.cel(Wk, claw, 0x1f, 0x22, true);
        // 1459: the pointer ([2097]: a mouse is there).
        vga.copy(P, Wk, pmx, pmy, 0x12, 0x12, 0x64, 0x14);
        const mx = input.x;
        const my = input.y;
        vga.copy(P, Wk, mx, my, 0x12, 0x12, 0xc8, 0x14);
        code = 0;
        const left = si - 13 > mx;
        const right = si + 29 <= mx;
        const midX = !left && !right;
        const below = di + 13 <= my;
        const level0 = di - 13 <= my && di + 13 > my;
        const above = di - 13 > my || my < 2;
        if (midX && below) code = 0x32;
        if (left && below) code = 0x31;
        if (right && below) code = 0x33;
        if (level0 && left) code = 0x34;
        if (level0 && right) code = 0x36;
        if (midX && level0) code = 0x35;
        if (midX && above) code = 0x38;
        if (left && above) code = 0x37;
        if (right && above) code = 0x39;
        if (host.own) hand(code);
        if (falling) {
          if (pmx - 15 < ix && pmy - 19 < iy && pmx + 18 > ix && pmy + 18 > iy && pmy < 0x70) {
            vga.cel(Wk, falling, 0x64 - pmx + ix, 0x14 - pmy + iy, true);
            if (pmy > 0x5e) vga.fill(Wk, 0x64, 0x84 - pmy, 0x12, 0x12, 0);
          }
          if (mx - 15 < ix && my - 19 < iy && mx + 18 > ix && my + 18 > iy && my < 0x70) {
            vga.cel(Wk, falling, 0xc8 - mx + ix, 0x14 - my + iy, true);
            if (my > 0x5e) vga.fill(Wk, 0xc8, 0x84 - my, 0x12, 0x12, 0);
          }
          if (ix - 15 < mx && iy - 20 < my && ix + 18 > mx && iy + 18 > my) arrow(code, 0x104 - ix + mx, 0x14 - iy + my);
        }
        if (pmx - 34 < si && pmy - 17 < di && pmx + 18 > si && pmy + 18 > di) {
          vga.cel(Wk, 2, 0x64 - pmx + si, 0x14 - pmy + di, true);
          vga.cel(Wk, pr, 0x67 - pmx + si, 0x1e - pmy + di, true);
          vga.cel(Wk, claw, 0x6e - pmx + si, 0x21 - pmy + di, true);
        }
        if (mx - 34 < si && my - 17 < di && mx + 18 > si && my + 18 > di) {
          vga.cel(Wk, 2, 0xc8 - mx + si, 0x14 - my + di, true);
          vga.cel(Wk, pr, 0xcb - mx + si, 0x1e - my + di, true);
          vga.cel(Wk, claw, 0xd2 - mx + si, 0x21 - my + di, true);
        }
        arrow(code, 0xc8, 0x14);
        if (si - 15 < mx && di - 19 < my && si + 35 > mx && di + 17 > my) arrow(code, 0x15 - si + mx, 0x15 - di + my);
        if (pmx - 15 < mx && pmy - 19 < my && pmx + 18 > mx && pmy + 18 > my) arrow(code, 0x64 - pmx + mx, 0x14 - pmy + my);

        yield;                                // 184B
        addFrames(1);
        let h = 0x71 - iy;
        if (h > 0x13) h = 0x13;
        if (falling) vga.copy(Wk, S, 0x104, 0x13, 0x12, h, ix, iy + 0x1f);
        vga.copy(Wk, S, 0x14, 0x14, 0x26, 0x16, si - 1, di + 0x1f);
        vga.copy(Wk, S, 0x64, 0x14, 0x12, 0x12, pmx, pmy + 0x20);
        pmx = mx;
        pmy = my;
        vga.copy(Wk, S, 0xc8, 0x14, 0x12, 0x12, mx, my + 0x20);

        if (step === r418()) {
          // 18EF: a click steers like its key; a second one soon after on
          // the same arrow (within 25 steps of letting go) doubles the speed.
          const down = input.buttons & 1;
          if (!down && latch) { latch = 0; w16(0x416, 0); }
          if (!down || (latch & 1)) code = 0; else latch = 1;
          if (s416() >= 0) w16(0x416, s416() + 1);
          if (down && r418() === 4 && s416() !== -1) {
            if (s416() < 0x19) w16(0x418, 2);
            w16(0x416, -1);
          }
          const k = input.key();
          if (k !== null) code = k;
          if (DIRS[code]) steer(...DIRS[code]);
          else if (code === 0x35 || code === 0x0d) { w16(0x416, -1); w16(0x418, 4); dx = 0; dy = 0; }
          else if (code === 0x4d || code === 0x6d) toggleMusic();
          else if (code === 0x45 || code === 0x65) result.FX = result.FX === 0 ? 1 : 0;   // D4D5: it has none
          else if (code === 0x1b && !falling && si > 0xd7 && di < 0x5a) {
            // 1AD8: Esc at the dock gives up.
            yield* home();
            let left0 = 0;
            for (let k2 = 0; k2 < 14; k2++) if (u8(u16(0x2346) + k2) !== 0xff) left0 += 1;
            return { ...result, BBACK_1: hits, BBACK_2: left0, BREAK: 1 };
          }
          // 1C0B: the play area's edges.
          if ((di < 2 && dy < 0) || (di > 0x5d && dy > 0)) dy = 0;
          if ((si < 2 && dx < 0) || (si > 0x11d && dx > 0)) dx = 0;
          psi = si;
          pdi = di;
          di += dy;
          si += dx;
          continue;
        }
        if ((r418() >> 1) === step) {
          // 1C5E: a wall -- the hull, or the tower on it -- puts the boat back
          // and stops it.
          let hit = false;
          for (let k = 0, a = u16(0x2344); k < 14; k++, a += 6) {
            const x0 = s16(a); const x1 = s16(a + 2); const y0 = u8(a + 4); const y1 = u8(a + 5);
            if ((x1 > si && si + 0x21 > x0 && y1 > di + 4 && y0 < di + 0x0c)
                || (si + 0x0d < x1 && si + 0x15 > x0 && y0 < di + 0x10 && y1 > di)) { hit = true; break; }
          }
          if (hit) { hits += 1; si = psi; di = pdi; dx = 0; dy = 0; }
          if (!grab || falling) continue;
          // 1D00: the claw on an item takes one of its grabs; one with none
          // left comes loose (out of the picture) and sinks.
          for (let k = 0, a = u16(0x2348); k < 14; k++, a += 4) {
            const at = u16(0x2346) + k;
            const x = s16(a); const y = u8(a + 2); const cel = u8(a + 3);
            if (s8(at) > 0 && si + 0x14 > x && y < di + 0x10
                && x + u8(0x3f2 + cel) >= si + 0x0c && y + u8(0x3f8 + cel) >= di + 0x0b) {
              ds[at] -= 1;
              break;
            }
            if (s8(at) === 0) {
              ds[at] = 0xff;
              falling = cel; ix = x; iy = y;
              vga.copy(extra, P, x, y, 0x14, 0x14, x, y);    // CE45
            }
          }
          continue;
        }
        if (step === 1 && !falling) {
          // 1DEA: every item loose (DS:03EC, fourteen FFh) and at the dock.
          let all = true;
          for (let k = 0; k < 14; k++) if (u8(u16(0x2346) + k) !== u8(0x3ec + k)) all = false;
          if (all && si > 0xdc && di < 0x50) {
            yield* home();
            return { ...result, BBACK_1: hits, BBACK_2: Math.floor(frames() / 0x46) };
          }
        }
      }
    }

    // 1F6D's end: by BOOT, the job or a ride (the screen's rows 32..143
    // from the picture first); then D318, the music off.
    function* game(clock) {
      music.play(g.tune);                 // D2F7
      let out = {};
      host.scroll = mode === 1 ? 0 : mode === 2 ? 0x58 : null;   // (a ride's window: from the top, from row 88)
      host.backdrop = mode ? { px: P.slice(), dac: vga.dac } : null;   // (and its whole picture, the boat not in it yet)
      if (mode === 0) {
        setLevel();
        vga.move(S, 0x2800, P, 0, 0x8c00);
        out = yield* job();
      } else if (mode === 1) {
        vga.move(S, 0x2800, P, 0, 0x8c00);
        yield* rideDown(clock);
      } else if (mode === 2) {
        vga.move(S, 0x2800, P, 0x6e00, 0x8c00);
        yield* rideUp(clock);
      }
      return { ...result, ...out };
    }

    return g.run(game, { cursor: mode === 0 ? 'none' : '' });
  },
};
