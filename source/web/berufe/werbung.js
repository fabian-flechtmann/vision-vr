// Werbung (`exec berufe 31`), BERUFE.EXE 02DD:A449..A706, followed line for
// line; the screen and the text unit (mode 12h, 0000:0232's line editor)
// are web/berufe/lib-monitor.js.
//
// Philip Slowgan's advertising agency: a topic from WERBUNG.DAT ("Thema:
// "Skiurlaub""), and the player types words for it on the monitor, one a
// line (20 characters: letters, digits, umlauts, blanks), until BERUF_2
// seconds have passed -- checked only after each word, so the last one may
// be typed long after. Then the words are scored: each one not typed
// before that contains one of the topic's keywords (strstr, both upper-
// cased) is a hit, BBACK_1; any other a miss, BBACK_2. A key ends it.
//
// Esc in the editor writes BREAK 1 but does not end the game: it ends the
// word (kept as typed, even empty -- and an empty one ends the list the
// scoring reads), and the next prompt follows until the time is up.

import { borlandRand, host } from './vga.js';
import { startGame, cbb7 } from './lib-game.js';
import { loadText, text, cstr, strupr } from './lib-font.js';   // strupr: 0000:12AB, in place
import { Monitor, Crt, MonitorInput, monitorScreen, bytesOf, pupper, OK, drawOk } from './lib-monitor.js';

const strcmp = (a, b) => { for (let i = 0; ; i++) { const x = a[i] ?? 0; const y = b[i] ?? 0; if (x !== y || !x) return x - y; } };
// 0000:2C77 strstr (an empty needle is found at once).
const strstr = (h, n) => {
  if (!n.length) return true;
  outer: for (let i = 0; i + n.length <= h.length; i++) {
    for (let k = 0; k < n.length; k++) if (h[i + k] !== n[k]) continue outer;
    return true;
  }
  return false;
};

export const port = {
  async start(args) {
    const { canvas, params, getvar = null, assets } = args;
    const read = cbb7(params, getvar);         // CBB7
    // The monitor's own screen and input (lib-monitor.js): no mode 13h, no
    // effects; D24D "SONGS\RFJOBMUS.CMF".
    const g = await startGame(args, { song: 'rfjobmus', vga: false, sounds: false });
    const { debug, music, result } = g;
    const { ds } = g.seg;
    // Borland's rand (0000:1BFE) from the seed a new process has (DS:22AA =
    // 1): the Werbung never calls srand, so its one rand() is always the first.
    const rand = borlandRand(1);

    // A449: C968 "WERBUNG.DAT" -> bp-4; malloc(10000) (0000:23E1) -> bp-10h,
    // the words typed, one C string after the other (bp-14h the end).
    const T = await loadText(assets, 'WERBUNG.DAT');
    const words = new Uint8Array(10000);
    let end = 0;                              // bp-14h

    const mon = new Monitor(canvas);
    const input = g.adopt(new MonitorInput(canvas, ds));
    const crt = new Crt(mon, ds, input);
    // BD31 (HIMONI1..4.PLA, HIMONI.PAL), D24D "SONGS\RFJOBMUS.CMF", D2F7.
    music.play('rfjobmus');
    ds[0x2ddc] = 0;
    crt.textMode(0x12);                       // 0000:16A4(12h)
    await monitorScreen(crt, assets);         // BE19
    crt.window(0x0b, 6, 0x4a, 0x15);         // 0000:124A: columns 11..74, rows 6..21
    // (VR's game room only: the I/O button an OK -- pressed, the session over, the word being typed kept: the time
    // is read only between words, so one typing nothing waited for ever. The user's; the workbench as the original)
    if (host.direct) { drawOk(mon); mon.arrow = () => ({ x: input.x, y: input.y, ds }); }   // (and a pointer to see: none drawn by the game)
    const onOk = () => host.direct && input.x >= OK.x0 && input.x <= OK.x1 && input.y >= OK.y0 && input.y <= OK.y1;
    let ok = false;

    const charset = ds.subarray(0x202a);      // DS:202A: blank, digits, A..Z, ÄÖÜÉÇÑÅ, a..z, the rest, ß
    const field = new Uint8Array(256);        // bp-32h, a Pascal string
    let topic = 0;                            // bp-8: the topic's line
    let topicName = null;
    let deadline = 0;                         // bp-1Eh / bp-1Ch
    let hits = 0;
    let misses = 0;
    const list = [];                          // the words, for the dump
    debug.vars = {
      get topic() { return topicName; },
      get deadline() { return deadline; },
      get ticks() { return crt.ticks(); },
      get words() { return list.slice(); },
      get field() { return text(field.subarray(1, 1 + field[0])); },
      get 0x2dca() { return ds[0x2dca] | (ds[0x2dcb] << 8); },
      get hits() { return hits; },
      get screen() { return mon.text(5, 20).map((r) => r.slice(10, 74).trimEnd()); },   // the window
      get misses() { return misses; },
    };

    function* game(clock) {
      crt.clock = clock;
      // A4A0: the topics are the lines starting with '#'; one of them,
      // rand() % their number.
      let di = 0;
      for (let si = 1; si <= T[0]; si++) if (T[si][0] === 0x23) di++;
      // (in the story the topic is BERUF_3's -- Slowgan's job a topic a round, ours: shared/jobs.js; the tab as the original)
      let cx = params?.BERUF_3 !== undefined ? Math.abs(Number(params.BERUF_3) || 0) % di : rand() % di;
      for (let si = 1; si <= T[0]; si++) {
        if (T[si][0] !== 0x23) continue;
        cx--;
        if (cx < 0) { topic = si; topicName = text(T[si].subarray(1)); break; }
      }
      // A507
      ds[0x2ddc] = 0x5f;
      ds[0x1fb4] = 0x20;
      ds[0x1fba] = 0x5f;
      // cprintf("Thema: \"%s\"\n\r\n\n", line + 1) (0000:17B0).
      crt.cputs(Uint8Array.from([...bytesOf('Thema: "'), ...T[topic].subarray(1), ...bytesOf('"\n\r\n\n')]));
      // CBB7 "BERUF_2" * 18 (imul, a word, sign-extended) on 0040:006C.
      const span = ((read('BERUF_2') * 0x12) << 16) >> 16;
      deadline = crt.ticks() + span;
      // A5DB: while the clock is short of it (a long compare).
      while (crt.ticks() < deadline) {
        crt.cputs(bytesOf('\n\r->'));         // 0000:1369
        const pos = crt.wherexy();            // 0000:102F -> bp-1Ah
        for (;;) {
          // A565
          ds[0x1fb7] = 1;
          ds[0x1fb9] = 0;
          field[0] = 0;
          // A573: until Enter (0) or Esc (7) -- a click elsewhere (8),
          // Up, Down, PgUp ... (1..6) edit the same word again.
          do {
            crt.gotoxy(pos & 0xff, pos >> 8);
            yield* crt.edit(0x14, charset, field, field);
            if (ds[0x2dca] === 8 && onOk()) { ok = true; break; }   // (a click off the field, on the OK)
          } while (ds[0x2dca] !== 0 && ds[0x2dca] !== 7);
          if (ok) break;
          if (ds[0x2dca] === 7) { result.BREAK = 1; break; }   // CC44 "BREAK" 1
          if (field[0] !== 0) break;
        }
        if (ok && !field[0]) break;           // (OK on an empty field: nothing to add)
        // A5BB: upper-cased (0000:0C92) and appended as a C string (0000:1277).
        pupper(field, field);
        const w = field.subarray(1, 1 + field[0]);
        let n = 0;
        while (n < w.length && w[n]) n++;
        if (end + n + 1 <= words.length) {
          words.set(w.subarray(0, n), end);
          words[end + n] = 0;
        }
        list.push(text(w.subarray(0, n)));
        end += n + 1;                         // past the NUL
        if (ok) break;
      }
      // A5FA: the end of the list.
      if (end < words.length) words[end] = 0;
      // A601: the file's lines upper-cased (0000:12AB) -- all but the last, Segelurlaub's `skipper`, which so never
      // hit; in the story all of them (ours: the topic now played -- the tab as the original).
      for (let si = 1; (params?.BERUF_3 !== undefined ? T[0] >= si : T[0] > si); si++) strupr(T[si]);
      // A62C: each word, unless the same was typed before it (0000:2B1D),
      // is a hit if a keyword of the topic (the lines after it, to the next
      // '#') is in it (0000:2C77), else a miss.
      let p = 0;
      while (p < words.length && words[p] !== 0) {
        const wp = cstr(words, p);
        let dup = false;
        for (let q = 0; q < p; q += cstr(words, q).length + 1) {
          if (strcmp(wp, cstr(words, q)) === 0) { dup = true; break; }
        }
        if (!dup) {
          let hit = false;
          // Past the last line the table's entries were never set (the
          // last topic's list runs into them): taken as its end here.
          for (let r = topic + 1; r <= T[0] && T[r][0] !== 0x23; r++) {
            if (strstr(wp, T[r])) { hit = true; break; }
          }
          if (hit) hits++; else misses++;
        }
        p += wp.length + 1;
      }
      // A6DC: 0000:0D3F("\n\r\n\n<<TASTE>>\n\r", 50h), int 16h AH=0.
      crt.cputsAttr(bytesOf('\n\r\n\n<<TASTE>>\n\r'), 0x50);
      if (!ok) yield* crt.waitKey();          // (handed in by the OK: no key asked for -- the room shows the result)
      mon.setMode(0x13);                      // int 10h AX=13h
      return { ...result, BBACK_1: hits, BBACK_2: misses };   // CC44, D318
    }

    return g.run(game, { screen: mon });
  },
};
