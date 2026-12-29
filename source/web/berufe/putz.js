// Putzen (`exec berufe 28`), BERUFE.EXE 02DD:A381 and the routines it runs,
// 02DD:9BBD..A380, followed line for line; variables keep their DS
// addresses as names, the tables are read from the data segment.
//
// Alma Atta's cleaning job, in two visits. PUTZ 0 (the first): thirteen
// objects stand on a shelf, a table and a cupboard; they are written to
// PUTZ$ (a letter each, 'A' + cel) and the player clicks them away one by
// one -- BREAK 0 once all thirteen are gone, 1 on Esc. PUTZ not 0 (the
// second): the room is cleaned (HUGO.GRA, WILMA.GRA over it), a box on the
// left shows one of the 37 objects -- a click on it shows the next one not
// placed -- and a click on a free place on the furniture puts the shown
// object there (a click on a placed one takes it off again). After thirteen
// placed: BBACK_1 the mistakes, BBACK_2 the seconds. As shipped the
// mistakes are counted against the place numbers, not the placements (A281);
// here against what stood there (README.md, "Changed from the original"):
// see docs/berufe/putz.md.

import { startGame, cbb7 } from './lib-game.js';

// DS tables, by place (0..12): 160E x, 161B y (the cel's bottom line, less
// its own offset), 1628 the kind of place (1 the shelf: cels 37.. of
// EGON.GRA, 0 the rest: cels 0..36). By kind: 167F the first cel, 1682 the
// table of each object's offset up (1635 kind 0, 165A kind 1, 37 bytes
// each). 16B0: five surfaces (x left/right at the top, left/right at the
// bottom, y top, y bottom); 16EC: 14 rectangles (x0, y0, x1, y1 exclusive,
// the surface they must be on) -- the 14th is the words at 176E.. (see
// spot()). 1600: what is placed where (the second visit, 'A' + object),
// 1686: which objects are in use (37), 27F2: the arrangement (PUTZ$).
const PX = 0x160e;
const PY = 0x161b;
const KIND = 0x1628;
const FIRST = 0x167f;
const OFFS = 0x1682;
const SURF = 0x16b0;
const RECT = 0x16ec;
const HELD = 0x1600;
const USED = 0x1686;
const ARR = 0x27f2;

// Segments of the two 5DD0h-byte blocks 0000:23E1 (farmalloc) gives, + 1
// (the pointers' segment, offset 0). Stand-ins: only told apart.
const SEG_A = 0x5000;
const SEG_B = 0x55de;

// PUTZ$ as the last first visit on this page wrote it, for a second visit
// whose getvar cannot give strings (ROCKVAR.DAT keeps it in the original).
let lastPutz = null;

export const port = {
  async start(args) {
    const { params, getvar = null, rand = () => Math.floor(Math.random() * 0x8000) } = args;
    const read = cbb7(params, getvar);         // CBB7
    const readStr = (name) => {
      if (typeof params[name] === 'string') return params[name];
      const v = getvar ? getvar(name) : null;
      if (typeof v === 'string') return v;
      return lastPutz;
    };
    const g = await startGame(args, {
      song: 'rfjobmus', picture: 'putputz', banks: { egon: 'egon.gra', hugo: 'hugo.gra', wilma: 'wilma.gra' }, pointer: true,
    });
    const { vga, debug, music, sounds, result, toggles } = g;
    const { ds, u8, u16, s16, w16 } = g.seg;

    // The far blocks by segment; any other segment (none in the story) a
    // block of its own, of unknown memory (0).
    const segs = new Map([[SEG_A, new Uint8Array(0x10000)], [SEG_B, new Uint8Array(0x10000)]]);
    const seg = (s) => { if (!segs.has(s)) segs.set(s, new Uint8Array(0x10000)); return segs.get(s); };
    const swap = () => { const cx = u16(0x2334); w16(0x2334, u16(0x2800)); w16(0x2800, cx); };

    // A381: srand(0040:006C) (0000:1BED: `rand` stands in); [209D] 1
    // (pixels); C6DD "EGON.GRA" -> [2332]; C634 "PUTPUTZ": its palette, its
    // picture (startGame).
    const { pic: P, work: Wk, screen: S } = vga;
    const egonCels = g.banks.egon;
    vga.cels = egonCels;
    const withCels = (cels, fn) => { const was = vga.cels; vga.cels = cels; fn(); vga.cels = was; };

    // D24D "SONGS\RFJOBMUS.CMF", D2F7.
    music.play('rfjobmus');

    // A3B5: two blocks (farmalloc(5DD0h), the segment + 1): [2334] the
    // map of which object is where (rows 70.. of the screen), [2800] the
    // picture's rows 70..144 as they are before anything is drawn. Only
    // the second is checked (CDC6: "out of memory" and exit) -- never here.
    w16(0x2334, SEG_A);
    w16(0x2800, SEG_B);
    // 0000:29B7 movedata: 5DC0h bytes of 147F:5780 to [2800]:0.
    seg(u16(0x2800)).set(P.subarray(0x5780, 0x5780 + 0x5dc0), 0);
    // 0000:29DB setmem([2334]:0, 5DC0h, FFh): nothing anywhere.
    seg(u16(0x2334)).fill(0xff, 0, 0x5dc0);

    // C12B(colour, cel, x, y): the cel's shape in one colour into [2334]
    // (the library's row from y: a y past 0..255 lands elsewhere, Vga.row).
    const shape = (colour, n, x, y) => vga.silhouette(seg(u16(0x2334)), colour, n, x, y);
    // C24B(cel, x, y): the cel's shape on the picture put back from [2334]
    // (the backup while the pointers are swapped), 5780h before.
    const unshape = (n, x, y) => vga.unshape(seg(u16(0x2334)), n, x, y);
    const map = (x, y) => seg(u16(0x2334))[((((y - 0x46) * 0x140) & 0xffff) + x) & 0xffff];   // es:[bx]
    // An object n's cel and where it goes at place p.
    const celAt = (p, n) => u8(FIRST + u8(KIND + p)) + n;
    const yAt = (p, n) => u8(PY + p) - u8(u16(OFFS + 2 * u8(KIND + p)) + n);

    // CBB7 "PUTZ" -> [bp-2] (-1 if there is none: the second visit).
    const visit = read('PUTZ');
    let second = visit !== 0;

    if (!second) {
      // 9C8C: objects 4i + rand() % 4 (one of the four looks of kind i) for
      // the first eight places, 32..36 for the last five; 100 random swaps.
      for (let i = 0; i < 8; i++) ds[ARR + i] = ((i << 2) + (rand() & 3)) & 0xff;
      for (let i = 8; i < 0xd; i++) ds[ARR + i] = i + 0x18;
      for (let i = 0; i < 0x64; i++) {
        const si = rand() % 0xd;
        const di = rand() % 0xd;
        const cl = ds[ARR + si];
        ds[ARR + si] = ds[ARR + di];
        ds[ARR + di] = cl;
      }
      for (let i = 0; i < 0xd; i++) {
        const n = ds[ARR + i];
        ds[USED + n] = 1;
        ds[ARR + i] = (n + 0x41) & 0xff;
        vga.cel(P, celAt(i, n), u8(PX + i), yAt(i, n), true);   // BF8A
        shape(i, celAt(i, n), u8(PX + i), yAt(i, n) - 0x46);    // C12B
      }
      // CC6E "PUTZ$": the thirteen letters (strcpy, '@' after).
      ds[0x27ff] = 0;
      let s = '';
      for (let i = 0; ds[ARR + i]; i++) s += String.fromCharCode(ds[ARR + i]);
      result['PUTZ$'] = s;
      lastPutz = s;
      vga.move(S, 0, P, 0, 0xfa00);           // 0000:29B7
    } else {
      // 9DC1: HUGO.GRA cel 0 at 0,20h opaque, WILMA.GRA cel 0 at 0,1Fh
      // skipping 0, both on the picture (each bank freed after, C74C).
      withCels(g.banks.hugo, () => vga.cel(P, 0, 0, 0x20, false));    // BEFA
      withCels(g.banks.wilma, () => vga.cel(P, 0, 0, 0x1f, true));    // BF8A
      // CBDE "PUTZ$" -> DS:27F2: up to its '@', then a 0 (nothing if the
      // variable is not there). A longer string runs on over [2800].
      const s = readStr('PUTZ$');
      if (s !== null) {
        let i = 0;
        for (; i < s.length && s[i] !== '@'; i++) ds[(ARR + i) & 0xffff] = s.charCodeAt(i) & 0xff;
        ds[(ARR + i) & 0xffff] = 0;
      }
      for (let si = 0; si < 0xe; si++) ds[ARR + si] = (ds[ARR + si] + 0xbf) & 0xff;   // - 'A', the 0 too
      vga.copy(P, Wk, 0x1f, 0x31, 0x1e, 0x28, 0, 0);   // CE5C: the box kept, work 0,0
      vga.cel(P, 0, 0x1f, 0x3e, true);                  // BF8A: object 0 in it
      vga.move(S, 0, P, 0, 0xfa00);
    }

    // A41F: C7D8 (the ramp); C7E7(0, 23h, 12Ch, 8Bh) the window; 0000:0DCA
    // the pointer to A0h,5Ah.
    const input = g.input({ x0: 0, x1: 0x12c, y0: 0x23, y1: 0x8b }, { x: 0xa0, y: 0x5a });
    const pointer = (x, y) => vga.pointer(S, 0, x, y);   // C769 -> BF94

    // 9BBD(x, y): which surface the point is on (the fifth counts as 3), -1
    // none. The products in 16 bits (imul, cwd), the divisions truncated.
    const s16v = (v) => (v << 16) >> 16;
    const surface = (x, y) => {
      for (let cx = 0, si = SURF; cx < 5; cx++, si += 0xc) {
        if (s16(si + 8) > y || s16(si + 0xa) < y) continue;
        const h = s16v(s16(si + 0xa) - s16(si + 8));
        const l = s16v(s16(si + 4) - Math.trunc(s16v(s16v(s16(si + 4) - s16(si)) * s16v(s16(si + 0xa) - y)) / h));
        if (l > x) continue;
        const r = s16v(s16(si + 2) + Math.trunc(s16v(s16v(s16(si + 6) - s16(si + 2)) * s16v(y - s16(si + 8))) / h));
        if (r < x) continue;
        return cx === 4 ? 3 : cx;
      }
      return -1;
    };
    // 9C3D(x, y): the place whose rectangle holds the point, on its surface;
    // -1 none. Its 14th rectangle is the words 176E/1770/1772.. (the box's
    // object, the count, "PUTZ$"): surface 36 never matches.
    const spot = (x, y) => {
      for (let di = 0, si = RECT; di < 0xe; di++, si += 0xa) {
        if (s16(si) > x || s16(si + 4) <= x || s16(si + 2) > y || s16(si + 6) <= y) continue;
        if (surface(x, y) === s16(si + 8)) return di;
      }
      return -1;
    };
    // A281: the mistakes. As shipped it counts the places whose first-visit
    // object is not the place's own number (`ds[ARR + si] !== si`), never
    // looking at what was put back -- 12 or 13 whatever you do, so Alma always
    // paid 50. Changed on purpose (README.md, "Changed from the original"):
    // the places whose object put back (1600, 'A' + object; 0 none) is not
    // the one that stood there in the first visit (27F2).
    const mistakes = () => {
      let di = 0;
      for (let si = 0; si < 0xd; si++) if (!ds[HELD + si] || ds[HELD + si] - 0x41 !== ds[ARR + si]) di++;
      return di;
    };

    debug.vars = {
      visit, second,
      get arrangement() { return [...ds.slice(ARR, ARR + 0xd)]; },
      get placed() { return [...ds.slice(HELD, HELD + 0xd)].map((c) => (c ? c - 0x41 : -1)); },
      get used() { return [...ds.slice(USED, USED + 0x25)]; },
      get box() { return s16(0x176e); },
      get count() { return s16(0x1770); },
      get frames() { return s16(0x16ac); },
      get putz() { return result['PUTZ$'] ?? null; },
      get pointer() { return { x: input.x, y: input.y }; },
      // Where to click: a pixel of each object in the map (first visit),
      // nearest its middle; the box; the places (second visit).
      get targets() {
        const out = [];
        for (let i = 0; i < 0xd; i++) {
          const pts = [];
          for (let y = 0x47; y <= 0x8b; y++) for (let x = 0; x <= 0x12c; x++) if (map(x, y) === i) pts.push([x, y]);
          if (!pts.length) { out.push(null); continue; }
          const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
          const my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
          const [x, y] = pts.reduce((b, p) => ((p[0] - mx) ** 2 + (p[1] - my) ** 2 < (b[0] - mx) ** 2 + (b[1] - my) ** 2 ? p : b));
          out.push({ x, y });
        }
        return out;
      },
      boxAt: { x: 0x2b, y: 0x39 },
      spot,
    };

    // 9E5C: the first visit's loop.
    function* away() {
      let bp2 = 0;                            // [bp-2], di: not set before the first restore
      let di = 0;
      for (;;) {
        input.latch();                        // D61D
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {   // D506: Esc
          return { ...result, BREAK: 1 };     // CC44 "BREAK" 1
        }
        yield;
        vga.restore(bp2, di, 0x10, 0x10, bp2, di);   // CFEB
        bp2 = input.x;                        // [2098]
        di = input.y;                         // [209A]
        pointer(bp2, di);
        if (!(input.buttons & 1)) w16(0x16ae, 0);
        if (!(input.buttons & 1) || s16(0x16ae) !== 0) continue;
        w16(0x16ae, 1);
        if (di <= 0x46) continue;
        const si = map(bp2, di);
        if (si === 0xff) continue;
        if (ds[ARR + si] === 0) continue;     // taken already
        // 9F16: fx 20; the object's shape put back on the picture from the
        // backup, the 26x26 block onto the screen.
        sounds.fx(5, 0x14);                   // D415(5, 14h)
        const kind = u8(KIND + si);           // [bp-4]
        const n = (ds[ARR + si] - 0x41) & 0xffff;   // dx
        ds[ARR + si] = 0;
        swap();
        const x = u8(PX + si);                // [bp-6]
        const y = u8(PY + si) - u8((u16(OFFS + 2 * kind) + n) & 0xffff);
        unshape(u8(FIRST + kind) + n, x, y);  // C24B
        vga.restore(x, y, 0x1a, 0x1a, x, y);  // CFEB
        swap();
        pointer(bp2, di);
        w16(0x16ac, s16(0x16ac) + 1);
        if (s16(0x16ac) !== 0xd) continue;
        for (let i = 0; i < 0x23; i++) yield;   // half a second
        return { ...result };
      }
    }

    // A0E2 / A21D: the box's next object onto work 3Ch,0 over its kept
    // background, to the picture, a retrace, to the screen.
    function* boxShow(add) {
      vga.copy(Wk, Wk, 0, 0, 0x1e, 0x1e, 0x3c, 0);   // CE4E
      const si = s16(0x176e);
      vga.cel(Wk, si, 0x3c, 0xe - u8(0x1635 + si), true);   // BF8F
      vga.copy(Wk, P, 0x3c, 0, 0x1e, 0x1e, 0x1f, 0x31);    // CE64
      yield;
      w16(0x16ac, s16(0x16ac) + add);
      vga.copy(Wk, S, 0x3c, 0, 0x1e, 0x1e, 0x1f, 0x31);    // CE69
    }
    // The next object not in use, after the box's (wrapping at 37).
    const next = () => {
      do {
        w16(0x176e, s16(0x176e) + 1);
        if (s16(0x176e) === 0x25) w16(0x176e, 0);
      } while (ds[USED + u16(0x176e)] !== 0);
    };

    // 9FC5: the second visit's loop.
    function* back() {
      let bp2 = 0;                            // [bp-2], [bp-4]: not set before the first restore
      let bp4 = 0;
      for (;;) {
        input.latch();
        const k = input.key();
        if (k !== null && input.handle(k, toggles)) {
          // 9FEE: BREAK 1, BBACK_2 the seconds, BBACK_1 the mistakes,
          // BBACK_3 how many are not placed.
          return { ...result, BREAK: 1, BBACK_2: Math.trunc(s16(0x16ac) / 0x46), BBACK_1: mistakes(),
            BBACK_3: 0xd - s16(0x1770) };
        }
        yield;
        w16(0x16ac, s16(0x16ac) + 1);
        vga.restore(bp2, bp4, 0x10, 0x10, bp2, bp4);
        bp2 = input.x;
        bp4 = input.y;
        pointer(bp2, bp4);
        if (input.buttons === 0) w16(0x16ae, 0);   // any button
        if (!(input.buttons & 1) || s16(0x16ae) !== 0) continue;
        w16(0x16ae, 1);
        if (bp2 >= 0x17 && bp2 <= 0x40 && bp4 <= 0x46 && bp4 >= 0x2d) {
          // A0BE: the box -- the next object.
          sounds.fx(5, 0x14);
          next();
          yield* boxShow(1);
          continue;
        }
        const si = spot(bp2, bp4);
        if (si === -1) continue;
        if (ds[HELD + si] === 0) {
          // A15E: the box's object put on the free place.
          sounds.fx(5, 0x14);
          ds[USED + u16(0x176e)] = 1;
          ds[HELD + si] = (u8(0x176e) + 0x41) & 0xff;
          const di = s16(0x176e);
          const kind = u8(KIND + si);
          const cel = (u8(FIRST + kind) + di) & 0xffff;     // [bp-0Ah]
          const x = u8(PX + si);                            // [bp-6]
          const y = s16v(u8(PY + si) - u8((u16(OFFS + 2 * kind) + di) & 0xffff));   // [bp-8]
          vga.cel(P, cel, x, y, true);                      // BF8A
          shape(si, cel, x, y - 0x46);                      // C12B
          yield;
          vga.cel(S, cel, x, y, true);                      // BF94
          pointer(bp2, bp4);
          w16(0x1770, s16(0x1770) + 1);
          if (s16(0x1770) !== 0xd) next();
          yield* boxShow(2);
          if (s16(0x1770) !== 0xd) continue;
          // A281: thirteen placed.
          return { ...result, BBACK_1: mistakes(), BBACK_2: Math.trunc(s16(0x16ac) / 0x46) };
        }
        // A2B0: a placed object, if the map has this place under the pointer:
        // taken off again.
        if (map(bp2, bp4) !== si) continue;
        sounds.fx(5, 0x14);
        const kind = u8(KIND + si);                         // [bp-6]
        const di = (ds[HELD + si] - 0x41) & 0xffff;
        ds[HELD + si] = 0;
        ds[(USED + di) & 0xffff] = 0;
        swap();
        const cel = (u8(FIRST + kind) + di) & 0xffff;
        const x = u8(PX + si);
        const y = s16v(u8(PY + si) - u8((u16(OFFS + 2 * kind) + di) & 0xffff));
        unshape(cel, x, y);                                 // C24B
        swap();
        shape(0xff, cel, x, y - 0x46);                      // C12B: nothing there
        yield;
        vga.restore(x, y, 0x1a, 0x1a, x, y);                // CFEB
        w16(0x16ac, s16(0x16ac) + 1);
        w16(0x1770, s16(0x1770) - 1);
      }
    }

    return g.run(second ? back : away);
  },
};
