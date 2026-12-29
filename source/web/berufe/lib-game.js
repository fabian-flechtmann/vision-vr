// What every BERUFE.EXE port does before and after its game, once: the
// data segment, the files, C634's picture and palette, the effects and the
// song with main's M/E toggles, BREAK 0, the mouse, and the end (main's
// D318 and D46E, the pointer back). A port is then mostly its game:
//
//   const g = await startGame(args, {
//     song: 'rfjobmus',                 // D24D "SONGS\RFJOBMUS.CMF" (D2F7 is the port's music.play(g.tune))
//     pit: 200,                         // if the game then sets PIT 0 to C8C8h: g.tune is the render at divisor 200
//     picture: 'putrobot',              // C634: PUTROBOT.PAL (+ C7D8's ramp), PUTROBOT.PIC
//     banks: { robot: 'robot.gra' },    // C6DD: parsed cel banks, g.banks.robot
//     files: { maze: 'bin/p0.gra' },    // anything else, as bytes: g.files.maze
//     pointer: true,                    // the EXE's own arrow bank (1171:0000) -> vga.pointerCels
//   });
//   const { vga, music, sounds, result, toggles } = g;
//   const { ds, u8, u16, w16 } = g.seg;
//   const input = g.input(win, start);  // C7E7 + 0000:0DCA (Input's arguments)
//   return g.run(game);                 // runGame, then done(result) and the end
//
// `args` are the port's start() arguments (canvas, assets, done, debug,
// music). Addresses are in segment 02DD unless they say otherwise.

import { Vga, Input, Sounds, parseBank, sixBit, runGame, runFrames, pageMusic } from './vga.js';

/**
 * The mouse while a game draws (the Roboter's wire, the Platinen's traces):
 * the original slows it (int 33h 0Fh) and moves it by mickeys; the page
 * lets the pointer follow the cursor instead -- a deliberate change (README,
 * *Changed from the original*). `?mouse=original` gives back the original
 * (the slowed, relative, locked pointer), for its tests.
 */
export const originalMouse = () => new URLSearchParams(globalThis.location?.search || '').get('mouse') === 'original';

/** A file's bytes; a missing one rejects (the EXE's CD8D: the error and
 * exit). */
export const bytes = (url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
  .then((b) => new Uint8Array(b));

/**
 * DS 1198 as the games have it: `ds.bin` (the initialised 2330h bytes) in a
 * 64K segment, the BSS past it 0 -- the games keep their variables there,
 * by address. Offsets wrap in the segment. `inc32` / `u32`: a long
 * counter (the frames most games count, low word first).
 */
export function dataSegment(ds0) {
  const ds = new Uint8Array(0x10000);
  ds.set(ds0);
  const u8 = (a) => ds[a & 0xffff];
  const s8 = (a) => (ds[a & 0xffff] << 24) >> 24;
  const u16 = (a) => ds[a & 0xffff] | (ds[(a + 1) & 0xffff] << 8);
  const s16 = (a) => (u16(a) << 16) >> 16;
  const w8 = (a, v) => { ds[a & 0xffff] = v & 0xff; };
  const w16 = (a, v) => { ds[a & 0xffff] = v & 0xff; ds[(a + 1) & 0xffff] = (v >> 8) & 0xff; };
  const u32 = (a) => u16(a) + u16(a + 2) * 0x10000;
  const inc32 = (a, n = 1) => {
    const v = (u32(a) + n) >>> 0;
    w16(a, v & 0xffff);
    w16(a + 2, v >>> 16);
  };
  return { ds, u8, s8, u16, s16, w8, w16, u32, inc32 };
}

/** The data segment of a port that needs nothing else (the monitor games). */

/** CBB7(name), as most ports read it: the form's value, else the game
 * state's (`getvar`), as a number, 0 when there is none. */
export const cbb7 = (params, getvar = null) => (name) => Number(name in params ? params[name] : getvar ? getvar(name) : 0) || 0;

/**
 * The start-up. `spec`: `song` (the CMF the game loads; null: no music --
 * nothing is stopped at the end either), `picture` (C634's name; its palette
 * at DAC 0..127, the ramp at 248..255 unless `ramp` is false -- a game that
 * sets it later itself, `g.c7d8()`), `banks`, `files`, `pointer`, `vga`
 * (false: no mode 13h screen, the monitor games), `sounds` (false: no
 * effects at all), `pit` (200: the game sets PIT 0 to C8C8h after loading
 * its song, which then plays at divisor 200 -- `g.tune` is that render,
 * `<song>-berufe`; else the song's own, at the rate ROCK.EXE left).
 */
export async function startGame(args, spec = {}) {
  const { canvas, assets, debug = {}, music: player = null, cleared = false } = args;
  const {
    song = null, picture = null, ramp = true, banks = {}, files = {}, pointer = false,
    vga: wantVga = true, sounds: wantSounds = true,
  } = spec;
  const bankNames = Object.keys(banks);
  const fileNames = Object.keys(files);
  const [ds0, pals, pic, arrow, bankBytes, fileBytes] = await Promise.all([
    bytes(`${assets}bin/ds.bin`),
    picture ? fetch(`${assets}palettes.json`).then((r) => r.json()) : null,
    picture ? bytes(`${assets}bin/${picture}.pic`) : null,
    pointer ? bytes(`${assets}bin/pointer.gra`) : null,
    Promise.all(bankNames.map((k) => bytes(`${assets}bin/${banks[k]}`))),
    Promise.all(fileNames.map((k) => bytes(`${assets}${files[k]}`))),
  ]);
  const g = new Game(args, spec);
  g.debug = debug;
  g.seg = dataSegment(ds0);
  g.banks = Object.fromEntries(bankNames.map((k, i) => [k, parseBank(bankBytes[i])]));
  g.files = Object.fromEntries(fileNames.map((k, i) => [k, fileBytes[i]]));
  g.ramp = pals ? sixBit(pals.ramp, 8) : null;
  if (wantVga) {
    const vga = new Vga(canvas, { cleared });
    g.vga = vga;
    if (arrow) vga.pointerCels = parseBank(arrow);      // 1171:0000
    if (picture) {
      // C634 "<picture>": C67C the .pal to DAC 0..127, the .pic into the
      // picture buffer; C7D8 (C7E1) the ramp.
      g.palette = sixBit(pals.pal[picture], 128);
      vga.setPalette(g.palette, ramp ? g.ramp : new Uint8Array(24));
      vga.move(vga.pic, 0, pic, 0, 64000);
    }
  }
  g.music = player || pageMusic;
  if (wantSounds) {
    g.sounds = new Sounds(assets, song);
    debug.sounds = g.sounds;
  }
  return g;
}

class Game {
  constructor(args, spec) {
    this.args = args;
    this.canvas = args.canvas;
    this.song = spec.song ?? null;
    // The render the page plays: the minigames' RFINDUST and RFUNTERW run at
    // divisor 200 (docs/format.md, *Timing*).
    this.tune = this.song && spec.pit === 200 ? `${this.song}-berufe` : this.song;
    this.inputs = [];
    this.hooks = [];
    this.finished = false;
    // main sets BREAK 0 first (02DD:0054); M and E (D48F, D4D5) write
    // MUSIK and FX.
    this.result = { BREAK: 0 };
    this.toggles = {
      music: () => {                          // D48F
        if (this.music.paused) this.music.play(this.tune); else this.music.stop();
        this.result.MUSIK = this.music.paused ? 0 : 1;
      },
      fx: () => {                             // D4D5: channels 5 and 9 silenced
        const s = this.sounds;
        if (s) {
          s.on = !s.on;
          if (!s.on) s.stopAll();
        }
        this.fxOn = !this.fxOn;
        this.result.FX = this.fxOn ? 1 : 0;
      },
    };
    this.fxOn = true;                         // [298C]
  }

  /** C7E7 (the window) and 0000:0DCA (the start): `new Input(...)` on the
   * game's canvas, disposed of at the end. */
  input(win, start, shift, relative) {
    return this.adopt(new Input(this.canvas, win, start, shift, relative));
  }

  /** An input of the port's own making (the monitor's), disposed of at the end. */
  adopt(input) {
    this.inputs.push(input);
    return input;
  }

  /** C7D8: the ramp to DAC 248..255 (1772(F8h, DS:1EFE, 8)). */
  c7d8() {
    this.vga.dacWrite(0xf8, this.ramp, 8);
  }

  /** Something more to undo at the end, before the sounds are disposed of. */
  onFinish(fn) {
    this.hooks.push(fn);
  }

  /** exit() before ROCKVAR.DAT is written (a file missing, a divide
   * error): what start-up made is let go, nothing else -- no music had
   * started. */
  quit() {
    this.finished = true;
    for (const input of this.inputs) input.dispose();
    this.sounds?.dispose();
  }

  /** The end, once: the mouse given back, main's D318 (the music off),
   * D46E(5) and D46E(9) (the effects), the cursor back. */
  finish() {
    if (this.finished) return;
    this.finished = true;
    for (const input of this.inputs) input.dispose();
    for (const fn of this.hooks) fn();
    if (this.song) this.music.stop();
    this.sounds?.dispose();
    this.canvas.style.cursor = '';
  }

  /** runGame on the generator `gen` (on `screen`, the Vga by default); its
   * return value goes to done(). The cursor is hidden meanwhile (`cursor`
   * '' leaves it). Returns the port's stop function. */
  run(gen, { screen = this.vga, cursor = 'none' } = {}) {
    this.canvas.style.cursor = cursor;
    const stop = runGame(screen, gen, (res) => { this.finish(); const out = { ...(res || {}) };
      if (res?.perfect) Object.defineProperty(out, 'perfect', { value: true });   // (a port's `perfect`, not a variable: carried -- vr/main.js endJob)
      this.args.done(out); });
    this.args.debug?.onStart?.();             // (tests: `bplay`'s steps from here, its frame 0 -- web/berufe.js playBerufe)
    return () => { stop(); this.finish(); };
  }

  /** runFrames on `step` (true to end); `final()` what goes to done(). */
  runFrames(step, final, { cursor = 'none' } = {}) {
    this.canvas.style.cursor = cursor;
    const stop = runFrames(this.vga, step, (failed) => { this.finish(); this.args.done(failed ? { BREAK: 1 } : final()); });   // (failed: the port threw -- given up)
    return () => { stop(); this.finish(); };
  }
}
