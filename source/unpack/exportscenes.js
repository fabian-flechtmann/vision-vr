// Ported from tools/exportgame.py, the picture half: content_bottom, room_sides, export_scenes, export_credits,
// export_title, export_erlebnis, export_mega -- game/scenes/*.png and scenes.json's blocks (the scenes, pictures,
// watch, font, pointers, animations, hot maps, the lift's plan and Zeitung, the corridor, the faces), game/mega/*.json
// -- and the packs (packs.js: tools/packrooms.py, packmega.py, packimages.py). Called by exportgame.js's main.
// PIL's images are pictures here ({ width, height, channels, data }, files.js), a palette a Uint8Array(768) of RGB
// (bitmap.js), a sparse cel's cells its runs (bitmap.js).

import * as anim from './vision/anim.js';
import * as bitmap from './vision/bitmap.js';
import * as celsMod from './vision/cels.js';
import * as corridor from './vision/corridor.js';
import * as levels from './vision/levels.js';
import * as mix from './vision/mix.js';
import * as script from './vision/script.js';
import { decode, strip } from './vision/gametext.js';
import { path as osPath } from './files.js';
import { rgba } from './png.js';

// (the portraits' text ramps, palette entries f8..ff, 6-bit: black and orange, black and yellow -- tools/exportgame.py FACE_RAMPS6)
const FACE_RAMPS6 = [0, 0, 0, 30, 16, 6, 40, 21, 6, 60, 33, 9, 0, 0, 0, 28, 24, 4, 42, 38, 6, 63, 56, 9];
import { CHANGED_RECORDS, NEWS_REPLACED, write } from './exportgame.js';
import * as packs from './packs.js';

/** collections.Counter, as the reports use it. */
class Counter extends Map {
  constructor(init = {}) { super(Object.entries(init)); }
  get(k) { return super.get(k) || 0; }
  add(k, n = 1) { this.set(k, this.get(k) + Number(n)); }
  update(other) { for (const [k, v] of other) this.add(k, v); }
}

let lastYield = 0;
const breathe = async () => {
  if (performance.now() - lastYield < 30) return;
  await new Promise((r) => setTimeout(r, 0));
  lastYield = performance.now();
};

const pad2 = (n) => String(n).padStart(2, '0');
const image = (w, h, ch = 4) => ({ width: w, height: h, channels: ch, data: new Uint8Array(w * h * ch) });
/** putpixel of an RGB(A) colour. */
const put = (im, x, y, c, a = 255) => {
  const o = (y * im.width + x) * im.channels, d = im.data;
  d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2];
  if (im.channels === 4) d[o + 3] = a;
};
/** A palette's entry i, [r, g, b]. */
const col = (pal, i) => [pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2]];
const six = (c) => c.map(bitmap.sixToEight);
/** Image.new('RGBA', (w, h)).putdata([f(p) for p in px]): f a colour or null (clear). */
const fromIndices = (w, h, px, f) => {
  const im = image(w, h), d = im.data;
  for (let i = 0; i < w * h; i++) {
    const c = f(px[i]);
    if (c) { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
  }
  return im;
};
/** A sparse frame's cells, each (offset, value). */
const eachCell = (cells, fn) => {
  const { data, runs } = cells;
  for (let k = 0; k < runs.length; k += 3) for (let j = 0; j < runs[k + 2]; j++) fn(runs[k] + j, data[runs[k + 1] + j]);
};
const cellCount = (cells) => { let n = 0; for (let k = 2; k < cells.runs.length; k += 3) n += cells.runs[k]; return n; };

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** base64.b64encode(bytes).decode('ascii') */
function b64encode(b) {
  const parts = [];
  let s = '';
  const n = b.length - (b.length % 3);
  for (let i = 0; i < n; i += 3) {
    const v = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
    s += B64[v >> 18] + B64[(v >> 12) & 63] + B64[(v >> 6) & 63] + B64[v & 63];
    if (s.length >= 32768) { parts.push(s); s = ''; }
  }
  if (b.length - n === 1) { const v = b[n] << 16; s += `${B64[v >> 18]}${B64[(v >> 12) & 63]}==`; }
  else if (b.length - n === 2) { const v = (b[n] << 16) | (b[n + 1] << 8); s += `${B64[v >> 18]}${B64[(v >> 12) & 63]}${B64[(v >> 6) & 63]}=`; }
  parts.push(s);
  return parts.join('');
}

/** Python's round(x) to an int: half to even. */
const pyRound = (v) => { const f = Math.floor(v), d = v - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : f % 2 ? f + 1 : f; };
/** Python's round(x, 3): the exact value rounded (toFixed's), a tie (x an odd sixteenth) to even. */
const round3 = (x) => {
  if (Number.isInteger(x * 16) && !Number.isInteger(x * 8)) return pyRound(x * 1000) / 1000;
  return Number(x.toFixed(3));
};

/** The row below a picture's last non-black one: where the black band under it starts, for the workbench to write
 *  the answers into. */
export function contentBottom(im) {
  const { width: w, height: h, channels: ch, data: d } = im;
  for (let y = h - 1; y >= 0; y--) {
    for (let x = 0, o = y * w * ch; x < w; x++, o += ch) {
      if ((ch < 4 || d[o + 3]) && (d[o] || d[o + 1] || d[o + 2])) return y + 1;
    }
  }
  return 0;
}

/** A room picture's sides' colours, as the VR room has them (vr/room.js loadRoomView): the picture's band (rows
 *  32..143), the average of the six pixels along each edge -- ceiling, floor, left, right -- and of its middle for
 *  the wall behind you; a transparent pixel black, as a canvas reads it. [r, g, b] in 0..255. (RGBA.) */
export function roomSides(im, row0 = 32, rows = 112, edge = 6) {
  const w = im.width, d = im.data;
  const jround = (v) => Math.floor(v + 0.5);   // (JavaScript's Math.round)
  const avg = (x, y, ww, hh) => {
    const s = [0, 0, 0];
    for (let yy = y; yy < y + hh; yy++) {
      for (let xx = x; xx < x + ww; xx++) {
        const o = ((row0 + yy) * w + xx) * 4;
        if (d[o + 3]) { s[0] += d[o]; s[1] += d[o + 1]; s[2] += d[o + 2]; }
      }
    }
    const n = ww * hh;
    return s.map((c) => round3(c / n));
  };
  return { ceiling: avg(0, 0, w, edge), floor: avg(0, rows - edge, w, edge),
    left: avg(0, 0, edge, rows), right: avg(w - edge, 0, edge, rows),
    wall: avg(jround(w / 3), jround(rows / 4), jround(w / 3), jround(rows / 3)) };
}

const lower = (n) => String(n.op ?? '').toLowerCase();
const condSource = (n) => (n.condition || {}).source ?? '';
// the scenes.json made, per Files: the packs read it from here, not parsed again
const SCENES = new WeakMap();

/** The pictures behind the conversations: every `.mix` a room script shows with `pic`, flattened to its base
 *  (game/scenes/*.png) plus the cels where people stand, and the PNG of every plain picture shown with `pic` or
 *  `back` (`back01.pic`, the close-up `tuernah.pi`). [out, report], out null when there are no extracted PNGs. */
const ANGLES = { '<': ['...##', '.##..', '##...', '.##..', '...##'], '>': ['##...', '..##.', '...##', '..##.', '##...'] };

/** Our `<` and `>` drawn into a font sheet's row 4 at x 208 and 224 (`px` `w` wide): ANGLES' strokes from row `top`,
 *  a column in, edged all round as the font's own (the `®`) -- tools/exportgame.py add_angles. */
function addAngles(px, w, top = 2, stroke = 0xfb, edge = 0xf8) {
  ['<', '>'].forEach((ch, k) => {
    const x0 = 208 + 16 * k;
    ANGLES[ch].forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') px[(40 + top + j) * w + x0 + 1 + i] = stroke; }));
    for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) {
      const at = (40 + y) * w + x0 + x;
      let near = false;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (y + j >= 0 && y + j < 10 && x + i >= 0 && x + i < 16 && px[(40 + y + j) * w + x0 + x + i] === stroke) near = true;
      if (!px[at] && near) px[at] = edge;
    }
  });
}

export async function exportScenes(files, ctx, assets, rooms) {
  const log = ctx.log || (() => {}), progress = ctx.progress || (() => {});
  const grafix = osPath.join(assets, 'raw', 'ROCKDATA', 'grafix');
  const pngDir = osPath.join(assets, 'png', 'ROCKDATA', 'grafix');
  if (!files.isDir(pngDir)) {
    log('  no extracted PNGs; run `make extract` for the scene pictures');
    return [null, new Counter({ missing_png: 1 })];
  }
  const names = new Set();
  const walkNames = (nodes) => {
    for (const n of nodes || []) {
      if (n.op === 'if') { walkNames(n.then); walkNames(n.else); }
      else if ((lower(n) === 'pic' || lower(n) === 'back') && n.args?.length) names.add(mix.stem(n.args[0]));
    }
  };
  for (const room of rooms.values()) walkNames(room.body);
  const outdir = osPath.join(assets, 'game', 'scenes');
  const report = new Counter();
  const out = { scenes: {}, pictures: {} };
  const sortedNames = [...names].sort();
  for (const [k, name] of sortedNames.entries()) {
    if (name.endsWith('.mix')) {
      if (!files.isFile(osPath.join(grafix, name))) { report.add('mix missing'); continue; }
      const [im, cels, images] = mix.scene(files, grafix, pngDir, name);
      if (im === null) { report.add('mix without base'); continue; }
      const file = `${name.replace(/\./g, '_')}.png`;
      files.write(osPath.join(outdir, file), im);
      // The people, in the scene's own palette (see `vision/mix.py`).
      for (const [i, cim] of images) {
        const celFile = `${name.replace(/\./g, '_')}.${pad2(i)}.png`;
        files.write(osPath.join(outdir, celFile), cim);
        cels[i].file = `scenes/${celFile}`;
        report.add('cels in the scene palette');
      }
      out.scenes[name] = { base: `scenes/${file}`, cels, bottom: contentBottom(im), sides: roomSides(rgba(im)) };
      report.add('scenes');
    } else {
      const p = mix.picturePng(files, pngDir, name);
      if (p) {
        out.pictures[name] = osPath.basename(p);
        (out.bottoms ||= {})[name] = contentBottom(files.image(p));
        report.add('pictures');
      } else report.add('picture missing');
    }
    if (k % 8 === 0) { progress(0.7 + 0.08 * (k / sortedNames.length)); await breathe(); }
  }
  // The watch (Z, 026E:29F9): `uhr.blk`, a sprite read as the blitter reads it, drawn at (120, 50) -- plus the
  // panorama's scroll -- in the entries 026E:305E sets: f8-fb from DS:0025, the text font's black, two greys and
  // white (its pixels are those four). The time on it in the text font: HH at x + 16, MM + 30, SS + 44, row 74, the
  // colons at x + 27 and + 41, row 73, over a box of f8 at (x + 14, 74), 44 x 10.
  const upath = osPath.join(grafix, 'uhr.blk');
  if (files.isFile(upath)) {
    const udata = files.read(upath);
    const got = bitmap.decodeSparseBlit(udata, 0, udata.length);
    if (got) {
      const cells = got[0];
      const ramp = [[0, 0, 0], [20, 20, 20], [40, 40, 40], [60, 60, 60]].map(six);
      let uw = 0, uh = 0;
      eachCell(cells, (k) => { uw = Math.max(uw, (k % 320) + 1); uh = Math.max(uh, Math.floor(k / 320) + 1); });
      const im = image(uw, uh);
      eachCell(cells, (k, v) => put(im, k % 320, Math.floor(k / 320), ramp[(v - 0xf8) & 3]));
      files.write(osPath.join(outdir, 'watch.png'), im);
      out.watch = { png: 'scenes/watch.png', x: 120, y: 50,
        box: [14, 74 - 50, 44, 10], digits: [16, 30, 44], colons: [27, 41], row: 74 - 50, colonRow: 73 - 50 };
    }
  }
  // The font: `zsatz.blk` ("Zeichensatz"), a 318x50 sheet of glyphs on a 16-pixel grid, five rows of 10 -- A-U,
  // V-Z Ä Ö Ü and punctuation, more punctuation and a-o, p-z ä ö ü ß * 0-3, then 4-9 Q, a cursor bar, the space, #
  // and a block. The pixels are palette indices f8-fb. In a conversation the palette is the portrait's, and every
  // `face.frz` has the same text entries: f8-fb black and three oranges, fc-ff black and three yellows (the rooms'
  // own palettes have reds there). Exported in both ramps, read from a portrait's palette.
  const fontRows = ['ABCDEFGHIJKLMNOPRSTU', 'VWXYZÄÖÜ!"$%/()=+-\'.', ',?:;&abcdefghijklmno',
    'pqrstuvwxyzäöüß*0123', '456789Q|' + ' ' + '#█' + 'é®<>'];
  const zpath0 = osPath.join(grafix, 'zsatz.blk');
  if (files.isFile(zpath0)) {
    const [, w, h, px0] = bitmap.frames(files.read(zpath0)).next().value;
    // Ours, not the original's: an `é` -- three lines say one ("Pürrée", "desolé", "Touché"), which the original drew
    // as the `*` every unmapped character gets (DS:01DD: 2670) -- the `e` with an acute stroke over it where the `ä`
    // has its dots, in the free cell after the block (row 4, x 176) -- the user's.
    const px = Uint8Array.from(px0);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) px[(40 + y) * w + 176 + x] = px[(20 + y) * w + 144 + x];   // (the `e`: row 2, x 144)
    for (const [x, y, v] of [[3, 0, 0xf8], [4, 0, 0xfb], [5, 0, 0xf8], [2, 1, 0xf8], [3, 1, 0xfb], [4, 1, 0xf8]]) px[(40 + y) * w + 176 + x] = v;
    // And a `®` -- mrmed/laborint's "Algosan°" means one, which DOS's characters lack (the original drew whatever
    // DS:01DD's table held past its end): a small R at the capitals' top, rows 1..5, its strokes edged black all round
    // as theirs are, in the next cell (x 192); `°` drawn with it (the user's).
    ['###', '#.#', '###', '##.', '#.#'].forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') px[(41 + j) * w + 193 + i] = 0xfb; }));
    for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) {
      const at = (40 + y) * w + 192 + x;
      let near = false;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (y + j >= 0 && y + j < 10 && x + i >= 0 && x + i < 16 && px[(40 + y + j) * w + 192 + x + i] === 0xfb) near = true;
      if (!px[at] && near) px[at] = 0xf8;
    }
    // And `<` and `>` -- typed into the Notizbuch (shared/notebook.js), which the original drew as the `*` every
    // unmapped character gets: in both fonts, in the next cells (x 208, 224), as `=` stands in each (font 0's strokes
    // rows 2..6, font 1's a row higher) -- the user's.
    addAngles(px, w);
    let facePal = null;
    for (const who of ['loretta', 'max']) {
      const fp = osPath.join(assets, 'raw', 'ROCKDATA', 'chars', who, 'face.frz');
      if (files.isFile(fp)) {
        facePal = bitmap.readPalette(files.read(fp))[0];
        if (facePal) break;
      }
    }
    let pal = facePal;
    if (!pal) {
      pal = new Uint8Array(768);
      // (no face found: its ramps f8..ff as the portraits have them, 6-bit -- by the one rule, not the old v*255//63 written out)
      pal.set(FACE_RAMPS6.map(bitmap.sixToEight), 0xf8 * 3);
    }
    // In the running game the text is white -- lines and answers alike (DOSBox captures of Max's quiz and
    // Loretta's call) -- so the engine sets those entries itself. Read off the capture at the pixel centres: f8-fb
    // are the VGA DAC's 0, 20, 40, 60 of 63 -- black edge, two greys, a not quite full white stroke. (The softer
    // edges in the capture are DOSBox's bilinear scaling; the page smooths likewise.) The yellow ramp, the
    // portrait palettes' fc-ff, is kept for the answer under the pointer.
    const ramps = { white: [[0, 0, 0], [81, 81, 81], [162, 162, 162], [243, 243, 243]],
      yellow: [0xfc, 0xfd, 0xfe, 0xff].map((i) => col(pal, i)) };
    out.font = { height: 10, glyphs: {}, sheets: {} };
    for (const [colour, ramp] of Object.entries(ramps)) {
      const im = fromIndices(w, h, px, (p) => (p >= 0xf8 ? ramp[(p - 0xf8) % 4] : p >= 0xf4 ? ramp[2] : null));
      files.write(osPath.join(outdir, `font_${colour}.png`), im);
      out.font.sheets[colour] = `scenes/font_${colour}.png`;
    }
    fontRows.forEach((chars, r) => {
      [...chars].forEach((ch, i) => {
        const cols = [];
        for (let x = 16 * i; x < Math.min(16 * i + 16, w); x++) {
          for (let y = 0; y < 10; y++) if (px[(10 * r + y) * w + x]) { cols.push(x); break; }
        }
        if (cols.length) out.font.glyphs[ch] = [cols[0], 10 * r, cols[cols.length - 1] - cols[0] + 1, 10];
      });
    });
    // Where ROCK.EXE's own tables (DS:01DD offsets, DS:003D widths; the text routine 008D:109C steps width - 1)
    // differ from the columns measured above: `@` is the block (`wr`'s way of blanking a display, `@@@@@#@@@@@` in
    // snack.par), `&` draws the `*` every unmapped character gets, and three widths.
    const glyphs = out.font.glyphs;
    glyphs['@'] = [128, 40, 13, 10];
    glyphs['°'] = [...glyphs['®']];   // (ours: "Algosan°", a `®` meant -- above)
    if ('*' in glyphs) glyphs['&'] = [...glyphs['*']];
    for (const [ch, wd] of [['N', 9], ['1', 6], ['f', 5]]) if (ch in glyphs) glyphs[ch][2] = wd;
    // `font 1` has widths of its own (DS:015D, copied over DS:005D by 026E:0B27 when it is chosen; DS:00DD puts
    // font 0's back).
    out.font.widths1 = { ' ': 4, '!': 3, '"': 5, '#': 7, '$': 7, '%': 8, '&': 8, "'": 3, '(': 5, ')': 5, '*': 7, '+': 5, ',': 4, '-': 5, '.': 3, '/': 6, 0: 5, 1: 4, 2: 6, 3: 6, 4: 6, 5: 5, 6: 5, 7: 6, 8: 5, 9: 5, ':': 3, ';': 4, '=': 5, '?': 6, '@': 13, A: 7, B: 6, C: 6, D: 6, E: 5, F: 5, G: 6, H: 6, I: 3, J: 6, K: 7, L: 5, M: 7, N: 7, O: 6, P: 6, Q: 6, R: 6, S: 6, T: 7, U: 6, V: 7, W: 9, X: 7, Y: 7, Z: 6, a: 7, b: 6, c: 6, d: 6, e: 6, f: 5, g: 6, h: 6, i: 3, j: 5, k: 6, l: 4, m: 7, n: 6, o: 6, p: 6, q: 6, r: 6, s: 6, t: 5, u: 6, v: 7, w: 9, x: 7, y: 7, z: 7, '|': 3, ü: 6, ä: 7, Ä: 7, ö: 6, Ö: 6, Ü: 6, ß: 6, '<': 7, '>': 7 };   // (`<` `>` ours, as drawn: addAngles)
    // `font 1` is `zsatz1.blk`, the same layout drawn as an LCD, in entries f4-f7, which `font 1 <colour>` sets
    // (0EC8:3B39; 6-bit DAC values): gelb, weiss, schwarz, rot.
    const path1 = osPath.join(grafix, 'zsatz1.blk');
    if (files.isFile(path1)) {
      const [, w1, h1, px10] = bitmap.frames(files.read(path1)).next().value;
      const px1 = Uint8Array.from(px10);
      addAngles(px1, w1, 1, 0xf7, 0xf4);   // (`<` and `>`: above)
      const sixes = { gelb: [[49, 34, 11], [49, 38, 10], [60, 49, 5], [63, 62, 0]],
        weiss: [[0, 0, 0], [20, 20, 20], [40, 40, 40], [63, 63, 63]],
        schwarz: [[47, 47, 47], [42, 42, 42], [35, 35, 35], [8, 8, 8]],
        rot: [[0, 0, 0], [20, 0, 0], [40, 0, 0], [63, 0, 0]] };
      const lcd = (ramp) => (p) => (p >= 0xf4 && p <= 0xf7 ? ramp[p - 0xf4] : null);
      // Fonts 2..4 are the same LCD glyphs with f4..f7 swapped for entries of the scene's own palette (026E:0B27,
      // 008D:03A3): font 2 30/2a/25/16, font 3 30/fd/fe/ff, font 4 fc..ff. Exported per picture they are used on --
      // the lift's indicator is font 3 on `infolift.pi` (font 2 for a closed floor), the terminal's marks font 2 on
      // `infoterm.pi`; their dot also in font 0, whose f8..fb are the scene's too.
      const lcdEntries = { 2: [0x30, 0x2a, 0x25, 0x16], 3: [0x30, 0xfd, 0xfe, 0xff], 4: [0xfc, 0xfd, 0xfe, 0xff] };
      for (const [pic, numbers] of [['infolift.pi', [2, 3]], ['infoterm.pi', [2]]]) {
        const ppath = osPath.join(grafix, pic);
        if (!files.isFile(ppath)) continue;
        const ppal = bitmap.readPalette(files.read(ppath))[0];
        if (!ppal) continue;
        const stem = pic.split('.')[0];
        for (const n of numbers) {
          const im = fromIndices(w1, h1, px1, lcd(lcdEntries[n].map((i) => col(ppal, i))));
          files.write(osPath.join(outdir, `font${n}_${stem}.png`), im);
          out.font.sheets[`${n}:${stem}`] = `scenes/font${n}_${stem}.png`;
        }
        const zero = [0xf8, 0xf9, 0xfa, 0xfb].map((i) => col(ppal, i));
        files.write(osPath.join(outdir, `font0_${stem}.png`), fromIndices(w, h, px, (p) => (p >= 0xf8 ? zero[(p - 0xf8) % 4] : null)));
        out.font.sheets[`0:${stem}`] = `scenes/font0_${stem}.png`;
      }
      for (const [colour, ramp6] of Object.entries(sixes)) {
        files.write(osPath.join(outdir, `font1_${colour}.png`), fromIndices(w1, h1, px1, lcd(ramp6.map(six))));
        out.font.sheets[`1${colour}`] = `scenes/font1_${colour}.png`;
      }
    }
    report.set('font glyphs', Object.keys(out.font.glyphs).length);
    // The mouse pointers (`pointers.gra`) are drawn in the same four entries, f8-fb, so in a conversation they are
    // the text's white (in a room, whose palette has reds there, they would be red).
    const ptr = osPath.join(grafix, 'pointers.gra');
    if (files.isFile(ptr)) {
      const bank = [...celsMod.cels(files.read(ptr))];
      out.pointers = {};
      out.pointerHot = {};
      const POINTER_HOT = { VORWARTS: [8, 4], DREHRECH: [10, 4], DREHLINK: [2, 4], NORMAL: [2, 2],
        FRAGEZEI: [8, 8], GRABSCH: [8, 8], LABER: [8, 14], UMDREHEN: [8, 12] };
      for (let [name, kind, pw, ph, payload] of bank) {
        if (kind !== 'sparse') continue;
        const [cells, x0, y0] = payload;
        const im = image(pw, ph);
        eachCell(cells, (off, p) => { if (p >= 0xf8) put(im, (off % 320) - x0, Math.floor(off / 320) - y0, ramps.white[p - 0xf8]); });
        name = name.replace(/\x8e/g, 'A');   // VORW\x8eRTS: cp437 for Ä
        files.write(osPath.join(outdir, `pointer_${name.toLowerCase()}.png`), im);
        out.pointers[name] = `scenes/pointer_${name.toLowerCase()}.png`;
        // The hotspot: the loader (008D:014A..0248) keeps each pointer's cel with two bytes, and 06D2 draws it at
        // the mouse less them -- so in the cropped picture it is those less the crop.
        const [hx, hy] = POINTER_HOT[name] || [0, 0];
        out.pointerHot[name] = [hx - x0, hy - y0];
      }
    }
  }
  await breathe();

  // The animations a room plays with `big` -- the screens switching on (`tuernah` before Max speaks at the
  // entrance, `i_tele4`/`i_tele3` before a call in the lift: the pink line running across) -- rendered in the
  // palette of the room's picture, which is what they play over.
  const palettes = new Map();
  const paletteOf = (name, depth = 0) => {
    const key = `${name}\0${depth}`;
    if (palettes.has(key)) return palettes.get(key);
    let pal = null;
    const p = osPath.join(grafix, mix.stem(name));
    if (files.isFile(p) && depth <= 8) {
      const data = files.read(p);
      if (name.toLowerCase().endsWith('.mix')) { const [base] = mix.records(data); pal = base ? paletteOf(base, depth + 1) : null; }
      else pal = bitmap.readPalette(data)[0];
    }
    palettes.set(key, pal);
    return pal;
  };
  out.anims = {};
  // Each `big` is paired with the picture shown last before it in the same handler (`pic grafix\\tuernah.pi` then
  // `big ani\\tuernah` in init.par), else the room's own; the first pairing found is used.
  const pairs = [];
  for (const room of rooms.values()) {
    const roomPic = (nodes) => {
      for (const n of nodes || []) {
        if (n.op === 'if') { const got = roomPic(n.then) || roomPic(n.else); if (got) return got; }
        else if ((lower(n) === 'pic' || lower(n) === 'back') && n.args?.length) return n.args[0];
      }
      return null;
    };
    const init = (room.body || []).find((n) => n.op === 'if' && strip(condSource(n)).toLowerCase() === 'init');
    const own = roomPic((init || {}).then);
    const walk = (nodes, shown) => {
      for (const n of nodes || []) {
        const op = lower(n);
        if (op === 'if') { shown = walk(n.then, shown); walk(n.else, shown); }
        else if ((op === 'pic' || op === 'back') && n.args?.length && paletteOf(n.args[0])) shown = n.args[0];
        // `bigani` is `big` (ROCK.EXE tells commands by their first two letters); `ani` plays in a slot of its own.
        else if ((op === 'big' || op === 'bigani' || op === 'ani') && n.args?.length) pairs.push([n.args[0], shown, own]);
      }
      return shown;
    };
    for (const handler of room.body || []) if (handler.op === 'if') walk(handler.then, null);
  }
  pairs.sort((a, b) => (a[1] === null) - (b[1] === null));
  for (const [arg, shown, own] of pairs) {
    const stem = arg.replace(/^!+/, '').replace(/\\/g, '/').split('/').pop().toLowerCase();
    const pic = shown || own;
    if (stem in out.anims || !pic) continue;
    const p = osPath.join(assets, 'raw', 'ROCKDATA', 'ani', `${stem}.ani`);
    const pal = paletteOf(pic);
    if (!files.isFile(p) || !pal) continue;
    const data = files.read(p);
    let head, frames;
    try {
      head = anim.header(data);
      frames = [...anim.composite(data)];
    } catch { continue; }
    const list = [];
    frames.forEach(([w, h, px], i) => {
      const file = `anim_${stem}_${pad2(i)}.png`;
      files.write(osPath.join(outdir, file), anim.toImage(w, h, px, pal));
      list.push(`scenes/${file}`);
    });
    out.anims[stem] = { x: head.x, y: head.y, files: list, mode: head.mode, end: head.end, wait: head.wait,
      seconds: head.seconds, ticks: head.ticks, palette_from: mix.stem(pic) };
    report.add('animations');
    await breathe();
  }
  progress(0.79);

  // The hotspot maps (`hot grafix\\dock_l.hot 1`): which zone each point of the picture belongs to, the N of a
  // room's `if hotN`. Stored as a 320x50 frame, but the rows come in pairs: it is 160x100, one zone per 2x2 pixels
  // of the 320x200 screen (read as 320x50, every map shows its zones twice side by side). Exported run-length
  // encoded, row by row: [count, zone, count, zone, ...] over the 16000 cells.
  out.hots = {};
  for (const fn of files.listdir(grafix)) {
    if (!fn.toLowerCase().endsWith('.hot')) continue;
    const frames = [...bitmap.frames(files.read(osPath.join(grafix, fn)))];
    if (!frames.length || frames[0][0] !== 'flat' || frames[0][3].length !== 16000) { report.add('hot map not flat'); continue; }
    out.hots[fn.toLowerCase()] = runsOf(frames[0][3], 255);
    report.add('hot maps');
  }

  // The lift's tower plan (`i_aufpln`, played when the floor button is pressed, ending on its frame 0): the
  // tower's triangle over the panel of `infolift.pi`, for the workbench's Map tab to pick a floor with. Inside the
  // triangle the dither alternates every second row, 43 rows from y 117 (E0) up to y 33 (E42) -- one per floor with
  // a plan; the whole triangle is one zone of `info2.hot`, so which row is which floor is the engine's, and this
  // reading is matched, not decoded.
  const tower = osPath.join(assets, 'raw', 'ROCKDATA', 'ani', 'i_aufpln.ani');
  const liftPal = paletteOf('infolift.pi');
  const lift = mix.picturePng(files, pngDir, 'infolift.pi');
  if (files.isFile(tower) && liftPal && lift) {
    const pal = liftPal;
    const data = files.read(tower);
    const head = anim.header(data);
    const [w, h, px] = anim.composite(data).next().value;
    const plan = image(w, h, 3);
    for (let i = 0; i < w * h; i++) { const c = px[i] * 3; plan.data[i * 3] = pal[c]; plan.data[i * 3 + 1] = pal[c + 1]; plan.data[i * 3 + 2] = pal[c + 2]; }
    files.write(osPath.join(outdir, 'tower.png'), plan);
    // The sector badge `xsektor` puts on the plan (0EC8:57BB): the colour of the shaft the lift will reach on the
    // target floor, a 15x15 cel at (30, 42), drawn in the lift's palette (the badge's own is put back at once).
    const badges = {};
    for (const colour of ['grn', 'blu', 'yel', 'red', 'nix']) {
      const bpath = osPath.join(grafix, `i_sec${colour}.pic`);
      if (!files.isFile(bpath)) continue;
      const fr = bitmap.frames(files.read(bpath)).next().value;
      if (!fr) continue;
      let [kind, bw, bh, payload, [bx, by]] = fr;
      files.write(osPath.join(outdir, `badge_${colour}.png`), rgba(bitmap.toImage(kind, bw, bh, payload, pal)));
      // A sparse frame's image is cropped: it starts at the payload's x0, y0 (25, 42); the origin (30, 42) is only
      // where its pixel stream starts. Placed at the origin it sat 5 pixels right.
      if (kind === 'sparse') [bx, by] = [payload[1], payload[2]];
      badges[colour] = { png: `scenes/badge_${colour}.png`, x: bx, y: by };
    }
    // Which shafts the lift stops at, per floor (ROCK.EXE DS:03E0, bits 8/4/2/1 for gangx 20/40/60/80) -- the same
    // shafts LEVELS.DAT has open on every floor checked, E5's at 80 reached from gangx 1.
    const shafts = [11, 4, 9, 7, 7, 7, 14, 11, 7, 15, 1, 15, 0, 3, 4, 0, 8, 0, 2, 0, 0, 5,
      0, 0, 0, 0, 0, 15, 15, 15, 15, 12, 15, 15, 15, 11, 11, 15, 15, 15, 14,
      15, 15, 4, 4, 4, 4, 0, 0];
    // The info terminals' floor plans (`infoterm.par`: `megaani multi$ lev. tom tom 0 32 ...`): cel `LEV.<n>` of
    // the sector's bank, placed at (0, 32), in the terminal's palette. And the lift's own (`megaani
    // grafix\\levelmap.gra lev. etage etage 0 32`, the Ebenenplan button), in the lift's palette.
    const plans = {};
    for (const [bank, tpal] of [...['lev_red', 'lev_gren', 'lev_blue', 'lev_yell'].map((b) => [b, paletteOf('infoterm.pi')]), ['levelmap', paletteOf('infolift.pi')]]) {
      const bpath = osPath.join(grafix, `${bank}.gra`);
      if (!tpal || !files.isFile(bpath)) continue;
      plans[bank] = {};
      for (const [name, kind, bw, bh, payload] of celsMod.cels(files.read(bpath))) {
        if (kind !== 'sparse' || !name.toUpperCase().startsWith('LEV.')) continue;
        const n = parseInt(name.split('.')[1], 10);
        const file = `plan_${bank}_${pad2(n)}.png`;
        files.write(osPath.join(outdir, file), rgba(bitmap.toImage(kind, bw, bh, payload, tpal)));
        plans[bank][n] = { png: `scenes/${file}`, x: payload[1], y: payload[2] };
      }
      await breathe();
    }
    out.plans = plans;
    // The lift's Zeitung (`xzinit`, 0EC8:2D42): data\news.<stufe>, laid out by the page (see `newsLayout` in
    // web/app.js), its pictures from newspics.gra in zeitung.pal (`pic grafix\zeitung.pal` before it; only the
    // pictures use the entries that palette changes), and its text: both fonts drawn with f8..fb moved to f4..f7
    // (2442), which `font 1 schwarz` has set.
    const news = {};
    for (let n = 1; n < 9; n++) {
      const npath = osPath.join(assets, 'raw', 'ROCKDATA', 'data', `news.${n}`);
      if (!files.isFile(npath)) continue;
      let text = decode(files.read(npath));
      const original = text, done = new Set();
      for (const [old, nu] of Object.entries(NEWS_REPLACED)) {
        if (text.includes(old)) { text = text.split(old).join(nu); done.add(old); }
      }
      if (Object.keys(NEWS_REPLACED).length && !done.size && Object.keys(NEWS_REPLACED).some((o) => original.includes(o))) {
        throw new Error(`news.${n}: text to replace not applied`);
      }
      const conds = {};
      for (const line of text.split('\r\n')) {
        if (line.startsWith('#')) conds[strip(line.slice(1))] = script.parseCondition(strip(line.slice(1)));
      }
      news[n] = { text, conditions: conds };
      if (text !== original) { news[n].original_text = original; news[n].changed = true; }
    }
    const zpal = paletteOf('zeitung.pal');
    const npics = {};
    const gpath = osPath.join(grafix, 'newspics.gra');
    if (zpal && files.isFile(gpath)) {
      for (const [name, kind, bw, bh, payload] of celsMod.cels(files.read(gpath))) {
        const file = `news_${name.toLowerCase()}.png`;
        files.write(osPath.join(outdir, file), rgba(bitmap.toImage(kind, bw, bh, payload, zpal)));
        npics[name.toUpperCase()] = { png: `scenes/${file}`, w: bw, h: bh };
      }
    }
    const zpath = osPath.join(grafix, 'zsatz.blk');
    if (Object.keys(news).length && zpal && files.isFile(zpath) && out.font) {
      const [, w0, h0, px0] = bitmap.frames(files.read(zpath)).next().value;
      const ramp = [[47, 47, 47], [42, 42, 42], [35, 35, 35], [8, 8, 8]].map(six);
      files.write(osPath.join(outdir, 'font0_schwarz.png'), fromIndices(w0, h0, px0,
        (p) => (p >= 0xf8 && p <= 0xfb ? ramp[p - 0xf8] : p >= 0xfc ? col(zpal, p) : null)));
      out.font.sheets['0schwarz'] = 'scenes/font0_schwarz.png';
    }
    out.news = { texts: news, pictures: npics, background: zpal ? col(zpal, 0x14) : null };
    // The Erlebniswelt seen from the lift (`xaufab` through E10..24, 0EC8:4FD7): `erlebnis.<n>`, `<n+4>` and
    // `<n+8>` halved -- every other pixel and row from x 84, 6FC0 -- into one strip 74 wide, 100 + 100 + 75 rows,
    // in the colours of the last one (copied to entries 128 and up); it scrolls through a 74 x 50 window at (156,
    // 43), one row a retrace, each floor at its row (DS:04C7: E10 220 ... E24 5).
    const erlebnis = (n) => {
      const parts = [[n, 100], [n + 4, 100], [n + 8, 75]];
      const ps = parts.map(([k]) => osPath.join(grafix, `erlebnis.${k}`));
      if (!ps.every((x) => files.isFile(x))) return null;
      const decoded = ps.map((x) => { const data = files.read(x); return [bitmap.frames(data).next().value[3], bitmap.readPalette(data)[0]]; });
      return [parts, decoded, decoded[decoded.length - 1][1]];
    };
    /** Strip pixels: rows of `width` from x0, every other pixel and row, into `im` at column c0. */
    const halve = (im, c0, x0, width, [parts, decoded, spal]) => {
      let row0 = 0;
      decoded.forEach(([px], j) => {
        const rows = parts[j][1];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < width; c++) {
            const v = px[2 * r * 320 + x0 + 2 * c] & 0x7f, o = ((row0 + r) * im.width + c0 + c) * 3;
            if (v < 125) { im.data[o] = spal[v * 3]; im.data[o + 1] = spal[v * 3 + 1]; im.data[o + 2] = spal[v * 3 + 2]; }
            else { im.data[o] = 0; im.data[o + 1] = 0; im.data[o + 2] = 0; }
          }
        }
        row0 += rows;
      });
    };
    const strips = {};
    for (let n = 0; n < 4; n++) {
      const got = erlebnis(n);
      if (!got) continue;
      const strip = image(74, 275, 3);
      halve(strip, 0, 84, 74, got);
      const file = `erlebstrip_${n}.png`;
      files.write(osPath.join(outdir, file), strip);
      strips[n] = `scenes/${file}`;
    }
    // The whole panorama, as the lift's plan shows it (0EC8:14D4): the four shafts' pictures side by side, each
    // halved to 160, 640 wide; the window is 74 of it from shaft * 160 + 42, and the plan's sector button scrolls
    // it two columns a retrace (19DE / 1A71).
    const pano = image(640, 275, 3);
    let complete = true;
    for (let n = 0; n < 4; n++) {
      const got = erlebnis(n);
      if (!got) { complete = false; continue; }
      halve(pano, n * 160, 0, 160, got);
    }
    if (complete) files.write(osPath.join(outdir, 'erlebpano.png'), pano);
    const rows = [0x29, 0x18, 0x7f, 0x20, 0x2a, 0x00, 0x7f, 0x20, 0x2b, 0x00, 0xdc, 0xb2, 0x9e, 0x8f,
      0x7e, 0x6c, 0x5f, 0x50, 0x46, 0x3a, 0x39, 0x23, 0x19, 0x0f, 0x05];
    out.tower = { png: 'scenes/tower.png', x: head.x, y: head.y, badges, strips, stripRows: rows,
      pano: complete ? 'scenes/erlebpano.png' : null, shafts, bottom: 117, step: 2, floors: 43 };
  }
  await breathe();

  // The corridor, for the workbench's first-person prototype: the wall kit (`wand01.gra`: WAND side wall, GANG
  // side opening, ECKE corner, FRONTAL wall ahead, FTUER door ahead, TUER/GTUER side doors, ABDECK -- each at
  // depths 0 far .. 5 near), the objects (`gmod01.gra`: `.M` ahead, `.R` beside, `.L` for two) and the
  // `corri01.dsc` records whose scripts a click runs. All in `corri01.pal`; the per-floor `palette.N` and the
  // choice between `gmod01` and `gmod02` are the engine's and not known. Each cel is the right half of the 320x112
  // view with x counted from the centre; the left half is its mirror.
  const cpalPath = osPath.join(grafix, 'corri01.pal');
  if (files.isFile(cpalPath)) {
    const cpal = bitmap.loadPalette(files.read(cpalPath));
    const corr = { pieces: {}, objects: {}, objects2: {}, records: [] };
    // Both object sets: E8, outside the Dockstation, uses gmod02 (its `_BLUM3` is the glass tube the game shows
    // there).
    for (const [bank, key] of [['wand01.gra', 'pieces'], ['gmod01.gra', 'objects'], ['gmod02.gra', 'objects2']]) {
      const p = osPath.join(grafix, bank);
      if (!files.isFile(p)) continue;
      for (const [name, kind, w, h, payload] of celsMod.cels(files.read(p))) {
        if (kind !== 'sparse') continue;
        const safe = name.replace(/[^A-Za-z0-9_.]/g, '_');
        const file = `corr_${bank.split('.')[0]}_${safe}.png`;
        files.write(osPath.join(outdir, file), bitmap.toImage(kind, w, h, payload, cpal));
        const entry = { file: `scenes/${file}`, x: payload[1], y: payload[2] };
        if (key === 'pieces') corr.pieces[name] = entry;
        else {
          const dot = name.lastIndexOf('.'), obj = dot < 0 ? '' : name.slice(0, dot), view = name.slice(dot + 1);
          (corr[key][obj] ||= {})[view] = entry;
        }
      }
      await breathe();
    }
    const dsc = osPath.join(grafix, 'corri01.dsc');
    if (files.isFile(dsc)) {
      for (let rec of corridor.records(files.read(dsc))) {
        const changed = CHANGED_RECORDS[rec.index];
        let original = null;
        if (changed) {
          const [line, pointer] = changed;
          if (line !== null && !rec.script.includes(line)) throw new Error(`corridor record ${rec.index}: \`${line}\` not found`);
          original = { script: rec.script, pointer: rec.pointer };
          const script_ = line === null ? rec.script : rec.script.replace(line, () => `${line}^po v`);
          rec = { ...rec, pointer, script: script_ };
          report.add('corridor records changed');
        }
        const scr = new script.Script(`corri${pad2(rec.index)}`, rec.script.replace(/\^/g, '\n'));
        corr.records.push({ name: rec.name, script: rec.script, x: rec.x, y: rec.y, pointer: rec.pointer,
          room: scr.toJson(), ...(original ? { original, changed: true } : {}) });
      }
    }
    // The doors opening: what a door's record (`me ani\tuer.gra tuer. 1 21 104 32 5 1 0`) and the lift's
    // (`megaani ani\infotuer.gra infotuer. 1 19 105 32 7 1 0`) play, frames 1..5 / 1..7 from (104, 32) / (105, 32),
    // each cel at its own offset from there.
    corr.anims = {};
    for (const stem of ['tuer', 'infotuer']) {
      const p = osPath.join(assets, 'raw', 'ROCKDATA', 'ani', `${stem}.gra`);
      if (!files.isFile(p)) continue;
      const frames = {};
      for (const [name, kind, w, h, payload] of celsMod.cels(files.read(p))) {
        const m = /\.(\d+)$/.exec(name);
        if (!m || kind !== 'sparse') continue;
        const k = parseInt(m[1], 10);
        const file = `corr_${stem}_${pad2(k)}.png`;
        files.write(osPath.join(outdir, file), bitmap.toImage(kind, w, h, payload, cpal));
        // How many pixels it draws: the outline frames are as large as a whole door but draw only its edge.
        frames[k] = { file: `scenes/${file}`, x: payload[1], y: payload[2], pixels: cellCount(payload[0]) };
      }
      corr.anims[stem] = frames;
    }
    // The same cels as palette indices, for the workbench to draw the corridor the way ROCK.EXE does (in indices,
    // with the stripe swapped per depth, then coloured with the floor's own palette): each a w x h raster, 0
    // transparent (a sparse cel never holds 0), at its crop.
    const indexed = {};
    // The people walking the corridors, too (`GRAFIX\\PERSON0n.GRA`, see `Floor.walkers`): V0..V15 coming,
    // H0..H15 going, R0..R3 and L0..L3 crossing.
    const banks = [['wand01.gra', 'wand'], ['gmod01.gra', 'gmod01'], ['gmod02.gra', 'gmod02']];
    for (let n = 1; n < 9; n++) banks.push([`person${pad2(n)}.gra`, `person${pad2(n)}`]);
    for (const [bank, prefix] of banks) {
      const p = osPath.join(grafix, bank);
      if (!files.isFile(p)) continue;
      for (const [name, kind, w, h, payload] of celsMod.cels(files.read(p))) {
        if (kind === 'sparse') indexed[`${prefix}:${name}`] = raster(payload, w, h);
        else if (kind === 'flat' && name.endsWith('.M')) {
          // Every object's straight-ahead `.M` is flat: a whole w x h block, drawn by 008D:092C with no transparent
          // index (0 is black).
          indexed[`${prefix}:${name}`] = { w, h, x: 0, y: 0, opaque: true, p: b64encode(payload) };
          if (name.startsWith('_TREPP')) {
            // The stairs one step off (README "Changed from the original"): ROCK.EXE has no smaller flat cels and
            // draws none past depth 5, so a stairs cell ending a corridor showed the closed door (FTUER4) there --
            // the underworld's on E2 and E3. Made from `.M` to sit in the door frame a step or two off as `.M` sits
            // in the near one: the frame goes from 138 x 112 (FTUER5, mirrored) to 70 x 70 (FTUER4, from y 26) and
            // 38 x 35 (FTUER3, from y 43) -- half and a quarter across, as ROCK.EXE scales an object there, and
            // 0.625, 0.3125 down. Nearest pixel. (Two steps off: only E6's laser lanes, 4 long.)
            for (const [depth, kx, ky] of [[4, 0.5, 0.625], [3, 0.25, 0.3125]]) {
              const ws = pyRound(w * kx), hs = pyRound(h * ky), small = new Uint8Array(ws * hs);
              for (let j = 0; j < hs; j++) {
                const row = Math.min(h - 1, Math.trunc((j + 0.5) / ky)) * w;
                for (let i = 0; i < ws; i++) small[j * ws + i] = payload[row + Math.min(w - 1, Math.trunc((i + 0.5) / kx))];
              }
              indexed[`${prefix}:${name}${depth}`] = { w: ws, h: hs, x: 0, y: 0, opaque: true, made: true, p: b64encode(small) };
            }
          }
        }
      }
      await breathe();
    }
    for (const stem of ['tuer', 'infotuer']) {
      const p = osPath.join(assets, 'raw', 'ROCKDATA', 'ani', `${stem}.gra`);
      if (!files.isFile(p)) continue;
      for (const [name, kind, w, h, payload] of celsMod.cels(files.read(p))) if (kind === 'sparse') indexed[`${stem}:${name}`] = raster(payload, w, h);
    }
    // Standing at the plantation (record 26, `_AMPH1`, "Hier findet die Nahrungsmittelvorsorgung statt"), the view
    // is a picture instead (05FD:28E0): `PFLANZ1.BLK` facing +y, `PFLANZ2.BLK` otherwise, 264x112 at (30, 32), in
    // the floor's palette.
    for (const n of [1, 2]) {
      const p = osPath.join(grafix, `pflanz${n}.blk`);
      if (!files.isFile(p)) continue;
      const [, w, h, px] = bitmap.frames(files.read(p)).next().value;
      indexed[`pflanz:${n}`] = { w, h, x: 0, y: 0, p: b64encode(px) };
    }
    const pals = {};
    for (const fn of files.listdir(grafix)) {
      if (!(fn.startsWith('palette.') || fn === 'corri01.pal')) continue;
      const pal = bitmap.loadPalette(files.read(osPath.join(grafix, fn)));
      // The loader puts its own text ramps over the last eight entries (008D:00B4, from DS:0025): greys
      // 0/20/40/60 and yellows -- the files hold magenta there, which the corner pieces' edge (index 248) showed.
      const fixed = [[0, 0, 0], [20, 20, 20], [40, 40, 40], [60, 60, 60], [0, 0, 0], [28, 24, 4], [42, 38, 6], [63, 56, 9]];
      pals[fn.startsWith('palette.') ? fn.split('.').pop() : 'corri01'] = [...pal.subarray(0, 248 * 3), ...fixed.flatMap(six)];
    }
    // Each floor's palette: `LEVELS.DAT`, second layer row 0 (row 25), at gangx 22 -- ROCK.EXE reads it at
    // DS:2FA1. (Between 1 and 5 o'clock every floor takes palette.98 instead, 05FD:04CE: the night.)
    const floorPal = {};
    const lpath = osPath.join(assets, 'raw', 'DATA', 'levels.dat');
    for (const fl of files.isFile(lpath) ? levels.load(files, lpath) : []) floorPal[fl.etage] = fl.cells[25 * 80 + 21];
    corr.indexed = indexed;
    corr.palettes = pals;
    corr.floorPalette = floorPal;
    out.corridor = corr;
    report.set('corridor cels', Object.keys(corr.pieces).length + Object.values(corr.objects).reduce((s, v) => s + Object.keys(v).length, 0));
  }

  // The faces: each character's portrait (`face.frz`, a sparse frame that carries its own screen position) and the
  // eye and mouth overlays drawn on it (`auge.ani`, `sprech.ani`, five frames at a fixed x, y).
  const chars = osPath.join(assets, 'png', 'ROCKDATA', 'chars');
  out.faces = {};
  for (const who of files.isDir(chars) ? files.listdir(chars) : []) {
    const d = osPath.join(chars, who);
    if (!files.isDir(d)) continue;
    const face = files.listdir(d).find((f) => f.startsWith('face_frz@'));
    if (!face) continue;
    const m = /@(\d+),(\d+)\.png$/.exec(face);
    const entry = { face: `${who}/${face}`, x: parseInt(m[1], 10), y: parseInt(m[2], 10) };
    for (const part of ['auge', 'sprech']) {
      const meta = osPath.join(d, `${part}_ani.json`);
      if (!files.isFile(meta)) continue;
      const info = files.json(meta);
      entry[part] = { x: info.x, y: info.y, frames: info.frames,
        files: Array.from({ length: info.frames }, (_, i) => `${who}/${part}_ani_${pad2(i)}.png`) };
      // How it plays (see `vision/anim.py`): the mouth (mode Z) a random frame each step, the eyes forward and then
      // a pause.
      const rawf = osPath.join(assets, 'raw', 'ROCKDATA', 'chars', who, `${part}.ani`);
      if (files.isFile(rawf)) {
        const head = anim.header(files.read(rawf));
        for (const k of ['mode', 'end', 'wait', 'seconds', 'ticks']) entry[part][k] = head[k];
      }
    }
    out.faces[who] = entry;
    report.add('faces');
  }
  progress(0.8);
  SCENES.set(files, out);
  return [out, report];
}

/** [count, value, ...] runs, a count at most `max`. */
function runsOf(px, max) {
  const runs = [];
  for (const v of px) {
    const n = runs.length;
    if (n && runs[n - 1] === v && runs[n - 2] < max) runs[n - 2]++;
    else runs.push(1, v);
  }
  return runs;
}

/** A sparse cel as a w x h raster of indices (0 none) at its crop, its pixels base64. */
function raster(payload, w, h) {
  const [cells, x0, y0] = payload, buf = new Uint8Array(w * h);
  eachCell(cells, (off, v) => { buf[(Math.floor(off / 320) - y0) * w + (off % 320) - x0] = v; });
  return { w, h, x: x0, y: y0, p: b64encode(buf) };
}

/** INTRO.EXE's credits (`grafix/introscr.txt`, binary for all its name) as a picture: `scenes/credits.png`, 320
 *  wide, a row each of the file's, in the intro's palette (`int_wolk.pic`'s, as its film's), transparent where
 *  nothing is drawn -- the VR page scrolls it over the sea. The file (INTRO.EXE 0000:028A): per row a colour, 0 an
 *  empty row, else pairs of a skip and a run of it till a 0 (either); FFh its end. Its path, or null. */
export async function exportCredits(files, ctx, assets) {
  const grafix = osPath.join(assets, 'raw', 'ROCKDATA', 'grafix');
  const src = osPath.join(grafix, 'introscr.txt'), palf = osPath.join(grafix, 'int_wolk.pic');
  if (!(files.isFile(src) && files.isFile(palf))) return null;
  const data = files.read(src);
  const pal = bitmap.readPalette(files.read(palf))[0];
  const rows = [];
  let i = 0;
  while (i < data.length && data[i] !== 0xff) {
    const c = data[i++], runs = [];
    while (c) {
      const skip = data[i++];
      if (!skip) break;
      const run = data[i++];
      if (!run) break;
      runs.push([skip, run]);
    }
    rows.push([c, runs]);
  }
  const im = image(320, rows.length);
  rows.forEach(([c, runs], y) => {
    let x = 0;
    for (const [skip, run] of runs) {
      x += skip;
      for (let k = 0; k < run; k++) if (x + k < 320) put(im, x + k, y, col(pal, c));
      x += run;
    }
  });
  const out = osPath.join(assets, 'game', 'scenes', 'credits.png');
  files.write(out, im);
  exportTitle(files, ctx, assets, pal);
  return out;
}

export const TITLE_FRAMES = [...Array.from({ length: 21 }, (_, i) => 125 + i), 165, 166, 167, 168, 169];   // (INTRO.PC: the title built up 125..145, gone 165..169)

/** The title, VISION, as INTRO.EXE's film draws it: built up over frames 125..145 -- before the credits, over them
 *  while they roll -- and dissolved again over 165..169 (`TITLE_FRAMES`). The film's frames are changes to the one
 *  before (each a `u16` length and one sparse cel, `decode_sparse_blit`) in the overlay, kept from frame to frame;
 *  colour 1 its see-through (0000:0227: the sea shows), a pixel set to it cleared. Written to `scenes/vision.png`:
 *  the film as it stands after each of those frames, cut to what they draw (left of the boats: the two stars' tips
 *  reach the band's top and foot), one under the other. Its box in the band printed (vr/main.js TITLE). Its path,
 *  or null (no `raw/intro.pc`: `make extract` copies it). */
export function exportTitle(files, ctx, assets, pal) {
  const src = osPath.join(assets, 'raw', 'intro.pc');
  if (!files.isFile(src)) return null;
  const data = files.read(src), last = Math.max(...TITLE_FRAMES);
  const frames = [];
  let p = 0;
  while (p + 2 <= data.length && frames.length <= last) {
    const n = data[p] | (data[p + 1] << 8);
    const got = bitmap.decodeSparseBlit(data, p + 2, p + 2 + n);
    frames.push(got ? got[0] : null);
    p += 2 + n;
  }
  const W = 320, H = 111;   // (the band left of the boats, x < 190: the stars reach all of it)
  const acc = new Int16Array(W * H).fill(-1), states = [];
  for (let k = TITLE_FRAMES[0]; k <= last; k++) {
    if (frames[k]) eachCell(frames[k], (pos, v) => { if (pos % 320 < 190 && Math.floor(pos / 320) < 111) acc[pos] = v; });
    if (TITLE_FRAMES.includes(k)) states.push(acc.slice());   // (1: cleared -- the overlay's see-through, 0000:0227)
  }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const s of states) {
    for (let pos = 0; pos < s.length; pos++) {
      if (s[pos] > 1) { const x = pos % 320, y = Math.floor(pos / 320); x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    }
  }
  const im = image(x1 - x0, (y1 - y0) * states.length);
  states.forEach((s, k) => {
    for (let pos = 0; pos < s.length; pos++) if (s[pos] > 1) put(im, (pos % 320) - x0, Math.floor(pos / 320) - y0 + k * (y1 - y0), col(pal, s[pos]));
  });
  const out = osPath.join(assets, 'game', 'scenes', 'vision.png');
  files.write(out, im);
  (ctx.log || (() => {}))(`  vision.png       box x ${x0}..${x1}, y ${y0}..${y1}, ${states.length} frames`);
  return out;
}

const FIXED = [0, 0, 0, 20, 20, 20, 40, 40, 40, 60, 60, 60, 0, 0, 0, 28, 24, 4, 42, 38, 6, 63, 56, 9];

/** The Erlebniswelt as ROCK.EXE builds it (`xe Y n`, 0EC8:54A7): the round atrium `grafix\\erlebnis.all` -- raw,
 *  1280 x 551, no palette of its own -- in the palette `pal grafix\\erlebnis.0` loads (its first 768 bytes,
 *  008D:00B4, the loader's text ramps over 248..255); E10's ceiling `lev10dec.blk` and E11's ground `lev11gnd.blk`
 *  (563B..56EE); and the zone map `erlebhot.pic` (320 x 200, a pixel per 4 x 4 of the atrium, zone numbers 1..22),
 *  as runs like the `.hot` maps. Returns the block for scenes.json, or null. */
export async function exportErlebnis(files, ctx, assets) {
  const grafix = osPath.join(assets, 'raw', 'ROCKDATA', 'grafix');
  const path = (n) => osPath.join(grafix, n);
  if (!['erlebnis.all', 'erlebnis.0', 'erlebhot.pic', 'lev10dec.blk', 'lev11gnd.blk'].every((n) => files.isFile(path(n)))) return null;
  const vga = [...files.read(path('erlebnis.0')).subarray(0, 768)];
  vga.splice(744, 24, ...FIXED);
  const pal = vga.map(bitmap.sixToEight);
  const outdir = osPath.join(assets, 'game', 'scenes');
  const save = (px, w, h, file) => {
    const im = image(w, h, 3);
    for (let i = 0; i < w * h; i++) { const c = px[i] * 3; im.data[i * 3] = pal[c]; im.data[i * 3 + 1] = pal[c + 1]; im.data[i * 3 + 2] = pal[c + 2]; }
    files.write(osPath.join(outdir, file), im);
    return `scenes/${file}`;
  };
  const allpx = files.read(path('erlebnis.all')), ah = Math.floor(allpx.length / 1280);
  const out = { all: save(allpx, 1280, ah, 'erlebnis_all.png'), w: 1280, h: ah, palette: vga };
  for (const [key, name] of [['ceiling', 'lev10dec.blk'], ['ground', 'lev11gnd.blk']]) {
    const [, w, h, px] = bitmap.frames(files.read(path(name))).next().value;
    out[key] = save(px, w, h, `erlebnis_${name.split('.')[0]}.png`);
  }
  const [, , , px] = bitmap.frames(files.read(path('erlebhot.pic'))).next().value;
  out.zones = runsOf(px, 65535);
  await breathe();
  return out;
}

/** The dreams and visions in palette indices (game/mega/): the picture each `mega`, `cycle` or `color` plays over,
 *  and every `mega` bank's cels. ROCK.EXE draws them that way -- `cycle a b speed dir` rotates entries a..b every
 *  `speed` retraces (0EC8:396E, step 6B2C), through the fades, the waits and the animation, and `mega` draws its
 *  cels one by one onto the picture, never erasing (set-up 0EC8:4110, step 68D3) -- which an RGB picture cannot
 *  show. A picture: its 768-byte VGA palette (6-bit, entry 0 black and 248..255 the loader's text ramps, 008D:0B22)
 *  and its 320 x 200 pixels; a cel: a w x h raster at its screen crop, 0 transparent (a sparse cel never holds 0).
 *  Returns [the index scenes.json carries: {pictures: {name: file}, banks: {stem: file}}, report]. */
export async function exportMega(files, ctx, assets, rooms) {
  const grafix = osPath.join(assets, 'raw', 'ROCKDATA', 'grafix');
  const anidir = osPath.join(assets, 'raw', 'ROCKDATA', 'ani');
  const pics = new Set(), banks = new Set(), screenPal = {};
  const root = osPath.join(assets, 'raw', 'ROCKDATA');
  /** The 6-bit palette a `pic` file brings, or null. */
  const paletteOf = (arg) => {
    const p = osPath.join(root, ...String(arg).toLowerCase().replace(/\\/g, '/').split('/'));
    if (!files.isFile(p)) return null;
    const pal = bitmap.readPalette(files.read(p))[0];
    return pal ? Array.from(pal, (c) => c >> 2) : null;
  };
  // (backs: a panorama's panels, `back x n` -- a `cycle` turns the palette all of them show: Rocky's lair, unterock /
  // unterm / unterr, its laser shield; the last one alone was exported -- tools/exportgame.py the same)
  const walk = (nodes, shown, pal, backs = []) => {
    for (const n of nodes || []) {
      const op = lower(n);
      if (op === 'if') { walk(n.then, shown, pal, backs); walk(n.else, shown, pal, backs); }
      else if ((op === 'pic' || op === 'back') && n.args?.length) {
        shown = mix.stem(n.args[0]);
        pal = paletteOf(n.args[0]) || pal;
        backs = op === 'back' ? [...backs, shown] : [];
      } else if (op === 'mega' || op === 'cycle' || op === 'color' || (op.slice(0, 2) === 'me' && op !== 'megaani')) {
        // (ROCK.EXE knows a command by its first two letters: `me ani\tuer.gra ...`, the underworld door opening, is
        // `mega` -- missed as `me`, its bank and the picture it plays on were never exported)
        if (shown) pics.add(shown);
        if (op === 'cycle' || op === 'color') for (const b of backs) pics.add(b);
        if (op.slice(0, 2) === 'me' && n.args?.length) banks.add(mix.stem(n.args[0]));
      } else if (op === 'megaani' && n.args?.length && String(n.args[0]).toLowerCase().includes('steg')) {
        // The Erlebniswelt's walkway (`megaani ani\\steg.gra ...`, read as `mega`).
        banks.add(mix.stem(n.args[0]));
      } else if (op === 'megaani' && n.args?.length && String(n.args[0]).toLowerCase().startsWith('ani') && pal) {
        // Any other `megaani` from an animation file is `mega` too (ROCK.EXE reads two letters), drawn on the
        // screen as it is: Max's explosion in the lift (`maxplo.gra`), over his face. Its colours: the palette the
        // last `pic` brought (face.frz's).
        const s = mix.stem(n.args[0]);
        banks.add(s);
        const dot = s.lastIndexOf('.');
        screenPal[dot < 0 ? s : s.slice(0, dot)] = pal;
      }
    }
    return [shown, pal];
  };
  for (const room of rooms.values()) walk(room.body, null, null);
  const outdir = osPath.join(assets, 'game', 'mega');
  // (a screen's palette as the loader leaves it too: entry 0 black, 248..255 its ramps -- face.frz's own 251 was orange,
  // so the flash of Max's explosion (maxplo.10, .11) came out orange, not white)
  for (const [k, p] of Object.entries(screenPal)) screenPal[k] = [0, 0, 0, ...p.slice(3, 744), ...FIXED];
  const out = { pictures: {}, banks: {}, palettes: screenPal };
  const report = new Counter();
  for (const name of [...pics].sort()) {
    const p = osPath.join(grafix, name);
    if (!files.isFile(p)) { report.add('mega picture missing'); continue; }
    const data = files.read(p);
    const [pal] = bitmap.readPalette(data);
    const frame = bitmap.frames(data).next().value;
    if (pal === null || !frame || frame[0] !== 'flat' || frame[1] !== 320 || frame[2] !== 200) { report.add('mega picture not flat'); continue; }
    const vga = [...data.subarray(0, 768)];
    vga.splice(0, 3, 0, 0, 0);
    vga.splice(744, 24, ...FIXED);
    const file = `${name.replace(/\./g, '_')}.json`;
    write(files, osPath.join(outdir, file), { palette: vga, w: 320, h: 200, p: b64encode(frame[3]) });
    out.pictures[name] = `mega/${file}`;
    report.add('mega pictures');
    await breathe();
  }
  for (const name of [...banks].sort()) {
    const p = osPath.join(anidir, name);
    if (!files.isFile(p)) { report.add('mega bank missing'); continue; }
    const found = {};
    for (const [cname, kind, w, h, payload] of celsMod.cels(files.read(p))) {
      if (kind !== 'sparse') continue;
      const { w: rw, h: rh, x, y, p: px } = raster(payload, w, h);
      found[cname] = { x, y, w: rw, h: rh, p: px };
    }
    const dot = name.lastIndexOf('.'), stem = dot < 0 ? name : name.slice(0, dot);
    write(files, osPath.join(outdir, `${stem}.json`), found);
    out.banks[stem] = `mega/${stem}.json`;
    report.add('mega cels', Object.keys(found).length);
    await breathe();
  }
  (ctx.progress || (() => {}))(0.82);
  return [out, report];
}

// The packs (packs.js), from the scenes.json made here when there is one
export const packRooms = (files, ctx, outdir) => packs.packRooms(files, ctx, outdir, SCENES.get(files));
export const packMega = (files, ctx, outdir) => packs.packMega(files, ctx, outdir, SCENES.get(files));
export const packImages = (files, ctx, outdir) => packs.packImages(files, ctx, outdir, SCENES.get(files));
