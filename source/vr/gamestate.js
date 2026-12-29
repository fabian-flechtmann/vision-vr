// The VR corridor's game state: the game's own variable table -- the savegame's 103 variables (saves.json `template`,
// 14 of them text: `vorname$`, `beruf$`, `gang$`...), as the workbench's (shared/engine.js State) -- kept in the browser
// (localStorage). A fresh one is a new game after Max's quiz: init.par's start-state block (`if INIT` / `if tom4=1`)
// run by the workbench's engine, as its "skip the intro" and tools/storyline.mjs do (stufe 0, money 0, kalorie 1200,
// tag 1, 12:30, the name init.par gives an empty one: Donald Duck). The snack machine, the conversations and the
// walkers read and write it; the page shows it (Ctrl+G: every variable, editable, what just changed lit -- bindPanel). Not kept for now (the user's): every visit a new game -- the one kept from before
// cleared. docs/vr-gamestate.md.

import { Engine } from '../shared/engine.js';
import { parseSave } from '../shared/savefile.js';
import { OWN_VARS, migrateValues } from '../shared/ownvars.js';
import { grouped, groupOf } from '../shared/vargroups.js';
import { WO_VARS, woValue } from '../shared/whereabouts.js';
import { noteOn, noteProgress } from '../shared/maxhints.js';

const KEY = 'dejavu.vr.state';
const listeners = new Set();
let names = [];                          // the table's names, lower case, in its order
const text = new Set();                  // its text variables (`$`)
let values = new Map();
let fresh = new Map();                   // a new game's -- VR's: the original's with VR's own changes (init's `changes`)
let original = new Map();                // the original's new game, as init.par leaves it

/** init.par's start state: its `if tom4=1` block under `if INIT`, run on a cleared table. */
function newGame(data) {
  const eng = new Engine(data);
  let block = null;
  const walk = (nodes, under) => {
    for (const n of nodes || []) {
      if (n.op !== 'if') continue;
      const src = (n.condition?.source || '').trim().toLowerCase();
      if (src === 'tom4=1' && under && !block) block = n.then;
      walk(n.then, under || src === 'init');
      walk(n.else, under || src === 'init');
    }
  };
  walk(data.rooms?.init?.body, false);
  if (block) eng.runBody(block, 'vr new game');
  return new Map([...eng.state.vars].filter(([k]) => names.includes(k)));
}

const keep = () => {};                   // (nothing kept between visits, for now -- the user's)
const tell = (changes) => { for (const f of listeners) f(changes); };

/** Ready: `data` { rooms, dialogues, saves } (the exported JSON): a new game. `changes(fresh)`: VR's own to it
 *  ({ name: value }). */
export function init(data, { changes = null } = {}) {
  template = data.saves?.template || [];
  // (the original's table, and ours besides it -- the courier's and Alma Atta's own: shared/ownvars.js -- saved by name)
  names = [...template.map((v) => v.name.toLowerCase()), ...OWN_VARS.map(([n]) => n.toLowerCase())];
  for (const v of template) if (v.string) text.add(v.name.toLowerCase());
  fresh = newGame(data);
  original = new Map(fresh);
  for (const [k, v] of Object.entries(changes?.(fresh) ?? {})) if (fresh.has(k)) fresh.set(k, v);
  values = new Map(fresh);
  try { localStorage.removeItem(KEY); } catch { /* (private mode) */ }   // (what an earlier visit kept: gone -- each visit new)
  keep();
  tell(null);
}

/** A value (0 or '' for one not in the table). */
export function get(name) { const k = String(name).toLowerCase(); if (Object.hasOwn(WO_VARS, k)) return woValue(k, get); return values.has(k) ? values.get(k) : (text.has(k) ? '' : 0); }   // (`...wo`: ours, worked out -- shared/whereabouts.js)

/** Sets a value -- a text variable's as text, the others a whole number -- keeps it, and tells the listeners. */
export function set(name, value) {
  const k = String(name).toLowerCase();
  const v = text.has(k) || k.endsWith('$') ? String(value ?? '') : Math.round(Number(value) || 0);
  if (values.get(k) === v) return;
  const was = values.get(k);
  values.set(k, v);
  keep();
  tell({ [k]: [was, v] });
  if (noteOn(k)) noteProgress(get, set, k);   // (the story's step changed: Max's MAXSTAND, MAXFORT -- shared/maxhints.js)
}

/** Everything at once (a save's `values`, names in any case; the game's `@` padding cut): the rest a new game's. A
 *  save from before our own variables -- the original's STAND.n, an older one of ours -- migrated first
 *  (shared/ownvars.js migrateValues; `rounds` the courier achievement's record, if the save has it). */
export function load(given0, rounds = null) {
  const given = migrateValues(given0, rounds);
  const changes = {};
  for (const k of names) {
    const raw = Object.entries(given).find(([n]) => n.toLowerCase() === k)?.[1];
    let v = raw === undefined ? fresh.get(k) : raw;
    if (typeof v === 'string' && k !== 'know$') v = v.split('@')[0];
    if (!text.has(k)) v = Math.round(Number(v) || 0);
    if (values.get(k) !== v) changes[k] = [values.get(k), v];
    values.set(k, v);
  }
  keep();
  tell(changes);
}

/** The saves -- files only, on disc (the user's: nothing lost with another browser). Saved as the workbench's JSON
 *  (web/app.js exportState: `{ values: {NAME: value}, room }`, `room` the room you were in, if any); loaded from that
 *  or from the original's own `SAVE/STAND.n` (shared/savefile.js parseSave, tools/vision/savegame.py: the 103 variables after
 *  a preamble, NAME CRLF and its value -- a number two bytes, a text its width, then CRLF). */
let template = [];
/** The original's `STAND.n` read (shared/savefile.js): its values, or null (not one). */
const parseStand = (bytes) => parseSave(bytes, template);
/** The scene a STAND.n was saved in (null: the corridor): ROCK.EXE's save (026E:1569..1694) writes DS:17CC -- set
 *  by the scene runner (0EC8:0140), cleared by the corridor (05FD:007D) -- as its first byte, and the scene's file
 *  name, DS:15C1 (0EC8:0121), as its last 45 (a Pascal string, `19091201.PAR`); loading runs that scene again from
 *  its INIT, else the corridor at `etage` / `gangx` / `gangy` (026E:171D..1766). */
function standScene(bytes) {
  if (!bytes[0] || bytes.length < 45) return null;
  const at = bytes.length - 45, n = Math.min(44, bytes[at]);
  const name = String.fromCharCode(...bytes.subarray(at + 1, at + 1 + n)).toLowerCase();
  return /^[a-z0-9_`]+\.par$/.test(name) ? name.slice(0, -4) : null;
}
/** A save file's bytes read -- the workbench's JSON or the original's STAND.n -- not yet applied: `{ values, room,
 *  talk, achievements, tune, view, notebook }` (`values` for load(), once the place you are in is left: vr/main.js loadSave -- leaving a
 *  room writes its script's variables back, and they would come over the save's, the user's). Throws if it is neither. */
export function loadFile(bytes) {
  const stand = parseStand(bytes);
  if (stand) return { values: stand, room: standScene(bytes), talk: null, achievements: null, tune: undefined, notebook: null };
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  const vals = obj.values || obj;
  if (!vals || typeof vals !== 'object') throw new Error('no values in it');
  return { values: vals, room: obj.room ?? null, talk: obj.talk ?? null, achievements: obj.achievements ?? null, tune: obj.tune, view: obj.view ?? null, notebook: obj.notebook ?? null };   // (view: where you stood and looked -- vr/main.js restoreView; notebook: the Notizbuch's lines, shared/notebook.js)
}
/** A save's file name: vision-<first name>-<last name>-stufe<N>-<ddd>-<hhmmss>.json -- the names as typed, the game's
 *  `@` padding cut, what a file name cannot hold dropped, spaces as dashes; the chapter (`stufe`), the game's day
 *  (`tag`, three digits, past 999 as it is) and its clock (`st`, `minute`, `sekunde`). One already saved this visit
 *  the same: a second on, the clock carried, till it is free -- the name's only, not the game's (the user's; what is
 *  on the disk the page cannot see: the browser's own " (1)" there). */
const savedNames = new Set();
function saveName() {
  const two = (n) => String(n).padStart(2, '0'), num = (n) => Math.max(0, Math.trunc(Number(get(n)) || 0));
  const part = (n) => String(get(n) || '').split('@')[0].trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '').replace(/\s+/g, '-') || 'x';
  const head = `vision-${part('vorname$')}-${part('name$')}-stufe${num('stufe')}`;
  let t = ((num('tag') * 24 + num('st')) * 60 + num('minute')) * 60 + num('sekunde');
  const at = (t) => { const s = t % 60, m = Math.floor(t / 60) % 60, h = Math.floor(t / 3600) % 24, d = Math.floor(t / 86400);
    return `${head}-${String(d).padStart(3, '0')}-${two(h)}${two(m)}${two(s)}.json`; };
  while (savedNames.has(at(t))) t += 1;
  savedNames.add(at(t));
  return at(t);
}
/** The game as it stands, saved to a file (downloaded): the workbench's JSON. */
export function saveFile(room = null, talk = null, extra = {}) {   // (talk: a conversation in progress -- vr/main.js talkSnapshot; extra: the achievements, vr/achievements.js toSave; /web ignores both)
  const vals = {};
  for (const k of names) vals[k.toUpperCase()] = values.get(k);
  // (version 2: the room by its script, the state alone -- loading builds nothing from the door you came in by, as the
  // original's STAND.n keeps only the scene's name; older files load the same way)
  const blob = new Blob([JSON.stringify({ version: 2, values: vals, ...(room ? { room } : {}), ...(talk ? { talk } : {}), ...extra }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = saveName();
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/** A file picked (an <input type=file>'s first) read and loaded: `then({ room })` after, `fail(err)` if not a save. */
export function pickFile(input, then, fail) {
  input.onchange = async () => {
    const file = input.files[0]; input.value = '';
    if (!file) return;
    // (only the reading is the file's: what the page does with it after -- the game ended, the save's put in -- its own,
    // a bug there not "not a save")
    let read;
    try { read = loadFile(new Uint8Array(await file.arrayBuffer())); } catch (err) { fail?.(err); return; }
    then(read);
  };
  input.click();
}

/** The original's new game, every variable as init.par leaves it (Stufe 0, the card for 8 and 34) -- the G panel's New
 *  game, with the intro (the user's). */
export function resetOriginal() { load(Object.fromEntries(original)); }

/** The table: [{ name, value, text }], in its order. */
export function all() { return names.map((n) => ({ name: n, value: values.get(n), text: text.has(n) })); }

/** `f(changes)` on every change: { name: [before, after] }, or null for everything. */
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }

/** The panel (`root`, shown and hidden with Ctrl+G): a filter, a new game, a save to a file and one loaded (the workbench's
 *  JSON -- e.g. data/webtest/ -- or the original's STAND.n), then every variable, editable; what changed lit for a while, the last first. */
export function bindPanel(root, { newGame = null, loaded = null, talk: talkNow = null, room: roomNow = null, extra = null } = {}) {
  root.innerHTML = `<div class="gs-head"><b>Game state</b> <span class="gs-note">Ctrl+G: close</span></div>
    <div class="gs-tools"><input class="gs-filter" placeholder="filter (name or value)"><label><input type="checkbox" class="gs-set"> set only</label></div>
    <div class="gs-tools"><button class="gs-new" title="as the original starts one: init.par's start state, the intro, the Pier">New game</button>
      <button class="gs-save" title="the game as it stands, to a file (the workbench's JSON)">Save file…</button>
      <button class="gs-load" title="a save: the workbench's JSON or the original's SAVE/STAND.n">Load file…</button><input type="file" class="gs-file" hidden></div>
    <div class="gs-changed"></div><table class="gs-table"></table>`;
  const $ = (c) => root.querySelector(c), table = $('.gs-table'), filter = $('.gs-filter'), only = $('.gs-set'), changed = $('.gs-changed');
  const lit = new Map();                 // name -> when it changed
  const recent = [];                     // the last changes, newest first: [name, before, after]
  const rows = new Map();
  const heads = [];                      // (the group and part rows: [tr, its names] -- hidden when none of theirs shows)
  const build = () => {
    table.innerHTML = ''; rows.clear(); heads.length = 0;
    const isText = new Map(all().map((v) => [v.name, v.text]));
    // (story, jobs, shared -- each in its parts: shared/vargroups.js, the workbench's panel too)
    const head = (text, cls, names) => { const tr = document.createElement('tr'), td = document.createElement('td'); td.colSpan = 2; td.className = cls; td.textContent = text; tr.append(td); table.append(tr); heads.push([tr, names]); };
    for (const [group, parts] of grouped([...isText.keys()])) {
      const names = parts.flatMap(([, n]) => n);
      if (!names.length) continue;
      head(group, 'gs-group', names);
      for (const [part, partNames] of parts) {
        head(part, 'gs-part', partNames);
        for (const name of partNames) {
          const tr = document.createElement('tr'), td = document.createElement('td'), input = document.createElement('input');
          td.textContent = name; td.title = groupOf(name).note; input.type = isText.get(name) ? 'text' : 'number'; input.step = '1';
          input.addEventListener('change', () => set(name, input.value));
          const cell = document.createElement('td'); cell.append(input); tr.append(td, cell); table.append(tr);
          rows.set(name, { tr, input });
        }
      }
    }
  };
  const show = () => {
    const f = filter.value.trim().toLowerCase(), now = performance.now();
    for (const [name, { tr, input }] of rows) {
      const v = get(name);
      if (document.activeElement !== input) input.value = v;
      const hit = !f || name.includes(f) || String(v).toLowerCase().includes(f);
      tr.hidden = !hit || (only.checked && (v === 0 || v === ''));
      tr.classList.toggle('gs-lit', now - (lit.get(name) ?? -1e9) < 4000);
    }
    for (const [tr, names] of heads) tr.hidden = names.every((n) => rows.get(n)?.tr.hidden);
    changed.innerHTML = recent.length ? `<div class="gs-note">changed:</div>${recent.map(([n, a, b]) => `<div><b>${n}</b> ${esc(a)} → ${esc(b)}</div>`).join('')}` : '';
  };
  const esc = (v) => String(v ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).slice(0, 40);
  onChange((changes) => {
    if (!changes) { build(); show(); return; }
    const now = performance.now();
    for (const [n, [a, b]] of Object.entries(changes)) { lit.set(n, now); recent.unshift([n, a, b]); }
    recent.length = Math.min(recent.length, 8);
    if (!root.hidden) show();   // (hidden: drawn when opened -- not its 103 rows every game second)
  });
  filter.addEventListener('input', show); only.addEventListener('change', show);
  // (a new game as the original's -- its variables, its intro, the Pier: `newGame`, the page's; else the state alone)
  $('.gs-new').addEventListener('click', () => { if (confirm('A new game, as the original starts one: every variable as it sets them, the intro, the Pier?')) { if (newGame) newGame(); else resetOriginal(); } });   // (newGame: the page's -- the game being played ended first, then the new one's values: vr/main.js endSession)
  $('.gs-save').addEventListener('click', () => saveFile(roomNow?.() ?? null, talkNow?.() ?? null, extra?.() ?? {}));
  $('.gs-load').addEventListener('click', () => pickFile($('.gs-file'), (r) => loaded?.(r), (err) => alert(`not a save: ${err.message}`)));
  // (the lit rows fade: redrawn each second while it is open, no timer while shut -- the user's)
  let fading = null;
  const open = (on) => {
    root.hidden = !on;
    clearInterval(fading); fading = null;
    if (on) { show(); fading = setInterval(show, 1000); }
  };
  build(); show();
  return { toggle: () => open(root.hidden), close: () => open(false) };
}
