// BERUFE.EXE's text library: the keyed text files and the font, followed
// line for line from the EXE (segment 02DD unless an address says
// otherwise), for every game that reads a `.dat` / `.inf` file or writes
// with the font (Arzt, Manager, Codes, Hacker, the Info-Assistent, ...).
//
//   C8A4          loads FONT.GRA (C6DD) and keeps its segment in [2866]
//   C80F          one glyph: 16x10 pixels from the sheet, where non-zero
//   C85E          a string of glyphs, advancing by DS:1BBA[c] - 1
//   C968          a whole text file into a table of lines (C8FB a line,
//                 C8B0 a byte through a 256-byte buffer at DS:286C)
//   0000:0CFD     toupper, with the German letters (the text key)
//   0000:2909     atol (the games take its low word: atoi)
//
// Strings are kept as the EXE has them: byte arrays in code page 437 (ä
// 84h, ö 94h, ü 81h, ß E1h ...), NUL-terminated where C would see a NUL.
//
// Usage:
//   import { Font, loadText, atoi, cstr } from './lib-font.js';
//   const font = await Font.load(vga, ds, assets);     // C8A4
//   font.string(vga.screen, bytes, x, y);               // C85E
//   const T = await loadText(assets, 'ARZT0.DAT');      // C968
//   T[0] the number of lines, T[1..] each line (Uint8Array, no NUL)
//
// readText gives the same lines as tools/vision/berufe.py for every C968
// file (arzt, codes, infoassi/infoerr, manager*, sicherh, volon*,
// werbung). HACKER0..8.DAT have no TEXTENDE: the Hacker loads them whole
// (C587), not with C968 -- readText throws on them.
//
// `ds` is the port's 64K data segment (ds.bin set in): the font's tables
// are read from it as C85E reads them, so a character past the tables'
// ends reads on into whatever follows, as on the PC.

export const WIDTHS = 0x1bba;                 // a byte per character code
export const OFFSETS = 0x1cba;                // a word per character from 20h

const bytes = (url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`no file ${url}`))))
  .then((b) => new Uint8Array(b));

/** 0000:0CFD: Borland's toupper with the code page's umlauts: a..z less
 * 20h, then (only for codes above `z`) ä→Ä, ö→Ö, ü→Ü, é→É. */
export function toupper(c) {
  let al = c & 0xff;
  if (al < 0x61) return al;
  if (al <= 0x7a) al -= 0x20;
  if (al === 0x84) al = 0x8e;
  if (al === 0x94) al = 0x99;
  if (al === 0x81) al = 0x9a;
  if (al === 0x82) al = 0x90;
  return al;
}

/** C968's key: the upper-cased first three bytes of the name as given
 * (`ARZT0.DAT`, or `!...` for a path of its own -- the `!` counts), summed
 * in a byte. */
export function textKey(name) {
  const b = typeof name === 'string' ? latin(name) : name;
  return (toupper(b[0] || 0) + toupper(b[1] || 0) + toupper(b[2] || 0)) & 0xff;
}

/** The C string at `at` (up to its NUL, or the end). */
export function cstr(b, at = 0) {
  let e = at;
  while (e < b.length && b[e] !== 0) e++;
  return b.subarray(at, e);
}

/** 0000:2909 atol, low word, signed: leading white space (DS:2123's bit
 * 0: tab..CR and space), an optional sign, the digits. */
export function atoi(b) {
  if (!b) return 0;
  let i = 0;
  const ch = (k) => (k < b.length ? b[k] : 0);
  while (ch(i) === 0x20 || (ch(i) >= 9 && ch(i) <= 0x0d)) i++;
  let neg = false;
  if (ch(i) === 0x2b) i++;
  else if (ch(i) === 0x2d) { neg = true; i++; }
  let n = 0;
  while (ch(i) >= 0x30 && ch(i) <= 0x39) { n = (n * 10 + ch(i) - 0x30) >>> 0; i++; }
  if (neg) n = -n;
  return (n << 16) >> 16;
}

const TEXTENDE = [0x54, 0x45, 0x58, 0x54, 0x45, 0x4e, 0x44, 0x45];   // DS:1DBC

/**
 * C968 over a file's bytes: the table of its lines. The first byte is read
 * on its own (read(fd, buf, 1)): `#` the file is plain, anything else each
 * following byte is XOR the key (`textKey(name)`). Then a line at a time
 * (C8FB): CR -- after the XOR -- is dropped, LF or the end of the file ends
 * the line; the line "TEXTENDE" ends the table (and is not in it). Each
 * line is kept as strcpy keeps it, to its first NUL.
 *
 * Returns T: T[0] the number of lines (C968 writes it, as a far pointer
 * with segment 0, into the table's first entry), T[1..T[0]] the lines.
 *
 * A file without TEXTENDE reads empty lines past its end until malloc
 * fails (CDC6: a message and exit); here that is an Error.
 */
export function readText(raw, name) {
  const keyed = raw[0] !== 0x23;              // [296E]
  const key = textKey(name);                  // [296D]
  let pos = 1;
  const T = [0];
  let eofLines = 0;
  for (;;) {
    // C8FB
    const line = [];
    let atEof = false;
    for (;;) {
      let c;
      if (pos < raw.length) c = raw[pos++];   // C8B0: 1, the byte in [296C]
      else { c = 0; atEof = true; }           //       0 at the end, [296C] 0
      if (keyed) c ^= key;
      if (c === 0x0d) {
        // At the end a key of 0Dh makes [296C] a CR for ever: C8FB hangs.
        if (atEof) throw new Error(`${name}: key 0Dh, C8FB loops at the end`);
        continue;
      }
      if (c === 0x0a || atEof) break;
      line.push(c);
    }
    const s = cstr(Uint8Array.from(line));
    if (s.length === TEXTENDE.length && TEXTENDE.every((v, k) => s[k] === v)) break;   // 0000:2B1D strcmp
    if (atEof && ++eofLines > 1) throw new Error(`${name}: no TEXTENDE (malloc fails, CDC6)`);
    T.push(s);                                // 0000:23E1 malloc(len + 2), strcpy
  }
  T[0] = T.length - 1;
  return T;
}

/** C968 by name: `DATA\BERUFE\<name>` (C55B) -- the extracted archive's
 * `assets/raw/BERUFE/data/berufe/<name>`, lower case. A name starting
 * with `!` is opened as it stands (without the `!`): here from the same
 * place. A missing file is an Error: C968 shows it (CD8D) and exits. */
export async function loadText(assets, name) {
  const file = (name[0] === '!' ? name.slice(1) : name).replace(/^.*[\\/]/, '').toLowerCase();
  const raw = await bytes(`${assets}../raw/BERUFE/data/berufe/${file}`);
  return readText(raw, name);
}

/** A JS string as bytes, one a character (code page 437 is the caller's
 * business: pass the codes, e.g. '\x94' for ö). */
export function latin(s) {
  return Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff);
}

// (code page 437 itself: shared/cp437.js, re-exported for the games)
export { CP437_HI, text, cp437 } from '../../shared/cp437.js';
import { cp437 } from '../../shared/cp437.js';

/** A JS string -- a decoded text file's line, a key's text -- back in code
 * page 437 bytes, `?` (3Fh) for what it has not. */
export const bytesOf = (s) => Uint8Array.from([...s], (ch) => cp437(ch) ?? 0x3f);

const UPR = { 0x81: 0x9a, 0x82: 0x90, 0x84: 0x8e, 0x86: 0x8f, 0x87: 0x80, 0x91: 0x92, 0x94: 0x99, 0xa4: 0xa5 };
/** 0000:12AB strupr's character (and 0000:0C92's): a..z less 20h, then
 * 80h..A5h by the table at 0000:12EA (ü é ä å ç æ ö ñ). */
export function upcase(c) {
  let a = c & 0xff;
  if (a < 0x61) return a;
  if (a <= 0x7a) a -= 0x20;
  if (a >= 0x80 && a <= 0xa5) a = UPR[a] ?? a;
  return a;
}

/** 0000:12AB strupr: the bytes upper-cased in place, up to a NUL. */
export function strupr(b) {
  for (let i = 0; i < b.length && b[i]; i++) b[i] = upcase(b[i]);
  return b;
}

export class Font {
  /** `sheet` the unpacked FONT.GRA (a 320-wide sheet in colours
   * 248..251), the segment [2866]; `ds` the data segment. */
  constructor(vga, ds, sheet) {
    this.vga = vga;
    this.ds = ds;
    this.sheet = sheet;
  }

  /** C8A4: C6DD "FONT.GRA" -> [2866]. */
  static async load(vga, ds, assets) {
    return new Font(vga, ds, await bytes(`${assets}bin/font.gra`));
  }

  /** C80F(off, y, x): the glyph at sheet offset `off`, one row down (si =
   * off + 140h), 10 rows of 16, to `buf` (the segment in [1BB8]) at
   * y * 320 + x (16 bits); a pixel only where the sheet is non-zero (the
   * `je` into `mov al,47h` is an `inc di`). Nothing is clipped; offsets wrap
   * in 64K. */
  glyph(buf, off, x, y) {
    const sh = this.sheet;
    let si = (off + 0x140) & 0xffff;
    let di = ((y << 8) + (y << 6) + x) & 0xffff;
    for (let r = 0; r < 10; r++) {
      for (let k = 0; k < 16; k++) {
        const al = si < sh.length ? sh[si] : 0;
        si = (si + 1) & 0xffff;
        if (al) this.vga.put(buf, di, al);
        di = (di + 1) & 0xffff;
      }
      di = (di + 0x130) & 0xffff;
      si = (si + 0x130) & 0xffff;
    }
  }

  /** C85E(str, y, x): each byte to its NUL (or the array's end), ß (E1h)
   * drawn as 9Bh; the glyph's offset the word at DS:1CBA + 2 * (c - 20h)
   * (16 bits: a control code reads before the table, into the widths), x
   * then advanced by the byte DS:1BBA[c] less one, in a byte (a width of 0
   * is 255). Returns the x after the string. */
  string(buf, str, x, y, at = 0) {
    const ds = this.ds;
    let cx = x & 0xffff;
    for (let i = at; i < str.length; i++) {
      let bl = str[i];
      if (bl === 0) break;
      if (bl === 0xe1) bl = 0x9b;
      const a = (OFFSETS + ((bl - 0x20) * 2 & 0xffff)) & 0xffff;
      this.glyph(buf, ds[a] | (ds[(a + 1) & 0xffff] << 8), cx, y);
      cx = (cx + ((ds[(WIDTHS + bl) & 0xffff] - 1) & 0xff)) & 0xffff;
    }
    return cx;
  }

  /** The width C85E would advance over `str`, in pixels. */
  width(str, at = 0) {
    let w = 0;
    for (let i = at; i < str.length && str[i]; i++) {
      const bl = str[i] === 0xe1 ? 0x9b : str[i];
      w += (this.ds[(WIDTHS + bl) & 0xffff] - 1) & 0xff;
    }
    return w;
  }
}
