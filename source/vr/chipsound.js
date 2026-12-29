// The game's sound in the page, for VR and the workbench alike: FXDRIVER (vr/opldriver.js) on the game's chip
// (vr/oplchip.js) in an AudioWorklet (vr/oplworklet.js), from the data the driver reads (tools/exportchip.py,
// assets/game/sfx/chip.json): the songs, the `fx` effects, the rooms' keys, the minigames' effects. No rendered
// files (the user's). One chip, as the game has one; two outputs -- the music's voices, and those an effect or a
// key played last -- each at its own volume, at the files' level (fm.py CHIP_SCALE) times it; the context at the
// files' 44100 Hz. Browsers let it sound only after a click or a key: `resume` then.
//
//   chipSound.play('rfindust')                 `song load` + `play`, looping ({ once, fadeIn, divisor })
//   chipSound.stop() / songOut() / hush()     `song stop`; `song out` (resolves when silent); silence at once
//   chipSound.fx(10, 5) / so([[v, i, vol, b, n]]) / off([v])   `fx n ch`, `so fx ...`, `fx 99`
//   chipSound.volumes(music, fx)               0..1 each
//   chipSound.onEnd = () => {}                 a song over by itself (played `once`) or faded out

import { SONG_OUT_S } from '../shared/songout.js';   // (`song out`'s length, any song: the driver's too)

const CHIP_SCALE = 4084 / 32768;

const ctx = typeof window !== 'undefined' ? new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 }) : null;
export const chipData = fetch(new URL('../assets/game/sfx/chip.json', import.meta.url)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const ready = (ctx?.audioWorklet ? ctx.audioWorklet.addModule(new URL(typeof __BUNDLED__ !== 'undefined' ? './dist/oplworklet.js' : './oplworklet.js', import.meta.url)) : Promise.reject(new Error('no AudioWorklet'))).then(async () => {
  const data = await chipData;
  if (!data) return null;
  const node = new AudioWorkletNode(ctx, 'opl', { numberOfInputs: 0, numberOfOutputs: 2, outputChannelCount: [1, 1] });
  const music = ctx.createGain(), fx = ctx.createGain();
  music.gain.value = CHIP_SCALE * vol.music; fx.gain.value = CHIP_SCALE * vol.fx;
  node.connect(music, 0); node.connect(fx, 1); music.connect(ctx.destination); fx.connect(ctx.destination);
  node.port.postMessage({ songs: data.songs, fxTable: data.fx });
  node.port.onmessage = (e) => {
    if (!e.data?.stopped) return;
    for (const ok of waiters.splice(0)) ok();
    chipSound.playing = null;
    chipSound.onEnd?.();
  };
  return { node, music, fx, data };
}).catch(() => null);
const vol = { music: 0, fx: 0 };
const songDivisor = {};               // (each song's default divisor, from the data)
chipData.then((d) => { for (const [n, sg] of Object.entries(d?.songs ?? {})) songDivisor[n] = sg.divisor; });
const waiters = [];

export const chipSound = {
  /** The song in the driver (its timbres the effects' and the keys'), its divisor. */
  loaded: null,
  divisor: null,
  playing: null,                         // (the song started and not stopped: the page's dumps)
  onEnd: null,
  ready,
  post(msg) { ready.then((c) => c?.node.port.postMessage(msg)); },
  /** The page may sound now (a click, a key): the context running. */
  resume() { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); },
  get running() { return ctx?.state === 'running'; },
  /** What it is doing, for the pages' dumps: the song, the music's volume (0..100), whether it can sound. */
  state() { return { tune: this.playing, volume: Math.round(vol.music * 100), running: this.running }; },
  volumes(music, fx = music) {
    vol.music = music; vol.fx = fx;
    ready.then((c) => { if (!c) return; c.music.gain.value = CHIP_SCALE * vol.music; c.fx.gain.value = CHIP_SCALE * vol.fx; });
  },
  /** `song load name` (its divisor the scripts' default, or `divisor`): the music stopped, its timbres in. */
  load(name, { divisor = null } = {}) {
    this.loaded = name; this.divisor = divisor;
    this.post({ load: name, divisor });
  },
  /** `song load` + `play` (`once`: not looping, onEnd at its end); `fadeIn`: `song in`, up from silence. */
  play(name, { once = false, fadeIn = false, divisor = null } = {}) {
    this.loaded = name; this.divisor = divisor; this.playing = name;
    this.post({ load: name, divisor, [fadeIn ? 'songIn' : 'play']: true, loop: !once });
  },
  stop() { this.playing = null; this.post({ stop: true }); },
  /** `song out`: the driver's fade; resolves when the song is over -- or, the chip not running yet, after the fade's
   *  length. */
  songOut() {
    this.playing = null;
    return new Promise((ok) => {
      waiters.push(ok);
      this.post({ songOut: true });
      // (the driver's fade: SONG_OUT_S, any song -- vr/opldriver.js songOut; over by the clock: off the list, not kept
      // there for good when the chip never says so)
      setTimeout(() => { const k = waiters.indexOf(ok); if (k >= 0) waiters.splice(k, 1); ok(); }, SONG_OUT_S * 1000 + 500);
    });
  },
  /** Silence at once: the song stopped, every voice's level 0 (nothing rings out). */
  hush() { this.playing = null; this.post({ hush: true }); },
  /** `fx n ch` (99: the voice off) on the loaded song's timbres. */
  fx(n, ch) { this.post({ fx: Number(n), ch: Number(ch) }); },
  /** `so fx voice inst vol bend note` calls, CALL_MS apart. */
  so(calls) { this.post({ so: calls }); },
  /** Note off and level 0 on these voices (`fx 99`, BERUFE's D46E). */
  off(voices) { this.post({ off: voices }); },
  /** The timer's speed (a game reprogramming PIT 0): 1 the song's own. */
  speed(r) { this.post({ speed: r }); },
  /** Held: the chip and the song's time stand still (a game's menu open), on again from there. */
  hold(on) { this.post({ hold: Boolean(on) }); },
};
