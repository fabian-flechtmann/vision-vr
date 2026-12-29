// Two side jobs given variables of their own (the user's, 2026-12-18; README "Changed from the original"): Rita's
// courier job and Alma Atta's cleaning job shared the story's -- the courier `puzzle` (its counter) and `zeit` (its
// deadline), Alma `ata`, `putz` and `zeit` -- and the story reuses those: `puzzle` at Stufe 5..7, `ata` for the
// androids and `putz` for the molecule at Stufe 7 (the U-boat sets both to 0 on the way down), `zeit` the other job's
// clock. So the courier's pickups at Celal's and Scotty's turned up again at Stufe 5 and 6, its rounds were gone with
// Stufe 4, and Alma's job was reset and then shut at Stufe 7 (tools/varthreads.py finds such places).
//
// Applied once to the game's data as an engine first sees it (shared/engine.js Engine), in place -- the scripts and
// the conversations the pages and the tools run:
//   - the courier (shared/courier.js, its variables and what they mean): `puzzle` -> `kurier`, `zeit` -> `kurzeit` in
//     each block of its scripts (the nearest `if` checking `stufe` round a courier conversation, else the innermost
//     one), its conversations' rules, its people's presence; at Rita's desks the time a delivery took, `tom5`, ->
//     `kurdauer`, and her presence at the Kurierdienst by `kurier` (it read `tom`, set from `puzzle`); its blocks open
//     from Stufe 4 on (`stufe=4` -> `stufe>3`; not the lift's call that gives the job, Stufe 4's). The story asks the
//     courier, not a copy: its checks at Stufe 4 on the courier's progress (`stufe=4 and puzzle>6`, the second
//     delivery done: six people's lines) read `kurier`; `puzzle` is the story's alone. Knister's `set robot 4` only at
//     Stufe 4.
//   - Alma Atta: `ata` -> `almaata`, `putz` -> `almaputz`, `zeit` -> `almazeit` in her rooms (the hairdresser, her
//     flat), her conversations' rules and her presence.
// The new variables are the game's own besides the original's table (State, vr/gamestate.js: saved by name in our
// saves, not in the original's STAND.n), with `ownformat` saying which of these changes a save has; one from before is
// migrated as it is loaded (migrateValues). shared/vargroups.js sorts every variable into story, jobs and shared.

import { parseCondition } from '../unpack/vision/script.js';
import { COURIER_VARS } from './courier.js';
import { JOB_VARS, PAUSED, reworkJobs } from './jobs.js';
import { holdPeople } from './whereabouts.js';
import { PROGRESS_VARS, storyStep } from './maxhints.js';

/** Which of these changes our saves have: 1 the two jobs' own variables, the story's `puzzle` a copy of the courier's
 *  at Stufe 4; 2 no copy, the courier's `kurdauer`; 3 Tom's own (`tomspiel`), the jobs as rounds (shared/jobs.js: no
 *  park after round 5, Filo Fax's, Slowgan's and Erika's rounds) -- a save without `ownformat`: 1 if it has `kurier`,
 *  else 0. */
export const OWN_FORMAT = 3;
export const ALMA_VARS = [['ALMAATA', 0], ['ALMAPUTZ', 0], ['ALMAZEIT', 0]];
/** Tom Longplay's games hall: how far you are with him -- 0 not met, 2..4 met (Logical not won), 5 a level won (his
 *  invitation), 6 in his club (the Schattenspiel). It was `alex`, the underworld's too (Arthur's lolli, the android
 *  Alex, the U-boat's reset on the way down: Tom forgot you after the underworld) -- the user's. */
export const TOM_VARS = [['TOMSPIEL', 0], ['TOMGELD', 0]];   // (TOMGELD: his hush money paid, once -- shared/conversation.js FIXES 'tom/schatint')
/** Ours, besides the original's 103: [name, its value in a new game]. */
export const OWN_VARS = [...COURIER_VARS, ...ALMA_VARS, ...TOM_VARS, ...JOB_VARS, ['OWNFORMAT', OWN_FORMAT], ...PROGRESS_VARS];   // (Max's: last, after what they are read from -- shared/maxhints.js)
const TOM = { alex: 'tomspiel' };
const TOM_ROOMS = ['spielo', '27400303'];
const TOM_TALKS = ['tom/spielnac'];

const COURIER_TALK = /^(rita\/\d?(kurir|machjob)|[a-z]+\/kurri)/;   // (`2kurirang`: her call in the lift)
const COURIER = { puzzle: 'kurier', zeit: 'kurzeit' };
const ALMA = { ata: 'almaata', putz: 'almaputz', zeit: 'almazeit' };
const ALMA_ROOMS = ['29200703', 'friseur'];
// (and one condition elsewhere: Klefisch's offers in the LBS-Zentrale, hers while she is not done -- tools/exportgame.py CHANGED_CONDITIONS)
const ALMA_CONDS = { '34200300': /\bputz#2\b/i };
const ALMA_TALKS = ['putze/putz2int', 'klefisch/dreiverm'];
const COURIER_TALKS = ['rita/kurirjob', 'rita/machjob', 'rita/kurirang', 'robert/kurri4a', 'sensible/kurri4b'];
const COURIER_STAY = new Set(['aufzug']);   // (the lift's call that gives the job: Stufe 4's, not opened)
const RITA_DESKS = new Set(['19091201', '16251200']);   // (the Kurierdienst, her flat: she pays, the time it took)
const DESK = { ...COURIER, tom5: 'kurdauer' };
const STORY_ON_COURIER = { puzzle: 'kurier' };          // (the story's checks at Stufe 4 on the courier's progress)

const done = new WeakSet();   // (rooms and dialogues each once, whichever comes first -- an engine of rooms alone, vr/scenejob.js)

/** `text` with each variable of `map` renamed (whole words, any case). */
function renameText(text, map) {
  let out = String(text);
  for (const [a, b] of Object.entries(map)) out = out.replace(new RegExp(`\\b${a.replace('$', '\\$')}\\b(?!\\$)`, 'gi'), b);
  return out;
}
/** A parsed condition's names renamed, in place. */
function renameCond(cond, map) {
  if (!cond) return;
  for (const g of cond.groups ?? []) for (const t of g) {
    const term = t.term ?? {};
    for (const side of ['left', 'right', 'name']) if (typeof term[side] === 'string' && map[term[side].toLowerCase()]) term[side] = map[term[side].toLowerCase()];
  }
  if (typeof cond.source === 'string') cond.source = renameText(cond.source, map);
}
/** `stufe=4` -> `stufe>3` in a condition (parsed and its text), in place. */
function widenCond(cond) {
  if (!cond) return;
  for (const g of cond.groups ?? []) for (const t of g) {
    const term = t.term ?? {};
    if (term.kind === 'compare' && String(term.left).toLowerCase() === 'stufe' && term.op === '=' && term.right === 4) { term.op = '>'; term.right = 3; }
  }
  if (typeof cond.source === 'string') cond.source = cond.source.replace(/stufe\s*=\s*4/gi, 'stufe>3');
}
/** Every node of `nodes` (and theirs) renamed by `map`, in place. */
function renameNodes(nodes, map) {
  for (const n of nodes ?? []) {
    if (!n || typeof n !== 'object') continue;
    if (n.condition) renameCond(n.condition, map);
    if (n.kind === 'assign') {
      if (typeof n.variable === 'string' && map[n.variable.toLowerCase()]) n.variable = map[n.variable.toLowerCase()];
      if (typeof n.value === 'string' && map[n.value.toLowerCase()]) n.value = map[n.value.toLowerCase()];
      if (Array.isArray(n.args)) n.args = n.args.map((x) => (typeof x === 'string' && map[x.toLowerCase()] ? map[x.toLowerCase()] : x));
    }
    if (typeof n.source === 'string' && (n.kind === 'assign' || n.op === 'if')) n.source = renameText(n.source, map);
    renameNodes(n.then, map); renameNodes(n.else, map); renameNodes(n.body, map);
  }
}
const mentionsStufe = (cond) => (cond?.groups ?? []).some((g) => g.some((t) => String(t.term?.left ?? '').toLowerCase() === 'stufe'));
const added = (line, source, extra) => ({ line, source, added: true, ...extra });
/** At Stufe 4: `stmt` (an assignment) -- wrapped in `if stufe=4`. */
const atStufe4 = (line, then) => added(line, 'if stufe=4', { op: 'if', condition: parseCondition('stufe=4'), then, else: [] });

/** The courier's blocks in `body`: the nearest `if` checking `stufe` round each of its conversations (then-side),
 *  else the innermost `if` round it. */
function courierBlocks(body) {
  const blocks = new Set();
  const walk = (nodes, path) => {
    for (const n of nodes ?? []) {
      if (!n || typeof n !== 'object') continue;
      const a = n.args ?? [];
      if (n.op === 'exec' && String(a[0]).toLowerCase() === 'dialog' && COURIER_TALK.test(`${String(a[1]).replace('!', '').toLowerCase()}/${String(a[2]).split(':')[0].toLowerCase()}`)) {
        const st = path.filter(([p, side]) => side === 'then' && mentionsStufe(p.condition)).map(([p]) => p);
        const ifs = path.map(([p]) => p);
        const b = st.length ? st[st.length - 1] : ifs[ifs.length - 1];
        if (b) blocks.add(b);
      }
      if (n.op === 'if') { walk(n.then, [...path, [n, 'then']]); walk(n.else, [...path, [n, 'else']]); }
      walk(n.body, path);
    }
  };
  walk(body, []);
  return blocks;
}
/** In a courier block, in place: `robot` set at Stufe 4 only (Knister's: Colt's thread, the story's then). */
function courierStory(nodes) {
  for (let i = 0; i < (nodes ?? []).length; i++) {
    const n = nodes[i];
    if (!n || typeof n !== 'object') continue;
    if (n.kind === 'assign' && String(n.variable).toLowerCase() === 'robot') nodes[i] = atStufe4(n.line, [n]);
    courierStory(n.then); courierStory(n.else); courierStory(n.body);
  }
}
/** Whether a condition tests `stufe=4` (parsed). */
const atStufe4Cond = (cond) => (cond?.groups ?? []).some((g) => g.some(({ term }) => term?.kind === 'compare'
  && String(term.left).toLowerCase() === 'stufe' && term.op === '=' && term.right === 4));
/** The story's checks on the courier, in place: every `if` testing `stufe=4` and `puzzle` reads `kurier`. */
function storyOnCourier(nodes) {
  for (const n of nodes ?? []) {
    if (!n || typeof n !== 'object') continue;
    if (n.op === 'if' && atStufe4Cond(n.condition) && /\bpuzzle\b/i.test(n.condition?.source ?? '')) {
      renameCond(n.condition, STORY_ON_COURIER); n.source = renameText(n.source, STORY_ON_COURIER);
    }
    storyOnCourier(n.then); storyOnCourier(n.else); storyOnCourier(n.body);
  }
}

/** The game's data (`{ rooms, dialogues }`) with the two jobs' variables their own -- once, in place. */
export function separateVars(data) {
  const rooms = data?.rooms;
  if (rooms && !done.has(rooms)) { done.add(rooms); separateRooms(rooms); reworkJobs(rooms, null); holdPeople(rooms, parseCondition); }
  const D = data?.dialogues;
  if (D && !done.has(D)) { done.add(D); separateDialogues(D); reworkJobs(null, D); }
}
function separateRooms(rooms) {
  for (const [name, R] of Object.entries(rooms)) {
    if (!R || typeof R !== 'object') continue;
    // (the courier: its blocks, the presence of its people)
    const map = RITA_DESKS.has(name) ? DESK : COURIER;
    for (const b of courierBlocks(R.body)) {
      if (!COURIER_STAY.has(name)) { widenCond(b.condition); b.source = String(b.source).replace(/stufe\s*=\s*4/gi, 'stufe>3'); }
      // (its guard and its `then` only -- its `else` the rest of the script: the lift's goes on to Sensible's Stufe 6)
      renameCond(b.condition, map); b.source = renameText(b.source, map);
      renameNodes(b.then, map);
      courierStory(b.then);
    }
    for (const c of R.presence?.cels ?? []) {
      if (/\bpuzzle\b/i.test(c.condition ?? '') && /stufe\s*=\s*4/i.test(c.condition ?? '')) {
        c.condition = renameText(c.condition, COURIER).replace(/stufe\s*=\s*4/gi, 'stufe>3');
        if (c.parsed) { renameCond(c.parsed, COURIER); widenCond(c.parsed); }
      }
    }
    // (Rita at the Kurierdienst: there at each delivery back -- its INIT copied the counter into `tom` for it)
    if (name === '19091201') {
      renameNodes((R.body ?? []).filter((n) => /^init$/i.test(n.condition?.source ?? '')), { puzzle: 'kurier' });
      for (const c of R.presence?.cels ?? []) {
        if (!/\btom=1\b/i.test(c.condition ?? '')) continue;
        c.condition = c.condition.replace(/\btom=(\d+)/gi, 'kurier=$1').replace(/stufe\s*=\s*4/gi, 'stufe>3');
        if (c.parsed) { renameCond(c.parsed, { tom: 'kurier' }); widenCond(c.parsed); }
      }
    }
    // (the story's checks on the courier's progress)
    storyOnCourier(R.body);
    // (Alma Atta: her rooms, her presence there -- and the one condition on her elsewhere)
    if (ALMA_CONDS[name]) {
      const each = (nodes) => { for (const n of nodes ?? []) { if (!n || typeof n !== 'object') continue;
        if (n.op === 'if' && ALMA_CONDS[name].test(n.condition?.source ?? '')) { renameCond(n.condition, ALMA); n.source = renameText(n.source, ALMA); }
        each(n.then); each(n.else); each(n.body); } };
      each(R.body);
    }
    // (Tom's games hall and his Schattenspielo: his `tomspiel`, not `alex`)
    if (TOM_ROOMS.includes(name)) renameNodes(R.body, TOM);
    if (ALMA_ROOMS.includes(name)) {
      renameNodes(R.body, ALMA);
      for (const c of R.presence?.cels ?? []) { c.condition = renameText(c.condition ?? '', ALMA); if (c.parsed) renameCond(c.parsed, ALMA); }
    }
  }
}
function separateDialogues(D) {
  const talk = (keys, map) => {
    for (const k of keys) for (const r of D[k]?.rules ?? []) {
      if (r.parsed) renameCond(r.parsed, map);
      if (typeof r.condition === 'string') r.condition = renameText(r.condition, map);
      if (typeof r.source === 'string') r.source = renameText(r.source, map);
      if (typeof r.variable === 'string' && map[r.variable.toLowerCase()]) r.variable = map[r.variable.toLowerCase()];
    }
  };
  talk(COURIER_TALKS, COURIER);
  talk(ALMA_TALKS, ALMA);
  talk(TOM_TALKS, TOM);
}

/** A save's values (names in any case) brought to our format (OWN_FORMAT) -- the original's STAND.n, our saves from
 *  before: a new object, or `values` itself if it is in it already. `rounds`: the courier achievement's record (a round
 *  by its counter at the pay, true in time, false late -- vr/achievements.js), where a save says no more than the
 *  story does.
 *  From none of ours (format 0) the two jobs' values are moved out of the story's variables, which keep only the
 *  story's: the courier at Stufe 4 from `puzzle` and `zeit` (its counter and clock then, the story's `puzzle` 0 there
 *  -- every promotion sets it 0, nothing else at Stufe 4); after Stufe 4 the two deliveries the story needed done
 *  (7) and the third owed (`kurzeit` -1: Rita's talk at its offer, not paid again), or further as `rounds` has them
 *  played, in time or not (the third: 10, the fourth: 14). Alma Atta before Stufe 7 from `ata`, `putz`, `zeit` (hers
 *  alone then -- the story's both 0 till the underworld; `zeit` the courier's clock too: each its copy, `zeit` itself
 *  no one's now, 0); from Stufe 7 (the U-boat's reset, the androids, the molecule) her job done if `beruf28` says it
 *  was, else not begun.
 *  From format 1: the story's `puzzle` at Stufe 4 no copy of the courier's any more (0), `kurdauer` 0.
 *  From format 2: Tom's `tomspiel` out of `alex`, a job parked after round 5 (`berufN>100`) back to 5, Slowgan's job
 *  done (`beruf31` 2) one topic done (`werbski`) and his tip kept (1). */
export function migrateValues(values, rounds = null) {
  return withProgress(migrateFormat(values, rounds));
}

/** A save from before Max's MAXSTAND (shared/maxhints.js): the story's step it is at, reached as it was saved. */
function withProgress(values) {
  const key = (n) => Object.keys(values ?? {}).find((k) => k.toLowerCase() === n);
  if (!values || key('maxstand') !== undefined) return values;
  const get = (n) => { const k = key(String(n).toLowerCase()); return k === undefined ? 0 : values[k]; };
  const n = (k) => Number(get(k)) || 0;
  return { ...values, MAXSTAND: storyStep(get), MAXFORT: (n('tag') * 24 + n('st')) * 60 + n('minute') };
}

function migrateFormat(values, rounds = null) {
  const key = (n) => Object.keys(values ?? {}).find((k) => k.toLowerCase() === n);
  const get = (n) => { const k = key(n); return k === undefined ? undefined : values[k]; };
  const has = (n) => get(n) !== undefined;
  const format = has('ownformat') ? Number(get('ownformat')) || 0 : has('kurier') ? 1 : 0;
  if (format >= OWN_FORMAT) return values;
  const num = (n) => Number(get(n)) || 0, stufe = num('stufe');
  const out = { ...values };
  const set = (n, v) => { const k = key(n); if (k !== undefined && k !== n.toUpperCase()) delete out[k]; out[n.toUpperCase()] = v; };
  const played = (r) => rounds != null && rounds[r] !== undefined;
  if (format === 0) {
    if (stufe < 4) { set('kurier', 0); set('kurzeit', 0); }
    else if (stufe === 4) { set('kurier', num('puzzle')); set('kurzeit', num('zeit')); set('puzzle', 0); }
    else { set('kurier', played(13) ? 14 : played(10) ? 10 : 7); set('kurzeit', -1); }
    if (stufe < 7) { set('almaata', num('ata')); set('almaputz', num('putz')); set('almazeit', num('zeit')); set('ata', 0); set('putz', 0); }
    else if (num('beruf28') > 0) { set('almaata', 4); set('almaputz', 2); set('almazeit', 0); }
    else { set('almaata', 0); set('almaputz', 0); set('almazeit', 0); }
    set('zeit', 0);   // (no one's now: the courier's and Alma's clocks, each its own)
  } else if (stufe === 4) set('puzzle', 0);
  if (format < 2) set('kurdauer', 0);
  // (format 3: Tom's own -- `alex` his before the underworld; after it gone with the U-boat's reset, so: in his club if
  // you played his Schattenspiel; the paused jobs unparked (every round open); Slowgan's one round as shipped Skiurlaub)
  if (format < 3) {
    set('tomspiel', stufe < 7 ? num('alex') : num('beruf13') > 0 ? 6 : 0);
    for (const n of Object.values(PAUSED)) if (num(`beruf${n}`) > 100) set(`beruf${n}`, 5);
    if (num('beruf31') > 1) { set('werbski', 1); set('beruf31', 1); }
  }
  set('ownformat', OWN_FORMAT);
  return out;
}
