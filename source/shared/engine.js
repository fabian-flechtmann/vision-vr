// The VISION story engine, enough of it to drive the game's own data.
//
// This runs the exported `.par` room scripts against a variable table and
// walks the `.cm` dialogue graph. It is deliberately the *only* interpreter
// in the project: the UI and the reachability checker both call it, so there
// is no second implementation to drift away from this one.
//
// What it does not do is draw anything. Every presentation opcode -- `pic`,
// `song`, `mega`, `fade`, `so`, `wr` and the rest -- is recorded in the trace
// as skipped rather than silently dropped, because "nothing happened" and "a
// picture would have been shown" are different answers when you are working
// out why a branch did not fire.

import { numberText } from './varref.js';
import { OWN_VARS, separateVars } from './ownvars.js';
import { noteOn, noteProgress } from './maxhints.js';
import { argValue } from './scene.js';
import { WO_VARS, woValue, heldElsewhere, phoneCondition } from './whereabouts.js';
import { parseCondition } from '../unpack/vision/script.js';

// Parsed but not understood. Running one of these is a gap in the
// simulation, not a no-op, so the trace says so and the checker can count
// how often a run depended on one.
export const UNKNOWN_OPS = new Set([
  'xe', 'xerlebnis', 'xinit', 'xmax', 'xsektor',
  'xsector', 'xaufab', 'xtrepp', 'xyinit', 'xyhoch', 'xyrunter', 'xyanklick',
  'xywaehlen', 'xzinit', 'xzhoch', 'xzrunter', 'xo', 'xor', 'x2', 'x3',
  'start', 'perso',
]);

const ASSIGN = {
  set: (a, b) => b,
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => (b === 0 ? a : Math.trunc(a / b)),
};

// ---------------------------------------------------------------------------
// Flattening
//
// `j <label>` jumps to a `:label` that can sit anywhere in the file, including
// outside the block the jump is in -- `kapelle.par` jumps from inside the
// keyboard handler out to `:StartVision` at the bottom. Walking the nested
// tree cannot express that, so each script is compiled once into a flat
// instruction list with explicit branches and run with a program counter.

function flatten(body) {
  const code = [];
  const labels = new Map();
  // Labels inside `IF INIT`. A hotspot handler that jumps to one -- every
  // `j begin` in the game -- runs INIT from there: the LBS-Zentrale's way
  // back from a desk sets gangx and jumps to `:begin`, which resets its
  // flags (tom..tom5), puts the hall's panorama and hot maps back and picks
  // the scroll start from gangx. Ending the handler there instead (taking
  // the jump for a plain redraw) left the flags at the desk's values, and
  // the second way back did nothing.
  const initLabels = new Set();
  let inInit = 0;
  let serial = 0;
  const gensym = (tag) => `${tag}@${serial++}`;

  const emit = (node) => {
    if (node.op === 'if') {
      const toElse = gensym('else');
      const toEnd = gensym('end');
      code.push({ kind: 'branch', condition: node.condition, target: toElse,
                  line: node.line, source: node.source });
      const init = String(node.condition?.source || '').trim()
        .toLowerCase() === 'init';
      if (init) inInit += 1;
      (node.then || []).forEach(emit);
      if (init) inInit -= 1;
      if (node.else && node.else.length) {
        code.push({ kind: 'jump', target: toEnd, line: node.line });
        labels.set(toElse, code.length);
        node.else.forEach(emit);
        labels.set(toEnd, code.length);
      } else {
        labels.set(toElse, code.length);
      }
    } else if (node.op === ':label') {
      labels.set(String(node.label).toLowerCase(), code.length);
      if (inInit) initLabels.add(String(node.label).toLowerCase());
      code.push({ kind: 'nop', line: node.line, source: node.source });
    } else if (node.op === 'j') {
      code.push({ kind: 'jump', target: String(node.args?.[0] ?? '').toLowerCase(),
                  line: node.line, source: node.source });
    } else {
      code.push({ kind: 'statement', node, line: node.line,
                  source: node.source });
    }
  };

  body.forEach(emit);
  return { code, labels, initLabels };
}

const compiled = new WeakMap();

function compile(room) {
  let program = compiled.get(room);
  if (!program) {
    program = flatten(room.body || []);
    compiled.set(room, program);
  }
  return program;
}

// ---------------------------------------------------------------------------
// Conditions

// Precedence as ROCK.EXE has it (0D4D:13A4): the condition is split at its
// first `^`, the rest evaluated the same way first -- true, and the whole
// is true --, else the part before it: `^` separates groups at the lowest
// precedence. Within one, `and`, `or` (and `xor`, which no script uses)
// fold left to right at equal precedence. (The export's flag
// `assumed_precedence` predates reading it there.)
export function evaluateCondition(condition, scope) {
  if (!condition || !condition.groups || !condition.groups.length) return true;
  return condition.groups.some((group) => {
    let value = null;
    for (const entry of group) {
      // `NOT` inverts its term and every one after it (0D4D:13A4, 1494:
      // the flag is cleared once, before the loop -- tools/vision/script.py).
      const term = evaluateTerm(entry.term, scope) !== Boolean(entry.term.not);
      if (value === null) value = term;
      else if (entry.op === 'or') value = value || term;
      else if (entry.op === 'xor') value = value !== term;
      else value = value && term;
    }
    return Boolean(value);
  });
}

function evaluateTerm(term, scope) {
  switch (term.kind) {
    case 'const':
      return term.value !== 0;
    case 'key':
      return scope.keys?.has(String(term.key).toLowerCase()) ?? false;
    case 'truthy': {
      const name = term.name;
      if (name === 'init') return scope.handler === 'init';
      // `if hotN` compares N with the zone under the pointer, [16C6]
      // (0EC8:3E68), which the main loop works out from the hot map -- see
      // `resume` for when that is no longer the zone the handler is for.
      if (/^hot\d+$/.test(name)) {
        return scope.zoneNow !== undefined ? Number(name.slice(3)) === scope.zoneNow : scope.handler === name;
      }
      if (/^phone\d+$/.test(name)) return scope.handler === name;
      // `if key'` -- the quote last on its line -- is Enter, the line's CR; `if EKC'c` an extended key by its scan code's
      // letter (3F35..3FF4): `EKC'I` Page Up, `EKC'Q` Page Down -- the lift's floor and Zeitung (docs/format.md). A run's
      // keys: `\r`, `ekc:i`, `ekc:q` (vr/roomscript.js) -- else the name set to 1 for the run, as the workbench's pressKey
      // (web/app.js) does.
      if (name === "key'" && scope.keys?.has('\r')) return true;
      const ekc = /^ekc'(.)$/.exec(name);
      if (ekc && scope.keys?.has(`ekc:${ekc[1]}`)) return true;
      return toNumber(scope.get(name)) !== 0;
    }
    case 'compare': {
      // A `$` variable compares as text. Comparing numerically made every
      // name equal to `00` -- init.par's empty-name test, `se multi$
      // vorname$`, `ad multi$ alex`, `if multi$=00` -- because
      // `toNumber('Fabian0')` is 0, so every player was renamed Donald Duck.
      if (String(term.left).endsWith('$')) {
        const left = String(scope.get(term.left) ?? '');
        const right = typeof term.right === 'number'
          ? numberText(term.right)
          : String(term.right).replace(/^'(.*)'$/, '$1');
        switch (term.op) {
          case '=': return left === right;
          case '#': return left !== right;
          default: return false;
        }
      }
      const left = toNumber(scope.get(term.left));
      const right = typeof term.right === 'number'
        ? term.right
        : toNumber(scope.get(term.right));
      switch (term.op) {
        case '=': return left === right;
        case '#': return left !== right;
        case '<': return left < right;
        case '>': return left > right;
        default: return false;
      }
    }
    default:
      return false;
  }
}

/**
 * An assignment's right-hand side as text.
 *
 * Either a quoted literal, the name of another variable to copy, or a bare
 * number being appended.
 */
function resolveText(value, state) {
  if (typeof value === 'number') return numberText(value);
  const raw = String(value ?? '');
  const quoted = /^'(.*)'$/.exec(raw);
  if (quoted) return quoted[1];
  if (state.declared(raw)) {
    const v = state.get(raw);
    return typeof v === 'number' ? numberText(v) : String(v ?? '');
  }
  return raw;
}

function toNumber(value) {
  if (typeof value === 'number') return value;
  if (value === undefined || value === null || value === '') return 0;
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? 0 : n;
}

// ---------------------------------------------------------------------------
// State

export class State {
  constructor(template) {
    this.template = template || [];
    this.vars = new Map();
    for (const v of this.template) {
      this.vars.set(v.name.toLowerCase(), v.string ? '' : 0);
    }
    // (and ours besides the original's table: the courier's and Alma Atta's own -- shared/ownvars.js)
    for (const [n, v] of OWN_VARS) if (!this.vars.has(n.toLowerCase())) this.vars.set(n.toLowerCase(), v);
  }

  get(name) {
    const key = String(name).toLowerCase();
    // (ours, worked out, not kept: where the story holds Tom, McClone, Elo -- shared/whereabouts.js)
    if (Object.hasOwn(WO_VARS, key)) return woValue(key, (n) => this.get(n));
    return this.vars.has(key) ? this.vars.get(key) : 0;
  }

  set(name, value) {
    const key = String(name).toLowerCase();
    this.vars.set(key, value);
    // (the story's step changed: Max's MAXSTAND and MAXFORT -- his hints once you are stuck, shared/maxhints.js)
    if (noteOn(key)) noteProgress((n) => this.get(n), (n, v) => this.vars.set(n, v), key);
  }

  /** True for a name the game's own variable table declares. */
  declared(name) {
    return this.vars.has(String(name).toLowerCase());
  }

  snapshot() {
    return new Map(this.vars);
  }

  restore(snapshot) {
    this.vars = new Map(snapshot);
  }

  /** `{name: [before, after]}` for everything that changed. */
  static diff(before, after) {
    const out = {};
    for (const [k, v] of after) {
      const was = before.get(k);
      if (was !== v) out[k] = [was, v];
    }
    return out;
  }
}

// ---------------------------------------------------------------------------
// Running a room handler

export const MAX_STEPS = 20000;

export class Engine {
  constructor(data) {
    separateVars(data);   // (the two side jobs' variables their own, once per data: shared/ownvars.js)
    this.rooms = data.rooms;
    this.dialogues = data.dialogues;
    this.state = new State(data.saves?.template);
    this.trace = [];
    this.pending = [];       // dialogues the script asked to run
    this.navigation = null;  // where `load` wanted to go
  }

  log(entry) {
    this.trace.push(entry);
    return entry;
  }

  /**
   * `time D H M S`: the clock moves on by that long.
   *
   * Read off the bed in `spiel11.par`, whose three answers run `time 00 03
   * 00 00`, `time 00 08 00 00` and `time 00 12 00 00` -- 3, 8 and 12 hours'
   * sleep. A shift at the Algenpresse is `time 0 3 56 59`, and `init.par`
   * starts the clock with `time 00 00 00 01`. The clock is `tag`, `st`,
   * `minute`, `sekunde`; past midnight it is the next day.
   */
  advanceClock(days = 0, hours = 0, minutes = 0, seconds = 0, source = 'time') {
    const s = this.state;
    const before = `day ${s.get('tag')}, ${String(s.get('st')).padStart(2, '0')}:`
      + `${String(s.get('minute')).padStart(2, '0')}`;
    let total = ((Number(s.get('tag')) || 0) * 24 * 3600)
      + (Number(s.get('st')) || 0) * 3600 + (Number(s.get('minute')) || 0) * 60
      + (Number(s.get('sekunde')) || 0)
      + days * 24 * 3600 + hours * 3600 + minutes * 60 + seconds;
    s.set('tag', Math.floor(total / 86400)); total %= 86400;
    s.set('st', Math.floor(total / 3600)); total %= 3600;
    s.set('minute', Math.floor(total / 60));
    s.set('sekunde', total % 60);
    const after = `day ${s.get('tag')}, ${String(s.get('st')).padStart(2, '0')}:`
      + `${String(s.get('minute')).padStart(2, '0')}`;
    this.log({ kind: 'clock', from: before, to: after, source });
  }

  /**
   * Run one handler of one room.
   *
   * `handler` is 'init' or 'hotN'. Returns the trace for this run; the
   * engine's own trace accumulates across runs so the UI can show history.
   */
  run(roomName, handler, options = {}) {
    const room = this.rooms[roomName];
    if (!room) {
      return [this.log({ kind: 'error', text: `no room ${roomName}` })];
    }
    const { code, labels, initLabels } = compile(room);
    const scope = {
      handler: String(handler).toLowerCase(),
      keys: new Set((options.keys || []).map((k) => k.toLowerCase())),
      get: (name) => this.state.get(name),
      room: roomName,
    };

    // Every run sets HOT to the zone under the pointer (0EC8:3292); a scene
    // is entered from the corridor or a `load`, with no zone of its own --
    // so INIT sees none, not the last one clicked in another room (which
    // ran the lift's Zeitung button, zone 6, on the way in).
    if (scope.handler === 'init') this.state.set('hot', 0);
    const before = this.state.snapshot();
    const start = this.trace.length;
    this.log({ kind: 'enter', room: roomName, handler: scope.handler });

    this.suspended = null;
    this.drive({ code, labels, initLabels, scope, pc: 0, name: roomName,
                 pause: Boolean(options.pause) });
    const changes = State.diff(before, this.state.snapshot());
    if (Object.keys(changes).length) {
      this.log({ kind: 'changes', changes });
    }
    return this.trace.slice(start);
  }

  /**
   * Run an arbitrary statement list, as if it were a handler body.
   *
   * Used to apply a branch of a script that cannot be reached by running
   * the handler normally -- `init.par`'s start-state block sits behind
   * `if tom4=1`, and `tom4` is set by the quiz through the undecoded `.vb`
   * slot binding, so there is no faithful way to get there.
   */
  runBody(nodes, label = 'fragment', options = {}) {
    const start = this.trace.length;
    const before = this.state.snapshot();
    this.log({ kind: 'enter', room: label, handler: 'fragment' });
    const scope = { handler: 'init', keys: new Set(),
                    get: (n) => this.state.get(n) };
    const { code, labels } = flatten(nodes);
    this.suspended = null;
    this.drive({ code, labels, scope, pc: 0, name: label,
                 pause: Boolean(options.pause) });
    const changes = State.diff(before, this.state.snapshot());
    if (Object.keys(changes).length) this.log({ kind: 'changes', changes });
    return this.trace.slice(start);
  }

  /**
   * The interpreter loop, shared by `run` and `runBody`.
   *
   * With `pause` it stops at each `exec dialog` and leaves the rest of the
   * script in `this.suspended`, which is what the game does: the script
   * waits while the conversation is held, and what follows it depends on
   * what was said. Running straight through instead decided every `if`
   * after a conversation before the conversation had happened -- init.par's
   * `if tom4=1` was always false, because `max/name` had not yet set it,
   * and Max never got as far as letting anyone in.
   */
  drive(frame) {
    const { code, labels, scope } = frame;
    let { pc } = frame;
    let steps = 0;
    while (pc < code.length) {
      if (++steps > MAX_STEPS) {
        this.log({ kind: 'error', text: `${frame.name}: over ${MAX_STEPS} ` +
                   'steps, stopping (likely a loop)' });
        return 'done';
      }
      const op = code[pc];
      if (op.kind === 'branch') {
        const taken = evaluateCondition(op.condition, scope);
        this.log({ kind: 'branch', taken, line: op.line, source: op.source });
        pc = taken ? pc + 1 : (labels.get(op.target) ?? code.length);
      } else if (op.kind === 'jump') {
        if (scope.handler !== 'init' && frame.initLabels?.has(op.target)) {
          this.log({ kind: 'redraw', line: op.line, source: op.source });
        }
        const target = labels.get(op.target);
        if (target === undefined) {
          this.log({ kind: 'error', line: op.line,
                     text: `no label :${op.target}` });
          return 'done';
        }
        pc = target;
      } else if (op.kind === 'nop') {
        pc += 1;
      } else {
        const result = this.execute(op.node, scope);
        if (result === 'stop') {
          // A scene run inline (`exec welt dream1`): its `return` ends it,
          // and the script that called it goes on.
          if (frame.sub && frame.outer && String(op.node.op).toLowerCase() === 'return') {
            const ret = this.trace[this.trace.length - 1];
            if (ret?.kind === 'return') ret.inline = true;
            frame.then?.(); this.applyThenSet(frame);
            return this.drive(frame.outer);
          }
          return 'done';
        }
        pc += 1;
        if (result?.inline) {
          const inner = { ...flatten(result.inline), nodes: result.inline, scope, pc: 0, name: frame.name,
                          pause: frame.pause, then: result.then, thenSet: result.thenSet, sub: Boolean(result.sub), outer: { ...frame, pc } };
          return this.drive(inner);
        }
        if (result === 'dialog' && frame.pause) {
          this.suspended = { ...frame, pc };
          return 'suspended';
        }
        // A minigame the page plays: the script waits for its result.
        if (result?.minigame !== undefined && frame.pause) {
          // (`before`: the state as the round starts -- its door undoes the round to here: jobDone)
          this.suspended = { ...frame, pc, minigame: result.minigame, before: this.state.snapshot() };
          return 'suspended';
        }
      }
    }
    if (frame.outer) {
      frame.then?.(); this.applyThenSet(frame);
      return this.drive(frame.outer);
    }
    return 'done';
  }

  /** An inline run's `thenSet` ({ name: value }), set once it is over -- what a `then` would do, as data, so a
   * suspended run can be saved (the lift's call: `elo1` 2 after it). */
  applyThenSet(frame) {
    for (const [k, v] of Object.entries(frame.thenSet || {})) this.state.set(k, v);
  }

  /**
   * The suspended run (`this.suspended`, a script held at a conversation) as plain data, to be saved with a game,
   * and back: a room's handler by its room and position (compiled again), an inline run (a scene `exec welt`
   * runs, a lift's call) by its nodes, the run it came from under it; their one scope's own flags. A `then`
   * function cannot be kept -- an inline run with one comes back without it (its `thenSet` is kept).
   */
  snapshotSuspended() {
    const f = this.suspended;
    if (!f) return null;
    const scopeOf = (sc) => ({ handler: sc.handler, keys: [...(sc.keys || [])], zoneNow: sc.zoneNow });
    const one = (fr) => (fr.nodes
      ? { kind: 'inline', nodes: fr.nodes, pc: fr.pc, name: fr.name, pause: fr.pause, sub: fr.sub, thenSet: fr.thenSet, outer: fr.outer ? one(fr.outer) : null }
      : { kind: 'room', name: fr.name, pc: fr.pc, pause: fr.pause });
    return { frame: one(f), scope: scopeOf(f.scope), minigame: f.minigame };
  }

  restoreSuspended(snap) {
    if (!snap) { this.suspended = null; return; }
    const sc = snap.scope || {};
    const scope = { handler: sc.handler, keys: new Set(sc.keys || []), get: (name) => this.state.get(name) };
    for (const k of ['zoneNow']) if (sc[k] !== undefined) scope[k] = sc[k];
    const one = (fr) => {
      if (!fr) return undefined;
      if (fr.kind === 'inline') return { ...flatten(fr.nodes), nodes: fr.nodes, scope, pc: fr.pc, name: fr.name, pause: fr.pause, sub: fr.sub, thenSet: fr.thenSet, outer: one(fr.outer) };
      const room = this.rooms[fr.name];
      const { code, labels, initLabels } = compile(room);
      return { code, labels, initLabels, scope, pc: fr.pc, name: fr.name, pause: fr.pause };
    };
    this.suspended = { ...one(snap.frame), ...(snap.minigame !== undefined ? { minigame: snap.minigame } : {}) };
  }

  /** Carry on with the script a conversation, a minigame or a program interrupted. */
  resume() {
    if (!this.suspended) return 'done';
    // (the round's job and its state as it began not carried on: a conversation after it is not that job -- jobDone)
    const { minigame, before, ...frame } = this.suspended;
    this.suspended = null;
    // A conversation, a minigame or a program runs from the main loop, the
    // room's routine left (`exec`: 0EC8:3A91 -> 65E6). The script goes on
    // as the main loop enters the room again (`WELT`, 0000:02E7 -> 0EC8:0004):
    // [16C6], the zone clicked, -1 there (0EC8:000A), the scene's state
    // reset (026E:06AF: `cnt` [1887] and the last zone [1889] 0 -- the pages
    // count clicks anew), then the run from the line after the `exec`
    // (0EC8:0192..0199) with HOT = [16C6] (3292..329B) -- nothing reads the
    // pointer's zone in between (026E:07CD only on a click, 0EC8:01A9). So
    // `if hotN` (0EC8:3E68, [16C6]) is false from here on, wherever the
    // pointer is: a `j begin` redraws the room instead of running the
    // handler again -- the games hall after a program (spielo.par: `j begin`,
    // then its `if hotN`), Jaques after "Nee... Ich komme später wieder"
    // (jaques.par 193), the underworld's doors after the Silizian's "needs
    // power" (`03111503` HOT3, `j anf`: as the handler, for ever).
    if (frame.scope) frame.scope.zoneNow = -1;
    this.state.set('hot', -1);
    this.log({ kind: 'resume', room: frame.name });
    return this.drive(frame);
  }

  execute(node, scope) {
    const op = node.op;
    if (node.kind === 'assign') {
      // A `$` variable holds text, and assigning to one is not arithmetic:
      // `se laser$ '-------------'` sets thirteen barrier flags and
      // `ad multi$ alex` concatenates. Running both through `toNumber` made
      // every string in the game come out as 0.
      if (String(node.variable).endsWith('$')) {
        const current = String(this.state.get(node.variable) ?? '');
        const operand = resolveText(node.value, this.state);
        const next = node.action === 'set' ? operand : current + operand;
        this.state.set(node.variable, next);
        this.log({ kind: 'assign', variable: node.variable, from: current,
                   to: next, line: node.line, source: node.source });
        return;
      }
      const fn = ASSIGN[node.action];
      const current = toNumber(this.state.get(node.variable));
      const operand = typeof node.value === 'number'
        ? node.value
        : toNumber(this.state.get(node.value));
      const next = fn(current, operand);
      this.state.set(node.variable, next);
      this.log({ kind: 'assign', variable: node.variable, from: current,
                 to: next, line: node.line, source: node.source });
      return;
    }
    if (op === 'return') {
      this.log({ kind: 'return', line: node.line, source: node.source });
      return 'stop';
    }
    if (op === 'exec' || op === 'exex') {
      return this.exec(node, scope);
    }
    if (op === 'load' || op === 'lo') {
      const args = (node.args || []).map((a) => a.toLowerCase());
      this.navigation = args;
      this.log({ kind: 'navigate', target: args, line: node.line,
                 source: node.source });
      // A load hands control to the room it names; nothing after it in this
      // script runs. init.par relies on it: `if tom4=1 -> lo gang` is
      // followed by the whole new-game block, which a player continuing an
      // old game must not get.
      return 'stop';
    }
    if (op === 'stop') {
      // init.par line 204, after the third wrong answer: the game ends.
      this.halted = true;
      this.log({ kind: 'halt', line: node.line, source: node.source });
      return 'stop';
    }
    if (op === 'random') {
      // Deterministic by default: the checker needs repeatable runs, and a
      // random branch that only sometimes fires would make "the ending is
      // reachable" unreproducible. The UI can override `this.rng`.
      const value = this.rng ? this.rng(node) : 0;
      this.state.set(node.args?.[0] ?? 'rnd1', value);
      this.log({ kind: 'random', variable: node.args?.[0], value,
                 line: node.line, source: node.source });
      return;
    }
    if (op === 'song') {
      this.song(node);
      return;
    }
    if (op === 'pr' || op === 'wr' || op === 'vwr' || op === 'print') {
      const raw = (node.args || []).join(' ').replace(/^c \d+ /, '').trim();
      const text = raw.replace(/#/g, ' ').trim();
      if (text) {
        // `raw` keeps the `#` line breaks (0EC8:216E) for the room view.
        // (`wr x y ...`, `vwr`: where, its x and y a number or a variable's value now -- Erika's puzzle writes at
        // `wr 180 mausy @` --, and vwr's parts joined, a variable its value now: vr/scenejob.js)
        const at = op === 'wr' || op === 'vwr' ? (() => {
          const a = node.args || [], val = (t) => Number(argValue(t, (n) => this.state.get(n))) || 0;
          if (a.length < 3) return null;
          const x = String(a[0]).toLowerCase() === 'c' ? 'c' : val(a[0]), y = val(a[1]);
          // (vwr's parts read off its line, a quote whole -- its args split it at its spaces: `vwr c 130 tom5 ' Widerstände
          // nimmst Du mit'`, unter15's -- each word not quoted a variable, its value; as vr/roomscript.js's lift screen)
          const line = /^vwr\s+\S+\s+\S+\s+(.*)$/i.exec(String(node.source ?? '').trim());
          const words = op !== 'vwr' ? a.slice(2).join(' ')
            : line ? [...line[1].matchAll(/'([^']*)'?|(\S+)/g)].map((q) => (q[1] !== undefined ? q[1] : String(this.state.get(q[2].toLowerCase()) ?? 0))).join('')
            : a.slice(2).map((t) => (/^'.*'$/.test(String(t)) ? String(t).slice(1, -1) : String(this.state.get(String(t).toLowerCase()) ?? 0))).join('');
          return { x, y, words };
        })() : null;
        // (vwr: what it writes is its parts, the values in -- not its line: "tom5 ' Widerstände ...'" said, the user's)
        const said = op === 'vwr' && at ? { text: at.words.replace(/#/g, ' ').trim(), raw: at.words } : { text, raw };
        this.log({ kind: 'print', text: said.text, ...(said.raw !== said.text ? { raw: said.raw } : {}), ...(at ? { at } : {}), line: node.line, source: node.source });
        return;
      }
    }
    if (op === 'array') {
      // `array SRC N DEST DEST`: the character at position N of SRC, counted
      // from 0, into DEST. The lift's `array aussteig$ etage1 multi$ multi$`
      // then `if multi$#'+'` is the permission check -- position n is etage
      // n -- and the laser doors read their barriers the same way out of
      // `laser$`.
      // ROCK.EXE (0EC8:3741..3802) always does both: the character read into
      // DEST, then VALUE written there -- a string variable's first
      // character, a quoted one, or a number's code. The lift's `array
      // aussteig$ etage1 multi$ multi$` writes back what it read; the laser
      // switches' `array laser$ 3 multi$ '+'` lift barrier 3; Erika's puzzle
      // (klatsch1) `array multi$ mausy ekc$ key$` sets a cell to key$ --
      // which written only for a quoted character never changed.
      const [src, index, dest, value] = node.args || [];
      const text = String(this.state.get(src) ?? '');
      const at = /^-?\d+$/.test(String(index)) ? Number(index) : Number(this.state.get(index));
      const ch = text.charAt(at) || '';
      if (dest) {
        const was = this.state.get(dest);
        this.state.set(dest, ch);
        this.log({ kind: 'assign', variable: dest, from: was, to: ch, line: node.line,
                   source: node.source });
      }
      if (value === undefined || at < 0) return;
      const v = String(value), literal = /^'(.*)'$/.exec(v);
      if (!literal && v.endsWith('$') && !String(this.state.get(v) ?? '')) return;   // (an empty one -- read past the end: nothing written)
      const put = literal ? (literal[1] || ' ').charAt(0)
        : v.endsWith('$') ? String(this.state.get(v)).charAt(0)
        : String.fromCharCode((/^-?\d+$/.test(v) ? Number(v) : Number(this.state.get(v)) || 0) & 0xff);
      const now = String(this.state.get(src) ?? '');
      const padded = now.padEnd(at + 1, '-');
      const next = padded.slice(0, at) + put + padded.slice(at + 1);
      if (next !== now) {
        this.state.set(src, next);
        this.log({ kind: 'assign', variable: src, from: now, to: next, line: node.line,
                   source: node.source });
      }
      return;
    }
    if (op === 'time') {
      this.advanceClock(...(node.args || []).map((a) => Number(a) || 0));
      this.log({ kind: 'time', args: node.args, line: node.line, source: node.source });   // (in the trace: where, for the pages)
      return;
    }
    if (UNKNOWN_OPS.has(op)) {
      this.log({ kind: 'unknown', op, args: node.args, line: node.line,
                 source: node.source });
    } else {
      this.log({ kind: 'skip', op, args: node.args, line: node.line,
                 source: node.source });
    }
    // ROCK.EXE's x-commands act on the game's own state before the script
    // goes on: the lift's `xyAnklick` sets `elo1` for the `if elo1=2` right
    // after it, and a Telefonbuch entry clicked holds the call (`exec dialog`)
    // inside the command. Whoever runs the engine can do that here; an
    // `{ inline, then }` it returns runs `inline` as part of the script,
    // then `then()`, then the script carries on.
    if (this.xcommand && /^x/i.test(op)) return this.xcommand(op, node.args || [], this.state);
    return undefined;
  }

  /**
   * Keep track of the music, which is state the scripts carry between rooms.
   *
   * `song load <module>` queues a tune, `play` and `in` (fade in) start it,
   * `stop`, `out` (fade out) and `off` end it. Nothing else resets it:
   * a room with a tune of its own mostly leaves it playing when you go back
   * into the corridor (7 of its 11 exits), and the 324 exits from rooms
   * without one leave whatever was on -- so a conversation in a room with no
   * tune is accompanied by whatever you walked in with. The reliable silence
   * is the lift, which fades out and stops before letting you out.
   */
  song(node) {
    const args = (node.args || []).map((a) => String(a).toLowerCase());
    const was = this.music ?? null;
    if (args[0] === 'load' && args[1]) this.queued = args[1];
    else if (args[0] === 'play' || args[0] === 'in') this.music = this.queued ?? this.music;
    else if (['stop', 'out', 'off', 'wait'].includes(args[0])) this.music = null;
    if ((this.music ?? null) !== was) {
      // `song wait` (0EC8:4866) fades the song out (FXDRIVER 19h) and holds
      // the script until it is silent; the page times both.
      this.log({ kind: 'music', from: was, to: this.music ?? null,
                 // ROCK.EXE reads the first letter (4727): `off` is `out`.
                 fade: args[0] === 'wait' ? 'wait' : args[0].startsWith('o') ? 'out' : undefined,
                 line: node.line, source: node.source });
    }
  }

  exec(node, scope = null) {
    const args = (node.args || []).map((a) => a.replace(/^!/, ''));
    const what = (args[0] || '').toLowerCase();
    // (every `exec` a script runs -- a conversation, a job, `exec welt` -- goes through 0EC8:0D66, which (0D6E..0D92),
    // once a room's script has run (DS:17CC, set as a .par loads, 0EC8:0140), with no number typed on the lift's keypad
    // (DS:1A17) and `elo1` not 2 (a call's: 2337), sets `elo1` 3: the lift's script reads it after a conversation in it --
    // the keypad's number box drawn again (`if elo1=3`), the ride's argument (`xaufab elo1`: the Erlebniswelt's strip).
    // `phoneTyped()`: the page's keypad, what is typed there now)
    {
      const was = Number(this.state.get('elo1'));
      if (was !== 2 && was !== 3 && !this.phoneTyped?.()) {
        this.state.set('elo1', 3);
      }
    }
    if (what === 'dialog') {
      const who = (args[1] || '').toLowerCase();
      // (someone the story holds elsewhere -- hiding, at the Liga's meeting, trapped: not here to talk, the rooms'
      // conditions keep them from being drawn, this the net under them; the lift's calls and screens reach anywhere --
      // shared/whereabouts.js)
      if (scope?.room && scope.room !== LIFT && heldElsewhere(who, scope.room, (n) => this.state.get(n))) {
        this.log({ kind: 'note', line: node.line, source: node.source, text: `${who} is not here: the story holds them elsewhere (shared/whereabouts.js)` });
        return undefined;
      }
      let name = (args[2] || '').toLowerCase();
      let label = null;
      if (name.includes(':')) [name, label] = name.split(':');
      const key = `${who}/${name}`;
      // Pool dispatches (`random`, `gang`), digit-prefixed names (`2aufzug`)
      // and `..\\` paths resolve to real conversations; see dialogueSites.
      const known = Object.prototype.hasOwnProperty.call(this.dialogues, key)
        || /^(random|gang)$/.test(name) || /^\d/.test(name) || name.startsWith('..');
      // A third word starting with M puts the portrait on the other side,
      // mirrored (0D4D:039E..03AF: `exec dialog !mcclone liga2 m`).
      const mirror = /^m/i.test(String(args[3] || ''));
      this.pending.push({ character: who, dialogue: name, label, key, known, mirror });
      this.log({ kind: 'dialogue', character: who, dialogue: name, label,
                 key, known, line: node.line, source: node.source });
      return 'dialog';
    }
    // `exec welt _rita`, `exec <script>` -- running another script inline.
    const call = this.log({ kind: 'call', target: args, line: node.line,
                            source: node.source });
    // With `inlineScenes`, a scene without an INIT runs here and now, as
    // ROCK.EXE's `exec welt` does (a subroutine: its `return` comes back
    // to the next line) -- the bed's `exec welt dream1` plays the dream, its
    // `song load rftraum` and `song stop`, before the bed's own `song load
    // rfindust`. A scene with an INIT is a place, which whoever runs the
    // engine enters (the page; the planner reads the scenes itself).
    if (what === 'welt' && this.inlineScenes) {
      // (its file `data\<name>.par`: DOS keeps 8 characters of a name -- E19's and E21's walkers'
      // `exec welt \`jutenber` opens `\`jutenbe.par`, Johanna's)
      const name = String(args[1] || '').toLowerCase();
      const scene = this.rooms[name] ?? this.rooms[name.slice(0, 8)];
      if (scene && !scene.body?.some((n) => n.op === 'if'
          && String(n.condition?.source || '').trim().toLowerCase() === 'init')) {
        call.inline = true;
        return { inline: scene.body, sub: true };
      }
      // A scene with an INIT the page plays and comes back from (Erika's
      // gossip puzzles, `exec welt klatsch0`: vr/scenejob.js): the script
      // waits there, as for a job, and goes on from the next line after it.
      if (scene && this.playableScene?.(name)) return { minigame: `scene:${name}` };
    }
    // `exec berufe,N` is minigame N, which leaves its result in `bback_2`..
    // `bback_4` and `break`. Not played here; whoever runs the engine can
    // say how it went (the planner tries it both ways), or, with
    // `playable(N)` true, play it: the script is suspended until then.
    if (what === 'berufe') {
      if (this.minigame) this.minigame(args, this.state);
      else if (this.playable?.(Number(args[1]))) return { minigame: Number(args[1]) };
    }
    // `exec games\rocktris [nosound]`: a games hall program (spielo.par).
    // It writes nothing back (but ours: Logical its levels won, `programWrites`); with `playableArcade(name)` the page plays it
    // and the script waits, as for a minigame (`arcade:<name>[:nosound]`).
    const program = /^games\\(\w+)$/.exec(what)?.[1];
    if (program && !this.minigame && this.playableArcade?.(program)) {
      return { minigame: `arcade:${program}${String(args[1] || '').toLowerCase() === 'nosound' ? ':nosound' : ''}` };
    }
  }
}

// ---------------------------------------------------------------------------
// Where a conversation can be reached from
//
// Every `exec dialog` in every room script sits under some chain of `if`s.
// Collecting those chains gives, for each conversation, the list of places
// it can be entered and the condition each entry needs. Evaluating those
// against the current variables answers "who can I talk to right now".
//
// Two honest limits, both reported rather than hidden:
//
//   * This is a path condition *inside one script*. It says nothing about
//     whether the player can physically walk to that room, or whether the
//     hotspot is on screen. A site that reads `open` means "if you trigger
//     this handler here, the conversation runs".
//   * A path crossing `random` depends on a die roll -- `init.par` picks one
//     of fifteen quiz questions that way -- so those sites are 'chance',
//     never 'open'.

const HANDLER_RE = /^(hot|phone)\d+$/;

function handlerOf(chain) {
  // A negated test names a handler you are *not* in. `erlebnis.par` puts its
  // hotspot handlers in the `else` of `IF INIT`, so the chain to the
  // Schwimmbad reads `!init & ... & hot1`; taking `init` from the negated
  // link made `hot1` false and closed every exit of the Erlebniswelt.
  for (const { condition, negated } of chain) {
    if (negated) continue;
    for (const group of condition.groups || []) {
      for (const entry of group) {
        const t = entry.term;
        if (t.kind === 'truthy' &&
            (t.name === 'init' || HANDLER_RE.test(t.name))) {
          return t.name;
        }
      }
    }
  }
  return null;
}

/**
 * Which conversation a pool dispatch would run, and how many are left.
 *
 * `gang$` is 61 characters for `gang/00`..`gang/60` and `random$` is 50 for
 * `random/00`..`random/48` -- one slot each, counting how often that file
 * was heard (`0` never). The real pickers are web/app.js `drawFromPool` and
 * vr/dialogue.js `poolKey`, which count up themselves; this is their preview
 * and fallback: the first file never heard, and how many such are left.
 */
/** What a games hall program writes back into the script's variables: its result's upper-case keys (Logical's
 *  BBACK_1, ours -- the levels won: web/arcade/logical.js), not its score or the like, which are the page's. */
export function programWrites(result) {
  return Object.fromEntries(Object.entries(result ?? {}).filter(([k]) => /^[A-Z][A-Z0-9_]*$/.test(k)));
}

/** The jobs that end with BREAK 1 on their own: the Info-Assistent's F2 and Esc hand the text in (BERUFE.EXE 5D46,
 *  compared all the same -- VR's monitor button) -- for them BREAK 1 is a result, written as 0. */
export const HAND_IN = new Set([7, 15]);

/**
 * A job's result written back into the script's variables, the job the engine waits for (`suspended.minigame`):
 * `exec berufe N`'s, a games hall program's (its upper-case keys, programWrites), a scene's. The door -- `DOOR` 1, VR's
 * job room left by its door; or BREAK 1 from a job that has no other way to stop, /web's Esc -- is the round not
 * started (the user's, 2026-12-18; README "Changed from the original"): the state as it was when the round started,
 * `break` 1 for the script's (shared/jobs.js: the job's generic line, no pay, no time). A games hall program has no
 * rounds: its door ends the game, what it has written stays (Logical's levels won). Returns `{ door }`.
 */
export function jobDone(engine, result, log = () => {}) {
  const s = engine.suspended;
  const n = String(s?.minigame ?? '');
  const arcade = n.startsWith('arcade:');
  const writes = arcade ? programWrites(result) : { ...(result ?? {}) };
  const door = !arcade && (Number(writes.DOOR) === 1 || (Number(writes.BREAK) === 1 && !HAND_IN.has(Number(n))));
  delete writes.DOOR;
  if (arcade) delete writes.BREAK;   // (the door's, not the program's)
  if (!arcade && Number(writes.BREAK) === 1 && !door) writes.BREAK = 0;   // (a text handed in)
  if (door && s?.before) {
    const was = engine.state.snapshot();
    engine.state.restore(s.before);
    engine.state.set('break', 1);
    log({ kind: 'note', text: `${n}: the door -- the round not started`, changes: State.diff(was, engine.state.snapshot()) });
    return { door };
  }
  for (const [k, v] of Object.entries(writes)) {
    const name = k.toLowerCase(), was = engine.state.get(name);
    engine.state.set(name, v);
    log({ kind: 'assign', variable: name, from: was, to: v });
  }
  if (door) engine.state.set('break', 1);
  return { door };
}

export function poolPick(pool, state, dialogues) {
  const marks = String(state.get(`${pool}$`) || '');
  const spent = (ch) => ch !== '0';
  let left = 0;
  let first = null;
  for (let i = 0; i < marks.length; i += 1) {
    if (marks[i] === '@' || marks[i] === undefined) continue;
    const key = `${pool}/${String(i).padStart(2, '0')}`;
    if (!dialogues[key]) continue;
    if (spent(marks[i])) continue;
    left += 1;
    if (first === null) first = key;
  }
  return { key: first, left };
}

/**
 * Variables that carry the story, as opposed to bookkeeping: everything but
 * the handlers' scratch registers, position and clock, and the running
 * totals small talk and vending machines nudge all the time (money, sympathy,
 * calories, tiredness) -- and our side jobs' clocks (shared/ownvars.js: `kurzeit`, `kurdauer`, `almazeit`), as
 * `zeit` was.
 */
export function isStoryVar(name) {
  return !/^(tom\d?|cnt\d*|multi\$|etage1?|gangx1?|gangy|gangd|st|minute|sekunde|tag|zeit|kurdauer|almazeit|elo\d?|mausx|mausy|hot|key|rnd\d*|money|sympa|kalorie|muede|random\$|gang\$|perso|beruf_\d|bback_\d)$/i
    .test(String(name || ''));
}

const ASSIGN_OPS = new Set(['set', 'se', 'add', 'ad', 'sub', 'mul', 'div']);

/**
 * Every test the room scripts make, by variable: `{op, value}`. A variable
 * no script ever tests cannot move the story, however a conversation sets
 * it -- `AXELTREFF` is only read by Knister's own lines.
 */
const testsOf = new WeakMap();
export function scriptTests(rooms) {
  if (testsOf.has(rooms)) return testsOf.get(rooms);
  const out = new Map();
  const note = (name, op, value) => {
    const k = String(name).toLowerCase();
    if (!out.has(k)) out.set(k, []);
    out.get(k).push({ op, value });
  };
  const terms = (cond) => {
    for (const g of cond?.groups || []) {
      for (const { term } of g) {
        if (term.kind === 'truthy') note(term.name, 'truthy', null);
        else if (term.kind === 'compare' && typeof term.left === 'string') {
          note(term.left, term.op, term.right);
        }
      }
    }
  };
  const walk = (nodes) => {
    for (const n of nodes || []) {
      if (n.op === 'if') { terms(n.condition); walk(n.then); walk(n.else); }
    }
  };
  for (const room of Object.values(rooms)) {
    walk(room.body);
    for (const c of room.presence?.cels || []) terms(c.parsed);
  }
  testsOf.set(rooms, out);
  return out;
}

/**
 * Whether assigning `value` to `name` can change a test somewhere. Talking
 * to Fred sets `fred` to 1; the only script that tests `fred` is the
 * underworld door `texttur`, for `fred=100` -- a door state that shares the
 * name. So an equality test counts only for the value assigned or for 0,
 * where the variable starts; an ordering test, or an `add`, always counts.
 */
export function isStoryAssign(tests, name, value = null) {
  if (!isStoryVar(name)) return false;
  const seen = tests.get(String(name).toLowerCase());
  if (!seen) return false;
  if (value === null || typeof value !== 'number') return true;
  return seen.some((t) => !['=', '#'].includes(t.op)
    || typeof t.value !== 'number' || t.value === value || t.value === 0);
}

/** `array S N D 'c'` writes character c at N of S -- the laser switches. */
function isArrayWrite(node) {
  return node.op === 'array' && /^'.*'$/.test(String(node.args?.[3] ?? ''));
}

function assignedValue(node) {
  if (node.op !== 'set' && node.op !== 'se') return null;
  const raw = node.value ?? node.args?.[1];
  return /^-?\d+$/.test(String(raw)) ? Number(raw) : null;
}

/**
 * Story variables a block of statements assigns, conditions included --
 * up to the first jump or scene change, after which the rest never runs
 * (each person's branch on the LBS screen ends in `j daswars` / `j begin`).
 */
const LEAVES = new Set(['j', 'jump', 'goto', 'return', 'load', 'lo', 'stop']);
function assignedIn(nodes, tests, out = new Set()) {
  for (const node of nodes || []) {
    if (LEAVES.has(node.op)) break;
    if (node.op === 'if') {
      assignedIn(node.then, tests, out);
      assignedIn(node.else, tests, out);
    } else if (ASSIGN_OPS.has(node.op) || isArrayWrite(node)) {
      const v = node.variable || node.args?.[0];
      if (v && isStoryAssign(tests, v, assignedValue(node))) out.add(String(v).toLowerCase());
    }
  }
  return [...out];
}

/**
 * Hotspots a room's INIT takes away, and under what condition.
 *
 * `ki N` / `kill N` removes hotspot N. The Piano Bar keeps Loretta only `if
 * st>17 or stufe=1` and otherwise runs `kill 2`; `rechner` shows the pyramid
 * `if stufe=3 and robot=4` and otherwise `ki 30`. So the hotspot is there
 * exactly when the condition that kills it does not hold -- read here for
 * the common case of one condition; a kill under none means never.
 */
export const NEVER = Symbol('never');
function initKills(room) {
  const out = new Map();
  const walk = (nodes, chain, inside) => {
    for (const node of nodes || []) {
      if (node.op === 'if') {
        const src = (node.condition?.source || '').trim().toLowerCase();
        if (!inside && src === 'init') { walk(node.then, [], true); continue; }
        if (!inside) continue;
        walk(node.then, [...chain, { condition: node.condition, negated: false }], true);
        walk(node.else, [...chain, { condition: node.condition, negated: true }], true);
      } else if (inside && node.op === 'hot') {
        // A fresh hotspot map: what was killed before is back. The Piano
        // Bar kills 1-4 outright, then loads `bar.hot 1` and kills them
        // again only under conditions.
        out.clear();
      } else if (inside && (node.op === 'ki' || node.op === 'kill')) {
        const n = Number(node.args?.[0]);
        if (Number.isFinite(n)) out.set(n, chain);
      }
    }
  };
  walk(room?.body, [], false);
  return out;
}
const killsOf = new WeakMap();
function killGuard(room, handler) {
  const hot = /^hot(\d+)$/i.exec(handler || '');
  if (!hot || !room) return null;
  if (!killsOf.has(room)) killsOf.set(room, initKills(room));
  const chain = killsOf.get(room).get(Number(hot[1]));
  if (!chain) return null;
  if (!chain.length) return NEVER;
  if (chain.length > 1) return null;
  return { condition: chain[0].condition, negated: !chain[0].negated, kill: true };
}

/**
 * Things to click that are not people: every hotspot handler in a room that
 * starts no conversation and does something -- prints a description, or
 * sets a story variable. The pyramid in `rechner` (`Du nimmst die gesuchte
 * Pyramide`, `set robot 5`) is the case that made this necessary: stage 3
 * cannot be finished by talking.
 */
export function objectSites(rooms) {
  const out = [];
  const tests = scriptTests(rooms);
  const hasDialog = (nodes) => (nodes || []).some((n) => (n.op === 'if'
    ? hasDialog(n.then) || hasDialog(n.else)
    : (n.op === 'exec' || n.op === 'exex')
      && String(n.args?.[0] || '').toLowerCase() === 'dialog'));
  const firstText = (nodes) => {
    for (const n of nodes || []) {
      if (n.op === 'if') {
        const t = firstText(n.then) || firstText(n.else);
        if (t) return t;
      } else if (['pr', 'wr', 'vwr', 'print'].includes(n.op) && n.args?.length) {
        const t = n.args.join(' ').replace(/^c \d+ /, '').replace(/#/g, ' ').trim();
        if (t) return t;
      }
    }
    return null;
  };
  // The chain down to the first story assignment, so a click is set up to
  // reach it, as `talkTo` does for a conversation.
  const storyChain = (nodes, chain) => {
    for (const n of nodes || []) {
      if (n.op === 'if') {
        const a = storyChain(n.then, [...chain, { condition: n.condition, negated: false }]);
        if (a) return a;
        const b = storyChain(n.else, [...chain, { condition: n.condition, negated: true }]);
        if (b) return b;
      } else if ((ASSIGN_OPS.has(n.op) || isArrayWrite(n))
          && isStoryAssign(tests, n.variable || n.args?.[0], assignedValue(n))) {
        return chain;
      }
    }
    return null;
  };
  for (const [name, room] of Object.entries(rooms)) {
    // Walking in can move the story on by itself: `07310702` sets `robot 6`
    // in its INIT at stage 4, no conversation, no hotspot. Such a room is a
    // step too -- "enter".
    const init = (room.body || []).find((n) => n.op === 'if'
      && (n.condition?.source || '').trim().toLowerCase() === 'init');
    // An INIT that does hold conversations can still move the story by
    // itself, in a block with none: stepping into the lift at stage 5
    // with `robot=6 and puzzle=0` sets `puzzle 1`, no call. That is a step
    // too, separate from the calls (which are conversation sites).
    if (init && hasDialog(init.then)) {
      const quiet = init.then.filter((n) => n.op === 'if' && !hasDialog([n]));
      const sets = assignedIn(quiet, tests);
      if (sets.length) {
        const head = { condition: init.condition, negated: false };
        out.push({
          key: null, object: true, entry: true, character: `enter ${name}`, room: name,
          handler: 'init', label: `enter ${name}`, sets, story: true,
          guards: [head], open: [head],
          localScratch: scratchAssignedIn(room), line: init.line,
        });
      }
    }
    if (init && !hasDialog(init.then)) {
      const sets = assignedIn(init.then, tests);
      if (sets.length) {
        const head = { condition: init.condition, negated: false };
        out.push({
          key: null, object: true, entry: true, character: `enter ${name}`, room: name,
          handler: 'init', label: `enter ${name}`, sets, story: true,
          guards: [head, ...(storyChain(init.then, []) || [])],
          localScratch: scratchAssignedIn(room), line: init.line,
        });
      }
    }
    for (const node of room.body || []) {
      if (node.op !== 'if') continue;
      const src = (node.condition?.source || '').trim().toLowerCase();
      if (!/^hot\d+$/.test(src)) continue;
      const body = node.then || [];
      // A handler with a conversation is a person -- unless it also leads
      // somewhere: the hub's door plays the Sicilian's welcome once (`if
      // scotfrag#11`) and from then on just opens. That other path is a
      // thing to use too.
      const leads = (nodes) => (nodes || []).some((n) => (n.op === 'if'
        ? leads(n.then) || leads(n.else) : n.op === 'load' || n.op === 'lo'));
      const mixed = hasDialog(body);
      if (mixed && !leads(body)) continue;
      const handler = src;
      const removed = killGuard(room, handler);
      if (removed === NEVER) continue;
      const sets = assignedIn(body, tests);
      const label = mixed ? null : firstText(body);
      if (!sets.length && !label && !mixed) continue;
      const head = { condition: node.condition, negated: false };
      // A door path in a conversation handler needs only its hotspot.
      const chain = sets.length && !mixed ? storyChain(body, [head]) || [head] : [head];
      out.push({
        key: null, object: true, mixed, character: label || handler, room: name, handler,
        label: label || (mixed ? `a door (hotspot ${handler.slice(3)})` : `hotspot ${handler.slice(3)}`), sets,
        story: sets.length > 0,
        guards: [removed, presenceGuard(room, handler), ...chain].filter(Boolean),
        // What it takes to click it at all; `guards` goes on to the first
        // story assignment, but a handler can have others further on (the
        // Platinenrohlinge give `puzzle 10` at 0, add 10 below 7).
        open: [removed, presenceGuard(room, handler), head].filter(Boolean),
        localScratch: scratchAssignedIn(room),
        line: node.line,
      });
    }
  }
  return out;
}

/**
 * Whether the person behind a hotspot is drawn at all, as a guard.
 *
 * The room script does not say: Scotty's office handles `IF HOT34` with no
 * time test anywhere. The scene does -- `grafix/rach039.vb` gives each cel of
 * `rach039.mix` a condition, and cel *i* owns hotspot *N + i* (see
 * `tools/vision/scene.py`). Scotty's body is drawn, and so clickable, only
 * `st>11 and st<15 and stufe>1`; before that Larsen stands there instead.
 * So the cel's condition sits in front of everything the hotspot runs.
 */
function presenceGuard(room, handler) {
  const hot = /^hot(\d+)$/i.exec(handler || '');
  if (!hot || !room?.presence) return null;
  const cel = room.presence.cels.find((c) => c.hotspot === Number(hot[1]));
  if (!cel) return null;
  return { condition: cel.parsed, negated: false, presence: cel.cel };
}

export function dialogueSites(rooms, dialogues = null) {
  const sites = [];
  const tests = scriptTests(rooms);
  const dialoguesHave = (key) => !dialogues || Boolean(dialogues[key]);

  // `tail` is what runs after the current block in the enclosing ones, so a
  // site's `sets` sees the whole rest of its handler: Scotty's job offer
  // `brikint` sits in `if stufe=1 and robot<10`, and the `set robot 10` it
  // leads to comes after that block closes.
  const walk = (nodes, room, chain, chance, tail = []) => {
    for (const [index, node] of nodes.entries()) {
      const after = [nodes.slice(index + 1), ...tail];
      if (node.op === 'if') {
        const mine = { condition: node.condition, negated: false };
        walk(node.then || [], room, [...chain, mine], chance, after);
        if (node.else && node.else.length) {
          walk(node.else, room,
               [...chain, { condition: node.condition, negated: true }],
               chance, after);
        }
        continue;
      }
      // `random VAR N` leaves the sites after it to chance only if they
      // test VAR. `RANDOM PERSO 3` in the Prozeßsteuerung picks who stands
      // at the desk; Grete's `robbi2` right after it in INIT depends on
      // `stufe=2 and robot=2` alone, and taking it as chance let her small
      // talk win the click.
      if (node.op === 'random') {
        chance = [...(chance || []), String(node.args?.[0] || '').toLowerCase()];
      }
      if (node.op !== 'exec' && node.op !== 'exex') continue;
      const args = (node.args || []).map((a) => a.replace(/^!/, ''));
      if ((args[0] || '').toLowerCase() !== 'dialog') continue;
      let who = (args[1] || '').toLowerCase();
      let what = (args[2] || '').toLowerCase();
      if (what.includes(':')) [what] = what.split(':');

      // `exec dialog` names its target three ways besides the plain one.
      // Taking the words literally left 327 of the 732 sites pointing at
      // conversations that do not exist, which made them look like broken
      // content; all 327 are one of these.
      //
      // A DOS relative path reaches another character's folder: `tom
      // ..\elo\bug` is `elo/bug`. Six sites, four distinct.
      const rel = /^\.\.[\\/]([^\\/]+)[\\/](.+)$/.exec(what);
      if (rel) { [, who, what] = rel; }

      // A leading 2 is a prefix on the name, not part of it: there is no
      // `silizian/2alien`, only `silizian/alien`.
      //
      // Where it appears says what it is for. Of the 72 sites whose name
      // starts with a digit, 40 are `max/00`..`max/014` in `anfang` and
      // `init`, where the digits *are* the name -- hence the existence
      // check. Of the remaining 31, thirteen sit in `aufzug`, the lift:
      // `loretta/2zumir`, `elo/2robbitel`, `scotty/2untertel`,
      // `rita/2kurirang` and the rest, nine characters in all, six of the
      // names containing `tel`. Nobody is standing in a lift to be clicked,
      // so these are conversations the script starts *at* the player -- the
      // calls you get on the way up. The others are the Silizianer turning
      // up at a door. ROCK.EXE strips only a 2 (0D4D:0246), which puts the
      // speaker on a screen; `mcclone/4orgel` is a file of that name.
      const prefixed = /^(\d+)(.+)$/.exec(what);
      let unprompted = false;
      if (prefixed && !dialoguesHave(`${who}/${what}`)) {
        what = prefixed[2];
        unprompted = true;
      }

      // `random` and `gang` are not conversations but the two shared pools
      // of corridor small talk -- `random/00`..`random/48` and
      // `gang/00`..`gang/60`. `exec dialog KLEFISCH random` means "Klefisch
      // says one of the random lines", which is why a passer-by can wear a
      // character's face and say something with nothing to do with them.
      // 290 sites, across 40 characters for `random` and 9 for `gang`.
      const pool = (what === 'random' || what === 'gang') ? what : null;

      const handler = handlerOf(chain);
      const phone = /^phone(\d+)$/.exec(handler || '');
      const drawn = presenceGuard(rooms[room], handler);
      const removed = killGuard(rooms[room], handler);
      if (removed === NEVER) continue;
      sites.push({
        key: `${who}/${what}`,
        character: who,
        dialogue: what,
        pool,
        unprompted: unprompted && !phone,
        phone: phone ? Number(phone[1]) : null,
        localScratch: scratchAssignedIn(rooms[room]),
        room,
        handler,
        guards: [removed, drawn, ...chain].filter(Boolean),
        // What the script does right after: the story variables it sets.
        sets: assignedIn([].concat(...[nodes.slice(index + 1), ...tail]), tests),
        chance: (chance || []).some((v) => v && chain.some((link) =>
          new RegExp(`\\b${v.replace(/[$]/g, '\\$')}\\b`, 'i')
            .test(link.condition?.source || ''))),
        line: node.line,
      });
    }
  };

  for (const [name, room] of Object.entries(rooms)) {
    walk(room.body || [], name, [], []);
  }
  return sites;
}

/**
 * Registers a room script uses for its own bookkeeping, not for the story.
 *
 * `tom`..`tom5` are written 1017 times across the scripts and mean something
 * different in every room. In `34200300.par` the `hot7` handler is a
 * dispatch -- `if tom3=3` selects Klefisch, `if tom3=4` the next person --
 * and `tom4` is the two-click pattern: the first click runs
 * `pr Eusebia Klefisch` and `se tom4 2`, the second runs the conversation.
 * `cnt1` does the same job in `30400700.par`, separating look-at from
 * talk-to.
 *
 * None of that is story state, so a guard testing one is control flow
 * inside the handler rather than a condition on the run. Treating them as
 * story conditions left 287 of the 625 sites blocked at a cold start
 * blocked *only* by these -- including every one of Loretta's in the
 * LBS-Zentrale, which failed on `tom3=6` and `tom4=2` and so never
 * appeared.
 */
// (`multi$` too, where the room itself fills it: `array laser$ N multi$
// multi$` reads one barrier into it just before the `if multi$#'+'` that
// tests it -- the switch rooms; left over from elsewhere it hid them.)
const SCRATCH = /^(tom[1-5]?|cnt\d*|rnd\d*|multi\$)$/;

/**
 * Scratch registers a room's own script sets to something other than zero.
 *
 * This is what separates bookkeeping from a gate, and the two cases are
 * clean. `34200300.par` assigns `tom3` every value from 0 to 6 and `tom4`
 * the value 2, so its `if tom3=6` and `if tom4=2` are positions the handler
 * reaches by itself -- scroll to Loretta, click twice. `init.par` assigns
 * `tom`..`tom5` **only zero**, so its `if tom4=1` is not something the
 * handler can bring about: the quiz sets it, and until then the tower
 * really is shut.
 *
 * Without the distinction, treating all scratch guards as control flow
 * opened every edge out of `init` and reported 226 rooms reachable before
 * Max had let the player through the door.
 */
const scratchCache = new WeakMap();

function scratchAssignedIn(room) {
  let found = scratchCache.get(room);
  if (found) return found;
  found = new Set();
  const walk = (nodes) => {
    for (const node of nodes) {
      const name = String(node.variable || '').toLowerCase();
      if (node.kind === 'assign' && SCRATCH.test(name)
          && String(node.value) !== '0') {
        found.add(name);
      }
      const into = String(node.args?.[3] || '').toLowerCase();
      if (node.op === 'array' && SCRATCH.test(into)) found.add(into);
      walk(node.then || []);
      walk(node.else || []);
    }
  };
  walk(room?.body || []);
  scratchCache.set(room, found);
  return found;
}

function isScratchClause(source, local) {
  const names = String(source || '').toLowerCase()
    .match(/[a-z_]\w*\$?/g) || [];
  const real = names.filter((n) => !['and', 'or', 'not'].includes(n));
  // `cntN` is ROCK.EXE's own count of clicks on the same zone (0EC8:01FF),
  // never assigned by a script but always within reach: a first click names
  // a thing, the next uses it. A save or a click elsewhere leaves `cnt1` at
  // 1, which read as a gate hid every `if cnt1 -> pr <Name>` conversation.
  const clicks = (n) => /^cnt\d*$/.test(n);
  return real.length > 0
      && real.every((n) => clicks(n) || (SCRATCH.test(n) && local?.has(n)));
}

/**
 * Evaluate one site against the current state.
 *
 * Returns `{status, clauses}` where status is 'open', 'blocked' or 'chance'
 * and `clauses` says which link in the chain decided it, so the UI can show
 * *why* a character is out of reach rather than just that they are.
 */
export function evaluateSite(site, state) {
  const scope = {
    handler: site.handler || 'init',
    keys: new Set(),
    get: (name) => state.get(name),
  };
  const clauses = [];
  let open = true;
  let scratch = false;
  for (const link of site.guards) {
    const raw = evaluateCondition(link.condition, scope);
    const holds = link.negated ? !raw : raw;
    const bookkeeping = !holds
      && isScratchClause(link.condition.source || '', site.localScratch);
    clauses.push({
      source: link.condition.source || '',
      negated: link.negated,
      holds,
      scratch: bookkeeping,
    });
    if (bookkeeping) scratch = true;
    else if (!holds) open = false;
  }
  let status = open ? 'open' : 'blocked';
  if (open && site.chance) status = 'chance';
  return { status, clauses, scratch };
}

// ---------------------------------------------------------------------------
// Where the player can get to
//
// A guard chain only answers "if you trigger this hotspot, does the
// conversation run". At the start of the game that is not the question: you
// are outside the tower talking to Max, and nothing else is in reach until
// he lets you in. So the room transitions matter as much as the guards.
//
// Transitions come from `load`/`lo` and `exec welt`, each carrying the same
// guard chain as a dialogue site. `load gang` is the corridor system.
//
// The corridor is decoded from `LEVELS.DAT` (see `corridorAreas` below and
// `tools/vision/levels.py`): which cells join up on each floor, the stairs
// between floors, where the lift lets you out and the Erlebniswelt's two
// exits. What is still not modelled is the laser barriers. `LASER$` is
// thirteen flags, `-` on and `+` off, toggled in pairs by the
// `schalt1`..`schalt6` switch rooms, and the barriers -- which appear later
// in the story -- do not merely block, they *route* you. Coming down the
// stairs in `corri01.dsc` record 35:
//
//     se gangy 13
//     if laser$=---++-+---++-   se gangx 3
//     el if laser$=---+--+---+++   se gangx 6
//     el                           se gangx 12
//
// so the combination decides which of E6's four short corridors you arrive
// in. That is why Fred sells the switch combinations. Those four landings
// are left out of reach rather than guessed at.
//
// A walk that starts in a scene with no floor (`init`, outside the tower)
// still takes every corridor room as in reach; those come out 'assumed'
// rather than 'open', so nothing downstream can claim the ending is
// reachable on the strength of a guess.

/**
 * The lift's videophone, as handlers of the lift script.
 *
 * You type a resident's Com-Code from the directory; the engine
 * (`xywaehlen`) rings `<who>/telefda` if they are at home by the
 * directory's hours, or their answering machine `<who>/telefweg`, and the
 * lift script carries on with its own post-call branch -- the one that,
 * after McClone has taken your call on his secret number at stage 4 (`r3
 * tom5` in `mcclone/telefda`), moves the story on with `set robot 2`. The
 * dialling is engine code, so it is written out here as a handler
 * `phone<code>` per number, and the rest of the workbench treats a call
 * like any other click.
 */
export function addPhones(rooms, tower, dialogues = null) {
  const lift = rooms[LIFT];
  if (!lift || !tower || lift.phones) return;
  const find = (nodes) => {
    for (const n of nodes || []) {
      if (n.op !== 'if') continue;
      if (/tom5\s*=\s*1/.test(n.condition?.source || '')) return n;
      const hit = find(n.then) || find(n.else);
      if (hit) return hit;
    }
    return null;
  };
  const after = find(lift.body);
  const entries = Object.values(tower.floors || {}).flat()
    .filter((e) => e.code && e.occupant);
  const has = (key) => !dialogues || Boolean(dialogues[key]);
  const call = (who, what, line) => ({ op: 'exec', args: ['dialog', `!${who}`, `2${what}`],
                                       line, source: `exec dialog !${who} 2${what}` });
  lift.phones = [];
  for (const e of entries) {
    const who = String(e.occupant).toLowerCase();
    const handler = `phone${e.code}`;
    const line = 90000 + lift.phones.length;
    const home = has(`${who}/telefda`) ? call(who, 'telefda', line) : null;
    const away = has(`${who}/telefweg`) ? call(who, 'telefweg', line) : null;
    if (!home && !away) continue;
    // (a held person's number: their answering machine -- shared/whereabouts.js)
    const answer = e.parsed && home && away ? phoneCondition(who, e.code, e.parsed.source) : null;
    const parsed = answer && answer !== e.parsed.source ? parseCondition(answer) : e.parsed;
    const ring = e.parsed && home && away
      ? [{ op: 'if', condition: parsed, then: [home], else: [away], line,
           source: `if ${parsed.source}` }]
      : [home || away];
    lift.body.push({
      op: 'if', line, source: `IF ${handler.toUpperCase()}`,
      condition: { groups: [[{ op: null, term: { kind: 'truthy', name: handler } }]],
                   source: handler.toUpperCase() },
      then: [...ring, ...(after ? [after] : [])],
    });
    lift.phones.push({ code: e.code, who, name: e.name, handler, ring });
  }
  expandMax(lift, tower.max || [], has);
}

/**
 * `xmax` -- Max asked, on the lift's first button and when nobody else
 * calls on the way in -- is engine code too (0EC8:5717): it reads
 * data\maxvb.dat, condition / conversation pairs, and plays the first
 * whose condition holds as `exec dialog !max <name>`. Written out as the
 * `if`/`else` chain that is.
 */
function expandMax(lift, pairs, has) {
  const chain = (line) => pairs.filter((p) => has(`max/${p.dialogue}`)).reduceRight((rest, p) => [{
    op: 'if', condition: p.condition, line, source: `if ${p.condition.source}`,
    then: [{ op: 'exec', args: ['dialog', '!max', p.dialogue], line,
             source: `exec dialog !max ${p.dialogue}` }],
    ...(rest.length ? { else: rest } : {}),
  }], []);
  const walk = (nodes) => {
    for (let k = 0; k < (nodes || []).length; k += 1) {
      const n = nodes[k];
      if (String(n.op || '').toLowerCase() === 'xmax' && pairs.length) {
        nodes.splice(k, 1, ...chain(n.line));
      } else if (n.op === 'if') { walk(n.then); walk(n.else); }
    }
  };
  walk(lift.body);
}

/**
 * Set a handler's scratch registers so a click reaches the site behind
 * them: which person on a shared screen (`tom3=6`), the second click rather
 * than the first that only prints the name (`tom4=2`).
 */
export function presetScratch(state, site) {
  for (const link of site.guards || []) {
    const group = link.condition?.groups?.[0];
    if (!group || group.length !== 1 || link.condition.groups.length !== 1) continue;
    const term = group[0].term;
    if (!/^(tom[1-5]?|cnt\d*)$/.test(term.left || term.name || '')) continue;
    if (term.kind === 'compare' && typeof term.right === 'number') {
      const wants = (term.op === '=') !== link.negated;
      if (wants) state.set(term.left, term.right);
      else if (Number(state.get(term.left)) === term.right) state.set(term.left, term.right + 1);
    } else if (term.kind === 'truthy') {
      state.set(term.name, link.negated ? 0 : 1);
    }
  }
}

/**
 * The stairs the laser barriers route.
 *
 * The red stairwell's foot is E7 (2,10); below it on E6 there is nothing to
 * land on, and going down there is where the corridor runs the laser
 * routing -- `_TREPPOU`, record 35 of `corri01.dsc`:
 *
 *     se gangy 13
 *     if laser$=---++-+---++-  se gangx 3
 *     el if laser$=---+--+---+++  se gangx 6
 *     el se gangx 12
 *     xt 3
 *
 * which drops you into one of E6's four short corridors at row 13, and at
 * stage 4 also moves the story on (`if stufe=4 and robot=2: se robot 3`).
 * The record's place in the corridor is not in the data (`corri01.dsc` has
 * no coordinates), so it is put on the one staircase whose way down leads
 * nowhere else. The step is added as a hotspot of `laser.par` -- the room
 * script of the same routing -- so it can be clicked like any object.
 */
export const LASER_STAIRS = { etage: 7, gangx: 2, gangy: 10, below: 6, row: 13,
                              lanes: [3, 6, 9, 12] };

/**
 * Which lane the routing drops you in, by barrier pattern. Two tables say
 * so: record 35 of `corri01.dsc` (quoted above) and `laser.par`, the room
 * script of the same routing (`-+-+-+-+-+-+-` lane 3, `-++++--------` 6,
 * `---------++++` 9, else 12), read here from the script itself. Which of
 * the two belongs to which staircase is not in the data, so either counts.
 */
const RECORD_35 = { routes: [['---++-+---++-', 3], ['---+--+---+++', 6]], fallback: 12 };
const tablesOf = new WeakMap();
export function laserTables(rooms) {
  if (tablesOf.has(rooms)) return tablesOf.get(rooms);
  const table = { routes: [], fallback: null };
  const init = (rooms.laser?.body || []).find((n) => n.op === 'if'
    && (n.condition?.source || '').trim().toLowerCase() === 'init');
  const down = (init?.then || []).find((n) => n.op === 'if')?.else || [];
  const walk = (nodes) => {
    for (const n of nodes) {
      if (n.op === 'if') {
        const t = n.condition?.groups?.[0]?.[0]?.term;
        const set = (n.then || []).find((m) => m.variable === 'gangx');
        if (t?.left === 'laser$' && set) table.routes.push([String(t.right), Number(set.value)]);
        walk(n.else || []);
      } else if (n.variable === 'gangx') {
        table.fallback = Number(n.value);
      }
    }
  };
  walk(down);
  const out = [RECORD_35, table];
  tablesOf.set(rooms, out);
  return out;
}

/** The lanes the stairs can drop you in with the barriers set to `laser`. */
export function lanesFor(rooms, laser) {
  const out = new Set();
  for (const t of laserTables(rooms)) {
    const hit = t.routes.find(([pattern]) => pattern === laser);
    const lane = hit ? hit[1] : t.fallback;
    if (lane) out.add(lane);
  }
  return out;
}

/** Every pattern a routing tests: what setting the barriers is for. */
export function laserPatterns(rooms) {
  return [...new Set(laserTables(rooms).flatMap((t) => t.routes.map(([p]) => p)))];
}

/**
 * The switches: barrier position -> the switch room and hotspot that flips
 * it. The six switch rooms off the Schaltzentrale on E7 (`07310702`) each
 * hold two (`schalt2`: 3 and 4 on HOT5 and HOT6); every press flips one.
 */
export function laserSwitches(rooms, underworld = false) {
  // The underworld's power switches write the same `laser$` (1..8): one
  // pair each in `schalty`, `schaltx`, `schaltz` and on the wall of
  // `00171403` (`schalt` is an unused copy of `schaltx`).
  const mine = underworld ? /^(schalt[xyz]|00171403)$/ : /^schalt\d$/;
  const out = new Map();
  for (const [name, room] of Object.entries(rooms)) {
    if (!mine.test(name)) continue;
    for (const n of room.body || []) {
      const hot = /^hot\d+$/i.exec((n.condition?.source || '').trim());
      if (n.op !== 'if' || !hot) continue;
      const write = JSON.stringify(n.then || []).match(/"args":\["laser\$","(\d+)","multi\$","'[+-]'"\]/);
      if (write && !out.has(Number(write[1]))) {
        out.set(Number(write[1]), { room: name, handler: hot[0].toLowerCase() });
      }
    }
  }
  return out;
}
export function addLaserStairs(rooms) {
  const room = rooms.laser;
  if (!room || room.stairs) return;
  room.stairs = true;
  const line = 91000;
  const cond = (src, groups) => ({ assumed_precedence: true, groups, source: src });
  const cmp = (left, op, right) => ({ op: null, term: { kind: 'compare', left, op, right } });
  room.body.push({
    op: 'if', line, source: 'IF HOT99',
    condition: cond('HOT99', [[{ op: null, term: { kind: 'truthy', name: 'hot99' } }]]),
    then: [
      { op: 'pr', args: ['Diese', 'Treppe', 'führt', 'nach', 'oben', 'oder', 'unten'],
        line, source: 'pr Diese Treppe führt nach oben oder unten' },
      { op: 'if', line, source: 'if stufe=4 and robot=2',
        condition: cond('stufe=4 and robot=2', [[cmp('stufe', '=', 4),
          { ...cmp('robot', '=', 2), op: 'and' }]]),
        then: [
          { op: 'se', args: ['robot', '3'], variable: 'robot', value: 3, action: 'set',
            kind: 'assign', line, source: 'se robot 3' },
          { op: 'se', args: ['maxplo', '10'], variable: 'maxplo', value: 10, action: 'set',
            kind: 'assign', line, source: 'se maxplo 10' },
        ] },
    ],
  });
}

/**
 * The organ in the Kapelle, as one step.
 *
 * You play it on the keyboard (`if key'P` ...): typing OBERTONVISION jumps
 * to `:StartVision`: a vision by stage, `se vision 1` at stage 4, and there
 * `if stufe=4 and robot=8 / se robot 10` -- the way past McClone's organ
 * scene. Keys cannot be pressed in a dry run, so the part from the label on
 * becomes a hotspot of its own, "play the organ", taken from the script.
 */
export function addOrgan(rooms) {
  const room = rooms.kapelle;
  if (!room || room.organ) return;
  const find = (nodes) => {
    for (const [i, n] of (nodes || []).entries()) {
      if (n.op === ':label' && String(n.label || '').toLowerCase() === 'startvision') {
        return nodes.slice(i + 1);
      }
      if (n.op === 'if') {
        const hit = find(n.then) || find(n.else);
        if (hit) return hit;
      }
    }
    return null;
  };
  const body = find(room.body);
  if (!body) return;
  room.organ = true;
  room.body.push({
    op: 'if', line: 92000, source: 'IF HOT98',
    condition: { assumed_precedence: true, source: 'HOT98',
                 groups: [[{ op: null, term: { kind: 'truthy', name: 'hot98' } }]] },
    then: [{ op: 'pr', args: ['Auf', 'der', 'Orgel', 'OBERTONVISION', 'tippen'],
             line: 92000, source: 'pr Auf der Orgel OBERTONVISION tippen' },
           ...body.filter((n) => !LEAVES.has(n.op))],
  });
}

export const CORRIDOR = 'gang';
export const LIFT = 'aufzug';

/**
 * Floors where the lift refuses to let you out: `aufzug.par` answers the
 * exit button with `fx 34` (the refusal sound) on 12, 15, 17, 19, 20 and
 * 22..26. They are reached by stairs -- E19 and E20 have no corridor at the
 * shafts at all.
 */
const NO_LIFT_EXIT = new Set([12, 15, 17, 19, 20, 22, 23, 24, 25, 26]);
const ERLEBNIS = 'erlebnis';

/**
 * The corridor network: which cells join up, floor by floor and by stairs.
 *
 * From `LEVELS.DAT` as `tools/vision/levels.py` describes it, checked against
 * the game's own floor plans: 0x00 is corridor, 0x20 a door, 0x10..0x14
 * stairs; 0x80 is empty space and 0x07 padding where a ring has fewer cells.
 * Along a ring the padding is skipped -- the cells either side of it are
 * neighbours -- and between rings a cell joins the one at the same column.
 * Stairs join the stair cell at the same place one floor up or down (70 of
 * the 75 have such a partner).
 *
 * Returns `{ areaAt(etage, gangx, gangy), shaftAreas(etage), next(area) }`
 * with areas as `etage:n` strings.
 */
export function corridorAreas(levels) {
  const W = levels.width;
  const cells = new Map();
  for (const floor of levels.floors) {
    const out = [];
    for (const [count, value] of floor.runs) {
      for (let i = 0; i < count; i += 1) out.push(value);
    }
    cells.set(floor.etage, out);
  }
  const PAD = 0x07;
  const stairs = (v) => v >= 0x10 && v <= 0x14;
  const walk = (v) => v === 0x00 || v === 0x20 || stairs(v);
  const area = new Map();          // "etage/x/y" (x 0-based) -> area key
  for (const [etage, c] of cells) {
    let n = 0;
    // Rows 1..22: the rings, and beyond ring 19 on E5..E10 the spokes and
    // the stairwell at gangy 21; rows 23-24 are fill (see `levels.py`).
    for (let y = 1; y <= 22; y += 1) {
      for (let x = 0; x < W; x += 1) {
        if (!walk(c[y * W + x]) || area.has(`${etage}/${x}/${y}`)) continue;
        const key = `${etage}:${n += 1}`;
        const todo = [[x, y]];
        area.set(`${etage}/${x}/${y}`, key);
        while (todo.length) {
          const [px, py] = todo.pop();
          const near = [];
          for (const step of [1, -1]) {
            let q = px;
            for (let i = 0; i < W; i += 1) {
              q = (q + step + W) % W;
              if (c[py * W + q] !== PAD) break;
            }
            near.push([q, py]);
          }
          if (py > 1) near.push([px, py - 1]);
          if (py < 22) near.push([px, py + 1]);
          for (const [qx, qy] of near) {
            const id = `${etage}/${qx}/${qy}`;
            if (area.has(id) || !walk(c[qy * W + qx])) continue;
            area.set(id, key);
            todo.push([qx, qy]);
          }
        }
      }
    }
  }
  const links = new Map();
  const link = (a, b) => {
    if (!links.has(a)) links.set(a, new Set());
    links.get(a).add(b);
  };
  // The stairs keep your position: `xtrepp 1`/`3` moves one floor up or
  // down at the same gangx/gangy, which is why the scripts that land you
  // somewhere else set the position first (the laser routing's `se gangx 3`
  // ... `xt 3`; `corri01.dsc`'s `set gangx 68` / `set gangy 19` / `xtrepp
  // 1`). So a staircase leads up where the cell above is somewhere to stand
  // -- stairs, but also corridor: E18 (61,13) comes out in E19's corridor
  // five cells from the next flight at (56,13).
  // With the wall landings below, every stair cell but E6's four laser
  // landings (x 3/6/9/12, reached only by the laser routing) has a way on.
  // A stairwell can also end on a wall panel (1..4): the stairs land there,
  // and you step off into the corridor the panel faces. E10 (2,10) is one,
  // facing north onto (2,9), between the red flights E7-E9 and E11-E12; E5
  // (30,18) another, facing south onto ring 19. Read as dead ends they cut
  // two legs of a route walked in the game, E10 -> E7 by the red stairs and
  // E7 -> E5 by the green. All nine such panels face a corridor cell.
  const FACING = { 1: [-1, 0], 2: [1, 0], 3: [0, -1], 4: [0, 1] };
  const flights = new Map();       // "etage/i" -> { up, down }
  const landing = (etage, i) => {
    const c = cells.get(etage);
    const x = i % W, y = Math.floor(i / W);
    if (walk(c[i])) return area.get(`${etage}/${x}/${y}`) ?? null;
    const face = FACING[c[i]];
    if (!face) return null;
    let qx = x;
    if (face[0]) {
      for (let k = 0; k < W; k += 1) {
        qx = (qx + face[0] + W) % W;
        if (c[y * W + qx] !== PAD) break;
      }
    }
    return area.get(`${etage}/${qx}/${y + face[1]}`) ?? null;
  };
  for (const [etage, c] of cells) {
    const above = cells.get(etage + 1);
    if (!above) continue;
    for (let i = W; i < 23 * W; i += 1) {
      if (!stairs(c[i]) && !stairs(above[i])) continue;
      const lo = landing(etage, i);
      const hi = landing(etage + 1, i);
      if (lo && hi) {
        link(lo, hi);
        link(hi, lo);
        flights.set(`${etage}/${i}`, { ...flights.get(`${etage}/${i}`), up: true });
        flights.set(`${etage + 1}/${i}`,
                    { ...flights.get(`${etage + 1}/${i}`), down: true });
      }
    }
  }
  const areaAt = (etage, gangx, gangy) =>
    area.get(`${etage}/${gangx - 1}/${gangy}`) ?? null;
  // Doors that run a `corri01.dsc` record instead of their room (see
  // `tools/vision/corridor.py`): the soldering room `02191403` is entered
  // through `texttur`, the second hub room through `strom`, and the E3
  // Schaltraum, which has no room file, through `code2`. The flat doors are
  // records too, but the home door is opened per stage below.
  const doorScene = new Map();
  const recordDoors = [];
  for (const [key, entries] of Object.entries(levels.doors || {})) {
    const [etage, gangx, gangy] = key.split('/').map(Number);
    for (const e of entries) {
      if (!e.via || /^spiel\d\d$/.test(e.via)) continue;
      if (e.room) doorScene.set(e.room, e.via);
      else recordDoors.push({ etage, gangx, gangy, scene: e.via });
    }
  }
  return {
    areaAt,
    doorScene,
    recordDoors,
    /** Where the lift lets you out: ring 1 at each sector's shaft. */
    shaftAreas: (etage) => (NO_LIFT_EXIT.has(etage) ? []
      : [...new Set([20, 40, 60, 80].map((x) => areaAt(etage, x, 1))
        .filter(Boolean))]),
    next: (key) => [...(links.get(key) || [])],
    /** Which way the stairs at a cell go: `{ up, down }`, either may be absent. */
    flights: (etage, gangx, gangy) =>
      flights.get(`${etage}/${gangy * W + gangx - 1}`) || {},
    /** Every area on a floor. */
    floorAreas: (etage) => [...new Set([...area.entries()]
      .filter(([k]) => k.startsWith(`${etage}/`)).map(([, v]) => v))],
    /** Whether an area reaches a lift stop. */
    isShaftArea: (key) => {
      const etage = Number(String(key).split(':')[0]);
      return [20, 40, 60, 80].some((x) => areaAt(etage, x, 1) === key);
    },
  };
}

/**
 * Floors the lift will let you off at, from `AUSSTEIG$`.
 *
 * `aufzug.par` reads the permission with `array aussteig$ etage1`, indexing
 * the string by the selected floor, so this is the game's own answer rather
 * than anything inferred. Position *n* is etage *n*: read that way a new
 * game permits etage 8 and 34, and 34 is LBS-Zentrale, the job agency a new
 * player has to visit. Read one-based it would be 9 and 35, which fits
 * nothing.
 *
 * The list grows with the story, written at the same points as `kaution`
 * and `sympaok` -- two floors at `init`, twenty at `stufe 2`, thirty-nine
 * after LBS.
 */
export function liftFloors(state) {
  const field = String(state.get('aussteig$') || '');
  const out = new Set();
  for (let etage = 0; etage < field.length; etage += 1) {
    if (field[etage] === '+') out.add(etage);
  }
  return out;
}

export function roomGraph(rooms) {
  const edges = [];
  // `talked`: a conversation has run earlier on this path. An exit after one
  // is what the conversation leads to -- Loretta's `abend1` and then `load
  // welt spiel11`, your first flat -- not a door anyone can walk through.
  const walk = (nodes, room, chain, talked = false) => {
    for (const node of nodes) {
      if (node.op === 'if') {
        walk(node.then || [], room,
             [...chain, { condition: node.condition, negated: false }], talked);
        if (node.else?.length) {
          walk(node.else, room,
               [...chain, { condition: node.condition, negated: true }], talked);
        }
        continue;
      }
      if ((node.op === 'exec' || node.op === 'exex')
          && String(node.args?.[0] || '').toLowerCase() === 'dialog') {
        talked = true;
        continue;
      }
      const args = (node.args || []).map((a) => a.replace(/^!/, '')
                                                 .toLowerCase());
      let target = null;
      if (node.op === 'load' || node.op === 'lo') {
        target = args[0] === 'welt' ? args[1] : args[0];
      } else if ((node.op === 'exec' || node.op === 'exex') &&
                 args[0] === 'welt') {
        target = args[1];
      }
      if (!target) continue;
      edges.push({ from: room, to: target, guards: chain,
                   handler: handlerOf(chain), line: node.line, afterTalk: talked,
                   localScratch: scratchAssignedIn(rooms[room]) });
    }
  };
  for (const [name, room] of Object.entries(rooms)) {
    walk(room.body || [], name, []);
  }
  return edges;
}

/**
 * Rooms reachable from `start` under the current state.
 *
 * `strict` drops edges whose guards do not currently hold; with it off
 * every edge counts, which answers "could this ever be reached" rather than
 * "can it be reached now".
 *
 * `options.noLift`: walk without riding the lift -- its own room can still
 * be entered, but nothing beyond it. The UI uses the difference to find
 * what is reachable *only* by lift, which an autostarting lift conversation
 * stands in front of.
 */
export function reachableRooms(rooms, edges, state, start, strict = true,
                               options = {}) {
  const out = new Map([[start,
    { via: null, corridor: false, etage: rooms[start]?.coordinates?.etage }]]);
  const byRoom = new Map();
  for (const e of edges) {
    if (!byRoom.has(e.from)) byRoom.set(e.from, []);
    byRoom.get(e.from).push(e);
  }
  const coordinateRooms = Object.keys(rooms)
    .filter((n) => rooms[n].coordinates);
  const byFloor = new Map();
  for (const name of coordinateRooms) {
    const etage = rooms[name].coordinates.etage;
    if (!byFloor.has(etage)) byFloor.set(etage, []);
    byFloor.get(etage).push(name);
  }

  const add = (name, info, queue) => {
    if (out.has(name) || !rooms[name]) return;
    out.set(name, info);
    queue.push(name);
  };

  /**
   * Which floor a room is on, including the ones that do not say.
   *
   * Scenes like `unter142` or `erlebniswelt` carry no coordinates, but you
   * reach them through a door from a room that does, and a door does not
   * change floor. So the floor you entered from is the floor you are on, and
   * it propagates along the walk.
   *
   * This replaces a blanket fallback that opened *every* room in the game
   * whenever a coordinate-less scene was reached, on the grounds that the
   * corridor layout was unknown. `LEVELS.DAT` is decoded now, so it is not.
   */
  const floorOf = (name) => rooms[name]?.coordinates?.etage
                         ?? out.get(name)?.etage;

  /**
   * Everything on a floor, once any one of its cells is in reach.
   *
   * This is a real edge, not the old blanket assumption: `LEVELS.DAT` shows
   * each floor's walkable cells forming a *single connected component* on
   * all 49 floors, so standing anywhere on a floor reaches every door on it.
   * What that still does not model is the laser barriers, which do not block
   * movement but route you to a different corridor position depending on the
   * switch combination -- so floors whose scripts touch `laser$` are flagged
   * rather than treated as fully settled.
   */
  const openFloor = (etage, via, queue) => {
    if (net) {
      for (const key of net.shaftAreas(etage)) openArea(key, via, queue);
      return;
    }
    for (const name of byFloor.get(etage) || []) {
      add(name, { via, corridor: false, etage }, queue);
    }
  };

  // With the corridor network (`options.corridors`, from `corridorAreas`),
  // a floor is not one place: the lift opens the areas round its shafts,
  // stairs join areas between floors, and a room is in reach when the area
  // its door opens onto is. E3's Aufenthaltsraum -- the Silizianer's door
  // -- sits in a pocket reached only by stairs from below, which is why it
  // is not open the moment the lift stops at E3.
  const net = options.corridors || null;
  const opened = new Set();
  const erlebnisFloors = new Set();
  const byArea = new Map();
  if (net) {
    const put = (key, name) => {
      if (!key || !rooms[name]) return;
      if (!byArea.has(key)) byArea.set(key, []);
      byArea.get(key).push(name);
    };
    for (const name of coordinateRooms) {
      const c = rooms[name].coordinates;
      put(net.areaAt(c.etage, c.gangx, c.gangy), net.doorScene?.get(name) || name);
    }
    for (const d of net.recordDoors || []) put(net.areaAt(d.etage, d.gangx, d.gangy), d.scene);
  }
  // The people walking a floor (`floorEE-NN`, from `LEVELS.DAT`): they
  // walk their paths (the workbench's corridor walks them), but the planner
  // does not wait for anyone, so they are met as soon as any corridor of
  // their floor is -- added once per floor, below, not to every area.
  const walkers = new Map();
  for (const [name, room] of Object.entries(rooms)) {
    if (!room.walker) continue;
    if (!walkers.has(room.floor)) walkers.set(room.floor, []);
    walkers.get(room.floor).push(name);
  }
  const walked = new Set();
  // Your flat. The Info-Lift directory's `homes` gives the floor per stage
  // (stage 2 on E5 -- `Ihre Wohnung in Ebene 5`, Loretta says -- then E9,
  // E13, E19, E29, E35, E40), and the flat scenes follow the stage:
  // `spiel11` at stage 2, `spiel21` at 3, ... No room script leads back in,
  // so the engine opens the home door itself; here, being on the home floor
  // puts the flat in reach, and leaving the flat puts you on that floor.
  const stage = Number(state.get('stufe')) || 0;
  const homeFloor = (() => {
    for (const [cond, etage] of Object.entries(options.homes || {})) {
      const m = /^stufe([=>])(\d+)$/.exec(cond);
      if (m && (m[1] === '=' ? stage === Number(m[2]) : stage > Number(m[2]))) return etage;
    }
    return null;
  })();
  const homeScene = rooms[`spiel${Math.min(stage, 8) - 1}1`] ? `spiel${Math.min(stage, 8) - 1}1` : null;
  const isFlat = (name) => /^spiel\d\d$/.test(name || '');
  function openArea(key, via, queue) {
    if (!key || opened.has(key)) return;
    opened.add(key);
    const etage = Number(key.split(':')[0]);
    if (!walked.has(etage)) {
      walked.add(etage);
      for (const name of walkers.get(etage) || []) {
        add(name, { via: `walking on E${etage}`, corridor: false, etage }, queue);
      }
    }
    if (etage === LASER_STAIRS.etage
        && key === net.areaAt(LASER_STAIRS.etage, LASER_STAIRS.gangx, LASER_STAIRS.gangy)) {
      // Down the routed stairs: the lane the barriers point to (see
      // `lanesFor`); and the stairs themselves, as a thing to use.
      if (rooms.laser) add('laser', { via: `stairs on E${etage}`, corridor: false, etage }, queue);
      // Any lane, unless told which: the switches for every barrier are in
      // the Schaltzentrale (`07310702`, also on E7), and the planner passes
      // the lanes whose combination the player knows (`options.lanes`).
      for (const x of options.lanes || LASER_STAIRS.lanes) {
        openArea(net.areaAt(LASER_STAIRS.below, x, LASER_STAIRS.row),
                 `laser routing from E${etage}`, queue);
      }
    }
    // And back: each lane's stairs go up again (`laser.par`, `if mausx>160
    // / xtrepp 1`) to the staircase they came down.
    if (etage === LASER_STAIRS.below && LASER_STAIRS.lanes.some((x) =>
      key === net.areaAt(LASER_STAIRS.below, x, LASER_STAIRS.row))) {
      openArea(net.areaAt(LASER_STAIRS.etage, LASER_STAIRS.gangx, LASER_STAIRS.gangy),
               `laser stairs up from E${etage}`, queue);
    }
    if (etage === homeFloor && homeScene) {
      add(homeScene, { via: `home door on E${etage}`, corridor: false, etage }, queue);
    }
    for (const name of byArea.get(key) || []) {
      add(name, { via, corridor: false, etage }, queue);
    }
    if (net.shaftAreas(etage).includes(key)) {
      add(LIFT, { via: `lift door on E${etage}`, corridor: false }, queue);
    }
    for (const up of net.next(key)) openArea(up, `stairs from E${etage}`, queue);
  }
  const roomArea = (name) => {
    const c = rooms[name]?.coordinates;
    return net && c ? net.areaAt(c.etage, c.gangx, c.gangy) : null;
  };

  const queue = [start];
  // Where the walk begins. A start room with coordinates answers it
  // outright; for a coordinate-less scene the position variables are the
  // only clue, and they are only a clue when they hold a position.
  //
  // `gangx` is the test. Rooms span gangx 1..80 and gangy 1..22, every real
  // save has gangx in that range, and only `rockvar.new` -- the zeroed
  // template, not a state -- has 0. So gangx 0 means *not in the tower*.
  // Without this, a new game started from `init` read etage 0 off a freshly
  // zeroed template and opened all of floor 0, which is how the Sicilian
  // turned up as someone you could talk to before Max had let you in.
  // `init` is the scene outside the tower: the player is on no floor, even
  // though the last session's position is already loaded at that point.
  const inTower = Number(state.get('gangx')) >= 1 && start !== 'init';
  const startEtage = rooms[start]?.coordinates?.etage
                  ?? (inTower ? Number(state.get('etage')) : NaN);
  const standing = net && inTower && !rooms[start]?.coordinates
    ? net.areaAt(Number(state.get('etage')), Number(state.get('gangx')),
                 Number(state.get('gangy')))
    : null;
  // Kept in: a room whose every way back to the corridor is closed right
  // now. The LBS-Zentrale after Loretta's ID card -- `if stufe=1 and money=0
  // and maxplo=20` at all three doors, "Willst Du nicht erst in die
  // Sparkasse?" -- lets you out only once Karl has opened your account and
  // `set money 100`. Without this the planner walked straight out to the
  // Piano Bar with no money at all.
  // Click sequences do not count: a door the first click only names (`if
  // cnt1`, the room's own `tom`.. set by a click) opens on the next one, so
  // an exit guarded only by those is open.
  const exits = (byRoom.get(start) || []).filter((e) => e.to === CORRIDOR && !e.afterTalk);
  const clicks = (e) => e.guards.every((g) => {
    const names = String(g.condition?.source || '').toLowerCase().match(/[a-z_$][a-z0-9_$]*/g) || [];
    return names.every((n) => /^(hot\d*|cnt\d*|and|or|init)$/.test(n) || SCRATCH.test(n));
  });
  const keptIn = strict && exits.length > 0
    && exits.every((e) => !clicks(e) && evaluateSite(e, state).status === 'blocked');
  if (keptIn) {
    // Only what is in the room: its own edges, below.
  } else if (net && (roomArea(start) || standing)) {
    openArea(roomArea(start) || standing, start, queue);
  } else if (Number.isFinite(startEtage)) {
    openFloor(startEtage, start, queue);
    // The lift is reached from a floor's hub, which is a corridor cell and
    // not a room, so no `load`/`exec welt` edge leads to it. Whether this
    // floor has a stop is exactly what `AUSSTEIG$` records.
    if (liftFloors(state).has(startEtage)) {
      add(LIFT, { via: 'lift stop on this floor', corridor: false }, queue);
    }
  }
  while (queue.length) {
    const here = queue.shift();
    // The lift reaches the hub of every floor `AUSSTEIG$` permits, and from
    // a hub the whole floor is walkable.
    if (here === LIFT && options.noLift) continue;
    if (here === LIFT) {
      for (const etage of liftFloors(state)) {
        // `aufzug.par`: `if etage>24 or etage<10 load gang #` else `load
        // welt erlebnis` -- on 10..24 the lift opens into the Erlebniswelt,
        // the scrolling hub, not the floor's corridor.
        if (net && etage >= 10 && etage <= 24) {
          if (NO_LIFT_EXIT.has(etage)) continue;
          erlebnisFloors.add(etage);
          add(ERLEBNIS, { via: `lift to E${etage}`, corridor: false }, queue);
        } else openFloor(etage, LIFT, queue);
      }
    }
    // The Erlebniswelt opens onto corridor in two places, its two
    // `Durchgang zur Wohnwelt`: E21 at (65,12) and E18 at (41,9). Every
    // other exit is an attraction guarded by `if etage=N`, the floor the
    // lift stopped at.
    if (here === ERLEBNIS && net) {
      for (const [etage, x, y] of [[21, 65, 12], [18, 41, 9]]) {
        if (erlebnisFloors.has(etage)) {
          openArea(net.areaAt(etage, x, y), ERLEBNIS, queue);
        }
      }
    }
    if (rooms[here]?.coordinates && !(keptIn && here === start)) {
      if (net) openArea(roomArea(here), here, queue);
      else openFloor(rooms[here].coordinates.etage, here, queue);
    }
    for (const edge of byRoom.get(here) || []) {
      if (edge.afterTalk) continue;
      // A door whose code the player does not know yet (`code1`'s keypad).
      if (options.blocked?.has(`${edge.from}>${edge.to}`)) continue;
      // From the Erlebniswelt, `etage` is the floor the lift stopped at, so
      // its guards are read once per floor it can stop at.
      const views = here === ERLEBNIS && net
        ? [...erlebnisFloors].map((f) => ({
          get: (n) => (String(n).toLowerCase() === 'etage' ? f : state.get(n)),
        }))
        : [state];
      if (strict && views.every((v) => evaluateSite(edge, v).status === 'blocked')) {
        continue;
      }
      if (edge.to === CORRIDOR && here === ERLEBNIS && net) continue;
      if (edge.to === CORRIDOR && keptIn && here === start) continue;
      if (edge.to === CORRIDOR) {
        // `load gang` without coordinates keeps the floor you are on. From
        // `init` that is the last session's floor -- the continue path.
        const resumed = here === 'init' && Number(state.get('gangx')) >= 1
          ? Number(state.get('etage')) : undefined;
        const etage = floorOf(here) ?? resumed;
        if (here === LIFT) {
          // Stepping out of the lift is `lo gang` too, but the lift is on no
          // floor in particular, so this is the one corridor edge that means
          // "any floor you may select" -- and `AUSSTEIG$` is the list. The
          // `here === LIFT` branch above has already opened them. Falling
          // through to the unknown-floor case instead opened every room in
          // the game, which at a new start -- where `AUSSTEIG$` permits just
          // floors 8 and 34 -- put most of the cast in reach on day one.
          continue;
        }
        if (net && isFlat(here) && homeFloor !== null) {
          // Out of the flat onto the home floor. Which of its doors is yours
          // is not in the data, so every part of the floor counts.
          for (const area of net.floorAreas(homeFloor)) openArea(area, here, queue);
        } else if (net && roomArea(here)) openArea(roomArea(here), here, queue);
        else if (net && resumed !== undefined && floorOf(here) === undefined
                 && net.areaAt(resumed, Number(state.get('gangx')),
                               Number(state.get('gangy')))) {
          openArea(net.areaAt(resumed, Number(state.get('gangx')),
                              Number(state.get('gangy'))), here, queue);
        } else if (etage !== undefined) openFloor(etage, here, queue);
        else {
          // Only `init` gets here -- the scene outside the tower, which has
          // no floor because the player is not on one yet. Opening every
          // room would say the whole tower is in reach before Max has let
          // you through the door.
          for (const name of coordinateRooms) {
            add(name, { via: here, corridor: true }, queue);
          }
        }
        continue;
      }
      add(edge.to, { via: here, corridor: false, etage: floorOf(here) },
          queue);
    }
  }
  return out;
}

/** The room the player is standing in, from their coordinates. */
export function roomAt(rooms, state) {
  const etage = Number(state.get('etage'));
  const gangx = Number(state.get('gangx'));
  const gangy = Number(state.get('gangy'));
  const gangd = Number(state.get('gangd'));
  let loose = null;
  for (const [name, room] of Object.entries(rooms)) {
    const c = room.coordinates;
    if (!c) continue;
    if (c.etage === etage && c.gangx === gangx && c.gangy === gangy) {
      if (c.gangd === gangd) return name;
      loose ||= name;
    }
  }
  return loose;
}

/**
 * Group sites by character, with the best status each one currently has.
 *
 * `within` is the map returned by `reachableRooms`. Sites outside it come
 * back as 'unreachable'; sites only inside it because of the corridor
 * assumption come back as 'assumed' rather than 'open'.
 */
export function reachability(sites, state, within = null) {
  const order = { open: 0, assumed: 1, chance: 2, blocked: 3,
                  unreachable: 4 };
  const byCharacter = new Map();
  const byDialogue = new Map();
  const allSites = new Map();
  for (const site of sites) {
    let { status, clauses } = evaluateSite(site, state);
    // A satisfied guard in a room the player cannot get to is still out of
    // reach, and that is the distinction that matters at the start of the
    // game: every corridor NPC's guard holds trivially, but you are outside
    // the tower until Max lets you in.
    if (within && !within.has(site.room)) {
      status = 'unreachable';
    } else if (status === 'open' && within?.get?.(site.room)?.corridor) {
      // Only in reach because the walk passed through a scene it could not
      // place on a floor (`init`, outside the tower), where every corridor
      // room is taken as in reach -- a guess, not a fact.
      status = 'assumed';
    }
    const entry = { site, status, clauses };
    if (!allSites.has(site.key)) allSites.set(site.key, []);
    allSites.get(site.key).push(entry);
    for (const [map, key] of [[byDialogue, site.key],
                              [byCharacter, site.character]]) {
      const best = map.get(key);
      if (!best || order[status] < order[best.status]) map.set(key, entry);
    }
  }
  return { byCharacter, byDialogue, allSites };
}

/** Handlers a room script actually defines, in the order they appear. */
export function handlersOf(room) {
  const found = new Set();
  const walk = (nodes) => {
    for (const n of nodes) {
      if (n.op === 'if') {
        for (const group of n.condition?.groups || []) {
          for (const entry of group) {
            const term = entry.term;
            if (term.kind === 'truthy' &&
                (term.name === 'init' || /^hot\d+$/.test(term.name))) {
              found.add(term.name);
            }
          }
        }
        walk(n.then || []);
        walk(n.else || []);
      }
    }
  };
  walk(room.body || []);
  const list = [...found];
  list.sort((a, b) => {
    if (a === 'init') return -1;
    if (b === 'init') return 1;
    return parseInt(a.slice(3), 10) - parseInt(b.slice(3), 10);
  });
  return list;
}
