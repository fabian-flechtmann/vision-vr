// Constructive solid geometry on closed meshes: a difference, for the corridor kit's port (vr/corridorkit.js) where
// blender/corridor.py subtracts with a Boolean modifier (EXACT, material TRANSFER: a face from the cutter keeps the
// cutter's material). The algorithm is Evan Wallace's csg.js (BSP trees; MIT licence: licenses/csg.js-LICENSE.txt, shipped with the page), written anew here: the
// surfaces come out as Blender's, their faces split differently -- what tools/kitcompare.mjs compares is surfaces
// and materials, not the triangles.

const EPS = 1e-6;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

class Plane {
  constructor(n, w) { this.n = n; this.w = w; }
  static from(a, b, c) {
    const n = cross(sub(b, a), sub(c, a)), l = Math.hypot(...n);
    if (l < 1e-14) return null;
    const u = n.map((x) => x / l); return new Plane(u, dot(u, a));
  }
  flip() { this.n = this.n.map((x) => -x); this.w = -this.w; }
  clone() { return new Plane(this.n.slice(), this.w); }
  /** Sort `poly` into the four lists, splitting it where it crosses. */
  split(poly, coplanarFront, coplanarBack, front, back) {
    const COPLANAR = 0, FRONT = 1, BACK = 2, SPANNING = 3;
    let type = 0; const types = [];
    for (const v of poly.verts) { const t = dot(this.n, v) - this.w, k = t < -EPS ? BACK : t > EPS ? FRONT : COPLANAR; type |= k; types.push(k); }
    if (type === COPLANAR) (dot(this.n, poly.plane.n) > 0 ? coplanarFront : coplanarBack).push(poly);
    else if (type === FRONT) front.push(poly);
    else if (type === BACK) back.push(poly);
    else {
      const f = [], b = [];
      for (let i = 0; i < poly.verts.length; i++) {
        const j = (i + 1) % poly.verts.length, ti = types[i], tj = types[j], vi = poly.verts[i], vj = poly.verts[j];
        if (ti !== BACK) f.push(vi);
        if (ti !== FRONT) b.push(ti !== BACK ? vi.slice() : vi);
        if ((ti | tj) === SPANNING) { const t = (this.w - dot(this.n, vi)) / dot(this.n, sub(vj, vi)), v = lerp(vi, vj, t); f.push(v); b.push(v.slice()); }
      }
      if (f.length >= 3) front.push(new Poly(f, poly.mat, poly.plane));
      if (b.length >= 3) back.push(new Poly(b, poly.mat, poly.plane));
    }
  }
}

class Poly {
  constructor(verts, mat, plane = null) { this.verts = verts; this.mat = mat; this.plane = plane ?? Plane.from(verts[0], verts[1], verts[2]); }
  clone() { return new Poly(this.verts.map((v) => v.slice()), this.mat, this.plane.clone()); }
  flip() { this.verts.reverse(); this.plane.flip(); }
}

class Node {
  constructor(polys = null) { this.plane = null; this.front = null; this.back = null; this.polys = []; if (polys) this.build(polys); }
  invert() {
    for (const p of this.polys) p.flip();
    this.plane.flip();
    this.front?.invert(); this.back?.invert();
    [this.front, this.back] = [this.back, this.front];
  }
  clipPolys(polys) {
    if (!this.plane) return polys.slice();
    let f = [], b = [];
    for (const p of polys) this.plane.split(p, f, b, f, b);
    if (this.front) f = this.front.clipPolys(f);
    b = this.back ? this.back.clipPolys(b) : [];
    return f.concat(b);
  }
  clipTo(bsp) { this.polys = bsp.clipPolys(this.polys); this.front?.clipTo(bsp); this.back?.clipTo(bsp); }
  all() { return [...this.polys, ...(this.front ? this.front.all() : []), ...(this.back ? this.back.all() : [])]; }
  build(polys) {
    if (!polys.length) return;
    if (!this.plane) this.plane = polys[0].plane.clone();
    const f = [], b = [];
    for (const p of polys) this.plane.split(p, this.polys, this.polys, f, b);
    if (f.length) (this.front ??= new Node()).build(f);
    if (b.length) (this.back ??= new Node()).build(b);
  }
}

/** A mesh ({ verts, faces: [{ v, mat }] }) as polygons, degenerate faces left out. */
function polysOf(mesh, mat = null) {
  const out = [];
  for (const f of mesh.faces) {
    const vs = f.v.map((i) => mesh.verts[i].slice());
    let pl = null;
    for (let k = 1; k + 1 < vs.length && !pl; k++) pl = Plane.from(vs[0], vs[k], vs[k + 1]);
    if (!pl) continue;
    // (a face not flat -- a swept cutter's quads, twisted where its outline turns: in triangles, else its own plane
    // never holds it and the tree is built on and on)
    if (vs.length > 3 && vs.some((v) => Math.abs(dot(pl.n, v) - pl.w) > 1e-10)) {
      for (let k = 1; k + 1 < vs.length; k++) { const t = Plane.from(vs[0], vs[k], vs[k + 1]); if (t) out.push(new Poly([vs[0].slice(), vs[k].slice(), vs[k + 1].slice()], mat ?? f.mat, t)); }
      continue;
    }
    out.push(new Poly(vs, mat ?? f.mat, pl));
  }
  return out;
}

const meshOf = (node) => { const verts = [], faces = []; for (const p of node.all()) { const base = verts.length; verts.push(...p.verts); faces.push({ v: p.verts.map((_, i) => base + i), mat: p.mat, uv: null }); } return { verts, faces }; };

/** a and b together (both closed meshes): their union, a mesh. */
export function union(a, b) {
  const A = new Node(polysOf(a)), B = new Node(polysOf(b));
  A.clipTo(B); B.clipTo(A); B.invert(); B.clipTo(A); B.invert(); A.build(B.all());
  return meshOf(A);
}


// -- a closed mesh less convex cutters, by clipping in each face's plane -----------------------------------------
// (for the corridor's door openings and their side chamfers: a box, and a chamfer's wedges -- each convex, together
// the cutter. Robust where the BSP above is not, on thin wedges side by side: every step a half-plane clip)

/** A convex solid from its points: its faces' planes, outward ({ n, w }: n.p <= w inside). */
export function hullPlanes(pts) {
  const planes = [], key = new Set();
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
    const p = Plane.from(pts[i], pts[j], pts[k]); if (!p) continue;
    let pos = 0, neg = 0; for (const q of pts) { const d = dot(p.n, q) - p.w; if (d > 1e-9) pos++; else if (d < -1e-9) neg++; }
    if (pos && neg) continue;
    if (pos) p.flip();                    // (all on its back: inside)
    const kk = p.n.map((x) => Math.round(x * 1e7)).join(',') + '|' + Math.round(p.w * 1e7);
    if (!key.has(kk)) { key.add(kk); planes.push(p); }
  }
  return planes;
}

/** A polygon's plane by Newell's method (its normal, the mean of its points' distances): null if it has no area. */
function newellPlane(vs) {
  const n = [0, 0, 0];
  for (let i = 0; i < vs.length; i++) { const a = vs[i], b = vs[(i + 1) % vs.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
  const l = Math.hypot(...n); if (l < 1e-14) return null;
  const u = n.map((x) => x / l); return new Plane(u, vs.reduce((s, v) => s + dot(u, v), 0) / vs.length);
}

/** A plane's 2D frame: origin, e1, e2 (e1 x e2 = n). */
function frameOf(n, w) {
  const o = n.map((x) => x * w), a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  let e1 = cross(a, n); const l = Math.hypot(...e1); e1 = e1.map((x) => x / l);
  const e2 = cross(n, e1);
  return { o, e1, e2, to2: (p) => { const d = sub(p, o); return [dot(d, e1), dot(d, e2)]; }, to3: ([u, v]) => [o[0] + e1[0] * u + e2[0] * v, o[1] + e1[1] * u + e2[1] * v, o[2] + e1[2] * u + e2[2] * v] };
}
/** A polygon (2D) clipped to a.p + c >= 0. */
function clipHalf(poly, a, c) {
  const out = [], f = (p) => a[0] * p[0] + a[1] * p[1] + c;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
    if (fp >= -1e-12) out.push(p);
    if ((fp >= -1e-12) !== (fq >= -1e-12)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
const area2 = (poly) => { let s = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
/** A cutter's inside in a plane: its half-planes there ([a, c]: a.p + c <= 0 inside), or 'all' / 'none'. A face in
 *  one of its boundary planes (`own` the face's own way out, `cutter` whether the face is a cutter's): a block's
 *  face is taken by a cutter on its inner side (the same way out), a cutter's face is inside another cutter on its
 *  outer side (back to back: two tetrahedra's shared face) -- else on the boundary, outside. */
function halvesIn(planes, F, own = null, cutter = false) {
  const out = [];
  for (const p of planes) {
    const a = [dot(p.n, F.e1), dot(p.n, F.e2)], c = dot(p.n, F.o) - p.w;
    if (Math.hypot(...a) < 1e-12) {
      if (Math.abs(c) <= 1e-9 && own) { const same = dot(p.n, own) > 0; if (cutter ? !same : same) continue; return 'none'; }
      if (c > -1e-9) return 'none'; continue;
    }
    out.push([a, c]);
  }
  return out.length ? out : 'all';
}
/** Polygons (2D) less a convex region given by half-planes: the pieces outside it. */
function lessConvex(polys, halves) {
  if (halves === 'none') return polys;
  if (halves === 'all') return [];
  const out = [];
  for (let rest of polys) {
    for (const [a, c] of halves) {
      const piece = clipHalf(rest, a, c);   // (outside this edge: a.p + c >= 0)
      if (piece.length >= 3 && Math.abs(area2(piece)) > 1e-14) out.push(piece);
      rest = clipHalf(rest, [-a[0], -a[1]], -c);
      if (rest.length < 3 || Math.abs(area2(rest)) <= 1e-14) { rest = null; break; }
    }
  }
  return out;
}
/** A closed mesh's cross-section in a plane (frame F): its loops (2D), counter-clockwise round what is inside. */
function sectionIn(mesh, F, n) {
  const segs = [];
  for (const f of mesh.faces) {
    const vs = f.v.map((i) => mesh.verts[i]), d = vs.map((v) => dot(n, sub(v, F.o)));
    const hits = [];
    for (let k = 0; k < vs.length; k++) { const a = vs[k], b = vs[(k + 1) % vs.length], da = d[k], db = d[(k + 1) % vs.length];
      if ((da > 1e-10 && db < -1e-10) || (da < -1e-10 && db > 1e-10)) hits.push(lerp(a, b, da / (da - db))); else if (Math.abs(da) <= 1e-10 && Math.abs(db) > 1e-10) hits.push(a); }
    if (hits.length < 2) continue;
    // (its normal's way: the segment runs with the inside on its left)
    let fn = [0, 0, 0]; for (let k = 0; k < vs.length; k++) { const a = vs[k], b = vs[(k + 1) % vs.length]; fn = [fn[0] + (a[1] - b[1]) * (a[2] + b[2]), fn[1] + (a[2] - b[2]) * (a[0] + b[0]), fn[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
    const dir = cross(n, fn), t = (p) => dot(p, dir); hits.sort((p, q) => t(p) - t(q));
    for (let k = 0; k + 1 < hits.length; k += 2) segs.push([F.to2(hits[k]), F.to2(hits[k + 1])]);
  }
  const key = (p) => `${Math.round(p[0] * 1e7)},${Math.round(p[1] * 1e7)}`, next = new Map();
  for (const [a, b] of segs) if (key(a) !== key(b)) next.set(key(a), [a, b]);
  const loops = [], used = new Set();
  for (const [k0] of next) {
    if (used.has(k0)) continue;
    const loop = []; let k = k0;
    while (next.has(k) && !used.has(k)) { used.add(k); const [a, b] = next.get(k); loop.push(a); k = key(b); }
    if (loop.length >= 3) loops.push(Math.abs(area2(loop)) > 0 && area2(loop) < 0 ? loop.reverse() : loop);
  }
  return loops;
}

/** A simple polygon (2D, either winding) in triangles, by ear clipping: [[a, b, c], ...] as points. */
export function earTriangles(poly) {
  let P = poly.slice(); if (area2(P) < 0) P.reverse();
  const tris = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (P.length > 3 && guard++ < 100000) {
    let cut = false;
    for (let k = 0; k < P.length; k++) {
      const a = P[(k + P.length - 1) % P.length], b = P[k], c = P[(k + 1) % P.length];
      if (cr(a, b, c) <= 1e-14) continue;
      if (P.some((p) => p !== a && p !== b && p !== c && cr(a, b, p) >= -1e-14 && cr(b, c, p) >= -1e-14 && cr(c, a, p) >= -1e-14)) continue;
      tris.push([a, b, c]); P.splice(k, 1); cut = true; break;
    }
    if (!cut) { P.splice(P.findIndex((_, k) => Math.abs(cr(P[(k + P.length - 1) % P.length], P[k], P[(k + 1) % P.length])) <= 1e-14) || 0, 1); }   // (a point in line: dropped)
  }
  if (P.length === 3 && Math.abs(cr(P[0], P[1], P[2])) > 1e-14) tris.push(P);
  return tris;
}

/** A prism's convex parts: its profile [(x, z)] in triangles, each extruded y0..y1 -- their planes. */
export function prismParts(profile, y0, y1) {
  return earTriangles(profile).map((t) => hullPlanes([...t.map(([x, z]) => [x, y0, z]), ...t.map(([x, z]) => [x, y1, z])]));
}

/** `mesh` (closed) less the union of convex cutters (each its points): a mesh, the cutters' faces in `cutMat`.
 *  `parts`: convex solids (their planes) whose union the mesh was before anything was cut from it, and `removed`
 *  the convex cutters (planes) already taken from it -- where given, the cutters' faces inside it are found from
 *  them (clean planes), not from the mesh's cross-sections (fragile on a cut mesh, where a cutter's face runs
 *  nearly parallel to its faces). */
export function subtractConvex(mesh, cutters, cutMat, parts = null, removed = []) {
  if (parts) return subtractConvexParts(mesh, cutters, cutMat, parts, removed);
  const hulls = cutters.map((pts) => ({ pts, planes: hullPlanes(pts) }));
  const verts = [], faces = [];
  const emit = (F, poly, mat, flip = false) => { if (poly.length < 3 || Math.abs(area2(poly)) <= 1e-14) return; const b = verts.length; const ps = flip ? poly.slice().reverse() : poly; for (const p of ps) verts.push(F.to3(p)); faces.push({ v: ps.map((_, i) => b + i), mat, uv: null }); };
  // (the mesh's faces, less each cutter's inside in their plane)
  for (const f of mesh.faces) {
    const vs = f.v.map((i) => mesh.verts[i]);
    let pl = null; for (let k = 1; k + 1 < vs.length && !pl; k++) pl = Plane.from(vs[0], vs[k], vs[k + 1]);
    if (!pl) continue;
    const F = frameOf(pl.n, pl.w);
    let polys = [vs.map(F.to2)];
    for (const h of hulls) { polys = lessConvex(polys, halvesIn(h.planes, F, pl.n)); if (!polys.length) break; }
    for (const p of polys) emit(F, p, f.mat);
  }
  // (each cutter's faces inside the mesh, less the other cutters: turned to face out of what is left)
  hulls.forEach((h, i) => {
    for (const pl of h.planes) {
      const F = frameOf(pl.n, pl.w);
      // (this face of the cutter: the hull in its plane -- the other planes' half-planes round it)
      let face = [[-1e3, -1e3], [1e3, -1e3], [1e3, 1e3], [-1e3, 1e3]];
      for (const q of h.planes) { if (q === pl) continue; const a = [dot(q.n, F.e1), dot(q.n, F.e2)], c = dot(q.n, F.o) - q.w; if (Math.hypot(...a) < 1e-12) continue; face = clipHalf(face, [-a[0], -a[1]], -c); if (face.length < 3) break; }
      if (face.length < 3 || Math.abs(area2(face)) <= 1e-14) continue;
      // (in the mesh: its cross-section here, clipped to the face)
      let polys = [];
      for (const loop of sectionIn(mesh, F, pl.n)) {
        let p = loop; for (let k = 0; k < face.length && p.length >= 3; k++) { const a = face[k], b = face[(k + 1) % face.length], e = [b[0] - a[0], b[1] - a[1]]; p = clipHalf(p, [-e[1], e[0]], -(-e[1] * a[0] + e[0] * a[1])); }
        if (p.length >= 3) polys.push(p);
      }
      hulls.forEach((g, j) => { if (j !== i && polys.length) polys = lessConvex(polys, halvesIn(g.planes, F)); });
      for (const p of polys) emit(F, p, cutMat, true);
    }
  });
  return { verts, faces };
}

function subtractConvexParts(mesh, cutters, cutMat, parts, removed) {
  const hulls = cutters.map((pts) => hullPlanes(pts));
  const verts = [], faces = [];
  const emit = (F, poly, mat, flip = false, origin = null, smooth = false) => { if (poly.length < 3 || Math.abs(area2(poly)) <= 1e-14) return; const b = verts.length; const ps = flip ? poly.slice().reverse() : poly; for (const p of ps) verts.push(F.to3(p)); faces.push({ v: ps.map((_, i) => b + i), mat, uv: null, origin, smooth }); };
  const corners = new Map();                // (each face's own corners, its fragments merged: kept where collinear)
  const clipTo = (poly, planes, F) => { let p = poly; for (const q of planes) { const a = [dot(q.n, F.e1), dot(q.n, F.e2)], c = dot(q.n, F.o) - q.w; if (Math.hypot(...a) < 1e-12) { if (c > 1e-9) return []; continue; } p = clipHalf(p, [-a[0], -a[1]], -c); if (p.length < 3) return []; } return p; };
  mesh.faces.forEach((f, fi) => {
    const vs = f.v.map((i) => mesh.verts[i]), origin = `p${fi}`;
    corners.set(origin, vs);
    // (its plane: Newell's; a face not flat -- a twisted quad's remainder, merged -- in its triangles, one face still)
    const pl = newellPlane(vs);
    if (!pl) return;
    let pieces = [vs];
    if (vs.some((v) => Math.abs(dot(pl.n, v) - pl.w) > 1e-9)) {
      const F0 = frameOf(pl.n, pl.w), flat = vs.map(F0.to2), back = new Map(flat.map((q, k) => [q, vs[k]]));
      pieces = earTriangles(flat).map((t) => t.map((q) => back.get(q)));
    }
    for (const ps of pieces) {
      const tp = ps.length === vs.length ? pl : newellPlane(ps);
      if (!tp) continue;
      const F = frameOf(tp.n, tp.w);
      let polys = [ps.map(F.to2)];
      for (const h of hulls) { polys = lessConvex(polys, halvesIn(h, F, tp.n)); if (!polys.length) break; }
      for (const p of polys) emit(F, p, f.mat, false, origin, f.smooth);
    }
  });
  hulls.forEach((h, i) => {
    const cut = cutters[i];
    h.forEach((pl, k) => {
      const F = frameOf(pl.n, pl.w);
      const face = clipTo([[-1e3, -1e3], [1e3, -1e3], [1e3, 1e3], [-1e3, 1e3]], h.filter((q) => q !== pl), F);
      if (face.length < 3) return;
      // (inside the piece: inside one of its convex parts -- not where something was taken already, nor in another cutter)
      let polys = [];
      for (const part of parts) { const p = clipTo(face, part, F); if (p.length >= 3 && Math.abs(area2(p)) > 1e-14) polys.push(p); }
      for (const r of removed) if (polys.length) polys = lessConvex(polys, halvesIn(r, F, pl.n, true));
      hulls.forEach((g, j) => { if (j !== i && polys.length) polys = lessConvex(polys, halvesIn(g, F, pl.n, true)); });
      // (a cutter's face of its own -- `face`, a triangle of a quad split in two: the quad, `key`, one face)
      const own = cut.face && cut.face.every((q) => Math.abs(dot(pl.n, q) - pl.w) < 1e-9);
      const origin = own && cut.key ? `c${cut.key}` : `c${i}_${k}`;
      if (!corners.has(origin)) corners.set(origin, own && cut.corners ? cut.corners : cut);
      const mat = typeof cutMat === 'function' ? cutMat(pl) : cutMat;   // (a material a face of the cutter: by its plane)
      for (const p of polys) emit(F, p, mat, true, origin);
    });
  });
  return mergeFragments(verts, faces, corners);
}

/** A ring's points that make nothing (in place): one on another, or within 20 um of the line through its
 *  neighbours -- what the clipping leaves where many planes cross near one point -- unless the face's own corner. */
function simplify(P, isCorner) {
  for (let changed = true; changed && P.length > 3;) { changed = false;
    for (let i = 0; i < P.length && P.length > 3; i++) { const a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length];
      const ab = sub(b, a), ac = sub(c, a), l = Math.hypot(...ac);
      const dup = Math.hypot(...ab) < 1e-6 || Math.hypot(...sub(c, b)) < 1e-6;
      const offLine = l > 1e-9 ? Math.hypot(...cross(ab, ac)) / l : Math.hypot(...ab);
      if ((dup || offLine < 2e-5) && !(isCorner(b) && !dup)) { P.splice(i, 1); changed = true; i--; } } }
}

/** Each face's fragments (the same `origin` and material) joined into the polygons they make together -- Blender's
 *  Boolean gives an input face's remainder as one face (non-convex as may be), and what is painted later goes by a
 *  face's size and centre. Their shared edges dropped (split where another's corner lies on them), the rest chained;
 *  collinear points left by the clipping dropped (not the face's own corners). A remainder with a hole: as it was. */
function mergeFragments(verts, faces, corners) {
  const groups = new Map();
  for (const f of faces) { const k = `${f.origin}|${f.mat}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(f); }
  const out = { verts: [], faces: [] };
  // (a face thinner than 20 um -- a sliver the clipping left along a fold: none of Blender's -- dropped)
  const thin = (pts) => { const n = [0, 0, 0]; let longest = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); longest = Math.max(longest, Math.hypot(...sub(a, b))); }
    return Math.hypot(...n) / 2 < 2e-5 * longest; };
  const put = (pts, mat, smooth = false) => { if (thin(pts)) return; const b = out.verts.length; out.verts.push(...pts); out.faces.push({ v: pts.map((_, i) => b + i), mat, uv: null, smooth }); };
  const TOL = 1e-8;
  for (const fs of groups.values()) {
    if (fs.length === 1) { const P = fs[0].v.map((i) => verts[i]), own = corners.get(fs[0].origin) ?? [];
      simplify(P, (p) => own.some((q) => Math.abs(q[0] - p[0]) < 1e-7 && Math.abs(q[1] - p[1]) < 1e-7 && Math.abs(q[2] - p[2]) < 1e-7));
      if (P.length >= 3) put(P, fs[0].mat, fs[0].smooth); continue; }
    // (the points, welded)
    // (the points, welded -- found through a grid of 5 mm cells)
    const pts = [], G = 0.005, grid = new Map(), cellKey = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) | 0;   // (a hash: a clash only more to look at)
    const idOf = (p) => {
      const c = p.map((x) => Math.floor(x / G));
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++)
        for (const i of grid.get(cellKey(c[0] + dx, c[1] + dy, c[2] + dz)) ?? []) if (Math.abs(pts[i][0] - p[0]) < TOL && Math.abs(pts[i][1] - p[1]) < TOL && Math.abs(pts[i][2] - p[2]) < TOL) return i;
      pts.push(p); const k = cellKey(...c); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(pts.length - 1); return pts.length - 1;
    };
    const loops = fs.map((f) => f.v.map((i) => idOf(verts[i])));
    // (the points near an edge: the grid's cells round it, or all of them for a long one)
    const nearEdge = (A, B) => {
      const lo = [0, 1, 2].map((k) => Math.floor((Math.min(A[k], B[k]) - TOL) / G)), hi = [0, 1, 2].map((k) => Math.floor((Math.max(A[k], B[k]) + TOL) / G));
      if ((hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > pts.length) return pts.keys();
      const out = [];
      for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) out.push(...(grid.get(cellKey(x, y, z)) ?? []));
      return out;
    };
    const count = new Map(), key = (a, b) => a * 4194304 + b;   // (an edge a -> b as a number: points under 4M)
    for (const L of loops) for (let i = 0; i < L.length; i++) {
      const a = L[i], b = L[(i + 1) % L.length]; if (a === b) continue;
      // (split where other points lie on it)
      const A = pts[a], d = sub(pts[b], A), dd = dot(d, d), on = [];
      for (const q of nearEdge(A, pts[b])) { if (q === a || q === b) continue; const t = dot(sub(pts[q], A), d) / dd; if (t <= 1e-9 || t >= 1 - 1e-9) continue;
        const e = sub(pts[q], [A[0] + d[0] * t, A[1] + d[1] * t, A[2] + d[2] * t]); if (dot(e, e) < TOL * TOL) on.push([t, q]); }
      on.sort((x, y) => x[0] - y[0]);
      const chain = [a, ...on.map((x) => x[1]), b];
      for (let j = 0; j + 1 < chain.length; j++) { const u = chain[j], v = chain[j + 1], back = key(v, u);
        if (count.get(back) > 0) count.set(back, count.get(back) - 1); else count.set(key(u, v), (count.get(key(u, v)) ?? 0) + 1); }
    }
    const next = new Map();
    for (const [k, n] of count) for (let j = 0; j < n; j++) { const a = Math.floor(k / 4194304), b = k % 4194304; if (!next.has(a)) next.set(a, []); next.get(a).push(b); }
    const rings = [];
    let bad = false;
    for (const a0 of [...next.keys()]) while (next.get(a0)?.length) {
      const ring = [a0]; let a = a0;
      for (let guard = 0; guard < 100000; guard++) { const nb = next.get(a); if (!nb?.length) { bad = true; break; } const b = nb.shift(); if (b === a0) break; ring.push(b); a = b; }
      rings.push(ring);
    }
    // (its normal: the fragments' together; a ring turned the other way a hole)
    let N = [0, 0, 0];
    for (const L of loops) for (let i = 1; i + 1 < L.length; i++) { const c = cross(sub(pts[L[i]], pts[L[0]]), sub(pts[L[i + 1]], pts[L[0]])); N = [N[0] + c[0], N[1] + c[1], N[2] + c[2]]; }
    const areaN = (R) => { let s = [0, 0, 0]; for (let i = 1; i + 1 < R.length; i++) { const c = cross(sub(pts[R[i]], pts[R[0]]), sub(pts[R[i + 1]], pts[R[0]])); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; } return dot(s, N); };
    // (rings with no area -- a fragment's edge out and back, along a line: nothing)
    const NN = Math.hypot(...N) || 1;
    for (let r = rings.length - 1; r >= 0; r--) if (Math.abs(areaN(rings[r])) / NN < 2e-9) rings.splice(r, 1);
    if (bad || rings.some((R) => areaN(R) < 0)) { for (const f of fs) put(f.v.map((i) => verts[i]), f.mat, f.smooth); continue; }
    const own = corners.get(fs[0].origin) ?? [];
    const isCorner = (p) => own.some((q) => Math.abs(q[0] - p[0]) < 1e-7 && Math.abs(q[1] - p[1]) < 1e-7 && Math.abs(q[2] - p[2]) < 1e-7);
    for (const R of rings) {
      const P = R.map((i) => pts[i]);
      simplify(P, isCorner);
      if (P.length >= 3) put(P, fs[0].mat, fs[0].smooth);
    }
  }
  return out;
}


// -- a closed mesh less a cutter that crosses itself, by winding numbers ------------------------------------------
// (the door opening's side chamfers: a triangle swept along a block's outline -- where the outline turns sharply,
// over a block's top, a step of it turns inside out. Blender's EXACT Boolean (use_self) takes as inside what the
// cutter winds round at least once: such a step counts against its neighbours. Here the cutter as signed
// tetrahedra -- each step's faces' triangles to its middle, each +1 or -1 by its turn -- their sum the winding)

/** `tets`: [{ pts: 4 points, sign: +1 / -1, face?, key?, corners? }]: the cutter's winding the sum of its signs
 *  where they hold a point; inside where at least 1. `parts` the piece's convex parts as made, `removed` what
 *  was taken from it before ([{ planes }] convex, [{ tets }] a winding cutter). Like subtractConvexParts: each
 *  face's fragments merged (mergeFragments). */
export function subtractWinding(mesh, tets, cutMat, parts, removed) {
  const prep = (ts) => (ts.prepped ??= ts.filter((t) => t.sign).map((t) => {
    const planes = hullPlanes(t.pts), lo = [0, 1, 2].map((k) => Math.min(...t.pts.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...t.pts.map((p) => p[k])));
    return { ...t, planes, lo, hi };
  }));
  const T = prep(tets);
  // (the cutters' surface: each tetrahedron's own triangle of it, its plane and box)
  const surf = (ts) => (ts.surf ??= ts.filter((t) => t.face).map((t) => { const pl = Plane.from(...t.face); if (!pl) return null;
    return { pl, lo: [0, 1, 2].map((k) => Math.min(...t.face.map((p) => p[k])) - 1e-6), hi: [0, 1, 2].map((k) => Math.max(...t.face.map((p) => p[k])) + 1e-6) }; }).filter(Boolean));
  const S = surf(T);
  const within = (planes, p) => planes.every((q) => dot(q.n, p) - q.w < 0);
  const near = (t, p) => p[0] > t.lo[0] && p[0] < t.hi[0] && p[1] > t.lo[1] && p[1] < t.hi[1] && p[2] > t.lo[2] && p[2] < t.hi[2];
  const wind = (p, set = T) => { let w = 0; for (const t of set) if (near(t, p) && within(t.planes, p)) w += t.sign; return w; };
  const removedRegions = removed.map((r) => (r.tets ? { tets: prep(r.tets) } : { planes: r.planes ?? r }));
  const inRemoved = (p) => removedRegions.some((r) => (r.tets ? wind(p, r.tets) >= 1 : r.planes.every((q) => dot(q.n, p) - q.w < 0)));
  const removedS = removedRegions.flatMap((r) => (r.tets ? surf(r.tets) : []));
  const inPiece = (p) => parts.some((pl) => pl.every((q) => dot(q.n, p) - q.w < 0)) && !inRemoved(p);
  // (a polygon in a plane split by each tetrahedron near it: cells, the winding the same over each)
  const INF = [Infinity, Infinity, Infinity], NINF = [-Infinity, -Infinity, -Infinity];
  // (a convex solid's box, from its corners -- its planes' meeting points inside it: what a face need not be split by)
  const boxOf = (planes) => {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < planes.length; i++) for (let j = i + 1; j < planes.length; j++) for (let k = j + 1; k < planes.length; k++) {
      const [a, b, c] = [planes[i], planes[j], planes[k]], bc = cross(b.n, c.n), d = dot(a.n, bc);
      if (Math.abs(d) < 1e-12) continue;
      const ca = cross(c.n, a.n), ab = cross(a.n, b.n), p = [0, 1, 2].map((q) => (a.w * bc[q] + b.w * ca[q] + c.w * ab[q]) / d);
      if (planes.some((pl) => dot(pl.n, p) - pl.w > 1e-7)) continue;
      for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[q] - 1e-6); hi[q] = Math.max(hi[q], p[q] + 1e-6); }
    }
    return lo[0] <= hi[0] ? { planes, lo, hi } : { planes, lo: NINF, hi: INF };
  };
  const bounding = [...parts.map(boxOf), ...removedRegions.filter((r) => !r.tets).map((r) => boxOf(r.planes))];
  const cellsOf = (poly, F, n, lo, hi, extra = []) => {
    let cells = [poly];
    const off = (t) => t.hi[0] < lo[0] || t.lo[0] > hi[0] || t.hi[1] < lo[1] || t.lo[1] > hi[1] || t.hi[2] < lo[2] || t.lo[2] > hi[2];
    // (by the cutters' surface triangles' planes: the winding changes only across them -- not by the tetrahedra's
    // inner faces, through each step's middle, where it does not)
    for (const sf of extra.length ? [...S, ...removedS] : S) {
      if (off(sf)) continue;
      const a = [dot(sf.pl.n, F.e1), dot(sf.pl.n, F.e2)], c = dot(sf.pl.n, F.o) - sf.pl.w;
      if (Math.hypot(...a) < 1e-12) continue;
      const next = [];
      for (const cell of cells) for (const piece of [clipHalf(cell, a, c), clipHalf(cell, [-a[0], -a[1]], -c)]) if (piece.length >= 3 && Math.abs(area2(piece)) > 1e-14) next.push(piece);
      cells = next;
    }
    for (const t of extra) {
      if (t.hi[0] < lo[0] || t.lo[0] > hi[0] || t.hi[1] < lo[1] || t.lo[1] > hi[1] || t.hi[2] < lo[2] || t.lo[2] > hi[2]) continue;
      const halves = []; let out = false;
      for (const q of t.planes) {
        const a = [dot(q.n, F.e1), dot(q.n, F.e2)], c = dot(q.n, F.o) - q.w;
        if (Math.hypot(...a) < 1e-12) { if (c > 1e-9) { out = true; break; } continue; }   // (in its face's plane: no split)
        halves.push([a, c]);
      }
      if (out || !halves.length) continue;
      const next = [];
      for (const cell of cells) {
        let rest = cell;
        for (const [a, c] of halves) {
          const piece = clipHalf(rest, a, c);
          if (piece.length >= 3 && Math.abs(area2(piece)) > 1e-14) next.push(piece);
          rest = clipHalf(rest, [-a[0], -a[1]], -c);
          if (rest.length < 3 || Math.abs(area2(rest)) <= 1e-14) { rest = null; break; }
        }
        if (rest) next.push(rest);
      }
      cells = next;
    }
    return cells;
  };
  const centroid2 = (p) => { let a = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], c = u[0] * v[1] - v[0] * u[1]; a += c; x += (u[0] + v[0]) * c; y += (u[1] + v[1]) * c; } return Math.abs(a) < 1e-18 ? p[0] : [x / (3 * a), y / (3 * a)]; };
  const EPS_OFF = 1e-7, off = (p, n, s) => [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s];
  const verts = [], faces = [], corners = new Map();
  const emit = (F, poly, mat, flip, origin, smooth = false) => { const b = verts.length; const ps = flip ? poly.slice().reverse() : poly; for (const p of ps) verts.push(F.to3(p)); faces.push({ v: ps.map((_, i) => b + i), mat, uv: null, origin, smooth }); };
  const bounds = (pts) => [[0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k])) - 1e-6), [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k])) + 1e-6)];
  // (the piece's faces: where the cutter does not wind behind them)
  mesh.faces.forEach((f, fi) => {
    const vs = f.v.map((i) => mesh.verts[i]), origin = `p${fi}`;
    corners.set(origin, vs);
    const pl = newellPlane(vs);
    if (!pl) return;
    let pieces = [vs];
    if (vs.some((v) => Math.abs(dot(pl.n, v) - pl.w) > 1e-9)) {
      const F0 = frameOf(pl.n, pl.w), flat = vs.map(F0.to2), back = new Map(flat.map((q, k) => [q, vs[k]]));
      pieces = earTriangles(flat).map((t) => t.map((q) => back.get(q)));
    }
    for (const ps of pieces) {
      const tp = ps.length === vs.length ? pl : newellPlane(ps);
      if (!tp) continue;
      const F = frameOf(tp.n, tp.w), [lo, hi] = bounds(ps);
      for (const cell of cellsOf(ps.map(F.to2), F, tp.n, lo, hi)) {
        if (Math.abs(area2(cell)) <= 1e-14) continue;
        const c = F.to3(centroid2(cell));
        if (wind(off(c, tp.n, -EPS_OFF)) < 1) emit(F, cell, f.mat, false, origin, f.smooth);
      }
    }
  });
  // (the cutter's faces: where it makes the difference -- inside on one side, not on the other, in the piece)
  const done = new Map();                   // (faces already taken in a plane: a coincident one not again)
  T.forEach((t, i) => {
    t.planes.forEach((pl, k) => {
      // (only its own triangle of the surface: across its inner faces the winding is the same)
      if (!(t.face && t.face.every((q) => Math.abs(dot(pl.n, q) - pl.w) < 1e-9))) return;
      const F = frameOf(pl.n, pl.w);
      let face = [[-1e3, -1e3], [1e3, -1e3], [1e3, 1e3], [-1e3, 1e3]];
      for (const q of t.planes) { if (q === pl) continue; const a = [dot(q.n, F.e1), dot(q.n, F.e2)], c = dot(q.n, F.o) - q.w; if (Math.hypot(...a) < 1e-12) continue; face = clipHalf(face, [-a[0], -a[1]], -c); if (face.length < 3) return; }
      if (Math.abs(area2(face)) <= 1e-14) return;
      const f3 = face.map(F.to3), [lo, hi] = bounds(f3);
      const s = pl.n[0] + pl.n[1] * 1e-3 + pl.n[2] * 1e-6 >= 0 ? 1 : -1;
      const pk = pl.n.map((x) => Math.round(x * s * 1e7)).join(',') + '|' + Math.round(pl.w * s * 1e7);
      const earlier = done.get(pk) ?? [];
      const own = t.face && t.face.every((q) => Math.abs(dot(pl.n, q) - pl.w) < 1e-9);
      const origin = own && t.key ? `c${t.key}` : `c${i}_${k}`;
      if (!corners.has(origin)) corners.set(origin, own && t.corners ? t.corners : t.pts);
      for (const cell of cellsOf(face, F, pl.n, lo, hi, bounding)) {
        if (Math.abs(area2(cell)) <= 1e-14) continue;
        const c = F.to3(centroid2(cell));
        if (earlier.some((e) => { const q = e.F.to2(c); return e.poly.every((a, j) => { const b = e.poly[(j + 1) % e.poly.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= -1e-12; }); })) continue;
        const A = off(c, pl.n, EPS_OFF), B = off(c, pl.n, -EPS_OFF);
        const pa = inPiece(A), pb = inPiece(B);
        if (pa !== pb) continue;            // (the piece's own face there: it decides)
        if (!pa) continue;                  // (outside the piece)
        const wa = wind(A) >= 1, wb = wind(B) >= 1;
        if (wa === wb) continue;
        // (what is left -- not wound -- behind the face: it faces the wound side)
        emit(F, cell, cutMat, !wa, origin);
      }
      const ccw = area2(face) > 0 ? face : face.slice().reverse();
      earlier.push({ F, poly: ccw }); done.set(pk, earlier);
    });
  });
  return mergeFragments(verts, faces, corners);
}
