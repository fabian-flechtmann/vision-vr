// Ported from tools/vision/directory.py: the Info-Lift directory, `data/yellow.dat` -- who and what is on each
// floor, and when. A run of records ended by 0xFF, not obfuscated:
//   u8 etage, u8 x, u8 y, u8 unknown, u16 code, u8 length, body: NUL-separated fields
//   (name, listed, room id, condition, lift, phone)
// A `$` name is the player's flat at a stufe, a `#` one the "dial a number" line.

import { decode, ValueError, strip, bsplit, cmp } from './gametext.js';

export const ENCODING = 'cp437';
export const HEADER_SIZE = 6 + 1;
export const TERMINATOR = 0xff;

const ROOM_ID = /^\d{8}\n?$/;
export const HOME_MARKER = '$';
export const MENU_PREFIX = '#';

export class Entry {
  constructor(etage, x, y, unknown, code, fields) {
    this.etage = etage;
    this.x = x;
    this.y = y;
    this.unknown = unknown;
    this.code = code;
    this.fields = fields;
  }

  get name() { return this.fields.length ? this.fields[0] : ''; }

  get room() {
    for (const field of this.fields.slice(1)) if (ROOM_ID.test(field)) return field;
    return null;
  }

  /** The availability test, without the trailing `^who` clause. */
  get condition() {
    const raw = this._rawCondition();
    return raw ? strip(raw.split('^')[0]) : null;
  }

  /** Who is shown when the condition holds, when it names someone. */
  get occupant() {
    const raw = this._rawCondition();
    if (raw && raw.includes('^')) return strip(raw.slice(raw.indexOf('^') + 1)) || null;
    return null;
  }

  _rawCondition() {
    for (const field of this.fields.slice(1)) {
      if (field === '0' || ROOM_ID.test(field)) continue;
      return field;
    }
    return null;
  }

  get isHome() { return this.name === HOME_MARKER; }
  get isMenu() { return this.name.startsWith(MENU_PREFIX); }

  get coordinates() {
    const room = this.room;
    if (!room) return null;
    return { etage: parseInt(room.slice(0, 2), 10), gangx: parseInt(room.slice(2, 4), 10), gangy: parseInt(room.slice(4, 6), 10), gangd: parseInt(room.slice(6, 8), 10) };
  }

  toJson() {
    const out = { etage: this.etage, name: this.name, plan: { x: this.x, y: this.y } };
    if (this.room) { out.room = this.room; out.coordinates = this.coordinates; }
    if (this.condition) out.condition = this.condition;
    if (this.occupant) out.occupant = this.occupant;
    if (this.code) out.code = this.code;
    if (this.isHome) out.home_for = this._rawCondition();
    if (this.unknown) out.unknown = this.unknown;
    return out;
  }
}

/** The records walked; throws if the framing does not come out even. */
export function parse(data) {
  const entries = [];
  let pos = 0;
  while (pos < data.length && data[pos] !== TERMINATOR) {
    if (pos + HEADER_SIZE > data.length) throw new ValueError(`header runs past the end at ${pos}`);
    const [etage, x, y, unknown] = data.subarray(pos, pos + 4), code = data[pos + 4] | (data[pos + 5] << 8), length = data[pos + 6];
    const body = data.subarray(pos + HEADER_SIZE, pos + HEADER_SIZE + length);
    if (body.length !== length) throw new ValueError(`body runs past the end at ${pos}`);
    const fields = bsplit(body, 0).map(decode);
    const entry = new Entry(etage, x, y, unknown, code, fields.filter((f) => f));
    // The second field: whether the info terminal lists it (ROCK.EXE 0EC8:1CF8) -- `0` on the eleven `z`
    // placeholders, `stufe=N` on the player's flats and McClone's secret number.
    entry.listed = fields.length > 1 && fields[1] ? fields[1] : null;
    // And for the lift's lists (0EC8:1C80): field 3 its directory, field 4 the Telefonbuch -- empty shown, `0` not.
    entry.raw = fields;
    entries.push(entry);
    pos += HEADER_SIZE + length;
  }
  const trailing = data.length - pos;
  if (trailing > 1) throw new ValueError(`${trailing} bytes left over after the last record`);
  return entries;
}

export const load = (files, path) => parse(files.read(path));

/** Map etage -> entries sorted by name (the menu line left out). */
export function byFloor(entries) {
  const out = new Map();
  for (const entry of entries) {
    if (entry.isMenu) continue;
    if (!out.has(entry.etage)) out.set(entry.etage, []);
    out.get(entry.etage).push(entry);
  }
  for (const floor of out.values()) floor.sort((a, b) => cmp(a.name, b.name));
  return out;
}

/** `{condition: etage}` for the flat the player gets at each stage. */
export function homes(entries) {
  const out = {};
  for (const e of entries) if (e.isHome) out[e._rawCondition()] = e.etage;
  return out;
}

/** `yellow.dat` under an extracted assets tree, or null. */
export function find(files, assets) {
  const p = `${assets ? `${assets}/` : ''}raw/ROCKDATA/data/yellow.dat`;
  return files.isFile(p) ? p : null;
}
