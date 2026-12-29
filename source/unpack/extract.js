// The game's archives and pictures: raw/ (every archived resource, and the loose files the later stages read) and
// png/ (bitmaps, cels, animation frames). Ported from tools/extract.py (unpack, pick_palette, scene_palette,
// convert_images); its convert_text is extracttext.js, the minigames extractberufe.js, the arcade extractarcade.js.

import { path } from './files.js';
import * as anim from './vision/anim.js';
import * as archive from './vision/archive.js';
import * as bitmap from './vision/bitmap.js';
import * as cels from './vision/cels.js';

const BITMAP_EXTS = ['pic', 'pi', 'frz', 'blk', 'hot'];

/** A game file's path as on the disc, matched without case (the Python's names are upper case; a copy's may not
 *  be); null when there is none. */
function find(game, rel) {
  let at = '';
  for (const part of rel.split('/')) {
    if (!game.isDir(at)) return null;
    const hit = game.listdir(at).find((n) => n.toUpperCase() === part.toUpperCase());
    if (hit === undefined) return null;
    at = at ? `${at}/${hit}` : hit;
  }
  return at;
}

/** Give the page a breath now and then (the browser's frames, the progress bar). */
let lastYield = 0;
const breathe = async () => {
  if (performance.now() - lastYield < 30) return;
  await new Promise((r) => setTimeout(r, 0));
  lastYield = performance.now();
};

export async function unpack(game, out, raw, log) {
  log('== archives');
  let total = 0;
  for (const stem of ['BERUFE', 'ROCKDATA']) {
    const ind = find(game, `${stem}.IND`), pc = find(game, `${stem}.PC`);
    if (!(ind && pc && game.isFile(ind) && game.isFile(pc))) { log(`   ${stem}: not found, skipped`); continue; }
    const arc = new archive.Archive(game.read(ind), game.read(pc), stem);
    const [n, size, dups] = arc.extract(out, path.join(raw, stem));
    total += n;
    const note = dups ? `, ${dups} shadowed duplicates kept as .altN` : '';
    log(`   ${stem}: ${n} resources, ${size.toLocaleString('en-US')} bytes${note}`);
  }
  // The seven modules in the game's loose SONGS/ are in neither archive: copied in (lower case, as the archive's).
  const songs = find(game, 'SONGS');
  if (songs && game.isDir(songs)) {
    let n = 0;
    for (const f of game.listdir(songs)) {
      const src = path.join(songs, f);
      if (!game.isFile(src)) continue;
      out.write(path.join(raw, 'SONGS', f.toLowerCase()), game.read(src));
      n++;
      total++;
    }
    log(`   SONGS: ${n} loose files copied`);
  }
  // INTRO.EXE's film, `INTRO.PC` (no index): its last frames are the title, which the VR page's intro shows.
  const intro = find(game, 'INTRO.PC');
  if (intro && game.isFile(intro)) {
    out.write(path.join(raw, 'intro.pc'), game.read(intro));
    total++;
    log('   INTRO.PC copied');
  }
  // The loose DATA/ (in neither archive): LEVELS.DAT -- the corridor layout, one record set per floor -- plus
  // SCHATTEN.DAT and TEPPICH.DAT. Nothing downstream can build the tower without it.
  const loose = find(game, 'DATA');
  if (loose && game.isDir(loose)) {
    let n = 0;
    for (const f of game.listdir(loose)) {
      const src = path.join(loose, f);
      if (!game.isFile(src)) continue;
      out.write(path.join(raw, 'DATA', f.toLowerCase()), game.read(src));
      n++;
      total++;
    }
    log(`   DATA: ${n} loose files copied`);
  }
  // ROCKVAR.NEW, the story-variable template (every variable with its width), and SAVE/, the player's slots:
  // a savegame cannot be read without the template, so both come along.
  let n = 0;
  for (const name of ['ROCKVAR.NEW', 'ROCKVAR.DAT']) {
    const src = find(game, name);
    if (src && game.isFile(src)) {
      out.write(path.join(raw, name.toLowerCase()), game.read(src));
      n++;
      total++;
    }
  }
  const saves = find(game, 'SAVE');
  if (saves && game.isDir(saves)) {
    for (const f of game.listdir(saves)) {
      const src = path.join(saves, f);
      if (game.isFile(src) && game.size(src) < 1 << 20) {
        out.write(path.join(raw, 'SAVE', f.toLowerCase()), game.read(src));
        n++;
        total++;
      }
    }
  }
  if (n) log(`   variables: ${n} template and save files copied`);
  return total;
}

const PALETTE_DONORS = ['.frz', '.pic', '.pi'];
// Resources whose colours come from a scene palette not named after them (only where obviously wrong otherwise).
const PALETTE_HINTS = { newspics: 'zeitung' };
const palCache = new Map(), dirCache = new Map();   // (raw/'s directories listed once: they do not change here)
const listdir = (files, d) => { let l = dirCache.get(d); if (!l) { l = files.listdir(d); dirCache.set(d, l); } return l; };

/** The palette a palette-less resource (a `.gra`, an `.ani`) is drawn with: in the game whichever the scene loaded.
 *  Its own `.pal`, else the directory's first `.pal`, else a palette in a `.frz`/`.pic`/`.pi` beside it (a
 *  character's `face.frz` is right for its eyes and mouth), else the default scene palette. */
export function pickPalette(files, p, defaultPal) {
  const d = path.dirname(p), stem = path.splitext(path.basename(p))[0].split('.')[0], key = `${d}\0${stem}`;
  if (palCache.has(key)) return palCache.get(key) || defaultPal;
  let found = null;
  const hint = PALETTE_HINTS[stem];
  for (const cand of [`${stem}.pal`, `put${stem}.pal`, ...(hint ? [`${hint}.pal`] : [])]) {
    const q = path.join(d, cand);
    if (files.exists(q)) { found = bitmap.loadPalette(files.read(q)); break; }
  }
  if (found === null) {
    for (const fn of listdir(files, d)) if (fn.endsWith('.pal')) { found = bitmap.loadPalette(files.read(path.join(d, fn))); break; }
  }
  if (found === null) {
    const names = listdir(files, d);
    for (const ext of PALETTE_DONORS) {
      for (const fn of names) {
        if (fn.endsWith(ext)) {
          const [pal] = bitmap.readPalette(files.read(path.join(d, fn)));
          if (pal) { found = pal; break; }
        }
      }
      if (found) break;
    }
  }
  palCache.set(key, found);
  return found || defaultPal;
}

/** A real room palette, used where a resource has no local one. */
export function scenePalette(files, raw) {
  for (const cand of ['ROCKDATA/grafix/corri01.pal', 'BERUFE/data/berufe/putalg.pal']) {
    const p = path.join(raw, cand);
    if (files.exists(p)) return bitmap.loadPalette(files.read(p));
  }
  return bitmap.GREY;
}

const save = (files, img, outdir, name) => files.write(path.join(outdir, `${name}.png`), img);
const pad2 = (i) => String(i).padStart(2, '0');
const ALNUM = /^[\p{L}\p{N}._-]$/u;   // (Python's str.isalnum, and '._-')

export async function convertImages(files, raw, png, log, progress = () => {}) {
  log('== bitmaps, cels and animations');
  palCache.clear();
  dirCache.clear();
  const defaultPal = scenePalette(files, raw);
  const stats = { bitmap: 0, cel: 0, anim: 0, frames: 0 };
  const failed = [];
  const all = files.paths(raw).length;
  let done = 0;
  for (const [dirpath, , names] of files.walk(raw)) {
    const rel = path.relpath(dirpath, raw) === '.' ? '' : path.relpath(dirpath, raw);
    // BERUFE's files are another program's formats: extractberufe.js.
    if (rel.split('/')[0] === 'BERUFE') { done += names.length; continue; }
    const outdir = path.join(png, rel);
    for (const fn of names) {
      progress(++done / all);
      await breathe();
      const p = path.join(dirpath, fn);
      const dot = fn.lastIndexOf('.'), base = dot < 0 ? '' : fn.slice(0, dot), ext = fn.slice(dot + 1).toLowerCase();

      if (BITMAP_EXTS.includes(ext)) {
        const data = files.read(p), got = [...bitmap.frames(data)];
        if (!got.length) { failed.push(path.join(rel, fn)); continue; }
        let palFallback = null;
        got.forEach(([kind, w, h, payload, , pal], i) => {
          if (pal === null) {
            if (palFallback === null) palFallback = pickPalette(files, p, defaultPal);
            pal = palFallback;
          }
          let name = `${base}_${ext}${i === 0 ? '' : `_${pad2(i)}`}`;
          if (kind === 'sparse') name += `@${payload[1]},${payload[2]}`;   // where the crop sits on screen
          save(files, bitmap.toImage(kind, w, h, payload, pal), outdir, name);
          stats.frames++;
        });
        stats.bitmap++;
      } else if (ext === 'gra') {
        const data = files.read(p);
        if (!cels.isCelBank(data)) { failed.push(`${path.join(rel, fn)} (1992 compressed cel bank)`); continue; }
        const pal = pickPalette(files, p, defaultPal), got = [...cels.cels(data)];
        if (!got.length) { failed.push(path.join(rel, fn)); continue; }
        got.forEach(([name, kind, w, h, payload], idx) => {
          const safe = [...name].map((c) => (ALNUM.test(c) ? c : '_')).join('') || `cel${pad2(idx)}`;
          const at = kind === 'sparse' ? `@${payload[1]},${payload[2]}` : '';
          save(files, bitmap.toImage(kind, w, h, payload, pal), outdir, `${base}_gra.${safe}${at}`);
          stats.frames++;
        });
        stats.cel++;
      } else if (ext === 'ani') {
        const data = files.read(p), pal = pickPalette(files, p, defaultPal);
        let got;
        try { got = [...anim.composite(data)]; } catch (e) { failed.push(`${path.join(rel, fn)} (${e.message})`); continue; }
        got.forEach(([w, h, px], i) => {
          save(files, anim.toImage(w, h, px, pal), outdir, `${base}_ani_${pad2(i)}`);
          stats.frames++;
        });
        files.writeJSON(path.join(outdir, `${base}_ani.json`), { ...anim.header(data), frames: got.length }, 1);
        stats.anim++;
      }
    }
  }
  log(`   ${stats.bitmap} bitmaps, ${stats.cel} cel banks, ${stats.anim} animations -> ${stats.frames} PNG frames`);
  log(`   ${failed.length} not decoded`);
  for (const f of failed.slice(0, 8)) log(`      ${f}`);
  if (failed.length > 8) log(`      ... and ${failed.length - 8} more`);
}

/** The stage: raw/ from the game's folder, then png/ from raw/. */
export async function extract(game, out, ctx) {
  const { log, progress } = ctx;
  await unpack(game, out, 'raw', log);
  progress(0.15);
  await convertImages(out, 'raw', 'png', log, (f) => progress(0.15 + 0.85 * f));
}
