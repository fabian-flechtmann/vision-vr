// Max's hints -- ours, not the original's (the user's wish, docs/max-hints.md): in his menu in the lift
// (`max/intro`) "Wo muss ich hin?" in place of our "Nichts, danke" (shared/conversation.js FIXES); his answer
// `@maxtipp$`, made here from the game's state, the first that applies. A state that ends in a call in the
// lift (its INIT: Elo's at Stufe 2 `robot=1`, McClone's at Stufe 5 `robot=0`, Max's explosion at Stufe 5
// `puzzle=2`) is over before you can ask him: none for those.

import { ritaVariable, counter as courierCounter, STEPS as COURIER_STEPS } from './courier.js';

/** The hint for the state `get` reads (a variable's value by name). */
export function maxHint(get) {
  const v = (n) => Number(get(n)) || 0;
  const stufe = v('stufe'), robot = v('robot'), puzzle = v('puzzle'), st = v('st');
  // (Max gone -- after his explosion, Stufe 5 `puzzle` over 2, Stufe 6 on: the hint under the lift's "Außer Betrieb.",
  // your own thoughts, no second screen -- docs/max-hints.md "Any time after Max", the user's)
  const gone = stufe >= 6 || (stufe === 5 && puzzle > 2);
  // (the sleep hints: where you live on a second screen after them -- shared/conversation.js FIXES, `maxschlaf`)
  if (v('muede') < 2 || (st >= 1 && st <= 5)) return gone ? 'Ich muss ins Bett.' : 'Geh schlafen, zu Hause.';
  // (Stufe 7 not yet slept: Scotty's drone is ready the next morning -- his call in the lift, `untertel`: the user's)
  if (stufe >= 2 && v('dream') < stufe - 1) return gone ? (stufe === 7 ? 'Scotty macht noch das U-Boot fertig.' : 'Ich sollte mich hinlegen.') : 'Ein neuer Tag beginnt erst, wenn Du ausgeschlafen hast. Ab ins Bett!';
  if (robot === 10 && stufe >= 2 && stufe <= 6) return gone ? 'Loretta wartet auf mich.' : 'Loretta möchte Dich in der LBS-Zentrale treffen.';
  return storyHint(get) ?? (gone ? '' : 'Da bin ich überfragt. Schau Dich einfach mal um!');   // (Max gone: none -- "Außer Betrieb." alone, the user's)
}

/** The Stufe's own hint (maxHint's table), or undefined: where the story goes on now. */
export function storyHint(get) {   // (exported: the statistics' Stand, vr/main.js)
  const v = (n) => Number(get(n)) || 0;
  const stufe = v('stufe'), robot = v('robot'), puzzle = v('puzzle');
  const by = {
    0: () => 'Melde Dich bei Loretta in der LBS-Zentrale, Ebene 34.',
    1: () => 'Loretta wartet abends in der Piano Bar auf Ebene 27.',
    2: () => ({
      // (the job agency first: Klefisch's `bescverm` sets `puzzle` 1 -- 34200300 HOT7 -- the Beschwerdestelle after)
      0: puzzle ? 'Die Beschwerdestelle hat Arbeit für Dich.' : 'Die Jobvermittlung hat neue Angebote.',
      2: 'Marvin soll in der Nähe der Prozeßsteuerung sein.',
      3: 'Rita könnte weiter wissen.',
      4: 'Marvin soll im Entspannungsraum sein.',
    })[robot],
    3: () => ({
      0: 'Detektiv Schurk wollte mit Dir sprechen.',
      1: 'Der Silizianer braucht Deine Hilfe.',
      2: 'Rede am besten mit Colt.',
      3: puzzle ? 'Nin Ten Zeng meinte Du sollst mit Argenta Silberblick reden.' : 'Colt meinte Du sollst mit Nin Ten Zeng reden.',   // (Zeng's tip heard: `puzzle` 1, shared/conversation.js FIXES)
      4: 'Argenta meinte, Tom Longplay hätte sich für die Pyramide interessiert.',
      5: 'Du hast die Pyramide gefunden, berichte jemandem.',
    })[robot],
    4: () => (robot === 3 ? COURIER_STEPS[courierCounter(get)] : ({   // (the courier jobs, its step -- shared/courier.js: Rita's call in the lift offers the first)
      0: 'Wir haben einen Fehler gemacht, finde McClone.',
      1: 'Tom hatte Dir die Geheimnummer verraten, 4862.',   // (tom/stufe4, in person, gives it and sets `robot` 1)
      2: 'Schau mal in Ebene 6, über eine Treppe in Ebene 7 Gelb.',   // (max/mcort's route; down those stairs sets `robot` 3 -- corridor record 35 -- Rita's call next)
      4: 'Mit den Lasern können Dir nur Klaus oder Fred helfen.',   // (a reminder, not the way: Klaus said he won't -- the user's)
      5: 'Mit den Lasern können Dir nur Klaus oder Fred helfen.',   // (Fred's first combination: to the Schaltzentrale)
      6: 'Mit den Lasern können Dir nur Klaus oder Fred helfen.',   // (one barrier down, the second not: back to Fred)
      7: 'Mit den Lasern können Dir nur Klaus oder Fred helfen.',   // (Fred's second: the switches, then McClone's room)
      8: "McClone meinte etwas von einer 'Obertonvision'.",   // (his word for the Kapelle's organ -- a reminder, the user's)
    })[robot]),
    5: () => ({
      1: 'McClone hatte angerufen, die Liga trifft sich im Geheimraum.',
      2: v('beruf15') < 3 ? 'Du sollst bei der Infotimes nach Informationen suchen.' : 'Finde heraus was im Museum los ist.',   // (Erika's three rounds done: the Museum's INIT starts the Krimi on `beruf15` 3)
      3: 'Berichte Colt von Deinen Nachforschungen.',
      5: 'Käpt\'n Sensible hatte etwas von Signalen erzählt.',
      6: puzzle === 1 ? 'McClone erwartet Dich in seinem Labor, Ebene 32.' : undefined,
      8: 'Frag Nin-Ten in seinem Shop, Ebene 11.',
      9: 'Elo in der EDV-Sicherheit, Ebene 36.',
    })[robot],
    6: () => ({   // (Max gone: your own thoughts, one line under "Außer Betrieb.")
      1: 'Ich soll ins Pilzland.',
      2: 'Ich muss zur Raumforschung.',
      3: 'Schnell in die Kapelle!',
      5: 'Ich soll ins Labor.',
      7: 'Die Liga ist im Geheimraum.',
      8: 'Käpt\'n Sensible weiß weiter.',   // (he has the news: met in the corridors, `orttip`)
      9: 'Ich brauche ein U-Boot.',   // (his news heard: Scotty -- `scotboot`, robot>7)
    })[robot],
    // (the underwater base: no hints for the station -- only its way there, Scotty's drone, all of Stufe 7; Max's button
    // is in the tower's lift, seen before the ride or between trips: the user's)
    7: () => 'Zur Drohnen Werkstatt!',
  }[stufe];
  return by?.();
}

/** Whether Max's hint is one to sleep (maxHint's first two): then where you live after it. */
export function maxSleepy(get) {
  const v = (n) => Number(get(n)) || 0, st = v('st'), stufe = v('stufe');
  return v('muede') < 2 || (st >= 1 && st <= 5) || (stufe >= 2 && v('dream') < stufe - 1);
}

// (variables of ours a page sets -- VR's Optionen: `schlaflocker` 1 with "Schlafen: Locker", the bed's script
// reading it (tools/exportgame.py BED_FLOOR: never more tired than you lay down); the workbench sets none: the original's
// sleep. `schalteroriginal` 1 with "Schalter: Original", the underworld's switch checks reading it
// (tools/exportgame.py ORIGINAL_ON) -- unset, as in the workbench, ours: each switch one thing)
export const OURS = {};

/** A variable of ours a line may show or a gate test (`@maxtipp$` his hint, `maxschlaf` 1 when it is to sleep): its
 *  value, or undefined for the game's own. */
export function hintVariable(name, get) {
  const n = String(name).toLowerCase();
  if (Object.hasOwn(OURS, n)) return OURS[n];
  if (n === 'maxtipp$') return maxGone(get) && !stuck(get) ? '' : maxHint(get);   // (Max gone, not stuck: "Außer Betrieb." alone)
  if (n === 'maxhilfe') return stuck(get) ? 1 : 0;
  return n === 'maxschlaf' ? (maxSleepy(get) ? 1 : 0) : ritaVariable(n, get);   // (and Rita's courier times: shared/courier.js)
}

// (the hints only once you are stuck -- the user's, 2026-12-21: with the Notizbuch the player keeps track themselves,
// and the original lives on the feeling of being lost; so Max offers "Wo muss ich hin?" (in place of "Nichts, danke.")
// only after 72 game hours without the story moving on, and after his explosion the panel shows your thought under
// "Außer Betrieb." only then. The story moving on: its step -- `stufe`, `robot` and the Stufe's hint, the courier's
// steps too -- changed. Two variables of ours, kept with the save: MAXSTAND that step (a number made from it), MAXFORT
// the game's minute it was reached (tag, st, minute). `noteProgress` keeps them up to date; the pages' variable stores
// call it whenever one of PROGRESS_INPUTS changes)

/** Ours, besides the original's table: [name, a new game's value] (shared/ownvars.js OWN_VARS). */
export const PROGRESS_VARS = [['MAXSTAND', 0], ['MAXFORT', 0]];
/** Game minutes without progress before Max's hints are offered: 72 hours. */
export const STUCK_AFTER = 72 * 60;
/** The variables the story's step is read from: a change to one may be progress. */
export const PROGRESS_INPUTS = new Set(['stufe', 'robot', 'puzzle', 'kurier', 'beruf15']);

const maxGone = (get) => { const s = Number(get('stufe')) || 0; return s >= 6 || (s === 5 && (Number(get('puzzle')) || 0) > 2); };
/** The game's clock in minutes. */
const minutes = (get) => ((Number(get('tag')) || 0) * 24 + (Number(get('st')) || 0)) * 60 + (Number(get('minute')) || 0);
/** The story's step as a number, never 0 (MAXSTAND). */
export function storyStep(get) {
  const text = `${Number(get('stufe')) || 0}.${Number(get('robot')) || 0}.${storyHint(get) ?? ''}`;
  let h = 5381;
  for (const c of text) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return (h % 2147483646) + 1;
}
/** Whether the story has stood still for STUCK_AFTER: the step kept is the step now, reached long enough ago. */
const stuck = (get) => { const at = Number(get('maxfort')) || 0; return at >= 0 && Number(get('maxstand')) === storyStep(get) && minutes(get) - at >= STUCK_AFTER; };
/** The step kept anew, and the minute, if the story has moved on (`set(name, value)` into the same store; `changed`
 *  the variable just set). A step reached before the clock is (`tag` 0: init.par sets `stufe` before `tag`, `st`,
 *  `minute`) has its minute -1, taken as the clock's minute is next set. */
export function noteProgress(get, set, changed = null) {
  const clock = (Number(get('tag')) || 0) > 0;
  if (changed === 'minute') { if (clock && Number(get('maxfort')) === -1) set('maxfort', minutes(get)); return; }
  const step = storyStep(get);
  if (Number(get('maxstand')) === step) return;
  set('maxstand', step);
  set('maxfort', clock ? minutes(get) : -1);
}
/** The variables whose change `noteProgress` is to hear. */
export const noteOn = (name) => name === 'minute' || PROGRESS_INPUTS.has(name);
