// Info-Assistent (`exec berufe 7` and `exec berufe 15`), BERUFE.EXE 02DD:5B67
// and its routines 02DD:5230..5B66, with the comparisons 02DD:C2B3 / C38A,
// followed line for line; the screen and the text unit (mode 12h) are
// web/berufe/lib-monitor.js.
//
// A full-screen editor on the monitor: 16 rows of 62 columns over a text
// file, a mouse pointer of its own, an `_` cursor. The player corrects the
// file in place: letters typed are inserted, Backspace and Del delete, the
// arrows / Home / End / PgUp / PgDn move and scroll, a click puts the
// cursor (held above or below the text: scrolls). No Enter: the lines stay
// the lines. Esc or F2 end it (BREAK 1); with N = 7 the time BERUF_2 does.
//
// N = 7 (Elo's C source): INFOERR.DAT, the program with characters put in;
//   compared line by line with INFOASSI.DAT (C2B3).
// N = 15 (Erika's volunteer job): VOLON<BERUF_3 + 1>E.DAT, a decoded news
//   report with gaps ("verläß...hen"); compared word by word with
//   VOLON<n>.DAT (C38A); BBACK_1 the seconds.
// Either: BBACK_2 the lines (words) that were wrong and are now right,
// BBACK_3 those that were right and are now wrong, or wrong and still
// wrong but changed.
//
// N: main passes it (02DD:00AE push dx); here `n` in the start options,
// else params.N, else getvar('N'), else the game's first number (7).

import { startGame, cbb7 } from './lib-game.js';
import { host } from './vga.js';
import { loadText, text, bytesOf } from './lib-font.js';
import { Monitor, Crt, MonitorInput, monitorScreen, ptoP, pinsert, OK, drawOk } from './lib-monitor.js';

// -- C strings as the comparisons walk them -------------------------------
// A pointer is { m, o }: a byte array and an offset.
const at = (p, k = 0) => (p.o + k < p.m.length ? p.m[p.o + k] : 0);
/** 0000:2B1D strcmp. */
function strcmp(a, b) {
  for (let k = 0; ; k++) {
    const x = at(a, k);
    const y = at(b, k);
    if (x !== y) return x - y;
    if (!x) return 0;
  }
}
/** A line as C2B3 / C38A see it (a pointer to its bytes and a NUL). */
const cline = (b) => ({ m: Uint8Array.from([...(b || []), 0]), o: 0 });

// (the workbench's, README "Changed from the original" -- the user's: INFOERR.DAT's faults all characters put in, to be
// deleted, as in its other 201 faulty lines. As shipped line 17 had an `i` changed to `ü`; 103 was empty where the
// right line has 8 blanks, 176 a tab where it has 8 -- faults no one can see -- and 168, 215 a tab with their put-in
// character; 419, 420, 432 a small `e` among the put-in ones where the right line has `E`. Now: the `i` there, the
// blanks for the tabs and the empty line (103, 176 right lines then), the `E`. Line -> [as shipped, as played].)
export const ERR_FIXES = {
  17: [' prüntf("%02u:%02u:%02u",h,m,s);', ' prüintf("%02u:%02u:%02u",h,m,s);'],
  103: ['', '        '],
  168: ['\tretuärn -1;', '        retuärn -1;'],
  176: ['\treturn -1;', '        return -1;'],
  215: ['\tfree(texätbuf);', '        free(texätbuf);'],
  419: ['#ifndüeüf __USR_TYPäeüDäeöFS_H', '#ifndüeüf __USR_TYPäEüDäEöFS_H'],
  420: ['#düeöfinüeä __USR_TYPüeüDüeüFS_H', '#düeöfinüeä __USR_TYPüEüDüEüFS_H'],
  432: ['#döeöfinöeö DBYTäeö(a) (*(dbytüeö*)(&(a))', '#döeöfinöeö DBYTäEö(a) (*(dbytüeö*)(&(a))'],
};

export const port = {
  async start(args) {
    const { canvas, params, getvar = null, assets, done, n = null, game = null } = args;
    const read = cbb7(params, getvar);         // CBB7
    const N = Number(n ?? params.N ?? (getvar ? getvar('N') : 0)) || game?.numbers?.[0] || 7;   // di
    // The monitor's own screen and input (lib-monitor.js): no mode 13h, no
    // effects; D24D "SONGS\RFJOBMUS.CMF".
    const g = await startGame(args, { song: 'rfjobmus', vga: false, sounds: false });
    const { debug, music, result } = g;
    const { ds } = g.seg;

    // The files: 5BB0 (N 7) INFOERR.DAT; else VOLON<BERUF_3 + 1>E.DAT (the
    // reference VOLON<n>.DAT read at the end). C968 can't open one (a
    // level past 2): its CD8D exits before ROCKVAR.DAT -- nothing written.
    const level = N === 7 ? 0 : ((read('BERUF_3') + 1) << 16) >> 16;   // si
    const errName = N === 7 ? 'INFOERR.DAT' : `VOLON${level}E.DAT`;
    const refName = N === 7 ? 'INFOASSI.DAT' : `VOLON${level}.DAT`;
    let C;
    let A;
    try {
      [C, A] = await Promise.all([loadText(assets, errName), loadText(assets, refName)]);
    } catch {
      debug.vars = {};
      done({});
      return () => {};
    }
    if (N === 7) for (const [n, [was, now]] of Object.entries(ERR_FIXES)) if (text(C[n] ?? new Uint8Array(0)) === was) C[n] = bytesOf(now);

    const mon = new Monitor(canvas);
    const input = g.adopt(new MonitorInput(canvas, ds));
    const crt = new Crt(mon, ds, input);
    // 5B67: BD31, [2DDC] 0, 0000:16A4(12h), BE19, D24D RFJOBMUS, D2F7,
    // window(11, 6, 74, 21), [209D] 1, C7E7(158h, 248h, 44h, 50h): the
    // pointer in x 80..584, y 68..344; 09C9 (the unit's cursor off).
    ds[0x2ddc] = 0;
    crt.textMode(0x12);
    await monitorScreen(crt, assets);
    music.play('rfjobmus');
    crt.window(0x0b, 6, 0x4a, 0x15);
    ds[0x209d] = 1;
    input.window(0x50, 0x248, 0x44, 0x158);
    crt.cursorOff();

    const left = () => ds[0x2dda];
    const top = () => ds[0x2ddb];
    // The editor's state: [B44] the first line shown, [B46]/[B48] the
    // pointer as last drawn, [B4A]/[B4C] the cursor (column 1..62+, row
    // 1..16), [23F6]/[23F4] where its `_` was drawn.
    let b44 = 1;
    let b46 = 0;
    let b48 = 0;
    let b4a = 1;
    let b4c = 1;
    let s23f6 = 0;
    let s23f4 = 0;
    let B = null;                             // [23F8]: the lines being edited
    let deadline = 0;                         // bp-4 / bp-2 (N 7), else the start

    // -- the pointer (02DD:D0EE / D051 / D150, 5277 / 528A) ----------------
    // 10 rows of 16 pixels from plane offset y * 80 + x / 8: kept at
    // A000:FF00 (latch copies, write mode 1), the arrow ANDed / ORed in by
    // plane (mask DS:1B80, words big-endian, image DS:1B94, shifted by x & 7).
    // (VR's game room -- vga.js `host.direct`: the arrow's bytes past the row's end left out, not wrapped onto the
    // next row's start -- the arrow partly gone at the right edge: the user's)
    const off = (x, k) => host.direct && (x >> 3) + k >= 0x50;
    const save = (x, y) => {                  // D0EE
      let si = (y * 0x50 + (x >> 3)) & 0xffff;
      let di = 0xff00;
      for (let r = 0; r < 10; r++) {
        for (let k = 0; k < 2; k++) { if (!off(x, k)) mon.getByte(di).set(mon.getByte(si + k)); di++; }
        si = (si + 0x50) & 0xffff;
      }
    };
    const restore = (x, y) => {               // D150
      let di = (y * 0x50 + (x >> 3)) & 0xffff;
      let si = 0xff00;
      for (let r = 0; r < 10; r++) {
        for (let k = 0; k < 2; k++) { if (!off(x, k)) mon.getByte(di + k).set(mon.getByte(si)); si++; }
        di = (di + 0x50) & 0xffff;
      }
    };
    const draw = (x, y) => {                  // D051
      const cl = x & 7;
      let di = (y * 0x50 + (x >> 3)) & 0xffff;
      for (let r = 0; r < 10; r++) {
        const mask = (((ds[0x1b80 + 2 * r] << 8) | ds[0x1b81 + 2 * r]) >> cl) | ((0xffff << (16 - cl)) & 0xffff);
        const img = (ds[0x1b94 + r] << 8) >> cl;
        const p = [...mon.getByte(di), ...mon.getByte(di + 1)];
        for (let b = 0; b < 16; b++) {
          const m = (mask >> (15 - b)) & 1;
          const i = (img >> (15 - b)) & 1;
          p[b] = (m ? p[b] : 0) | (i ? 0x0f : 0);
        }
        mon.getByte(di).set(p.slice(0, 8));
        if (!off(x, 1)) mon.getByte(di + 1).set(p.slice(8));
        di = (di + 0x50) & 0xffff;
      }
    };
    const p5277 = () => { if (ds[0x2097]) restore(b46, b48); };
    const p528a = () => { if (ds[0x2097]) { save(b46, b48); draw(b46, b48); } };

    // -- the cursor -------------------------------------------------------
    const p52a8 = () => mon.writeChar(0x5f, 0x8a, 1);   // int 10h AX=095Fh BX=8Ah: `_` XOR 0Ah
    const p52b4 = () => {
      crt.gotoxy(b4a & 0xff, b4c & 0xff);
      p52a8();
      s23f6 = b4a;
      s23f4 = b4c;
    };
    const p5338 = () => { crt.gotoxy(s23f6 & 0xff, s23f4 & 0xff); p52a8(); };
    // The pointer near a cursor at (col, row): x - 8 < cx < x + 10, y - 3 <
    // cy < y + 11, cx / cy the `_`'s first pixel and line.
    const near = (col, row) => {
      const cx = ((left() + col) << 3) - 8;
      const cy = ((top() + row) << 4) - 3;
      return b46 - 8 < cx && b46 + 0xa > cx && b48 - 3 < cy && b48 + 0xb > cy;
    };
    const p52d1 = () => { const s = near(b4a, b4c); if (s) p5277(); p52b4(); if (s) p528a(); };
    const p5349 = () => { const s = near(s23f6, s23f4); if (s) p5277(); p5338(); if (s) p528a(); };
    const p5773 = () => {
      const s = near(s23f6, s23f4) || near(b4a, b4c);
      if (s) p5277();
      p5338();
      p52b4();
      if (s) p528a();
    };
    // 5828: the pointer's y near the cursor row's `_`.
    const p5828 = () => { const cy = ((top() + b4c) << 4) - 3; return b48 - 3 < cy && b48 + 0xb > cy; };

    // A line on its row: white on grey, the rest of the row grey (clreol in 5).
    const showLine = (row, idx) => {
      crt.gotoxy(1, row & 0xff);
      ds[0x2ddc] = 0x5f;
      crt.cputs(B[idx] || new Uint8Array(0));   // 0000:1369
      ds[0x2ddc] = 5;
      crt.clreol();                           // 0000:0F83
    };

    // 53B0: the 16 rows from [B44]; the pointer off while its own row is
    // drawn (on before the next).
    const p53b0 = () => {
      const si = (b48 >> 4) - top();
      if (si === -1) p5277();
      for (let r = 0; r < 0x10; r++) {
        crt.gotoxy(1, (r + 1) & 0xff);
        ds[0x2ddc] = 0x5f;
        if (r === si) p5277();
        if (B[0] >= r) crt.cputs(B[b44 + r] || new Uint8Array(0));
        ds[0x2ddc] = 5;
        crt.clreol();
        if (si + 1 === r) p528a();
      }
      if (si === 0xf) p528a();
    };

    // 5438: the window's pixel rows moved down a text row with latch
    // copies (write mode 1), 62 bytes a row from column `x1 - 1` -- the
    // window's last two columns stay -- rows bottom * 16 .. top * 16 + 1
    // to 16 below, bottom up (so the first row copied lands below the
    // window). The pointer off and on as the copy passes it. Returns
    // whether it is still off.
    const p5438 = (x1, y1, x2, y2) => {
      const py = b48;                         // bp-2
      let off = 0;                            // bp-6
      const w = x2 - x1;                      // [bp+6]
      const yTop = (y1 - 1) << 4;             // [bp+8]
      const yBot = y2 << 4;                   // bp-4
      let row = yBot - 1;                     // [bp+4]
      if (row + 0x12 >= py && row - 0x1b < py) { p5277(); off = 1; }
      let si = (0x50 * yBot + x1 - 1) & 0xffff;
      let di = (si + 0x500) & 0xffff;
      for (let bx = yBot - yTop; bx > 0; bx--) {
        if (py + 0x1b === row) { p5277(); off = 1; }
        for (let k = 0; k < w; k++) mon.getByte(di + k).set(mon.getByte(si + k));
        si = (si + w - (0x50 + w)) & 0xffff;
        di = (di + w - (0x50 + w)) & 0xffff;
        if (py - 0x12 === row) { p528a(); off = 0; }
        row--;
      }
      return off;
    };
    // 551E: the same up, top down: rows top * 16 + 16 .. bottom * 16 - 1
    // to 16 above.
    const p551e = (x1, y1, x2, y2) => {
      const py = b48;
      let off = 0;
      const w = x2 - x1;
      const yTop = (y1 - 1) << 4;             // bp-4
      const yBot = y2 << 4;                   // [bp+4]
      let row = yTop + 0x10;                  // [bp+8]
      if (b48 + 0xb < row + 0x10 && b48 + 0xb >= yTop) { p5277(); off = 1; }
      let di = (0x50 * yTop + x1 - 1) & 0xffff;
      let si = (di + 0x500) & 0xffff;
      for (let bx = yBot - yTop; bx > 0; bx--) {
        if (py === row) { p5277(); off = 1; }
        for (let k = 0; k < w; k++) mon.getByte(di + k).set(mon.getByte(si + k));
        si = (si + w + (0x50 - w)) & 0xffff;
        di = (di + w + (0x50 - w)) & 0xffff;
        if (row - 0x1b === py) { p528a(); off = 0; }
        row++;
      }
      return off;
    };

    // 5605: a line up (the cursor on row 1): 0 at the top.
    const p5605 = () => {
      if (b44 <= 1) return 0;
      p5349();
      b44--;
      const off = p5438(left() + 1, top() + 1, ds[0x2dd8], ds[0x2dd9]);
      ds[0x2ddc] = 0x5f;
      crt.gotoxy(1, 1);
      crt.cputs(B[b44] || new Uint8Array(0));
      ds[0x2ddc] = 5;
      crt.clreol();
      if (off) p528a();
      p52d1();
      return 1;
    };
    // 567C: a line down (row 16): 0 at the end (count - 16 < [B44], unsigned).
    const p567c = () => {
      if (((B[0] - 0x10) & 0xffff) < b44) return 0;
      p5349();
      b44++;
      const off = p551e(left() + 1, top() + 1, ds[0x2dd8], ds[0x2dd9]);
      crt.gotoxy(1, 0x10);
      ds[0x2ddc] = 0x5f;
      crt.cputs(B[b44 + 0xf] || new Uint8Array(0));
      ds[0x2ddc] = 5;
      crt.clreol();
      if (off) p528a();
      p52d1();
      return 1;
    };
    const p56ff = () => { b44 -= 0xf; if (b44 < 1) b44 = 1; p53b0(); p52d1(); };           // PgUp
    const p5718 = () => {                                                                     // PgDn
      b44 += 0xf;
      if (((B[0] - 0xf) & 0xffff) < b44) b44 = B[0] - 0xf;
      p53b0();
      p52d1();
    };
    const p573d = () => { b44 = 1; p53b0(); b4c = 1; b4a = 1; p52d1(); };                   // Home
    const p5753 = () => { b44 = B[0] - 0xf; p53b0(); b4a = 1; b4c = 0x10; p52d1(); };        // End

    const strlen = (b) => { let k = 0; while (k < b.length && b[k]) k++; return k; };
    // strcpy(line + col - 1, line + col): the character before / under the
    // cursor out (a new, shorter array here).
    const cut = (line, at0) => Uint8Array.from([...line.subarray(0, at0), ...line.subarray(at0 + 1, strlen(line))]);

    // 5855: Backspace.
    const p5855 = () => {
      if (b4a <= 1) return;
      const si = b44 + b4c - 1;
      const len = strlen(B[si]);
      if (len >= b4a - 1) {
        const hid = p5828();
        if (hid) p5277();
        b4a--;
        B[si] = cut(B[si], b4a - 1);
        ds[0x2ddc] = 0x5f;
        crt.gotoxy(1, b4c & 0xff);
        crt.cputs(B[si]);
        ds[0x2ddc] = 5;
        crt.clreol();
        p52b4();
        if (hid) p528a();
      } else {
        b4a = len + 1;
        p5773();
      }
    };
    // 591E: Del.
    const p591e = () => {
      const si = b44 + b4c - 1;
      if (strlen(B[si]) < b4a) return;
      const hid = p5828();
      if (hid) p5277();
      B[si] = cut(B[si], b4a - 1);
      showLine(b4c, si);
      p52b4();
      if (hid) p528a();
    };
    // 59C5: a character put in at the cursor -- not on a line of 62 or
    // more, not past a line's end.
    const p59c5 = (ch) => {
      const di = b44 + b4c - 1;
      if (strlen(B[di]) >= 0x3e) return;
      const P = ptoP(B[di]);                  // 0000:10B2 -> bp-48h
      if (P[0] < b4a - 1) return;
      const hid = p5828();
      if (hid) p5277();
      ds[0xb4f] = ch;
      pinsert(ds.subarray(0xb4e), P, b4a & 0xff);   // 0000:113E
      B[di] = P.slice(1, 1 + P[0]);           // 0000:22D7 free, 5230 strdup
      showLine(b4c, di);
      b4a++;
      p52b4();
      if (hid) p528a();
    };

    // 5AD3: [23F8] a table of copies of the file's lines (5230: malloc,
    // 0000:29B7), entry 0 its count.
    B = [C[0]];
    for (let i = 1; i <= C[0]; i++) B.push(Uint8Array.from(C[i]));

    // C2B3 (N 7): line by line, for the file's count. C38A (N 15): word by
    // word (strtok " "), while the error file's and the edited line's
    // words last and the reference line is not empty.
    const judge = (counts, c, b, a) => {
      if (strcmp(c, a) === 0) { if (strcmp(c, b) !== 0) counts.bad++; } else if (strcmp(c, b) !== 0) {
        if (strcmp(b, a) === 0) counts.good++; else counts.bad++;
      }
    };
    const c2b3 = () => {
      const counts = { good: 0, bad: 0 };     // [1B30] / [1B32]
      for (let si = 0; si < C[0]; si++) judge(counts, cline(C[si + 1]), cline(B[si + 1]), cline(A[si + 1]));
      return counts;
    };
    // C38A (N 15), as shipped: the three lines strcpy'd and cut with strtok(" ") -- one static place, so from the second
    // word on each step compares the rest of the line from that word: a word changed in the k-th place counted k - 1
    // times. The workbench's (README, "Changed from the original"; the user's): each word once -- the k-th of the
    // edited line against the k-th of the error file's and the right one's, a word added or taken away counting as
    // one changed.
    const c38a = () => {
      const counts = { good: 0, bad: 0 };
      const words = (x) => { const out = []; for (let i = 0; i < x.length;) { if (x[i] === 0x20) { i++; continue; } let j = i; while (j < x.length && x[j] !== 0x20) j++; out.push(x.subarray(i, j)); i = j; } return out; };
      const none = new Uint8Array(0);
      for (let si = 1; si <= C[0]; si++) {
        const we = words(C[si] || none), wb = words(B[si] || none), wa = words(A[si] || none);
        for (let k = 0; k < Math.max(we.length, wb.length, wa.length); k++) judge(counts, cline(we[k] ?? none), cline(wb[k] ?? none), cline(wa[k] ?? none));
      }
      return counts;
    };

    debug.vars = {
      N,
      file: errName,
      get top() { return b44; },
      get cursor() { return [b4a, b4c]; },
      get pointer() { return [b46, b48]; },
      get ticks() { return crt.ticks(); },
      get deadline() { return deadline; },
      get screen() { return mon.text(5, 20).map((r) => r.slice(10, 74).trimEnd()); },   // the window
      line: (i) => text(B[i] || []),
      get changed() {
        const out = {};
        for (let i = 1; i <= C[0]; i++) if (strcmp(cline(C[i]), cline(B[i])) !== 0) out[i] = text(B[i]);
        return out;
      },
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: ds[0x209c] });

    // (VR's game room -- vga.js `host.direct` -- only: the monitor's I/O button, bottom left, an OK -- pressed, the edit
    // over as when its time is up: the lines compared, no BREAK -- the pointer free of the window to reach it; a
    // click moving the cursor only within the window, where the original's pointer stays. The user's; the workbench
    // as the original: there no way to hand it in early)
    const inWindow = (x, y) => x >= 0x50 && x <= 0x248 && y >= 0x44 && y <= 0x158;   // (C7E7: x 80..584, y 68..344)
    const okButton = () => drawOk(mon);

    // (VR's game room, OK pressed -- the user's: for 10 s the lines shown marked as they are judged -- scrolling by the
    // keys, not editing, meanwhile; each scroll the lines come into view marked too: a line mended (it
    // was faulty, now right) on light green, one spoiled (it was right, now changed) on dark yellow, the faulty
    // characters left in a faulty line in red -- those not in its longest run shared with the right line; a right line
    // left as it is. Drawn over the planes, Monitor.paint)
    const same = (x, y) => strcmp(cline(x), cline(y)) === 0;
    const wrongChars = (b, a) => {   // (b's characters not in a longest common subsequence with a)
      const n = b.length, m = a.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = b[i] === a[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      const bad = new Set();
      for (let i = 0, j = 0; i < n;) {
        if (j < m && b[i] === a[j]) { i++; j++; } else if (j < m && L[i][j + 1] >= L[i + 1][j]) j++; else { bad.add(i); i++; }
      }
      return bad;
    };
    /** The marking of the rows shown (Monitor.paint, over the planes: no colour of the screen's own touched) --
     *  again after each scroll, from scratch. */
    function marker() {
      const P = mon.px, x0 = left() * 8, y0 = top() * 16, bgOf = P[(y0 + 8) * 640 + x0 + 63 * 8];   // (the window's ground: its last column)
      mon.paint ??= new Uint8Array(640 * 480);
      return () => {
        const M = mon.paint;
        for (let yy = y0; yy < y0 + 0x100; yy++) M.fill(0, yy * 640 + x0, yy * 640 + x0 + 0x3e * 8);   // (the text's columns: not the scrollbar)
        for (let r = 0; r < 0x10; r++) {
          const i = b44 + r;
          if (i > B[0]) break;
          const e = C[i] || new Uint8Array(0), b = B[i] || new Uint8Array(0), a = A[i] || new Uint8Array(0);
          // (by column: its ground -- 1 green, 2 yellow -- and its wrong characters)
          const g = new Uint8Array(0x3e), w = new Uint8Array(0x3e);
          const mark = (from, to, ground, wrong) => {
            for (let c = from; c < to && c < 0x3e; c++) if (ground) g[c] = ground;
            for (const k of wrong ?? []) if (from + k < 0x3e) w[from + k] = 1;
          };
          if (N === 7) {
            if (same(e, a)) { if (!same(b, e)) mark(0, 0x3e, 2); }
            else if (same(b, a)) mark(0, 0x3e, 1);
            else mark(0, 0x3e, same(b, e) ? 0 : 2, wrongChars(b, a));   // (changed and still wrong: spoiled too -- the user's)
          } else {
            // (N 15, the gaps: word by word -- the k-th of the edited line against the k-th of the error file's and the
            // right one's, each over its own columns: a gap filled right green, one filled wrong or a right word
            // changed yellow, the wrong letters light red; a gap left as it was its dots red. The user's)
            const words = (x) => { const out = []; for (let i = 0; i < x.length;) { if (x[i] === 0x20) { i++; continue; } let j = i; while (j < x.length && x[j] !== 0x20) j++; out.push([i, x.subarray(i, j)]); i = j; } return out; };
            const we = words(e), wb = words(b), wa = words(a);
            wb.forEach(([at, bw], k) => {
              const ew = we[k]?.[1] ?? new Uint8Array(0), aw = wa[k]?.[1] ?? new Uint8Array(0), end = at + bw.length;
              if (same(ew, aw)) { if (!same(bw, ew)) mark(at, end, 2, wrongChars(bw, aw)); }
              else if (same(bw, aw)) mark(at, end, 1);
              else mark(at, end, same(bw, ew) ? 0 : 2, wrongChars(bw, aw));
            });
          }
          if (!g.some((x) => x) && !w.some((x) => x)) continue;
          for (let c = 0; c < 0x3e; c++) for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 8; xx++) {
            const o = (y0 + r * 16 + yy) * 640 + x0 + c * 8 + xx;
            if (P[o] === bgOf) { if (g[c]) M[o] = g[c]; } else if (w[c]) M[o] = g[c] ? 6 : 3;
          }
        }
      };
    }

    // (VR's game room: a scrollbar on the monitor's blank light strip right of the window (x 604..628) -- its track the
    // text's length, its thumb the 16 lines shown -- where the text is longer than the window; shown only, not for the
    // mouse: the user's)
    let barAt = -1;
    function scrollbar() {
      if (!host.direct || B[0] <= 0x10 || barAt === b44) return;
      barAt = b44;
      const M = (mon.paint ??= new Uint8Array(640 * 480)), x = 608, w = 14, y0 = top() * 16, h = 0x100;
      const thumb = Math.max(12, Math.round(h * 0x10 / B[0])), at = Math.round((h - thumb) * (b44 - 1) / Math.max(1, B[0] - 0xf - 1));
      for (let yy = 0; yy < h; yy++) M.fill(yy >= at && yy < at + thumb ? 5 : 4, (y0 + yy) * 640 + x, (y0 + yy) * 640 + x + w);
    }

    function* run(clock) {
      crt.clock = clock;
      if (N === 7) deadline = crt.ticks() + (((read('BERUF_2') * 0x12) << 16) >> 16);
      else deadline = crt.ticks();
      p53b0();
      input.setPos(0x140, 0xc8);              // 0000:0DCA(320, 200)
      p52b4();
      b46 = ds[0x2098] | (ds[0x2099] << 8);
      b48 = ds[0x209a] | (ds[0x209b] << 8);
      if (host.direct) okButton();
      save(b46, b48);                         // D0EE
      let ended = 'key', perfect = false;
      let wasHeld = true;                     // (the OK: a press, not a button held from before)
      for (;;) {
        // 5C5D: the retrace; the pointer off.
        yield;
        scrollbar();
        p5277();
        if (N === 7 && crt.ticks() === deadline) { ended = 'time'; break; }   // equal, both words
        b46 = (ds[0x2098] | (ds[0x2099] << 8)) << 16 >> 16;
        b48 = (ds[0x209a] | (ds[0x209b] << 8)) << 16 >> 16;
        p528a();
        const k = input.key();                // int 16h AH=1 / AH=0
        if (k !== null) {
          let dx = k;
          if (dx & 0xff) dx &= 0xff;
          let out = false;
          switch (dx) {                       // the table at 5E42
            case 0x08: p5855(); break;
            case 0x1b: case 0x3c00: out = true; break;   // Esc, F2: 5D46
            // (VR's game room -- the user's: Home and End the cursor to the current line's start and end, as an editor's;
            // the original's (573D, 5753) the first and the last line. Page Up / Down a page each, as the original's)
            case 0x4700: if (host.direct) { b4a = 1; p5773(); } else p573d(); break;
            case 0x4800: if (b4c > 1) { b4c--; p5773(); } else p5605(); break;
            case 0x4900: p56ff(); break;
            case 0x4b00: if (b4a > 1) { b4a--; p5773(); } break;
            case 0x4d00: if (b4a < 0x3e) { b4a++; p5773(); } break;
            case 0x4f00: if (host.direct) { b4a = Math.min((B[b44 + b4c - 1]?.length ?? 0) + 1, 0x3e); p5773(); } else p5753(); break;
            case 0x5000: if (b4c < 0x10) { b4c++; p5773(); } else p567c(); break;
            case 0x5100: p5718(); break;
            case 0x5300: p591e(); break;
            default: if (dx > 0x1f && dx < 0x100) p59c5(dx); break;
          }
          if (out) break;
          // (the workbench's: Elo's top pay sure -- over 15 lines mended, at most 1 spoiled, 28800402 as the workbench
          // has it -- the edit over as when the time is up: nothing after could raise it, more could only spoil it.
          // README, "Changed from the original")
          if (N === 7) { const c = c2b3(); if (c.good > 15 && c.bad < 2) { ended = 'time'; perfect = true; break; } }
          // (and Erika's, N 15: over 20 mended, under 4 spoiled, within 600 s -- 35200103's 200 -- the text over as by F2,
          // counted as she counts, C38A)
          if (N === 15 && crt.ticks() - deadline <= 600 * 0x12) { const c = c38a(); if (c.good > 20 && c.bad < 4) { ended = 'time'; perfect = true; break; } }
        }
        if (host.direct) {
          const held = Boolean(ds[0x209c] & 1);
          if (held && !wasHeld && b46 >= OK.x0 && b46 <= OK.x1 && b48 >= OK.y0 && b48 <= OK.y1) { ended = 'ok'; break; }
          wasHeld = held;
          if (held && !inWindow(b46, b48)) continue;
          // (the pointer scrolls nothing: above or below the lines nothing -- the keys scroll; the user's)
          if (held) { const si = (b48 >> 4) - top() + 1; if (si < 1 || si > 0x10) continue; }
        }
        // 5DB1: the button held: the cursor to the pointer's cell; above or
        // below the text a line scrolled instead.
        if (ds[0x209c] & 1) {
          b4a = (b46 >> 3) - left() + 1;
          const si = (b48 >> 4) - top() + 1;
          if (si !== 0 && si <= 0x10) { b4c = si; p5773(); continue; }
          if (si === 0) { b4c = 1; if (p5605()) continue; } else { b4c = 0x10; if (p567c()) continue; }
          p5773();
        }
      }
      if (ended === 'ok') {   // (10 s at 70 Hz: the marks, scrolling only; the pointer off -- b46/b48 off the window, so
        // the redraws leave it off -- its place read for the button above or below the text)
        p5277(); b46 = 0; b48 = 0;
        const mark = marker(); mark();
        for (let f = 0; f < 700; f++) {
          yield;
          scrollbar();
          let moved = false;
          const k = input.key();
          if (k !== null) {
            let dx = k;
            if (dx & 0xff) dx &= 0xff;
            moved = true;
            switch (dx) {
              case 0x4700: p573d(); break;
              case 0x4f00: p5753(); break;
              case 0x4900: p56ff(); break;
              case 0x5100: p5718(); break;
              case 0x4800: if (b4c > 1) { b4c--; p5773(); } else p5605(); break;
              case 0x5000: if (b4c < 0x10) { b4c++; p5773(); } else p567c(); break;
              default: moved = false;
            }
          }
          // (the pointer scrolls nothing here: OK and the cursor only -- the user's)
          if (moved) mark();
        }
      }
      if (ended === 'key') result.BREAK = 1;  // 5D46: CC44 "BREAK" 1
      mon.setMode(0x13);
      let counts;
      if (N === 7) counts = c2b3();           // 5E1D: C968 "INFOASSI.DAT"
      else {
        result.BBACK_1 = Math.trunc((crt.ticks() - deadline) / 0x12);   // 0000:194B
        counts = c38a();                      // C968 "VOLON%i.DAT"
      }
      result.BBACK_2 = counts.good;           // CC44 "BBACK_2" [1B30]
      result.BBACK_3 = counts.bad;            // CC44 "BBACK_3" [1B32]
      // (ended by itself at the top pay -- not by OK or the time: `perfect`, not a variable written back -- the job
      // room's tone before the next round, vr/main.js endJob)
      if (perfect) Object.defineProperty(result, 'perfect', { value: true });
      return result;                          // D318
    }

    return g.run(run, { screen: mon });
  },
};

