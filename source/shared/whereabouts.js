// Where the story holds people (the user's, 2026-12-18): while McClone hides in the Geheimraum behind the Kapelle
// (Stufe 4 until the organ: `mcclone/4orgel`), while the Liga -- Tom, McClone, Elo -- waits to meet you (Stufe 5
// `robot` 1 in the Geheimraum, `liga1`..`6`; Stufe 6 `robot` 1 in Pilzland, `liga21`..`26`) and while it is trapped
// there (Stufe 6 `robot` 7, `liga30`..`33`), they are nowhere else: not drawn in their rooms, their talks and jobs not
// offered, Elo not walking the corridors, their phones the answering machine, McClone at nobody's table at Jaques'.
// The original had them everywhere as usual -- "the Liga is trapped in the Geheimraum", and Elo chatting in the corridor.
// Outside these windows their days are as shipped (lunch at Jaques' included).
//
// The game asks it by a variable of ours per person, worked out from the story's, not kept (State.get, vr/gamestate.js
// get): `mcclonewo`, `tomwo`, `elowo` -- 0 free, else the place that holds them (PLACES). The rooms ask it in their
// conditions (holdPeople, as the engine loads the data: shared/ownvars.js), the walkers in their schedule
// (shared/walkrules.js), the engine before a conversation (shared/engine.js exec).

/** The places that hold them: 1 the Geheimraum (06031600), 2 Pilzland (`pils`). */
export const PLACES = { 1: '06031600', 2: 'pils' };
const LIGA = ['tom', 'mcclone', 'elo'];
/** When, who, where. */
export const HELD = [
  { who: ['mcclone'], place: 1, when: (g) => g('stufe') === 4 && g('robot') < 8, what: 'hiding till the organ' },
  { who: LIGA, place: 1, when: (g) => g('stufe') === 5 && g('robot') === 1, what: 'the Liga meets' },
  { who: LIGA, place: 2, when: (g) => g('stufe') === 6 && g('robot') === 1, what: 'the Liga in Pilzland' },
  { who: LIGA, place: 1, when: (g) => g('stufe') === 6 && g('robot') === 7, what: 'the Liga trapped' },
];
/** Our variables: name -> the person. */
export const WO_VARS = { mcclonewo: 'mcclone', tomwo: 'tom', elowo: 'elo' };

/** The place holding `who` now (`get` the game's values), 0 none. */
export function heldAt(who, get) {
  const g = (n) => Number(get(n)) || 0;
  for (const h of HELD) if (h.who.includes(who) && h.when(g)) return h.place;
  return 0;
}
/** One of our `...wo` variables' value, or undefined for any other name. */
export function woValue(name, get) {
  return Object.hasOwn(WO_VARS, name) ? heldAt(WO_VARS[name], get) : undefined;
}
/** Whether `who` is held somewhere other than `room` (null: no room, a run outside one). */
export function heldElsewhere(who, room, get) {
  const p = heldAt(String(who).replace(/^!/, '').toLowerCase(), get);
  return p !== 0 && PLACES[p] !== room;
}

// --- the rooms' conditions --------------------------------------------------------------------------------------

/** `cond` and `term`, each group of `cond` (`a^b`) with ` and term` -- the conditions fold left to right, so the term
 *  after a group's last is that group's and. Text in, text out. */
export const withTerm = (cond, term) => String(cond).split('^').map((g) => `${g.trim()} and ${term}`).join('^');
/** The term a room's condition on `who` gets: free -- or, in a place that holds people, not held at another. */
const termFor = (who, room) => {
  const here = Object.entries(PLACES).find(([, r]) => r === room)?.[0];
  if (!here) return `${who}wo=0`;
  return Object.keys(PLACES).filter((p) => p !== here).map((p) => `${who}wo#${p}`).join(' and ');
};
// (the original's own "McClone away at Stufe 4" -- the whole Stufe, his hiding over at the organ: the window instead,
// the user's; Tom's `stufe#5` in Pilzland is his, kept)
const REPLACED = {
  32801100: [['st>14 and st<21 and stufe#4', 'st>14 and st<21 and mcclonewo=0']],
  40200500: [['st<9 and stufe#4', 'st<9 and mcclonewo=0']],
  pils: [['stufe#4', 'mcclonewo#1'], ['stufe#5', 'stufe#5 and tomwo#1']],
  // (Tom at the games hall: on his stool by day -- `tom4` -- and his lines at the Logical machine)
  spielo: [['st>8 and st<16', 'st>8 and st<16 and tomwo=0'], ['tomspiel<2', 'tomspiel<2 and tomwo=0'],
    ['tomspiel>1 and tomspiel<5', 'tomspiel>1 and tomspiel<5 and tomwo=0'], ['tomspiel<6', 'tomspiel<6 and tomwo=0']],
};
const norm = (s) => String(s ?? '').replace(/^\s*if\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase();

/** The rooms (in place, once: shared/ownvars.js separateVars): each held person's presence line where they are drawn
 *  -- the `.vb` line of the cel owning the zone whose handler talks to them -- with their term, and the conditions in
 *  REPLACED. `parse` the scripts' condition parser. */
export function holdPeople(rooms, parse) {
  const people = new Set(Object.values(WO_VARS));
  const talksTo = (nodes, out) => {
    for (const n of nodes ?? []) {
      if (!n || typeof n !== 'object') continue;
      const a = n.op === 'exec' && String(n.args?.[0] ?? '').toLowerCase() === 'dialog' ? n.args : null;
      if (a) { const who = String(a[1] ?? '').replace(/^!/, '').toLowerCase(), name = String(a[2] ?? '').toLowerCase();
        if (people.has(who) && !/^liga/.test(name)) out.add(who); }
      talksTo(n.then, out); talksTo(n.else, out); talksTo(n.body, out);
    }
    return out;
  };
  for (const [name, R] of Object.entries(rooms)) {
    if (!R || typeof R !== 'object' || name === 'loft') continue;   // (the ending: everyone there)
    for (const n of R.body ?? []) {
      const hot = /^hot(\d+)$/i.exec(String(n.condition?.source ?? '').trim());
      if (n.op !== 'if' || !hot) continue;
      const who = [...talksTo(n.then, new Set())];
      const cel = (R.presence?.cels ?? []).find((c) => c.hotspot === Number(hot[1]));
      if (!cel || !who.length || cel.held) continue;
      cel.held = who;
      cel.condition = who.reduce((c, w) => withTerm(c, termFor(w, name)), cel.condition ?? '');
      cel.parsed = parse(cel.condition);
    }
    for (const [from, to] of REPLACED[name] ?? []) {
      const each = (nodes) => { for (const n of nodes ?? []) { if (!n || typeof n !== 'object') continue;
        if (n.op === 'if' && norm(n.condition?.source) === from) { n.condition = parse(to); n.source = `if ${to}`; }
        each(n.then); each(n.else); each(n.body); } };
      each(R.body);
      for (const c of R.presence?.cels ?? []) if (norm(c.condition).includes(from)) {
        c.condition = String(c.condition).replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), to);
        c.parsed = parse(c.condition);
      }
    }
  }
}

// --- the walkers and the phones ---------------------------------------------------------------------------------

const walkerPeople = new WeakMap();
/** Whether a corridor walker (its record: `click`, the room its click runs) is someone held now: not setting off. */
export function walkerHeld(rec, rooms, get) {
  if (!rec?.click || !rooms) return false;
  let map = walkerPeople.get(rooms);
  if (!map) walkerPeople.set(rooms, map = new Map());
  if (!map.has(rec.click)) {
    const s = JSON.stringify(rooms[rec.click]?.body ?? []);
    map.set(rec.click, Object.values(WO_VARS).filter((w) => new RegExp(`exec dialog !?${w}\\b`, 'i').test(s)));
  }
  return map.get(rec.click).some((w) => heldAt(w, get) !== 0);
}
/** The lift's phone: a held person's own number rings their answering machine -- not McClone's secret one, which he
 *  answers in hiding (`mcclone/telefda` at Stufe 4, the story's call). `who`, the number, the directory's condition
 *  (text): the condition to answer by. */
export function phoneCondition(who, code, cond) {
  if (!Object.values(WO_VARS).includes(who) || String(code) === '4862') return cond;
  // (McClone's home number: the directory's `stufe#4` his hiding -- the window instead, as his lab's)
  const own = who === 'mcclone' ? String(cond).replace(/\s+and\s+stufe\s*#\s*4\b/i, '') : cond;
  return withTerm(own, `${who}wo=0`);
}
