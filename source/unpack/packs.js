// Ported from tools/packrooms.py, tools/packmega.py and tools/packimages.py: the VR page's first load in three files.
//   game/scenes/rooms.pack  RPK1: the `.mix` scenes' bases and cels (scenes.json `scenes`), PNGs
//   game/mega.pack          MPK1: the `mega` banks' and pictures' pixels (game/mega/*.json), a byte each
//   game/images.pack        RPK1: the first load's other PNGs, by their /assets/ path
// Each: the magic, the header's length (u32 LE), the header (JSON, ASCII as Python's json.dumps), then the blobs, the
// offsets from the header's end. The packs hold PNG bytes: a picture still pixels is encoded here and its path given
// the bytes too ({...pixels, bytes}: Files.read serves them, encodeAll leaves them), so the pack and the file agree.

import { path as osPath } from './files.js';
import { encodePNG } from './png.js';

const enc = new TextEncoder();

/** The addresses vr/*.js writes out as '../assets/...png' (packimages.py scans the files; the page has no listing of
 *  them -- tools/unpackcheck.mjs checks this still equals what a scan finds). */
export const VR_ADDRESSES = [
  'assets/game/scenes/credits.png',
  'assets/game/scenes/vision.png',
  'assets/game/scenes/watch.png',
  'assets/png/ROCKDATA/grafix/gmod02_gra.SNACK.M.png',
  'assets/png/ROCKDATA/grafix/infolift_pi.png',
  'assets/png/ROCKDATA/grafix/snack_pi.png',
];
// (left out: packimages.py's assets/snack/*.png and EXTRA, assets/kit/wall_panels.png -- our own textures, not the game's)

let lastYield = 0;
const breathe = async () => {
  if (performance.now() - lastYield < 30) return;
  await new Promise((r) => setTimeout(r, 0));
  lastYield = performance.now();
};

/** JSON as Python's json.dumps(separators=(',', ':')): non-ASCII escaped. */
const dumps = (obj) => JSON.stringify(obj).replace(/[\u0080-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

/** Each path's bytes, a picture's encoded (and kept with it), a few at a time. */
export async function pngBytes(files, paths, ctx, progress = () => {}) {
  const out = new Array(paths.length);
  let next = 0, done = 0;
  const worker = async () => {
    while (next < paths.length) {
      const i = next++, p = paths[i], v = files.map.get(p);
      if (v?.data && !v.bytes) {
        const bytes = await encodePNG(v, ctx.deflate);
        files.write(p, { ...v, bytes });
        out[i] = bytes;
      } else out[i] = files.read(p);
      if (++done % 32 === 0) { progress(done / paths.length); await breathe(); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return out;
}

/** magic + u32 length + header + blobs, as one Uint8Array. */
function packed(magic, head, blobs, at) {
  const h = enc.encode(dumps(head)), out = new Uint8Array(8 + h.length + at);
  out.set(enc.encode(magic));
  new DataView(out.buffer).setUint32(4, h.length, true);
  out.set(h, 8);
  let o = 8 + h.length;
  for (const b of blobs) { out.set(b, o); o += b.length; }
  return out;
}

/** The header of an RPK1 pack's bytes. */
const rpkIndex = (data) => { const n = new DataView(data.buffer, data.byteOffset).getUint32(4, true); return JSON.parse(new TextDecoder().decode(data.subarray(8, 8 + n))); };

/** packrooms.pack: `game`/scenes/rooms.pack from scenes.json (`scenes`, the parsed one if given); [pictures, bytes],
 *  or null. */
export async function packRooms(files, ctx, game, scenesJson = null) {
  const path = osPath.join(game, 'scenes.json');
  if (!scenesJson && !files.exists(path)) return null;
  const scenes = (scenesJson || files.json(path)).scenes || {};
  const names = [], seen = new Set();
  for (const mix of Object.values(scenes)) {
    for (const name of [mix.base, ...(mix.cels || []).map((c) => c.file)]) {
      if (name && !seen.has(name)) { seen.add(name); names.push(name); }
    }
  }
  const blobs = await pngBytes(files, names.map((n) => osPath.join(game, n)), ctx, (f) => ctx.progress?.(0.86 + 0.06 * f));
  const index = {};
  let at = 0;
  names.forEach((name, i) => { index[name] = [at, blobs[i].length]; at += blobs[i].length; });
  const data = packed('RPK1', index, blobs, at);
  files.write(osPath.join(game, 'scenes', 'rooms.pack'), data);
  return [names.length, data.length];
}

/** Standard base64 to bytes. */
const B64 = new Uint8Array(128);
for (let i = 0; i < 64; i++) B64['ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.charCodeAt(i)] = i;
export function b64decode(s) {
  let n = s.length;
  while (n && s.charCodeAt(n - 1) === 61) n--;
  const out = new Uint8Array((n * 3) >> 2);
  let o = 0, i = 0;
  for (; i + 4 <= n; i += 4) {
    const v = (B64[s.charCodeAt(i)] << 18) | (B64[s.charCodeAt(i + 1)] << 12) | (B64[s.charCodeAt(i + 2)] << 6) | B64[s.charCodeAt(i + 3)];
    out[o++] = v >> 16; out[o++] = (v >> 8) & 255; out[o++] = v & 255;
  }
  if (n - i === 2) out[o] = (B64[s.charCodeAt(i)] << 2) | (B64[s.charCodeAt(i + 1)] >> 4);
  else if (n - i === 3) {
    const v = (B64[s.charCodeAt(i)] << 12) | (B64[s.charCodeAt(i + 1)] << 6) | B64[s.charCodeAt(i + 2)];
    out[o++] = v >> 10; out[o] = (v >> 2) & 255;
  }
  return out;
}

const byKey = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

/** packmega.pack: `game`/mega.pack from scenes.json's `mega`; [files, bytes], or null. */
export async function packMega(files, ctx, game, scenesJson = null) {
  const path = osPath.join(game, 'scenes.json');
  if (!scenesJson && !files.exists(path)) return null;
  const mega = (scenesJson || files.json(path)).mega || {};
  const head = { banks: {}, pictures: {} }, blobs = [];
  let at = 0, n = 0;
  const put = (data) => { blobs.push(data); at += data.length; return [at - data.length, data.length]; };
  for (const [stem, file] of Object.entries(mega.banks || {}).sort(byKey)) {
    const cels = files.json(osPath.join(game, file)), out = {};
    for (const [name, c] of Object.entries(cels)) {
      const [off, ln] = put(b64decode(c.p));
      out[name] = [off, ln, c.w, c.h, c.x ?? 0, c.y ?? 0];
    }
    head.banks[stem] = out;
    n++;
    await breathe();
  }
  for (const [name, file] of Object.entries(mega.pictures || {}).sort(byKey)) {
    const { p, ...pic } = files.json(osPath.join(game, file));
    const [off, ln] = put(b64decode(p));
    head.pictures[name] = { ...pic, at: [off, ln] };
    n++;
    await breathe();
  }
  const data = packed('MPK1', head, blobs, at);
  files.write(osPath.join(game, 'mega.pack'), data);
  return [n, data.length];
}

/** packimages.paths: the pack's paths, from the server's root ('/assets/...'), sorted; [root, paths]. Here the
 *  root is the assets tree's (the Files'), `game` in it. */
export function paths(files, game, scenesJson = null) {
  const root = osPath.dirname(game);
  const rel = (f) => `/assets/${osPath.relpath(f, root)}`;   // (root '': the path as it is)
  const out = new Set();
  const scenes = scenesJson || files.json(osPath.join(game, 'scenes.json'));
  let packed = new Set();
  const rpk = osPath.join(game, 'scenes', 'rooms.pack');
  if (files.exists(rpk)) packed = new Set(Object.keys(rpkIndex(files.read(rpk))).map((k) => osPath.join(game, k)));
  for (const f of files.glob(osPath.join(game, 'scenes', '*.png'))) if (!packed.has(f)) out.add(rel(f));
  for (const f of files.paths(osPath.join(root, 'png', 'ROCKDATA', 'chars'))) if (f.endsWith('.png')) out.add(rel(f));
  const grafix = osPath.join(root, 'png', 'ROCKDATA', 'grafix');
  for (const v of Object.values(scenes.pictures || {})) if (v) out.add(rel(osPath.join(grafix, v)));
  for (const p of VR_ADDRESSES) out.add(`/${p}`);
  const local = (p) => osPath.join(root, p.replace(/^\/assets\//, ''));
  return [root, [...out].filter((p) => files.isFile(local(p))).sort(), local];
}

/** packimages.pack: `game`/images.pack; [pictures, bytes], or null (no scenes.json). */
export async function packImages(files, ctx, game, scenesJson = null) {
  if (!scenesJson && !files.exists(osPath.join(game, 'scenes.json'))) return null;
  const [, ps, local] = paths(files, game, scenesJson);
  const blobs = await pngBytes(files, ps.map(local), ctx, (f) => ctx.progress?.(0.93 + 0.06 * f));
  const index = {};
  let at = 0;
  ps.forEach((p, i) => { index[p] = [at, blobs[i].length]; at += blobs[i].length; });
  const data = packed('RPK1', index, blobs, at);
  files.write(osPath.join(game, 'images.pack'), data);
  return [ps.length, data.length];
}
