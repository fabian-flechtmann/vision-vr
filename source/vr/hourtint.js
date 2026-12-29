// The original's tint by the hour (ROCK.EXE 0EC8:70C4): the palette's entries 0..247 -- its loader's text ramps,
// 248..255, not -- each channel times a percentage (008D:0FC5: in its 6-bit steps, rounded down, at most 63), by the
// game's hour (DS:27AF, the clock's copy 0A11:0260). Put on the Erlebniswelt (`pal`), the lift's window onto it, the
// `.pic` pictures and the clouds (`wolk`) as they are loaded:
//
//   hour   0..5     6        7          8..20          21         22..23
//          night    dawn     sunrise    day            sunset     night
//          25/20/60 50/35/70 120/55/50  100/100/100    120/55/50  30/25/70
//
// The original jumps at the full hour. Here each jump is blended over the hour round it, from 30 minutes before it to
// 30 after (the user's): the original's value held between, dawn and the two sunsets (an hour each) only at their
// middle. No three.js: tools use it too.

import { sixToEight } from '../shared/vga.js';

const NIGHT0 = [25, 20, 60], DAWN = [50, 35, 70], SUN = [120, 55, 50], DAY = [100, 100, 100], NIGHT22 = [30, 25, 70];
const half = (a, b) => a.map((v, i) => (v + b[i]) / 2);
/** [time in hours (0..24), [red, green, blue] in percent], blended between: each jump at the full hour h from h - 0.5
 *  to h + 0.5 -- 0:00 (22..23's night to 0..5's), 6:00, 7:00, 8:00, 21:00, 22:00. */
const KEYS = [
  [0, half(NIGHT22, NIGHT0)],   // (midnight: half way)
  [0.5, NIGHT0],
  [5.5, NIGHT0],                // (night: 0..5)
  [6.5, DAWN],                  // (dawn: 6)
  [7.5, SUN],                   // (sunrise: 7)
  [8.5, DAY],
  [20.5, DAY],                  // (day: 8..20)
  [21.5, SUN],                  // (sunset: 21)
  [22.5, NIGHT22],
  [23.5, NIGHT22],              // (night: 22..23)
  [24, half(NIGHT22, NIGHT0)],
];

/** The tint for the game's time -- `hour` (0..23) and `minute` -- as [red, green, blue] percentages. */
export function hourTint(hour, minute = 0) {
  const t = ((((Number(hour) || 0) + (Number(minute) || 0) / 60) % 24) + 24) % 24;
  for (let k = 1; k < KEYS.length; k++) {
    const [t1, b] = KEYS[k];
    if (t > t1) continue;
    const [t0, a] = KEYS[k - 1], u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
    return a.map((v, i) => v + (b[i] - v) * u);
  }
  return KEYS[0][1].slice();
}

/** The original's step: an 8-bit channel `v` (its 6-bit value shown) times `pct` percent -- 6-bit, rounded down, at
 *  most 63 -- back to 8 bits as the pages show 6-bit colours. */
export function tintChannel(v, pct) {
  const v6 = (Number(v) || 0) >> 2;                       // (the exports' 8 bits, shared/vga.js sixToEight: its top 6 the 6-bit value)
  const t6 = Math.min(63, Math.floor((v6 * pct) / 100));
  return sixToEight(t6);
}

/** RGBA pixels (a canvas's ImageData data) tinted in place by `tint` ([r, g, b] percent); fully transparent ones left. */
export function tintPixels(data, tint) {
  const [r, g, b] = tint;
  if (r === 100 && g === 100 && b === 100) return data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    data[i] = tintChannel(data[i], r); data[i + 1] = tintChannel(data[i + 1], g); data[i + 2] = tintChannel(data[i + 2], b);
  }
  return data;
}
