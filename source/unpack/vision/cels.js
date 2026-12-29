// `.gra` cel banks -- named sprite/animation cels in one resource (cursors, character cels, fonts, object sets).
// Ported from tools/vision/cels.py. A u16 data start, then the directory till it: a printable name, a kind byte
// (the first non-printable: 0x05 sparse, 0x08 flat), u16 off, u16 seg -- the cel at data_start + seg * 16 + off.
// The BERUFE bank (1992) is another, LZ-compressed container: not decoded here.

import { crop, decodeFlat, decodeSparse, decodeSparseBlit } from './bitmap.js';

const u16 = (d, p) => d[p] | (d[p + 1] << 8);
const printable = (c) => (c >= 0x20 && c <= 0x7e) || c >= 0x80;

/** [dataStart, [[name, kind, fileOffset], ...]]. */
export function readDirectory(data) {
  const dataStart = u16(data, 0), entries = [];
  let p = 2;
  while (p < dataStart - 1) {
    const s = p;
    while (p < dataStart && printable(data[p])) p++;
    if (p + 5 > dataStart) break;
    let name = '';
    for (let i = s; i < p; i++) name += String.fromCharCode(data[i]);
    const kind = data[p++], off = u16(data, p), seg = u16(data, p + 2);
    p += 4;
    entries.push([name, kind, dataStart + seg * 16 + off]);
  }
  return [dataStart, entries];
}

export const SPARSE_KIND = 0x05;
export const FLAT_KIND = 0x08;

/** Each cel: [name, kind, w, h, payload, origin]; kind 'sparse' (payload [cells, x0, y0]) or 'flat' (the pixels). */
export function* cels(data) {
  const [, entries] = readDirectory(data);
  for (const [name, kind, off] of entries) {
    if (off >= data.length) continue;
    if (kind === FLAT_KIND) {
      const w = u16(data, off), h = u16(data, off + 2);
      if (!(w > 0 && w <= 1024 && h > 0 && h <= 1024)) continue;
      const [px] = decodeFlat(data, off + 4, w, h);
      if (px) yield [name, 'flat', w, h, px, [0, 0]];
      continue;
    }
    const got = decodeSparseBlit(data, off, data.length) || decodeSparse(data, off, data.length);
    if (!got) continue;
    const [cells0, , origin] = got;
    const [w, h, cells, x0, y0] = crop(cells0);
    yield [name, 'sparse', w, h, [cells, x0, y0], origin];
  }
}

/** True when the resource looks like a ROCKDATA-style .gra bank (the 1992 BERUFE banks start otherwise). */
export function isCelBank(data) {
  if (data.length < 8) return false;
  const dataStart = u16(data, 0);
  if (!(dataStart >= 8 && dataStart < data.length)) return false;
  const [, entries] = readDirectory(data);
  return entries.length > 0 && entries.every(([n, , off]) => off < data.length && n && [...n].every((c) => printable(c.charCodeAt(0))));
}
