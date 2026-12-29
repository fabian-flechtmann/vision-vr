// The minigames' assets: BERUFE.EXE's files, decoded -- assets/berufe/ (games.json, palettes.json, pics/, cels/ and
// banks.json, bin/, font, the monitor, text/, data/) from raw/BERUFE/data/berufe/, BERUFE.EXE and the game's DATA.
// Ported from tools/extractberufe.py (see unpack/vision/berufe.js for the formats).

import { path } from './files.js';
import * as berufe from './vision/berufe.js';

const RAW_ONLY = ['hacker'];   // loaded whole (02DD:C587), not as keyed text

// A game's effect is 02DD:D415(channel, n): FXDRIVER's note off, volume 127, bend 32, timbre and note on from entry
// n of DS:1E8A (timbre, note), with the instruments of the song the game loaded.
// (file, song, timbre, note, seconds until the cut or null, seconds after); the page plays entry n live
// (tools/exportchip.py `berufeFx`).
export const SOUNDS = [
  ['fx20-rfjobmus', 'rfjobmus', 24, 0x30, null, 1.5],     // the click of most games
  ['fx5cut-rfjobmus', 'rfjobmus', 20, 0x2b, 0.001, 0.3],  // a wall (the Roboter 02DD:2714; the Platinen 3025 / 30EF)
  ['fx22-rfjobmus', 'rfjobmus', 26, 0x30, null, 1.5],     // a trace let go unfinished (the Platinen, 02DD:2F9B)
  ['fx7cut48-rfunterw', 'rfunterw', 20, 0x40, 48 / 70, 0.5],   // the Algenautomat's press (02DD:02F0, cut 0365)
  ['fx34-rfunterw', 'rfunterw', 38, 0x43, null, 1.5],     // the brick reaching the QC check (02DD:041E)
];

// tools/berufe-sounds/: the browser cannot list a directory, so its files are named here (add a port's file here too).
export const SOUND_FILES = ['lolli1.json'];

/** SOUNDS, and every game's own list: tools/berufe-sounds/<game>.json, read with `repo(path) -> Promise<text>`. */
export async function soundList(repo) {
  const out = [...SOUNDS];
  for (const f of [...SOUND_FILES].sort()) {
    if (!f.endsWith('.json')) continue;
    let text;
    try { text = await repo(`tools/berufe-sounds/${f}`); } catch { continue; }
    out.push(...JSON.parse(text));
  }
  return out;
}

/** A picture of `pixels` (colour indices) in `pal`, index 0 clear if `transparent`. */
export function rgba(pixels, w, h, pal, transparent = true) {
  const data = new Uint8Array(w * h * 4);
  const lut = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) { const c = pal[i]; lut[i * 4] = c[0]; lut[i * 4 + 1] = c[1]; lut[i * 4 + 2] = c[2]; lut[i * 4 + 3] = 255; }
  if (transparent) lut.fill(0, 0, 4);
  for (let i = 0, n = w * h; i < n; i++) { const o = pixels[i] * 4, d = i * 4; data[d] = lut[o]; data[d + 1] = lut[o + 1]; data[d + 2] = lut[o + 2]; data[d + 3] = lut[o + 3]; }
  return { width: w, height: h, channels: 4, data };
}

export function fullPalette(lower, ramp) {
  const pal = new Array(256).fill([0, 0, 0]);
  lower.slice(0, 128).forEach((c, i) => { pal[i] = c; });
  ramp.forEach((c, i) => { pal[248 + i] = c; });
  return pal;
}

const enc = new TextEncoder();

export async function extractBerufe(game, out, ctx) {
  const log = ctx.log || (() => {}), progress = ctx.progress || (() => {});
  const src = path.join('raw', 'BERUFE', 'data', 'berufe');
  const exePath = ['BERUFE.EXE', 'berufe.exe'].find((n) => game.isFile(n));
  if (!out.isDir(src) || !exePath) {
    log('   berufe: no BERUFE files or BERUFE.EXE, skipped');
    return 0;
  }
  const o = 'berufe';
  const exe = new berufe.Exe(game.read(exePath));
  const ramp = exe.ramp();
  out.write(path.join(o, 'bin', 'ds.bin'), exe.image.slice(berufe.DS * 16));
  out.write(path.join(o, 'bin', 'pointer.gra'), exe.image.slice(berufe.POINTER * 16, berufe.DS * 16));
  const read = (name) => out.read(path.join(src, name));
  const files = out.listdir(src);

  // Palettes.
  const pals = {};
  for (const f of files) if (f.endsWith('.pal') && f !== 'himoni.pal') pals[f.slice(0, -4)] = berufe.palette6(read(f), 128);
  out.writeJSON(path.join(o, 'palettes.json'), { pal: pals, ramp, note: 'pal: entries 0..127; ramp: 248..255' });

  // Which game, and so which palette, each file belongs to.
  const owner = new Map();
  for (const [key, pal, names] of berufe.GAMES.values()) for (const n of names) if (!owner.has(n)) owner.set(n, [key, pal]);
  const numbers = exe.games();
  const games = {};
  for (const [n, fn] of [...numbers].sort((a, b) => a[0] - b[0])) {
    if (!berufe.GAMES.has(fn)) continue;
    const [key, pal, names, title] = berufe.GAMES.get(fn);
    games[n] = { game: key, title, function: `02DD:${fn.toString(16).toUpperCase().padStart(4, '0')}`, palette: pal,
      files: names, reads: berufe.READS[key] || [] };
  }
  out.writeJSON(path.join(o, 'games.json'), {
    games, none: [...Array(37).keys()].filter((n) => !(n in games)),
    note: 'exec berufe N runs games[N]; the others return at once and write nothing',
  }, 1);
  progress(0.05);

  const stats = { pics: 0, banks: 0, cels: 0, texts: 0 };

  // Pictures.
  for (const f of files) {
    if (!f.endsWith('.pic')) continue;
    const stem = f.slice(0, -4);
    const pal = pals[stem] || pals[(owner.get(f) || [null, null])[1] || ''] || pals.putalg;
    const raw = berufe.unpack(read(f));
    out.write(path.join(o, 'bin', f), raw.slice(0, 64000));
    out.write(path.join(o, 'pics', `${stem}.png`), rgba(raw.subarray(0, 64000), 320, 200, fullPalette(pal, ramp), false));
    stats.pics += 1;
  }
  progress(0.2);

  // Cel banks.
  const banks = {};
  const gras = files.filter((f) => f.endsWith('.gra') && f !== 'font.gra');
  for (const [gi, f] of gras.entries()) {
    const raw = berufe.unpack(read(f));
    const cels = berufe.celBank(raw);
    if (cels === null) continue;
    const stem = f.slice(0, -4);
    out.write(path.join(o, 'bin', f), raw);
    const palname = (owner.get(f) || [null, 'putalg'])[1] || 'putalg';
    const pal = fullPalette(pals[palname], ramp);
    const entry = { palette: palname, cels: [] };
    cels.forEach(([w, h, px], k) => {
      const name = `cels/${stem}/${String(k).padStart(2, '0')}.png`;
      if (w && h && px.length >= w * h) out.write(path.join(o, name), rgba(px, w, h, pal));
      entry.cels.push({ w, h, png: name });
      stats.cels += 1;
    });
    banks[stem] = entry;
    stats.banks += 1;
    progress(0.2 + 0.6 * (gi + 1) / gras.length);
  }
  out.writeJSON(path.join(o, 'banks.json'), banks, 1);

  // The font.
  const sheet = berufe.unpack(read('font.gra'));
  out.write(path.join(o, 'bin', 'font.gra'), sheet);
  const rows = Math.floor(sheet.length / 320);
  out.write(path.join(o, 'font.png'), rgba(sheet, 320, rows, fullPalette([], ramp)));
  const [widths, offsets] = exe.fontTables();
  const glyphs = {};
  for (let code = 0x20; code < 0x9c; code++) {
    const off = offsets[code - 0x20] + 320;
    const ch = code === 0x9b ? 'ß' : berufe.CP437[code];
    glyphs[ch] = { x: off % 320, y: Math.floor(off / 320), w: 16, h: 10, advance: Math.max(0, widths[code] - 1) };
  }
  out.writeJSON(path.join(o, 'font.json'), { png: 'font.png', glyphs }, 1);

  // The monitor (himoni1..4.pla, himoni.pal).
  if ([1, 2, 3, 4].every((i) => files.includes(`himoni${i}.pla`))) {
    const [w, h, px] = berufe.planes([1, 2, 3, 4].map((i) => berufe.unpack(read(`himoni${i}.pla`))));
    out.write(path.join(o, 'bin', 'himoni.bin'), px);
    out.write(path.join(o, 'bin', 'himoni.pal'), read('himoni.pal'));
    const pal16 = [...berufe.palette6(read('himoni.pal'), 16), ...new Array(240).fill([0, 0, 0])];
    out.write(path.join(o, 'himoni.png'), rgba(px, w, h, pal16, false));
  }
  progress(0.9);

  // Texts.
  for (const f of files) {
    if (!f.endsWith('.dat') && !f.endsWith('.inf')) continue;
    const data = read(f);
    let lines;
    if (RAW_ONLY.some((p) => f.startsWith(p))) lines = berufe.cp437(data).replace(/\r/g, '').split('\n');
    else lines = berufe.readText(data, f);
    out.write(path.join(o, 'text', `${f}.txt`), enc.encode(lines.join('\n')));
    stats.texts += 1;
  }

  // The game's own DATA files the minigames read directly.
  for (const name of ['teppich.dat', 'schatten.dat']) {
    for (const [fs, base] of [[out, path.join('raw', 'DATA')], [game, 'DATA']]) {
      const p = [name, name.toUpperCase()].map((n) => path.join(base, n)).find((q) => fs.isFile(q));
      if (p) { out.write(path.join(o, 'data', name), fs.read(p)); break; }
    }
  }

  log(`   berufe: ${Object.keys(games).length} games, ${stats.pics} pictures, ${stats.banks} banks `
    + `(${stats.cels} cels), ${stats.texts} texts, font, monitor`);
  return 0;
}
