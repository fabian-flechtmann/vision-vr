// The Arcade tab: the games hall's machines (spielo.par), each a ported
// program from GAMES\ (web/arcade/<game>.js, docs/arcade/). Pick one, start
// it; its high score is kept in the browser. The same ports play over the
// room when the hall's script runs them (`exec games\rocktris`).

import { arcadeTable, ScoreFile } from './arcade/lib-arcade.js';
import { playSteps } from './steps.js';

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

const PORTS = {};
const state = { selected: null, running: false, result: null, debug: {}, stop: null, stage: null };

let loaded = null;
async function load() {
  loaded ||= (async () => {
    const table = await arcadeTable();
    await Promise.all(Object.keys(table.games || {}).map((key) => import(`./arcade/${key}.js`)
      .then((m) => { PORTS[key] = m.port; }).catch(() => {})));
    return table;
  })();
  const table = await loaded;
  if (table.missing) loaded = null;   // (its table not there: tried again next time, not kept empty)
  return table;
}

/** Stop a running game (leaving the tab: it listens to the keyboard). */
export function stopArcade() {
  state.stop?.();
  state.stop = null;
  state.running = false;
}

/** The game's high-score store: its own (`port.high`, Logical's LOGICAL.INF), else the six digits of its .SCR. */
const highStore = (key, info) => PORTS[key]?.high || {
  read: () => { const s = new ScoreFile(key, info.score).read(); return s === null ? null : Number(s); },
  reset: () => new ScoreFile(key, info.score).reset(),
};
const scoreLine = (key, info) => {
  const s = highStore(key, info).read();
  return s !== null && s !== undefined ? `high score ${s}` : 'no high score yet';
};

export async function renderArcade(ctx, select = null) {
  const host = document.getElementById('tab-arcade');
  if (!host) return;
  stopArcade();
  const table = await load();
  if (select && table.games?.[select]) state.selected = select;
  host.innerHTML = '';
  if (table.missing || !Object.keys(table.games || {}).length) {
    host.append(el('section', {}, el('h2', {}, 'Arcade'),
      el('p', { class: 'hint' }, 'No arcade assets. Run `make arcade VISION_DIR=…`.')));
    return;
  }
  const list = el('section', { id: 'arcade-list' }, el('h2', {}, 'Arcade'),
    el('p', { class: 'hint' }, 'The games hall (spielo), E11.'));
  for (const [key, g] of Object.entries(table.games)) {
    const ported = Boolean(PORTS[key]);
    list.append(el('button', {
      class: `arcade-game${state.selected === key ? ' on' : ''}${ported ? ' ported' : ''}`,
      onclick: () => { state.selected = key; state.result = null; renderArcade(ctx); },
    }, g.title, ported ? '' : el('span', { class: 'todo' }, ' — not ported')));
  }
  host.append(list);
  const panel = el('section', { id: 'arcade-game' });
  host.append(panel);
  const info = table.games[state.selected];
  if (!info) {
    panel.append(el('p', { class: 'hint' }, 'Pick a machine.'));
    return;
  }
  const key = state.selected;
  panel.append(el('h2', {}, `${info.title} `, el('span', { class: 'sub' },
    `GAMES\\${info.program}.EXE · the hall's hot spot ${info.hot}`)));
  panel.append(el('p', { class: 'hint' }, `“${info.says}”`));
  const fresh = state.stage?.key !== key;
  if (fresh) state.stage = { key, canvas: el('canvas', { width: 320, height: 200, class: 'arcade-stage', tabindex: 0 }) };
  const { canvas } = state.stage;
  const port = PORTS[key];
  const sound = el('input', { type: 'checkbox', checked: '' });
  const start = el('button', {
    onclick: () => {
      stopArcade();
      state.result = null;
      for (const old of panel.querySelectorAll('.arcade-result')) old.remove();
      if (!port) return;
      canvas.getContext('2d').clearRect(0, 0, 320, 200);
      state.running = true;
      state.debug = { game: key };
      let stopped = false;
      let stopGame = null;
      state.stop = () => { stopped = true; state.running = false; stopGame?.(); };
      const seed = new URLSearchParams(globalThis.location?.search || '').get('aseed');
      Promise.resolve(port.start({ canvas, debug: state.debug, sound: sound.checked, seed: seed === null ? undefined : Number(seed),
        done: (result) => { state.result = result; state.running = false; state.stop = null; renderArcade(ctx); } }))
        .then((s) => { stopGame = s || null; if (stopped) stopGame?.(); })
        .catch((err) => { state.result = { error: String(err.message || err) }; state.running = false; state.stop = null; renderArcade(ctx); });
      canvas.focus();
    },
  }, port ? 'start' : 'not ported yet');
  const reset = el('button', {
    onclick: () => { highStore(key, info).reset(); renderArcade(ctx); },
  }, 'forget the high score');
  panel.append(el('div', { class: 'arcade-controls' }, start, ' ',
    el('label', {}, sound, ' music (the hall passes `nosound` when MUSIK is off)'), ' ', reset,
    el('span', { class: 'hint' }, ` ${scoreLine(key, info)}`)));
  panel.append(canvas);
  if (state.result) {
    const r = state.result;
    panel.append(el('div', { class: 'arcade-result' }, r.error ? `error: ${r.error}`
      : `score ${r.score}${r.record ? ' — a new high score' : `, high score ${r.high}`}`));
  }
}

/** The tab's state for the dump (`arcade`). */
export function arcadeState() {
  const d = state.debug || {};
  const vars = {};
  for (const [k, v] of Object.entries(d.vars || {})) { try { vars[k] = v; } catch { /* */ } }
  return { game: state.selected, running: state.running, result: state.result, vars,
           shots: d.shots || [], volumes: d.volumes || [] };
}

/** `aplay=`: start the picked game and play the steps (steps.js). */
export async function playArcade(steps, roomCanvas = null) {
  const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
  if (!roomCanvas) document.querySelector('#tab-arcade .arcade-controls button')?.click();
  for (let i = 0; i < 100 && !state.debug?.vars; i++) await sleep(50);
  const canvas = roomCanvas || state.stage?.canvas;
  await playSteps(steps, canvas, () => state.debug,
    () => document.querySelector('#tab-arcade .arcade-controls button')?.click());
}

/** The arcade program a room's `exec games\<name>` runs, for the room, or null. */
export async function arcadeGame(program) {
  const table = await load();
  const key = Object.keys(table.games || {}).find((k) => table.games[k].program.toLowerCase() === String(program).toLowerCase());
  const port = key && PORTS[key];
  if (!port) return null;
  return {
    key, port, info: table.games[key],
    start: (opts) => {
      state.debug = { game: key, room: true };
      return Promise.resolve(port.start({ debug: state.debug, ...opts }));
    },
  };
}

/** The programs that are ported, by their name in `exec games\<name>`. */
export async function playablePrograms() {
  const table = await load();
  return new Set(Object.entries(table.games || {}).filter(([k]) => PORTS[k]).map(([, g]) => g.program.toLowerCase()));
}
