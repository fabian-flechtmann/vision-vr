// FXDRIVER in the page: its sequencer and its voice calls on the page's chip (vr/oplchip.js: Nuked OPL3's),
// one chip for everything as the game has one -- the song loaded and playing, the `fx` effects on its voices (the
// lift's on voice 5 over `rfjobmus`, `fx 31 10` the hi-hat), the rooms' keys (`so fx`). The data the driver reads,
// from tools/exportchip.py (assets/game/sfx/chip.json).
//
// The voice calls (int 64h): 0Ch volume (2BFA), 0Dh bend (2C79, raw 0..3FFF), 0Eh note on (2CBB, the note less 12),
// 0Fh note off (2D75), 17h timbre (2B45: slot n, the loaded song's record n). Rhythm mode is on, as every song load
// leaves it (3736 → 2A3F(1)): 11 voices (2A84), 0..5 melodic, 6 the bass drum (both operators of channel 6), 7..10
// snare, tom, cymbal, hi-hat (one operator each: the rhythm slot table DS:0012), keyed by their bits in BDh (DS:1531),
// their pitch channel 7's and 8's at the centre bend (2D05..2D6E; the bend call refuses them, 2C91).
// The sequencer (the timer at 3B82): a tick every 257 PIT counts of the song's divisor (music.py BASE_TICKS); a row
// is 2^(speed-1) ticks (4007). Each tick, for each of the 11 channels whose cell in the row has a note above 0Bh
// (3C16): its instrument if the row is the pattern's first or the byte changed (3C1F; 0 keeps the timbre), its volume
// -- velocity less the fade's attenuation -- and its bend the same way (3CE9, 3DCF); on the row's first tick its note
// off and note on (3E70). Note 4 is a note off (3FBA). A pattern's rows end at its row count (4032); an order entry
// of 40h or more ends the song (3BB3), which starts over when looping (3BC4; `song play` passes 1, 18h). After the
// step the fade (40B4): `song in` (1Ah) the attenuation 127 down by one a tick, `song out` (19h) 1 up to 128, there
// the song stopped, every voice's note off (40EE).
// Output in two: the voices an effect or a key played last on the effects' output, the rest on the music's -- the page
// has a slider for each where the game had one chip.

import { Chip, CHANNEL_SLOTS } from './oplchip.js';

const PIT_HZ = 1193182, BASE_TICKS = 257, CALL_MS = 1.0, VOICES = 11, BASS_DRUM = 6;
import { SONG_OUT_S } from '../shared/songout.js';   // (`song out` / `wait`: the fade's length, any song -- the user's; songOut)
const FNUM = [343, 363, 385, 408, 432, 458, 485, 514, 544, 577, 611, 647];
const BEFORE_TABLE = 0xff0d;             // (the word before FXDRIVER's F-number table, DS:0026: a bend below C reads it)
const BEND_RANGE = 1;                    // (2A26: 2AF5(1))
const RHYTHM_BIT = [0, 0, 0, 0, 0, 0, 0x10, 0x08, 0x04, 0x02, 0x01];   // (DS:1531, voices 6..10)
const RHYTHM_SLOT = { 7: 0x14, 8: 0x12, 9: 0x15, 10: 0x11 };          // (snare, tom, cymbal, hi-hat: DS:0012)
const FIELDS = ['ksl', 'multiplier', 'feedback', 'attack', 'sustain', 'eg_type', 'decay', 'release', 'total_level',
  'tremolo', 'vibrato', 'ksr', 'fm'];
// The reset's operator records (2DE1 → 2F55): DS:1536 a melodic modulator, 1544 its carrier; in rhythm mode 1552 and
// 1560 the bass drum's, 156E the snare's, 157C the tom's, 158A the cymbal's, 1598 the hi-hat's.
const rec = (b) => { const o = {}; FIELDS.forEach((f, i) => { o[f] = b[i]; }); o.waveform = b[13] & 3; o.additive = o.fm ? 0 : 1; return o; };
const RESET_MELODIC = { operators: [rec([1, 1, 3, 15, 5, 0, 1, 3, 15, 0, 0, 0, 1, 0]), rec([0, 1, 1, 15, 7, 0, 2, 4, 0, 0, 0, 1, 0, 0])] };
const RESET_BD = { operators: [rec([0, 0, 0, 10, 4, 0, 8, 12, 11, 0, 0, 0, 1, 0]), rec([0, 0, 0, 13, 4, 0, 6, 15, 0, 0, 0, 0, 1, 0])] };
const RESET_RHYTHM = { 7: [0, 12, 0, 15, 11, 0, 8, 5, 0, 0, 0, 0, 0, 0], 8: [0, 4, 0, 15, 11, 0, 7, 5, 0, 0, 0, 0, 0, 0],
  9: [0, 1, 0, 15, 11, 0, 5, 5, 0, 0, 0, 0, 0, 0], 10: [0, 1, 0, 15, 11, 0, 7, 5, 0, 0, 0, 0, 0, 0] };

const EMPTY = new Uint8Array(64 * VOICES * 4);
const idiv = (a, b) => { const q = Math.trunc(a / b); return [q, a - b * q]; };
const fnumAt = (i) => (i === -1 ? BEFORE_TABLE : FNUM[i]);
const word = (x) => x & 0xffff;
/** 34AD: the A0 and B0 bytes for a note already less 12, bent, `key` the key bit -- word for word: its 16-bit
 *  arithmetic is what makes the odd ones what they are (a note under 12 wrapping to octave 7: the lift's 49 Hz hum). */
export function pitch(n, bend, key) {
  const [q, r] = idiv(n, 12);
  let block = q - 1, fnum = fnumAt(r);
  if (bend > 0x2000) {
    const b = bend - 0x2000;
    let f2 = fnumAt(idiv(n + BEND_RANGE, 12)[1]);
    if (f2 < fnum) f2 = word(f2 << 1);
    fnum = word(fnum + ((word(f2 - fnum) * b) >> 13));
    while (fnum > 0x3ff) { fnum >>= 1; block += 1; }
  } else if (bend < 0x2000) {
    const b = 0x2000 - bend;
    let f2 = fnumAt(idiv(n - BEND_RANGE, 12)[1]);
    if (f2 > fnum) f2 >>= 1;
    fnum = word(fnum - ((word(fnum - f2) * b) >> 13));
    while (fnum > 0 && fnum < FNUM[0]) { fnum = word(fnum << 1); block -= 1; }
  }
  return [fnum & 0xff, word(key | word(block << 2) | (fnum >> 8)) & 0xff];
}
/** TL after the voice volume, as the 0x40 writer (307D) computes it. */
const scaledTl = (tl, v) => { v = Math.max(0, Math.min(127, v)); return 0x3f - ((v * (0x3f - (tl & 0x3f)) + 0x40) >> 7); };
const r20 = (o) => (o.tremolo << 7) | (o.vibrato << 6) | (o.eg_type << 5) | (o.ksr << 4) | (o.multiplier & 0x0f);
/** A patch on a channel's two operators (opl.py program_patch): the volume to the carrier, to the modulator only when
 *  the voice is additive. */
function programPatch(chip, ch, voice, vol) {
  const ops = voice.operators, additive = Boolean(ops[0].additive);
  CHANNEL_SLOTS[ch].forEach((slot, n) => {
    const o = ops[n];
    chip.write(0x20 + slot, r20(o));
    chip.write(0x40 + slot, ((o.ksl & 3) << 6) | (scaledTl(o.total_level, n === 1 || additive ? vol : 127) & 0x3f));
    chip.write(0x60 + slot, ((o.attack & 0xf) << 4) | (o.decay & 0xf));
    chip.write(0x80 + slot, ((o.sustain & 0xf) << 4) | (o.release & 0xf));
    chip.write(0xe0 + slot, o.waveform & 3);
  });
  chip.write(0xc0 + ch, ((ops[0].feedback & 7) << 1) | (additive ? 1 : 0));
}
/** A rhythm voice's one operator: the patch's first (opl.py program_rhythm_op). */
function programRhythmOp(chip, slot, voice, vol) {
  const o = voice.operators[0];
  chip.write(0x20 + slot, r20(o));
  chip.write(0x40 + slot, ((o.ksl & 3) << 6) | (scaledTl(o.total_level, vol) & 0x3f));
  chip.write(0x60 + slot, ((o.attack & 0xf) << 4) | (o.decay & 0xf));
  chip.write(0x80 + slot, ((o.sustain & 0xf) << 4) | (o.release & 0xf));
  chip.write(0xe0 + slot, o.waveform & 3);
}

// (changed: a song's instruments whose notes start on the old wave's zero -- the original's driver keys a channel off
// and on for every note, the chip's wave from 0 again: a note still sounding drops to 0 from wherever its wave was,
// a click about every second note. rftraum's instrument 1 (its pluck at 0:17 and 1:01, the user's: "these clicks
// are so annoying"): such a note's calls -- timbre, volume, bend, off, on -- held until the old wave crosses zero
// rising, ~4 ms on average, the key on a sample later (vr/oplchip.js hold); every other note as the original)
const ZERO_START = { rftraum: [1] };
const ZERO_WAIT_MS = 10;
/** Each melodic voice's and the bass drum's (0-6) last note in the song's order, as noteOn stores it plus 12; 0 none. */
function lastNotes(s) {
  const last = new Array(BASS_DRUM + 1).fill(0);
  for (const pat of s.order) {
    if (pat >= 0x40) break;
    const evs = [...(s.patterns[pat]?.events ?? [])].sort((x, y) => x[0] - y[0]);
    for (const [t, ch, note] of evs) if (t < 64 && ch <= BASS_DRUM && note > 0x0b) last[ch] = note;
  }
  return last;
}
export class Fxdriver {
  constructor(rate) {
    this.rate = rate;
    this.chip = new Chip(rate);
    this.songs = {};
    this.fxTable = {};
    this.timbre = new Array(VOICES).fill(null);    // (each voice's patch: the driver's operator records, DS:1332)
    this.vol = new Array(VOICES).fill(0x7f);       // (DS:015A, 7Fh at the start: 29FE)
    this.bend = new Array(9).fill(0x2000);         // (DS:01D8)
    this.note = new Array(9).fill(0);              // (DS:0170, less 12)
    this.key = new Array(9).fill(0);               // (DS:0151)
    this.b0 = new Array(9).fill(0);                // (DS:0194: each channel's last B0)
    this.bd = 0;                                   // (DS:132E)
    this.fxOwned = 0;                              // (voices an effect or a key played last: the effects' output)
    this.song = null; this.playing = false; this.loop = true;
    this.atten = 0; this.fadeIn = false; this.fadeStep = 1;   // (DS:019E, 017A, 01A0)
    this.queue = []; this.last = -Infinity; this.gap = Math.trunc(CALL_MS / 1000 * rate);
    this.untilTick = 0;
    this.divisor = 177; this.speed = 1; this.held = false;   // (the song's divisor, as loaded; the timer's speed (a game's own PIT); held: time stands)
    this.onStopped = null;
    this.chip.write(0x01, 0x20);                   // (wave select: 2A35)
    this.rhythmOn();
  }
  // -- the voice calls ---------------------------------------------------------------------------------------------
  /** 33C8: a channel's pitch from its note and bend, its key bit as it stands. */
  freq(ch) {
    const [a0, b0] = pitch(this.note[ch], this.bend[ch], this.key[ch]);
    this.chip.write(0xa0 + ch, a0); this.chip.write(0xb0 + ch, b0);
    this.b0[ch] = b0;
  }
  writeBd() { this.chip.write(0xbd, 0x20 | this.bd); }   // (3326)
  /** 2A3F(1): rhythm mode on -- channels 7 and 8 at notes 1Fh and 18h, the centre bend -- the reset, BDh. */
  rhythmOn() {
    this.note[8] = 0x18; this.bend[8] = 0x2000; this.freq(8);
    this.note[7] = 0x1f; this.bend[7] = 0x2000; this.freq(7);
    this.bd = 0;
    this.reset();
    this.writeBd();
  }
  /** 2DE1: every operator its default record, in rhythm mode the percussion's. */
  reset() {
    for (let ch = 0; ch < 6; ch++) programPatch(this.chip, ch, RESET_MELODIC, this.vol[ch]);
    programPatch(this.chip, BASS_DRUM, RESET_BD, this.vol[BASS_DRUM]);
    for (const v of [7, 8, 9, 10]) programRhythmOp(this.chip, RHYTHM_SLOT[v], { operators: [rec(RESET_RHYTHM[v])] }, this.vol[v]);
  }
  timbreCall(v, voice) {
    if (v >= VOICES || !voice) return;
    this.timbre[v] = voice;
    if (v <= BASS_DRUM) programPatch(this.chip, v, voice, this.vol[v]);
    else programRhythmOp(this.chip, RHYTHM_SLOT[v], voice, this.vol[v]);
  }
  volumeCall(v, x) {
    if (v >= VOICES) return;
    this.vol[v] = x = Math.max(0, Math.min(127, x));
    const t = this.timbre[v];
    if (!t) return;
    if (v <= BASS_DRUM) {
      const ops = t.operators, additive = Boolean(ops[0].additive);
      CHANNEL_SLOTS[v].forEach((slot, n) => {
        if (n === 1 || additive) this.chip.write(0x40 + slot, ((ops[n].ksl & 3) << 6) | (scaledTl(ops[n].total_level, x) & 0x3f));
      });
    } else {
      const o = t.operators[0];
      this.chip.write(0x40 + RHYTHM_SLOT[v], ((o.ksl & 3) << 6) | (scaledTl(o.total_level, x) & 0x3f));
    }
  }
  bendCall(v, b) {
    if (v > BASS_DRUM) return;
    this.bend[v] = Math.min(0x3fff, b);
    this.freq(v);
  }
  noteOn(v, note) {
    const n = Math.max(0, note - 12);
    if (v < BASS_DRUM) { this.note[v] = n; this.key[v] = 0x20; this.freq(v); return; }
    if (v >= VOICES) return;
    if (v === BASS_DRUM) { this.note[6] = n; this.freq(6); }
    else if ((v === 7 || v === 8) && this.note[8] !== n) { this.note[8] = n; this.freq(8); }
    this.note[7] = n; this.freq(7);
    this.bd |= RHYTHM_BIT[v]; this.writeBd();
  }
  noteOff(v) {
    if (v < BASS_DRUM) {
      this.key[v] = 0;
      this.b0[v] &= 0xdf; this.chip.write(0xb0 + v, this.b0[v]);
    } else if (v < VOICES) { this.bd &= ~RHYTHM_BIT[v]; this.writeBd(); }
  }
  /** `fx`/`so fx`: note off, volume, bend (the byte as it is), timbre (the loaded song's slot as written), note on
   *  (ROCK.EXE 0EC8:7036, 48B7). */
  effect(v, inst, vol, bend, note) {
    if (v >= VOICES) return;
    this.fxOwned |= 1 << v;
    this.noteOff(v); this.volumeCall(v, vol); this.bendCall(v, bend);
    this.timbreCall(v, this.song?.voices[inst]); this.noteOn(v, note);
  }
  /** `fx 99`: note off and volume 0 (0EC8:70AC). */
  effectOff(v) { if (v < VOICES) { this.noteOff(v); this.volumeCall(v, 0); } }

  // -- the song ----------------------------------------------------------------------------------------------------
  /** 0, load (ROCK.EXE's `song load` stops first, 477B: 3, the fade cleared): its timbres, rhythm mode again (3736). */
  load(name, divisor = null) {
    this.stop();
    const s = this.songs[name];
    if (!s) return;
    this.divisor = divisor ?? s.divisor;   // (the scripts' `song load X n`; BERUFE's own 200)
    if (!s.cells) {   // (the patterns as the loader lays them out: 64 rows x 11 channels x note, instrument, velocity, bend)
      s.cells = s.patterns.map((p) => {
        const c = new Uint8Array(64 * VOICES * 4);
        for (let i = 0; i < c.length; i += 4) { c[i + 2] = 0x7f; c[i + 3] = 0x20; }
        for (const [t, ch, note, inst, vel, bend] of p.events) {
          if (t >= 64 || ch >= VOICES) continue;
          const i = (t * VOICES + ch) * 4; c[i] = note; c[i + 1] = inst; c[i + 2] = vel; c[i + 3] = bend;
        }
        return c;
      });
    }
    this.song = s; this.songName = name;
    this.rhythmOn();
    // (changed: each voice's note as the song ends -- the driver's memory of it (DS:0170) as a loop leaves it. The
    // original's starts at 0 and only a note sets it: a channel's pitch written before its first note (the bend's,
    // the key bit as it stands) comes out at block -1, which spills into the key bit -- a key on for the moment
    // until the note's own key off, a click on a chip that takes writes in time (the real one; vr/oplchip.js))
    s.lastNotes ??= lastNotes(s);
    s.lastNotes.forEach((n, v) => { if (n) this.note[v] = Math.max(0, n - 12); });
  }
  /** 1, start (4150): the channels' last values cleared, the reset, every voice's note off, from the start. */
  start(loop = true) {
    if (!this.song) return;
    this.last4 = Array.from({ length: VOICES }, () => ({ note: 0, inst: 0, vol: 0, bend: 0 }));
    this.reset();
    for (let v = 0; v < VOICES; v++) this.noteOff(v);
    this.order = 0; this.row = 0; this.sub = 0; this.loop = loop;
    this.playing = true; this.untilTick = 0;
    this.fxOwned = 0;
  }
  /** 3, stop (42FF): the fade cleared, every voice's note off. */
  stop() {
    this.atten = 0; this.fadeIn = false;
    if (this.playing) for (let v = 0; v < VOICES; v++) this.noteOff(v);
    this.playing = false;
  }
  /** `song in` (ROCK.EXE 483F): stop, 1Ah (the attenuation 127, coming in), start. */
  songIn(loop = true) { this.stop(); this.atten = 0x7f; this.fadeIn = true; this.start(loop); }
  /** `song out` (19h): the attenuation from 1 up. */
  songOut() {
    if (!this.playing) { this.onStopped?.(); return; }
    this.atten = 1; this.fadeIn = false;
    // (changed: over SONG_OUT_S whatever the song's speed -- the original's one a tick took 127 of its ticks, 5 to 7 s
    // before a job began, the user's: the step a tick that many of them, its fractions carried)
    const tick = BASE_TICKS * this.divisor / PIT_HZ / (this.speed || 1);
    this.outStep = 127 / Math.max(1, SONG_OUT_S / tick); this.outAcc = 0;
  }
  /** One tick of the timer (3B82). */
  tick() {
    const s = this.song;
    let pat = s.order[this.order] ?? 0x63;
    if (pat >= 0x40) {   // (the end: from the start when looping, else over -- 3BB3, 3BC4)
      if (!this.loop) return this.end();
      this.order = 0; pat = s.order[0];
      if (pat >= 0x40) return this.end();
    }
    // (a pattern number past the module's: the loader's cleared rows, 64 of them)
    const cells = s.cells[pat] ?? EMPTY, rows = s.patterns[pat]?.rows ?? 64, row = this.row;
    for (let ch = 0; ch < VOICES; ch++) {
      const i = (row * VOICES + ch) * 4, note = cells[i], last = this.last4[ch];
      if (note > 0x0b) {
        const inst = cells[i + 1], vel = cells[i + 2], bend = cells[i + 3];
        // (ZERO_START: the channel's writes kept, then held to its zero if its note now is such an instrument's)
        const zs = this.sub === 0 && ch < BASS_DRUM && this.key[ch] && ZERO_START[this.songName], kept = zs ? [] : null;
        const write = this.chip.write;
        if (kept) this.chip.write = (r, x) => kept.push([r, x & 0xff]);
        if (row === 0 || inst !== last.inst) { if (inst) this.timbreCall(ch, s.voices[inst - 1]); last.inst = inst; }
        const v = vel - this.atten;
        if (row === 0 || v !== last.vol) { this.volumeCall(ch, v >= 0 ? v : 0); last.vol = v & 0xff; }
        if (row === 0 || bend !== last.bend) { this.bendCall(ch, (bend << 8) | 0xff); last.bend = bend; }
        if (this.sub === 0) { this.fxOwned &= ~(1 << ch); this.noteOff(ch); this.noteOn(ch, note); last.note = note; }
        if (kept) {
          this.chip.write = write;
          if (zs.includes(s.voices.indexOf(this.timbre[ch]) + 1)) this.chip.hold(ch, kept, Math.round(ZERO_WAIT_MS / 1000 * this.rate));
          else for (const [r, x] of kept) this.chip.write(r, x);
        }
      }
      if (note === 4) { last.note = 0; this.noteOff(ch); }
    }
    if (++this.sub >= 1 << Math.max(0, s.speed - 1)) {
      this.sub = 0;
      if (++this.row >= rows) { this.row = 0; if (++this.order >= 0x40) this.order = 0; }
    }
    if (this.atten) {
      if (this.fadeIn) this.atten = this.atten >= this.fadeStep ? this.atten - this.fadeStep : 0;
      else { this.outAcc = (this.outAcc ?? 0) + (this.outStep ?? this.fadeStep); const k = Math.floor(this.outAcc); this.outAcc -= k; this.atten += k; if (this.atten >= 0x80) this.end(); }
    }
  }

  /** The song over (405C, 40EE): every voice's note off, the timer let go. */
  end() {
    for (let v = 0; v < VOICES; v++) this.noteOff(v);
    this.playing = false; this.atten = 0;
    this.onStopped?.();
  }

  // -- the page's side -------------------------------------------------------------------------------------------
  /** A message from the page, from `frame` on: { songs, fx } its data; { load, play, songIn, stop, songOut };
   *  { fx: n, ch } an effect (99: off); { so: [[voice, inst, vol, bend, note], ...] } a key's calls; { off: [v...] }. */
  post(m, frame) {
    if (m.songs) this.songs = m.songs;
    if (m.fxTable) this.fxTable = m.fxTable;
    // (a song command -- play, in, stop, out -- takes the place of one still waiting: the page told the tune twice
    // before the chip ran -- the corridor's at load, the menu's silence after -- was its first row struck and let go
    // at once, a "boing" at the first click, the user's. A load stays: the effects' timbres are its)
    if (m.play || m.songIn || m.stop || m.songOut || m.hush) this.queue = this.queue.filter((q) => !q.song);
    if (m.load) this.at(frame, () => this.load(m.load, m.divisor ?? null));
    if (m.speed !== undefined) this.speed = Math.max(0.05, Number(m.speed) || 1);
    if (m.hold !== undefined) this.held = Boolean(m.hold);
    if (m.play) this.at(frame, () => this.start(m.loop ?? true), true);
    if (m.songIn) this.at(frame, () => this.songIn(m.loop ?? true), true);
    if (m.stop) this.at(frame, () => this.stop(), true);
    if (m.songOut) this.at(frame, () => this.songOut(), true);
    // (the page's own: the song stopped and every voice's level 0 at once, nothing ringing out -- VR's way back to its
    // start menu, which the game has not got)
    if (m.hush) { this.queue = this.queue.filter((q) => !q.song); this.at(frame, () => { this.stop(); for (let v = 0; v < VOICES; v++) this.effectOff(v); this.fxOwned = 0; }, true); }
    if (m.fx !== undefined) {
      const ch = Number(m.ch), n = Number(m.fx);
      if (n === 99) this.at(frame, () => this.effectOff(ch));
      else if (this.fxTable[n]) { const [vol, bend, inst, note] = this.fxTable[n]; this.at(frame, () => this.effect(ch, inst, vol, bend, note)); }
    }
    for (const c of m.so ?? []) this.at(frame, () => this.effect(...c));
    for (const v of m.off ?? []) this.at(frame, () => { this.fxOwned |= 1 << v; this.effectOff(v); });
  }
  /** `fn` at the next free frame: now, or CALL_MS after the call before (the driver's register delays). */
  at(frame, fn, song = false) {
    const f = Math.max(frame, this.last + this.gap);
    this.last = f;
    const q = [f, fn]; q.song = song;
    let i = this.queue.length; while (i > 0 && this.queue[i - 1][0] > f) i--;   // (in order)
    this.queue.splice(i, 0, q);
  }
  /** `n` samples from `frame`: the music's into `music`, the effects' voices into `fx` (both zeroed first). */
  block(music, fx, frame, n) {
    music.fill(0, 0, n); fx.fill(0, 0, n);
    if (this.held) {   // (held -- a game's menu open: nothing sounds, the song's time stands; its calls still taken)
      while (this.queue.length && this.queue[0][0] < frame + n) this.queue.shift()[1]();
      return;
    }
    let pos = 0;
    const tickLen = BASE_TICKS * this.divisor / PIT_HZ * this.rate / this.speed;
    while (pos < n) {
      // (the next event: a queued call or the timer)
      let next = n;
      if (this.queue.length) next = Math.min(next, Math.max(pos, this.queue[0][0] - frame));
      if (this.playing) next = Math.min(next, pos + Math.max(0, Math.ceil(this.untilTick)));
      if (next > pos) { this.render(music, fx, pos, next - pos); if (this.playing) this.untilTick -= next - pos; pos = next; }
      while (this.queue.length && this.queue[0][0] - frame <= pos) this.queue.shift()[1]();
      if (this.playing && this.untilTick <= 0) { this.tickFrame = frame + pos; this.tick(); this.untilTick += tickLen; }
    }
  }
  render(music, fx, pos, k) {
    this.chip.render(music, pos, k, fx, this.fxOwned);   // (silence not computed: vr/oplchip.js)
  }
}
