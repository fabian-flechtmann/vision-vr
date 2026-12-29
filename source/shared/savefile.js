// The original's savegame, `SAVE/STAND.n` (tools/vision/savegame.py), read the same way by both pages (web/app.js
// import, vr/gamestate.js loadFile).
import { text } from './cp437.js';

/** A savegame's values: after a preamble, each variable of `template` (saves.json's) in order -- its name and CRLF,
 *  then a numeric as a little-endian u16 (a bare CRLF, 2573, never written: 0) or a string as its width in cp437 and
 *  the CRLFs after it. Null if the bytes are not one. */
export function parseSave(bytes, template) {
  if (!template?.length) return null;
  const ascii = (k, n) => String.fromCharCode(...bytes.subarray(k, k + n));
  const first = `${template[0].name}\r\n`;
  let pos = -1;
  for (let k = 0; k <= Math.min(128, bytes.length - first.length); k += 1) {
    if (ascii(k, first.length) === first) { pos = k; break; }
  }
  if (pos < 0) return null;
  const values = {};
  for (const v of template) {
    const label = `${v.name}\r\n`;
    if (ascii(pos, label.length) !== label) throw new Error(`expected ${v.name} at byte ${pos}`);
    pos += label.length;
    if (v.string) {
      values[v.name] = text(bytes.subarray(pos, pos + v.width));
      pos += v.width;
      while (bytes[pos] === 13 && bytes[pos + 1] === 10) pos += 2;
    } else {
      const raw = bytes[pos] | (bytes[pos + 1] << 8);
      values[v.name] = raw === 2573 ? 0 : raw;
      pos += 2;
    }
  }
  return values;
}
