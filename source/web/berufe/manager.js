// The Manager (`exec berufe 24`), BERUFE.EXE 02DD:91E1 and the routines it
// runs, 02DD:8947..91E0, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Rockfellow's desk: letters (offers from suppliers) lie on it in a grid of
// 6 x 5 places. The left button picks one up and puts it back (on the first
// free place), the right button reads it (the one held, else the place's).
// BERUF_3 is the round:
//   0  sort: every letter of MANAGER.INF into one of three trays (each is
//      written into SAVE\M1..M3.SAV at once) or into the bin; it ends when
//      none is left.
//   1  the letters of SAVE\M1.SAV (the walls), 2 those of SAVE\M2.SAV (the
//      floor): the one put on the order tray gives BBACK_1 1..4, its place
//      in DS:12D6 / DS:12DE (the cheapest is 1), 0 for any other letter.
//   3  the letters of SAVE\M3.SAV (Mega-Movie): the calculator, where the
//      entry price is typed; BBACK_1 = round(price * 117.647) (1000 for 8.50).
// Esc: BREAK 1. A round whose file has no letters waits a second and
// writes BERUF_1 0.
//
// The SAVE files are the game's own disk: they are kept in the page
// (localStorage, so the story's four runs in a row see what the first wrote).
// Tests set one with `?msav1=managerd.dat,managerc.dat` (M1.SAV holding
// those names, as round 0 would have written it).

import { parseBank, host } from './vga.js';
import { startGame, bytes, cbb7 } from './lib-game.js';
import { bytesOf } from './lib-font.js';

// bytesOf (lib-font.js): the decoded text files (assets/berufe/text, UTF-8)
// back to the bytes the game reads.
const ascii = (b) => String.fromCharCode(...b);

// The SAVE directory (DOS files, kept in the page).
const disk = new Map();
const KEY = (name) => `dejavu.berufe.${name}`;
const fileGet = (name) => {
  if (disk.has(name)) return disk.get(name);
  try {
    const v = globalThis.localStorage?.getItem(KEY(name));
    if (v !== null && v !== undefined) { disk.set(name, v); return v; }
  } catch { /* no storage */ }
  return null;
};
const filePut = (name, v) => {
  disk.set(name, v);
  try { globalThis.localStorage?.setItem(KEY(name), v); } catch { /* no storage */ }
};

export const port = {
  async start(args) {
    const { params, getvar = null, assets, done } = args;
    const read = cbb7(params, getvar);
    // C634 "PUTASSI": .pal to DAC 0..127, the picture to [1B2C]. (The ramp
    // 248..254 is not set by this game; nothing here uses it.)
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putassi', banks: { mgr: 'manager.gra', calc: 'manacalc.gra' },
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16, s16, w16 } = g.seg;
    const cstr = (a) => { const out = []; while (ds[a]) out.push(ds[a++]); return Uint8Array.from(out); };

    // Tests: a SAVE file as round 0 writes it.
    const q = new URLSearchParams(globalThis.location?.search || '');
    for (const n of [1, 2, 3]) {
      if (!q.has(`msav${n}`)) continue;
      const names = q.get(`msav${n}`).split(',').filter(Boolean);
      filePut(`SAVE\\M${n}.SAV`, `#${names.map((s) => `${s}\r\n`).join('')}TEXTENDE\r\n\r\n`);
    }

    // C968: a text file's lines up to "TEXTENDE" (DS:1DBC, 0000:2B1D strcmp).
    // A name starting with "!" is a path of its own, the rest are
    // DATA\BERUFE\<name> (C55B). The first byte is skipped; `#` there means
    // plain, else every byte is XOR the sum of the name's first three
    // letters upper-cased; CR dropped, LF ends a line. Without TEXTENDE the
    // original reads empty lines at the end of the file until the memory is
    // gone (CDC6, the error exit): null here, as is a file not there (CD8D).
    const textEnd = cstr(0x1dbc);
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const parse = (raw, name) => {
      if (!raw || !raw.length) return null;
      const up = (c) => (c >= 0x61 && c <= 0x7a ? c - 0x20 : c);
      const key = raw[0] === 0x23 ? 0 : (up(name.charCodeAt(0)) + up(name.charCodeAt(1)) + up(name.charCodeAt(2))) & 0xff;
      const lines = [];
      let line = [];
      for (let i = 1; i < raw.length; i++) {
        const c = raw[i] ^ key;
        if (c === 0x0d) continue;
        if (c === 0x0a) {
          const l = Uint8Array.from(line);
          if (same(l, textEnd)) return lines;
          lines.push(l);
          line = [];
        } else line.push(c);
      }
      return same(Uint8Array.from(line), textEnd) ? lines : null;
    };
    // The DATA\BERUFE files as extracted (decoded already: the lines, cp437 again).
    const dataFile = async (name) => {
      const r = await fetch(`${assets}text/${name.toLowerCase()}.txt`);
      if (!r.ok) return null;
      const lines = (await r.text()).split('\n').map(bytesOf);
      const i = lines.findIndex((l) => same(l, textEnd));
      return i < 0 ? null : lines.slice(0, i);
    };
    const c968 = async (nameBytes) => {
      const name = ascii(nameBytes);
      if (name[0] === '!') {
        const v = fileGet(name.slice(1).toUpperCase());
        return v === null ? null : parse(Uint8Array.from(v, (ch) => ch.charCodeAt(0) & 0xff), name);
      }
      return dataFile(name);
    };

    // 91E1: 0000:140C(FFh, FFh, FFh, FFh): DAC colour 255 to white (the
    // DAC keeps the low six bits: 63). [2602] = CBB7 "BERUF_3".
    w16(0x2602, read('BERUF_3'));
    const level = s16(0x2602);
    // Round 0: 0000:0D87 creat SAVE\M1..M3.SAV ([2600], [25FE], [25FC]),
    // 0000:0DB5 write "#" to each.
    const FD = { 0x2600: 'SAVE\\M1.SAV', 0x25fe: 'SAVE\\M2.SAV', 0x25fc: 'SAVE\\M3.SAV' };
    const write = (fd, s) => filePut(FD[fd], (fileGet(FD[fd]) ?? '') + s);
    if (level === 0) for (const fd of [0x2600, 0x25fe, 0x25fc]) filePut(FD[fd], ds[0x13d9] === 0x23 ? '#' : '');

    // 8B7D's files, read here before the game runs (the original reads
    // them where it draws the desk, 7 retraces in): C968 of DS:12CE[level],
    // then of each line.
    const listName = cstr(u16(0x12ce + 2 * (u16(0x2602) & 0x7fff)));
    const list = level >= 0 && level <= 3 ? await c968(listName) : null;
    const letters = list ? await Promise.all(list.map((l) => c968(l))) : [];
    // sprintf "desk%i.gra" ([2602] + 1), C6DD.
    const deskBytes = await bytes(`${assets}bin/desk${level + 1}.gra`).catch(() => null);
    if (!list || !deskBytes || letters.some((l) => !l)) {
      // CD8D / CDC6 / C6DD's failure: the error and exit() before ROCKVAR.DAT.
      console.warn('manager: file missing', ascii(listName));
      g.quit();
      done({});
      return () => {};
    }

    const { pic: P, screen: S } = vga;
    const { mgr, calc } = g.banks;
    const desk = parseBank(deskBytes);
    vga.setDac(0xff, 0xff, 0xff, 0xff);       // 0000:140C, before C634
    const fx = () => sounds.fx(5, 0x14);   // D415(5, 14h): fx 20 of RFJOBMUS
    // srand(0040:006C) (0000:1BED; rand is never called); [209D] 1.
    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7
    vga.move(S, 0, P, 0, 0xfa00);             // 0000:29B7: the picture to the screen

    // C7E7(1Eh, 25h, 11Ah, 87h) and 0000:0DCA(A0h, 5Ah) come after 8B7D;
    // the window holds from the first turn either way.
    const input = g.input({ x0: 0x1e, x1: 0x11a, y0: 0x25, y1: 0x87 }, { x: 0xa0, y: 0x5a });
    input.step = u16(0x1eea);                 // [1EEA], not set by this game
    // D647 (input.latchRight): space presses the right button for one turn.
    // Backspace for the calculator (int 16h gives 08h): vga.js's Input
    // takes only printable keys and its own list.
    const onKey = (e) => { if (e.key === 'Backspace') { input.keys.push(8); e.preventDefault(); } };
    document.addEventListener('keydown', onKey);

    // C135(colour, cel, x, y): the cel's shape in one colour, to the screen.
    const shape = (colour, n, x, y) => vga.silhouette(S, colour, n, x, y);
    // 8947(x, y, s): a string in MANAGER.GRA's letters (DS:1232 maps a
    // character below 9Ch to its cel; 2Dh and up, '%' among them, draw
    // nothing), 6 pixels a character, colour FFh; ß (E1h) is "ss", every
    // other character from 9Ch on a blank.
    const text = (x, y, s) => {
      for (const ch of s) {
        if (ch < 0x9c) {
          const g = u8(0x1232 + ch);
          if (g < 0x2d) shape(0xff, g, x, y);
        } else if (ch === 0xe1) {
          shape(0xff, 0x12, x, y);
          x += 6;
          shape(0xff, 0x12, x, y);
        }
        x += 6;
      }
    };
    // A letter's place: column n % 6, 20 apart from 7Eh; row n / 6, 18
    // apart from 35h.
    const place = (n) => [(n % 6) * 0x14 + 0x7e, Math.trunc(n / 6) * 0x12 + 0x35];
    const putLetter = (n) => {                // 89A5: the letter (cel 2Eh), picture and screen
      const [x, y] = place(n);
      vga.cel(P, 0x2e, x, y, true);           // BF8A
      vga.cel(S, 0x2e, x, y, true);           // BF94
    };
    const takeLetter = (n) => {               // 89E5: its place in colour 55h, both
      const [x, y] = place(n);
      vga.fill(P, x, y, 0x14, 0x12, 0x55);
      vga.fill(S, x, y, 0x14, 0x12, 0x55);
    };
    // 8C85(x, y): the place under a point, -1 off the grid. C's division
    // truncates: up to 19 pixels left of and 17 above the grid count as its
    // first column and row.
    const under = (x, y) => {
      const cx = Math.trunc((x - 0x7d) / 0x14);
      const si = Math.trunc((y - 0x34) / 0x12);
      if (cx < 0 || cx >= 6 || si < 0 || si >= 5) return -1;
      return si * 6 + cx;
    };
    const keyOrButton = () => input.keys.length > 0 || input.buttons !== 0;   // int 16h 1, [209C]

    // 8A37(di): letter di's text, 14 lines a page from 25,33 on a box of
    // colour 55h, "--TASTE--" under each page; a key or button turns it.
    function* readLetter(di) {
      input.latch();                          // D61D
      input.latchRight();                     // D647
      const lines = letters[di];              // [25C4 + 4 di]
      if (!(list.length > di)) return;        // [25F8]: the letters there are
      let si = 0x21;
      const taste = cstr(0x12ec);
      vga.fill(S, 0x19, 0x21, 0x10e, 0x6f, 0x55);
      for (let k = 0; k < lines.length; k++) {
        text(0x19, si, lines[k]);
        si += 7;
        if (si > 0x7c) {
          while (input.buttons) yield;
          text(0x1e, si + 5, taste);
          while (!keyOrButton()) yield;
          fx();
          input.keys.length = 0;              // the keys read away
          while (input.buttons) yield;
          vga.fill(S, 0x19, 0x21, 0x10e, 0x6f, 0x55);
          si = 0x21;
        }
      }
      text(0x1e, si + 5, taste);
      while (!keyOrButton()) yield;
      fx();
      input.keys.length = 0;
      while (input.buttons) yield;
      vga.move(S, 0, P, 0, 0xfa00);
    }

    // 8D1B(mode): the number typed, at 125,100; `mode` where the cursor (a
    // line of 5 under a character) was: 0 here, 1 one right (after a
    // backspace), -1 one left (after a character).
    const BUF = 0x25bc;                       // length, then the characters
    const showNumber = (mode) => {
      const len = u8(BUF);
      ds[BUF + len + 1] = 0;
      vga.fill(S, (len + mode) * 6 + 0x7e, 0x6a, 5, 1, 0x55);
      text(0x7d, 0x64, cstr(BUF + 1));
      vga.fill(S, len * 6 + 0x7d, 0x64, 0xd, 7, 0x55);
      vga.fill(S, len * 6 + 0x7e, 0x6a, 5, 1, 0xff);
    };
    // 0000:0C18 Pos(".", s) of the Pascal string at DS:13B0.
    const hasDot = () => {
      const len = u8(BUF);
      for (let i = 1; i <= len; i++) if (u8(BUF + i) === u8(0x13b1)) return i;
      return 0;
    };
    const atoi = (a) => {                     // 0000:2909
      let n = 0;
      while (ds[a] >= 0x30 && ds[a] <= 0x39) n = (n * 10 + ds[a++] - 0x30) & 0xffff;
      return (n << 16) >> 16;
    };
    // 8D92: up to 6 characters, digits and one '.' (',' gives one too, not
    // first); no more than two digits before it (a digit is refused while
    // atoi of what is there is 10 or more and there is no '.'). Backspace,
    // Enter once something is there. Neither Esc nor the mouse do anything;
    // a refused key goes back to int 16h without a redraw (8DA3).
    function* typeNumber() {
      ds[BUF] = 0;
      showNumber(0);                          // 8D9B
      for (;;) {
        let k;
        while ((k = input.key()) === null) yield;   // 8DA3 int 16h 0
        if (k & 0xff) k &= 0xff;
        if (k === 8 && u8(BUF) !== 0) { ds[BUF] -= 1; showNumber(1); continue; }
        if (k === 0xd && u8(BUF) !== 0) break;
        if (u8(BUF) >= 6) continue;
        if ((k === 0x2e || k === 0x2c) && u8(BUF) !== 0 && !hasDot()) {
          ds[BUF] += 1;
          ds[BUF + u8(BUF)] = 0x2e;
          showNumber(-1);
          continue;
        }
        if (k < 0x30 || k > 0x39) continue;
        ds[BUF + 1 + u8(BUF)] = 0;
        if (atoi(BUF + 1) >= 10 && !hasDot()) continue;
        ds[BUF] += 1;
        ds[BUF + u8(BUF)] = k;
        showNumber(-1);
      }
      return BUF;
    }
    // 1049:000A, Turbo Pascal: Val(s, r, code) (1101:005D, the code not
    // looked at), then 0 if r = 0 (1124:0434), else Round(r * 117.647)
    // (1124:0179, 03F7) -- the 6-byte real at 1049:007C, 1000 / 8.5. Done
    // in doubles here (the Real48 product could round differently right at
    // a half).
    const K = (() => {
      const b = [0x87, 0x81, 0x95, 0x43, 0x4b, 0x6b];
      let m = 0;
      for (let i = 5; i >= 1; i--) m = m * 256 + (i === 5 ? b[i] & 0x7f : b[i]);
      return 2 ** (b[0] - 129) * (1 + m / 2 ** 39);
    })();
    const value = (a) => {
      const r = parseFloat(ascii(cstr(a + 1))) || 0;
      if (r === 0) return 0;
      const v = r * K;
      return ((Math.sign(v) * Math.floor(Math.abs(v) + 0.5)) << 16) >> 16;
    };

    // 8CD0(n): letter n's name against DS:12CE[level * 4 + 1..4] (stricmp,
    // 0000:2B76): its place 1..4 there, 0 for none.
    const which = (n) => {
      const name = ascii(list[n - 1]).toUpperCase();
      for (let si = 0; si < 4; si++) {
        const t = ascii(cstr(u16(0x12ce + (u16(0x2602) << 3) + si * 2))).toUpperCase();
        if (name === t) return si + 1;
      }
      return 0;
    };

    debug.vars = {
      level,
      letters: list.map(ascii),
      get places() { return [...ds.slice(0x1214, 0x1214 + 0x1e)]; },
      get held() { return s16(0x12e6); },
      get left() { return left; },
      get saves() { return [1, 2, 3].map((n) => fileGet(`SAVE\\M${n}.SAV`)); },
      get typed() { return ascii(ds.slice(BUF + 1, BUF + 1 + u8(BUF))); },
    };
    debug.pointer = () => ({ x: input.x, y: input.y, buttons: input.buttons });
    let left = 0;

    function* game() {
      // 8B7D: 7 retraces, the desk (cel 0 at 33h,20h) to picture and screen
      // (BEFA, BEFF), its bank freed (C74C), MANAGER.GRA -> [2332].
      for (let i = 0; i < 7; i++) yield;
      vga.cels = desk;
      vga.cel(P, 0, 0x33, 0x20, false);
      vga.cel(S, 0, 0x33, 0x20, false);
      vga.cels = mgr;
      if (list.length === 0) {               // no letters: 70 retraces, BERUF_1 0
        for (let i = 0; i < 0x46; i++) yield;
        result.BERUF_1 = 0;                   // CC44 "BERUF_1" 0
        return result;                        // 1: the entry stops there
      }
      for (let i = 0; i < list.length; i++) {
        ds[0x1214 + i] = i + 1;               // the letter on place i
        putLetter(i);
      }

      // 8E78: the loop. [bp-2], di (the pointer's last place) are not set
      // before the first turn.
      left = list.length;                     // [bp-4]
      let x = 0;
      let y = 0;
      for (;;) {
        input.latch();                        // D61D
        input.latchRight();                   // D647
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          result.BREAK = 1;                   // CC44 "BREAK" 1
          return result;
        }
        yield;                                // the retrace
        // (a host drawing the pointer itself -- VR's game room, vga.js `host.own`: the arrow (cel 2Fh at x, y) or the
        // letter held (2Eh at x - 5, y - 5) handed to it, not drawn here, nothing under it put back -- over the whole
        // back wall, at the ray each frame, as the Boot's and the Algenautomat's: the user's)
        if (!host.own) vga.restore(x - 5, y - 5, 0x14, 0x14, x - 5, y - 5);   // CFEB
        x = input.x;
        y = input.y;
        const held = s16(0x12e6) !== -1;
        if (host.own) host.pointer = { cel: mgr[held ? 0x2e : 0x2f], n: held ? 0x2e : 0x2f, dac: vga.dac, ox: held ? -5 : 0, oy: held ? -5 : 0, t: performance.now() };
        else if (!held) vga.cel(S, 0x2f, x, y, true);   // BF94: the pointer
        else vga.cel(S, 0x2e, x - 5, y - 5, true);      // the letter held
        if (!(input.buttons & 1) && u16(0x12e8)) w16(0x12e8, 0);
        if (!(input.buttons & 2) && u16(0x12ea)) w16(0x12ea, 0);
        // 8F44: a right press reads the letter held, else the place's --
        // the place's number, not the letter on it: the letter first laid
        // there, wherever it is now.
        if ((input.buttons & 2) && !u16(0x12ea)) {
          fx();
          w16(0x12ea, 1);
          let si = s16(0x12e6);
          if (si === -1) si = under(x, y);
          else si -= 1;
          if (si >= 0) yield* readLetter(si);
        }
        if (!(input.buttons & 1) || u16(0x12e8)) { if (left === 0) break; continue; }
        w16(0x12e8, 1);
        if (s16(0x12e6) === -1) {
          // 8FA0: a letter picked up.
          const si = under(x, y);
          if (si >= 0 && u8(0x1214 + si) !== 0) {
            fx();
            w16(0x12e6, u8(0x1214 + si));
            ds[0x1214 + si] = 0;
            takeLetter(si);
          }
          // 8FCD: round 3, the calculator (x 37h..4Ch, y 2Ch..37h).
          if (level === 3 && x >= 0x37 && x <= 0x4c && y >= 0x2c && y <= 0x37) {
            fx();
            if (!host.own) vga.restore(x - 5, y - 5, 0x14, 0x14, x - 5, y - 5);
            vga.cels = calc;                  // C6DD "MANACALC.GRA", BEFA / BEFF at 50h,24h, C74C
            vga.cel(P, 0, 0x50, 0x24, false);
            vga.cel(S, 0, 0x50, 0x24, false);
            vga.cels = mgr;
            const a = yield* typeNumber();  // 8D92
            result.BBACK_1 = value(a);        // CC44 "BBACK_1"
            return result;                    // (91DD: no pointer drawn)
          }
          if (left === 0) break;
          continue;
        }
        // 9061: the letter held put down -- on the grid it goes to the first
        // free place, not the one clicked.
        let si = under(x, y);
        if (si >= 0 && si < 0x1e) {
          fx();
          for (si = 0; si < 0x1e; si++) if (u8(0x1214 + si) === 0) break;
          ds[0x1214 + si] = u8(0x12e6);
          w16(0x12e6, -1);
          putLetter(si);
        } else if (x >= 0x38 && x <= 0x4c && y >= 0x80) {
          fx();                               // the bin
          w16(0x12e6, -1);
          left -= 1;
        }
        if (level === 0) {
          // 90DA: the trays, x 34h..46h: y 3Ch..46h M3, 4Dh..57h M2, 5Eh..68h M1.
          let fd = null;
          if (x >= 0x34 && x <= 0x46) {
            if (y >= 0x3c && y <= 0x46) fd = 0x25fc;
            else if (y >= 0x4d && y <= 0x57) fd = 0x25fe;
            else if (y >= 0x5e && y <= 0x68) fd = 0x2600;
          }
          if (fd !== null) {
            fx();
            // 0000:0DB5 write(fd, its name, strlen), write(fd, "\r\n", 2).
            write(fd, ascii(list[s16(0x12e6) - 1] || []) + ascii(cstr(0x13ce)));
            w16(0x12e6, -1);
            left -= 1;
          }
        } else if (level === 1 || level === 2) {
          // 9179: the order tray, x 30h..46h, y 3Ch..46h.
          if (x >= 0x30 && x <= 0x46 && y >= 0x3c && y <= 0x46) {
            fx();
            result.BBACK_1 = which(s16(0x12e6));   // 8CD0, CC44 "BBACK_1"
            break;
          }
        }
        if (left === 0) break;
      }
      // 91B3: the pointer drawn once more.
      if (!host.own) {
        vga.restore(x - 5, y - 5, 0x14, 0x14, x - 5, y - 5);
        vga.cel(S, 0x2f, x, y, true);
      }
      return result;
    }

    function* main() {
      const r = yield* game();
      // 92C8: round 0: write(fd, "TEXTENDE\r\n\r\n", 12) to each, close
      // (1051:00A3).
      if (level === 0) for (const fd of [0x2600, 0x25fe, 0x25fc]) write(fd, ascii(cstr(0x13e3)));
      return r;
    }

    g.onFinish(() => document.removeEventListener('keydown', onKey));
    return g.run(main);
  },
};
