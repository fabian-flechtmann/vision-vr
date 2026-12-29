// Ported from tools/vision/scene.py: who is drawn in a scene, and when -- `grafix/<scene>.vb` against `<scene>.mix`.
//   0a 00            header
//   #N               the hotspot of the first cel
//   <condition>      one line per cel, in `.mix` order (empty: always)
// Cel i owns hotspot N + i and is drawn -- its hotspot live -- only while its line holds.

import * as gametext from './gametext.js';
import { path as osPath } from '../files.js';

export const XOR_KEY = 0x56;

/** [firstHotspot, [conditionSource, ...]] or null. */
export function readVb(data) {
  const text = gametext.decode(gametext.deobfuscate(data).subarray(2));
  const lines = text.split('\r\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  if (!lines.length || !lines[0].startsWith('#')) return null;
  const first = gametext.pyInt(lines[0].slice(1));
  if (Number.isNaN(first)) return null;
  return [first, lines.slice(1).map((l) => gametext.strip(l))];
}

/** The cels a `.mix` places, in order -- every entry that is not a file. */
export function cels(mixData) {
  return gametext.mixEntries(mixData).map(([name]) => name).filter((name) => !name.includes('\\') && !name.includes('.'));
}

/** `[{hotspot, cel, condition}]` for the conditionally drawn cels (`files` a Files, `scene` the stem). */
export function presence(files, grafixDir, scene) {
  const read = (ext) => { const p = osPath.join(grafixDir, `${scene}.${ext}`); return files.isFile(p) ? files.read(p) : null; };
  const vb = read('vb'), mix = read('mix');
  if (vb === null || mix === null) return [];
  const got = readVb(vb);
  if (!got) return [];
  const [first, conditions] = got;
  const placed = cels(mix);
  if (placed.length !== conditions.length) return [];
  return placed.map((cel, i) => ({ hotspot: first + i, cel, condition: conditions[i] })).filter((c) => c.condition);
}
