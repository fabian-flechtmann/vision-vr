// Ported from tools/vision/gametext.py: the readable game data -- dialogue, room scripts, object descriptions.
//   plaintext   .txt .mix .dsc   stored as-is
//   obfuscated  .cm .vb .par     whole file XOR 0x56
// Text is DOS cp437 (umlauts at 0x81/0x84/0x94/0xe1). Also the few Python string helpers the ports share
// (str.strip, .split(), .splitlines() on Python's whitespace), so they read as the Python does.

export const XOR_KEY = 0x56;
export const XOR_EXTS = new Set(['cm', 'vb', 'par']);
export const PLAIN_EXTS = new Set(['txt', 'mix', 'dsc']);
// The only bytes above 0x7e inside the dialogue: the German characters in cp437 (ü ä Ä ö Ö Ü ß).
const GERMAN_CP437 = [0x81, 0x84, 0x8e, 0x94, 0x99, 0x9a, 0xe1];
const STRING_BYTE = new Uint8Array(256);
for (let c = 0x20; c <= 0x7e; c++) STRING_BYTE[c] = 1;
for (const c of GERMAN_CP437) STRING_BYTE[c] = 1;

// Python's cp437 codec: 0x00..0x7f as ASCII, the rest its table.
const HIGH = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00a0';
const CP437 = new Uint16Array(256);
for (let i = 0; i < 128; i++) CP437[i] = i;
for (let i = 0; i < 128; i++) CP437[128 + i] = HIGH.charCodeAt(i);
const ENC437 = new Map([...CP437].map((c, i) => [c, i]));

const CHARS = Array.from(CP437, (c) => String.fromCharCode(c));
const BUF = new Uint16Array(8192);
/** cp437 bytes -> str. */
export function decode(data) {
  const len = data.length;
  if (len <= 32) { let s = ''; for (let i = 0; i < len; i++) s += CHARS[data[i]]; return s; }
  let s = '';
  for (let p = 0; p < len; p += 8192) {
    const n = Math.min(8192, len - p);
    for (let i = 0; i < n; i++) BUF[i] = CP437[data[p + i]];
    s += String.fromCharCode.apply(null, BUF.subarray(0, n));
  }
  return s;
}
/** str -> cp437 bytes (str.encode('cp437'); throws on what it cannot hold, as Python does). */
export function encode(s) {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) {
    const b = ENC437.get(s.charCodeAt(i));
    if (b === undefined) throw new Error(`cp437 cannot encode ${JSON.stringify(s[i])}`);
    out[i] = b;
  }
  return out;
}
export const latin1 = (data) => { let s = ''; for (let p = 0; p < data.length; p += 8192) s += String.fromCharCode.apply(null, data.subarray(p, p + 8192)); return s; };

// -- Python's str whitespace (str.isspace: \t..\r, \x1c..\x1f, space, \x85, \xa0, ...)
export const WS = '\\t-\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000';
const WS_RE = new RegExp(`[${WS}]+`, 'g');
const STRIP_RE = new RegExp(`^[${WS}]+|[${WS}]+$`, 'g');
const LSTRIP_RE = new RegExp(`^[${WS}]+`), RSTRIP_RE = new RegExp(`[${WS}]+$`);
const LINES_RE = /\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/;
const esc = (c) => c.replace(/[\\\]^-]/g, '\\$&');
/** str.strip([chars]) */
export const strip = (s, chars) => (chars === undefined ? s.replace(STRIP_RE, '') : s.replace(new RegExp(`^[${esc(chars)}]+|[${esc(chars)}]+$`, 'g'), ''));
export const lstrip = (s, chars) => (chars === undefined ? s.replace(LSTRIP_RE, '') : s.replace(new RegExp(`^[${esc(chars)}]+`), ''));
export const rstrip = (s, chars) => (chars === undefined ? s.replace(RSTRIP_RE, '') : s.replace(new RegExp(`[${esc(chars)}]+$`), ''));
/** str.split() with no separator. */
export const split = (s) => { const t = strip(s); return t ? t.split(WS_RE) : []; };
/** str.splitlines() */
export const splitlines = (s) => { const a = s.split(LINES_RE); if (a.length && a[a.length - 1] === '') a.pop(); return a; };
/** str.isspace() on a whole string (False when empty). */
export const isspace = (s) => s.length > 0 && strip(s) === '';
/** bytes.strip(): ASCII whitespace only. */
export function bstrip(b) {
  const sp = (c) => c === 32 || (c >= 9 && c <= 13);
  let i = 0, j = b.length;
  while (i < j && sp(b[i])) i++;
  while (j > i && sp(b[j - 1])) j--;
  return b.subarray(i, j);
}
/** bytes.split(b'<one byte>') */
export function bsplit(b, sep) {
  const out = [];
  let p = 0;
  for (;;) { const z = b.indexOf(sep, p); if (z < 0) break; out.push(b.subarray(p, z)); p = z + 1; }
  out.push(b.subarray(p));
  return out;
}
const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
export const hex = (b, sep = '') => { let s = ''; for (let i = 0; i < b.length; i++) s += i ? sep + HEX[b[i]] : HEX[b[i]]; return s; };
/** Python's sorted() on strings: code-point order (UTF-16 order for BMP text). */
export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
/** int() of a string Python's int() would accept here (`-?\d+` and surrounding whitespace), else NaN. */
export const pyInt = (s) => (/^[+-]?\d+$/.test(strip(s)) ? parseInt(strip(s), 10) : NaN);

export function deobfuscate(data) {
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) out[i] = data[i] ^ XOR_KEY;
  return out;
}

/** The readable bytes for a resource (`files` a Files), or null if not a text type. */
export function load(files, path, ext) {
  ext = ext.toLowerCase();
  if (XOR_EXTS.has(ext)) return deobfuscate(files.read(path));
  if (PLAIN_EXTS.has(ext)) return files.read(path);
  return null;
}

/** True when the bytes are mostly printable, NUL and whitespace aside. */
export function isText(data, threshold = 0.8) {
  if (!data.length) return false;
  let ok = 0;
  for (const c of data) if ((c >= 0x20 && c <= 0x7e) || c >= 0x80 || c === 0 || c === 9 || c === 10 || c === 13) ok++;
  return ok / data.length >= threshold;
}

/** The printable runs of a record stream such as a .cm table. */
export function strings(data, minlen = 6) {
  const out = [];
  let i = 0;
  const n = data.length;
  while (i < n) {
    if (!STRING_BYTE[data[i]]) { i++; continue; }
    let j = i;
    while (j < n && STRING_BYTE[data[j]]) j++;
    if (j - i >= 6) {
      const s = strip(decode(data.subarray(i, j)));
      if (s.length >= minlen) out.push(s);
    }
    i = j;
  }
  return out;
}

/** A .par/.vb script: NUL ends a section, `^` ends a statement. */
export function scriptText(data) {
  const chunks = [];
  for (const part of bsplit(data, 0)) {
    if (!bstrip(part).length) continue;
    chunks.push(splitlines(decode(part).replace(/\^/g, '\n')).filter((s) => strip(s)).join('\n'));
  }
  return `${chunks.join('\n\n')}\n`;
}

export const MIX_REC = 36;

/** A .mix scene list: [[name, trailing_bytes], ...] -- fixed 36-byte records, a length-prefixed name, the rest
 *  stale buffer content but for the last five bytes (placement, returned raw). */
export function mixEntries(data) {
  const out = [];
  for (let o = 0; o + MIX_REC <= data.length; o += MIX_REC) {
    const rec = data.subarray(o, o + MIX_REC), ln = rec[0];
    if (!ln || 1 + ln > MIX_REC) continue;
    out.push([decode(rec.subarray(1, 1 + ln)), rec.subarray(MIX_REC - 5)]);
  }
  return out;
}

export function mixText(data) {
  const out = [];
  for (const [name, tail] of mixEntries(data)) out.push(`${name.padEnd(24)} place=${hex(tail, ' ')}`);
  return `${out.join('\n')}\n`;
}

export const HEADER_LEN = 15;

/** A .dsc: [[type, name, header_bytes, flag, script], ...]. */
export function dscRecords(data) {
  const out = [];
  let p = 0;
  for (;;) {
    const z = data.indexOf(0, p);
    if (z < 0 || z + 18 > data.length) break;
    const header = data.subarray(z + 1, z + 1 + HEADER_LEN);
    const kind = String.fromCharCode(data[z + HEADER_LEN + 1]);
    const flag = data[z + HEADER_LEN + 2];
    const ns = z + HEADER_LEN + 3;
    const ne = data.indexOf(13, ns);
    if (ne < 0) break;
    const name = decode(data.subarray(ns, ne));
    let se = data.indexOf(0, ne);
    if (se < 0) se = data.length;
    const script = decode(data.subarray(ne + 1, se));
    out.push([kind, name, header, flag, script]);
    p = se;
  }
  return out;
}

/** A .dsc rendered so the scripts read cleanly and the header stays visible. */
export function dscText(data) {
  const lines = [];
  for (const [kind, name, header, flag, script] of dscRecords(data)) {
    lines.push(`[${kind}] ${name}   flag=0x${flag.toString(16).padStart(2, '0')} header=${hex(header, ' ')}`);
    for (const stmt of splitlines(script.replace(/\^/g, '\n'))) if (strip(stmt)) lines.push(`    ${stmt}`);
    lines.push('');
  }
  return lines.join('\n');
}

/** Python's ValueError: what the ports' callers catch where the Python catches it. */
export class ValueError extends Error {}
