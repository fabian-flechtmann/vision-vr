// Ported from tools/vision/dialogue.py: conversation trees, the `.cm` graph and the `.vb` rules beside it.
//   0              22-byte header, 11 u16 (header[1] = 8*N + 5, header[3..10] eight entry-point slots)
//   22             N records, 8 u16 each: [0] a fifth option, [2] text offset (0xffff silent), [3] jump, [4..7] options
//   22 + 16*N      the text region: <text> <link> <3 bytes> <label[5]> NUL, strided len(text) + 10
// Node references are `8 * index + 5`, 0 an empty slot. `.vb`: `v<N> <condition>` gate, `r<N> [not] <var>` set,
// `a<N> <var> <amount>` award, `perso ...`, `; ...`.

import { WS, decode, deobfuscate as deob, ValueError, pyInt, split, strip } from './gametext.js';
import { parseCondition } from './script.js';
import { path as osPath } from '../files.js';

export const XOR_KEY = 0x56;
export const ENCODING = 'cp437';
export const HEADER_WORDS = 11;
export const HEADER_SIZE = 22;
export const RECORD_WORDS = 8;
export const RECORD_SIZE = 16;
export const NO_TEXT = 0xffff;
export const TRAILER_SIZE = 10;          // link + 3 bytes + label[5] + NUL
export const LABEL_AT = 3;               // within the trailer, after the link
export const LABEL_SIZE = 5;
// A node reference is `8 * index + REF_BIAS`.
export const REF_STRIDE = 8;
export const REF_BIAS = 5;

const RULE_RE = new RegExp(`^([vra])(\\d+)[${WS}]*([^\\n]*)$`);
const CTRL_RE = /[\x00-\x1f]/g;
const u16 = (d, p) => d[p] | (d[p + 1] << 8);
const EMPTY_RAW = Object.freeze(new Array(RECORD_WORDS).fill(0));
const words = (d, p, n) => { const out = []; for (let i = 0; i < n; i++) out.push(u16(d, p + 2 * i)); return out; };

export const deobfuscate = deob;
export const obfuscate = deob;

/** A node reference decoded, or null when empty or malformed. */
export function refToIndex(word) {
  if (!word || word % REF_STRIDE !== REF_BIAS) return null;
  return (word - REF_BIAS) / REF_STRIDE;
}
export const indexToRef = (index) => index * REF_STRIDE + REF_BIAS;

/** One line of a `.vb` file. `r` sets a flag (`r5 tom3` 1, `r6 not tom3` 0). */
export class Rule {
  static KINDS = { v: 'gate', r: 'set', a: 'award' };

  constructor(kind, slot, body, source) {
    this.kind = Rule.KINDS[kind];
    this.slot = slot;
    this.body = body;
    this.source = source;
  }

  get variable() {
    if (this.kind === 'gate') return null;
    const w = split(this.body.split('not ').join(''));
    return w.length ? w[0].toLowerCase() : null;
  }

  get value() {
    if (this.kind !== 'set') return null;
    return strip(this.body).toLowerCase().startsWith('not ') ? 0 : 1;
  }

  get amount() {
    if (this.kind !== 'award') return null;
    const w = split(this.body);
    if (w.length >= 2) { const n = pyInt(w[1]); return Number.isNaN(n) ? null : n; }
    return null;
  }

  toJson() {
    const out = { kind: this.kind, slot: this.slot, source: this.source };
    if (this.kind === 'gate') {
      out.condition = this.body;
      out.parsed = parseCondition(this.body);
    } else {
      if (this.kind === 'set') out.value = this.value;
      out.variable = this.variable;
      const amount = this.amount;
      if (amount !== null) out.amount = amount;
      out.expression = this.body;
    }
    return out;
  }
}

export class Node {
  constructor(index) {
    this.index = index;
    this.text = null;            // null for a silent node
    this.label = null;           // the five-character menu keyword
    this.jump = null;
    this.options = [];
    this.unknown0 = 0;           // record word 0: a fifth option, see extraOption
    this.gate = 0;               // `.vb` slots: the gate for this line to be offered, the rule fired when said
    this.effect = 0;
    this.textOffset = NO_TEXT;
    this.raw = EMPTY_RAW;
    this.length = null;
  }

  /** [file, keyword] when this node's text is a `^` reference. */
  get reference() {
    if (!this.text || !this.text.startsWith('^')) return null;
    // Some references carry a stray control byte before the terminator; labels never do.
    const tag = strip(this.text.slice(1).replace(CTRL_RE, ''));
    if (!tag) return null;
    const c = tag.indexOf(':');
    if (c >= 0) return [strip(tag.slice(0, c)).toLowerCase(), strip(tag.slice(c + 1)).toLowerCase()];
    return [null, tag.toLowerCase()];
  }

  /** A fifth option target, held in record word 0 (36 records; `elo/test` node 0 -> 41). */
  get extraOption() {
    if (this.unknown0 && this.unknown0 % 8 === 5) return (this.unknown0 - 5) / 8;
    return null;
  }

  toJson() {
    const out = { id: this.index };
    if (this.text !== null) out.text = this.text;
    if (this.label) out.label = this.label;
    if (this.jump !== null) out.jump = this.jump;
    if (this.options.length) out.options = this.options;
    const ref = this.reference;
    if (ref) out.reference = { dialogue: ref[0], label: ref[1] };
    if (this.gate) out.gate = this.gate;
    if (this.effect) out.effect = this.effect;
    if (this.unknown0) {
      out.unknown0 = this.unknown0;
      const extra = this.extraOption;
      if (extra !== null) out.extra_option = extra;
    }
    return out;
  }
}

/** A parsed `.cm`, with its `.vb` rules attached. Header slot 0 the opening line, slots 4..7 the player's menu. */
export class Dialogue {
  constructor(name, data, rules = null, ruleSource = '') {
    this.name = name;
    this.rules = rules || [];
    this.ruleSource = ruleSource;
    this._parse(data);
  }

  // -- reading

  _parse(d) {
    if (d.length < HEADER_SIZE) throw new ValueError(`${this.name}: too short for a header`);
    const head = words(d, 0, HEADER_WORDS);
    this.header = head;
    const count = Math.floor((head[1] - REF_BIAS) / REF_STRIDE);
    if (count <= 0) throw new ValueError(`${this.name}: header claims ${count} nodes`);
    const start = HEADER_SIZE + RECORD_SIZE * count;
    if (start > d.length) throw new ValueError(`${this.name}: records run past the file`);

    this.textStart = start;
    this.region = d.subarray(start);
    this.entryPoints = head.slice(3, 11).map(refToIndex);

    this.nodes = [];
    for (let i = 0; i < count; i++) {
      const rec = words(d, HEADER_SIZE + RECORD_SIZE * i, RECORD_WORDS);
      const node = new Node(i);
      node.raw = rec;
      node.unknown0 = rec[0];
      node.textOffset = rec[2];
      const jump = refToIndex(rec[3]);
      node.jump = jump !== null && jump !== i ? jump : null;
      node.options = rec.slice(4, 8).map(refToIndex).filter((ix) => ix !== null && ix < count);
      this.nodes.push(node);
    }

    const [entries, bindings] = this._readRegion(d, start);
    for (const node of this.nodes) {
      // The runner's own length byte, 10 bytes before the text (0D4D:0CE2 reads C+0).
      const at = start + node.textOffset - 10;
      node.length = node.textOffset !== NO_TEXT && at >= 0 && at < d.length ? d[at] : null;
      if (node.textOffset !== NO_TEXT) {
        [node.text, node.label] = entries.get(node.textOffset) || [null, null];
        [node.effect, node.gate] = bindings.get(node.textOffset) || [0, 0];
        // What the runner itself reads: C+1 the effect slot, C+3 the gate slot, C+4..C+8 the label (0D4D:0CE2, 1279).
        if (at >= 0 && at + 9 <= d.length) {
          node.effect = d[at + 1];
          node.gate = d[at + 3];
          const raw = strip(decode(d.subarray(at + 4, at + 9)).replace(CTRL_RE, ''));
          node.label = raw || null;
        }
      }
    }
    this._linkLabels();
  }

  /** [Map offset -> [text, label], Map offset -> [effect, gate]] for the whole text region. The text's length comes
   *  from the next offset; the region's last entry has no trailer. Label and slots in a trailer name the *next* entry. */
  _readRegion(d, start) {
    const regionEnd = d.length - start;
    const offsets = [...new Set(this.nodes.filter((n) => n.textOffset !== NO_TEXT && n.textOffset < regionEnd).map((n) => n.textOffset))].sort((a, b) => a - b);
    const out = new Map(), bindings = new Map(), nextLabels = new Map();
    for (let i = 0; i < offsets.length; i++) {
      const off = offsets[i];
      let length, hasTrailer;
      if (i + 1 < offsets.length) { length = offsets[i + 1] - off - TRAILER_SIZE; hasTrailer = true; } else {
        length = regionEnd - off;   // the final entry: terminated by the end of the file
        hasTrailer = false;
      }
      if (length < 0) continue;
      const pos = start + off;
      const text = decode(d.subarray(pos, pos + length));
      const label = null;
      if (hasTrailer) {
        let a = pos + length + LABEL_AT + 1, b = Math.min(d.length, a + LABEL_SIZE);
        a = Math.min(a, b);
        while (a < b && (d[a] === 32 || d[a] === 0)) a++;
        while (b > a && (d[b - 1] === 32 || d[b - 1] === 0)) b--;
        if (b > a && i + 1 < offsets.length) nextLabels.set(offsets[i + 1], strip(decode(d.subarray(a, b))).toLowerCase());
        // The `.vb` binding of the next entry: byte 0 the effect slot, byte 2 the gate slot.
        if (i + 1 < offsets.length) {
          const t = pos + length + 1;
          if (t + 2 >= d.length) throw new RangeError(`${this.name}: a trailer runs past the file`);
          const t0 = d[t], t2 = d[t + 2];
          if (t0 || t2) bindings.set(offsets[i + 1], [t0, t2]);
        }
      }
      out.set(off, [text, label]);
    }
    for (const [off, name] of nextLabels) if (out.has(off)) out.set(off, [out.get(off)[0], name]);
    return [out, bindings];
  }

  /** Resolve `^keyword` nodes to the node carrying that label. */
  _linkLabels() {
    const byLabel = {};
    for (const n of this.nodes) if (n.label) byLabel[n.label] = n.index;
    this.labels = byLabel;
    this.unresolved = [];
    for (const node of this.nodes) {
      const ref = node.reference;
      if (!ref) continue;
      const [targetFile, key] = ref;
      if (targetFile === null && Object.prototype.hasOwnProperty.call(byLabel, key)) {
        node.options = [...new Set([...node.options, byLabel[key]])].sort((a, b) => a - b);
      } else this.unresolved.push([node.index, targetFile, key]);
    }
  }

  // -- writing

  /** The file rebuilt, the forward length links recomputed (the round-trip check). */
  encode() {
    const recs = [...this.header];
    for (const node of this.nodes) {
      const jumpWord = refToIndex(node.raw[3]) === null ? node.raw[3] : indexToRef(node.jump !== null ? node.jump : node.index);
      recs.push(node.unknown0, node.raw[1], node.textOffset, jumpWord, ...node.raw.slice(4, 8));
    }
    const out = new Uint8Array(recs.length * 2 + this.region.length);
    recs.forEach((w, i) => { out[2 * i] = w & 0xff; out[2 * i + 1] = (w >> 8) & 0xff; });
    out.set(this.region, recs.length * 2);
    return out;
  }

  // -- presentation

  /** The five slots ROCK.EXE's runner (0D4D:0CE2) reads as node i's successors: the previous record's four option
   *  words and this record's word 0; for node 0 the header's slots 4..7. */
  successors(i) {
    const count = this.nodes.length;
    const w = i === 0 ? this.header.slice(7, 11) : this.nodes[i - 1].raw.slice(4, 8);
    w.push(this.nodes[i].unknown0);
    return w.map((x) => { const ix = x ? refToIndex(x) : null; return ix !== null && ix < count ? ix : null; });
  }

  toJson() {
    const nodes = this.nodes.map((n) => {
      const js = n.toJson();
      js.succ = this.successors(n.index);
      // Whether the record has a text entry at all: without one a successor is taken unconditionally (0D4D:0D1F).
      js.entry = n.textOffset !== NO_TEXT;
      if (n.length !== null) js.len = n.length;
      return js;
    });
    return {
      name: this.name,
      nodes,
      entry_points: this.entryPoints.filter((e) => e !== null),
      opening: this.entryPoints[0],
      menu: this.entryPoints.slice(4).filter((e) => e !== null),
      labels: this.labels,
      rules: this.rules.map((r) => r.toJson()),
      rule_source: this.ruleSource,
      unresolved_references: this.unresolved.map(([i, f, k]) => ({ node: i, dialogue: f, label: k })),
    };
  }
}

/** A `.vb` body parsed into Rules, comments and `perso` left out. */
export function parseRules(data) {
  const rules = [];
  const text = decode(data);
  for (let line of text.replace(/\r/g, '').split('\n')) {
    line = strip(strip(line, '\x00'));
    if (!line || line.startsWith(';')) continue;
    const sc = line.indexOf(';');
    let body = sc < 0 ? line : line.slice(0, sc);
    body = strip(body);
    if (!body || body.toLowerCase().startsWith('perso')) continue;
    const m = RULE_RE.exec(body);
    if (m) rules.push(new Rule(m[1], parseInt(m[2], 10), strip(m[3]), line));
  }
  return rules;
}

/** One `.cm` (`files` a Files), with the `.vb` beside it when present: [Dialogue, data]. */
export function load(files, path) {
  const data = deobfuscate(files.read(path));
  const stem = osPath.splitext(path)[0];
  let rules = [], source = '';
  const vb = `${stem}.vb`;
  if (files.exists(vb)) {
    const raw = deobfuscate(files.read(vb));
    source = decode(raw);
    rules = parseRules(raw);
  }
  const parent = osPath.basename(osPath.dirname(path));
  const name = `${parent}/${osPath.basename(stem)}`.toLowerCase();
  return [new Dialogue(name, data, rules, source), data];
}
