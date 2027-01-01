// The corridor's cells drawn in fewer calls, and not drawn where the fog hides them (the user's, 2026-12-31). A long
// straight corridor had 34 cells in view -- out to 232 m, the fog whole from 73 m on -- each some 55 meshes, one a
// material: 1,961 draw calls, 12 ms of the CPU's for a headset's two eyes. Two things here:
//
// - batchCells: the static part of every cell (its variant's `cell` group -- not its doors, stairs, lift, signs, nor
//   what is hidden) gathered by geometry and material across the cells: one InstancedMesh each, its copies' matrices
//   the meshes' own; the meshes themselves hidden, kept (rays, picks). Only materials that take a copy's matrix
//   (vr/baked.js material: userData.batchable).
// - cullCells, each frame: a cell (a child of the world, with what stands in it) drawn only if some eye sees it and
//   it is not wholly deeper than the fog's end and a few metres -- the fog's own measure, depth along the view, so
//   nothing that shows is left out; the batches' copies of the cells left out dropped from their lists.
import * as THREE from 'three';
import { KIT_INST_TEXELS } from './baked.js';

const NOOP = THREE.Object3D.prototype.onBeforeRender;
// (the parts that move or are shown and hidden as the game goes: a door's panel and sides and the room behind it, the
// lift's leaves and cabin (vr/baked.js buildBaked: door_<side>_<part>), a stairwell and its side view (stair_<side>[_s]))
const TRACK = /^(door|stair)_/;
/** The outermost moving group `o` is in, below its cell's unit `top`; null if none. */
const trackOf = (o, top) => { let t = null; for (let a = o.parent; a && a !== top; a = a.parent) if (TRACK.test(a.name)) t = a; return t; };
const chainOn = (o, top) => { for (let a = o; a && a !== top; a = a.parent) if (!a.visible) return false; return true; };
const tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpPV = new THREE.Matrix4();

/** The world's cells batched: { units, spheres, batches, vis } for cullCells (and disposeCells at the next build). */
export function batchCells(world) {
  world.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(world.matrixWorld).invert();
  const units = world.children.slice();
  const spheres = units.map((u) => { const b = new THREE.Box3().setFromObject(u); return b.isEmpty() ? null : b.getBoundingSphere(new THREE.Sphere()); });
  if (NOBATCH) return { units, spheres, batches: [], vis: new Uint8Array(units.length).fill(1), meshes: 0 };   // (?nobatch: culled, not batched -- the reference)
  const groups = new Map();
  const visibleTo = (o, top) => { for (let a = o; a && a !== top; a = a.parent) if (!a.visible) return false; return true; };
  units.forEach((u, ui) => u.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh) return;
    const m = o.material;
    if (Array.isArray(m) || !m?.userData.batchable || m.transparent || m.visible === false || o.onBeforeRender !== NOOP) return;
    // (a cell's static part, seen; or -- the batched draw only -- a part that moves or comes and goes, a door's, a
    // stair's: followed each frame, trackCells)
    let t = null;
    if (o.parent?.name === 'cell') { if (!visibleTo(o, world)) return; }
    else { if (!MULTI || !(t = trackOf(o, u)) || !visibleTo(o, t)) return; }
    const key = `${o.geometry.id}|${m.id}|${o.layers.mask}|${o.renderOrder}|${t ? 'dyn' : ''}`;
    let g = groups.get(key); if (!g) groups.set(key, (g = []));
    g.push([o, ui, t]);
  }));
  if (MULTI) return batchMulti(world, units, spheres, inv, groups);
  const batches = [], twins = new Map();
  for (const list of groups.values()) {
    const [o0] = list[0], n = list.length;
    const im = new THREE.InstancedMesh(o0.geometry, twinOf(o0.material, twins), n);
    im.name = `batch ${o0.name}`; im.layers.mask = o0.layers.mask; im.renderOrder = o0.renderOrder;
    im.frustumCulled = false;                 // (its cells culled here: cullCells)
    im.userData.shared = true;                // (its geometry the variants': not disposed with the world -- vr/main.js rebuild)
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const all = new Float32Array(n * 16), unit = new Int32Array(n);
    list.forEach(([o, ui], i) => { tmpM.multiplyMatrices(inv, o.matrixWorld).toArray(all, i * 16); unit[i] = ui; o.visible = false; });
    im.instanceMatrix.array.set(all);
    world.add(im);
    batches.push({ im, all, unit });
  }
  return { units, spheres, batches, vis: new Uint8Array(units.length).fill(1), meshes: [...groups.values()].reduce((s, l) => s + l.length, 0) };
}

/** A material's twin for the batches: the same but its own object. One material drawn by a batch and by a mesh too (a
 *  door's frame, a stair's) has three switch its program at every change between the two -- with and without the
 *  copies' matrices -- and work its parameters out anew each time: half the CPU's frame, at 236 draw calls 10 ms.
 *  Its userData and colours the original's (the shader's closure reads it; setPalette), its uniforms shared. */
function twinOf(m, twins) {
  let t = twins.get(m); if (t) return t;
  const ud = m.userData; m.userData = {};
  t = m.clone(); m.userData = ud; t.userData = ud;
  t.onBeforeCompile = m.onBeforeCompile; t.customProgramCacheKey = m.customProgramCacheKey;
  for (const k of ['color', 'emissive']) if (m[k]?.isColor) t[k] = m[k];   // (the very colours: a new palette -- vr/baked.js colour -- theirs too)
  twins.set(m, t); return t;
}

/** Each frame: the cells `cams` see, within `far` m of depth (the fog's end and a margin); the rest hidden. */
export function cullCells(state, cams, far) {
  const { units, spheres, vis } = state;
  const views = cams.map((c) => ({ inv: c.matrixWorldInverse, fr: new THREE.Frustum().setFromProjectionMatrix(tmpPV.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)) }));
  let changed = false;
  for (let u = 0; u < units.length; u++) {
    const s = spheres[u];
    let v = !s;
    if (!v) for (const w of views) {
      tmpV.copy(s.center).applyMatrix4(w.inv);
      if (-tmpV.z - s.radius > far) continue;   // (all of it deeper than the fog's end: unseen)
      if (w.fr.intersectsSphere(s)) { v = true; break; }
    }
    if (vis[u] !== (v ? 1 : 0)) { vis[u] = v ? 1 : 0; units[u].visible = v; changed = true; state.multiDirty?.push(u); }
  }
  if (changed) repack(state);
}

/** Every cell shown again (culling off: at the desk, in the warm-up). */
export function showCells(state) {
  let changed = false;
  for (let u = 0; u < state.units.length; u++) if (!state.vis[u]) { state.vis[u] = 1; state.units[u].visible = true; changed = true; state.multiDirty?.push(u); }
  if (changed) repack(state);
}

function repack(state) {
  if (state.multi) return repackMulti(state);
  for (const b of state.batches) {
    const a = b.im.instanceMatrix.array; let c = 0;
    for (let i = 0; i < b.unit.length; i++) if (state.vis[b.unit[i]]) { a.set(b.all.subarray(i * 16, i * 16 + 16), c * 16); c++; }   // (from its own copy: a slot may hold another's since the last)
    b.im.count = c; b.im.visible = c > 0; b.im.instanceMatrix.needsUpdate = true;   // (an empty one hidden: three sets its material up before it sees nothing to draw)
    b.im.boundingSphere = null; b.im.boundingBox = null;   // (its bounds anew, for the rays: round the copies drawn)
  }
}

/** The batches' own buffers freed (the world rebuilt). */
export function disposeCells(state) {
  for (const b of state?.batches ?? []) { b.im.dispose(); b.im.material.dispose(); }
  for (const b of state?.multi ?? []) { b.bm.dispose(); b.tex.dispose(); }   // (not their materials: kept for the next build, CLASS_MATS)
}
// (a class's material kept from build to build, never disposed (the user's friend's stutter, 2027-01-01): three deletes a
// program when its last material goes, and every step builds the world anew -- the old batches' materials were disposed
// before the new ones drew, some 28 programs compiled again at each step. A phone's chip takes long over that; the
// desktop's browser hid it, its own cache of them. Kept, a material keeps every program it was drawn with -- the page's,
// a headset's)
const CLASS_MATS = new Map(), classTex = new WeakMap();

// ---- One draw a material (2026-12-31, the user's: the ring corridors' cells nearly all of their own shapes -- 444 of
// a view's 581 draws a batch of one copy). A BatchedMesh a class of material -- its name, its door side, its program,
// what its shapes carry -- every shape of every cell with it in one draw (three's multi-draw), not a draw a shape; what
// told those cells' materials apart (walls, sectors, panel tiles) each copy's own, from a texture (vr/baked.js
// batchShader). `?instanced` the InstancedMeshes above, a draw each shape. ----
const MULTI = !/[?&]instanced\b/.test(globalThis.location?.search ?? ''), NOBATCH = /[?&]nobatch\b/.test(globalThis.location?.search ?? '');
const NO4 = new THREE.Vector4();
function classKey(o) {
  const m = o.material, g = o.geometry;
  return [m.customProgramCacheKey?.() ?? '', m.name, m.userData.side ?? '', m.side, o.layers.mask, o.renderOrder,
    Object.keys(g.attributes).sort().join(','), g.index ? 'i' : 'n'].join('|');
}
const tmpG = new THREE.Matrix4();
/** The class's material: the first one's twin, its own copies' data texture added to its uniforms. */
function classMaterial(m, tex, key) {
  let t = CLASS_MATS.get(key);
  if (t) {   // (the last build's: this one's first material's data and colours -- a palette changes those -- and copies)
    t.userData = m.userData;
    for (const k of ['color', 'emissive']) if (m[k]?.isColor) t[k] = m[k];
    classTex.get(t).value = tex;
    return t;
  }
  t = newClassMaterial(m, tex); CLASS_MATS.set(key, t);
  return t;
}
function newClassMaterial(m, tex) {
  const ud = m.userData; m.userData = {};
  const t = m.clone(); m.userData = ud; t.userData = ud;
  for (const k of ['color', 'emissive']) if (m[k]?.isColor) t[k] = m[k];
  const U = { value: tex }, obc = m.onBeforeCompile;
  t.onBeforeCompile = (shader, r) => { obc(shader, r); shader.uniforms.kitInstTex = U; };
  t.customProgramCacheKey = m.customProgramCacheKey;
  classTex.set(t, U);
  return t;
}
function batchMulti(world, units, spheres, inv, groups) {
  // (regrouped by class: the InstancedMeshes' groups were by shape and material)
  const classes = new Map();
  // (the moving parts' batches their own: a door moving re-sends its batch's matrices, a few dozen, not a whole class's)
  for (const list of groups.values()) for (const it of list) { const k = classKey(it[0]) + (it[2] ? '|dyn' : ''); let c = classes.get(k); if (!c) classes.set(k, (c = [])); c.push(it); }
  const multi = [], byUnit = units.map(() => []), tracks = new Map();
  for (const [key, list] of classes) {
    const geos = new Map(); let nv = 0, ni = 0;
    for (const [o] of list) if (!geos.has(o.geometry)) { geos.set(o.geometry, -1); nv += o.geometry.attributes.position.count; ni += o.geometry.index?.count ?? 0; }
    const n = list.length, w = 1024, h = Math.ceil((n * KIT_INST_TEXELS) / w);
    const data = new Float32Array(w * h * 4);
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    const m0 = list[0][0].material;
    const bm = new THREE.BatchedMesh(n, nv, Math.max(ni, 1), classMaterial(m0, tex, key));
    bm.name = `batch ${m0.name}`; bm.layers.mask = list[0][0].layers.mask; bm.renderOrder = list[0][0].renderOrder;
    bm.frustumCulled = false; bm.perObjectFrustumCulled = false; bm.sortObjects = false;   // (culled by cells here)
    for (const g of geos.keys()) geos.set(g, bm.addGeometry(g));
    const b = { bm, tex, ids: new Int32Array(n), unit: new Int32Array(n), on: new Uint8Array(n).fill(1), shown: n, src: list.map((x) => x[0]) };   // (src: each copy's mesh, for a check; on: its moving group shown)
    list.forEach(([o, ui, t], i) => {
      const id = bm.addInstance(geos.get(o.geometry));
      bm.setMatrixAt(id, tmpM.multiplyMatrices(inv, o.matrixWorld));
      if (t) {   // (its group's place kept: the copy's matrix its group's now times its own in the group)
        let T = tracks.get(t);
        if (!T) tracks.set(t, (T = { g: t, unit: ui, P: new THREE.Matrix4().multiplyMatrices(inv, t.parent.matrixWorld), pos: t.position.clone(), q: t.quaternion.clone(), s: t.scale.clone(), on: chainOn(t, units[ui]), items: [] }));
        T.items.push(b, i, new THREE.Matrix4().copy(t.matrixWorld).invert().multiply(o.matrixWorld));
        if (!T.on) { b.on[i] = 0; bm.setVisibleAt(id, false); b.shown--; }
      }
      o.userData.batched = true;   // (drawn by a batch: a copy of it -- a room's mirrored door -- shown again, unbatchedCopy)
      const ud = o.material.userData, at = id * KIT_INST_TEXELS * 4;
      (ud.walls?.value ?? NO4).toArray(data, at);
      (ud.sides?.value ?? NO4).toArray(data, at + 4);
      data[at + 8] = ud.sector ?? 0; data[at + 9] = ud.sector === undefined ? 0 : 1;
      const tiles = ud.panelTiles?.value; if (tiles) for (let k = 0; k < 4; k++) (tiles[k] ?? NO4).toArray(data, at + 12 + k * 4);
      b.ids[i] = id; b.unit[i] = ui; byUnit[ui].push(multi.length, i);
      o.visible = false;
    });
    tex.needsUpdate = true;
    bm.visible = b.shown > 0;
    world.add(bm);
    multi.push(b);
  }
  return { units, spheres, batches: [], multi, byUnit, tracks: [...tracks.values()], vis: new Uint8Array(units.length).fill(1), meshes: [...groups.values()].reduce((s, l) => s + l.length, 0), multiDirty: [], force: false };
}
function repackMulti(state) {
  // (each copy shown as its cell is -- the cells changed only, cullCells' list; an empty batch hidden)
  const { multi, byUnit, vis } = state;
  for (const u of state.multiDirty) {
    const v = vis[u] === 1, l = byUnit[u];
    for (let j = 0; j < l.length; j += 2) showCopy(multi[l[j]], l[j + 1], v);
  }
  state.multiDirty.length = 0;
  for (const b of multi) b.bm.visible = b.shown > 0;
}
/** A copy shown as its cell is (`cell`) and its moving group, if any. */
function showCopy(b, i, cell) {
  const v = cell && b.on[i] === 1;
  if (b.bm.getVisibleAt(b.ids[i]) !== v) { b.bm.setVisibleAt(b.ids[i], v); b.shown += v ? 1 : -1; }
}

/** Each frame, after the cells: the moving parts' copies where their groups are now, shown as they are (a door opening,
 *  the room behind it shown, a stairwell's side view for the real one). `state.force`: all shown -- the warm-up's, every
 *  batch drawn once. */
export function trackCells(state) {
  if (!state?.tracks) return;
  let changed = false;
  for (const T of state.tracks) {
    const g = T.g, it = T.items;
    if (!g.position.equals(T.pos) || !g.quaternion.equals(T.q) || !g.scale.equals(T.s)) {
      T.pos.copy(g.position); T.q.copy(g.quaternion); T.s.copy(g.scale);
      g.updateMatrix(); tmpG.multiplyMatrices(T.P, g.matrix);
      for (let j = 0; j < it.length; j += 3) { const bm = it[j].bm; bm.setMatrixAt(it[j].ids[it[j + 1]], tmpM.multiplyMatrices(tmpG, it[j + 2])); bm.boundingSphere = bm.boundingBox = null; }   // (its bounds anew: the laser's -- vr/main.js laserHit)
    }
    const on = state.force || chainOn(g, state.units[T.unit]);
    if (on !== T.on) {
      T.on = on; changed = true;
      const cell = state.vis[T.unit] === 1;
      for (let j = 0; j < it.length; j += 3) { it[j].on[it[j + 1]] = on ? 1 : 0; showCopy(it[j], it[j + 1], cell); }
    }
  }
  if (changed) for (const b of state.multi) b.bm.visible = b.shown > 0;
}

/** A copy of a part some batch draws (clone copies its hidden mesh): its meshes shown, its own -- not the batch's. */
export function unbatchedCopy(root) {
  root.traverse((o) => { if (o.userData.batched) { o.visible = true; delete o.userData.batched; } });
  return root;
}
