// The game's copy as the player gives it: one .zip of its folder. Read here -- its central directory (the names, where
// each is), then each file, stored or deflated (the browser's DecompressionStream 'deflate-raw'); no zip64, no
// encryption (a game of 13 MB). The paths below the folder that holds ROCKDATA.PC, as on the disc: a zip of the
// folder itself (vision1/ROCKDATA.PC) and one of its contents (ROCKDATA.PC) alike.

const dec = new TextDecoder(), LATIN = new TextDecoder('windows-1252');   // (names not marked UTF-8 -- cp437, which browsers do not decode: the game's are ASCII)

/** The zip's files: { path: { at, method, size, packed } } -- path below the game's folder. Throws on what is no zip. */
export function zipEntries(buf) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let e = b.length - 22;
  while (e >= Math.max(0, b.length - 22 - 65535) && v.getUint32(e, true) !== 0x06054b50) e--;   // (the end record, a comment after it maybe)
  if (e < 0 || v.getUint32(e, true) !== 0x06054b50) throw new Error('keine ZIP-Datei');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true);
  const all = [];
  for (let i = 0; i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP-Verzeichnis beschädigt');
    const flags = v.getUint16(p + 8, true), method = v.getUint16(p + 10, true), packed = v.getUint32(p + 20, true), size = v.getUint32(p + 24, true);
    const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
    const raw = b.subarray(p + 46, p + 46 + nl), name = (flags & 0x800 ? dec : LATIN).decode(raw).replace(/\\/g, '/');
    if (!name.endsWith('/') && !name.startsWith('__MACOSX/')) all.push({ name, at, method, size, packed, flags });
    p += 46 + nl + xl + cl;
  }
  // (the game's folder: where ROCKDATA.PC is -- its own name, and any above it, taken off)
  const pc = all.find((f) => f.name.split('/').pop().toUpperCase() === 'ROCKDATA.PC');
  const cut = pc ? pc.name.length - pc.name.split('/').pop().length : 0, top = pc ? pc.name.slice(0, cut) : '';
  const out = {};
  for (const f of all) if (f.name.startsWith(top)) out[f.name.slice(cut)] = f;
  return out;
}

/** One file's bytes. */
export async function zipRead(buf, f) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (v.getUint32(f.at, true) !== 0x04034b50) throw new Error(`ZIP: ${f.name} beschädigt`);
  if (f.flags & 1) throw new Error(`ZIP: ${f.name} verschlüsselt`);
  const start = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), data = b.subarray(start, start + f.packed);
  if (f.method === 0) return data;
  if (f.method !== 8) throw new Error(`ZIP: ${f.name} mit Verfahren ${f.method} gepackt`);
  const out = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  if (out.length !== f.size) throw new Error(`ZIP: ${f.name} unvollständig`);
  return out;
}

/** Every file: { path: bytes }. */
export async function unzip(buf, entries = zipEntries(buf)) {
  const out = {};
  await Promise.all(Object.entries(entries).map(async ([p, f]) => { out[p] = await zipRead(buf, f); }));
  return out;
}
