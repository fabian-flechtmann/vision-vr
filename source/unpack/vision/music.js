// `.cmf` music -- the game's own OPL2 tracker module ("A.H.", not Creative Music Files): the header, the order, the
// 43 (or 3, 5) instrument records and the patterns of 6-byte events. Ported from tools/vision/music.py, the part the
// chip export uses (the layout and its evidence are described there; the MIDI and rendering helpers are left out).

export const PATTERN_COUNT_AT = 202;
export const INSTR_COUNT_AT = 208;
// Records run params-then-name, so the first one starts 56 bytes before the first name at 267.
export const INSTRUMENTS_AT = 211;
export const INSTRUMENT_SIZE = 69;
export const NAME_LEN = 13;
export const PARAM_COUNT = 28;
export const PARAM_BYTES = PARAM_COUNT * 2;
export const ORDER_END = 99;
export const PATTERN_STEPS = 64;
// Note values below this are key-offs, not pitches; only 1 and 4 occur.
export const LOWEST_NOTE = 24;
// Note value 1 is the end of the sequence: the point the driver loops back from.
export const LOOP_MARK = 1;

// Ticks per pattern step: the sequencer at 0x4007 advances a step when its count reaches 1 << (speed - 1), speed the
// u16 at offset 204; the base 257 is measured against the DOSBox captures.
export const SPEED_AT = 204;
export const BASE_TICKS = 257;
export const ticksPerStep = (speed = 2) => BASE_TICKS << Math.max(0, speed - 1);

// The PIT divisor the room scripts pass to `song load` (the intro's from INTRO.EXE, the minigames' their own).
export const SONG_DIVISOR = {
  rfwohnen: 213, rfindust: 177, rftraum: 200, rfunterw: 177, rflbskln: 165, rfjobmus: 255, rflbsbig: 165,
  rfkapgut: 170, rfkaboes: 170, rfintro: 158, rockinv: 255, rockman: 255, rockout: 255, rocktris: 255,
};

// A patch's 13 fields per operator, in FXDRIVER's order (its per-operator record); the two waveforms at the end.
export const OPL_FIELDS = ['ksl', 'multiplier', 'feedback', 'attack', 'sustain', 'eg_type',
  'decay', 'release', 'total_level', 'tremolo', 'vibrato', 'ksr', 'fm'];
export const OPL_OP_FIELDS = OPL_FIELDS.length;

const be16 = (d, at) => (d[at] << 8) | d[at + 1];
const le16 = (d, at) => d[at] | (d[at + 1] << 8);

export class Module {
  constructor(data, name = '<module>') {
    this.name = name;
    this.data = data;
    if (String.fromCharCode(...data.subarray(0, 4)) !== 'A.H.') throw new Error(`${name}: not an A.H. module`);
    if (data.length < INSTRUMENTS_AT + INSTRUMENT_SIZE) throw new Error(`${name}: truncated (${data.length} bytes)`);

    this.patternCount = be16(data, PATTERN_COUNT_AT);
    // Sequencer speed: the step length is 256 << (speed - 1) timer ticks.
    this.speed = be16(data, SPEED_AT) || 2;

    // The order list usually ends with 99; the short LBS stings have none -- their trailing zeros are padding.
    this.order = [];
    let terminated = false;
    let p = 4;
    while (p + 2 <= INSTRUMENTS_AT) {
      const v = be16(data, p);
      p += 2;
      if (v === ORDER_END || v >= Math.max(1, this.patternCount)) { terminated = v === ORDER_END; break; }
      this.order.push(v);
    }
    if (!terminated) while (this.order.length > 1 && this.order[this.order.length - 1] === 0) this.order.pop();
    if (!this.order.length && this.patternCount) this.order = [0];
    this.instrumentCount = be16(data, INSTR_COUNT_AT);
    // The events start where the instrument table ends: the declared count, not the usual 43.
    this.eventsAt = INSTRUMENTS_AT + INSTRUMENT_SIZE * this.instrumentCount;
    if (!(this.instrumentCount > 0 && this.instrumentCount <= 128) || this.eventsAt > data.length) {
      throw new Error(`${name}: implausible instrument count ${this.instrumentCount}`);
    }

    this.instruments = [];
    p = INSTRUMENTS_AT;
    while (p + INSTRUMENT_SIZE <= this.eventsAt) {
      const params = [];
      for (let k = 0; k < PARAM_COUNT; k++) params.push(le16(data, p + 2 * k));
      let e = p + PARAM_BYTES;
      while (e < p + INSTRUMENT_SIZE && data[e]) e++;
      const nm = String.fromCharCode(...data.subarray(p + PARAM_BYTES, e)).trim();   // (latin1)
      this.instruments.push({ name: nm, params });
      p += INSTRUMENT_SIZE;
    }

    this.patterns = [];
    p = this.eventsAt;
    while (p < data.length) {
      const evs = [];
      while (p + 6 <= data.length && data[p] !== 0xff) {
        evs.push({ tick: data[p], channel: data[p + 1], note: data[p + 2],
          instrument: data[p + 3], velocity: data[p + 4], field: data[p + 5] });
        p += 6;
      }
      if (p < data.length && data[p] === 0xff) {
        p += 1;
        this.patterns.push(evs);
      } else break;
    }
    this.trailing = data.length - p;
  }

  /** A patch as two named operators. Field 12 is an FM flag, so the chip's CNT bit (`additive`) is its complement. */
  oplVoice(index) {
    const p = this.instruments[index].params;
    const ops = [0, 1].map((n) => Object.fromEntries(OPL_FIELDS.map((f, k) => [f, p[n * OPL_OP_FIELDS + k]])));
    const waveforms = [...p.slice(2 * OPL_OP_FIELDS), 0, 0];
    for (const n of [0, 1]) {
      ops[n].waveform = waveforms[n] & 3;
      ops[n].additive = ops[n].fm ? 0 : 1;
    }
    return { name: this.instruments[index].name, operators: ops, global: p.slice(2 * OPL_OP_FIELDS) };
  }
}
