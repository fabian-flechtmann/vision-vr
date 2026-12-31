// The unpacked game kept in the browser: the files unpack/ made, in the Cache Storage as one bundle -- the files one
// after another, and an index of where each is (one write: each its own entry, 6,400 of them, took half as long as the
// unpacking) -- for /sw.js to answer the pages' requests with, each a slice of it. Unpacked once -- again only when the unpacking changes (VERSION) -- from
// the zip of the game's folder the player picked; the run in a worker (worker.js), the page free meanwhile.

export const CACHE = 'dejavu-assets';
export const VERSION = 34;               // (the unpacking's: a change to unpack/ that changes its files, or how they are kept, one up)
const MARK = '/assets/.unpacked', BUNDLE = '/assets/.bundle', INDEX = '/assets/.index';   // (sw.js's too)
const root = () => location.origin;

/** The service worker in charge of this page (registered, the page under it). False where there is none, or it would
 *  not take the page. */
export async function serviceWorker() {
  if (!('serviceWorker' in navigator)) return false;
  await navigator.serviceWorker.register(new URL('../sw.js', import.meta.url), { scope: new URL('../', import.meta.url).pathname });
  const reg = await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    // (not under it though it is there -- a hard reload, Ctrl+Shift+R, bypasses it, and no controllerchange comes by
    // itself: the page waited for ever. Asked to take it (sw.js `claim`), waited for 3 s at most)
    const taken = new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
    reg.active?.postMessage('claim');
    await Promise.race([taken, new Promise((ok) => setTimeout(ok, 3000))]);
  }
  return Boolean(navigator.serviceWorker.controller);
}

/** Whether this browser holds the game unpacked (by this VERSION). */
export async function unpacked() {
  if (!('caches' in self)) return false;
  const hit = await (await caches.open(CACHE)).match(root() + MARK);
  return hit ? (await hit.json()).version === VERSION : false;
}

/** The files (unpack's Files) kept: the bundle, its index ({ path: [offset, length] }), then the mark -- whatever was
 *  kept before gone first. `progress(f)`. */
export async function keep(files, progress = () => {}) {
  await caches.delete(CACHE);
  const cache = await caches.open(CACHE), index = {}, parts = [];
  let at = 0;
  for (const p of files.paths()) { const b = files.read(p); index[p] = [at, b.length]; parts.push(b); at += b.length; }
  progress(0.2);
  await cache.put(root() + BUNDLE, new Response(new Blob(parts), { headers: { 'Content-Type': 'application/octet-stream' } }));
  progress(0.9);
  await cache.put(root() + INDEX, new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } }));
  await setSource('browser');
  await cache.put(root() + MARK, new Response(JSON.stringify({ version: VERSION, files: parts.length, bytes: at, at: Date.now() }), { headers: { 'Content-Type': 'application/json' } }));
  navigator.storage?.persist?.().catch(() => {});   // (not dropped when the disc fills, where the browser lets it)
}

/** Where /sw.js takes /assets/ from: 'browser' (the kept files) or 'server' (a development server's own). */
export async function setSource(source) {
  await (await caches.open(CACHE)).put(`${root()}/assets/.source`, new Response(source, { headers: { 'Content-Type': 'text/plain' } }));
  tellWorker();
}
/** /sw.js told what it keeps of the cache in mind is stale -- the source, the files kept (it looks again by itself
 *  after a second anyway). From the page: a worker (unpack/worker.js keep) has no service worker to tell. */
function tellWorker() { try { globalThis.navigator?.serviceWorker?.controller?.postMessage('assets'); } catch { /* none */ } }

/** The kept game gone (a new copy to be picked). */
export const forget = () => caches.delete(CACHE).finally(tellWorker);
/** Everything the page keeps in the browser of the game's files gone: their cache, the corridors kept, and the service worker serving them
 *  (vr/main.js Optionen, "Browserdaten löschen"; the next start asks for the game's zip again, unless served). */
export async function forgetAll() {
  await caches.delete(CACHE);
  await caches.delete('vision-vr-corridors');   // (the corridors built at the first load: vr/baked.js PORT_CACHE)
  for (const r of (await navigator.serviceWorker?.getRegistrations?.()) ?? []) await r.unregister();
}

/** What the zip's files (zip.js zipEntries, by path) lack of what the unpacking needs ([] all there). */
export function lacking(files) {
  const have = new Set(Object.keys(files).map((p) => p.toUpperCase()));
  return ['ROCKDATA.IND', 'ROCKDATA.PC', 'BERUFE.IND', 'BERUFE.PC', 'BERUFE.EXE', 'INTRO.PC', 'ROCKVAR.NEW', 'DATA/LEVELS.DAT'].filter((p) => !have.has(p));
}

/** Whether the zip's files are the Amiga version's: its seven disk images (`vision1.adf`..), or what they hold -- the
 *  installer's LHA packs (`START.LHA`, `Story1.lha`, ...) or those unpacked (`Rooms.ind`, `STORY.IND`). Its files are
 *  compressed, its pictures and sound other formats: not supported, the DOS version needed (the user's, 2026-12-29). */
export function amigaVersion(files) {
  const names = Object.keys(files).map((p) => p.split('/').pop().toUpperCase());
  return names.some((n) => n.endsWith('.ADF') || n.endsWith('.LHA') || n === 'ROOMS.IND' || n === 'STORY.IND');
}

/** The zip (a File or Blob of the game's folder) unpacked in a worker and kept: `progress(f, what)` 0..1. Resolves
 *  when kept; rejects with the worker's error. */
export function unpackAndKeep(zip, progress = () => {}) {
  return new Promise((ok, no) => {
    const w = new Worker(new URL(typeof __BUNDLED__ !== 'undefined' ? '../vr/dist/unpackworker.js' : './worker.js', import.meta.url), { type: 'module' });   // (bundled: tools/bundle.mjs)
    w.onmessage = ({ data }) => {
      if (data.progress !== undefined) progress(data.progress, data.what);
      if (data.done) { w.terminate(); tellWorker(); ok(data.done); }
      if (data.error) { w.terminate(); no(new Error(data.error)); }
    };
    w.onerror = (e) => { w.terminate(); no(new Error(e.message || 'the unpacking failed')); };
    w.postMessage({ zip });
  });
}
