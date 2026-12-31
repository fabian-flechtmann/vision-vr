// The corridor kit in JavaScript: blender/corridor.py's build_kit / build_cell and blender/bake.py's export, ported --
// a cell variant's geometry built here instead of loaded (docs/kit-port.md). Built in Blender's frame (x right, y
// along, z up), as the Python, and handed out as bake.py's export has it: glTF's frame (x, z, -y), one mesh per
// part (`cell`, ...) and material. Checked against Blender's own export, part by part: tools/kitcompare.mjs.
//
// Ported so far: the plain wall segment's pieces (corridor.py build_kit's walls, its top blocks and lamps' cuts, the
// back walls, the neon arcs), the floor and the ceiling of a straight cell; the export (bake.py: as_mesh, join,
// drop_unseen without the light, the weld and the doubled faces). Not yet: a wall's ends' chamfers and mitres
// (place_copies' chamfered, mitred, clipped, extended), junctions' corners, doors, lifts, stairs, the rest.

import { subtractConvex, subtractWinding, prismParts, hullPlanes } from './csg.js';

// -- corridor.py's sizes (module level) -------------------------------------------------------------------------
export const SECTION_ROWS = [15, 26, 17];
const CHECK_PX = 7.95 / Math.round(7.95 / (8.0 / 250));
const WALL_POLE = 1.35;
const WALL_OVAL = { foot: 0.87, deep: 0.22, at: 1.302, low: 1.628, high: 1.628, wide: 1.628 };
export const CHAMFER = 0.03;
const LAMP_ZONE = [0.22, 0.97];
const LAMP_CARVE = 0.5;
const LAMP_TUBE = 0.205;
const LAMP_EDGE = CHAMFER + 0.10, LAMP_GAP = 0.10;
const FOOT_LINES = [[1, 108], [1, 103], [1, 101], [2, 96], [1, 97], [3, 98], [1, 99], [1, 101]];
const CEIL_BANDS = [[1, 109], [1, 103], [1, 101], [1, 98], [1, 97], [2, 96], [3, [38, 96]]];
const FLOOR_SHARES = { strip: 0.169, orange: [0.476, 0.596], foot: [0.808, 1.019] };
const FOOT_BACK = 0.05;
const FACE_BACK = 0.10;
const CORNER_PRISMS = true;
const DOOR_SET = 0.13, DOOR_FLOOR_OUT = 1.13 + 0.051, DOOR_LINE = [[16, 78], [4, 79], [5, 81], [2, 82], [3, 85]];
const LIFT_STRIPE_BACK = 0.02;   // m: the orange stripe into a lift ending this far before its leaves' front -- 12 cm short of where it ended, under them (corridor.py LIFT_STRIPE_BACK, the user's)
const DOOR_ROOM = { hw: 3.75, depth: 7.5, high: 4.5, slots: { floor: 5, ceiling: 4, side: 5, wall: 6, top: 4, skirt: 4, line: 8, glow: [7, 8], strip: [8, 10, 12, 13, 14] },
  top: 1.0, skirt: 0.25, lines: [0.35, 0.015], glow: [[7.5, 0.3, 2.6], [4.5, 0.6, 2.2]], strip: [[3.0, 1.0], [2.6, 1.0], [2.6, 0.7], [2.6, 0.45], [2.6, 0.25]] };   // (corridor.py DOOR_ROOM)
const PLANT_ROOM = { half: 3.25, hw: 3.35, depth: 1.2, up: 0.30, bed: 2.45, bed_hw: 3.08, rows: 12, bed_back: 0.20 };   // (corridor.py's)
const PLANT_SLOTS = { wall: [16, 17, 18], panel: 11, panel_rim: 17, rim: 23, rim_top: 25, soil: [116, 115, 117], bed: { front: 23, back: 20, side: 21 }, niche_back: 8,
  bevel: { top: 13, bottom: 11, near: 10, far: 30 }, groove: 24, window_frame: 27, leaf: [42, 43, 44], flower: 50, mullion: 38, ceiling: 12, floor: 13, back: 15 };
const PLANT_WINDOW = { hw: 2.85, bottom: 0.80, top: 0.35, wall: 0.35, glass: 0.25, frame: 0.14, frame_out: 0.08, sill: 0.16 };
const PLANT_BACK = { lamp: { at: 1.75, h: 0.1, d: 0.5, hw: 2.6, housing: 103, light: 38, rod: 12 } };
const AQUA_ROOM = { half: 0.975, z: [0.33, 3.018], depth: 1.0, slot: 7 };   // (corridor.py's)
const LIFT_CABIN = { hw: 1.30, depth: 3.0, high: 3.6, slots: { floor: 9, ceiling: 6, side: 14, seam: 11, back: 12, panel: 17, panel_rim: 10, rail: 24, band: 30, strip: [11, 13] },
  seams: 0.75, seam: 0.008, panel: [0.25, 0.15, 2.60], rail: [0.95, 0.04, 0.03], band: [2.85, 0.10], strip: [[1.6, 1.0], [1.0, 0.55]] };   // (corridor.py's)
const LIFT_LEAF = [97 / 128, 94 / 128], LIFT_OUT = 0.10, LIFT_SPLIT = 58.5 / 112;
const LIFT_LEAF_T = 0.10;   // m: a leaf's block, deep -- its back 1 cm off the black line behind (vr/baked.js LIFT_TRACK), the user's
const LIFT_LEAF_OUT = 0.01;   // m: the leaves alone that much further out still, toward the corridor -- the user's (corridor.py LIFT_LEAF_OUT)
const LASER_POST = { w: 0.30, out: 0.10, deep: 0.25, e: 17, side: 27 };   // (corridor.py's)
const LASER_EMITTERS = { n: 37, from: 0.06, to: 0.06, w: 0.08, h: 0.06, out: 0.025, housing: 8, lens: 70 };
const TERMINAL_PIXEL = 2.88 / 80, TERMINAL_IN = 0.015, TERMINAL_RING = [[7, 30], [3, 25]], TERMINAL_RING_OUT = 0.02, TERMINAL_RING_ANGLE = 45;   // (corridor.py's)
const TERMINAL_RING_SHADES = [103, 7], TERMINAL_SCREEN = [[36, 56], [4, 16]], TERMINAL_SCREEN_IN = 0.02, TERMINAL_SCREEN_SIDES = [4, 100];
const TERMINAL_END_SLOT = 100, TERMINAL_END_ANGLE = 90, TERMINAL_BUTTONS = [[35.5, 57.5], [18, 20.5]], TERMINAL_BUTTON_OUT = 0.02, TERMINAL_BUTTON_SHADES = [100, 7];
const TERMINAL_ARROWS = ['up', 'up', 'down', 'down'], TERMINAL_ARROW_SLOT = 7, TERMINAL_SLOT = 107;
const TERMINAL_ARROW_PIXELS = [
  ['         #        ', '        ###       ', '       #####      ', '       ++#+++     ', '         #+       ', '         ++       '],
  ['         #        ', '        ###       ', '       #+#+#      ', '       +.#+++     ', '         #+       ', '         ++       '],
  ['         #        ', '         #+       ', '       #.#+#+     ', '        ###+      ', '         #+       ', '         +        '],
  ['         #        ', '         #+       ', '       #####+     ', '        ###+      ', '         #+       ', '         +        ']];
const STAIR_W = 3.0, STAIR_D = 3.0, STAIR_RISE = 1.60, STAIR_STEPS = 10, STAIR_DOWN = 1, STAIR_UP = 2, STAIR_LANDING = 0.5, STAIR_SLAB = 0.20;   // (corridor.py's)
const STAIR_BLOCK = 0.27, STAIR_NOSE = 0.05, STAIR_NOSE_H = 0.04, STAIR_STEP_H = (2 * STAIR_RISE) / (2 * STAIR_STEPS + 1), STAIR_MID = 0.04, STAIR_MID_TOP = 98;
const STAIR_MID_BANDS = [['left', 6, 97], ['left', 5, 96], ['left', 3.5, 38], ['right', 5.5, 96], ['right', 6.5, 97], ['right', 8, 98]];
const STAIR_PLATES = [104, 98], STAIR_SIDE_FILL = 98, STAIR_EDGE = 0.08, STAIR_EDGE_SLOT = 98, STAIR_CORNER_LEFT = [[98, 0.2], [97, 0.2], [96, 0.2], [38, 0.4]];
const STAIR_CORNER = [100, 99, 98, 97], STAIR_EDGE_FRONT = 20, STAIR_TREADS = [103, 103, 103, 102, 102, 102, 101, 100, 99], STAIR_BACK = 38;
const STAIR_BACKS = [[38, 96], 96, 96, 97, 97, 98, 98, 99, 100, 100], STAIR_LIPS = [100, 100, 99, 98, 98, 97, 97, [97, 96], 96, [96, 38]];
const OSKAR_CUT = { side: 0.10, in: 0.15, back: 12, sides: 17 };   // (corridor.py's)
const OPENINGS = ['door', 'shut', 'lift', 'opening', 'treppe', 'treppeo', 'treppeu', 'alcove', 'plant', 'plantwall', 'aquarium'];   // (build_cell's make_door sides)
const DOOR_OPENING_HALF = 1.25, DOOR_SQUARES_UP = 0.2675, DOOR_PANEL_PROUD = 0.02, DOOR_CHAMFER = 0.02;
const ROLES = { base: 96, lower: 98, middle: 108, band: 104, upper: 100 };
const CORNER_CUT = 0.50, CORNER_OVER = 0.40;

// -- a mesh: vertices, faces (vertex indices, counter-clockwise seen from outside), a material and maybe UVs each --
export class Mesh {
  constructor() { this.verts = []; this.faces = []; }
  /** A face: `v` vertex indices, `mat` its material's name, `uv` (per corner) or null, `smooth` shaded smooth
   *  (Blender's shade_smooth -- make_prism's only; else flat). */
  add(v, mat, uv = null, smooth = false) { this.faces.push({ v, mat, uv, smooth }); return this.faces.length - 1; }
  clone() { const m = new Mesh(); m.verts = this.verts.map((p) => p.slice()); m.faces = this.faces.map((f) => ({ v: f.v.slice(), mat: f.mat, uv: f.uv && f.uv.map((u) => u.slice()), smooth: f.smooth })); return m; }
}

/** An object: a mesh, where it stands (a 4x4, row-major), its tags (corridor.py's custom properties). */
class Obj {
  constructor(name, mesh, tags = {}) { this.name = name; this.mesh = mesh; this.matrix = ident(); this.tags = tags; }
}

/** Python's random.Random(seed) for an int seed (MT19937, init_by_array): random(), uniform(), choice() -- the
 *  same numbers as CPython's, for corridor.py's plants (make_plantation: random.Random(7)). */
export class PyRandom {
  constructor(seed) {
    const mt = (this.mt = new Uint32Array(624)); this.i = 624;
    const mul = (a, b) => Math.imul(a, b) >>> 0;
    mt[0] = 19650218;
    for (let k = 1; k < 624; k++) mt[k] = (mul(1812433253, mt[k - 1] ^ (mt[k - 1] >>> 30)) + k) >>> 0;
    const key = []; let x = Math.abs(seed); do { key.push(x % 0x100000000 >>> 0); x = Math.floor(x / 0x100000000); } while (x > 0);
    let i = 1, j = 0;
    for (let k = Math.max(624, key.length); k > 0; k--) {
      mt[i] = ((mt[i] ^ mul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + key[j] + j) >>> 0; i++; j++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; } if (j >= key.length) j = 0;
    }
    for (let k = 623; k > 0; k--) { mt[i] = ((mt[i] ^ mul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i) >>> 0; i++; if (i >= 624) { mt[0] = mt[623]; i = 1; } }
    mt[0] = 0x80000000;
  }
  u32() {
    const mt = this.mt;
    if (this.i >= 624) {
      for (let k = 0; k < 624; k++) { const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff); mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); }
      this.i = 0;
    }
    let y = mt[this.i++];
    y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
    return y >>> 0;
  }
  random() { const a = this.u32() >>> 5, b = this.u32() >>> 6; return (a * 67108864 + b) / 9007199254740992; }
  uniform(a, b) { return a + (b - a) * this.random(); }
  choice(seq) { const n = seq.length, k = 32 - Math.clz32(n); let r; do r = this.u32() >>> (32 - k); while (r >= n); return seq[r]; }
}

// -- small maths ---------------------------------------------------------------------------------------------
const ident = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[4 * r + c] += a[4 * r + k] * b[4 * k + c]; return o; };
const rotZ = (deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
/** A face's normal (Newell's), not normalised to 0 when degenerate. */
function faceNormal(verts, f) {
  const n = [0, 0, 0];
  for (let i = 0; i < f.length; i++) {
    const a = verts[f[i]], b = verts[f[(i + 1) % f.length]];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return norm(n);
}
const centre = (verts, f) => { const c = [0, 0, 0]; for (const i of f) for (let k = 0; k < 3; k++) c[k] += verts[i][k] / f.length; return c; };

// -- corridor.py's profile helpers -------------------------------------------------------------------------------
/** `profile` with point i cut off CHAMFER (or dist) along both its sides, straight across (corridor.py chamfer_corner). */
export function chamferCorner(profile, i, dist = CHAMFER) {
  const walk = (step) => {
    let p = profile[i], j = i, gone = 0;
    for (;;) {
      const q = profile[j + step], d = dist2(p, q);
      if (gone + d >= dist - 1e-12) { const f = d > 0 ? (dist - gone) / d : 0; return [[p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], j]; }
      gone += d; p = q; j += step;
    }
  };
  const [back, jb] = walk(-1), [ahead, jf] = walk(1);
  return [...profile.slice(0, jb), back, ahead, ...profile.slice(jf + 1)];
}

/** The tube's face at height z of the 3 m wall: m from the wall's back (corridor.py section_face). */
export function sectionFace(z, strip) {
  const o = WALL_OVAL;
  const oval = (zz) => { const u = (zz - o.at) / (zz < o.at ? o.low : o.high); return o.deep + o.wide * (1 - Math.sqrt(Math.max(0, 1 - u * u))); };
  return z <= strip ? oval(z) : oval(strip) + (z - strip);
}

/** corridor.py section_profile: the face's slice z_lo..z_hi, its back at -width / 2 (FACE_BACK added: off after). */
export function sectionProfile(width, strip, zLo, zHi, steps = 40) {
  const hx = width / 2, n = Math.max(2, pyRound((steps * (zHi - zLo)) / 3.0));
  const set = new Set(); for (let k = 0; k <= n; k++) set.add(zLo + ((zHi - zLo) * k) / n);
  if (zLo < strip && strip < zHi) set.add(strip);
  const zs = [...set].sort((a, b) => a - b);
  return [[-hx, zLo], ...zs.map((z) => [sectionFace(z, strip) - hx + FACE_BACK, z]), [-hx, zHi]];
}
/** Python's round(): halves to even. */
function pyRound(x) { const r = Math.round(x); return Math.abs(x % 1) === 0.5 ? (r % 2 === 0 ? r : r - 1) : r; }

/** corridor.py make_prism: `profile` [(x, z)] counter-clockwise seen from -y, extruded along y from ys[0] to ys[1] --
 *  its sides' materials (`sideMaterials` {i: name} for the side from point i to i + 1), its caps' (`capMaterial`
 *  [front, back] or null) and a cap cut (`capCut` [i, arc]: only the part between the side from i to i + 1 and the
 *  arc in the cap's other material). No bevel: the kit's `edge` is 0 everywhere it is called. */
export function makePrism(name, profile, depth, { material = null, ys = null, sideMaterials = null, capMaterial = null, capCut = null } = {}) {
  const n = profile.length, [ya, yb] = ys ?? [-depth / 2, depth / 2];
  const m = new Mesh();
  m.verts = [...profile.map(([x, z]) => [x, ya, z]), ...profile.map(([x, z]) => [x, yb, z])];
  const faces = [{ v: [...Array(n).keys()], mat: material }, { v: [...Array(n).keys()].map((i) => 2 * n - 1 - i), mat: material }];
  const split = [0, 1].map((e) => capCut !== null && capMaterial !== null && capMaterial[e] !== null);
  let lens = null, mm = 0;
  if (split.some(Boolean)) {
    const [at, arc] = capCut; mm = arc.length;
    m.verts.push(...arc.map(([x, z]) => [x, ya, z]), ...arc.map(([x, z]) => [x, yb, z]));
    const front = [...Array(at + 1).keys(), ...Array.from({ length: mm }, (_, k) => 2 * n + k), ...Array.from({ length: n - at - 1 }, (_, k) => at + 1 + k)];
    if (split[0]) faces[0].v = front;
    if (split[1]) faces[1].v = front.map((i) => (i < n ? i + n : i + mm)).reverse();
    lens = [2 * n, 2 * n + mm - 1, ...Array.from({ length: mm - 2 }, (_, k) => 2 * n + mm - 2 - k)];
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push({ v: [i, i + n, j + n, j], mat: sideMaterials?.[i] ?? material }); }
  const lensAt = {};
  if (lens) for (const [e, f] of [[0, lens], [1, lens.map((i) => i + mm).reverse()]]) if (split[e]) { lensAt[e] = faces.length; faces.push({ v: f, mat: material }); }
  (capMaterial ?? []).forEach((cm, i) => { if (cm !== null) faces[lensAt[i] ?? i].mat = cm; });
  for (const f of faces) m.add(f.v, f.mat, null, true);   // (make_prism: shade_smooth, sharp past 30 degrees)
  return new Obj(name, m, { block_id: name, mat: material, profile, ys: [ya, yb] });
}

/** corridor.py make_light_arc: a strip along y, `length` about `y`, across through `section` [[p (x, z), v]] -- its
 *  UVs u along (0 at -y, 1 at +y), v as given -- facing `facing` (roughly: flipped if its faces face away). */
export function makeLightArc(name, section, y, length, facing, material) {
  const m = new Mesh(), n = section.length;
  m.verts = [...section.map(([p]) => [p[0], y - length / 2, p[1]]), ...section.map(([p]) => [p[0], y + length / 2, p[1]])];
  const uvOf = (vi) => [vi < n ? 0 : 1, section[vi % n][1]];
  for (let i = 0; i < n - 1; i++) { const f = [i, n + i, n + i + 1, i + 1]; m.add(f, material, f.map(uvOf)); }
  let s = 0; for (const f of m.faces) { const fn = faceNormal(m.verts, f.v); s += fn[0] * facing[0] + fn[1] * facing[1] + fn[2] * facing[2]; }
  if (s < 0) for (const f of m.faces) { f.v.reverse(); f.uv.reverse(); }
  return new Obj(name, m);
}

/** corridor.py make_cells: one mesh of boxes z0..z1, a box per [x0, x1, y0, y1, material]; `low` some materials'
 *  lower bottom. */
export function makeCells(name, cells, z0, z1, low = null) {
  const m = new Mesh();
  for (const [x0, x1, y0, y1, mat] of cells) {
    const b = m.verts.length, za = low?.[mat] ?? z0;
    m.verts.push([x0, y0, za], [x1, y0, za], [x1, y1, za], [x0, y1, za], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    for (const f of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) m.add(f.map((i) => b + i), mat);
  }
  return new Obj(name, m, { block_id: name });
}

// -- a wall's ends: chamfered (corridor.py place_copies' chamfered: bmesh.ops.bevel, 1 segment, OFFSET) ----------
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/** The point where line p + t d meets line q + s e (closest, in their plane) -- the lines parallel (two edges in line,
 *  a straight run of a profile): the point of line 1 nearest `near`. */
function meetLines(p, d, q, e, near = q) {
  const w = sub3(p, q), a = dot3(d, d), b = dot3(d, e), c = dot3(e, e), dd = dot3(d, w), ee = dot3(e, w), den = a * c - b * b;
  if (Math.abs(den) < 1e-12 * a * c) return add3(p, scale3(d, dot3(sub3(near, p), d) / a));
  return add3(p, scale3(d, (b * ee - c * dd) / den));
}
/** bmesh.ops.bevel(geom=edges, offset, OFFSET, segments=1) on `mesh` (in place), the edges given as [cap face index,
 *  i, j] (its corners i -> j, in its order): each edge's chamfer a new face; returns those faces' indices. Each face
 *  meeting a chamfered edge moves its side of it `off` in (measured square to the edge in that face); where two
 *  chamfered edges meet in a face the two lines' meeting point, where one ends the point slides along the next edge. */
export function bevelEdges(mesh, edges, off) {
  const V = mesh.verts, F = mesh.faces;
  const ekey = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
  const faceOf = new Map();                // edge -> [face, ...]
  F.forEach((f, fi) => f.v.forEach((a, k) => { const b = f.v[(k + 1) % f.v.length]; const key = ekey(a, b); (faceOf.get(key) ?? faceOf.set(key, []).get(key)).push(fi); }));
  const sel = new Set(edges.map(([, a, b]) => ekey(a, b)));
  // (each chamfered edge's two faces; a face's offset line along it: inside the face, `off` from it)
  const lineIn = (fi, a, b) => { const n = faceNormal(V, F[fi].v), f = F[fi].v, k = f.indexOf(a), fwd = f[(k + 1) % f.length] === b;
    const d = norm(fwd ? sub3(V[b], V[a]) : sub3(V[a], V[b])), left = norm(cross(n, d)); return { p: add3(V[fwd ? a : b], scale3(left, off)), d }; };
  const newVert = new Map();               // `${face},${vertex}` -> new vertex index: where that corner of the face goes
  const at = (fi, v) => newVert.get(`${fi},${v}`);
  const put = (p) => { V.push(p); return V.length - 1; };
  // for every face touching a chamfered edge, each of its corners on one: the corner moved
  const touched = new Set();
  for (const key of sel) for (const fi of faceOf.get(key) ?? []) touched.add(fi);
  const corner = new Map();                // `${v}|${p rounded}` -> index (faces sharing a moved corner share it)
  const shared = (p) => { const k = p.map((x) => Math.round(x * 1e7)).join(','); if (!corner.has(k)) corner.set(k, put(p)); return corner.get(k); };
  for (const fi of touched) {
    const f = F[fi].v, n = f.length;
    for (let k = 0; k < n; k++) {
      const v = f[k], prev = f[(k + n - 1) % n], next = f[(k + 1) % n];
      const ePrev = sel.has(ekey(prev, v)), eNext = sel.has(ekey(v, next));
      if (!ePrev && !eNext) continue;
      let p;
      if (ePrev && eNext) { const L1 = lineIn(fi, prev, v), L2 = lineIn(fi, v, next); p = meetLines(L1.p, L1.d, L2.p, L2.d, V[v]); }
      else if (ePrev) { const L = lineIn(fi, prev, v); p = meetLines(L.p, L.d, V[v], sub3(V[next], V[v])); }
      else { const L = lineIn(fi, v, next); p = meetLines(L.p, L.d, V[v], sub3(V[prev], V[v])); }
      newVert.set(`${fi},${v}`, shared(p));
    }
  }
  // the faces with a moved corner: it in its place; a face beside a chamfered edge's end (not on it) its corner split
  const byVert = new Map(); F.forEach((f, fi) => f.v.forEach((v) => (byVert.get(v) ?? byVert.set(v, []).get(v)).push(fi)));
  const endsOf = new Set(); for (const key of sel) key.split(',').forEach((x) => endsOf.add(Number(x)));
  const rebuilt = F.map((f, fi) => {
    if (touched.has(fi)) return f.v.map((v) => at(fi, v) ?? v);
    const out = [];
    const n = f.v.length;
    for (let k = 0; k < n; k++) {
      const v = f.v[k];
      if (!endsOf.has(v)) { out.push(v); continue; }
      // (v at a chamfered edge's end, this face not on it: the moved corners of its neighbours across its two edges)
      const prev = f.v[(k + n - 1) % n], next = f.v[(k + 1) % n];
      const across = (u) => (faceOf.get(ekey(u, v)) ?? []).find((g) => g !== fi);
      const a = across(prev), b = across(next);
      const pa = a !== undefined ? at(a, v) : undefined, pb = b !== undefined ? at(b, v) : undefined;
      if (pa !== undefined) out.push(pa);
      if (pb !== undefined && pb !== pa) out.push(pb);
      if (pa === undefined && pb === undefined) out.push(v);
    }
    return out;
  });
  rebuilt.forEach((v, fi) => { F[fi].v = v; });
  // the chamfers: each edge's quad, between its two faces' moved sides
  const made = [];
  for (const [cf, a, b] of edges) {
    const other = (faceOf.get(ekey(a, b)) ?? []).find((g) => g !== cf);
    if (other === undefined) continue;
    const q = [at(cf, b), at(cf, a), at(other, a), at(other, b)];
    if (q.some((x) => x === undefined)) continue;
    made.push(mesh.add(q, F[cf].mat, null, F[cf].smooth));
  }
  return made;
}

/** A mesh cut by a plane (bmesh.ops.bisect_plane, clear_outer) and its holes closed (holes_fill), facing along n:
 *  what lies on n's side of the plane through p off. The new faces' material `mat`; returns their indices. The holes
 *  from the faces' edges on the plane, chained into loops (a piece not convex: more than one, or a face cut in two). */
export function cutByPlane(mesh, p, n, mat) {
  const side = (q) => dot3(sub3(q, p), n), V = mesh.verts;
  const onPlane = new Map(), pointAt = (a, b) => { const k = a < b ? `${a},${b}` : `${b},${a}`; if (!onPlane.has(k)) { const sa = side(V[a]), sb = side(V[b]), t = sa / (sa - sb); V.push(add3(V[a], scale3(sub3(V[b], V[a]), t))); onPlane.set(k, V.length - 1); } return onPlane.get(k); };
  const isOn = (i) => Math.abs(side(V[i])) <= 1e-9;
  const faces = [], rim = new Map();     // rim: a directed edge on the plane a -> b, as the kept faces run it
  for (const f of mesh.faces) {
    const out = [];
    for (let k = 0; k < f.v.length; k++) {
      const a = f.v[k], b = f.v[(k + 1) % f.v.length], sa = side(V[a]), sb = side(V[b]), ina = sa <= 1e-9, inb = sb <= 1e-9;
      if (ina) out.push(a);
      if (ina !== inb && Math.abs(sa) > 1e-9 && Math.abs(sb) > 1e-9) out.push(pointAt(a, b));
    }
    if (out.length < 3) continue;
    faces.push({ ...f, v: out });
    for (let k = 0; k < out.length; k++) { const a = out[k], b = out[(k + 1) % out.length];
      if (a !== b && isOn(a) && isOn(b)) { const back = `${b},${a}`; if (rim.has(back)) rim.delete(back); else rim.set(`${a},${b}`, [a, b]); } }
  }
  // (the hole's loops: the kept faces run its edges one way, the closing face the other)
  const next = new Map(); for (const [a, b] of rim.values()) next.set(b, a);
  const made = [], done = new Set();
  for (const start of next.keys()) {
    if (done.has(start)) continue;
    const loop = []; let v = start;
    while (v !== undefined && !done.has(v)) { done.add(v); loop.push(v); v = next.get(v); }
    if (loop.length >= 3) { const f = { v: loop, mat, uv: null }; if (dot3(faceNormal(V, loop), n) < 0) f.v.reverse(); made.push(faces.length); faces.push(f); }
  }
  mesh.faces = faces;
  return made;
}

/** bmesh.ops.bisect_plane without clearing: every face crossing the plane through p (normal n) split in two. */
export function splitByPlane(mesh, p, n) {
  const side = (q) => dot3(sub3(q, p), n), V = mesh.verts, at = new Map();
  const pointAt = (a, b) => { const k = a < b ? `${a},${b}` : `${b},${a}`; if (!at.has(k)) { const sa = side(V[a]), sb = side(V[b]); V.push(add3(V[a], scale3(sub3(V[b], V[a]), sa / (sa - sb)))); at.set(k, V.length - 1); } return at.get(k); };
  const out = [];
  for (const f of mesh.faces) {
    const sd = f.v.map((i) => side(V[i]));
    if (!(sd.some((x) => x > 1e-9) && sd.some((x) => x < -1e-9))) { out.push(f); continue; }
    const A = [], B = [];
    for (let k = 0; k < f.v.length; k++) {
      const a = f.v[k], b = f.v[(k + 1) % f.v.length], sa = sd[k], sb = sd[(k + 1) % f.v.length];
      if (sa <= 1e-9) A.push(a); if (sa >= -1e-9) B.push(a);
      if ((sa < -1e-9 && sb > 1e-9) || (sa > 1e-9 && sb < -1e-9)) { const m = pointAt(a, b); A.push(m); B.push(m); }
    }
    // (a face not convex -- a Boolean's remainder -- may fall apart in several on a side: bisect_plane's)
    for (const [L, sg] of [[A, 1], [B, -1]]) for (const piece of splitRuns(V, f, L, (i) => sg * side(V[i]), faceNormal(V, f.v), n)) if (piece.length >= 3) out.push({ ...f, v: piece });
  }
  mesh.faces = out;
}

/** A mesh's points that coincide (within 1e-7) made one; faces left with fewer than three points dropped. */
function weld(mesh) {
  const m = new Mesh(), at = new Map(), q = (x) => Math.round(x * 1e7);
  const id = (p) => { const k = `${q(p[0])},${q(p[1])},${q(p[2])}`; let i = at.get(k); if (i === undefined) { i = m.verts.length; m.verts.push(p.slice()); at.set(k, i); } return i; };
  for (const f of mesh.faces) {
    const v = f.v.map((i) => id(mesh.verts[i])).filter((i, k, a) => i !== a[(k + 1) % a.length]);
    if (v.length >= 3) m.add(v, f.mat, f.uv, f.smooth);
  }
  return m;
}

/** A twisted quad [q0..q3]'s diagonal as Blender's EXACT Boolean takes it (from its output, door_dump): 0 for q0-q2,
 *  1 for q1-q3 -- q0-q2 if it is convex seen along its normal (Newell's), else the one clear of the corner turned in. */
function quadSplit(q) {
  const n = [0, 0, 0];
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
  const turn = q.map((b, i) => dot3(n, cross(sub3(b, q[(i + 3) % 4]), sub3(q[(i + 1) % 4], b))));
  const neg = turn.filter((t) => t < 0).length;
  if (neg === 0 || neg === 4) return 0;
  const odd = neg === 1 ? turn.findIndex((t) => t < 0) : turn.findIndex((t) => t > 0);
  return odd % 2 === 0 ? 1 : 0;
}

/** One side's outline of a face cut by a plane (`L`: its points on that side and on the plane, in order; `sd` a
 *  point's side, <= 0 this one) in the pieces it makes: each run of it off the plane, joined to the next by the
 *  plane's line -- runs paired along the line (a simple polygon's crossings, in and out). One run: `L` itself. */
function splitRuns(V, f, L, sd, fn, n) {
  const on = (i) => Math.abs(sd(i)) <= 1e-9, runs = [];
  if (L.length < 3) return [];
  const k0 = L.findIndex((i) => !on(i));
  if (k0 < 0) return [L];
  // (rotate to start just after a point on the line, so runs don't wrap)
  let start = -1; for (let k = 0; k < L.length; k++) { const i = L[(k0 + k) % L.length]; if (on(i)) { start = (k0 + k) % L.length; break; } }
  if (start < 0) return [L];
  const R = [...L.slice(start), ...L.slice(0, start)];
  let cur = null;
  for (let k = 0; k <= R.length; k++) { const i = R[k % R.length];
    if (on(i)) { if (cur) { cur.push(i); if (cur.some((j) => !on(j))) runs.push(cur); } cur = [i]; } else cur?.push(i); }
  if (runs.length < 2) return [L];
  const d = cross(n, fn), t = (i) => dot3(V[i], d);
  const ends = runs.flatMap((r, k) => [{ i: r[0], k, entry: true }, { i: r[r.length - 1], k, entry: false }]).sort((a, b) => t(a.i) - t(b.i));
  const partner = new Map();
  for (let j = 0; j + 1 < ends.length; j += 2) { const a = ends[j], b = ends[j + 1]; if (a.entry === b.entry) return [L]; partner.set(a.entry ? `x${b.k}` : `x${a.k}`, a.entry ? a.k : b.k); }
  const used = new Set(), pieces = [];
  for (let k = 0; k < runs.length; k++) { if (used.has(k)) continue;
    const poly = []; let r = k;
    for (let guard = 0; guard <= runs.length && !used.has(r); guard++) { used.add(r); poly.push(...runs[r]); r = partner.get(`x${r}`); if (r === undefined) return [L]; }
    pieces.push(poly.filter((i, j) => i !== poly[(j + 1) % poly.length]));
  }
  return pieces;
}

/** corridor.py make_door_panel: a flat piece facing +x, `outline` [(y, z)], from x to x + thickness; `chamfer` its
 *  front's edges cut off 45 degrees; `rim` the material of all but its front and back. */
export function makeDoorPanel(name, x, outline, thickness, material, chamfer = 0, rim = null) {
  const m = new Mesh(), n = outline.length;
  m.verts = [...outline.map(([y, z]) => [x, y, z]), ...outline.map(([y, z]) => [x + thickness, y, z])];
  let base = [...Array(n).keys()];
  if (faceNormal(m.verts, base)[0] > 0) base = base.reverse();   // (recalc_face_normals: the back facing -x)
  const top = base.map((i) => i + n).reverse();
  m.add(base, material); const front = m.add(top, material);
  const nBase = faceNormal(m.verts, base);
  for (let k = 0; k < n; k++) {
    const a = base[k], b = base[(k + 1) % n], q = [a, b, b + n, a + n];
    const outward = cross(sub3(m.verts[b], m.verts[a]), nBase);   // (an edge's way out of the outline, the base's normal its axis)
    m.add(dot3(faceNormal(m.verts, q), outward) >= 0 ? q : q.slice().reverse(), material);
  }
  if (chamfer > 0) { const f = m.faces[front].v; bevelEdges(m, f.map((a, k) => [front, a, f[(k + 1) % f.length]]), chamfer); }
  if (rim !== null) for (const f of m.faces) f.mat = Math.abs(faceNormal(m.verts, f.v)[0]) < 0.99 ? rim : material;
  return new Obj(name, m);
}

// -- the blocks' paint (corridor.py block_paint): their layers laid along their faces ----------------------------
// The blocks' colours top to bottom (corridor.py's tables: the original's rows as its corridor view has them; a pair
// its checkerboard of the two, a third number a layer's rows). vr/baked.js paints the faces from it (setBlockBands).
const MIDDLE_LAYERS = [[0.5, 103], [0.5, 106], [8, 108], [0.5, [107, 108], 2], [0.5, 107], [1, 14, 1], [5, 106],
  [0.5, [104, 106], 2], [0.5, 104], [1, 103], [2, [102, 103], 2], [2, 102], [1 / 3, 101],
  [2 / 3, [99, 101], 2], [1, 99], [1, 98], [1 / 3, 101], [1 / 3, 103], [1 / 3, 108]];
const LOWER_LAYERS = [[1 / 3, 98], [1 / 3, 96], [1 / 3, 97], [2 / 3, 98], [1 / 3, 99], [9, [99, 101]], [0.5, 99], [0.5, 98],
  [1, 96], [1, 98], [0.25, 101], [0.25, 102], [0.25, 103], [0.25, 106]];
const BAND_LAYERS = [[1, 108], [1, [106, 108]], [1, 106], [1, [101, 98]], [1, 101], [1, [102, 103]], [1, 103], [1, [104, 106]],
  [1, 106], [1, 107], [1, [107, 108]], [null, 108]];
const BASE_LAYERS = [98, 38, [38, 96], [38, 96], 96, 98].map((r) => [1, r]);
const BAND_ABOVE = 5;                    // (over the strip's glowing slice: the original's near black)
const isPair = (e) => Array.isArray(e);
const sameEntry = (a, b) => (isPair(a) && isPair(b) ? a[0] === b[0] && a[1] === b[1] : a === b);
const round7 = (v) => Math.round(v * 1e7) / 1e7;

/** corridor.py layer_bands: layers (pixels, entry[, rows]) top to bottom over `height` as [share, entry]. */
function layerBands(layers, height, px) {
  const merged = [];                     // (neighbours alike one layer: a checkerboard's rows on, unbroken)
  for (const l of layers) {
    const last = merged[merged.length - 1];
    if (last && sameEntry(last[1], l[1]) && l[0] !== null && last[0] !== null) {
      const rows = [last.length > 2 ? last[2] : null, l.length > 2 ? l[2] : null];
      merged[merged.length - 1] = [last[0] + l[0], l[1], ...(rows.includes(null) ? [] : [rows[0] + rows[1]])];
    } else merged.push([...l]);
  }
  const rowsOf = new Map(merged.map((l, i) => [i, l]).filter(([, l]) => l.length > 2).map(([i, l]) => [i, l[2]]));
  let ls = merged.map((l) => [l[0], l[1]]);
  if (ls.some(([n]) => n === null)) {    // (a layer null: the rest, the others as high as the original's frontal pixels)
    const rest = height / px - ls.reduce((a, [n]) => a + (n === null ? 0 : n), 0);
    ls = ls.map(([n, e]) => [n === null ? rest : n, e]);
  }
  const total = ls.reduce((a, [n]) => a + n, 0);
  const h = ls.map(([n]) => (n / total) * height);
  ls.forEach(([, e], i) => {
    if (!rowsOf.has(i) && !isPair(e)) return;
    const want = (rowsOf.get(i) ?? Math.max(1, Math.floor(h[i] / px + 0.5))) * px;
    const near = [i - 1, i + 1].filter((j) => j >= 0 && j < ls.length && !isPair(ls[j][1]) && !rowsOf.has(j));
    if (!near.length) return;
    const j = near.reduce((best, k) => (h[k] > h[best] || (h[k] === h[best] && k < best) ? k : best));
    h[j] -= want - h[i];
    h[i] = want;
  });
  return h.map((x, i) => [x / height, ls[i][1]]);
}
/** corridor.py face_table: a block's face (its profile off the back) as [z, s] top to bottom, `n` evenly by z. */
function faceTable(profile, z0, z1, n = 48) {
  const back = Math.min(...profile.map(([x]) => x));
  const seen = new Map();
  for (const [x, z] of profile) if (x > back + 1e-6) { const p = [round7(x), round7(z)]; seen.set(p.join(','), p); }
  const face = [...seen.values()].sort((a, b) => b[1] - a[1]);
  const flat = (a, b) => Math.abs(b[1] - a[1]) < 0.5 * Math.abs(b[0] - a[0]);   // (an underside, a nose's: off)
  while (face.length > 2 && flat(face[face.length - 2], face[face.length - 1])) face.pop();
  while (face.length > 2 && flat(face[0], face[1])) face.shift();
  const pts = [[face[0][1], 0.0]];
  let s = 0.0;
  for (let k = 0; k + 1 < face.length; k++) { s += Math.hypot(face[k + 1][0] - face[k][0], face[k + 1][1] - face[k][1]); pts.push([face[k + 1][1], s]); }
  const at = (z) => {
    for (let k = 0; k + 1 < pts.length; k++) {
      const [za, sa] = pts[k], [zb, sb] = pts[k + 1];
      if (zb <= z && z <= za) return sa + (sb - sa) * (za > zb ? (za - z) / (za - zb) : 0.0);
    }
    return z > pts[0][0] ? pts[0][1] : pts[pts.length - 1][1];
  };
  const sTop = at(z1);
  return Array.from({ length: n }, (_, k) => { const z = z1 - ((z1 - z0) * k) / (n - 1); return [z, at(z) - sTop]; });
}
/** corridor.py face_bands: `layers` laid along a face (faceTable), each [z top, z bottom, s top, entry]. */
function faceBands(layers, table, px) {
  const length = table[table.length - 1][1], out = [];
  const zAt = (s) => {
    for (let k = 0; k + 1 < table.length; k++) {
      const [za, sa] = table[k], [zb, sb] = table[k + 1];
      if (sa <= s && s <= sb) return za + (zb - za) * (sb > sa ? (s - sa) / (sb - sa) : 0.0);
    }
    return table[table.length - 1][0];
  };
  let s = 0.0;
  for (const [share, e] of layerBands(layers, length, px)) { out.push([zAt(s), zAt(s + share * length), s, e]); s += share * length; }
  out[out.length - 1][1] = table[table.length - 1][0];
  return out;
}

// -- the kit -------------------------------------------------------------------------------------------------
/** corridor.py build_kit, the pieces ported so far: { segment, depth, bottom, top, slab, ..., buildCell }. */
export function buildKit() {
  const width = 1.0, height = 3.0, angle = 45.0, depth = 8.0, joint = 0.05;
  const wallLength = depth - joint, wall = [-wallLength / 2, wallLength / 2];
  const gap = 0.05, stripeHeight = 0.05;
  const sumRows = SECTION_ROWS.reduce((a, b) => a + b);
  const blocks = SECTION_ROWS.map((r) => ((height - 2 * gap) * r) / sumRows);
  const cuts = [0, blocks[0], blocks[0] + gap, blocks[0] + gap + blocks[1], blocks[0] + 2 * gap + blocks[1], height];
  const parts = [];                       // [name, profile, material]
  const GLOW = 'Corridor_glow', STRIPE = 'Corridor_stripe';
  const band = 0.05;

  // the lower block's nose: two cubic curves (corridor.py cubic, `nose`)
  const cubic = (p0, d0, p1, d1, k0 = null, k1 = null, steps = 16) => {
    const k = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 0.5;
    const c0 = [p0[0] + d0[0] * (k0 || k), p0[1] + d0[1] * (k0 || k)], c1 = [p1[0] - d1[0] * (k1 || k), p1[1] - d1[1] * (k1 || k)];
    return Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
      return [a * p0[0] + b * c0[0] + c * c1[0] + d * p1[0], a * p0[1] + b * c0[1] + c * c1[1] + d * p1[1]]; });
  };
  const bottomTopX = width / 2 + gap / Math.tan((angle * Math.PI) / 180);
  const noseFrom = 0.25, noseRise = 0.5, noseTip = [bottomTopX + 0.05, 0.05];
  const stripMid = cuts[4] + 0.7 * (cuts[5] - cuts[4]);
  const faceX = (z) => sectionFace(z, stripMid) - width / 2 + FACE_BACK;
  const meet = [faceX(noseRise), noseRise];
  const md = [faceX(noseRise + 0.01) - faceX(noseRise - 0.01), 0.02], ml = Math.hypot(...md), meetDir = [md[0] / ml, md[1] / ml];
  let nose = [...cubic([noseFrom, 0], [1, 0], noseTip, [0, 1], null, noseTip[1]), ...cubic(noseTip, [0, 1], meet, meetDir, noseTip[1]).slice(1)];
  const kept = [nose[0]];
  for (const v of nose.slice(1, -1)) if (dist2(v, kept[kept.length - 1]) >= 1.2 * CHAMFER) kept.push(v);
  if (dist2(nose[nose.length - 1], kept[kept.length - 1]) < 0.6 * CHAMFER && kept.length > 1) kept.pop();
  nose = [...kept, nose[nose.length - 1]];

  let stripBottom = null;
  for (let i = 0; i < cuts.length; i += 2) {
    const name = `Block_corridor_${i / 2 + 1}`, lo = cuts[i], hi = cuts[i + 1];
    if (i + 2 < cuts.length) {
      const mat = i === 0 ? 'Corridor_lower' : 'Corridor_middle';
      let profile = sectionProfile(width, stripMid, lo, hi);
      if (i === 0) { const rest = profile.slice(1, -1).filter((p) => p[1] > noseRise + 1e-6); profile = [profile[0], ...nose.map((v) => v.slice()), ...rest, profile[profile.length - 1]]; }
      profile = chamferCorner(profile, profile.length - 2);
      if (i !== 0) profile = chamferCorner(profile, 1);
      parts.push([name, profile, mat]);
      continue;
    }
    const mid = lo + 0.7 * (hi - lo);
    stripBottom = mid - band / 2;
    for (const [suffix, a, b, mat] of [['', lo, mid - band / 2, 'Corridor_band'], ['_glow', mid - band / 2, mid + band / 2, GLOW], ['_upper', mid + band / 2, hi, 'Corridor_band']]) {
      let prof = sectionProfile(width, stripMid, a, b);
      if (suffix === '') prof = chamferCorner(prof, 1);
      parts.push([name + suffix, prof, mat]);
    }
  }
  // (the three blocks' faces FACE_BACK nearer the wall's back)
  for (const p of parts) if (p[0].startsWith('Block_corridor_')) p[1] = p[1].map(([x, z]) => [x > -width / 2 + 1e-6 ? x - FACE_BACK : x, z]);

  const run = 1 / Math.tan((angle * Math.PI) / 180), hx = width / 2, topHeight = 0.85, bottomHeight = 0.35;
  let z0 = height + gap, z1 = height + gap + topHeight;
  const slope = [[WALL_POLE - hx + gap * run, z0], [WALL_POLE - hx + (gap + topHeight) * run, z1]];
  const topBlock = [[-hx, z0], slope[0], slope[1], [-hx, z1]];
  parts.push(['Block_top_glow', [[-hx, z1], [slope[1][0], z1], [slope[1][0], z1 + stripeHeight], [-hx, z1 + stripeHeight]], STRIPE]);
  z0 = -gap - bottomHeight; z1 = -gap;
  const footSlope = [[hx + (gap + bottomHeight) * run - FOOT_BACK, z0], [hx + gap * run - FOOT_BACK, z1]];
  const bottomZ = [z0, z1];

  const overall = 8.0, shift = -overall / 2 + hx;
  const segment = [];
  const mirrorProfile = (left) => left.map(([x, z]) => [-x, z]).reverse();
  for (const [name, profile, mat] of parts) {
    const left = profile.map(([x, z]) => [x + shift, z]), right = mirrorProfile(left);
    let faces = null, mirrored = null, front = null;
    if (mat === GLOW || mat === STRIPE) {
      front = []; for (let i = 0; i < profile.length - 1; i++) if (profile[i][0] > -hx + 1e-6 && profile[i + 1][0] > -hx + 1e-6) front.push(i);
      faces = Object.fromEntries(front.map((i) => [i, mat])); mirrored = Object.fromEntries(front.map((i) => [profile.length - 2 - i, mat]));
    }
    if (faces && front.length) for (const [side, prof] of [['L', left], ['R', right]]) for (const [end, ys] of [['a', [wall[0] - 0.001, wall[0]]], ['b', [wall[1], wall[1] + 0.001]]]) {
      const cap = makePrism(`${name}_cap_${side}${end}`, prof, depth, { material: faces[front[0]], ys }); cap.tags.cap = side + end; segment.push(cap);
    }
    segment.push(makePrism(`${name}_L`, left, depth, { material: mat, ys: wall, sideMaterials: faces }));
    segment.push(makePrism(`${name}_R`, right, depth, { material: mat, ys: wall, sideMaterials: mirrored }));
  }
  const [[fx0, fz0], [fx1, fz1]] = footSlope;
  [z0, z1] = bottomZ;
  let bottomBlock = chamferCorner([[-hx, z0], [fx0, fz0], [fx1, fz1], [-hx, z1]], 2);
  bottomBlock = chamferCorner(bottomBlock, 1);
  for (const [side, prof] of [['L', bottomBlock.map(([x, z]) => [x + shift, z])], ['R', mirrorProfile(bottomBlock.map(([x, z]) => [x + shift, z]))]]) segment.push(makePrism(`Block_bottom_${side}`, prof, depth, { material: 'Corridor_base', ys: wall }));
  // (the blocks' layers laid along their faces -- the rows the same size on each, whatever its slope or curve: corridor.py
  // block_paint, which blender/bake.py wrote to baked.json for vr/baked.js)
  const profileOf = Object.fromEntries(parts.map(([n, prof]) => [n, prof]));
  const blockPaint = {};
  for (const [r, prof, fz0, fz1_, layers] of [['lower', profileOf.Block_corridor_1, cuts[0], cuts[1], LOWER_LAYERS],
    ['middle', profileOf.Block_corridor_2, cuts[2], cuts[3], MIDDLE_LAYERS], ['band', profileOf.Block_corridor_3, cuts[4], stripBottom, BAND_LAYERS],
    ['base', bottomBlock, z0, z1, BASE_LAYERS]]) {
    let fz1 = fz1_;
    const table = faceTable(prof, fz0, fz1);
    let bands = faceBands(layers, table, CHECK_PX);   // (the checkerboard's rows: square, CHECK_PX along the face)
    if (r === 'band') { bands = [[cuts[5], stripBottom, -(cuts[5] - stripBottom), BAND_ABOVE], ...bands]; fz1 = cuts[5]; }   // (over the strip)
    blockPaint[r] = { z: [fz0, fz1], bands, face: table };
  }

  const backWallT = 0.01, floorZ = bottomZ[0] - gap, ceilingZ = slope[1][1] + stripeHeight;
  const backProfile = [[-hx - backWallT, floorZ], [-hx, floorZ], [-hx, ceilingZ], [-hx - backWallT, ceilingZ]];
  for (const [side, prof] of [['L', backProfile.map(([x, z]) => [x + shift, z])], ['R', mirrorProfile(backProfile.map(([x, z]) => [x + shift, z]))]]) {
    const bw = makePrism(`Trim_back_${side}`, prof, depth, { material: 'Corridor_trim', ys: [-depth / 2, depth / 2] }); bw.tags.back_wall = true; segment.push(bw);
  }

  const slab = 0.3, stand = 0.05, centreWidth = 1.0;
  const bottom = -gap - bottomHeight, top = height + gap + topHeight + stripeHeight, ox = overall / 2;

  // the top blocks, in pieces along the wall: solid, a lamp's carved piece, solid, ... (the lamps' cut: LAMP_CARVE)
  const groupLength = (wallLength - 2 * LAMP_EDGE - 2 * LAMP_GAP) / 3, tubeLength = groupLength, tubeRadius = LAMP_TUBE;
  const between = 0.03, nicheLength = tubeLength;
  const [[sx0, sz0], [sx1, sz1]] = slope, along = [sx1 - sx0, sz1 - sz0], alen = Math.hypot(...along);
  const up = [along[0] / alen, along[1] / alen], normal = norm([along[1], -along[0], 0]).slice(0, 2);
  const faceLen = alen;
  const zoneMid = [slope[0][0] + up[0] * (faceLen * (LAMP_ZONE[0] + LAMP_ZONE[1])) / 2, slope[0][1] + up[1] * (faceLen * (LAMP_ZONE[0] + LAMP_ZONE[1])) / 2];
  const zoneW = between + 4 * tubeRadius, carveR = Math.hypot(LAMP_CARVE, zoneW / 2);
  const carveAxis = [zoneMid[0] + normal[0] * LAMP_CARVE, zoneMid[1] + normal[1] * LAMP_CARVE];
  const carvedAt = (d, inset = 0) => {
    const k = Math.sqrt(carveR ** 2 - d ** 2) - LAMP_CARVE, p = [zoneMid[0] + up[0] * d - normal[0] * k, zoneMid[1] + up[1] * d - normal[1] * k];
    const t = [carveAxis[0] - p[0], carveAxis[1] - p[1]], tl = Math.hypot(...t); return [p[0] + (t[0] / tl) * inset, p[1] + (t[1] / tl) * inset];
  };
  const carveSteps = 24;
  const notches = Array.from({ length: carveSteps + 1 }, (_, i) => carvedAt((zoneW / 2) * ((2 * i) / carveSteps - 1)));
  const niched = [...topBlock.slice(0, 2), ...notches, ...topBlock.slice(2)];
  const tubeYs = [-(groupLength + LAMP_GAP), 0, groupLength + LAMP_GAP];
  const ycuts = [wall[0]]; for (const y of tubeYs) ycuts.push(y - nicheLength / 2, y + nicheLength / 2); ycuts.push(wall[1]);
  const notchesL = notches.map(([x, z]) => [x + shift, z]), notchesR = notches.map(([x, z]) => [-(x + shift), z]).reverse();
  for (let k = 0; k < ycuts.length - 1; k++) {
    const ys = [ycuts[k], ycuts[k + 1]], ends = [k === 0, k === ycuts.length - 2], carved = k % 2 === 1, striped = carved || !ends.some(Boolean);
    const left = (carved ? niched : topBlock).map(([x, z]) => [x + shift, z]), right = mirrorProfile(left);
    for (const [side, profile] of [['L', left], ['R', right]]) {
      const capMaterial = striped && !carved ? ['Corridor_cut_side', 'Corridor_cut_side'] : ends[0] ? [null, 'Corridor_cut_side'] : ends[1] ? ['Corridor_cut_side', null] : null;
      const piece = makePrism(`Block_top_${k + 1}_${side}`, profile, depth, { material: striped ? 'Corridor_upper' : 'Corridor_upper_plain', ys,
        capMaterial, capCut: carved ? null : [1, side === 'L' ? notchesL : notchesR] });
      segment.push(piece);
      if (ends.some(Boolean)) { piece.tags.lamp_y = ends[0] ? tubeYs[0] : tubeYs[tubeYs.length - 1]; piece.tags.stretch_inner = true; }
      if (striped) {
        const g = k % 2 ? (k + 1) / 2 : (Math.floor(k / 2) === 1 ? Math.floor(k / 2) : Math.floor(k / 2) + 1);
        piece.tags.lamp = g;
        if (k % 2) piece.tags.lamp_y = tubeYs[g - 1];
        let fill = topBlock.map(([x, z]) => [x + shift, z]); if (side === 'R') fill = mirrorProfile(fill);
        const toward = k % 2 ? null : (g === 1 ? [null, 'Corridor_cut_side'] : ['Corridor_cut_side', null]);
        const filler = makePrism(`Block_top_fill_${k + 1}_${side}`, fill, depth, { material: 'Corridor_upper_plain', ys, capMaterial: toward,
          capCut: toward === null ? null : [1, side === 'L' ? notchesL : notchesR] });
        filler.tags.fill = g; segment.push(filler);
      }
    }
  }
  // the lamps' panels on their cuts (make_light_arc), their v up the face
  const arcPts = Array.from({ length: carveSteps + 1 }, (_, i) => { const d = (zoneW / 2) * ((2 * i) / carveSteps - 1); return [carvedAt(d, 0.003), (d + zoneW / 2) / zoneW]; });
  for (const [side, mm] of [['L', 1], ['R', -1]]) tubeYs.forEach((y, gi) => {
    const lamp = makeLightArc(`Neon_${side}_${gi + 1}`, arcPts.map(([p, v]) => [[mm * (p[0] + shift), p[1]], v]), y, tubeLength, [mm * normal[0], 0, normal[1]], 'Corridor_line_light');
    lamp.tags.lamp = gi + 1; lamp.tags.lamp_y = y; segment.push(lamp);
  });

  const rightHalf = new Map(segment.map((src) => [src.name, src.mesh.verts.reduce((s, v) => s + v[0], 0) / src.mesh.verts.length > 0]));

  // a block's end chamfered (corridor.py chamfered): the edges between its end and its faces to the corridor, CHAMFER
  // back; painted end_paint's way -- toward a junction its end END_SLOT's, at a joint (`joints`) JOINT_SLOT's
  const ROLES_PAINTED = ['base', 'lower', 'middle', 'band', 'upper'];
  const endPaint = (own, atJoint) => {
    if (!own || !own.startsWith('Corridor_')) return null;
    const r = own.slice('Corridor_'.length).replace(/_plain$/, '');
    if (!ROLES_PAINTED.includes(r)) return null;
    return atJoint ? [`Corridor_${r}_joint`, `Corridor_${r}_jointchamfer`] : [`Corridor_${r}_end`, `Corridor_${r}_chamfer`];
  };
  // (a piece's vertices at y_end moved along y by dy: extended, shortened_plate)
  const moveEnds = (mesh, moves) => { const m = mesh.clone(); for (const [yEnd, dy] of moves) for (const v of m.verts) if (Math.abs(v[1] - yEnd) < 1e-6) v[1] += dy; return m; };
  // (mitred: an inner corner's -- each point at y_end moved to the diagonal through the corner, as far as it stands
  // out from the wall's back, `short` (half the joint across it) short of it)
  const toEdge = (depth - wallLength) / 2;
  const mitred = (mesh, ends, short = (joint / 2) * Math.SQRT2) => {
    const m = mesh.clone();
    for (const [end, reach] of Object.entries(ends)) {
      if (reach !== 'in') throw new Error('corridorkit: a mitre other than an inner corner\'s not ported yet');
      const yEnd = wall['ab'.indexOf(end)], out = end === 'a' ? -1 : 1;
      for (const v of m.verts) if (Math.abs(v[1] - yEnd) < 1e-6) v[1] += out * (toEdge - (ox - Math.abs(v[0])) - short);
    }
    return m;
  };
  // (clipped: a top block's piece cut along an inner corner's diagonal, `joint` short of it, the cut closed dark)
  const clipped = (src, mesh, ends) => {
    const m = mesh.clone(), s = rightHalf.get(src.name) ? -1 : 1, short = (joint / 2) * Math.SQRT2;
    for (const end of [...ends].sort()) {
      const yEnd = wall['ab'.indexOf(end)], out = end === 'a' ? -1 : 1, k = toEdge - short - ox + out * yEnd;
      const own = m.faces[0]?.mat ?? null, paint = endPaint(own, true);
      cutByPlane(m, [0, out * k, 0], norm([s, out, 0]), paint ? paint[0] : own);
    }
    return m;
  };
  const chamfered = (src, mesh, endsSet, jointsSet) => {
    const m = mesh.clone();
    const glows = [...new Set(m.faces.map((f) => f.mat))].filter((x) => x === GLOW || x === STRIPE);
    const toward = rightHalf.get(src.name) ? -1 : 1;
    for (const end of [...endsSet].sort()) {
      const yEnd = wall['ab'.indexOf(end)], out = end === 'a' ? -1 : 1;
      const atEnd = (f) => f.v.every((i) => out * (m.verts[i][1] - yEnd) > -1e-6);
      const endFaces = new Set(m.faces.map((f, i) => (atEnd(f) ? i : -1)).filter((i) => i >= 0));
      const ek = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`), faceOf = new Map();
      m.faces.forEach((f, fi) => f.v.forEach((a, k) => { const key = ek(a, f.v[(k + 1) % f.v.length]); (faceOf.get(key) ?? faceOf.set(key, []).get(key)).push(fi); }));
      const edges = [];
      for (const fi of endFaces) { const f = m.faces[fi].v; f.forEach((a, k) => { const b = f[(k + 1) % f.length];
        if ((faceOf.get(ek(a, b)) ?? []).some((g) => !endFaces.has(g) && faceNormal(m.verts, m.faces[g].v)[0] * toward > 0.3)) edges.push([fi, a, b]); }); }
      if (!edges.length) continue;
      if (src.name.startsWith('Block_top_glow')) {
        // (the purple stripe: its corner cut along the top block's chamfer's plane where it meets it)
        const xs = Math.max(...m.verts.map((v) => v[0] * toward)) * toward;
        const yAt = out * Math.max(...[...endFaces].flatMap((fi) => m.faces[fi].v.map((i) => out * m.verts[i][1])));
        const p1 = [xs, yAt - out * CHAMFER, 0], p2 = [xs - toward * CHAMFER * Math.SQRT2, yAt, 0], d = sub3(p2, p1);
        let n = norm([d[1], -d[0], 0]); if (dot3(n, sub3([xs, yAt, 0], p1)) < 0) n = scale3(n, -1);
        cutByPlane(m, p1, n, glows[0] ?? m.faces[0].mat);
        continue;
      }
      const made = new Set(bevelEdges(m, edges, CHAMFER));
      if (glows.length) { m.faces.forEach((f, i) => { if (made.has(i) || atEnd(f)) f.mat = glows[0]; }); continue; }
      m.faces.forEach((f, i) => {
        const paint = endPaint(f.mat, jointsSet.has(end));
        if (!paint) return;
        if (made.has(i)) f.mat = paint[1];
        else if ((atEnd(f) && Math.abs(faceNormal(m.verts, f.v)[1]) > 0.5) || f.v.every((vi) => out * (m.verts[vi][1] - yEnd) > -(0 + 1e-3))) f.mat = paint[0];
      });
    }
    return m;
  };

  // -- the floor and the ceiling (corridor.py slab_strips, junction_cells, square) --
  const foot = -(shift + hx + (gap + bottomHeight) * run), ceilingEdge = -(shift + slope[1][0]);
  const F = Math.abs(foot) + FOOT_BACK, cFloor = FLOOR_SHARES.strip * F, floorPx = cFloor / 15, stripEdgeW = floorPx;
  const oIn = FLOOR_SHARES.orange[0] * F, oOut = FLOOR_SHARES.orange[1] * F, FFoot = FLOOR_SHARES.foot[1] * F, orangeWidth = oOut - oIn;
  const sidePx = ((FLOOR_SHARES.foot[1] - FLOOR_SHARES.foot[0]) * F) / FOOT_LINES.reduce((s, [n]) => s + n, 0);
  const footBands = []; { let at = 0; for (const [n] of FOOT_LINES) { footBands.push([at, at + n * sidePx]); at += n * sidePx; } }
  const footLines = FOOT_LINES.map(([, slot]) => `Corridor_floor_foot_${slot}`);
  const px = (cuts[3] - cuts[2]) / 56, ceilPx = Math.abs(ceilingEdge) / 47, cCeil = 21 * ceilPx;
  const ceilMats = CEIL_BANDS.map(([, e]) => (e === 109 ? STRIPE : Array.isArray(e) ? `Corridor_ceil_${e[0]}_${e[1]}` : `Corridor_ceil_${e}`));
  const ceilBands = []; { let at = 0; CEIL_BANDS.forEach(([n, e], i) => { const w = Array.isArray(e) ? n * px : n * ceilPx; ceilBands.push([at, at + w, ceilMats[i]]); at += w; }); }
  const ORANGE = 'Corridor_line_orange', STRIP_EDGE = 'Corridor_line_floor_edge', centreMat = { ceiling: 'Corridor_ceiling_light', floor: 'Corridor_line_floor' };
  const role = { floor: 'Corridor_floor', ceiling: 'Corridor_ceiling' };
  const stripsFor = (lines, base) => {
    const strips = []; let x = -ox;
    for (const [x0, x1, m] of [...lines].sort((a, b) => a[0] - b[0])) { if (x0 > x + 1e-9) strips.push([x, x0, base]); strips.push([x0, x1, m]); x = x1; }
    return [...strips, [x, ox, base]];
  };
  const slabStrips = (kind) => {
    const sz0 = kind === 'floor' ? bottom - slab : top;
    let lines, low = {};
    if (kind === 'floor') {
      const e = stripEdgeW;
      lines = [[-oOut, -oIn, ORANGE], [oIn, oOut, ORANGE], [-cFloor, -cFloor + e, STRIP_EDGE], [-cFloor + e, cFloor - e, centreMat.floor], [cFloor - e, cFloor, STRIP_EDGE]];
      footBands.forEach(([a, b], i) => lines.push([-(FFoot - a), -(FFoot - b), footLines[i]], [FFoot - b, FFoot - a, footLines[i]]));
    } else {
      lines = [...ceilBands.map(([a, b, m]) => [-(cCeil - a), -(cCeil - b), m]), ...ceilBands.map(([a, b, m]) => [cCeil - b, cCeil - a, m])];
      const inner = ceilBands[ceilBands.length - 1][1];
      lines.push([-(cCeil - inner), cCeil - inner, centreMat.ceiling]);
      for (const m of [...ceilMats, centreMat.ceiling]) low[m] = sz0 - stand;
    }
    const cut = kind === 'floor' ? foot : ceilingEdge, strips = [];
    for (const [x0, x1, m] of stripsFor(lines, role[kind])) {
      const inner = [-cut, cut].filter((x) => x0 + 1e-6 < x && x < x1 - 1e-6).sort((a, b) => a - b);
      const pts = [x0, ...inner, x1]; for (let i = 0; i < pts.length - 1; i++) strips.push([pts[i], pts[i + 1], m]);
    }
    return [sz0, strips, low];
  };
  const junctionCells = (strips, base, kind, open = 'NESW', walled = {}) => {
    const lineAt = (v) => { for (const [x0, x1, m] of strips) if (x0 <= v && v < x1) return m !== base ? m : null; return undefined; };
    const E = ox, FF = FFoot, boxes = [];
    for (const [side, b] of [['N', [-E, E, FF, E]], ['S', [-E, E, -E, -FF]], ['E', [FF, E, -E, E]], ['W', [-E, -FF, -E, E]]]) if (!open.includes(side)) boxes.push(b);
    for (const [[sa, sb], b] of [[['N', 'E'], [FF, 9, FF, 9]], [['E', 'S'], [FF, 9, -9, -FF]], [['S', 'W'], [-9, -FF, -9, -FF]], [['W', 'N'], [-9, -FF, FF, 9]]])
      if (open.includes(sa) && open.includes(sb) && ((walled[sa] ?? '').includes(sb) || (walled[sb] ?? '').includes(sa))) boxes.push(b);
    const footDistance = (cx, cy) => { const ds = boxes.map(([x0, x1, y0, y1]) => Math.max(x0 - cx, cx - x1, y0 - cy, cy - y1)); if (!ds.length || Math.min(...ds) < 0) return null; return Math.min(...ds); };
    const material = (cx, cy) => {
      const alongOpen = open.includes(cy > 0 ? 'N' : 'S'), sideOpen = open.includes(cx > 0 ? 'E' : 'W');
      const strips2 = (half) => (Math.abs(cx) < half && (Math.abs(cy) < half || alongOpen)) || (Math.abs(cy) < half && (Math.abs(cx) < half || sideOpen));
      const cc = kind === 'floor' ? cFloor : cCeil;
      if (strips2(cc)) {
        if (kind === 'ceiling') for (const [, b, m] of ceilBands) if (!strips2(cc - b + 1e-9)) return m;
        if (kind === 'floor' && !strips2(cFloor - stripEdgeW)) return STRIP_EDGE;
        return centreMat[kind];
      }
      const lx = lineAt(cx), ly = lineAt(cy);
      let footM = null;
      if (kind === 'floor') { const d = footDistance(cx, cy); if (d !== null) footBands.forEach(([a, b], i) => { if (a <= d && d < b) footM = footLines[i]; }); }
      const isOrange = (lx === ORANGE && (sideOpen ? Math.abs(cy) > oIn && alongOpen : alongOpen || Math.abs(cy) < oOut))
        || (ly === ORANGE && (alongOpen ? Math.abs(cx) > oIn && sideOpen : sideOpen || Math.abs(cx) < oOut));
      if (isOrange) return ORANGE;
      if (footM !== null) return footM;
      return base;
    };
    const edges = [...new Set(strips.flatMap(([x0, x1]) => [x0, x1]))].sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < edges.length - 1; i++) for (let j = 0; j < edges.length - 1; j++) out.push([edges[i], edges[i + 1], edges[j], edges[j + 1], material((edges[i] + edges[i + 1]) / 2, (edges[j] + edges[j + 1]) / 2)]);
    return out;
  };
  const square = (kind, name, place, open, walled, holes = []) => {
    const [sz0, strips, low] = slabStrips(kind);
    // (its cells less the holes cut in them -- a lift's low leaf's footprints, buildCell: each cell round a hole in up to
    // four, the hole's sides the cells' own -- the user's)
    let cells = junctionCells(strips, role[kind], kind, open, walled);
    for (const [hx0, hx1, hy0, hy1] of holes) cells = cells.flatMap(([x0, x1, y0, y1, m]) => {
      if (x1 <= hx0 || x0 >= hx1 || y1 <= hy0 || y0 >= hy1) return [[x0, x1, y0, y1, m]];
      const out = [];
      if (x0 < hx0) out.push([x0, hx0, y0, y1, m]);
      if (x1 > hx1) out.push([hx1, x1, y0, y1, m]);
      const ax = Math.max(x0, hx0), bx = Math.min(x1, hx1);
      if (y0 < hy0) out.push([ax, bx, y0, hy0, m]);
      if (y1 > hy1) out.push([ax, bx, hy1, y1, m]);
      return out;
    });
    const o = makeCells(name, cells, sz0, sz0 + slab, low); o.matrix = place; return o;
  };

  // -- behind a junction's corners (corridor.py corner_layers, corner_mesh, corner_prisms) --
  const cornerLayers = [[floorZ - slab, floorZ, 'Corridor_floor'],
    ...parts.filter(([n]) => n.startsWith('Block_corridor_') || n.startsWith('Block_top_glow')).map(([, prof, m]) => [Math.min(...prof.map((p) => p[1])), Math.max(...prof.map((p) => p[1])), m]),
    [Math.min(...topBlock.map((p) => p[1])), Math.max(...topBlock.map((p) => p[1])), 'Corridor_upper_plain'],
    [Math.min(...bottomBlock.map((p) => p[1])), Math.max(...bottomBlock.map((p) => p[1])), 'Corridor_base']].sort((a, b) => a[0] - b[0]);
  const cornerMesh = (kind, cz0, cz1, mat) => {
    const c = depth / 2, L = CORNER_CUT, t = backWallT;
    let plan = { prism: [[c, c], [c + L, c], [c, c + L]], plate: [[c + L, c], [c + L, c + t], [c + t, c + L], [c, c + L]],
      strip_a: [[c, c], [c + t, c], [c + t, c + L], [c, c + L]], strip_b: [[c, c], [c + L, c], [c + L, c + t], [c, c + t]],
      over_a: [[c, c + L], [c + t, c + L], [c + t, c + L + CORNER_OVER], [c, c + L + CORNER_OVER]],
      over_b: [[c + L, c], [c + L + CORNER_OVER, c], [c + L + CORNER_OVER, c + t], [c + L, c + t]] }[kind];
    // (recalc_face_normals: outward -- the plan counter-clockwise from above)
    let area = 0; plan.forEach(([x0, y0], i) => { const [x1, y1] = plan[(i + 1) % plan.length]; area += x0 * y1 - x1 * y0; });
    if (area < 0) plan = plan.slice().reverse();
    const n = plan.length, m = new Mesh();
    m.verts = [...plan.map(([x, y]) => [x, y, cz0]), ...plan.map(([x, y]) => [x, y, cz1])];
    m.add([...Array(n).keys()].reverse(), mat); m.add([...Array(n).keys()].map((i) => n + i), mat);
    for (let i = 0; i < n; i++) m.add([i, (i + 1) % n, n + (i + 1) % n, n + i], kind === 'prism' ? 'Corridor_corner_side' : mat);
    return m;
  };
  const cornerPrisms = (spec, place, name) => {
    const out = [], open = spec.open, walled = spec.walled ?? {};
    for (const [[a, b], turns] of [[['N', 'E'], 0], [['W', 'N'], 1], [['S', 'W'], 2], [['E', 'S'], 3]]) {
      if (!(open.includes(a) && open.includes(b))) continue;
      const wallA = (walled[a] ?? '').includes(b), wallB = (walled[b] ?? '').includes(a);
      const turn = mul(place, rotZ(90 * turns)), made = [];
      if (wallA && wallB) {
        for (const [cz0, cz1, m] of cornerLayers) made.push(cornerMesh('prism', cz0, cz1, m));
        made.push(cornerMesh('plate', floorZ - slab, ceilingZ, 'Corridor_trim'));
        for (const k of ['over_a', 'over_b']) made.push(cornerMesh(k, floorZ - slab, ceilingZ, 'Corridor_trim'));
      } else if (wallA) made.push(cornerMesh('strip_a', floorZ, ceilingZ, 'Corridor_trim'));
      else if (wallB) made.push(cornerMesh('strip_b', floorZ, ceilingZ, 'Corridor_trim'));
      made.forEach((mesh, k) => { const o = new Obj(`Corner_${name}${a}${b}_${k}`, mesh); o.matrix = turn; out.push(o); });
    }
    return out;
  };

  // -- a door, an opening, an alcove in the left wall (corridor.py make_door) --
  const back = -ox, doorBack = back - DOOR_SET, doorTop = stripBottom, doorBase = bottom - gap, wallPx = px;
  const corner = (cy, cz, r, a0, a1, steps = 1) => Array.from({ length: steps + 1 }, (_, k) => { const a = ((a0 + ((a1 - a0) * k) / steps) * Math.PI) / 180; return [cy + r * Math.cos(a), cz + r * Math.sin(a)]; });
  /** The pieces' cross-section at y: its loops, [[x, z], ...] (bisect_plane's cut edges, chained). */
  const sectionLoops = (mesh, y) => {
    const segs = [], key = (p) => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`;
    for (const f of mesh.faces) {
      const pts = [];
      for (let k = 0; k < f.v.length; k++) { const a = mesh.verts[f.v[k]], b = mesh.verts[f.v[(k + 1) % f.v.length]], sa = a[1] - y, sb = b[1] - y;
        if (Math.abs(sa) < 1e-9) pts.push([a[0], a[2]]);
        else if ((sa < 0 && sb > 1e-9) || (sa > 0 && sb < -1e-9)) { const t = sa / (sa - sb); pts.push([a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]); } }
      const uniq = pts.filter((p, i) => pts.findIndex((q) => key(q) === key(p)) === i);
      if (uniq.length === 2) segs.push(uniq);
    }
    const nbr = new Map(), pt = new Map();
    for (const [a, b] of segs) { const ka = key(a), kb = key(b); if (ka === kb) continue; pt.set(ka, a); pt.set(kb, b);
      (nbr.get(ka) ?? nbr.set(ka, new Set()).get(ka)).add(kb); (nbr.get(kb) ?? nbr.set(kb, new Set()).get(kb)).add(ka); }
    const loops = [], seen = new Set();
    for (const k0 of nbr.keys()) {
      if (seen.has(k0) || nbr.get(k0).size !== 2) continue;
      const loop = [k0]; seen.add(k0); let prev = null, v = k0;
      for (;;) { const nx = [...nbr.get(v)].filter((w) => w !== prev); if (!nx.length || nx[0] === k0 || nbr.get(nx[0])?.size !== 2) break; prev = v; v = nx[0]; if (seen.has(v)) break; loop.push(v); seen.add(v); }
      loops.push(loop.map((k) => pt.get(k)));
    }
    return loops;
  };
  /** A closed mesh's faces turned outward, all together (recalc_face_normals on a closed piece). */
  const outward = (m) => {
    let vol = 0; for (const f of m.faces) for (let k = 1; k + 1 < f.v.length; k++) vol += dot3(m.verts[f.v[0]], cross(m.verts[f.v[k]], m.verts[f.v[k + 1]]));
    if (vol < 0) for (const f of m.faces) f.v.reverse();
    return m;
  };
  /** corridor.py make_door_room: a room door's room behind it (DOOR_ROOM), a placeholder -- floor, ceiling, sides, the
   *  back wall in bands with its glow and lines, the light from the door a strip on its floor (its lamp: the bake's). */
  const makeDoorRoom = (place, suffix) => {
    const R = DOOR_ROOM, S = R.slots, xFront = doorBack - 0.11, xBack = xFront - R.depth, hw = R.hw, lo = bottom, hi = bottom + R.high, t = 0.05, made = [];
    const box = (name, x0, x1, y0, y1, z0, z1, e) => { const o = makePrism(`Room${suffix}_${name}`, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 - y0, { material: `Corridor_room_${e}`, ys: [y0, y1] }); o.matrix = place; made.push(o); };
    box('floor', xBack - t, doorBack + 0.12, -hw - t, hw + t, lo - t, lo + 0.0005, S.floor);
    box('ceiling', xBack - t, xFront, -hw - t, hw + t, hi, hi + t, S.ceiling);
    box('side0', xBack - t, xFront, -hw - t, -hw, lo - t, hi + t, S.side);
    box('side1', xBack - t, xFront, hw, hw + t, lo - t, hi + t, S.side);
    box('back_skirt', xBack - t, xBack, -hw, hw, lo, lo + R.skirt, S.skirt);
    box('back_wall', xBack - t, xBack, -hw, hw, lo + R.skirt, hi - R.top, S.wall);
    box('back_top', xBack - t, xBack, -hw, hw, hi - R.top, hi, S.top);
    R.glow.forEach(([w, z0, z1], k) => box(`back_glow${k}`, xBack - t, xBack + 0.002 * (k + 1), -w / 2, w / 2, lo + z0, lo + z1, S.glow[k]));
    const [every, lh] = R.lines;
    for (let z = lo + R.skirt + every, k = 0; z + lh < hi - R.top; z += every, k++) box(`back_line${k}`, xBack - t, xBack + 0.006, -hw, hw, z, z + lh, S.line);
    R.strip.forEach(([w, share], k) => box(`floor_strip${k}`, xFront - share * (xFront - xBack), xFront, -w / 2, w / 2, lo + 0.0005, lo + 0.0005 + 0.001 * (k + 1), S.strip[k]));
    return made;
  };
  /** corridor.py make_plantation: the plantation's room behind its opening (PLANT_ROOM) -- side walls with a niche
   *  each, the bed across it, its plants (random.Random(7): PyRandom), at the back a window (outward) or a wall. */
  const makePlantation = (place, suffix, outwardRoom) => {
    const R = PLANT_ROOM, S = PLANT_SLOTS, xFront = back - 0.011 - 0.05, xBack = xFront - R.depth, hw = R.hw, top = stripBottom + R.up, lo = bottom, t = 0.05, made = [];
    const mat = (e) => `Corridor_slot_${e}`;
    const put = (name, mesh) => { const o = new Obj(`Plant${suffix}_${name}`, mesh); o.matrix = place; made.push(o); return o; };
    const box = (name, x0, x1, y0, y1, z0, z1, e) => { const o = makePrism(`Plant${suffix}_${name}`, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 - y0, { material: mat(e), ys: [y0, y1] }); o.matrix = place; made.push(o); return o; };
    const paint = (o, m) => { for (const f of o.mesh.faces) f.mat = m; };
    box('floor', xBack, xFront, -hw, hw, lo - t, lo, S.floor);
    box('ceiling', xBack, xFront, -hw, hw, top, top + t, S.ceiling);
    const xSeal = back + 0.003;
    box('lintel_fill', xFront - 0.001, xSeal, -hw, hw, stripBottom - 0.010, top + 0.001, 16);
    const nd = 0.18, nx0 = xFront - 0.5 * R.depth - 0.42, nx1 = xFront - 0.5 * R.depth + 0.42, nz0 = lo + 1.05, nz1 = lo + 2.25;
    for (const k of [0, 1]) {
      const sgn = k === 0 ? -1 : 1, yi = sgn * hw, yo = yi + sgn * (nd + t), ylo = Math.min(yi, yo), yhi = Math.max(yi, yo);
      box(`side${k}_front`, nx1, xFront, ylo, yhi, lo - t, top + t, S.wall[1]);
      box(`side${k}_back`, xBack - t, nx0, ylo, yhi, lo - t, top + t, S.wall[2]);
      box(`side${k}_under`, nx0, nx1, ylo, yhi, lo - t, nz0, S.wall[0]);
      box(`side${k}_over`, nx0, nx1, ylo, yhi, nz1, top + t, S.wall[0]);
      const yb = yi + sgn * nd;
      box(`niche${k}_back`, nx0, nx1, Math.min(yb, yb + sgn * t), Math.max(yb, yb + sgn * t), nz0, nz1, S.niche_back);
      const b = 0.06;
      for (const [name, pts, e] of [['top', [[nx0, yi, nz1], [nx1, yi, nz1], [nx1 - b, yb, nz1 - b], [nx0 + b, yb, nz1 - b]], S.bevel.top],
        ['bottom', [[nx0, yi, nz0], [nx1, yi, nz0], [nx1 - b, yb, nz0 + b], [nx0 + b, yb, nz0 + b]], S.bevel.bottom],
        ['near', [[nx1, yi, nz0], [nx1, yi, nz1], [nx1 - b, yb, nz1 - b], [nx1 - b, yb, nz0 + b]], S.bevel.near],
        ['far', [[nx0, yi, nz0], [nx0, yi, nz1], [nx0 + b, yb, nz1 - b], [nx0 + b, yb, nz0 + b]], S.bevel.far]]) {
        const m = new Mesh(); m.verts = pts.map((p) => p.slice()); m.add(k === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0], mat(e)); put(`niche${k}_${name}`, m);
      }
      const gy = yi - sgn * 0.003;
      box(`groove${k}`, (nx0 + nx1) / 2 - 0.012, (nx0 + nx1) / 2 + 0.012, Math.min(yi, gy), Math.max(yi, gy), nz1 + 0.15, top - 0.05, S.groove);
    }
    const half = R.half;
    for (const [name, y0, y1, z0, z1] of [['front_l', -hw, -half, lo - t, top + t], ['front_r', half, hw, lo - t, top + t], ['front_top', -half, half, stripBottom, top + t]])
      box(name, xFront, xFront + 0.05, y0, y1, z0, z1, S.wall[0]);
    const bx1 = xBack + 0.15 + R.bed - 0.40, bx0 = xBack + R.bed_back, by = R.bed_hw, bz = lo + 0.55, ft = 0.04, B = S.bed;
    paint(box('bed_front', bx1 - ft, bx1, -by, by, lo, bz, B.front), 'Corridor_bed_side');
    paint(box('bed_back', bx0, bx0 + ft, -by, by, lo, bz, B.back), 'Corridor_bed_side');
    for (const [name, ya, yb] of [['bed_l', -by, -by + ft], ['bed_r', by - ft, by]]) paint(box(name, bx0 + ft, bx1 - ft, ya, yb, lo, bz, B.side), 'Corridor_bed_side');
    const sz0 = bz - 0.12, e2 = 0.003;
    paint(box('soil', bx0 + ft + e2, bx1 - ft - e2, -by + ft + e2, by - ft - e2, lo + 0.01, sz0, S.soil[0]), 'Corridor_pix_116_117');
    // (the plants: rows across, leaves round a stem, a flower on top -- the Python's random numbers, in its order)
    const rnd = new PyRandom(7), sz = bz - 0.12, pix = (a, b) => `Corridor_pix_${a}_${b}`;
    const leafMats = [pix(42, 43), pix(43, 44), pix(44, 43)], flowerMat = pix(S.flower, 49);
    const pm = new Mesh(), vert = (p) => { pm.verts.push(p); return pm.verts.length - 1; };
    const nx = 5, ny = R.rows;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const cx = bx0 + 0.08 + ((i + 0.5) * (bx1 - bx0 - 0.16)) / nx + rnd.uniform(-0.04, 0.04);
      const cy = -by + 0.08 + ((j + 0.5) * (2 * by - 0.16)) / ny + rnd.uniform(-0.04, 0.04);
      const sc = rnd.uniform(0.85, 1.15), nLeaves = rnd.choice([5, 6, 7]), a0 = rnd.uniform(0, 2 * Math.PI);
      for (let k = 0; k < nLeaves; k++) {
        const a = a0 + (2 * Math.PI * k) / nLeaves + rnd.uniform(-0.2, 0.2);
        let L = sc * rnd.uniform(0.20, 0.28); const W = sc * rnd.uniform(0.06, 0.08);
        const ca = Math.cos(a), sa = Math.sin(a);
        const roomX = ca > 1e-6 ? (bx1 - ft - 0.03 - cx) / ca : ca < -1e-6 ? (bx0 + ft + 0.03 - cx) / ca : 9.0;
        const roomY = sa > 1e-6 ? (by - ft - 0.03 - cy) / sa : sa < -1e-6 ? (-by + ft + 0.03 - cy) / sa : 9.0;
        L = Math.max(0.06, Math.min(L, roomX - W / 2, roomY - W / 2));
        const rise = rnd.uniform(0.6, 1.0), d = [Math.cos(a), Math.sin(a), 0], w = [-Math.sin(a), Math.cos(a), 0], steps = 5, rows = [];
        for (let q = 0; q <= steps; q++) {
          const u = q / steps, along = L * u;
          const hgt = sc * 0.10 * rise * Math.sin(Math.PI * u * 0.9) + sc * 0.04 * (1 - u);
          const width = W * Math.sin(Math.PI * Math.min(1.0, u * 1.1)) + 0.004;
          const c0 = add3(add3([cx, cy, sz], scale3(d, along)), [0, 0, hgt]);
          rows.push([add3(sub3(c0, scale3(w, width / 2)), [0, 0, width * 0.15]), c0, add3(add3(c0, scale3(w, width / 2)), [0, 0, width * 0.15])]);
        }
        const vs = rows.map((r) => r.map(vert)), shade = k % 3;
        for (let q = 0; q < steps; q++) for (let e = 0; e < 2; e++) pm.add([vs[q][e], vs[q + 1][e], vs[q + 1][e + 1], vs[q][e + 1]], leafMats[Math.min(2, shade + (q > 1 ? 1 : 0))]);
      }
      const fz = sz + sc * 0.15;
      pm.add([[cx - 0.005, cy, sz], [cx + 0.005, cy, sz], [cx + 0.005, cy, fz], [cx - 0.005, cy, fz]].map(vert), leafMats[0]);
      for (let k = 0; k < 5; k++) {
        const a = a0 + (2 * Math.PI * k) / 5, d = [Math.cos(a), Math.sin(a), 0], w = [-Math.sin(a), Math.cos(a), 0], c = [cx, cy, fz];
        pm.add([c, add3(add3(add3(c, scale3(d, 0.035)), scale3(w, 0.015)), [0, 0, 0.01]), add3(add3(c, scale3(d, 0.05)), [0, 0, 0.015]), add3(sub3(add3(c, scale3(d, 0.035)), scale3(w, 0.015)), [0, 0, 0.01])].map(vert), flowerMat);
      }
    }
    put('plants', pm);
    if (outwardRoom) {
      const W = PLANT_WINDOW, wy = W.hw, wz0 = lo + W.bottom, wz1 = top - W.top, wt = W.wall;
      for (const [name, ya, yb, za, zb] of [['back_l', -hw - t, -wy, lo - t, top + t], ['back_r', wy, hw + t, lo - t, top + t], ['back_under', -wy, wy, lo - t, wz0], ['back_over', -wy, wy, wz1, top + t]])
        box(name, xBack - wt, xBack, ya, yb, za, zb, S.back);
      const fr = W.frame, fo = W.frame_out;
      for (const [name, ya, yb, za, zb] of [['frame_l', -wy - fr, -wy, wz0 - fr, wz1 + fr], ['frame_r', wy, wy + fr, wz0 - fr, wz1 + fr], ['frame_b', -wy, wy, wz0 - fr, wz0], ['frame_t', -wy, wy, wz1, wz1 + fr]])
        box(name, xBack, xBack + fo, ya, yb, za, zb, S.window_frame);
      const gi = 0.04;
      for (const [name, ya, yb, za, zb] of [['glassframe_l', -wy, -wy + gi, wz0, wz1], ['glassframe_r', wy - gi, wy, wz0, wz1], ['glassframe_b', -wy, wy, wz0, wz0 + gi], ['glassframe_t', -wy, wy, wz1 - gi, wz1]])
        box(name, xBack - W.glass - 0.03, xBack - W.glass + 0.03, ya, yb, za, zb, S.window_frame);
      box('window_sill', xBack, xBack + W.sill, -wy - fr, wy + fr, wz0 - fr - 0.05, wz0 - fr, S.rim_top);
    } else {
      box('back', xBack - t, xBack, -hw - t, hw + t, lo - t, top + t, S.back);
      paint(box('back_face', xBack, xBack + 0.003, -hw, hw, lo, top, 15), 'Corridor_plant_back');
      const L = PLANT_BACK.lamp, lx = (bx0 + bx1) / 2, lz = lo + L.at;
      box('lamp_housing', lx - L.d / 2, lx + L.d / 2, -L.hw, L.hw, lz, lz + L.h, L.housing);
      box('lamp_glow', lx - L.d / 2 + 0.03, lx + L.d / 2 - 0.03, -L.hw + 0.03, L.hw - 0.03, lz - 0.004, lz, L.light);
      [-0.7 * L.hw, 0.0, 0.7 * L.hw].forEach((ry, k) => box(`lamp_rod${k}`, lx - 0.008, lx + 0.008, ry - 0.008, ry + 0.008, lz + L.h, top, L.rod));
    }
    return made;
  };
  /** corridor.py make_aquarium_room: gmod02's _AQUA's room behind its opening (AQUA_ROOM) -- floor, ceiling, sides,
   *  back, in its entry (the tank: vr/fixtures.js). */
  const makeAquariumRoom = (place, suffix) => {
    const R = AQUA_ROOM, xFront = back - 0.03, xBack = xFront - R.depth, hw = R.half, z0 = bottom + R.z[0], z1 = bottom + R.z[1], t = 0.05, made = [];
    const box = (name, x0, x1, y0, y1, za, zb) => { const o = makePrism(`Aqua${suffix}_${name}`, [[x0, za], [x1, za], [x1, zb], [x0, zb]], y1 - y0, { material: `Corridor_slot_${R.slot}`, ys: [y0, y1] }); o.matrix = place; made.push(o); };
    box('floor', xBack - t, xFront + 0.01, -hw - t, hw + t, z0 - t, z0);
    box('ceiling', xBack - t, xFront + 0.01, -hw - t, hw + t, z1, z1 + t);
    box('side0', xBack - t, xFront + 0.01, -hw - t, -hw, z0 - t, z1 + t);
    box('side1', xBack - t, xFront + 0.01, hw, hw + t, z0 - t, z1 + t);
    box('back', xBack - t, xBack, -hw - t, hw + t, z0 - t, z1 + t);
    return made;
  };
  /** corridor.py make_boxes: one object of boxes [x0, x1, y0, y1, z0, z1], faces out. */
  const makeBoxes = (name, boxes, material) => {
    const m = new Mesh();
    for (const [x0, x1, y0, y1, z0, z1] of boxes) {
      const b = m.verts.length;
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) m.verts.push([x, y, z]);
      for (const f of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) m.add(f.map((i) => b + i), material);
    }
    return new Obj(name, outward(m));
  };
  /** A lift's low leaf's footprint in its door's frame -- [x0, x1, y0, y1]: its block's depth (makeLiftDoor's x0..x1),
   *  across from the opening's end to the seam -- where the floor is cut for it (the doorway's floor, the cell's:
   *  buildCell's floor `holes`) -- the user's. */
  const liftHole = (doorY, doorBack0, half) => {
    const x1 = doorBack0 + 0.02 + LIFT_OUT + LIFT_LEAF_OUT + 0.11, x0 = x1 - LIFT_LEAF_T, split = doorY - half + LIFT_SPLIT * 2 * half;
    return [x0, x1, doorY - half + 0.002, split];
  };
  /** corridor.py make_lift_door: the lift's leaves (Door<suffix>_left*, _right*), its "i" sign, the cabin's ribbed
   *  front behind (_cabin) -- `doorBack` the door's back. */
  const makeLiftDoor = (suffix, doorY, doorBack0, bottom0, top0, half) => {
    // (each leaf a plain block, LIFT_LEAF_T deep, the door's picture on it (vr/baked.js dressLift) -- its rim, bevel lines and the "i"
    // sign raised on it gone: the picture has them -- its front where the rim's was, 1 cm before the orange stripe's
    // end, its back 1 cm off the black line behind (vr/baked.js LIFT_TRACK) -- the user's)
    const made = [], h = top0 - bottom0, gap = 0.0, fit = 0.002, t = LIFT_LEAF_T;
    const x1 = doorBack0 + 0.02 + LIFT_OUT + LIFT_LEAF_OUT + 0.11, x0 = x1 - t, split = doorY - half + LIFT_SPLIT * 2 * half;
    const left = [doorY - half + fit, split - gap / 2, bottom0 + fit, bottom0 + LIFT_LEAF[0] * h], right = [split + gap / 2, doorY + half - fit, top0 - LIFT_LEAF[1] * h, top0 - fit];
    for (const [name, [y0, y1, z0, z1]] of [['left', left], ['right', right]]) made.push(makeBoxes(`Door${suffix}_${name}`, [[x0, x1, y0, y1, z0, z1]], 'Corridor_lift_steel'));
    // (the cabin's front behind them: a dark plate, 20 ribs upright on it)
    const cx = doorBack0 - 0.08 + LIFT_OUT, pitch = (2 * half) / 20;
    made.push(makeBoxes(`Door${suffix}_cabin`, [[cx, cx + 0.02, doorY - half - 0.05, doorY + half + 0.05, bottom0 - 0.05, top0 + 0.05]], 'Corridor_lift_cabin'));
    made.push(makeBoxes(`Door${suffix}_cabin_ribs`, Array.from({ length: 20 }, (_, k) => [cx + 0.02, cx + 0.035, doorY - half + k * pitch + 0.3 * pitch, doorY - half + k * pitch + 0.7 * pitch, bottom0 - 0.05, top0 + 0.05]), 'Corridor_lift_rib'));
    return made;
  };
  /** corridor.py make_lift_cabin: the cabin (LIFT_CABIN) behind the lift's door -- floor (and the sill under the
   *  leaves, the cell's), ceiling, the light's strip, steel sides with seams, rail and band, the back's light panel. */
  const makeLiftCabin = (place, suffix) => {
    const R = LIFT_CABIN, S = R.slots, xFront = doorBack - 0.09 + LIFT_OUT, xBack = xFront - R.depth, hw = R.hw, lo = bottom, hi = bottom + R.high, t = 0.05, made = [];
    const box = (name, x0, x1, y0, y1, z0, z1, e) => { const o = makePrism(`Room${suffix}_${name}`, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 - y0, { material: `Corridor_room_${e}`, ys: [y0, y1] }); o.matrix = place; made.push(o); };
    box('floor', xBack - t, xFront, -hw - t, hw + t, lo - t, lo + 0.0005, S.floor);
    { const o = makePrism(`Lift${suffix}_sill`, [[xFront, lo - t], [doorBack + 0.12, lo - t], [doorBack + 0.12, lo + 0.0005], [xFront, lo + 0.0005]], 2 * (hw + t), { material: 'Corridor_room_5', ys: [-hw - t, hw + t] }); o.matrix = place; made.push(o); }
    box('ceiling', xBack - t, xFront, -hw - t, hw + t, hi, hi + t, S.ceiling);
    R.strip.forEach(([w, share], k) => box(`floor_strip${k}`, xFront - share * (xFront - xBack), xFront, -w / 2, w / 2, lo + 0.0005, lo + 0.0005 + 0.001 * (k + 1), S.strip[k]));
    const [rz, rh, rp] = R.rail, [bz, bh] = R.band;
    [-1, 1].forEach((sgn, k) => {
      const yi = sgn * hw, span = (d) => [Math.min(yi, yi - sgn * d), Math.max(yi, yi - sgn * d)];
      box(`side${k}`, xBack - t, xFront, Math.min(yi, yi + sgn * t), Math.max(yi, yi + sgn * t), lo - t, hi + t, S.side);
      for (let x = xFront - R.seams, j = 0; x > xBack + 0.1; x -= R.seams, j++) box(`side${k}_seam${j}`, x - R.seam / 2, x + R.seam / 2, ...span(0.002), lo, hi, S.seam);
      box(`side${k}_rail`, xBack, xFront - 0.15, ...span(rp), lo + rz, lo + rz + rh, S.rail);
      box(`side${k}_band`, xBack, xFront, ...span(0.003), lo + bz, lo + bz + bh, S.band);
    });
    const [pin, pz0, pz1] = R.panel;
    box('back', xBack - t, xBack, -hw, hw, lo, hi, S.back);
    box('back_panel_rim', xBack - t, xBack + 0.002, -hw + pin - 0.015, hw - pin + 0.015, lo + pz0 - 0.015, lo + pz1 + 0.015, S.panel_rim);
    box('back_panel', xBack - t, xBack + 0.004, -hw + pin, hw - pin, lo + pz0, lo + pz1, S.panel);
    box('back_band', xBack - t, xBack + 0.003, -hw, hw, lo + bz, lo + bz + bh, S.band);
    box('back_rail', xBack - t, xBack + rp, -hw, hw, lo + rz, lo + rz + rh, S.rail);
    return made;
  };
  /** corridor.py make_laser_posts: a laser barrier's emitter -- a block on the wall bent to its curve, floor to the
   *  sector strip, LASER_POST wide, out of the blocks' faces; LASER_EMITTERS up its middle, each a housing and a lens. */
  const makeLaserPosts = (place, suffix) => {
    const P = LASER_POST, E = LASER_EMITTERS, made = [], solids = [...parts.map(([, prof]) => prof), bottomBlock];
    const at = (z) => { let best = null;
      for (const prof of solids) for (let i = 0; i < prof.length; i++) { const [x0, z0] = prof[i], [x1, z1] = prof[(i + 1) % prof.length];
        if ((z0 - z) * (z1 - z) > 0 || z0 === z1) continue;
        const xx = x0 + ((x1 - x0) * (z - z0)) / (z1 - z0); best = best === null ? xx : Math.max(best, xx); }
      return best; };
    const dist = (z) => { for (const dz of [0.0, -0.01, 0.01, -0.02, 0.02, -0.03, 0.03, -0.05, 0.05]) { const b = at(z + dz); if (b !== null) return b + hx; } return sectionFace(z, stripMid); };
    const n = 120, zs = Array.from({ length: n + 1 }, (_, k) => bottom + ((stripBottom - bottom) * k) / n);
    const raw = zs.map((z) => dist(z) + P.out);   // (P.out out of the faces all the way down)
    const win = (a, k) => a.slice(Math.max(0, k - 2), k + 3);
    let hi = raw.map((_, k) => Math.max(...win(raw, k)));
    for (let r = 0; r < 3; r++) { const old = hi; hi = old.map((h, k) => { const w = win(old, k); return Math.max(h, raw[k], w.reduce((a, b) => a + b, 0) / w.length); }); }
    const front = hi.map((h, k) => [back + h, zs[k]]);
    const rear = front.slice().reverse().map(([x, z]) => [x - P.deep, z]);
    const slot = (e) => `Corridor_slot_${e}`, put = (o) => { o.matrix = place; made.push(o); };
    put(makePrism(`Laser${suffix}_post`, [...front, ...rear], P.w, { material: slot(P.e), ys: [-P.w / 2, P.w / 2], capMaterial: [slot(P.side), slot(P.side)] }));
    const faceXAt = (z) => { for (let i = 0; i + 1 < front.length; i++) { const [xa, za] = front[i], [xb, zb] = front[i + 1]; if (za <= z && z <= zb) return xa + ((xb - xa) * (z - za)) / Math.max(zb - za, 1e-9); } return front[front.length - 1][0]; };
    for (let k = 0; k < E.n; k++) {
      const z = bottom + E.from + ((stripBottom - E.to - bottom - E.from) * k) / (E.n - 1), fx = faceXAt(z), hz = E.h / 2, hy = E.w / 2;
      put(makePrism(`Laser${suffix}_emitter${k}`, [[fx - 0.01, z - hz], [fx + E.out, z - hz], [fx + E.out, z + hz], [fx - 0.01, z + hz]], E.w, { material: slot(E.housing), ys: [-hy, hy] }));
      put(makePrism(`Laser${suffix}_lens${k}`, [[fx + E.out, z - hz * 0.6], [fx + E.out + 0.004, z - hz * 0.6], [fx + E.out + 0.004, z + hz * 0.6], [fx + E.out, z + hz * 0.6]], E.w * 0.6, { material: slot(E.lens), ys: [-hy * 0.6, hy * 0.6] }));
    }
    return made;
  };
  /** A cutter's face material by plane, for subtractConvex: its faces (vertex indices into `verts`) and theirs. */
  const paintByFace = (verts, faces, mats) => (pl) => {
    for (let i = 0; i < faces.length; i++) { const f = faces[i].map((k) => verts[k]), c = centre(verts, faces[i]), fn = faceNormal(verts, faces[i]);
      if (Math.abs(dot3(pl.n, c) - pl.w) < 1e-6 && Math.abs(dot3(pl.n, fn)) > 0.999) return mats[i]; void f; }
    return mats[0];
  };
  /** corridor.py make_terminal: the info terminal cut into the middle block -- _BLUM3.M's 80 x 28 pixels over its
   *  height: the box cut (its back TERMINAL_SLOT, its ends TERMINAL_END_SLOT), the screen sunk in it, the ring on its
   *  back (a cone), the four buttons and their arrows' pixels. */
  const makeTerminal = (place, suffix, sideObjs) => {
    const made = [], z0 = cuts[2], z1 = cuts[3], scale = (z1 - z0) / 1.0, tpx = TERMINAL_PIXEL * scale, pz = (z1 - z0) / 28;
    const rad = (d) => (d * Math.PI) / 180, grow = (dd) => dd / Math.tan(rad(TERMINAL_RING_ANGLE));
    const long = 80 * tpx, half = long / 2, col = (c) => -half + c * tpx, row = (r) => z1 - r * pz;
    const [[rx0, rx1], [ry0, ry1]] = TERMINAL_RING, ringR = ((rx1 + 1 - rx0) * tpx + (ry1 + 1 - ry0) * pz) / 4;
    const [[sx0, sx1], [sy0, sy1]] = TERMINAL_SCREEN;
    const pieces = sideObjs.filter((o) => o.name.endsWith(suffix) && rightHalf.get(o.name.slice(0, -suffix.length)) === false);
    // (the face's deepest over the height: each height's front, the pieces' cut by its plane, the outermost)
    let deepest = null;
    for (let k = 1; k < 50; k++) {
      const z = z0 + ((z1 - z0) * k) / 50; let front = null;
      for (const o of pieces) { const V = o.mesh.verts; let mx = null;
        for (const f of o.mesh.faces) for (let i = 0; i < f.v.length; i++) { const a = V[f.v[i]], b = V[f.v[(i + 1) % f.v.length]];
          if (a[2] === z) mx = mx === null ? a[0] : Math.max(mx, a[0]);
          else if ((a[2] - z) * (b[2] - z) < 0) { const x = a[0] + ((b[0] - a[0]) * (z - a[2])) / (b[2] - a[2]); mx = mx === null ? x : Math.max(mx, x); } }
        if (mx !== null && (front === null || mx > front)) front = mx; }
      if (front !== null && (deepest === null || front < deepest)) deepest = front;
    }
    if (deepest === null) return made;
    const bk = deepest - TERMINAL_IN, put = (o) => { o.matrix = place; made.push(o); return o; };
    // (the ring: bmesh create_cone, 48 segments, radius1 at the back -- turned 90 degrees about y)
    { const yc = col((rx0 + rx1 + 1) / 2), zc = row((ry0 + ry1 + 1) / 2), baseR = ringR + TERMINAL_RING_OUT / Math.tan(rad(TERMINAL_RING_ANGLE)), segs = 48, dh = TERMINAL_RING_OUT / 2;
      const m = new Mesh(), at = (x, y, z) => [bk + dh + z, yc + y, zc - x];   // (Rotation(90, Y): x' = z, z' = -x; then the translation)
      for (let a = 0; a < segs; a++) { const phi = (2 * Math.PI * a) / segs; m.verts.push(at(-baseR * Math.sin(phi), baseR * Math.cos(phi), -dh), at(-ringR * Math.sin(phi), ringR * Math.cos(phi), dh)); }
      const slots = [TERMINAL_SLOT, ...TERMINAL_RING_SHADES].map((e) => `Corridor_terminal_${e}`);
      const faces = [];
      for (let a = 0; a < segs; a++) { const b = (a + 1) % segs; faces.push([2 * a, 2 * b, 2 * b + 1, 2 * a + 1]); }
      faces.push([...Array(segs).keys()].map((a) => 2 * a).reverse(), [...Array(segs).keys()].map((a) => 2 * a + 1));
      const mm = outward(Object.assign(new Mesh(), { verts: m.verts, faces: faces.map((v) => ({ v, mat: null, uv: null })) }));
      for (const f of mm.faces) { const nn = faceNormal(mm.verts, f.v); f.mat = slots[nn[0] > 0.9 ? 0 : nn[2] - nn[1] > 0 ? 1 : 2]; }
      put(new Obj(`Terminal${suffix}_ring`, mm)); }
    // (the box: all the block's height, past it into the gaps; its ends at TERMINAL_END_ANGLE)
    const e = TERMINAL_END_ANGLE < 90 ? 1.0 / Math.tan(rad(TERMINAL_END_ANGLE)) : 0.0, FACES = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const boxV = [[bk, -half, z0 - 0.03], [bk, half, z0 - 0.03], [bk, half, z1 + 0.03], [bk, -half, z1 + 0.03], [bk + 1.0, -half - e, z0 - 0.03], [bk + 1.0, half + e, z0 - 0.03], [bk + 1.0, half + e, z1 + 0.03], [bk + 1.0, -half - e, z1 + 0.03]];
    const boxPaint = paintByFace(boxV, FACES, FACES.map((_, i) => `Corridor_terminal_${i === 3 || i === 5 ? TERMINAL_END_SLOT : TERMINAL_SLOT}`));
    // (the screen, sunk TERMINAL_SCREEN_IN into the back, its sides at TERMINAL_RING_ANGLE)
    let ya = col(sx0), yb = col(sx1 + 1), za = row(sy1 + 1), zb = row(sy0); const d = TERMINAL_SCREEN_IN;
    const quad = (x, g) => [[x, ya - g, za - g], [x, yb + g, za - g], [x, yb + g, zb + g], [x, ya - g, zb + g]];
    const scrV = [...quad(bk - d, 0.0), ...quad(bk + 0.005, grow(d + 0.005))];
    const scrMats = [...TERMINAL_SCREEN_SIDES, TERMINAL_SLOT].map((e2) => `Corridor_terminal_${e2}`);
    const scrPaint = paintByFace(scrV, FACES, [2, 2, 1, 1, 0, 0].map((i) => scrMats[i]));
    // (the buttons under it, each a frustum out of the back; on each its arrow's pixels)
    const mats = [TERMINAL_SLOT, ...TERMINAL_BUTTON_SHADES, TERMINAL_ARROW_SLOT].map((e2) => `Corridor_terminal_${e2}`);
    const [[bx0, bx1], [by0, by1]] = TERMINAL_BUTTONS, out = TERMINAL_BUTTON_OUT;
    TERMINAL_ARROWS.forEach((way, k) => {
      const g = grow(out), bw = (bx1 - bx0) / TERMINAL_ARROWS.length;
      const ya2 = col(bx0 + k * bw) + g, yb2 = col(bx0 + (k + 1) * bw) - g, za2 = row(by1) + g, zb2 = row(by0) - g;
      const m = new Mesh(); m.verts = [[bk, ya2 - g, za2 - g], [bk, yb2 + g, za2 - g], [bk, yb2 + g, zb2 + g], [bk, ya2 - g, zb2 + g], [bk + out, ya2, za2], [bk + out, yb2, za2], [bk + out, yb2, zb2], [bk + out, ya2, zb2]];
      FACES.forEach((f, i) => m.add(f.slice(), mats[{ 0: 0, 1: 0, 2: 2, 3: 2, 4: 1, 5: 1 }[i]]));
      put(new Obj(`Terminal${suffix}_button${k}`, m));
      const pw = (col(bx0 + (k + 1) * bw) - col(bx0 + k * bw)) / 22, ph = (row(by0) - row(by1)) / 10, left = col(bx0 + k * bw), top = row(by0), x = bk + out + 0.001;
      const am = new Mesh();
      TERMINAL_ARROW_PIXELS[k].forEach((line, iy) => [...line].forEach((ch, ix) => {
        if (ch !== '#' && ch !== '+') return;
        const y_a = left + (ix + 2) * pw, y_b = left + (ix + 3) * pw, z_b = top - (iy + 2) * ph, z_a = top - (iy + 3) * ph, b0 = am.verts.length;
        am.verts.push([x, y_a, z_a], [x, y_b, z_a], [x, y_b, z_b], [x, y_a, z_b]);
        const f = [b0, b0 + 1, b0 + 2, b0 + 3]; am.add(faceNormal(am.verts, f)[0] < 0 ? f.reverse() : f, ch === '#' ? mats[3] : mats[1]); }));
      put(new Obj(`Terminal${suffix}_arrow${k}`, am));
      void way;
    });
    // (the cuts: the box, then the screen -- Blender's two modifiers in turn)
    for (const o of pieces) {
      const ws = o.mesh.verts;
      if (!(Math.max(...ws.map((v) => v[1])) > -half && Math.min(...ws.map((v) => v[1])) < half && Math.min(...ws.map((v) => v[2])) < z1 && Math.max(...ws.map((v) => v[2])) > z0)) continue;
      const parts0 = partsOf(o);
      let r = subtractConvex(o.mesh, [boxV], boxPaint, parts0); let m = new Mesh(); m.verts = r.verts; m.faces = r.faces; o.mesh = m;
      r = subtractConvex(o.mesh, [scrV], scrPaint, parts0, [hullPlanes(boxV)]); m = new Mesh(); m.verts = r.verts; m.faces = r.faces; o.mesh = m;
    }
    return made;
  };
  // -- the stairs (corridor.py make_stairwell, _up, _down, _side): their room behind the opening --
  const stairKit = (suffix, place, made) => {
    const r = STAIR_STEP_H, frontZ = (k) => bottom + Math.floor(k / 2) * (2 * STAIR_STEPS + 1) * r;
    const flightZ = (k) => (((k % 2) + 2) % 2 === 0 ? frontZ(k) : frontZ(k + 1) - STAIR_STEPS * r);
    const treadMat = (slot) => `Corridor_stair_tread_${slot}`;
    // (paint: by where each face faces -- up, down, aside; a tread's block all its entry)
    const paint = (o, wall = false, tread = null) => {
      for (const f of o.mesh.faces) { const n = faceNormal(o.mesh.verts, f.v);
        if (tread !== null && !wall) { f.mat = treadMat(tread); continue; }
        const k = wall && Math.abs(n[2]) > 0.5 ? (n[2] < -0.5 ? 'ceiling' : 'tread') : wall ? 'wall' : n[2] > 0.5 ? 'tread' : n[2] < -0.5 ? 'soffit' : 'riser';
        f.mat = k === 'tread' && tread !== null ? treadMat(tread) : `Corridor_stair_${k}`; }
      return o; };
    const box = (name, x0, x1, y0, y1, z0, z1, wall = false, tread = null) => {
      const o = makePrism(`Stair${suffix}_${name}`, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 - y0, { material: 'Corridor_stair_wall', ys: [y0, y1] });
      o.matrix = place; made.push(o); return paint(o, wall, tread); };
    const all = (o, m) => { for (const f of o.mesh.faces) f.mat = m; return o; };
    const strip = (name, x0, x1, y0, y1, z0, e) => { const o = box(name, x0, x1, y0, y1, z0, z0 + STAIR_NOSE_H, false, Array.isArray(e) ? STAIR_BACK : e);
      if (Array.isArray(e)) all(o, `Corridor_stair_backcheck_${e[0]}_${e[1]}`); return o; };
    return { r, frontZ, flightZ, treadMat, paint, box, all, strip };
  };
  /** corridor.py make_stairwell: stairs both ways -- a front landing, two flights round a middle wall a level, the
   *  back landings in two halves, STAIR_DOWN levels down and STAIR_UP up; the room's walls, edges, corners, bands.
   *  `kind` 'down' (make_stairwell_down: the left flights alone, the middle wall all the right side, no right half
   *  landings, its end plain) or 'up' (make_stairwell_up: the right flight alone, mirrored so). */
  const makeStairwell = (place, suffix, kind = 'both') => {
    const made = [], { r, frontZ, flightZ, treadMat, box, all, strip } = stairKit(suffix, place, made);
    void strip;
    const xFront = back - 0.011 - 0.05, xBack = xFront - STAIR_D, hw = STAIR_W / 2;
    const lo = flightZ(-STAIR_DOWN), hi = frontZ(STAIR_UP), top = hi, t = STAIR_SLAB;
    box('floor', xBack, xFront, -hw, hw, lo - t, lo, false, STAIR_PLATES[1]);
    box('ceiling', xBack, xFront, -hw, hw, top, top + t, true);
    box('edge_back', xBack, xBack + 0.002, -hw, hw, top - STAIR_EDGE, top, false, STAIR_EDGE_SLOT);
    box('edge_ceiling', xBack, xBack + STAIR_EDGE, -hw, hw, top - 0.002, top, false, STAIR_EDGE_SLOT);
    const xMid = (xBack + xFront) / 2;
    for (const [name, xa, xb, e] of [['back', xBack, xMid, STAIR_EDGE_SLOT], ['front', xMid, xFront, STAIR_EDGE_FRONT]]) {
      box(`edge_right_wall_${name}`, xa, xb, hw - 0.002, hw, top - STAIR_EDGE, top, false, e);
      box(`edge_right_ceiling_${name}`, xa, xb, hw - STAIR_EDGE, hw, top - 0.002, top, false, e);
    }
    { const zHi = top - STAIR_EDGE, zLo = flightZ(1) - r, piece = (zHi - zLo) / STAIR_CORNER.length;
      STAIR_CORNER.forEach((e, i) => { const za = zHi - (i + 1) * piece, zb = zHi - i * piece;
        box(`corner_back_${i}`, xBack, xBack + 0.002, hw - STAIR_EDGE, hw, za, zb, false, e);
        box(`corner_right_${i}`, xBack, xBack + STAIR_EDGE, hw - 0.002, hw, za, zb, false, e); }); }
    { const zHi = flightZ(1) - (r + STAIR_NOSE_H), zLo = lo; let at = zHi;
      STAIR_CORNER_LEFT.forEach(([e, share], i) => { const za = at - share * (zHi - zLo), zb = at; at = za;
        box(`corner_left_back_${i}`, xBack, xBack + 0.002, -hw, -hw + STAIR_EDGE, za, zb, false, e);
        box(`corner_left_left_${i}`, xBack, xBack + STAIR_EDGE, -hw, -hw + 0.002, za, zb, false, e); }); }
    all(box('back', xBack - t, xBack, -hw - t, hw + t, lo - t, top + t, true), 'Corridor_stair_backwall');
    [[-hw - t, -hw], [hw, hw + t]].forEach(([y0, y1], k) => all(box(`side${k}`, xBack - t, xFront, y0, y1, lo - t, top + t, true), k === 1 ? 'Corridor_stair_rightwall' : 'Corridor_stair_leftwall'));
    const half = DOOR_OPENING_HALF, fx0 = xFront, fx1 = xFront + 0.05;
    for (const [name, y0, y1, z0, z1] of [['front_l', -hw, -half, lo - t, top + t], ['front_r', half, hw, lo - t, top + t], ['front_low', -half, half, lo - t, bottom - 0.3], ['front_high', -half, half, doorTop, top + t]]) {
      const o = box(name, fx0, fx1, y0, y1, z0, z1, true);
      for (const f of o.mesh.faces) if (faceNormal(o.mesh.verts, f.v)[2] < -0.5) f.mat = 'Corridor_stair_wall';
    }
    const L = STAIR_LANDING, lt = r, bt = r + STAIR_NOSE_H;
    for (let k = -STAIR_DOWN; k <= STAIR_UP; k++) {
      const atFront = ((k % 2) + 2) % 2 === 0, z = atFront ? frontZ(k) : flightZ(k);
      if (k === -STAIR_DOWN) continue;
      if (atFront) {
        box(`landing${k}`, xFront - L, k === 0 ? back - 0.011 : xFront, -hw, hw, z - lt, z, false, STAIR_PLATES[0]);
        if (k === 0) all(box('sill', back - 0.011, back, -DOOR_OPENING_HALF, DOOR_OPENING_HALF, z - lt, z), role.floor);
      } else {
        if (kind !== 'down') box(`landing${k}_r`, xBack, xBack + L, 0.0, hw, z - r - bt, z - r, false, STAIR_PLATES[1]);
        // (a back flight's first strip, its foot -- STAIR_BACKS[0] -- in the landing's front, flush: the landing its bottom
        // STAIR_NOSE_H and the rest, the strip's colour on the lower part's front; a 2 mm box laid on it stood out --
        // changed from corridor.py, the user's: stairFlights, its steps' strips so too)
        if (kind !== 'up' && k < STAIR_UP) {
          const lower = box(`landing${k}_l`, xBack, xBack + L, -hw, 0.0, z - bt, z - bt + STAIR_NOSE_H, false, STAIR_PLATES[1]);
          box(`landing${k}_l_up`, xBack, xBack + L, -hw, 0.0, z - bt + STAIR_NOSE_H, z, false, STAIR_PLATES[1]);
          const e = STAIR_BACKS[0], m = Array.isArray(e) ? `Corridor_stair_backcheck_${e[0]}_${e[1]}` : treadMat(e);
          for (const f of lower.mesh.faces) if (faceNormal(lower.mesh.verts, f.v)[0] > 0.5) f.mat = m;
        } else if (kind !== 'up') box(`landing${k}_l`, xBack, xBack + L, -hw, 0.0, z - bt, z, false, STAIR_PLATES[1]);
      }
    }
    { const mid = box('middle', xBack + L, xFront - L, kind === 'up' ? -hw : -STAIR_MID / 2, kind === 'down' ? hw : STAIR_MID / 2, lo, hi, true);
      for (const f of mid.mesh.faces) { const n = faceNormal(mid.mesh.verts, f.v); if (Math.abs(n[1]) > 0.5) f.mat = n[1] > 0 ? 'Corridor_stair_rightwall' : 'Corridor_stair_leftwall'; } }
    const midZ = (where, n) => (where === 'left' ? flightZ(1) + (n - 1) * r : frontZ(0) + (STAIR_STEPS + 1 - n) * r - STAIR_NOSE_H);
    const edges = [hi, ...STAIR_MID_BANDS.map(([w, n]) => midZ(w, n)), lo], entries = [STAIR_MID_TOP, ...STAIR_MID_BANDS.map(([, , e]) => e)];
    if (kind === 'both') entries.forEach((e, i) => box(`middle_band${i}`, xFront - L, xFront - L + 0.002, -STAIR_MID / 2, STAIR_MID / 2, edges[i + 1], edges[i], false, e));
    stairFlights(box, all, strip, treadMat, { r, flightZ, xFront, xBack, hw, L, bt, from: -STAIR_DOWN, to: STAIR_UP, backsFrom: -STAIR_DOWN, kind });
    return made;
  };
  /** corridor.py make_stairwell_side: the stairs seen from the side (a treppe's `.R`): its room, empty, all of it
   *  STAIR_SIDE_FILL (its pictures vr/main.js's) -- StairS, its own group. */
  const makeStairwellSide = (place, suffix) => {
    const made = [], xFront = back - 0.011 - 0.05, xBack = xFront - STAIR_D, hw = STAIR_W / 2, t = STAIR_SLAB, r = STAIR_STEP_H;
    const lo = bottom, top = bottom + (2 * STAIR_STEPS + 1) * r;
    const box = (name, x0, x1, y0, y1, z0, z1, material = 'Corridor_stair_side') => { const o = makePrism(`StairS${suffix}_${name}`, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 - y0, { material, ys: [y0, y1] }); o.matrix = place; made.push(o); };
    box('floor', xBack, back - 0.011, -hw, hw, lo - t, lo);
    box('ceiling', xBack, xFront, -hw, hw, top, top + t);
    box('back', xBack - t, xBack, -hw - t, hw + t, lo - t, top + t);
    [[-hw - t, -hw], [hw, hw + t]].forEach(([y0, y1], k) => box(`side${k}`, xBack - t, xFront, y0, y1, lo - t, top + t));
    const half = DOOR_OPENING_HALF;
    for (const [name, y0, y1, z0, z1] of [['front_l', -hw, -half, lo - t, top + t], ['front_r', half, hw, lo - t, top + t], ['front_high', -half, half, doorTop, top + t]]) box(name, xFront, xFront + 0.05, y0, y1, z0, z1);
    box('sill', back - 0.011, back, -half, half, bottom - r, bottom, role.floor);
    return made;
  };
  /** make_stairwell's flights (from `from` to `to`): a block a step, each on the one below, its lip and its back strip. */
  const stairFlights = (box, all, strip, treadMat, { r, flightZ, xFront, xBack, hw, L, bt, from, to, backsFrom, kind }) => {
    const run = STAIR_D - 2 * L, tread = run / (STAIR_STEPS - 1), rise = r;
    const slotAt = (deep) => (deep >= 1 && deep <= STAIR_TREADS.length ? STAIR_TREADS[deep - 1] : deep <= 0 ? STAIR_PLATES[0] : STAIR_PLATES[1]);
    for (let k = from; k < to; k++) {
      const z0 = flightZ(k), fromFront = ((k % 2) + 2) % 2 === 0, xs = fromFront ? xFront - L : xBack + L, s = fromFront ? -1 : 1;
      if ((kind === 'down' && fromFront) || (kind === 'up' && !fromFront)) continue;   // (only down: the left flights; only up: the right)
      const [y0, y1] = fromFront ? [STAIR_MID / 2, hw] : [-hw, -STAIR_MID / 2], n = STAIR_NOSE, backs = !fromFront;
      // (its first strip in the landing's front, flush: makeStairwell's landings)
      void backsFrom; void bt;
      for (let j = 1; j <= STAIR_STEPS; j++) {
        const x = xs + s * (j - 1) * tread, zLo = z0 + (j - 1) * rise, zHi = z0 + j * rise, deep = fromFront ? j : STAIR_STEPS - j;
        const slot = deep >= 1 && deep <= STAIR_TREADS.length ? STAIR_TREADS[deep - 1] : deep === 0 ? STAIR_PLATES[0] : STAIR_PLATES[1];
        if (j < STAIR_STEPS) {
          const [xa, xb] = [x, x + s * STAIR_BLOCK].sort((a, b) => a - b);
          const under = slotAt(fromFront ? deep - 1 : deep + 1);
          // (a back flight's step: its strip, STAIR_BACKS[j], in its own back face, flush -- the block its bottom
          // STAIR_NOSE_H and the rest, the strip's colour on the lower part's back; the 2 mm box laid on it stood out:
          // changed from corridor.py, the user's)
          const parts = backs ? [box(`flight${k}_${j}`, xa, xb, y0, y1, zLo, zLo + STAIR_NOSE_H, false, slot), box(`flight${k}_${j}_up`, xa, xb, y0, y1, zLo + STAIR_NOSE_H, zHi, false, slot)]
            : [box(`flight${k}_${j}`, xa, xb, y0, y1, zLo, zHi, false, slot)];
          for (const blk of parts) for (const f of blk.mesh.faces) if (faceNormal(blk.mesh.verts, f.v)[2] < -0.5) f.mat = treadMat(under);
          if (backs) {
            const e = STAIR_BACKS[j], m = Array.isArray(e) ? `Corridor_stair_backcheck_${e[0]}_${e[1]}` : treadMat(e);
            for (const f of parts[0].mesh.faces) if (faceNormal(parts[0].mesh.verts, f.v)[0] * s > 0.5) f.mat = m;
          }
        }
        const [la, lb] = [x, x - s * n].sort((a, b) => a - b);
        const lip = box(`flight${k}_${j}_lip`, la, lb, y0, y1, zHi - STAIR_NOSE_H, zHi, false, slot);
        const e = STAIR_LIPS[j - 1], front = Array.isArray(e) ? `Corridor_stair_check_${e[0]}_${e[1]}` : treadMat(e);
        for (const f of lip.mesh.faces) if (faceNormal(lip.mesh.verts, f.v)[0] * -s > 0.5) f.mat = front;
      }
    }
  };
  /** corridor.py make_oskar_cut: gmod02's _OSKAR's place -- the middle block cut out (EXACT, TRANSFER: the cut's back
   *  OSKAR_CUT.back's entry, its sides .sides'), all its height, OSKAR_CUT.side wider than high each side. */
  const makeOskarCut = (suffix, sideObjs) => {
    const z0 = cuts[2], z1 = cuts[3], half = (z1 - z0) / 2 + OSKAR_CUT.side;
    const deepest = -ox + Math.min(...Array.from({ length: 41 }, (_, k) => sectionFace(z0 + ((z1 - z0) * k) / 40, stripMid)));
    const bk = deepest - OSKAR_CUT.in;
    const box = [[bk, -half, z0 - 0.03], [bk, half, z0 - 0.03], [bk, half, z1 + 0.03], [bk, -half, z1 + 0.03], [bk + 1.5, -half, z0 - 0.03], [bk + 1.5, half, z0 - 0.03], [bk + 1.5, half, z1 + 0.03], [bk + 1.5, -half, z1 + 0.03]];
    const paint = (pl) => (pl.n[0] < -0.9 ? `Corridor_slot_${OSKAR_CUT.back}` : `Corridor_slot_${OSKAR_CUT.sides}`);
    for (const o of sideObjs) {
      if (!o.name.endsWith(suffix) || rightHalf.get(o.name.slice(0, -suffix.length)) !== false) continue;
      const ws = o.mesh.verts;
      if (!(Math.max(...ws.map((v) => v[1])) > -half && Math.min(...ws.map((v) => v[1])) < half && Math.min(...ws.map((v) => v[2])) < z1 && Math.max(...ws.map((v) => v[2])) > z0)) continue;
      const r = subtractConvex(o.mesh, [box], paint, partsOf(o)); const m = new Mesh(); m.verts = r.verts; m.faces = r.faces; o.mesh = m;
    }
  };
  const makeDoor = (place, suffix, { panels = true, bell = true, lift = false, alcove = false, half = DOOR_OPENING_HALF, room = false } = {}) => {
    const made = [], doorY = 0;
    const add = (o) => { o.matrix = place; made.push(o); return o; };
    const doorGap = 0.01, centreW = 0.945, centreH = 1.0, roundR = 0.12, centreUp = 0.30, centreDz = 0.12;
    let midZ = (doorBase + doorTop) / 2; const panelMid = midZ; midZ += DOOR_SQUARES_UP;
    const fit = 0.002, edge2 = half - fit;
    const doorPaint = lift ? null : 'Corridor_door', doorRim = 'Corridor_door_rim', doorGroove = 'Corridor_door_groove';
    if (panels && !room) {
      const m = 0.30;
      add(makeDoorPanel(`Door${suffix}_backing`, doorBack - 0.12, [[doorY - half - m, bottom - m], [doorY + half + m, bottom - m], [doorY + half + m, doorTop + m], [doorY - half - m, doorTop + m]], 0.02, 'Corridor_trim'));
    }
    if (panels && room && lift) {
      // (the lift's: no plate behind -- its cabin there -- but a frame of it round the opening, the opening left free)
      const m = 0.30, xr = doorBack - 0.03 + LIFT_OUT, o = 0.05;
      [[doorY - half - m, doorY + half + m, doorTop + o, doorTop + m], [doorY - half - m, doorY + half + m, bottom - m, bottom - o],
        [doorY - half - m, doorY - half - o, bottom - o, doorTop + o], [doorY + half + o, doorY + half + m, bottom - o, doorTop + o]]
        .forEach(([y0, y1, z0, z1], k) => add(makeDoorPanel(`Door${suffix}_backing${k}`, xr, [[y0, z0], [y1, z0], [y1, z1], [y0, z1]], 0.02, 'Corridor_trim')));
    }
    if (alcove) {
      const m = 0.10;
      add(makeDoorPanel(`Door${suffix}_alcove`, doorBack + 0.02, [[doorY - half - m, bottom - 0.01], [doorY + half + m, bottom - 0.01], [doorY + half + m, doorTop + m], [doorY - half - m, doorTop + m]], 0.10, 'Corridor_alcove_wall'));
    }
    if (lift) for (const o of makeLiftDoor(suffix, doorY, doorBack, bottom, doorTop, half)) add(o);
    if (panels && !lift) {
      let w = centreW, h = centreH, r = roundR;
      const topZ = h + centreUp + centreDz, botZ = -h + centreDz;
      const panel = [...corner(w - r, topZ - r, r, 0, 90), ...corner(-w + r, topZ - r, r, 90, 180), ...corner(-w + r, botZ + r, r, 180, 270), ...corner(w - r, botZ + r, r, 270, 360)];
      add(makeDoorPanel(`Door${suffix}_panel`, doorBack + 0.02, panel.map(([y, z]) => [doorY + y, panelMid + z]), 0.10 + DOOR_PANEL_PROUD, doorPaint, DOOR_CHAMFER, doorRim));
      const gw = centreW + doorGap, gh = centreH + doorGap, gr = roundR + doorGap, gt = gh + centreUp + centreDz, gb = -gh + centreDz;
      const grown = [...corner(gw - gr, gt - gr, gr, 0, 90), ...corner(-gw + gr, gt - gr, gr, 90, 180), ...corner(-gw + gr, gb + gr, gr, 180, 270), ...corner(gw - gr, gb + gr, gr, 270, 360)];
      add(makeDoorPanel(`Door${suffix}_panel_filler`, doorBack + 0.02 + 0.05 - 0.01, grown.map(([y, z]) => [doorY + y, panelMid + z]), 0.02, 'Corridor_trim'));
      const g = doorGap; w = centreW + g; h = centreH + g; r = roundR + g;
      const overlap = 0.10, outerY = -half + fit - overlap;
      const pz0 = bottom + fit - overlap - panelMid, pz1 = doorTop - 0.002 - fit + overlap - panelMid;
      const lt = h + centreUp + centreDz, lb = -h + centreDz;
      const left = [[outerY, pz0], [-g / 2, pz0], [-g / 2, lb], ...corner(-w + r, lb + r, r, 270, 180), ...corner(-w + r, lt - r, r, 180, 90), [-g / 2, lt], [-g / 2, pz1], [outerY, pz1]];
      for (const [name, outline] of [['left', left], ['right', left.map(([y, z]) => [-y, z]).reverse()]]) {
        const partX = doorBack + 0.02, partT = 0.10;
        add(makeDoorPanel(`Door${suffix}_${name}`, partX, outline.map(([y, z]) => [doorY + y, panelMid + z]), partT, doorPaint, DOOR_CHAMFER, doorGroove));
        const sg = name === 'left' ? -1 : 1;
        [[pz0, lb], [lt, pz1]].forEach(([za, zb], k) => add(makeDoorPanel(`Door${suffix}_${name}_filler${k + 1}`, partX + partT / 2 - 0.01,
          [[sg * g / 2, za], [0, za], [0, zb], [sg * g / 2, zb]].map(([y, z]) => [doorY + y, panelMid + z]), 0.02, 'Corridor_trim')));
      }
      const plateHalf = 11 * wallPx, plateHh = 10.5 * wallPx, panelFront = doorBack + 0.02 + 0.10 + DOOR_PANEL_PROUD;
      if (bell) add(makeDoorPanel(`Door${suffix}_plate`, panelFront, [[doorY - plateHalf, midZ - plateHh], [doorY + plateHalf, midZ - plateHh], [doorY + plateHalf, midZ + plateHh], [doorY - plateHalf, midZ + plateHh]], 0.01, 'Corridor_door_plate'));
    }
    // (the opening itself: cut from the left wall's pieces, openingCut)
    // (a lift's: in pieces round its low leaf's footprint, a hole there -- the leaf, open, flush in it; liftHole -- the user's)
    const hole = lift ? liftHole(doorY, doorBack, half) : null;
    made.hole = hole;   // (for the cell's floor: buildCell)
    const floorPiece = (xa, xb, ya, yb, k) => add(makePrism(`Door${suffix}_floor${k}`, [[xa, bottom - 0.01], [xb, bottom - 0.01], [xb, bottom + 0.0005], [xa, bottom + 0.0005]],
      yb - ya, { material: 'Corridor_door_floor', ys: [ya, yb] }));
    if ((panels || alcove) && !hole) floorPiece(doorBack + 0.12, back + 0.12 + DOOR_FLOOR_OUT, doorY - half, doorY + half, '');
    else if (panels || alcove) {
      const [hx0, hx1, hy0, hy1] = hole, xa = doorBack + 0.12, xb = back + 0.12 + DOOR_FLOOR_OUT;
      floorPiece(xa, hx0, doorY - half, doorY + half, '');                 // (behind it, to the door's back)
      floorPiece(hx1, xb, doorY - half, doorY + half, '_out');             // (before it, into the corridor)
      if (hy0 > doorY - half) floorPiece(hx0, hx1, doorY - half, hy0, '_a');   // (beside it)
      if (hy1 < doorY + half) floorPiece(hx0, hx1, hy1, doorY + half, '_b');
    }
    if (panels) {
      // (a lift's ends LIFT_STRIPE_BACK before its leaves' front -- their rim's, 0.23 m off the door's back; a door's
      // stripe ends at 0.12, under them -- its colours as long as a door's, the darkest, first, the shorter: the whole
      // moved back, toward the corridor (+x here) -- the user's; corridor.py the same)
      const full = doorBack + 0.12 - -oOut, total = DOOR_LINE.reduce((a, [n]) => a + n, 0); let x = -oOut;
      const back = lift ? 0.02 + LIFT_OUT + 0.10 + 0.01 + LIFT_STRIPE_BACK - 0.12 : 0;   // (where it was: the leaves' extra LIFT_LEAF_OUT not followed -- 1 cm before them now, the user's)
      DOOR_LINE.forEach(([n, slot], k) => { const x1 = x + (full * n) / total + (k === 0 ? back : 0);
        add(makePrism(`Door${suffix}_stripe_${k}`, [[x1, bottom - 0.01], [x, bottom - 0.01], [x, bottom + 0.001], [x1, bottom + 0.001]], orangeWidth,
          { material: slot === 78 ? ORANGE : `Corridor_door_line_${slot}`, ys: [doorY - orangeWidth / 2, doorY + orangeWidth / 2] })); x = x1; });
    }
    return made;
  };

  // -- the opening's cut (make_door's Boolean and side_chamfer), made once a kind: cached --
  // (the cut is in the wall's middle, the ends' treatments at its ends -- they commute: the untreated pieces cut
  // once, each side's ends treated on the cut ones after, placeCopies' `base`)
  const cutCache = new Map();
  // (`treated`: the side's pieces with their ends already treated, `ends` their key -- where the two do not commute:
  // a wide opening (the plantation's) by a mitred inner corner, its end pulled in toward the opening)
  const openingCut = ({ panels = true, alcove = false, half = DOOR_OPENING_HALF, grey = false, cutZ = null, bevel = true } = {}, treated = null, ends = '') => {
    const start = panels || alcove ? back - 0.10 : back - 0.03;
    const key = JSON.stringify([start, half, grey, cutZ, bevel, ends]);
    if (cutCache.has(key)) return cutCache.get(key);
    const doorY = 0, suffix = '_cut', sideObjs = [];
    const chamferPaint = (own) => {
      if (grey) return 'Corridor_plant_chamfer';
      const r = own && own.startsWith('Corridor_') ? own.slice('Corridor_'.length) : null;
      return r in ROLES ? `Corridor_door_chamfer_${r}` : null;
    };
    const framePaint = grey ? 'Corridor_plant_frame' : 'Corridor_door_frame';
    const [cz0, cz1] = cutZ ?? [bottom - 0.01, doorTop - 0.002];
    const cutter = makeDoorPanel('cutter', start, [[doorY - half, cz0], [doorY + half, cz0], [doorY + half, cz1], [doorY - half, cz1]], ox - (start - back), framePaint).mesh;
    // (the left wall's pieces as made, untreated: placeCopies' choice with no ends to treat, nothing dropped)
    if (treated) for (const o of treated) sideObjs.push(new Obj(`${o.tags.src}${suffix}`, o.mesh.clone(), { ...o.tags }));
    else for (const src of segment) {
      const t = src.tags;
      if (rightHalf.get(src.name) || t.middle || t.fill !== undefined || t.cap !== undefined || (t.drop !== undefined && t.drop !== '')) continue;
      sideObjs.push(new Obj(`${src.name}${suffix}`, src.mesh.clone(), { ...t }));
    }
    const cutPieces = [];
    for (const o of sideObjs) {
      if (!o.name.endsWith(suffix) || rightHalf.get(o.name.slice(0, -suffix.length)) !== false) continue;
      const ws = o.mesh.verts;
      if (Math.max(...ws.map((v) => v[1])) > doorY - half && Math.min(...ws.map((v) => v[1])) < doorY + half && Math.min(...ws.map((v) => v[2])) < cz1 - 0.001 && Math.max(...ws.map((v) => v[2])) > cz0 + 0.001) {
        // (the piece as its prism's convex parts -- what is inside it found from them; the box what is gone)
        o.tags.parts = partsOf(o);
        o.tags.removed = [{ planes: hullPlanes(cutter.verts) }];
        const r = subtractConvex(o.mesh, [cutter.verts], framePaint, o.tags.parts); const m = new Mesh(); m.verts = r.verts; m.faces = r.faces; o.mesh = m; cutPieces.push(o);
      }
    }
    if (CHAMFER > 0 && cutPieces.length && bevel) for (const o of cutPieces) {
      // (the opening's sides chamfered: a cut 45 degrees in along the block's outline to the corridor -- side_chamfer)
      // (the cutter has no material: its faces the piece's first, its own -- Blender's TRANSFER, index 0)
      const zt = doorTop - 0.001, own = o.tags.mat ?? null;
      // (both sides' outlines from the piece as the box left it -- side_chamfer makes its cutters first, then cuts)
      const outlines = [[doorY - half, -1], [doorY + half, 1]].map(([yS, sgn]) => [yS, sgn, sectionLoops(o.mesh, yS + sgn * 0.1)]);
      for (const [yS, sgn, loops] of outlines) for (let pts of loops) {
        if (pts.length < 4) continue;
        let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
        if (area < 0) pts = pts.slice().reverse();
        let front = pts.map((p) => p[0] > back + 0.005);
        if (front.every(Boolean) || !front.some(Boolean)) continue;
        const k0 = front.indexOf(false); pts = [...pts.slice(k0), ...pts.slice(0, k0)]; front = [...front.slice(k0), ...front.slice(0, k0)];
        const runPts = pts.filter((_, i) => front[i]); let clean = [runPts[0]];
        for (const p of runPts.slice(1)) if (dist2(p, clean[clean.length - 1]) > 1e-4) clean.push(p);
        if (clean.length < 2) continue;
        const segsOut = clean.slice(0, -1).map((p, i) => { const q = clean[i + 1], l = dist2(p, q); return l > 0 && (q[1] - p[1]) / l > 0.3; });
        let best = 0, cur = 0, bestAt = 0, at0 = 0;
        [...segsOut, false].forEach((f, i) => { if (f) { if (cur === 0) at0 = i; cur++; if (cur > best) { best = cur; bestAt = at0; } } else cur = 0; });
        if (best === 0) continue;
        clean = clean.slice(bestAt, bestAt + best + 1);
        const atFoot = (p, q) => Math.min(p[1], q[1]) < bottom + 0.005 && dist2(p, q) < 0.05;
        while (clean.length > 2 && atFoot(clean[clean.length - 1], clean[clean.length - 2])) clean.pop();
        while (clean.length > 2 && atFoot(clean[0], clean[1])) clean.shift();
        const nrm2 = (v) => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
        const d0 = nrm2([clean[0][0] - clean[1][0], clean[0][1] - clean[1][1]]), d1 = nrm2([clean[clean.length - 1][0] - clean[clean.length - 2][0], clean[clean.length - 1][1] - clean[clean.length - 2][1]]);
        const chain = [[clean[0][0] + d0[0] * 0.10, clean[0][1] + d0[1] * 0.10], ...clean, [clean[clean.length - 1][0] + d1[0] * 0.10, clean[clean.length - 1][1] + d1[1] * 0.10]];
        const keep = [], zc = grey ? zt : zt + 0.03;
        for (let i = 0; i < chain.length; i++) { const p = chain[i];
          if (p[1] <= zc) keep.push(p);
          else if (keep.length && chain[i - 1][1] <= zc) { const q = chain[i - 1], t = (zc - q[1]) / (p[1] - q[1]); keep.push([q[0] + (p[0] - q[0]) * t, zc]); break; } }
        if (keep.length < 2) continue;
        const outs = keep.map((_, i) => { const a = keep[Math.max(i - 1, 0)], b = keep[Math.min(i + 1, keep.length - 1)], t = nrm2([b[0] - a[0], b[1] - a[1]]); return [t[1], -t[0]]; });
        if (grey) outs[outs.length - 1] = [1, 0];
        // (the cutter: a triangle swept along the outline -- crossing itself where the outline turns sharply, over a
        // block's top, a step turned inside out; Blender's EXACT Boolean (use_self) takes as inside what it winds
        // round: here as signed tetrahedra, subtractWinding)
        const c = CHAMFER, dl = 0.02;
        const ring = (i) => { const [px0, pz0] = keep[i], [ux, uz] = outs[i]; return [[-c - dl, -dl], [dl, c + dl], [dl, -dl]].map(([u, t]) => [px0 + ux * u, yS + sgn * t, Math.min(pz0 + uz * u, zt)]); };
        const wedges = [];
        // (each step closed: its side quads as corridor.py makes them (a0, a1, a1 + 3, a0 + 3), split as quadSplit, its
        // first ring turned back, its last as it is -- each triangle with the step's middle a tetrahedron, +1 or -1 by
        // which way it turns round the middle; the whole turned to wind +1 inside: recalc_face_normals)
        let vol = 0;
        for (let i = 0; i < keep.length - 1; i++) {
          if (dist2(keep[i], keep[i + 1]) <= 1e-6) continue;
          const P = ring(i), Q = ring(i + 1), mid = [0, 1, 2].map((k) => (P.reduce((s, p) => s + p[k], 0) + Q.reduce((s, q) => s + q[k], 0)) / 6);
          const tris = [[P[2], P[1], P[0]], [Q[0], Q[1], Q[2]]];
          for (let j = 0; j < 3; j++) { const a0 = P[j], a1 = P[(j + 1) % 3], b1 = Q[(j + 1) % 3], b0 = Q[j];
            // (the quad split as Blender's Boolean splits it -- found from its output: on a0-b1, unless the quad, seen
            // along its normal, is not convex: then on the diagonal clear of the corner turned in)
            if (quadSplit([a0, b0, b1, a1]) === 0) tris.push([a0, a1, b1], [a0, b1, b0]); else tris.push([a0, a1, b0], [a1, b1, b0]); }
          tris.forEach((t, k) => {
            const d = dot3(sub3(mid, t[0]), cross(sub3(t[1], t[0]), sub3(t[2], t[0])));
            if (Math.abs(d) < 1e-15) return;
            const w = { pts: [...t, mid], face: t, sign: d < 0 ? 1 : -1 };
            if (k >= 2) { const j = (k - 2) >> 1; w.key = `${yS}|${i}|${j}`; w.corners = [P[j], P[(j + 1) % 3], Q[(j + 1) % 3], Q[j]]; }
            vol += -d; wedges.push(w);
          });
        }
        if (vol < 0) for (const w of wedges) w.sign = -w.sign;
        if (wedges.length) { const r = subtractWinding(o.mesh, wedges, own, o.tags.parts, o.tags.removed); const m = new Mesh(); m.verts = r.verts; m.faces = r.faces; o.mesh = m; o.tags.removed.push({ tets: wedges }); }
      }
      // (split at the opening's top and past its chamfers; the 2 mm over it and the chamfers' tops the frame's paint)
      const mm = o.mesh;
      splitByPlane(mm, [0, 0, doorTop - 0.0021], [0, 0, 1]);
      splitByPlane(mm, [0, doorY - half - CHAMFER - 0.002, 0], [0, 1, 0]);
      splitByPlane(mm, [0, doorY + half + CHAMFER + 0.002, 0], [0, 1, 0]);
      const sides = [doorY - half, doorY + half], hasFrame = mm.faces.some((f) => f.mat === framePaint);
      for (const f of mm.faces) {
        const n = faceNormal(mm.verts, f.v), vs = f.v.map((i) => mm.verts[i]), c0 = centre(mm.verts, f.v);
        const nearSide = Math.min(...sides.map((y) => Math.abs(c0[1] - y)));
        if (hasFrame) {
          const inSliver = Math.min(...vs.map((v) => v[2])) > doorTop - 0.0025 && vs.every((v) => Math.abs(v[1] - doorY) < half + CHAMFER + 0.003);
          const zs = vs.map((v) => v[2]);
          if (inSliver || (nearSide < CHAMFER + 0.005 && n[2] < -0.9 && doorTop - 0.05 < c0[2] && c0[2] < doorTop + 0.0005 && Math.max(...zs) - Math.min(...zs) < 0.01)) f.mat = framePaint;
        }
        if (0.35 < Math.abs(n[1]) && Math.abs(n[1]) < 0.9 && nearSide < CHAMFER + 0.005 && c0[0] > start + 0.005) { const paint = chamferPaint(f.mat); if (paint) f.mat = paint; }
      }
    }
    // (welded: the Booleans give each face its own corners; the ends' chamfers go by shared edges)
    const out = new Map(cutPieces.map((o) => [o.name.slice(0, -suffix.length), weld(o.mesh)]));
    out.id = key;
    cutCache.set(key, out);
    return out;
  };

  /** A side's opening as make_door is called for it (build_cell), or null: no opening. */
  const openingOf = (what) => (OPENINGS.includes(what) ? { panels: ['door', 'shut', 'lift'].includes(what), bell: what === 'door', lift: what === 'lift', alcove: what === 'alcove',
    half: ['plant', 'plantwall'].includes(what) ? PLANT_ROOM.half : what === 'aquarium' ? AQUA_ROOM.half : DOOR_OPENING_HALF, grey: ['plant', 'plantwall', 'aquarium'].includes(what),
    cutZ: what === 'aquarium' ? [bottom + AQUA_ROOM.z[0], bottom + AQUA_ROOM.z[1]] : null, bevel: what !== 'aquarium', room: ['door', 'lift'].includes(what) } : null);
  /** A side's opening's cut, made (openingCut) -- as data to send ({ key, pieces: [[name, verts, faces]] }) -- and
   *  one so made taken in (a worker's, from another: none made twice). */
  const cutOf = (what) => { const m = openingCut(openingOf(what)); return { key: m.id, pieces: [...m].map(([n, mesh]) => [n, mesh.verts, mesh.faces]) }; };
  const takeCut = ({ key, pieces }) => {
    if (cutCache.has(key)) return;
    const out = new Map(pieces.map(([n, verts, faces]) => { const mm = new Mesh(); mm.verts = verts; mm.faces = faces; return [n, mm]; }));
    out.id = key; cutCache.set(key, out);
  };

  // -- a cell (corridor.py build_cell), the parts ported so far --
  const TURN = { W: 0, S: 1, E: 2, N: 3 }, ENDS = { W: ['S', 'N'], S: ['E', 'W'], E: ['N', 'S'], N: ['W', 'E'] };
  // (a piece with its ends treated so: made once, the same mesh every copy -- `treatedCache`, by piece and ends)
  const treatedCache = new Map(), cutCacheId = (base) => base.id;
  const placeCopies = (place, suffix, keep, { caps = new Set(), mitres = {}, drop = new Set(), base = null } = {}) => {
    const out = [], dropped = [...drop].sort().join(',');
    const endsKey = `${[...caps].sort()}|${JSON.stringify(mitres)}|${dropped}|${base ? cutCacheId(base) : ''}`;
    for (const src of segment) {
      const ck = `${src.name}|${endsKey}`, hit = treatedCache.get(ck);
      if (hit !== undefined) { if (hit && keep(src)) { const o = new Obj(`${src.name}_${suffix}`, hit.mesh, { ...hit.tags }); o.matrix = mul(place, src.matrix); out.push(o); } continue; }
      const t = src.tags;
      if ((t.fill !== undefined && !drop.has(t.fill)) || (t.lamp !== undefined && drop.has(t.lamp)) || (t.whole && drop.size) || (t.drop !== undefined && t.drop !== dropped)
        || (t.cap !== undefined && (!caps.has(t.cap) || t.cap in mitres || CHAMFER > 0))) { treatedCache.set(ck, null); continue; }
      if (!keep(src)) continue;
      const side = rightHalf.get(src.name) ? 'R' : 'L';
      const atWallEnd = (end) => src.mesh.verts.some((v) => Math.abs(v[1] - wall['ab'.indexOf(end)]) < 1e-6);
      // (its ends toward a junction: chamfered; across a joint, the next segment's beyond: chamfered too, dark there)
      const cut = CHAMFER <= 0 || src.name.startsWith('Trim_') || t.cap !== undefined ? new Set()
        : new Set([...'ab'].filter((e) => caps.has(side + e) && atWallEnd(e)));
      const joined = CHAMFER <= 0 || !src.name.startsWith('Block_') || ['cap', 'joint_end', 'post', 'mitre_backing', 'fill'].some((k) => t[k] !== undefined) ? new Set()
        : new Set([...'ab'].filter((e) => !caps.has(side + e) && !((side + e) in mitres) && atWallEnd(e)));
      // TODO(port): stretched lamps (a bent arm), mitres other than an inner corner's
      // (its mitred ends: the inner corners' -- a top block's pieces clipped along the diagonal instead)
      const clip = src.name.startsWith('Block_top') ? new Set([...'ab'].filter((e) => mitres[side + e] === 'in')) : new Set();
      const ends = Object.fromEntries([...'ab'].filter((e) => (side + e) in mitres && !clip.has(e) && (t.back_wall ? typeof mitres[side + e] === 'object' : atWallEnd(e))).map((e) => [e, mitres[side + e]]));
      let mesh = base?.get(src.name) ?? src.mesh;   // (cut already, for an opening: openingCut)
      // (the back plate at an end facing a junction: CORNER_CUT short -- corner_prisms behind the corner there)
      const short = t.back_wall && CORNER_PRISMS ? [...'ab'].filter((e) => caps.has(side + e)) : [];
      if (short.length) mesh = moveEnds(mesh, short.map((e) => [e === 'a' ? -depth / 2 : depth / 2, e === 'a' ? CORNER_CUT : -CORNER_CUT]));
      // (an end facing a junction -- no wall beyond it: on to the cell's edge, joint / 2 more)
      if (clip.size) mesh = clipped(src, mesh, clip);
      if (Object.keys(ends).length) mesh = mitred(mesh, ends);
      for (const e of Object.keys(ends)) cut.delete(e);   // (an end both: mitred, not chamfered)
      const grow = [...cut];
      if (grow.length) mesh = moveEnds(mesh, grow.map((e) => [wall['ab'.indexOf(e)], (e === 'a' ? -1 : 1) * joint / 2]));
      if (cut.size || joined.size) mesh = chamfered(src, mesh, new Set([...cut, ...joined]), joined);
      const o = new Obj(`${src.name}_${suffix}`, mesh, { ...t, src: src.name }); o.matrix = mul(place, src.matrix); out.push(o);
      // (its ends as they now are, for a Boolean's idea of its inside (partsOf): moved, mitred, clipped)
      if (t.ys) {
        const ys = t.ys.slice(), endPlanes = [], sx = mesh.verts.reduce((a, v) => a + v[0], 0) < 0 ? 1 : -1;
        for (const e of grow) ys['ab'.indexOf(e)] += (e === 'a' ? -1 : 1) * joint / 2;
        for (const e of Object.keys(ends)) { const yEnd = wall['ab'.indexOf(e)], out = e === 'a' ? -1 : 1, C = toEdge - ox - (joint / 2) * Math.SQRT2;
          ys['ab'.indexOf(e)] = out * 20; endPlanes.push({ n: [sx / Math.SQRT2, out / Math.SQRT2, 0], w: (out * yEnd + C) / Math.SQRT2 }); }
        for (const e of [...clip].sort()) { const yEnd = wall['ab'.indexOf(e)], out = e === 'a' ? -1 : 1, k = toEdge - (joint / 2) * Math.SQRT2 - ox + out * yEnd, n = norm([rightHalf.get(src.name) ? -1 : 1, out, 0]);
          ys['ab'.indexOf(e)] = out * 20; endPlanes.push({ n, w: dot3(n, [0, out * k, 0]) }); }
        o.tags.ys = ys; o.tags.endPlanes = endPlanes;
      }
      treatedCache.set(ck, { mesh: o.mesh, tags: { ...o.tags } });
    }
    return out;
  };
  /** A piece's convex parts as it is (its prism's, its ends' planes): what a Boolean takes as its inside. */
  const partsOf = (o) => (o.tags.profile ? prismParts(o.tags.profile, ...o.tags.ys).map((pl) => [...pl, ...(o.tags.endPlanes ?? [])]) : null);
  const buildCell = (spec, place = ident(), name = 'C') => {
    const objs = [], open = spec.open, holes = [];
    for (const [side, what] of Object.entries(spec.sides)) {
      const turn = mul(place, rotZ(90 * TURN[side]));
      const caps = new Set(), mitres = {}, drop = new Set();
      ENDS[side].forEach((beside, i) => { const end = 'ab'[i];
        if (!open.includes(beside)) { mitres['L' + end] = 'in'; drop.add(end === 'a' ? 1 : tubeYs.length); }
        else if (!((spec.walled ?? {})[beside] ?? '').includes(side)) caps.add('L' + end); });
      const opening = openingOf(what);
      const late = opening && opening.half > DOOR_OPENING_HALF && Object.keys(mitres).length > 0;
      const sideObjs = placeCopies(turn, `${name}${side}`, (src) => !rightHalf.get(src.name) && !src.tags.middle, { caps, mitres, drop, base: opening && !late ? openingCut(opening) : null });
      if (late) { const cut = openingCut(opening, sideObjs, JSON.stringify([[...caps].sort(), mitres, [...drop].sort()])); for (const o of sideObjs) if (cut.has(o.tags.src)) o.mesh = cut.get(o.tags.src); }
      objs.push(...sideObjs);
      if (opening) {
        if (!['shut', 'opening', 'alcove', 'door', 'plant', 'plantwall', 'aquarium', 'lift', 'treppe', 'treppeo', 'treppeu'].includes(what)) throw new Error(`corridorkit: a side "${what}" not ported yet`);
        const doorObjs = makeDoor(turn, `_${name}${side}`, opening);
        objs.push(...doorObjs);
        if (doorObjs.hole) {   // (a lift's low leaf's footprint, from its door's frame to the cell's: the floor cut there)
          const R = rotZ(90 * TURN[side]), [hx0, hx1, hy0, hy1] = doorObjs.hole, cs = [[hx0, hy0], [hx1, hy0], [hx1, hy1], [hx0, hy1]].map(([x, y]) => apply(R, [x, y, 0]));
          holes.push([Math.min(...cs.map((c) => c[0])), Math.max(...cs.map((c) => c[0])), Math.min(...cs.map((c) => c[1])), Math.max(...cs.map((c) => c[1]))]);
        }
        if (what === 'door') objs.push(...makeDoorRoom(turn, `_${name}${side}`));
        if (what === 'lift') objs.push(...makeLiftCabin(turn, `_${name}${side}`));
        if (what === 'treppe') objs.push(...makeStairwell(turn, `_${name}${side}`));
        else if (what === 'treppeo') objs.push(...makeStairwell(turn, `_${name}${side}`, 'up'));
        else if (what === 'treppeu') objs.push(...makeStairwell(turn, `_${name}${side}`, 'down'));
        if (what.startsWith('treppe')) objs.push(...makeStairwellSide(turn, `_${name}${side}`));
        if (what === 'aquarium') objs.push(...makeAquariumRoom(turn, `_${name}${side}`));
        if (what === 'plant' || what === 'plantwall') objs.push(...makePlantation(turn, `_${name}${side}`, what === 'plant'));
      } else if (what === 'oskar') makeOskarCut(`_${name}${side}`, sideObjs);
      else if (what === 'laser') objs.push(...makeLaserPosts(turn, `_${name}${side}`));
      else if (what === 'terminal') objs.push(...makeTerminal(turn, `_${name}${side}`, sideObjs));
      else if (what !== 'wall') throw new Error(`corridorkit: a side "${what}" not ported yet`);
    }
    if (CORNER_PRISMS) objs.push(...cornerPrisms(spec, place, name));
    for (const kind of ['floor', 'ceiling']) objs.push(square(kind, `Block_${kind}_${name}`, place, open, spec.walled ?? {}, kind === 'floor' ? holes : []));
    return objs;
  };
  return { depth, bottom, top, slab, stand, ceilingEdge, segment, buildCell, chamfered, wall, openingOf, cutOf, takeCut, blockPaint };
}

// -- bake.py's export: the cell's objects as one mesh per part and material ------------------------------------
/** The faces drop_unseen leaves out (without the light: the walls' backs, the slabs' outer sides, the floor's
 *  underside, the ceiling's top), then the weld (1e-4) and the faces doubled where two boxes touch. */
function dropUnseen(mesh, kit) {
  const half = kit.depth / 2, low = kit.bottom - kit.slab, high = kit.top + kit.slab;
  const always = new Map();               // (by material: kept whatever it faces -- the test once a name)
  const keep = mesh.faces.filter((f) => {
    const name = f.mat ?? '';
    let a = always.get(name);
    if (a === undefined) always.set(name, (a = /(_end|_chamfer|glow|stripe)$/.test(name) || name.includes('Corridor_glow') || name.startsWith('Corridor_stair_')));
    if (a) return true;
    const c = centre(mesh.verts, f.v), n = faceNormal(mesh.verts, f.v);
    return !((Math.abs(c[0]) >= half - 1e-3 && n[0] * c[0] > 0 && Math.abs(n[0]) > 0.9) || (Math.abs(c[1]) >= half - 1e-3 && n[1] * c[1] > 0 && Math.abs(n[1]) > 0.9)
      || (c[2] <= low + 1e-3 && n[2] < -0.9) || (c[2] >= high - 1e-3 && n[2] > 0.9));
  });
  // (remove_doubles: vertices within 1e-4 one -- a grid's cells)
  // (the grid's cell a number: x, y on a 2^19 grid each -- +-26 m at 0.1 mm -- z a Map below)
  const at = new Map(), verts = [], remap = new Int32Array(mesh.verts.length);
  mesh.verts.forEach((p, i) => { const kx = Math.round(p[0] / 1e-4) + 262144, ky = Math.round(p[1] / 1e-4) + 262144, kz = Math.round(p[2] / 1e-4), k = kx * 524288 + ky;
    let col = at.get(k); if (!col) at.set(k, (col = new Map()));
    let j = col.get(kz); if (j === undefined) { j = verts.length; col.set(kz, j); verts.push(p); } remap[i] = j; });
  const faces = [];
  for (const f of keep) { const w = f.v.map((i) => remap[i]), v = w.filter((x, i) => x !== w[(i + 1) % w.length]); if (v.length >= 3) faces.push({ v, mat: f.mat, uv: f.uv, smooth: f.smooth }); }
  // (a face doubled by the weld -- two boxes touching: bmesh's remove_doubles keeps the first of them, so drop_unseen's
  // own pass after it finds none to take off)
  const seen = new Set(), out = new Mesh(); out.verts = verts;
  for (const f of faces) {
    const k = f.v.length === 3 ? (() => { let [a, b, c] = f.v; if (a > b) [a, b] = [b, a]; if (b > c) [b, c] = [c, b]; if (a > b) [a, b] = [b, a]; return `${a},${b},${c}`; })()
      : f.v.length === 4 && new Set(f.v).size === 4 ? f.v.slice().sort((a, b) => a - b).join(',') : [...new Set(f.v)].sort((a, b) => a - b).join(',');
    if (seen.has(k)) continue; seen.add(k); out.faces.push(f);
  }
  return out;
}

/** A polygon (3D) in triangles: ear clipping in its own plane. */
export function triangulate(verts, f) {
  if (f.length === 3) return [f.slice()];
  const n = faceNormal(verts, f), ax = Math.abs(n[0]) > Math.abs(n[1]) ? (Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2) : (Math.abs(n[1]) > Math.abs(n[2]) ? 1 : 2);
  const [u, v] = [[1, 2], [2, 0], [0, 1]][ax], s = n[ax] >= 0 ? 1 : -1;
  const P = f.map((i) => [verts[i][u], verts[i][v] * s]);
  const area = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
  const inside = (p, a, b, c) => area(a, b, p) >= -1e-12 && area(b, c, p) >= -1e-12 && area(c, a, p) >= -1e-12;
  // (convex: what the clipping below makes of it -- its first ear always the first point -- a fan from the last)
  if (f.every((_, k) => area((k + f.length - 1) % f.length, k, (k + 1) % f.length) > 1e-14)) { const n0 = f.length - 1; return f.slice(0, -2).map((_, k) => [f[n0], f[k], f[k + 1]]); }
  const idx = [...f.keys()], tris = [];
  let guard = 0;
  while (idx.length > 3 && guard++ < 10000) {
    let cut = false;
    for (let k = 0; k < idx.length; k++) {
      const a = idx[(k + idx.length - 1) % idx.length], b = idx[k], c = idx[(k + 1) % idx.length];
      if (area(a, b, c) <= 1e-14) continue;
      if (idx.some((p) => p !== a && p !== b && p !== c && inside(p, a, b, c))) continue;
      tris.push([f[a], f[b], f[c]]); idx.splice(k, 1); cut = true; break;
    }
    if (!cut) { for (let k = 1; k < idx.length - 1; k++) tris.push([f[idx[0]], f[idx[k]], f[idx[k + 1]]]); return tris; }
  }
  tris.push(idx.map((i) => f[i]));
  return tris;
}

/** A variant's geometry as bake.py exports it: { part: { material: { positions: Float32Array (glTF's frame), indices,
 *  uvs | null } } }. */
let sharedKit = null;   // (one kit for every variant: its caches -- the openings' cuts -- shared)
export const kitOf = () => (sharedKit ??= buildKit());
/** The opening's cut a side of kind `what` needs, made, as data (kitportworker.js: one worker makes it, all take it). */
export const cutOf = (what) => kitOf().cutOf(what);
/** A cut made elsewhere (cutOf's), taken into this kit's cache. */
export const takeCut = (cut) => kitOf().takeCut(cut);
/** The kinds of side whose openings share one cut: one of each (cutOf's to make). */
export function cutKinds(kinds) {
  const kit = kitOf(), seen = new Map();
  for (const k of kinds) { const o = kit.openingOf(k); if (!o) continue; const key = JSON.stringify([o.panels || o.alcove, o.half, o.grey, o.cutZ, o.bevel]); if (!seen.has(key)) seen.set(key, k); }
  return [...seen.values()];
}
/** A mesh's fingerprint (the user's, 2026-12-31: of the corridor's 15,268 meshes only 1,642 differ -- the same door,
 *  stairs, walls in many variants): two 32-bit hashes over its positions, normals, uvs and indices, and their lengths.
 *  Taken where it is built (a worker); the page keeps one geometry a fingerprint (vr/baked.js portScene). */
export function meshPrint(m) {
  let a = 0x811c9dc5, b = 0x9747b28c;
  for (const arr of [m.positions, m.normals, m.uvs, m.indices]) {
    const w = new Uint32Array(arr.buffer, arr.byteOffset, arr.byteLength >> 2);
    for (let i = 0; i < w.length; i++) { const x = w[i]; a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x, 0x5bd1e995); b ^= b >>> 15; }
    a = Math.imul(a ^ w.length, 0x01000193);
  }
  return `${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}.${m.positions.length}.${m.indices.length}`;
}

export function buildVariant(spec, kit = kitOf()) {
  const objs = kit.buildCell(spec, ident(), 'C');
  // (as_mesh: each in world space; join: by group -- a door's moving parts their own, bake.py's groups)
  const groupOf = (name) => {
    const st = /^Stair(S?)_C(.)/.exec(name); if (st) return `stair_${st[2]}${st[1] ? '_s' : ''}`;
    if (name.startsWith('Room_C')) return `door_${name[6]}_room`;
    if (name.startsWith('Door_C')) { const side = name[6], part = name.slice(8).split('_')[0];
      if (['panel', 'plate', 'screen', 'button'].includes(part)) return `door_${side}_panel`;
      if (['left', 'right', 'cabin'].includes(part)) return `door_${side}_${part}`; }
    return 'cell';
  };
  const groups = new Map();
  for (const o of objs) {
    const g = groupOf(o.name), joined = groups.get(g) ?? groups.set(g, new Mesh()).get(g), base = joined.verts.length;
    for (const p of o.mesh.verts) joined.verts.push(apply(o.matrix, p));
    for (const f of o.mesh.faces) joined.add(f.v.map((i) => base + i), f.mat, f.uv, f.smooth);
  }
  const out = {};
  // (drop_unseen, and its weld, on the cell's group only: bake.py's objs[0])
  for (const [g, joined] of groups) out[g] = faceLists(g === 'cell' ? dropUnseen(joined, kit) : joined);
  for (const mats of Object.values(out)) for (const [k, m] of Object.entries(mats)) mats[k] = { positions: Float32Array.from(m.pos), normals: Float32Array.from(m.nrm), uvs: Float32Array.from(m.uv), indices: Uint32Array.from(m.idx) };
  return out;
}
/** A mesh's faces as triangles in glTF's frame, by material. */
function faceLists(mesh) {
  // (normals as Blender's: its prisms smooth, edges sharp past 30 degrees (corridor.py make_prism, set_sharp_from_angle)
  // -- a corner's the faces' round its point within 30 degrees of its own, by their angle there)
  const V = mesh.verts, at = new Map(), pid = (i) => { const p = V[i], k = `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)},${Math.round(p[2] * 1e6)}`; let j = at.get(k); if (j === undefined) at.set(k, (j = at.size)); return j; };
  const pids = V.map((_, i) => pid(i)), fn = mesh.faces.map((f) => faceNormal(V, f.v)), around = new Map();
  const angle = (f, k) => { const a = V[f.v[(k + f.v.length - 1) % f.v.length]], b = V[f.v[k]], c = V[f.v[(k + 1) % f.v.length]], u = norm(sub3(a, b)), w = norm(sub3(c, b)); return Math.acos(Math.max(-1, Math.min(1, dot3(u, w)))); };
  mesh.faces.forEach((f, fi) => f.v.forEach((vi, k) => { const p = pids[vi]; let l = around.get(p); if (!l) around.set(p, (l = [])); l.push([fi, angle(f, k)]); }));
  const COS = Math.cos((30 * Math.PI) / 180);
  const out = {};
  mesh.faces.forEach((f, fi) => {
    const m = (out[f.mat] ??= { pos: [], nrm: [], uv: [], idx: [], map: new Map() }), n0 = fn[fi], smooth = f.smooth;
    const corner = new Map();
    f.v.forEach((vi, k) => {
      const s = [0, 0, 0];
      if (smooth) for (const [g, a] of around.get(pids[vi])) { const ng = fn[g]; if (mesh.faces[g].smooth && dot3(ng, n0) >= COS) { s[0] += ng[0] * a; s[1] += ng[1] * a; s[2] += ng[2] * a; } }
      const L = Math.hypot(...s), n = L > 1e-12 ? s.map((x) => x / L) : n0, uv = f.uv ? f.uv[k] : [0, 0];
      const key = `${vi}|${n.map((x) => Math.round(x * 1e4)).join(',')}|${uv[0]},${uv[1]}`;
      let j = m.map.get(key);
      if (j === undefined) { j = m.pos.length / 3; m.map.set(key, j); const p = V[vi]; m.pos.push(p[0], p[2], -p[1]); m.nrm.push(n[0], n[2], -n[1]); m.uv.push(uv[0], 1 - uv[1]); }
      corner.set(vi, j);
    });
    for (const tri of triangulate(V, f.v)) {
      const [A, B, C] = tri.map((i) => V[i]);
      if (Math.hypot(...cross(sub3(B, A), sub3(C, A))) < 1e-12) continue;   // (no area: a cut's sliver, nothing to draw)
      for (const vi of tri) m.idx.push(corner.get(vi));
    }
  });
  return out;
}
void sub3; void cross;
