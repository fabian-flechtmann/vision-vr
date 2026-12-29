// Ported from tools/vision/script.py: room scripts, the `.par` language the engine runs on entering a room.
// One statement per line (CRLF, NUL as well), blocks `if` .. `el`/`else` .. `en`/`end`; `j <label>` jumps.
// Conditions: `=`, `#`, `<`, `>`, a bare name, `key'X`; `and`/`or` left to right, `^` a lower-precedence or --
// as ROCK.EXE does (0D4D:13A4). Every parsed condition still carries `assumed_precedence`.

import { WS, decode, deobfuscate as deob, split, strip } from './gametext.js';
import { path as osPath } from '../files.js';

export const XOR_KEY = 0x56;
export const ENCODING = 'cp437';

// Both spellings of each block keyword, as they appear in the data.
export const BLOCK_OPEN = new Set(['if']);
export const BLOCK_ELSE = new Set(['el', 'else']);
export const BLOCK_CLOSE = new Set(['en', 'end', 'end;']);

// Statements that change story state or control flow; everything else is presentation.
export const ASSIGN_OPS = { set: 'set', se: 'set', add: 'add', ad: 'add', sub: 'sub', su: 'sub', mul: 'mul', div: 'div' };
export const CONTROL_OPS = new Set(['j', 'return', 'exec', 'exex', 'load', 'lo', 'random', 'start', 'stop', 'kill', 'array', 'time']);
const isAssign = (op) => Object.prototype.hasOwnProperty.call(ASSIGN_OPS, op);

export const COMPARISONS = ['=', '#', '<', '>'];
// (Python's \w and \b are Unicode's: letters, digits, `_`)
const W = '\\p{L}\\p{N}_';
const KEY_RE = /^key'([^\n])$/iu;
const TERM_RE = new RegExp(`^([A-Za-z_$][${W}$]*)[${WS}]*([=#<>])[${WS}]*([^\\n]*)$`, 'u');
const OPS_RE = new RegExp(`(?<![${W}])(and|or|xor)(?![${W}])`, 'iu');
const NOT_RE = new RegExp(`^not[${WS}]+([^\\n]*)$`, 'iu');
const INT_RE = /^-?\d+$/;

export const deobfuscate = deob;

/** A condition split into clauses, left to right: `{groups: [[{op, term}, ...], ...]}`, a group per `^`.
 *  `NOT` before a term inverts it -- and every term after it in the clause (0D4D:13A4 clears its flag once,
 *  before the loop). */
export function parseCondition(text) {
  const groups = [];
  for (const chunk of text.split('^')) {
    const terms = [];
    const parts = chunk.split(OPS_RE);
    let op = null, negate = false;
    for (const part of parts) {
      const low = strip(part).toLowerCase();
      if (low === 'and' || low === 'or' || low === 'xor') { op = low; continue; }
      let term = strip(part);
      const m = NOT_RE.exec(term);
      if (m) { negate = true; term = strip(m[1]); }
      if (term) {
        const parsed = parseTerm(term);
        if (negate) parsed.not = true;
        terms.push({ op, term: parsed });
        op = null;
      }
    }
    if (terms.length) groups.push(terms);
  }
  return { groups, assumed_precedence: true, source: text };
}

export function parseTerm(text) {
  const key = KEY_RE.exec(text);
  if (key) return { kind: 'key', key: key[1] };
  const m = TERM_RE.exec(text);
  if (m) {
    const left = m[1], cmp = m[2], right = strip(m[3]);
    const value = INT_RE.test(right) ? parseInt(right, 10) : right;
    return { kind: 'compare', left: left.toLowerCase(), op: cmp, right: value };
  }
  if (INT_RE.test(text)) return { kind: 'const', value: parseInt(text, 10) };
  return { kind: 'truthy', name: text.toLowerCase() };
}

export class Statement {
  constructor(lineNo, source) {
    this.lineNo = lineNo;
    this.source = source;
    const words = split(source);
    this.op = words.length ? words[0].toLowerCase() : '';
    this.args = words.slice(1);
    // Three assignments write `se tom=gangx` rather than `se tom gangx` (also `set tom2=0`, `se beruf22< 9`);
    // splitting on the comparison characters as well recovers them, as the engine must.
    this.malformed = false;
    if (isAssign(this.op) && this.args.length) {
      const fixed = split(this.args.join(' ').split(/[=<>#]+/).join(' ')).filter((w) => w);
      if (fixed.length !== this.args.length || fixed.some((w, i) => w !== this.args[i])) {
        this.args = fixed;
        this.malformed = true;
      }
    }
    this.label = this.op.startsWith(':') ? this.op.slice(1) : null;
    if (this.label !== null) this.op = ':label';
  }

  get kind() {
    if (isAssign(this.op)) return 'assign';
    if (CONTROL_OPS.has(this.op)) return 'control';
    if (this.op === ':label') return 'label';
    return 'presentation';
  }

  toJson() {
    const out = { op: this.op, line: this.lineNo, source: this.source };
    if (this.args.length) out.args = this.args;
    const kind = this.kind;
    if (kind === 'assign') {
      out.kind = 'assign';
      out.action = ASSIGN_OPS[this.op];
      out.variable = this.args.length ? this.args[0].toLowerCase() : null;
      if (this.args.length > 1) {
        // Case is preserved: the value may be a quoted string literal as well as a number or a variable's name.
        const rhs = this.args[1];
        out.value = INT_RE.test(rhs) ? parseInt(rhs, 10) : rhs;
      }
    } else if (kind !== 'presentation') out.kind = kind;
    if (this.label) out.label = this.label;
    return out;
  }
}

export class Conditional {
  constructor(lineNo, source, condition) {
    this.lineNo = lineNo;
    this.source = source;
    this.condition = condition;
    this.then = [];
    this.otherwise = [];
    this.inElse = false;
    this.close = null;
  }

  add(node) { (this.inElse ? this.otherwise : this.then).push(node); }

  toJson() {
    const out = { op: 'if', line: this.lineNo, source: this.source, condition: this.condition, then: this.then.map((n) => n.toJson()) };
    if (this.otherwise.length) out.else = this.otherwise.map((n) => n.toJson());
    return out;
  }
}

const COORD_RE = /^(\d{2})(\d{2})(\d{2})(\d{2})\n?$/;

/** A parsed `.par`. */
export class Script {
  constructor(name, text) {
    this.name = name;
    this.text = text;
    // NUL separates statements just as a newline does (288 of the 315 scripts open with `\0if`).
    this.lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\x00/g, '\n').split('\n');
    this.unbalanced = 0;
    this.body = this._parse();
  }

  get coordinates() {
    const m = COORD_RE.exec(this.name);
    if (!m) return null;
    const [etage, gangx, gangy, gangd] = m.slice(1, 5).map((g) => parseInt(g, 10));
    return { etage, gangx, gangy, gangd };
  }

  _parse() {
    const root = [], stack = [];
    this.lines.forEach((raw, k) => {
      const i = k + 1;
      if (!strip(raw)) return;
      const stmt = new Statement(i, raw);
      const target = stack.length ? (n) => stack[stack.length - 1].add(n) : (n) => root.push(n);
      if (BLOCK_OPEN.has(stmt.op)) {
        const node = new Conditional(i, raw, parseCondition(stmt.args.join(' ')));
        target(node);
        stack.push(node);
      } else if (BLOCK_ELSE.has(stmt.op)) {
        if (stack.length) stack[stack.length - 1].inElse = true;
        else this.unbalanced += 1;
      } else if (BLOCK_CLOSE.has(stmt.op)) {
        if (stack.length) stack.pop().close = i;
        else this.unbalanced += 1;
      } else target(stmt);
    });
    this.unbalanced += stack.length;
    return root;
  }

  /** Every non-blank source line, in order, for the round-trip check. */
  sourceLines() { return this.lines.filter((ln) => strip(ln)); }

  emittedLines() {
    const out = [];
    const walk = (nodes) => {
      for (const n of nodes) {
        out.push([n.lineNo, n.source]);
        if (n instanceof Conditional) { walk(n.then); walk(n.otherwise); }
      }
    };
    walk(this.body);
    return out;
  }

  toJson() {
    const out = { name: this.name, body: this.body.map((n) => n.toJson()) };
    const coords = this.coordinates;
    if (coords) out.coordinates = coords;
    if (this.unbalanced) out.unbalanced_blocks = this.unbalanced;
    return out;
  }
}

/** `files` a Files. */
export function load(files, path) {
  const raw = deobfuscate(files.read(path));
  const name = osPath.splitext(osPath.basename(path))[0].toLowerCase();
  return new Script(name, decode(raw));
}
