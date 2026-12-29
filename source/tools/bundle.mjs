#!/usr/bin/env node
// /vr's modules bundled (esbuild, package.json): the page loaded 140-odd files one by one -- its own modules, three.js's,
// the workers' twelve times over -- now a handful, in vr/dist (never tracked). vr/index.html loads vr/dist/start.js
// where it is built, else vr/start.js and its modules as before; /web always the modules.
//
//   node tools/bundle.mjs            build once
//   node tools/bundle.mjs --watch    and again on every change (`make web` runs it so: never a bundle older than the code)
//   node tools/bundle.mjs --out DIR  built into DIR instead, to stand at vr/dist all the same (tools/release.mjs: the
//                                    watched vr/dist of a running `make web` left alone)
//   node tools/bundle.mjs --inputs F also the files it is built from, a JSON list (paths from the repo's root) into F --
//                                    the source tools/publish.py publishes
//
// The page itself and each of its workers its own bundle -- the corridor port's (vr/kitportworker.js), the start's sea
// (vr/seaworker.js), the unpacking's (unpack/worker.js), the sound's worklet (vr/oplworklet.js) -- each module's
// `import.meta.url` its own file's address still (the addresses built from it as before: ../assets/..., ./fonts/...),
// and `__BUNDLED__` true: where a worker is started, the bundled one.

import * as esbuild from 'esbuild';
import path from 'node:path';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// (DIST where the bundle is served from, its addresses made for it; OUT where it is written -- DIST unless --out)
const DIST = path.join(ROOT, 'vr', 'dist');
const outAt = process.argv.indexOf('--out');
const OUT = outAt > 0 ? path.resolve(process.argv[outAt + 1]) : DIST;
const THREE = path.join(ROOT, 'vr', 'vendor', 'three');
const watch = process.argv.includes('--watch');
const inputsAt = process.argv.indexOf('--inputs');
// (the build's commit, `-dirty` with uncommitted changes: the statistics' Build -- vr/metrics.js, docs/metrics.md)
const quiet = { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] };   // (outside git -- the published source: 'unknown', no git's error on the console)
const BUILD = (() => { try { const c = execSync('git rev-parse --short HEAD', quiet).toString().trim(); const d = execSync('git status --porcelain --untracked-files=no', quiet).toString().trim(); return d ? `${c}-dirty` : c; } catch { return 'unknown'; } })();

const plugin = {
  name: 'dejavu',
  setup(build) {
    // ('three' and 'three/addons/...' as vr/index.html's import map has them)
    build.onResolve({ filter: /^three(\/addons\/.*)?$/ }, (a) => ({ path: a.path === 'three' ? path.join(THREE, 'three.module.js') : path.join(THREE, a.path.slice('three/'.length)) }));
    // (import.meta.url: the module's own file, from wherever the bundle is -- `new URL('../assets/game/...', import.meta.url)`
    // the same address as unbundled)
    build.onLoad({ filter: /\.js$/ }, async (a) => {
      let src = await fs.promises.readFile(a.path, 'utf8');
      if (src.includes('import.meta.url') && !a.path.startsWith(THREE)) {
        const rel = path.relative(DIST, a.path).split(path.sep).join('/');
        src = src.replaceAll('import.meta.url', `new URL(${JSON.stringify(rel)}, import.meta.url).href`);
      }
      return { contents: src, loader: 'js' };
    });
  },
};

const common = { bundle: true, format: 'esm', target: 'es2022', outdir: OUT, plugins: [plugin], define: { __BUNDLED__: 'true', __BUILD__: JSON.stringify(BUILD) },
  logLevel: 'warning', legalComments: 'none', minify: true, sourcemap: 'linked', charset: 'utf8' };
// (Nuked OPL3's port, vr/oplchip.js, LGPL 2.1: not in the worklet's bundle but its own file, as written -- the bundle
// imports it from vr/ (`../oplchip.js` from vr/dist), so its source is there to read and to replace, as the LGPL asks;
// tools/release.py ships it with its licence)
const lgpl = { name: 'lgpl-apart', setup(build) {
  build.onResolve({ filter: /(^|\/)oplchip\.js$/ }, () => ({ path: '../oplchip.js', external: true }));
} };
const builds = [
  // (the page: its start and vr/main.js, imported by it once the files are there -- one file, its dynamic imports (the
  // games' modules) in it too: split, a chunk each, 25 requests again)
  { ...common, entryPoints: { start: path.join(ROOT, 'vr', 'start.js') } },
  // (the workers: each whole, its dynamic imports in it)
  { ...common, entryPoints: {
    kitportworker: path.join(ROOT, 'vr', 'kitportworker.js'),
    unpackworker: path.join(ROOT, 'unpack', 'worker.js'),
  } },
  // (the sound's worklet: the chip apart, lgpl)
  { ...common, entryPoints: { oplworklet: path.join(ROOT, 'vr', 'oplworklet.js') }, plugins: [lgpl, plugin] },
  // (the start's sea: without the statues' meshes -- vr/fixtures.js imports them as it loads, 3.5 of the 4.4 MB, and
  // the sea shows none: an empty module there)
  { ...common, entryPoints: { seaworker: path.join(ROOT, 'vr', 'seaworker.js') }, plugins: [{ name: 'no-statues', setup(build) {
    build.onResolve({ filter: /\/statues\.js$/ }, () => ({ path: 'statues', namespace: 'empty' }));
    build.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export const STATUES = {};', loader: 'js' }));
  } }, plugin] },
];

fs.rmSync(OUT, { recursive: true, force: true });
const t0 = performance.now();
if (watch) {
  for (const b of builds) await (await esbuild.context(b)).watch();
  console.log(`bundle: watching, vr/dist`);
} else {
  const done = await Promise.all(builds.map((b) => esbuild.build(inputsAt > 0 ? { ...b, metafile: true } : b)));
  if (inputsAt > 0) {
    // (every file read: the modules, three.js's own; not the plugins' empty stand-ins)
    const ins = new Set(done.flatMap((r) => Object.keys(r.metafile.inputs)).filter((p) => !p.includes(':'))
      .map((p) => path.relative(ROOT, path.resolve(p)).split(path.sep).join('/')));
    fs.writeFileSync(path.resolve(process.argv[inputsAt + 1]), JSON.stringify([...ins].sort(), null, 1));
  }
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.js'));
  const kB = files.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0) / 1024;
  console.log(`bundle: ${files.length} files, ${Math.round(kB)} kB, ${Math.round(performance.now() - t0)} ms`);
}
