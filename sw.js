// The game's files in the browser: every request for /assets/... answered from what the page unpacked from the
// player's own copy of the game (unpack/, kept in the Cache Storage by unpack/store.js: one bundle, an index of where
// each file is in it -- each answer a slice of it) -- the pages fetch as they
// always did, nothing of the game on the server; what the cache has not, not there (404). All from the network where
// the page found the server has assets/ built by `make` (development: its own files win -- store.js setSource).

const CACHE = 'dejavu-assets', MARK = '/assets/.unpacked', BUNDLE = '/assets/.bundle', INDEX = '/assets/.index';
const TYPES = { json: 'application/json', png: 'image/png', txt: 'text/plain; charset=utf-8' };   // (the rest -- the packs -- octet-stream)
let kept = null;                                             // { at, read }: the bundle as last read -- once, the first requests all waiting on it -- till a new one is kept
// (where from and which kept files -- `.source`, the mark's `at` -- read once a second at most, not twice a request:
// a page's start asks for thousands; the page says when it changes them, 'assets' -- unpack/store.js)
let look = null;                                             // { t, read }: read is a promise of { source, at }
const LOOK_MS = 1000;
function looked(cache, origin) {
  if (look && Date.now() - look.t < LOOK_MS) return look.read;
  const read = Promise.all([cache.match(origin + '/assets/.source').then((r) => (r ? r.text() : 'browser')),
    cache.match(origin + MARK).then((r) => (r ? r.json() : null))]).then(([source, mark]) => ({ source, at: mark?.at ?? null }));
  look = { t: Date.now(), read: read.catch((err) => { look = null; throw err; }) };
  return look.read;
}
async function bundle(cache, origin, at) {
  if (at === null) return null;
  if (kept?.at !== at) {
    const read = Promise.all([cache.match(origin + INDEX).then((r) => r.json()), cache.match(origin + BUNDLE).then((r) => r.blob())]).then(([index, blob]) => ({ index, blob }));
    // (a read that failed not kept: read again at the next request -- kept, every request after it failed till the
    // next unpacking, a reload no help)
    kept = { at, read: read.catch((err) => { if (kept?.at === at) kept = null; throw err; }) };
  }
  return kept.read;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));   // (the page that registered it served at once)
// (a page not under it though it is active -- after a hard reload: it asks, unpack/store.js serviceWorker)
self.addEventListener('message', (e) => { if (e.data === 'claim') e.waitUntil(self.clients.claim()); else if (e.data === 'assets') { look = null; kept = null; } });   // (the bundle too: after a `forget`, a new unpacking, not the old one's served from memory)

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET') return;
  const at = url.pathname.indexOf('/assets/');
  if (at < 0) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const { source, at: keptAt } = await looked(cache, url.origin);   // (not `at` -- the path's: shadowed, every file looked up by a timestamp's offset, none found)
    if (source === 'server') return fetch(e.request);
    const K = await bundle(cache, url.origin, keptAt), path = decodeURIComponent(url.pathname.slice(at + '/assets/'.length));   // (by the path from /assets/, whatever the page's folder)
    const hit = K?.index[path];
    if (!hit) return new Response(null, { status: 404, statusText: 'not unpacked' });   // (not the server's: what was not unpacked is not there)
    const type = TYPES[path.slice(path.lastIndexOf('.') + 1).toLowerCase()] ?? 'application/octet-stream';
    return new Response(K.blob.slice(hit[0], hit[0] + hit[1], type), { headers: { 'Content-Type': type, 'Content-Length': String(hit[1]) } });
  })());
});
