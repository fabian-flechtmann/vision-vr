// The original's rules for the corridors' walkers (ROCK.EXE 05FD:124E; docs/format.md "Walkers"; ported as the
// workbench has them, web/app.js walkerTick, walkerStep): who sets off, the way it walks, what it says. vr/walkers.js
// draws them, in VR's way (in hops, never in your cell).

import { evaluateCondition } from './engine.js';

/** What one says walking into you, with no bump script of its own (05FD:163D, Random(6)) -- hungry under 100 kcal,
 *  tired with `muede` under 3 instead (web/app.js walkerMeet). */
export const WALK_HELLO = ['Hi.', 'Hallo.', 'Guten Tag.', 'Moin.', "Wie geht's?", 'Grütz!'];
export const WALK_HUNGRY = ['Du siehst heute aber verdammt hungrig aus.', 'Etwas zu essen könnte Dir nicht schaden!'];
export const WALK_TIRED = ['Du siehst heute aber sehr müde aus.', 'Bei Gelegenheit solltest Du Dich mal schlafen legen!'];

/** A walker's way, from the floor's map (vr/corridor.js floorCells: 80 x 50, the second layer from 2000): its path's
 *  ends the second layer's row 0, four bytes a path (x1, y1, x2, y2) -- from the first, or the second (`fromFar`) --
 *  then a step a cell (05FD:3BD1) to a neighbour of value 0 whose second-layer bits hold its path's bit, trying -x, +x,
 *  -y, +y and never straight back (a run of 7s, the core's walls, skipped round the ring); where there is none, gone.
 *  The cells as VR's keys (`gx - 1/gy`), in order; [] where it goes nowhere. */
export function walkerPath(cells, rec, fromFar = false) {
  const mask = 1 << (rec.path - 1), p = 2000 + (rec.path - 1) * 4;
  let [x, y] = fromFar ? [cells[p + 2], cells[p + 3]] : [cells[p], cells[p + 1]];
  if (!x) return [];
  const out = [`${x - 1}/${y}`];
  let dir = '-';
  for (let n = 0; n < 400; n++) {
    const next = walkerNext(cells, x, y, dir, mask);
    if (!next) break;
    [x, y, dir] = next;
    out.push(`${x - 1}/${y}`);
  }
  return out;
}

/** A walker's next cell from (x, y), having come `dir` ('-' none yet, L R O U), its path's bit `mask` (05FD:3BD1): a
 *  neighbour of value 0 whose second-layer bits hold it, trying -x, +x, -y, +y and never straight back -- a run of 7s
 *  (the core's walls) skipped, round the ring. [x, y, dir], or null: nowhere to go, gone. The workbench's walkers step
 *  by it (web/app.js walkerStep), VR's walk the path made of it (walkerPath). */
export function walkerNext(cells, x, y, dir, mask) {
  const at = (cx, cy) => cells[cy * 80 + cx - 1];
  const ok = (cx, cy) => at(cx, cy) === 0 && (cells[2000 + cy * 80 + cx - 1] & mask);
  const along = (dx) => { let q = x; for (let k = 0; k < 80; k++) { q = dx < 0 ? (q === 1 ? 80 : q - 1) : (q === 80 ? 1 : q + 1); if (at(q, y) !== 7) break; } return q; };
  const across = (dy) => { let r = y; for (let k = 0; k < 23; k++) { r = dy < 0 ? (r === 0 ? 22 : r - 1) : (r === 22 ? 0 : r + 1); if (at(x, r) !== 7) break; } return r; };
  const l = along(-1), r = along(1), o = across(-1), u = across(1);
  if (dir !== 'R' && ok(l, y)) return [l, y, 'L'];
  if (dir !== 'L' && ok(r, y)) return [r, y, 'R'];
  if (dir !== 'U' && ok(x, o)) return [x, o, 'O'];
  if (dir !== 'O' && ok(x, u)) return [x, u, 'U'];
  return null;
}

/** Who of a floor's walkers sets off (05FD:124E): with nobody walking, each try the next on the list -- its condition,
 *  if it has one, must say `go`; without one it may not have been met since you came into the corridor, and since the
 *  last one set off more minutes must have passed than the delay (1, 32 before 7 o'clock, doubled by every meeting)
 *  less 2. Made anew whenever you come into the corridor (05FD:0458). */
export class WalkerSchedule {
  /** `st` the game's hour as it stands (0 midnight; none set at all -- no game -- taken as noon): before 7 the long
   *  delay (05FD:0466). Both pages' -- VR took none as 0, the workbench as 12. */
  constructor(list, st, held = null) {
    const hour = st === undefined || st === null || st === '' ? 12 : Number(st) || 0;
    this.held = held;   // (`held(rec)`: someone the story holds elsewhere -- not setting off: shared/whereabouts.js walkerHeld)
    this.list = list; this.idx = -1; this.met = new Set(); this.last = 0; this.delay = hour < 7 ? 32 : 1;
  }
  /** The index of the one to try now -- `minutes` since you came in, `go(rec)` its condition said go -- or null. Its
   *  minute taken as the last start whether or not it then sets off: before the look at its ends (05FD:12FD, the
   *  refusal with one in view after it at 13BD) -- set only on a start, the next could go sooner than the original's. */
  next(minutes, go) {
    if (!this.list.length) return null;
    this.idx = (this.idx + 1) % this.list.length;
    const rec = this.list[this.idx];
    if (this.held?.(rec)) return null;
    const may = rec.cond ? go(rec) : !this.met.has(this.idx) && this.last + this.delay - 2 < minutes;
    if (!may) return null;
    this.last = minutes;
    return this.idx;
  }
  /** Met at `minutes` -- clicked, or walking into you (05FD:0E19, 16B1): not again this visit, its minute the last
   *  start, the next one waiting twice as long. */
  meet(i, minutes) { this.met.add(i); this.last = minutes; this.delay *= 2; }
}

/** Whether a walker's condition (`if stufe>0^go^en`) says `go`, by the game's values (`get`): its `if`s followed, run
 *  nowhere -- what else it does (the data's `ad tom 0`s) nothing. Asked every try (the workbench: 70 a second), so no
 *  engine run, no trace -- both pages' (vr/main.js, web/app.js walkerTick). */
export function walkerGo(nodes, get) {
  return (nodes ?? []).some((n) => n.op === 'go'
    || (n.op === 'if' && walkerGo(evaluateCondition(n.condition, { handler: 'init', keys: new Set(), get }) ? n.then : n.else, get)));
}
