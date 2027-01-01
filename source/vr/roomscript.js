// A room's script in VR: the original's `.par` (rooms.json), run by the workbench's own engine (shared/engine.js) -- its
// INIT when you are in (what it draws: its hot map, `hot`, and its zones' pointers, `def`), a zone's `if hotN` when you
// click it. What it does is read off the engine's trace, as the workbench's room view reads it (web/app.js roomViewNow):
// the texts it prints (`pr`), shown on the picture (vr/main.js), and the conversations it starts (`exec dialog`, and a
// person's own script's -- `exec welt _stone` run inline): the script held at each, carried on once it is over
// (Engine pause, resume). docs/vr-rooms.md "Clicking in a room".
//
// The zones: a `.hot` is the 320 x 200 screen at half its pixels -- 160 x 100, a zone number each 2 x 2 (scenes.json
// `hots`, run-length: count, zone); a zone's `def` letter its pointer (0EC8:0C10): F the question mark (FRAGEZEI), S the
// speech bubble, G the hand, U turning round, V forward, N the arrow. `cnt1`..`cnt9`: the same zone clicked that many
// times running (0EC8:01FF -- web/app.js clickZone).
//
// On the game's state: the engine its own copy, made when you come in, and what a run changes in the game's variables
// written back after each (INIT, a click, a conversation's end: commit) -- kept, as the original's (vr/gamestate.js).

import { SCENE_JOBS } from './scenejob.js';
import { OURS } from '../shared/maxhints.js';
import { xName, decodeZones, argValue } from '../shared/scene.js';
import { addTime } from './clock.js';
import { Engine, evaluateCondition, jobDone } from '../shared/engine.js';
import { poolKey } from './dialogue.js';

const zonesOf = new Map();               // .hot name -> Uint8Array(16000), or null
// (what a script's `time` changes -- vr/clock.js addTime: the clock, tiredness, the rent off your money)
const CLOCK_VARS = ['tag', 'st', 'minute', 'sekunde', 'muede', 'money'];

/** A `.hot`'s zones, expanded (shared/scene.js decodeZones), kept by name. */
export function hotZones(hots, name) {
  if (!zonesOf.has(name)) zonesOf.set(name, decodeZones(hots?.[name]));
  return zonesOf.get(name);
}

/** A load's target: { room } for `welt X`, { corridor: true } for `gang` (and its `#`: back where you came from). */
function goOf(target) {
  const [what, to] = (target || []).map((a) => String(a).toLowerCase());
  if (what === 'welt' && to) return { room: to };
  if (what === 'gang') return { corridor: true };
  return null;
}

// (zones' cursors the original's DEF leaves without one, given one -- a person you click to talk to: McClone in your
// third flat, spiel31's hot34 (his name, then his `orgel`), N there, the question mark now (F, its objects') -- the user's;
// README "Changed from the original")
// (aufzug: its lists' zone 12 the plain pointer from the start -- its pages gave it the question mark till a first
// click, which only turned it back (`def 12 n`, `po n`, tom3 1) and marked nothing: one click now -- the user's, 2027-01-01)
const DEF_FIXES = { spiel31: { 34: 'F' }, aufzug: { 12: 'N' } };

export class RoomScript {
  /** `data` { rooms, dialogues, saves } (the exported JSON), `game` vr/gamestate.js, `hots` scenes.json's. */
  constructor(data, game, hots, scenes = null) {
    this.data = data; this.game = game; this.hots = hots; this.scenes = scenes;   // (scenes.json: its pictures, its animations)
    this.room = null; this.eng = null; this.defs = []; this.hot = null; this.clicks = null;
  }

  /** A room's INIT run ahead -- when the room is first drawn (through its opening door): who is present (its random
   *  `perso`) decided then, and kept for when you are in (enter takes it). */
  prepare(room) {
    if (this.room === room && this.eng) return;
    if (this.prepared?.room === room || !room || !this.data.rooms?.[room]) return;
    const eng = this.engine();
    this.prepared = { room, eng, trace: eng.run(room, 'init', { pause: true }) };
  }

  /** Where it stands, as plain data (a game saved mid-conversation): its room and what is drawn of it -- the hot map, the
   *  zones' letters, what is shown -- the engine's variables as they are (a conversation's effects not yet written back),
   *  the run held at the conversation (shared/engine.js snapshotSuspended). */
  snapshot() {
    if (!this.eng || !this.room) return null;
    return { room: this.room, defs: this.defs, hot: this.hot, hotParts: this.hotParts, killed: [...(this.killed ?? [])], po: this.po ?? null,
      clicks: this.clicks, font: this.font, parts: this.parts, loops: this.loops, backdrop: this.backdrop, cutouts: this.cutouts, wolk: this.wolk ?? null,
      vars: Object.fromEntries(this.eng.state.vars), suspended: this.eng.snapshotSuspended() };
  }

  /** Back where a snapshot left it, without its INIT run again: a fresh copy of the game's state, the saved variables
   *  over it (what the script had not yet written back), the held run. */
  restore(s) {
    this.leave();
    Object.assign(this, { room: s.room, defs: s.defs ?? [], hot: s.hot ?? null, hotParts: s.hotParts ?? [], killed: new Set(s.killed ?? []), po: s.po ?? null,
      clicks: s.clicks ?? null, font: s.font ?? null, parts: s.parts ?? [], loops: s.loops ?? [], backdrop: s.backdrop ?? null, cutouts: s.cutouts ?? [], wolk: s.wolk ?? null,
      go: null, picture: undefined, tune: undefined, bigs: [], steps: [] });
    this.eng = this.engine();
    for (const [k, v] of Object.entries(s.vars ?? {})) this.eng.state.set(k, v);
    this.eng.restoreSuspended(s.suspended);
    return this;
  }

  /** Out of the room: its run over (the next time in, its INIT again -- who is there decided anew). */
  leave() { this.room = null; this.eng = null; this.prepared = null; this.keysOwn = false; this.po = null; this.clicks = null; }

  engine() {
    const eng = new Engine(this.data);
    eng.inlineScenes = true;               // (a person's script, `exec welt _stone`: run where it is called, as ROCK.EXE's)
    // (`random VAR N`: 0..N-1 by chance, as the workbench's (web/app.js) -- the engine's own is 0 always, for the
    // checker: Max's quiz always the same question, a room's `perso` always the first)
    eng.rng = (node) => Math.floor(Math.random() * (Number(node.args?.[1]) || 1));
    // (the x-commands' own doings on the state, as the script runs -- `xcommand(op, args, state, engine)`, the lift's:
    // vr/liftscreen.js liftCommand)
    if (this.xcommand) eng.xcommand = (op, args, st) => this.xcommand(xName(op), args, st, eng);
    // (a script's `time` as ROCK.EXE's AddTime: tiredness by the hours, the rent by the days, the warnings and the
    // hospital it brings on -- vr/clock.js; the engine's own only moved the clock)
    // (and what it changed noted -- the clock, tiredness, the rent -- for the page to show where the script has it, after
    // what it plays before it: the bed's fade and dream, then the night gone, the user's -- clockSteps)
    // (kept on this run's engine: a room prepared behind a door -- its INIT run ahead -- its own, not mixed with the
    // room you are in)
    eng.clockNotes = [];
    eng.advanceClock = (d = 0, h = 0, m = 0, s = 0) => {
      const before = Object.fromEntries(CLOCK_VARS.map((n) => [n, eng.state.get(n)]));
      addTime(eng.state, d, h, m, s);
      eng.clockNotes.push({ before, after: Object.fromEntries(CLOCK_VARS.map((n) => [n, eng.state.get(n)])) });
    };
    // (a job the page plays -- `exec berufe N`, a ported one: the script waits for its result, played in a job room,
    // vr/main.js enterJob; `playable` the numbers, set by the page once known -- the user's)
    eng.playable = (n) => Boolean(this.playable?.has(Number(n)));
    // (and a games hall program -- `exec games\log`: `arcade:<name>[:nosound]`, the same way)
    eng.playableArcade = (name) => Boolean(this.arcade?.has(String(name).toLowerCase()));
    // (and a scene played as a job and come back from -- `exec welt klatsch0`, Erika's puzzles: `scene:<name>`,
    // vr/scenejob.js)
    eng.playableScene = (name) => Object.hasOwn(SCENE_JOBS, String(name).toLowerCase());
    for (const { name, value } of this.game.all()) eng.state.set(name, value);
    for (const [k, v] of Object.entries(OURS)) eng.state.set(k, v);   // (ours: `schlaflocker` -- not the game's, not written back: commit)
    eng.base = new Map(this.game.all().map(({ name, value }) => [name, value]));   // (what the copy started from: commit, sync)
    return eng;
  }

  /** The copy brought up to the game where the script has not changed it since -- the clock, tiredness, calories gone
   *  on outside (vr/clock.js) while you are in the room: before each run. */
  sync() {
    const e = this.eng; if (!e?.base) return;
    // (`keep`: names its own while its run is on, not taken from the game -- the lift's screen and place: the
    // Erlebniswelt's INIT, run as the pillar brings you there, set `tom` 0, and the lift took it: its tower's floor
    // selector on the panel, its clicks (`if tom=3`) dead, the user's)
    for (const { name, value } of this.game.all()) if (!this.keep?.has(name) && e.state.get(name) === e.base.get(name) && value !== e.base.get(name)) { e.state.set(name, value); e.base.set(name, value); }
  }

  /** In `room` (a rooms.json key), or null: its INIT run (or the one prepare ran), on a copy of the game state. */
  enter(room) {
    this.room = room; this.defs = []; this.hot = null; this.clicks = null; this.po = null; this.eng = null; this.go = null; this.font = null; this.keysOwn = false;   // (po: the last room's pointer letter not carried in)
    this.killed = new Set(); this.picture = undefined; this.tune = undefined;
    this.hotParts = [];                    // (a panorama's hot maps, a panel each -- `hot x.hot 2` the second's)
    this.parts = [];                       // (a panorama's pictures, side by side -- `back x.pic 2` the second)
    this.loops = [];                       // (its `ani`s, round and round on their panel -- till `grafix` or a picture)
    this.backdrop = null; this.bigs = [];   // (a plain picture shown over the room's -- `pic x.pi` -- and the `big`s since the click)
    this.cutouts = [];                     // (cut-outs on the picture -- `pic karlmit.pic b` -- till the next whole picture)
    this.wolk = null;                      // (the clouds, `wolk`: off as each room starts -- 0EC8:00BE)
    if (!room || !this.data.rooms?.[room]) return;
    const ready = this.prepared?.room === room ? this.prepared : null;
    this.prepared = null;
    this.eng = ready?.eng ?? this.engine();
    return this.outcome(this.read(ready?.trace ?? this.eng.run(room, 'init', { pause: true })));   // (what it shows, plays, where it goes)
  }

  /** Which of a picture's cels are drawn (web/app.js presentCels): the room's presence lines (its `.vb`) matched in
   *  order to the cels by name -- one with a line drawn while its condition holds, one without always. `room` the room
   *  you are in, or the one prepared. */
  present(cels, room = this.room) {
    const eng = this.prepared?.room === room ? this.prepared.eng : this.room === room ? this.eng : null;
    const lines = this.data.rooms?.[room]?.presence?.cels || [];
    let k = 0;
    return cels.map((cel) => {
      const line = lines[k];
      if (!line || line.cel !== cel.cel) return true;
      k += 1;
      return !eng || this.holds(line.parsed, eng);
    });
  }

  /** A panorama's pictures and its `ani`s as the INIT prepared (or run) for `room` left them: { parts, loops }. */
  shown(room) {
    const trace = this.prepared?.room === room ? this.prepared.trace : null;
    if (!trace) return this.room === room ? { parts: [...(this.parts ?? [])], loops: [...(this.loops ?? [])] } : null;
    const parts = [], loops = [];
    for (const e of trace) {
      const op = String(e.op || '').toLowerCase(), args = e.args || [];
      if ((e.kind !== 'skip' && e.kind !== 'unknown') || !args[0]) continue;
      if (op === 'back') parts[Math.max(1, Number(args[1]) || 1) - 1] = String(args[0]).split('\\').pop().toLowerCase();
      else if (op === 'ani') { const a = String(args[0]), stem = a.replace(/^!/, '').replace(/\\/g, '/').split('/').pop().toLowerCase();
        if (this.scenes?.anims?.[stem]) loops.push({ stem, dx: 320 * (Math.max(1, Number(args[1]) || 1) - 1), back: !a.startsWith('!') }); }
      else if (op === 'grafix' || op === 'gr' || op === 'pic') loops.length = 0;
    }
    return { parts, loops };
  }

  holds(cond, eng = this.eng) { return Boolean(evaluateCondition(cond, { handler: 'init', keys: new Set(), get: (v) => eng.state.get(v) })); }

  /** What the runs changed in the game's own variables -- not the engine's (hot, mausx, cnt1..) -- the game's now. */
  commit() {
    if (!this.eng) return;
    // (only what the script changed: the rest gone on outside meanwhile -- the clock -- not put back)
    const base = this.eng.base;
    for (const { name, value } of this.game.all()) { const v = this.eng.state.get(name); if (base && v === base.get(name)) continue; if (v !== value) this.game.set(name, v); base?.set(name, v); }
  }

  /** What a run drew, off its trace: the hot map, the zones' letters; its texts, returned (`#` their line breaks); where
   *  it goes (`load welt X`, `load gang`; a place `exec welt X` names -- a scene with an INIT, not run inline): `go`. */
  read(trace) {
    const texts = [];
    this.steps ??= [];                     // (what it shows, in its order: played in turn -- vr/main.js playSteps)
    for (const e of trace) {
      const op = String(e.op || '').toLowerCase(), args = e.args || [];
      const drawn = e.kind === 'skip' || e.kind === 'unknown';
      // (`keyena 0`: the game's own keys off, the keyboard the room's -- the Kapelle's organ, the music shop; `keyena 1`
      // back: vr/main.js passes the keys typed then, key)
      if (drawn && op === 'keyena') this.keysOwn = String(args[0] ?? '1') === '0';
      // (`wolk grafix\wolke.pic 89 4 319`: the clouds over the sky, its rows, the retraces it waits, its step -- `wolk 0 0
      // 0 0` off (0EC8:4CB9; vr/main.js WOLK)
      if (drawn && op === 'wolk') { const [rows, wait, step] = args.slice(1, 4).map((v) => Number(v) || 0); this.wolk = step ? { rows, wait, step } : null; }
      if (e.kind === 'time') { const note = this.eng?.clockNotes?.shift(); if (note) this.steps.push({ clock: note }); continue; }
      if (drawn && op === 'hot' && args[0]) {
        const n = Math.max(1, Number(args[1]) || 1), name = String(args[0]).split('\\').pop().toLowerCase();
        (this.hotParts ??= [])[n - 1] = name;
        if (n === 1) { this.hot = name; this.killed.clear(); }   // (a new hot map: its zones all there again)
      } else if (drawn && op === 'back' && args[0]) {
        // (a panorama's picture in its slot -- the Instandsetzung's `dock_l` with the mechanic there, `dockl` without:
        // the panorama itself again, what was shown over it gone -- web/app.js roomViewNow)
        const n = Math.max(1, Number(args[1]) || 1);
        (this.parts ??= [])[n - 1] = String(args[0]).split('\\').pop().toLowerCase();
        this.backdrop = null; this.cutouts = [];
        const last = this.steps[this.steps.length - 1], st = { parts: [...this.parts], backdrop: null, cutouts: [] };
        if (last?.parts) this.steps[this.steps.length - 1] = st; else this.steps.push(st);
      } else if (drawn && op === 'ani' && args[0]) {
        // (`ani ani\dock_r1 2`: round and round on panel 2, 320 further -- web/app.js, 0EC8:2C32)
        const a = String(args[0]), stem = a.replace(/^!/, '').replace(/\\/g, '/').split('/').pop().toLowerCase();
        if (this.scenes?.anims?.[stem]) {
          (this.loops ??= []).push({ stem, dx: 320 * (Math.max(1, Number(args[1]) || 1) - 1), back: !a.startsWith('!') });
          this.steps.push({ loops: [...this.loops] });
        }
      } else if (drawn && op === 'pic' && /\.mix$/i.test(String(args[0] ?? ''))) {
        this.picture = String(args[0]).split('\\').pop().toLowerCase();   // (another picture: the room shown anew -- its layers)
        this.backdrop = null; this.cutouts = [];
        if (this.loops?.length) { this.loops = []; this.steps.push({ loops: [] }); }
        this.steps.push({ picture: this.picture, backdrop: null, cutouts: [], keepBlack: /^b/i.test(String(args[1] ?? '')) });
      } else if (drawn && op === 'pic' && args[0]) {
        // (a plain picture, the whole screen's -- `pic grafix\tuernah.pi b`, the underworld door's close-up: over the
        // room's till the next `.mix`; a cut-out (Karl at the counter, its file `@x,y`): not yet)
        const name = String(args[0]).split('\\').pop().toLowerCase(), file = this.scenes?.pictures?.[name];
        // (a cut-out -- its file `@x,y`, placed there: Karl at the Sparkasse's counter, `pic karlmit.pic b` -- on what is
        // shown; a whole picture instead of it, the cut-outs gone)
        if (file && /@\d+,\d+\.png$/.test(file)) this.cutouts.push(name);
        else if (file) { this.backdrop = name; this.cutouts = []; if (this.loops?.length) { this.loops = []; this.steps.push({ loops: [] }); } }
        // (`b`: loaded, the screen left as it is -- black after a fade out till `fade in`; else its palette on, seen at once)
        if (file) this.steps.push({ backdrop: this.backdrop, cutouts: [...this.cutouts], keepBlack: /^b/i.test(String(args[1] ?? '')) });
      } else if (drawn && op === 'big' && args[0]) {
        const a = String(args[0]), stem = a.replace(/^!/, '').replace(/\\/g, '/').split('/').pop().toLowerCase();
        if (this.scenes?.anims?.[stem]) { this.bigs.push({ stem, forwards: a.startsWith('!') }); this.steps.push({ big: { stem, forwards: a.startsWith('!') } }); }
      } else if (drawn && (op === 'wait' || op === 'wa')) {
        this.bigs.push({ wait: true });
        this.steps.push({ wait: Number(args[0]) || 0 });
      } else if (drawn && op === 'fade' && /^(in|out)$/i.test(String(args[0] ?? ''))) {
        this.steps.push({ fade: String(args[0]).toLowerCase(), n: Number(args[1]) || 10 });
      } else if (drawn && op === 'black') {
        this.steps.push({ black: true });
      } else if (drawn && (op === 'grafix' || op === 'gr')) {
        this.steps.push({ grafix: true });   // (what the animations left: gone, the picture as it was -- web/app.js)
        if (this.loops?.length) { this.loops = []; this.steps.push({ loops: [] }); }   // (the `ani`s too)
      } else if (drawn && op.startsWith('me') && /steg/i.test(String(args[0] ?? ''))) {
        // (the Erlebniswelt's walkway out to a shop, drawn where the view is scrolled to -- not yet)
      } else if (drawn && op.startsWith('me') && args.length >= 6 && this.scenes?.plans?.[String(args[0]).split('\\').pop().toLowerCase().replace(/\.gra$/, '')]) {
        // (a plan -- `megaani grafix\levelmap.gra lev. etage etage 0 32 ...`, the lift's Ebene: frame `etage` of the bank,
        // a variable its value, at (0, 32) -- scenes.json plans: web/app.js roomViewNow's `plan`)
        const bank = String(args[0]).split('\\').pop().toLowerCase().replace(/\.gra$/, '');
        const val = (a) => Number(argValue(a, (n) => this.eng?.state.get(n))) || 0;
        this.steps.push({ plan: { bank, n: val(args[2]), x: Number(args[4]) || 0, y: Number(args[5]) || 0 } });
      } else if (drawn && op.startsWith('me') && args.length >= 6) {
        // (`me ani\tuer.gra tuer. 1 21 104 32 5 1 0`: cels PREFIX + N, FIRST..LAST, at (X, Y), one every TICKS retraces,
        // each drawn over what is there, never erased -- web/app.js megaLayer; a LAST of 1000 and more again, from FIRST + 1)
        const bank = String(args[0]).split('\\').pop().toLowerCase().replace(/\.gra$/, ''), first = Number(args[2]) || 0, raw = Number(args[3]) || 0, last = raw % 1000;
        const frames = [];
        for (let lap = 0; lap <= Math.min(40, Math.floor(raw / 1000)); lap += 1) for (let n = lap ? first + 1 : first; n <= last; n += 1) frames.push(`${args[1]}${n}`);
        this.steps.push({ mega: { bank, frames, x: Number(args[4]) || 0, y: Number(args[5]) || 0, ticks: Math.max(1, Number(args[6]) || 1), on: this.backdrop } });
      } else if (drawn && (op === 'kill' || op === 'ki')) {
        // (`kill N`: zone N off the hot map -- 008D:03A3; `kill hot` the one clicked, a variable's value)
        const a = String(args[0] ?? '').toLowerCase();
        const n = /^\d+$/.test(a) ? Number(a) : a === 'hot' ? this.clicks?.zone : Number(this.eng?.state.get(a)) || 0;
        if (n) this.killed.add(n);
      } else if (drawn && op === 'po' && args[0] && this.clicks) {
        // (`po s`: the pointer over the zone clicked changes -- till something else is clicked: web/app.js roomViewNow, the
        // original's; written into its `def`, every place clicked once kept the arrow -- the user's)
        this.po = { zone: this.clicks.zone, letter: String(args[0]).toUpperCase() };
      } else if (drawn && op === 'cycle' && args.length >= 4) {
        // (`cycle a b speed dir` (0EC8:396E): palette entries a..b rotated one every `speed` retraces -- the dreams'
        // water and light; till the next picture's palette: web/app.js drawIndexed)
        const [a, b, speed, dir] = args.map(Number);
        this.steps.push({ cycle: { a, b, speed: Math.max(1, speed || 1), dir } });
      } else if (drawn && op === 'color' && args.length >= 4) {
        const [n, r, g, b] = args.map(Number);   // (`color n r g b` (38EF): entry n, 6-bit)
        this.steps.push({ color: { n, rgb: [r, g, b] } });
      } else if (e.kind === 'music') {
        this.tune = e.to ?? null;          // (the tune now: song load / play / stop, the engine's)
        // (and when, in the script's order: the bed's dream starts `rftraum` once the flat has faded out, its
        // `rfindust` after the dream -- web/app.js; `out`/`wait` fading, `wait` holding the script till silent)
        this.steps.push({ tune: e.to ?? null, fade: e.fade ?? null });
      } else if ((e.kind === 'skip' || e.kind === 'unknown') && (op === 'def' || op === 'de') && args.length >= 2) {   // (`de`: ROCK.EXE reads two letters -- the Erlebniswelt's)
        const at = Number(args[0]) || 0;
        [...String(args[1])].forEach((ch, k) => { this.defs[at + k] = ch.toUpperCase(); });
        for (const [z, ch] of Object.entries(DEF_FIXES[this.room] ?? {})) if (Number(z) >= at && Number(z) < at + String(args[1]).length) this.defs[z] = ch;
      } else if (drawn && /^x/.test(op)) {
        // (an x-command, its state as it found it -- `at`, the hook's (liftCommand))
        this.steps.push({ x: { op: xName(op), args: [...args], at: e.at ?? null } });
      } else if (drawn && op === 'fx' && args.length) {
        this.steps.push({ fx: Number(args[0]) || 0, ch: Number(args[1]) || 0 });   // (a sound effect, on its channel)
      } else if (drawn && (op === 'font' || op === 'fo')) {
        this.font = { n: Number(args[0]) || 0, colour: String(args[1] ?? '').toLowerCase() };
      } else if (this.writes && e.kind === 'print' && /^v?wr\s/i.test(String(e.source ?? '').trim())) {
        // (`wr x y text`, `vwr x y parts` -- a script that writes on its screen, `writes` (the lift's Daten): at (x, y), `c`
        // centred, in the font set; vwr's parts joined as they are, a variable its value -- web/app.js roomViewNow)
        const m = /^(v?wr)\s+(c|\d+)\s+(\d+)\s+(.*)$/i.exec(String(e.source).trim());
        if (m) {
          const text = m[1].toLowerCase() === 'vwr'
            ? [...m[4].matchAll(/'([^']*)'|(\S+)/g)].map((q) => (q[1] !== undefined ? q[1] : String(this.eng?.state.get(q[2]) ?? 0))).join('') : m[4];
          const f = this.font ?? { n: 0 };
          this.steps.push({ write: { x: m[2].toLowerCase() === 'c' ? 'c' : Number(m[2]), y: Number(m[3]), text, sheet: f.n === 1 ? `1${f.colour || 'weiss'}` : (f.n === 2 || f.n === 3) && this.room === 'aufzug' ? `${f.n}:infolift` : 'white' } });   // (fonts 2 and 3 the lift's LCD, in its own entries: "ETAGE GESPERRT")
        }
      } else if (e.kind === 'print' && e.text) texts.push(e.raw ?? e.text);
      else if (e.kind === 'navigate') {
        this.go = goOf(e.target);
        // (out into the corridor where the script says -- the LBS-Zentrale's three ways out, `se gangx 80`: before
        // the Sparkasse)
        const st = this.eng?.state;
        if (this.go?.corridor && st) this.go.at = { etage: Number(st.get('etage')) || 0, x: Number(st.get('gangx')) || 0, y: Number(st.get('gangy')) || 0, d: Number(st.get('gangd')) || 0 };
      }
      else if (e.kind === 'call' && !e.inline && String(e.target?.[0] ?? '').toLowerCase() === 'welt') {
        const k = String(e.target[1] ?? '').toLowerCase(), scene = this.data.rooms?.[k];
        // (not one played as a job and come back from -- Erika's puzzles: its `scene:` job, vr/scenejob.js)
        if (!Object.hasOwn(SCENE_JOBS, k) && scene?.body?.some((n) => n.op === 'if' && String(n.condition?.source || '').trim().toLowerCase() === 'init')) this.go = { room: k };
      }
    }
    return texts;
  }

  /** The zone at screen pixel (x, y), or 0. */
  zoneAt(x, y) {
    // (a panorama's x on its whole width: the panel's hot map -- web/app.js zoneAt)
    const part = Math.floor(x / 320), name = part ? this.hotParts?.[part] : this.hot, zones = name && hotZones(this.hots, name);
    if (!zones || x < 0 || y < 0 || y >= 200) return 0;
    const z = zones[Math.floor(y / 2) * 160 + Math.floor((x - 320 * part) / 2)] || 0;
    if (this.killed.has(z)) return 0;
    // (a person's zone live only while they are there -- web/app.js zoneAt: Scotty in the Drohnenwerkstatt 15..20 o'clock)
    const line = (this.data.rooms?.[this.room]?.presence?.cels || []).find((c) => c.hotspot === z);
    return line && !this.holds(line.parsed) ? 0 : z;
  }

  /** The pointer's letter over zone `z` (N where none is given). */
  letter(z) { return z ? (this.po?.zone === z ? this.po.letter : this.defs[z] ?? 'N') : null; }

  /** Zone `z` clicked at (x, y): its handler run -- { text: the last it printed, or null; talk: the conversation it
   *  starts (pending's entry: character, dialogue, label), or null -- the script held there till resume }. */
  click(z, x, y) {
    if (!this.eng || !z) return null;
    this.sync();
    const s = this.eng.state;
    s.set('hot', z); s.set('mausx', Math.round(x)); s.set('mausy', Math.round(y));
    const n = this.clicks?.zone === z ? this.clicks.n + 1 : 1;
    this.clicks = { zone: z, n };
    if (this.po?.zone !== z) this.po = null;   // (another clicked: its `po` gone)
    for (let k = 1; k <= 9; k += 1) s.set(`cnt${k}`, n === k ? 1 : 0);
    this.eng.pending.length = 0;
    this.bigs = [];
    return this.outcome(this.read(this.eng.run(this.room, `hot${z}`, { pause: true })));
  }

  /** A corridor's walker met -- its click or bump script (rooms.json `floorNN-MM`, a person's own `` `schurk `` run
   *  inline): its `if hot1` run on a fresh copy of the game state, as ROCK.EXE's (05FD:0DE1 -- web/app.js walkerMeet);
   *  what it leads to as click's, the conversation's end resume. */
  meet(script) {
    this.enter(null);
    if (!this.data.rooms?.[script]) return null;
    this.room = script; this.eng = this.engine();
    // (its zone: a walker's 1; a corridor record's its own -- the stairs' 6, vr/main.js stairsTalk)
    const hot = this.data.rooms[script].hot ?? 1;
    this.eng.state.set('hot', hot);
    return this.outcome(this.read(this.eng.run(script, `hot${hot}`, { pause: true })));
  }

  /** A key typed while the keyboard is the room's (`keyena 0`: keysOwn) -- the script run on it, no zone, its `if key'O`
   *  true for that key: the Kapelle's organ, OBERTONVISION, as ROCK.EXE runs a scene on a key (the user's). */
  key(k) {
    if (!this.eng || !k) return null;
    if (this.eng.suspended) return null;   // (waiting on a conversation or a job: not now)
    this.sync();
    this.eng.state.set('hot', 0);
    this.eng.pending.length = 0;
    this.bigs = [];
    return this.outcome(this.read(this.eng.run(this.room, 'key', { pause: true, keys: [String(k)] })));
  }

  /** What a job the script waits for reads, as the script left it: the variables named (the room's copy). */
  get(name) { return this.eng?.state.get(String(name).toLowerCase()); }

  /** The job played (or given up): its result written (BBACK_1.., BREAK -- as web/app.js playRoomGame), the script on
   *  from there -- the conversation it leads to, the pay. */
  finishGame(result) {
    if (!this.eng?.suspended) return { text: null, talk: null };
    jobDone(this.eng, result);   // (the door: the round not started -- shared/engine.js)
    delete this.eng.suspended.minigame;
    return this.resume();
  }

  /** The script carried on after a conversation (click's `talk`): as click's. */
  resume() {
    if (!this.eng?.suspended) return { text: null, talk: null };
    this.sync();
    // (no zone from here on, HOT -1, and the clicks counted anew -- the room entered again: shared/engine.js resume)
    // (resume returns how it ended, not the trace: what it did, the trace's entries since)
    this.clicks = null;
    const from = this.eng.trace.length;
    this.eng.resume();
    return this.outcome(this.read(this.eng.trace.slice(from)));
  }

  outcome(texts) {
    this.commit();
    const talk = this.eng.suspended && !this.eng.suspended.minigame ? this.eng.pending[this.eng.pending.length - 1] ?? null : null;
    this.eng.pending.length = 0;
    const go = talk ? null : this.go ?? null;   // (held at a conversation: where it goes, after it)
    const { picture, tune } = this;
    // (the `big`s as the game plays them (web/app.js screenIntro): each group before a `wait` last queued first, and
    // backwards without `!` -- the underworld door's monitor rising, `big ani\tuernah`)
    const anims = []; let group = [];
    for (const b of this.bigs) { if (b.wait) { anims.push(...group.reverse()); group = []; } else group.push(b); }
    anims.push(...group.reverse());
    const steps = this.steps ?? [];
    if (this.eng) this.eng.clockNotes = [];   // (none left over for another run's trace)
    this.go = null; this.picture = undefined; this.tune = undefined; this.bigs = []; this.steps = [];
    const minigame = this.eng.suspended?.minigame;   // (a job to play: its number -- finishGame then)
    return { text: texts.length ? texts[texts.length - 1] : null, talk, go, picture, tune, backdrop: this.backdrop, cutouts: [...(this.cutouts ?? [])], anims, steps, minigame,
      parts: [...(this.parts ?? [])], loops: [...(this.loops ?? [])] };   // (picture, tune: undefined unchanged)
  }

  /** The conversation a pending entry names, resolved as the scene does (web/app.js resolveQueued): a key, or a pool
   *  (`random`, `gang`: drawn by the stage), a leading digit a prefix, `..\who\what` another's -- or null. */
  resolveTalk(e) {
    const D = this.data.dialogues ?? {};
    if (D[e.key]) return e.key;
    let who = e.character, what = e.dialogue;
    const rel = /^\.\.[\\/]([^\\/]+)[\\/](.+)$/.exec(what);
    if (rel) [, who, what] = rel;
    if (/^(random|gang)$/.test(what)) return poolKey(what, this.eng.state, D);
    what = what.replace(/^\d+/, '');
    return D[`${who}/${what}`] ? `${who}/${what}` : null;
  }

  /** The room's copy of the game state, for its conversations (what they set the script's to read on; the game's at
   *  the conversation's end, resume's commit). */
  get talkState() { return { get: (v) => this.eng.state.get(v), set: (v, x) => this.eng.state.set(v, x) }; }
}
