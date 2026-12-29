// Ported from tools/vision/corridor.py: what stands in the corridors -- the records of `grafix/corri01.dsc`
// (`00 <b> <n> _NAME \r <script> 00`, the script with `^` for line breaks) and which cell of `LEVELS.DAT` holds
// which: the second layer, rows 25..49 over rows 0..24, the record number + 1 (0 nothing; above 48 not decoded).

import { decode, latin1 } from './gametext.js';

// 00 <b> <n> _NAME \r <script> 00 (on the bytes read as latin-1: an index a byte offset)
const RECORD = /\x00([\x00-\xff])([\x00-\x20])(_?[A-Z][A-Z0-9]+)\r([^\x00]*)\x00/g;

export const OFFSET = 1;     // layer value = record number + OFFSET
export const ROOM_FILE = 1;  // layer value: record 0, the plain door to the room named by the coordinates
export const LAYER = 25;     // the second layer starts at row 25

/** `[{index, name, script, pointer, x, y}]` in file order. The two bytes before each place the object's
 *  straight-ahead cel; `pointer` the letter the object shows (ROCK.EXE 05FD:28CA): V forward, N plain, F question. */
export function records(data) {
  const s = latin1(data), out = [];
  RECORD.lastIndex = 0;
  for (let m, i = 0; (m = RECORD.exec(s)); i++) {
    const end = m.index + m[0].length - 1;
    out.push({ index: i, name: m[3], script: decode(data.subarray(end - m[4].length, end)), pointer: m[1],
      x: m.index >= 2 ? data[m.index - 2] : 0, y: m.index >= 1 ? data[m.index - 1] : 0 });
  }
  return out;
}

const LOADS = /(?<![\p{L}\p{N}_])(?:load|lo) welt[ ,]+([\p{L}\p{N}_]+)/iu;

/** The scene a record's script loads (`load welt code2`), or null. */
export function loads(script) {
  const m = LOADS.exec(script);
  return m ? m[1].toLowerCase() : null;
}

/** The record number in the second layer under (gangx, gangy), or null. */
export function recordAt(cells, width, gangx, gangy) {
  const value = cells[(gangy + LAYER) * width + (gangx - 1)];
  return value >= OFFSET ? value - OFFSET : null;
}
