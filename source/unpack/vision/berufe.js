// BERUFE.EXE, the minigames, and its files (BERUFE.IND/.PC): the packed pictures and cel banks, the texts, the
// palettes, and what is read from the EXE itself. Ported from tools/vision/berufe.py (the formats are described there).

import { sixToEight } from './bitmap.js';

export const DS = 0x1198;
export const POINTER = 0x1171;              // a cel bank in the image: the arrow pointer
export const MAIN = [0x02dd, 0x0121];       // main's jump table: 37 near pointers
export const RAMP = 0x1efe;                 // entries 248..255, 8 x 3
export const FONT_WIDTHS = 0x1bba;          // a byte per character code
export const FONT_OFFSETS = 0x1cba;         // a word per character from 0x20

const range = (n, from = 0) => Array.from({ length: n - from }, (_, i) => from + i);

// Who each game is, by the files its function loads. N is the number `exec berufe N` passes; the numbers that
// share a function share an entry.
export const GAMES = new Map([
  [0x0991, ['algomat', 'putmat', ['algomat.gra'], 'Algenautomat']],
  [0x1f6d, ['boot', 'putboot', ['boot.gra', 'bootlev1.pic', 'bootlev2.pic', 'bootlev3.pic'], 'Boot']],
  [0x274e, ['robot', 'putrobot', ['robot.gra', 'p0.gra', 'p1.gra', 'p2.gra', 'p3.gra', 'p4.gra', 'p5.gra'], 'Roboter']],
  [0x313b, ['platine', 'putplat', ['phand.gra', ...range(10, 1).map((i) => `plat${i}.gra`)], 'Platinen']],
  [0x3941, ['algen', 'putalg', ['algani.gra'], 'Algen']],
  [0x49bd, ['lolli', 'putlolli', ['lolli.gra'], 'Lolli']],
  [0x51cf, ['teppich', 'puttepp', ['teppich.gra'], 'Teppich']],
  [0x5b67, ['infoassi', null, ['himoni1.pla', 'infoassi.dat', 'infoerr.dat', 'volon1.dat', 'volon2.dat',
    'volon3.dat', 'volon1e.dat', 'volon2e.dat', 'volon3e.dat'], 'Info-Assistent']],
  [0x64a1, ['widerstand', 'putwid', ['tasten.gra', 'chips.gra', 'wider.gra'], 'Widerstände']],
  [0x682e, ['gaertner', 'putgart1', ['gaertner.gra'], 'Gärtner']],
  [0x6a10, ['chemie', 'putchem', range(9).map((i) => `chemie${i}.gra`), 'Chemie']],
  [0x6ef0, ['schatten', 'putshade', ['schatten.gra'], 'Schatten']],
  [0x7314, ['maschine', 'putmasch', range(9).map((i) => `masch${i}.gra`), 'Maschinen']],
  [0x7bf4, ['fischer', 'putfish', ['fishkran.gra', ...range(9).map((i) => `fishani${i}.gra`)], 'Fischer']],
  [0x84e0, ['arzt', 'putarzt', ['arzt.gra', 'font.gra', ...range(4).map((i) => `arzt${i}.dat`)], 'Arzt']],
  [0x88f9, ['vasen', 'putvas', ['vasen.gra'], 'Vasen']],
  [0x91e1, ['manager', 'putassi', ['manager.gra', 'manacalc.gra', 'manager.inf',
    ...range(5, 1).map((i) => `desk${i}.gra`), ...[...'123456789abcd'].map((c) => `manager${c}.dat`)], 'Manager']],
  [0x9913, ['codes', 'putcode', ['codes.gra', 'codes.dat'], 'Codes']],
  [0x9a06, ['hacker', null, ['himoni1.pla', 'sicherh.dat', ...range(9).map((i) => `hacker${i}.dat`)], 'Hacker']],
  [0xa381, ['putz', 'putputz', ['hugo.gra', 'wilma.gra', 'egon.gra'], 'Putzen']],
  [0xa449, ['werbung', null, ['himoni1.pla', 'werbung.dat'], 'Werbung']],
  [0xaa57, ['moebel', 'putmoebl', ['moebel.gra', 'tischler.gra'], 'Möbel']],
  [0xb109, ['lolli1', 'putloll1', ['lolli1.gra'], 'Lolli 2']],
  [0xbc6e, ['barmixer', 'putmix', ['barmixer.gra', 'vorglas.gra', ...range(5, 1).map((i) => `glas${i}.gra`)], 'Barmixer']],
]);
export const NO_GAME = 0x0104;              // the numbers without a game: back at once (004E)

// The ROCKVAR variables each game reads (through 02DD:CBB7 / CBDE), as the ports found them (docs/berufe/<game>.md).
export const READS = {
  algomat: ['BERUF_2', 'BBACK_2'], boot: ['BERUF_3', 'BOOT'], robot: ['BERUF_3'], platine: ['BERUF_3'],
  algen: ['BERUF_2', 'BERUF_3'], lolli: ['BERUF_2', 'BERUF_3', 'ALGEN'], teppich: ['BERUF_3'],
  infoassi: ['BERUF_2', 'BERUF_3'], widerstand: ['BERUF_2', 'BERUF_3'], gaertner: ['BERUF_2', 'BERUF_3'],
  chemie: ['BERUF_3'], schatten: ['BERUF_3'], maschine: ['BERUF_1', 'BERUF_2', 'BERUF_3'],
  fischer: ['BERUF_2', 'BERUF_3'], arzt: ['BERUF_3'], vasen: ['BERUF_3', 'VASEN'], manager: ['BERUF_3'],
  codes: ['BERUF_3'], hacker: ['BERUF_3'], putz: ['PUTZ', 'PUTZ$'], werbung: ['BERUF_2'],
  moebel: ['BERUF_3'], lolli1: ['BERUF_2'], barmixer: ['BERUF_3'],
};

// (Python's cp437 codec: 00..7F as themselves)
const CP437_HIGH = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';
export const CP437 = Array.from({ length: 256 }, (_, i) => (i < 128 ? String.fromCharCode(i) : CP437_HIGH[i - 128]));
const CP437_CODES = Uint16Array.from(CP437, (c) => c.charCodeAt(0));
export function cp437(bytes) {
  const codes = new Uint16Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) codes[i] = CP437_CODES[bytes[i]];
  let s = '';
  for (let i = 0; i < codes.length; i += 8192) s += String.fromCharCode.apply(null, codes.subarray(i, i + 8192));
  return s;
}

const u16 = (d, at) => d[at] | (d[at + 1] << 8);

/** The decompressor at 0000:183A. */
export function unpack(data) {
  const e0 = data[0], e1 = data[1], e2 = data[2], e3 = data[3];
  let out = new Uint8Array(Math.max(1024, data.length * 4)), len = 0;
  const room = (k) => { if (len + k > out.length) { const o = new Uint8Array(Math.max(out.length * 2, len + k)); o.set(out.subarray(0, len)); out = o; } };
  const copy = (dist, count) => {   // (Python's out[-dist]: dist 0 is out[0])
    room(count);
    for (let k = 0; k < count; k++) { out[len] = out[dist ? len - dist : 0]; len++; }
  };
  let i = 4;
  const n = data.length;
  while (i < n) {
    const b = data[i++];
    if (b === e0) {
      const count = u16(data, i);
      i += 2;
      if (count === 0) break;
      room(count); out.fill(data[i], len, len + count); len += count;
      i += 1;
    } else if (b === e1) {
      const count = data[i];
      i += 1;
      if (count === 0) break;
      room(count); out.fill(data[i], len, len + count); len += count;
      i += 1;
    } else if (b === e3) {
      const dist = u16(data, i), count = data[i + 2];
      i += 3;
      copy(dist, count);
    } else if (b === e2) {
      const dist = u16(data, i), count = u16(data, i + 2);
      i += 4;
      copy(dist, count);
    } else {
      room(1); out[len++] = b;
    }
  }
  return out.slice(0, len);
}

/** The cels of an unpacked `.gra`: [[width, height, pixels]], or null. Each cel is stored height first, then width. */
export function celBank(raw) {
  if (raw.length < 4) return null;
  const table = u16(raw, 0);
  if (table === 0 || table % 2 || table > raw.length) return null;
  const cels = [];
  for (let k = 0; k < table / 2; k++) {
    const at = u16(raw, 2 * k);
    if (at + 2 > raw.length) return null;
    const h = raw[at], w = raw[at + 1];
    cels.push([w, h, raw.subarray(at + 2, at + 2 + w * h)]);
  }
  return cels;
}

export function textKey(name) {
  const stem = name.split('/').pop().split('\\').pop();
  let s = 0;
  for (const c of stem.toUpperCase().slice(0, 3)) s += c.codePointAt(0);
  return s & 0xff;
}

/** A text file's lines as the game reads them. */
export function readText(data, name) {
  const plain = data[0] === 0x23;   // '#'
  const key = plain ? 0 : textKey(name);
  const body = new Uint8Array(data.length ? data.length - 1 : 0);
  let n = 0;
  for (let i = 1; i < data.length; i++) { const b = data[i] ^ key; if (b !== 13) body[n++] = b; }   // (CR dropped)
  return cp437(body.subarray(0, n)).split('\n');
}

/** The pixels of a 16-colour picture from its four unpacked planes: [width, rows, pixels]. */
export function planes(raws, width = 640) {
  const stride = width / 8;
  const rows = Math.floor(Math.min(...raws.map((r) => r.length)) / stride);
  const px = new Uint8Array(width * rows);
  raws.forEach((plane, p) => {
    const bit = 1 << p;
    for (let i = 0; i < rows * stride; i++) {
      const v = plane[i];
      if (!v) continue;
      const base = i * 8;
      for (let k = 0; k < 8; k++) if (v & (0x80 >> k)) px[base + k] |= bit;
    }
  });
  return [width, rows, px];
}

export function palette6(data, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push([0, 1, 2].map((c) => Math.min(255, sixToEight(data[3 * i + c]))));
  return out;
}

/** What the extraction reads from BERUFE.EXE itself (`data` its bytes). */
export class Exe {
  constructor(data) {
    const hdr = u16(data, 8) * 16;
    this.image = data.subarray(hdr);
  }

  ds(off, n) { return this.image.subarray(DS * 16 + off, DS * 16 + off + n); }

  ramp() { return palette6(this.ds(RAMP, 24), 8); }

  fontTables() {
    const widths = this.ds(FONT_WIDTHS, 256), o = this.ds(FONT_OFFSETS, 256);
    const offsets = range(128).map((i) => u16(o, 2 * i));
    return [widths, offsets];
  }

  /** {N: function address} (a Map) from main's jump table: each entry is a `call rel16` to the game. */
  games() {
    const [seg, off] = MAIN, base = seg * 16, img = this.image;
    const out = new Map();
    for (let n = 0; n < 37; n++) {
      const e = u16(img, base + off + 2 * n);
      let at = base + e;
      if (img[at] === 0x52) at += 1;            // `push dx` first (N 7)
      if (img[at] !== 0xe8) continue;
      const rel = (u16(img, at + 1) << 16) >> 16;
      out.set(n, (at - base + 3 + rel) & 0xffff);
    }
    return out;
  }
}
