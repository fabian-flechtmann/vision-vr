// Ported from tools/vision/savegame.py: savegames and the variable table they are built from.
// `ROCKVAR.NEW` the template (NAME CRLF value CRLF; a `$` name a string, its value's length the width), `SAVE/STAND.<n>`
// the same records with binary values after a 63-byte preamble: a numeric two bytes (u16; a bare CRLF, 2573, never
// written: unset, read 0), a string `width` characters, then CRLF and a blank line.

import { decode, encode as enc437, ValueError, strip, lstrip, rstrip, hex, cmp } from './gametext.js';

export const ENCODING = 'cp437';
const CRLF = [13, 10];
// A numeric slot holding a bare CRLF was never written by the game.
export const UNSET = 13 | (10 << 8);    // 2573
export const HEADER_SIZE = 64;
export const STRING_SUFFIX = '$';
export const PAD = '@';
export const TERMINATOR = 'END.';

const label = (name) => { const b = enc437(name), out = new Uint8Array(b.length + 2); out.set(b); out.set(CRLF, b.length); return out; };
const equal = (data, at, b) => { if (at + b.length > data.length) return false; for (let i = 0; i < b.length; i++) if (data[at + i] !== b[i]) return false; return true; };
/** bytes.find(sub, start, end) */
const find = (data, sub, start, end) => { for (let i = start; i + sub.length <= Math.min(end, data.length); i++) if (equal(data, i, sub)) return i; return -1; };

export class Variable {
  constructor(name, width) { this.name = name; this.width = width; }
  get isString() { return this.name.endsWith(STRING_SUFFIX); }
}

/** `ROCKVAR.NEW` (its bytes) read into an ordered list of Variable. */
export function parseTemplate(data) {
  const lines = decode(data).split('\r\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const name = lstrip(strip(lines[i]), '#');
    if (!name) { i += 1; continue; }
    // `END.` closes the template; it is a terminator, not a variable.
    if (name === TERMINATOR) break;
    const value = i + 1 < lines.length ? lines[i + 1] : '';
    out.push(new Variable(name, value.length));
    i += 2;
  }
  return out;
}
export const loadTemplate = (files, path) => parseTemplate(files.read(path));

/** A parsed `STAND.<n>` or `ROCKVAR.DAT`. */
export class Savegame {
  constructor(template, data) {
    this.template = template;
    this.values = {};
    this.order = [];
    this.separators = {};
    this.unset = new Set();   // numerics whose slot still holds the template's CRLF
    this._parse(data);
  }

  /** Where the records begin: the first variable's name within the first 64 bytes (STAND.<n> has a preamble). */
  _findStart(data) {
    const l = label(this.template[0].name);
    const at = find(data, l, 0, HEADER_SIZE + l.length);
    if (at < 0) throw new ValueError(`no ${this.template[0].name} record near the start of the file`);
    return at;
  }

  _parse(data) {
    let pos = this._findStart(data);
    this.header = data.subarray(0, pos);
    for (const v of this.template) {
      const l = label(v.name);
      if (!equal(data, pos, l)) throw new ValueError(`${v.name}: expected its name at ${pos}`);
      pos += l.length;
      if (v.isString) {
        const raw = data.subarray(pos, pos + v.width);
        pos += v.width;
        // A string is followed by a CRLF of its own and the template's blank line; numerics carry neither.
        let blanks = 0;
        while (equal(data, pos, CRLF)) { pos += 2; blanks += 1; }
        this.separators[v.name] = blanks;
        this.values[v.name] = decode(raw);
      } else {
        if (pos + 2 > data.length) throw new RangeError('unpack_from requires a buffer of at least 2 bytes');
        const raw = data[pos] | (data[pos + 1] << 8);
        if (raw === UNSET) { this.unset.add(v.name); this.values[v.name] = 0; } else this.values[v.name] = raw;
        pos += 2;
      }
      this.order.push(v.name);
    }
    this.tail = data.subarray(pos);
  }

  encode() {
    const parts = [this.header];
    for (const v of this.template) {
      parts.push(label(v.name));
      const value = this.values[v.name];
      if (v.isString) {
        // Trailing whitespace is never meaningful here -- the game pads with `@`.
        const text = rstrip(String(value)).slice(0, v.width).padEnd(v.width, PAD);
        parts.push(enc437(text));
        const n = this.separators[v.name] ?? 2;
        for (let k = 0; k < n; k++) parts.push(new Uint8Array(CRLF));
      } else if (this.unset.has(v.name)) parts.push(new Uint8Array(CRLF));
      else { const w = Number(value) & 0xffff; parts.push(new Uint8Array([w & 0xff, w >> 8])); }
    }
    parts.push(this.tail);
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }

  // -- convenience

  get(name, dflt = 0) { const k = name.toUpperCase(); return k in this.values ? this.values[k] : dflt; }

  set(name, value) {
    const key = name.toUpperCase();
    if (!(key in this.values)) throw new Error(`KeyError: ${name}`);
    this.values[key] = value;
  }

  /** A string variable's value, up to the first pad character. */
  text(name) { return strip(String(this.get(name, '')).split(PAD)[0]); }

  toJson() {
    const values = {};
    for (const k of this.order) values[k] = this.values[k];
    const widths = {};
    for (const v of this.template) widths[v.name] = v.width;
    return { header: hex(this.header), tail: hex(this.tail), values, widths, separators: this.separators, unset: [...this.unset].sort(cmp) };
  }
}

export const load = (files, templatePath, savePath) => new Savegame(loadTemplate(files, templatePath), files.read(savePath));

/** Savegame.from_json: a Savegame back from its toJson. */
Savegame.fromJson = function fromJson(template, obj) {
  const self = Object.create(Savegame.prototype);
  const unhex = (h) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
  self.template = template;
  self.header = unhex(obj.header);
  self.tail = unhex(obj.tail ?? '');
  self.values = { ...obj.values };
  self.order = template.map((v) => v.name);
  self.separators = Object.fromEntries(Object.entries(obj.separators ?? {}).map(([k, v]) => [k, parseInt(v, 10)]));
  self.unset = new Set(obj.unset ?? []);
  return self;
};

/** [whether the save re-encodes to its bytes, the Savegame]. */
export function roundTrip(files, templatePath, savePath) {
  const raw = files.read(savePath), game = new Savegame(loadTemplate(files, templatePath), raw);
  const e = game.encode();
  return [e.length === raw.length && e.every((b, i) => b === raw[i]), game];
}
