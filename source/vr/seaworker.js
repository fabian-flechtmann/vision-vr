// The start's sea drawn in a worker (vr/start.js, vr/sea.js), on the page's canvas handed over: the water going on
// while the game's load holds the page. Workers have no import map -- `import 'three'` does not resolve -- so the
// sea's modules are fetched here, their imports pointed at the files ('three' at vr/vendor, the rest as written), and
// loaded as modules of their own. Their canvases for textures (document.createElement('canvas')) OffscreenCanvases.

const base = new URL('./', import.meta.url).href;
const resolve = (spec, from) => (spec === 'three' ? `${base}vendor/three/three.module.js`
  : spec.startsWith('three/addons/') ? `${base}vendor/three/addons/${spec.slice(13)}` : new URL(spec, from).href);
// (the statements -- at a line's start: three's doc comments show imports after ` * ` -- and import() calls)
const IMPORT = /(^[ \t]*(?:import|export)\b[^;'"]*?\bfrom\s*|^[ \t]*import\s*|\bimport\s*\(\s*)(['"])([^'"\n]+)\2/gm;
const loaded = new Map();                                    // url -> Promise of its module's blob URL
function load(url) {
  if (!loaded.has(url)) loaded.set(url, (async () => {
    const r = await fetch(url, { cache: 'no-cache' });   // (asked again each time: a plain fetch took a cached copy, a change to sea.js not seen)
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    let src = await r.text();
    const specs = new Set([...src.matchAll(IMPORT)].map((m) => m[3]).filter((s) => s === 'three' || s.startsWith('three/') || s.startsWith('.')));
    const to = {};
    await Promise.all([...specs].filter((s) => resolve(s, url) !== url).map(async (s) => { to[s] = await load(resolve(s, url)).catch(() => s); }));   // (one in a comment, not there: left)
    src = src.replace(IMPORT, (m, a, q, s) => (to[s] ? `${a}${q}${to[s]}${q}` : m));
    return URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  })());
  return loaded.get(url);
}

// (and an <img> -- three's SMAA pass makes its two textures from data addresses so -- an OffscreenCanvas, which WebGL
// takes as a picture: its `src` decoded into it, then its onload)
self.Image ??= function Image() {
  const c = new OffscreenCanvas(1, 1);
  Object.defineProperty(c, 'src', { set(v) {
    fetch(v).then((r) => r.blob()).then(createImageBitmap).then((bm) => {
      c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0); bm.close(); c.onload?.();
    }).catch((e) => c.onerror?.(e));
  } });
  return c;
};
self.document ??= { createElement: (t) => { if (t !== 'canvas') throw new Error(`no <${t}> in a worker`); return new OffscreenCanvas(1, 1); } };

let sea = null, panel = null, size = null, stopped = false;   // (what came while the sea was being built: given it then)
self.onmessage = async ({ data }) => {
  try {
    if (data.panel) { panel = data.panel; sea?.panel(panel); }
    if (data.resize) { size = data.resize; sea?.resize(size.width, size.height, size.dpr); }
    if (data.stop) { stopped = true; sea?.stop(); sea = null; }
    if (data.init) {
      const { canvas, width, height, dpr, font } = data.init;
      if (font) self.fonts.add(await new FontFace('VT323', `url(${font})`).load());
      // (bundled -- tools/bundle.mjs: sea.js in this file, no loader)
      const { makeSea } = typeof __BUNDLED__ !== 'undefined' ? await import('./sea.js') : await import(await load(`${base}sea.js`));
      if (stopped) return;
      sea = makeSea(canvas, { width, height, dpr });
      if (panel) sea.panel(panel);
      if (size) sea.resize(size.width, size.height, size.dpr);
      postMessage({ ready: true });
    }
  } catch (e) {
    postMessage({ error: String(e?.stack || e) });
  }
};
