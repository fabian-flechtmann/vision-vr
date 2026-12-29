// The achievements (data/achievements.json -- its `_about` says what each field means): what awards them, as the
// page sees the game -- a conversation opened or a line of it reached, a room entered, the game's variables, an event
// of the page's own -- and each one's state in the game loaded: earned (in this game, from its start: for good), open, or missed (no
// longer possible in this game). A job's rounds recorded with the game, each with how it went (the verdict's label or
// the condition), saved with it: a reload brings its record back, a round played again overwrites its entry.
// Earned ones belong to a game: a new game starts with none (the user's, 2026-12-21: a save loaded, then Neues Spiel,
// kept the save's -- first a new game kept them all); every save carries them, and a load sets them to its own: the
// save's earned, no more (the user's: a load once added its own to ours).

import { evaluateCondition } from '../shared/engine.js';
// (a condition in the scripts' syntax, parsed as the export parses them: tools/vision/script.py's port, as
// shared/conversation.js has it -- a copy here had drifted, its words split by ASCII only)
import { parseCondition } from '../unpack/vision/script.js';

export class Achievements {
  /** `list`: data/achievements.json's `achievements`. */
  constructor(list = []) {
    this.load(list);
    this.parsed = new Map();
    this.earned = new Set();             // (this game's, for good -- a new game none, a save its own)
    this.game = { records: {}, rooms: [] };   // (this game's: each job's rounds, the rooms entered -- saved with it)
    this.queue = [];                     // (earned, not yet shown: the page's notice takes them -- vr/main.js)
    this.active = false;                 // (a game on: a new game begun or a save loaded -- not the page's own start state)
    this.missedSeen = new Set();         // (this game's missed ones already told -- or there when it was loaded)
    this.maybeMissed = new Map();        // (missed just now, not yet told: told once things are quiet -- flushMissed)
    this.tellMissed = () => false;       // (whether a newly missed one is told as an earned one is -- vr/main.js: Optionen's "Verpasste Erfolge einblenden")
  }
  /** The list (loaded after the page: a save loaded before it keeps its earned all the same). */
  load(list) { this.list = list; this.watchedNames = null; this.byId = new Map(list.map((a) => [a.id, a])); this.pending?.forEach((id) => this.byId.has(id) && this.earned.add(id)); this.pending = null; }
  cond(text) { if (!this.parsed.has(text)) this.parsed.set(text, parseCondition(text)); return this.parsed.get(text); }
  holds(text, get) { return Boolean(evaluateCondition(this.cond(text), { handler: null, keys: new Set(), get })); }
  /** A new game: its record empty, nothing earned yet, no notice left from the game before. */
  newGame() { this.earned = new Set(); this.pending = null; this.queue.length = 0; this.game = { records: {}, rooms: [] }; this.active = true; this.missedSeen = new Set(); this.maybeMissed = new Map(); }
  /** The ones missed now, not yet told: each told -- the notice's queue, `missed` -- if the page says so (tellMissed);
   *  `quiet`: only noted -- those already missed in a game loaded or begun. */
  checkMissed(get, quiet = false) {
    if (!this.active) return;
    for (const a of this.list) {
      if (this.earned.has(a.id) || this.missedSeen.has(a.id) || this.status(a, get) !== 'missed') continue;
      if (quiet) { this.missedSeen.add(a.id); continue; }
      this.maybeMissed.set(a.id, a);   // (not told yet: its script may be about to earn it -- Erika's `beruf15` 3 a moment before her closing talk paid Volontär, the user's: flushMissed)
    }
  }
  /** What a save carries: the earned (all, so another browser has them) and this game's record. */
  toSave() { return { earned: [...this.earned], game: JSON.parse(JSON.stringify(this.game)) }; }
  /** A save loaded: its earned ours -- those it has, no more (one without, the original's STAND.n: none); its game's
   *  record this game's; notices not yet shown gone with the game before it. */
  fromSave(s) {
    this.earned = new Set(); this.pending = null; this.queue.length = 0;
    for (const id of s?.earned ?? []) { if (this.byId.has(id)) this.earned.add(id); else (this.pending ??= []).push(id); }
    this.game = s?.game ? { records: s.game.records ?? {}, rooms: s.game.rooms ?? [] } : { records: {}, rooms: [] };
    this.active = true; this.missedSeen = new Set(); this.maybeMissed = new Map();
    this.allDone(true);
  }
  earn(a) { if (!this.active || this.earned.has(a.id)) return; this.earned.add(a.id); this.queue.push(a); this.allDone(); }
  /** `when.all`: earned with every other one -- told after the last (the user's, 2026-12-27: "Alle Erfolge geschafft",
   *  the 45th); `quiet`, a save loaded: only noted. Missed with any other (status). */
  allDone(quiet = false) {
    for (const a of this.list) {
      if (!a.when?.all || this.earned.has(a.id)) continue;
      if (!this.list.every((b) => b.when?.all || this.earned.has(b.id))) continue;
      if (quiet) this.earned.add(a.id); else this.earn(a);
    }
  }

  // (the `when`s and `missed`s, one by one -- `any` a list of them)
  *parts(w) { if (!w) return; if (w.any) for (const x of w.any) yield x; else yield w; }

  /** A conversation opened: `key` (person/name), its entry `label`, `get` the variables it sees (a room's script's own,
   *  before they are written back). */
  talk(key, label, get) {
    if (!this.active) return;
    for (const a of this.list) for (const w of this.parts(a.when)) {
      if (w.talk !== key || w.node !== undefined) continue;
      const ok = (w.label === undefined || String(label ?? '') === String(w.label)) && (!w.state || this.holds(w.state, get));
      if (a.group === 'job' && !a.repeatable && !a.when.any) {   // (a round of a job: recorded, how it went)
        const round = w.each ? Number(get(w.each)) || 0 : 0;
        const rounds = w.each ? w.values : [0];
        if (!rounds.includes(round)) continue;
        // (`skip`: a talk at that round that is no round of it -- Rita's next morning for a job owed, nothing paid
        // (`tom4` 0): not recorded, the round paid the night before stands -- the user's "Eilbote" lost so)
        if (w.skip && this.holds(w.skip, get)) continue;
        const rec = (this.game.records[a.id] ??= {});
        rec[round] = ok;
        if (rounds.every((r) => rec[r] === true)) this.earn(a);
      } else if (ok) this.earn(a);
    }
    this.checkMissed(get);   // (a round recorded below its best: missed now)
  }
  /** A line of the conversation open reached (its node). */
  node(key, node) {
    for (const a of this.list) for (const w of this.parts(a.when)) if (w.talk === key && w.node === node) this.earn(a);
  }
  /** A room's script entered. */
  room(script, get) {
    if (!this.active) return;
    if (!this.game.rooms.includes(script)) this.game.rooms.push(script);
    for (const a of this.list) for (const w of this.parts(a.when))
      if (w.room === script && !w.talk && (!w.state || this.holds(w.state, get))) this.earn(a);
    this.checkMissed(get);   // (a room that closes a window: `missed`'s `room`)
  }
  /** The game's variables changed (gamestate.js onChange: { name: [before, after] }, null for all -- a game loaded):
   *  the `state`s that stand alone, each when a variable it names has changed -- eating (`kalorie`), a card that
   *  opens floors (`aussteig$`), the organ's vision played (`vision`), Colt's composite picture (`robot`). No loop:
   *  the change says when (the user's). */
  changed(changes, get) {
    // (nothing an achievement looks at changed -- the clock, every game second: nothing to do)
    if (changes && !Object.keys(changes).some((n) => this.watched().has(n.toLowerCase()))) return;
    for (const a of this.list) {
      if (this.earned.has(a.id)) continue;
      for (const w of this.parts(a.when)) {
        if (!w.state || w.talk || w.room || w.event) continue;
        if (changes && !this.names(w.state).some((n) => n in changes)) continue;
        if (this.holds(w.state, get)) this.earn(a);
      }
    }
    this.checkMissed(get);   // (a window closed by what changed: `missed`'s `state`, a job's counter past a round)
  }
  /** The ones missed meanwhile, now that things are quiet (no conversation, no script waiting on one -- vr/main.js):
   *  each still missed and not earned told -- the notice's queue, `lost` (not `missed`, the list's own rule for it) --
   *  if the page says so (tellMissed); earned meanwhile, dropped. */
  flushMissed(get) {
    for (const [id, a] of this.maybeMissed) {
      this.maybeMissed.delete(id);
      if (this.earned.has(id) || this.status(a, get) !== 'missed') continue;
      this.missedSeen.add(id);
      if (this.tellMissed()) this.queue.push({ ...a, lost: true });
    }
  }
  /** Every variable a `state` names, earned or missed, and the jobs' counters (`each`): what `changed` looks at. */
  watched() {
    if (this.watchedNames) return this.watchedNames;
    const s = new Set();
    for (const a of this.list) {
      for (const w of [...this.parts(a.when), ...this.parts(a.missed)]) if (w.state) for (const n of this.names(w.state)) s.add(String(n).toLowerCase());
      if (a.when?.each) s.add(String(a.when.each).toLowerCase());
    }
    return (this.watchedNames = s);
  }
  /** The variables a condition names (lowered by watched). */
  names(text) {
    const out = [];
    for (const g of this.cond(text).groups) for (const { term } of g) if (term.left) out.push(term.left); else if (term.name) out.push(term.name);
    return out;
  }
  /** One of the page's own: 'game-end', 'script-stop' ({ room }), ... */
  event(name, args = {}) {
    for (const a of this.list) for (const w of this.parts(a.when))
      if (w.event === name && (w.room === undefined || w.room === args.room) && (w.game === undefined || w.game === args.game)) this.earn(a);
  }
  /** In the game loaded: 'earned', 'open' or 'missed' -- a job's round recorded below its best, or its window closed. */
  status(a, get) {
    if (this.earned.has(a.id)) return 'earned';
    if (!this.active) return 'open';   // (no game: nothing missed)
    const rec = this.game.records[a.id];
    if (rec && Object.values(rec).some((ok) => ok === false)) return 'missed';
    // (a job's counter past a round not recorded at its best -- left by the door, or played where nothing recorded it, an
    // older save: it can't be played again in this game. The counter the next round, parked as Stufe + 100 after the
    // fifth -- the next then the sixth, 5. The user's)
    const w = a.when ?? {};
    if (w.all) return this.list.some((b) => !b.when?.all && this.status(b, get) === 'missed') ? 'missed' : 'open';
    if (a.group === 'job' && !a.repeatable && /^beruf\d+$/.test(w.each ?? '')) {
      const n = Number(get(w.each)) || 0, next = n > 100 ? 5 : n;
      if (w.values.some((r) => r < next && rec?.[r] !== true)) return 'missed';
    }
    for (const m of this.parts(a.missed)) {
      if (m.room && this.game.rooms.includes(m.room)) return 'missed';
      if (m.state && !m.room && this.holds(m.state, get)) return 'missed';
    }
    return 'open';
  }
}
