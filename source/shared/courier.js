// Rita's courier job as one module (the user's, 2026-12-18): its own variables, what they mean, and everything read
// from them -- Rita's times in her lines, how many deliveries are done, the step of the one under way. The story's
// scripts, Max's hints, the planner and the achievements ask this module (or its `kurier`), not the story's `puzzle`,
// which the original borrowed for it (shared/ownvars.js renames it in the scripts; old saves are migrated there).
//
// Its variables (ours, besides the original's table -- saved by name in our saves):
//   KURIER    the job's counter: 0 none, 1 Rita's first offered (her call in the lift, Stufe 4), then three steps a
//             delivery -- taken, picked up, delivered (back to Rita) -- for each of the four: 2..4, 5..7, 8..10,
//             11..13 (the fourth ours); 14 the round over. Her desks count it on; the pickups and drop-offs too.
//   KURZEIT   when the job under way was taken, in game seconds (day, hour, minute, second -- tools/exportgame.py
//             TAKEN_AT); -1 a job owed (back too late, or a break taken: offered again, not paid again -- RITA_LATE).
//   KURDAUER  how long the delivery just back took, in game seconds (her desks, SINCE_TAKEN: was the scratch `tom5`).
// And three read from them in her lines (`@name`, shared/varref.js through shared/maxhints.js gameVariable):
//   @ritaziel$  the time for the job she gives now -- 2:30, 2:30, 2:00, 2:10; none after the fourth
//   @ritasoll$  the time the delivery just back had
//   @ritazeit$  the time it took (game time, h:mm; a day or more: "1 Tag und 2:15", "3 Tage und 0:40" -- the user's)
// Her pay: 250 Rocks within the time, else 80 (tools/exportgame.py CHANGED_CONDITIONS on her desks).

/** Its variables: [name, a new game's value]. */
export const COURIER_VARS = [['KURIER', 0], ['KURZEIT', 0], ['KURDAUER', 0]];

/** The deliveries' times, s: tools/exportgame.py's 9000 for the first two, 7200 for the third, the fourth (ours) 7800. */
export const LIMITS = [9000, 9000, 7200, 7800];

/** The counter's values: the first offered, each delivery back (Rita pays), the round over. */
export const OFFERED = 1, BACK = [4, 7, 10, 13], OVER = 14;

/** Where each step leads, by the counter -- Max's hints at Stufe 4 while the story waits on the courier (`robot` 3: up
 *  to Knister's drop-off, which moves the story on). */
export const STEPS = {
  1: 'Rita hat einen Kurierjob für Dich, Ebene 19.',   // (at work, the Kurierdienst 19091201 -- there 6..17 and at each courier step; her flat on 16 only before 7)
  2: 'Hol die Lieferung bei Sehnit Illustroglu ab, Ebene 15.',
  3: 'Bring sie zu Scotty Green, Ebene 14.',
  4: 'Zurück zu Rita, Ebene 19, sie hat den nächsten Auftrag.',
  5: 'Abholen im Appartment III, Ebene 16.',
  6: 'Bring es zu Klaus Knister in die Schaltzentrale, Ebene 7.',
};

const num = (get, k) => Number(get(k)) || 0;

/** The counter (`get` reads the game's variables, any case). */
export const counter = (get) => num(get, 'kurier');
/** Deliveries done, 0..4: each one counts once you have handed it over (its drop-off), before Rita pays. */
export const deliveriesDone = (get) => { const k = counter(get); return k >= OVER ? 4 : k < 4 ? 0 : Math.floor((k - 1) / 3); };
/** The job under way: { job 1..4, stage 'offered' | 'pickup' | 'deliver' | 'back' }, or null (none taken or offered,
 *  or the round over). */
export function current(get) {
  const k = counter(get);
  if (k < 1 || k >= OVER) return null;
  if (k === OFFERED) return { job: 1, stage: 'offered' };
  const job = Math.floor((k - 2) / 3) + 1, stage = ['pickup', 'deliver', 'back'][(k - 2) % 3];
  return { job, stage };
}
/** Whether the courier round is over (all four delivered and paid). */
export const roundOver = (get) => counter(get) >= OVER;

/** Game seconds as h:mm. */
const hm = (s) => { const t = Math.max(0, Math.round(Number(s) || 0)), m = Math.floor(t / 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
/** ... and from a day on, the days first: "1 Tag und 2:15". */
const dhm = (s) => { const t = Math.max(0, Math.round(Number(s) || 0)), d = Math.floor(t / 86400); return d ? `${d} ${d === 1 ? 'Tag' : 'Tage'} und ${hm(t - d * 86400)}` : hm(t); };

/** One of Rita's times above for the state `get` reads, or undefined if `name` is none of them. While she talks the
 *  counter is 1 (the first offered) or a delivery back (4, 7, 10, 13 -- the next offered); it goes up after her talk. */
export function ritaVariable(name, get) {
  const n = String(name).toLowerCase(), k = counter(get);
  const back = BACK.indexOf(k);                                       // (the delivery back: 0..3, -1 none)
  const next = k === OFFERED ? 0 : back >= 0 && back < 3 ? back + 1 : -1;   // (the job offered now)
  if (n === 'ritaziel$') return next >= 0 ? hm(LIMITS[next]) : '';
  if (n === 'ritasoll$') return back >= 0 ? hm(LIMITS[back]) : '';
  if (n === 'ritazeit$') return back >= 0 ? dhm(num(get, 'kurdauer')) : '';
  return undefined;
}
