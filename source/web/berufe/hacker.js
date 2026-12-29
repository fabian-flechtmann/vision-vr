// Hacker (`exec berufe 27`), BERUFE.EXE 02DD:9A06..9BBC and its two
// typewriters 9994 / 99DD, followed line for line; the screen and the text
// unit (mode 12h, the line editor 0000:0232) are web/berufe/lib-monitor.js.
//
// Elo's computer: a login screen from HACKER<BERUF_3>.DAT is typed onto the
// monitor, then a number (or letter) sequence from SICHERH.DAT; the player
// types what comes next. Right: the rest of the file is typed (the system's
// answer), BBACK_1 1. Wrong: "Falsches Passwort!" and the screen again;
// the fifth wrong one is "Verbindung unterbrochen!", BBACK_1 0. BBACK_2
// the seconds; Esc BREAK 1 (BBACK_1 not written). A key ends it.

import { startGame, bytes, cbb7 } from './lib-game.js';
import { loadText, text, cstr, latin } from './lib-font.js';
import { Monitor, Crt, MonitorInput, monitorScreen, bytesOf, ptoP, pcompare } from './lib-monitor.js';

export const port = {
  async start(args) {
    const { canvas, params, getvar = null, assets, done } = args;
    const read = cbb7(params, getvar);         // CBB7
    // The monitor's own screen and input (lib-monitor.js): no mode 13h, no
    // effects; D24D "SONGS\RFJOBMUS.CMF".
    const g = await startGame(args, { song: 'rfjobmus', vga: false, sounds: false });
    const { debug, music, result } = g;
    const { ds } = g.seg;

    // 9A06: C968 "SICHERH.DAT" -> bp-4.
    const T = await loadText(assets, 'SICHERH.DAT');
    // CBB7 "BERUF_3" -> si; sprintf(bp-3Ch, "HACKER%i.DAT"); C587 -> [27EA].
    // No such file (BERUF_3 past 0..8): C587's CD8D shows it and exits
    // before ROCKVAR.DAT is written -- nothing comes back.
    const level = (read('BERUF_3') << 16) >> 16;
    let file;
    try {
      file = await bytes(`${assets}../raw/BERUFE/data/berufe/hacker${level}.dat`);
    } catch {
      debug.vars = {};
      done({});
      return () => {};
    }

    const mon = new Monitor(canvas);
    const input = g.adopt(new MonitorInput(canvas, ds));
    const crt = new Crt(mon, ds, input);
    music.play('rfjobmus');                   // D24D "SONGS\RFJOBMUS.CMF", D2F7
    ds[0x2ddc] = 0;
    crt.textMode(0x12);                       // 0000:16A4(12h)
    await monitorScreen(crt, assets);         // BD31, BE19
    crt.window(0x0b, 6, 0x4a, 0x15);          // 0000:124A: columns 11..74, rows 6..21

    // strcpy(bp-3Ch, T[BERUF_3 + 2]) (the file's first line is empty);
    // 0000:1224: strpbrk(it, "|") cut there, the rest -- the answer --
    // strcpy'd to bp-50h.
    // Changed: Constitutio's (level 7) `5 2 6 2 8 3 |15` -- (big - small) x
    // small, the small ones given -- is now each number plus its own digit
    // sum, 12 15 21 24 30 33 39 -> 51: a different kind of rule from its
    // neighbours' cycles of operations (the user's).
    const SEQUENCES = { 7: '12 15 21 24 30 33 39 |51' };
    const line = SEQUENCES[level] ? latin(SEQUENCES[level]) : T[level + 2] ? Uint8Array.from(T[level + 2]) : new Uint8Array(0);
    const bar = line.indexOf(0x7c);
    const seq = bar < 0 ? line : line.subarray(0, bar);     // bp-3Ch
    const answer = bar < 0 ? new Uint8Array(0) : cstr(line, bar + 1);   // bp-50h
    const charset = ds.subarray(0x202a);
    const field = new Uint8Array(256);        // bp-64h, a Pascal string
    let tries = 0;                            // si
    let ptr = 0;                              // [27EE]: the typewriter's place in the file
    const typed = [];                         // what the editor was given, for the dump
    debug.vars = {
      level,
      sequence: text(seq),
      answer: text(answer),
      get tries() { return tries; },
      get typed() { return typed.slice(); },
      get field() { return text(field.subarray(1, 1 + field[0])); },
      get ticks() { return crt.ticks(); },
      get screen() { return mon.text(5, 20).map((r) => r.slice(10, 74).trimEnd()); },   // the window
      get inks() { return mon.inks(5, 20); },
    };

    // 9994: the file from [27EE] on, a character every 25 ms (0000:2136),
    // to the next 01h; 02h / 03h the attribute 50h (black) / 5Fh (white),
    // 04h a pause of 100 ms. (Past the file's end: taken as its end.)
    // Changed: a character every 15 ms, each one's time counted from when the
    // typing began -- at the page's 70 frames a second one or two a frame, not
    // the delay's whole frames (25 ms came out 28.6) -- the user's.
    const CHAR_MS = 15;
    const pacer = () => { const t0 = crt.clock.now(); let due = 0; return function* wait(ms) { due += ms; yield { until: t0 + due }; }; };
    function* chunk() {
      const wait = pacer();
      for (;;) {
        const dl = ptr < file.length ? file[ptr] : 1;
        ptr++;
        if (dl === 1) return;
        if (dl === 2) { ds[0x2ddc] = 0x50; continue; }
        if (dl === 3) { ds[0x2ddc] = 0x5f; continue; }
        if (dl === 4) { yield* wait(0x64); continue; }
        crt.putch(dl);                        // 0000:0D28 (a tab is a glyph, 09h)
        yield* wait(CHAR_MS);
      }
    }
    // 99DD: a C string the same way.
    function* type(str) {
      const wait = pacer();
      for (let i = 0; i < str.length && str[i]; i++) {
        crt.putch(str[i]);
        yield* wait(CHAR_MS);
      }
    }

    function* game(clock) {
      crt.clock = clock;
      const start = crt.ticks();              // bp-8 / bp-6
      for (;;) {
        // 9ABB
        ds[0x2ddc] = 0x5f;
        ptr = 0;                              // [27EE] = [27EA]
        yield* chunk();
        yield* type(seq);
        ds[0x1fb4] = 0x20;
        ds[0x1fba] = 0x5f;
        const pos = crt.wherexy();            // bp-0Ah
        ds[0x1fb7] = 1;
        ds[0x1fb9] = 0;
        field[0] = 0;
        // 9AF9: until Enter (0) or Esc (7).
        do {
          crt.gotoxy(pos & 0xff, pos >> 8);
          yield* crt.edit(0x14, charset, field, field);
        } while (ds[0x2dca] !== 0 && ds[0x2dca] !== 7);
        typed.push(text(field.subarray(1, 1 + field[0])));
        if (ds[0x2dca] === 7) { result.BREAK = 1; break; }   // CC44 "BREAK" 1
        // 9B38: 0000:1089 -- the field against the answer (as Pascal strings).
        if (pcompare(ptoP(answer), field) !== 0) {
          yield* type(bytesOf('\n\rFalsches Passwort!\n\r'));
          tries++;
          if (tries !== 5) continue;
          yield* type(bytesOf('Verbindung unterbrochen!\n\r'));
          result.BBACK_1 = 0;
          break;
        }
        // 9B6C: right -- the file's next part.
        yield* chunk();
        result.BBACK_1 = 1;
        break;
      }
      // 9B75: BBACK_2 the ticks since the start / 18 (0000:194B).
      result.BBACK_2 = Math.trunc((crt.ticks() - start) / 0x12);
      crt.cputsAttr(bytesOf('\n\r\n\n<<TASTE>>\n\r'), 0x50);   // 0000:0D3F
      yield* crt.waitKey();                   // int 16h AH=0
      mon.setMode(0x13);
      return result;                          // D318
    }

    return g.run(game, { screen: mon });
  },
};
