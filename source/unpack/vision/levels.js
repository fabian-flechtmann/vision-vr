// Ported from tools/vision/levels.py: `DATA/LEVELS.DAT`, the corridor layout, one grid per floor.
//   0..99   50 u16 offsets, relative to byte 100;  100..  49 floors
// Each floor: run-length pairs (count, value) till a count of 0, expanding to 4000 cells (80 x 50; rows 1..22 the
// rings, 25..49 the second layer, corridor.js), then the walker table and the scripts. col = gangx - 1, row = gangy.
// Cells: 0x00 corridor, 0x80 open, 0x07 padding, 1..4 walls, 0x10..0x14 stairs, 0x20 door.

import { decode, ValueError } from './gametext.js';

export const OFFSET_SIZE = 2;
export const CELLS = 4000;
export const WIDTH = 80;
export const HEIGHT = CELLS / WIDTH;          // 50
// Rows carrying content (range(1, 23)); the rest is fill on every floor.
export const USED_ROWS = { start: 1, stop: 23 };
export const SECTORS = 4;
export const SECTOR_WIDTH = WIDTH / SECTORS;  // 20

export const OPEN = 0x80;
export const DOOR_SURFACE = 0x00;
export const CORRIDOR = DOOR_SURFACE;
export const SOLID = 0x07;
export const STAIRS = { start: 0x10, stop: 0x15 };
export const DOOR = 0x20;

export const RECORD_SIZE = 16;
export const ENCODING = 'cp437';

/** Plan colours, as `infoterm.par` assigns them from `gangx`. */
export function sectorColour(gangx) {
  if (gangx < 11 || gangx > 70) return 'red';
  if (gangx <= 30) return 'green';
  if (gangx <= 50) return 'blue';
  return 'yellow';
}

export class Floor {
  constructor(etage, payload) {
    this.etage = etage;
    this.scripts = [];
    this.runs = [];
    this.walkers = [];
    this._parse(payload);
    this._parseWalkers(payload);
  }

  _parse(data) {
    const cells = new Uint8Array(CELLS);
    let n = 0, pos = 0;
    while (pos + 1 < data.length) {
      const count = data[pos];
      if (count === 0) break;
      const value = data[pos + 1];
      this.runs.push([count, value]);
      if (n < CELLS) cells.fill(value, n, Math.min(CELLS, n + count));
      n += count;
      pos += 2;
    }
    if (n < CELLS) throw new ValueError(`etage ${this.etage}: ${n} cells, expected at least ${CELLS}`);
    // The final run can overshoot the array; the encoder simply clips.
    this.cells = cells;
    this._parseTail(data.subarray(pos));
  }

  /** The script block, scanned for its strings: `u8 length` then that many printable characters. */
  _parseTail(tail) {
    let pos = 0;
    while (pos < tail.length) {
      const n = tail[pos];
      const body = tail.subarray(pos + 1, pos + 1 + n);
      if (n >= 4 && n <= 120 && body.length === n && body.every((c) => c >= 32 && c < 127)) {
        this.scripts.push(decode(body));
        pos += 1 + n;
      } else pos += 1;
    }
  }

  /** The people walking the floor, as ROCK.EXE reads them (unit 05FD, 3A38 loads the floor, 11C3/124E walk them):
   *  after two layers of 2000 cells, byte 0 the number of walkers, walker i the 16 bytes at 16 * i --
   *  1..8 four u16 offsets of Pascal strings (unused, bump, click, cond), 9 path, 10 speed, 11 swap, 13 person. */
  _parseWalkers(payload) {
    let cx = 0;
    for (let k = 0; k < 2; k++) {
      let n = 0;
      while (n < 2000 && cx + 1 < payload.length) { n += payload[cx]; cx += 2; }
    }
    const block = payload.subarray(cx);
    if (!block.length) return;
    const text = (off) => {
      if (off >= block.length) return null;
      return decode(block.subarray(off + 1, off + 1 + block[off])) || null;
    };
    for (let i = 0; i < block[0]; i++) {
      const r = block.subarray(16 * i, 16 * i + 16);
      if (r.length < 16) break;
      const offs = [0, 1, 2, 3].map((k) => r[1 + 2 * k] | (r[2 + 2 * k] << 8));
      this.walkers.push({ path: r[9], speed: r[10], swap: r[11], person: r[13], bump: text(offs[1]), click: text(offs[2]), cond: text(offs[3]) });
    }
  }

  at(gangx, gangy) {
    if (!(gangx >= 1 && gangx <= WIDTH && gangy >= 0 && gangy < HEIGHT)) return null;
    return this.cells[gangy * WIDTH + (gangx - 1)];
  }

  walkable(gangx, gangy) {
    const value = this.at(gangx, gangy);
    return value === CORRIDOR || value === DOOR || (value !== null && value >= STAIRS.start && value < STAIRS.stop);
  }

  toJson() {
    // Kept run-length encoded: expanded, 49 floors would be 196000 numbers of JSON.
    return { etage: this.etage, runs: this.runs.map(([c, v]) => [c, v]), scripts: this.scripts };
  }
}

export function parse(data) {
  const offsets = [];
  let pos = 0;
  while (pos + OFFSET_SIZE <= data.length) {
    const value = data[pos] | (data[pos + 1] << 8);
    if (offsets.length && value <= offsets[offsets.length - 1]) break;
    offsets.push(value);
    pos += OFFSET_SIZE;
  }
  const base = pos;
  if (base + offsets[offsets.length - 1] > data.length) throw new ValueError('offset table runs past the end of the file');
  const floors = [];
  for (let i = 0; i < offsets.length - 1; i++) floors.push(new Floor(i, data.subarray(base + offsets[i], base + offsets[i + 1])));
  return floors;
}

export const load = (files, path) => parse(files.read(path));
