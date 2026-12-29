// The first load's pictures from one file (assets/game/images.pack, tools/packimages.py): about a thousand small PNGs
// -- the scenes' animations and cut-outs, the faces, the terminals', the snack machine's -- one request, not one each
// (on a slow line their latency was the cost, six at a time on the browser's connections, not their size: the user's).
// A classic script, before the page's modules: every image whose address the pack has loads from it -- an <img>'s
// `src`, the way all of the page's pictures load (its own loadImage, three.js's TextureLoader) -- the rest as before.
// Till the pack is in, an image's address is held, then given (from the pack, or as it was); no pack, all as before.
(() => {
  const PACK = new URL('../assets/game/images.pack', document.baseURI).href;
  const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (!desc?.set) return;
  let urls = null;                        // path -> blob URL, once the pack is in (an empty map: no pack)
  const held = [];                         // [img, value] set before it was in
  const give = (img, v) => {
    let path = null;
    try { path = new URL(String(v), document.baseURI).pathname; } catch { /* (not an address) */ }
    desc.set.call(img, (path && urls.get(path)) || v);
  };
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: desc.enumerable, get: desc.get,
    set(v) { if (urls) give(this, v); else held.push([this, v]); },
  });
  const done = (map) => { urls = map; for (const [img, v] of held.splice(0)) give(img, v); };
  fetch(PACK).then((r) => (r.ok ? r.arrayBuffer() : null)).then((buf) => {
    const map = new Map();
    if (buf && buf.byteLength >= 8 && new TextDecoder().decode(new Uint8Array(buf, 0, 4)) === 'RPK1') {
      const n = new DataView(buf).getUint32(4, true), index = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), at = 8 + n;
      for (const [path, [off, len]] of Object.entries(index)) map.set(path, URL.createObjectURL(new Blob([new Uint8Array(buf, at + off, len)], { type: 'image/png' })));
    }
    done(map);
  }).catch(() => done(new Map()));
})();
