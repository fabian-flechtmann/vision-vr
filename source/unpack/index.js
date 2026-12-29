// The game's files unpacked in the page -- what `make` does with tools/*.py, ported: the archives and pictures
// (extract.js), the minigames' (extractberufe.js), the games hall's programs (extractarcade.js), the game's data
// (exportgame.js) and its sound (exportchip.js). `game` the game's folder (files.js: the picked zip's files, zip.js), the result the files `assets/`
// would hold, by the same paths. Each stage a module of its own, the Python's names kept, checked against it by
// tools/unpackcheck.mjs.

import { Files } from './files.js';
import { encodePNG, deflateStream } from './png.js';

export const STAGES = ['extract', 'berufe', 'arcade', 'text', 'export', 'chip'];
// (what the pages ask for: kept in the browser; the rest -- the raw archives, the animations' frames, the texts -- only
// what the export reads, dropped before the pictures become PNGs, never kept)
export const KEEP = ['game', 'berufe', 'arcade', 'raw/BERUFE/data/berufe', 'png/ROCKDATA/chars', 'png/ROCKDATA/grafix',
  'raw/DATA/notebook.txt'];   // (the Notizbuch's text for a new game: shared/notebook.js)
const MODULES = {
  extract: () => import('./extract.js').then((m) => (g, o, x) => m.extract(g, o, x)),
  berufe: () => import('./extractberufe.js').then((m) => (g, o, x) => m.extractBerufe(g, o, x)),
  arcade: () => import('./extractarcade.js').then((m) => (g, o, x) => m.extractArcade(g, o, x)),
  text: () => import('./extracttext.js').then((m) => (g, o, x) => m.convertText(o, x)),
  export: () => import('./exportgame.js').then((m) => (g, o, x) => m.exportGame(o, x)),
  chip: () => import('./exportchip.js').then((m) => (g, o, x) => m.exportChip(o, x)),
};

/**
 * Unpack `game` (Files: the game's folder). `stages` which (STAGES, in order); `log(line)`; `progress(f)` 0..1;
 * `repo(path) -> Promise<text>`: one of our own files the export reads (data/*.json: the page's server, the checks' disc);
 * `encode`: the pictures made PNGs at the end (false: left as pixels -- the checks); `out` files to begin with
 * (the checks' seed); `keep` the trees (or files) left at the end (KEEP; null: all -- the checks). Returns the Files.
 */
export async function unpack(game, { stages = STAGES, log = () => {}, progress = () => {}, deflate = deflateStream, encode = true, keep = KEEP, out = new Files(), repo = (p) => fetch(new URL(`../${p}`, import.meta.url)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${p}: ${r.status}`)))) } = {}) {   // (a file not there throws, as on disc: its callers' fallbacks)
  const ctx = { log, progress, deflate, repo };
  for (const [i, name] of stages.entries()) {
    // (every stage ported: one that fails to load is an error, not skipped -- an unpack without it was kept as whole)
    const run = await MODULES[name]();
    log(`== ${name}`);
    ctx.progress = (f) => progress((i + Math.min(1, f)) / stages.length);
    await run(game, out, ctx);
    progress((i + 1) / stages.length);
  }
  if (keep) for (const p of out.paths()) if (!keep.some((k) => p === k || p.startsWith(`${k}/`))) out.delete(p);
  if (encode) await encodeAll(out, deflate);
  return out;
}

/** Every picture still pixels made its PNG. */
export async function encodeAll(out, deflate = deflateStream) {
  for (const [p, v] of out.map) if (v?.data && !v.bytes) out.map.set(p, await encodePNG(v, deflate));
}
