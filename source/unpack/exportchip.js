// What the page's chip plays (vr/opldriver.js): the songs as FXDRIVER loads them, the `fx` table, BERUFE.EXE's
// effects and the rooms' keys -- game/sfx/chip.json. Ported from tools/exportchip.py (the fields described there).

import { path } from './files.js';
import * as music from './vision/music.js';
import { soundList } from './extractberufe.js';

// ROCK.EXE DS:0411: volume, bend, instrument, note per entry
const FX = { 10: [127, 32, 21, 88], 30: [127, 32, 34, 72], 31: [127, 32, 35, 0],
  34: [127, 32, 38, 67], 44: [127, 32, 40, 0], 45: [127, 32, 41, 24] };
// the rooms that play notes, and the song whose instruments they play (loaded before `keyena 0`)
const ROOMS = { kapelle: 'rfkapgut', musik: 'rfunterw' };
const SONGS = ['rfindust', 'rfintro', 'rfjobmus', 'rfkaboes', 'rfkapgut', 'rflbsbig', 'rflbskln', 'rftraum', 'rfunterw',
  'rfwohnen', 'rockinv', 'rockman', 'rockout', 'rocktris'];
const ROWS = 64;

/** Python's int(): an int, a float truncated, a bool, or a string of digits (else null: ValueError). */
const pyInt = (a) => {
  if (typeof a === 'number') return Math.trunc(a);
  if (typeof a === 'boolean') return +a;
  const m = /^\s*([+-]?\d+(?:_\d+)*)\s*$/.exec(String(a));
  return m ? parseInt(m[1].replace(/_/g, ''), 10) : null;
};

/** `{key: [[voice, instrument, volume, bend, note], ...]}`: the `so fx` calls under each `if key'X`. */
export function keymap(room) {
  const out = {};
  const walk = (nodes, key) => {
    for (const node of nodes || []) {
      if (node.op === 'if') {
        let found = key;
        for (const group of (node.condition || {}).groups || []) {
          for (const term of group) {
            const t = term.term || {};
            if (t.kind === 'key') found = t.key;
          }
        }
        walk(node.then || [], found);
        walk(node.else || [], key);
        continue;
      }
      const args = node.args || [];
      if (key && node.op === 'so' && args.length === 6 && String(args[0]).toLowerCase() === 'fx') {
        const call = args.slice(1).map(pyInt);
        if (!call.includes(null)) (out[key] ||= []).push(call);
      }
    }
  };
  walk(room.body || [], null);
  return out;
}

function songPath(out, song) {
  for (const base of ['SONGS', 'ROCKDATA/songs']) {
    const p = path.join('raw', base, `${song}.cmf`);
    if (out.isFile(p)) return p;
  }
  return null;
}

/** BERUFE.EXE's effects, `D415(channel, n)`: entry n of its table at DS:1E8A, (timbre, note) (extractberufe's list). */
async function berufeFx(repo) {
  const out = {};
  for (const [name, , timbre, note] of await soundList(repo)) {
    const m = /^fx(\d+)/.exec(name);
    if (m) out[m[1]] = [timbre, note];
  }
  return out;
}

/** A module as the driver holds it. */
function song(mod) {
  // (the order as music.js reads it, and the end marker: the LBS jingles have none, ended here they play once)
  const order = [...mod.order, 99];
  const patterns = [];
  for (const evs of mod.patterns) {
    let rows = ROWS;
    for (const e of evs) if (e.channel === 0 && e.note === 1 && e.tick < rows) rows = e.tick;   // (the first such row)
    patterns.push({ rows, events: evs.map((e) => [e.tick, e.channel, e.note, e.instrument, e.velocity, e.field]) });
  }
  const voices = [];
  for (let i = 0; i < mod.instruments.length; i++) voices.push({ operators: mod.oplVoice(i).operators });
  return { speed: mod.speed, divisor: music.SONG_DIVISOR[mod.name.toLowerCase()] ?? 177, order, patterns, voices };
}

// (JSON with its keys sorted, as Python's sort_keys)
const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);

export async function exportChip(out, ctx) {
  const log = ctx.log || (() => {});
  const file = path.join('game', 'sfx', 'chip.json');
  const rooms = out.json(path.join('game', 'rooms.json'));
  const res = { songs: {}, fx: Object.fromEntries(Object.entries(FX).map(([n, e]) => [n, [...e]])), rooms: {}, berufeFx: await berufeFx(ctx.repo) };
  for (const [i, name] of SONGS.entries()) {
    const p = songPath(out, name);
    if (!p) { log(`${name}.cmf not found, skipped`); continue; }
    res.songs[name] = song(new music.Module(out.read(p), name));
    ctx.progress?.((i + 1) / (SONGS.length + 1));
  }
  for (const [name, sng] of Object.entries(ROOMS)) {
    if (!(name in rooms)) continue;
    const keys = keymap(rooms[name]);
    res.rooms[name] = { song: sng, keys: Object.fromEntries(Object.keys(keys).sort().map((k) => [k, { group: keys[k].map((c) => String(c[0])).join(','), calls: keys[k] }])) };
    log(`${name}: ${Object.keys(keys).length} keys on ${sng}`);
  }
  const text = JSON.stringify(sortKeys(res));
  out.write(file, text);
  log(`${file}: ${Object.keys(res.songs).length} songs, ${Object.keys(res.fx).length} effects, ${Math.floor(new TextEncoder().encode(text).length / 1024)} KB`);
  // (the old notes' files, before the chip)
  for (const p of out.paths(path.join('game', 'sfx', 'notes'))) out.delete(p);
}
