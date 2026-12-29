// The game's clock and body as ROCK.EXE keeps them (docs/time-and-body.md): AddTime (0A11:0412), the only code that
// moves the clock -- and with it tiredness and the rent -- and Hunger (026E:05ED), the only one that takes calories.
// `st` a state with get/set (vr/gamestate.js, or a room script's copy: its `time`). What they bring on -- the
// warnings (`WELT KRANK1` / `KRANK2`) and the hospital (`WELT KRANK`) -- queued in `bodyEvents` for the page to play
// (vr/main.js tickBody).

/** What the clock and hunger brought on, in turn: 'krank1', 'krank2' (the warnings), 'krank' (the hospital). */
export const bodyEvents = [];
let half = 0;                            // (Hunger's odd half, DS:1874)
const num = (st, n) => Number(st.get(n)) || 0;

/** AddTime(d, h, m, s): the seconds, minutes, hours and days added, each carrying into the next; each hour the minutes
 *  carry into `MUEDE` - 1 if above 0 (04AE), and the hours added - h straight (04BD), never below 0; each day passed
 *  `MONEY` - `MIETE` x the days, only if you have more (04F0..0535); `MUEDE` brought to 2 or 1 the warnings, `MUEDE`
 *  or `KALORIE` at 0 the hospital (05A6..0631). Never the calories. */
export function addTime(st, d = 0, h = 0, m = 0, s = 0) {
  let sek = num(st, 'sekunde') + s, min = num(st, 'minute') + m, hr = num(st, 'st') + h, day = num(st, 'tag') + d;
  min += Math.floor(sek / 60); sek %= 60;
  const carried = Math.floor(min / 60); min %= 60; hr += carried;
  day += Math.floor(hr / 24); hr %= 24;
  const days = day - num(st, 'tag');
  st.set('sekunde', sek); st.set('minute', min); st.set('st', hr); st.set('tag', day);
  const was = num(st, 'muede');
  let muede = was;
  for (let k = 0; k < carried; k++) if (muede > 0) muede -= 1;
  muede = Math.max(0, muede - h);
  if (muede !== was) st.set('muede', muede);
  if (days > 0) { const cost = num(st, 'miete') * days, money = num(st, 'money'); if (money > cost) st.set('money', money - cost); }
  if (muede !== was && (muede === 2 || muede === 1)) bodyEvents.push(muede === 2 ? 'krank1' : 'krank2');
  if (muede === 0 || num(st, 'kalorie') === 0) bodyEvents.push('krank');
}

/** Hunger(n): `KALORIE` - n / 2, the odd half kept for the next (Hunger(1) a calorie every second call); never below
 *  0; brought to exactly 200 or 100 the warnings; at 0 the hospital (AddTime's check, here at once). */
export function hunger(st, n = 1) {
  half += n;
  const take = Math.floor(half / 2); half %= 2;
  if (!take) return;
  const was = num(st, 'kalorie'), k = Math.max(0, was - take);
  if (k === was) return;
  st.set('kalorie', k);
  if (k === 200 || k === 100) bodyEvents.push(k === 200 ? 'krank1' : 'krank2');
  if (k === 0) bodyEvents.push('krank');
}
