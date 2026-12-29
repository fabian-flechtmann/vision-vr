// A room in VR: the original's picture of it in layers (its `.mix`, scenes.json `scenes`), behind the door that leads
// there -- you step in once the door is open, it shuts behind you, the room's picture ahead; to leave, turn round and
// click the door: it opens on the corridor (never gone: hidden while you are in) and you step out.
//
// The room: as high as the corridor's doors, its back wall the base picture, all of it; its floor, ceiling and side
// walls each one colour, the picture's along that edge; the wall behind you its back wall's colour (the user's).
// The layers: a `.mix` is a base picture and cels drawn on it in a list's order, the later over the earlier -- each
// cel a panel, falling onto what it is drawn over: 10 cm (`step`) in front of the frontmost cel its pixels lie on, else
// 10 cm off the back wall (the user's) -- every panel as large as covers its place on the back wall seen from where you
// come in -- from there the picture as the original's, a step or a turn of the head away its layers apart.

import { makeWallMist } from './mist.js';
import * as THREE from 'three';
import { FLOOR_DIST, KIT_PX } from './baked.js';
import { makePod } from './dolphin.js';
import { makeLowClouds } from './clouds.js';
import { loadImage } from '../shared/images.js';
import { canvasTexture } from './textures.js';

export const ROOM_VIEW = {
  aspect: 1.2,       // a pixel's height to its width (320 x 200 on a 4:3 screen)
  row0: 32, rows: 112,   // the view's rows of the 200 (the room pictures' band; VIEW_Y in web/app.js)
  back: 5.51,        // m: the back wall -- the base picture (as high as the room: 71 degrees across it from where you come in) --
  // the room 8.5 m deep from the corridor wall's back: (inside - wall) + back (the user's; 7.5 before, the corridor's cell)
  gap: 1.0,          // m: the conversation and the script's pictures this far before the back wall at least (the room's last
  // metre), and before its deepest stack of cels
  step: 0.10,        // m: a cel before what it is drawn over -- the back wall, or the cel under it (the user's: each falling
  // onto it; 5 cm too little)
  high: 3.3,         // m: the room's height over the floor, if not given (vr/main.js: the corridor's) -- its width the picture's, as high
  inside: 3.2,       // m: where you stand, past the door's opening -- the door that far behind you (a metre further in, the
  // user's: 2.2 before); the room 8.5 m deep (a metre past the old 7.5 m cell; the kit's cells are 8 m)
  wall: 0.21,        // m: from the door's opening (its click square, vr/baked.js) to the corridor wall's back -- where the
  // room begins: its walls, floor and ceiling start there, not crossing the corridor's (a pink strip in it, the user's)
  edge: 6,           // the picture's pixels along an edge averaged for that side's colour
  frame: { w: 0.12, deep: 0.14 },   // m: the door's frame from inside
  pano: { r: 6.0, least: 180, door: 1.5, flat: 1.0 },   // panorama rooms: their radius (6 m, the user's; 6.55 m: a layered room's pixels at 180 degrees), their least arc
  // (degrees), half the room their door's wall needs (the door and its frame)
  thick: 0.30,       // m: the wall behind you, from the corridor wall's back into the room -- the door's parts, sliding
  // up and apart, go into it, unseen (the user's); the door in it recessed
};

const texOf = (canvas) => {
  return canvasTexture(canvas, { mag: 'nearest', min: 'mipmap' });
};
const average = (canvas, x, y, w, h) => {
  const px = canvas.getContext('2d').getImageData(x, y, w, h).data, sum = [0, 0, 0];
  for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += px[i + k];
  const n = px.length / 4;
  return new THREE.Color().setRGB(sum[0] / n / 255, sum[1] / n / 255, sum[2] / n / 255, THREE.SRGBColorSpace);
};

/** The room pictures in one file (tools/packrooms.py: `RPK1`, the index's length, the index {file: [offset, length]},
 *  the PNGs): { get(file) } -- a picture, decoded off the page's thread (createImageBitmap) -- or null, no pack. One
 *  request for 2,262 pictures: one at a time they queued on the browser's six connections. */
export async function loadRoomPack(url) {
  const buf = await fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  if (!buf || buf.byteLength < 8 || new TextDecoder().decode(new Uint8Array(buf, 0, 4)) !== 'RPK1') return null;
  const n = new DataView(buf).getUint32(4, true), index = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), at = 8 + n;
  const all = new Blob([buf]);
  return { get: (file) => { const e = index[file]; return e ? createImageBitmap(all.slice(at + e[0], at + e[0] + e[1], 'image/png')) : null; } };
}

/** A room's `.mix` (scenes.json scenes[name]): its base, cropped to the view's band, its cels -- images loaded, from
 *  `pack` (loadRoomPack) where it has them, else one file each -- and its sides' colours: the picture's along each edge, its back wall's (its middle) for the wall behind you. */
export async function loadRoomView(mix, base = '../assets/game/', pack = null) {
  const V = ROOM_VIEW, E = V.edge;
  const get = (file) => pack?.get(file) ?? loadImage(base + file);
  const im = await get(mix.base);
  const c = document.createElement('canvas'); c.width = im.width; c.height = V.rows;
  c.getContext('2d').drawImage(im, 0, V.row0, im.width, V.rows, 0, 0, im.width, V.rows);
  const cels = await Promise.all(mix.cels.map(async (cel) => ({ ...cel, image: await get(cel.file) })));
  const W = im.width, H = V.rows;
  // (its sides' colours: the export's (tools/exportgame.py room_sides) -- the same averages, done once; else here)
  const S0 = mix.sides, col = (v) => new THREE.Color().setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace);
  const sides = S0 ? Object.fromEntries(Object.entries(S0).map(([k, v]) => [k, col(v)]))
    : { ceiling: average(c, 0, 0, W, E), floor: average(c, 0, H - E, W, E), left: average(c, 0, 0, E, H), right: average(c, W - E, 0, E, H),
      wall: average(c, Math.round(W / 3), Math.round(H / 4), Math.round(W / 3), Math.round(H / 3)) };
  return { width: W, base: c, cels, sides };
}

/** The room in its own frame: you at the origin, looking along -z, y up, `eye` m over the floor. */
export function buildRoomView(data, eye = 1.6, high = ROOM_VIEW.high) {
  const V = ROOM_VIEW, S = data.sides;
  const lo = -eye, hi = -eye + high, wide = high * data.width / (V.rows * V.aspect), W = wide / 2;
  const z0 = V.inside - V.wall, z1 = -V.back;
  // (a picture's pixel on the back wall, and where it is seen at depth d: the back wall's point scaled toward you)
  const X = (px) => (px / data.width - 0.5) * wide, Y = (py) => hi - ((py - V.row0) / V.rows) * high;
  const group = new THREE.Group();
  const mat = (opts) => { const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...opts }); return m; };
  const quad = (m, a, b, c, d) => { const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]); const q = new THREE.Mesh(g, m); group.add(q); return q; };
  const P = (x, y, z) => new THREE.Vector3(x, y, z);
  quad(mat({ color: S.floor }), P(-W, lo, z0), P(W, lo, z0), P(W, lo, z1), P(-W, lo, z1));
  quad(mat({ color: S.ceiling }), P(-W, hi, z0), P(W, hi, z0), P(W, hi, z1), P(-W, hi, z1));
  quad(mat({ color: S.left }), P(-W, lo, z0), P(-W, lo, z1), P(-W, hi, z1), P(-W, hi, z0));
  quad(mat({ color: S.right }), P(W, lo, z0), P(W, lo, z1), P(W, hi, z1), P(W, hi, z0));
  const backTex = texOf(data.base);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), mat({ map: backTex }));
  backWall.position.set(0, (lo + hi) / 2, z1); group.add(backWall);
  // (the cels: the first drawn just before the back wall, the last `gap` before it, evenly between -- each its place on
  // the back wall seen from you, at its depth)
  // (each where the original draws it -- its top left at (x + cx, y + cy), mirrored about its placement point, its
  // right edge at x - cx + 1 (web/app.js drawRoom, vision/mix.py) -- and cut to the picture's band and width, as the game)
  // (the original's blitter wraps, the screen one line of bytes to it (008D:1325, no clipping per row -- web/app.js
  // drawRoom): what passes the right edge goes on at the left a row down, what passes the left at the right a row up --
  // the Tower Hall's door, `TUER` at x 0 - 42: its way to the corridor on the right wall, zone 28; cut at the edge, it
  // was gone -- the user's. Not the mirrored: the workbench draws those once)
  const cels = data.cels.flatMap((cel) => {
    if (cel.mirrored) return [cel];
    const left = cel.x + cel.cx, w = cel.image.width, out = [cel];
    if (left + w > data.width) out.push({ ...cel, x: cel.x - data.width, y: cel.y + 1 });
    if (left < 0) out.push({ ...cel, x: cel.x + data.width, y: cel.y - 1 });
    return out;
  });
  const rects = cels.map((cel) => {
    const w = cel.image.width, h = cel.image.height;
    const left = cel.mirrored ? cel.x - cel.cx + 1 - w : cel.x + cel.cx, top = cel.y + cel.cy;
    return { w, h, left, top, x0: Math.max(left, 0), x1: Math.min(left + w, data.width), y0: Math.max(top, V.row0), y1: Math.min(top + h, V.row0 + V.rows) };
  });
  // (each cel falls onto what it is drawn over (the user's): in the file's order, `step` in front of the frontmost cel
  // its drawn pixels lie on, else `step` off the back wall -- a pot on the wall's picture, its leaves on the pot, each
  // clump on the last; things apart from each other at the back. A stack as deep as its longest chain of overlaps)
  const H = V.rows, depthAt = new Float32Array(data.width * H);
  let deepest = 0;
  cels.forEach((cel, i) => {
    const { w, h, left, top, x0, x1, y0, y1 } = rects[i];
    if (x1 <= x0 || y1 <= y0) return;
    const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (cel.mirrored) { g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(cel.image, -(left + w - x1), -(y0 - top)); }
    else g.drawImage(cel.image, -(x0 - left), -(y0 - top));
    // (its drawn pixels -- alpha over half, as alphaTest -- and the frontmost depth already under them)
    const px = g.getImageData(0, 0, c.width, c.height).data;
    let under = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] >= 128) under = Math.max(under, depthAt[(y0 - V.row0 + y) * data.width + x0 + x]);
    const z = under + V.step;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] >= 128) depthAt[(y0 - V.row0 + y) * data.width + x0 + x] = z;
    deepest = Math.max(deepest, z);
    const d = V.back - z, k = d / V.back;
    const l = X(x0) * k, r = X(x1) * k, t = Y(y0) * k, b = Y(y1) * k;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat({ map: texOf(c), alphaTest: 0.5 }));
    p.position.set((l + r) / 2, (t + b) / 2, -d); p.scale.set(r - l, t - b, 1);
    p.userData.cel = true;   // (hidden while a conversation clicked in the room runs: vr/main.js roomPeople)
    group.add(p);
  });
  group.userData.sides = S; group.userData.box = { lo, hi, W };
  // (the picture's frame, for what goes on it -- vr/main.js: which of its pixels a ray points at, a text over it)
  group.userData.picture = { width: data.width, X, Y, back: V.back, front: V.back - Math.max(V.gap, deepest + V.step),   // (the conversation, the overlay: before the deepest stack)
    /** The screen pixel (x, y of the 320 x 200) a ray in the room's frame (origin, direction: THREE.Vector3) meets on
     *  the back wall -- the layers in its last metre a little off it, a step away from where you come in -- or null. */
    pixelAt(o, d) {
      if (d.z >= 0) return null;
      const t = (z1 - o.z) / d.z, x = o.x + d.x * t, y = o.y + d.y * t;
      const px = (x / wide + 0.5) * data.width, py = V.row0 + ((hi - y) / high) * V.rows;
      return px >= 0 && px < data.width && py >= V.row0 && py < V.row0 + V.rows ? { x: px, y: py } : null;
    } };
  return group;
}

/** The room's side of the door, in the same frame: behind you the wall, `at` m away (where the door stands), with the
 *  opening in it and a frame round it. `opening`: { w, h, floor } m (floor: its foot under your eyes, negative). The
 *  door itself is the corridor's, mirrored -- vr/main.js. */
export function buildRoomFront(opening, room, at, doorless = false) {
  const V = ROOM_VIEW, F = V.frame, { w, h, floor } = opening, { lo, hi, W } = room.userData.box, wall = room.userData.sides.wall;
  const group = new THREE.Group();
  const mat = (c) => { const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }); return m; };
  const wallM = mat(wall), frameM = mat(wall.clone().multiplyScalar(0.55)), revealM = mat(wall.clone().multiplyScalar(0.8));
  const face = at - V.thick;             // (the wall's face toward you: `thick` before the corridor wall's back)
  const quad = (x0, x1, y0, y1) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), wallM); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, face); group.add(q); };
  // (no door: the wall whole -- the submarine hall, docs/vr-rooms.md; a panorama's -- Rocky's lair, its arc's ends on its
  // edges -- at the arc's ends, not `thick` before them: there the picture stood out past it, the user's, 2026-12-23)
  if (doorless) { quad(-W, W, lo, hi); if (room.userData.pano) group.children.at(-1).position.z = at; return { group }; }
  quad(-W, -w / 2, lo, hi); quad(w / 2, W, lo, hi); quad(-w / 2, w / 2, floor + h, hi); if (floor > lo) quad(-w / 2, w / 2, lo, floor);
  // (the opening through it: its sides and its top, a little darker, from its face back to the door)
  const reveal = (cx, cy, rw, rh, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), revealM); q.position.set(cx, cy, face + V.thick / 2); q.rotation.set(ry ? 0 : Math.PI / 2, ry ? Math.PI / 2 : 0, 0); group.add(q); };
  reveal(-w / 2, floor + h / 2, V.thick, h, true); reveal(w / 2, floor + h / 2, V.thick, h, true); reveal(0, floor + h, w, V.thick, false);
  const box = (x0, x1, y0, y1, z0, z1) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), frameM); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); group.add(b); };
  at = face;                             // (its frame on that face)
  const zf = at - F.deep;
  box(-w / 2 - F.w, -w / 2, floor, floor + h + F.w, zf, at); box(w / 2, w / 2 + F.w, floor, floor + h + F.w, zf, at);
  box(-w / 2, w / 2, floor + h, floor + h + F.w, zf, at);
  return { group };
}

// -- a panorama room -----------------------------------------------------------------------------------------------
// The original's scrolling rooms (the Piano Bar, the LBS-Zentrale, ...): two or three pictures side by side (`back`
// in their scripts), one panorama in one perspective, the 320 x 112 view scrolled over it. In VR it stands on an arc
// round you -- 90 degrees for every 320 pixels (480: 135, 640: 180, 960: 270; the Erlebniswelt's 1280: a circle),
// its pixels as large as a layered room's: a radius of 6.55 m; turning your head is the scroll (docs/vr-rooms.md).

/** A panorama's band (its pictures side by side, rows 32..143), its colours as a layered room's. `pics`: images in
 *  their slots' order, `width`: the panorama's (320 + its scroll's range). */
export function panoramaData(pics, width) {
  const V = ROOM_VIEW, E = V.edge;
  const c = document.createElement('canvas'); c.width = width; c.height = V.rows;
  const g = c.getContext('2d');
  pics.forEach((im, k) => { if (im) g.drawImage(im, 0, V.row0, im.width, V.rows, k * 320, 0, im.width, V.rows); });
  const W = width, H = V.rows;
  const sides = { ceiling: average(c, 0, 0, W, E), floor: average(c, 0, H - E, W, E), left: average(c, 0, 0, E, H), right: average(c, W - E, 0, E, H),
    wall: average(c, Math.round(W / 3), Math.round(H / 4), Math.round(W / 3), Math.round(H / 3)) };
  return { width: W, base: c, sides };
}
export { loadImage };

/** The panorama round you, in a room's frame (you at the origin, looking along -z): the arc, floor and ceiling, the
 *  walls from its ends back to the door's wall -- `angle` degrees round (at least 180; the LBS-Zentrale's 340, Rocky's
 *  lair a closed circle, 360, no door), its radius a layered room's pixels' (6.55 m), its height then as its pixels'
 *  aspect wants (the user's). userData: inside (your distance from the door's opening), closed (no door: no wall). */
export function buildPanoramaView(data, eye = 1.6, angle = null, sides = null, { radius = null, onWall = false, oval = 1 } = {}) {
  const V = ROOM_VIEW, P0 = V.pano;
  // (its floor, ceiling and walls -- the door's wall behind you too, buildRoomFront -- dark greys, for now: black before,
  // the panorama alone; no two that meet in a corner the same, the side walls (never meeting) alike -- the user's,
  // 2026-12-22; the box rooms' their picture's edges' colours. `sides`: colours of its own, { floor, ceiling, left,
  // right, wall } -- the LBS-Zentrale's neutral tones, vr/main.js PANO_SIDES)
  const grey = (v) => new THREE.Color(v), side = grey(0x363636);
  const S = { floor: grey(0x1f1f1f), ceiling: grey(0x414141), left: side, right: side, wall: grey(0x2b2b2b) };
  for (const [k, c] of Object.entries(sides ?? {})) S[k] = new THREE.Color(c);
  const theta = THREE.MathUtils.degToRad(angle ?? Math.max(P0.least, (data.width / 320) * 90));
  // (`oval`: the arc an ellipse, as wide as the circle's (`r` to either side) and `oval` times as deep -- its middle
  // further from you, the Instandsetzung's: the user's, 2026-12-22. Its pixels evenly along it, by its length: `arcU`
  // a point's (its angle `psi`, the cylinder's: x = r sin psi, z = r oval cos psi) share of the way, `arcPsi` back)
  const r = radius ?? P0.r, b = r * oval, N = Math.max(64, Math.round(theta * 64));
  const psis = [], lens = [0];
  for (let i = 0; i <= N; i++) psis.push(Math.PI - theta / 2 + (i / N) * theta);
  for (let i = 1; i <= N; i++) lens.push(lens[i - 1] + Math.hypot(r * (Math.sin(psis[i]) - Math.sin(psis[i - 1])), b * (Math.cos(psis[i]) - Math.cos(psis[i - 1]))));
  const L = lens[N];
  const arcU = (psi) => { const f = Math.max(0, Math.min(N, ((psi - psis[0]) / theta) * N)), i = Math.min(N - 1, Math.floor(f)); return (lens[i] + (lens[i + 1] - lens[i]) * (f - i)) / L; };
  const arcPsi = (u) => { const s = Math.max(0, Math.min(1, u)) * L; let i = 0; while (i < N - 1 && lens[i + 1] < s) i++; const g = lens[i + 1] > lens[i] ? (s - lens[i]) / (lens[i + 1] - lens[i]) : 0; return psis[i] + (g / N) * theta; };
  const px = L / data.width, high = px * V.rows * V.aspect;   // (a pixel's width along the arc; as high as it is wide by the aspect)
  // (the picture on the floor, rising from it -- its middle at your eyes, the floor sloping down to its foot, tried and
  // left: the user's)
  const lo = -eye, hi = -eye + high, foot = lo, closed = theta >= 2 * Math.PI - 1e-6;
  // (the door's wall: as near as a layered room's, or behind the arc's ends -- past 180 degrees -- and where the
  // circle is wide enough for the door and its frame (P0.door either side))
  let wallAt = V.inside - V.wall;
  // (`onWall`: the arc's middle on the door's wall -- its ends meeting it, no side walls, the door facing the picture's
  // middle, you `inside` before it: the LBS-Zentrale's, the user's; at most 180 degrees then)
  const cz = onWall ? wallAt : 0;
  const zEnd = cz - b * Math.cos(theta / 2);
  if (!onWall && !closed && theta > Math.PI) wallAt = Math.max(wallAt, Math.min(zEnd + 0.1, Math.sqrt(Math.max(0, r * r - P0.door * P0.door))));
  const inside = wallAt + V.wall;
  // (every arc round you, its middle where you stand -- the same foot in every panorama, none jumping as you go from
  // one to the next, the user's; a 180-degree room's ends at your sides, short walls from them back to the door's
  // wall 2 m behind you -- from above still a D; past 180 degrees the door's wall in the open part behind you)
  const group = new THREE.Group();
  const mat = (opts) => { const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...opts }); return m; };
  // (its picture's ends not wrapped onto each other but where the arc does not close: the far end's colours came in at
  // the near one's edge -- the mipmaps', the nearest texel's at the very edge -- red and blue pixels down the
  // Instandsetzung's side, the user's; mirrored all the same, u to 1 - u)
  const wrap = theta >= 2 * Math.PI - 1e-3 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  const tex = texOf(data.base); tex.wrapS = wrap; tex.repeat.x = -1; tex.offset.x = 1;   // (the cylinder's u runs right to left, seen from inside)
  // (the arc: a strip along it, its u by its length -- a circle's the cylinder's own)
  const strip = (inset) => {
    const pos = [], uv = [], idx = [], h = high / 2;
    for (let i = 0; i <= N; i++) {
      const x = (r - inset) * Math.sin(psis[i]), z = (b - inset) * Math.cos(psis[i]), u = lens[i] / L;
      pos.push(x, h, z, x, -h, z); uv.push(u, 1, u, 0);
      if (i < N) { const k = 2 * i; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return g;
  };
  const arc = new THREE.Mesh(strip(0), mat({ map: tex }));
  arc.position.set(0, (lo + hi) / 2, cz); group.add(arc);
  // (out to the door's wall's corners too, where the arc's ends stand in front of it: at a circle the arc's, the corners
  // between its side walls and the door's wall open, triangles at the foot and the top -- the corridor through them as
  // the door opened, the user's)
  const ex0 = r * Math.sin(theta / 2), R = Math.max(r, zEnd < wallAt ? Math.hypot(ex0, wallAt - cz) : 0) + 0.05;   // (an oval's: its depth `oval` times that)
  // (floor and ceiling: the circle cut at the door's wall -- not on past it into the corridor, its floor's height:
  // flickering with the corridor's while the door opens, the user's; the 180-degree rooms' a D)
  // (a grid round the circle's middle, cut at the door's wall; the floor flat -- the corridor's -- within 1 m of you
  // and on the way to the door (P0.flat), from there down to the picture's foot at the arc, smoothly)
  const RINGS = 24, SEG = 128, drop = Math.max(0, foot - lo);
  const flatAt = (x, z) => {   // (how far from the flat part: you, and the way back to the door)
    const d1 = Math.max(0, Math.hypot(x, z) - P0.flat);
    const dx = Math.max(0, Math.abs(x) - P0.door), dz = Math.max(0, -z, z - wallAt);
    return Math.min(d1, Math.hypot(dx, dz));
  };
  const surface = (c, y, slope) => {
    const pos = [], idx = [];
    for (let i = 0; i <= RINGS; i++) for (let j = 0; j < SEG; j++) {
      const rho = (i / RINGS) * R, a = (j / SEG) * 2 * Math.PI;
      const x = rho * Math.sin(a), z = Math.min(cz + rho * oval * Math.cos(a), wallAt);
      let h = y;
      if (slope) { const f = flatAt(x, z), toArc = Math.max(0, r - Math.hypot(x, z - cz)), t = f + toArc > 0 ? f / (f + toArc) : 0; h = y - drop * t * t * (3 - 2 * t); }
      pos.push(x, h, z);
    }
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) {
      const a0 = i * SEG + j, a1 = i * SEG + (j + 1) % SEG, b0 = a0 + SEG, b1 = a1 + SEG;
      idx.push(a0, b0, a1, a1, b0, b1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    group.add(new THREE.Mesh(g, mat({ color: c })));
  };
  surface(S.floor, foot, false); surface(S.ceiling, hi, false);
  const P = (x, y, z) => new THREE.Vector3(x, y, z);
  const quad = (m, a, b, c, d) => { const q = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]), m); group.add(q); };
  // (from each end of the arc straight back to the door's wall, where the ends are in front of it)
  const ex = r * Math.sin(theta / 2);
  if (!closed && zEnd < wallAt - 1e-6) {
    quad(mat({ color: S.left }), P(-ex, lo, zEnd), P(-ex, lo, wallAt), P(-ex, hi, wallAt), P(-ex, hi, zEnd));
    quad(mat({ color: S.right }), P(ex, lo, zEnd), P(ex, lo, wallAt), P(ex, hi, wallAt), P(ex, hi, zEnd));
  }
  // (the door's wall as wide as the room is there: the circle's chord, or the arc's ends' span)
  const W = zEnd < wallAt - 1e-6 ? Math.max(ex, 0.5) : Math.sqrt(Math.max(0.25, r * r - (wallAt - cz) * (wallAt - cz)));
  group.userData.sides = S; group.userData.box = { lo, hi, W }; group.userData.inside = inside; group.userData.closed = closed;
  // (the panorama's frame, for what goes on it -- vr/main.js: which of its pixels a ray points at; what its script draws
  // over it, on arcs just before it: its `ani`s, its pictures and animations, its texts)
  const width = data.width, start = Math.PI - theta / 2;
  group.userData.pano = { width, base: data.base, tex, r, theta, start, hi, high, cz, oval,
    /** Where column `col` of the panorama stands on the arc, `inset` m before it, in the room's frame: { x, z, phi }
     *  -- phi its angle round the middle (the cylinder's), what faces it turned by. */
    pointAt(col, inset = 0) {
      const psi = arcPsi(1 - col / width);
      return { x: (r - inset) * Math.sin(psi), z: cz + (b - inset) * Math.cos(psi), phi: psi };
    },
    /** The panorama's pixel (x of its width, y of the 320 x 200 screen's rows) a ray in the room's frame (origin,
     *  direction: THREE.Vector3) meets on the arc -- or null. (An oval's: its depth squeezed to a circle's first.) */
    pixelAt(o, d) {
      const oz = (o.z - cz) / oval, dz = d.z / oval;
      const qa = d.x * d.x + dz * dz, qb = 2 * (o.x * d.x + oz * dz), qc = o.x * o.x + oz * oz - r * r;
      const disc = qb * qb - 4 * qa * qc;
      if (qa < 1e-9 || disc < 0) return null;
      const t = (-qb + Math.sqrt(disc)) / (2 * qa);
      if (t <= 0) return null;
      const x = o.x + d.x * t, z = oz + dz * t, y = o.y + d.y * t;
      const a = (((Math.atan2(x, z) - start) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);   // (the cylinder's angle from its start: right to left)
      if (a > theta) return null;
      const u = arcU(start + a);
      const px = (1 - u) * width, py = V.row0 + ((hi - y) / high) * V.rows;
      return px >= 0 && px < width && py >= V.row0 && py < V.row0 + V.rows ? { x: px, y: py } : null;
    },
    /** A layer on the arc, `k` cm before it (drawn in that order): { mesh, canvas (the panorama's width x its rows),
     *  g, tex } -- hidden, empty. */
    layer(k) {
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = V.rows;
      const t = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' });
      t.wrapS = wrap; t.repeat.x = -1; t.offset.x = 1;
      const m = mat({ map: t, transparent: true, depthWrite: false });
      const mesh = new THREE.Mesh(strip(0.01 * k), m);
      mesh.position.copy(arc.position); mesh.renderOrder = k; mesh.visible = false;
      group.add(mesh);
      return { mesh, canvas, g: canvas.getContext('2d'), tex: t };
    } };
  return group;
}

/** The Erlebniswelt's pillar's own lit material, in the corridor's way (the user's): the light worked out live -- the sun
 *  from where it is (`sun`, its strength `sunI`), the sky's fill above and the sea's below, a gloss -- then not a colour
 *  of its own but a step of a ramp of the cover's blues (PILLAR.ramp, dark to light), a 2 x 2 checkerboard where it falls
 *  between two -- as the corridor's blocks' bands -- fixed on its surface; no mirrored outlook. Its own shader: three.js's
 *  lights would light the corridor's materials too. */
export const PILLAR = {
  // (the cover's blues -- two more between the three darkest, their halves: the shaded side's steps finer, the user's)
  ramp: ['#121a4d', '#171f5a', '#1c2466', '#212c78', '#253489', '#2e3f9a', '#3e52ad', '#5a71c4', '#7f98dc', '#b4c6ee'],
  // (its pixels, the user's: square from the bottom up -- `size` m high along its surface, `cols` round it (8.2 cm at
  // 10 m); where it widens, wider -- and once wider than `grow` times their height, every 2 of them 3: their columns
  // meeting the narrower ones' every other one)
  pixel: { size: 0.08, cols: 768, grow: 1.5 },
  fill: [0.16, 0.30],
  skyward: 0.25,    // (how much brighter the side toward the sun's half of the sky is than the side away from it)
  dither: { chance: 0.35 },   // (how much of each pixel's threshold is chance, the rest a 4 x 4 Bayer's)   // (the light from below, the sea's, and from above, the sky's -- of the ramp, 0..1)
};
/** `shape(s)` { r, ny }: the pillar's radius and its normal's upward part at `s` m up its surface (its slope) -- the light
 *  worked out once a pixel, at its middle, as a lightmap with a texel a pixel (the snack machine's way): no pixel in two
 *  colours; its steps then the ramp's, dithered as the snack machine's (a 2 x 2 Bayer). `len` its surface's length. */
export function pillarMaterial(clip, shape = () => ({ r: 10, ny: 0 }), len = 200) {
  const ramp = PILLAR.ramp.map((h) => new THREE.Color(h));
  // (its shape along its surface, a texel every 2 cm: r, ny)
  const NS = Math.ceil(len / 0.02) + 1, tab = new Float32Array(NS * 4);
  for (let i = 0; i < NS; i++) { const q = shape((i * len) / (NS - 1)); tab[4 * i] = q.r; tab[4 * i + 1] = q.ny; }
  const W = 2048, H = Math.ceil(NS / W), data = new Float32Array(W * H * 4); data.set(tab);
  const shapeTex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType); shapeTex.needsUpdate = true;
  const u = { sun: { value: new THREE.Vector3(0, 1, 0) }, sunI: { value: 1 }, day: { value: 1 }, ramp: { value: ramp },
    pxH: { value: PILLAR.pixel.size }, cols: { value: PILLAR.pixel.cols }, grow: { value: PILLAR.pixel.grow }, fillLo: { value: PILLAR.fill[0] }, fillHi: { value: PILLAR.fill[1] },
    shapeTex: { value: shapeTex }, shapeN: { value: NS }, shapeW: { value: W }, shapeH: { value: H }, len: { value: len } };
  const n = ramp.length;
  const m = new THREE.ShaderMaterial({ uniforms: u, clipping: true, clippingPlanes: clip,
    vertexShader: `#include <common>
      #include <clipping_planes_pars_vertex>
      attribute float run;
      varying vec3 vP; varying float vS;
      void main() {
        #include <begin_vertex>
        #include <project_vertex>
        vP = position; vS = run;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <clipping_planes_pars_fragment>
      #define N ${n}
      uniform vec3 sun; uniform float sunI; uniform float day; uniform vec3 ramp[N];
      uniform mat4 modelMatrix;
      uniform float pxH; uniform float cols; uniform float grow; uniform float fillLo; uniform float fillHi;
      uniform sampler2D shapeTex; uniform float shapeN; uniform float shapeW; uniform float shapeH; uniform float len;
      varying vec3 vP; varying float vS;
      vec2 shapeAt(float s) { float i = clamp(floor(s / len * (shapeN - 1.0) + 0.5), 0.0, shapeN - 1.0);
        return texture2D(shapeTex, vec2((mod(i, shapeW) + 0.5) / shapeW, (floor(i / shapeW) + 0.5) / shapeH)).rg; }
      void main() {
        #include <clipping_planes_fragment>
        // (its pixel: the row by how far up its surface; its columns by the radius at the row's middle -- as many as keep
        // it no wider than grow times high, 2 to 3 each time; everything at the pixel's middle: one colour each)
        float row = floor(vS / pxH), sc = (row + 0.5) * pxH;
        vec2 q = shapeAt(sc); float r = q.x, ny = q.y, rad = sqrt(max(0.0, 1.0 - ny * ny));
        float n = cols; for (int i = 0; i < 8; i++) if (2.0 * PI * r / n > grow * pxH) n *= 1.5;
        float a = atan(vP.x, vP.z) + PI, col = floor(a / (2.0 * PI) * n), ac = (col + 0.5) / n * 2.0 * PI - PI;
        vec3 nn = normalize(mat3(modelMatrix) * vec3(sin(ac) * rad, ny, cos(ac) * rad)), l = normalize(sun);
        // (the light there: the sun's, the sky's fill above, the sea's below -- not where you look from: a lightmap's)
        float lit = max(dot(nn, l), 0.0) * sunI;
        float fill = mix(fillLo, fillHi, nn.y * 0.5 + 0.5) * (0.35 + 0.65 * day);
        // (and the sky's dome round it: brighter toward the sun's side of the sky, darker away from it -- the shaded side
        // a slow gradient round the pillar, not one flat step, the user's)
        vec2 hz = nn.xz, sz = l.xz;
        float toward = length(hz) > 1e-4 && length(sz) > 1e-4 ? dot(normalize(hz), normalize(sz)) : 0.0;
        fill += ${PILLAR.skyward.toFixed(3)} * (toward * 0.5 + 0.5) * day * (1.0 - min(1.0, lit * 1.5));   // (in the shade only: the sun's side as bright as before)
        float b = clamp(fill + lit * 0.7, 0.0, 1.0) * float(N - 1);
        // (to the ramp's steps, many mixes between two -- a 4 x 4 Bayer's 16 ratios, not the 2 x 2's 4 -- and some of each
        // pixel's own chance in it: the bands' edges not straight, the user's)
        float bx = mod(col, 4.0), by = mod(row, 4.0);
        float bay = 0.0;
        { float x = bx, y = by; float b0 = mod(x, 2.0), b1 = mod(y, 2.0), c0 = floor(x / 2.0), c1 = floor(y / 2.0);
          float s0 = b1 < 0.5 ? (b0 < 0.5 ? 0.0 : 2.0) : (b0 < 0.5 ? 3.0 : 1.0), s1 = c1 < 0.5 ? (c0 < 0.5 ? 0.0 : 2.0) : (c0 < 0.5 ? 3.0 : 1.0);
          bay = (4.0 * s0 + s1 + 0.5) / 16.0; }
        float rnd = fract(sin(dot(vec2(col, row), vec2(12.9898, 78.233))) * 43758.5453);
        float th = mix(bay, rnd, ${PILLAR.dither.chance.toFixed(3)});
        float k = clamp(floor(b + th), 0.0, float(N - 1));
        vec3 c = ramp[0];
        for (int i = 0; i < N; i++) if (float(i) == k) c = ramp[i];
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
 
  return m;
}

// -- the Erlebniswelt ----------------------------------------------------------------------------------------------
// The atrium: one picture, 1280 x 551 (erlebnis.all), its rows the atrium from E24 at the top to E10 at the bottom; a
// floor's view in the original 112 of its rows from the one its INIT names (`xe Y n`), scrolled round. In VR one tall
// room for every floor, only where you stand in it differing (the user's), built as the box cover has it (geometry
// first, the picture on it): a pillar in the middle, wider as it goes up; round it a glass cone, narrower as it goes
// up, the picture on it from inside -- see-through where it is sky, the outlook beyond, sea and sky all round the tower.
// You at the pillar's foot on your floor, looking out, the door you came in by in the pillar behind you.

// (the line round the decks along the pillar's foot -- on the floor, down the niches' sides, under each deck: grey, not
// black (0x030405 before) -- the lift doors' edges' grey, vr/baked.js LEAF_CAP -- the user's)
const SEAM_GREY = 0x555555;
export const ATRIUM = {
  // (the picture upright, 50 m round -- the user's: its 1280 columns round it, so 162 m high, E10..E24's 14 floors
  // about 11.6 m each; the tower round it ~340 m across at E10, ~290 m at E21 by its corridors' outer rings -- and
  // the glass upright outside it, the tower's upper part's radius: its lower part not seen, no lean -- the user's)
  picture: 50.0,          // m: the picture's radius
  glass: [52.0, 52.0],    // m: the glass's radius at the atrium's floor, at its top
  pillar: [10.0, 52.0],   // (at the top as wide as the glass: the whole of the upper tower's underside -- the user's)   // m: the pillar's (10 m, 20 m across: the upper tower on it, its lifts in it -- the user's)
  flare: { above: 3.0, power: 2.6 },   // (m over E21's lift doors it starts widening; how slowly at first)
  landing: 15.0,          // m: a landing round it at every floor the lift lets you out at, out to here (5 m wide)
  edge: 0.3,              // m: its edge, how thick
  // (the walkways: a corridor's floor -- 5.3 m between the kerbs' feet, its orange lines at those shares of the half
  // width -- kerbs `kerb` m high, their inner face at 45 degrees, a flat top `top` wide; `parts` long ones, a `joint`)
  // (the corridor's lift's opening: 2.5 x 3.0 m; its door `set` back into the pillar -- the cabin's front plate sliding
  // 2.65 m aside stays behind the pillar's face, 10 m round -- the niche as deep)
  // (h: as high as the corridor's -- its floor to the strip's foot, SECTION 2.72 + 0.40 = 3.12 m, the leaves' travel
  // reckoned on it: open, 2 cm of each still in sight, the left's top over the floor, the right's foot under the top;
  // at 3.0 the right one went up out of sight -- the user's)
  floorShade: { strip: 0.169 },   // (the middle stripe's half width, of the walkways' half width: the corridor's)
  liftDoor: { w: 2.5, h: 3.12, deep: 1.0, set: 0.8 },   // (the lift doors in the pillar: their opening, its niche's depth)
  kerbEntries: { face: 100, top: 99, side: 103, under: 102 },   // (face 100: next to the top's 99, and on no floor -- the floors' 96..99, 101..103, the user's)   // (the ledges' and kerbs' palette entries: the floor's own)
  pal: null,        // (palette 3's colours, set by vr/main.js before the first build)
  walk: { floor: 5.3, lines: [0.476, 0.596], kerb: 0.2, top: 0.2, parts: 6, joint: 0.1, first: 1.2 },   // (first: the inner part's shade)
  horizon: 90,            // the screen's row of the painting's eye height: the walkways' cels (steg.gra) narrow to it
  stand: 2.5,             // m: where you stand, out from the pillar -- the landing's middle (the user's)
  outlook: 200,           // m: the outlook's sphere (the camera's far plane 250)
};

/** The bushes' light score at a share of their pixels (its quantiles, measured on the rendered garden with the shader's
 *  `probe`: pairs of share, score -- between them straight). */
const LEAF_AT = [[0, -0.995], [0.05, 0.018], [0.1, 0.113], [0.15, 0.169], [0.2, 0.213], [0.3, 0.272], [0.4, 0.318], [0.5, 0.364],
  [0.6, 0.396], [0.66, 0.428], [0.7, 0.444], [0.75, 0.460], [0.8, 0.493], [0.85, 0.526], [0.9, 0.560], [0.95, 0.594], [0.97, 0.629],
  [0.99, 0.663], [1, 1.097]];   // (measured from E10: from above, along the path, across the garden -- 989k pixels)
const leafAt = (q) => { for (let i = 1; i < LEAF_AT.length; i++) if (q <= LEAF_AT[i][0]) { const [a, sa] = LEAF_AT[i - 1], [b, sb] = LEAF_AT[i]; return sa + ((q - a) / (b - a)) * (sb - sa); } return LEAF_AT[LEAF_AT.length - 1][1]; };
/** The Erlebniswelt's bottom a garden (the user's): soil, brown in six tones blended into each other in many shares, a
 *  little at random, in rings round the pillar -- square pixels about 17 cm, as the ring's; and on it bushes as the
 *  picture paints them, in rings: low ones round E10's landing, beds in 24 sectors, 12 great ones, two staggered
 *  rings, a dense row along the wall. `at(mesh, y)` puts a mesh at the pillar's middle; r0..r1 the soil, rIn the landing's edge
 *  (nothing under it), `paths` the angles of the walkways along the bottom (nothing on them, 3.6 m either side). */
function buildGarden(at, mat, y, r0, r1, rIn, paths) {
  const A_WALK_HALF = ATRIUM.walk.floor / 2 + ATRIUM.walk.top;   // (a walkway's half width, its kerbs' outsides)
  let seed = 20261123;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // (the soil: columns round it, rows out -- each pixel a tone from the gradient, dithered between its two nearest)
  const SOIL = ['#2e2117', '#3b2a1d', '#4a3524', '#5a412c', '#6b4f36', '#7d5e41'].map((h) => new THREE.Color(h));
  const cols = 1280, rows = Math.round((r1 - r0) / 0.17), c = document.createElement('canvas'); c.width = cols; c.height = rows;
  const g = c.getContext('2d'), im = g.createImageData(cols, rows);
  for (let j = 0; j < rows; j++) {
    const r = r0 + ((j + 0.5) * (r1 - r0)) / rows;
    for (let i = 0; i < cols; i++) {
      const a = (2 * Math.PI * i) / cols;
      // (furrows round it, every 3 m, swaying a little; lighter paths at the hedges' feet, darker in the beds, darker
      // toward the wall and the landing; and noise)
      let t = 0.5 + 0.16 * Math.sin((2 * Math.PI * r) / 3 + 0.9 * Math.sin(a * 6)) + 0.1 * Math.sin(a * 24 + r * 0.7);
      if (r > 18.0 && r < 18.9) t += 0.3; if (r > 43.8 && r < 45.0) t += 0.3;
      if (r > 19.3 && r < 27.5) t -= 0.18;
      t -= 0.25 * Math.max(0, 1 - (r1 - r) / 4) + 0.2 * Math.max(0, 1 - (r - rIn) / 3);
      t += (rnd() - 0.5) * 0.35;
      const f = Math.min(SOIL.length - 1.001, Math.max(0, t * (SOIL.length - 1))), k = Math.floor(f), col = SOIL[rnd() < f - k ? k + 1 : k];
      const o = (j * cols + i) * 4; im.data[o] = col.r * 255; im.data[o + 1] = col.g * 255; im.data[o + 2] = col.b * 255; im.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  const tex = texOf(c), segs = 256, ring = new THREE.RingGeometry(r0, r1, segs, 1, -Math.PI / 2, 2 * Math.PI);
  const uv = ring.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (i % (segs + 1)) / segs, 1 - Math.floor(i / (segs + 1)));
  const soil = new THREE.Mesh(ring, mat({ map: tex })); soil.rotation.x = -Math.PI / 2; at(soil, y);
  // (the plants: bushes as the picture paints them -- the user's: its greens, darker, dark masses speckled with leaves;
  // drawn by a shader -- each blob's surface pushed in and out by noise, its own (lumpy, no two alike), its leaves
  // the picture's pixels: space cut in cubes a picture's pixel wide, each cube one of the picture's bushes' colours --
  // by which way the surface faces (up lighter), how high in the bush, two scales of noise (leaves in clumps), each
  // cube's own -- in the picture's shares)
  // (the picture's bushes' colours in E10's view, rows 438..549, dark to light, and their shares there -- the user's;
  // not its grey-teal #2c3c3c, 16 %: purple specks among the greens, and partly the walls by them; nor its light grey
  // #5d7d5d and its two brightest greens: specks too, the user's --
  // each leaf's light, a score, cut at the shares' quantiles of it -- measured on these bushes: LEAF_AT)
  const LEAF = [['#000000', 13.8], ['#1c3c1c', 33.1], ['#2c3c1c', 19.0], ['#3c3c1c', 2.1], ['#2c4d1c', 4.4],
    ['#2c5d1c', 0.9], ['#3c5d1c', 1.8], ['#4d6d2c', 1.4], ['#3c6d1c', 0.7], ['#4d7d1c', 2.1]];
  const leafCols = LEAF.map(([h]) => new THREE.Color(h)), sum = LEAF.reduce((t, [, w]) => t + w, 0);
  const cum = LEAF.slice(0, -1).reduce((acc, [, w]) => [...acc, (acc.length ? acc[acc.length - 1] : 0) + w / sum], []);
  const thr = cum.map(leafAt);
  const blobGeo = new THREE.IcosahedronGeometry(1, 3).translate(0, 0.5, 0);
  const NOISE = `
    float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
                 mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
  const bushMat = new THREE.ShaderMaterial({
    uniforms: { leaf: { value: leafCols }, thr: { value: thr }, px: { value: 0.17 }, probe: { value: 0 } }, clipping: true, clippingPlanes: mat({}).clippingPlanes, side: THREE.FrontSide,
    vertexShader: `#include <common>
      #include <clipping_planes_pars_vertex>
      ${NOISE}
      varying vec3 vW; varying vec3 vN; varying float vH; varying vec3 vDir; varying vec3 vSeed; varying float vR;
      void main() {
        vec3 seed = vec3(0.0);
        #ifdef USE_INSTANCING
          seed = instanceMatrix[3].xyz;
        #endif
        vec3 dir = normalize(position - vec3(0.0, 0.5, 0.0));
        float n = vn(dir * 2.3 + seed * 0.37) * 0.55 + vn(dir * 5.1 + seed * 0.71) * 0.3;
        vec3 transformed = vec3(0.0, 0.5, 0.0) + dir * (0.72 + 0.62 * n);
        vH = transformed.y; vDir = dir; vSeed = seed; vR = 1.0;
        #ifdef USE_INSTANCING
          vR = length(instanceMatrix[0].xyz);
        #endif
        vec3 nrm = dir;
        #ifdef USE_INSTANCING
          nrm = normalize(mat3(instanceMatrix) * nrm);
        #endif
        vN = normalize(mat3(modelMatrix) * nrm);
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        vW = (modelMatrix * mvPosition).xyz;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <clipping_planes_pars_fragment>
      ${NOISE}
      uniform vec3 leaf[${LEAF.length}]; uniform float thr[${LEAF.length - 1}]; uniform float px; uniform float probe;
      varying vec3 vW; varying vec3 vN; varying float vH; varying vec3 vDir; varying vec3 vSeed; varying float vR;
      void main() {
        #include <clipping_planes_fragment>
        // (its pixels on the blob's own surface, square: rings a pixel tall from its top down, in each as many as make
        // them a pixel wide -- as the floor's round the pillar; each pixel one colour, its middle's)
        vec3 d = normalize(vDir), seed = floor(vSeed * 64.0 + 0.5) / 64.0;   // (its blob's own, rounded: interpolated, it
        // wavered a hair from pixel to pixel and the hash of it -- grain in the squares)
        float rad = floor(vR * 256.0 + 0.5) / 256.0;
        float nR = max(3.0, floor(PI * rad / px + 0.5)), ph = acos(clamp(d.y, -1.0, 1.0)), ri = min(nR - 1.0, floor(ph / PI * nR));
        float phc = (ri + 0.5) / nR * PI, nC = max(1.0, floor(2.0 * PI * rad * sin(phc) / px + 0.5));
        float th = atan(d.x, d.z) + PI, ci = min(nC - 1.0, floor(th / (2.0 * PI) * nC)), thc = (ci + 0.5) / nC * 2.0 * PI - PI;
        vec3 dc = vec3(sin(phc) * sin(thc), cos(phc), sin(phc) * cos(thc)), pc = seed + dc * rad;
        float h = h31(vec3(ri, ci, 3.0) + seed * 13.1), clump = vn(pc / (px * 2.6)), big = vn(pc / (px * 7.0));
        float L = 0.34 * clamp(dc.y, -0.4, 1.0) + 0.16 * clamp(0.2 + 0.9 * dc.y, 0.0, 1.0)
          + 0.30 * (clump - 0.5) + 0.18 * (big - 0.5) + 0.30 * (h - 0.5);
        if (probe > 0.5) { gl_FragColor = vec4(vec3(clamp((L + 1.0) / 2.5, 0.004, 1.0)), 1.0); return; }   // (the score itself: LEAF_AT measured it)
        vec3 c = leaf[0];
        for (int i = 0; i < ${LEAF.length - 1}; i++) if (L >= thr[i]) c = leaf[i + 1];
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const list = [];
  // (a blob only where all of it is clear: its noise pushes it out to 1.34 times its size -- off the walkways along the
  // bottom with their kerbs (2.85 m each side), out from under E10's landing, in from the wall; else bushes stood in
  // the path, through its deck, the user's)
  const clear = (x, z, rad) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, z);
    if (r - rad < rIn + 0.15 || r + rad > r1 - 2.2) return false;
    return paths.every((p) => { const d = a - p, along = r * Math.cos(d); return along < rIn - rad || Math.abs(r * Math.sin(d)) - rad > A_WALK_HALF + 0.1; });
  };
  const put = (x, z, sx, sy, sz) => { if (clear(x, z, 1.34 * Math.max(sx, sz))) list.push({ x, y, z, sx, sy, sz, rot: rnd() * Math.PI * 2 }); };
  /** A bush `size` m across (1.5 times that, nearer the picture's bushes -- the user's): three to six blobs, round its
   *  middle; how high each to how wide at random -- low and spread to tall and narrow, the user's. */
  const bush = (x, z, size0) => {
    const size = 1.5 * size0, n = 3 + Math.floor(rnd() * 4);
    put(x, z, size * 0.5, size * (0.22 + rnd() * 0.6), size * 0.5);
    for (let k = 0; k < n - 1; k++) {
      const q = rnd() * Math.PI * 2, d = size * (0.18 + rnd() * 0.32), sc = size * (0.24 + rnd() * 0.2);
      put(x + d * Math.sin(q), z + d * Math.cos(q), sc, sc * (0.45 + rnd() * 1.1), sc);
    }
  };
  const free = (r, a) => paths.every((p) => { const d = a - p, along = r * Math.cos(d); return along < rIn - 1 || Math.abs(r * Math.sin(d)) > 3.6; });
  const on = (r, a, f) => { if (r > rIn + 0.4 && free(r, a)) f(r * Math.sin(a), r * Math.cos(a)); };
  // (a row of low bushes round the landing)
  for (let r = 16.4, n = Math.round((2 * Math.PI * r) / 1.1), k = 0; k < n; k++) on(r, (2 * Math.PI * k) / n, (x, z) => bush(x, z, 1.1 + rnd() * 0.3));
  // (the beds: 24 sectors, a large bush in each, two smaller either side of it)
  for (let s = 0; s < 24; s++) {
    const a0 = ((s + 0.5) * 2 * Math.PI) / 24;
    on(23.4, a0, (x, z) => bush(x, z, 2.4 + rnd() * 0.5));
    for (const [dr, da] of [[-2.3, 0.9], [2.3, -0.9]]) { const r = 23.4 + dr; on(r, a0 + da / r * 1.6, (x, z) => bush(x, z, 1.4 + rnd() * 0.4)); }
  }
  // (12 great bushes between the beds and the shrubs)
  for (let k = 0; k < 12; k++) on(31.5, ((k + 0.5) * 2 * Math.PI) / 12, (x, z) => bush(x, z, 3.6 + rnd() * 0.8));
  // (two staggered rings, large and small in turn)
  for (const [r, n, off] of [[37, 40, 0], [40.5, 40, 0.5]]) for (let k = 0; k < n; k++) {
    const big = k % 2 === 0;
    on(r, ((k + off) * 2 * Math.PI) / n, (x, z) => bush(x, z, (big ? 2.0 : 1.3) + rnd() * 0.3));
  }
  // (a dense row along the wall, taller)
  for (let r = 47.4, n = Math.round((2 * Math.PI * r) / 1.4), k = 0; k < n; k++) on(r, (2 * Math.PI * k) / n, (x, z) => bush(x, z, 1.8 + rnd() * 0.5));
  // (and between the rings, at random -- more of the soil covered, less of a pattern: the user's -- bushes of all
  // sizes where none stands yet, a coarse grid of where they are)
  const taken = new Set(), key = (x, z) => `${Math.round(x / 1.2)},${Math.round(z / 1.2)}`;
  for (const p of list) taken.add(key(p.x, p.z));
  for (let t = 0; t < 9000; t++) {
    const r = Math.sqrt((rIn + 0.9) ** 2 + rnd() * ((r1 - 2.4) ** 2 - (rIn + 0.9) ** 2)), a = rnd() * 2 * Math.PI;
    on(r, a, (x, z) => { if (taken.has(key(x, z))) return; const sz = 0.9 + rnd() * rnd() * 2.6; bush(x, z, sz); taken.add(key(x, z)); });
  }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler();
  {
    const im2 = new THREE.InstancedMesh(blobGeo, bushMat, list.length);
    list.forEach((p, i) => {
      m4.compose(new THREE.Vector3(p.x, p.y, p.z), q4.setFromEuler(e.set(0, p.rot, 0)), new THREE.Vector3(p.sx, p.sy, p.sz));
      im2.setMatrixAt(i, m4);
    });
    im2.frustumCulled = false; at(im2, 0).position.y = 0;
  }
}

/** Aerial perspective -- far things paler, toward the horizon's colour, by their distance from the eye (the user's: a
 *  sense of scale, as AAA games do): `col` the horizon's colour (linear), set each frame by the sun (vr/main.js), `dist`
 *  m to fade 63 % -- the air far clearer, exaggerated: at 260 m a quarter. */
export const HAZE = { col: { value: new THREE.Color(0.6, 0.7, 0.8) }, dist: { value: 900 } };
const HAZE_DAY = new THREE.Color(0xb9cde0), HAZE_DAWN = new THREE.Color(0xd9a48c), HAZE_NIGHT = new THREE.Color(0x0b0e18);   // (linear from sRGB: THREE.Color takes hex as sRGB)
/** The haze's colour by the sun (`sun`: the outlook's, vr/fixtures.js skyNow) -- the horizon's: night's dark blue, dawn's
 *  rose, the day's pale blue. The Pier's, in the page and under the start's menu (vr/main.js, vr/sea.js). */
export function hazeBySun(sun) {
  const lit = THREE.MathUtils.smoothstep(sun.y, -0.15, 0.05), warm = 1 - THREE.MathUtils.smoothstep(sun.y, 0.0, 0.3);
  HAZE.col.value.copy(HAZE_DAY).lerp(HAZE_DAWN, warm * 0.8).lerp(HAZE_NIGHT, 1 - lit);
}
/** A material faded so (after any patch of its own: kept). */
export function hazePatch(m) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r);
    sh.uniforms.hazeCol = HAZE.col; sh.uniforms.hazeDist = HAZE.dist;
    sh.vertexShader = 'varying float vHazeD;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vHazeD = -mvPosition.z;');
    sh.fragmentShader = 'uniform vec3 hazeCol; uniform float hazeDist; varying float vHazeD;\n'
      + sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeCol, 1.0 - exp(-max(vHazeD, 0.0) / hazeDist));');
  };
  // (its program's key with the inner patch's in it: one key for all, three.js shared a program between materials of
  // different patches -- three.js keys a program by onBeforeCompile's text)
  const inner = prev ? (m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey() : String(prev)) : '';
  m.customProgramCacheKey = () => `haze|${inner}`;
  m.needsUpdate = true;
  return m;
}
/** The Erlebniswelt's haze -- the user's: by the height between a point and your eye only, its square, all of it at
 *  `range` m (some eight floors); toward a pale blue grey; never the outlook's sea and sky. `eyeY` (the world's) set
 *  each frame: vr/main.js. */
export const AHAZE = { eyeY: { value: 0 }, range: { value: 100 }, col: { value: new THREE.Color(0xb7c3d0) }, sky: { value: 1.0 },
  tint: { value: new THREE.Vector3(1, 1, 1) } };   // (tint: the original's by the hour, after the haze -- all of it, as its palette; vr/hourtint.js, vr/main.js)   // (sky: the outlook through it hazed as the picture where it shows -- all of it, from the lower floors, the user's --
// toward the same pale col, day and night: the Erlebniswelt lit)
const AHAZE_V = 'varying float vAHazeY;\n', AHAZE_F = 'uniform float aHazeEye; uniform float aHazeRange; uniform vec3 aHazeCol; uniform vec3 aHazeTint; varying float vAHazeY;\n';
const AHAZE_MIX = '{ float aq = clamp(abs(vAHazeY - aHazeEye) / aHazeRange, 0.0, 1.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, aHazeCol, aq * aq); gl_FragColor.rgb *= aHazeTint; }';
const ahazeUniforms = (u, tint = AHAZE.tint) => Object.assign(u, { aHazeEye: AHAZE.eyeY, aHazeRange: AHAZE.range, aHazeCol: AHAZE.col, aHazeTint: tint });
/** The rooms' tint by the hour -- the original's on its `.pic` pictures as they load (0EC8:3898, 43DA -> 70C4), the screen
 *  all of it so: here every material of a room (its picture, walls, floor, door), set while it shows one (vr/main.js) --
 *  (1, 1, 1) else. In the shader's linear terms. */
export const ROOM_TINT = { value: new THREE.Vector3(1, 1, 1) };
/** Every material under `root` multiplied by ROOM_TINT (once each; the Erlebniswelt's, tinted already, not): a
 *  ShaderMaterial in its own text before its colour space, the rest by their compile. Materials a room shares with the
 *  corridor -- its door seen from inside, a lift's parts -- tinted for good too, and meant so: ROOM_TINT is (1, 1, 1)
 *  whenever no room shows its picture, so the corridor looks as before; while one does, the original's whole palette is
 *  tinted, the corridor seen through the door with it. */
export function roomTint(root) {
  root.traverse((o) => {
    // (every 15 frames over a whole room: no array made an object -- [o.material].flat() was)
    const ms = o.material;
    if (Array.isArray(ms)) for (const m of ms) tintOne(m); else if (ms) tintOne(ms);
  });
}
function tintOne(m) {
  if (m.userData.ahazed || m.userData.rtinted || m.isRawShaderMaterial) return;
  m.userData.rtinted = true;
  if (m.isShaderMaterial) {
    if (!m.fragmentShader.includes('#include <colorspace_fragment>')) return;
    m.uniforms.rTint = ROOM_TINT;
    m.fragmentShader = 'uniform vec3 rTint;\n' + m.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor.rgb *= rTint;\n        #include <colorspace_fragment>');
    m.needsUpdate = true;
  } else {
    const prev = m.onBeforeCompile, inner = prev ? (m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey() : String(prev)) : '';
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r); sh.uniforms.rTint = ROOM_TINT;
      sh.fragmentShader = 'uniform vec3 rTint;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.rgb *= rTint;');
    };
    m.customProgramCacheKey = () => `rtint|${inner}`; m.needsUpdate = true;
  }
}
/** Every material under `root` hazed so (once each): a ShaderMaterial in its own text -- before its colour space, the
 *  colours linear -- the rest (MeshBasic's) by its compile; the outlook's (its sun) not.
 *  `keep(o)`: which objects' materials (default all); `tint`: the tint's uniform (default the Erlebniswelt's) -- its lift
 *  cabins' their own, untinted while you are in one (vr/main.js dressLiftDoors). */
export function atriumHaze(root, keep = () => true, tint = AHAZE.tint) {
  const done = new Set();
  root.traverse((o) => {
    if (!keep(o)) return;
    for (const m of [o.material].flat()) {
      if (!m || done.has(m) || m.userData.ahazed || m.uniforms?.sun?.value?.isVector3 && m.uniforms?.time) continue;   // (the outlook: OCEAN's)
      done.add(m); m.userData.ahazed = true;   // (once: the landings' views share their pillar's, their garden's -- ATRIUM_SHARED)
      if (m.isShaderMaterial) {
        if (!m.fragmentShader.includes('#include <colorspace_fragment>')) continue;
        ahazeUniforms(m.uniforms, tint);
        // (an instanced one -- the garden's bushes -- by its instance's place too)
        m.vertexShader = AHAZE_V + m.vertexShader.replace(/void main\(\) \{/, 'void main() {\n  #ifdef USE_INSTANCING\n  vAHazeY = (modelMatrix * instanceMatrix * vec4(position, 1.0)).y;\n  #else\n  vAHazeY = (modelMatrix * vec4(position, 1.0)).y;\n  #endif');
        m.fragmentShader = AHAZE_F + m.fragmentShader.replace('#include <colorspace_fragment>', `${AHAZE_MIX}\n        #include <colorspace_fragment>`);
        m.needsUpdate = true;
      } else if (m.isMeshBasicMaterial) {
        const prev = m.onBeforeCompile, inner = prev ? (m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey() : String(prev)) : '';
        m.onBeforeCompile = (sh, r) => {
          prev?.call(m, sh, r); ahazeUniforms(sh.uniforms, tint);
          sh.vertexShader = AHAZE_V + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vAHazeY = (modelMatrix * vec4(transformed, 1.0)).y;');
          sh.fragmentShader = AHAZE_F + sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\n  ${AHAZE_MIX}`);
        };
        m.customProgramCacheKey = () => `ahaze|${inner}`; m.needsUpdate = true;
      }
    }
  });
}
export const PIER = { w: 36, d: 21, h: 12, deck: 3, platform: 7, slabThick: 1, slab: 0.5, stand: 3.66, surfaces: 'pixel', palette: '5' };   // (surfaces 'pixel' the lit-from-the-sea paint, dithered -- 'random' each face its own colour, while the geometry was simplified: the user's, 2026-12-20)   // (palette 5, peach to dark brown -- first 12, lilac: the user's, 2026-12-20)   // (solid: each kind of surface one entry of it, no gradients yet)   // (surfaces: 'random' each its own colour, 'palette' by palette 12; palette: its corridor palette -- its door's)   // (1 m deeper, you 1 m further from the door: the user's; 16 cm more, 2026-12-21 -- in the middle between the platform's lines again, the outer moved 32 cm toward the edge)   // (m: as the box art's opening -- the user's)
/** The Pier (the user's; not the original's): a hall 36 m wide, 21 m deep, 12 m high, open to the sea on its
 *  south side and at its bottom -- the sea in it, the outlook's -- the door in its north wall, a platform along that wall at the corridor's floor, 3 m over the
 *  water, and on it one place, yours: where you come in. In a room's frame (you at the origin, eye `eye` over the
 *  platform, looking along -z, away from the door: south); `outlook(r)` the sea and sky beyond. Seen from the corridor
 *  through its door only -- a portal, as the atrium's: userData.portal { clip, doorway }, vr/main.js clipAtria. */
/** Every mesh under `root` coloured flat face by flat face: each plane (its normal and offset, to a centimetre, in
 *  `root`'s frame) a solid colour from a fixed seed, the same at every build -- the Pier's while it is built. */
function solidSurfaces(root, clip, toneOf = null) {   // (toneOf(normal, centre): a face's colour by what it is -- else one a plane, at random)
  const m = hazePatch(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, clippingPlanes: clip }));
  const colourOf = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  const pick = (key) => {
    if (!colourOf.has(key)) { let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
      colourOf.set(key, new THREE.Color().setHSL((h % 360) / 360, 0.55, 0.45 + ((h >>> 9) % 20) / 100)); }
    return colourOf.get(key);
  };
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), p = g.attributes.position, col = [];
    const toRoot = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    // (which way a face looks: away from its piece's middle -- every piece of the hall convex (boxes, prisms, wedges);
    // the triangles' own winding not to be trusted. A plane and a way: one colour -- the two sides of a cheek their own)
    g.computeBoundingBox(); const mid = g.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(toRoot), fc = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i).applyMatrix4(toRoot); b.fromBufferAttribute(p, i + 1).applyMatrix4(toRoot); c.fromBufferAttribute(p, i + 2).applyMatrix4(toRoot);
      n.subVectors(c, b).cross(b.clone().sub(a)).normalize();
      fc.copy(a).add(b).add(c).divideScalar(3);
      if (n.dot(fc.sub(mid)) < 0) n.negate();   // (outward)
      const key = `${n.x.toFixed(2)},${n.y.toFixed(2)},${n.z.toFixed(2)},${n.dot(a).toFixed(2)}`;
      const k = toneOf ? toneOf(n, a.clone().add(b).add(c).divideScalar(3)) : pick(key);   // (key: its outward normal and plane)
      col.push(k.r, k.g, k.b, k.r, k.g, k.b, k.r, k.g, k.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    o.geometry = g; o.material = m;
  });
}
/** The Pier's own paint, as the corridors' (vr/baked.js): its palette's entries (`pal` the uniform, filled from
 *  the loaded palette: setPalette), each face by its code -- set at build (`aEntry`: entryOf) -- placed on one ramp,
 *  LIT, by where it is, in squares of 3.2 cm in the face's own plane (the corridor's KIT_PX_ALONG), a 4 x 4 ordered
 *  dither between two neighbouring entries -- a quarter, half, three quarters of the next -- not a blend: the original's
 *  look. Far off, its squares under a screen pixel, the two blended -- no shimmer. `H` the hall's measures. */
const PIER_PX = 8.0 / 250;
// (the ceiling's two panels as the corridor's ceiling lamp -- the user's, 2026-12-21: its bands from the edge in
// (vr/corridorkit.js CEIL_BANDS: 109 its rim, 103, 101, 98, 97, 96 twice, then three of 38 and 96 in a checkerboard),
// its white 38 the rest; a corridor pixel `px` of the paint's squares -- 4, twice the foot strip's: the lamps far larger
// than the corridor's, the user's, 2026-12-21)
// (its warm bands greys now, lighter inward, its field near-white -- as the lift cabin's lamp (vr/baked.js BIG_CABIN.light):
// the rim the only colour left -- the user's, 2026-12-21; first the corridor's 103 101 98 97 96, 38/96, 38)
const LAMP = { bands: [[1, 109], [1, 22], [1, 25], [1, 28], [1, 31], [2, 33]], middle: 37, px: 4 };   // (no checkerboard between the bands and the field -- the user's, 2026-12-21)
function pierPixelMat(clip, pal, H) {
  const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, clippingPlanes: clip });
  const f = (v) => v.toFixed(4);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.fPal = pal; sh.uniforms.fSlot = H.big.slot; sh.uniforms.fBack = H.big.back; sh.uniforms.fFace = H.big.face; sh.uniforms.fPanel = H.big.panel; sh.uniforms.fSeg = H.big.seg; sh.uniforms.fLamp = H.big.lamp; sh.uniforms.fSideLamp = H.big.sideLamp;
    sh.vertexShader = 'attribute vec3 aN; attribute float aEntry; varying vec3 vFPos; varying vec3 vFN; varying float vFEntry;\n'
      + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFPos = position; vFN = aN; vFEntry = aEntry;');
    sh.fragmentShader = `uniform vec3 fPal[128]; uniform float fSlot; uniform float fBack; uniform float fFace; uniform vec2 fPanel; uniform vec4 fSeg[5]; uniform vec4 fLamp[2]; uniform vec4 fSideLamp[2]; varying vec3 vFPos; varying vec3 vFN; varying float vFEntry;
const float BAY[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
const int PANEL[3] = int[3](50, 52, 54);   /* (the door wall's five panels, top to bottom: blue, deeper blue, blue-violet -- the user's, 2026-12-21) */
const int LIT[15] = int[15](96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 109, 110, 111, 62, 63);   /* (palette 5, lit to shadow: peach to brown, then violet to navy -- darker all along; 14, the mauve-brown, not: a grey band between) */
` + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
  /* (lit from the sea -- the user's, 2026-12-20: one light, one ramp, LIT, dithered, no bands. By height -- lightest under
     the ceiling -- and by depth: the front in the browns (0..9 down its height), the back -- the door wall -- in the
     violets and navies (10..14), the hall between them a mix of the two, along the ramp; the ceiling, in shadow, its dark
     end -- brown over the front, navy over the back; the chamfers 1 darker than a wall there; the cuts toward black:
     their backs black, their sides the wall's colour dithered three quarters black; the platform's top one warm brown) */
  float h = clamp((vFPos.y - ${f(H.wet)}) / ${f(H.high)}, 0.0, 1.0);          /* (up the hall: 0 at the water) */
  float d = clamp((vFPos.z - ${f(H.zS)}) / (fFace - ${f(H.zS)}), 0.0, 1.0);    /* (in: 0 at the open side, 1 at the door wall) */
  float wall = mix(9.0 * (1.0 - h), 10.0 + 4.0 * (1.0 - h), d);
  float fe = vFEntry, t = -1.0, dark = 0.0; bool pan = false;
  bool halfBlack = fe > 999.5; if (halfBlack) fe -= 1000.0;   /* (a cut's wall: its face's entry, half black -- below) */       /* (t: a place on LIT; fe >= 0 an entry as it is; dark: toward black) */
  if (fe < -0.5 && fe > -1.5) t = wall;                                       /* (a wall's face, the platform's) */
  else if (fe < -3.5 && fe > -4.5) { t = wall; dark = 0.75; }                  /* (a cut's sides) */
  else if (fe < -4.5 && fe > -5.5) t = wall + 1.0;                            /* (the chamfers) */
  else if (fe < -5.5 && fe > -6.5) t = wall;                                  /* (the door wall's face) */
  else if (fe < -7.5 && fe > -8.5) t = mix(8.0, 13.0, d);                     /* (the ceiling) */
  else if (fe < -10.5 && fe > -11.5) {                                        /* (the platform's top: its lines, the stripe into the door) */
    float z = vFPos.z, x = vFPos.x; fe = ${H.deck ? 56 : 0}.0;
    ${H.deck ? `float w = min(min(fFace - z, ${f(H.deck.xw)} - abs(x)), z - ${f(H.deck.kerb)});   /* (from the door wall, a side wall or the ledge along the edge, the nearest: its foot's strip, a rectangle round the platform -- the user's, 2026-12-21 -- the door wall's fitted face, fFace, not zN: 22 cm before it, its strip was that much narrower than the side walls') */
    ${H.deck.foot.slice().reverse().map(([end, e]) => `if (w < ${f(end)}) fe = ${e}.0;`).join(' ')}
    if (((z > ${f(H.deck.a[0])} && z < ${f(H.deck.a[1])}) || (z > ${f(H.deck.b[0])} && z < ${f(H.deck.b[1])})) && abs(x) < ${f(H.deck.x1)}) fe = 78.0;
    if (abs(x) >= ${f(H.deck.x0)} && abs(x) < ${f(H.deck.x1)} && z > ${f(H.deck.a[0])} && z < ${f(H.deck.b[1])}) fe = 78.0;   /* (the lines' ends joined before the side walls: a rectangle) */
    if (abs(x) < ${f(H.deck.dx)} && z >= ${f(H.deck.b[0])} && z < ${f(H.deck.z1)}) {
      float u = (z - ${f(H.deck.b[1])}) / ${f(H.deck.z1 - H.deck.b[1])};
      fe = 78.0;
      ${H.deck.cut.slice(0, -1).map(([u, e], k) => `if (u >= ${f(u)}) fe = ${H.deck.cut[k + 1][1]}.0;`).join(' ')}
    }` : ''}
  }
  else if (fe < -11.5 && fe > -13.5) {                                       /* (a ceiling panel, a side wall's: the corridor's ceiling lamp -- CEIL_BANDS) */
    bool side = fe < -12.5;   /* (a side wall's: in its plane z, y; the ceiling's x, z) */
    vec2 p = side ? vFPos.zy : vFPos.xz;
    /* (across, then along the hall -- the ceiling's x, z; a side wall's y, z: fSideLamp y0 y1 z0 z1 -- the nearer of the two by the second) */
    vec4 A = side ? fSideLamp[0] : fLamp[0], B = side ? fSideLamp[1] : fLamp[1];
    vec2 pp = side ? vec2(p.y, p.x) : p;
    vec4 L = abs(pp.y - 0.5 * (B.z + B.w)) < abs(pp.y - 0.5 * (A.z + A.w)) ? B : A;
    float d = min(min(pp.x - L.x, L.y - pp.x), min(pp.y - L.z, L.w - pp.y)) / ${(PIER_PX * LAMP.px).toFixed(6)};
    vec2 g = floor(p / ${PIER_PX.toFixed(6)});
    fe = ${LAMP.middle}.0;
    ${(() => { let at = 0; return LAMP.bands.map(([n, e]) => { at += n; return `if (d < ${at.toFixed(1)}) fe = ${Array.isArray(e) ? `(mod(g.x + g.y, 2.0) < 0.5 ? ${e[0]}.0 : ${e[1]}.0)` : `${e}.0`};`; }).reverse().join(' '); })()}
  }
  else if (fe < -9.5) { pan = true; t = 0.0; }                                /* (the door wall's panels: PANEL, top down -- below, on their own squares) */
  else if (fe < -8.5) t = 14.0;                                               /* (under the platform) */
  else if (fe < -0.5) fe = 0.0;                                               /* (a cut's back: black) */
  vec3 col = fPal[int(fe + 0.5)];
  if (t >= 0.0) {
    t = clamp(t, 0.0, pan ? 2.0 : 14.0);
    vec3 an = abs(vFN);
    vec2 q = (an.x > 0.7 ? vFPos.zy : an.y > 0.7 ? vFPos.xz : vFPos.xy) / ${PIER_PX.toFixed(6)};
    if (pan) {
      /* (a panel's squares fitted to it -- the user's, 2026-12-21: across, a whole number of them from groove to groove
         (fSeg: x0, x1, n), up, a whole number from the outline's foot to its top (fPanel: y0, y1; its count in fSeg[0].w);
         each row one place on the gradient, its middle's: the dither's rows on the panel's) */
      vec4 sg = fSeg[0];
      for (int k = 1; k < 5; k++) if (vFPos.x >= fSeg[k].x) sg = fSeg[k];
      float ny = fSeg[0].w;
      q = vec2((vFPos.x - sg.x) / (sg.y - sg.x) * sg.z, (vFPos.y - fPanel.x) / (fPanel.y - fPanel.x) * ny);
      t = 2.0 * (1.0 - clamp((floor(q.y) + 0.5) / ny, 0.0, 1.0));
    }
    float fr = floor(fract(t) * 4.0) / 4.0;        /* (a quarter, half, three quarters of the next) */
    int i0 = int(floor(t)), i1 = min(i0 + 1, pan ? 2 : 14);
    vec3 cA = fPal[pan ? PANEL[i0] : LIT[i0]], cB = fPal[pan ? PANEL[i1] : LIT[i1]];
    vec2 g = floor(q); float b = BAY[int(mod(g.y, 4.0)) * 4 + int(mod(g.x, 4.0))] / 16.0;
    float w = max(fwidth(q.x), fwidth(q.y));
    /* (from the dither to the blend over a range of square sizes, not at one -- a hard line across a wall seen at a slant
       where it switched at 0.6, the user's, 2026-12-21) */
    float sm = smoothstep(0.4, 0.8, w);
    col = mix(b < fr ? cB : cA, mix(cA, cB, fr), sm);
    if (dark > 0.0) col = mix(fract(b + 0.53125) < dark ? fPal[0] : col, mix(col, fPal[0], dark), sm);   /* (black over it, dithered: the threshold shifted, not the ramp's pattern) */
  }
  if (halfBlack) col = pow(pow(col, vec3(1.0 / 2.2)) * 0.5, vec3(2.2));   /* (half way to black as the screen shows it: in its gamma) */
  vec4 diffuseColor = vec4(col, opacity);`);
  };
  m.customProgramCacheKey = () => 'pierPixel|lit';
  return hazePatch(m);
}
/** Every mesh under `root` made the pixel paint's: its geometry in `root`'s frame (its own transform baked in, then
 *  none), each triangle its outward normal (`aN`: away from its piece's middle -- every piece convex) and its role
 *  (`aRole`: roleOf(normal, centre)), `mat` on it. */
function pixelSurfaces(root, mat, roleOf, entryOf = () => 0) {   // (entryOf(role, middle, normal): a face's one palette entry, the solid look)
  // (a face: a plane and the way it looks, on one piece -- each box its own faces, their role and entry by their middle,
  // area-weighted: the hall's sections each their colours, its pieces built along them)
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), fc = new THREE.Vector3();
  const meshes = []; root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const faces = new Map(), work = [];
  for (const o of meshes) {
    const toRoot = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), toParent = new THREE.Matrix4().copy(o.parent.matrixWorld).invert().multiply(root.matrixWorld);
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(toRoot);
    g.computeBoundingBox(); const mid = g.boundingBox.getCenter(new THREE.Vector3());
    const p = g.attributes.position, tris = [];
    for (let i = 0; i < p.count; i += 3) {   // (each triangle's way out -- away from its piece's middle, every piece convex -- and its face)
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      n.subVectors(c, b).cross(b.clone().sub(a)); const area = n.length() / 2; n.normalize(); fc.copy(a).add(b).add(c).divideScalar(3);
      if (n.dot(fc.clone().sub(mid)) < 0) n.negate();
      const key = `${o.id}|${n.x.toFixed(2)},${n.y.toFixed(2)},${n.z.toFixed(2)},${n.dot(a).toFixed(2)}`;   // (a piece's face: its own colour -- by where the piece is, the user's, 2026-12-20)
      if (!faces.has(key)) faces.set(key, { n: n.clone(), sum: new THREE.Vector3(), area: 0 });
      const F = faces.get(key); F.sum.addScaledVector(fc, area); F.area += area;
      tris.push(key);
    }
    work.push({ o, g, tris, toParent });
  }
  for (const F of faces.values()) { F.mid = F.sum.divideScalar(Math.max(F.area, 1e-9)); F.role = roleOf(F.n, F.mid); F.entry = entryOf(F.role, F.mid, F.n); }
  for (const { o, g, tris, toParent } of work) {
    const role = [], nn = [], entry = [];
    for (const key of tris) { const F = faces.get(key); for (let k = 0; k < 3; k++) { role.push(F.role); nn.push(F.n.x, F.n.y, F.n.z); entry.push(F.entry); } }
    g.setAttribute('aRole', new THREE.Float32BufferAttribute(role, 1)); g.setAttribute('aN', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aEntry', new THREE.Float32BufferAttribute(entry, 1));
    g.deleteAttribute('color');
    o.geometry.dispose(); o.geometry = g; o.material = mat;
    o.matrix.copy(toParent); o.matrix.decompose(o.position, o.quaternion, o.scale);   // (its place now root's own, under its parent)
  }
}
export function buildPierView(eye, outlook, water) {
  const F = PIER, group = new THREE.Group(), foot = -eye, wet = foot - F.deck, top = wet + F.h;
  const zN = F.stand - 0.1, zS = zN - F.d, xW = -F.w / 2, xE = F.w / 2;   // (its north wall just in front of the door's plane)
  const zL = zN - 0.8;   // (the back section built once up to here, its last strip -- the shadow gap against the door wall in it -- with the door wall as it is fitted: backStrip)
  const clip = [0, 1, 2, 3, 4].map(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e9));
  const doorway = { x0: -1.35, x1: 1.35, y0: foot - 0.05, y1: foot + 3.15, z: F.stand };
  const mat = (c) => { const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, clippingPlanes: clip }); return hazePatch(m); };   // (far off, hazed)
  const box = (x0, x1, y0, y1, z0, z1, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); group.add(b); return b; };
  // (its colours -- the user's: the side walls brown; the ceiling brown by the water, lit there, turning blue, grey,
  // purple toward the north wall; the north wall in those; the platform's concrete -- each box's vertices coloured by
  // where they are, `paint(x, y, z)`)
  const C = (h) => new THREE.Color(h);
  const BROWN = [C(0x5a3d29), C(0x6e4a31), C(0x83593a)], NORTH = [C(0x4b5a74), C(0x5c5f73), C(0x5e5470), C(0x535a66)];
  const lerp3 = (cs, t) => { const f = Math.max(0, Math.min(1, t)) * (cs.length - 1), i = Math.min(cs.length - 2, Math.floor(f)); return cs[i].clone().lerp(cs[i + 1], f - i); };
  const vmat = mat(0xffffff); vmat.vertexColors = true;
  const pbox = (x0, x1, y0, y1, z0, z1, paint) => {
    // (in metre steps, its colours at each: the same height the same colour on any box -- corners only, a box's own
    // blend from bottom to top, the stops between lost: a lighter strip over the door, the user's)
    const seg = (a) => Math.max(1, Math.min(64, Math.ceil(Math.abs(a))));
    const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, seg(x1 - x0), seg(y1 - y0), seg(z1 - z0)), vmat);
    b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); group.add(b);
    const g = b.geometry, p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) { const c = paint(p.getX(i) + b.position.x, p.getY(i) + b.position.y, p.getZ(i) + b.position.z); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return b;
  };
  const toN = (z) => (z - zS) / (zN - zS);   // (0 at the open side, 1 at the north wall)
  const sidePaint = (x, y, z) => lerp3(BROWN, 0.25 + 0.6 * (1 - toN(z)) * Math.max(0, (y - wet) / F.h));   // (lighter up by the water's lights)
  const ceilPaint = (x, y, z) => { const t = toN(z); return t < 0.3 ? lerp3(BROWN, 1 - t / 0.3 * 0.6) : BROWN[1].clone().lerp(lerp3(NORTH, (t - 0.3) / 0.7), Math.min(1, (t - 0.3) / 0.35)); };
  const northPaint = (x, y) => lerp3(NORTH, 1 - (y - below) / (top - below));
  const deckM = mat(0x6b6e72);
  const T = 0.5, below = wet;   // (the door wall 50 cm thick, the walls down to the water: the sea's own under them -- no water of its own in it, the user's)
  const WALL = 2, zBack = F.stand + 0.65;   // (the side walls and ceiling 2 m thick -- below; the door wall's back, past the door's plane)
  // (the area round the door, m: outlined by grooves (deep: theirs), its top corners at a slant 2 down, 4 along (first 1.25 by 2.5); frame: the gap
  // between the doorway and the groove round it)
  const RECESS = { deep: 0.1, frame: 0.1, cornerDown: 2, cornerIn: 4, side: 2, from: 4.5, under: 2, blocks: { gap: 2, wide: 5 } };   // (blocks: where the blocks were, their grooves -- from the doorway, first 4 m)
  // (the north wall, the door through it: round the doorway, its reveal on to the door's plane)
  // (its north wall round the door's opening -- the door's own outline, the corridor's door mirrored in: fitted when you
  // come in, placeRoom -- `fitDoor(half, top)`; till then the doorway's)
  const zw = F.stand - 0.01, north = new THREE.Group(); group.add(north);   // (from its face on to just short of the door's plane: not into the corridor)
  // (`back`: where the wall's face is -- the door's front: it in the wall, flush, no slit round it: the user's)
  let backStrip = null;                  // (the back section's last strip, with the door wall: below)
  let onFace = null;                     // (the screen before the wall: on its face, wherever fitDoor puts it)
  // (each face's colour from palette 12 -- the user's, 2026-12-17, the picture's lilac: walls, the door wall's face and
  // the open side's ends wall mid; all that is set back -- grooves, the slot, the area round the door, their sides --
  // wall dark; the ceiling darker than the walls, the chamfers lighter, the platform's top lighter still, its face darker)
  const P12 = { light: C(0xebd2ff), mid: C(0x866192), dark: C(0x55414d) };
  const TONE = { wall: P12.mid, cut: P12.dark, ceiling: P12.mid.clone().lerp(P12.dark, 0.3), chamfer: P12.mid.clone().lerp(P12.light, 0.15),
    deck: P12.mid.clone().lerp(P12.light, 0.35), deckFace: P12.mid.clone().lerp(P12.dark, 0.35) };
  let faceZ = zN, area = null;   // (area: the door wall's outlined area -- its five panels: fitDoor)
  const fPal = { value: Array.from({ length: 128 }, () => new THREE.Color()) };   // (its palette's first 128 entries: setPalette)
  const big = { slot: { value: -1e9 }, back: { value: 1e9 }, face: { value: 1e9 }, panel: { value: new THREE.Vector2(0, 1) }, seg: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4(0, 1, 1, 1)) }, lamp: { value: [0, 1].map(() => new THREE.Vector4(0, 0, 0, 0)) }, sideLamp: { value: [0, 1].map(() => new THREE.Vector4(0, 0, 0, 0)) } };   // (the hall's sections: the slot's middle, the upright groove's, the door wall's face)
  // (the platform as the Erlebniswelt's landings -- the user's, 2026-12-21: two orange lines along it either side of where
  // you stand, as far from it as the corridor's from its middle (ATRIUM.walk.lines: their shares of its half width), a
  // ledge along its edge (ATRIUM.walk.kerb high, .top wide: upright, a flat top), and the corridor's stripe from the inner
  // line into the door, brighter toward it (DOOR_LINE's entries by their share of its length) -- on the paint's squares)
  const DECK_LINE = { half: ATRIUM.walk.floor / 2, lines: ATRIUM.walk.lines, door: 0.32, kerb: ATRIUM.walk.kerb, top: ATRIUM.walk.top,
    ramp: [[16, 78], [4, 79], [5, 81], [2, 82], [3, 85]],   // (the corridor's door stripe: pixels, entry -- from the line to the door)
    end: 1.4,   // (the rectangle's ends from the side walls -- the user's, 2026-12-21)
    apart: 0.16,   // (each line 16 cm further from you than the corridor's: the outer 32 cm nearer the edge, you 16 cm out with it -- F.stand -- the user's, 2026-12-21)
    // (the strip along the door wall's foot, turning in the corners and on along the side walls to the edge (the user's, 2026-12-21), as the corridor's along its walls (vr/corridorkit.js FOOT_LINES): from the
    // wall in, its pixels' count and entry -- the corridor's floor ramp's (96..108, its floor 103) moved onto the
    // platform's blues (its floor 56: an entry 47 less) -- a corridor pixel two of the paint's squares; the user's, 2026-12-21)
    foot: [[1, 61], [1, 56], [1, 54], [2, 49], [1, 50], [3, 51], [1, 52], [1, 54]], footPx: 2 };
  const snapPx = (v) => Math.round(v / PIER_PX) * PIER_PX;
  const deck = (() => {
    const D = DECK_LINE, lw = snapPx((D.lines[1] - D.lines[0]) * D.half), mid = snapPx(((D.lines[0] + D.lines[1]) / 2) * D.half);
    const near0 = snapPx(mid - lw / 2) + snapPx(D.apart), far0 = near0 + lw;   // (a line's edges from you: the near one, the far)
    const total = D.ramp.reduce((t, [n]) => t + n, 0); let cum = 0;
    let at = 0; const foot = D.foot.map(([n, e]) => [(at += n * D.footPx * PIER_PX), e]);   // (each line's end from the wall, its entry)
    // (the lines not into the side walls but joined before them, a rectangle -- the user's, 2026-12-21: its ends 1.4 m
    // from the walls, as wide as the lines)
    const x1 = snapPx(xE - D.end), x0 = x1 - lw;
    return { a: [-far0, -near0], b: [near0, far0], x0, x1, xw: xE, kerb: zN - F.platform + D.top, dx: snapPx(D.door / 2), z0: far0, z1: zN, edge: zN - F.platform, foot,
      cut: D.ramp.map(([n, e]) => [(cum += n) / total, e]) };
  })();
  const pixMat = pierPixelMat(clip, fPal, { big, wet, high: F.h, zS, deck });
  const near = (u, v) => Math.abs(u - v) < 5e-3;   // (5 mm: the platform's edge strip 2 mm before its face)
  // (each face's role for the pixel paint (pierPixelMat) -- what it is by its plane and the way it looks)
  const roleOf = (n, c) => {
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z), lip = c.y > top - W2.down - 0.01;
    // (the platform's ledge: its top, its faces -- the one toward the sea on as the platform's face)
    if (c.y > foot - 0.01 && c.y < foot + DECK_LINE.kerb + 0.01 && c.z > deck.edge - 0.01 && c.z < deck.edge + DECK_LINE.top + 0.01) {
      if (n.y > 0.99) return 12;
      if (n.z < -0.99) return 9;
      if (n.y > -0.99) return 13;
    }
    if (ax > 0.99) return near(Math.abs(c.x), xE) || Math.abs(c.x) > xE + WALL - 0.01 ? 0 : Math.abs(c.x) > xE - 0.5 ? 1 : 4;   // (a wall's face, inside or out; set back in it; a cut's side)
    if (ay > 0.99) {
      if (near(c.y, top)) return 5;
      if (near(c.y, foot) && n.y > 0) return 8;
      if (near(c.y, foot - F.slabThick) && n.y < 0) return 10;
      if (c.y > top && n.y < 0) return 6;                       // (the ceiling set back)
      if (n.y < 0 && near(c.y, top - RECESS.under) && c.z > faceZ - 0.01) return 11;   // (the area round the door: its top edge, a warm rim)
      return n.y < 0 ? 2 : 3;
    }
    if (az > 0.99) {
      if (near(c.z, faceZ) || near(c.z, zS)) return 0;
      if (near(c.z, zN - F.platform)) return 9;
      if (c.z > faceZ + 0.01 && n.z < 0) return 1;              // (the door wall set back)
      return 4;
    }
    if (az < 0.01 && c.z < zN - 0.5 && lip && Math.abs(c.z - big.back.value) < GROOVE.high / 2 - 0.01) return 1;
    if (az < 0.01 && lip && Math.abs(c.z - (faceZ - GROOVE.high / 2)) < GROOVE.high / 2 - 0.01) return 1;   // (the shadow gap up the chamfer: its back)   // (the upright groove up the chamfer: its back, as the wall's -- black)
    if (az < 0.01 && c.z < zN - 0.5 && lip) return 7;           // (a chamfer)
    return n.y < -0.2 ? 2 : n.y > 0.2 ? 3 : 4;
  };
  // (each face one solid entry of palette 5 -- the user's, 2026-12-20: by the hall's section it is in -- before the slot
  // (F), from it to the upright grooves (M), past them (B), the door wall (D) -- the front brown, the back purple, the
  // door wall blue; each kind of surface its own value in it. A cut's end black, its walls the face it is cut into half black
  // it is cut into)
  // (the front and middle grey now, as the back round its panels -- brighter upward (wall, chamfer +3, ceiling +2) and
  // outward (each section +2 on the one behind it) -- the user's, 2026-12-21; first browns, front 99 101 104, middle 101 103 105)
  const SECT = { F: { wall: 19, chamfer: 22, ceil: 24 }, M: { wall: 17, chamfer: 20, ceil: 22 }, B: { wall: 109, chamfer: 110, ceil: 111 } };
  const DOOR = 12, DECK = 56, DECKFACE = 59, KERB_TOP = 54, KERB_FACE = 58;   // (DECK: the shader's own, deck)   // (DOOR: the door wall round its panels, grey -- the user's, 2026-12-21; first blue, 53, then 20, 18)
  const sectOf = (z) => SECT[z < big.slot.value ? 'F' : z < big.back.value ? 'M' : 'B'];
  // (a point of the door wall's face in its panels -- inside the outlined area, not the frame round the door nor a top
  // corner outside its slant -- the user's, 2026-12-21: there a gradient, blue to blue-violet down them (the shader's
  // PANEL, -10); the wall round them DOOR)
  // (the side walls past the upright groove: their face round the band's and the two panels' outlines -- below the band,
  // between and round the panels -- entry 15; inside the outlines the section's own -- the user's, 2026-12-21. `inside`
  // the outlines' insides, z0 z1 y0 y1: the side walls' build)
  const SIDE_FRAME = 15, SIDE_BAND = 13, sideInside = [];   // (SIDE_BAND: the band's inside, a step darker than its frame -- set back, the user's, 2026-12-21; first the section's purple, 109)
  // (and there the chamfer over it entry 18, the ceiling round its two panels' outlines 20 -- the user's, 2026-12-21;
  // `ceilInside` the panels' insides, x0 x1 z0 z1: the ceiling's build)
  const BACK_CHAMFER = 18, CEIL_FRAME = 20, ceilInside = [];
  const doorFace = (x, y) => {
    const A = area;
    if (!A || x <= A.x0 || x >= A.x1 || y <= A.y0 || y >= A.y1) return false;
    if (x > A.frame.x0 && x < A.frame.x1 && y < A.frame.y1) return false;
    const out = (cx, sx) => -A.CD * sx * (x - cx) + A.CI * (y - (A.y1 - A.CD)) > 0;   // (past a top corner's slant, toward its corner)
    return !((x < A.x0 + A.CI && out(A.x0, 1)) || (x > A.x1 - A.CI && out(A.x1, -1)));
  };
  // (a cut's walls: the face it is cut into blended half with black -- the user's, 2026-12-21: first that face's entry a few
  // darker, darker(); the shader's, its code 1000 on: the entry, then halved in its gamma)
  const half = (e) => 1000 + e;
  const panelAt = (y) => { const u = (y - big.panel.value.x) / (big.panel.value.y - big.panel.value.x); return u > 2 / 3 ? 50 : u > 1 / 3 ? 52 : 54; };   // (the door panels' gradient there, by thirds: PANEL's)
  const entryOf = (role, c, n) => {
    const S = sectOf(c.z);
    if (role === 1 || role === 6) return 0;                                             // (a cut's end)
    if (role === 10) return 63;                                                          // (under the platform)
    if (role === 8) return -11;                                             // (the platform's top: its lines -- the shader's, on DECK)
    if (role === 12) return KERB_TOP;
    if (role === 13) return KERB_FACE;
    if (role === 9) return DECKFACE;
    if (role === 5 && ceilInside.some((q) => c.x > q.x0 && c.x < q.x1 && c.z > q.z0 && c.z < q.z1)) return -12;   // (a ceiling panel: the lamp -- the shader's)
    if (role === 5 && c.z > big.back.value && !ceilInside.some((q) => c.x > q.x0 && c.x < q.x1 && c.z > q.z0 && c.z < q.z1)) return CEIL_FRAME;
    if (role === 5) return S.ceil;
    if (role === 7 && c.z > big.back.value) return BACK_CHAMFER;
    if (role === 7) return S.chamfer;
    if (role === 0 && Math.abs(n.z) > 0.99 && near(c.z, faceZ)) return doorFace(c.x, c.y) ? -10 : DOOR;
    if (role === 0 && Math.abs(n.x) > 0.99 && sideInside.some((q) => q.lamp && c.z > q.z0 && c.z < q.z1 && c.y > q.y0 && c.y < q.y1)) return -13;   // (a side wall's panel: the lamp -- the shader's)
    if (role === 0 && Math.abs(n.x) > 0.99 && c.z > big.back.value && !sideInside.some((q) => c.z > q.z0 && c.z < q.z1 && c.y > q.y0 && c.y < q.y1)) return SIDE_FRAME;
    const inBand = (z, y) => sideInside.some((q) => !q.lamp && z > q.z0 && z < q.z1 && y > q.y0 && y < q.y1);
    if (role === 0 && Math.abs(n.x) > 0.99 && inBand(c.z, c.y)) return SIDE_BAND;
    if (role === 0) return S.wall;
    // (a cut's walls: the face it is cut into -- the ceiling, the door wall, a side wall -- half black)
    // (the piece it belongs to -- behind it, against its way out -- and that piece's colour, half black: the ceiling round its
    // lamps, a lamp's (its rim's, 109), a chamfer's end, a side wall's frame, band or lamp -- the user's, 2026-12-21: the
    // back's cut walls were its old purple's)
    const bx = c.x - n.x * 0.05, by = c.y - n.y * 0.05, bz = c.z - n.z * 0.05, B = sectOf(bz), back = bz > big.back.value;
    if (c.y > top - 0.005) return ceilInside.some((q) => bx > q.x0 && bx < q.x1 && bz > q.z0 && bz < q.z1) ? half(109) : half(back ? CEIL_FRAME : B.ceil);
    if (Math.abs(n.z) > 0.99 && c.y > top - W2.down - 0.01 && Math.abs(c.x) > xE - W2.in - 0.01 && c.z < faceZ - 0.005) return half(back ? BACK_CHAMFER : B.chamfer);   // (a chamfer's end)
    // (on the door wall: the piece the wall belongs to -- behind it, against its way out -- a panel's (its gradient's
    // entry at that height, panelAt) or the wall's)
    if (c.z > faceZ - 0.005) return doorFace(c.x - n.x * 0.05, c.y - n.y * 0.05) ? half(panelAt(by)) : half(DOOR);
    if (Math.abs(c.x) > xE - 0.5 && inBand(bz, by)) return half(SIDE_BAND);   // (the band's groove walls: its grey, half black)
    if (Math.abs(c.x) > xE - 0.5 && sideInside.some((q) => q.lamp && bz > q.z0 && bz < q.z1 && by > q.y0 && by < q.y1)) return half(109);   // (a side lamp's: its rim's)
    if (Math.abs(c.x) > xE - 0.5 && back) return half(SIDE_FRAME);
    return half(B.wall);
  };
  const tone = (n, c) => {
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    if (ax > 0.99) return near(Math.abs(c.x), xE) ? TONE.wall : TONE.cut;
    if (ay > 0.99) return near(c.y, top) ? TONE.ceiling : near(c.y, foot) ? TONE.deck : TONE.cut;
    if (az > 0.99) return near(c.z, faceZ) || near(c.z, zS) ? TONE.wall : near(c.z, zN - F.platform) ? TONE.deckFace : TONE.cut;
    return az < 0.01 && c.z < zN - 0.5 && c.y > top - W2.down - 0.01 ? TONE.chamfer : TONE.cut;   // (a slope: the chamfers -- else a cut's wedge)
  };
  const W2 = { down: 2.5, in: 5 };   // (the chamfers: below)   // (here: the door wall's shadow gap follows them)
  const GROOVE = { at: [2, 7], high: 0.1, deep: 0.1 };
  const fitDoor = (half, high, back = zN) => {
    for (const m of [...north.children]) { north.remove(m); m.geometry.dispose(); }
    const into = (b) => { group.remove(b); north.add(b); return b; };
    // (and on back past the door's plane to the plate behind it: round the doorway no way out sideways -- through the
    // slit between the wall's back and the plate the sea showed, the user's; from the corridor it is cut away, clipAtria)
    const x0 = -half, x1 = half, y1 = foot + high, zf = Math.min(zN, back - 0.002), zw = zBack;
    Object.assign(doorway, { x0: x0 - 0.05, x1: x1 + 0.05, y1: y1 + 0.05 });
    // (as wide as the side walls' outsides -- 2 m into them, not the 0.5 m they once had: no notch at the outer corners)
    // (an area round the door -- the user's, 2026-12-17: 2 m from the side walls, from 4.5 m over the water to 2 m under
    // the ceiling; first set back 10 cm, a frame left standing round the doorway -- now only outlined, as the side walls'
    // panels: a groove along its edges, 10 cm wide, 10 cm in, inside its outline, its top corners cut at a slant (2 m
    // down, 4 m along), and a groove round the doorway's upper part 10 cm off it -- where the frame was, from the
    // outline's foot up (not beside the door's lower part); the outline's foot runs into it, not to the door -- the user's, 2026-12-20. The wall's front 10 cm on a grid of every edge -- the door, the
    // grooves -- each cell kept but theirs, a row's kept cells one box; the top corners prisms; behind it whole but the
    // doorway)
    const zr = zf + RECESS.deep, fr = RECESS.frame;
    const R = { x0: xW + RECESS.side, x1: xE - RECESS.side, y0: wet + RECESS.from, y1: top - RECESS.under };
    // (a layer of it, z0..z1, its holes `holes` (boxes) -- on a grid of their edges, each cell kept but a hole's, a row's
    // kept cells one box)
    const uniq = (a) => [...new Set(a.map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q);
    const inside = (x, y, b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;
    const layer = (z0, z1, holes, keepIn = () => false) => {
      const xs = uniq([xW - WALL, xE + WALL, ...holes.flatMap((b) => [b.x0, b.x1])]), ys = uniq([below, top, ...holes.flatMap((b) => [b.y0, b.y1])]);
      for (let j = 0; j + 1 < ys.length; j++) {
        const ym = (ys[j] + ys[j + 1]) / 2;
        let run = null;
        for (let i = 0; i + 1 < xs.length; i++) {
          const xm = (xs[i] + xs[i + 1]) / 2, keep = keepIn(xm, ym) || !holes.some((b) => inside(xm, ym, b));
          if (keep && run === null) run = xs[i];
          if ((!keep || i + 2 === xs.length) && run !== null) { const xe = keep ? xs[i + 1] : xs[i]; into(pbox(run, xe, ys[j], ys[j + 1], z0, z1, northPaint)); run = null; }
        }
      }
    };
    const door = { x0, x1, y0: foot, y1 };
    // (four upright grooves, two either side of the door -- where the blocks were, at their ends: 2 and 7 m from the doorway --
    // 10 cm wide, 10 cm in, across the whole area, from its outline's foot to its top -- the user's, 2026-12-17, 2026-12-20)
    const BK = RECESS.blocks, G = 0.1;
    const blocks = [[x0 - BK.gap - BK.wide, x0 - BK.gap], [x1 + BK.gap, x1 + BK.gap + BK.wide]];
    const grooves = blocks.flatMap(([a, b]) => [{ x0: a, x1: a + G, y0: R.y0, y1: R.y1 }, { x0: b - G, x1: b, y0: R.y0, y1: R.y1 }]);   // (the whole height of the area -- the user's, 2026-12-20)
    const dg = { x0: x0 - fr - G, x1: x1 + fr + G, y1: y1 + fr + G };   // (the groove round the doorway: its outside)
    const outline = [{ x0: R.x0, x1: R.x1, y0: R.y1 - G, y1: R.y1 }, { x0: R.x0, x1: dg.x0, y0: R.y0, y1: R.y0 + G }, { x0: dg.x1, x1: R.x1, y0: R.y0, y1: R.y0 + G },
      { x0: R.x0, x1: R.x0 + G, y0: R.y0 + G, y1: R.y1 - G }, { x0: R.x1 - G, x1: R.x1, y0: R.y0 + G, y1: R.y1 - G }];
    const round = [{ x0: dg.x0, x1: dg.x0 + G, y0: R.y0, y1: dg.y1 }, { x0: dg.x1 - G, x1: dg.x1, y0: R.y0, y1: dg.y1 }, { x0: dg.x0, x1: dg.x1, y0: dg.y1 - G, y1: dg.y1 }];
    // (the top corners: boxes left to prisms -- the wall outside the slant, the area inside it and inside the straight
    // grooves; between them the groove. A little larger than the slant, its joins to the straight grooves in them)
    const CD = RECESS.cornerDown, CI = RECESS.cornerIn, M = 0.3;
    const corners = [{ x0: R.x0, x1: R.x0 + CI + M, y0: R.y1 - CD - M, y1: R.y1 }, { x0: R.x1 - CI - M, x1: R.x1, y0: R.y1 - CD - M, y1: R.y1 }];
    layer(zf, zr, [door, ...outline, ...round, ...grooves, ...corners]);   // (the front: the grooves in it)
    layer(zr, zw, [door]);                                                // (the rest, whole but the doorway)
    // (a convex outline [(x, y)] cut by half-planes a x + b y <= c, then a prism of it from zf to zr)
    const clipPoly = (poly, [a, b, c]) => {
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const P = poly[k], Q = poly[(k + 1) % poly.length], dp = a * P[0] + b * P[1] - c, dq = a * Q[0] + b * Q[1] - c;
        if (dp <= 0) out.push(P);
        if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
      }
      return out;
    };
    const prismZ = (poly) => {
      if (poly.length < 3) return;
      const pos = [], col = [], put = ([x, y], z) => { pos.push(x, y, z); const c = northPaint(x, y); col.push(c.r, c.g, c.b); };
      for (const z of [zf, zr]) for (let k = 1; k + 1 < poly.length; k++) { put(poly[0], z); put(poly[k], z); put(poly[k + 1], z); }
      for (let k = 0; k < poly.length; k++) { const p0 = poly[k], p1 = poly[(k + 1) % poly.length]; put(p0, zf); put(p0, zr); put(p1, zr); put(p0, zf); put(p1, zr); put(p1, zf); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals(); north.add(new THREE.Mesh(g, vmat));
    };
    for (const [B, sx] of [[corners[0], 1], [corners[1], -1]]) {
      // (the slant: through (corner x, top - CD) and (corner x + sx CI, top); outward its normal (-CD sx, CI) -- toward the corner)
      const cx = sx > 0 ? R.x0 : R.x1, nx = -CD * sx, ny = CI, nl = Math.hypot(nx, ny), c0 = nx * cx + ny * (R.y1 - CD);
      const box = [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]];
      prismZ(clipPoly(box, [-nx, -ny, -c0]));                                                     // (outside the slant: the wall)
      let inner = clipPoly(box, [nx, ny, c0 - G * nl]);                                           // (inside it, past the groove: the area)
      inner = clipPoly(inner, sx > 0 ? [-1, 0, -(R.x0 + G)] : [1, 0, R.x1 - G]);                   // (and past the side's groove)
      prismZ(clipPoly(inner, [0, 1, R.y1 - G]));                                                  // (and the top's)
    }
    // (behind the doorway once you are in, the corridor hidden: a plate past the door's plane, the wall's colours --
    // else the outlook's sea through it; from the corridor it is on its side, cut away with the rest: clipAtria)
    into(pbox(x0 - 0.3, x1 + 0.3, foot - 0.3, y1 + 0.3, F.stand + 0.6, F.stand + 0.65, northPaint));
    // (its panels: their squares fitted, across between the grooves and up between the outline's grooves -- the shader's
    // fSeg, fPanel -- and what of the area stays the wall's: the frame round the door, the corners outside the slants)
    const py0 = R.y0 + G, py1 = R.y1 - G, edges = [R.x0 + G, ...grooves.flatMap((q) => [q.x0, q.x1]).sort((p, q) => p - q), R.x1 - G];
    for (let k = 0; k < 5; k++) { const a = edges[2 * k], b = edges[2 * k + 1]; big.seg.value[k].set(a, b, Math.max(1, Math.round((b - a) / PIER_PX)), Math.max(1, Math.round((py1 - py0) / PIER_PX))); }
    big.panel.value.set(py0, py1);
    backStrip?.(zf);
    faceZ = zf; big.face.value = zf; area = { ...R, frame: { x0: x0 - fr, x1: x1 + fr, y1: y1 + fr }, CD, CI };   // (its face: the palette's front colour on it -- tone; the door wall's section -- fFace)
    if (F.surfaces === 'pixel' && group.userData.hall) pixelSurfaces(north, pixMat, roleOf, entryOf);   // (fitted again as you come in: its paint as before)
    else if (F.surfaces && group.userData.hall) solidSurfaces(north, clip, F.surfaces === 'palette' ? tone : null);   // (fitted again as you come in: its colours as before -- by its planes)
    onFace?.(zf, y1 + fr + G);   // (and the groove round the doorway's top: the screen's black over it too)
  };
  // (the side walls and the ceiling 2 m thick -- the user's, 2026-12-17: a cut a gap in them, the wall behind it its back,
  // no pocket built round it; the open side shows their depth. The door wall its 0.5 m)
  // (a slot cut round the hall, full height: 1 m in from the open side, 0.5 m along the hall, 1 m into both walls and
  // up into the ceiling, one groove -- the user's, 2026-12-17)
  const VGROOVE = { behind: 4 };   // (m behind the slot: the side walls' upright groove)
  const BAND = { from: 3.5, to: 4.5 };
  const PANELS = { high: 4, long: 6, ceilWide: 24 };   // (the two panels set back in the side walls, over the band -- first 2 m tall)
  const SLOT = { at: 1, wide: 0.5, deep: 1 }, zs0 = zS + SLOT.at, zs1 = zs0 + SLOT.wide;
  for (const sx of [-1, 1]) {   // (west, east: either side of the slot, and behind it)
    const xi = sx < 0 ? xW : xE, xo = xi + sx * WALL, xb = xi + sx * SLOT.deep;   // (its face, its outside, the slot's back)
    const lo = (u, v) => Math.min(u, v), hi = (u, v) => Math.max(u, v);
    // (grooves along its face, 10 cm high, 10 cm in -- the user's, 2026-12-17: one right under the chamfer, the whole depth
    // but the slot; on the tower's outer wall -- the 1 m before the slot, the gate (not built) in it behind -- two more,
    // centred 2 m and 7 m over the water. The wall whole behind them, its face in pieces between)
    const xg = xi + sx * GROOVE.deep;   // (the grooves' back)
    const face = (z0, z1, cuts) => {
      pbox(lo(xg, xo), hi(xg, xo), below, top, z0, z1, sidePaint);
      let y = below;
      for (const [g0, g1] of cuts.slice().sort((a, b) => a[0] - b[0])) { pbox(lo(xi, xg), hi(xi, xg), y, g0, z0, z1, sidePaint); y = g1; }
      pbox(lo(xi, xg), hi(xi, xg), y, top, z0, z1, sidePaint);
    };
    const under = [top - W2.down - GROOVE.high, top - W2.down];   // (right under the chamfer's foot)
    face(zS, zs0, [...GROOVE.at.map((h) => [wet + h - GROOVE.high / 2, wet + h + GROOVE.high / 2]), under]);   // (the outer wall)
    // (the hall's own, behind the slot -- a groove down it too, 10 cm wide, 10 cm in, 4 m behind the slot: from the water up
    // to the chamfer's foot, into the groove under it -- the user's, 2026-12-17)
    const zv0 = zs1 + VGROOVE.behind, zv1 = zv0 + GROOVE.high, foot2 = top - W2.down;
    big.slot.value = (zs0 + zs1) / 2; big.back.value = (zv0 + zv1) / 2;   // (the sections' borders, mid-cut: the shader's fSlot, fBack)
    // (between the slot and that groove a groove along it, straight -- 10 cm across, 10 cm in, its top on the band's upper
    // edge (4.5 m over the water: in line with it, the user's, 2026-12-20; first centred on it), from the slot to the upright groove; first bent once, from the slot at 7 m 1 m along,
    // then down at a slant to here: brought down to its lower end, the user's, 2026-12-20. Its face round it in boxes, the
    // wall whole behind)
    {
      const yc = wet + BAND.to - GROOVE.high / 2, yB = yc - GROOVE.high / 2, yT = yc + GROOVE.high / 2, X0 = lo(xi, xg), X1 = hi(xi, xg);
      pbox(lo(xg, xo), hi(xg, xo), below, top, zs1, zv0, sidePaint);   // (behind it, whole)
      pbox(X0, X1, foot2, top, zs1, zv0, sidePaint);                  // (over the groove under the chamfer)
      pbox(X0, X1, yT, under[0], zs1, zv0, sidePaint);                // (over it)
      pbox(X0, X1, below, yB, zs1, zv0, sidePaint);                   // (under it)
    }
    pbox(lo(xg, xo), hi(xg, xo), below, top, zv0, zv1, sidePaint);   // (behind it -- over it open now, the groove on up the chamfer: `inset`, below)
    // (and from it to the door wall a band set back in it, 1 m tall, 3.5 to 4.5 m over the water (first 7.5 to 8.5), 10 cm in -- the user's, 2026-12-17)
    // (over the band two panels, 4 m tall, 6 m long, the same space before, between and after them, halfway up between
    // the band and the groove under the chamfer -- the user's, 2026-12-17. The band and the panels not set back as a
    // whole any more but outlined: a groove along their edges, 10 cm wide, 10 cm in, inside their outline -- the
    // band's top and bottom (its ends the upright groove and the door wall), the panels' four sides -- the user's,
    // 2026-12-20. Its face on a grid of every edge, as the door wall's: each cell kept but a cut's, a column's kept
    // cells one box)
    {
      const yb = wet + BAND.to, ya = under[0], y0 = (yb + ya - PANELS.high) / 2, gap = (zN - zv1 - 2 * PANELS.long) / 3, G = GROOVE.high;
      const cuts = [{ z0: zv1, z1: zL, y0: under[0], y1: under[1] },
        { z0: zv1, z1: zL, y0: wet + BAND.to - G, y1: wet + BAND.to }, { z0: zv1, z1: zL, y0: wet + BAND.from, y1: wet + BAND.from + G }];
      for (let k = 0; k < 2; k++) {
        const z0 = zv1 + gap + k * (PANELS.long + gap), z1 = z0 + PANELS.long, y1 = y0 + PANELS.high;
        cuts.push({ z0, z1, y0: y1 - G, y1 }, { z0, z1, y0, y1: y0 + G }, { z0, z1: z0 + G, y0: y0 + G, y1: y1 - G }, { z0: z1 - G, z1, y0: y0 + G, y1: y1 - G });
        if (sx < 0) { sideInside.push({ z0: z0 + G, z1: z1 - G, y0: y0 + G, y1: y1 - G, lamp: true }); big.sideLamp.value[k].set(y0 + G, y1 - G, z0 + G, z1 - G); }   // (a panel's inside: the lamp, as the ceiling's -- the user's, 2026-12-21; y0 y1 z0 z1)
      }
      if (sx < 0) sideInside.push({ z0: zv1, z1: zN, y0: wet + BAND.from + G, y1: wet + BAND.to - G });   // (the band's)
      pbox(lo(xg, xo), hi(xg, xo), below, top, zv1, zN, sidePaint);   // (behind them, whole)
      const uniq = (a) => [...new Set(a.map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q);
      const zs = uniq([zv1, zL, ...cuts.flatMap((c) => [c.z0, c.z1])]), ys = uniq([below, top, ...cuts.flatMap((c) => [c.y0, c.y1])]);
      for (let i = 0; i + 1 < zs.length; i++) {
        const zm = (zs[i] + zs[i + 1]) / 2;
        let run = null;
        for (let j = 0; j + 1 < ys.length; j++) {
          const ym = (ys[j] + ys[j + 1]) / 2, keep = !cuts.some((c) => zm > c.z0 && zm < c.z1 && ym > c.y0 && ym < c.y1);
          if (keep && run === null) run = ys[j];
          if ((!keep || j + 2 === ys.length) && run !== null) { const ye = keep ? ys[j + 1] : ys[j]; pbox(lo(xi, xg), hi(xi, xg), run, ye, zs[i], zs[i + 1], sidePaint); run = null; }
        }
      }
    }
    pbox(lo(xb, xo), hi(xb, xo), below, top + SLOT.deep, zs0, zs1, sidePaint);   // (behind the slot, up to the ceiling's)
  }
  // (the ceiling -- south and bottom open -- over the walls too, the slot across it)
  // (a groove in it too, 10 cm wide, 10 cm up, along where each chamfer ends -- on the ceiling's side of that line, the
  // whole depth but the slot, the outer wall's 1 m too -- the user's, 2026-12-17; whole on over the door wall)
  const cgW = xW + W2.in, cgE = xE - W2.in, cuts = [[cgW, cgW + GROOVE.high], [cgE - GROOVE.high, cgE]];
  // (and two panels in it over the side walls' two -- the same along the hall, 24 m across, in the middle
  // (first 24.9: 0.45 m in from those grooves): the user's, 2026-12-17. Its face on a grid of every edge)
  const zp1 = zs1 + VGROOVE.behind + GROOVE.high, pgap = (zN - zp1 - 2 * PANELS.long) / 3, pw = PANELS.ceilWide / 2;
  const panelsZ = [0, 1].map((k) => { const z0 = zp1 + pgap + k * (PANELS.long + pgap); return [z0, z0 + PANELS.long]; });
  const ceil = (z0, z1, holes = []) => {
    pbox(xW - WALL, xE + WALL, top + GROOVE.deep, top + WALL, z0, z1, ceilPaint);   // (whole behind the grooves)
    const all = [...cuts.map(([g0, g1]) => ({ x0: g0, x1: g1, z0, z1 })), ...holes];
    const uniq = (a) => [...new Set(a.map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q);
    const xs = uniq([xW - WALL, xE + WALL, ...all.flatMap((h) => [h.x0, h.x1])]), zz = uniq([z0, z1, ...all.flatMap((h) => [h.z0, h.z1])]);
    for (let j = 0; j + 1 < zz.length; j++) {
      const zm = (zz[j] + zz[j + 1]) / 2;
      let run = null;
      for (let i = 0; i + 1 < xs.length; i++) {
        const xm = (xs[i] + xs[i + 1]) / 2, keep = !all.some((h) => xm > h.x0 && xm < h.x1 && zm > h.z0 && zm < h.z1);
        if (keep && run === null) run = xs[i];
        if ((!keep || i + 2 === xs.length) && run !== null) { const xe = keep ? xs[i + 1] : xs[i]; pbox(run, xe, top, top + GROOVE.deep, zz[j], zz[j + 1], ceilPaint); run = null; }
      }
    }
  };
  ceil(zS, zs0);
  // (the panels not set back as a whole any more but outlined, as the walls': a groove along their four edges, 10 cm
  // wide, 10 cm up, inside their outline -- the user's, 2026-12-20)
  const G = GROOVE.high;
  panelsZ.forEach(([z0, z1], k) => { ceilInside.push({ x0: -pw + G, x1: pw - G, z0: z0 + G, z1: z1 - G }); big.lamp.value[k].set(-pw + G, pw - G, z0 + G, z1 - G); });   // (a panel's inside: the lamp)
  // (over the upright groove where it runs up the chamfer: the ceiling open from where the set-back slope meets its face
  // to its own groove -- inset, below)
  // (and on across the ceiling from one side to the other, the upright grooves' line -- the user's, 2026-12-21: one hole)
  const dIn = (GROOVE.deep * Math.hypot(W2.in, W2.down)) / W2.down;
  const chamferGrooveHoles = [{ x0: xW + W2.in - dIn, x1: xE - W2.in + dIn, z0: zp1 - GROOVE.high, z1: zp1 }];
  ceil(zs1, zp1, chamferGrooveHoles);   // (to the upright grooves' line: the hall's sections, pieces of their own -- their colours)
  ceil(zp1, zL, panelsZ.flatMap(([z0, z1]) => [{ x0: -pw, x1: pw, z0, z1: z0 + G }, { x0: -pw, x1: pw, z0: z1 - G, z1 },
    { x0: -pw, x1: -pw + G, z0: z0 + G, z1: z1 - G }, { x0: pw - G, x1: pw, z0: z0 + G, z1: z1 - G }]));
  pbox(xW - WALL, xE + WALL, top, top + WALL, zN, zBack, ceilPaint);   // (on over the door wall to its back)
  pbox(xW - WALL, xE + WALL, top + SLOT.deep, top + WALL, zs0, zs1, ceilPaint);   // (behind the slot)
  // (its upper corners chamfered -- the picture's hall (the user's, 2026-12-17): a wedge along each, 2.5 m down the side
  // wall, 5 m in along the ceiling; cut right through where the slot crosses it -- two pieces, the open side to the slot
  // and the slot to the door wall, each end closed but the one against the door wall. Its slope in metre steps along
  // the hall, coloured as the ceiling there)
  const wedge = (sx, za, zb, capB, capA = true) => {
    const xw = sx < 0 ? xW : xE, xi = xw - sx * W2.in, yl = top - W2.down, pos = [], col = [];
    const put = (x, y, z) => { pos.push(x, y, z); const c = ceilPaint(x, y, z); col.push(c.r, c.g, c.b); };
    const n = Math.max(1, Math.ceil(zb - za));
    for (let k = 0; k < n; k++) {   // (the slope: from the wall's foot of it up to the ceiling's)
      const z0 = za + ((zb - za) * k) / n, z1 = za + ((zb - za) * (k + 1)) / n;
      put(xw, yl, z0); put(xi, top, z0); put(xi, top, z1);
      put(xw, yl, z0); put(xi, top, z1); put(xw, yl, z1);
    }
    if (capA) { put(xw, yl, za); put(xw, top, za); put(xi, top, za); }   // (its end toward the open side)
    if (capB) { put(xw, yl, zb); put(xw, top, zb); put(xi, top, zb); }   // (and toward the door wall, at the slot)
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); group.add(new THREE.Mesh(g, vmat));
  };
  // (the upright groove on up the chamfer to the ceiling -- the user's, 2026-12-21: there the chamfer's slope set back
  // GROOVE.deep, square to it, from the side wall's groove to the ceiling; its two pieces either side closed toward it)
  const zg0 = zp1 - GROOVE.high;
  const inset = (sx, za, zb) => {
    // (the set-back slope only: from the wall groove's back (xg, GROOVE.deep in) to the ceiling -- the groove's back and
    // sides the wall's and the wedges' caps, its top the ceiling's underside)
    const xw = sx < 0 ? xW : xE, xi = xw - sx * W2.in, yl = top - W2.down, k = W2.down / W2.in, len = Math.hypot(W2.in, W2.down);
    const xg = xw + sx * GROOVE.deep, x1 = xi + sx * (GROOVE.deep * len) / W2.down, yg = yl + (GROOVE.deep * len) / W2.in - GROOVE.deep * k;
    const pos = [], col = [], put = (x, y, z) => { pos.push(x, y, z); const c = ceilPaint(x, y, z); col.push(c.r, c.g, c.b); };
    // (and on up into the ceiling, GROOVE.deep, as its own groove along the chamfer's end: there it ends -- the ceiling cut
    // open over it, `chamferGrooveHoles`; it stopped at the ceiling's face, the user's, 2026-12-21)
    const x2 = x1 - sx * GROOVE.deep / k, y2 = top + GROOVE.deep;
    put(xg, yg, za); put(x2, y2, za); put(x2, y2, zb); put(xg, yg, za); put(x2, y2, zb); put(xg, yg, zb);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); group.add(new THREE.Mesh(g, vmat));
  };
  for (const sx of [-1, 1]) { wedge(sx, zS, zs0, true); wedge(sx, zs1, zg0, true); inset(sx, zg0, zp1); wedge(sx, zp1, zL, false, true); }   // (the second cut at the upright grooves' line: a piece each section, the groove between)
  // (an empty box for now -- the user's, 2026-12-17: lamps, crane, bollards and fenders gone, the hall to be built anew
  // after a picture they liked: a chamfered hall, beams, lamps, a pier)
  // (the platform along the north wall, its top the corridor's floor: a slab 1 m thick, the water under it -- the user's,
  // 2026-12-17 (first a block down to the water, a darker strip on its face))
  box(xW, xE, foot - F.slabThick, foot, zN - F.platform, zN, deckM);
  box(xW, xE, foot, foot + DECK_LINE.kerb, deck.edge, deck.edge + DECK_LINE.top, deckM);   // (its ledge along its edge, the landings' -- the user's, 2026-12-21)
  void water;   // (no calm water in it: the outlook's sea, the same height, under it too -- the user's)
  const sky = outlook ? outlook(200) : null; if (sky) group.add(sky);
  // (dolphins leaping out there, before its open side -- the intro's, the user's: none of them under the sea's surface
  // (`seaClip`, set each frame: vr/main.js), the outlook drawn behind all)
  const seaClip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const podMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, clippingPlanes: [...clip, seaClip] }); hazePatch(podMat);
  const pod = makePod({ mat: podMat, sea: wet, from: [-264, zS - 9], to: [2400, zS - 9],   // (to: on with the camera all the intro long -- at its end they came round to its start, gone: the user's)
    speed: 8, wave: 28.8, above: 0.22, high: 0.8 });   // (as dolphins porpoise: low, 0.8 m up, 0.8 s in the air, 6.4 m; 2.8 s under, 22 m -- the user's)
  group.add(pod.group);   // (9 m past its open side, from far off to the left across before you -- the user's: beside the intro's camera all along, its start 266 m off, 8 m/s, on past it -- vr/main.js tickIntro)
  // (a screen before the door, as the other rooms' conversations (the user's): the game's whole screen, 320 x 200, black, 4 cm before the wall,
  // its foot on the platform -- the picture the hall's script shows in its band, rows 32..143 (Max's intercom,
  // `tuernah.pi`, its animations: init.par), the conversation over it (vr/main.js talkOnPicture); a pixel 1.2 times as
  // high as wide)
  const SW = (2.5 * 320) / (168 * 1.2), px = (SW * 1.2) / 320, zs = zN - 0.012;   // (just before the wall's face, 12 mm -- the user's)   // (as large as the conversations elsewhere: rows 32..199 2.5 m, vr/dialogue.js DIALOGUE)
  // (the black over it only where the conversation's panel (rows 32..199, its own black bands) is not: rows 0..31, and
  // 20 cm more over the doorframe behind -- no black behind black, the user's; the picture 2 mm behind the panel)
  // (35 cm over it, first 20: the door's frame -- left standing round the doorway, 3.32 m -- covered too, the user's, 2026-12-17)
  const backOver = 0.35;
  // (the screen on the door's middle -- moved aside once, so the picture's intercom (tuernah.pi, its middle column 193 of
  // 320) stood before the door's: it looked strange off-centre, back, the user's, 2026-12-21; facing you its left is +x)
  const sx = 0;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(SW, 32 * px + backOver), mat(0x000000));
  back.position.set(sx, foot + 0.004 + 168 * px + (32 * px + backOver) / 2, zs); back.rotation.y = Math.PI; back.visible = false; group.add(back);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, 112 * px), mat(0x101418));
  screen.position.set(sx, foot + 0.004 + (200 - 88) * px, zs); screen.rotation.y = Math.PI; screen.visible = false; group.add(screen);
  // (and its lower band, rows 144..199, black, till the conversation's panel is there with its own -- it comes a moment
  // after the picture, its portrait loaded: the band was missing meanwhile, the user's)
  const low = new THREE.Mesh(new THREE.PlaneGeometry(SW, 56 * px), mat(0x000000));
  low.position.set(sx, foot + 0.004 + 28 * px, zs); low.rotation.y = Math.PI; low.visible = false; group.add(low);
  group.userData.screen = { mesh: screen, back, low, w: SW, px, x: sx, z: zs - 0.002, foot: foot + 0.004 };
  // (12 mm before the wall's face -- the door's front, once fitted: else in the wall, the conversation too, the user's)
  // (its black over the picture up past the groove round the doorway's top, 5 cm over it -- the groove 10 cm off the door,
  // 10 cm wide, rose over the 35 cm and showed, the user's, 2026-12-21; the picture where it was, its intercom's middle
  // and the door's within a centimetre)
  const backFoot = foot + 0.004 + 168 * px;
  onFace = (zf, over) => {
    for (const m of [back, screen, low]) m.position.z = zf - 0.012; group.userData.screen.z = zf - 0.014;
    const h = Math.max(32 * px + backOver, (over ?? 0) + 0.05 - backFoot);
    back.scale.y = h / (32 * px + backOver); back.position.y = backFoot + h / 2;
  };
  // (low clouds over the sea out there: the intro's, lit by the sun as it rises -- vr/clouds.js)
  const clouds = makeLowClouds({ sea: wet, from: zS, clip }); group.add(clouds.group);
  group.userData.pod = pod; group.userData.seaClip = seaClip; group.userData.clouds = clouds;
  // (the hall itself -- walls, ceiling, platform, its door's wall; not the sea and sky, the dolphins, the clouds,
  // the screen before the door: the intro's camera out over the sea without it, the hall put behind it at its turn --
  // vr/main.js; `group.userData.hall`: in a group of its own, moved as one)
  // (the back section's last strip, from zL to the door wall's face -- the side walls, the chamfers, the ceiling -- and in
  // it, against the door wall, a shadow gap, 10 cm wide and deep, round the hall: the corner seen -- the user's,
  // 2026-12-21. Built with the door wall, which is fitted to the door as you come in: its face's z is the gap's. The
  // pieces into `north`, rebuilt with it)
  backStrip = (zf) => {
    const G = GROOVE.high, zg = zf - G, before = new Set(group.children);
    const under = [top - W2.down - G, top - W2.down], ys = [below, wet + BAND.from, wet + BAND.from + G, wet + BAND.to - G, wet + BAND.to, under[0], under[1], top];
    const open = new Set([1, 3, 5]);   // (between ys[k] and ys[k + 1]: the band's two grooves, the one under the chamfer)
    for (const sx of [-1, 1]) {
      const xi = sx < 0 ? xW : xE, xg = xi + sx * GROOVE.deep;
      for (let k = 0; k + 1 < ys.length; k++) if (!open.has(k)) pbox(Math.min(xi, xg), Math.max(xi, xg), ys[k], ys[k + 1], zL, zg, sidePaint);
      wedge(sx, zL, zg, true, false); inset(sx, zg, zf);
    }
    const dIn = (GROOVE.deep * Math.hypot(W2.in, W2.down)) / W2.down;
    ceil(zL, zg); ceil(zg, zf, [{ x0: xW + W2.in - dIn, x1: xE - W2.in + dIn, z0: zg, z1: zf }]); ceil(zf, zN);
    for (const o of [...group.children]) if (!before.has(o)) { group.remove(o); north.add(o); }
  };
  fitDoor(1.35, 3.15);
  const hall = new THREE.Group(); group.add(hall);
  for (const o of [...group.children]) if (o !== hall && o !== sky && o !== pod.group && o !== clouds.group && o !== screen && o !== back && o !== low) hall.add(o);
  group.userData.hall = hall;
  // (for now each surface of it a solid colour of its own -- the user's, 2026-12-17, while it is built: every flat face,
  // coplanar ones together, a colour from a fixed seed, the same at every load)
  if (F.surfaces === 'pixel') pixelSurfaces(hall, pixMat, roleOf, entryOf);
  else if (F.surfaces) solidSurfaces(hall, clip, F.surfaces === 'palette' ? tone : null);
  // (mist where its walls stand in the sea -- the user's, 2026-12-21: inside along the side walls and the door wall, on
  // the open side's ends and the walls' outer faces -- vr/mist.js; with the hall, after its paint)
  const mist = makeWallMist({ wet, clip, walls: [
    { a: [xW, zS], b: [xW, zN], n: [1, 0] }, { a: [xE, zN], b: [xE, zS], n: [-1, 0] }, { a: [xE, zN], b: [xW, zN], n: [0, -1] },
    { a: [xW - WALL, zS], b: [xW, zS], n: [0, -1] }, { a: [xE, zS], b: [xE + WALL, zS], n: [0, -1] },
    { a: [xW - WALL, zN], b: [xW - WALL, zS], n: [-1, 0] }, { a: [xE + WALL, zS], b: [xE + WALL, zN], n: [1, 0] }] });
  hall.add(mist.group); group.userData.mist = mist;
  group.userData.setPalette = (pal) => { for (let i = 0; i < 128; i++) fPal.value[i].setRGB(pal[3 * i] / 255, pal[3 * i + 1] / 255, pal[3 * i + 2] / 255, THREE.SRGBColorSpace); };
  group.userData.portal = { clip, doorway }; group.userData.fitDoor = fitDoor;
  group.userData.inside = F.stand; group.userData.closed = true;
  group.userData.pier = { wet, foot, zN, zS };   // (its water's height, the platform's top, its walls' z -- the intro's camera: vr/main.js)
  return group;
}

/** The atrium, in a room's frame (you at the origin, looking along -z, away from the pillar): `canvas` its picture (its
 *  columns turned to start where the floor's view starts; alpha 0 where it is sky), `floor` yours: { r0 its view's first
 *  row of the picture, deck its landing's row, if set by hand }, `outlook(radius)` the sphere beyond the glass (vr/fixtures.js makeOutlook), `landings` the rows
 *  the lift's floors (as `floor`: a landing at each), `bridges` [{ floor, col }] the walkways out from them: at that
 *  floor's landing, toward the picture's column `col`. As buildPanoramaView's
 *  userData: pano (your band: rows footRow - 112 .. footRow; its middle the pillar's, `cx`, `cz`), box, inside, closed;
 *  atrium { top, bottom, bandRow0 }. */
// (what of the Erlebniswelt is the same from every landing -- the pillar, the garden at its foot -- built once and
// shared by the seven landings' views, each at its height (every height in them is from the view's top, which moves
// with your floor); and one set of clipping planes for them all: one view shown at a time (vr/main.js clipAtria) --
// the page's load, the user's)
const ATRIUM_SHARED = { clip: null, pillar: null, garden: null };
export function buildAtriumView(canvas, floor, eye = 1.6, outlook = null, landings = [], bridges = []) {
  let pillarMesh = null;
  const V = ROOM_VIEW, A = ATRIUM, width = canvas.width, rowsAll = canvas.height, theta = 2 * Math.PI, start = 0;
  const rPic = A.picture, px = (rPic * theta) / width, row = px * V.aspect, high = row * rowsAll;
  const PIC_SIDES = 128;   // (the picture's cylinder: its sides -- E11's ring along it, corner for corner)
  // (a floor's landing: its deck's upper edge at a row of the picture -- set by hand where given (`deck`: E21's at the
  // foot of the passage's door to the Wohnwelt -- the user's), else your eyes at the painting's horizon, its eye height
  // (the game's walkways, level, run from your feet to it: screen row 90, ATRIUM.horizon), the deck `eye` below; you on
  // yours, your eyes `eye` over it)
  const deckRow = (f) => f.deck ?? f.r0 + (A.horizon - V.row0) + eye / row;
  // (and `raise` m on top of that, by hand: E13 and E14 a metre up, E16 30 cm down -- the user's)
  const deckY = (f) => -deckRow(f) * row + (f.raise ?? 0);
  // (your landing's top -- 2 cm over its level, the walkways' floor's -- at your feet, the corridor's floor: not a strip of
  // it under the opening door's panels -- the user's)
  const top = -deckY(floor) - eye - 0.02, foot = -eye, bottom = top - high, landingAt = (f) => top + deckY(f);
  const pictureAt = () => rPic;   // (where the picture is -- upright: the same at every height)
  // (the pillar upright to over E21's lift doors, then widening as the cover's -- a funnel, slowly at first, into the
  // tower's underside at the top -- the user's)
  const flareFrom = Math.max(...[...landings, floor].map(landingAt)) + A.liftDoor.h + A.flare.above;
  const pillarAt = (y) => {
    if (y <= flareFrom) return A.pillar[0];
    const t = Math.min(1, (y - flareFrom) / (top - flareFrom));
    return A.pillar[0] + (A.pillar[1] - A.pillar[0]) * Math.pow(t, A.flare.power);
  };
  const cz = pillarAt(foot) + A.stand, cx = 0;   // (the pillar's middle: behind you)
  const group = new THREE.Group();
  // (seen from the corridor through its door: only what the doorway shows -- the door's plane and the four through your
  // eye and its edges, a portal: the pillar's middle is beyond the door, its landing on the corridor's floor, and the
  // glass runs through the corridor further along, where a ring's corridor bends round onto the room's side; once you
  // are in, the corridor hidden, whole -- vr/main.js clipAtria, the planes each frame; `doorway` its opening, here)
  const clip = (ATRIUM_SHARED.clip ??= [0, 1, 2, 3, 4].map(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e9)));
  // (as wide and high as the corridor's door's opening, 2.5 x 3.0 m, and a little more: narrower, its edges cut to black)
  const doorway = { x0: -1.35, x1: 1.35, y0: -eye - 0.05, y1: -eye + 3.15, z: A.stand };
  const mat = (opts) => { const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, clippingPlanes: clip, ...opts }); return m; };
  const at = (m, y) => { m.position.set(cx, y, cz); group.add(m); return m; };
  // (the landings' floor, its middle stripe and its orange lines as the corridor's floor (vr/baked.js FLOOR_DIST): its
  // palette entries -- once in bands by the distance from you round the pillar, now the nearest band all over: the
  // changing took the eye off the picture, the user's. `playerA` still set each frame, unused: vr/main.js)
  // (its colours palette 3's always -- not the floor's, not the palette switcher's (P/O): the user's -- ATRIUM.pal)
  const pal = A.pal, entry = (i) => (pal ? new THREE.Color().setRGB(pal[i * 3] / 255, pal[i * 3 + 1] / 255, pal[i * 3 + 2] / 255, THREE.SRGBColorSpace) : new THREE.Color(0.4, 0.5, 0.55));
  const bandCols = (F) => ({ distCols: { value: F.map(([, e]) => entry(Array.isArray(e) ? e[0] : e)) }, distCols2: { value: F.map(([, e]) => entry(Array.isArray(e) ? e[1] : e)) }, distFroms: F.froms });
  const shadeU = { playerA: { value: Math.PI }, arcR: { value: A.pillar[0] + A.stand } };
  // (`seam`: the floor's pixels along the pillar's foot black -- round its face and down each lift niche's sides: painted
  // in, not laid on, the user's -- { r the face's radius, xs a niche side's x, doors their angles })
  // (`lines`: a landing's lines painted in -- LINES' measures, `bridges` its walkways' angles: landingLines)
  const shaded = (which, seam = null, lines = null) => {
    const F = FLOOR_DIST[which], nb = F.length;
    const su = seam ? { seamR: { value: seam.r }, seamXs: { value: seam.xs }, seamCut: { value: seam.cut ?? -1e3 }, seamDoors: { value: new THREE.Vector4(...seam.doors) }, seamCol: { value: new THREE.Color(SEAM_GREY) } } : {};
    const L = lines, f6 = (v) => v.toFixed(6), NB = 16;
    const lu = L ? { lnBr: { value: Array.from({ length: NB }, (_, i) => L.bridges[i] ?? 0) }, lnN: { value: Math.min(NB, L.bridges.length) },
      lnOr: { value: L.orange[0] }, lnOr2: { value: L.orange[1] }, lnSt: { value: L.strip[0] }, lnSt2: { value: L.strip[1] }, lnEd: { value: L.edge },
      lnDoor: { value: L.doorCols }, lnDoorA: { value: new THREE.Vector4(...L.doors) }, lnDoorCum: { value: new THREE.Vector4(...L.doorCum.slice(0, 4)) } } : {};
    const m = new THREE.ShaderMaterial({ uniforms: { ...shadeU, ...bandCols(F), ...su, ...lu }, clipping: true, clippingPlanes: clip, side: THREE.DoubleSide,
      vertexShader: `#include <common>
        #include <clipping_planes_pars_vertex>
        varying vec3 vL;
        void main() {
          #include <begin_vertex>
          #include <project_vertex>
          vL = (modelMatrix * vec4(position, 1.0)).xyz;
          #include <clipping_planes_vertex>
        }`,
      fragmentShader: `#include <common>
        #include <clipping_planes_pars_fragment>
        uniform vec3 distCols[${nb}]; uniform vec3 distCols2[${nb}]; uniform float distFroms[${nb}];
        uniform float playerA; uniform float arcR; uniform mat4 roomInv; uniform vec2 mid;
        ${seam ? 'uniform float seamR; uniform float seamXs; uniform float seamCut; uniform vec4 seamDoors; uniform vec3 seamCol;' : ''}
        ${L ? `uniform float lnBr[${NB}]; uniform int lnN; uniform vec3 lnOr; uniform vec3 lnOr2; uniform vec3 lnSt; uniform vec3 lnSt2; uniform vec3 lnEd;
          uniform vec3 lnDoor[5]; uniform vec4 lnDoorA; uniform vec4 lnDoorCum;` : ''}
        varying vec3 vL;
        void main() {
          #include <clipping_planes_fragment>
          vec3 p = (roomInv * vec4(vL, 1.0)).xyz;
          // (its pixels round the pillar, not on a square grid: rings a pixel wide -- two of each pixel's edges on circles --
          // and in each ring as many as make them a pixel long; a pixel one colour, its middle's -- no cut-off pixels, the
          // user's)
          vec2 qq = p.xz - mid; float rr = length(qq), aa = atan(qq.x, qq.y) + PI;
          float ring = floor(rr / ${KIT_PX.toFixed(6)}), rc = (ring + 0.5) * ${KIT_PX.toFixed(6)};
          // (as many round in every ring -- the pixels square at your places' radius, a little narrower in, wider out --
          // so their sides line up from ring to ring: rays from the pillar's middle; each ring its own count, the checker
          // ran diagonal, the user's)
          float nCol = floor(2.0 * PI * arcR / ${KIT_PX.toFixed(6)} + 0.5), colI = floor(aa / (2.0 * PI) * nCol);
          float d = 0.0;   // (one band all over, the nearest -- not by the distance from you: it took the eye off the picture, the user's)
          vec3 c = distCols[0], c2 = distCols2[0];
          ${F.slice(1).map((_, k) => `{ float s = step(distFroms[${k + 1}], d); c = mix(c, distCols[${k + 1}], s); c2 = mix(c2, distCols2[${k + 1}], s); }`).join('\n          ')}
          float k = mod(ring + colI, 2.0);
          ${seam ? `{   // (the black line along the pillar's foot, an exact band a niche's pixel wide: out from its round face,
            // not across the doorways -- stopping where the niche's band's inside is, the two meeting edge to edge -- and in
            // each niche, on its own straight pixels (as many across it as fill it), its first and last columns: straight,
            // not the rings' jagged steps, the user's)
            float nW = floor(2.0 * seamXs / ${KIT_PX.toFixed(6)} + 0.5), w = 2.0 * seamXs / nW;
            bool black = rr < seamR + w;
            for (int i = 0; i < 4; i++) {
              float da = seamDoors[i], cs = cos(da), sn = sin(da);
              float xl = qq.x * cs - qq.y * sn, zl = qq.x * sn + qq.y * cs;   // (this fragment in the door's frame)
              if (zl > 0.0 && abs(xl) < seamXs && rr < seamR) {   // (on the niche's floor: its own grid, its sides' columns black)
                float ix = floor((xl + seamXs) / w), iz = floor(zl / ${KIT_PX.toFixed(6)});
                k = mod(ix + iz, 2.0); black = abs(xl) > seamXs - w && zl > seamCut;   // (its sides' line back to the doorway's band, seamCut: not under it nor in the lift -- the user's)
              } else if (zl > 0.0 && abs(xl) < seamXs - w) black = false;   // (in front of its doorway: none)
            }
            if (black) { c = seamCol; c2 = seamCol; }
          }` : ''}
          ${L ? `{   // (the landing's lines, painted in -- as the planes laid over it were, the later over the earlier: the lines into the
            // lift doors; the middle stripe, filled into each walkway's; the orange lines, the outer open at the walkways, curving
            // into theirs; the stripe's edges -- landingLines)
            int w = 0; vec3 dc = lnDoor[4];
            for (int i = 0; i < 4; i++) {
              float da = lnDoorA[i], cs = cos(da), sn = sin(da);
              float xL = qq.x * cs - qq.y * sn, zL = qq.x * sn + qq.y * cs;
              if (abs(xL) < ${f6(L.lw / 2)} && zL >= ${f6(L.stop)} && zL <= ${f6(L.rIn)}) {
                float f = (${f6(L.stop + L.rIn - L.zb)} - zL) / ${f6(L.rIn - L.zb)};   // (its colours as long as they were, the brightest at its end: the darkest part the shorter)
                dc = lnDoor[4];
                if (f < lnDoorCum.w) dc = lnDoor[3]; if (f < lnDoorCum.z) dc = lnDoor[2]; if (f < lnDoorCum.y) dc = lnDoor[1]; if (f < lnDoorCum.x) dc = lnDoor[0];
                w = 4;
              }
              // (and across the niche, over where the outer leaves move, from the orange stripe's end: the cabin floor's grey
              // -- painted, a niche's pixel short of its sides' dark edge; the corridor's laid on: vr/baked.js liftTrack)
              if (abs(xL) < ${f6(L.track.x)} && zL >= ${f6(L.track.metal[0])} && zL <= ${f6(L.track.metal[1])}) { dc = vec3(${L.track.metalCol}); w = 4; }
              if (abs(xL) < ${f6(L.track.x)} && zL >= ${f6(L.track.black[0])} && zL < ${f6(L.track.black[1])}) { dc = vec3(0.0); w = 4; }
              // (the low leaf's footprint left out: the leaf, open, flush in it -- vr/corridorkit.js liftHole's, the user's)
              if (xL >= ${f6(L.hole.x[0])} && xL <= ${f6(L.hole.x[1])} && zL >= ${f6(L.hole.z[0])} && zL <= ${f6(L.hole.z[1])}) discard;
            }
            float a0 = atan(qq.x, qq.y);
            bool cutO = false, cutE = false;
            for (int i = 0; i < ${NB}; i++) { if (i >= lnN) break; float d = abs(atan(sin(a0 - lnBr[i]), cos(a0 - lnBr[i]))); if (d < ${f6(L.beta)}) cutO = true; if (d < ${f6(L.beta2)}) cutE = true; }
            if (rr >= ${f6(L.e0)} && rr < ${f6(L.e1)}) w = 2;
            if (rr >= ${f6(L.rIn0)} && rr < ${f6(L.rIn1)}) w = 1;
            if (!cutO && rr >= ${f6(L.rOut0)} && rr < ${f6(L.rOut1)}) w = 1;
            if (rr >= ${f6(L.e0)} && rr < ${f6(L.e0 + KIT_PX)}) w = 3;
            if (!cutE && rr >= ${f6(L.e1 - KIT_PX)} && rr < ${f6(L.e1)}) w = 3;
            for (int i = 0; i < ${NB}; i++) {
              if (i >= lnN) break;
              float bp = lnBr[i], cs = cos(bp), sn = sin(bp);
              float xL = qq.x * cs - qq.y * sn, zL = qq.x * sn + qq.y * cs, ax = abs(xL);
              if (zL <= 0.0 || zL > ${f6(L.end)}) continue;
              {   // (the stripe on into the walkway's: between the ring and the two arcs, then as wide as its stripe; its edges)
                vec2 dv = vec2(ax - ${f6(L.xc2)}, zL - ${f6(L.zc2)}); float dr = length(dv), ang = atan(dv.x, dv.y);
                bool fill = rr >= ${f6(L.e1 - KIT_PX)} && ((zL >= ${f6(L.zc2)} && ax <= ${f6(L.sB)}) || (zL < ${f6(L.zc2)} && atan(ax, zL) < ${f6(L.beta2)} && dr >= ${f6(L.rho2)} && ax < ${f6(L.xc2)}));
                if (fill && w != 1 && w != 3) w = 2;
                if (dr >= ${f6(L.rho2)} && dr < ${f6(L.rho2 + KIT_PX)} && ang >= ${f6(Math.atan2(-L.xc2, -L.zc2))} && ang <= ${f6(-Math.PI / 2)}) w = 3;
                if (ax >= ${f6(L.sB - L.pxB)} && ax < ${f6(L.sB)} && zL >= ${f6(L.zc2)}) w = 3;
              }
              {   // (the outer orange line's arcs into the walkway's two lines, and those on to the landing's edge)
                vec2 dv = vec2(ax - ${f6(L.xc)}, zL - ${f6(L.zc)}); float dr = length(dv), ang = atan(dv.x, dv.y);
                if (abs(dr - ${f6(L.rho)}) < ${f6(L.lwB / 2)} && ang >= ${f6(Math.atan2(-L.xc, -L.zc))} && ang <= ${f6(-Math.PI / 2)}) w = 1;
                if (abs(ax - ${f6(L.xl)}) < ${f6(L.lwB / 2)} && zL >= ${f6(L.zc)}) w = 1;
              }
            }
            if (w == 1) { c = lnOr; c2 = lnOr2; } else if (w == 2) { c = lnSt; c2 = lnSt2; } else if (w == 3) { c = lnEd; c2 = lnEd; } else if (w == 4) { c = dc; c2 = dc; }
          }` : ''}
          gl_FragColor = vec4(mix(c, c2, k), 1.0);
          #include <colorspace_fragment>
        }` });
    m.uniforms.roomInv = shadeRoom; m.uniforms.mid = { value: new THREE.Vector2(cx, cz) };
    return m;
  };
  const shadeRoom = { value: new THREE.Matrix4() };
  /** The walkways' floor, banded as the landings': its floor, its middle stripe and its two orange lines by where across
   *  it a point is (`phi` its way round the pillar), the distance from you round the landing to its start and on along
   *  it -- the corridor's bands. */
  const walkShaded = (phi) => {
    const Fs = ['floor', 'strip', 'orange'].map((w) => FLOOR_DIST[w]), W = A.walk, h = W.floor / 2;
    const nx = Math.round(W.floor / KIT_PX), pxW = W.floor / nx, snapA = (v) => Math.round(v / pxW) * pxW;   // (the stripes on whole pixels)
    const u = { ...shadeU, edgeCol: { value: entry(99) }, pxW: { value: pxW }, halfW: { value: W.floor / 2 }, phi: { value: phi }, land: { value: A.landing }, sHalf: { value: snapA(h * A.floorShade.strip) }, oIn: { value: snapA(h * W.lines[0]) }, oOut: { value: snapA(h * W.lines[1]) } };
    Fs.forEach((F, j) => { const b = bandCols(F); u[`wc${j}`] = b.distCols; u[`wd${j}`] = b.distCols2; u[`wf${j}`] = b.distFroms; });
    const band = (j, F) => `vec3 band${j}(float d) { vec3 c = wc${j}[0]; vec3 c2 = wd${j}[0];
      ${F.slice(1).map((_, k) => `{ float s = step(wf${j}[${k + 1}], d); c = mix(c, wc${j}[${k + 1}], s); c2 = mix(c2, wd${j}[${k + 1}], s); }`).join('\n      ')}
      return chk > 0.5 ? c2 : c; }`;
    const m = new THREE.ShaderMaterial({ uniforms: u, clipping: true, clippingPlanes: clip, side: THREE.DoubleSide,
      vertexShader: `#include <common>
        #include <clipping_planes_pars_vertex>
        varying vec3 vL;
        void main() {
          #include <begin_vertex>
          #include <project_vertex>
          vL = (modelMatrix * vec4(position, 1.0)).xyz;
          #include <clipping_planes_vertex>
        }`,
      fragmentShader: `#include <common>
        #include <clipping_planes_pars_fragment>
        ${Fs.map((F, j) => `uniform vec3 wc${j}[${F.length}]; uniform vec3 wd${j}[${F.length}]; uniform float wf${j}[${F.length}];`).join('\n        ')}
        uniform float playerA; uniform float arcR; uniform mat4 roomInv; uniform vec2 mid; uniform float phi; uniform float land;
        uniform float sHalf; uniform float oIn; uniform float oOut; uniform vec3 edgeCol; uniform float pxW; uniform float halfW;
        varying vec3 vL;
        float chk;
        ${Fs.map((F, j) => band(j, F)).join('\n        ')}
        void main() {
          #include <clipping_planes_fragment>
          vec3 p = (roomInv * vec4(vL, 1.0)).xyz; vec2 q = p.xz - mid;
          float across = q.x * cos(phi) - q.y * sin(phi), along = q.x * sin(phi) + q.y * cos(phi);
          // (its pixels along it and across it: across as many as fill its floor exactly -- its edges a pixel's -- along a
          // pixel each from where it leaves the landing; a pixel one colour, its middle's: no cut-off pixels, the user's)
          float pxA = pxW, ix = floor((across + halfW) / pxA), xc = (ix + 0.5) * pxA - halfW, x = abs(xc);
          float iy = floor((along - land) / ${KIT_PX.toFixed(6)}), yc = land + (iy + 0.5) * ${KIT_PX.toFixed(6)};
          float d = 0.0;   // (as the landings': one band, the nearest)
          chk = mod(ix + iy, 2.0);
          vec3 c = x < sHalf ? band1(d) : (x > oIn && x < oOut ? band2(d) : band0(d));
          if (x < sHalf && x > sHalf - pxA) c = edgeCol;   // (the middle stripe's edges, a pixel each: the corridor's 99)
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }` });
    m.uniforms.roomInv = shadeRoom; m.uniforms.mid = { value: new THREE.Vector2(cx, cz) };
    return m;
  };
  // (the outlook, beyond everything)
  if (outlook) at(outlook(A.outlook), 0);
  // (the picture upright, from inside -- the sky cut out of it; the glass a cone outside it, faintly blue)
  const tex = texOf(canvas); tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1; tex.offset.x = 1;
  at(new THREE.Mesh(new THREE.CylinderGeometry(rPic, rPic, high, PIC_SIDES, 1, true, start, theta), mat({ map: tex, alphaTest: 0.5 })), (top + bottom) / 2);
  const glass = at(new THREE.Mesh(new THREE.CylinderGeometry(A.glass[1], A.glass[0], high, 128, 1, true, start, theta),
    mat({ color: 0x9fd8ff, transparent: true, opacity: 0.02, depthWrite: false })), (top + bottom) / 2);
  glass.renderOrder = 1; glass.visible = false;   // (no glass behind the picture: the outlook straight -- the user's)
  // (four lift doors on every floor one can stand on -- the lift's floors' landings, E10's the atrium's floor -- each
  // behind one of the places (0, 2, 4, 6: the one you come in by among them), in a niche cut into the pillar: its face
  // left out there, the niche's sides, lintel and sill, the doors at its back -- the user's)
  // (the landings' decks from inside the pillar -- the lift doors' niches' floors: hidden by its face elsewhere)
  // (on under the cabin's front: the lift's frame `set` back in the niche, its cabin from 0.32 m behind that -- the deck
  // ending short of it, a slit to the sea under the cabin's opening door, the user's)
  const landingIn = A.pillar[0] * Math.cos(Math.asin(A.liftDoor.w / 2 / A.pillar[0])) - A.liftDoor.set - 0.36;
  const LD = A.liftDoor, R = A.pillar[0], doorAngles = [0, 1, 2, 3].map((k) => Math.PI + (k * Math.PI) / 2);   // (N E S W's places -- the one behind the door you came in by too: the doorway's cut keeps it on the atrium's side, the user's)
  const doorBases = [...new Set([...landings, floor].map((f) => { const y = landingAt(f); return +(y + 0.02).toFixed(3); }))];   // (E10's too: a landing on the atrium's floor, as the others -- the user's)
  const halfA = Math.asin(LD.w / 2 / R);
  // (the lift doors' outer leaves' front, out from the pillar's middle: 9 cm behind the door's frame at the niche's back --
  // the corridor's lift copied there, vr/main.js dressLiftDoors; its leaves 1 cm further out, vr/corridorkit.js LIFT_LEAF_OUT)
  const LEAF_AT = R * Math.cos(halfA) - LD.set - 0.09;
  // (the pillar's face cut where the niche's sides' inner faces are -- the opening's edge, xs below: once 2 cm apart, 2 cm
  // of their fronts showed in a step at the corner, the user's)
  const cutA = Math.asin(LD.w / 2 / R);
  // (the pillar's foot, one outline for all that meets it -- its round faces, its niches' sides and lintels, the decks'
  // inner edge, the black line painted on them: point for point, the user's. Its columns round it: SEG, and each
  // niche's edges; a niche: in from its edge at x = xs (its door's frame: x toward the angle's increase, z out) to its
  // back, zBack, and out again)
  // (the opening's top the corridor's lift's, 3.118 m -- its door frame's (vr/baked.js BIG_CABIN.openH), the leaves' tops
  // at it -- the user's; before 2 cm under it, 1.8 cm lower than the corridor's: the leaves' tops, 2 mm under a lintel at
  // 3.12, had flickered through it in stripes)
  const doorTop = LD.h - 0.002;
  // (its back the leaves' back, 0.21 m behind the lift's frame `set` in -- as the corridor's door frame: from there on the
  // cabin's own doorframe, its three faces' colours (vr/baked.js cabinFront), the same opening -- the user's)
  const SEG = 192, xs = LD.w / 2, zBack = R * Math.cos(halfA) - LD.set - 0.21, TAU = 2 * Math.PI;
  const angN = (x) => ((x % TAU) + TAU) % TAU, angD = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y));
  const pillarCols = [...new Set([...Array.from({ length: SEG }, (_, i) => (TAU * i) / SEG), ...doorAngles.flatMap((a) => [angN(a - cutA), angN(a + cutA)])].map((x) => +x.toFixed(12)))].sort((x, y) => x - y);
  const inNiche = (x) => doorAngles.some((d) => Math.abs(angD(x, d)) < cutA - 1e-6);
  const onCircle = (x, r = R) => [r * Math.sin(x), r * Math.cos(x)];
  const doorXZ = (a, xl, zl) => [xl * Math.cos(a) + zl * Math.sin(a), -xl * Math.sin(a) + zl * Math.cos(a)];
  /** The outline at a door's height (round, in at each niche to its back and out), x z from the pillar's middle. */
  const pillarOutline = () => {
    const out = [];
    for (const x of pillarCols) {
      if (inNiche(x)) continue;
      out.push(onCircle(x));
      const d = doorAngles.find((q) => Math.abs(angD(x, q - cutA)) < 1e-9);
      if (d !== undefined) out.push(doorXZ(d, -xs, zBack), doorXZ(d, xs, zBack));
    }
    return out;
  };
  // (the door you came in by: in the pillar at your floor's first place, behind you -- the corridor's own there, no lift:
  // its niche its frame, nothing of a lift's in it, no stripe into it, out into the corridor -- the user's)
  const yourBase = +(landingAt(floor) + 0.02).toFixed(3);
  const isEntry = (b0, a) => Math.abs(b0 - yourBase) < 1e-3 && Math.abs(a - Math.PI) < 1e-6;
  if (ATRIUM_SHARED.pillar) pillarMesh = at(new THREE.Mesh(ATRIUM_SHARED.pillar.g, ATRIUM_SHARED.pillar.m), top - ATRIUM_SHARED.pillar.top);   // (built: shared)
  else {   // (the pillar's face: a grid round it and up it, its cells in a door's opening left out)
    const ys = [...new Set([bottom, top, flareFrom, ...Array.from({ length: 48 }, (_, i) => flareFrom + ((top - flareFrom) * (i + 1)) / 49),
      ...doorBases.flatMap((b) => [b, b + doorTop])])].sort((a, b) => a - b);
    const as = [...pillarCols, TAU];
    const inDoor = (a, y) => doorBases.some((b) => y > b + 1e-3 && y < b + doorTop - 1e-3) && inNiche(a);
    const pos = [], nrm = [], run = [];
    // (how far up its surface each height is -- along its slope where it widens: its pixels' rows by it, PILLAR.pixel)
    const sAt = (() => { const step = 0.05, tab = [0]; for (let y = bottom; y < top + step; y += step) tab.push(tab[tab.length - 1] + Math.hypot(step, pillarAt(y + step) - pillarAt(y)));
      return (y) => { const f = (y - bottom) / step, i = Math.max(0, Math.min(tab.length - 2, Math.floor(f))); return tab[i] + (tab[i + 1] - tab[i]) * (f - i); }; })();
    // (its normal: out, tilted up where it widens -- dr/dy, the funnel's slope)
    const N = (a, y) => { const d = (pillarAt(y + 0.05) - pillarAt(y - 0.05)) / 0.1, l = Math.hypot(1, d); return [Math.sin(a) / l, -d / l, Math.cos(a) / l]; };
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < as.length - 1; i++) {
      const a0 = as[i], a1 = as[i + 1], y0 = ys[j], y1 = ys[j + 1];
      if (inDoor((a0 + a1) / 2, (y0 + y1) / 2)) continue;
      const P = (a, y) => [pillarAt(y) * Math.sin(a), y, pillarAt(y) * Math.cos(a)];
      for (const [a, y] of [[a0, y0], [a1, y0], [a1, y1], [a0, y0], [a1, y1], [a0, y1]]) { pos.push(...P(a, y)); nrm.push(...N(a, y)); run.push(sAt(y)); }   // (facing out)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('run', new THREE.Float32BufferAttribute(run, 1));
    // (smooth blue metal, lit live -- the sun from where it is, the sky's fill, the outlook mirrored in it (vr/main.js
    // lightPillar): the cover's; no painted rings -- the landings are its rings, the user's)
    // (its shape along its surface, for its pixels' rows and light: r and the normal's up-part by s)
    const sTop = sAt(top), yOf = (sv) => { let lo = bottom, hi = top; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (sAt(mid) < sv) lo = mid; else hi = mid; } return (lo + hi) / 2; };
    const shape = (sv) => { const y = yOf(sv), d = (pillarAt(y + 0.05) - pillarAt(y - 0.05)) / 0.1; return { r: pillarAt(y), ny: -d / Math.hypot(1, d) }; };
    pillarMesh = at(new THREE.Mesh(g, pillarMaterial(clip, shape, sTop)), 0);
    ATRIUM_SHARED.pillar = { g, m: pillarMesh.material, top };
  }
  // (each door's niche: LD.deep into the pillar, its sides and lintel and sill dark, the doors at its back: two leaves,
  // brushed, a seam between, a lit frame round them)
  // (the niches' insides -- their sides and lintels: pixels the pillar's size, each one of four greys round the old
  // plain one, a little brighter, at random -- the user's; on each face a whole number of them from edge to edge, front to back,
  // floor to lintel, side to side: none cut at its edges, the user's -- `pix` per vertex, the face's id in z)
  const NICHE_GREYS = [0x3f444a, 0x454b52, 0x4b5159, 0x42474e].map((h) => new THREE.Color(h));   // (a little brighter than the old plain #3b4148's round -- the user's)
  // (on the lintel -- face 5, its rows front to back -- the grey stripe over where the outer leaves move, as on the floor
  // under it: painted, not laid on -- a copy laid on it flickered, the user's)
  // (and on its sides -- faces 1 and 3, their columns front to back -- the same: the metal band, the black line after it)
  const nZc = Math.sqrt(R * R - xs * xs), nSD = (nZc - zBack) / Math.max(1, Math.round((nZc - zBack) / PILLAR.pixel.size)), nv = (z) => (nZc - z) / nSD;
  const niche = new THREE.ShaderMaterial({ uniforms: { greys: { value: NICHE_GREYS }, metal: { value: new THREE.Vector2(nv(LEAF_AT + 0.01), nv(LEAF_AT - 0.11)) },
    black: { value: new THREE.Vector2(nv(LEAF_AT - 0.11), nv(LEAF_AT - 0.12)) }, metalCol: { value: new THREE.Color(0x6f747b) },
    // (the outer leaves' guide in the band, as the corridor's (vr/baked.js LIFT_GUIDE): down the middle of their track, 8
    // mm, as far as each leaf's edge goes -- the low one's side (face 1) from the floor to its top shut, the high one's
    // (face 3) from its foot shut to the top -- `rowH` a side's row in metres, from the floor -- the user's)
    guide: { value: new THREE.Vector2(nv(LEAF_AT - 0.046), nv(LEAF_AT - 0.054)) }, guideCol: { value: new THREE.Color(0x1f2124) },
    rowH: { value: doorTop / Math.max(1, Math.round(doorTop / PILLAR.pixel.size)) }, guideY: { value: new THREE.Vector2((97 / 128) * 3.12, 3.12 - (94 / 128) * 3.12) } },
    clipping: true, clippingPlanes: clip, side: THREE.DoubleSide,
    vertexShader: `#include <common>
      #include <clipping_planes_pars_vertex>
      attribute vec3 pix; varying vec3 vPix;
      void main() {
        #include <begin_vertex>
        #include <project_vertex>
        vPix = pix;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <clipping_planes_pars_fragment>
      uniform vec3 greys[4]; uniform vec2 metal; uniform vec2 black; uniform vec3 metalCol; uniform vec2 guide; uniform vec3 guideCol; uniform float rowH; uniform vec2 guideY;
      varying vec3 vPix;
      float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        #include <clipping_planes_fragment>
        vec2 cell = floor(vPix.xy);   // (in its face's pixels: whole ones from its edges)
        float k = floor(h21(cell + floor(vPix.z + 0.5) * 37.0) * 4.0);   // (its face's id rounded: interpolated, it wavered -- streaks)
        vec3 c = greys[0]; if (k > 0.5) c = greys[1]; if (k > 1.5) c = greys[2]; if (k > 2.5) c = greys[3];
        float depth = vPix.z > 4.5 ? vPix.y : vPix.x;   // (front to back: the lintel's rows, the sides' columns)
        if (depth >= metal.x && depth <= metal.y) c = metalCol;
        if (depth > black.x && depth <= black.y) c = vec3(0.0);
        if (vPix.z < 4.5 && depth >= guide.x && depth <= guide.y) {   // (a side: its guide, as far as its leaf goes)
          float hy = vPix.y * rowH;
          if (vPix.z < 2.0 ? hy <= guideY.x : hy >= guideY.y) c = guideCol;
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const liftDoors = [], pickMat = mat({ visible: false });
  const pastDoor = [];
  // (each walkway's parts: `open` -- it and what on the landing leads into it -- shown once it is built; `closed` -- the
  // landing whole there, its ledge, its lines -- till then: vr/main.js buildWalkway, the user's)
  const walkways = new Map(), wk = (y, phi) => `${(+y).toFixed(3)}|${(((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).toFixed(4)}`;
  const walkwayOf = (y, phi) => walkways.get(wk(y, phi)) ?? walkways.set(wk(y, phi), { y, phi, open: [], closed: [] }).get(wk(y, phi));   // (what lies past the doorframe you came in by: shown only once the corridor is gone -- vr/main.js clipAtria)
  for (const b0 of doorBases) for (const a of doorAngles) {
    const d = new THREE.Group(); d.rotation.y = a; at(d, b0);
    if (isEntry(b0, a)) pastDoor.push(d);
    // (its front at the face's chord, its back on past the lift's frame to the cabin's front -- 0.32 m behind the frame,
    // `set` in: no slit at its sides or its top between them, the user's)
    const zf = R * Math.cos(halfA), zb = zf - LD.set - 0.36, hw = LD.w / 2;
    const box = (w, h, dp, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), m); q.position.set(x, y, z); d.add(q); };
    // (its sides and lintel: faces on the pillar's outline -- each side from the pillar's edge column back to the niche's
    // back, the lintel's front the pillar's row over the door, its own points: no slit, no step, the user's)
    {
      const y0 = b0, y1 = b0 + doorTop, pos = [], pix = [], zc = Math.sqrt(R * R - xs * xs), P2 = PILLAR.pixel.size;   // (as the pillar's pixels by it -- the user's)
      const nD = Math.max(1, Math.round((zc - zBack) / P2)), nH = Math.max(1, Math.round(doorTop / P2)), nW = Math.max(1, Math.round((2 * xs) / P2));
      const sD = (zc - zBack) / nD, sH = doorTop / nH, sW = (2 * xs) / nW;   // (its pixels: deep, high, across -- whole ones)
      const local = (x, z) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];   // (doorXZ's inverse)
      // (each face's pixel coordinates a hair inside its whole range: on an edge exactly a whole number, the pixels along it
      // flickered between two rows, the user's)
      const inset = (t, n) => 0.002 + (t * (n - 0.004)) / n;
      const vtx = (x, y, z, u, v, f, nu, nv) => { pos.push(x, y, z); pix.push(inset(u, nu), inset(v, nv), f); };
      for (const sx of [-1, 1]) {
        const [fx, fz] = onCircle(angN(a + sx * cutA)), [bx, bz] = doorXZ(a, sx * xs, zBack), f = sx + 2;
        const F0 = [fx, y0, fz, 0, 0, f], B0 = [bx, y0, bz, nD, 0, f], B1 = [bx, y1, bz, nD, nH, f], F1 = [fx, y1, fz, 0, nH, f];
        for (const q of [F0, B0, B1, F0, B1, F1]) vtx(...q, nD, nH);   // (from its front edge back, from the floor up)
      }
      const front = pillarCols.filter((x) => Math.abs(angD(x, a)) <= cutA + 1e-9).sort((x, y) => angD(x, a) - angD(y, a)).map((x) => onCircle(x));
      const lin = [...front, doorXZ(a, xs, zBack), doorXZ(a, -xs, zBack)];
      for (const t of THREE.ShapeUtils.triangulateShape(lin.map(([x, z]) => new THREE.Vector2(x, z)), [])) for (const i of t) {
        const [xl, zl] = local(lin[i][0], lin[i][1]);
        vtx(lin[i][0], y1, lin[i][1], (xl + xs) / sW, (zc - zl) / sD, 5, nW, nD);   // (its rows the sides' own, front to back; across side to side)
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('pix', new THREE.Float32BufferAttribute(pix, 3));
      const m = at(new THREE.Mesh(g, niche), 0); if (isEntry(b0, a)) pastDoor.push(m);
    }
    // (its sill the landing's deck itself, on into the pillar to the niche's back: landingIn -- no slit between them)
    // (where a click opens it: its opening)
    const pick = new THREE.Mesh(new THREE.PlaneGeometry(LD.w, LD.h), pickMat); pick.position.set(0, LD.h / 2, zf); d.add(pick);
    // (its door and cabin: the corridor's own lift's, copied in -- vr/main.js dressLiftDoors -- its opening's front at zf)
    liftDoors.push({ group: d, zf: zf - LD.set, pick, base: b0, open: 0, state: 'shut', since: 0 });
  }
  // (two orange lines round every floor one stands on, as the walkways' -- as wide, the inner before the lift doors, a
  // line from it into each, the outer near the ledge, the walkways' meeting it -- the user's; its middle stripe between
  // them, its edges; the lines into the lift doors: painted into the landing's deck, not laid on it -- planes 2 mm over
  // it showed floating, the user's: the measures here, the deck's shader draws them, landingLines)
  const landingLines = new Map();   // (a landing's deck height, b0 -> its walkways' angles round the pillar)
  let LINES = null;
  {
    const W = A.walk, lw = (W.lines[1] - W.lines[0]) * (W.floor / 2);
    const DOOR_LINE = [[16, 78], [4, 79], [5, 81], [2, 82], [3, 85]];   // (corridor.py's: pixels, entry -- from the line to the door)
    // (as the corridor's, round where you stand: its middle there, the orange lines either side as far as the corridor's
    // from its middle -- your places between them, never on one, the user's)
    const rMid = A.pillar[0] + A.stand, oMid = ((W.lines[0] + W.lines[1]) / 2) * (W.floor / 2), rIn = rMid - oMid, rOut = rMid + oMid;
    // (every line's edges on the floor's pixel rings, KIT_PX from the pillar's middle: no pixel cut by one -- the user's)
    const snapR = (r) => Math.round(r / KIT_PX) * KIT_PX;
    // (the walkway's lines where its floor draws them -- on its whole pixels: walkShaded's snapA -- so they meet exactly)
    const pxB = W.floor / Math.round(W.floor / KIT_PX), snapB = (v) => Math.round(v / pxB) * pxB;
    const bIn = snapB((W.floor / 2) * W.lines[0]), bOut = snapB((W.floor / 2) * W.lines[1]), lwB = bOut - bIn;
    // (the outer line: where a walkway leaves, it turns into the walkway's two lines -- an arc each side, tangent to it
    // and to the line, the line on over the landing to the walkway; the ring open between them -- the user's)
    const xl = (bIn + bOut) / 2, rho = 1.0, xc = xl + rho, zc = Math.sqrt((rOut + rho) ** 2 - xc * xc), beta = Math.atan2(xc, zc);
    // (its middle stripe, as the corridor's: between the two lines, FLOOR_SHARES' strip wide, lighter; its edges a pixel
    // ring each inside it -- Corridor_line_floor_edge, entry 99 -- the outer open where a walkway's stripe comes in,
    // curving into that stripe's edges, the stripe filled to them)
    const hwS = W.floor / 2 * A.floorShade.strip, e0 = snapR(rMid - hwS), e1 = snapR(rMid + hwS);
    const sB = snapB((W.floor / 2) * A.floorShade.strip), rho2 = 0.6, xc2 = sB + rho2, zc2 = Math.sqrt((e1 + rho2) ** 2 - xc2 * xc2), beta2 = Math.atan2(xc2, zc2);
    // (into each lift: from the inner line to the niche's back -- the corridor's stripe into a door, its entries by share
    // of its length, brighter toward the door)
    const zb = R * Math.cos(halfA) - LD.set - 0.36, total = DOOR_LINE.reduce((t, [px]) => t + px, 0);
    let cum = 0; const doorCum = DOOR_LINE.map(([px]) => (cum += px) / total);
    const first = (F) => [entry(Array.isArray(F[0][1]) ? F[0][1][0] : F[0][1]), entry(Array.isArray(F[0][1]) ? F[0][1][1] : F[0][1])];
    LINES = { rIn0: snapR(rIn - lw / 2), rIn1: snapR(rIn + lw / 2), rOut0: snapR(rOut - lwB / 2), rOut1: snapR(rOut + lwB / 2), beta, xc, zc, rho, lwB, xl,
      end: A.landing + 0.02, e0, e1, sB, rho2, xc2, zc2, beta2, pxB, lw, rIn, zb, doors: doorAngles, doorCum,
      // (the stripe into a lift ending 2 cm before the doors' outer leaves -- their front 10 cm behind the door's frame, at
      // the niche's front (dressLiftDoors) -- its colours moved back with it, the darkest part the shorter: the user's;
      // vr/corridorkit.js LIFT_STRIPE_BACK. Before, it ran on under the leaves to `zb`)
      stop: LEAF_AT + 0.01,   // (where it was: 1 cm before the leaves now, they 1 cm further out -- the user's)
      // (across the niche from the orange stripe's end: 12 cm of the inner doorframe's metal, then 1 cm black -- with the
      // cabin frame's first, BIG_CABIN.sill.edge, the 2 cm line where the lift meets it -- vr/baked.js LIFT_TRACK in the corridor -- the niche's whole
      // width: its sides' line stops at it, `cut` (a niche's pixel short of that line before) -- the user's)
      track: { metal: [LEAF_AT - 0.11, LEAF_AT + 0.01], black: [LEAF_AT - 0.12, LEAF_AT - 0.11], x: xs,
        metalCol: new THREE.Color(0x6f747b).toArray().map((v) => v.toFixed(5)).join(', ') },
      // (the low leaf's footprint: 10 cm from its front, across from the opening's end to the seam -- LIFT_SPLIT's 58.5 of
      // 112 -- in the door's frame here)
      hole: { x: [-xs + 0.002, -xs + (58.5 / 112) * 2 * xs], z: [LEAF_AT - 0.10, LEAF_AT] },
      orange: first(FLOOR_DIST.orange), strip: first(FLOOR_DIST.strip), edge: entry(99), doorCols: DOOR_LINE.map(([, e]) => entry(e)) };
    for (const b0 of doorBases) landingLines.set(b0.toFixed(3), bridges.filter(({ floor: bf }) => Math.abs(landingAt(bf) + 0.02 - b0) < 0.03).map(({ col }) => theta * (1 - col / width)));   // (E10's: on the floor itself, b0 its)
  }
  // (the atrium's floor and its top, solid; a landing round the pillar at every floor the lift lets you out at -- its
  // deck, its edge, its underside -- yours among them)
  // (the undersides as light as the edges: a flat dark one read as a shadow in the sky from below -- the user's)
  // (the landings' deck the walkways' floor's blue-grey, its ledge their kerbs' -- the user's)
  // (as the walkways' first part -- the one meeting them, the lightest (A.walk.first): its floor, its kerbs' faces, tops
  // and outsides, its underside -- the user's)
  // (the ledges', kerbs' and edges' colours palette 3's floor entries too: the walkways' the same -- the user's)
  const KERB = A.kerbEntries, kc = (k) => entry(KERB[k]);
  const seamUnder = mat({ color: SEAM_GREY });
  // (a landing's deck: its lines painted in -- its own walkways' ways out; the shared `deck` the rest's)
  const landingDeck = (b0) => (LINES ? shaded('floor', { r: R, xs, cut: LEAF_AT + 0.01, doors: doorAngles.map(angN) }, { ...LINES, bridges: landingLines.get(b0.toFixed(3)) ?? [] }) : deck);
  const deck = shaded('floor', { r: R, xs, cut: LEAF_AT + 0.01, doors: doorAngles.map(angN) }), ledgeFace = mat({ color: kc('face') }), ledgeTop = mat({ color: kc('top') }), side = mat({ color: kc('side') }), under = mat({ color: kc('under') }), dark = mat({ color: 0x15171b });
  // (a landing's deck and underside: DISC segments round -- the walkways' floors meet its edge at its own points: edgeAt)
  const DISC = 192;
  const disc = (r0, r1, y, m) => { const d = new THREE.Mesh(new THREE.RingGeometry(r0, r1, DISC), m); d.rotation.x = -Math.PI / 2; return at(d, y); };
  /** The landing's edge (radius R, its DISC chords) in a walkway's frame (turned by phi), from angle a0 to a1 round from
   *  its middle: its own corners between, the chords' points at a0 and a1 -- point to point with it, no slit (the
   *  user's). Ring vertex k is at the turn pi / 2 + 2 pi k / DISC (RingGeometry, laid flat). */
  const edgeAt = (R, phi, a0, a1) => {
    const ang = (k) => Math.PI / 2 + (2 * Math.PI * k) / DISC - phi, P = (k) => [R * Math.sin(ang(k)), R * Math.cos(ang(k))];
    const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)), kOf = (a) => Math.floor(((norm(a + phi - Math.PI / 2) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI / DISC));
    const on = (a) => {   // (the chord's point in the direction a)
      const k = kOf(a), [x0, z0] = P(k), [x1, z1] = P(k + 1), dx = Math.sin(a), dz = Math.cos(a);
      const ex = x1 - x0, ez = z1 - z0, t = (x0 * dz - z0 * dx) / (ex * -dz + ez * dx);   // (x0 + t e on the ray)
      return [x0 + t * ex, z0 + t * ez];
    };
    const out = [on(a0)];
    for (let k = kOf(a0) + 1; ; k++) { const a = norm(ang(k)); if (norm(a - a0) <= 0 || norm(a1 - a) <= 0) break; out.push(P(k)); }
    out.push(on(a1));
    return out;
  };
  // (its floor a garden -- soil and plants round E10's landing, the path to the Kapelle kept clear, the user's -- and its
  // top solid, the tower over it, its underside)
  // (in the frame of the view it was built for -- its parts placed as there, one (the bushes) at its own height after:
  // a holder at that view's 0 -- and in another's moved by how much lower or higher its foot is)
  if (ATRIUM_SHARED.garden) at(ATRIUM_SHARED.garden.holder.clone(), bottom - ATRIUM_SHARED.garden.bottom);   // (built: shared, its parts the same)
  else {
    const holder = new THREE.Group();
    buildGarden((m, y) => { m.position.set(0, y, 0); holder.add(m); return m; }, mat, bottom, landingIn, A.glass[0] + 0.01, A.landing,
      bridges.filter((b) => b.ground).map((b) => theta * (1 - b.col / width)));
    at(holder, 0); ATRIUM_SHARED.garden = { holder, bottom };
  }
  disc(A.pillar[1] - 0.01, A.glass[1] + 0.01, top, dark);
  // (the compass on every landing: N, E, S, W painted on its deck, each toward its way -- the group turned to the
  // world's compass by the door you came in, vr/main.js placeRoom; the user's)
  const compass = new THREE.Group(); at(compass, 0);
  const targets = [];
  /** Where a walkway meets a landing (in the walkway's frame: the pillar's middle at 0, out along +z): the ledge's inner
   *  circle and the kerb's inner side joined by an arc round C, rho m -- its outer side and the ledge's outside by the
   *  same, rho less the top's width: the band as wide all along, no step, no overlap (the user's). a: the ledge's end,
   *  round from the walkway's middle; zs: where the kerbs' straight part starts. */
  function joinAt() {
    const W = A.walk, h = W.floor / 2, ri = A.landing - W.top, rho = 1.0;
    const cx = h + rho, cz = Math.sqrt((ri + rho) ** 2 - cx * cx);
    return { h, o: h + W.top, ri, ro: A.landing, rho, c: [cx, cz], a: Math.atan2(cx, cz), zs: cz };
  }
  /** Where a walkway meets E11's outer ring, R its inner edge (the walkway's frame, as joinAt): the kerb's inner side
   *  and the ring's ledge's face -- R + its top, the ring walked beyond it -- joined by an arc round C, rho m, inside
   *  the ledge's circle; the kerb's outer side and the ring's edge by the same, rho less the top's width (the user's).
   *  a: the ledge's end, round from the walkway's middle; zs: where the kerbs' straight part ends. */
  function joinRing(R) {
    const W = A.walk, h = W.floor / 2, ri = R + W.top, rho = 1.0;
    const cx = h + rho, cz = Math.sqrt((ri - rho) ** 2 - cx * cx);
    return { h, o: h + W.top, ri, R, rho, c: [cx, cz], a: Math.atan2(cx, cz), zs: cz };
  }
  /** A slab: an outline (x, z points, in order) from y0 up to y1 -- its top `top`'s, its bottom `bottom`'s (null: none),
   *  edge i's side `sides(i)`'s (null: none). */
  function slab(pts, y0, y1, top, bottom, sides) {
    const g = new THREE.Group(), tri = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
    const face = (yy, m) => { if (!m) return; const pos = []; for (const t of tri) for (const i of t) pos.push(pts[i][0], yy, pts[i][1]);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.add(new THREE.Mesh(geo, m)); };
    face(y1, top); face(y0, bottom);
    for (let i = 0; i < pts.length; i++) {
      const m = sides(i); if (!m) continue;
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z0], 3)); g.add(new THREE.Mesh(geo, m));
    }
    return g;
  }
  const arcPts = (c, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)]; });
  const placeTargets = (y, outerR = null) => {
    // (on your landing eight places to go, a ring each, round the compass -- N, NE, E ... -- the four letters in theirs:
    // clicked or walked to (W A S D), you there, looking out -- vr/main.js atriumTarget, the user's)
    // (eight round the pillar, one of them where you come in -- straight out from the door: you on it at once, the user's)
    for (let k = 0; k < 8; k++) {
      // (in the room's frame, not the compass's: k = 0 where you come in, the room's origin -- straight out from the door,
      // the pillar's middle at (cx, cz) behind you -- then on round it)
      const b = Math.PI + (k * Math.PI) / 4, r = pillarAt(y) + A.stand;
      // (where it is -- shown as the corridor's step marker, under the pointer only: vr/main.js showMarker)
      const ring = new THREE.Object3D(); ring.position.set(cx + r * Math.sin(b), y + 0.035, cz + r * Math.cos(b)); group.add(ring);
      const pick = new THREE.Mesh(new THREE.CircleGeometry(1.62, 32), mat({ visible: false })); pick.rotation.x = -Math.PI / 2; pick.position.copy(ring.position); group.add(pick);
      targets.push({ name: `place ${k}`, mesh: ring, pick, k, out: false });
    }
    // (E11's outer ring walkable too, the user's: eight more on it, each where its way out from the landing's place meets
    // it -- straight out, by the bridge: its inner edge and `stand` on, as the landing's are off the pillar)
    if (outerR) for (let k = 0; k < 8; k++) {
      const b = Math.PI + (k * Math.PI) / 4;
      const ring = new THREE.Object3D(); ring.position.set(cx + outerR * Math.sin(b), y + 0.035, cz + outerR * Math.cos(b)); group.add(ring);
      const pick = new THREE.Mesh(new THREE.CircleGeometry(1.62, 32), mat({ visible: false })); pick.rotation.x = -Math.PI / 2; pick.position.copy(ring.position); group.add(pick);
      targets.push({ name: `ring ${k}`, mesh: ring, pick, k, out: true });
    }
    // (where each leads: its two neighbours round its ring, and its spoke -- the landing's place out to the ring's, the
    // ring's in -- a corridor's graph: vr/main.js atriumTarget, atriumStep)
    for (const t of targets) t.links = targets.filter((u) => u !== t && ((u.out === t.out && (u.k === (t.k + 1) % 8 || u.k === (t.k + 7) % 8)) || (u.out !== t.out && u.k === t.k)));
  };
  // (your floor's -- a landing, or E10's the atrium's floor itself; E11's outer ring's too, by its bridges)
  placeTargets(landingAt(floor), floor.outer ? rPic - floor.outer[0] + A.stand : null);
  const drawn = new Set();
  for (const f of [...landings, floor]) {
    const y = landingAt(f);
    if (drawn.has(y.toFixed(3))) continue;   // (yours among the lift's: once)
    drawn.add(y.toFixed(3));
    // (its top from the pillar's outline -- its own points, into each niche to its back -- out to its edge, the ring's
    // DISC chords: the walkways meet them edge to edge; its underside as before, on under the pillar)
    {
      const outer = Array.from({ length: DISC }, (_, k) => onCircle(Math.PI / 2 + (TAU * k) / DISC, A.landing)), hole = pillarOutline();
      const tri = THREE.ShapeUtils.triangulateShape(outer.map(([x, z]) => new THREE.Vector2(x, z)), [hole.map(([x, z]) => new THREE.Vector2(x, z))]);
      const all = [...outer, ...hole], pos = []; for (const t of tri) for (const i of t) pos.push(all[i][0], 0, all[i][1]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      at(new THREE.Mesh(g, landingDeck(y + 0.02)), y + 0.02);   // (its lines painted in: landingLines)
    }
    // (its underside: a black line a floor pixel wide round the pillar where it meets it -- all round, the user's -- the
    // underside's colour on out from it, the two flush, not one over the other)
    disc(R - 0.01, R + KIT_PX, y - A.edge, seamUnder); disc(R + KIT_PX, A.landing, y - A.edge, under);
    // (its ledge round its edge, as the walkways' kerbs: upright from the deck, a flat top, its outside the edge's
    // -- open where a walkway leaves it, as wide as the walkway with its kerbs)
    {
      const W = A.walk, kr = A.landing, foot = kr - W.top, F = joinAt();
      const gaps = bridges.filter(({ floor: bf }) => Math.abs(landingAt(bf) - y) < 1e-3).map(({ col }) => theta * (1 - col / width))
        .map((p) => ({ a: p - F.a, b: p + F.a }));   // (where the fillet into the walkway's kerb takes over: joinAt)
      // (the arcs between the gaps, round from each gap's end to the next's start)
      const norm = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const cuts = gaps.map((g) => ({ a: norm(g.a), len: g.b - g.a })).sort((p, q) => p.a - q.a);
      const arcs = [];
      if (!cuts.length) arcs.push([0, 2 * Math.PI]);
      else cuts.forEach((c, i) => { const n = cuts[(i + 1) % cuts.length], from = c.a + c.len, to = n.a + (i + 1 === cuts.length ? 2 * Math.PI : 0); if (to - from > 1e-3) arcs.push([from, to - from]); });
      const face = [new THREE.Vector2(foot, y + 0.005), new THREE.Vector2(foot, y + W.kerb)];   // (upright -- the user's)
      const topP = [new THREE.Vector2(foot, y + W.kerb), new THREE.Vector2(kr, y + W.kerb)];
      const outP = [new THREE.Vector2(kr, y + W.kerb), new THREE.Vector2(kr, y - A.edge)];   // (on down over the rim: no crack where they met, their segments not the same)
      for (const [p0, len] of arcs) {
        const seg = Math.max(4, Math.round(len * 40));
        for (const [pts, m] of [[face, ledgeFace], [topP, ledgeTop], [outP, side]]) at(new THREE.Mesh(new THREE.LatheGeometry(pts, seg, p0, len), m), 0).position.y = 0;
        if (cuts.length) continue;   // (its ends at walkways go on in their fillets: nothing to close)
        for (const ph of [p0, p0 + len]) {
          const sh = new THREE.Shape([new THREE.Vector2(foot, y + 0.005), new THREE.Vector2(foot, y + W.kerb), new THREE.Vector2(kr, y + W.kerb), new THREE.Vector2(kr, y + 0.005)]);
          const e = new THREE.Mesh(new THREE.ShapeGeometry(sh), side); e.rotation.y = ph - Math.PI / 2; at(e, 0).position.y = 0;
        }
      }
    }
    // (no compass letters on the deck any more -- N E S W were the shafts' ways (gangx 20 north, 80 east, 60 south, 40
    // west: the pillar's doors, vr/main.js PILLAR_SHAFTS) -- the user's)
    // (its rim: from its underside to its top -- the ledge's outside the same face, below: no seam between them)
    at(new THREE.Mesh(new THREE.CylinderGeometry(A.landing, A.landing, A.edge, 96, 1, true), side), y - A.edge / 2);
    if (f.outer) {   // (a walkway round the outside, along the picture's inside, `outer` m wide: E11's shops')
      // (the slab E11's shops stand on and E10 looks up at -- its deck as the landings', a ledge along its inner edge as
      // theirs: 20 x 20 cm, its walkable side the face's, its drop side on down over the slab's edge -- the user's)
      // (all the way round -- the user's: for a while the east half only)
      // (its slab down to the picture's row `outer[1]`: from the row over the purple line to the dark blue's foot -- the user's)
      // (its outer edge on the picture's corners, PIC_SIDES round -- the user's)
      const r1 = rPic, r0 = r1 - f.outer[0], W = A.walk, yU = top - f.outer[1] * row - y, V2 = (x, yy) => new THREE.Vector2(x, yy), a0 = 0, aLen = theta, segs = Math.round(PIC_SIDES * aLen / theta);
      const round = (rr0, rr1, yy, m) => { const d = new THREE.Mesh(new THREE.RingGeometry(rr0, rr1, segs, 1, a0 - Math.PI / 2, aLen), m); d.rotation.x = -Math.PI / 2; return at(d, yy); };
      // (its top E11's ground, lev11gnd, from above; its underside E10's ceiling, lev10dec, from below -- the user's: as the
      // game lays them over the views (0EC8:563B..56EE), four times round, a copy every 320 of the picture's columns from
      // the view's first, the picture's 800 -- so in the room's angles, a copy every quarter turn from 0; their rows across
      // the ring: the ground's foot, the screen's nearest, at its inner edge, its top at the picture; the ceiling's top
      // row, the nearest overhead, at the inner edge, its 20 rows the game copies out to the picture)
      const overlay = (yy, img, rows, nearTop) => {
        if (!img) return null;
        // (its pixels square on the ring -- the user's: as many rows across it as a picture's column is wide at its middle,
        // each the game's row at that share of its `rows`, turned sideways by a step a row so a row seen twice is not a
        // stripe: the same colours row by row, a like pattern)
        const n = Math.round((r1 - r0) / ((theta * (r0 + r1)) / 2 / width)), w = img.width;
        const src = document.createElement('canvas'); src.width = w; src.height = img.height; const sg = src.getContext('2d'); sg.drawImage(img, 0, 0);
        const sp = sg.getImageData(0, 0, w, img.height).data, c = document.createElement('canvas'); c.width = w; c.height = n;
        const g = c.getContext('2d'), out = g.createImageData(w, n);
        for (let i = 0; i < n; i++) {
          const j = Math.min(rows - 1, Math.floor(((i + 0.5) * rows) / n)), shift = (i * 97) % w;
          for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) out.data[(i * w + x) * 4 + k] = sp[(j * w + ((x + shift) % w)) * 4 + k];
        }
        g.putImageData(out, 0, 0);
        const t = texOf(c); t.wrapS = THREE.RepeatWrapping;
        const d = round(r0, r1, yy, mat({ map: t })), uv = d.geometry.attributes.uv, p = d.geometry.attributes.position;
        for (let i = 0; i < uv.count; i++) {
          const X = p.getX(i), Y = p.getY(i), phi = a0 + (aLen * (i % (segs + 1))) / segs, s = (Math.hypot(X, Y) - r0) / (r1 - r0);
          uv.setXY(i, 4 * (1 - phi / theta), nearTop ? 1 - s : s);
        }
        uv.needsUpdate = true;
        return d;
      };
      const O = f.outer[2] ?? {};
      overlay(y + 0.02, O.ground, 32, false) ?? round(r0, r1, y + 0.02, deck);
      overlay(y + yU, O.ceiling, 20, true) ?? round(r0, r1, y + yU, under);
      // (its edge's face from the deck down, all round; the ledge over it open where a walkway from the landing arrives,
      // from where the walkway's kerbs curve into it -- joinRing)
      at(new THREE.Mesh(new THREE.LatheGeometry([V2(r0, y + 0.02), V2(r0, y + yU)], segs, a0, aLen), side), 0).position.y = 0;
      const ga = joinRing(r0).a, cuts = bridges.filter((b) => b.ring && Math.abs(landingAt(b.floor) - y) < 1e-3)
        .map(({ col }) => (((theta * (1 - col / width) - ga) % theta) + theta) % theta).sort((p, q) => p - q);
      const arcs = cuts.length ? cuts.map((c, i) => [c + 2 * ga, (cuts[(i + 1) % cuts.length] + (i + 1 === cuts.length ? theta : 0)) - c - 2 * ga]) : [[a0, aLen]];
      // (the ledge round finely, its outside just inside the deck's edge -- its PIC_SIDES chords -- and 1 cm below the deck:
      // the deck's edge, between the chords and the ledge's coarser ones, showed in thin bright streaks -- the user's)
      const rs = r0 * Math.cos(Math.PI / segs) - 0.001;
      for (const [p0, len] of arcs) {
        const n = Math.max(4, Math.round(len * 400));
        for (const [pts, m] of [[[V2(r0 + W.top, y + 0.02), V2(r0 + W.top, y + W.kerb)], ledgeFace], [[V2(r0 + W.top, y + W.kerb), V2(rs, y + W.kerb)], ledgeTop],
          [[V2(rs, y + W.kerb), V2(rs, y + 0.01)], side]]) at(new THREE.Mesh(new THREE.LatheGeometry(pts, n, p0, len), m), 0).position.y = 0;
        // (its ends at walkways go on in their fillets, joinRing: nothing to close)
      }
      for (const a of aLen < theta ? [a0, a0 + aLen] : []) {   // (its two ends closed, if it has ends: the slab's, the ledge's)
        const sh = new THREE.Shape([V2(r0, y + yU), V2(r1, y + yU), V2(r1, y + 0.02), V2(r0 + W.top, y + 0.02), V2(r0 + W.top, y + W.kerb), V2(r0, y + W.kerb)]);
        const e = new THREE.Mesh(new THREE.ShapeGeometry(sh), side); e.rotation.y = a - Math.PI / 2; at(e, 0).position.y = 0;
      }
    }
  }
  // (the walkways the game builds out to its places -- `megaani steg.gra`, there for good: from the landing to the
  // picture, the way the script's scroll turns to. As the game draws them (the user's): a corridor's floor -- as wide,
  // 5.3 m between the kerbs' feet (corridor.py: the walls' backs 8 m apart, the bottom blocks' faces 1.35 m out), its
  // two orange lines where the corridor's are (FLOOR_SHARES 0.476..0.596 of the half width) -- low kerbs either side,
  // upright, a flat top (the user's); in six parts as long, a joint between them, lighter toward the pillar.
  // All as long (the game's frame counts, its painting's depths, left aside: the user's), out to the picture)
  const B = A.walk, half = B.floor / 2, reach = Math.min(...bridges.map(({ floor: f }) => pictureAt(landingAt(f)))) - 0.15;
  const floorTex = (() => {   // (across: its blue-grey, a little lighter in the middle, the orange lines)
    const c = document.createElement('canvas'); c.width = 256; c.height = 4; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 256, 0);
    for (const [k, col] of [[0, '#3d6a72'], [0.5, '#4c7f88'], [1, '#3d6a72']]) gr.addColorStop(k, col);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 4);
    g.fillStyle = '#d8452a';
    for (const sgn of [-1, 1]) { const a = 128 + sgn * 128 * B.lines[0], b = 128 + sgn * 128 * B.lines[1]; g.fillRect(Math.min(a, b), 0, Math.abs(b - a), 4); }
    const t = canvasTexture(c, { min: 'linear' }); return t;
  })();
  void floorTex;
  const kerbFace = ledgeFace, kerbTop = ledgeTop, kerbOut = side, kerbUnder = under, joint = mat({ color: 0x1d2c30 }), jointOver = joint;   // (no offset: it pulled its sides over the kerbs' ends -- nothing runs over the cut now)
  /** A prism along z (0..len) of a convex cross-section (x, y points), each side its material, both ends closed with
   *  `cap`'s (a fan: no open ends, nothing seen through them). */
  const prism = (pts, len, mats, cap = mats[mats.length - 1]) => {
    const pos = [], groups = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], k = pos.length / 3;
      pos.push(x0, y0, 0, x1, y1, 0, x1, y1, len, x0, y0, 0, x1, y1, len, x0, y0, len);
      groups.push([k, 6, mats[i] ?? mats[0]]);
    }
    for (const z of [0, len]) {
      const k = pos.length / 3;
      for (let i = 1; i < pts.length - 1; i++) pos.push(pts[0][0], pts[0][1], z, pts[i][0], pts[i][1], z, pts[i + 1][0], pts[i + 1][1], z);
      groups.push([k, 3 * (pts.length - 2), cap]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const ms = [...new Set(groups.map((q) => q[2]))]; groups.forEach(([k, n, m]) => g.addGroup(k, n, ms.indexOf(m)));
    return new THREE.Mesh(g, ms);
  };
  for (const { floor: f, col, zone, ground, ring } of bridges) {

    // (its kerbs straight from where the fillets into the ledge end (joinAt); its first part's floor and deck back to the
    // landing's round edge -- meeting it edge to edge, no wedge, no overlap -- the user's)
    // (the landing's piece -- from its edge round the ledge's arcs to where they end, F.zs -- then a cut, then its six
    // parts, a cut between each: the first part not on into the landing's piece, the user's)
    const Jt = ground || ring ? 0 : B.joint;   // (E10's path to the Kapelle, E11's to its ring, in one piece: no cuts -- the user's)
    // (E11's out to its outer ring's inner edge -- its last part's far end on the ring's round edge -- the user's)
    const R = ring ? rPic - f.outer[0] : reach;
    const F = joinAt(), r0 = F.zs + Jt, L = (R - r0 - (B.parts - 1) * Jt) / B.parts;
    const y = landingAt(f), phi = theta * (1 - col / width);
    const b = new THREE.Group(); b.rotation.y = phi;
    for (let k = 0; k < B.parts; k++) {
      const z0 = r0 + k * (L + Jt), part = new THREE.Group(); part.position.z = z0; b.add(part);
      // (the landing's piece -- the adapter, round the ledge's arcs to the cut -- always there, its own; the parts built)
      const adapter = k ? null : new THREE.Group(); if (adapter) { adapter.position.z = z0; b.add(adapter); b.userData.adapter = adapter; }
      const toA = (m) => (adapter ? adapter.add(m) : part.add(m));
      const outer = half + B.top;
      // (its floor banded by the distance from you, as the landings' -- its kerbs the ledges' colours)
      const pFloor = (b.userData.floorMat ??= walkShaded(phi)), pFace = kerbFace, pTop = kerbTop, pOut = kerbOut, pUnder = kerbUnder;
      // (the floor 2 cm over the deck's top -- not on it: no flicker between them -- and 2 cm into the kerbs' faces either
      // side, no slit along its edges)
      // (the ring's walkways' last part: its kerbs curving into the ring's ledge, joinRing -- its floor and deck out to the
      // ring's round edge, along the kerbs' outsides round the curves: nothing open beside them)
      const toRing = ring && k === B.parts - 1, G = toRing ? joinRing(R) : null;
      if (toRing) {
        const back = arcPts(G.c, G.rho - B.top, -Math.PI / 2, G.a), edge = arcPts([0, 0], R, G.a, -G.a, 16).slice(1, -1);
        const pts = [[-outer, 0], [outer, 0], ...back, ...edge, ...back.slice().reverse().map(([x, z]) => [-x, z])].map(([x, z], i) => (i < 2 ? [x, z] : [x, z - z0]));
        const e0 = 1 + back.length, e1 = e0 + edge.length;   // (edges e0..e1: along the ring's edge -- no wall, the ring's own face)
        part.add(slab(pts, -A.edge, 0, pOut, pUnder, (i) => (i >= e0 && i <= e1 ? null : pOut)));
        const fw = B.floor / 2 + 0.02, tri = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []), pos = [], uv = [];
        for (const t of tri) for (const i of t) { pos.push(pts[i][0], 0.02, pts[i][1]); uv.push((Math.max(-fw, Math.min(fw, pts[i][0])) + fw) / (2 * fw), 0); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        part.add(new THREE.Mesh(geo, pFloor));
        for (const sx of [-1, 1]) {   // (the fillets: the kerbs turning into the ring's ledge -- its colours, as the landing's)
          const inner = arcPts(G.c, G.rho, -Math.PI / 2, G.a), outerA = arcPts(G.c, G.rho - B.top, -Math.PI / 2, G.a);
          const band = [...inner, ...outerA.slice().reverse()].map(([x, z]) => [sx * x, z - z0]), ni = inner.length;
          part.add(slab(sx > 0 ? band : band.slice().reverse(), 0, B.kerb, ledgeTop, null, (i) => {
            const j = sx > 0 ? i : band.length - 2 - i;
            return j < ni - 1 ? ledgeFace : j >= ni && j < band.length - 1 ? side : null;   // (its ends on into the kerb and the ledge)
          }));
        }
      } else if (k) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(B.floor + 0.04, L), pFloor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.02, L / 2); part.add(fl); }
      else {   // (its floor from the landing's edge -- the circle's arc -- round the fillets' insides, 2 cm under them, then on
        // to its far end: no slit along the fillets; uv across for the lines)
        const fw = B.floor / 2 + 0.02, Fj = joinAt(), a0 = Math.PI + Math.atan2(Fj.c[0], Fj.c[1]);
        const fil = arcPts(Fj.c, Fj.rho - 0.02, a0, 1.5 * Math.PI, 24).filter(([x, z]) => Math.hypot(x, z) >= A.landing);   // (beyond the landing)
        const start = fil.length ? Math.atan2(fil[0][0], fil[0][1]) : Math.asin(fw / A.landing);
        // (its near edge the landing's own: its chords' points, from one fillet's start round to the other's)
        const edge = edgeAt(A.landing, phi, -start, start);
        const pts = [...edge, ...fil, [fw, Fj.zs], [-fw, Fj.zs], ...fil.slice().reverse().map(([x, z]) => [-x, z])].map(([x, z]) => [x, z - z0]), tri = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []), pos = [], uv = [];
        const uw = B.floor / 2 + 0.02;
        for (const t of tri) for (const i of t) { pos.push(pts[i][0], 0.02, pts[i][1]); uv.push((pts[i][0] + uw) / (2 * uw), 0); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        toA(new THREE.Mesh(geo, pFloor));
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(B.floor + 0.04, L), pFloor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.02, L / 2); part.add(fl);   // (and the part itself, after the cut)
      }
      if (toRing) { /* (its deck above, to the ring's edge) */ } else if (k) part.add(prism([[-outer, -A.edge], [outer, -A.edge], [outer, 0], [-outer, 0]], L, [pUnder, pOut, pOut, pOut], pOut));   // (the deck under it all)
      else {   // (the first: its outline from the landing's edge round the fillets' outsides, then straight -- no wall where it
        // meets the landing)
        // (the landing's edge: no wall -- it goes on into the landing; round the fillets' outsides and on along the sides,
        // and its far end: walls)
        // (its arc 5 cm in under the landing: the landing's 96 chords and its finer arc not quite meeting -- a hairline; the
        // same colour, the overlap unseen)
        const arc = arcPts([0, 0], A.landing - 0.05, 0, Math.atan2(F.c[0], F.c[1])), fil = arcPts(F.c, F.rho - B.top, Math.PI + Math.atan2(F.c[0], F.c[1]), 1.5 * Math.PI).slice(1);
        const right = [...arc, ...fil], na = arc.length;
        // (the middle point once: the left side mirrored without it -- twice, the triangulation lost faces, a hole)
        const zEnd = F.zs - z0;   // (the landing's piece ends where the arcs do)
        const pts = [...right.map(([x, z]) => [x, z - z0]), [outer, zEnd], [-outer, zEnd], ...right.slice(1).reverse().map(([x, z]) => [-x, z - z0])];
        const n = pts.length, onArc = (i) => i < na - 1 || i >= n - (na - 1);   // (edges i: pts[i] to pts[i + 1])
        toA(slab(pts, -A.edge, 0, pUnder, pUnder, (i) => (onArc(i) ? null : pOut)));
        // (and closing it at the cut till the walkway is built: a ledge's block across it -- the user's)
        // (3 mm proud of the cut, 1 cm in from the sides, its underside 3 mm up: its faces in no other's plane -- the
        // piece's end wall, the fillets' ends, its underside -- they flickered in stripes, the user's)
        { const blk = new THREE.Mesh(new THREE.BoxGeometry(2 * outer - 0.02, B.kerb + A.edge - 0.003, B.top), ledgeTop); blk.position.set(0, (B.kerb - A.edge + 0.003) / 2, zEnd - B.top / 2 + 0.003); adapter.add(blk); b.userData.block = blk; }
        part.add(prism([[-outer, -A.edge], [outer, -A.edge], [outer, 0], [-outer, 0]], L, [pUnder, pOut, pOut, pOut], pOut));   // (the part's own deck)
        // (the fillets: the ledge turning into the kerbs either side -- its colours)
        for (const sx of [-1, 1]) {
          const a0 = Math.PI + Math.atan2(F.c[0], F.c[1]), a1 = 1.5 * Math.PI;
          const inner = arcPts(F.c, F.rho, a0, a1), outerA = arcPts(F.c, F.rho - B.top, a0, a1);
          const ring = [...inner, ...outerA.slice().reverse()].map(([x, z]) => [sx * x, z - z0]), ni = inner.length;
          toA(slab(sx > 0 ? ring : ring.slice().reverse(), 0, B.kerb, ledgeTop, null, (i) => {   // (from the deck's top: its walls on from the deck's, no gap)
            const j = sx > 0 ? i : ring.length - 2 - i;
            return j < ni - 1 ? ledgeFace : j >= ni && j < ring.length - 1 ? side : j === ni - 1 ? side : null;   // (its end at the cut closed)
          }));
        }
      }
      for (const sx of [-1, 1]) {   // (the kerbs: upright from the floor's edge -- the user's -- the flat top, down outside)
        const p = [[half, 0], [half, B.kerb], [outer, B.kerb], [outer, 0]].map(([x, yy]) => [sx * x, yy]);
        part.add(prism(sx > 0 ? p : p.reverse(), toRing ? G.zs - z0 : L, sx > 0 ? [pFace, pTop, pOut, pUnder] : [pOut, pTop, pFace, pUnder], pOut));
      }
      // (the joint before it: a dark seam in the floor and the deck, flush -- the kerbs parted by it)
      // (the first's too, where it leaves the landing -- where the ledge's arcs end and its kerbs begin: a cut between the
      // landing and it, as between its parts -- the user's)
      // (the first's over everything there: the landing's lines and fill run on under it)
      if (Jt) { const top = k ? 0.025 : 0.03, j = new THREE.Mesh(new THREE.BoxGeometry(2 * outer, A.edge + top, B.joint - 0.002), k ? joint : jointOver); j.position.set(0, (top - A.edge) / 2, -B.joint / 2); part.add(j); }
      (b.userData.parts ??= []).push(part);
    }
    at(b, y);
    // (E10's to the Kapelle and E11's to its ring: there for good, their blocks not -- not built, the user's)
    if (ground || ring) { if (b.userData.block) b.userData.block.visible = false; if (ring) walkwayOf(y, phi).ring = b; }   // (E11's: the way out of its shops -- vr/main.js atriumPose)
    else { walkwayOf(y, phi).bridge = b; walkwayOf(y, phi).zone = zone; }
  }
  // (your floor's band: the 112 rows of its view (screen rows 32..143) -- what its script shows and says, there, on the
  // cone)
  const bandRow0 = floor.r0, band = V.rows * row, hi = top - bandRow0 * row, rBand = pictureAt(hi - band / 2);
  group.userData.pano = { width, base: canvas, tex, r: rBand, theta, start, hi, high: band, cx, cz,
    /** The picture's pixel a ray in the room's frame meets on the cone: x its column, y the screen's row of your band
     *  (32..143; above it less, below more) -- or null. */
    pixelAt(o, d) {
      let r = pictureAt(o.y), x = 0, y = 0, z = 0;
      for (let k = 0; k < 4; k++) {   // (the cone's radius where the ray meets it: a cylinder's, again at that height)
        const ox = o.x - cx, oz = o.z - cz, a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - r * r, disc2 = b * b - 4 * a * c;
        if (a < 1e-9 || disc2 < 0) return null;
        const t = (-b + Math.sqrt(disc2)) / (2 * a);
        x = ox + d.x * t; z = oz + d.z * t; y = o.y + d.y * t; r = pictureAt(y);
      }
      if (y < bottom || y > top) return null;
      const u = ((((Math.atan2(x, z) - start) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / theta;
      return { x: (1 - u) * width, y: V.row0 + (top - y) / row - bandRow0, h: y };   // (h: its height, the room's frame)
    },
    layer(k) {
      const c2 = document.createElement('canvas'); c2.width = width; c2.height = V.rows;
      const t = canvasTexture(c2, { mag: 'nearest', min: 'nearest' });
      t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1;
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(pictureAt(hi) - 0.01 * k, pictureAt(foot) - 0.01 * k, band, 128, 1, true, start, theta), mat({ map: t, transparent: true, depthWrite: false }));
      at(mesh, hi - band / 2); mesh.renderOrder = 1 + k; mesh.visible = false;
      return { mesh, canvas: c2, g: c2.getContext('2d'), tex: t };
    } };
  group.userData.box = { lo: hi - band, hi, W: 1 };
  group.userData.sides = { floor: new THREE.Color(0), ceiling: new THREE.Color(0), left: new THREE.Color(0), right: new THREE.Color(0), wall: new THREE.Color(0) };
  group.userData.inside = A.stand;   // (the door in the pillar, behind you)
  group.userData.closed = true;
  atriumHaze(group);   // (all of it hazed by the height from you -- not the outlook)
  group.userData.atrium = { top, bottom, bandRow0, cx, cz, clip, doorway, compass, targets, liftDoors, pillar: pillarMesh, shadeU, shadeRoom, pastDoor, walkways: [...walkways.values()] };
  return group;
}
