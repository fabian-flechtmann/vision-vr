// The minigames (BERUFE.EXE), one tab: pick a game, set what it reads from
// ROCKVAR.DAT, start it. A game that has been ported is a module
// `web/berufe/<game>.js` (its key in games.json) exporting `port` (or a
// const named like the game); it is found when the tab loads, and runs on
// the stage. One that has not shows its screen and its assets.
// The assets are `make berufe`'s (assets/berufe/, tools/extractberufe.py).

import { explain, payouts, facts, paramMeaning, describeValue, valueName, UNDERWORLD } from './berufe/explain.js';
import { playSteps } from './steps.js';

const BASE = '../assets/berufe/';
const VARS = ['BERUF_1', 'BERUF_2', 'BERUF_3', 'PUTZ', 'VASEN', 'BBACK_2', 'BOOT', 'ALGEN'];

/** Borland's rand() (0..7FFFh); 0 always with `?rng=fixed`, for tests. */
const rand = () => (new URLSearchParams(location.search).get('rng') === 'fixed'
  ? 0 : Math.floor(Math.random() * 0x8000));

/** Ported games: `PORTS[key] = { start({ canvas, params, assets, done }) }`,
 * `done(result)` with the variables the game writes (BBACK_1.., BREAK).
 * Filled by `load` from the modules that exist. */
export const PORTS = {};

const state = { meta: null, selected: null, params: {}, result: null, stop: null, debug: {} };

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kids) e.append(k);
  return e;
};

async function load() {
  if (state.meta) return state.meta;
  try {
    const [games, banks] = await Promise.all(['games.json', 'banks.json']
      .map((f) => fetch(BASE + f).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))))));
    // One entry per game, with every N that starts it.
    const byGame = new Map();
    for (const [n, g] of Object.entries(games.games)) {
      if (!byGame.has(g.game)) byGame.set(g.game, { ...g, numbers: [] });
      byGame.get(g.game).numbers.push(Number(n));
    }
    state.meta = { games: [...byGame.values()].sort((a, b) => a.numbers[0] - b.numbers[0]), banks };
    // The ports there are: a module per game, where there is one.
    await Promise.all(state.meta.games.map(async (g) => {
      try {
        const m = await import(`./berufe/${g.game}.js`);
        const port = m.port || m[g.game];
        if (port?.start) PORTS[g.game] = port;
      } catch { /* not ported */ }
    }));
  } catch (err) {
    state.meta = { missing: String(err.message || err) };
  }
  return state.meta;
}

/**
 * Where the room scripts start a game (`exec berufe N`) and what they set
 * just before -- BERUF_1..3, PUTZ, VASEN -- as presets. A value naming a
 * variable (`beruf13`, the job's counter) is shown with what it holds now.
 * Each keeps the conditions it is under (`gate`) and the sets made only for a
 * value (`if beruf_3=5` / `set beruf_2 100` / `en`; `if beruf_2=0 and beruf11=0`: `ROUND`, with the presets as
 * they stand there).
 */
function callSites(rooms, numbers) {
  const out = [];
  const walk = (nodes, room, handler, env, gate = []) => {
    for (const n of nodes || []) {
      const src = String(n.source || '').trim();
      if (n.op === 'if') {
        const h = /^if\s+(init|hot\d+)$/i.exec(src)?.[1]?.toLowerCase() || handler;
        const by = /^if\s+(\w+=-?\d+(\s+and\s+\w+=-?\d+)*)$/i.exec(src)?.[1].split(/\s+and\s+/i).map((c) => c.split('='));
        const sets = (n.then || []).map((t) => /^(se|set)\s+(\w+)\s+(\S+)$/i.exec(String(t.source || '').trim()));
        if (by && sets.length && sets.every((m) => m && VARS.includes(m[2].toUpperCase()))) {
          const at = Object.fromEntries(Object.entries(env));   // (the presets here: what it compares, what is added after)
          env[ROUND] = [...(env[ROUND] ?? []), { conds: by.map(([v, x]) => [v.toLowerCase(), Number(x)]), at, sets: sets.map((m) => [m[2].toUpperCase(), m[3]]) }];
        }
        const cond = n.condition?.source ?? src.replace(/^if\s+/i, '');
        walk(n.then, room, h, { ...env }, [...gate, cond]);
        walk(n.else, room, h, { ...env }, gate);
        continue;
      }
      const m = /^(se|set|add|sub|random)\s+(\w+)\s+(\S+)/i.exec(src);
      if (m && VARS.includes(m[2].toUpperCase())) {
        const v = m[2].toUpperCase();
        const verb = m[1].toLowerCase();
        env[v] = verb === 'random' ? `rnd(${m[3]})`
          : /^(se|set)$/.test(verb) ? m[3]
            : `${env[v] ?? v.toLowerCase()}${verb === 'add' ? '+' : '-'}${m[3]}`;
      }
      // Who the script talks to before the game (`exec dialog <who> ...`).
      if (n.op === 'exec' && String(n.args?.[0]).toLowerCase() === 'dialog') {
        env[WHO] = String(n.args?.[1] || '').replace(/^!/, '').toLowerCase();
      }
      if (n.op === 'exec' && String(n.args?.[0]).toLowerCase() === 'berufe'
          && numbers.includes(Number(n.args?.[1]))) {
        out.push({ room, handler, n: Number(n.args[1]), who: env[WHO] || null, env: { ...env }, gate: gate.join(' and ') });
      }
    }
  };
  // berufe.par is the game's own run through the minigames (a test list,
  // never started by the story).
  for (const [name, room] of Object.entries(rooms || {})) if (name !== 'berufe') walk(room.body, name, null, {});
  return out;
}

const WHO = Symbol('who');
const ROUND = Symbol('round');

/** A call site's values for the variables a game `reads`: its presets against the game state, then the sets made
 *  under a condition (`ROUND`: Dextra's time by round, Rasta's at least 1 to pull), the condition on the presets as
 *  they stood there and what was added after kept. A drawn number (`rnd`) drawn once for all of it. */
function siteParams(s, reads, get) {
  const drawn = new Map();
  const val = (k, x, base = 0) => evaluate(x, get, (off, n) => {
    const key = `${k}:${off + base}`;
    if (!drawn.has(key)) drawn.set(key, Math.floor(Math.random() * n));
    return drawn.get(key);
  });
  const params = {};
  for (const [k, x] of Object.entries(s.env)) if (reads.includes(k)) params[k] = val(k, x);
  for (const r of s.env[ROUND] ?? []) {
    const now = (v) => (VARS.includes(v.toUpperCase()) ? (r.at[v.toUpperCase()] !== undefined ? val(v.toUpperCase(), r.at[v.toUpperCase()]) : Number(get(v)) || 0) : Number(get(v)) || 0);
    if (!r.conds.every(([v, x]) => now(v) === x)) continue;
    for (const [k, x] of r.sets) {
      if (!reads.includes(k)) continue;
      const then = r.at[k] ?? '', last = s.env[k] ?? '';
      if (then && !last.startsWith(then)) continue;   // (set again after: that one stands)
      const rest = last.slice(then.length);
      params[k] = val(k, x, 1e6) + (rest ? val(k, rest, then.length) : 0);
    }
  }
  return params;
}

/** A preset's name: whom the story's script talks to there, else where. */
const PLACES = { museum: 'the museum', jaques: 'Jaques', '02131500': 'the underworld (the U-boot)',
  '02161500': 'the underworld (the U-boot)', '02191403': 'the underworld (soldering point)', unter6: 'the underworld (molecule shelf)',
  unter7: 'the underworld (lolli sorting desk)', unter15: 'the underworld (resistors)' };
function siteName(s) {
  const who = s.who && s.who !== 'random' ? s.who.replace(/^./, (c) => c.toUpperCase()) : null;
  return who || PLACES[s.room] || `room ${s.room}`;
}

/** A preset's value against the game state: `80`, `beruf13`, `beruf11+1`,
 * `rnd(7)+5` (`random v 7`: 0..6, drawn now). */
function evaluate(expr, get, draw = (off, n) => Math.floor(Math.random() * n)) {
  const parts = String(expr).split(/(?=[+-])/);
  let total = 0, off = 0;
  for (const p of parts) {
    const sign = p.startsWith('-') ? -1 : 1;
    const t = p.replace(/^[+-]/, '');
    const rnd = /^rnd\((\d+)\)$/.exec(t);
    total += sign * (rnd ? draw(off, Number(rnd[1]))   // (`off`: where in the expression -- the same draw read twice alike)
      : /^-?\d+$/.test(t) ? Number(t) : Number(get(t)) || 0);
    off += p.length;
  }
  return total;
}

/** Stop a running game (leaving the tab: it listens to the keyboard). */
export function stopBerufe() {
  state.stop?.();
  state.stop = null;
}

export async function renderBerufe(ctx, select = null) {
  const host = document.getElementById('tab-berufe');
  if (!host) return;
  stopBerufe();
  const meta = await load();
  if (select && meta.games?.some((g) => g.game === select)) state.selected = select;
  host.innerHTML = '';
  if (meta.missing) {
    host.append(el('section', {}, el('h2', {}, 'Minigames'),
      el('p', { class: 'hint' }, `No minigame assets (${meta.missing}). Run \`make berufe VISION_DIR=…\`.`)));
    return;
  }
  const list = el('section', { id: 'berufe-list' }, el('h2', {}, 'Minigames'));
  for (const g of meta.games) {
    const ported = Boolean(PORTS[g.game]);
    list.append(el('button', {
      class: `berufe-game${state.selected === g.game ? ' on' : ''}${ported ? ' ported' : ''}`,
      onclick: () => { state.selected = g.game; state.params = {}; state.site = null; state.result = null; renderBerufe(ctx); },
    }, el('span', { class: 'n' }, g.numbers.join(', ')), ` ${g.title}`, ported ? '' : el('span', { class: 'todo' }, ' — not ported')));
  }
  host.append(list);
  const game = meta.games.find((g) => g.game === state.selected);
  const panel = el('section', { id: 'berufe-game' });
  host.append(panel);
  if (!game) {
    panel.append(el('p', { class: 'hint' }, 'Pick a game. `exec berufe N` starts game N; its numbers are on the left.'));
    return;
  }
  renderGame(panel, game, meta, ctx);
}

function renderGame(panel, game, meta, ctx) {
  panel.append(el('h2', {}, `${game.title} `, el('span', { class: 'sub' },
    `exec berufe ${game.numbers.join(' / ')} · BERUFE.EXE ${game.function}`)));

  // What it reads, with presets from where the story starts it.
  const get = (v) => ctx.state.get(v);
  const sites = callSites(ctx.rooms, game.numbers);
  const reads = game.reads.length ? game.reads : [];
  const first = reads.some((v) => state.params[v] === undefined);
  const text = (v) => v.endsWith('$');       // CBDE: text, not a number
  for (const v of reads) {
    if (state.params[v] === undefined) {
      state.params[v] = text(v) ? String(get(v.toLowerCase()) || '') : Number(get(v.toLowerCase())) || 0;
    }
  }
  // Nothing set yet (a new game): what the story's first start sets.
  const unset = (v) => !ctx.state.vars?.has(v.toLowerCase());
  if (first && sites.length && reads.every((v) => !state.params[v] && unset(v))) {
    Object.assign(state.params, siteParams(sites[0], reads, get));
  }
  // Where it is played (the room of the preset picked; first the job's, not
  // the underworld's): what the result line describes.
  if (!sites.some((s, i) => i === state.site)) {
    const asked = new URLSearchParams(globalThis.location?.search || '').get('bsite');   // a test hook
    const job = sites.findIndex((s) => (asked ? s.room === asked : !UNDERWORLD.has(s.room)));
    state.site = sites.length ? Math.max(job, 0) : null;
  }
  const form = el('div', { class: 'berufe-params' });
  // A game started by more than one N is told which (02DD:00AE).
  if (game.numbers.length > 1) {
    if (!game.numbers.includes(state.n)) {
      state.n = game.numbers.includes(Number(get('n'))) ? Number(get('n')) : game.numbers[0];   // `set=n:15`
    }
    const sel = el('select', {}, ...game.numbers.map((k) => el('option', { value: String(k), ...(k === state.n ? { selected: '' } : {}) }, `N ${k}`)));
    sel.addEventListener('change', () => { state.n = Number(sel.value); });
    form.append(sel);
  }
  if (!reads.length) form.append(el('span', { class: 'hint' }, 'reads no variables from ROCKVAR.DAT'));
  for (const v of reads) {
    const input = el('input', { type: text(v) ? 'text' : 'number', value: String(state.params[v]), 'data-var': v });
    input.addEventListener('change', () => { state.params[v] = text(v) ? input.value : Number(input.value) || 0; });
    const meaning = paramMeaning(game.game, v);
    form.append(el('label', { title: meaning || null }, `${v} `, input, meaning ? el('span', { class: 'hint' }, ` ${meaning}`) : ''));
  }
  if (sites.length) {
    const sel = el('select', {}, el('option', { value: '' }, 'preset: where the story starts it…'));
    const seen = new Map();
    sites.forEach((s, i) => {
      const name = siteName(s);
      const vals = reads.filter((k) => k in s.env)
        .map((k) => {
          const named = /^\d+$/.test(s.env[k]) ? valueName(game.game, k, Number(s.env[k])) : '';
          return `${k} ${describeValue(s.env[k], get)}${named ? ` (${named})` : ''}`;
        }).join('; ') || 'nothing set';
      const where = `room ${s.room}${s.handler ? `, ${s.handler.replace(/^hot/, 'click ')}` : ''}`;
      const key = `${name}|${where}`;
      seen.set(key, (seen.get(key) || 0) + 1);
      const nth = sites.filter((t) => `${siteName(t)}|room ${t.room}${t.handler ? `, ${t.handler.replace(/^hot/, 'click ')}` : ''}` === key).length;
      const count = nth > 1 ? ` #${seen.get(key)}` : '';
      const nPart = game.numbers.length > 1 ? `, N ${s.n}` : '';
      sel.append(el('option', { value: String(i), ...(i === state.site ? { selected: '' } : {}) },
        `${name}${count} (${where}${nPart}): ${vals}`));
    });
    sel.addEventListener('change', () => {
      const s = sites[Number(sel.value)];
      if (!s) return;
      state.site = Number(sel.value);
      Object.assign(state.params, siteParams(s, reads, get));
      renderBerufe(ctx);
    });
    form.append(sel);
  }
  panel.append(form);

  // The stage: kept while the same game is picked, so a finished game's
  // last screen stays.
  const fresh = state.stage?.game !== game.game;
  if (fresh) state.stage = { game: game.game, canvas: el('canvas', { width: 320, height: 200, class: 'berufe-stage' }) };
  const { canvas } = state.stage;
  const ctx2d = canvas.getContext('2d');
  ctx2d.imageSmoothingEnabled = false;
  const port = PORTS[game.game];
  const start = el('button', {
    onclick: () => {
      state.stop?.();
      state.result = null;
      // A new game: the last one's result goes.
      for (const old of panel.querySelectorAll('.berufe-result, .berufe-meaning')) old.remove();
      if (port) {
        let stopped = false;
        let stopGame = null;
        state.stop = () => { stopped = true; state.running = false; stopGame?.(); };
        state.running = true;
        state.debug = { game: game.game, params: { ...state.params }, site: sites[state.site]?.room ?? null };
        const params = { ...state.params };
        // CBB7 for any variable: the form's, else the game state's.
        // A `$` variable is text (CBDE), the others numbers.
        const getvar = (v) => (v.toUpperCase() in params ? params[v.toUpperCase()]
          : v.endsWith('$') ? String(ctx.state.get(v.toLowerCase()) || '') : Number(ctx.state.get(v.toLowerCase())) || 0);
        const n = game.numbers.length > 1 ? state.n ?? game.numbers[0] : game.numbers[0];
        Promise.resolve(port.start({ canvas, params, getvar, n, assets: BASE, game, banks: meta.banks, debug: state.debug, rand,
          site: state.debug.site,
          done: (result) => { state.result = result; state.stop = null; state.running = false; renderBerufe(ctx); } }))
          .then((s) => { stopGame = s || null; if (stopped) stopGame?.(); })
          .catch((err) => { state.result = { error: String(err.message || err) }; state.stop = null; state.running = false; renderBerufe(ctx); });   // (not running: a test waiting for its end goes on, as arcade.js's)
      } else {
        showScreen(ctx2d, game);
      }
    },
  }, port ? 'start' : 'show its screen');
  panel.append(el('div', { class: 'berufe-controls' }, start,
    el('span', { class: 'hint' }, port ? '' : ' not ported yet: the game\'s picture, and its assets below')));
  panel.append(canvas);
  if (!port || (fresh && !state.running)) showScreen(ctx2d, game);
  if (state.result) {
    panel.append(el('div', { class: 'berufe-result' }, 'result: ',
      Object.entries(state.result).map(([k, v]) => `${k} ${v}`).join(', ')));
    // What it means: the values, and what the story makes of them.
    const meaning = explain(game.game, state.result, state.debug.params || state.params, state.debug.site);
    if (meaning) panel.append(el('div', { class: 'berufe-meaning' }, meaning));
  }

  // Its assets.
  const assets = el('div', { class: 'berufe-assets' });
  for (const f of game.files) {
    const stem = f.replace(/\.[^.]+$/, '');
    if (f.endsWith('.gra') && meta.banks[stem]) {
      const bank = meta.banks[stem];
      const row = el('div', { class: 'berufe-bank' }, el('div', { class: 'bank-name' },
        `${f} — ${bank.cels.length} cels, palette ${bank.palette}`));
      bank.cels.forEach((c, i) => {
        if (!c.w || !c.h) return;
        row.append(el('img', { src: BASE + c.png, title: `#${i} ${c.w}x${c.h}`, class: 'cel' }));
      });
      assets.append(row);
    } else if (/\.(dat|inf)$/.test(f)) {
      const pre = el('pre', { class: 'berufe-text', hidden: '' });
      const head = el('button', { class: 'small', onclick: async () => {
        if (!pre.textContent) pre.textContent = await fetch(`${BASE}text/${f}.txt`).then((r) => (r.ok ? r.text() : `(not found: ${r.status})`));
        pre.hidden = !pre.hidden;
      } }, f);
      assets.append(el('div', { class: 'berufe-textrow' }, head, pre));
    } else if (f.endsWith('.pic')) {
      assets.append(el('img', { src: `${BASE}pics/${stem}.png`, class: 'pic', title: f }));
    } else if (f.endsWith('.pla')) {
      assets.append(el('img', { src: `${BASE}himoni.png`, class: 'pic', title: 'himoni1..4.pla, himoni.pal' }));
    }
  }
  panel.append(el('h3', {}, 'Assets'), assets);
}

/** A game that is not ported: its picture (its palette's `.pic`), or the
 * monitor for the three that use it. */
function showScreen(ctx2d, game) {
  const src = game.palette ? `${BASE}pics/${game.palette}.png`
    : game.files.some((f) => f.endsWith('.pla')) ? `${BASE}himoni.png` : null;
  ctx2d.fillStyle = '#000';
  ctx2d.fillRect(0, 0, 320, 200);
  if (!src) return;
  const im = new Image();
  im.onload = () => {
    if (im.width > 320) ctx2d.drawImage(im, 0, 0, im.width, im.height, 0, 30, 320, im.height / 2);
    else ctx2d.drawImage(im, 0, 0);
  };
  im.src = src;
}

/**
 * The ported game `exec berufe N` runs, for the room scripts: `{ game, port,
 * start(opts) }`, or null (no assets, no game, not ported). `numbers()` is
 * the same for all N at once, once loaded.
 */
// What a game reads besides what BERUFE.EXE does, in the story (ours): the Werbung its topic, BERUF_3 -- Slowgan's job a
// topic a round, the ones not done (shared/jobs.js; the original's rand() is always Skiurlaub). Not in the tab's form.
const OUR_READS = { werbung: ['BERUF_3'] };

export async function berufeGame(n) {
  const meta = await load();
  const found = meta.games?.find((g) => g.numbers.includes(Number(n)));
  const game = found && OUR_READS[found.game] ? { ...found, reads: [...found.reads, ...OUR_READS[found.game]] } : found;
  const port = game && PORTS[game.game];
  if (!port) return null;
  return {
    game, port,
    start: (opts) => {
      state.debug = { game: game.game, params: { ...opts.params }, room: true, site: opts.site ?? null };
      state.room = true;
      return Promise.resolve(port.start({ assets: BASE, game, banks: meta.banks, debug: state.debug, rand, ...opts,
        done: (result) => { state.result = result; state.room = false; opts.done(result); } }));
    },
  };
}

/**
 * What `exec berufe N` would get at its first start in the story, a new
 * game's values (each job's counter 0: its first level), for a room that
 * plays the games on their own (VR's game room): `{ params, site }` -- the
 * first call site's presets, its room (what the result line describes).
 */
export async function berufeFirstStart(n, rooms) {
  const meta = await load();
  const game = meta.games?.find((g) => g.numbers.includes(Number(n)));
  if (!game) return { params: {}, site: null };
  const reads = game.reads || [];
  const params = Object.fromEntries(reads.map((v) => [v, v.endsWith('$') ? '' : 0]));
  const sites = callSites(rooms, game.numbers);
  const s = sites.find((x) => !UNDERWORLD.has(x.room)) ?? sites[0];
  if (s) Object.assign(params, siteParams(s, reads, () => 0));
  return { params, site: s?.room ?? null };
}

/**
 * The story's rounds of `exec berufe N`, in order, for a room that plays the games on their own (VR's game room):
 * `[{ params, site }]`, the first a new game's (berufeFirstStart's, the job's own call site first). A job counting
 * its rounds (`set beruf_3 beruf5`, `add beruf_3 5`) a round for each value of its counter (`beruf5`) from 0 below
 * the bound its start is under (`beruf5<5`; else the room's highest) -- the counter only, the rest of the game
 * state 0; a job started at several places in one room with fixed values (the museum's machines, the manager's
 * desks) a round for each, in the script's order; any other one round.
 */
export async function berufeStoryLevels(n, rooms) {
  const meta = await load();
  const game = meta.games?.find((g) => g.numbers.includes(Number(n)));
  if (!game) return [{ params: {}, site: null }];
  const reads = game.reads || [];
  const blank = () => Object.fromEntries(reads.map((v) => [v, v.endsWith('$') ? '' : 0]));
  const all = callSites(rooms, game.numbers), mine = all.filter((x) => x.n === Number(n));
  const sites = (mine.length ? mine : all).filter((x) => !UNDERWORLD.has(x.room));
  const counter = (x) => reads.map((k) => /\b(beruf\d+)\b/i.exec(x.env[k] ?? '')?.[1]?.toLowerCase()).find(Boolean);
  const counted = sites.find(counter);
  if (counted) {
    const c = counter(counted);
    const bound = (text) => Math.max(0, ...[...String(text).matchAll(new RegExp(`\\b${c}<(\\d+)`, 'gi'))].map((m) => Number(m[1])));
    const top = bound(counted.gate) || bound(JSON.stringify(rooms?.[counted.room] ?? {})) || 1;
    return Array.from({ length: top }, (_, k) => ({ params: { ...blank(), ...siteParams(counted, reads, (v) => (String(v).toLowerCase() === c ? k : 0)) }, site: counted.room }));
  }
  const first = sites[0] ?? all[0];
  if (!first) return [{ params: blank(), site: null }];
  const seen = new Set(), out = [];
  for (const x of sites.filter((y) => y.room === first.room)) {
    const params = { ...blank(), ...siteParams(x, reads, () => 0) }, key = JSON.stringify(params);
    if (!seen.has(key)) { seen.add(key); out.push({ params, site: x.room }); }
  }
  return out;
}

/** The running game's own debug values (its port's `debug.vars`: the Roboter's wire end, pointer, state), or null. */
export function berufeVars() { return state.debug?.vars ?? null; }

/** What a game wrote, in words (explain.js facts): a line, or null. */
export function berufeFacts(game, result, params) {
  try { return facts(game, result, params || {}); } catch { return null; }
}

/** A game's pay tiers for its result (explain.js payouts): { who, lines: [{ pay, when, on }] }, or null. */
export function berufePayouts(game, result, params, site) {
  try { return payouts(game, result, params || {}, site); } catch { return null; }
}

/** What a game's result means, as the tab says it (explain.js): lines, or null. */
export function berufeExplain(game, result, params, site) {
  try { return explain(game, result, params || {}, site); } catch { return null; }
}

export async function playableNumbers() {
  const meta = await load();
  return new Set((meta.games || []).filter((g) => PORTS[g.game]).flatMap((g) => g.numbers));
}

/** For the dump: the running or last game, its variables and result. */
export function berufeState() {
  const d = state.debug;
  return d.game ? { game: d.game, params: d.params, running: Boolean(state.running || state.room), room: Boolean(d.room),
                    result: state.result, explain: explain(d.game, state.result, d.params || {}, d.site), site: d.site ?? null,
                    shown: document.querySelector('#tab-berufe .berufe-result')?.textContent || null,
                    presets: [...document.querySelectorAll('#tab-berufe .berufe-params select option')].map((o) => o.textContent),
                    form: [...document.querySelectorAll('#tab-berufe .berufe-params label')].map((l) => l.textContent.trim()),
                    vars: d.vars ? { ...d.vars } : null, pointer: d.pointer?.() ?? null,
                    sounds: d.sounds?.played || [], volumes: d.volumes || [], shots: d.shots || [] } : null;
}

/**
 * `bplay=` (tests): start the picked game and play it -- steps separated by
 * commas: `m:x:y` the pointer to x,y (game pixels), `d` / `u` the left
 * button down / up (`rd` / `ru` the right one), `c:x:y` a click there (down,
 * 80 ms, up), `w:ms` a pause,
 * `r:dx:dy` the mouse moved by dx,dy screen pixels (what a game that
 * slows the pointer goes by), `k:Key` a key (`Escape`, `Enter`,
 * `ArrowUp`, ...), `s` a snapshot of the
 * stage into the dump (`berufe.shots`), `v:N` the volume slider to N (what
 * the player then does goes to `berufe.volumes`), `restart` the start button
 * again.
 */
export async function playBerufe(steps, roomCanvas = null) {
  const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
  let started = null;
  if (!roomCanvas) {
    const host = document.getElementById('tab-berufe');
    const button = [...host.querySelectorAll('.berufe-controls button')][0];
    button?.click();
    // (a game run as a generator (lib-game.js run): the steps from its start -- not from the poll below, its 50 ms
    // phase moving every press by a frame with the page's load time)
    started = new Promise((ok) => { if (state.debug) state.debug.onStart = ok; });
  }
  const poll = (async () => { for (let i = 0; i < 100 && !state.debug.vars; i++) await sleep(50); })();   // assets loading
  await (started ? Promise.race([started, poll]) : poll);
  const canvas = roomCanvas || state.stage?.canvas;
  await playSteps(steps, canvas, () => state.debug,
    () => document.querySelector('#tab-berufe .berufe-controls button')?.click());
}
