/* The OPL2 chip in the page: Nuked OPL3 by Nuke.YKT (version 1.8, opl3.c), ported to JavaScript -- the half the game
 * drives (an AdLib's OPL2: channels 0-8, two operators each, the rhythm mode), sample for sample as the C code with
 * its write buffer (OPL3_WriteRegBuffered: each write ~2 of the chip's samples after the one before, as the real
 * chip takes them -- a key off and on again in one go seen as two) and its resampler (OPL3_GenerateResampled), under
 * the page's FXDRIVER (vr/opldriver.js): the music, the lift's effects, the rooms' keys. tools/oplchipcheck.mjs holds
 * it to the C code's output (data/oplcheck). The page's own: two outputs, the music's channels and the effects'
 * (a mask); mono, the C code's left and right averaged (they differ by a sample on channels 6-8: the chip's quirk);
 * silence not computed (every operator rung out, nothing queued: the counters then stand -- `exact` computes it);
 * a note's writes held to its channel's zero (hold(): vr/opldriver.js ZERO_START).
 *
 * Copyright (C) 2013-2020 Nuke.YKT (Nuked OPL3); this port 2026 Fabian Flechtmann.
 * This file is free software: you can redistribute it and/or modify it under the terms of the GNU Lesser General
 * Public License as published by the Free Software Foundation, either version 2.1 of the License, or (at your
 * option) any later version (vr/oplchip.LICENSE). It is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. Nuked OPL3
 * thanks: MAME Development Team (Jarek Burczynski, Tatsuyuki Satoh): feedback and rhythm part calculation
 * information; forums.submarine.org.uk (carbon14, opl3): tremolo and phase generator calculation information; OPLx
 * decapsulated (Matthew Gambrell, Olli Niemitalo): OPL2 ROMs; siliconpr0n.org (John McMaster, digshadow): YMF262
 * and VRC VII decaps and die shots.
 */

export const CHIP_RATE = 49716;
/** Each channel's two operators' register offsets (0x20 + offset ...), as the driver addresses them. */
export const CHANNEL_SLOTS = [[0x00, 0x03], [0x01, 0x04], [0x02, 0x05], [0x08, 0x0b], [0x09, 0x0c], [0x0a, 0x0d],
  [0x10, 0x13], [0x11, 0x14], [0x12, 0x15]];
/** The page's units: an operator at its full level 1.0 (Nuked's 4084, exprom[0] << 1). */
const GAIN = 1 / 4084;

const LOGSIN = Uint16Array.from([
  0x859, 0x6c3, 0x607, 0x58b, 0x52e, 0x4e4, 0x4a6, 0x471, 0x443, 0x41a, 0x3f5, 0x3d3, 0x3b5, 0x398, 0x37e, 0x365,
  0x34e, 0x339, 0x324, 0x311, 0x2ff, 0x2ed, 0x2dc, 0x2cd, 0x2bd, 0x2af, 0x2a0, 0x293, 0x286, 0x279, 0x26d, 0x261,
  0x256, 0x24b, 0x240, 0x236, 0x22c, 0x222, 0x218, 0x20f, 0x206, 0x1fd, 0x1f5, 0x1ec, 0x1e4, 0x1dc, 0x1d4, 0x1cd,
  0x1c5, 0x1be, 0x1b7, 0x1b0, 0x1a9, 0x1a2, 0x19b, 0x195, 0x18f, 0x188, 0x182, 0x17c, 0x177, 0x171, 0x16b, 0x166,
  0x160, 0x15b, 0x155, 0x150, 0x14b, 0x146, 0x141, 0x13c, 0x137, 0x133, 0x12e, 0x129, 0x125, 0x121, 0x11c, 0x118,
  0x114, 0x10f, 0x10b, 0x107, 0x103, 0x0ff, 0x0fb, 0x0f8, 0x0f4, 0x0f0, 0x0ec, 0x0e9, 0x0e5, 0x0e2, 0x0de, 0x0db,
  0x0d7, 0x0d4, 0x0d1, 0x0cd, 0x0ca, 0x0c7, 0x0c4, 0x0c1, 0x0be, 0x0bb, 0x0b8, 0x0b5, 0x0b2, 0x0af, 0x0ac, 0x0a9,
  0x0a7, 0x0a4, 0x0a1, 0x09f, 0x09c, 0x099, 0x097, 0x094, 0x092, 0x08f, 0x08d, 0x08a, 0x088, 0x086, 0x083, 0x081,
  0x07f, 0x07d, 0x07a, 0x078, 0x076, 0x074, 0x072, 0x070, 0x06e, 0x06c, 0x06a, 0x068, 0x066, 0x064, 0x062, 0x060,
  0x05e, 0x05c, 0x05b, 0x059, 0x057, 0x055, 0x053, 0x052, 0x050, 0x04e, 0x04d, 0x04b, 0x04a, 0x048, 0x046, 0x045,
  0x043, 0x042, 0x040, 0x03f, 0x03e, 0x03c, 0x03b, 0x039, 0x038, 0x037, 0x035, 0x034, 0x033, 0x031, 0x030, 0x02f,
  0x02e, 0x02d, 0x02b, 0x02a, 0x029, 0x028, 0x027, 0x026, 0x025, 0x024, 0x023, 0x022, 0x021, 0x020, 0x01f, 0x01e,
  0x01d, 0x01c, 0x01b, 0x01a, 0x019, 0x018, 0x017, 0x017, 0x016, 0x015, 0x014, 0x014, 0x013, 0x012, 0x011, 0x011,
  0x010, 0x00f, 0x00f, 0x00e, 0x00d, 0x00d, 0x00c, 0x00c, 0x00b, 0x00a, 0x00a, 0x009, 0x009, 0x008, 0x008, 0x007,
  0x007, 0x007, 0x006, 0x006, 0x005, 0x005, 0x005, 0x004, 0x004, 0x004, 0x003, 0x003, 0x003, 0x002, 0x002, 0x002,
  0x002, 0x001, 0x001, 0x001, 0x001, 0x001, 0x001, 0x001, 0x000, 0x000, 0x000, 0x000, 0x000, 0x000, 0x000, 0x000]);
const EXPROM = Uint16Array.from([
  0x7fa, 0x7f5, 0x7ef, 0x7ea, 0x7e4, 0x7df, 0x7da, 0x7d4, 0x7cf, 0x7c9, 0x7c4, 0x7bf, 0x7b9, 0x7b4, 0x7ae, 0x7a9,
  0x7a4, 0x79f, 0x799, 0x794, 0x78f, 0x78a, 0x784, 0x77f, 0x77a, 0x775, 0x770, 0x76a, 0x765, 0x760, 0x75b, 0x756,
  0x751, 0x74c, 0x747, 0x742, 0x73d, 0x738, 0x733, 0x72e, 0x729, 0x724, 0x71f, 0x71a, 0x715, 0x710, 0x70b, 0x706,
  0x702, 0x6fd, 0x6f8, 0x6f3, 0x6ee, 0x6e9, 0x6e5, 0x6e0, 0x6db, 0x6d6, 0x6d2, 0x6cd, 0x6c8, 0x6c4, 0x6bf, 0x6ba,
  0x6b5, 0x6b1, 0x6ac, 0x6a8, 0x6a3, 0x69e, 0x69a, 0x695, 0x691, 0x68c, 0x688, 0x683, 0x67f, 0x67a, 0x676, 0x671,
  0x66d, 0x668, 0x664, 0x65f, 0x65b, 0x657, 0x652, 0x64e, 0x649, 0x645, 0x641, 0x63c, 0x638, 0x634, 0x630, 0x62b,
  0x627, 0x623, 0x61e, 0x61a, 0x616, 0x612, 0x60e, 0x609, 0x605, 0x601, 0x5fd, 0x5f9, 0x5f5, 0x5f0, 0x5ec, 0x5e8,
  0x5e4, 0x5e0, 0x5dc, 0x5d8, 0x5d4, 0x5d0, 0x5cc, 0x5c8, 0x5c4, 0x5c0, 0x5bc, 0x5b8, 0x5b4, 0x5b0, 0x5ac, 0x5a8,
  0x5a4, 0x5a0, 0x59c, 0x599, 0x595, 0x591, 0x58d, 0x589, 0x585, 0x581, 0x57e, 0x57a, 0x576, 0x572, 0x56f, 0x56b,
  0x567, 0x563, 0x560, 0x55c, 0x558, 0x554, 0x551, 0x54d, 0x549, 0x546, 0x542, 0x53e, 0x53b, 0x537, 0x534, 0x530,
  0x52c, 0x529, 0x525, 0x522, 0x51e, 0x51b, 0x517, 0x514, 0x510, 0x50c, 0x509, 0x506, 0x502, 0x4ff, 0x4fb, 0x4f8,
  0x4f4, 0x4f1, 0x4ed, 0x4ea, 0x4e7, 0x4e3, 0x4e0, 0x4dc, 0x4d9, 0x4d6, 0x4d2, 0x4cf, 0x4cc, 0x4c8, 0x4c5, 0x4c2,
  0x4be, 0x4bb, 0x4b8, 0x4b5, 0x4b1, 0x4ae, 0x4ab, 0x4a8, 0x4a4, 0x4a1, 0x49e, 0x49b, 0x498, 0x494, 0x491, 0x48e,
  0x48b, 0x488, 0x485, 0x482, 0x47e, 0x47b, 0x478, 0x475, 0x472, 0x46f, 0x46c, 0x469, 0x466, 0x463, 0x460, 0x45d,
  0x45a, 0x457, 0x454, 0x451, 0x44e, 0x44b, 0x448, 0x445, 0x442, 0x43f, 0x43c, 0x439, 0x436, 0x433, 0x430, 0x42d,
  0x42a, 0x428, 0x425, 0x422, 0x41f, 0x41c, 0x419, 0x416, 0x414, 0x411, 0x40e, 0x40b, 0x408, 0x406, 0x403, 0x400]);
const MT = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 20, 24, 24, 30, 30];   // (the multipliers, doubled)
const KSLROM = [0, 32, 40, 45, 48, 51, 53, 55, 56, 58, 59, 60, 61, 62, 63, 64];
const KSLSHIFT = [8, 1, 2, 0];
const EG_INCSTEP = [[0, 0, 0, 0], [1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 0]];
const AD_SLOT = [0, 1, 2, 3, 4, 5, -1, -1, 6, 7, 8, 9, 10, 11, -1, -1, 12, 13, 14, 15, 16, 17, -1, -1,
  -1, -1, -1, -1, -1, -1, -1, -1];
const CH_SLOT = [0, 1, 2, 6, 7, 8, 12, 13, 14];
const ATTACK = 0, DECAY = 1, SUSTAIN = 2, RELEASE = 3;
const EGK_NORM = 1, EGK_DRUM = 2;
const RSM_FRAC = 10, WRITEBUF_SIZE = 1024, WRITEBUF_DELAY = 2;
const SLOTS = 18, CHANNELS = 9;
// (mod sources: nothing, the slot's own feedback, its channel's first slot's output)
const MOD_ZERO = 0, MOD_FB = 1, MOD_OUT0 = 2;

const clip = (x) => (x > 32767 ? 32767 : x < -32768 ? -32768 : x);
const i16 = (x) => (x << 16) >> 16;

function calcExp(level) {
  if (level > 0x1fff) level = 0x1fff;
  return (EXPROM[level & 0xff] << 1) >> (level >> 8);
}
/** OPL3_EnvelopeCalcSin0-7: the waveform `wf` at `phase` under `env` (eg_out); the negative half ~x, as the C's ^ 0xffff. */
function sinOut(wf, phase, env) {
  phase &= 0x3ff;
  const e = env << 3;
  switch (wf) {
    case 0: { const v = calcExp((phase & 0x100 ? LOGSIN[(phase & 0xff) ^ 0xff] : LOGSIN[phase & 0xff]) + e); return phase & 0x200 ? ~v : v; }
    case 1: return calcExp((phase & 0x200 ? 0x1000 : phase & 0x100 ? LOGSIN[(phase & 0xff) ^ 0xff] : LOGSIN[phase & 0xff]) + e);
    case 2: return calcExp((phase & 0x100 ? LOGSIN[(phase & 0xff) ^ 0xff] : LOGSIN[phase & 0xff]) + e);
    case 3: return calcExp((phase & 0x100 ? 0x1000 : LOGSIN[phase & 0xff]) + e);
    case 4: {
      const v = calcExp((phase & 0x200 ? 0x1000 : phase & 0x80 ? LOGSIN[((phase ^ 0xff) << 1) & 0xff] : LOGSIN[(phase << 1) & 0xff]) + e);
      return (phase & 0x300) === 0x100 ? ~v : v;
    }
    case 5: return calcExp((phase & 0x200 ? 0x1000 : phase & 0x80 ? LOGSIN[((phase ^ 0xff) << 1) & 0xff] : LOGSIN[(phase << 1) & 0xff]) + e);
    case 6: { const v = calcExp(e); return phase & 0x200 ? ~v : v; }
    default: {
      let neg = false;
      if (phase & 0x200) { neg = true; phase = (phase & 0x1ff) ^ 0x1ff; }
      const v = calcExp((phase << 3) + e);
      return neg ? ~v : v;
    }
  }
}

class Slot {
  constructor(num) {
    this.num = num; this.ch = null;
    this.out = 0; this.fbmod = 0; this.prout = 0; this.mod = MOD_ZERO;
    this.egRout = 0x1ff; this.egOut = 0x1ff; this.egGen = RELEASE; this.egKsl = 0;
    this.trem = false; this.vib = 0; this.type = 0; this.ksr = 0; this.mult = 0; this.ksl = 0; this.tl = 0;
    this.ar = 0; this.dr = 0; this.sl = 0; this.rr = 0; this.wf = 0; this.key = 0;
    this.pgReset = 0; this.pgPhase = 0; this.pgPhaseOut = 0;
  }
}

export class Chip {
  /** `exact`: silence computed too, the chip's counters never standing (the check against the C code). */
  constructor(rate = 44100, { exact = false } = {}) {
    this.exact = exact;
    this.slots = Array.from({ length: SLOTS }, (_, i) => new Slot(i));
    this.chans = Array.from({ length: CHANNELS }, (_, c) => ({
      num: c, s0: this.slots[CH_SLOT[c]], s1: this.slots[CH_SLOT[c] + 3], drum: false,
      fnum: 0, fnumReg: 0, block: 0, blockReg: 0, fb: 0, con: 0, ksv: 0,
      out: [null, null, null, null],   // (the slots summed into the channel's output: Nuked's out[4], null its zeromod)
    }));
    for (const c of this.chans) { c.s0.ch = c; c.s1.ch = c; this.setupAlg(c); }
    this.timer = 0; this.egTimer = 0; this.egTimerRem = 0; this.egState = 0; this.egAdd = 0; this.egTimerLo = 0;
    this.nts = 0; this.rhy = 0; this.vibpos = 0; this.vibshift = 1;
    this.tremolo = 0; this.tremolopos = 0; this.tremoloshift = 4; this.noise = 1;
    this.rmHh2 = 0; this.rmHh3 = 0; this.rmHh7 = 0; this.rmHh8 = 0; this.rmTc3 = 0; this.rmTc5 = 0;
    // (the mix: music left, right, the effects' left, right -- mixbuff[0] and [1] twice -- and the resampler's)
    this.mix = new Int32Array(4);
    this.rateratio = Math.trunc((rate * (1 << RSM_FRAC)) / CHIP_RATE);
    this.samplecnt = 0;
    this.old = new Int32Array(4); this.cur = new Int32Array(4);
    this.wbTime = new Float64Array(WRITEBUF_SIZE); this.wbReg = new Int32Array(WRITEBUF_SIZE); this.wbData = new Uint8Array(WRITEBUF_SIZE);
    this.wbSamplecnt = 0; this.wbCur = 0; this.wbLast = 0; this.wbLasttime = 0;
    this.holds = [];   // (the page's own: hold())
  }

  // -- writes ---------------------------------------------------------------------------------------------------------
  /** A register, through the chip's write buffer (OPL3_WriteRegBuffered). */
  write(reg, v) {
    v &= 0xff;
    const last = this.wbLast;
    if (this.wbReg[last] & 0x200) {   // (the buffer full: its oldest written now)
      this.writeNow(this.wbReg[last] & 0x1ff, this.wbData[last]);
      this.wbCur = (last + 1) % WRITEBUF_SIZE;
      this.wbSamplecnt = this.wbTime[last];
    }
    this.wbReg[last] = reg | 0x200; this.wbData[last] = v;
    const t = Math.max(this.wbLasttime + WRITEBUF_DELAY, this.wbSamplecnt);
    this.wbTime[last] = t; this.wbLasttime = t;
    this.wbLast = (last + 1) % WRITEBUF_SIZE;
  }
  /** A register at once (OPL3_WriteReg). The high bank and the OPL3's own registers (4-op, NEW) are not the game's. */
  writeNow(reg, v) {
    if (reg > 0xff) return;
    switch (reg & 0xf0) {
      case 0x00: if (reg === 0x08) { this.nts = (v >> 6) & 1; } break;
      case 0x20: case 0x30: { const s = AD_SLOT[reg & 0x1f]; if (s >= 0) this.write20(this.slots[s], v); break; }
      case 0x40: case 0x50: { const s = AD_SLOT[reg & 0x1f]; if (s >= 0) { const sl = this.slots[s]; sl.ksl = (v >> 6) & 3; sl.tl = v & 0x3f; this.updateKsl(sl); } break; }
      case 0x60: case 0x70: { const s = AD_SLOT[reg & 0x1f]; if (s >= 0) { const sl = this.slots[s]; sl.ar = (v >> 4) & 0x0f; sl.dr = v & 0x0f; } break; }
      case 0x80: case 0x90: { const s = AD_SLOT[reg & 0x1f]; if (s >= 0) { const sl = this.slots[s]; sl.sl = (v >> 4) & 0x0f; if (sl.sl === 0x0f) sl.sl = 0x1f; sl.rr = v & 0x0f; } break; }
      case 0xe0: case 0xf0: { const s = AD_SLOT[reg & 0x1f]; if (s >= 0) this.slots[s].wf = v & 0x03; break; }   // (OPL2: waveforms 0-3)
      case 0xa0: if ((reg & 0x0f) < 9) { const c = this.chans[reg & 0x0f]; c.fnumReg = (c.fnumReg & 0x300) | v; this.restoreFreq(c); } break;
      case 0xb0:
        if (reg === 0xbd) {
          this.tremoloshift = (((v >> 7) ^ 1) << 1) + 2;
          this.vibshift = ((v >> 6) & 1) ^ 1;
          this.updateRhythm(v);
        } else if ((reg & 0x0f) < 9) {
          const c = this.chans[reg & 0x0f];
          c.fnumReg = (c.fnumReg & 0xff) | ((v & 3) << 8); c.blockReg = (v >> 2) & 7; this.restoreFreq(c);
          if (v & 0x20) { c.s0.key |= EGK_NORM; c.s1.key |= EGK_NORM; } else { c.s0.key &= ~EGK_NORM; c.s1.key &= ~EGK_NORM; }
        }
        break;
      case 0xc0: if ((reg & 0x0f) < 9) { const c = this.chans[reg & 0x0f]; c.fb = (v & 0x0e) >> 1; c.con = v & 1; this.setupAlg(c); } break;
      default: break;
    }
  }
  write20(sl, v) { sl.trem = Boolean(v & 0x80); sl.vib = (v >> 6) & 1; sl.type = (v >> 5) & 1; sl.ksr = (v >> 4) & 1; sl.mult = v & 0x0f; }
  updateKsl(sl) { const k = (KSLROM[sl.ch.fnum >> 6] << 2) - ((8 - sl.ch.block) << 5); sl.egKsl = k < 0 ? 0 : k; }
  restoreFreq(c) {
    c.fnum = c.fnumReg; c.block = c.blockReg;
    c.ksv = (c.block << 1) | ((c.fnum >> (9 - this.nts)) & 1);
    this.updateKsl(c.s0); this.updateKsl(c.s1);
  }
  setupAlg(c) {
    if (c.drum) {
      if (c.num === 7 || c.num === 8) { c.s0.mod = MOD_ZERO; c.s1.mod = MOD_ZERO; return; }
      c.s0.mod = MOD_FB; c.s1.mod = c.con ? MOD_ZERO : MOD_OUT0;
      return;
    }
    c.s0.mod = MOD_FB;
    if (c.con) { c.s1.mod = MOD_ZERO; c.out[0] = c.s0; c.out[1] = c.s1; }
    else { c.s1.mod = MOD_OUT0; c.out[0] = c.s1; c.out[1] = null; }
    c.out[2] = null; c.out[3] = null;
  }
  updateRhythm(v) {
    this.rhy = v & 0x3f;
    const c6 = this.chans[6], c7 = this.chans[7], c8 = this.chans[8];
    if (this.rhy & 0x20) {
      c6.out = [c6.s1, c6.s1, null, null];
      c7.out = [c7.s0, c7.s0, c7.s1, c7.s1];
      c8.out = [c8.s0, c8.s0, c8.s1, c8.s1];
      for (const c of [c6, c7, c8]) { c.drum = true; this.setupAlg(c); }
      const key = (sl, on) => { if (on) sl.key |= EGK_DRUM; else sl.key &= ~EGK_DRUM; };
      key(c7.s0, this.rhy & 0x01);   // (hi-hat)
      key(c8.s1, this.rhy & 0x02);   // (cymbal)
      key(c8.s0, this.rhy & 0x04);   // (tom)
      key(c7.s1, this.rhy & 0x08);   // (snare)
      key(c6.s0, this.rhy & 0x10); key(c6.s1, this.rhy & 0x10);   // (bass drum)
    } else {
      for (const c of [c6, c7, c8]) {
        c.drum = false; this.setupAlg(c);
        c.s0.key &= ~EGK_DRUM; c.s1.key &= ~EGK_DRUM;
      }
    }
  }

  // -- a sample -------------------------------------------------------------------------------------------------------
  envelope(sl) {   // (OPL3_EnvelopeCalc)
    sl.egOut = sl.egRout + (sl.tl << 2) + (sl.egKsl >> KSLSHIFT[sl.ksl]) + (sl.trem ? this.tremolo : 0);
    let reset = 0, regRate = 0;
    if (sl.key && sl.egGen === RELEASE) { reset = 1; regRate = sl.ar; }
    else if (sl.egGen === ATTACK) regRate = sl.ar;
    else if (sl.egGen === DECAY) regRate = sl.dr;
    else if (sl.egGen === SUSTAIN) { if (!sl.type) regRate = sl.rr; }
    else regRate = sl.rr;
    sl.pgReset = reset;
    const ks = sl.ch.ksv >> ((sl.ksr ^ 1) << 1);
    const rate = (ks + (regRate << 2)) & 0xff;
    let rateHi = rate >> 2;
    const rateLo = rate & 3;
    if (rateHi & 0x10) rateHi = 0x0f;
    const egShift = rateHi + this.egAdd;
    let shift = 0;
    if (regRate !== 0) {
      if (rateHi < 12) {
        if (this.egState) {
          if (egShift === 12) shift = 1;
          else if (egShift === 13) shift = (rateLo >> 1) & 1;
          else if (egShift === 14) shift = rateLo & 1;
        }
      } else {
        shift = (rateHi & 3) + EG_INCSTEP[rateLo][this.egTimerLo];
        if (shift & 4) shift = 3;
        if (!shift) shift = this.egState;
      }
    }
    let egRout = sl.egRout, egInc = 0;
    if (reset && rateHi === 0x0f) egRout = 0;   // (instant attack)
    const egOff = (sl.egRout & 0x1f8) === 0x1f8;
    if (sl.egGen !== ATTACK && !reset && egOff) egRout = 0x1ff;
    switch (sl.egGen) {
      case ATTACK:
        if (!sl.egRout) sl.egGen = DECAY;
        else if (sl.key && shift > 0 && rateHi !== 0x0f) egInc = (~sl.egRout) >> (4 - shift);
        break;
      case DECAY:
        if ((sl.egRout >> 4) === sl.sl) sl.egGen = SUSTAIN;
        else if (!egOff && !reset && shift > 0) egInc = 1 << (shift - 1);
        break;
      default:
        if (!egOff && !reset && shift > 0) egInc = 1 << (shift - 1);
    }
    sl.egRout = (egRout + egInc) & 0x1ff;
    if (reset) sl.egGen = ATTACK;
    if (!sl.key) sl.egGen = RELEASE;
  }
  phase(sl) {   // (OPL3_PhaseGenerate)
    let fnum = sl.ch.fnum;
    if (sl.vib) {
      let range = (fnum >> 7) & 7;
      const vp = this.vibpos;
      if (!(vp & 3)) range = 0; else if (vp & 1) range >>= 1;
      range >>= this.vibshift;
      if (vp & 4) range = -range;
      fnum = (fnum + range) & 0xffff;
    }
    const basefreq = (fnum << sl.ch.block) >>> 1;
    const ph = (sl.pgPhase >>> 9) & 0xffff;
    if (sl.pgReset) sl.pgPhase = 0;
    sl.pgPhase = (sl.pgPhase + ((basefreq * MT[sl.mult]) >>> 1)) >>> 0;
    const noise = this.noise;
    sl.pgPhaseOut = ph;
    if (sl.num === 13) { this.rmHh2 = (ph >> 2) & 1; this.rmHh3 = (ph >> 3) & 1; this.rmHh7 = (ph >> 7) & 1; this.rmHh8 = (ph >> 8) & 1; }
    if (sl.num === 17 && (this.rhy & 0x20)) { this.rmTc3 = (ph >> 3) & 1; this.rmTc5 = (ph >> 5) & 1; }
    if (this.rhy & 0x20) {
      const x = (this.rmHh2 ^ this.rmHh7) | (this.rmHh3 ^ this.rmTc5) | (this.rmTc3 ^ this.rmTc5);
      if (sl.num === 13) sl.pgPhaseOut = (x << 9) | ((x ^ (noise & 1)) ? 0xd0 : 0x34);
      else if (sl.num === 16) sl.pgPhaseOut = (this.rmHh8 << 9) | ((this.rmHh8 ^ (noise & 1)) << 8);
      else if (sl.num === 17) sl.pgPhaseOut = (x << 9) | 0x80;
    }
    this.stepNoise();
  }
  stepNoise() { const n = this.noise; this.noise = (n >>> 1) | ((((n >>> 14) ^ n) & 1) << 22); }
  process(sl) {   // (OPL3_ProcessSlot: feedback, envelope, phase, output)
    sl.fbmod = sl.ch.fb ? (sl.prout + sl.out) >> (9 - sl.ch.fb) : 0;
    sl.prout = sl.out;
    this.envelope(sl);
    this.phase(sl);
    const m = sl.mod === MOD_FB ? sl.fbmod : sl.mod === MOD_OUT0 ? sl.ch.s0.out : 0;
    sl.out = sinOut(sl.wf, sl.pgPhaseOut + m, sl.egOut);
  }
  /** The channels' sum, the music's into mix[o], the effects' (in `mask`) into mix[o + 2] (Nuked's accm, each int16). */
  sum(o, mask) {
    let a = 0, b = 0;
    for (let c = 0; c < CHANNELS; c++) {
      const ch = this.chans[c], out = ch.out;
      if (ch.drum && c >= 7) {   // (two drums a channel: hi-hat and snare, tom and cymbal -- each its own voice)
        const p = i16((out[0] ? out[0].out : 0) + (out[1] ? out[1].out : 0)), q = i16((out[2] ? out[2].out : 0) + (out[3] ? out[3].out : 0));
        const bp = c === 7 ? 10 : 8, bq = c === 7 ? 7 : 9;
        if (!(mask & ((1 << bp) | (1 << bq)))) { a += i16(p + q); continue; }
        if (mask & (1 << bp)) b += p; else a += p;
        if (mask & (1 << bq)) b += q; else a += q;
        continue;
      }
      const v = i16((out[0] ? out[0].out : 0) + (out[1] ? out[1].out : 0) + (out[2] ? out[2].out : 0) + (out[3] ? out[3].out : 0));
      if (mask & (1 << c)) b += v; else a += v;
    }
    this.mix[o] = a; this.mix[o + 2] = b;
  }
  /** OPL3_Generate4Ch for the OPL2 half: `into` gets left, right (music), left, right (effects), clipped. */
  generate(into, mask) {
    const mix = this.mix, slots = this.slots;
    into[0] = clip(mix[0]); into[2] = clip(mix[2]);
    for (let i = 0; i < 15; i++) this.process(slots[i]);
    this.sum(1, mask);   // (right: channels 6-8's second slots a sample behind -- the quirk)
    for (let i = 15; i < 18; i++) this.process(slots[i]);
    for (let i = 18; i < 33; i++) this.stepNoise();   // (the high bank's slots: silent, only the noise steps on)
    into[1] = clip(mix[1]); into[3] = clip(mix[3]);
    this.sum(0, mask);
    for (let i = 33; i < 36; i++) this.stepNoise();
    if ((this.timer & 0x3f) === 0x3f) this.tremolopos = (this.tremolopos + 1) % 210;
    this.tremolo = (this.tremolopos < 105 ? this.tremolopos : 210 - this.tremolopos) >> this.tremoloshift;
    if ((this.timer & 0x3ff) === 0x3ff) this.vibpos = (this.vibpos + 1) & 7;
    this.timer = (this.timer + 1) & 0xffff;
    if (this.egState) {
      let shift = 0;
      while (shift < 13 && ((this.egTimer / 2 ** shift) & 1) === 0) shift++;
      this.egAdd = shift > 12 ? 0 : shift + 1;
      this.egTimerLo = this.egTimer & 3;
    }
    if (this.egTimerRem || this.egState) {
      if (this.egTimer === 0xfffffffff) { this.egTimer = 0; this.egTimerRem = 1; } else { this.egTimer++; this.egTimerRem = 0; }
    }
    this.egState ^= 1;
    while (this.wbTime[this.wbCur] <= this.wbSamplecnt && (this.wbReg[this.wbCur] & 0x200)) {
      const k = this.wbCur;
      this.wbReg[k] &= 0x1ff;
      this.writeNow(this.wbReg[k], this.wbData[k]);
      this.wbCur = (k + 1) % WRITEBUF_SIZE;
    }
    this.wbSamplecnt++;
  }
  // -- the page's own: a note started on its old wave's zero ------------------------------------------------------
  /** `writes` ([reg, value]...) held until channel `ch`'s output crosses zero rising and the write buffer is empty,
   *  then written at once -- the last (the key on) a sample later; at most `maxWait` samples. A restart's new wave
   *  starts at 0 rising, so the old wave's level does not jump (vr/opldriver.js ZERO_START). */
  hold(ch, writes, maxWait) {
    const was = this.holds.findIndex((h) => h.ch === ch);
    if (was >= 0) { const h = this.holds[was]; this.holds.splice(was, 1); for (const [r, v] of h.writes) this.write(r, v); }
    this.holds.push({ ch, writes, wait: 0, maxWait, prev: this.channelOut(ch), late: false });
  }
  channelOut(ch) { const o = this.chans[ch].out; return (o[0] ? o[0].out : 0) + (o[1] ? o[1].out : 0) + (o[2] ? o[2].out : 0) + (o[3] ? o[3].out : 0); }
  checkHolds() {
    const empty = !(this.wbReg[this.wbCur] & 0x200);
    for (let i = this.holds.length - 1; i >= 0; i--) {
      const h = this.holds[i], o = this.channelOut(h.ch);
      if (h.late) { const [r, v] = h.writes[h.writes.length - 1]; this.writeNow(r, v); this.holds.splice(i, 1); continue; }
      h.wait++;
      if (empty && ((h.prev < 0 && o >= 0) || h.wait >= h.maxWait)) {
        for (let k = 0; k < h.writes.length - 1; k++) this.writeNow(h.writes[k][0], h.writes[k][1]);
        h.late = true;
      }
      h.prev = o;
    }
  }
  /** Nothing sounds and nothing is queued: every operator rung out (its output 0, as computed), no key down. */
  quiet() {
    if ((this.wbReg[this.wbCur] & 0x200) || this.holds.length) return false;
    for (let i = 0; i < SLOTS; i++) { const s = this.slots[i]; if (s.key || s.egRout !== 0x1ff || s.out !== 0) return false; }
    const m = this.mix, o = this.old, c = this.cur;
    return !(m[0] | m[1] | m[2] | m[3] | o[0] | o[1] | o[2] | o[3] | c[0] | c[1] | c[2] | c[3]);
  }
  /** One output sample (OPL3_Generate4ChResampled): `into` left, right (music), left, right (effects). */
  sample(into, mask) {
    const rr = this.rateratio, old = this.old, cur = this.cur;
    while (this.samplecnt >= rr) {
      old[0] = cur[0]; old[1] = cur[1]; old[2] = cur[2]; old[3] = cur[3];
      this.generate(cur, mask);
      this.samplecnt -= rr;
    }
    const a = rr - this.samplecnt, b = this.samplecnt;
    into[0] = Math.trunc((old[0] * a + cur[0] * b) / rr); into[1] = Math.trunc((old[1] * a + cur[1] * b) / rr);
    into[2] = Math.trunc((old[2] * a + cur[2] * b) / rr); into[3] = Math.trunc((old[3] * a + cur[3] * b) / rr);
    this.samplecnt += 1 << RSM_FRAC;
  }
  /** Advance `n` samples, adding into `out` from `offset` -- the channels in `mask` (a bit each; 6..10 the rhythm
   *  voices: bass drum, snare, tom, cymbal, hi-hat) into `out2` instead; left and right averaged, in the page's units. */
  render(out, offset, n, out2 = null, mask = 0) {
    if (!this.exact && this.quiet()) return;
    const s = this.buf ?? (this.buf = new Int32Array(4)), g = GAIN / 2;
    for (let i = 0; i < n; i++) {
      this.sample(s, mask);
      if (this.holds.length) this.checkHolds();
      out[offset + i] += (s[0] + s[1]) * g;
      if (out2) out2[offset + i] += (s[2] + s[3]) * g;
      else out[offset + i] += (s[2] + s[3]) * g;
    }
  }
  /** `n` samples as the C code's OPL3_GenerateResampled gives them, int16 left and right (every channel: the check). */
  renderRaw(n) {
    const out = new Int16Array(2 * n), s = new Int32Array(4);
    for (let i = 0; i < n; i++) { this.sample(s, 0); if (this.holds.length) this.checkHolds(); out[2 * i] = s[0]; out[2 * i + 1] = s[1]; }
    return out;
  }
}
