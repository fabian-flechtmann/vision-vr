// One geometry for meshes alike (the user's, 2026-12-31): built piece by piece, a place repeats the same shapes many
// times -- the Erlebniswelt's seven landings 18,876 geometries, 1,019 of them different -- each its own copy in memory,
// each uploaded to the GPU and drawn once at the load (vr/main.js warm). After a build, its meshes' geometries replaced
// by the first alike (`cache`: fingerprint -> geometry, kept across builds). Only for what is read only once built:
// nothing may change or free one mesh's geometry alone afterwards. One with userData or morphs is left its own.

function print(g) {
  let a = 0x811c9dc5, b = 0x9747b28c;
  const mix = (x) => { a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x, 0x5bd1e995); b ^= b >>> 15; };
  const take = (arr) => {
    const w = arr.byteLength % 4 === 0 ? new Uint32Array(arr.buffer, arr.byteOffset, arr.byteLength >> 2) : new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
    for (let i = 0; i < w.length; i++) mix(w[i]);
    mix(w.length);
  };
  const names = Object.keys(g.attributes).sort(), shape = [];
  for (const n of names) {
    const at = g.attributes[n];
    if (at.isInterleavedBufferAttribute) return null;
    shape.push(`${n}:${at.itemSize}:${at.normalized ? 1 : 0}:${at.array.constructor.name}:${at.count}`); take(at.array);
  }
  if (g.index) { shape.push(`i:${g.index.array.constructor.name}:${g.index.count}`); take(g.index.array); }
  shape.push(g.groups.map((r) => `${r.start},${r.count},${r.materialIndex}`).join(';'), `${g.drawRange.start},${g.drawRange.count}`);
  return `${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}|${shape.join('|')}`;
}

/** `root`'s meshes, lines and points sharing one geometry per shape: the copies freed. Returns how many were. */
export function shareGeometry(root, cache = new Map()) {
  if (!root) return 0;
  let freed = 0; const done = new Map();
  root.traverse((o) => {
    const g = o.geometry; if (!g?.isBufferGeometry) return;
    if (done.has(g)) { o.geometry = done.get(g); return; }
    if (Object.keys(g.userData).length || Object.keys(g.morphAttributes).length) { done.set(g, g); return; }
    const k = print(g); if (!k) { done.set(g, g); return; }
    const one = cache.get(k);
    if (!one) { cache.set(k, g); done.set(g, g); return; }
    done.set(g, one); o.geometry = one; if (one !== g) { g.dispose(); freed++; }
  });
  return freed;
}
