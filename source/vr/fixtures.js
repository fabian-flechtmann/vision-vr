// What stands in the corridors, on the kit's walls (vr/kit.js KIT_WALL): the
// objects of corri01.dsc's records and the lift. Each is the original's
// own picture -- its `.M`, the view of it from right in front, drawn at
// depth 5 on the wall 3.75 m ahead (38.4 px a metre there, the eye at row 56)
// at 160 - x, y of its record -- set into the 3D wall at that place and
// size: in a niche cut into the blocks (as a door's), on the blocks, or
// standing in front of them.
//
// How each stands, by what its picture shows (the two banks differ under
// the same name, objects.js):
//   alcove  in a niche, the thing cut out of its picture -- the plants,
//           vases, the ashtray, a statue on its pedestal;
//   window  in a niche, its whole picture the niche's back -- the
//           aquarium, the statues painted on their niche, the stairs;
//   wall    on the blocks -- the pictures, the poster, a panel, a terminal;
//   stand   in front of the blocks, two crossed cards -- the lamp, the
//           ionisator, the glass tube;
//   pole    floor to ceiling in front of the blocks -- the pillar, the
//           laser barriers;
//   box     a box standing against the blocks, its picture in front -- the snack bar;
//   tank    a glass tank on the blocks, its liquid alive -- the aquarium
//           (gmod02's "Algen/Fisch-Kombizuchtbecken").
// The lift (record 1, `_LIFT`): where a ring-1 corridor ends at the core;
// a click plays `megaani ani\infotuer.gra`: the cabin arrives behind the
// shaft (frames 1..8), the door's halves part, down and up (9..17).

import * as THREE from 'three';
import { HANDS } from './hands.js';
import { KINDS } from './objects.js';
// (the eye of the camera a mesh is drawn for, from its matrix as three.js left it -- not getWorldPosition: in a headset
// that camera is an eye's, without a parent, its world matrix the rig's offset already in; getWorldPosition makes it
// again from its own position and drops the rig -- the whole view then drawn as if the rig stood at the origin: behind
// the Pier's door on the Steam Frame, the user's friend, 2026-12-31)
const eyeOf = (camera, out) => out.setFromMatrixPosition(camera.matrixWorld);
import { EYE, PIC } from './simple.js';
import { STARS } from './stars.js';
// (the statues' meshes -- 3.6 MB of data, half of the page's code: loaded beside the rest, not before it -- a static
// import held every module, and so the whole load, till it was in -- and waited for before any object is built:
// vr/main.js statuesReady, the user's)
export const STATUES = {};
export const statuesReady = import('./statues.js').then((m) => { Object.assign(STATUES, m.STATUES); });
import { PLANTS } from './plants.js';
import { layGlyphs } from '../shared/gamefont.js';
import { canvasTexture } from './textures.js';

const PX = PIC;                                   // pixels a metre on the wall 3.75 m ahead
const rowY = (row) => EYE + (56 - row) / PX;

const KIND = {
  // (gmod02's _AMPH1 is an 8-pixel strip of the plantation's own picture: left out, as objects.js does.)
  gmod02: { ...KINDS.gmod02, _ISCHE: 'pole', TUSSI: 'pole', _BLUM3: 'stand' },   // (_AQUA: its remake, aquaRemake)
  gmod01: { ...KINDS.gmod01 },
};
for (const set of Object.values(KIND)) for (const n of ['_TREPPO', '_TREPPU', '_TREPPOU']) set[n] = 'window';
// (some objects fitted to the Blender look's walls: `scale` round their
// middle, `bottom` metres over the floor, or `down` lower -- the info
// terminal on the middle block, its bottom by the block's, as the original's;
// the stairs' picture lower in its opening)
const FIT = { 'gmod01:_BLUM3': { scale: 0.8, bottom: 1.25 } };
for (const set of ['gmod01', 'gmod02']) for (const n of ['_TREPPO', '_TREPPU', '_TREPPOU']) FIT[`${set}:${n}`] = { down: 0.5 };
/** How an object stands (undefined: not shown). */
export const fixtureKind = (set, name) => KIND[set]?.[name];
/** Whether it wants a niche cut into the wall. */
export const wantsNiche = (set, name) => ['alcove', 'window'].includes(fixtureKind(set, name));

const unlit = new Map();
/** A picture's material: unlit, its transparent pixels cut. */
function pictureMaterial(tex) {
  if (unlit.has(tex)) return unlit.get(tex);
  tex.minFilter = THREE.NearestFilter;           // the original's pixels, crisp near and far
  tex.needsUpdate = true;
  const m = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  unlit.set(tex, m);
  return m;
}

// The poles built as cylinders, not their picture: `r` m round, each facet
// one of `ramp`'s palette entries by which way it faces -- the first facing
// the walls (across the corridor), the last along it (gmod02's _SEULE: its
// picture's columns 31 26 23 20 18, palette 1's cecece .. 757575 -- the user's)
const POLES = { 'gmod02:_SEULE': { r: 0.125, ramp: [31, 26, 23, 20, 18], back: -0.0375 } };   // (its middle at WALL_POLE, 1.35 m from the wall's back -- corridor.py)   // (back: m nearer the wall than a stand's -- the user's: 40 cm in, then 1.05 m out)
const poleMats = new Map();
function poleMesh(at, side, s, x0, height, pal, { r, ramp, back = 0 }, segments = 48) {
  const x = x0 + back;
  const pos = []; const col = [];
  const c = new THREE.Color();
  const pt = (a, y) => at(side(s + r * Math.cos(a)), y, x + r * Math.sin(a));   // (a 0: along the wall)
  for (let k = 0; k < segments; k++) {
    const a0 = (k / segments) * 2 * Math.PI; const a1 = ((k + 1) / segments) * 2 * Math.PI;
    const off = Math.acos(Math.abs(Math.sin((a0 + a1) / 2)));   // (0 facing the walls, pi/2 along the corridor:
    const e = ramp[Math.min(ramp.length - 1, Math.floor((off / (Math.PI / 2)) * ramp.length))];   // the shades in equal turns)
    c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace);
    const q = [pt(a0, 0), pt(a1, 0), pt(a1, height), pt(a0, 0), pt(a1, height), pt(a0, height)];
    for (const v of q) { pos.push(...v); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (!poleMats.has('m')) {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    poleMats.set('m', m);
  }
  return new THREE.Mesh(g, poleMats.get('m'));
}

// What is turned from its front picture, not shown as its picture: a body
// of revolution, each pixel row a ring as wide as the row, down to the floor
// from its last; each facet the row's colour at the column its facing gives
// -- the picture's middle column facing the walls (across the corridor, as the
// picture faces you), its edges along it: fixed, not by where you look from
// (gmod02's _FEUER, "Eine heisse Sache": a glass tube of fire on a rod -- the user's)
// (what of its picture is the floor behind it, left in by the backdrop's cut:
// `drop` its rows' (cel rows [from, to)) pixels of those entries -- the
// floor's checkerboard by the base -- from `rod` on only its columns, and
// only `cols` at all: its last the wall's)
// (`scale` all of it; `dome` from that cel row to the rod a half sphere as
// wide as the row above it, its flat side up -- its rows' colours down it;
// `rodScale` the rod that much of its length in the picture, `rodPlus` m
// longer; `out` m further
// from the wall than a stand -- the user's)
const LATHES = { 'gmod02:_FEUER': { cols: [0, 29], drop: { rows: [80, 88], entries: [99, 101] }, rod: { from: 88, cols: [12, 17] },
  scale: 1.25, dome: 73, rodScale: 0.5, rodPlus: 0.10, out: 0.10, bodyWidth: 0.5, bodyHeight: 1.5,   // (the tube and its dome 0.5 m
  // across, the tube 1.5 m high -- the user's)
    rodWidth: 0.08, rodPaint: [[0.14, 9, 107], [0.40, 107, 102], [0.30, 107, 28], [0.16, 107, 102]],
    // (its fire rows a glass tube and fire in it -- fireTube, the user's: ramp the picture's fire entries, coolest first)
    fire: { rows: [9, 74], ramp: [68, 70, 73, 76, 78, 81, 84, 86, 94, 95], steps: 40, speed: 1.2, bright: 0.75, embers: 14,
      glass: { colour: 0xd8eef0, opacity: 0.04, edge: 0.35 }, pixel: 0.02, capDark: 0.75, size: 0.12, reach: 2 } },   // (reach: its flames twice as high, the tube as it was, cut at its cap -- the user's; stretch: n would make the tube's fire rows n times as tall)   // (its rod 8 cm, painted
  // as the original's: a dark top with a grey line, then grey with a light line, lightest a third of the way down)
  // (gmod01's _TEIL1, "Ein mobiler Ionisator": from its side view, which
  // shows all of it -- the front's cut off under the second ball, its rows
  // not the side's -- `side.cols` its columns (the rest the wall), a side
  // pixel `side.match` [front px, side px] of the front's (the head's width
  // in each); smooth: the rows joined by slopes -- a droplet's head, two
  // balls on the pole, a low cone of a base -- the user's)
  // (`base`: its rows from `from` on a cylinder `cyl` m high, then a cone `cone` m up to the pole,
  // as wide as their widest; `out` m further from the wall than a stand -- the user's)
  // (`head`: its widest row over the rows before `head` its top a half sphere as wide; `taller` m more than its
  // side view gives, the base kept; `headScale` the head's rows that much as wide; `poleUp` m more pole
  // between the base and the first ball; `turn` its colours that many degrees round, counter-clockwise
  // seen from above -- the user's)
  'gmod01:_TEIL1': { side: { cols: [0, 14], match: [21, 13], base: { from: 45, cyl: 0.05, cone: 0.05 }, head: 15, headScale: 0.85, taller: 0.20, poleUp: 0.20, turn: 90 }, out: 0.25 } };
LATHES['gmod02:_TEIL1'] = LATHES['gmod01:_TEIL1'];   // (gmod02's the same pictures, pixel for pixel)
/** A blended pass faded with the corridor's distance toward its blend's neutral -- `on` 'vec3(0.0)' for one added (a
 *  glow: far off, nothing added), 'vec3(1.0)' for one multiplied (a filter: far off, all let through) -- not toward the
 *  fog's grey, as three.js's fog mixes whatever the blending: a far glow added grey (docs/pitfalls.md). The page's fog
 *  chunk, its fog colour swapped; the program its own (the material's key and the colour). */
function fogToward(mat, on = 'vec3(0.0)') {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    before?.call(mat, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', THREE.ShaderChunk.fog_fragment.replace(/fogColor/g, on));
  };
  mat.customProgramCacheKey = () => `${key}|fog:${on}`;
  return mat;
}

/**
 * The fire tube's glass and the fire in it (the user's): `R` its radius, `yb`..`yt` its height, `P2` its frame (u along,
 * y up, v out, its axis at u = v = 0). The fire a volume -- each pixel's ray through the cylinder (its far side drawn,
 * once a pixel), flames of rising noise, hottest low down, coloured by heat through the picture's own fire entries
 * (`ramp`, coolest first), with embers drifting up -- only adding light; the glass round it faint, brighter at its edges.
 */
function fireTube(P2, R, yb, yt, pal, F) {
  const o = new THREE.Vector3(...P2(0, 0, 0)); const ax = (u, y, v) => new THREE.Vector3(...P2(u, y, v)).sub(o);
  const toObj = new THREE.Matrix4().makeBasis(ax(1, 0, 0), ax(0, 1, 0), ax(0, 0, 1)).setPosition(o);
  const col = (e) => new THREE.Color().setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace);
  const h = yt - yb;
  const U = { fTime: { value: 0 }, fCam: { value: new THREE.Vector3() }, fR: { value: R * 0.97 }, fYb: { value: yb }, fYt: { value: yt },
    fRamp: { value: F.ramp.map(col) } };
  const NR = F.ramp.length, NE = F.embers ?? 0;
  const mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    before?.call(mat, shader, renderer);
    Object.assign(shader.uniforms, U);
    shader.vertexShader = 'varying vec3 vFL;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFL = transformed;');
    shader.fragmentShader = `varying vec3 vFL; uniform float fTime; uniform vec3 fCam; uniform float fR; uniform float fYb; uniform float fYt; uniform vec3 fRamp[${NR}];
      float fh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float fn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(fh(i), fh(i + vec3(1,0,0)), f.x), mix(fh(i + vec3(0,1,0)), fh(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(fh(i + vec3(0,0,1)), fh(i + vec3(1,0,1)), f.x), mix(fh(i + vec3(0,1,1)), fh(i + vec3(1,1,1)), f.x), f.y), f.z); }
      vec3 ramp(float t) { float x = clamp(t, 0.0, 0.9999) * ${NR - 1}.0; int k = int(x); vec3 a = fRamp[0], b = fRamp[0];
        for (int j = 0; j < ${NR}; j++) { if (j == k) a = fRamp[j]; if (j == k + 1) b = fRamp[j]; } return mix(a, b, fract(x)); }
      \n` + shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
      {
        vec3 ro = fCam; vec3 pS = ${F.pixel ? `(floor(vFL / ${F.pixel.toFixed(3)}) + 0.5) * ${F.pixel.toFixed(3)}` : 'vFL'};   // (pixel: its
        // ray to the middle of the cell of that grid the far side is in -- 2 cm blocks, as the aquarium's: the user's)
        vec3 rd = normalize(pS - ro);
        // (the cylinder round y, radius fR: where the ray is in it, and in its height)
        float a = dot(rd.xz, rd.xz), b = dot(ro.xz, rd.xz), c = dot(ro.xz, ro.xz) - fR * fR, disc = b * b - a * c;
        if (disc <= 0.0 || a < 1e-6) discard;
        float sq = sqrt(disc); float t0 = (-b - sq) / a, t1 = (-b + sq) / a;
        float ty0 = (fYb - ro.y) / rd.y, ty1 = (fYt - ro.y) / rd.y; if (ty0 > ty1) { float tt = ty0; ty0 = ty1; ty1 = tt; }
        t0 = max(max(t0, ty0), 0.0); t1 = min(t1, ty1); if (t1 <= t0) discard;
        vec3 acc = vec3(0.0); float ds = (t1 - t0) / ${F.steps}.0;
        for (int s = 0; s < ${F.steps}; s++) {
          vec3 q = ro + rd * (t0 + (float(s) + 0.5) * ds);
          float hh = (q.y - fYb) / (fYt - fYb) / ${(F.reach ?? 1).toFixed(2)}; float d = length(q.xz) / fR;   // (reach: its flames that many times as high, cut at the cap -- the user's)
          vec3 nq = vec3(q.x * 9.0, q.y * 4.0 - fTime * ${F.speed.toFixed(2)}, q.z * 9.0);
          float n = fn(nq) * 0.55 + fn(nq * 2.1 + 3.0) * 0.3 + fn(nq * 4.3 + 7.0) * 0.15;   // (the flames' turbulence, rising)
          float flame = smoothstep(0.0, 0.35, n - 0.25 + ${(F.size ?? 0).toFixed(2)} - hh * ${(0.55 * (1 - (F.size ?? 0))).toFixed(3)} - d * d * ${(0.55 * (1 - (F.size ?? 0))).toFixed(3)});   // (thinner up,
          // and at the glass; size: bigger, higher and wider -- the user's)
          float heat = clamp(flame * (1.15 - hh * 0.9), 0.0, 1.0);                         // (hottest low down)
          acc += ramp(heat) * flame * ${F.bright.toFixed(2)} * ds / 0.03;
        }
        // (its embers: sparks rising, each its own place and pace, fading as they go -- the nearest of the ray to each)
        for (int k = 0; k < ${NE}; k++) {
          float fk = float(k); float u = fract(fh(vec3(fk, 1.0, 0.0)) + fTime * (0.08 + 0.10 * fh(vec3(fk, 2.0, 0.0))));
          float an = 6.2832 * fh(vec3(fk, 3.0, 0.0)) + fTime * 0.7 + fk; float rr = fR * (0.15 + 0.6 * fh(vec3(fk, 4.0, 0.0)));
          vec3 e = vec3(cos(an) * rr, fYb + (fYt - fYb) * (0.15 + 0.85 * u), sin(an) * rr);
          vec3 w = e - ro; float tc = dot(w, rd); if (tc < t0 - 0.05 || tc > t1 + 0.05) continue;
          float dd = length(w - rd * tc);
          acc += ramp(0.9 - 0.6 * u) * smoothstep(0.012, 0.0, dd) * (1.0 - u) * 1.5;
        }
        gl_FragColor = vec4(acc, 1.0);
      }`);
  };
  mat.customProgramCacheKey = () => 'fireTube';
  fogToward(mat);   // (its light added: far off, none -- not grey)
  const cyl = new THREE.CylinderGeometry(R, R, h, 48, 1, false); cyl.translate(0, (yb + yt) / 2, 0);
  const fireMesh = new THREE.Mesh(cyl, mat); fireMesh.matrixAutoUpdate = false; fireMesh.matrix.copy(toObj);
  fireMesh.frustumCulled = false; fireMesh.renderOrder = 1;
  const inv = new THREE.Matrix4(); const t0 = performance.now();
  fireMesh.onBeforeRender = (renderer, scene, camera) => {
    U.fTime.value = (performance.now() - t0) / 1000;
    eyeOf(camera, U.fCam.value).applyMatrix4(inv.copy(fireMesh.matrixWorld).invert());
  };
  return [fireMesh, glassTube(P2, R, yb, yt, F.glass, 'fireGlass')];
}

/** A glass tube, open, `R` m round, from yb to yt in P2's frame (along, up, out: its axis at u = v = 0): faint,
 *  brighter where it is seen edge on -- G { colour, opacity, edge }; `key` its program's. */
function glassTube(P2, R, yb, yt, G, key) {
  const o = new THREE.Vector3(...P2(0, 0, 0)); const ax = (u, y, v) => new THREE.Vector3(...P2(u, y, v)).sub(o);
  const toObj = new THREE.Matrix4().makeBasis(ax(1, 0, 0), ax(0, 1, 0), ax(0, 0, 1)).setPosition(o);
  const gmat = new THREE.MeshBasicMaterial({ color: G.colour, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const gb = gmat.onBeforeCompile;
  gmat.onBeforeCompile = (shader, renderer) => {
    gb?.call(gmat, shader, renderer);
    shader.vertexShader = 'varying vec3 vGN; varying vec3 vGV;\n' + shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n  vGN = normalize(normalMatrix * normal); vGV = -mvPosition.xyz;');
    shader.fragmentShader = 'varying vec3 vGN; varying vec3 vGV;\n' + shader.fragmentShader.replace('#include <colorspace_fragment>',
      `#include <colorspace_fragment>
      { float fr = pow(1.0 - abs(dot(normalize(vGN), normalize(vGV))), 3.0); gl_FragColor.a = ${G.opacity.toFixed(3)} + ${G.edge.toFixed(3)} * fr; }`);
  };
  gmat.customProgramCacheKey = () => key;
  const tube = new THREE.CylinderGeometry(R, R, yt - yb, 48, 1, true); tube.translate(0, (yb + yt) / 2, 0);
  const glass = new THREE.Mesh(tube, gmat); glass.matrixAutoUpdate = false; glass.matrix.copy(toObj); glass.frustumCulled = false; glass.renderOrder = 2;
  return glass;
}

function latheMesh(at, side, t, s0, s1, y0, y1, x0, raw, { cols, drop, rod, scale = 1, dome, rodScale = 1, rodPlus = 0, out = 0, bodyWidth, bodyHeight, rodWidth, rodPaint, fire } = {}, segments = 48) {
  const x = x0 - out;
  const { w, h } = t;
  const px = t.tex.image.getContext('2d').getImageData(0, 0, w, h).data;
  // (raw: its cel's entries, uncropped -- t.left, t.top its crop)
  const rawAt = (y, c) => raw.raw[(y + t.top) * raw.w + c + t.left];
  const kept = (y, c) => {
    if (!px[(y * w + c) * 4 + 3]) return false;
    const Y = y + t.top; const C = c + t.left;
    if (drop && Y >= drop.rows[0] && Y < drop.rows[1] && drop.entries.includes(rawAt(y, c))) return false;
    if (rod && Y >= rod.from && (C < rod.cols[0] || C >= rod.cols[1])) return false;
    if (cols && (C < cols[0] || C >= cols[1])) return false;
    return true;
  };
  const spans = [];
  for (let y = 0; y < h; y++) {
    let a = -1; let b = -1;
    for (let c = 0; c < w; c++) if (kept(y, c)) { if (a < 0) a = c; b = c; }
    spans.push(a < 0 ? null : [a, b + 1]);
  }
  const mids = spans.filter(Boolean).map(([a, b]) => (a + b) / 2).sort((p, q) => p - q);
  const cx = mids[mids.length >> 1];               // (the axis: the rows' middles' median)
  const mx = (s1 - s0) / w; const my = (y1 - y0) / h;
  const axis = s0 + cx * mx;
  const pos = []; const col = [];
  const c = new THREE.Color();
  const colourAt = (y, k) => {                     // (row y's pixel k, or its nearest opaque one)
    const [a, b] = spans[y];
    k = Math.max(a, Math.min(b - 1, k));
    for (let d = 0; d < w; d++) for (const kk of [k - d, k + d]) {
      if (kk < a || kk >= b || !kept(y, kk)) continue;
      const i = (y * w + kk) * 4;
      return c.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, THREE.SRGBColorSpace);
    }
    return c.setRGB(0, 0, 0);
  };
  const pt = (r, ang, yy) => at(side(axis + r * Math.cos(ang)), yy, x + r * Math.sin(ang));
  const quad = (p, cc) => { for (const v of [p[0], p[1], p[2], p[0], p[2], p[3]]) { pos.push(...v); col.push(cc.r, cc.g, cc.b); } };
  // (laid from the floor up: the rod, the dome on it, the rows above the dome
  // on that -- all `scale` times the picture's size, the rod `rodScale` its length)
  const all = spans.map((sp, y) => sp && { y, r: Math.max(cx - sp[0], sp[1] - cx) * mx * scale }).filter(Boolean);
  const T = t.top;                                 // (cel rows: the crop's + T)
  const rodRow = rod ? all.find((r) => r.y + T >= rod.from) : all[all.length - 1];
  const body = all.filter((r) => r.y + T < (dome ?? (rod ? rod.from : Infinity)));
  const domeRows = dome === undefined ? [] : all.filter((r) => r.y + T >= dome && r.y < rodRow.y);
  const rodLen = Math.max(0, (y1 - (rodRow.y * my)) * rodScale + rodPlus);   // (the picture's rod: from its first row to the floor)
  if (bodyWidth) {                                  // (the tube and the dome that wide across, its rod as it was)
    const k = bodyWidth / 2 / Math.max(...body.map((r) => r.r));
    for (const r of [...body, ...domeRows]) r.r *= k;
  }
  const R = body[body.length - 1].r;
  const rodR = rodWidth ? rodWidth / 2 : rodRow.r;
  const facing = (row, am) => {                    // (row's pixel for a facet facing am)
    const [a, b] = spans[row];
    const off = Math.acos(Math.abs(Math.sin(am))) / (Math.PI / 2);   // (0 facing the walls, 1 along the corridor)
    return colourAt(row, Math.floor(Math.cos(am) >= 0 ? cx + off * (b - cx) : cx - off * (cx - a))).clone();
  };
  const ring = (row, rA, yA, rB, yB) => {          // (a band round it from (rA, yA) to (rB, yB), row's colours)
    for (let k = 0; k < segments; k++) {
      const a0 = (k / segments) * 2 * Math.PI; const a1 = ((k + 1) / segments) * 2 * Math.PI;
      quad([pt(rA, a0, yA), pt(rA, a1, yA), pt(rB, a1, yB), pt(rB, a0, yB)], facing(row, (a0 + a1) / 2));
    }
  };
  // the rod, its top inside the dome
  const th0 = Math.asin(Math.min(1, rodR / R));
  const yc = rodLen + R * Math.cos(th0);            // (the dome's middle: its flat side, the tube's bottom)
  if (rodPaint) {                                  // (its own paint, as the original's rod: from its top down
    // rodPaint's bands [share, side, middle], the middle the line facing the walls, the sides the rest)
    const pal = raw.pal; let z1 = rodLen + 1e-3;
    for (const [share, sideE, midE] of rodPaint) {
      const z0 = Math.max(0, z1 - share * (rodLen + 1e-3));
      for (let k = 0; k < segments; k++) {
        const a0 = (k / segments) * 2 * Math.PI; const a1 = ((k + 1) / segments) * 2 * Math.PI; const am = (a0 + a1) / 2;
        const e = Math.abs(Math.cos(am)) < 0.38 ? midE : sideE;   // (facing the walls: its middle line)
        const cc = c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace).clone();
        quad([pt(rodR, a0, z0), pt(rodR, a1, z0), pt(rodR, a1, z1), pt(rodR, a0, z1)], cc);
      }
      z1 = z0;
    }
  } else ring(rodRow.y, rodR, 0, rodR, rodLen + 1e-3);
  // the dome: from the rod out to the tube's width, its rows' colours down it (the last nearest the rod)
  const n = 12;
  for (let i = 0; i < n; i++) {
    const ta = th0 + ((Math.PI / 2 - th0) * i) / n; const tb = th0 + ((Math.PI / 2 - th0) * (i + 1)) / n;
    const row = domeRows.length ? domeRows[Math.min(domeRows.length - 1, Math.floor(((n - 1 - i) / n) * domeRows.length))].y : body[body.length - 1].y;
    ring(row, R * Math.sin(ta), yc - R * Math.cos(ta), R * Math.sin(tb), yc - R * Math.cos(tb));
  }
  // the body, its last row on the dome's flat side, up
  const rh = bodyHeight ? bodyHeight / body.length : my * scale;   // (its rows: the tube bodyHeight m high)
  // (`fire.stretch`: its fire's rows that many times as high, the caps as they are -- the user's)
  const isFireRow = (row) => fire && row.y + T >= fire.rows[0] && row.y + T < fire.rows[1];
  const rowH = body.map((row) => rh * (isFireRow(row) ? (fire.stretch ?? 1) : 1));
  const botOf = []; { let y = yc; for (let i = body.length - 1; i >= 0; i--) { botOf[i] = y; y += rowH[i]; } }
  let fireLo = Infinity, fireHi = -Infinity, fireR = 0;   // (fire: its rows not rings -- glass, the fire in it: fireTube)
  body.forEach((row, i) => {
    const bot = botOf[i]; const top = bot + rowH[i];
    if (fire && row.y + T >= fire.rows[0] && row.y + T < fire.rows[1]) { fireLo = Math.min(fireLo, bot); fireHi = Math.max(fireHi, top); fireR = Math.max(fireR, row.r); return; }
    if (fire?.capDark && row.y + T < fire.rows[0]) {   // (the cap over the fire: darker -- the user's)
      const keep = col.length; ring(row.y, row.r, bot, row.r, top); for (let q = keep; q < col.length; q++) col[q] *= fire.capDark;
    } else ring(row.y, row.r, bot, row.r, top);
    const above = body[i - 1]; const r2 = above && above.y === row.y - 1 ? above.r : 0;   // (the step up, flat; the top a disc)
    if (Math.abs(r2 - row.r) > 1e-6) {
      const cc = colourAt(row.r > r2 ? row.y : above.y, Math.floor(cx)).clone();
      for (let k = 0; k < segments; k++) {
        const a0 = (k / segments) * 2 * Math.PI; const a1 = ((k + 1) / segments) * 2 * Math.PI;
        quad([pt(r2, a0, top), pt(r2, a1, top), pt(row.r, a1, top), pt(row.r, a0, top)], cc);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const lathe = new THREE.Mesh(g, poleMaterial());
  if (!fire || !(fireHi > fireLo)) return lathe;
  const grp = new THREE.Group(); grp.add(lathe);
  const P2 = (u, yy, v) => at(side(axis + u), yy, x + v);   // (its frame: along, up, out -- its axis at u = v = 0)
  grp.add(...fireTube(P2, fireR, fireLo, fireHi, raw.pal, fire));
  return grp;
}
// A body turned from its side view (LATHES' `side`): each row of the
// object's columns a ring at the row's middle, the next joined by a slope,
// its top rounded off, its bottom row on the floor; the colours the row's,
// by facing (as latheMesh's). `s` its axis along the wall, `x` out from it,
// `fpx` the front view's pixel there (m).
function sideLathe(at, side, cels, name, s, x0, fpx, { side: { cols, match, base, head, headScale = 1, taller = 0, poleUp = 0, turn = 0 }, out = 0 }, segments = 48) {
  const x = x0 - out;
  const m = cels.mask(name, 'R', false);
  let px = fpx * (match[0] / match[1]);            // (a side pixel, m)
  const pal = cels.pal;
  const kept = (y, c) => c >= cols[0] && c < cols[1] && c < m.w && m.keep[y * m.w + c];
  const rows = [];
  for (let y = 0; y < m.h; y++) {
    let a = -1; let b = -1;
    for (let c = 0; c < m.w; c++) if (kept(y, c)) { if (a < 0) a = c; b = c; }
    if (a >= 0) rows.push({ y, a, b: b + 1 });
  }
  const mids = rows.map((r) => (r.a + r.b) / 2).sort((p, q) => p - q);
  const cx = mids[mids.length >> 1];
  // (a row: its run of pixels round the axis alone -- not a stray one off it, a disc)
  for (const r of rows) {
    let k = Math.floor(cx);
    for (let d = 0; d < m.w && !kept(r.y, k); d++) k = kept(r.y, Math.floor(cx) - d) ? Math.floor(cx) - d : Math.floor(cx) + d;
    let a = k; let b = k + 1;
    while (kept(r.y, a - 1)) a--;
    while (kept(r.y, b)) b++;
    r.a = a; r.b = b;
  }
  const foot = base ? rows.filter((r) => r.y >= base.from) : [];
  if (base) rows.splice(rows.length - foot.length);
  const lift = base ? base.cyl + base.cone : 0;    // (the base's height: what is above it on it)
  const last = rows[rows.length - 1].y;
  if (taller) px *= ((rows.length * px) + taller) / (rows.length * px);   // (all of it larger, the base as it is)
  for (const r of [...rows, ...foot]) r.r = Math.max(cx - r.a, r.b - cx) * px * (head && r.y < head ? headScale : 1);
  rows.forEach((r) => { r.at = lift + poleUp + (last - r.y + 0.5) * px; });
  if (!base) rows[rows.length - 1].at = 0;         // (its bottom on the floor)
  const pos = []; const col = [];
  const c = new THREE.Color();
  const colourAt = (row, k) => {
    k = Math.max(row.a, Math.min(row.b - 1, k));
    for (let d = 0; d < m.w; d++) for (const kk of [k - d, k + d]) {
      if (!kept(row.y, kk)) continue;
      const e = m.raw[row.y * m.w + kk];
      return c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace).clone();
    }
    return c.setRGB(0, 0, 0).clone();
  };
  const pt = (r, ang, yy) => at(side(s + r * Math.cos(ang)), yy, x + r * Math.sin(ang));
  const band = (row, rA, yA, rB, yB) => {
    for (let k = 0; k < segments; k++) {
      const a0 = (k / segments) * 2 * Math.PI; const a1 = ((k + 1) / segments) * 2 * Math.PI;
      const am = (a0 + a1) / 2 - (side(1) * turn * Math.PI) / 180;   // (its colours turned: by the wall's side, seen from above)
      const off = Math.acos(Math.abs(Math.sin(am))) / (Math.PI / 2);   // (0 facing the walls, 1 along the corridor)
      const cc = colourAt(row, Math.floor(Math.cos(am) >= 0 ? cx + off * (row.b - cx) : cx - off * (cx - row.a)));
      for (const v of [pt(rA, a0, yA), pt(rA, a1, yA), pt(rB, a1, yB), pt(rA, a0, yA), pt(rB, a1, yB), pt(rB, a0, yB)]) { pos.push(...v); col.push(cc.r, cc.g, cc.b); }
    }
  };
  if (head) {                                      // (its top: a half sphere on its widest row, the rows over it its colours)
    const top = rows.filter((r) => r.y < head);
    const wide = top.reduce((w, r) => (r.r > w.r ? r : w), top[0]);
    const over = top.filter((r) => r.y < wide.y);
    rows.splice(0, over.length);
    const n = 12;
    for (let i = 0; i < n; i++) {
      const ta = (i / n) * (Math.PI / 2); const tb = ((i + 1) / n) * (Math.PI / 2);
      const row = over.length ? over[Math.min(over.length - 1, Math.floor((1 - (i + 0.5) / n) * over.length))] : wide;
      band(row, wide.r * Math.cos(ta), wide.at + wide.r * Math.sin(ta), wide.r * Math.cos(tb), wide.at + wide.r * Math.sin(tb));
    }
  } else {
    const top = rows[0];
    const n = 4;                                   // (its top: a quarter of an ellipse, half a row high)
    for (let i = 0; i < n; i++) {
      const ta = (i / n) * (Math.PI / 2); const tb = ((i + 1) / n) * (Math.PI / 2);
      band(top, top.r * Math.cos(ta), top.at + 0.5 * px * Math.sin(ta), top.r * Math.cos(tb), top.at + 0.5 * px * Math.sin(tb));
    }
  }
  for (let i = 0; i + 1 < rows.length; i++) band(rows[i], rows[i].r, rows[i].at, rows[i + 1].r, rows[i + 1].at);
  if (base) {                                      // (the pole down to the base; the base: a cylinder, a cone on it)
    const pole = rows[rows.length - 1];
    const wide = foot.reduce((w, r) => (r.r > w.r ? r : w), foot[0]);
    band(pole, pole.r, pole.at, pole.r, lift);
    band(foot[0], pole.r, lift, wide.r, base.cyl);
    band(wide, wide.r, base.cyl, wide.r, 0);
    band(wide, 0, base.cyl + base.cone, pole.r, base.cyl + base.cone);   // (the cone's top, under the pole: closed)
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, poleMaterial());
}
function poleMaterial(side = THREE.DoubleSide) {
  const key = `m${side}`;
  if (!poleMats.has(key)) {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side });
    poleMats.set(key, m);
  }
  return poleMats.get(key);
}

/** A picture on a box on the wall (the Blender scene's, vr/demo.js SCENE_PIECES `block`): `w` m
 *  along it, its middle the wall's, `h` m high from `bottom` m over the floor, `d` m deep -- its back on
 *  the blocks' surface where it comes nearest over `face` (heights; its own) -- `out` m off it; on its
 *  front `picture`'s front view, whole (its frame painted on it); its edges the frame's colours
 *  (`edge`: top, sides and bottom, back -- palette entries), on `struts` into the wall (`metal`: their
 *  upper and lower halves). */
export function makeBlock(at, opts, cels, { w, h, d, bottom, out = 0, face = [bottom, bottom + h], picture, picCrop,
  edge = { top: 120, sides: 116, back: 115 }, struts, metal = { upper: 103, lower: 14 } }) {
  const pal = cels.pal;
  const side = facing(at);
  let x = opts.wall;
  for (let k = 0; k <= 8; k++) x = Math.min(x, opts.surfaceAt(face[0] + ((face[1] - face[0]) * k) / 8));
  x -= out;                                      // (`out` m off it, toward the corridor)
  const pos = []; const col = []; const c = new THREE.Color();
  const P = (s, y, xx) => at(side(s), y, xx);
  const quad = (q, e) => {
    if (e === null) return;
    c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace);
    for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  // (a box: xb its back, toward the wall; xf its front -- each face its entry, null: none)
  const box = (s0, s1, y0, y1, xb, xf, { front = null, top, bottom: under = top, left, right = left, back = null }) => {
    quad([P(s0, y0, xf), P(s1, y0, xf), P(s1, y1, xf), P(s0, y1, xf)], front);
    quad([P(s0, y1, xf), P(s1, y1, xf), P(s1, y1, xb), P(s0, y1, xb)], top);
    quad([P(s0, y0, xb), P(s1, y0, xb), P(s1, y0, xf), P(s0, y0, xf)], under);
    quad([P(s0, y0, xb), P(s0, y0, xf), P(s0, y1, xf), P(s0, y1, xb)], left);
    quad([P(s1, y0, xf), P(s1, y0, xb), P(s1, y1, xb), P(s1, y1, xf)], right);
    quad([P(s1, y0, xb), P(s0, y0, xb), P(s0, y1, xb), P(s1, y1, xb)], back);
  };
  const s0 = -w / 2; const s1 = w / 2; const y0 = bottom; const y1 = bottom + h; const xf = x - d;
  box(s0, s1, y0, y1, x, xf, { top: edge.top, bottom: edge.sides, left: edge.sides, back: edge.back });
  // (its struts: square, from its back into the wall -- at `at` m over the floor, `size` m across,
  // `len` m long, `apart` m between their middles, about its middle)
  // (each strut two halves, its upper `metal.upper` (103, the middle block's blue), its lower `metal.lower` (14, the top strip's grey) -- the user's)
  if (struts) for (const y of [struts.at].flat()) for (const m of [-struts.apart / 2, struts.apart / 2]) {   // (`at`: one height, or several)
    const half = struts.size / 2;
    box(m - half, m + half, y + half, y + struts.size, x + struts.len, x, { top: metal.upper, bottom: null, left: metal.upper });
    box(m - half, m + half, y, y + half, x + struts.len, x, { top: null, bottom: metal.lower, left: metal.lower });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g, poleMaterial()));
  const t = picture && cels.front(picture, false);   // (its front view, whole: no backdrop taken away)
  if (t) {                                       // (its cel's last column and row empty: left out -- 73 x 50 of 74 x 51)
    const q = quadMesh([P(s0, y0, xf - 0.001), P(s1, y0, xf - 0.001), P(s1, y1, xf - 0.001), P(s0, y1, xf - 0.001)], pictureMaterial(t.tex));
    const u1 = (t.w - (picCrop?.right ?? 0)) / t.w; const v0 = (picCrop?.bottom ?? 0) / t.h;
    q.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, u1, v0, u1, 1, 0, 1], 2));
    grp.add(q);
  }
  else quad([P(s0, y0, xf), P(s1, y0, xf), P(s1, y1, xf), P(s0, y1, xf)], edge.sides);
  grp.userData.block = true;
  return grp;
}

// The plantation's window (gmod02's _AMPH1 facing out: corridor.py make_plantation, PLANT_ROOM): its
// glass, at the room's back, painted with the view out of the tower -- by each pixel's ray from the eye,
// as if infinitely far: a sky, the sun, the sea far below with its waves (moving), the sun's glitter on
// it, haze toward the horizon -- the user's: a realistic ocean, not the original's bands.
const PLANT_ROOM = { hw: 3.35, depth: 1.2, up: 0.30, front: 0.061, window: { hw: 2.85, bottom: 0.80, top: 0.35, glass: 0.25 } };   // (window: corridor.py PLANT_WINDOW)   // (m: corridor.py PLANT_ROOM; the room's
// front that far behind the wall's back)
const OCEAN = { stars: { value: null }, lst: { value: 0 }, lat: { value: 41.25 * Math.PI / 180 }, turn: { value: 0 }, time: { value: 0 }, sun: { value: new THREE.Vector3(0, 0.5, 0.86) }, moon: { value: new THREE.Vector3(0, -1, 0) }, above: { value: 600.0 }, seaShift: { value: new THREE.Vector2() },
  aSky: { value: 0 }, aHazeCol: { value: new THREE.Color() }, calm: { value: 0 }, surface: { value: 0 }, starRefl: { value: 1 } };   // (the Erlebniswelt's haze, the calm water's: none -- set, not left out: the shader's program is shared, a sea without them kept the last landing's, a glow under you, the user's)   // (sun, moon: in the
// world, for the window drawn now; above: the sea that far below the eye, by its floor -- makeOcean)
// (the stars mirrored in the sea: each pixel's wavelets mirror another bit of the sky, the stars in it flickering from
// frame to frame -- noisy, the more as the eye moves over it, the start menu's drift sideways: damped there, `still` of
// them as the eye stands, `moving` as it moves `fast` m/s or more (over the sea: its shift with it) -- the user's)
const STAR_REFL = { still: 0.5, moving: 0.12, slow: 0.3, fast: 3 };
const seaMove = { at: 0, x: 0, z: 0, v: 0 }, seaEye = new THREE.Vector3();
function trackSea(camera) {
  const now = performance.now(), dt = (now - seaMove.at) / 1000;
  if (!camera || dt < 0.03) return;   // (once a frame or so: the windows', the outlook's, the reflections' renders alike)
  eyeOf(camera, seaEye);
  const x = seaEye.x + OCEAN.seaShift.value.x, z = seaEye.z + OCEAN.seaShift.value.y;
  if (dt < 0.5) seaMove.v += (Math.hypot(x - seaMove.x, z - seaMove.z) / dt - seaMove.v) * Math.min(1, dt * 4);
  else seaMove.v = 0;
  Object.assign(seaMove, { at: now, x, z });
  const S = STAR_REFL, k = THREE.MathUtils.smoothstep(seaMove.v, S.slow, S.fast);
  OCEAN.starRefl.value = S.still + (S.moving - S.still) * k;
}
// The sun where it is now, over the tower -- in the North Pacific, some 1600 km off the coast at Cape Mendocino (41.25
// N, 141.75 W: on midsummer's day its sun rises at 7 and sets at 22 o'clock, as the original's tint by the hour has it,
// vr/hourtint.js -- the user's; it was off Big Sur, 36.3 N 121.8 W), the
// real time (?sunhour=H: that hour there instead, for trying) -- by the NOAA's short formulas: its
// elevation and its compass bearing (from north, clockwise). At night it is under the horizon.
const TOWER_AT = { lat: 41.25, lon: -141.75 };   // (OCEAN.lat the same latitude: the stars' turn)
// (the hour there: the game's clock (vr/main.js skyFromClock), or ?sunhour=H held -- SUN.hour, null: now)
export const SUN = { hour: new URLSearchParams(location.search).get('sunhour') };
// (the sky's day: 21 June 1985, midsummer -- its day there from 7 to 22 o'clock, the original's (it was 1 March, the
// game's spring: the user's) -- at the time of day there now, or the slider's)
const SKY_DAY = Date.UTC(1985, 5, 21);
function skyTime() {
  const ca = new Date(Date.now() - 7 * 3600e3);       // (PDT: UTC-7 -- June 1985's summer time)
  const hour = SUN.hour !== null ? Number(SUN.hour) : ca.getUTCHours() + ca.getUTCMinutes() / 60 + ca.getUTCSeconds() / 3600;
  return SKY_DAY + (hour + 7) * 3600e3;
}
function sunNow() {
  const rad = Math.PI / 180;
  const now = skyTime();
  const n = now / 86400000 + 2440587.5 - 2451545.0;   // (days since J2000)
  const g = (357.529 + 0.98560028 * n) * rad; const q = 280.459 + 0.98564736 * n;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad; const e = (23.439 - 0.00000036 * n) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)); const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const H = (gmst * 15 + TOWER_AT.lon) * rad - ra; const phi = TOWER_AT.lat * rad;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H));
  return { el, az };
}
// The moon the same way (low precision: its main terms -- a fraction of a degree): elevation, bearing;
// its phase the shader's, lit from the sun.
// (the local sidereal time there, rad: the stars' turn)
function lstNow() {
  const n = skyTime() / 86400000 + 2440587.5 - 2451545.0;
  return (((18.697374558 + 24.06570982441908 * n) % 24) * 15 + TOWER_AT.lon) * Math.PI / 180;
}
// (the stars as a texture, by right ascension (u) and declination (v): each a small spot, brighter and larger by its
// magnitude, its colour by its temperature)
let starTex = null;
function starTexture() {
  if (starTex) return starTex;
  const W = 4096, H = 2048;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const tint = (k) => k > 9000 ? [170, 191, 255] : k > 7000 ? [202, 215, 255] : k > 5800 ? [248, 247, 255] : k > 5000 ? [255, 244, 234]
    : k > 4000 ? [255, 210, 161] : [255, 180, 120];
  for (let i = 0; i < STARS.length; i += 4) {
    const ra = STARS[i] / 1e4, dec = STARS[i + 1] / 1e4, mag = STARS[i + 2] / 100, k = STARS[i + 3] * 10;
    const b = Math.min(1, Math.pow(10, -0.4 * (mag - 1.0)));   // (brightness: 1 for the brightest)
    const x = (ra / (2 * Math.PI)) * W, y = (0.5 - dec / Math.PI) * H;
    const r = 0.75 + 1.0 * b; const stretch = 1 / Math.max(0.15, Math.cos(dec));   // (wider toward the poles: the map's)
    const [cr, cg, cb] = tint(k);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const a = Math.min(1, 0.55 + 0.45 * Math.sqrt(b));   // (the faint ones less faint)
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`); gr.addColorStop(0.75, `rgba(${cr},${cg},${cb},${a})`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);   // (a solid core, a thin edge: sharp -- the user's)
    g.fillStyle = gr;
    g.save(); g.translate(x, y); g.scale(stretch, 1); g.translate(-x, -y);
    g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); g.restore();
  }
  starTex = canvasTexture(cv, { min: 'linear', mips: false });   // (no mipmaps: they blurred the stars away)
  starTex.wrapS = THREE.RepeatWrapping;
  starTex.anisotropy = 4;
  return starTex;
}
function moonNow() {
  const rad = Math.PI / 180;
  const now = skyTime();
  const n = now / 86400000 + 2440587.5 - 2451545.0;
  const L = 218.316 + 13.176396 * n; const M = (134.963 + 13.064993 * n) * rad; const F = (93.272 + 13.229350 * n) * rad;
  const lam = (L + 6.289 * Math.sin(M)) * rad; const bet = 5.128 * Math.sin(F) * rad; const e = 23.439 * rad;
  const ra = Math.atan2(Math.sin(lam) * Math.cos(e) - Math.tan(bet) * Math.sin(e), Math.cos(lam));
  const dec = Math.asin(Math.sin(bet) * Math.cos(e) + Math.cos(bet) * Math.sin(e) * Math.sin(lam));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const H = (gmst * 15 + TOWER_AT.lon) * rad - ra; const phi = TOWER_AT.lat * rad;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H));
  return { el, az };
}
let sunCache = { at: -1e9, v: null };
// (a window's compass bearing: the tower round, gangx 1..80 its ring -- north at gangx 1, on counter-
// clockwise seen from above -- out (+y) that way, in the other, along the ring a quarter round)
export const windowBearing = (gx, d) => { const th = ((gx - 0.5) / 80) * 2 * Math.PI; return th + { 0: 0, 1: Math.PI, 3: -Math.PI / 2, 2: Math.PI / 2 }[d]; };
const OCEAN_GLSL = `
  uniform float time; uniform vec3 sun; uniform vec3 moon; uniform float above;
  uniform vec2 seaShift;   // (the sea and the clouds where the eye is, moved by this: the intro's hall put behind the camera, no jump in them -- vr/main.js)
  uniform float calm; uniform float surface; uniform float starRefl;
  float starK = 1.0;   // (the stars' share: in the sea's reflections starRefl)   // (makeCalmWater's: its waves that much smaller, no foam; drawn on itself -- 0 elsewhere)
  uniform float aSky; uniform vec3 aHazeCol;   // (the Erlebniswelt's: its sky and sea through the picture a little hazed, aSky at most -- 0 elsewhere)
  uniform sampler2D stars; uniform float lst; uniform float lat; uniform float turn;
  varying vec3 vWorld;
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  // (the noises' corner values: a hash with no sine -- fract(sin(x) * 43758) blew up the driver's rounding (\`i + vec2(1, 0)\`
  // folded to a sum, one corner two values in the cells either side of it): a step at every cell's edge, blocky clouds
  // -- E21's, the user's. Dave Hoskins' hash12, its error not magnified)
  float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float cnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = h21(i), b = h21(i + vec2(1, 0));
    float c = h21(i + vec2(0, 1)), d = h21(i + vec2(1, 1));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  // (the clouds, in three layers: low heaps of cumulus 1.5 km over the eye, smaller puffs of altocumulus
  // at 4 km -- each drifting with its own wind; the cirrus at 9 km gone: the user's)
  float fbm4(vec2 q) { return cnoise(q) * 0.5 + cnoise(q * 2.1 + 3.3) * 0.27 + cnoise(q * 4.3 - 1.7) * 0.15 + cnoise(q * 8.7 + 9.1) * 0.08; }
  float cloudCover(vec2 p) {                               // (the low layer's: also their shadows, the stars hidden)
    vec2 q = p / 2600.0 + vec2(time * 0.0012, time * 0.0004);
    return smoothstep(0.52, 0.78, fbm4(q));
  }
  float altoCover(vec2 p) {
    vec2 q = p / 1100.0 + vec2(time * 0.0007, -time * 0.0003);
    float puffs = smoothstep(0.50, 0.78, cnoise(q * 1.6) * 0.65 + cnoise(q * 3.4) * 0.35);   // (small puffs, in fields)
    return puffs * smoothstep(0.45, 0.65, fbm4(q * 0.25 + 11.0));
  }
  float moonLight() {                                      // (how bright the moon is: its phase, its height)
    return clamp(0.5 - 0.5 * dot(moon, sun), 0.0, 1.0) * smoothstep(-0.02, 0.1, moon.y);
  }
  vec3 skyCol(vec3 d) {
    float h = clamp(d.y, 0.0, 1.0);   // (not over 1: straight up a hair over it after normalize -- pow(1 - h) NaN, a black disc)
    float day = smoothstep(-0.12, 0.10, sun.y);           // (1 by day, 0 at night, between: dusk and dawn)
    // (a clear sky as it is: deep blue overhead, paling to a whitish band at the horizon; brighter round
    // the sun -- its haze -- and toward it and away from it, darker blue at right angles to it)
    float cosT = dot(d, sun);
    vec3 zenith = vec3(0.04, 0.22, 0.66), horizon = vec3(0.70, 0.85, 1.0);
    vec3 c = mix(horizon, zenith, pow(h, 0.32));
    c *= 0.82 + 0.30 * cosT * cosT;                          // (the scattering's: toward and away from the sun lighter)
    c += vec3(1.0) * pow(1.0 - h, 14.0) * 0.18;             // (the haze over the horizon)
    float lowSun = 1.0 - smoothstep(0.0, 0.35, sun.y);
    c += mix(vec3(1.0, 0.96, 0.88), vec3(1.0, 0.70, 0.45), lowSun) * (pow(max(cosT, 0.0), 6.0) * 0.28 + pow(max(cosT, 0.0), 48.0) * 0.45);
    c *= day;
    vec3 night = mix(vec3(0.0030, 0.0040, 0.0085), vec3(0.0004, 0.0006, 0.0018), pow(h, 0.4));   // (a dark night: a faint glow at the horizon)
    c += night * (1.0 - day);
    // (dusk, dawn: the horizon toward the sun warm)
    float toward = max(dot(normalize(d.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
    float tw = exp(-abs(sun.y) * 10.0) * pow(1.0 - h, 6.0);
    c += vec3(1.0, 0.45, 0.15) * tw * (0.25 + 0.9 * pow(toward, 4.0));
    // (the clouds: highest first, the lower over them; each lit toward the sun, grey under it,
    // thinning toward the horizon)
    if (d.y > 0.003) {
      vec3 sc0 = mix(vec3(1.0, 0.62, 0.40), vec3(1.0, 0.98, 0.95), smoothstep(0.0, 0.3, sun.y));
      vec3 dark = (c * 0.9 + vec3(0.03, 0.033, 0.04) * moonLight()) * (1.0 - day);   // (at night about as dark as the sky
      // -- seen only by the stars they hide -- unless the moon lights them)
      vec2 toS = normalize(sun.xz + 1e-5);
      vec2 cp = (cameraPosition.xz + seaShift) + d.xz * (4000.0 / d.y);   // (no cirrus: the user's)
      float al = altoCover(cp) * smoothstep(0.003, 0.09, d.y);
      float alLit = altoCover(cp - toS * 150.0) < altoCover(cp) ? 1.0 : 0.75;
      c = mix(c, mix(vec3(0.62, 0.66, 0.74), sc0, alLit) * day + dark, al * 0.9);
      cp = (cameraPosition.xz + seaShift) + d.xz * (1500.0 / d.y);
      vec2 q = cp / 2600.0 + vec2(time * 0.0012, time * 0.0004);
      float n0 = fbm4(q);
      float cov = smoothstep(0.52, 0.78, n0);
      // (shaded as heaps: thicker in the middle, darker underneath; the side toward the sun lit, the far
      // side grey; their thin edges bright against the sun -- the silver lining)
      float nS = fbm4(q - toS * 0.12);
      float lit = clamp(0.62 + (n0 - nS) * 4.0, 0.25, 1.0);
      float thick = smoothstep(0.62, 0.95, n0);
      float cosT2 = max(dot(d, sun), 0.0);
      // (their dark bellies seen from the side, toward the horizon; overhead -- the Erlebniswelt looks straight up, a
      // window never -- light through them, not a grey patch: a shadow in the sky, the user's)
      vec3 belly = mix(vec3(0.50, 0.55, 0.64), vec3(0.80, 0.83, 0.88), smoothstep(0.25, 0.85, d.y));
      vec3 base = mix(belly, vec3(0.78, 0.81, 0.86), 1.0 - thick);
      vec3 cloud = mix(base, sc0 * 1.05, lit * (1.0 - 0.45 * thick));
      cloud += sc0 * pow(cosT2, 6.0) * cov * (1.0 - cov) * 2.5;
      cloud = cloud * day + dark;
      c = mix(c, cloud, cov * smoothstep(0.003, 0.12, d.y) * 0.95);
    }
    // (the stars, at night: the real ones (vr/stars.js) -- the direction's compass bearing and height, then its
    // declination and hour angle there, its right ascension by the sidereal time)
    if (d.y > 0.0 && day < 0.98) {
      float el = asin(clamp(d.y, -1.0, 1.0));
      float az = atan(d.x, -d.z + 1e-7) - turn;   // (straight up: atan(0, 0) none -- a black dot at the zenith)
      float sd = sin(lat) * sin(el) + cos(lat) * cos(el) * cos(az);
      float dec = asin(clamp(sd, -1.0, 1.0));
      float ha = atan(-sin(az) * cos(el), cos(lat) * sin(el) - sin(lat) * cos(el) * cos(az));
      float ra = lst - ha;
      vec3 sc = texture2D(stars, vec2(fract(ra / 6.2831853), 0.5 - dec / 3.1415927)).rgb;
      float seen = (1.0 - day) * smoothstep(0.0, 0.08, h);           // (dimmed near the horizon: the haze)
      if (d.y > 0.003) seen *= 1.0 - cloudCover((cameraPosition.xz + seaShift) + d.xz * (1500.0 / d.y));   // (behind the clouds none)
      c += sc * seen * 2.6 * starK;                                  // (brighter: the user's)
    }
    // (the moon: a disk, its phase by where the sun is -- its side toward the sun lit -- some darker seas
    // on it; a soft halo at night)
    if (moon.y > -0.02) {
      float mr = 0.0085;                                     // (its radius as seen, rad: a little larger than true)
      float md = dot(d, moon);
      vec3 rt = normalize(cross(moon, vec3(0.0, 1.0, 0.0)) + 1e-5); vec3 up2 = cross(rt, moon);
      vec2 uv = vec2(dot(d, rt), dot(d, up2)) / mr;
      if (md > 0.0 && dot(uv, uv) < 1.0) {
        vec3 nrm = rt * uv.x + up2 * uv.y - moon * sqrt(1.0 - dot(uv, uv));
        float lit = smoothstep(-0.05, 0.12, dot(nrm, sun));
        float maria = 0.78 + 0.22 * cnoise(uv * 3.0 + 5.0);
        vec3 mc = vec3(0.95, 0.94, 0.88) * maria;
        c = mix(c, mc * lit * 1.4 + c * 0.15, mix(0.35, 1.0, 1.0 - day));
      }
      float halo = pow(max(md, 0.0), 2200.0) * 0.25 + pow(max(md, 0.0), 120.0) * 0.06;
      c += vec3(0.75, 0.80, 0.90) * halo * (1.0 - day) * moonLight();
    }
    // (the sun, its glow -- warmer near the horizon)
    float s = max(dot(d, sun), 0.0);
    vec3 sc = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.95, 0.85), smoothstep(0.0, 0.3, sun.y));
    c += sc * (pow(s, 1500.0) * 22.0 + pow(s, 14.0) * 0.30 * day) * smoothstep(-0.03, 0.01, sun.y);
    return c;
  }
  // (patches over the sea, kilometres across, slowly moving: where the wind is stronger the wavelets
  // rougher (the sky's light in them mixed differently), the water a little darker or lighter -- the sea
  // not one even sheet)
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = h21(i), b = h21(i + vec2(1, 0));
    float c = h21(i + vec2(0, 1)), d = h21(i + vec2(1, 1));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float patches(vec2 p) {
    vec2 q = p / 1400.0 + vec2(time * 0.006, time * 0.004);
    return vnoise(q) * 0.55 + vnoise(q * 2.3 + 7.1) * 0.30 + vnoise(q * 5.1 - 3.7) * 0.15;
  }
  // (the waves: Gerstner's -- sharp crests, broad troughs -- 40 of them, around the wind's way (spread
  // either side), from long swells 90 m long down to ripples of half a metre, each as steep as its kind;
  // each faded out where it gets smaller than a couple of the screen's pixels on the sea (no shimmer).
  // Returns the normal; crest: how much the surface is bunched up there -- where foam gathers)
  vec3 waves(vec2 p, float px, float rough, out float crest) {
    vec3 n = vec3(0.0, 1.0, 0.0);
    crest = 0.0;
    float L = 90.0;
    float wind = 0.7;                                        // (the wind's way, rad)
    for (int i = 0; i < 40; i++) {
      float fi = float(i);
      float r = fract(sin(fi * 12.9898 + 4.1) * 43758.5453);
      float ang = wind + (r - 0.5) * 2.2;                      // (around the wind's way)
      vec2 D = vec2(cos(ang), sin(ang));
      float k = 6.2832 / L;
      float w = sqrt(9.81 * k);
      float A = L * 0.012 * rough;                              // (steepness: calm)
      float Q = 0.7;
      float seen = clamp(L / (px * 2.0) - 1.0, 0.0, 1.0);
      float th = dot(D, p) * k - w * time + r * 6.2832;
      float S = sin(th), C = cos(th);
      float WA = k * A * seen;
      n.x -= D.x * WA * C;
      n.z -= D.y * WA * C;
      n.y -= Q * WA * S;
      crest += Q * WA * S;
      L *= 0.86;
    }
    return normalize(n);
  }
  void main() {
    vec3 d = normalize(vWorld - cameraPosition);
    vec3 c;
    float day = smoothstep(-0.12, 0.10, sun.y);
    if (d.y > 0.0 && surface < 0.5) c = skyCol(d);
    else {
      float t = surface > 0.5 ? length(vWorld - cameraPosition) : above / -d.y;   // (the sea "above" m below the eye -- or
      vec2 p = surface > 0.5 ? vWorld.xz + seaShift : (cameraPosition.xz + seaShift) + d.xz * t;             // the water's own surface, where it is)
      float pt = patches(p);
      float px = length(fwidth(p));
      float rough = mix(0.45, 1.5, smoothstep(0.2, 0.8, pt)) * (1.0 - calm);   // (calmer and rougher stretches)
      float crest;
      vec3 n = waves(p, px, rough, crest);
      vec3 r = reflect(d, n);
      starK = starRefl;
      vec3 sky = skyCol(normalize(vec3(r.x, max(r.y, 0.004), r.z)));   // (what it mirrors: the sky just over the horizon -- 7 degrees up
      // once, the clouds there mirrored down to the horizon, streaks)
      float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(-d, n), 0.0, 1.0), 5.0);   // (straight down: not over 1 -- NaN, a black disc)
      vec3 water = mix(vec3(0.0, 0.09, 0.28), vec3(0.03, 0.24, 0.52), smoothstep(0.15, 0.85, pt)) * (0.015 + 0.985 * day);
      water *= 1.0 - 0.45 * cloudCover(p + normalize(sun.xz + 1e-5) * (1500.0 + above) / max(sun.y, 0.15) * 0.25) * day;   // (their shadows)   // (deep, clear, sunlit blue -- by patch; dark at night)
      c = mix(water, sky * vec3(0.75, 0.9, 1.0), min(fres, 0.28));
      // (the light through the crests, turquoise, toward the sun)
      float toSun = max(dot(normalize(d.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
      c += vec3(0.0, 0.35, 0.32) * max(crest, 0.0) * 0.6 * toSun * day;
      // (the sun's glitter: its smooth path, and sparkles -- each little facet a glint now and then)
      float sg = max(dot(normalize(vec3(r.x, abs(r.y), r.z)), sun), 0.0);
      vec3 sc = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.96, 0.86), smoothstep(0.0, 0.3, sun.y));
      float sunUp = smoothstep(-0.02, 0.03, sun.y);
      c += sc * (pow(sg, 1200.0) * 10.0 + pow(sg, 90.0) * 0.45) * sunUp;
      vec2 cell = floor(p * 2.5 / max(px * 2.5, 1.0));
      float spk = fract(sin(dot(cell + floor(time * 6.0 + hash(vec3(cell, 1.0)) * 6.0), vec2(41.3, 289.1))) * 43758.5453);
      float facet = pow(sg, 40.0);                              // (the band where a tilted facet can catch it)
      c += sc * step(0.985, spk) * facet * 6.0 * sunUp;
      // (foam: where the surface bunches up most, in the rougher stretches, white streaks -- sparse)
      float fn = cnoise(p * 0.35 + vec2(time * 0.3, 0.0)) * 0.6 + cnoise(p * 1.3) * 0.4;
      float foam = smoothstep(0.55, 0.9, crest * 3.0 + fn * 0.6 - 0.35) * smoothstep(0.35, 0.8, pt) * (1.0 - calm);
      foam *= clamp(1.0 - px / 8.0, 0.0, 1.0);                    // (far off too small to see)
      c = mix(c, vec3(0.92, 0.95, 0.97) * (0.02 + 0.06 * moonLight() + 0.92 * day), foam * 0.85);
      float mg = max(dot(normalize(vec3(r.x, abs(r.y), r.z)), moon), 0.0);
      c += vec3(0.80, 0.85, 0.95) * (pow(mg, 900.0) * 3.0 + pow(mg, 60.0) * 0.08) * moonLight() * (1.0 - day);   // (the moon's path on it)
      starK = 1.0;
      float haze = 1.0 - exp(-t / 160000.0);
      c = mix(c, skyCol(normalize(vec3(d.x, 0.0005, d.z))), haze * 0.75);   // (toward the horizon: the sky's there)
    }
    // (never NaN or endless: straight up or down -- the Erlebniswelt's sphere sees those, a window not -- a NaN the
    // bloom spreads over the whole screen, black)
    if (!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(0.0);
    // (seen from inside the Erlebniswelt: as hazed as the picture there, by the height the ray passes it at -- some 45 m
    // out, where the picture's sky is cut out -- at most aSky: from the lower floors all of it, the sky over the tower's
    // top as far as its top; from the upper ones a little -- the user's)
    if (aSky > 0.0) { float hh = abs(d.y) / max(length(d.xz), 1e-3) * 45.0, aq = clamp(hh / 100.0, 0.0, 1.0); c = mix(c, aHazeCol, aSky * aq * aq); }
    c = clamp(c, 0.0, 16.0);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
let oceanMat = null;
/** The window's glass, the view on it: on side `at` (fixtures' frame), the room's back. */
export function makeOcean(at, opts, where = { gx: 1, d: 0, etage: 7 }) {
  oceanMat ??= new THREE.ShaderMaterial({
    uniforms: OCEAN,
    vertexShader: 'varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: OCEAN_GLSL,
    side: THREE.DoubleSide,
  });
  const side = facing(at);
  const x = opts.wall + PLANT_ROOM.front + PLANT_ROOM.depth + PLANT_ROOM.window.glass;   // (set back in the window's wall)
  const W = PLANT_ROOM.window; const top = opts.stripe + PLANT_ROOM.up - W.top + 0.02; const bot = W.bottom - 0.02;
  const m = quadMesh([at(side(-W.hw - 0.02), bot, x), at(side(W.hw + 0.02), bot, x), at(side(W.hw + 0.02), top, x), at(side(-W.hw - 0.02), top, x)], oceanMat);
  // (before it is drawn: the sun in the world as this window sees it -- its compass bearing, by where it is
  // round the tower, against the way it faces in the world now: the corridor's unfolding turns it)
  const bearing = windowBearing(where.gx, where.d);
  const o = new THREE.Vector3(); const n = new THREE.Vector3();
  m.onBeforeRender = (renderer, scene, camera) => {
    const now = performance.now();
    OCEAN.time.value = now / 1000; trackSea(camera);
    OCEAN.above.value = 10 + 5 * where.etage + 1.6;   // (the eye over the sea: 10 m, 5 m a floor -- the user's -- and the eye's height)
    if (now - sunCache.at > 10000 || sunCache.hour !== SUN.hour) sunCache = { at: now, hour: SUN.hour, v: sunNow(), moon: moonNow() };
    const { el, az } = sunCache.v;
    o.set(...at(0, 0, 0)).applyMatrix4(m.matrixWorld); n.set(...at(0, 0, 1)).applyMatrix4(m.matrixWorld).sub(o);
    const worldFacing = Math.atan2(n.x, -n.z);           // (its outward way in the world, as a bearing: -z north)
    const b = az + (worldFacing - bearing);
    OCEAN.turn.value = worldFacing - bearing;            // (the world's way against the compass: the stars')
    OCEAN.lst.value = lstNow();
    OCEAN.stars.value = starTexture();
    OCEAN.sun.value.set(Math.sin(b) * Math.cos(el), Math.sin(el), -Math.cos(b) * Math.cos(el));
    const mn = sunCache.moon; const bm = mn.az + (worldFacing - bearing);
    OCEAN.moon.value.set(Math.sin(bm) * Math.cos(mn.el), Math.sin(mn.el), -Math.cos(bm) * Math.cos(mn.el));
  };
  const g = new THREE.Group();
  g.add(m);
  return g;
}

/** Water in a basin, `w` x `d` m, flat in y (its middle at 0): the sea's shader on its own surface, its waves `calm` (0..1)
 *  smaller -- a harbour's, sheltered (the Pier, the user's). The sun and the sky the outlook's, set as it is drawn
 *  (makeOutlook, drawn first): one in the same room. */
export function makeCalmWater(w, d, calm = 0.75, clip = null) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...OCEAN, calm: { value: calm }, surface: { value: 1 } }, clipping: Boolean(clip), clippingPlanes: clip,
    vertexShader: `#include <common>
      #include <clipping_planes_pars_vertex>
      varying vec3 vWorld;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    // (cut where the room is: at the doorway from the corridor -- vr/main.js clipAtria)
    fragmentShader: `#include <clipping_planes_pars_fragment>\n${OCEAN_GLSL.replace('void main() {', 'void main() {\n    #include <clipping_planes_fragment>')}`,
    side: THREE.DoubleSide,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); q.rotation.x = -Math.PI / 2;
  return q;
}
/** The sea and the sky's clouds as if the eye were (dx, dz) m further on in the world (the intro: vr/main.js). */
export const shiftSea = (dx, dz) => { OCEAN.seaShift.value.x += dx; OCEAN.seaShift.value.y += dz; };
/** The sky's lights now -- the sun's and the moon's directions in the world, as the outlook last drew them (its
 *  uniforms: set as it is drawn) -- for what is lit by them (the Erlebniswelt's pillar, vr/main.js). */
export const skyNow = () => ({ sun: OCEAN.sun.value, moon: OCEAN.moon.value });
/** The outlook all round, on a sphere of `radius` m, seen from inside -- the plantation's windows' sea and sky (OCEAN),
 *  for the Erlebniswelt's glass (the user's). `where()` { gx, d, etage }: the compass of the room's -z -- a door's way
 *  in (windowBearing) -- and the floor, the eye's height over the sea (or `above`, the eye's height over it, m). */
export function makeOutlook(radius, where, haze = null) {   // (haze: { col, sky } -- the Erlebniswelt's, vr/room.js AHAZE)
  oceanMat ??= new THREE.ShaderMaterial({
    uniforms: OCEAN,
    vertexShader: 'varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: OCEAN_GLSL,
    side: THREE.DoubleSide,
  });
  // (round the eye, wherever it is, behind everything -- a sky box: centred where it was built, its far side past the
  // camera's far plane (250 m) from high up or off to the side, cut away -- the background's black, a disc round the
  // tower on the sea: the user's)
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), oceanMat.clone());
  m.material.uniforms = haze ? { ...OCEAN, aSky: haze.sky, aHazeCol: haze.col } : OCEAN; m.material.depthWrite = false; m.renderOrder = -1; m.frustumCulled = false;
  const o = new THREE.Vector3(); const n = new THREE.Vector3(); const eye = new THREE.Vector3();
  m.onBeforeRender = (renderer, scene, camera) => {
    m.matrixWorld.makeTranslation(eyeOf(camera, eye));   // (three.js takes its model-view after this)
    const w = where(), now = performance.now();
    OCEAN.time.value = now / 1000; trackSea(camera);
    OCEAN.above.value = w.above ?? 10 + 5 * w.etage + 1.6;   // (as a window's: 10 m, 5 m a floor, the eye's height -- or as given)
    if (now - sunCache.at > 10000 || sunCache.hour !== SUN.hour) sunCache = { at: now, hour: SUN.hour, v: sunNow(), moon: moonNow() };
    const { el, az } = sunCache.v;
    m.parent?.getWorldPosition(o); n.set(0, 0, -1).transformDirection(m.parent?.matrixWorld ?? m.matrixWorld);   // (the room's -z, its way in, in the world)
    const worldFacing = Math.atan2(n.x, -n.z), turn = worldFacing - windowBearing(w.gx, w.d), b = az + turn;
    OCEAN.turn.value = turn; OCEAN.lst.value = lstNow(); OCEAN.stars.value = starTexture();
    OCEAN.sun.value.set(Math.sin(b) * Math.cos(el), Math.sin(el), -Math.cos(b) * Math.cos(el));
    const mn = sunCache.moon; const bm = mn.az + turn;
    OCEAN.moon.value.set(Math.sin(bm) * Math.cos(mn.el), Math.sin(mn.el), -Math.cos(bm) * Math.cos(mn.el));
  };
  return m;
}

// A laser barrier's beams (gmod02's _ISCHE, switched on -- corridor.py make_laser_posts' emitters, LASER_EMITTERS):
// one between each emitter and the one across, slightly see-through, its colour along it as the original's side
// view's (_ISCHE.R): red at the emitters, through the oranges and yellows to a yellow-white in the middle.
const LASER = { n: 37, from: 0.06, to: 0.06, stripBottom: 3.12, out: 0.10, lens: 0.029, thick: 0.024, deep: 0.012,
  ramp: [67, 69, 71, 73, 75, 77, 78, 80, 82, 84, 86, 88, 90, 92, 93, 94], opacity: 0.8 };
// (the posts' fronts off the wall's back at height h over the floor: the blocks' faces, corridor.py's -- the bottom
// block's 45 degree face, WALL_POLE at its foot; above, the tube's circle, WALL_OVAL -- and LASER.out on them)
function laserFace(h) {
  const z = h - 0.40;
  if (z < -0.05) return 1.35 + (1.0 - 1.35) * ((z + 0.40) / 0.35) + LASER.out;
  const O = { deep: 0.22, at: 1.302, R: 1.628 };
  const u = Math.min(1, Math.abs(z - O.at) / O.R);
  return O.deep + O.R * (1 - Math.sqrt(1 - u * u)) + LASER.out;
}
let laserMat = null;
export function makeLaserBeams(at, opts, pal) {
  laserMat ??= (() => {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: LASER.opacity, depthWrite: false, side: THREE.DoubleSide });
    return m;
  })();
  const pos = []; const col = []; const c = new THREE.Color();
  const side = facing(at);
  const segs = 32;
  for (let k = 0; k < LASER.n; k++) {
    const h = LASER.from + ((LASER.stripBottom - LASER.to - LASER.from) * k) / (LASER.n - 1);
    const half = opts.wall - laserFace(h) - LASER.lens;   // (from the emitter on this wall to the one across)
    for (let i = 0; i < segs; i++) {
      const x0 = -half + (2 * half * i) / segs; const x1 = -half + (2 * half * (i + 1)) / segs;
      const colAt = (x) => {
        const t = Math.abs(x) / half;                      // (0 the middle, 1 at an emitter)
        const e = LASER.ramp[Math.round((1 - t) * (LASER.ramp.length - 1))];
        return [pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255];
      };
      const c0 = colAt(x0); const c1 = colAt(x1);
      const T = LASER.thick / 2; const D = LASER.deep / 2;   // (a block: LASER.thick high, LASER.deep across -- its four
      for (const [[a0, y0], [a1, y1]] of [[[-D, -T], [D, -T]], [[D, -T], [D, T]], [[D, T], [-D, T]], [[-D, T], [-D, -T]]]) {   // long faces)
        const q = [at(side(a0), h + y0, x0), at(side(a1), h + y1, x0), at(side(a1), h + y1, x1), at(side(a0), h + y0, x1)];
        const cs = [c0, c0, c1, c1];
        for (const j of [0, 1, 2, 0, 2, 3]) {
          pos.push(...q[j]);
          c.setRGB(...cs[j], THREE.SRGBColorSpace); col.push(c.r, c.g, c.b);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, laserMat);
  mesh.renderOrder = 5;
  const grp = new THREE.Group(); grp.add(mesh);
  return grp;
}

// gmod02's _OSKAR, "Steuerungsgerät": a control device on the wall, at its picture's full size and place (38.4 px a
// metre, as the picture blocks): an octagonal housing, its frame and the screen in it -- the screen a dome bulging out
// of the frame -- their fronts painted with its front picture (_OSKAR.M: the green frame's bevels, the screen's glow);
// the sides shaded: the frame's greens by facing, the housing grey, on its sides the side view's lights (red, green)
const OSKAR = { debug: false, cutIn: 0.15, cut: 17, frameX: 14, frameTop: 10, frameBottom: 11, housing: 0.30, frameOut: 0.04, dome: 0.12, recess: 0.05,
  // (its colours as its side view (_OSKAR.R): the frame dark seen from aside (9, 5), its ring the front view's
  // brighter green (44); the screen flat, light grey (31); the housing 108, on its upright sides a black
  // panel with two red buttons, 73)
  ring: 44, frameSide: [9, 5], frameIn: 108, screen: 31, glow: { up: 0.14, edge: 24, light: 36 }, bevel: [43, 43, 42, 40, 39, 40, 42, 43], grey: [108, 108, 108, 108],   // (bevel: lit from the top)
  lights: [73, 73] };
function wallFace(h) {                             // (the blocks' faces off the wall's back at height h: corridor.py's tube)
  const z = h - 0.40;
  if (z < -0.05) return 1.35 + (1.0 - 1.35) * ((z + 0.40) / 0.35);
  const u = Math.min(1, Math.abs(z - 1.302) / 1.628);
  return 0.22 + 1.628 * (1 - Math.sqrt(1 - u * u));
}
function makeOskar(at, opts, cels, name, record) {
  const t = cels.front(name, false); if (!t) return new THREE.Group();
  const pal = cels.pal; const side = facing(at); const O = OSKAR;
  // (as high and as wide as the middle block is high, on it exactly; its back on the cut's back, corridor.py
  // make_oskar_cut: OSKAR.cutIn behind the block's face where it is deepest)
  const y0 = 1.20, y1 = 2.50; const H = y1 - y0, W = H; const a0 = -W / 2;
  let deep = 9; for (let k = 0; k <= 40; k++) deep = Math.min(deep, wallFace(y0 + (H * k) / 40));
  const xb = opts.wall - (deep - O.cutIn); const xf = xb - O.housing;
  // (its octagons in metres, each the outer one offset by a distance -- every edge moved along its own normal: so
  // a bevel between two of them is 45 degrees on all 8 sides, the diagonals too)
  const fw = (O.frameX * W) / t.w; const cutM = (O.cut * W) / t.w;
  const outer = [[a0 + cutM, y1], [a0 + W - cutM, y1], [a0 + W, y1 - cutM], [a0 + W, y0 + cutM],
    [a0 + W - cutM, y0], [a0 + cutM, y0], [a0, y0 + cutM], [a0, y1 - cutM]];
  const offset = (poly, d) => {                     // (d > 0 out, < 0 in: the edges' lines moved, met again)
    const n = poly.length; const lines = [];
    for (let i = 0; i < n; i++) {
      const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % n];
      const ex = bx - ax, ey = by - ay, l = Math.hypot(ex, ey); const nx = -ey / l, ny = ex / l;   // (clockwise, y up: out is left of the way along)
      lines.push([ax + nx * d, ay + ny * d, ex, ey]);
    }
    return lines.map((L, i) => {
      const M = lines[(i + n - 1) % n];               // (vertex i: the previous edge's line and this one's)
      const den = M[2] * L[3] - M[3] * L[2];
      const tt = ((L[0] - M[0]) * L[3] - (L[1] - M[1]) * L[2]) / den;
      return [M[0] + M[2] * tt, M[1] + M[3] * tt];
    });
  };
  const bev = O.frameOut;                             // (the bevels 45 degrees: as wide as the ring stands out)
  const inner = offset(outer, -fw);                   // (the frame's inner edge, at the housing's front)
  const outerFront = offset(outer, -bev);             // (the ring's front: in from the outside ...
  const mid = offset(inner, bev);                     //  ... and out from the inside, by the bevels)
  const ctr = [a0 + W / 2, (y0 + y1) / 2];
  const uv = ([a, y]) => [(a - a0) / W, (y - y0) / H];
  const P = (a, y, x) => at(side(a), y, x);
  // the front: the frame's ring (flat, xf - frameOut) and the dome -- the picture on both
  const fpos = [], fuv = [];
  const tri = (p, q, r) => { for (const [a, y, x] of [p, q, r]) { fpos.push(...P(a, y, x)); fuv.push(...uv([a, y])); } };
  const xr = xf - O.frameOut;
  for (let i = 0; i < 8; i++) {
    const o0 = outer[i], o1 = outer[(i + 1) % 8], n0 = inner[i], n1 = inner[(i + 1) % 8];
    const m0 = mid[i], m1 = mid[(i + 1) % 8];
    const f0 = outerFront[i], f1 = outerFront[(i + 1) % 8];
    tri([...f0, xr], [...f1, xr], [...m1, xr]); tri([...f0, xr], [...m1, xr], [...m0, xr]);
  }
  const xe = xf + O.recess;                                              // (the screen: flat, recessed in the frame)
  // (its glow: rings in to its lightest point, a little over its middle -- the front picture's, OSKAR.glow:
  // light grey at the edge to near white there, blended)
  const hot = [ctr[0], ctr[1] + O.glow.up];
  const scrT = [];                                   // (each screen vertex's share: 1 at the edge, 0 at its lightest)
  const RN = 10;
  const ringAt = (r) => inner.map(([a, y]) => [hot[0] + (a - hot[0]) * r, hot[1] + (y - hot[1]) * r]);
  for (let j = 0; j < RN; j++) {
    const ra = 1 - j / RN, rb = 1 - (j + 1) / RN; const A = ringAt(ra), B = ringAt(rb);
    for (let k = 0; k < 8; k++) {
      const k2 = (k + 1) % 8;
      tri([...A[k], xe], [...A[k2], xe], [...B[k2], xe]); scrT.push(ra, ra, rb);
      tri([...A[k], xe], [...B[k2], xe], [...B[k], xe]); scrT.push(ra, rb, rb);
    }
  }
  // (debug: each surface its own flat colour -- the geometry seen alone: the ring, the dome; the sides below)
  const DBG = [79, 92, 44, 52, 70, 98, 112, 56, 66, 84, 96, 49, 108, 60, 88, 45, 74, 101, 118, 53, 82, 94, 68, 57, 125, 38];
  let dbg = 0; const nextDbg = () => DBG[dbg++ % DBG.length];
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(fpos, 3));
  {                                                 // (flat: the ring one green, the dome's triangles the screen's greys)
    const ringN = 8 * 2 * 3; const cols = []; const cc = new THREE.Color();
    const eR = O.debug ? nextDbg() : O.ring, eD = O.debug ? nextDbg() : null;
    const rgb = (e) => [pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255];
    const [lo, hi] = [rgb(O.glow.edge), rgb(O.glow.light)];
    for (let i = 0; i < fpos.length / 3; i++) {
      if (i < ringN || eD !== null) { const e = i < ringN ? eR : eD;
        cc.setRGB(...rgb(e), THREE.SRGBColorSpace); cols.push(cc.r, cc.g, cc.b); continue; }
      const tt = Math.pow(scrT[i - ringN], 1.3);       // (the screen: from its lightest out to its edge)
      cc.setRGB(...hi.map((v, k) => v + (lo[k] - v) * tt), THREE.SRGBColorSpace); cols.push(cc.r, cc.g, cc.b); }
    fg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  }
  fg.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2));
  const fm = poleMaterial();
  // the sides: the frame's out to the housing (greens by facing) and in to the dome (the same), the housing's (grey)
  const spos = [], scol = []; const c = new THREE.Color();
  const quad = (q, e) => { c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace);
    for (const j of [0, 1, 2, 0, 2, 3]) { spos.push(...P(...q[j])); scol.push(c.r, c.g, c.b); } };
  for (let i = 0; i < 8; i++) {
    const o0 = outer[i], o1 = outer[(i + 1) % 8], n0 = inner[i], n1 = inner[(i + 1) % 8];
    const f0 = outerFront[i], f1 = outerFront[(i + 1) % 8];
    quad([[...f0, xr], [...f1, xr], [...o1, xf], [...o0, xf]], O.debug ? nextDbg() : O.frameSide[i % 2]);   // (the frame's outer side: 45 degrees out)
    const m0 = mid[i], m1 = mid[(i + 1) % 8];
    quad([[...m0, xr], [...m1, xr], [...n1, xf], [...n0, xf]], O.debug ? nextDbg() : O.bevel[i]);   // (its 45 degree bevel in)
    quad([[...n0, xf], [...n1, xf], [...n1, xe], [...n0, xe]], O.debug ? nextDbg() : O.frameIn);   // (its inner, on to the screen)
    quad([[...o0, xf], [...o1, xf], [...o1, xb], [...o0, xb]], O.debug ? nextDbg() : O.grey[i % O.grey.length]);   // (the housing)
  }
  // (on the housing's two upright sides, the side view's lights: a dark panel, red and green lamps)
  for (const k of [3, 7]) {
    const o0 = outer[k - 1 < 0 ? 7 : k - 1], o1 = outer[k];
    const a = o0[0]; const ym = (o0[1] + o1[1]) / 2; const xm = (xf + xb) / 2;
    const sgn = a > ctr[0] ? 1 : -1;                // (each layer a few mm out of the one under it: they flickered)
    const pnl = (y0_, y1_, x0_, x1_, e, off) => quad([[a + sgn * off, y0_, x0_], [a + sgn * off, y0_, x1_], [a + sgn * off, y1_, x1_], [a + sgn * off, y1_, x0_]], e);
    pnl(ym - 0.17, ym + 0.17, xm - 0.07, xm + 0.07, 1, 0.004);   // (a black panel, two red buttons on it -- the user's)
    O.lights.forEach((e, j) => pnl(ym + 0.07 - j * 0.14 - 0.035, ym + 0.07 - j * 0.14 + 0.035, xm - 0.04, xm + 0.04, e, 0.008));
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3));
  sg.setAttribute('color', new THREE.Float32BufferAttribute(scol, 3));
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(fg, fm), new THREE.Mesh(sg, poleMaterial()));
  return grp;
}

// gmod01's _OSKAR, "Ein Oskar für gutes Gamedesign": the statuette on its pedestal, in its niche (vr/kitcells.js
// isAlcove) -- the pedestal a cylinder 50 cm across, 1.5 m high, its greys and highlights its front picture's
// (_OSKAR.M's columns 43..64), on it the plinth and on that the figure, 50 cm high: carved from its front and side
// views -- every voxel inside both the front's silhouette and the side's -- coloured from them (the user's)
const STATUE = { r: 0.25, h: 1.5, back: 0.60, fig: 0.5,
  front: { rows: [22, 52], cols: [46, 62], pedCols: [43, 64], pedRow: 61, plinth: { rows: [53, 57], cols: [50, 58] } },
  side: { rows: [11, 32], cols: [46, 56], plinthRows: [33, 35], plinthCols: [48, 54] } };
/**
 * A statue's surface: `tri(pts)` adds a triangle -- points in a fixture's frame (a along, y up, x out), `P` taking them
 * to the world -- twice, one per side, each side coloured by the angle between the way it faces and `light` (the
 * figure's own frame: +x its left, +y its back, +z up), in 45-degree steps through `levels` (palette entries, the
 * lightest first): seen from the front only, so a triangle the decimation left facing in -- a palm on the chest, a
 * lapel's inside -- shows the side you see. `mesh()` the lot.
 */
function statueShell(P, rgb, light, levels) {
  const shade = (n) => rgb(levels[Math.min(levels.length - 1, Math.floor(Math.acos(Math.max(-1, Math.min(1, n.dot(light)))) / (Math.PI / levels.length)))]);
  const fpos = [], fcol = [];
  const W0 = new THREE.Vector3(...P(0, 0, 0));
  const axis = (a, y, x) => new THREE.Vector3(...P(a, y, x)).sub(W0);
  const hand = Math.sign(axis(1, 0, 0).dot(new THREE.Vector3().crossVectors(axis(0, 1, 0), axis(0, 0, 1))));
  const ea = new THREE.Vector3(), eb = new THREE.Vector3(), en = new THREE.Vector3();
  const tri = (pts) => {
    ea.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]);
    eb.set(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]);
    en.crossVectors(ea, eb); if (en.lengthSq() === 0) return;
    const n = new THREE.Vector3(en.x, en.z, en.y).normalize().multiplyScalar(hand);   // (its front side's, the figure's frame)
    for (const [order, nn] of [[[0, 1, 2], n], [[0, 2, 1], n.clone().negate()]]) {
      const cc = shade(nn);
      for (const k of order) { fpos.push(...P(...pts[k])); fcol.push(cc.r, cc.g, cc.b); }
    }
  };
  const mesh = () => {
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fpos, 3));
    fg.setAttribute('color', new THREE.Float32BufferAttribute(fcol, 3));
    return new THREE.Mesh(fg, poleMaterial(THREE.FrontSide));
  };
  return { tri, mesh };
}

/**
 * gmod01's `_ISCHE`: a woman before the wall, 3.5 m tall, her feet 60 cm into the floor (the picture's 4.6 m once,
 * coming out of the wall -- the user's), her back 58 cm out of the wall at her hips (`lean`: degrees into the room
 * about her feet -- none here: her lean is in tools/statues/ische.blend, her skeleton's object turned), her feet in a line, the left first
 * (vr/statues.js `ische`, tools/statues); bronze, as Oskar, the light from her back left, as his. `mid`
 * the a of her middle. (`bend`: her legs turned back toward the wall from her hips, degrees -- none now.)
 */
const ISCHE = { h: 3.5, sink: 0.60, lean: 0, inset: -0.58, wallAt: 1.25, hips: 0.5, bend: 0, over: 1.0,
  light: [0.766, 0.643, 0.4],   // (from her back left -- 40 degrees round from her left toward her back, Oskar's 60: the user's)
  support: { around: true, y0: 0, y1: 0.34, margin: 0.06, round: 0, top: 18, front: 16, sides: 14, under: 10 },   // (round
  // her legs, on the floor, 1 cm under block #1's height, square -- the user's)
  shades: [125, 123, 121, 119, 117, 115, 113, 112] };   // (eight of the beige ramp, the lightest first, 22.5 degrees each -- the user's; Oskar's four)
/**
 * gmod01's `TUSSI`: an antique torso -- posed whole (tools/statues/tussi.blend: her left foot 40 cm ahead, her weight
 * on it, her chest forward, her face straight at the opposite wall), then the arms and legs cut off (tools/statues/
 * cut.py); 2 m from the cut to her head, the cut resting at 0.8 m on a support block on the wall (on its lower block,
 * 0.45..0.8 m: statueSupport), it and she centred along the segment; as _ISCHE otherwise (wallStatue). `anchor`: her hips' share of her height, for her place.
 */
const TUSSI = { h: 2.0, sink: -0.80, lean: 0, inset: -0.40, wallAt: 1.25, anchor: 0.27, hips: 0.5, bend: 0, over: 1.0,
  support: { center: true, y0: 0.45, y1: 0.80, margin: 0.06, round: 0.15, top: 18, front: 16, sides: 14, under: 10 },   // (on block #2, the lower wall block: the user's)
  light: [0.766, 0.643, 0.4], shades: [125, 123, 121, 119, 117, 115, 113, 112] };
// (the statues', plants' and pots' shapes are the palette's in nothing but their vertices' colours, each one entry's:
// built once, in palette entries -- ENTRY_PAL, its `rgb` the entry itself in r -- and coloured for each palette from
// that, the shape shared: built 18 times over, the palettes took 12 s at the page's load, the user's)
const ENTRY_PAL = { entries: true };
/** A builder's `rgb(e)`: the palette's colour of entry e -- or, building in entries (ENTRY_PAL), the entry in r. */
/** `#rrggbb` as [r, g, b], 0..255 each -- as written (a THREE.Color would be linear). */
const hexRgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
function rgbOf(pal, c = new THREE.Color()) {
  if (pal === ENTRY_PAL) return (e) => ({ r: e, g: 0, b: 0 });
  return (e) => c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace).clone();
}
const ONCE = new Map(), atIds = new WeakMap(); let atN = 0;
const atId = (at) => atIds.get(at) ?? (atIds.set(at, ++atN), atN);
const palTables = new WeakMap();
const PAL_RAW = Symbol('palette');        // (a recording palette's own: shareBuild)
function palTable(pal) {   // (each entry's colour, linear, as rgbOf's)
  pal = pal?.[PAL_RAW] ?? pal;   // (the palette itself, not reading every entry through a recording one)
  let t = palTables.get(pal); if (t) return t;
  t = new Float32Array(256 * 3); const c = new THREE.Color();
  for (let e = 0; e < 256; e++) { c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace); t[3 * e] = c.r; t[3 * e + 1] = c.g; t[3 * e + 2] = c.b; }
  palTables.set(pal, t); return t;
}
// (a template coloured once for each set of colours its entries come out in, not for each palette: the 19 palettes
// have only 2 versions of entries 128..255 -- the statues' shades, the plants' greens -- so one copy serves most of
// them; templates are only copied when placed (copyOf), never changed: shared safely -- the page's load, the user's)
const USED = new WeakMap(), RECOLOURED = new WeakMap();
function usedEntries(src) {
  if (USED.has(src)) return USED.get(src);
  const set = new Set();
  src.traverse((o) => { const e = o.isMesh && o.geometry.attributes.color; if (e) for (let i = 0; i < e.count; i++) set.add(e.array[3 * i]); });
  const out = [...set].sort((a, b) => a - b); USED.set(src, out); return out;
}
/** `src` (built in entries) coloured in `pal`: its tree again, its meshes' shapes and materials shared, their colours the palette's. */
function recolour(src, pal) {
  if (pal?.[PAL_RAW]) for (const e of usedEntries(src)) { void pal[3 * e]; void pal[3 * e + 1]; void pal[3 * e + 2]; }   // (what it reads: these entries)
  const T0 = palTable(pal), sig = usedEntries(src).map((e) => `${T0[3 * e]},${T0[3 * e + 1]},${T0[3 * e + 2]}`).join('|');
  const byS = RECOLOURED.get(src) ?? (RECOLOURED.set(src, new Map()), RECOLOURED.get(src));
  if (!byS.has(sig)) byS.set(sig, recolour0(src, pal));
  return byS.get(sig);
}
function recolour0(src, pal) {
  const T = palTable(pal);
  const rec = (o) => {
    let c;
    if (o.isMesh) {
      const g0 = o.geometry, g = new THREE.BufferGeometry(), e = g0.attributes.color;
      for (const [k, a] of Object.entries(g0.attributes)) if (k !== 'color') g.setAttribute(k, a);
      if (g0.index) g.setIndex(g0.index);
      if (e) { const out = new Float32Array(e.count * 3); for (let i = 0; i < e.count; i++) { const k = 3 * e.array[3 * i]; out[3 * i] = T[k]; out[3 * i + 1] = T[k + 1]; out[3 * i + 2] = T[k + 2]; } g.setAttribute('color', new THREE.BufferAttribute(out, 3)); }
      c = new THREE.Mesh(g, o.material);
      c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.renderOrder = o.renderOrder; c.userData = { ...o.userData };
    } else { c = new THREE.Group(); c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.userData = { ...o.userData }; }
    for (const k of o.children) c.add(rec(k));
    return c;
  };
  return rec(src);
}
/** Built once for `key` in entries (build(ENTRY_PAL)), coloured in `pal`. */
const paletted = (key, build, pal) => { let t = ONCE.get(key); if (!t) ONCE.set(key, (t = build(ENTRY_PAL))); return recolour(t, pal); };
function wallStatue(at, opts, pal, mid, S = ISCHE, M = STATUES.ische) {
  return paletted(`statue|${atId(at)}|${idOfCfg(S)}|${idOfCfg(M)}|${mid}|${opts.surfaceAt(S.wallAt)}|${opts.wall}`, (p) => wallStatue0(at, opts, p, mid, S, M), pal);
}
function amphora(at, pal, A = AMPHORA) { return paletted(`amphora|${atId(at)}|${idOfCfg(A)}`, (p) => amphora0(at, p, A), pal); }
function blum1(at, pal, cel, B = BLUM1) { return paletted(`blum1|${atId(at)}|${idOfCfg(B)}|${celSum(cel)}`, (p) => blum10(at, p, cel, B), pal); }
/** A cel's pixels in short (its entries, the same in every palette): which picture -- a bank's own. */
const celSums = new WeakMap();
const celSum = (cel) => { if (!cel) return '-'; let h = celSums.get(cel.raw); if (h) return h; let a = 0; for (let i = 0; i < cel.raw.length; i++) a = (a * 31 + cel.raw[i]) >>> 0; h = `${cel.w}x${cel.h}:${a}`; celSums.set(cel.raw, h); return h; };
const cfgIds = new WeakMap(); let cfgN = 0;
const idOfCfg = (o) => cfgIds.get(o) ?? (cfgIds.set(o, ++cfgN), cfgN);

function wallStatue0(at, opts, pal, mid, S = ISCHE, M = STATUES.ische) {
  const side = facing(at);
  if (S.support?.center) {   // (her support, and she with it, centred along the wall's segment: her footprint's middle on its)
    let lo = Infinity, hi = -Infinity;
    for (let k = 0; k < M.p.length / 3; k++) if (M.p[3 * k + 2] <= (S.support.foot ?? 0.02) * 4000) { lo = Math.min(lo, M.p[3 * k]); hi = Math.max(hi, M.p[3 * k]); }
    mid = -((lo + hi) / 2) * (S.h / 4000);
  }
  const sc = S.h / 4000; const yb = -S.sink; const c = new THREE.Color();   // (her feet `sink` under the floor -- the user's)
  const rgb = rgbOf(pal, c);
  const n = M.p.length / 3;
  // (her back at her hips -- 47..53 % up -- that far out of the wall's surface there: her hips the anchor, so her
  // upper body leaning back comes nearer the wall -- at her chest once, which pushed all of her out with it)
  let back = -Infinity;
  const ha = (S.anchor ?? 0.5) * 4000;   // (her hips' height in her: half way up a whole figure)
  for (let k = 0; k < n; k++) if (Math.abs(M.p[3 * k + 2] - ha) < 0.03 * 4000) back = Math.max(back, M.p[3 * k + 1]);
  const x0 = opts.surfaceAt(S.wallAt) + S.inset - back * sc;   // (the wall's surface at a set height, not her hips':
  // the wall steps in and out with height -- sunk lower, she moved with it -- the user's)
  const P = (a, y, x) => at(side(mid + a), y, x0 + x);
  const shell = statueShell(P, rgb, new THREE.Vector3(...S.light).normalize(), S.shades);
  // (below her hips bent back toward the wall -- turned about her hips, so not stretched: the turn growing from none
  // at her hips to `bend` degrees `over` metres down)
  const hz = S.hips * 4000; const over = S.over / sc; const bend = (S.bend * Math.PI) / 180;
  const cl = Math.cos((S.lean * Math.PI) / 180), sl = Math.sin((S.lean * Math.PI) / 180);
  const v = (k) => {
    let y = M.p[3 * k + 1]; let z = M.p[3 * k + 2];
    if (z < hz) {
      const th = bend * Math.min(1, (hz - z) / over); const dz = z - hz;
      [y, z] = [y * Math.cos(th) - dz * Math.sin(th), hz + y * Math.sin(th) + dz * Math.cos(th)];
    }
    // (all of her leaning `lean` degrees into the room, about her feet: her top toward the corridor, -y)
    [y, z] = [y * cl - z * sl, y * sl + z * cl];
    return [M.p[3 * k] * sc, yb + z * sc, y * sc];
  };
  for (let t = 0; t < M.i.length; t += 3) shell.tri([v(M.i[t]), v(M.i[t + 1]), v(M.i[t + 2])]);
  const grp = new THREE.Group(); grp.add(shell.mesh());
  if (S.support) grp.add(statueSupport(at, opts, P, rgb, M, v, { ...S.support, x0of: x0 }));
  return grp;
}

/**
 * A statue's support: a block on the wall, from the wall's back out under her, its front's foot rounded (`round`, m), `y0`..`y1` over the floor, as wide
 * as her footprint -- the bottom of her mesh (its lowest `foot` share), or with `around` all of her in its height (legs
 * through it) -- `margin` round it, and on to the wall; `center`: she and it centred along the segment (wallStatue);
 * its faces the wall's greys (`top`, `front`, `sides`, `under` entries). `P` her place, `v(k)` her corner k there.
 */
function statueSupport(at, opts, P, rgb, M, v, B) {
  let a0 = Infinity, a1 = -Infinity, x0 = Infinity;
  for (let k = 0; k < M.p.length / 3; k++) {
    const [a, y, x] = v(k);
    if (B.around ? (y < B.y0 || y > B.y1) : M.p[3 * k + 2] > (B.foot ?? 0.02) * 4000) continue;   // (`around`: her
    a0 = Math.min(a0, a); a1 = Math.max(a1, a); x0 = Math.min(x0, x);                       // legs in its height)
  }
  a0 -= B.margin; a1 += B.margin; x0 -= B.margin;
  // (its back: the wall's surface over its height, the nearest the blocks come -- P's x is the fixture's less x0)
  const X1 = opts.wall - B.x0of;                     // (into the wall: on to its back -- the user's)
  const pos = [], col = [];
  const tri = (p3, e) => { const cc = rgb(e); for (const q of p3) { pos.push(...P(...q)); col.push(cc.r, cc.g, cc.b); } };
  const quad = (q, e) => { tri([q[0], q[1], q[2]], e); tri([q[0], q[2], q[3]], e); };
  const [A0, A1] = [a0, a1], [Y0, Y1] = [B.y0, B.y1];
  // (its profile, across the wall -- (y, x): the front's foot rounded, radius R, its quarter in N steps; shaded
  // from the front's entry to the underside's across it)
  const R = Math.min(B.round ?? 0, Y1 - Y0, X1 - x0), N = R ? 8 : 0;
  const prof = [[Y1, x0], [Y0 + R, x0]];
  for (let k = 1; k <= N; k++) { const t = (k / N) * Math.PI / 2; prof.push([Y0 + R - R * Math.sin(t), x0 + R - R * Math.cos(t)]); }
  prof.push([Y0, X1], [Y1, X1]);
  const shadeAt = (k) => Math.round(B.front + (B.under - B.front) * k / Math.max(1, N));
  // (round the profile's faces: the front, the curve's strips, the underside, the top)
  for (let k = 0; k < prof.length - 1; k++) {
    const [ya, xa] = prof[k], [yb, xb] = prof[k + 1];
    const e = k === 0 ? B.front : k <= N ? shadeAt(k) : k === N + 1 ? B.under : B.under;
    quad([[A0, ya, xa], [A1, ya, xa], [A1, yb, xb], [A0, yb, xb]], e);
  }
  quad([[A0, Y1, X1], [A1, Y1, X1], [A1, Y1, x0], [A0, Y1, x0]], B.top);
  // (its two sides: the profile, a fan from its top back corner)
  for (const aa of [A0, A1]) for (let k = 0; k < prof.length - 1; k++)
    tri([[aa, Y1, X1], [aa, ...prof[k]], [aa, ...prof[k + 1]]], B.sides);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, poleMaterial());
}

function oskarStatue(at, pal, front, sideCel) {
  const S = STATUE; const side = facing(at); const x0 = 4.01 - S.back;
  const pos = []; const col = []; const c = new THREE.Color();
  const P = (a, y, x) => at(side(a), y, x0 + x);
  const rgb = rgbOf(pal, c);
  const quad = (q, cc) => { for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...P(...q[j])); col.push(cc.r, cc.g, cc.b); } };
  const F = (r, cc) => front.raw[r * front.w + cc], SD = (r, cc) => sideCel.raw[r * sideCel.w + cc];
  const gold = (e) => (e >= 112 && e <= 127) || e === 95;
  // the pedestal: its colour across it the front's columns, straight on (its far side the same, mirrored); its top 10
  const N = 48; const [c0, c1] = S.front.pedCols;
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * 2 * Math.PI, a1 = ((k + 1) / N) * 2 * Math.PI, am = (a0 + a1) / 2;
    const s = Math.cos(am) * S.r; const cc = c0 + Math.round(((s + S.r) / (2 * S.r)) * (c1 - c0));
    const e0 = F(S.front.pedRow, Math.max(c0, Math.min(c1, cc))); const e = e0 === 108 ? 10 : e0;   // (108 a corridor colour --
    // red, green, teal by the palette: 10, its grey in corri01's -- the user's)
    quad([[S.r * Math.cos(a0), 0, S.r * Math.sin(a0)], [S.r * Math.cos(a1), 0, S.r * Math.sin(a1)],
      [S.r * Math.cos(a1), S.h, S.r * Math.sin(a1)], [S.r * Math.cos(a0), S.h, S.r * Math.sin(a0)]], rgb(e));
    quad([[0, S.h, 0], [0, S.h, 0], [S.r * Math.cos(a1), S.h, S.r * Math.sin(a1)], [S.r * Math.cos(a0), S.h, S.r * Math.sin(a0)]], rgb(10));
  }
  // the plinth: a box, the front picture's pixel as the scale (the pedestal 22 of them across)
  const v = (2 * S.r) / (c1 - c0 + 1);
  const box = (a, y, x, sa, sy, sx, cf, cs, ct) => {   // (a box from (a, y, x), its faces: front/back cf, sides cs, top/bottom ct)
    const A = [a, a + sa], Y = [y, y + sy], X = [x, x + sx];
    quad([[A[0], Y[0], X[0]], [A[1], Y[0], X[0]], [A[1], Y[1], X[0]], [A[0], Y[1], X[0]]], cf);
    quad([[A[1], Y[0], X[1]], [A[0], Y[0], X[1]], [A[0], Y[1], X[1]], [A[1], Y[1], X[1]]], cf);
    quad([[A[0], Y[0], X[1]], [A[0], Y[0], X[0]], [A[0], Y[1], X[0]], [A[0], Y[1], X[1]]], cs);
    quad([[A[1], Y[0], X[0]], [A[1], Y[0], X[1]], [A[1], Y[1], X[1]], [A[1], Y[1], X[0]]], cs);
    quad([[A[0], Y[1], X[0]], [A[1], Y[1], X[0]], [A[1], Y[1], X[1]], [A[0], Y[1], X[1]]], ct);
    quad([[A[0], Y[0], X[1]], [A[1], Y[0], X[1]], [A[1], Y[0], X[0]], [A[0], Y[0], X[0]]], ct);
  };
  const pl = S.front.plinth; const pw = (pl.cols[1] - pl.cols[0] + 1) * v, ph = (pl.rows[1] - pl.rows[0] + 1) * v;
  const pd = (S.side.plinthCols[1] - S.side.plinthCols[0] + 1) * v;
  box(-pw / 2, S.h, -pd / 2, pw, ph, pd, rgb(F(pl.rows[0] + 2, pl.cols[0] + 2)), rgb(F(pl.rows[0] + 2, pl.cols[1])), rgb(6));
  // the figure: a posed MakeHuman figure (vr/statues.js, tools/statues), 50 cm high, its front toward the corridor, its
  // feet in the plinth's middle -- a mesh of flat triangles (or voxels); all of it -- skin, clothes, shoes -- in four
  // of the picture figure's dark beiges (its palette ramp 112..126): each face by the angle between its normal and
  // the light, from its back left (60 degrees round from its left toward its back) and a little above -- 0..45
  // degrees the lightest, 45..90, 90..135, 135..180 the darkest
  const M = STATUES.oskar;
  const LIGHT = new THREE.Vector3(0.5, 0.866, 0.4).normalize();   // (its own frame: +x its left, +y its back, +z up)
  const LEVELS = [123, 119, 116, 113];
  const shell = statueShell(P, rgb, LIGHT, LEVELS); const tri = shell.tri;
  if (M.p) {
    const sc = S.fig / 4000; const yb = S.h + ph;
    const at3 = (n) => [M.p[3 * n] * sc, yb + M.p[3 * n + 2] * sc, M.p[3 * n + 1] * sc];
    for (let t = 0; t < M.i.length; t += 3) {
      tri([at3(M.i[t]), at3(M.i[t + 1]), at3(M.i[t + 2])]);
    }
  } else {
    const [nx, ny, nz] = M.n; const s = S.fig / nz; const yb = S.h + ph;
    const filled = new Set(M.v);
    const has = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && filled.has(i + nx * (j + ny * k));
    // (its faces as the plinth's: a along, y up, x depth -- the voxels' i, k, j; each its neighbour, as [di, dj, dk])
    const FACES = [
      [[0, -1, 0], (A, Y, X) => [[A[0], Y[0], X[0]], [A[1], Y[0], X[0]], [A[1], Y[1], X[0]], [A[0], Y[1], X[0]]]],
      [[0, 1, 0], (A, Y, X) => [[A[1], Y[0], X[1]], [A[0], Y[0], X[1]], [A[0], Y[1], X[1]], [A[1], Y[1], X[1]]]],
      [[-1, 0, 0], (A, Y, X) => [[A[0], Y[0], X[1]], [A[0], Y[0], X[0]], [A[0], Y[1], X[0]], [A[0], Y[1], X[1]]]],
      [[1, 0, 0], (A, Y, X) => [[A[1], Y[0], X[0]], [A[1], Y[0], X[1]], [A[1], Y[1], X[1]], [A[1], Y[1], X[0]]]],
      [[0, 0, 1], (A, Y, X) => [[A[0], Y[1], X[0]], [A[1], Y[1], X[0]], [A[1], Y[1], X[1]], [A[0], Y[1], X[1]]]],
      [[0, 0, -1], (A, Y, X) => [[A[0], Y[0], X[1]], [A[1], Y[0], X[1]], [A[1], Y[0], X[0]], [A[0], Y[0], X[0]]]],
    ];
    M.v.forEach((cell) => {
      const i = cell % nx, j = Math.floor(cell / nx) % ny, k = Math.floor(cell / (nx * ny));
      const a = (i - M.o[0]) * s, x = (j - M.o[1]) * s, y = yb + k * s;
      const A = [a, a + s], Y = [y, y + s], X = [x, x + s];
      for (const [[di, dj, dk], q] of FACES) {
        if (has(i + di, j + dj, k + dk)) continue;
        const [p0, p1, p2, p3] = q(A, Y, X);
        tri([p0, p1, p2]); tri([p0, p2, p3]);
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, poleMaterial()), shell.mesh());
  return grp;
}

/** A quad from four points (mesh-local), with uvs (0,0) (1,0) (1,1) (0,1). */
function quadMesh(pts, material) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.Mesh(g, material);
  m.frustumCulled = false;                       // the warp draws far things larger
  return m;
}

/**
 * A wall's frame for the pictures: `at(a, y, x)` the point a across the
 * wall from the cell's middle, y up, x out toward it (vr/kit.js KIT_WALL's). The
 * picture's columns run to your right as you face the wall: `side(s)` the
 * a of a column s metres right of the middle.
 */
function facing(at) {
  const o = new THREE.Vector3(...at(0, 0, 0));
  const u = new THREE.Vector3(...at(1, 0, 0)).sub(o);
  const n = new THREE.Vector3(...at(0, 0, 1)).sub(o);
  const right = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0));
  const sign = u.dot(right) > 0 ? 1 : -1;
  return (s) => sign * s;
}

/** A card of a picture: columns s0..s1 (metres right of the middle), y0..y1, at x. */
function card(at, side, mat, s0, s1, y0, y1, x) {
  return quadMesh([at(side(s0), y0, x), at(side(s1), y0, x), at(side(s1), y1, x), at(side(s0), y1, x)], mat);
}
/** A card showing part of a picture (u0..u1 of its width). */
function cardPart(at, side, mat, s0, s1, y0, y1, x, u0, u1) {
  const m = card(at, side, mat, s0, s1, y0, y1, x);
  m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([u0, 0, u1, 0, u1, 1, u0, 1], 2));
  return m;
}
/** The same picture across it, square to the wall through its middle (a body from the side). */
function crossCard(at, side, mat, s0, s1, y0, y1, x) {
  const sc = side((s0 + s1) / 2); const half = (s1 - s0) / 2;
  return quadMesh([at(sc, y0, x + half), at(sc, y0, x - half), at(sc, y1, x - half), at(sc, y1, x + half)], mat);
}

/** A flat rectangle on a wall (`r`: s0..s1 across, y0..y1 up, at x, as `at` has them), `tex` on
 *  it (0..1 both ways) -- or, `tex` null, drawn by nothing (a target): the info terminal's screen,
 *  its buttons. */
export function makeTerminalPanel(at, tex, r) {
  const side = facing(at);
  const mat = tex ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  return quadMesh([at(side(r.s0), r.y0, r.x), at(side(r.s1), r.y0, r.x), at(side(r.s1), r.y1, r.x), at(side(r.s0), r.y1, r.x)], mat);
}

/**
 * The plan on the info terminal's circle (`disc`: its middle s, y, its radius r, at x -- as `at`
 * has them): `tex` (vr/terminalmap.js's, the circle's square) on it, its pixels.
 */
export function makeTerminalPlan(at, tex, disc) {
  const side = facing(at);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  const { s, y, r, x } = disc;
  const [kx, ky] = tex.userData.span || [1, 1];   // (the circle's square and the margin round it, vr/terminalmap.js)
  const a = r * kx; const b = r * ky;
  return quadMesh([at(side(s - a), y - b, x), at(side(s + a), y - b, x), at(side(s + a), y + b, x), at(side(s - a), y + b, x)], mat);
}

// The gmod01 pictures built as a block on struts (makeBlock), wherever they hang in the baked look:
// each at the original's scale (38.4 px a metre: its front view's pixels), on two struts into the gap
// under the middle block (1.15..1.20 m) -- the user's: _ASCHE and _AQUA 1.90 x 1.30 m, 1.00..2.30 m over
// the floor, 10 cm off the middle block; the portrait ones (_FEUER, _SEULE) 2 m high, from 0.70 m, 30 cm off
// the middle block (the new wall's band and lower block came out into them at 20 cm -- the user's)
const STRUTS = { at: 1.15, size: 0.05, len: 1.0, apart: 1.0 };
const STRUTS_TALL = { ...STRUTS, at: [1.15, 2.50] };   // (the tall ones: two more into the gap over the middle block, 2.50..2.55 m)
const PICTURE_BLOCKS = {
  'gmod01:_ASCHE': { picCrop: { right: 1, bottom: 1 }, w: 1.90, h: 1.30, bottom: 1.00, out: 0.10 },
  'gmod01:_AQUA': { picCrop: { right: 1, bottom: 1 }, w: 1.90, h: 1.30, bottom: 1.00, out: 0.10 },
  // ("I want you!": a paper poster, 51 x 65 -- its edges the paper's greys)
  'gmod01:_FEUER': { picCrop: { right: 1 }, w: 2.0 * 51 / 65, h: 2.0, bottom: 0.70, out: 0.30, struts: STRUTS_TALL, edge: { top: 32, sides: 27, back: 17 } },
  // ("Rocky Mountains": gold-framed, 52 x 66 -- its edges its frame's golds)
  'gmod01:_SEULE': { w: 2.0 * 52 / 66, h: 2.0, bottom: 0.70, out: 0.30, struts: STRUTS_TALL, edge: { top: 118, sides: 116, back: 112 } },
};

// gmod02's _ASCHE, "Ein stationärer Ionisator", in its niche (vr/kitcells.js isAlcove): a base plate
// 1 m across, 5 cm high, a support 40 cm across, 80 cm high, a ball 1 m across on it (the user's) -- in its golds (its side view's,
// 112..125), each facet by how much it faces the walls (across the corridor: the lightest), as the pole's
const STATIONARY = { base: { r: 0.50, h: 0.05 }, support: { r: 0.20, h: 0.80 }, ball: { r: 0.50 },
  back: 0.80,   // (its middle that far in front of the niche's back, corridor.py make_door alcove: 4.01 m from the middle)
  ramps: { ball: [125, 121, 118, 116, 114, 112], support: [118, 116, 114, 112], base: [116, 115, 113, 112] } };
// (its colours: its front view's (gmod02 _ASCHE.M) laid on it straight from the corridor, front and back
// alike -- the ball's grille, its light rim, the support's grooves; its ball there 41 px across, its middle
// column 53, row 62.5; the support's top row 84; what the picture lacks (the base, past its edge) its golds)
const STATIONARY_PIC = { ballPx: 41, col: 53, ballRow: 62.5, supportRow: 84, turn: 90 };   // (turn: the picture that many degrees round,
// counter-clockwise seen from above -- the user's)
function stationaryIonisator(at, pal, cel) {
  const side = facing(at);
  const x0 = 4.01 - STATIONARY.back;
  const pos = []; const col = []; const c = new THREE.Color();
  const P = (r, a, y) => at(side(r * Math.cos(a)), y, x0 + r * Math.sin(a));
  const shade = (ramp, nAcross) => {               // (nAcross: |the normal's part across the corridor|, 0..1)
    const e = ramp[Math.min(ramp.length - 1, Math.floor((1 - nAcross) * ramp.length))];
    return c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace).clone();
  };
  const quad = (q, cc) => { for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) { pos.push(...v); col.push(cc.r, cc.g, cc.b); } };
  const N = 96;
  const pic = STATIONARY_PIC; const px = (2 * STATIONARY.ball.r) / pic.ballPx;
  const isObj = (v) => (v >= 112 && v <= 127) || (v >= 1 && v <= 24) || v === 64 || v === 65 || v === 35 || v === 38;   // (its golds, greys, dark reds, highlights)
  const picAt = (sAlong, row) => {                 // (the front view's entry there, or null: its backdrop, or off it)
    if (!cel) return null;
    const col = Math.round(pic.col + sAlong / px - 0.5); const r = Math.round(Math.min(cel.h - 1, row) - 0.5);
    if (col < 0 || col >= cel.w || r < 0) return null;
    const v = cel.raw[r * cel.w + col];
    return isObj(v) ? v : null;
  };
  const ring = (r0, y0, r1, y1, ramp, ny = 0, rowOf = null, squeeze = 1, lift = null) => {   // (a band round its axis; ny: its normal's up;
    for (let k = 0; k < N; k++) {                                  //  rowOf: the picture's row at a height)
      const a0 = (k / N) * 2 * Math.PI; const a1 = ((k + 1) / N) * 2 * Math.PI; const am = (a0 + a1) / 2;
      const rm = (r0 + r1) / 2; const ym = (y0 + y1) / 2;
      let e = rowOf ? picAt(rm * squeeze * Math.cos(am - (side(1) * pic.turn * Math.PI) / 180), rowOf(ym)) : null;   // (squeeze: its width on the picture's)
      if (e !== null && lift) e = lift(e);
      const cc = e !== null ? c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace).clone()
        : shade(ramp, Math.abs(Math.sin(am)) * Math.sqrt(1 - ny * ny));
      quad([P(r0, a0, y0), P(r0, a1, y0), P(r1, a1, y1), P(r1, a0, y1)], cc);
    }
  };
  const { base, support, ball, ramps } = STATIONARY;
  // the base: the support's colours on it, the picture's -- its grooves round it as the support's (squeezed: its
  // width the support's on the picture) -- the user's: in its own golds it did not match
  const footRow = () => pic.supportRow + support.h / px - 0.5;
  ring(base.r, 0, base.r, base.h, ramps.base, 0, footRow, support.r / base.r);
  // (its top in rings, out from the support: each ring the support's colour that far across it -- its stripes as
  // circles round the support, not spokes)
  const liftDark = (e) => ((e >= 1 && e <= 24) || e === 64 || e === 65 ? 113 : e);   // (its dark rings a dark gold: the black, too strong)
  const TR = 12;
  for (let j = 0; j < TR; j++) {
    const ra = support.r + ((base.r - support.r) * j) / TR, rb = support.r + ((base.r - support.r) * (j + 1)) / TR;
    const across = (((j + 0.5) / TR) * support.r) / ((ra + rb) / 2);   // (its middle on the picture: from the support's middle out)
    ring(ra, base.h, rb, base.h, ramps.base, 1, footRow, across, liftDark);
  }
  const cy = base.h + support.h + ball.r * Math.cos(Math.asin(support.r / ball.r));   // (the ball's middle: on the support)
  const top = base.h + support.h;
  ring(support.r, base.h, support.r, top, ramps.support, 0, (y) => pic.supportRow + (top - y) / px);   // the support
  const M = 48;
  for (let i = 0; i < M; i++) {                    // the ball, bottom to top
    const t0 = Math.PI - (i / M) * Math.PI; const t1 = Math.PI - ((i + 1) / M) * Math.PI;
    ring(ball.r * Math.sin(t0), cy + ball.r * Math.cos(t0), ball.r * Math.sin(t1), cy + ball.r * Math.cos(t1), ramps.ball,
      Math.cos((t0 + t1) / 2), (y) => pic.ballRow - (y - cy) / px);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g, poleMaterial()));
  return grp;
}

// gmod02's `_BLUM3` remade -- the user's: a glass cylinder `r` m round from `y0` up `h` m (a little taller than the
// middle block), in the segment's middle, its back `clear` m off the wall where that comes nearest over `wallAt`; its
// top a cap -- a short rim, a flat dome, dark green -- a bulb hanging under it in a pale ring; its foot a socket
// narrowing down, the floor's tint, moss on it inside the glass; an arm from the socket's back, curving back and up
// into block #2 (the side view's). Each part's colours a ramp, picked by its faces' facing to `light` (along, up, out
// -- from the front left, above); palette entries as the pictures' (14 left out: not grey in every palette)
const BLUM3 = { r: 0.25, y0: 0.675, h: 1.70, clear: 0.11, wallAt: [1.125, 2.825], glass: { colour: 0xd8eef0, opacity: 0.04, edge: 0.35 },
  light: [-0.5, 0.6, -0.6], around: 32,
  cap: { r: 0.27, rim: [-0.015, 0.02], dome: 0.11, ramp: [39, 40, 41, 42, 43, 44], ring: { r: [0.035, 0.06], colour: 47 } },
  bulb: { r: 0.035, colour: 95, halo: { r: 0.08, strength: 0.35 } },
  socket: { r: 0.26, rim: [-0.005, 0.015], foot: { r: 0.15, at: -0.13 }, bottom: -0.16, ramp: [104, 103, 102, 101] },
  moss: { h: 0.03, colours: [41, 42, 42, 43, 47] },
  arm: null, near: 0.01, toward: 0.10,
  // the tree in it: traced from `.M` -- its pixels [column, row]; columns 16 the axis, `px` m each, rows from `rows`
  // (the moss's top) to the glass's top -- the trunk and its branches each a line [column, row, radius m]; each branch
  // leaning `lean` m forward (- back) per metre along it; its wood's colours a ramp, by its faces' facing to the bulb. Its
  // blossoms each cluster of the picture's oranges [column, row, its pixels, its colour]: little faceted lumps, unlit,
  // a yellow heart in the big ones, a faint glow round each, added (the user's)
  tree: { px: 0.0156, rows: [100, 11], maxR: 0.22, seed: 11, thick: 1.6, grown: null, grownTop: 0.1, grownTurn: 0, grownThick: 1,   // (grown: 'blum3' -- Sapling's whole tree)
    // (twigs: fine ones grown on the traced branches -- the user's: the picture's bonsai bends kept, natural fine
    // branching added: from the picture's rows above `row`, every `every` m along a branch maybe one (`chance`), `len` m
    // long, forking `forks` times -- two each, `angle` degrees apart, shorter by `shrink` -- tapering `r` m, inside the glass)
    twigs: { row: 62, every: 0.05, chance: 0.7, len: [0.07, 0.14], forks: 2, angle: 38, shrink: 0.65, r: [0.0035, 0.0012], up: 0.5 },
      // (grown: its wood vr/plants.js's tree, Sapling's -- the user's, to compare; null: the traced one)
      // (thick: the wood's radii times that -- the user's: more massive)
    pixel: null,   // (pixel: in cubes that big -- the user's: 0.02; off again)
    ramp: [117, 118, 119, 120, 121, 122, 123],
    branches: [   // (smoothed where the trace zigzagged pixel by pixel; the twigs rising, none flat or drooping -- the user's)
      { lean: 0.00, pts: [[18, 101, 0.024], [17, 96, 0.022], [17.5, 92, 0.021], [18.5, 87, 0.020], [18.8, 82, 0.019], [18, 78, 0.018],
        [16.5, 74, 0.017], [14.8, 70.5, 0.016], [13.3, 66.5, 0.015], [13, 63, 0.014], [13.8, 60.5, 0.013]] },
      { lean: -0.70, pts: [[18, 78, 0.009], [21.5, 75.5, 0.007], [24.5, 72, 0.004]] },
      { lean: 0.60, pts: [[18.5, 87, 0.008], [15, 85, 0.006], [12, 82, 0.004]] },
      { lean: -0.60, pts: [[18.5, 90, 0.006], [15.5, 87.5, 0.004]] },
      { lean: -0.25, pts: [[13.8, 60.5, 0.011], [17.5, 58.5, 0.010], [21, 56.5, 0.009], [23.5, 53.5, 0.008], [24.5, 49, 0.007], [23.8, 44, 0.007],
        [22.5, 40, 0.006], [22.6, 35, 0.005], [23.3, 30, 0.005], [25, 26, 0.004], [26.5, 22, 0.003]] },
      { lean: 0.25, pts: [[13.8, 60.5, 0.011], [16, 56.5, 0.010], [17.8, 52, 0.009], [18.2, 47, 0.008], [17.2, 43, 0.007], [16, 39.5, 0.006],
        [15.5, 35, 0.006], [14.8, 30.5, 0.005], [15, 26.5, 0.004], [16, 23, 0.003]] },
      { lean: 0.70, pts: [[16, 56.5, 0.006], [14, 54.5, 0.005], [12, 52, 0.003]] },
      { lean: -0.60, pts: [[14.8, 30.5, 0.004], [12.5, 28.5, 0.003]] },
      { lean: 0.70, pts: [[15, 26.5, 0.004], [12.5, 23.5, 0.003]] },
      { lean: -0.60, pts: [[22.6, 35, 0.004], [19.5, 32.5, 0.003]] },
      { lean: 0.60, pts: [[24.5, 49, 0.004], [21.5, 46.5, 0.003]] },
    ],
    blossoms: [[23.3, 28.8, 47, 85], [12.5, 26, 4, 85], [13.9, 35, 14, 85], [24.5, 39, 2, 85], [14.8, 45.3, 20, 85], [21, 49, 1, 85],
      [22, 53, 3, 86], [14.5, 67, 2, 80], [16, 71, 1, 76], [18.5, 75, 2, 82], [20.5, 80, 4, 82], [20.5, 85, 2, 74], [16.5, 89, 2, 82]],
    lump: [0.014, 0.026], per: 2.5, heart: 94, oranges: [81, 82, 85, 86], glow: { strength: 0.08, r: 0.02 } } };   // (toward: then that much nearer the wall -- the user's)   // (the arm off -- the user's: { w: 0.06, from: [0, -0.12], via: [0.20, -0.16], to: [0.33, 0.03], segments: 10, ramp: [8, 11, 12, 13, 15] } it was)
function blum3Remake(at, opts, pal) {
  const side = facing(at); const B = BLUM3, y0 = B.y0, y1 = B.y0 + B.h;
  const [w0, w1] = B.wallAt ?? [y0, y1];   // (`wallAt`: the heights the wall is measured over -- fixed, so lowering it
  let xs = Infinity; for (let y = w0; y <= w1 + 1e-9; y += 0.005) xs = Math.min(xs, opts.surfaceAt(y));   // moves it down only)
  let x = xs - B.clear - B.r;
  // (and out as far as it must to stay `near` m off the wall all down it -- block #2's slope comes out below: its
  // radius over its height, the socket's taper and the glass's, against the wall's surface there)
  const So = B.socket;
  const rAt = (y) => (y >= y0 + So.rim[0] ? (y <= y0 + So.rim[1] ? So.r : y <= y1 ? B.r : 0)
    : y >= y0 + So.foot.at ? So.foot.r + ((So.r - So.foot.r) * (y - y0 - So.foot.at)) / (So.rim[0] - So.foot.at) : So.foot.r);
  for (let y = y0 + So.bottom; y <= y1; y += 0.005) x = Math.min(x, opts.surfaceAt(y) - (B.near ?? 0) - rAt(y));
  x += B.toward ?? 0;
  const P2 = (u, yy, v) => at(side(u), yy, x + v);
  const c = new THREE.Color();
  const rgb = rgbOf(pal, c);
  const L = new THREE.Vector3(...B.light).normalize();
  const shade = (ramp, n) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(((n.dot(L) + 1) / 2) * (ramp.length - 1))))];
  const pos = [], col = [];
  const tri = (q, e) => { const cc = rgb(e); for (const p3 of q) { pos.push(...P2(...p3)); col.push(cc.r, cc.g, cc.b); } };
  const quad = (q, e) => { tri([q[0], q[1], q[2]], e); tri([q[0], q[2], q[3]], e); };
  // (a turned part: its profile [r, y], traced so that its outside is to the right going along it -- up its sides,
  // in over its tops, out along its undersides -- each band coloured by its facing; `pick` may set a band's own)
  const N = B.around;
  const lathe = (prof, ramp, pick) => {
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, ya] = prof[k], [r1, yb] = prof[k + 1]; const dr = r1 - r0, dy = yb - ya, l = Math.hypot(dr, dy);
      if (l < 1e-9) continue;
      const [nr, ny] = [dy / l, -dr / l];
      for (let j = 0; j < N; j++) {
        const t0 = (j / N) * 2 * Math.PI, t1 = ((j + 1) / N) * 2 * Math.PI, tm = (t0 + t1) / 2;
        const e = pick?.(k, r0, r1) ?? shade(ramp, new THREE.Vector3(Math.cos(tm) * nr, ny, Math.sin(tm) * nr));
        quad([[r0 * Math.cos(t0), ya, r0 * Math.sin(t0)], [r0 * Math.cos(t1), ya, r0 * Math.sin(t1)],
          [r1 * Math.cos(t1), yb, r1 * Math.sin(t1)], [r1 * Math.cos(t0), yb, r1 * Math.sin(t0)]], e);
      }
    }
  };
  // the cap: out along its underside from the bulb, up its rim, over the dome (an ellipse's quarter) to its top
  const C = B.cap, cb = y1 + C.rim[0], ct = y1 + C.rim[1];
  const dome = Array.from({ length: 9 }, (_, k) => { const t = ((k + 1) / 9) * (Math.PI / 2); return [C.r * Math.cos(t), ct + C.dome * Math.sin(t)]; });
  lathe([[0, cb], [C.ring.r[0], cb], [C.ring.r[1], cb], [C.r, cb], [C.r, ct], ...dome], C.ramp,
    (k) => (k === 1 ? C.ring.colour : null));
  // the bulb hanging under it: a ball, unlit -- and round it a faint glow, added
  const Bu = B.bulb, by = cb - Bu.r;
  const ball = Array.from({ length: 9 }, (_, k) => { const t = -Math.PI / 2 + (k / 8) * Math.PI; return [Bu.r * Math.cos(t), by + Bu.r * Math.sin(t)]; });
  lathe(ball, null, () => Bu.colour);
  // the socket: up from its rounded bottom, out along its taper, up its rim, in over its top (under the moss)
  const S = B.socket, F = S.foot;
  const bottom = Array.from({ length: 5 }, (_, k) => { const t = (k / 4) * (Math.PI / 2); return [F.r * Math.sin(t), y0 + F.at - (F.at - S.bottom) * Math.cos(t)]; });
  lathe([...bottom, [S.r, y0 + S.rim[0]], [S.r, y0 + S.rim[1]], [0, y0 + S.rim[1]]], S.ramp);
  // the moss on it, inside the glass: a disc, its top's facets each one of its colours
  const Mo = B.moss, mb = y0 + S.rim[1], mt = mb + Mo.h, mr = B.r - 0.004;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let j = 0; j < N; j++) {
    const t0 = (j / N) * 2 * Math.PI, t1 = ((j + 1) / N) * 2 * Math.PI;
    const [a0, a1] = [[mr * Math.cos(t0), mr * Math.sin(t0)], [mr * Math.cos(t1), mr * Math.sin(t1)]];
    quad([[a0[0], mb, a0[1]], [a1[0], mb, a1[1]], [a1[0], mt, a1[1]], [a0[0], mt, a0[1]]], Mo.colours[0]);
    const h0 = [a0[0] * 0.5, a0[1] * 0.5], h1 = [a1[0] * 0.5, a1[1] * 0.5];   // (two rings of facets: outer, inner)
    const pickM = () => Mo.colours[Math.floor(rnd() * Mo.colours.length)];
    quad([[a0[0], mt, a0[1]], [h0[0], mt, h0[1]], [h1[0], mt, h1[1]], [a1[0], mt, a1[1]]], pickM());
    tri([[0, mt, 0], [h1[0], mt, h1[1]], [h0[0], mt, h0[1]]], pickM());
  }
  // the arm: a square bar along a curve (a quadratic: from, via, to -- [out, up] from the socket's axis and the
  // glass's foot), from inside the socket back and up into block #2
  const A = B.arm; if (A) { const hw = A.w / 2;
  const bez = (t) => [0, 1].map((i) => (1 - t) * (1 - t) * A.from[i] + 2 * (1 - t) * t * A.via[i] + t * t * A.to[i]);
  for (let k = 0; k < A.segments; k++) {
    const [p, q] = [bez(k / A.segments), bez((k + 1) / A.segments)];
    const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); const nv = [-d[1] / l, d[0] / l];   // (its up, across the curve)
    const pv = nv[1] < 0 ? [-nv[0], -nv[1]] : nv;
    const pts = (v, y, su, sn) => [su * hw, y0 + y + sn * hw * pv[1], v + sn * hw * pv[0]];
    const faces = [[[-1, 1], [1, 1], new THREE.Vector3(0, pv[1], pv[0])], [[1, -1], [-1, -1], new THREE.Vector3(0, -pv[1], -pv[0])],
      [[-1, -1], [-1, 1], new THREE.Vector3(-1, 0, 0)], [[1, 1], [1, -1], new THREE.Vector3(1, 0, 0)]];
    for (const [[su0, sn0], [su1, sn1], n] of faces)
      quad([pts(p[0], p[1], su0, sn0), pts(p[0], p[1], su1, sn1), pts(q[0], q[1], su1, sn1), pts(q[0], q[1], su0, sn0)], shade(A.ramp, n));
  }
  }
  // the tree: its picture's lines as tubes, then its blossoms
  const Tr = B.tree; const glows = [];
  if (Tr) {
    let sd = Tr.seed; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const tb = mt, tt = y1 - 0.02;   // (the rows' heights: the moss's top up to just under the cap)
    const Y = (row) => tb + ((Tr.rows[0] - row) / (Tr.rows[0] - Tr.rows[1])) * (tt - tb);
    const U = (col) => (col - 16) * Tr.px;
    const bulbAt = new THREE.Vector3(0, by, 0);
    const pt3 = new Map();   // (a point's place, so a branch starts where its parent passes: [col,row] -> Vector3)
    const keyOf = (q) => `${q[0]},${q[1]}`;
    const clampR = (v3) => { const r = Math.hypot(v3.x, v3.z); if (r > Tr.maxR) { v3.x *= Tr.maxR / r; v3.z *= Tr.maxR / r; } return v3; };
    const SIDES = 6; const solids = [], lumps = [];   // (for the cubes: the wood's pieces, the blossoms' lumps)
    // (grown -- `grown`: its wood a tree of vr/plants.js's instead, Sapling's (tools/plants): its root on the moss, its top
    // `grownTop` m under the cap, its crown squeezed to `maxR`; each line [x, y, z, radius] in the lamp's frame)
    const buildTube = (PT, RD, SIDES = 6) => {
      // (each ring's axes carried on from the last one's -- its first across the next tangent -- so the tube never
      // twists between two: a fixed reference, switched where the line turns steep, turned some rings a quarter)
      let e1p = null;
      const rings = PT.map((v3, k) => {
        const tng = new THREE.Vector3().subVectors(PT[Math.min(PT.length - 1, k + 1)], PT[Math.max(0, k - 1)]).normalize();
        let e1 = e1p ? e1p.clone().addScaledVector(tng, -e1p.dot(tng)) : null;
        if (!e1 || e1.lengthSq() < 1e-8) e1 = new THREE.Vector3().crossVectors(tng, Math.abs(tng.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0));
        e1.normalize(); e1p = e1; const e2 = new THREE.Vector3().crossVectors(tng, e1);
        return Array.from({ length: SIDES }, (_, j2) => { const t = (j2 / SIDES) * 2 * Math.PI;
          return { p: v3.clone().addScaledVector(e1, Math.cos(t) * RD[k]).addScaledVector(e2, Math.sin(t) * RD[k]),
            n: e1.clone().multiplyScalar(Math.cos(t)).addScaledVector(e2, Math.sin(t)) }; });
      });
      for (let k = 0; k < PT.length - 1; k++) solids.push({ a: PT[k], b: PT[k + 1], ra: RD[k], rb: RD[k + 1] });
      if (!Tr.pixel) for (let k = 0; k < PT.length - 1; k++) for (let j2 = 0; j2 < SIDES; j2++) {
        const [a0, a1, b0, b1] = [rings[k][j2], rings[k][(j2 + 1) % SIDES], rings[k + 1][j2], rings[k + 1][(j2 + 1) % SIDES]];
        const mid = a0.p.clone().add(a1.p).add(b0.p).add(b1.p).multiplyScalar(0.25);
        const nrm = a0.n.clone().add(a1.n).normalize(); const toB = bulbAt.clone().sub(mid).normalize();
        const e = Tr.ramp[Math.max(0, Math.min(Tr.ramp.length - 1, Math.round(((nrm.dot(toB) + 1) / 2) * (Tr.ramp.length - 1))))];
        quad([a0.p, a1.p, b1.p, b0.p].map((v3) => [v3.x, v3.y, v3.z]), e);
      }
      const tip = PT[PT.length - 1]; if (!Tr.pixel) tri([[tip.x, tip.y + 0.001, tip.z], ...[rings[PT.length - 1][0], rings[PT.length - 1][2]].map((r2) => [r2.p.x, r2.p.y, r2.p.z])], Tr.ramp[2]);
    };
    const grown = Tr.grown && PLANTS[Tr.grown]; const tips = [];
    const lines = [];
    if (grown) {
      let i0 = 0; const raw3 = [];
      for (const n of grown.n) { const ln = []; for (let j = 0; j < n; j++, i0 += 4) ln.push(grown.b.slice(i0, i0 + 4).map((v) => v / 1000)); if (ln.length > 1) raw3.push(ln); }
      let hTop = 0; for (const ln of raw3) for (const [, y] of ln) hTop = Math.max(hTop, y);
      // (fitted: scaled to the height it has, its lean taken out -- its crown's middle shifted back over its root, more
      // the higher up, so its bends stay -- and what still reaches past `maxR` pulled in softly; its wood as thick
      // as that scale says, times `grownThick`)
      const k = (tt - (Tr.grownTop ?? 0.1) - tb) / hTop;
      let cx = 0, cz = 0, cn = 0; for (const ln of raw3) for (const [x, y, z] of ln) if (y > hTop * 0.5) { cx += x; cz += z; cn++; }
      cx /= Math.max(1, cn); cz /= Math.max(1, cn);
      const tc = Math.cos(((Tr.grownTurn ?? 0) * Math.PI) / 180), ts = Math.sin(((Tr.grownTurn ?? 0) * Math.PI) / 180);   // (turned about its trunk)
      const fit = ([x, y, z, r]) => { const f = Math.min(1, y / (hTop * 0.75)); let px2 = (x - cx * f) * k, pz2 = (z - cz * f) * k;
        const d = Math.hypot(px2, pz2); if (d > 1e-6) { const d2 = Tr.maxR * Math.tanh(d / Tr.maxR); px2 *= d2 / d; pz2 *= d2 / d; }
        return [px2 * tc - pz2 * ts, tb + y * k, px2 * ts + pz2 * tc, r * k * (Tr.grownThick ?? 1)]; };
      for (const ln of raw3) lines.push(ln.map(fit));
    }
    for (const Br of (grown ? lines.map((ln) => ({ grownLine: ln })) : Tr.branches)) {
      const q = Br.grownLine ? Br.grownLine.map(([x, y, z, r]) => [`g${x.toFixed(4)}`, `${y.toFixed(4)},${z.toFixed(4)}`, Math.max(r, 0.0015)])
        : Br.pts.map(([c2, r2, rad]) => [c2, r2, rad * (Tr.thick ?? 1)]); const n0 = q.length;
      if (Br.grownLine) {   // (its own places: no tracing, no lean)
        const P3g = Br.grownLine.map(([x, y, z]) => new THREE.Vector3(x, y, z));
        buildTube(P3g, q.map((p) => p[2]));
        if (q[n0 - 1][2] < 0.004) tips.push(P3g[n0 - 1]);
        continue;
      }
      let run = 0;   // (its length so far, seen from the front: `lean` the depth it gains per metre of it)
      const P3 = q.map((p, k) => { if (k) run += Math.hypot(U(p[0]) - U(q[k - 1][0]), Y(p[1]) - Y(q[k - 1][1]));
        return pt3.get(keyOf(p)) ?? clampR(new THREE.Vector3(U(p[0]), Y(p[1]), Br.lean * run + (rn() - 0.5) * 0.02)); });
      // (a branch starts on its parent: where its first point is none of theirs, on the nearest point of the wood
      // before it, as seen from the front -- that point's depth too; its lean from there)
      if (solids.length && !pt3.has(keyOf(q[0]))) {
        const f2 = P3[0]; let best = null, bd = Infinity;
        for (const S2 of solids) {
          const da = S2.b.x - S2.a.x, dy = S2.b.y - S2.a.y, L2 = da * da + dy * dy;
          const t = L2 ? Math.max(0, Math.min(1, ((f2.x - S2.a.x) * da + (f2.y - S2.a.y) * dy) / L2)) : 0;
          const on = S2.a.clone().lerp(S2.b, t); const d = Math.hypot(on.x - f2.x, on.y - f2.y);
          if (d < bd) { bd = d; best = on; }
        }
        const dz = best.z - P3[0].z; P3.forEach((v3, k) => { if (k === 0) v3.copy(best); else if (!pt3.has(keyOf(q[k]))) v3.z += dz; });
      }
      P3.forEach((v3, k) => { if (!pt3.has(keyOf(q[k]))) pt3.set(keyOf(q[k]), v3); });
      buildTube(P3, q.map((p) => p[2]));
    }
    // (the fine twigs on the traced wood -- `twigs`; their ends the blossoms' places too)
    const Tw = !grown && Tr.twigs;
    if (Tw) {
      const yMin = Y(Tw.row), base = solids.slice();
      const perp = (d) => { const a = Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0); return new THREE.Vector3().crossVectors(d, a).normalize(); };
      const grow = (p0, dir, len, r0, level) => {
        const m = 3, PT = [p0.clone()], RD = [r0]; let d = dir.clone();
        for (let j = 1; j <= m; j++) {   // (a few pieces, each turned a little: a twig is not straight)
          d.add(new THREE.Vector3(rn() - 0.5, rn() - 0.5 + 0.15, rn() - 0.5).multiplyScalar(0.35)).normalize();
          PT.push(clampR(PT[j - 1].clone().addScaledVector(d, len / m))); RD.push(r0 + ((Tw.r[1] - r0) * j) / m); }
        buildTube(PT, RD, 4);
        const end = PT[m];
        if (level < Tw.forks) for (const sg of [-1, 1]) {
          const ax = perp(d).applyAxisAngle(d, rn() * Math.PI);
          const nd = d.clone().applyAxisAngle(ax, (sg * Tw.angle * Math.PI) / 360 * 2 * (0.6 + 0.8 * rn())).addScaledVector(new THREE.Vector3(0, 1, 0), Tw.up * 0.3).normalize();
          grow(end, nd, len * Tw.shrink, RD[m], level + 1);
        } else tips.push(end);
      };
      for (const S2 of base) {
        const segV = S2.b.clone().sub(S2.a), L2 = segV.length(); if (L2 < 1e-6) continue;
        const dirS = segV.clone().normalize();
        for (let t = 0; t < L2; t += Tw.every) {
          const p0 = S2.a.clone().addScaledVector(dirS, t); if (p0.y < yMin || rn() > Tw.chance) continue;
          const out = perp(dirS).applyAxisAngle(dirS, rn() * 2 * Math.PI);
          const d0 = dirS.clone().multiplyScalar(0.5).add(out).addScaledVector(new THREE.Vector3(0, 1, 0), Tw.up).normalize();
          const rr = S2.ra + (S2.rb - S2.ra) * (t / L2);
          grow(p0.addScaledVector(out, rr * 0.8), d0, Tw.len[0] + (Tw.len[1] - Tw.len[0]) * rn(), Math.min(Tw.r[0], rr * 0.6), 0);
        }
      }
    }
    // (its blossoms: per cluster a few lumps -- one per `per` of its pixels -- round its middle, spread as it was wide)
    const lump = (cx, cy, cz, r, e, heart) => {
      if (Tr.pixel) { lumps.push({ c: new THREE.Vector3(cx, cy, cz), r, e, heart }); return; }
      const V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([a2, b2, c2]) => [cx + a2 * r * (0.8 + 0.4 * rn()), cy + b2 * r * (0.8 + 0.4 * rn()), cz + c2 * r * (0.8 + 0.4 * rn())]);
      for (const [i0, i1, i2] of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]])
        tri([V[i0], V[i1], V[i2]], heart && i1 === 2 ? Tr.heart : (i0 === 3 || i1 === 3 ? Tr.oranges[0] : e));
    };
    for (const [col, row, npx, e] of Tr.blossoms) {
      const cand = grown ? tips : [...pt3.values()];
      const near = cand.reduce((b2, v3) => (Math.hypot(v3.x - U(col), v3.y - Y(row)) < Math.hypot(b2.x - U(col), b2.y - Y(row)) ? v3 : b2));
      const c3 = grown ? near.clone().add(new THREE.Vector3(0, -0.01, 0)) : clampR(new THREE.Vector3(U(col), Y(row), near.z));   // (grown: on its twig's end)
      const k = Math.max(1, Math.round(npx / (Tr.per ?? 4))), spread = Math.sqrt(npx) * Tr.px * 0.5;
      for (let m = 0; m < k; m++) {
        const ang = rn() * 2 * Math.PI, d = k > 1 ? spread * Math.sqrt(rn()) : 0;
        const r = Tr.lump[0] + (Tr.lump[1] - Tr.lump[0]) * (npx > 3 ? rn() : 0);
        const pl = clampR(new THREE.Vector3(c3.x + Math.cos(ang) * d, c3.y + (rn() - 0.5) * spread, c3.z + Math.sin(ang) * d));
        lump(pl.x, pl.y, pl.z, npx > 1 ? r : Tr.lump[0] * 0.7, Tr.oranges.includes(e) ? Tr.oranges[Math.floor(rn() * Tr.oranges.length)] : e, npx >= 10 && rn() < 0.5);
      }
      if (Tr.glow && Tr.oranges.includes(e)) glows.push([c3, spread + Tr.glow.r, e]);
    }
    // (pixelated: each cube of the grid -- `pixel` m, on the lamp's axes -- that the wood or a blossom reaches into
    // filled; the wood's at least one cube thick, so the twigs stay whole; a blossom's over the wood. Each cube's open
    // faces only: the wood's shaded by their facing to the bulb, a blossom's its colour, a heart's middle the heart's)
    if (Tr.pixel) {
      const cs = Tr.pixel, cell = new Map(); const K = (i, j2, k) => `${i},${j2},${k}`;
      const visit = (lo, hi, fn) => { for (let i = Math.floor(lo.x / cs); i <= Math.floor(hi.x / cs); i++)
        for (let j2 = Math.floor(lo.y / cs); j2 <= Math.floor(hi.y / cs); j2++) for (let k = Math.floor(lo.z / cs); k <= Math.floor(hi.z / cs); k++)
          fn(i, j2, k, new THREE.Vector3((i + 0.5) * cs, (j2 + 0.5) * cs, (k + 0.5) * cs)); };
      const seg = new THREE.Vector3(), w2 = new THREE.Vector3();
      for (const S2 of solids) {
        const R = Math.max(S2.ra, S2.rb, cs * 0.55);
        const lo = S2.a.clone().min(S2.b).subScalar(R), hi = S2.a.clone().max(S2.b).addScalar(R);
        seg.subVectors(S2.b, S2.a); const L2 = seg.lengthSq();
        visit(lo, hi, (i, j2, k, cc) => {
          const t = Math.max(0, Math.min(1, w2.subVectors(cc, S2.a).dot(seg) / L2));
          const d = w2.copy(S2.a).addScaledVector(seg, t).distanceTo(cc);
          if (d <= Math.max(S2.ra + (S2.rb - S2.ra) * t, cs * 0.55)) cell.set(K(i, j2, k), cell.get(K(i, j2, k)) ?? null);
        });
      }
      for (const Lm of lumps) {
        const R = Math.max(Lm.r, cs * 0.55); let best = null, bd = Infinity;
        visit(Lm.c.clone().subScalar(R), Lm.c.clone().addScalar(R), (i, j2, k, cc) => {
          const d = cc.distanceTo(Lm.c); if (d <= R) { cell.set(K(i, j2, k), Lm.e); if (d < bd) { bd = d; best = K(i, j2, k); } } });
        if (Lm.heart && best) cell.set(best, Tr.heart);
      }
      const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      for (const [key, e] of cell) {
        const [i, j2, k] = key.split(',').map(Number); const c0 = new THREE.Vector3(i * cs, j2 * cs, k * cs);
        for (const f of FACES) {
          if (cell.has(K(i + f[0], j2 + f[1], k + f[2]))) continue;
          const ax = f.findIndex((x2) => x2 !== 0), sg = f[ax];
          const o = [1, 2, 0][ax], o2 = [2, 0, 1][ax];   // (the face's two other axes)
          const corner = (a2, b2) => { const v3 = [c0.x, c0.y, c0.z]; v3[ax] += sg > 0 ? cs : 0; v3[o] += a2 * cs; v3[o2] += b2 * cs; return v3; };
          const mid = c0.clone().addScalar(cs / 2); const n3 = new THREE.Vector3(...f);
          const col2 = e ?? Tr.ramp[Math.max(0, Math.min(Tr.ramp.length - 1, Math.round(((n3.dot(bulbAt.clone().sub(mid).normalize()) + 1) / 2) * (Tr.ramp.length - 1))))];
          quad([corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)], col2);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, poleMaterial(THREE.DoubleSide)));
  if (Bu.halo) {
    const hc = rgb(Bu.colour).multiplyScalar(Bu.halo.strength);
    const hm = new THREE.MeshBasicMaterial({ color: hc, transparent: true, depthWrite: false, side: THREE.BackSide,
      blending: THREE.AdditiveBlending });
    fogToward(hm);   // (added: far off, none -- not grey)
    const hg = new THREE.SphereGeometry(Bu.halo.r, 16, 12); hg.translate(...new THREE.Vector3(...P2(0, by, 0)).toArray());
    const halo = new THREE.Mesh(hg, hm); halo.renderOrder = 3; grp.add(halo);
  }
  for (const [c3, r, e] of glows) {   // (the blossoms' glow: a faint ball round each cluster, added)
    const gm = new THREE.MeshBasicMaterial({ color: rgb(e).multiplyScalar(B.tree.glow.strength), transparent: true, depthWrite: false,
      side: THREE.BackSide, blending: THREE.AdditiveBlending });
    fogToward(gm);   // (added: far off, none -- not grey)
    const gg2 = new THREE.SphereGeometry(r, 12, 8); gg2.translate(...P2(c3.x, c3.y, c3.z));
    const gl = new THREE.Mesh(gg2, gm); gl.renderOrder = 3; grp.add(gl);
  }
  grp.add(glassTube(P2, B.r, y0, y1, B.glass, 'blum3Glass'));
  return grp;
}

// `_AMPH2` remade, either bank's (the same pictures) -- the user's: the amphora in its niche (vr/kitcells.js isAlcove),
// turned. Its outline its front picture's (`_AMPH2.M`: its rows' half widths, `px` m each -- the stationary
// ionisator's scale), its foot, cut off there, its side view's (`.R`, scaled to the front's): [half width px, row,
// part]; each part's colours a ramp, by its facets' facing to `light` (along, up, out -- from the front left, above).
// Round its shoulder a ring of grey spheres, the pot painted dark where they sit; down its front from under them a dark
// red drip widening as it goes; inside it dark
// (its foot three plates on top of each other -- the user's: 50, 40 and 50 cm across, 4, 3 and 4 cm high, the first's
// and the last's sides rounded (half circles); the body rounding in under it onto the top one)
const AMPHORA = { px: 0.0244, bottom: 117.7, back: 0.80, around: 96, light: [-0.5, 0.6, -0.6],
  outline: [[0.0, 117.7, 'foot'], [9.43, 117.7, 'foot'], [9.74, 117.64, 'foot'], [10.01, 117.46, 'foot'], [10.18, 117.19, 'foot'], [10.25, 116.88, 'foot'], [10.18, 116.57, 'foot'], [10.01, 116.3, 'foot'], [9.74, 116.12, 'foot'], [9.43, 116.06, 'foot'], [8.2, 116.06, 'foot'], [8.2, 114.83, 'foot'], [9.43, 114.83, 'foot'], [9.74, 114.77, 'foot'], [10.01, 114.59, 'foot'], [10.18, 114.33, 'foot'], [10.25, 114.01, 'foot'], [10.18, 113.7, 'foot'], [10.01, 113.43, 'foot'], [9.74, 113.25, 'foot'], [9.43, 113.19, 'foot'],
    [9.63, 113.19, 'body'], [10.5, 111.6, 'body'], [11.6, 110.3, 'body'], [12.5, 109.5, 'body'], [14.5, 107.5, 'body'], [16.5, 105.5, 'body'], [17.8, 103.5, 'body'], [18.8, 101, 'body'], [19.5, 98, 'body'],
    [19.7, 94.5, 'body'], [21.0, 93.0, 'body'], [21.8, 91.6, 'body'], [22.0, 89.8, 'body'], [21.7, 88.2, 'body'], [21.0, 86.8, 'body'],
    [19.5, 85.6, 'body'], [17.6, 83.5, 'body'], [16.1, 81.6, 'body'], [15.5, 80, 'body'], [15.6, 78.8, 'body'], [16.6, 77.6, 'rim'],
    [18.6, 76.6, 'rim'], [19.6, 75.4, 'rim'], [19.7, 73.6, 'rim'], [18.7, 72.1, 'rim'], [16, 71.2, 'rim'], [13.2, 71, 'rim'],
    [12.6, 72.6, 'inside'], [12.2, 76.5, 'inside'], [0, 77.5, 'inside']],
  ramps: { body: [112, 114, 116, 118, 120, 122, 124, 126], rim: [114, 116, 118, 120, 122, 124, 126], foot: [112, 114, 116, 118],
    inside: [4, 6], beads: [112, 114, 116, 118, 120, 122, 124, 126], paint: [11, 12, 16, 18] },   // (paint: its dark and a light grey mixed -- the user's: [4, 4, 6, 7] it was)
  // (round its shoulder a ring of spheres, touching, `n` of them `r` px round, their middles `in` of a radius into it at
  // row `row` -- and painted dark where they sit, a band of the pot rows `paint` (the user's: the picture's beads))
  beads: { n: 24, r: 2.6, row: 89.6, in: 0.72, segs: [10, 7], paint: [86.6, 92.6] },
  drip: null };   // (the drip off -- the user's: the picture's shadow under the beads; { rows: [93.4, 109], w: [0.6, 1.6], colour: 64 } it was)
// gmod01's `_AMPH1` remade -- the user's: the urn in its niche, turned as `_AMPH2` is (amphora): its outline its
// front picture's, its stem down to the floor its side view's (rows 72..79 there, scaled to the front's); a lid --
// a cone up from its rim to a knob ring and a pointed finial -- on a collar with a lip; its body an egg, fluted; two
// handles at the collar, on its sides along the wall (its side view has them front and back -- turned 90 degrees, the
// user's: not pointing into the room); bronze, a highlight where it faces the light most
const AMPHORA1 = { ...AMPHORA, bottom: 122,
  outline: [[0, 122, 'foot'], [7.2, 122, 'foot'], [6.8, 121.2, 'foot'], [4.8, 120, 'foot'], [4.0, 118, 'foot'], [4.4, 116, 'foot'],   // (twice as wide -- the user's)
    [5.2, 114, 'body'], [5.8, 112.6, 'body'], [6.4, 111.3, 'body'], [7, 110, 'body'], [8, 108.5, 'body'], [9.4, 106.3, 'body'], [11.5, 104.6, 'body'],
    [13, 102.6, 'body'], [14, 100.6, 'body'], [15, 98.6, 'body'], [16, 96, 'body'], [17, 93.5, 'body'], [17.5, 90, 'body'],
    [17.6, 84, 'body'], [17.6, 78, 'body'], [18, 74, 'body'], [17.6, 71.6, 'body'], [16.6, 70, 'body'], [14.6, 68.8, 'body'],
    [13.2, 67.6, 'body'], [12.6, 66.6, 'body'], [12.6, 64.2, 'body'], [11.6, 63.8, 'body'], [10.6, 63.4, 'body'], [10.6, 60.6, 'body'],
    [11.4, 60.2, 'body'], [13, 59.6, 'rim'], [13, 58.8, 'rim'], [12.4, 57.4, 'rim'], [11.4, 56.4, 'rim'], [10.4, 55.4, 'rim'],
    [9.4, 54.4, 'rim'], [8.4, 53.4, 'rim'], [7.4, 52.4, 'rim'], [6.4, 51.2, 'rim'], [5.8, 50, 'rim'], [5.4, 49, 'rim'],
    [5.6, 47.8, 'rim'], [5.2, 46.8, 'rim'], [4.2, 46.2, 'rim'], [3.4, 45, 'rim'], [2.6, 43.6, 'rim'], [2.0, 41.5, 'rim'],
    [1.2, 39.6, 'rim'], [0, 38.8, 'rim']],
  ramps: { body: [112, 113, 114, 115, 116, 118, 120, 122, 124, 126], rim: [112, 113, 114, 116, 118, 120, 122, 124, 126],
    foot: [112, 113, 114, 116, 118, 120], inside: [4, 6] },
  shine: { at: 0.93, entry: 35 },
  flute: { rows: [71.6, 104], n: 16, depth: 0.035, ease: 3 },
  handles: { along: true, w: 1.6, path: [[16.4, 70.4], [18.4, 69.4], [19.8, 67.4], [20.2, 65], [19.6, 62.8], [18, 61.6], [16.2, 61.8], [14.4, 62.3], [12.4, 62.5], [10.0, 62.5]] },   // (its top on into the collar, 10.6 px there -- the user's)
  beads: null, drip: null };
// `_BLUM7`'s pot, either bank's (the same pictures) -- the user's: a low, wide stone pot like an ashtray, turned as
// amphora does: a cylinder, its top a flat cone -- a low volcano -- up from its edge to a small hole in its middle (its
// picture's rows 98.6..103), its sides 103..111, its axis column 53.5; under them, cut off there, its side view's
// (rows 74..80 there, scaled to the front's): narrowing from the cylinder's foot down to the floor in one curve --
// a cubic Bezier, upright where it starts and where it stands -- its foot as wide as the hole on top (the user's); dark grey, lit from the left, its lip's
// edge light, a groove near its foot; soil in it (`inside`) -- the cactus in it, later
const POT7 = { ...AMPHORA, bottom: 120.5,
  outline: [[0, 120.5, 'foot'], [10.25, 120.5, 'foot'], [10.33, 119.54, 'foot'], [10.56, 118.75, 'foot'], [10.91, 118.11, 'foot'], [11.35, 117.56, 'foot'], [11.85, 117.09, 'foot'], [12.38, 116.65, 'foot'], [12.9, 116.21, 'foot'], [13.4, 115.74, 'foot'], [13.84, 115.19, 'foot'], [14.19, 114.55, 'foot'], [14.42, 113.76, 'foot'],   // (its foot 50 cm across -- the user's)
    [14.5, 112.8, 'body'], [14.5, 110.5, 'body'], [14.1, 110.1, 'body'], [14.5, 109.7, 'body'],
    [14.5, 103.0, 'body'], [14.6, 102.6, 'rim'], [13.6, 101.5, 'rim'], [11.6, 100.4, 'rim'], [8.8, 99.4, 'rim'], [7.4, 98.9, 'rim'],
    [6.5, 98.7, 'rim'], [6.1, 99.5, 'inside'], [0, 99.9, 'inside']],   // (its hole and its foot a bit wider -- the user's)
  ramps: { body: [4, 7, 7, 9, 9, 11, 12, 13, 15], rim: [4, 7, 7, 9, 9, 11, 12, 13, 15], foot: [4, 7, 7, 9, 9, 11, 12, 13],   // (its top the body's colours -- the user's)
   
    inside: [3, 112, 113] },
  shine: null, beads: null, drip: null, flute: null, handles: null };
function amphora0(at, pal, A = AMPHORA) {
  const side = facing(at); const px = A.px;
  const x0 = 4.01 - A.back;   // (its middle in front of the niche's back, as the ionisator's)
  const P2 = (u, y, v) => at(side(u), y, x0 + v);
  const c = new THREE.Color();
  const rgb = rgbOf(pal, c);
  const L = new THREE.Vector3(...A.light).normalize();
  const pick = (ramp, n, bias = 0) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(((n.dot(L) + 1) / 2) * (ramp.length - 1) + bias)))];
  const pos = [], col = [];
  const tri = (q, e) => { const cc = rgb(e); for (const p3 of q) { pos.push(...P2(...p3)); col.push(cc.r, cc.g, cc.b); } };
  const quad = (q, e) => { tri([q[0], q[1], q[2]], e); tri([q[0], q[2], q[3]], e); };
  const Y = (row) => (A.bottom - row) * px;
  const prof = A.outline.map(([w, row, part]) => [w * px, Y(row), part]);
  const N = A.around;
  // (fluted -- `flute`: the rows between `rows` in `n` grooves round it, each `depth` of its radius deep, fading in and
  // out over `ease` rows at their ends)
  const Fl = A.flute;
  const fl = (row, t) => { if (!Fl || row < Fl.rows[0] || row > Fl.rows[1]) return 1;
    const e = Math.min(1, (row - Fl.rows[0]) / Fl.ease, (Fl.rows[1] - row) / Fl.ease);
    return 1 - Fl.depth * e * Math.pow(Math.max(0, Math.cos(Fl.n * t)), 2); };
  const rows0 = A.outline.map((o) => o[1]);
  const rOf = (k, t = 0) => prof[k][0] * fl(rows0[k], t);
  for (let k = 0; k < prof.length - 1; k++) {
    const [, ya, part] = prof[k], [, yb] = prof[k + 1];
    for (let j = 0; j < N; j++) {
      const t0 = (j / N) * 2 * Math.PI, t1 = ((j + 1) / N) * 2 * Math.PI, tm = (t0 + t1) / 2;
      const [a0, a1, b0, b1] = [rOf(k, t0), rOf(k, t1), rOf(k + 1, t0), rOf(k + 1, t1)];
      const dr = (b0 + b1 - a0 - a1) / 2, dy = yb - ya, l = Math.hypot(dr, dy) || 1;
      const n = new THREE.Vector3(Math.cos(tm) * (dy / l), -dr / l, Math.sin(tm) * (dy / l));
      if (part === 'inside') n.negate();
      const e = A.shine && part !== 'inside' && (!A.shine.parts || A.shine.parts.includes(part)) && n.dot(L) > A.shine.at ? A.shine.entry : pick(A.ramps[part], n);   // (a highlight, metal's; `parts`: only on those)
      quad([[a0 * Math.cos(t0), ya, a0 * Math.sin(t0)], [a1 * Math.cos(t1), ya, a1 * Math.sin(t1)],
        [b1 * Math.cos(t1), yb, b1 * Math.sin(t1)], [b0 * Math.cos(t0), yb, b0 * Math.sin(t0)]], e);
    }
  }
  // (its radius at a height, on its outside -- for what is laid on it, a few mm out)
  const rAt = (y) => { for (let k = 0; k < prof.length - 1; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1];
    if (prof[k][2] !== 'inside' && y >= Math.min(y0, y1) && y <= Math.max(y0, y1) && y1 !== y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); } return 0; };
  // the beads: their band painted first, a few mm off its outside, then the spheres on it -- each facet by its facing
  const Bd = A.beads;
  if (Bd) {
    const onS = (t, y) => { const r = rAt(y) + 0.003; return [r * Math.cos(t), y, r * Math.sin(t)]; };
    const [pa, pb] = [Y(Bd.paint[0]), Y(Bd.paint[1])], rows = 6;
    for (let j = 0; j < N; j++) for (let k = 0; k < rows; k++) {
      const t0 = (j / N) * 2 * Math.PI, t1 = ((j + 1) / N) * 2 * Math.PI, ya = pa + ((pb - pa) * k) / rows, yb = pa + ((pb - pa) * (k + 1)) / rows;
      quad([onS(t0, ya), onS(t1, ya), onS(t1, yb), onS(t0, yb)], pick(A.ramps.paint, new THREE.Vector3(Math.cos((t0 + t1) / 2), 0, Math.sin((t0 + t1) / 2))));
    }
    const R = Bd.r * px, yc = Y(Bd.row), rc = rAt(yc) + R * (1 - 2 * Bd.in);
    const [nu, nv] = Bd.segs;
    const sp = (cx, cz, a, b2) => { const ph = (b2 / nv) * Math.PI - Math.PI / 2, th = (a / nu) * 2 * Math.PI;
      const n = new THREE.Vector3(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th));
      return { p: [cx + R * n.x, yc + R * n.y, cz + R * n.z], n }; };
    for (let b = 0; b < Bd.n; b++) {
      const t = ((b + 0.5) / Bd.n) * 2 * Math.PI, cx = rc * Math.cos(t), cz = rc * Math.sin(t);
      for (let a = 0; a < nu; a++) for (let b2 = 0; b2 < nv; b2++) {
        const q = [sp(cx, cz, a, b2), sp(cx, cz, a + 1, b2), sp(cx, cz, a + 1, b2 + 1), sp(cx, cz, a, b2 + 1)];
        const n = q[0].n.clone().add(q[1].n).add(q[2].n).add(q[3].n).normalize();
        quad(q.map((v) => v.p), pick(A.ramps.beads, n));
      }
    }
  }
  // its handles -- `handles`: loops on its front and back (toward the corridor and the wall: its side view has them, its
  // front none), each a tube `w` px thick through [half width px, row] points out from its body and back
  const H = A.handles;
  if (H) for (const t of (H.along ? [0, Math.PI] : [-Math.PI / 2, Math.PI / 2])) {   // (`along`: on its sides along the wall instead)
    const pts = H.path.map(([w2, row]) => new THREE.Vector3(w2 * px * Math.cos(t), Y(row), w2 * px * Math.sin(t)));
    const rad = (H.w * px) / 2, S = 6;
    const ringsH = pts.map((v3, k) => {
      const tng = new THREE.Vector3().subVectors(pts[Math.min(pts.length - 1, k + 1)], pts[Math.max(0, k - 1)]).normalize();
      const e1 = new THREE.Vector3(-Math.sin(t), 0, Math.cos(t)); e1.addScaledVector(tng, -e1.dot(tng)).normalize();   // (across the loop's plane)
      const e2 = new THREE.Vector3().crossVectors(tng, e1);
      return Array.from({ length: S }, (_, j) => { const a = (j / S) * 2 * Math.PI; const n = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a));
        return { p: v3.clone().addScaledVector(n, rad), n }; });
    });
    for (let k = 0; k < ringsH.length - 1; k++) for (let j = 0; j < S; j++) {
      const [a0, a1, b0, b1] = [ringsH[k][j], ringsH[k][(j + 1) % S], ringsH[k + 1][j], ringsH[k + 1][(j + 1) % S]];
      const n = a0.n.clone().add(a1.n).add(b0.n).add(b1.n).normalize();
      quad([a0.p, a1.p, b1.p, b0.p].map((v3) => [v3.x, v3.y, v3.z]), n.dot(L) > (A.shine?.at ?? 2) ? A.shine.entry : pick(A.ramps.body, n));
    }
  }
  // the drip: down its front (facing the corridor), from the band, widening
  const D = A.drip, tf = -Math.PI / 2, steps = 16;
  if (D) for (let k = 0; k < steps; k++) {
    const ya = Y(D.rows[0] + ((D.rows[1] - D.rows[0]) * k) / steps), yb = Y(D.rows[0] + ((D.rows[1] - D.rows[0]) * (k + 1)) / steps);
    const wa = (D.w[0] + ((D.w[1] - D.w[0]) * k) / steps) * px, wb = (D.w[0] + ((D.w[1] - D.w[0]) * (k + 1)) / steps) * px;
    const ra = rAt(ya) + 0.003, rb = rAt(yb) + 0.003;
    const pt = (r, w, y, sg) => { const t = tf + (sg * w) / r; return [r * Math.cos(t), y, r * Math.sin(t)]; };
    quad([pt(ra, wa, ya, -1), pt(ra, wa, ya, 1), pt(rb, wb, yb, 1), pt(rb, wb, yb, -1)], D.colour);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, poleMaterial(THREE.DoubleSide)));
  grp.userData.amphora = true;
  return grp;
}

// `_BLUM1` remade, either bank's (the same pictures) -- the user's: `_AMPH2`'s amphora (amphora, as it is) with a plant
// in it, from its front picture -- there the pot `rowShift` rows lower and its axis at column `col`. Two plants: a
// shrub, its leaves the picture's dark greens (`dark`) -- each a hand of five pointed lobes, folded a little along
// its middle -- its round flowers its oranges, a yellow heart; and under and round it a lighter one (`light`), long
// narrow leaves hanging, small blue stars (`blue`). Each `cell` px square of the picture mostly one green a leaf there,
// as deep in the plant as its width at that height allows (seeded); its stems traced by hand off its browns. Every
// facet coloured by its facing to the light (the leaves either side alike), the far ones darker
const BLUM1 = { name: '_BLUM1', col: 60, rowShift: 22, cell: 3, seed: 5, perCell: 2.6, depth: 0.8, split: 50,   // (split: the picture's rows under it the shorter plant's)
  dark: { entries: [39, 40, 41, 42], ramp: [40, 41, 42, 43, 44, 45], size: [0.11, 0.16], lobes: 5, fold: 0.25 },
  light: { back: 0.1, entries: [43, 44, 45, 46, 47], ramp: [43, 44, 45, 46, 47], fronds: 80, leaflets: 12, len: [0.16, 0.26], w: 0.055, rise: 0.25 },
  // (the shorter plant its own -- the user's: fronds from the rim, each arching up and out to one of the picture's light
  // green cells, pairs of narrow leaflets along it, drooping; its greens brighter than the tree's)
  flowers: { entries: [69, 72, 75, 78, 79, 82, 85, 86, 88], ramp: [72, 75, 78, 79, 82], heart: 88, r: [0.035, 0.065] },
  blue: { entries: [50, 52, 53, 55, 56], colour: 52, light: 50, heart: 88, r: 0.03 },
  stems: { ramp: [112, 113, 114, 115, 116, 118], lines: [
    [[57, 93, 0.016], [53, 82, 0.014], [49, 70, 0.012], [46.5, 58, 0.010], [44, 46, 0.008], [41, 37, 0.006], [39, 31, 0.004]],
    [[59, 93, 0.016], [61, 81, 0.014], [64, 68, 0.012], [65.5, 58, 0.010], [64.5, 48, 0.008], [62, 38, 0.006], [60, 28, 0.004]],
    [[56, 92, 0.012], [50, 84, 0.010], [44, 74, 0.008], [40.5, 64, 0.006], [38, 58, 0.004]],
    [[60, 92, 0.012], [66, 86, 0.010], [72, 80, 0.008], [77, 74, 0.005]],
    [[49, 70, 0.006], [45, 64, 0.005], [40, 60, 0.003]],
    [[64, 68, 0.006], [70, 62, 0.005], [74, 56, 0.003]]] },
  soil: { row: 74, r: 12.4, ramp: [3, 112, 113] },
  // (the tall tree grown, not traced -- the user's: Sapling Tree Gen's (tools/plants, vr/plants.js `grown`), its top at
  // row `top`, its crown no wider than the picture's; its leaves the hand-shaped ones at its leaves' places; each of the
  // picture's oranges a fruit hanging from the twig's end nearest it, on a stalk `stalk` m long; its wood's colours by
  // its facing; `sides` round its thick parts, 3 round its twigs (under `thin` m))
  grown: { name: 'blum1', top: 14, sides: 6, thin: 0.006, stalk: [0.035, 0.06], fruitR: [0.035, 0.055] } };
// `_BLUM5` remade, either bank's (the same pictures) -- the user's: `_AMPH2`'s amphora again, a shorter plant in it,
// a bushy palm: blum1's fronds to every green of its picture, many, arching and hanging, from its thin trunk (`palm`);
// no tree, no flowers; there the pot 3 rows higher, its axis at column 55
const BLUM5 = { ...BLUM1, name: '_BLUM5', col: 55, rowShift: -3, split: 0, grown: null, perCell: 1,
  light: { ...BLUM1.light, entries: [39, 40, 41, 42, 43, 44, 45, 46, 47], ramp: [40, 41, 42, 43, 44, 45, 46], fronds: 90, leaflets: 14,
    len: [0.14, 0.22], w: 0.045, rise: 0.22, hang: 0.25, spread: 1.35, stalk: 0.003, stalkE: 43, back: null },   // (back: all round -- the user's)
  flowers: { ...BLUM1.flowers, entries: [] }, blue: { ...BLUM1.blue, entries: [] },
  // (a bushy palm -- the user's: its thin trunk the picture's (traced off its browns, rows 76..48), its fronds from
  // the upper part of it -- from `palm.from` of its length up, most near its top -- and `palm.rim` of them from its foot)
  stems: { ...BLUM1.stems, lines: [[[54, 77, 0.022], [53.5, 70, 0.019], [52.5, 64, 0.016], [52, 61, 0.015], [53, 56, 0.013], [53.5, 48, 0.011]]] },
  palm: { from: 0.45, rim: 0.25 } };
// gmod01's `_BLUM6` remade -- the user's: the same kind of plant, no pot -- out of the floor, a round patch of soil
// round its foot (`ground`): five thin stems from it fanning up (traced off its picture's browns), fronds from along
// their upper parts and from the soil to all its greens, its orange and blue flowers where its picture has them; its
// picture's bottom the floor, its middle column 55; kept in the niche's depth (`depthRange`)
const BLUM6 = { ...BLUM5, name: '_BLUM6', col: 55, rowShift: -5.7, depth: 0.7, depthRange: [-0.85, 0.65],
  ground: { r: 0.35, h: 0.05, ramp: [3, 112, 113, 112],   // (its soil's browns)
    pan: { h: 0.08, wall: 0.018, soil: 0.06, ramp: [112, 114, 116, 118, 120, 122, 124] } },   // (a flat pot, terracotta -- the user's)
  light: { ...BLUM5.light, fronds: 260, leaflets: 13, len: [0.16, 0.28], w: 0.05, rise: 0.25, hang: 0.3, spread: 1.0 },
  flowers: { ...BLUM1.flowers }, blue: { ...BLUM1.blue },
  stems: { ...BLUM1.stems, lines: [
    [[55, 112, 0.035], [53, 95, 0.028], [46, 72, 0.02], [38, 50, 0.014], [30, 30, 0.009]],
    [[55, 112, 0.035], [55, 92, 0.028], [52, 65, 0.02], [50, 40, 0.014], [47, 18, 0.009]],
    [[55, 112, 0.035], [57, 92, 0.028], [62, 62, 0.02], [70, 35, 0.014], [74, 12, 0.009]],
    [[55, 112, 0.035], [58, 95, 0.026], [70, 75, 0.018], [82, 55, 0.012], [92, 40, 0.008]],
    [[55, 112, 0.03], [52, 100, 0.024], [38, 88, 0.016], [24, 75, 0.01], [14, 66, 0.007]]] },
  stemDepth: [-0.25, 0.3, -0.1, 0.2, -0.3],
  palm: { from: 0.3, rim: 0.12, all: true } };
// `_BLUM8` remade, either bank's (the same pictures) -- the user's: gmod01's `_AMPH1` without its top, a plant in it:
// the urn's lower part (POT8, below) -- and in it a dense
// rounded shrub, small hand-shaped leaves where its picture has green, a few thin stems up through it; no flowers
// (the pot is gmod01's `_AMPH1` itself without its top -- the user's: its urn's outline from its shoulder down (row
// 74: its widest), its flutes, its stem and foot, a rim there instead of its collar and lid; scaled by `scale`
// about its foot, as the picture draws it -- 70 %: the cup's width, taper and stem all match)
const POT8_SCALE = 0.7;
const POT8 = { ...AMPHORA1,
  outline: [...AMPHORA1.outline.filter((o) => o[1] >= 74 && o[2] !== 'rim'),
    [18.3, 73.2, 'rim'], [17.9, 72.5, 'rim'], [17.1, 72.6, 'inside'], [16.8, 74.5, 'inside'], [0, 75.5, 'inside']]
    .map(([w, row, part]) => [w * POT8_SCALE, AMPHORA1.bottom - (AMPHORA1.bottom - row) * POT8_SCALE, part]),
  flute: { ...AMPHORA1.flute, rows: AMPHORA1.flute.rows.map((r) => AMPHORA1.bottom - (AMPHORA1.bottom - r) * POT8_SCALE), ease: AMPHORA1.flute.ease * POT8_SCALE },
  handles: null, shine: { ...AMPHORA1.shine, parts: ['body', 'rim'] } };
const BLUM8 = { ...BLUM1, name: '_BLUM8', pot: POT8, col: 53, rowShift: 72 - (AMPHORA1.bottom - (AMPHORA1.bottom - 72.5) * POT8_SCALE),   // (its picture's rim, row 72, the pot's)
  split: 200, grown: null, perCell: 6,
  dark: { ...BLUM1.dark, entries: [39, 40, 41, 42, 43, 44, 45, 46, 47], ramp: [39, 40, 41, 42, 43, 44, 45, 46], size: [0.07, 0.11] },
  light: { ...BLUM1.light, fronds: 0 }, flowers: { ...BLUM1.flowers, entries: [] }, blue: { ...BLUM1.blue, entries: [] },
  stems: { ...BLUM1.stems, lines: [
    [[53, 74, 0.016], [51, 64, 0.012], [46, 54, 0.008], [40, 47, 0.005]],
    [[53, 74, 0.016], [53.5, 60, 0.012], [53, 46, 0.008], [54, 36, 0.005]],
    [[53, 74, 0.016], [56, 63, 0.012], [62, 54, 0.008], [67, 47, 0.005]],
    [[53, 74, 0.012], [48, 69, 0.009], [42, 64, 0.005]],
    [[53, 74, 0.012], [59, 69, 0.009], [65, 64, 0.005]]] },
  soil: { row: AMPHORA1.bottom - (AMPHORA1.bottom - 74) * POT8_SCALE, r: 16.5 * POT8_SCALE, ramp: [3, 112, 113] } };
// `_BLUM9` remade, either bank's (the same pictures) -- the user's: `_BLUM7`'s stone pot (POT7), a little pine in it --
// its thin trunk traced off the picture's browns, branches and needles on it (blum1's `pine`), out of the pot's hole
// (`mouth`); there the pot 7 rows lower, its axis
// at column 57.5
const BLUM9 = { ...BLUM5, name: '_BLUM9', pot: POT7, col: 57.5, rowShift: 7, mouth: { row: 99.6, r: 6.0 },
  light: { ...BLUM5.light, fronds: 0 },
  pine: { from: 0.2, every: 0.065, per: 6, reach: 0.4, up: 0.25, dip: 0.2, branchR: [0.009, 0.003], tuft: 0.018, perTuft: 9,
    needle: [0.07, 0.11], needleW: 0.01, needleOn: 0.6, ramp: [39, 40, 41, 42, 43, 44, 45] },   // (a pine: trunk, branches, needles -- the user's)
  stems: { ...BLUM5.stems, lines: [[[56.5, 106.5, 0.02], [56, 96, 0.017], [55.5, 86, 0.014], [56, 76, 0.012], [56.5, 66, 0.01]]] },
  palm: { from: 0.4, rim: 0.3 },
  soil: null };   // (the pot's own soil, in its hole: no second disc fighting it -- the user's)
// `_BLUME2` remade, either bank's (the same pictures) -- the user's: `_BLUM1`'s orange tree (its picture's, lower --
// grown, its fruits hanging, blum1's `grown`), not in a pot but in `_BLUM6`'s flat pan; at its foot, instead of the
// fern, big heart-shaped leaves (`hearts`) where its picture has them, under row `split`; the floor its picture's
// bottom, its middle column 54
const BLUME2 = { ...BLUM1, name: '_BLUME2', col: 54, rowShift: -5.7, split: 86, depth: 0.7,
  ground: BLUM6.ground, soil: { row: AMPHORA.bottom - BLUM6.ground.pan.soil / AMPHORA.px, r: 0, ramp: [3] },
  grown: { ...BLUM1.grown, top: 43, lift: 0.25, low: 0.55, thick: 1.8 },   // (its fruits nearer its top, its branches sturdier -- the user's)
  light: { ...BLUM1.light, fronds: 0, back: null }, blue: { ...BLUM1.blue, entries: [] },
  hearts: { every: 1, size: [0.18, 0.26], cup: 0.18, up: 0.35, ramp: [40, 41, 42, 44, 45, 46, 47], vein: 95 } };
function blum10(at, pal, cel, B = BLUM1) {
  const A = B.pot ?? AMPHORA, px = A.px;   // (`pot`: its own, an amphora config)
  const grp = B.ground ? new THREE.Group() : amphora0(at, pal, A);   // (`ground`: no pot -- on the floor, a patch of soil)
  if (!cel) return grp;
  const side = facing(at);
  const x0 = 4.01 - A.back;   // (the pot's: amphora's)
  const P2 = (u, y, v) => at(side(u), y, x0 + v);
  const Yp = (row) => (A.bottom - (row - B.rowShift)) * px;   // (a row of this picture's height: the pot's rows its own)
  const Up = (col) => (col - B.col) * px;
  const c = new THREE.Color();
  const rgb = rgbOf(pal, c);
  const L = new THREE.Vector3(...A.light).normalize();
  const pick = (ramp, k) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(k * (ramp.length - 1))))];
  const pos = [], col = [];
  const triV = (a, b, d, e) => { const cc = rgb(e); for (const v3 of [a, b, d]) { pos.push(...P2(v3.x, v3.y, v3.z)); col.push(cc.r, cc.g, cc.b); } };
  const lit = (n, far) => Math.max(0, Math.min(1, 0.25 + 0.75 * Math.abs(n.dot(L)) - 0.35 * far));   // (either side alike; far: 0 front .. 1 back)
  let sd = B.seed; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const { raw, w, h } = cel;
  const at2 = (x, y) => raw[y * w + x];
  const bgOf = (y) => new Set([0, 1, 2, w - 3, w - 2, w - 1].map((x) => at2(x, y)));
  // (`mouth`: where the plant comes out of its pot -- its row and half width, the pot's px -- where that is not its rim: POT7's hole)
  const potTop = B.ground ? h : Math.round((B.mouth?.row ?? A.outline.find((o) => o[2] === 'rim')[1]) + B.rowShift);   // (the picture's rows from the pot's rim down: the pot)
  // (the plant's width at each row: its outermost pixels not the backdrop's, about the pot's axis)
  const half = []; for (let y = 0; y < h; y++) { const bg = bgOf(y); let m = 0;
    for (let x = 0; x < w; x++) if (!bg.has(at2(x, y))) m = Math.max(m, Math.abs(x - B.col)); half.push(m * px); }
  const depthAt = (row) => { const r = Math.max(half[Math.max(0, Math.min(h - 1, Math.round(row)))], 0.12); return r * B.depth; };
  const placeV = (u, row) => { const r = depthAt(row); const lim = Math.sqrt(Math.max(0, r * r - u * u)) || r * 0.3;
    const v = (rn() * 2 - 1) * lim; return B.depthRange ? Math.max(B.depthRange[0], Math.min(B.depthRange[1], v)) : v; };   // (`depthRange`: kept in the niche)
  // the leaves: per cell, its commonest kind
  const inS = (e, list) => list.includes(e);
  const shrubLeaf = (cx, cy, cz) => {
    const D = B.dark, size = D.size[0] + (D.size[1] - D.size[0]) * rn();
    const out = new THREE.Vector3(cx, 0, cz); if (out.lengthSq() < 1e-6) out.set(0, 0, -1); out.normalize();
    const n = out.clone().multiplyScalar(0.6).add(new THREE.Vector3(rn() - 0.5, 0.6 + rn() * 0.4, rn() - 0.5)).normalize();   // (facing out and up)
    const dir = new THREE.Vector3(0, -1, 0).addScaledVector(out, 0.8).addScaledVector(new THREE.Vector3(rn() - 0.5, 0, rn() - 0.5), 0.8);
    dir.addScaledVector(n, -dir.dot(n)).normalize(); const sideV = new THREE.Vector3().crossVectors(n, dir);
    const base = new THREE.Vector3(cx, cy, cz).addScaledVector(dir, -size * 0.45);
    const far = Math.max(0, Math.min(1, (cz / Math.max(depthAt(0), 0.2) + 1) / 2));
    const ptAt = (ang, r) => { const lat = Math.sin(ang) * r; return base.clone().addScaledVector(dir, Math.cos(ang) * r).addScaledVector(sideV, lat).addScaledVector(n, D.fold * Math.abs(lat)); };
    const k = D.lobes, spread = 1.3;
    const ring = [];
    for (let j = 0; j < k; j++) { const a = -spread + (2 * spread * j) / (k - 1);
      ring.push(ptAt(a, size * (1 - 0.25 * Math.abs(a) / spread)));
      if (j < k - 1) ring.push(ptAt(a + spread / (k - 1), size * 0.45)); }
    for (let j = 0; j < ring.length - 1; j++) {
      const nn = new THREE.Vector3().crossVectors(ring[j].clone().sub(base), ring[j + 1].clone().sub(base)).normalize();
      triV(base, ring[j], ring[j + 1], pick(D.ramp, lit(nn, far)));
    }
  };
  // (a frond of the shorter plant: from the rim toward `tip`, a curve rising `rise` m over the straight line; pairs of
  // narrow leaflets along it, each out to its side and down, shorter toward its end)
  const rimY = B.ground ? (B.ground.pan?.soil ?? 0) + 0.01 : B.mouth ? (A.bottom - B.mouth.row) * px : Yp(potTop) - 0.02;
  const rimR = B.ground ? B.ground.r * 0.4 : B.mouth ? B.mouth.r * px * 0.8 : (A.outline.find((o) => o[2] === 'rim')[0] - 3) * px;
  // (the palm's trunk -- or, `palm.all`, every stem -- straight in depth unless `stemDepth` says (each stem's top that far))
  const palmLines = B.palm ? (B.palm.all ? B.stems.lines : [B.stems.lines[0]]).map((ln, li) => ln.map(([c2, row], j) => new THREE.Vector3(Up(c2), Yp(row), (B.stemDepth?.[li] ?? 0) * (j / (ln.length - 1))))) : null;
  const palmPts = palmLines?.[0];
  const frond = (tip0) => {
    const Lg = B.light, tip = tip0.clone(); tip.x *= Lg.spread ?? 1; tip.z *= Lg.spread ?? 1;   // (`spread`: its tips that much further out)
    const ang = Math.atan2(tip.z, tip.x) + (rn() - 0.5) * 0.4;
    let base = new THREE.Vector3(Math.cos(ang) * rimR * rn(), rimY, Math.sin(ang) * rimR * rn());
    if (palmLines && rn() > B.palm.rim) {   // (from the palm's trunk -- a stem: the one nearest the tip -- along its upper part, most near its top)
      const PP = palmLines.reduce((b2, ln) => (ln[ln.length - 1].distanceTo(tip) < b2[b2.length - 1].distanceTo(tip) ? ln : b2));
      const t = 1 - Math.pow(rn(), 2) * (1 - B.palm.from), f = t * (PP.length - 1), i = Math.min(PP.length - 2, Math.floor(f));
      base = PP[i].clone().lerp(PP[i + 1], f - i);
    }
    const ctl = base.clone().lerp(tip, 0.4); ctl.y = Math.max(base.y, tip.y) + Lg.rise;
    // (`hang`: on past its tip, bending down -- a fern's frond: up and out, then hanging)
    const T = 1 + (Lg.hang ?? 0);
    const bez = (t) => base.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(ctl, 2 * (1 - t) * t).addScaledVector(tip, t * t);
    const at3 = (t) => { const tt2 = t * T; if (tt2 <= 1) return bez(tt2);
      const d = bez(1).sub(bez(0.98)).normalize(), e = tt2 - 1, L0 = bez(1).distanceTo(bez(0)); return bez(1).addScaledVector(d, e * L0 * 0.6).add(new THREE.Vector3(0, -e * e * L0 * 1.2, 0)); };
    const m = Lg.leaflets;
    for (let j = 1; j <= m; j++) {
      const t = j / (m + 0.5), p0 = at3(t), tng = at3(Math.min(1, t + 0.02)).sub(at3(Math.max(0, t - 0.02))).normalize();
      const sideV = new THREE.Vector3().crossVectors(tng, new THREE.Vector3(0, 1, 0)); if (sideV.lengthSq() < 1e-6) sideV.set(1, 0, 0); sideV.normalize();
      const len = (Lg.len[0] + (Lg.len[1] - Lg.len[0]) * rn()) * (1 - 0.45 * t);
      for (const sg of (Lg.needles ? [0, 1, 2, 3] : [-1, 1])) {
        // (`needles`: stiff, all round the frond -- each turned about it by a quarter and a little at random, pointing
        // out and on along it, up or down a little -- a pine's (the user's); else two rows of leaflets, hanging)
        const dir = Lg.needles
          ? sideV.clone().applyAxisAngle(tng, (sg + (rn() - 0.5) * 0.6) * Math.PI / 2 + j * 0.7).addScaledVector(tng, Lg.needles.on).add(new THREE.Vector3(0, (rn() - 0.5) * Lg.needles.tilt, 0)).normalize()
          : sideV.clone().multiplyScalar(sg).addScaledVector(tng, 0.5).add(new THREE.Vector3(0, -0.55, 0)).normalize();
        const across = new THREE.Vector3().crossVectors(dir, Lg.needles ? tng : new THREE.Vector3(0, 1, 0)).normalize();
        const tipL = p0.clone().addScaledVector(dir, len), mid = p0.clone().addScaledVector(dir, len * 0.45);
        const a0 = mid.clone().addScaledVector(across, Lg.w / 2), a1 = mid.clone().addScaledVector(across, -Lg.w / 2);
        const nn = new THREE.Vector3().crossVectors(a0.clone().sub(p0), tipL.clone().sub(p0)).normalize();
        const far = Math.max(0, Math.min(1, (p0.z / 0.4 + 1) / 2)); const e = pick(Lg.ramp, lit(nn, far * 0.6));
        triV(p0, a0, tipL, e); triV(p0, tipL, a1, e);
      }
    }
    for (let j = 0; j < 6; j++) {   // (its stalk: a thin strip)
      const q0 = at3(j / 6), q1 = at3((j + 1) / 6), wv = new THREE.Vector3(Lg.stalk ?? 0.006, 0, 0), se = Lg.stalkE ?? Lg.ramp[0];
      triV(q0.clone().sub(wv), q0.clone().add(wv), q1.clone().add(wv), se); triV(q0.clone().sub(wv), q1.clone().add(wv), q1.clone().sub(wv), se);
    }
  };
  const Gr = B.grown, tree = Gr && PLANTS[Gr.name];
  const lightCells = [];
  for (let cy = 0; cy + B.cell <= potTop; cy += B.cell) for (let cx = 0; cx + B.cell <= w; cx += B.cell) {
    let nd = 0, nl = 0; const bg = bgOf(cy);
    for (let y = cy; y < cy + B.cell; y++) for (let x = cx; x < cx + B.cell; x++) { const e = at2(x, y); if (bg.has(e)) continue;
      if (inS(e, B.dark.entries) || e === 3) nd++; else if (inS(e, B.light.entries)) nl++; }
    const tot = B.cell * B.cell; if (nd + nl < tot * 0.4) continue;
    const n = Math.floor(B.perCell + rn());   // (perCell on average)
    for (let k = 0; k < n; k++) {
      const u = Up(cx + rn() * B.cell), row = cy + rn() * B.cell, v = placeV(u, row);
      if (row >= B.split) { if (k === 0) lightCells.push(new THREE.Vector3(u, Yp(row), Math.min(v, B.light.back ?? Infinity))); } else if (!tree) shrubLeaf(u, Yp(row), v);
    }
  }
  // (`pine`: a little pine instead -- the user's: its trunk the first stem; from `from` of its height up, whorls of
  // branches every `every` m, `per` of them each, turned at random -- long low down, short at the top (its widest
  // `reach` m), each out and a little up, dipping at its tip, a thin tube; along them, every `tuft` m, a tuft of
  // stiff needles all round, pointing out and on; a tuft at the leader's top; its wood the stems' browns)
  const Pi = B.pine;
  if (Pi && palmPts) {
    const tube = (pts, r0, r1, sides = 4) => {
      const rings = pts.map((v3, k) => { const tng = pts[Math.min(pts.length - 1, k + 1)].clone().sub(pts[Math.max(0, k - 1)]).normalize();
        const e1 = new THREE.Vector3().crossVectors(tng, Math.abs(tng.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize(), e2 = new THREE.Vector3().crossVectors(tng, e1);
        const r = r0 + ((r1 - r0) * k) / (pts.length - 1);
        return Array.from({ length: sides }, (_, q) => { const a = (q / sides) * 2 * Math.PI; const n = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); return { p: v3.clone().addScaledVector(n, r), n }; }); });
      for (let k = 0; k < rings.length - 1; k++) for (let q = 0; q < sides; q++) {
        const [a0, a1, b0, b1] = [rings[k][q], rings[k][(q + 1) % sides], rings[k + 1][q], rings[k + 1][(q + 1) % sides]];
        const e = pick(B.stems.ramp, Math.max(0, (a0.n.clone().add(a1.n).normalize().dot(L) + 1) / 2)); triV(a0.p, a1.p, b1.p, e); triV(a0.p, b1.p, b0.p, e); } };
    const tuft = (at3, along, n) => {   // (stiff needles round a point, out from `along` and on along it)
      const ax = new THREE.Vector3().crossVectors(along, Math.abs(along.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
      for (let q = 0; q < n; q++) {
        const out = ax.clone().applyAxisAngle(along, (q / n) * 2 * Math.PI + rn() * 0.8);
        const dir = out.addScaledVector(along, Pi.needleOn).normalize(), len = Pi.needle[0] + (Pi.needle[1] - Pi.needle[0]) * rn();
        const tip = at3.clone().addScaledVector(dir, len), side2 = new THREE.Vector3().crossVectors(dir, along).normalize().multiplyScalar(Pi.needleW / 2);
        const nn = new THREE.Vector3().crossVectors(dir, side2).normalize();
        const e = pick(Pi.ramp, lit(nn, 0)); triV(at3.clone().add(side2), at3.clone().sub(side2), tip, e);
      } };
    const top = palmPts[palmPts.length - 1], h0 = palmPts[0].y, H = top.y - h0;
    const trunkAt = (y) => { for (let i = 0; i < palmPts.length - 1; i++) if (y <= palmPts[i + 1].y) return palmPts[i].clone().lerp(palmPts[i + 1], (y - palmPts[i].y) / (palmPts[i + 1].y - palmPts[i].y)); return top.clone(); };
    for (let y = h0 + Pi.from * H; y < top.y - 0.03; y += Pi.every) {
      const t = (y - h0) / H, reach = Pi.reach * (0.25 + 0.75 * Math.pow(Math.max(0, (1 - t) / (1 - Pi.from)), 0.9)), turn = rn() * 2 * Math.PI;
      for (let b = 0; b < Pi.per; b++) {
        const a = turn + (b / Pi.per) * 2 * Math.PI + (rn() - 0.5) * 0.5, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        const base = trunkAt(y), len = reach * (0.75 + 0.5 * rn());
        const pts = [0, 0.35, 0.7, 1].map((f) => base.clone().addScaledVector(out, len * f).add(new THREE.Vector3(0, len * (Pi.up * f - Pi.dip * f * f * f), 0)));
        pts.forEach((p3) => { if (B.depthRange) p3.z = Math.max(B.depthRange[0], Math.min(B.depthRange[1], p3.z)); });
        tube(pts, Pi.branchR[0], Pi.branchR[1]);
        for (let k = 0; k < pts.length - 1; k++) { const seg = pts[k + 1].clone().sub(pts[k]), L2 = seg.length(), d = seg.clone().normalize();
          for (let f = Pi.tuft * 0.5; f < L2; f += Pi.tuft) tuft(pts[k].clone().addScaledVector(d, f), d, Pi.perTuft); }
      }
    }
    for (let f = 0; f < 0.08; f += Pi.tuft) tuft(top.clone().add(new THREE.Vector3(0, f, 0)), new THREE.Vector3(0, 1, 0), Pi.perTuft);
  }
  // (`hearts`: at its foot instead of fronds, big heart-shaped leaves -- the user's: at every `every`-th of the
  // picture's lower green cells one, `size` m, on a stalk from the soil, facing out and up, cupped a little along its
  // middle, a pale vein down it; its facets by their facing)
  const Hs = B.hearts;
  if (Hs && lightCells.length) for (let i = 0; i < lightCells.length; i += Hs.every) {
    const c3 = lightCells[i].clone(); c3.y = Math.max(rimY + 0.04, c3.y);
    const out = new THREE.Vector3(c3.x, 0, c3.z); if (out.lengthSq() < 1e-6) out.set(0, 0, -1); out.normalize();
    const n = out.clone().multiplyScalar(1.0).add(new THREE.Vector3((rn() - 0.5) * 0.5, Hs.up + rn() * 0.3, (rn() - 0.5) * 0.5)).normalize();   // (facing out, a little up)
    const down = new THREE.Vector3(0, -1, 0).addScaledVector(out, 0.5); down.addScaledVector(n, -down.dot(n)).normalize();
    const acr = new THREE.Vector3().crossVectors(n, down).normalize(), sz = Hs.size[0] + (Hs.size[1] - Hs.size[0]) * rn();
    // (the heart: its notch at the stalk, its point away -- x = 16 sin^3 t, y = 13 cos t - 5 cos 2t - 2 cos 3t - cos 4t)
    const P = (t) => { const x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const k2 = sz / 32; return c3.clone().addScaledVector(acr, x * k2).addScaledVector(down, -(y - 5) * k2).addScaledVector(n, Hs.cup * Math.abs(x) * k2); };
    const ctr = c3.clone().addScaledVector(down, sz * 0.15), M = 16;
    for (let k = 0; k < M; k++) { const t0 = (k / M) * 2 * Math.PI, t1 = ((k + 1) / M) * 2 * Math.PI;
      const a = P(t0), b = P(t1), nn = new THREE.Vector3().crossVectors(a.clone().sub(ctr), b.clone().sub(ctr)).normalize();
      triV(ctr, a, b, pick(Hs.ramp, lit(nn, 0))); }
    const top = P(0), tip = P(Math.PI), wv = acr.clone().multiplyScalar(sz * 0.02);   // (its vein: notch to point)
    const o = n.clone().multiplyScalar(0.002);
    triV(top.clone().add(wv).add(o), top.clone().sub(wv).add(o), tip.clone().add(o), Hs.vein);
    const base = new THREE.Vector3(out.x * rimR * rn(), rimY, out.z * rimR * rn()), sw = new THREE.Vector3(0.004, 0, 0);   // (its stalk, from the soil)
    triV(base.clone().sub(sw), base.clone().add(sw), top.clone().add(sw), Hs.ramp[0]); triV(base.clone().sub(sw), top.clone().add(sw), top.clone().sub(sw), Hs.ramp[0]);
  }
  // the shorter plant's fronds: to `fronds` of the light cells, spread over them (seeded)
  if (lightCells.length) for (let k = 0; k < B.light.fronds; k++) frond(lightCells[Math.floor(((k + rn()) / B.light.fronds) * lightCells.length)]);
  // the flowers: each cluster of the picture's oranges (or blues) one, its size the cluster's
  const comps = (list) => { const seen = new Set(), outC = [];
    for (let y = 0; y < potTop; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (seen.has(i) || !list.includes(raw[i])) continue;
      const st = [i]; seen.add(i); const pts = [];
      if (bgOf(y).has(raw[i])) continue;   // (the backdrop's own blues not flowers)
      while (st.length) { const j = st.pop(); pts.push(j); const jx = j % w, jy = Math.floor(j / w);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (jy + dy) * w + jx + dx;
          if (jx + dx >= 0 && jx + dx < w && jy + dy >= 0 && jy + dy < potTop && !seen.has(q) && list.includes(raw[q]) && !bgOf(jy + dy).has(raw[q])) { seen.add(q); st.push(q); } } }
      outC.push([pts.reduce((a2, j) => a2 + (j % w), 0) / pts.length, pts.reduce((a2, j) => a2 + Math.floor(j / w), 0) / pts.length, pts.length]); }
    return outC; };
  const ball = (cx, cy, cz, r, ramp, heart) => {   // (a faceted ball, its heart a yellow cap facing out)
    const nu = 8, nv = 5; const out = new THREE.Vector3(cx, 0, cz - 0.3).normalize();
    const pt = (a, b) => { const ph = (b / nv) * Math.PI - Math.PI / 2, th = (a / nu) * 2 * Math.PI;
      return new THREE.Vector3(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th)); };
    for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) {
      const q = [pt(a, b), pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1)]; const nn = q[0].clone().add(q[2]).normalize();
      const e = heart && nn.dot(out) > 0.8 ? heart : pick(ramp, Math.max(0, Math.min(1, (nn.dot(L) + 1) / 2)));
      const vs = q.map((d2) => new THREE.Vector3(cx, cy, cz).addScaledVector(d2, r * (d2.y < -0.5 ? 0.85 : 1)));
      triV(vs[0], vs[1], vs[2], e); triV(vs[0], vs[2], vs[3], e);
    } };
  const Fo = B.flowers;
  // the grown tree: its wood as tubes, its leaves, its fruits hanging -- fitted: its root on the soil, its top at row
  // `top`, its crown squeezed to the picture's widest
  const tips = [];
  if (tree) {
    const lines = []; let i0 = 0;
    for (const n of tree.n) { const ln = []; for (let j = 0; j < n; j++, i0 += 4) ln.push(tree.b.slice(i0, i0 + 4).map((v) => v / 1000));
      if (ln.length > 1) lines.push(ln); }
    let hTop = 0, wMax = 0; for (const ln of lines) for (const [x, y, z] of ln) { hTop = Math.max(hTop, y); wMax = Math.max(wMax, Math.abs(x), Math.abs(z)); }
    const soilY = (A.bottom - B.soil.row) * px, k = (Yp(Gr.top) - soilY) / hTop;
    let crown = 0; for (let y = Gr.top; y < B.split; y++) crown = Math.max(crown, half[y]);
    const kx = Math.min(k, crown / Math.max(1e-6, wMax));
    const at3 = ([x, y, z]) => new THREE.Vector3(x * kx, soilY + y * k, z * kx);
    for (const ln of lines) {
      const pts = ln.map(at3), rad = ln.map((p4) => p4[3] * kx * (Gr.thick ?? 1));   // (`thick`: sturdier wood)
      const S2 = rad[0] < Gr.thin ? 3 : Gr.sides;
      const rings = pts.map((v3, j) => { const tng = new THREE.Vector3().subVectors(pts[Math.min(pts.length - 1, j + 1)], pts[Math.max(0, j - 1)]).normalize();
        const ref = Math.abs(tng.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        const e1 = new THREE.Vector3().crossVectors(tng, ref).normalize(), e2 = new THREE.Vector3().crossVectors(tng, e1);
        return Array.from({ length: S2 }, (_, q) => { const a = (q / S2) * 2 * Math.PI; const nn = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a));
          return { p: v3.clone().addScaledVector(nn, Math.max(rad[j], 0.0015)), n: nn }; }); });
      for (let j = 0; j < rings.length - 1; j++) for (let q = 0; q < S2; q++) {
        const [a0, a1, b0, b1] = [rings[j][q], rings[j][(q + 1) % S2], rings[j + 1][q], rings[j + 1][(q + 1) % S2]];
        const e = pick(B.stems.ramp, Math.max(0, (a0.n.clone().add(a1.n).normalize().dot(L) + 1) / 2));
        triV(a0.p, a1.p, b1.p, e); triV(a0.p, b1.p, b0.p, e);
      }
      if (rad[rad.length - 1] < Gr.thin * 1.5) tips.push(pts[pts.length - 1]);
    }
    for (let i = 0; i < tree.l.length; i += 6) shrubLeaf(tree.l[i] / 1000 * kx, soilY + tree.l[i + 1] / 1000 * k, tree.l[i + 2] / 1000 * kx);
    // (its fruits: each orange cluster of the picture's on the twig's end nearest it as seen from the front, front
    // ones first, hanging -- a stalk down, then the fruit under it)
    const used = new Set();
    for (const [x, y, n] of comps(Fo.entries)) { if (n < 2) continue;
      // (`lift`: each fruit's spot that much higher, and none on a twig in the crown's lowest `low` -- its fruits nearer its top)
      const u = Up(x), yy = Yp(y) + (Gr.lift ?? 0); let best = -1, bd = Infinity;
      const yLow = soilY + (Yp(Gr.top) - soilY) * (Gr.low ?? 0);
      tips.forEach((t3, j) => { if (used.has(j) || t3.y < yLow) return; const d = Math.hypot(t3.x - u, t3.y - yy) + 0.15 * Math.max(0, t3.z); if (d < bd) { bd = d; best = j; } });
      if (best < 0) continue; used.add(best);
      const t3 = tips[best], r = Math.min(Gr.fruitR[1], Gr.fruitR[0] + Math.sqrt(n) * px * 0.25), st = Gr.stalk[0] + (Gr.stalk[1] - Gr.stalk[0]) * rn();
      const lo = t3.clone().add(new THREE.Vector3((rn() - 0.5) * 0.01, -st, (rn() - 0.5) * 0.01)), wv = new THREE.Vector3(0.003, 0, 0), wz = new THREE.Vector3(0, 0, 0.003);
      triV(t3.clone().sub(wv), t3.clone().add(wv), lo.clone().add(wv), B.stems.ramp[1]); triV(t3.clone().sub(wv), lo.clone().add(wv), lo.clone().sub(wv), B.stems.ramp[1]);
      triV(t3.clone().sub(wz), t3.clone().add(wz), lo.clone().add(wz), B.stems.ramp[1]); triV(t3.clone().sub(wz), lo.clone().add(wz), lo.clone().sub(wz), B.stems.ramp[1]);
      ball(lo.x, lo.y - r * 0.9, lo.z, r, Fo.ramp, n >= 6 ? Fo.heart : null);
    }
  } else for (const [x, y, n] of comps(Fo.entries)) { if (n < 2) continue;
    const u = Up(x), r = Math.min(Fo.r[1], Fo.r[0] + Math.sqrt(n) * px * 0.35);
    ball(u, Yp(y), Math.min(0, placeV(u, y)) - 0.05, r, Fo.ramp, n >= 6 ? Fo.heart : null); }
  const Bl = B.blue;
  for (const [x, y, n] of comps(Bl.entries)) {   // (a star of five points, flat, facing out; its heart yellow)
    if (n < 2) continue; const u = Up(x), cz = Math.min(0, placeV(u, y)) - 0.04, cy = Yp(y), r = Bl.r * (n > 6 ? 1.3 : 1);
    const out = new THREE.Vector3(u, 0.4, cz - 0.3).normalize(), a1 = new THREE.Vector3(0, 1, 0).addScaledVector(out, -out.y).normalize(), a2 = new THREE.Vector3().crossVectors(out, a1);
    const ctr = new THREE.Vector3(u, cy, cz);
    for (let k = 0; k < 10; k++) {
      const t0 = (k / 10) * 2 * Math.PI, t1 = ((k + 1) / 10) * 2 * Math.PI, r0 = k % 2 ? r * 0.45 : r, r1 = k % 2 ? r : r * 0.45;
      const p0 = ctr.clone().addScaledVector(a1, Math.cos(t0) * r0).addScaledVector(a2, Math.sin(t0) * r0), p1 = ctr.clone().addScaledVector(a1, Math.cos(t1) * r1).addScaledVector(a2, Math.sin(t1) * r1);
      triV(ctr, p0, p1, k % 4 < 2 ? Bl.colour : Bl.light);
    }
    ball(u, cy, cz - 0.004, r * 0.25, [Bl.heart], null);
  }
  // the stems: tubes along their lines, depth wandering a little (seeded)
  const St = B.stems;
  if (!tree) for (const line of St.lines) {
    const li = St.lines.indexOf(line);
    const pts = palmLines && (B.palm.all || li === 0) ? palmLines[li].map((v3) => v3.clone()) : line.map(([cx2, row]) => new THREE.Vector3(Up(cx2), Yp(row), B.palm ? 0 : (rn() - 0.5) * 0.12));
    pts[0].z = 0;
    const S2 = 5; let rings = [];
    rings = pts.map((v3, k) => { const tng = new THREE.Vector3().subVectors(pts[Math.min(pts.length - 1, k + 1)], pts[Math.max(0, k - 1)]).normalize();
      const e1 = new THREE.Vector3(1, 0, 0).addScaledVector(tng, -tng.x).normalize(), e2 = new THREE.Vector3().crossVectors(tng, e1);
      return Array.from({ length: S2 }, (_, j) => { const a = (j / S2) * 2 * Math.PI; const nn = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a));
        return { p: v3.clone().addScaledVector(nn, line[k][2]), n: nn }; }); });
    for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < S2; j++) {
      const [a0, a1, b0, b1] = [rings[k][j], rings[k][(j + 1) % S2], rings[k + 1][j], rings[k + 1][(j + 1) % S2]];
      const e = pick(St.ramp, Math.max(0, (a0.n.clone().add(a1.n).normalize().dot(L) + 1) / 2));
      triV(a0.p, a1.p, b1.p, e); triV(a0.p, b1.p, b0.p, e);
    }
  }
  // the soil, just inside the rim -- or, on the ground, a round patch of it on the floor, a little domed, its facets
  // each one of its browns (seeded)
  const Gd = B.ground;
  if (Gd) {
    // (`pan`: a flat pot round it -- the user's: its bottom on the floor, a low wall flaring a little, its rim rounded;
    // turned, each facet by its facing; soil in it, `pan.soil` m up, its facets each one of the soil's browns)
    const Pn = Gd.pan, R = Gd.r, N2 = 48;
    const prof = [[0, 0.002], [R - 0.03, 0.002], [R - 0.01, 0.012], [R, 0.04], [R + 0.012, Pn.h - 0.012], [R + 0.016, Pn.h - 0.004],
      [R + 0.01, Pn.h], [R - 0.004, Pn.h - 0.004], [R - Pn.wall, Pn.soil]];
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, ya] = prof[k], [r1, yb] = prof[k + 1]; const dr = r1 - r0, dy = yb - ya, l = Math.hypot(dr, dy) || 1;
      for (let j = 0; j < N2; j++) {
        const t0 = (j / N2) * 2 * Math.PI, t1 = ((j + 1) / N2) * 2 * Math.PI, tm = (t0 + t1) / 2;
        const n = new THREE.Vector3(Math.cos(tm) * (dy / l), -dr / l, Math.sin(tm) * (dy / l));
        const e = pick(Pn.ramp, (n.dot(L) + 1) / 2);
        const a0 = new THREE.Vector3(r0 * Math.cos(t0), ya, r0 * Math.sin(t0)), a1 = new THREE.Vector3(r0 * Math.cos(t1), ya, r0 * Math.sin(t1));
        const b0 = new THREE.Vector3(r1 * Math.cos(t0), yb, r1 * Math.sin(t0)), b1 = new THREE.Vector3(r1 * Math.cos(t1), yb, r1 * Math.sin(t1));
        triV(a0, a1, b1, e); triV(a0, b1, b0, e);
      }
    }
    const sr2 = R - Pn.wall, rings2 = 3;
    for (let k = 0; k < rings2; k++) for (let j = 0; j < N2; j++) {
      const t0 = (j / N2) * 2 * Math.PI, t1 = ((j + 1) / N2) * 2 * Math.PI, e = Gd.ramp[Math.floor(rn() * Gd.ramp.length)];
      const ra = (sr2 * k) / rings2, rb = (sr2 * (k + 1)) / rings2;
      const a0 = new THREE.Vector3(ra * Math.cos(t0), Pn.soil, ra * Math.sin(t0)), a1 = new THREE.Vector3(ra * Math.cos(t1), Pn.soil, ra * Math.sin(t1));
      const b0 = new THREE.Vector3(rb * Math.cos(t0), Pn.soil, rb * Math.sin(t0)), b1 = new THREE.Vector3(rb * Math.cos(t1), Pn.soil, rb * Math.sin(t1));
      triV(a0, b1, a1, e); if (k) triV(a0, b0, b1, e);
    }
  }
  const So = B.soil ?? { row: A.bottom, r: 0, ramp: [3] }, sy = (A.bottom - So.row) * px, sr = Gd || !B.soil ? 0 : So.r * px;   // (soil: null -- its pot's own)
  if (sr > 0) for (let j = 0; j < 24; j++) { const t0 = (j / 24) * 2 * Math.PI, t1 = ((j + 1) / 24) * 2 * Math.PI;
    triV(new THREE.Vector3(0, sy, 0), new THREE.Vector3(sr * Math.cos(t1), sy, sr * Math.sin(t1)), new THREE.Vector3(sr * Math.cos(t0), sy, sr * Math.sin(t0)), So.ramp[j % So.ramp.length]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  grp.add(new THREE.Mesh(g, poleMaterial(THREE.DoubleSide)));
  grp.userData.blum1 = true; grp.userData.plant = B.name;
  return grp;
}

// `_BLUM7`'s cactus, in POT7 -- the user's: from its front picture (its axis at column 53.5 there, rows the pot's): a
// column, ribbed -- `ribs` of them, the grooves `groove` of its radius deep, a row of light spines along each -- its
// top rounded, leaning a little left; a short arm low on its right, bending up; a red flower on top, a cup of petals,
// its heart yellow; small red buds; each facet coloured by its facing to the light (its greens, darker in the grooves)
const CACTUS7 = { col: 53.5, ribs: 8, groove: 0.09, around: 24,
  body: { line: [[55, 99.6], [55, 92], [54.6, 84], [54.2, 77], [54, 72.6]], r: [0.105, 0.102, 0.098, 0.092, 0.08], dome: 0.06 },
  arm: { line: [[58, 96.5], [61, 96.2], [62.6, 94.6], [62.8, 91.6]], r: [0.045, 0.042, 0.04, 0.036], dome: 0.03 },
  ramp: [39, 40, 41, 42, 43, 44, 45, 46, 47], spine: 47, spineEvery: 0.05,
  flower: { at: [54, 70.2], r: 0.085, petals: 10, ramp: [73, 75, 76, 78, 79, 80], heart: [87, 89, 93] },
  buds: [[52.5, 82, 0.018], [58.5, 82, 0.02], [50.6, 77, 0.016]], budRamp: [73, 74, 75, 76] };
function cactus7(at, pal, grp) {
  const side = facing(at); const A = POT7, C = CACTUS7, px = A.px;
  const x0 = 4.01 - A.back;
  const P2 = (u, y, v) => at(side(u), y, x0 + v);
  const Y = (row) => (A.bottom - row) * px, U = (col) => (col - C.col) * px;
  const c = new THREE.Color();
  const rgb = rgbOf(pal, c);
  const L = new THREE.Vector3(...A.light).normalize();
  const pick = (ramp, k) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(k * (ramp.length - 1))))];
  const pos = [], col = [];
  const tri = (a, b, d, e) => { const cc = rgb(e); for (const v3 of [a, b, d]) { pos.push(...P2(v3.x, v3.y, v3.z)); col.push(cc.r, cc.g, cc.b); } };
  const quad = (a, b, d, f, e) => { tri(a, b, d, e); tri(a, d, f, e); };
  // (a ribbed stem along `line` [col, row], radii `r`, its end rounded by `dome` m: rings round its line, each ring's
  // radius out on the ribs and in at the grooves; shaded by facing, a groove a shade darker)
  const stem = (S) => {
    const pts = S.line.map(([cc2, row]) => new THREE.Vector3(U(cc2), Y(row), 0));
    const last = pts[pts.length - 1], dir = last.clone().sub(pts[pts.length - 2]).normalize();
    const domeN = 4, rad = [...S.r];
    for (let k = 1; k <= domeN; k++) { const t = (k / domeN) * Math.PI / 2; pts.push(last.clone().addScaledVector(dir, S.dome * Math.sin(t))); rad.push(S.r[S.r.length - 1] * Math.cos(t)); }
    const N = C.around; let e1p = null;
    const rings = pts.map((p3, k) => {
      const tng = pts[Math.min(pts.length - 1, k + 1)].clone().sub(pts[Math.max(0, k - 1)]).normalize();
      let e1 = e1p ? e1p.clone().addScaledVector(tng, -e1p.dot(tng)) : new THREE.Vector3(1, 0, 0).addScaledVector(tng, -tng.x);
      e1.normalize(); e1p = e1; const e2 = new THREE.Vector3().crossVectors(tng, e1);
      return Array.from({ length: N }, (_, j) => { const a = (j / N) * 2 * Math.PI, rib = Math.cos(C.ribs * a);
        const n = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a));
        return { p: p3.clone().addScaledVector(n, Math.max(0.001, rad[k] * (1 - C.groove * (1 - rib) / 2))), n, rib }; });
    });
    for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < N; j++) {
      const [a0, a1, b0, b1] = [rings[k][j], rings[k][(j + 1) % N], rings[k + 1][j], rings[k + 1][(j + 1) % N]];
      const n = a0.n.clone().add(a1.n).normalize(); const rib = (a0.rib + a1.rib) / 2;
      quad(a0.p, a1.p, b1.p, b0.p, pick(C.ramp, Math.max(0, Math.min(1, (n.dot(L) + 1) / 2 - (rib < 0 ? 0.18 : 0)))));
    }
    // (its spines: a little light diamond on each rib's ridge, every `spineEvery` m up it)
    for (let k = 0; k < rings.length - 1 - domeN; k++) {
      const len = pts[k].distanceTo(pts[k + 1]); const steps = Math.max(1, Math.round(len / C.spineEvery));
      for (let q = 0; q < steps; q++) for (let rb = 0; rb < C.ribs; rb++) {
        const j = Math.round((rb / C.ribs) * N) % N, t = (q + 0.5) / steps;
        const at3 = rings[k][j].p.clone().lerp(rings[k + 1][j].p, t), n = rings[k][j].n, s = 0.008;
        const up = pts[k + 1].clone().sub(pts[k]).normalize(), acr = new THREE.Vector3().crossVectors(n, up).normalize();
        const o = at3.clone().addScaledVector(n, 0.004);
        quad(o.clone().addScaledVector(up, s), o.clone().addScaledVector(acr, s * 0.6), o.clone().addScaledVector(up, -s), o.clone().addScaledVector(acr, -s * 0.6), C.spine);
      }
    }
  };
  stem(C.body); stem(C.arm);
  // the flower: a cup of petals opening up and out, its heart a yellow knob
  const F = C.flower, fc = new THREE.Vector3(U(F.at[0]), Y(F.at[1]), 0);
  for (let k = 0; k < F.petals; k++) {
    const a = (k / F.petals) * 2 * Math.PI, a0 = a - Math.PI / F.petals * 0.9, a1 = a + Math.PI / F.petals * 0.9;
    const rim = (t, r, h) => fc.clone().add(new THREE.Vector3(Math.cos(t) * r, h, Math.sin(t) * r));
    const base0 = rim(a0, F.r * 0.25, 0), base1 = rim(a1, F.r * 0.25, 0), tip = rim(a, F.r, F.r * 0.55), mid0 = rim(a0, F.r * 0.7, F.r * 0.35), mid1 = rim(a1, F.r * 0.7, F.r * 0.35);
    const n = new THREE.Vector3().crossVectors(mid0.clone().sub(base0), base1.clone().sub(base0)).normalize();
    const e = pick(F.ramp, Math.max(0, Math.min(1, (Math.abs(n.dot(L)) + (k % 2) * 0.15))));
    quad(base0, base1, mid1, mid0, e); tri(mid0, mid1, tip, pick(F.ramp, Math.min(1, (Math.abs(n.dot(L)) + 0.3))));
  }
  const knob = (ctr, r, ramp) => { const nu = 6, nv = 4;
    const pt = (a, b) => { const ph = (b / nv) * Math.PI - Math.PI / 2, th = (a / nu) * 2 * Math.PI; return new THREE.Vector3(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th)); };
    for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = [pt(a, b), pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1)];
      const e = pick(ramp, Math.max(0, Math.min(1, (q[0].clone().add(q[2]).normalize().dot(L) + 1) / 2)));
      const v = q.map((d) => ctr.clone().addScaledVector(d, r)); quad(v[0], v[1], v[2], v[3], e); } };
  knob(fc.clone().add(new THREE.Vector3(0, F.r * 0.15, 0)), F.r * 0.28, F.heart);
  // the buds: little red knobs on its side, toward the corridor
  for (const [cc2, row, r] of C.buds) { const u = U(cc2), yy = Y(row);
    const d = Math.sqrt(Math.max(0, 0.11 * 0.11 - u * u)); knob(new THREE.Vector3(u, yy, -d), r, C.budRamp); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  grp.add(new THREE.Mesh(g, poleMaterial(THREE.DoubleSide)));
  return grp;
}

// The snack machine (`SNACK`, either bank's) remade -- docs/vr-snack.md; the user's, step by step: first its
// cabinet, a block `w` m wide, `h` m tall, from `y0` m up, its front as far out as block #1 comes (its nearest
// point to the corridor's middle, over its heights `front`), back into the wall to its back; each face one of the
// greys by its facing to the light
const SNACK_MACHINE = { w: 1.66, h: 2.2, y0: 0.52, front: [0, 0.35], back: 0.30, fit: 0.02, backCut: { angle: 30, depth: 1.00, out: 0.136, lower: { angle: 20, out: -0.218 } },   // (back: that much behind block #1's front)
  round: 0.07, topRound: 0.08, arc: 8,   // (round: its vertical front edges' radius; topRound: its top's front and side edges')
  recess: { w: 1.38, h: 2.0, d: 0.5, round: 0.07, box: { h: 0.6, d: 0.43, cut: 0.10, image: { src: '../assets/png/ROCKDATA/grafix/gmod02_gra.SNACK.M.png', box: [13, 0, 112, 34], rows: [0, 25, 34] },   // (image: the corridor's picture's box, its arrow) 
      light: { glow: true, at: [0.69, 0.10, 0.15], top: 16, perHalving: 1.8, px: 1.1 / 230,   // (light: an unseen one 15 cm under its underside, 10 cm out from the back, in the middle -- the user's; the corridor's picture's glow's colours)
        steps: ['#8d1814', '#991c18', '#b62420', '#c62820', '#d22c24', '#e23028', '#ea3c1c', '#f25010', '#ff6904', '#ff750c', '#ff8118', '#ff8d14', '#ff9910', '#ffa50c', '#ffb60c', '#ffd204', '#ffff00'] } }, foot: { h: 0.20, d: 0.43, readerTop: { shift: 2, under: ['#855034', '#89593c', '#915d44', '#956548', '#996955'] }, wood: true, frameShades: true }, shelves: [{ y: 0.35, h: 0.20, d: 0.40, cutRight: 0.502, lit: 'wood', frameShades: true }, { y: 0.28, h: 0.07, d: 0.25, round: 0, solid: '#442c14' }, { y: 0.20, h: 0.08, d: 0.41, slant: 0.16, round: 0, fromWalls: { darken: 2, spots: { px: 0.005, base: 5, at: 0.62, fadeTop: 4, fadeBottom: 5, n: 7, top: 13, rx: 0.045, ry: 0.00875,   // (spots: SNACK.M's bottom strip -- red, dark browns at its edges, a row of lights)
      steps: ['#442c14', '#5d3c20', '#7d1414', '#8d1814', '#991c18', '#b62420', '#c62820', '#d22c24', '#ea3c1c', '#ff6904', '#ff8118', '#ff9910', '#ffb60c', '#ffd204'] } } },
      { y: 0.69, h: 0.10, d: 0.20, cutRight: 0.502, endRight: false, cutLeft: 0.263, round: 0.05, line: ['#8d1814', 0.01], lit: { hi: 7, perHalving: 4,   // (lit: dark wood, the wedges' darkest browns -- another stuff than round it, the user's)
        steps: ['#402000', '#442400', '#4c2400', '#502800', '#592c04', '#5d3004', '#653404', '#693808', '#713c08', '#75400c', '#7d4410', '#814814'] } }],   // (the last: beside the reader, 7 cm under its top, its front a half round)
    reader: { y: 0.35, w: 0.502, d: 0.40, h: 0.50, slot: { px: 0.502 / 92, pxY: 0.40 / 92, top: 8, left: 37, w: 31, h: 2, taper: 60, slit: 0.001, highlight: { bright: 1.35 }, card: { w: 0.125, l: 0.20, t: 0.0008, body: [[0, '#9db28d'], [0.5, '#b6d299'], [1, '#91a185']], stripe: '#f2a50c', edge: '#f2f2b2', bend: 0.004,   // (slot, image: the close-up's reader front is 92 px, cols 199..290, from row 113; its slot cols 236..266, rows 121..122; reader: the card reader's block, in the shelf's cut-off end)
        hand: { tilt: 0, light: [-0.3, 0.7, -0.6], skin: ['#590000', '#690400', '#790c00', '#851804', '#95240c', '#a53014', '#b23c1c', '#c24c28', '#d6613c', '#ea7155', '#ff8971'],   // (hand: ani\\handin's -- a key grip)
          // (its card's frame: x across it (+ right), y up off it, z along it into the slot, 0 its back edge: the card held
          // between its thumb's tip on top and its index finger's side under it, the fist a little open, its back to the right)
          chains: [[0.0105, [0.058, -0.017, -0.030], [0.024, -0.011, 0.008], [0.004, -0.019, -0.004], [0.016, -0.028, -0.024]],   // (index: its side under the card)
            [0.0105, [0.060, -0.037, -0.034], [0.028, -0.033, 0.000], [0.010, -0.041, -0.012], [0.022, -0.050, -0.030]],   // (middle)
            [0.010, [0.060, -0.055, -0.038], [0.032, -0.053, -0.008], [0.016, -0.060, -0.018], [0.027, -0.067, -0.034]],   // (ring)
            [0.009, [0.058, -0.071, -0.042], [0.036, -0.071, -0.018], [0.024, -0.077, -0.026], [0.031, -0.082, -0.038]],   // (little)
            [0.0115, [0.072, -0.008, -0.052], [0.044, 0.007, -0.020], [0.020, 0.012, 0.010]]],   // (thumb: its tip on the card)
          blobs: [[[0.080, -0.044, -0.050], [0.040, 0.046, 0.046]], [[0.064, -0.008, -0.042], [0.024, 0.017, 0.024]]],   // (the palm, the ball of the thumb)
          sleeve: { from: [0.085, -0.045, -0.085], dir: [0.45, -0.3, -1], len: 0.02, r: 0.04, ramp: ['#18101c', '#241c28', '#342c44', '#404865', '#485975', '#506d81', '#598591', '#659d9d', '#6daea1'] } } },  colours: ['#592c04', '#a57561'] },
      image: { src: '../assets/png/ROCKDATA/grafix/snack_pi.png', top: { rows: [109, 111], left: [194, 196, 198], right: [281, 287, 289], edge: '#c29d91',
          steps: ['#a17159', '#a57561', '#aa7d6d', '#b28575', '#b68d7d', '#ba9585', '#c29d91'], smooth: 6, depth: 1.5 },
        front: [199, 113, 290, 143], end: [192, 118, 198, 122], endBand: [198, 113, 117], endEdge: '#e69d61', sideLit: true,
        body: { steps: ['#714020', '#754424', '#794828', '#814c30', '#855034', '#89593c', '#915d44', '#956548', '#996955'], profile: [123, 128], smooth: 4,
          rows: [[118, 0.15, 136, -0.93], [139, -0.39, 143, -0.82]], below: -0.02, floor: -3, groove: [137, '#714020'], lip: [138, 0.5] },
        sideBody: { steps: ['#a56528', '#ae692c', '#b27134', '#ba7538', '#be793c', '#c68140', '#ca8548'], rows: [[118, 4.3, 122, 3.0]], below: -0.03, floor: 1, depth: 0.5,
          shadow: { y: 0.74, bottom: 0.55, front: 0.20, foot: 0.24, soft: 0.015, steps: 7, top: 0.85, px: 0.40 / 92, d: 0.40 } } } },   // (shadow: the shelf's, as on the left block's side)
    pockets: [{ a: 0.188, w: 0.477, y: 0.87, h: 0.33, d: 0.30, colour: '#404040', image: ['../assets/png/ROCKDATA/grafix/snack_pi.png', [192, 57, 270, 105]], sides: { left: '#91a185', top: '#c2e2a1', bottom: '#aac295', right: '#91a185' }, inside: '#9db28d' },   // (a box 30 cm deep behind the door -- ani\hh2's greens, the user's)   // (pockets: in its back wall -- over the reader, its left side in line with the reader's;
      { a: -0.289, w: 0.439, y: 0.81, h: 0.39, d: 0, colour: '#710000', image: ['../assets/png/ROCKDATA/grafix/snack_pi.png', [110, 57, 182, 116]],
        // (`imageOn`: its look once the machine is on -- its screen blanked as snack.par's `wr 116 63 @@@@@#@@@@@#@@@@@`
        // does when the card goes in: font 1's `@` a solid black block 13 x 10, each next a pixel back, each line 10
        // lower -- columns 116..176, rows 63..92; off, the picture's own glow. For the card step: docs/vr-snack.md)
        imageOn: ['../assets/png/ROCKDATA/grafix/snack_pi.png', [110, 57, 182, 116], [116, 63, 176, 92, '#000000', true]], screen: true,
        text: { colour: '#e23028', lines: [[[120, 65, 8], 'Kontostand'], [[120, 75, 8], '0 Rocks']] } },   // (text: snack.par's wr 120 65 Kontostand, vwr 120 75 money ' Rocks' -- font 1 rot)   // left of it, 4 cm apart, its top in line;
      { a: -0.665, w: 0.364, y: 0.81, h: 0.39, d: 0, colour: '#202020', image: ['../assets/png/ROCKDATA/grafix/snack_pi.png', [49, 57, 108, 116]], grooves: { rows: 60, cols: 60, n: 4, w: 56, h: 12, gap: 2, top: 3, left: 2, r: 12,
        buttons: { at0: [[1, 20], [22, 33]], r: 5, at: 0, back: 0.02, hole: { clear: 0.002, deep: 0.07, wall: '#181818', back: '#000000' }, ramp: ['#181818', '#202020', '#303030', '#404040', '#4c504c', '#5d6159', '#697165'] } } }],   // (grooves: its buttons' four groups, the close-up's pixels)
    ledge: { y: 0.79, a: [-0.69, 0.188], d: 0.40, gradient: { src: '../assets/png/ROCKDATA/grafix/snack_pi.png', cols: [41, 192], rows: [123, 126], top: 0, trend: 1, fade: 1, w: 146, h: 84, smooth: 3,
      lit: { under: 0.41, at: 0.10, ref: 0.10, perHalving: 1.8, px: 0.40 / 84 },   // (lit: the light under the top box, 41 cm over it)
      steps: ['#75400c', '#7d4410', '#814814', '#895018', '#8d5518', '#95591c', '#995d20', '#a16124', '#a56528', '#ae692c', '#b27134', '#ba7538', '#be793c', '#c68140', '#ca8548', '#d2894c', '#da9155'] } },   // (ledge: the close-up's rows 123..126 -- 75400c at the wall, da9155 under the red panel, b27134 at the reader)
    lowerTop: { y: 0.55, a: [-0.69, 0.188], d: 0.40, lit: { lo: 0, hi: 11, lamp: { shadow: 5 },   // (lowerTop: the reader top's colours, darker ones under them for its shadow)
      steps: ['#855034', '#89593c', '#915d44', '#956548', '#996955', '#a17159', '#a57561', '#aa7d6d', '#b28575', '#b68d7d', '#ba9585', '#c29d91'] } },
    say: { y: 0.68, out: 0.05, px: 0.0125 },   // (say: the player's words, 5 cm before it, 1.20 m over the floor, 1.25 cm a font pixel)
    burger: { at: [0.4265, -0.15], floor: 0.87, preview: false, lift: 0.02,   // (lift: it that much over the box's floor -- its plate deep enough to stand on it, the user's)
      // (pick: the hand taking it -- `r` m from its middle to where it grips, `y` over the box's floor, `grip` m along
      // the hand from its frame's 0 to its fingers' hold; its fingers stretched forward, its thumb over them)
      pick: { tilt: 40, r: 0.145, y: 0.018, grip: 0.045,
        chains: [0.031, 0.010, -0.012, -0.032].map((x, k) => [0.0105 - 0.0005 * k, [x, -0.022, -0.035], [x * 0.85, -0.013, 0.002], [x * 0.65, -0.012, 0.032 - 0.006 * k], [x * 0.45, -0.016, 0.052 - 0.01 * k]])   // (their tips together)
          .concat([[0.0115, [0.046, -0.010, -0.045], [0.040, 0.010, -0.008], [0.026, 0.016, 0.030]]]),   // (its fingers forward under the plate, its thumb over it)
        blobs: [[[0.000, -0.030, -0.065], [0.048, 0.030, 0.052]], [[0.040, -0.008, -0.045], [0.022, 0.016, 0.022]]],   // (its palm behind them)
        sleeve: { from: [0.0, -0.032, -0.11], dir: [0.3, -0.25, -1], len: 0.02, r: 0.04, ramp: ['#18101c', '#241c28', '#342c44', '#404865', '#485975', '#506d81', '#598591', '#659d9d', '#6daea1'] } }, parts: [   // (burger: ani\hh2's, 6 mm a pixel -- its door 78 px, 48 cm; m: radius, height)
      { profile: [[0, -0.02], [0.10, -0.02], [0.128, -0.004], [0.138, 0.005], [0.142, 0.011], [0.136, 0.012], [0.112, 0.007], [0, 0.007]], ramp: ['#798171', '#91a185', '#aac295', '#b6d299', '#c2e2a1', '#ffffff'] },   // (the plate)
      { profile: [[0, 0.007], [0.098, 0.007], [0.105, 0.012], [0.108, 0.020], [0.104, 0.028], [0, 0.028]], ramp: ['#95240c', '#de1c08', '#f24010', '#f27130', '#f28565', '#ffd299'] },   // (the bottom bun)
      { square: 0.19, y: 0.028, t: 0.003, sag: 0.008, turn: 0.4, ramp: ['#f28120', '#f2a50c', '#f2a50c'] },   // (the cheese)
      { profile: [[0.06, 0.031], [0.112, 0.031], [0.116, 0.034], [0.112, 0.038], [0.06, 0.038]], frill: [0.05, 9], ramp: ['#61a100', '#61a100', '#85da95', '#8dea8d', '#c2e2a1'] },   // (the lettuce)
      { profile: [[0, 0.036], [0.099, 0.036], [0.104, 0.042], [0.104, 0.052], [0.099, 0.057], [0, 0.057]], ramp: ['#610000', '#7d0000', '#950000', '#b20000'] },   // (the patty)
      { profile: [[0, 0.057], [0.100, 0.057], [0.106, 0.060], [0.109, 0.066], [0.104, 0.076], [0.092, 0.087], [0.072, 0.096], [0.042, 0.102], [0, 0.104]],
        ramp: ['#7d0000', '#ba0000', '#ce0000', '#de1c08', '#f24010', '#f25920', '#f27130', '#f28565'] }] },   // (the top bun)
    backLit: { a: [-0.427, 0.188], y: [0.55, 0.69], lit: { equalize: 0 } },   // (equalize 0: its light changes with height alone -- ranked, its rows stood out as bands)   // (backLit: under the middle board, between the left block and the reader)
    leftWall: { glow: { px: 1.1 / 230, at: [0.10, 0.97], top: 17, rate: 33, knee: [0.30, 10],   // (glow: SNACK.M's walls -- orange at the panels' middle, near the back, red round it, browns further off)
        steps: ['#aa7955', '#9d7148', '#8d6540', '#755030', '#7d1414', '#8d1814', '#991c18', '#b62420', '#c62820', '#d22c24', '#e23028', '#ea3c1c', '#f25010', '#ff6904', '#ff750c', '#ff8118', '#ff8d14', '#ff9910'],
        stepsLow: ['#442c14', '#503418', '#5d3c20', '#711010', '#7d1414', '#8d1814', '#991c18', '#b62420', '#c62820', '#d22c24', '#e23028', '#ea3c1c', '#f25010', '#ff6904', '#ff750c', '#ff8118', '#ff8d14', '#ff9910'], lowBlend: 0.30, lowDark: 5, line: { y: 0.87, dark: '#442c14', light: '#ea3c1c' } }, src: '../assets/png/ROCKDATA/grafix/snack_pi.png', px: 1.1 / 230, cols: [42, 21], top: 35, trend: 12, fade: 10, smooth: 2, block: [121, 144], upTo: [1.22, 1.40, 0.41], upRows: [43, 35], blockGap: 2, rightLineY: 0.84, below: { at: [0.55, 0.10, 1.25], perHalving: 1.8, smooth: 4, low: { from: 0.35, to: 0.10, dark: 4 } },   // (top: rows 33..34 the recess's top edge's light line)
      line: { y: 0.85, rows: [110, 115], dark: '#814814', light: '#d2894c' }, backEdge: '#592c04',   // (leftWall: the close-up's, cols 21..42; its groove level with the reader's top)
      steps: ['#442400', '#4c2400', '#502800', '#592c04', '#5d3004', '#653404', '#693808', '#713c08', '#75400c', '#7d4410', '#814814', '#895018', '#8d5518', '#95591c', '#995d20', '#a16124', '#a56528', '#ae692c', '#b27134', '#ba7538', '#be793c', '#c68140'] },
    wedgeGlow: { under: ['#480808', '#610c0c', '#711010', '#7d1414'], slope: 2, end: 8 },   // (wedgeGlow: the corridor's picture's -- its slopes dark red, its ends orange)
    wedgeSlope: { px: 1.1 / 230, corners: [0, 5.5, 11, 5.5], steps: ['#402000', '#442400', '#4c2400', '#502800', '#592c04', '#5d3004', '#653404', '#693808', '#713c08', '#75400c', '#7d4410', '#814814'] },   // (the close-up's: darkest its outer top corner, lightest its inner back one)
    wedgeEnd: { px: 1.1 / 230, corners: [7, 1, 0, 0], steps: ['#a56528', '#ae692c', '#b27134', '#ba7538', '#be793c', '#c68140', '#ca8548', '#d2894c'] },   // (the close-up's:
    // its top back corner lightest, its bottom back one darkest, its front one a step over that -- along its slope edge
    // up to two halfway, the bilinear's own bow with the fourth corner, outside it, at none)
    rims: [{ pockets: [1, 2], gap: 0.01, w: 0.005, colour: '#0c080c', grow: [0, 0],   // (rims: a black frame round the dark and the red pocket together)
      lines: { top: ['in', ['../assets/png/ROCKDATA/grafix/snack_pi.png', [47, 55, 184, 55]]], right: ['out', '#442400'], bottom: ['out', '#4c2400'] } }],
    pocketsBack: { margin: 0.02, colour: '#402000', extra: [[-0.69, 0.79, 0.69, 1.22]],   // (extra: the corner left of the reader's top, between the red's margin and the door's; pocketsBack: round the pockets, 2 cm at most -- the close-up's colours, exactly: snack.pi)
      wall: { rect: [-0.427, 1.22, 0.427, 1.40], glow: { px: 0.01, at: [0.5, 1], top: 16, rate: 33,   // (glow: SNACK.M's, rows 35..42 -- yellow under the top box, red at the wedges; wall: between the wedges, up to the top box -- the close-up's rows 33..52, its peach; above row 33 out of the picture, 28 rows)
          steps: ['#8d1814', '#991c18', '#b62420', '#c62820', '#d22c24', '#e23028', '#ea3c1c', '#f25010', '#ff6904', '#ff750c', '#ff8118', '#ff8d14', '#ff9910', '#ffa50c', '#ffb60c', '#ffd204', '#ffff00'] }, gradient: { src: '../assets/png/ROCKDATA/grafix/snack_pi.png', cols: [92, 227], rows: [33, 52], top: 18, w: 142, h: 38, smooth: 3, trend: 12, fade: 10,
        steps: ['#814814', '#895018', '#95591c', '#995d20', '#a16124', '#a56528', '#ae692c', '#b27134', '#ba7538', '#be793c', '#c68140', '#ca8548', '#d2894c', '#da9155', '#de9559', '#e69d61', '#eaa169', '#f2aa6d'] } } },
    blocks: [{ at: 'right', y: 1.22, w: 0.263, d: 0.41, h: 0.18, wedge: true }, { at: 'left', y: 1.22, w: 0.263, d: 0.41, h: 0.18, wedge: true },   // (blocks: plain ones -- this, 27 cm over the reader's top)
      { at: 'left', y: 0.55, w: 0.263, d: 0.38, h: 0.24, slant: 0.10, lit: { px: 1.1 / 230, n: 24, lo: 1, hi: 13,   // (lit: the close-up's, 814814 at the wall to ca8548 at its inner end)
        end: { own: true, floor: 0.03, equalize: 0.5, perHalving: 4, shadowShape: { y: 0.74, bottom: 0.55, front: 0.20, foot: 0.24, soft: 0.015 }, lo: 0, hi: 15, steps: ['#5d3004', '#653404', '#693808', '#713c08', '#75400c', '#7d4410', '#814814', '#895018', '#8d5518', '#95591c', '#995d20', '#a16124', '#a56528', '#ae692c', '#b27134', '#ba7538'],   // (end: its open end also lit by the top box's light, the shelf against it in the way)
          lamp: { at: [0, 1.25, 0.15], size: [0.3, 0.15], n: 5, power: 0.3, shadow: 7 }, occluders: [[-0.427, 0.188, 0.69, 0.79, 0, 0.15], { cyl: [-0.427, 0.188, 0.74, 0.15, 0.05] }] },   // (the shelf: a box to 15 cm, its half-round front a cylinder)
        steps: ['#7d4410', '#814814', '#895018', '#8d5518', '#95591c', '#995d20', '#a16124', '#a56528', '#ae692c', '#b27134', '#ba7538', '#be793c', '#c68140', '#ca8548'] } }] },   // (y 0.50: on the shortened block's top; the last: where the nose block's left 21 cm was; a box cut out of its front's lower middle; round: its two front edges'; box: a block in its top, against its back)
  sign: { h: 0.25, d: 0.05, back: 0.08, inset: 0.08, spacing: 3, stretch: 1.26, px: 0.005, frame: { colour: '#b62420', w: 3 }, bg: ['#ff750c', '#ffa50c'], text: 'SNACKBAR', weight: 900, outline: 0, ink: '#c62820',
    ends: '#991c18', top: '#d22c24', rear: '#711010' },   // (sign: the corridor's side picture's, SNACK.R -- 20 x 5 cm, the user's)
  frame: { depth: 0.09, seam: { dark: '#5d3c20', light: '#9d7148' }, top: { front: '#8d6540', up: '#9d7148', down: '#755030' },   // (frame: the corridor's picture's pillars, SNACK.M cols 0..9 and 113..123, row 59; light: row 58)
    left: ['#9d7148', '#9d7148', '#8d6540', '#8d6540', '#8d6540', '#8d6540', '#755030', '#755030', '#5d3c20', '#755030'],   // (its edges' c29169 a step down: less bright, the user's)
    right: ['#9d7148', '#9d7148', '#8d6540', '#755030', '#755030', '#5d3c20', '#5d3c20', '#5d3c20', '#755030', '#9d7148', '#9d7148'],
    light: { left: ['#c29169', '#f6c29d', '#f6c29d', '#c29169', '#c29169', '#c29169', '#c29169', '#f6c29d', '#c29169', '#9d7148'],
      right: ['#c29169', '#ce9d75', '#9d7148', '#9d7148', '#8d6540', '#8d6540', '#8d6540', '#ce9d75', '#9d7148', '#ce9d75', '#f6c29d'] } },
  seam: 0.02,   // (its splits -- the recess's middle and its top -- each cut edge rounded that much: the user's)
  sideCut: 0.20,   // (a cut through its side walls, along the corridor, that far behind its front -- the two blocks round the recess only)
  light: [0, 0.37, -0.93], ramp: [112, 114, 116, 118, 119, 120, 122] };   // (light: from the opposite wall's top, where it meets the ceiling -- both sides alike, the user's)   // (its browns, the original's snack bar's -- the user's)
// (a piece of a picture as a texture, pixel for pixel: `src` (from vr/), columns x0..x1 and rows y0..y1 of it -- loaded
// once per piece; drawn when it has come)
const crops = new Map();
// (`fill`: [x0, y0, x1, y1, '#rrggbb', solid] of the picture's pixels -- every one there not red (its frame's) made that
// colour, or, `solid`, every one: the screen blanked as the game blanks it)
function cropTexture(src, [x0, y0, x1, y1], fill = null) {
  const key = `${src}|${x0},${y0},${x1},${y1}|${fill}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  const t = pixelTexture(c);
  const img = new Image();
  img.onload = () => { const g2 = c.getContext('2d'); g2.drawImage(img, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    if (fill) { const d = g2.getImageData(0, 0, c.width, c.height), [fx0, fy0, fx1, fy1, fc] = fill, f = new THREE.Color(fc);
      const [fr, fg, fb] = [f.r, f.g, f.b].map((v) => Math.round(v * 255));
      for (let y = fy0; y <= fy1; y++) for (let x = fx0; x <= fx1; x++) { const o = ((y - y0) * c.width + (x - x0)) * 4;
        if (!fill[5] && d.data[o] > 0x50 && d.data[o + 1] < 0x20 && d.data[o + 2] < 0x20) continue;   // (red: its frame -- unless `solid`, fill[5])
        d.data[o] = fr; d.data[o + 1] = fg; d.data[o + 2] = fb; }
      g2.putImageData(d, 0, 0); }
    t.needsUpdate = true; };
  img.src = src;
  crops.set(key, t);
  return t;
}
// (a dithered gradient over a face, `nu` x `nv` texels: `steps` dark to light, `corners` the step at its (0, 0), (1, 0),
// (1, 1), (0, 1) -- texel columns u, rows v from the canvas's top -- bilinear between)
function cornerTexture(steps, corners, nu, nv) {
  const key = `corner|${steps}|${corners}|${nu}x${nv}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv;
  const t = pixelTexture(c); crops.set(key, t);
  const S2 = steps.map(hexRgb), [c00, c10, c11, c01] = corners;
  const bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = (i + 0.5) / nu, v = (j + 0.5) / nv;
    const s2 = c00 * (1 - u) * (1 - v) + c10 * u * (1 - v) + c11 * u * v + c01 * (1 - u) * v;
    d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(s2 + bayer[j & 1][i & 1] - 0.5)))], 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  return t;
}
// (a face lit by a point light, dithered: `nu` x `nv` texels over `w` x `h` m, the light at `at` [u, v, below] m --
// its brightness the light's falling off as its cosine over the distance squared, put on `steps` from `top` straight
// over it, `perHalving` steps darker each time it halves)
function lightTexture(L2, w, h, nu, nv) {
  const key = `light|${JSON.stringify(L2)}|${w}x${h}|${nu}x${nv}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv;
  const t = pixelTexture(c); crops.set(key, t);
  const S2 = L2.steps.map(hexRgb), [lu, lv, lb] = L2.at;
  const bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = ((i + 0.5) / nu) * w, v = ((j + 0.5) / nv) * h;
    const r = Math.hypot(u - lu, v - lv, lb), rel = (lb / r) ** 3;
    const s2 = L2.top + L2.perHalving * Math.log2(rel);
    d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(s2 + bayer[j & 1][i & 1] - 0.5)))], 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  return t;
}
// (the recess's left wall from the close-up, `nu` x `nv` texels over its depth `dw` m (from the back) and height `h`
// m: each the close-up's pixel there -- its columns `cols` [back, front], its rows a `px` m each, `line.y` m up its
// groove's light row (`line.rows` [at the back, at the front]) -- as steps of `steps`, smoothed `smooth` pixels round on
// its own side of the groove, dithered; over the picture's `top` row its trend going on (`trend` rows' mean, flattening
// over `fade`), under the groove lit (`below`); the groove `line.dark`
// over `line.light`, its back edge `backEdge`)
function wallTexture(Wl, dw, h, nu, nv) {
  const key = `wall|${JSON.stringify(Wl)}|${dw}x${h}|${nu}x${nv}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv;
  const t = pixelTexture(c); crops.set(key, t);
  // (`ready`: once drawn; `valueAt(d, y)`: then its step under the groove, before the dither -- for a face meeting it)
  let done; t.ready = new Promise((r) => { done = r; });
  const img = new Image();
  img.onload = () => { const s0 = document.createElement('canvas'); s0.width = img.width; s0.height = img.height;
    const g0 = s0.getContext('2d'); g0.drawImage(img, 0, 0); const sd = g0.getImageData(0, 0, img.width, img.height).data;
    const at = (x, y) => { const o = (y * img.width + x) * 4; return [sd[o], sd[o + 1], sd[o + 2]]; };
    const rgb = hexRgb, S2 = Wl.steps.map(rgb);
    const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b, sL = S2.map(lum);
    const stepOf = (p) => { const l = lum(p); let best = 0; sL.forEach((v, k) => { if (Math.abs(v - l) < Math.abs(sL[best] - l)) best = k; }); return best; };
    const [cb, cfr] = Wl.cols, [lb, lf] = Wl.line.rows, [bb, bf] = Wl.block, span = cb - cfr;
    const fr = (col) => (cb - col) / span;   // (0 at the back .. 1 at the front)
    const lightRow = (col) => lb + Math.round((lf - lb) * fr(col)), blockRow = (col) => Math.min(143, Math.floor(bb + (bf - bb) * fr(col))) - Wl.blockGap;   // (blockGap: clear of its drawn edge, a dark line)
    const sideOf = (col, row) => (row < lightRow(col) - 1 ? -1 : row > lightRow(col) ? 1 : 0);
    const valid = (col, row) => col >= cfr && col <= cb && row >= Wl.top && row <= blockRow(col) && sideOf(col, row) !== 0;
    const field = (col, row) => { const sg = sideOf(col, row); let sum = 0, m = 0;
      for (let dy = -Wl.smooth; dy <= Wl.smooth; dy++) for (let dx = -Wl.smooth; dx <= Wl.smooth; dx++) { const x = col + dx, y = row + dy;
        if (valid(x, y) && sideOf(x, y) === sg) { sum += stepOf(at(x, y)); m++; } }
      return m ? sum / m : stepOf(at(col, row)); };
    const rowMean = (row) => { let sum = 0; for (let x = cfr; x <= cb; x++) sum += stepOf(at(x, row)); return sum / span; };
    const slope = (rowMean(Wl.top + Wl.trend) - rowMean(Wl.top)) / Wl.trend;   // (steps a row, down)
    // (under the groove: from the close-up's just under it (smoothed `below.smooth` columns), the lighter the nearer the
    // unseen light (`below.at` [m off the wall, m out from the back, m up]) -- as the top box's underside: its cosine over
    // the distance squared, `perHalving` steps a halving; the close-up's rows there are the block's shading, cluttered)
    const WB = Wl.below, [la, ld, ly] = WB.at;
    // (`low` { from, to, dark }: under the lower shelf less light -- `dark` steps darker right under it at `from` m at its
    // back, none at `to` m, none at its front: darkest under the shelf, brighter going down and toward the corridor, at
    // the front as the wall over it -- the user's)
    const lowTerm = (y, dm) => { const L3 = WB.low; if (!L3 || y > L3.from) return 0; const f = Math.max(0, Math.min(1, (y - L3.to) / (L3.from - L3.to)));
      return -L3.dark * f * Math.max(0, 1 - dm / dw); };
    const lit = (y, dm) => { const r2 = la * la + (dm - ld) ** 2 + (y - ly) ** 2; return la / Math.sqrt(r2) / r2; };
    const uRaw = Array.from({ length: span + 1 }, (_, k) => field(cfr + k, lightRow(cfr + k) + 2));
    const underV = uRaw.map((_, k) => { let sum = 0, m = 0; for (let q = Math.max(0, k - WB.smooth); q <= Math.min(span, k + WB.smooth); q++) { sum += uRaw[q]; m++; } return sum / m; });
    const bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
    const [dark, light, back] = [Wl.line.dark, Wl.line.light, Wl.backEdge].map(rgb);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const dm = ((i + 0.5) / nu) * dw, y = h - ((j + 0.5) / nv) * h;
      let p;
      if (dm < Wl.px) p = back;
      else { const col = Math.max(cfr, Math.min(cb, Math.floor(cb + 1 - (dm / dw) * (span + 1)))), lr = lightRow(col);
        // (over the groove its rows stretched up to the wedge's edge on it (`upTo` [y at the back, y at its front, its
        // depth]): there the row `upRows` [at the back, at its front] -- the close-up's top, its darkest, only at the
        // wedge's front; under the groove a `px` m a row)
        const [ub, uf, ud] = Wl.upTo, f2 = Math.min(1, dm / ud), yTop = ub + (uf - ub) * f2, y1 = Wl.line.y + Wl.px;
        const n1 = lr - 2 - Math.round(Wl.upRows[0] + (Wl.upRows[1] - Wl.upRows[0]) * f2) + 1;
        const row = y < y1 ? Math.floor(lr + (Wl.line.y - y) / Wl.px) : lr - 2 - Math.floor(((y - y1) / (yTop - y1)) * n1);
        if (row === lr) p = light;
        else if (row === lr - 1) p = dark;
        else { let v;
          if (row < Wl.top) { const k = Wl.top - row; v = field(col, Wl.top) - slope * Wl.fade * (1 - Math.exp(-k / Wl.fade)); }
          else if (row > lr) v = underV[col - cfr] + Wl.below.perHalving * Math.log2(lit(y, dm) / lit(Wl.line.y - Wl.px, dm)) + lowTerm(y, dm);   // (under the groove: lit)
          else v = field(col, row);
          p = S2[Math.max(0, Math.min(S2.length - 1, Math.round(v + bayer[j & 1][i & 1] - 0.5)))]; } }
      d.data.set([...p, 255], (j * nu + i) * 4); }
    g.putImageData(d, 0, 0); t.needsUpdate = true;
    t.valueAt = (dm, y) => { const col = Math.max(cfr, Math.min(cb, Math.floor(cb + 1 - (dm / dw) * (span + 1))));
      return underV[col - cfr] + Wl.below.perHalving * Math.log2(lit(y, dm) / lit(Wl.line.y - Wl.px, dm)) + lowTerm(y, dm); };
    done(t); };
  img.src = Wl.src;
  return t;
}
// (a flat face lit through the recess's front opening -- the opposite corridor wall, a large even light: at each texel
// how much of the opening it sees, its cosine and the opening's over the distance squared (its view factor, summed over
// `n` x `n` pieces of it), put on a log scale from `lo` (the face's least lit) to `hi` (its most) in `steps`, dithered.
// `p00`, `p10`, `p01` its corners [a, y, d] at u, v (0, 0), (1, 0), (0, 1) -- v up the canvas; `normal` [a, y, d] out of it;
// `opening` [a0, a1, y0, y1, d] -- d m out from the back)
// (`range` [least, most] (log2 view factors): another face's -- the two on one scale; else its own. Its own range: `.range`)
// (its results kept as files: `make snack` (tools/snack_textures.mjs) writes each one computed -- by its settings'
// fingerprint, `fnv(key)` -- to assets/snack/<it>.png and its steps and range to manifest.json; the page loads them
// before it builds (loadSnackBake) and takes a texture from there if its fingerprint is there, else computes it)
export const SNACK_BAKE = { have: new Map(), record: null };
const fnv = (str) => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
/** The kept textures (assets/snack/manifest.json and its PNGs), decoded, before the first build. */
export async function loadSnackBake(base) {
  const man = await fetch(`${base}manifest.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null); if (!man) return 0;
  // (waited for by its load, not decode() at once: vr/imagepack.js holds an image's address till the pack is in -- its
  // `src` empty till then, decode() failed at once, every texture computed at the load, ~1 s)
  await Promise.all(Object.entries(man).map(async ([h, e]) => { const im = new Image();
    const loaded = new Promise((ok, no) => { im.onload = ok; im.onerror = no; }); im.src = `${base}${e.file}?v=${h}`;
    try { await loaded; await im.decode(); SNACK_BAKE.have.set(h, { ...e, image: im }); } catch { /* (missing: computed) */ } }));
  return SNACK_BAKE.have.size;
}
function openingTexture(O, nu, nv, range = null) {
  const key = `open|${JSON.stringify(O)}|${nu}x${nv}|${range}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv;
  const t = pixelTexture(c); crops.set(key, t);
  const fp = fnv(key), kept = SNACK_BAKE.have.get(fp);
  if (kept && kept.w === nu && kept.h === nv) { c.getContext('2d').drawImage(kept.image, 0, 0); t.values = kept.values; t.range = kept.range; t.needsUpdate = true; return t; }
  const S2 = O.steps.map(hexRgb), [p00, p10, p01] = O.p00 ? [O.p00, O.p10, O.p01] : [];
  const [oa0, oa1, oy0, oy1, od] = O.opening, N = O.n, dA = ((oa1 - oa0) * (oy1 - oy0)) / (N * N), nrm = O.normal;
  // (`occluders` [[a0, a1, y0, y1, d0, d1]]: boxes in the way -- a ray through one is lost; `lamp` { at [a, y, d], power }:
  // the unseen light under the top box as well, its cosine over pi and the distance squared, `power` times)
  // (a cylinder: { cyl: [a0, a1, y, d, r] } -- lying along a, its axis at (y, d): a half-round front's)
  const hitsCyl = (p, w, [ca0, ca1, cy, cd, cr]) => { const oy = p[1] - cy, od2 = p[2] - cd, A = w[1] ** 2 + w[2] ** 2;
    if (A < 1e-12) return false; const B = 2 * (oy * w[1] + od2 * w[2]), C = oy * oy + od2 * od2 - cr * cr, D = B * B - 4 * A * C;
    if (D < 0) return false;
    for (const tt of [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)]) if (tt > 1e-6 && tt < 1 - 1e-6) { const ah = p[0] + tt * w[0]; if (ah >= ca0 && ah <= ca1) return true; }
    return false; };
  // (a point inside one -- under the shelf where it meets the face: as though it were not there, else its rim's texels
  // showed darkest past the shelf's round)
  const inside = (p) => occ.some((b) => (b.cyl ? p[0] >= b.cyl[0] - 1e-6 && p[0] <= b.cyl[1] + 1e-6 && (p[1] - b.cyl[2]) ** 2 + (p[2] - b.cyl[3]) ** 2 <= (b.cyl[4] + 0.003) ** 2
    : p[0] >= b[0] - 1e-6 && p[0] <= b[1] + 1e-6 && p[1] >= b[2] - 0.003 && p[1] <= b[3] + 0.003 && p[2] >= b[4] - 0.003 && p[2] <= b[5] + 0.003));   // (3 mm: half a texel)
  const occ = O.occluders ?? [], blocked = (p, w) => !inside(p) && occ.some((b) => { if (b.cyl) return hitsCyl(p, w, b.cyl); let t0 = 1e-6, t1 = 1 - 1e-6;
    for (let k = 0; k < 3; k++) { const lo = b[2 * k], hi = b[2 * k + 1];
      if (Math.abs(w[k]) < 1e-12) { if (p[k] < lo || p[k] > hi) return false; continue; }
      let ta = (lo - p[k]) / w[k], tb = (hi - p[k]) / w[k]; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false; }
    return true; });
  const F = [], seen = [], H = [];   // (seen: the lamp's middle in sight -- `shadowLine`, a colour: drawn where that changes)
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = (i + 0.5) / nu, v = 1 - (j + 0.5) / nv;
    const p = [0, 1, 2].map((k) => p00[k] + u * (p10[k] - p00[k]) + v * (p01[k] - p00[k]));
    if (O.lamp) seen.push(!blocked(p, [0, 1, 2].map((k) => O.lamp.at[k] - p[k])));
    let f = 0;
    for (let qi = 0; qi < N; qi++) for (let qj = 0; qj < N; qj++) { const w = [oa0 + ((qi + 0.5) * (oa1 - oa0)) / N - p[0], oy0 + ((qj + 0.5) * (oy1 - oy0)) / N - p[1], od - p[2]];
      const r2 = w[0] ** 2 + w[1] ** 2 + w[2] ** 2, r = Math.sqrt(r2), c1 = (nrm[0] * w[0] + nrm[1] * w[1] + nrm[2] * w[2]) / r, c2 = w[2] / r;
      if (c1 > 0 && c2 > 0 && !blocked(p, w)) f += (c1 * c2 * dA) / (Math.PI * r2); }
    let hid = 0;   // (the share of the lamp's points out of sight: `shadow` steps darker in all of it -- the user's)
    if (O.lamp) { const Lm = O.lamp, M = Lm.n ?? 1;   // (`size` [along, out]: a panel of it, `n` x `n` points -- soft shadows)
      for (let li = 0; li < M; li++) for (let lj = 0; lj < M; lj++) {
        const q = [Lm.at[0] + (Lm.size ? ((li + 0.5) / M - 0.5) * Lm.size[0] : 0), Lm.at[1], Lm.at[2] + (Lm.size ? ((lj + 0.5) / M - 0.5) * Lm.size[1] : 0)];
        const w = [0, 1, 2].map((k) => q[k] - p[k]), r2 = w[0] ** 2 + w[1] ** 2 + w[2] ** 2, c1 = (nrm[0] * w[0] + nrm[1] * w[1] + nrm[2] * w[2]) / Math.sqrt(r2);
        if (c1 > 0) { f += (Lm.power * c1) / (Math.PI * r2 * M * M); if (blocked(p, w)) hid += 1 / (M * M); } } }   // (its light counted unblocked: its shadow the `shadow` steps alone)
    // (`shadowShape` { y, bottom, front, foot, soft }: the shadow drawn instead -- under y (the board's middle) down to
    // bottom, from the back out to an edge from `front` m out at y to `foot` m at bottom; soft over `soft` m -- the user's)
    const SS = O.shadowShape;
    if (SS) { const dE = SS.foot + ((SS.front - SS.foot) * (p[1] - SS.bottom)) / (SS.y - SS.bottom), slope = Math.hypot(1, (SS.front - SS.foot) / (SS.y - SS.bottom));
      const inn = Math.min(SS.y - p[1], (dE - p[2]) / slope); hid = Math.max(0, Math.min(1, 0.5 + inn / SS.soft)); }
    F.push(Math.log2(Math.max(f, 1e-9))); H.push(hid); }
  // (its least lit: the `floor` share of it lit less -- the deepest corner not squeezing the rest)
  const sorted = F.slice().sort((x, y) => x - y);
  t.range = [sorted[Math.floor((O.floor ?? 0) * (sorted.length - 1))], sorted.at(-1)]; const [fMin, fMax] = range ?? t.range;
  const bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  // (`equalize` 0..1: that share of each value from its rank among them all -- spread evenly over lo..hi, each in its
  // order: a gradient in each flat stretch, the bright and dark kept)
  // (`perHalving`: instead `hi` at its most lit, that many steps darker each halving -- not its whole range over lo..hi)
  const V0 = F.map((fv, k) => (O.perHalving ? O.hi + O.perHalving * (fv - fMax) : O.lo + ((O.hi - O.lo) * (fv - fMin)) / Math.max(1e-9, fMax - fMin)) - (O.lamp?.shadow ?? 0) * H[k]);
  let V = V0;
  if (O.equalize) { const ord = V0.map((v, k) => [v, k]).sort((x, y) => x[0] - y[0]), rk = new Array(V0.length);
    ord.forEach(([, k], r) => { rk[k] = O.lo + ((O.hi - O.lo) * r) / Math.max(1, ord.length - 1); });
    V = V0.map((v, k) => (1 - O.equalize) * v + O.equalize * rk[k]); }
  // (`edgeMatch` { left, right }: per row from the top, the steps its two ends should have -- the faces meeting it there;
  // the difference blended across it)
  if (O.edgeMatch) { const { left, right } = O.edgeMatch;
    V = V.map((v, k) => { const j = Math.floor(k / nu), i = k % nu, cl = left[j] - V[j * nu], cr = right[j] - V[j * nu + nu - 1];
      return v + cl + ((cr - cl) * i) / Math.max(1, nu - 1) - (O.darken ?? 0) * Math.sin((Math.PI * (i + 0.5)) / nu); }); }   // (`darken`: that much in its middle, none at its ends)
  t.values = V;   // (its steps before the dither, row by row -- for a face drawn elsewhere, the reader's side)
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const s2 = V[j * nu + i];
    const line = O.shadowLine && seen.length && ((i + 1 < nu && seen[j * nu + i] !== seen[j * nu + i + 1]) || (j + 1 < nv && seen[j * nu + i] !== seen[(j + 1) * nu + i]));
    d.data.set([...(line ? hexRgb(O.shadowLine) : S2[Math.max(0, Math.min(S2.length - 1, Math.round(s2 + bayer[j & 1][i & 1] - 0.5)))]), 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  SNACK_BAKE.record?.push({ fp, w: nu, h: nv, png: c.toDataURL('image/png'), values: V, range: t.range });   // (kept by make snack -- its steps exact: other faces match to them, their fingerprints by them)
  return t;
}
// (the light at a point facing `nrm` -- as `openingTexture` has it, unshadowed: the opening's view factor and the lamp's;
// its log2)
function litAt(O, p, nrm) {
  const [oa0, oa1, oy0, oy1, od] = O.opening, N = O.n, dA = ((oa1 - oa0) * (oy1 - oy0)) / (N * N); let f = 0;
  for (let qi = 0; qi < N; qi++) for (let qj = 0; qj < N; qj++) { const w = [oa0 + ((qi + 0.5) * (oa1 - oa0)) / N - p[0], oy0 + ((qj + 0.5) * (oy1 - oy0)) / N - p[1], od - p[2]];
    const r2 = w[0] ** 2 + w[1] ** 2 + w[2] ** 2, r = Math.sqrt(r2), c1 = (nrm[0] * w[0] + nrm[1] * w[1] + nrm[2] * w[2]) / r, c2 = w[2] / r;
    if (c1 > 0 && c2 > 0) f += (c1 * c2 * dA) / (Math.PI * r2); }
  const Lm = O.lamp; if (Lm) { const M = Lm.n ?? 1;
    for (let li = 0; li < M; li++) for (let lj = 0; lj < M; lj++) {
      const q = [Lm.at[0] + (Lm.size ? ((li + 0.5) / M - 0.5) * Lm.size[0] : 0), Lm.at[1], Lm.at[2] + (Lm.size ? ((lj + 0.5) / M - 0.5) * Lm.size[1] : 0)];
      const w = [0, 1, 2].map((k) => q[k] - p[k]), r2 = w[0] ** 2 + w[1] ** 2 + w[2] ** 2, c1 = (nrm[0] * w[0] + nrm[1] * w[1] + nrm[2] * w[2]) / Math.sqrt(r2);
      if (c1 > 0) f += (Lm.power * c1) / (Math.PI * r2 * M * M); } }
  return Math.log2(Math.max(f, 1e-9));
}
// (a glow: `steps` dark to light, `top` at `at` [u, v] of a face `w` x `h` m, `rate` steps darker a metre away from it,
// dithered at `px` m a texel -- the corridor's picture's light under the top box on the back wall)
function glowTexture(G, w, h) {
  const nu = Math.round(w / G.px), nv = Math.round(h / G.px), key = `glow|${JSON.stringify(G)}|${nu}x${nv}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv; const t = pixelTexture(c); crops.set(key, t);
  const S2 = G.steps.map(hexRgb), bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = (i + 0.5) / nu, v = 1 - (j + 0.5) / nv, r = Math.hypot((u - G.at[0]) * w, (v - G.at[1]) * h);
    d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(G.top - G.rate * r + bayer[j & 1][i & 1] - 0.5)))], 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  return t;
}
// (a face lit by the back wall's glow (`glowTexture`'s): at each texel `at(u, v)` -> [a, y, d], its distance from the
// glow's middle `centre` [a, y, d] -- `top` - `rate` steps a metre, `offset` more (the face's turn to the light) -- on
// `under` darker steps and then the glow's; `nu` x `nv` texels, v up the canvas)
function glowFaceTexture(G, under, offset, nu, nv, at3, key2) {
  const key = `glowface|${JSON.stringify(G)}|${under}|${offset}|${nu}x${nv}|${key2}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv; const t = pixelTexture(c); crops.set(key, t);
  const S2 = [...under, ...G.steps].map(hexRgb), bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p3 = at3((i + 0.5) / nu, 1 - (j + 0.5) / nv), r = Math.hypot(p3[0] - G.centre[0], p3[1] - G.centre[1], p3[2] - G.centre[2]);
    d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(under.length + G.top - G.rate * r + offset + bayer[j & 1][i & 1] - 0.5)))], 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  return t;
}
// (an inner wall as the corridor's picture has it (SNACK.M): a glow of its own -- `top` steps at `at` [m from the back,
// m up], `rate` darker a metre from it, on `steps`; `dw` x `h` m, `px` m a texel, u from the back, v up. `valueAt(d, y)`
// its steps there, `steps` its colours, `ready` at once -- for the faces meeting it, as the close-up's wall's)
function sideGlowTexture(G, dw, h) {
  const nu = Math.round(dw / G.px), nv = Math.round(h / G.px), key = `sideglow|${JSON.stringify(G)}|${nu}x${nv}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv; const t = pixelTexture(c); crops.set(key, t);
  // (`knee` [r, rate]: from r m out a slower fall -- a long gradient into its far colours, not one flat)
  // (`lowDark`: under its middle that many steps darker at the floor, from none at the middle -- browner at the bottom)
  t.valueAt = (dm, y) => { const r = Math.hypot(dm - G.at[0], y - G.at[1]), ld = G.lowDark ? G.lowDark * Math.max(0, Math.min(1, (G.at[1] - y) / G.at[1])) : 0;
    return (G.knee && r > G.knee[0] ? G.top - G.rate * G.knee[0] - G.knee[1] * (r - G.knee[0]) : G.top - G.rate * r) - ld; }; t.steps = G.steps; t.ready = Promise.resolve(t);
  const S2 = G.steps.map(hexRgb), bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  // (`stepsLow`, `lowBlend`: under its middle another set -- its far colours dark browns, not light -- taking over over
  // `lowBlend` m down from it, dithered)
  const SL = G.stepsLow?.map(hexRgb), b2 = [[0.375, 0.875], [0.625, 0.125]];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const y = h - ((j + 0.5) / nv) * h, v = t.valueAt(((i + 0.5) / nu) * dw, y);
    const low = SL && Math.max(0, Math.min(1, (G.at[1] - y) / G.lowBlend)) > b2[j & 1][i & 1], P = low ? SL : S2;
    // (`line` { y, dark, light }: the groove along it -- a texel row of `dark` over one of `light`, its middle at y)
    const GL = G.line, lr = GL ? Math.floor((y - GL.y) / G.px) : null;
    const px3 = lr === 0 ? GL.dark : lr === -1 ? GL.light : null;
    d.data.set([...(px3 ? hexRgb(px3) : P[Math.max(0, Math.min(P.length - 1, Math.round(v + bayer[j & 1][i & 1] - 0.5)))]), 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  return t;
}
// (a face with lights on it, as the corridor's picture's bottom strip: `steps` dark to light, `base` its red (`fade`
// steps darker at its top and bottom), `n` spots across at mid-height, each `top` at its middle falling to the base
// over `r` m; `w` x `h` m, `px` m a texel, v up the canvas)
function spotsTexture(G, w, h) {
  const nu = Math.round(w / G.px), nv = Math.max(1, Math.round(h / G.px)), key = `spots|${JSON.stringify(G)}|${nu}x${nv}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv; const t = pixelTexture(c); crops.set(key, t);
  const S2 = G.steps.map(hexRgb), bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = (i + 0.5) / nu, v = 1 - (j + 0.5) / nv;
    // (`fadeTop` / `fadeBottom`: steps less toward each edge -- into the browns under its reds; spots at `at` up it,
    // `rx` x `ry` m)
    const vc = G.at ?? 0.5, ft = G.fadeTop ?? G.fade, fb = G.fadeBottom ?? G.fade;
    let val = G.base - (v > vc ? ft * (v - vc) / (1 - vc) : fb * (vc - v) / vc);
    for (let k = 0; k < G.n; k++) { const r = Math.hypot(((u - (k + 0.5) / G.n) * w) / (G.rx ?? G.r), ((v - vc) * h) / (G.ry ?? G.r)); if (r < 1) val = Math.max(val, G.base + (G.top - G.base) * (1 - r) ** 1.5); }
    d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(val + bayer[j & 1][i & 1] - 0.5)))], 255], (j * nu + i) * 4); }
  g.putImageData(d, 0, 0); t.needsUpdate = true;
  return t;
}
// (the snack machine's screen on (snack.par's): its picture `[src, box, fill]` -- the fill its blanking -- and its
// lines `text` [[x, y, size] in the picture's pixels, the line's words]; drawn `scale` times; `write(lines)` puts the
// words in, again)
function screenOnTexture([src, box, fill], text) {
  const k = 8, [x0, y0, x1, y1] = box, c = document.createElement('canvas'); c.width = (x1 - x0 + 1) * k; c.height = (y1 - y0 + 1) * k;
  // (`write(words, colour, font)`: its lines in the game's font -- `font` { glyphs, widths, sheets: colour -> its image }
  // (assets/game/scenes.json's font 1, a sheet a colour: snack.par's `font 1 rot` / `weiss`), a glyph a picture pixel)
  // (`pic` { image, x, y }: a picture under the words -- snack.par's BIGANI ani\hami; `xs`: each line's own x, as its wr's)
  const t = pixelTexture(c), img = new Image(); let words = text.lines.map((l) => l[1]), ink = 'rot', font = null, pic = null, xs = null;
  const draw = () => { if (!img.complete) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(img, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, c.width, c.height);
    if (fill) { g.fillStyle = fill[4]; g.fillRect((fill[0] - x0) * k, (fill[1] - y0) * k, (fill[2] - fill[0] + 1) * k, (fill[3] - fill[1] + 1) * k); }
    if (pic?.image?.complete) g.drawImage(pic.image, (pic.x - x0) * k, (pic.y - y0) * k, pic.image.width * k, pic.image.height * k);
    const sheet = font?.sheets[ink];
    text.lines.forEach(([[tx, ty]], i) => { if (!sheet?.complete) return; let cx = xs?.[i] ?? tx;
      // (as ROCK.EXE 008D:109C, shared/gamefont.js layGlyphs: each glyph only its width in font 1's table, the next a pixel back)
      layGlyphs(font, words[i] ?? '', cx, font.widths, (gl, gx, gw) => g.drawImage(sheet, gl[0], gl[1], gw, gl[3], (gx - x0) * k, (ty - y0) * k, gw * k, gl[3] * k)); });
    t.needsUpdate = true; };
  img.onload = draw; img.src = src;
  return { texture: t, write: (w, colour = 'rot', f = font, p2 = null, x2 = null) => { words = w; ink = colour; font = f; pic = p2; xs = x2; draw(); } };
}
// (the burger in the dispenser, as the original's ani\hh2 / hh3 have it: a plate, its bottom bun, a cheese slice, lettuce,
// its patty and its top bun -- each part a lathe (or a sagging square, a frilled ring), its faces flat, each coloured
// on its part's colours by its facing to `L` (the machine's frame: along, up, in); `put(a, y, x)` its vertices' place)
function burgerMesh(B, L, put3) {
  const pos = [], col = [], c = new THREE.Color(), rgb = (h) => c.setStyle(h, THREE.SRGBColorSpace).clone();
  const tri = (pts, ramp) => { const v = pts.map((p) => new THREE.Vector3(...p)), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize();
    if (n.lengthSq() < 0.5) return; const d = n.dot(L), cc = rgb(ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(((d + 1) / 2) * (ramp.length - 1))))]);
    for (const p of pts) { pos.push(...put3(p[0], p[1], p[2])); col.push(cc.r, cc.g, cc.b); } };
  const N = 28;
  const lathe = (prof, ramp, rAt = () => 1) => { for (let i = 0; i < N; i++) { const t0 = (i / N) * 2 * Math.PI, t1 = ((i + 1) / N) * 2 * Math.PI;
    for (let k = 0; k < prof.length - 1; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1], P4 = (r, y, t) => [r * rAt(t) * Math.cos(t), y, r * rAt(t) * Math.sin(t)];
      const q = [P4(r0, y0, t0), P4(r0, y0, t1), P4(r1, y1, t1), P4(r1, y1, t0)];
      tri([q[0], q[2], q[1]], ramp); tri([q[0], q[3], q[2]], ramp); } } };
  for (const part of B.parts) {
    if (part.square) { const [hs, y, th, sag] = [part.square / 2, part.y, part.t, part.sag], M = 8, at = (i, j, top) => { const u = -hs + (2 * hs * i) / M, v = -hs + (2 * hs * j) / M;
        const r = Math.max(Math.abs(u), Math.abs(v)) / hs, rot = part.turn ?? 0, cu = u * Math.cos(rot) - v * Math.sin(rot), cv = u * Math.sin(rot) + v * Math.cos(rot);
        return [cu, y + (top ? th : 0) - sag * Math.max(0, r - 0.55) ** 2 / 0.2, cv]; };
      for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { for (const top of [true, false]) { const q = [at(i, j, top), at(i + 1, j, top), at(i + 1, j + 1, top), at(i, j + 1, top)];
        if (top) { tri([q[0], q[2], q[1]], part.ramp); tri([q[0], q[3], q[2]], part.ramp); } else { tri([q[0], q[1], q[2]], part.ramp); tri([q[0], q[2], q[3]], part.ramp); } } }
      continue; }
    lathe(part.profile, part.ramp, part.frill ? (t) => 1 + part.frill[0] * Math.sin(part.frill[1] * t) : undefined); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, poleMaterial(THREE.DoubleSide).clone());   // (its own: lit when pointed at)
}
// (a MakeHuman hand (vr/hands.js, tools/hands/): its triangles, each by its facing to `light` (its frame's), on `skin`; a
// cuff `sleeve.len` m on its forearm's cut, on `sleeve.ramp`)
function mhHandMesh(name, H) {
  const D = HANDS[name], Lh = new THREE.Vector3(...(H.mhLight ?? [0.7, 0.4, -0.3])).normalize(), pos = [], col = [], c = new THREE.Color();
  const shadeTo = (ramp, n) => c.setStyle(ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(((n.dot(Lh) + 1) / 2) * (ramp.length - 1))))], THREE.SRGBColorSpace);
  const t = D.tri;
  for (let i = 0; i < t.length; i += 9) { const v = [0, 3, 6].map((k) => new THREE.Vector3(t[i + k], t[i + k + 1], t[i + k + 2])), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize();
    const cc = shadeTo(H.skin, n); for (const w of v) { pos.push(w.x, w.y, w.z); col.push(cc.r, cc.g, cc.b); } }
  const SV = H.sleeve, ax = new THREE.Vector3(...D.cut.axis).normalize(), cg = new THREE.CylinderGeometry(D.cut.r * 1.15, D.cut.r * 1.2, SV.len, 14).toNonIndexed();
  cg.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...D.cut.at).addScaledVector(ax, SV.len / 2 - 0.004), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax), new THREE.Vector3(1, 1, 1)));
  const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i += 3) { const v = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(cp, i + k)), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize();
    const cc = shadeTo(SV.ramp, n); for (const w of v) { pos.push(w.x, w.y, w.z); col.push(cc.r, cc.g, cc.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, poleMaterial(THREE.DoubleSide));
}
// (the hand holding the card, as the original's ani\handin: its thumb on the card, its four fingers curled under it,
// its palm behind it, its wrist in a sleeve -- in the card's frame (x across it, y its face's normal, z along it toward
// the slot, 0 its back edge's middle); each face by its facing to a light from over and behind, on the picture's colours)
function handMesh(H) {
  const parts = [];
  const add = (g, m4, ramp) => { const n = g.toNonIndexed(); n.applyMatrix4(m4); parts.push([n, ramp]); };
  const capsule = (a, b, r, ramp) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const g = new THREE.CapsuleGeometry(r, len, 3, 8), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    add(g, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), ramp); };
  // (`chains`: [radius, ...joints] -- a finger, the thumb: capsules joint to joint; `blobs`: [centre, half sizes] -- the
  // palm, the ball of the thumb; `sleeve`: from `from` along `dir`, `len` m, `r` round)
  for (const [r, ...js] of H.chains) for (let k = 0; k < js.length - 1; k++) capsule(js[k], js[k + 1], r, H.skin);
  for (const [at, half] of H.blobs) add(new THREE.SphereGeometry(1, 12, 8), new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion(), new THREE.Vector3(...half)), H.skin);
  { const SV = H.sleeve, d3 = new THREE.Vector3(...SV.dir).normalize(), c3 = new THREE.Vector3(...SV.from).addScaledVector(d3, SV.len / 2);
    add(new THREE.CylinderGeometry(SV.r, SV.r * 1.1, SV.len, 12), new THREE.Matrix4().compose(c3, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d3), new THREE.Vector3(1, 1, 1)), SV.ramp); }
  const Lh = new THREE.Vector3(...H.light).normalize(), pos = [], col = [], c = new THREE.Color();
  for (const [g, ramp] of parts) { const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) { const v = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, i + k)), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize();
      const cc = c.setStyle(ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(((n.dot(Lh) + 1) / 2) * (ramp.length - 1))))], THREE.SRGBColorSpace);
      for (const w of v) { pos.push(w.x, w.y, w.z); col.push(cc.r, cc.g, cc.b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, poleMaterial(THREE.DoubleSide));
}
// (a strip of the close-up drawn as a dithered gradient in its colours, `w` x `h` texels a pixel each: `steps` dark to
// light; across as its columns `cols` go (each one's mean step over `rows`, smoothed `smooth`), down as its rows do
// (each one's mean less all of theirs); its top `top` rows over the picture's first: its trend there going on, `slope`
// steps a row (the first `trend` rows' mean), flattening out over `fade` rows, and across smoothed the more the further
// up -- a row a row, so no row of the picture's repeats)
function gradientTexture(G) {
  const key = `grad|${JSON.stringify(G)}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = G.w; c.height = G.h;
  const t = pixelTexture(c); crops.set(key, t);
  const img = new Image();
  img.onload = () => { const s0 = document.createElement('canvas'); s0.width = img.width; s0.height = img.height;
    const g0 = s0.getContext('2d'); g0.drawImage(img, 0, 0); const sd = g0.getImageData(0, 0, img.width, img.height).data;
    const at = (x, y) => { const o = (y * img.width + x) * 4; return [sd[o], sd[o + 1], sd[o + 2]]; };
    const rgb = hexRgb, S2 = G.steps.map(rgb);
    const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b, sL = S2.map(lum);
    const stepOf = (p) => { const l = lum(p); let best = 0; sL.forEach((v, k) => { if (Math.abs(v - l) < Math.abs(sL[best] - l)) best = k; }); return best; };
    const [cx0, cx1] = G.cols, [ry0, ry1] = G.rows, nC = cx1 - cx0 + 1, nRw = ry1 - ry0 + 1;
    const cell = Array.from({ length: nRw }, (_, i) => Array.from({ length: nC }, (_, j) => stepOf(at(cx0 + j, ry0 + i))));
    const rowM = cell.map((r) => r.reduce((a, b) => a + b, 0) / nC), allM = rowM.reduce((a, b) => a + b, 0) / nRw;
    const colRaw = Array.from({ length: nC }, (_, j) => cell.reduce((a, r) => a + r[j], 0) / nRw);
    const colAt = (r) => colRaw.map((_, j) => { let sum = 0, m = 0; for (let q = Math.max(0, j - r); q <= Math.min(nC - 1, j + r); q++) { sum += colRaw[q]; m++; } return sum / m; });
    const colPs = Array.from({ length: G.top + 1 }, (_, k) => colAt(G.smooth + k));   // (k rows over the picture's first)
    const slope = (rowM[0] - rowM[G.trend]) / G.trend;
    const bayer = [[0.125, 0.625], [0.875, 0.375]], d = c.getContext('2d').createImageData(G.w, G.h);
    for (let i = 0; i < G.h; i++) for (let j = 0; j < G.w; j++) {
      const k = Math.max(0, G.top - i), pr = Math.max(0, i - G.top), jj = Math.min(nC - 1, Math.floor(((j + 0.5) * nC) / G.w));
      const up = k ? slope * G.fade * (1 - Math.exp(-k / G.fade)) : 0;
      // (`lit`: down its rows, out from the back `px` m a row, the unseen light's -- `under` m under it, `at` m out --
      // `perHalving` steps a halving, from what it is at `ref` m out)
      const Lt = G.lit, dl = (dd) => { const r2 = (dd - Lt.at) ** 2 + Lt.under ** 2; return Lt.under / Math.sqrt(r2) / r2; };
      const lt = Lt ? Lt.perHalving * Math.log2(dl((i + 0.5) * Lt.px) / dl(Lt.ref)) : 0;
      const v = colPs[k][jj] + rowM[Math.min(nRw - 1, pr)] - allM + up + lt;
      d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(v + bayer[i & 1][j & 1] - 0.5)))], 255], (i * G.w + j) * 4); }
    c.getContext('2d').putImageData(d, 0, 0); t.needsUpdate = true; };
  img.src = G.src;
  return t;
}
// (a top drawn as the card reader's (`recess.reader.image.top`): across its close-up rows' steps (each column's mean
// over them, smoothed `smooth`), `depth` steps lighter to its front, dithered -- `nu` x `nv` texels, its back the
// canvas's top)
function readerTopTexture(I, nu, nv, opt = {}) {
  const key = `rtop|${JSON.stringify(I.top)}|${nu}x${nv}|${JSON.stringify(opt)}`;
  if (crops.has(key)) return crops.get(key);
  const c = document.createElement('canvas'); c.width = nu; c.height = nv;
  const t = pixelTexture(c); crops.set(key, t);
  // (`opt` { under, shift }: `under` darker steps before its own, `shift` steps down them -- a darker top of its kind)
  withPictureData(I.src, (at) => { const T2 = I.top, rgb = hexRgb, TS0 = T2.steps.map(rgb), TS = [...(opt.under ?? []).map(rgb), ...TS0];
    const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b, sL = TS0.map(lum), nR0 = T2.rows[1] - T2.rows[0] + 1, off = (opt.under ?? []).length - (opt.shift ?? 0);
    const stepOf = (p) => { const l = lum(p); let best = 0; sL.forEach((v, k) => { if (Math.abs(v - l) < Math.abs(sL[best] - l)) best = k; }); return best; };
    const raw = Array.from({ length: nu }, (_, j) => { let sum = 0; for (let k = 0; k < nR0; k++) { const L = T2.left[k], R = T2.right[k];
      sum += stepOf(at(L + Math.floor(((j + 0.5) * (R - L)) / nu), T2.rows[0] + k)); } return sum / nR0; });
    const sm = Math.round((T2.smooth * nu) / 92), prof = raw.map((_, j) => { let sum = 0, m = 0;   // (its smoothing as wide a share as the reader's)
      for (let q = Math.max(0, j - sm); q <= Math.min(nu - 1, j + sm); q++) { sum += raw[q]; m++; } return sum / m; });
    const bayer = [[0.125, 0.625], [0.875, 0.375]], g = c.getContext('2d'), d = g.createImageData(nu, nv);
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const v = off + prof[j] + T2.depth * ((i + 0.5) / nv - 0.5) + bayer[i & 1][j & 1] - 0.5;
      d.data.set([...TS[Math.max(0, Math.min(TS.length - 1, Math.round(v)))], 255], (i * nu + j) * 4); }
    g.putImageData(d, 0, 0); t.needsUpdate = true; });
  return t;
}
// (a picture's pixels, once loaded: `fn(at(x, y) -> [r, g, b])`)
const pictureData = new Map();
function withPictureData(src, fn) {
  let P = pictureData.get(src);
  if (!P) { P = { at: null, wait: [] }; pictureData.set(src, P); const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data; P.at = (x, y) => { const o = (y * img.width + x) * 4; return [d[o], d[o + 1], d[o + 2]]; };
      for (const f of P.wait.splice(0)) f(P.at); };
    img.src = src; }
  if (P.at) fn(P.at); else P.wait.push(fn);
}
// (the card reader's faces from the close-up (`SNACK_MACHINE.recess.reader.image`): its top a trapezoid there, each row
// `rows` resampled from `left`..`right` (exclusive) to the front's width, `edge` its front and left edge; its front `front` [x0, y0, x1, y1], the card's
// and the hand's pixels over it (not the front's browns) taken from the mirrored column, or two rows up -- the dither's
// period -- and below the picture its rows repeated the same way, `n` rows in all; its left end `end` the same)
function readerTextures(I, n, nTop, sideO = null) {
  const key = `reader|${I.src}|${n}|${nTop}|${JSON.stringify(sideO)}`;
  if (crops.has(key)) return crops.get(key);
  const [fx0, fy0, fx1] = I.front, ey0 = I.end[1], W = fx1 - fx0 + 1, EN = nTop;
  // (drawn a picture's pixel a texel, then again at half pixels with the edges over: half a pixel each side of every
  // edge, the user's -- one pixel across it, as the close-up's lines)
  const plain = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const mk = (w, h) => { const c = plain(2 * w, 2 * h); return [c, pixelTexture(c)]; };
  const cT = plain(W, nTop), cF = plain(W, n), cE = plain(EN, n), [cT2, tT] = mk(W, nTop), [cF2, tF] = mk(W, n), [cE2, tE] = mk(EN, n);
  const img = new Image();
  img.onload = () => { const s0 = document.createElement('canvas'); s0.width = img.width; s0.height = img.height;
    const g0 = s0.getContext('2d'); g0.drawImage(img, 0, 0); const sd = g0.getImageData(0, 0, img.width, img.height).data;
    const at = (x, y) => { const o = (y * img.width + x) * 4; return [sd[o], sd[o + 1], sd[o + 2]]; };
    const fill = (c, w, h, f) => { const g2 = c.getContext('2d'), d = g2.createImageData(w, h), rows = [];
      for (let i = 0; i < h; i++) { rows.push([]); for (let j = 0; j < w; j++) { const p = f(i, j, rows); rows[i].push(p);
        d.data.set([...p, 255], (i * w + j) * 4); } }
      g2.putImageData(d, 0, 0); };
    // (its top `nTop` rows of the front's pixels deep, back to front: the close-up has three rows of it, stretched they
    // made stripes -- so drawn instead in its colours, `steps` dark to light: across as its rows go (each column's mean
    // step over them, smoothed over `smooth` columns -- lightest in the middle), toward the front `depth` steps lighter
    // than at the back; between two steps dithered, as the close-up is)
    const rgb = hexRgb;   // (as written: a THREE.Color would be linear)
    const eP = rgb(I.top.edge), nR0 = I.top.rows[1] - I.top.rows[0] + 1, TS = I.top.steps.map(rgb);
    const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b, sL = TS.map(lum);
    const stepOf = (p) => { const l = lum(p); let best = 0; sL.forEach((v, k) => { if (Math.abs(v - l) < Math.abs(sL[best] - l)) best = k; }); return best; };
    const raw = Array.from({ length: W }, (_, j) => { let sum = 0; for (let k = 0; k < nR0; k++) { const L = I.top.left[k], R = I.top.right[k];
      sum += stepOf(at(L + Math.floor(((j + 0.5) * (R - L)) / W), I.top.rows[0] + k)); } return sum / nR0; });
    const sm = I.top.smooth, prof = raw.map((_, j) => { let sum = 0, m = 0;
      for (let q = Math.max(0, j - sm); q <= Math.min(W - 1, j + sm); q++) { sum += raw[q]; m++; } return sum / m; });
    const bayer = [[0.125, 0.625], [0.875, 0.375]];
    fill(cT, W, nTop, (i, j) => { const v = prof[j] + I.top.depth * ((i + 0.5) / nTop - 0.5) + bayer[i & 1][j & 1] - 0.5;
      return TS[Math.max(0, Math.min(TS.length - 1, Math.round(v)))]; });
    // (its front and side drawn as its top: `body` -- `steps` dark to light; down it `rows`' segments [y0, step, y1, step]
    // in the close-up's rows, lighter under each upper edge (its head's, the groove's), below the last `below` a row, no
    // darker than `floor`; the front across as the close-up's rows `profile` go (smoothed `smooth`); the side `depth`
    // steps lighter to its front. The front's bright band its own pixels, `groove` its dark row, `lip` the one under it
    // that many steps lighter -- the card and the hand over the close-up's need no mending now)
    const grad = (B, v, i, j) => { const S2 = B.steps.map(rgb); return S2[Math.max(0, Math.min(S2.length - 1, Math.round(v + bayer[i & 1][j & 1] - 0.5)))]; };
    const rowTerm = (B, y) => { for (const [ya, va, yb, vb] of B.rows) if (y >= ya && y <= yb) return va + ((vb - va) * (y - ya)) / Math.max(1, yb - ya);
      const [, , yl, vl] = B.rows.at(-1); return Math.max(B.floor, vl + B.below * Math.max(0, y - yl)); };
    const FB = I.body, fS = FB.steps.map(rgb), fL = fS.map(lum);
    const fStep = (p) => { const l = lum(p); let best = 0; fL.forEach((v, k) => { if (Math.abs(v - l) < Math.abs(fL[best] - l)) best = k; }); return best; };
    const fRaw = Array.from({ length: W }, (_, j) => { let sum = 0; for (let y = FB.profile[0]; y <= FB.profile[1]; y++) sum += fStep(at(fx0 + Math.max(1, j), y));
      return sum / (FB.profile[1] - FB.profile[0] + 1); });
    const fProf = fRaw.map((_, j) => { let sum = 0, m = 0; for (let q = Math.max(0, j - FB.smooth); q <= Math.min(W - 1, j + FB.smooth); q++) { sum += fRaw[q]; m++; } return sum / m; });
    fill(cF, W, n, (i, j) => { const y = fy0 + i;
      if (y < FB.rows[0][0]) return at(fx0 + Math.max(1, j), y);   // (the bright band)
      if (y === FB.groove[0]) return rgb(FB.groove[1]);
      if (y === FB.lip[0]) return grad(FB, fProf[j] + FB.lip[1], i, j);
      return grad(FB, fProf[j] + rowTerm(FB, y), i, j); });
    // (its side the front's pixels too, back to front: under its top the front's bright band as high, `endBand` [x, y0,
    // y1] its pixels -- the close-up draws it slanting, thinner to the back; below that `end` spread over it)
    const [bx, by0, by1] = I.endBand, nB = by1 - by0 + 1, sP = rgb(I.endEdge);
    const SB = I.sideBody;
    // (`shadow` { y, bottom, front, foot, soft, steps, top, px, d }: the shelf's on it, as the left block's side has it -- under
    // y down to bottom, from the back to an edge `front` m out at y, `foot` m at bottom, `steps` darker; `top` its top's
    // height, `px` m a row, `d` its depth)
    const SH = SB.shadow, shd = (i, j) => { if (!SH) return 0; const y = SH.top - (i + 0.5) * SH.px, dd = ((j + 0.5) / EN) * SH.d;
      const dE = SH.foot + ((SH.front - SH.foot) * (y - SH.bottom)) / (SH.y - SH.bottom), sl = Math.hypot(1, (SH.front - SH.foot) / (SH.y - SH.bottom));
      return SH.steps * Math.max(0, Math.min(1, 0.5 + Math.min(SH.y - y, (dE - dd) / sl) / SH.soft)); };
    // (`sideO`: instead lit as the left block's side across from it -- `openingTexture`'s steps over it, its colours)
    const sideV = sideO ? openingTexture(sideO, EN, n).values : null, sideB = sideO ? { steps: sideO.steps } : null;
    fill(cE, EN, n, (i, j) => (i < nB ? at(bx, by0 + i) : sideV ? grad(sideB, sideV[i * EN + j], i, j)
      : grad(SB, rowTerm(SB, ey0 + i - nB) + SB.depth * ((j + 0.5) / EN - 0.5) - shd(i, j), i, j)));
    // (the edges, half a pixel each side: the top's front and left ones `edge`; the upright front one `edge` in the band,
    // `endEdge` below it)
    const half = (c2, base, f) => { const g2 = c2.getContext('2d'), d = g2.createImageData(c2.width, c2.height), bd = base.getContext('2d').getImageData(0, 0, base.width, base.height).data;
      for (let j = 0; j < c2.height; j++) for (let i = 0; i < c2.width; i++) { const o = ((j >> 1) * base.width + (i >> 1)) * 4;
        d.data.set([...(f(i, j, c2.width, c2.height) ?? [bd[o], bd[o + 1], bd[o + 2]]), 255], (j * c2.width + i) * 4); }
      g2.putImageData(d, 0, 0); };
    const upright = (j) => (j < 2 * nB ? eP : sP);
    half(cT2, cT, (i, j, w, h) => (j === h - 1 || i === 0 ? eP : null));   // (its rows back to front, its columns from the left)
    half(cF2, cF, (i, j) => (j === 0 ? eP : i === 0 ? upright(j) : null));   // (rows down from the top)
    half(cE2, cE, (i, j, w) => (j === 0 ? eP : i === w - 1 ? upright(j) : null));   // (columns back to front)
    for (const t of [tT, tF, tE]) t.needsUpdate = true; };
  img.src = I.src;
  const r = { top: tT, front: tF, end: tE }; crops.set(key, r);
  return r;
}
/** A card going into a slot -- the snack machine's, the lift's (the user's): `o` the slot's mouth's middle, `ea` along
 *  it, `ey` up, `ex` into it (unit vectors, `parent`'s frame), `CD` the card (SNACK_MACHINE's reader.slot.card): its
 *  mesh and the hand holding it added to `parent`; { mesh, handMesh, hand(s, lift, side, pitch, away), place(s, lift,
 *  side, pitch) } -- vr/main.js cardAt. */
export function makeCardInsert(parent, o, ea, ey, ex, CD) {
  const grp = parent;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 200; const g4 = cv.getContext('2d'), lg = g4.createLinearGradient(0, 0, 128, 0);
  for (const [f, c4] of CD.body) lg.addColorStop(f, c4);
  g4.fillStyle = lg; g4.fillRect(0, 0, 128, 200); g4.fillStyle = CD.stripe; g4.fillRect(18, 0, 10, 200); g4.fillStyle = CD.edge; g4.fillRect(0, 0, 128, 4);
  // (`bend`: it sags that much along its length -- held, slightly bent)
  const cg = new THREE.BoxGeometry(CD.w, CD.t, CD.l, 1, 1, 16), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const z = cp.getZ(i); cp.setY(i, cp.getY(i) + (CD.bend ?? 0) * (1 - ((2 * z) / CD.l) ** 2)); }
  cg.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ map: pixelTexture(cv) }), mesh = new THREE.Mesh(cg, mat);
  mesh.visible = false; grp.add(mesh);
  const flip = new THREE.Vector3().crossVectors(ex, ea).dot(ey) < 0 ? -1 : 1;
  // (`place(s, lift, side, pitch)`: its leading edge `s` m into the slot, `lift` over, `side` beside it, its nose
  // `pitch` radians up from the slot's way)
  const pose = (sIn, lift, side, pitch) => { const T3 = ex.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(ey, Math.sin(pitch)), N3 = new THREE.Vector3().crossVectors(T3, ea).multiplyScalar(flip);
    return { T3, N3, lead: o.clone().addScaledVector(ex, sIn).addScaledVector(ey, lift).addScaledVector(ea, side) }; };
  // (the hand: `hand(s, lift, side, pitch, away)` -- at the card's back edge as the card would be there, `away` m back
  // from it and a little down: letting go; null hides it)
  const MHK = CD.hand && HANDS?.key, hm = CD.hand ? (MHK ? mhHandMesh('key', CD.hand) : handMesh(CD.hand)) : null; if (hm) { hm.visible = false; hm.matrixAutoUpdate = false; grp.add(hm); }
  return { mesh, handMesh: hm, hand: (sIn, lift, side, pitch = 0, away = 0) => { if (!hm) return; if (sIn === null) { hm.visible = false; return; }
      // (at the card's back edge -- the grip -- but tilted only `tilt` of the card's tilt: the card turned in its fingers)
      const { T3, lead } = pose(sIn, lift, side, pitch), grip = lead.clone().addScaledVector(T3, -CD.l), H2 = pose(0, 0, 0, pitch * (CD.hand.tilt ?? 1));
      const back = grip.addScaledVector(H2.T3, -away).addScaledVector(H2.N3, -0.4 * away), N3 = H2.N3, T4 = H2.T3;
      // (a MakeHuman hand: its frame's 0 its thumb's tip, `mhGrip` [up, in] m from the card's back edge; its thumb up,
      // its back to the right, along the card)
      if (MHK) { const [gu, gi] = CD.hand.mhGrip ?? [0.008, 0.015]; back.addScaledVector(N3, gu).addScaledVector(T4, gi);
        hm.matrix.makeBasis(N3, ea, T4).setPosition(back); hm.visible = true; return; }
      hm.matrix.makeBasis(ea, N3, T4).setPosition(back).multiply(new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(CD.hand.yaw ?? 0))); hm.visible = true; },   // (yaw: its forearm turned to the right)
    place: (sIn, lift, side, pitch = 0) => { const { T3, N3, lead } = pose(sIn, lift, side, pitch);
    mesh.matrixAutoUpdate = false; mesh.matrix.makeBasis(ea, N3, T3).setPosition(lead.addScaledVector(T3, -CD.l / 2)); mesh.visible = true; } };
}
/** The snack machine's card, for others (the lift's). */
export const SNACK_CARD = () => SNACK_MACHINE.recess.reader.slot.card;
function snackMachine(at, opts, pal) {
  const side = facing(at), S = SNACK_MACHINE;
  let xf = Infinity; for (let y = S.front[0]; y <= S.front[1] + 1e-9; y += 0.005) xf = Math.min(xf, opts.surfaceAt(y));
  xf += S.back ?? 0;   // (`back`: that much further into the wall)
  // (`fit`: its back no deeper than the wall's surface needs -- its deepest point over its height, `fit` m on: it touches
  // the wall all the way up, not through its struts; the user's)
  // (the wall's gaps -- its surface there its back -- left out: the blocks' deepest point; `backCut` { angle }: from where
  // the cut, leaning in that many degrees as it goes up (the gap between blocks #3 and #4's), meets the wall at its top,
  // that -- so it never reaches into the gap, the user's)
  let xDeep = -Infinity; for (let y = S.y0; y <= S.y0 + S.h + 1e-9; y += 0.01) { const sx = opts.surfaceAt(y); if (sx < opts.wall - 1e-6) xDeep = Math.max(xDeep, sx); }
  // (`backCut.depth`: instead its vertical cut that far behind its front -- the machine that deep)
  const xb = S.backCut?.depth != null ? Math.min(opts.wall, xf + S.backCut.depth) : S.fit != null ? Math.min(opts.wall, xDeep + S.fit + (S.backCut?.deeper ?? 0)) : opts.wall, a0 = -S.w / 2, a1 = S.w / 2, y0 = S.y0, y1 = S.y0 + S.h;
  const tanB = S.backCut ? Math.tan((S.backCut.angle * Math.PI) / 180) : 0, xTop = S.backCut ? Math.min(xb, opts.surfaceAt(y1 - 0.005) + (S.fit ?? 0) - (S.backCut.out ?? 0)) : xb;   // (`out`: its top end that much nearer the corridor)   // (`deeper`: its vertical cut that much further in -- its top kept)
  // (`lower` { angle, out }: the same at its foot -- leaning in going down, its bottom end at the wall's surface there,
  // `out` m nearer the corridor)
  const LC = S.backCut?.lower, tanL = LC ? Math.tan((LC.angle * Math.PI) / 180) : 0, xBot = LC ? Math.min(xb, opts.surfaceAt(y0 + 0.005) + (S.fit ?? 0) - (LC.out ?? 0)) : xb;
  const yKneeL = LC ? y0 + (xb - xBot) / tanL : -Infinity;
  const yKnee = S.backCut ? y1 - (xb - xTop) / tanB : Infinity, backAt = (y) => Math.min(y > yKnee ? xb - (y - yKnee) * tanB : xb, y < yKneeL ? xb - (yKneeL - y) * tanL : xb);
  const P = (a, y, x) => at(side(a), y, x);
  const c = new THREE.Color(), L = new THREE.Vector3(...S.light).normalize();
  // (a colour: a palette entry (a number), or an exact one -- '#rrggbb', as the close-up has it (snack.pi has its own
  // palette, the corridor's lacks its colours): the machine takes its colours from the close-up -- the user's)
  const colour = (v) => (typeof v === 'string' ? new THREE.Color().setStyle(v, THREE.SRGBColorSpace)
    : c.setRGB(pal[v * 3] / 255, pal[v * 3 + 1] / 255, pal[v * 3 + 2] / 255, THREE.SRGBColorSpace).clone());
  const shade = (n) => colour(S.ramp[Math.max(0, Math.min(S.ramp.length - 1, Math.round(((n.dot(L) + 1) / 2) * (S.ramp.length - 1))))]);
  const pos = [], col = [], extras = [];   // (extras: meshes of their own -- a picture's piece)
  let slotRect = null;   // (the card slot's mouth [a0, y0, a1, y1, x], once built)
  let readerTex = [], screenParts = null, doorParts = null;   // (readerTex: the card reader's faces' textures, their meshes brightened while pointed at; screenParts: the screen's off and on planes, and its text's writer)
  // (a pocket's surfaces coloured by its picture, projected from the front -- `image` with `grooves`: its painting, its
  // grooves, their collars and its buttons each take the picture's pixel straight in front of them, the user's)
  const proj = new Map();   // (pocket -> { pos, uv })
  const texd = new Map();   // (a texture -> { pos, uv }: surfaces with a picture of their own, `uvf` their (a, y, x) -> uv)
  const putT = (tex, pts, uvf) => { const b = texd.get(tex) ?? (texd.set(tex, { pos: [], uv: [] }), texd.get(tex));
    for (const q of pts) { b.pos.push(...P(...q)); b.uv.push(...uvf(...q)); } };
  const projB = new Map();   // (row -> { Pk, pos, uv }: a grooved panel's buttons, a row a mesh)
  const putPB = (Pk, row, pts) => { const b = projB.get(row) ?? (projB.set(row, { Pk, pos: [], uv: [] }), projB.get(row));
    for (const [pa, py, px2] of pts) { b.pos.push(...P(pa, py, px2)); b.uv.push((pa - Pk.a) / Pk.w, (py - (y0 + Pk.y)) / Pk.h); } };
  const putP = (Pk, pts) => { const b = proj.get(Pk) ?? (proj.set(Pk, { pos: [], uv: [] }), proj.get(Pk));
    for (const [pa, py, px2] of pts) { b.pos.push(...P(pa, py, px2)); b.uv.push((pa - Pk.a) / Pk.w, (py - (y0 + Pk.y)) / Pk.h); } };
  // (a picture's piece on a flat rectangle facing the corridor -- along pa0..pa1, up y0..y1, at x: [src, [x0, y0, x1, y1]])
  const cropPlane = (pa0, pa1, ya, yb, x, [src, box, fill]) => {
    const ig = new THREE.BufferGeometry();
    ig.setAttribute('position', new THREE.Float32BufferAttribute([...P(pa0, ya, x), ...P(pa1, ya, x), ...P(pa1, yb, x), ...P(pa0, yb, x)], 3));
    ig.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); ig.setIndex([0, 1, 2, 0, 2, 3]);
    const im = new THREE.MeshBasicMaterial({ map: cropTexture(src, box, fill), side: THREE.DoubleSide });
    return new THREE.Mesh(ig, im);
  };
  const put = (pts, cc) => { for (const pt of pts) { pos.push(...P(...pt)); col.push(cc.r, cc.g, cc.b); } };
  // (`recess.leftWall`: its left wall's straight part (`wallTexture`) -- every face of it, at its side, behind the front
  // edge's rounding; its right wall the same, mirrored -- the texture by depth and height, so each from the back out)
  let lwTex = null, rwTex = null, ldTex = null;
  // (`recess.ledge`: the tops at `y` m left of the reader -- the left block's and the shelf's, one band in the close-up --
  // its gradient (`gradientTexture`) along `a` [from, to], from its back out `d` m)
  let lowTex = null;
  // (`frame`: its two pillars either side of the recess as the corridor's picture of it has them (SNACK.M) -- each front
  // facet, its roundings too, the picture's column at its place across, one colour; a facet of a seam facing down
  // `seam.dark`, facing up the light row's column; `left` / `right` the columns, `light.left` / `light.right` those)
  const frameCol = (q, n) => { const FR = S.frame, R2 = S.recess; if (!FR || !R2) return null;
    let ma = 0, mx = 0; for (const p3 of q) { ma += p3[0]; mx += p3[2]; } ma /= q.length; mx /= q.length;
    const r0 = -R2.w / 2, r1 = R2.w / 2;
    // (a split's groove outside the recess -- the middle one, the recess's top -- by its height, all round: its front and
    // sides alike, so no edge where its colours changed at the side, a wedge sticking out)
    { let my3 = 0; for (const p3 of q) my3 += p3[1]; my3 /= q.length; const gS3 = S.seam ?? 0.02;
      if (!(ma > r0 - 1e-6 && ma < r1 + 1e-6)) for (const ys of [S.y0 + R2.h / 2, S.y0 + R2.h]) if (Math.abs(my3 - ys) < gS3 - 1e-6 && Math.abs(n[1] / Math.hypot(...n)) <= 0.95) {
        const tp = ys > S.y0 + R2.h - 0.05; return colour(my3 > ys ? (tp ? FR.top.down : FR.seam.dark) : tp ? FR.top.up : FR.seam.light); } }
    if (mx - xf > FR.depth) return null;
    if (ma > r0 - 1e-6 && ma < r1 + 1e-6) {   // (`top`: its band over the recess, front-facing -- the pillars' flat front's colour)
      let my = 0; for (const p3 of q) my += p3[1]; my /= q.length; if (!FR.top || my < S.y0 + R2.h - 1e-6) return null;
      const ny2 = n[1] / Math.hypot(...n); return ny2 > 0.95 ? null : colour(ny2 < -0.3 ? FR.top.down : ny2 > 0.3 ? FR.top.up : FR.top.front); }
    const left = ma < 0, cols = left ? FR.left : FR.right, lt = left ? FR.light.left : FR.light.right, [e0, e1] = left ? [a0, r0] : [r1, a1];
    const k = Math.max(0, Math.min(cols.length - 1, Math.floor(((ma - e0) / (e1 - e0)) * cols.length))), nl = Math.hypot(...n);
    // (facing up from the recess's top split on -- its seam there, its top corners' roundings -- the top band's: the light
    // row is the middle seam's)
    let my2 = 0; for (const p3 of q) my2 += p3[1]; my2 /= q.length; const high = FR.top && my2 > S.y0 + R2.h - 0.05;
    // (a split's groove -- the middle one, the recess's top -- by its height, not its facets' facing: over the split line
    // `seam.dark`, under it `seam.light` (the top band's `up` at the top); even bands, its fading toward the recess too)
    const gS2 = S.seam ?? 0.02;
    for (const ys of [S.y0 + R2.h / 2, S.y0 + R2.h]) if (Math.abs(my2 - ys) < gS2 - 1e-6) { const tp = ys > S.y0 + R2.h - 0.05;   // (the top split's: the top band's `down`, `up`)
      return colour(my2 > ys ? (tp ? FR.top.down : FR.seam.dark) : tp ? FR.top.up : FR.seam.light); }
    const ny = n[1] / nl; return colour(ny < -0.3 ? FR.seam.dark : ny > 0.3 ? (high ? FR.top.up : lt[k]) : cols[k]); };
  const quad = (q, n) => { const fc = frameCol(q, n); if (fc) return put(q.length === 3 ? q : [q[0], q[1], q[2], q[0], q[2], q[3]], fc); const LD = S.recess?.ledge, LT = S.recess?.lowerTop;
    // (`recess.lowerTop`: the lower shelf's top -- lit as the left block's side (its `lit`, its `end`), facing up; `lit`
    // its own colours and so on over those)
    if (LT && n[1] > 0.99 && q.every((p3) => Math.abs(p3[1] - y0 - LT.y) < 1e-6 && p3[0] >= LT.a[0] - 1e-6 && p3[0] <= LT.a[1] + 1e-6)) {
      const R2 = S.recess, rxq = xf + R2.d, LB = (R2.blocks ?? []).find((b) => b.lit?.end);
      if (LB) { const L2 = LB.lit, [la0, la1] = LT.a;
        if (!lowTex) { const O = { ...L2, ...L2.end, ...LT.lit, lamp: { ...L2.end.lamp, ...(LT.lit.lamp ?? {}) }, p00: [la0, LT.y, LT.d], p10: [la1, LT.y, LT.d], p01: [la0, LT.y, 0], normal: [0, 1, 0],
          opening: [-R2.w / 2, R2.w / 2, 0, R2.h, R2.d] }; delete O.end; lowTex = openingTexture(O, Math.round((la1 - la0) / L2.px), Math.round(LT.d / L2.px)); }
        return putT(lowTex, [q[0], q[1], q[2], q[0], q[2], q[3]], (a, y, x) => [(a - la0) / (la1 - la0), 1 - (rxq - x) / LT.d]); } }
    if (LD && n[1] > 0.99 && q.every((p3) => Math.abs(p3[1] - y0 - LD.y) < 1e-6 && p3[0] >= LD.a[0] - 1e-6 && p3[0] <= LD.a[1] + 1e-6)) {
      const rxq = xf + S.recess.d; ldTex ??= gradientTexture(LD.gradient);
      return putT(ldTex, [q[0], q[1], q[2], q[0], q[2], q[3]], (a, y, x) => [(a - LD.a[0]) / (LD.a[1] - LD.a[0]), 1 - (rxq - x) / LD.d]); } const LW = S.recess?.leftWall, ra0q = -(S.recess?.w ?? 0) / 2;
    const onR = LW && q.every((p3) => Math.abs(p3[0] + ra0q) < 1e-6);
    if (LW && (onR || q.every((p3) => Math.abs(p3[0] - ra0q) < 1e-6))) { const R2 = S.recess, rxq = xf + R2.d, dw = R2.d - Math.min(R2.round ?? 0, R2.d / 2, R2.w / 4);
      if (q.every((p3) => rxq - p3[2] <= dw + 1e-6)) {
        const mk2 = (W2) => wallTexture(W2, dw, R2.h, Math.round(dw / LW.px), Math.round(R2.h / LW.px));
        if (LW.glow) { lwTex ??= sideGlowTexture(LW.glow, dw, R2.h); rwTex ??= lwTex; }   // (`glow`: the corridor's picture's instead, both alike)
        lwTex ??= mk2(LW); rwTex ??= mk2({ ...LW, line: { ...LW.line, y: LW.rightLineY ?? LW.line.y } });   // (rightLineY: its groove there)
        return putT(onR ? rwTex : lwTex, [q[0], q[1], q[2], q[0], q[2], q[3]], (a, y, x) => [(rxq - x) / dw, (y - y0) / R2.h]); } }
    put([q[0], q[1], q[2], q[0], q[2], q[3]], shade(new THREE.Vector3(...n))); };
  const K = S.arc ?? 8, r = Math.min(S.round ?? 0, S.w / 2, (xb - xf) / 2);
  const R = S.recess, ra0 = R ? -R.w / 2 : 0, ra1 = R ? R.w / 2 : 0, ry1 = R ? y0 + R.h : y0, rx = R ? xf + R.d : xf;
  const rr = R ? Math.min(R.round ?? 0, R.d / 2, R.w / 4) : 0;
  const arcPts = (cA, cX, rad, t0, t1, w) => Array.from({ length: K + 1 }, (_, k) => { const t = t0 + ((t1 - t0) * k) / K; return [cA + rad * Math.cos(t), cX + rad * Math.sin(t), w(t)]; });
  // (its outlines from above, [a, x, front share] -- along, out toward the wall: `full` round its outside, its two
  // front corners rounded `round` m; `cut`, below the recess's top, the same but in round the recess -- its two front
  // edges rounded `recess.round` m -- along its side walls and its back. Each runs from the wall's back on its left
  // round to the wall's back on its right: its outside to the right of the way along)
  const left = arcPts(a0 + r, xf + r, r, Math.PI, 1.5 * Math.PI, (t) => -Math.sin(t));
  const right = arcPts(a1 - r, xf + r, r, 1.5 * Math.PI, 2 * Math.PI, (t) => -Math.sin(t));
  // (`sideCut`: a cut along the corridor through its two side walls, `sideCut` m behind its front, its outside edges
  // rounded `seam` m: a vertical groove down each side -- two quarter circles in to the cut and out again; on the
  // left from the back to the front, on the right the other way)
  const gS = S.seam ?? 0, xs = S.sideCut != null ? xf + S.sideCut : null;
  const groove = (sg) => { if (xs === null || gS <= 0) return []; const pts = [];
    for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); pts.push([xs + gS - gS * Math.sin(f), gS - gS * Math.cos(f)]); }
    for (let k = 1; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); pts.push([xs - gS + gS * Math.cos(f), gS - gS * Math.sin(f)]); }
    const out = pts.map(([x, d]) => [sg < 0 ? a0 + d : a1 - d, x, 0]); return sg < 0 ? out : out.reverse(); };
  const inGroove = (p2) => xs !== null && Math.abs(p2[1] - xs) <= gS + 1e-9 && [a0, a1].some((ea) => Math.abs(p2[0] - ea) <= gS + 1e-9);   // (a side groove's point, its edges too)
  const full = [[a0, xb, 0], ...left, ...right, [a1, xb, 0]];   // (the top band's: no side groove -- only the blocks under it, the user's)
  // (`recess.pocket`: a shallow cut in its back wall -- `w` m wide from `a` m (along: 0 its middle), `h` m tall from `y`
  // m over its foot, `d` m deep: the back wall's line split at its sides, its faces there left out over its heights)
  // (`recess.pockets`: several, side by side; each its own heights)
  const PksAll = (R?.pockets ?? []).slice().sort((p2, q2) => p2.a - q2.a), Pks = PksAll.filter((q2) => q2.d > 0);   // (d 0: painted, flush -- not cut)
  // (`grooves` on a pocket: troughs cut into it -- `n` of them, each `w` x `h` pixels of the close-up (`px` m each: the
  // pocket's height over `rows`), `gap` apart, `top` from its top, `left` from its left; across, a cylinder of `r`
  // pixels lying along it (deepest in its middle); its two ends sloping in at 45 degrees -- the user's: the buttons')
  const grooves = PksAll.flatMap((Pk) => { const G = Pk.grooves; if (!G) return [];
    // (`cols`: its pixels along -- its width over them; `rows` its height's: taller than wide, the grooves stretched up
    // and down only, their depth as along -- `kz`)
    const gp = Pk.h / G.rows, gpA = Pk.w / (G.cols ?? G.rows), top = y0 + Pk.y + Pk.h;
    return Array.from({ length: G.n }, (_, i) => { const gy1 = top - (G.top + i * (G.h + G.gap)) * gp;
      return { a0: Pk.a + G.left * gpA, a1: Pk.a + (G.left + G.w) * gpA, y0: gy1 - G.h * gp, y1: gy1, r: G.r * gp, kz: gpA / gp, pk: Pk, row: i }; }); });
  const pocketPts = [...new Map([...Pks.flatMap((Pk) => [Pk.a, Pk.a + Pk.w]), ...grooves.flatMap((g3) => [g3.a0, g3.a1])]
    .map((pa) => [pa.toFixed(6), [pa, rx, 0]])).values()].sort((p2, q2) => p2[0] - q2[0])   // (not where one is the back wall's corner already: no point twice)
    .filter(([pa]) => Math.abs(pa - ra0) > 1e-9 && Math.abs(pa - ra1) > 1e-9);
  const cut = !R ? full : [[a0, xb, 0], ...groove(-1), ...left,
    ...arcPts(ra0 - rr, xf + rr, rr, 1.5 * Math.PI, 2 * Math.PI, () => 0), [ra0, rx, 0], ...pocketPts, [ra1, rx, 0],
    ...arcPts(ra1 + rr, xf + rr, rr, Math.PI, 1.5 * Math.PI, () => 0), ...right, ...groove(1), [a1, xb, 0]];   // (the right edge: from its side out to the front)
  // (each point's normal out of it, the mean of its two pieces')
  const normals = (ol) => ol.map((p2, k) => { let na = 0, nx = 0;
    for (const [i, j] of [[k - 1, k], [k, k + 1]]) { if (i < 0 || j >= ol.length) continue;
      const da = ol[j][0] - ol[i][0], dx = ol[j][1] - ol[i][1], l = Math.hypot(da, dx) || 1; na += dx / l; nx += -da / l; }
    const l = Math.hypot(na, nx) || 1; return [na / l, nx / l]; });
  // (a block: its outline extruded from `ya` to `yb`, its edges at a cut -- `cutBot`, `cutTop` -- rounded `seam` m
  // (the outline moved in along its normals on a quarter circle), its top front edge -- `top` -- rounded `topRound` m
  // (moved back by its front share); each quad's normal tilted as its rounding goes)
  const g2 = S.seam ?? 0, rt = Math.min(S.topRound ?? 0, S.h / 2);
  // (`botW` / `topW`: per outline point, how much of its bottom's / top's rounding it takes -- 1 all, 0 none: the
  // middle split's seam not inside the recess, the user's)
  const block = (ol, ya, yb, { cutBot = false, cutTop = false, top = false, botW = null, topW = null } = {}) => {
    // (in a side groove the roundings move its points straight in from the side, not along their own normals: so the
    // groove's profile only shifts in at a split -- along theirs the two roundings crossed and folded)
    const nm = normals(ol).map((v, k) => (ol === cut && inGroove(ol[k]) ? [ol[k][0] < 0 ? -1 : 1, 0] : v)), lv = [];   // ([y, in along the normal, back by the front share, tilt, which rounding: 'b' / 't' / ''])
    if (cutBot) for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([ya + g2 * (1 - Math.cos(f)), g2 * (1 - Math.sin(f)), 0, 0, 'b']); }
    else lv.push([ya, 0, 0, 0]);
    const yTopStraight = top && rt > 0 ? yb - rt : cutTop ? yb - g2 : yb;
    lv.push([yTopStraight, 0, 0, 0]);
    if (top && rt > 0) for (let k = 1; k <= K; k++) { const f = (k / K) * (Math.PI / 2); lv.push([yb - rt + rt * Math.sin(f), 0, rt * (1 - Math.cos(f)), 0]); }
    else if (cutTop) for (let k = 1; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([yb - g2 + g2 * Math.sin(f), g2 * (1 - Math.cos(f)), 0, 0, 't']); }
    // (the top's rounding along the normals too -- its front edge and its two side edges alike, the user's; `w` was its
    // front share when only the front was rounded)
    const [lvLo, lvHi] = [lv[0][0], lv[lv.length - 1][0]];   // (the block's own foot and top: taken before any height is added)
    const cutsHere = [...Pks.map((Pk) => ({ a0: Pk.a, a1: Pk.a + Pk.w, y0: y0 + Pk.y, y1: y0 + Pk.y + Pk.h })), ...grooves];   // (holes: pockets and grooves)
    // (an added height inside a rounding: on it, its offset between its two neighbours' -- at none it stuck out of the
    // rounding all round, a ring at the full outline: the middle split's, where a groove's edge fell 0.2 mm into it)
    const lv0 = lv.slice();
    if (ol === cut) for (const h3 of cutsHere) for (const yy of [h3.y0, h3.y1])
      if (yy > lvLo + 1e-9 && yy < lvHi - 1e-9 && !lv.some((l2) => Math.abs(l2[0] - yy) < 1e-9)) {
        const i = lv0.findIndex((l2, k) => k + 1 < lv0.length && l2[0] <= yy && lv0[k + 1][0] >= yy);
        if (i < 0) { lv.push([yy, 0, 0, 0, '']); continue; }
        const [la, lb] = [lv0[i], lv0[i + 1]], f = (yy - la[0]) / Math.max(1e-12, lb[0] - la[0]), mix = (j) => la[j] + (lb[j] - la[j]) * f;
        lv.push([yy, mix(1), mix(2), mix(3), la[4] || lb[4] || '']); }
    lv.sort((p2, q2) => p2[0] - q2[0]);
    // (each hole: the back wall's pieces from its left side to its right, over its heights)
    const holes = ol === cut ? cutsHere.map((h3) => { const k0 = ol.findIndex((p2) => Math.abs(p2[0] - h3.a0) < 1e-9 && Math.abs(p2[1] - rx) < 1e-9),
      k1 = ol.findIndex((p2) => Math.abs(p2[0] - h3.a1) < 1e-9 && Math.abs(p2[1] - rx) < 1e-9); return [k0, k1, h3.y0, h3.y1]; }) : [];
    const ring = ([y, dn, dt, , which]) => ol.map(([pa, px2], k) => { const d = dn * (which === 'b' && botW ? botW[k] : which === 't' && topW ? topW[k] : 1) + dt;
      return [pa - nm[k][0] * d, y, (px2 >= xb - 1e-6 ? backAt(y) : px2) - nm[k][1] * d]; });   // (its back at the cut)
    // (the cut's knee: a height there, so its bend is an edge)
    for (const yK of [yKnee, yKneeL]) if (yK > lv[0][0] + 1e-6 && yK < lv[lv.length - 1][0] - 1e-6 && !lv.some((l2) => Math.abs(l2[0] - yK) < 1e-6)) {
      const i2 = lv.findIndex((l2) => l2[0] > yK); const [la, lb] = [lv[i2 - 1], lv[i2]], f = (yK - la[0]) / (lb[0] - la[0]);
      lv.splice(i2, 0, [yK, la[1] + (lb[1] - la[1]) * f, la[2] + (lb[2] - la[2]) * f, la[3] + (lb[3] - la[3]) * f, la[4] || lb[4] || '']); }
    const rings = lv.map(ring);
    // (its back closed: across from its first point to its last, up every level -- seen through the wall's gaps)
    if (S.backCut) for (let l = 0; l < rings.length - 1; l++) { const n2 = ol.length - 1, bq = [rings[l][n2], rings[l][0], rings[l + 1][0], rings[l + 1][n2]];
      put([bq[0], bq[1], bq[2], bq[0], bq[2], bq[3]], shade(new THREE.Vector3(0, 0, 1))); }
    for (let l = 0; l < rings.length - 1; l++) for (let k = 0; k < ol.length - 1; k++) {
      if (holes.some(([k0, k1, h0, h1]) => k >= k0 && k < k1 && lv[l][0] >= h0 - 1e-9 && lv[l + 1][0] <= h1 + 1e-9)) continue;   // (a pocket's or groove's opening)
      const q = [rings[l][k], rings[l][k + 1], rings[l + 1][k + 1], rings[l + 1][k]];
      const v = q.map((p3) => new THREE.Vector3(...p3)), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[3].clone().sub(v[0])).normalize();
      const out = new THREE.Vector3((nm[k][0] + nm[k + 1][0]) / 2, 0, (nm[k][1] + nm[k + 1][1]) / 2);   // (its side of the outline: out)
      if (n.dot(out) < 0) n.negate();
      quad(q, n.toArray());
    }
    return rings;
  };
  const s1 = R ? y0 + R.h / 2 : null;   // (the splits: the recess's middle and its top)
  let topRings;
  let botRing = null, midTop = null;   // (its bottom edges rounded `seam` m too -- the user's: its underside the outline moved in that much)
  if (R) {
    // (the middle split's seam outside only: none along the recess's walls and back, fading out round its front edges)
    const iL0 = cut.findIndex((p2) => Math.abs(p2[0] - (ra0 - rr)) < 1e-9 && Math.abs(p2[1] - xf) < 1e-9);
    const iR0 = cut.findIndex((p2) => Math.abs(p2[0] - (ra1 + rr)) < 1e-9 && Math.abs(p2[1] - xf) < 1e-9);
    const outW = cut.map((p2, k) => (k < iL0 || k > iR0 ? 1 : k <= iL0 + K ? 1 - (k - iL0) / K : k >= iR0 - K ? 1 - (iR0 - k) / K : 0));
    botRing = block(cut, y0, s1, { cutBot: true, cutTop: true, topW: outW })[0];
    midTop = block(cut, s1, ry1, { cutBot: true, cutTop: true, botW: outW }).at(-1);
    topRings = block(full, ry1, y1, { cutBot: true, top: true });
  } else { topRings = block(full, y0, y1, { cutBot: true, top: true }); botRing = topRings[0]; }
  const cT = shade(new THREE.Vector3(0, 1, 0)), cB = shade(new THREE.Vector3(0, -1, 0));
  // (a flat lid: the polygon (a, x) of a ring's points, closed straight, at y -- triangulated, so a U round the recess
  // fills as well as the outline; facing up or down)
  const lid = (ring, y, up) => {
    const c2 = ring.map(([pa, , px2]) => new THREE.Vector2(pa, px2)), tris = THREE.ShapeUtils.triangulateShape(c2, []);
    const cc = up ? cT : cB;
    for (const [i, j, k] of tris) put([[c2[i].x, y, c2[i].y], [c2[j].x, y, c2[j].y], [c2[k].x, y, c2[k].y]], cc);
  };
  const topR = topRings[topRings.length - 1];
  lid(topR, topR[0][1], true);   // (its top)
  if (R) {
    // (inside the recess: its ceiling -- the top band's underside over the opening: from the middle block's top round the
    // recess (its walls curved in under the band), closed straight across the opening, where the band's front edge is)
    const iL = cut.findIndex((p2) => Math.abs(p2[0] - (ra0 - rr)) < 1e-9 && Math.abs(p2[1] - xf) < 1e-9);
    const iR = cut.findIndex((p2) => Math.abs(p2[0] - (ra1 + rr)) < 1e-9 && Math.abs(p2[1] - xf) < 1e-9);
    lid(midTop.slice(iL, iR + 1), ry1, false);
    // (the side grooves' upper ends, under the top band (which has none): each notch closed by a lid)
    if (xs !== null && gS > 0) for (const sg of [-1, 1]) {
      const ids = cut.map((p2, k) => k).filter((k) => Math.abs(cut[k][0] - (sg < 0 ? a0 : a1)) <= gS + 1e-9 && Math.abs(cut[k][1] - xs) <= gS + 1e-9);
      if (ids.length > 2) lid(ids.map((k) => midTop[k]), ry1, false);
    }
    // (`recess.box`: a block in its top, as wide as it, `h` m tall under its ceiling, `d` m deep against its back --
    // its front and its underside: its top, sides and back against the recess's)
    // (`cut`: it split `cut` m up from its foot, the cut's front edges rounded `seam` m: a groove across its front)
    let boxTex = null;
    const Bx = R.box; if (Bx) { const by0 = ry1 - Bx.h, bxf = rx - Bx.d, cy = Bx.cut ? by0 + Bx.cut : null;
      const lv = [];   // ([y, back by, tilt: -1 down .. 1 up] up its front; its lower front edge rounded `seam` m too -- the user's)
      for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([by0 + g2 * (1 - Math.cos(f)), g2 * (1 - Math.sin(f)), -Math.cos(f)]); }
      if (cy !== null && g2 > 0) {
        for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([cy - g2 + g2 * Math.sin(f), g2 * (1 - Math.cos(f)), Math.sin(f)]); }
        for (let k = 1; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([cy + g2 * (1 - Math.cos(f)), g2 * (1 - Math.sin(f)), -Math.cos(f)]); }
      }
      lv.push([ry1, 0, 0]);
      for (let k = 0; k < lv.length - 1; k++) { const [ya, da, ta] = lv[k], [yb, db, tb] = lv[k + 1], t = (ta + tb) / 2;
        const bqP = [[ra0, ya, bxf + da], [ra1, ya, bxf + da], [ra1, yb, bxf + db], [ra0, yb, bxf + db]];
        if (Bx.image && cy !== null) {   // (`image`: its front the corridor's picture's box -- its rows `rows` [top, groove, bottom], the groove at the cut)
          const [ri0, rig, ri1] = Bx.image.rows, nr = ri1 - ri0 + 1, rowOf = (y) => (y <= cy ? rig + ((cy - y) / (cy - by0)) * (ri1 + 1 - rig) : rig - ((y - cy) / (ry1 - cy)) * (rig - ri0));
          putT(boxTex ??= cropTexture(Bx.image.src, Bx.image.box), [bqP[0], bqP[1], bqP[2], bqP[0], bqP[2], bqP[3]], (a, y) => [(a - ra0) / (ra1 - ra0), 1 - (rowOf(y) - ri0) / nr]);
        } else quad(bqP, [0, t, -Math.sqrt(Math.max(0, 1 - t * t))]); }
      const unP = [[ra0, by0, bxf + g2], [ra0, by0, rx], [ra1, by0, rx], [ra1, by0, bxf + g2]];
      if (Bx.light) {   // (`light`: its underside lit by it, as `lightTexture` -- u along from the recess's left, v out from its back)
        // (`glow`: instead the back wall's glow on round the corner -- from the middle of their edge, as it falls there:
        // the two alike along it)
        const BL = Bx.light, uw = ra1 - ra0, vh = Bx.d - g2, GW = R.pocketsBack?.wall?.glow;
        const tex = BL.glow && GW ? glowTexture({ ...GW, at: [0.5, 1] }, uw, vh) : lightTexture(BL, uw, vh, Math.round(uw / BL.px), Math.round(vh / BL.px));
        putT(tex, [unP[0], unP[1], unP[2], unP[0], unP[2], unP[3]], (a, y, x) => [(a - ra0) / uw, 1 - (rx - x) / vh]);
      } else quad(unP, [0, -1, 0]);
      // (its sides: against the recess's walls, so hidden -- but where those curve away under the top band, its top
      // `seam` m: there drawn)
      const sy0 = ry1 - g2;
      quad([[ra0, sy0, bxf], [ra0, sy0, rx], [ra0, ry1, rx], [ra0, ry1, bxf]], [1, 0, 0]);
      quad([[ra1, sy0, rx], [ra1, sy0, bxf], [ra1, ry1, bxf], [ra1, ry1, rx]], [-1, 0, 0]); }
    // (its underside but the recess: behind it all across, and either side of it out to the front)
    // (`recess.foot`: a block on its floor -- as wide as it, `h` m tall, `d` m deep against its back -- its two front
    // edges rounded `seam` m; its front, its top, its underside (on to where the machine's own begins))
    const Ft = R.foot; if (Ft) { const fy1 = y0 + Ft.h, fxf = rx - Ft.d, lv = [];
      // (`wood`: its front's roundings, its corners and its underside dark wood, the middle board's -- each facet one
      // colour by the light at its front's middle facing so (`litAt`), its most lit facet the board's `hi`)
      const WD = Ft.wood ? (R.shelves ?? []).find((s3) => s3.lit && s3.lit !== 'wood')?.lit : null, LBw = (R.blocks ?? []).find((b) => b.lit?.end);
      const WO = WD && LBw ? { ...LBw.lit, ...LBw.lit.end, opening: [ra0, ra1, 0, R.h, R.d] } : null, wP = [0, Ft.h / 2, Ft.d];
      const wTop = WO ? Math.max(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => { const t = Math.cos((k / 8) * Math.PI); return litAt(WO, wP, [0, t, Math.sqrt(Math.max(0, 1 - t * t))]); })) : 0;
      const FT = Ft.frameShades && S.frame?.top;   // (`frameShades`: the frame's band's instead -- by its facing, up, front, down)
      const ws = (n3) => FT ? colour(n3.y > 0.3 ? FT.up : n3.y < -0.3 ? FT.down : FT.front) : (WO ? colour(WD.steps[Math.max(0, Math.min(WD.steps.length - 1, Math.round(WD.hi + WD.perHalving * (litAt(WO, wP, [n3.x, n3.y, -n3.z]) - wTop))))]) : shade(n3));
      const wq = (q4, n) => (WO ? put([q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]], ws(new THREE.Vector3(...n).normalize())) : quad(q4, n));
      for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([y0 + g2 * (1 - Math.cos(f)), g2 * (1 - Math.sin(f)), -Math.cos(f)]); }
      for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([fy1 - g2 + g2 * Math.sin(f), g2 * (1 - Math.cos(f)), Math.sin(f)]); }
      for (let k = 0; k < lv.length - 1; k++) { const [ya, da, ta] = lv[k], [yb, db, tb] = lv[k + 1], t = (ta + tb) / 2;
        if (yb - ya < 1e-9) continue;
        const low = yb <= y0 + g2 + 1e-9, fa0 = low ? ra0 + g2 : ra0, fa1 = low ? ra1 - g2 : ra1;   // (its lower rounding up to the corners' pieces)
        const nF = [0, t, -Math.sqrt(Math.max(0, 1 - t * t))];
        if (!low && Math.abs(ya - (y0 + g2)) < 1e-9) {   // (the first upright piece: its foot split where the corner pieces' edges end)
          const cols = Array.from({ length: 5 }, (_, i) => g2 * Math.cos((i / 4) * (Math.PI / 2)));   // (in from the side)
          const xs2 = [...cols.map((d) => ra0 + g2 - d), ...cols.slice().reverse().map((d) => ra1 - g2 + d)];
          for (let q = 0; q < xs2.length - 1; q++) if (xs2[q + 1] - xs2[q] > 1e-9)
            wq([[xs2[q], ya, fxf + da], [xs2[q + 1], ya, fxf + da], [xs2[q + 1], yb, fxf + db], [xs2[q], yb, fxf + db]], nF);
          continue;
        }
        wq([[fa0, ya, fxf + da], [fa1, ya, fxf + da], [fa1, yb, fxf + db], [fa0, yb, fxf + db]], nF); }
      // (its two front corners below: where its front's and its sides' bottom roundings meet, mitred -- the surface the
      // higher of the two quarter circles over the corner's square, as two rounded mouldings meet)
      const M = 4, yAt = (dA, dX) => { const d = Math.min(g2, Math.max(dA, dX)); return y0 + g2 - Math.sqrt(Math.max(0, g2 * g2 - d * d)); };
      if (g2 > 0) for (const sg of [-1, 1]) for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
        const cp = (ii, jj) => { const dA = g2 * Math.cos((ii / M) * (Math.PI / 2)), dX = g2 * Math.cos((jj / M) * (Math.PI / 2));   // (ii, jj: 0 at the side / the front, M inside -- sampled as the roundings beside it are)
          return [sg < 0 ? ra0 + g2 - dA : ra1 - g2 + dA, yAt(dA, dX), fxf + g2 - dX]; };
        // (two triangles split along the mitre where it runs through -- (i, i) to (i + 1, i + 1) -- each coloured as the
        // front's rounding at its turn: its two heights' middle, as the front's facets are; never by its own slant)
        const q = [cp(i, j), cp(i + 1, j), cp(i + 1, j + 1), cp(i, j + 1)];
        for (const tri3 of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
          const ys = tri3.map((p3) => p3[1]), t = ((Math.min(...ys) + Math.max(...ys)) / 2 - y0) / g2 - 1;
          put(tri3, ws(new THREE.Vector3(0, t, -Math.sqrt(Math.max(0, 1 - t * t)))));
        }
      }
      const ftP = [[ra0, fy1, fxf + g2], [ra0, fy1, rx], [ra1, fy1, rx], [ra1, fy1, fxf + g2]];
      if (Ft.readerTop && R.reader?.image) {   // (`readerTop`: its top drawn as the reader's, at the reader's pixel size)
        const RI2 = R.reader.image, rp = R.reader.slot?.px ?? R.reader.w / 92, fd = Ft.d - g2, tex = readerTopTexture(RI2, Math.round((ra1 - ra0) / rp), Math.round(fd / rp), Ft.readerTop === true ? {} : Ft.readerTop);
        putT(tex, [ftP[0], ftP[1], ftP[2], ftP[0], ftP[2], ftP[3]], (a, y, x) => [(a - ra0) / (ra1 - ra0), (x - (fxf + g2)) / fd]);
      } else quad(ftP, [0, 1, 0]);
      // (its underside -- its bottom edges toward the wall rounded `seam` m too, the user's: quarter circles along it either side)
      wq([[ra0 + g2, y0, fxf + g2], [ra1 - g2, y0, fxf + g2], [ra1 - g2, y0, rx + g2], [ra0 + g2, y0, rx + g2]], [0, -1, 0]);
      for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) {
        const f0 = (k / 4) * (Math.PI / 2), f1 = ((k + 1) / 4) * (Math.PI / 2), fm = (f0 + f1) / 2;
        const pt = (f, x) => [sg < 0 ? ra0 + g2 * (1 - Math.cos(f)) : ra1 - g2 * (1 - Math.cos(f)), y0 + g2 * (1 - Math.sin(f)), x];
        // (coloured as the front's rounding at the same turn -- its bands on round the bend into the wall, the user's)
        const tS = (-Math.sin(f0) - Math.sin(f1)) / 2;   // (its f: 0 at its top, on the side; pi/2 at its foot, facing down)
        wq([pt(f0, fxf + g2), pt(f0, rx + g2), pt(f1, rx + g2), pt(f1, fxf + g2)], [0, tS, -Math.sqrt(Math.max(0, 1 - tS * tS))]);
      } }
    // (`recess.shelves`: blocks in it, each `y` m over its foot, `h` m tall, `d` m deep against its back, as wide as it --
    // only its two front edges rounded `seam` m; its front, its top and its underside; its sides against the recess's walls)
    // (`fromWalls`: its front lit through the opening, its two ends matched to the inner walls meeting it (their
    // `valueAt`), in their colours -- drawn once they are; under the shelf over it, so not by the top light)
    const fwQ = (Sh, q4, fa0, fa1, fy0, fy1) => {
      const LB = (R.blocks ?? []).find((b) => b.lit?.end), WL = R.leftWall; if (!LB || !WL || !lwTex || !rwTex) return quad(q4, [0, 0, -1]);
      // (`slant`: its front leaning back that much toward its top -- its depth at each height, its normal tilted up)
      if (Sh.fromWalls.spots) { const SP = Sh.fromWalls.spots, hS = Math.hypot(Sh.slant ?? 0, fy1 - fy0), tex = spotsTexture(SP, fa1 - fa0, hS);   // (`spots`: its lights instead)
        return putT(tex, [q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]], (a, y) => [(a - fa0) / (fa1 - fa0), (y - fy0) / (fy1 - fy0)]); }
      const L2 = LB.lit, nu = Math.round((fa1 - fa0) / L2.px), nv = Math.round((fy1 - fy0) / L2.px), dmAt = (y) => Sh.d - (Sh.slant ?? 0) * ((y - (fy0 - y0)) / (fy1 - fy0)), dm = Sh.d;
      const sl3 = Math.hypot(Sh.slant ?? 0, fy1 - fy0), nrm3 = [0, (Sh.slant ?? 0) / sl3, (fy1 - fy0) / sl3];
      const cv = document.createElement('canvas'); cv.width = nu; cv.height = nv; const tex = pixelTexture(cv);
      Promise.all([lwTex.ready, rwTex.ready]).then(() => { const yAt = (j) => fy1 - y0 - ((j + 0.5) * (fy1 - fy0)) / nv;
        const WSt = lwTex.steps ?? WL.steps, O = { px: L2.px, n: L2.n, lo: 0, hi: WSt.length - 1, perHalving: 4, steps: WSt, darken: Sh.fromWalls.darken ?? 0, p00: [fa0, fy0 - y0, dm], p10: [fa1, fy0 - y0, dm], p01: [fa0, fy1 - y0, dmAt(fy1 - y0)],
          normal: nrm3, opening: [ra0, ra1, 0, R.h, R.d],
          edgeMatch: { left: Array.from({ length: nv }, (_, j) => lwTex.valueAt(dmAt(yAt(j)), yAt(j))), right: Array.from({ length: nv }, (_, j) => rwTex.valueAt(dmAt(yAt(j)), yAt(j))) } };
        cv.getContext('2d').drawImage(openingTexture(O, nu, nv).image, 0, 0); tex.needsUpdate = true; });
      putT(tex, [q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]], (a, y) => [(a - fa0) / (fa1 - fa0), (y - fy0) / (fy1 - fy0)]); };
    // (a face between the two inner walls coloured from them: at each texel the two walls' steps at its depth and height
    // (`valueAt`), blended from left to right, in their colours -- `at(u, v)` -> [a, y over the foot, d]; drawn once they are)
    const wallBlend = (q4, nu, nv, at3, uvf) => { const WL = R.leftWall; if (!WL || !lwTex || !rwTex) return quad(q4, [0, 1, 0]);
      const cv = document.createElement('canvas'); cv.width = nu; cv.height = nv; const tex = pixelTexture(cv);
      Promise.all([lwTex.ready, rwTex.ready]).then(() => { const S2 = (lwTex.steps ?? WL.steps).map(hexRgb);
        const bayer = [[0.125, 0.625], [0.875, 0.375]], g = cv.getContext('2d'), d = g.createImageData(nu, nv);
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const [a, y, dd] = at3((i + 0.5) / nu, 1 - (j + 0.5) / nv), f = (a - ra0) / (ra1 - ra0);
          const v = (1 - f) * lwTex.valueAt(dd, y) + f * rwTex.valueAt(dd, y);
          d.data.set([...S2[Math.max(0, Math.min(S2.length - 1, Math.round(v + bayer[j & 1][i & 1] - 0.5)))], 255], (j * nu + i) * 4); }
        g.putImageData(d, 0, 0); tex.needsUpdate = true; });
      putT(tex, [q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]], uvf); };
    for (let Sh of R.shelves ?? []) { const sy0 = y0 + Sh.y, sy1 = sy0 + Sh.h, sxf = rx - Sh.d, lv = [], sa0 = ra0 + (Sh.cutLeft ?? 0), sa1 = ra1 - (Sh.cutRight ?? 0), g2 = Sh.round ?? SNACK_MACHINE.seam ?? 0;   // (round: its own -- 0, none)
      for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([sy0 + g2 * (1 - Math.cos(f)), g2 * (1 - Math.sin(f)), -Math.cos(f)]); }
      for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([sy1 - g2 + g2 * Math.sin(f), g2 * (1 - Math.cos(f)), Math.sin(f)]); }
      // (`lit`: its front's facets each one colour, by the light at its middle (`litAt`, the left block's `lit` and its
      // lamp) -- the most lit `hi` of `steps`, `perHalving` steps darker each halving; solid, no gradient: the user's)
      if (Sh.lit === 'wood') Sh = { ...Sh, lit: R.shelves.find((s3) => s3.lit && s3.lit !== 'wood').lit };   // ('wood': the dark wood's, the middle board's)
      const LBs = (R.blocks ?? []).find((b) => b.lit?.end), SL2 = Sh.lit && LBs ? { ...LBs.lit, ...LBs.lit.end, opening: [ra0, ra1, 0, R.h, R.d] } : null;
      const facetF = SL2 ? lv.slice(0, -1).map(([ya, da, ta], k) => { const [yb, db, tb] = lv[k + 1], t = (ta + tb) / 2, st = Math.sqrt(Math.max(0, 1 - t * t));
        return yb - ya < 1e-9 ? null : litAt(SL2, [(sa0 + sa1) / 2, (ya + yb) / 2 - y0, rx - (sxf + (da + db) / 2)], [0, t, st]); }) : null;
      const fTop = facetF ? Math.max(...facetF.filter((v) => v !== null)) : 0;
      for (let k = 0; k < lv.length - 1; k++) { const [ya, da, ta] = lv[k], [yb, db, tb] = lv[k + 1], t = (ta + tb) / 2;
        if (yb - ya < 1e-9) continue;
        const tq = (yy) => (Sh.slant ? (Sh.slant * (yy - sy0)) / (sy1 - sy0) : 0);   // (`slant`: its front back that much at its top)
        const shQ = [[sa0, ya, sxf + da + tq(ya)], [sa1, ya, sxf + da + tq(ya)], [sa1, yb, sxf + db + tq(yb)], [sa0, yb, sxf + db + tq(yb)]];
        if (Sh.solid) { put([shQ[0], shQ[1], shQ[2], shQ[0], shQ[2], shQ[3]], colour(Sh.solid)); continue; }   // (`solid`: one colour, every face)
        if (Sh.fromWalls) { fwQ(Sh, shQ, sa0, sa1, sy0, sy1); continue; }
        const FTs = Sh.frameShades && S.frame?.top;   // (`frameShades`: the frame's band's -- by its facing)
        // (`line` [colour, m tall]: a line along its front, centred on its height's middle -- its facets split at its
        // edges, the line's part that colour)
        const baseC = () => (FTs ? colour(t > 0.3 ? FTs.up : t < -0.3 ? FTs.down : FTs.front) : facetF ? colour(Sh.lit.steps[Math.max(0, Math.min(Sh.lit.steps.length - 1, Math.round(Sh.lit.hi + Sh.lit.perHalving * (facetF[k] - fTop))))]) : shade(new THREE.Vector3(0, t, -Math.sqrt(Math.max(0, 1 - t * t)))));
        const [lc, lh] = Array.isArray(Sh.line) ? Sh.line : [Sh.line, 0.02], lb0 = (sy0 + sy1) / 2 - lh / 2, lb1 = lb0 + lh;
        if (Sh.line && yb > lb0 && ya < lb1) {
          const at3 = (yy) => { const f = (yy - ya) / (yb - ya); return [shQ[0].map((v, i) => v + (shQ[3][i] - v) * f), shQ[1].map((v, i) => v + (shQ[2][i] - v) * f)]; };
          const cuts = [ya, Math.max(ya, lb0), Math.min(yb, lb1), yb];
          for (let c3 = 0; c3 < 3; c3++) { if (cuts[c3 + 1] - cuts[c3] < 1e-9) continue; const [p0, p1] = at3(cuts[c3]), [p3, p2] = at3(cuts[c3 + 1]);
            put([p0, p1, p2, p0, p2, p3], c3 === 1 ? colour(lc) : baseC()); }
        } else if (FTs) put([shQ[0], shQ[1], shQ[2], shQ[0], shQ[2], shQ[3]], colour(t > 0.3 ? FTs.up : t < -0.3 ? FTs.down : FTs.front));
        else if (facetF) put([shQ[0], shQ[1], shQ[2], shQ[0], shQ[2], shQ[3]], colour(Sh.lit.steps[Math.max(0, Math.min(Sh.lit.steps.length - 1, Math.round(Sh.lit.hi + Sh.lit.perHalving * (facetF[k] - fTop))))]));
        else quad(shQ, [0, t, -Math.sqrt(Math.max(0, 1 - t * t))]);
        // (`cutLeft` / `cutRight`: that much off its end -- the end there a face, its front edge as its front's)
        if (Sh.cutRight && Sh.endRight !== false) quad([[sa1, ya, sxf + da], [sa1, ya, rx], [sa1, yb, rx], [sa1, yb, sxf + db]], [1, 0, 0]);   // (endRight false: against something there)
        if (Sh.cutLeft) quad([[sa0, ya, rx], [sa0, ya, sxf + da], [sa0, yb, sxf + db], [sa0, yb, rx]], [-1, 0, 0]); }
      const stP = [[sa0, sy1, sxf + g2 + (Sh.slant ?? 0)], [sa0, sy1, rx], [sa1, sy1, rx], [sa1, sy1, sxf + g2 + (Sh.slant ?? 0)]];
      if (Sh.fromWalls) {   // (its top too from the walls; and the back wall's strip over it, up to the shelf above (`gapTo`))
        const L2p = 1.1 / 230, dT = Sh.d - g2 - (Sh.slant ?? 0);
        wallBlend(stP, Math.round((sa1 - sa0) / L2p), Math.round(dT / L2p), (u, v) => [sa0 + u * (sa1 - sa0), sy1 - y0, v * dT],
          (a, y, x) => [(a - sa0) / (sa1 - sa0), (rx - x) / dT]);
        if (Sh.fromWalls.gapTo) { const gy0 = sy1, gy1 = y0 + Sh.fromWalls.gapTo, xr = rx - 0.001, e2 = 0.002;
          const gq = [[sa0 - e2, gy0 - e2, xr], [sa1 + e2, gy0 - e2, xr], [sa1 + e2, gy1 + e2, xr], [sa0 - e2, gy1 + e2, xr]];
          wallBlend(gq, Math.round((sa1 - sa0) / L2p), Math.max(1, Math.round((gy1 - gy0) / L2p)), (u, v) => [sa0 + u * (sa1 - sa0), gy0 - y0 + v * (gy1 - gy0), 0],
            (a, y) => [(a - sa0) / (sa1 - sa0), (y - gy0) / (gy1 - gy0)]); }
      } else if (Sh.solid) put([stP[0], stP[1], stP[2], stP[0], stP[2], stP[3]], colour(Sh.solid));
      else quad(stP, [0, 1, 0]);
      const unQ = [[sa0, sy0, sxf + g2], [sa1, sy0, sxf + g2], [sa1, sy0, rx], [sa0, sy0, rx]];
      if (Sh.solid) put([unQ[0], unQ[1], unQ[2], unQ[0], unQ[2], unQ[3]], colour(Sh.solid));
      else if (Sh.frameShades && S.frame?.top) put([unQ[0], unQ[1], unQ[2], unQ[0], unQ[2], unQ[3]], colour(S.frame.top.down));
      else if (facetF) put([unQ[0], unQ[1], unQ[2], unQ[0], unQ[2], unQ[3]], colour(Sh.lit.steps[Math.max(0, Math.min(Sh.lit.steps.length - 1,   // (its underside too: one colour, by its light)
        Math.round(Sh.lit.hi + Sh.lit.perHalving * (litAt(SL2, [(sa0 + sa1) / 2, sy0 - y0, (Sh.d - g2) / 2], [0, -1, 0]) - fTop))))]));
      else quad(unQ, [0, -1, 0]); }
    // (`recess.reader`: the card reader's block -- `w` m wide against the recess's right wall, `d` m deep against its back,
    // `h` m tall from `y` m over its foot; its bottom front edge rounded `seam` m, every other edge sharp: its front, its
    // top, its underside, its left end -- its right end against the wall)
    // (the reader's side lit as the left block's side across the shelf from it: that block's `lit`, its `end`, mirrored
    // -- facing left, from the back out, its whole texture's height down from its top; `image.sideLit`)
    const sideVals = {};   // (the two sides' steps by the back wall: `backLit` matched to them)
    const readerSide = (ka0, Rd2, hT) => { const LB = (R.blocks ?? []).find((b) => b.lit?.end); if (!Rd2.image?.sideLit || !LB) return null;
      const L2 = LB.lit, top = Rd2.y + Rd2.h, O = { ...L2, ...L2.end, p00: [ka0, top - hT, 0], p10: [ka0, top - hT, Rd2.d], p01: [ka0, top, 0], normal: [-1, 0, 0], opening: [ra0, ra1, 0, R.h, R.d] };
      delete O.end; return O; };
    const Rd = R.reader; if (Rd) { const ry0 = y0 + Rd.y, ryt = ry0 + Rd.h, rxf = rx - Rd.d, ka0 = ra1 - Rd.w, lv = [];
      // (`image`: its top, front and left end the close-up's pixels (`readerTextures`), `px` m each -- the slot's)
      const RI = Rd.image, rpx = Rd.slot?.pxY ?? Rd.slot?.px ?? Rd.w / 92,   // (pxY: its pixels' height and depth -- px their width, stretched along)
 nR = RI ? Math.ceil((Rd.h + g2) / rpx) + 1 : 0, RT = RI ? readerTextures(RI, nR, Math.round(Rd.d / rpx), readerSide(ka0, Rd, nR * rpx)) : null;
      { const rO = RI && readerSide(ka0, Rd, nR * rpx), EN2 = Math.round(Rd.d / rpx);   // (its side's steps, for the back wall beside it)
        if (rO) sideVals.right = { V: openingTexture(rO, EN2, nR).values, nu: EN2, top: Rd.y + Rd.h, px: rpx, n: nR }; }
      if (RT) readerTex = [RT.top, RT.front, RT.end];
      const vR = (y) => 1 - (ryt - y) / (nR * rpx);
      const frontQ = (pts, n) => { if (!RT) return quad(pts, n);
        putT(RT.front, [pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]], (a, y) => [(a - ka0) / Rd.w, vR(y)]); };
      const endQ = (pts, n) => { if (!RT) return quad(pts, n);
        putT(RT.end, [pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]], (a, y, x) => [(rx - x) / Rd.d, vR(y)]); };
      for (let k = 0; k <= 4; k++) { const f = (k / 4) * (Math.PI / 2); lv.push([ry0 + g2 * (1 - Math.cos(f)), g2 * (1 - Math.sin(f)), -Math.cos(f)]); }
      lv.push([ryt, 0, 0]);
      for (let k = 0; k < lv.length - 1; k++) { const [ya, da, ta] = lv[k], [yb, db, tb] = lv[k + 1], t = (ta + tb) / 2;
        if (yb - ya < 1e-9) continue;
        const nF = [0, t, -Math.sqrt(Math.max(0, 1 - t * t))], Sl = Rd.slot;
        if (Sl && yb === ryt) {   // (`slot`: the card's slot cut into its front, in the close-up's pixels of the reader's front (`px` m
          // each): `top` under its top edge, `left` from its left end, `w` x `h`, `d` m deep; inside `colours[0]`, its bottom
          // `colours[1]` -- the close-up's dark row over its lit lower lip)
          const sy1 = ryt - Sl.top * (Sl.pxY ?? Sl.px), sy0 = sy1 - Sl.h * (Sl.pxY ?? Sl.px), sa0 = ka0 + Sl.left * Sl.px, sa1 = sa0 + Sl.w * Sl.px;
          slotRect = [sa0, sy0, sa1, sy1, rxf];   // (for its highlight: vr/main.js)
          // (`taper`: its four walls at that many degrees to the front, narrowing in -- to a slit `slit` m tall, its back;
          // a card far thinner than its mouth still meets a slit -- the user's)
          const tq = Math.tan((Sl.taper * Math.PI) / 180), sdp = ((sy1 - sy0 - Sl.slit) / 2) * tq, e = sdp / tq, sx = rxf + sdp;
          const [ia0, ia1, iy0, iy1] = [sa0 + e, sa1 - e, sy0 + e, sy1 - e];
          for (const [qa0, qy0, qa1, qy1] of [[ka0, ya, ra1, sy0], [ka0, sy1, ra1, yb], [ka0, sy0, sa0, sy1], [sa1, sy0, ra1, sy1]])
            frontQ([[qa0, qy0, rxf], [qa1, qy0, rxf], [qa1, qy1, rxf], [qa0, qy1, rxf]], nF);
          const [cIn, cLip] = Sl.colours.map(colour);
          const sq = (pts, cc) => put([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]], cc);
          sq([[ia0, iy0, sx], [ia1, iy0, sx], [ia1, iy1, sx], [ia0, iy1, sx]], cIn);   // (its back: the slit)
          sq([[sa0, sy1, rxf], [sa1, sy1, rxf], [ia1, iy1, sx], [ia0, iy1, sx]], cIn);   // (its top)
          sq([[sa0, sy0, rxf], [sa1, sy0, rxf], [ia1, iy0, sx], [ia0, iy0, sx]], cLip);   // (its bottom)
          sq([[sa0, sy0, rxf], [sa0, sy1, rxf], [ia0, iy1, sx], [ia0, iy0, sx]], cIn);   // (its ends)
          sq([[sa1, sy0, rxf], [sa1, sy1, rxf], [ia1, iy1, sx], [ia1, iy0, sx]], cIn);
        } else frontQ([[ka0, ya, rxf + da], [ra1, ya, rxf + da], [ra1, yb, rxf + db], [ka0, yb, rxf + db]], nF);
        endQ([[ka0, ya, rx], [ka0, ya, rxf + da], [ka0, yb, rxf + db], [ka0, yb, rx]], [-1, 0, 0]); }
      const topP = [[ka0, ryt, rxf], [ka0, ryt, rx], [ra1, ryt, rx], [ra1, ryt, rxf]];
      if (RT) putT(RT.top, [topP[0], topP[1], topP[2], topP[0], topP[2], topP[3]], (a, y, x) => [(a - ka0) / Rd.w, (x - rxf) / Rd.d]);
      else quad(topP, [0, 1, 0]);
      quad([[ka0, ry0, rxf + g2], [ra1, ry0, rxf + g2], [ra1, ry0, rx], [ka0, ry0, rx]], [0, -1, 0]); }
    // (`recess.blocks`: plain blocks in it, every edge sharp -- `w` m wide against its `at` wall ('right' or 'left'), `d` m
    // deep against its back, `h` m tall from `y` m over its foot; its front, top, underside and open end)
    for (const Bk of R.blocks ?? []) { const by0 = y0 + Bk.y, byt = by0 + Bk.h, bxf = rx - Bk.d;
      const [ka0, ka1] = Bk.at === 'left' ? [ra0, ra0 + Bk.w] : [ra1 - Bk.w, ra1];
      // (`wedge`: cut on the diagonal from its top front edge to its bottom back edge, its upper back half kept -- the
      // user's: hanging, its slope facing forward and down; its top, its open end a triangle)
      if (Bk.wedge) { const l = Math.hypot(Bk.h, Bk.d);
        const dbg = (e) => c.setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace).clone();   // (for now: each face its own colour -- the user's, to see them)
        const slP = [[ka0, byt, bxf], [ka1, byt, bxf], [ka1, by0, rx], [ka0, byt, bxf], [ka1, by0, rx], [ka0, by0, rx]], WS = R.wedgeSlope;
        // (`wedgeGlow` { under, slope, end }: lit by the back wall's glow instead -- the slope `slope` steps on it, its open
        // end `end`: it faces the light; `under` the darker reds below the glow's)
        const WG = R.wedgeGlow, GW = R.pocketsBack?.wall?.glow, gwr = R.pocketsBack?.wall?.rect;
        const GC = WG && GW ? { ...GW, centre: [0, gwr[3], 0] } : null, wall2 = Bk.at === 'left' ? ka0 : ka1, inw = Bk.at === 'left' ? 1 : -1;
        if (GC) { const px3 = GW.px, tex = glowFaceTexture(GC, WG.under, WG.slope, Math.round(Bk.w / px3), Math.round(l / px3), (u, v) => [wall2 + inw * u * Bk.w, Bk.y + v * Bk.h, v * Bk.d], `slope${Bk.at}`);
          putT(tex, slP, (a, y, x) => [Math.abs(a - wall2) / Bk.w, (rx - x) / Bk.d]);
        } else if (WS) {   // (`recess.wedgeSlope`: its slope a dithered gradient -- u from the side wall in, v from its top front edge back)
          const px2 = WS.px, tex = cornerTexture(WS.steps, WS.corners, Math.round(Bk.w / px2), Math.round(l / px2)), wall = Bk.at === 'left' ? ka0 : ka1;
          putT(tex, slP, (a, y, x) => [Math.abs(a - wall) / Bk.w, (rx - x) / Bk.d]);
        } else put(slP, dbg(78));   // (else its slope: red)
        // (its top not drawn: against the top block's underside -- the two in one plane flickered, light against dark)
        const ea = Bk.at === 'left' ? ka1 : ka0, en = Bk.at === 'left' ? [1, 0, 0] : [-1, 0, 0];
        const enP = [[ea, byt, bxf], [ea, byt, rx], [ea, by0, rx]], WE = R.wedgeEnd; void en;
        if (GC) { const px3 = GW.px, ea3 = Bk.at === 'left' ? ka1 : ka0, tex = glowFaceTexture(GC, WG.under, WG.end, Math.round(Bk.d / px3), Math.round(Bk.h / px3), (u, v) => [ea3, Bk.y + v * Bk.h, u * Bk.d], `end${Bk.at}`);
          putT(tex, enP, (a, y, x) => [(rx - x) / Bk.d, (y - by0) / Bk.h]);
        } else if (WE) {   // (`recess.wedgeEnd`: its open end a dithered gradient -- u from the back out, v from its top down)
          const tex = cornerTexture(WE.steps, WE.corners, Math.round(Bk.d / WE.px), Math.round(Bk.h / WE.px));
          putT(tex, enP, (a, y, x) => [(rx - x) / Bk.d, (y - by0) / Bk.h]);
        } else put(enP, dbg(52));   // (else its open end: blue)
        continue; }
      // (`slant`: its front cut on the diagonal from its bottom front edge up to `slant` m behind its top front edge --
      // the part behind kept: its front a slope facing forward and up, the user's)
      const xt = bxf + (Bk.slant ?? 0), ls = Math.hypot(Bk.h, xt - bxf);
      const sfP = [[ka0, by0, bxf], [ka1, by0, bxf], [ka1, byt, xt], [ka0, byt, xt]]; let litRange = null;
      if (Bk.lit) {   // (`lit`: its slanted front lit through the opening, `openingTexture` -- u from its wall in, v up it)
        const wl = Bk.at === 'left' ? ka0 : ka1, wi = Bk.at === 'left' ? ka1 : ka0, dF = rx - bxf, dT = rx - xt;
        const O = { ...Bk.lit, p00: [wl, Bk.y, dF], p10: [wi, Bk.y, dF], p01: [wl, Bk.y + Bk.h, dT], normal: [0, (xt - bxf) / ls, Bk.h / ls],
          opening: [ra0, ra1, 0, R.h, R.d] };
        const tex = openingTexture(O, Math.round(Bk.w / Bk.lit.px), Math.round(ls / Bk.lit.px)); litRange = tex.range;
        putT(tex, [sfP[0], sfP[1], sfP[2], sfP[0], sfP[2], sfP[3]], (a, y) => [(a - wl) / (wi - wl), (y - by0) / Bk.h]);
      } else quad(sfP, [0, (xt - bxf) / ls, -Bk.h / ls]);
      quad([[ka0, byt, xt], [ka0, byt, rx], [ka1, byt, rx], [ka1, byt, xt]], [0, 1, 0]);
      quad([[ka0, by0, bxf], [ka1, by0, bxf], [ka1, by0, rx], [ka0, by0, rx]], [0, -1, 0]);
      const ea2 = Bk.at === 'left' ? ka1 : ka0, eP2 = Bk.at === 'left' ? [[ka1, by0, bxf], [ka1, by0, rx], [ka1, byt, rx], [ka1, byt, xt]] : [[ka0, by0, rx], [ka0, by0, bxf], [ka0, byt, xt], [ka0, byt, rx]];
      if (Bk.lit && litRange) {   // (its open end lit so too, on its front's scale -- u out from the back, v up it)
        const dF = rx - bxf, O = { ...Bk.lit, ...(Bk.lit.end ?? {}), p00: [ea2, Bk.y, 0], p10: [ea2, Bk.y, dF], p01: [ea2, Bk.y + Bk.h, 0], normal: [Bk.at === 'left' ? 1 : -1, 0, 0], opening: [ra0, ra1, 0, R.h, R.d] };
        delete O.end;
        const tex = openingTexture(O, Math.round(dF / Bk.lit.px), Math.round(Bk.h / Bk.lit.px), Bk.lit.end?.own ? null : litRange);
        sideVals.left = { V: tex.values, nu: Math.round(dF / Bk.lit.px), nv: Math.round(Bk.h / Bk.lit.px), top: Bk.y + Bk.h, h: Bk.h };
        putT(tex, [eP2[0], eP2[1], eP2[2], eP2[0], eP2[2], eP2[3]], (a, y, x) => [(rx - x) / dF, (y - by0) / Bk.h]);
      } else quad(eP2, [Bk.at === 'left' ? 1 : -1, 0, 0]); }
    // (`recess.backLit`: the back wall between the left block's side and the reader's, `a` [from, to], `y` [from, to] --
    // lit as they are (the left block's `lit`, its `end`), facing out; a panel 1 mm before the wall, its pieces not ending there)
    const BLt = R.backLit, LBk = (R.blocks ?? []).find((b) => b.lit?.end);
    if (BLt && LBk) { const L2 = LBk.lit, [ba0, ba1] = BLt.a, [by0b, by1b] = BLt.y, xr = rx - 0.001;
      const O = { ...L2, ...L2.end, ...(BLt.lit ?? {}), p00: [ba0, by0b, 0], p10: [ba1, by0b, 0], p01: [ba0, by1b, 0], normal: [0, 0, 1], opening: [ra0, ra1, 0, R.h, R.d] }; delete O.end;
      const bnu = Math.round((ba1 - ba0) / L2.px), bnv = Math.round((by1b - by0b) / L2.px), SL = sideVals.left, SR = sideVals.right;
      if (SL && SR) { const yAt = (j) => by1b - ((j + 0.5) * (by1b - by0b)) / bnv;   // (its rows' heights, from the top)
        O.edgeMatch = { left: Array.from({ length: bnv }, (_, j) => SL.V[Math.min(SL.nv - 1, Math.floor(((SL.top - yAt(j)) / SL.h) * SL.nv)) * SL.nu]),
          right: Array.from({ length: bnv }, (_, j) => SR.V[Math.min(SR.n - 1, Math.floor((SR.top - yAt(j)) / SR.px)) * SR.nu]) }; }
      const tex = openingTexture(O, bnu, bnv), e2 = 0.002, q4 = [[ba0 - e2, y0 + by0b - e2, xr], [ba1 + e2, y0 + by0b - e2, xr], [ba1 + e2, y0 + by1b + e2, xr], [ba0 - e2, y0 + by1b + e2, xr]];   // (2 mm on, behind the faces round it: no hairline at the corners)
      putT(tex, [q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]], (a, y) => [(a - ba0) / (ba1 - ba0), (y - y0 - by0b) / (by1b - by0b)]); }
    for (const Pk of PksAll) if (!(Pk.d > 0)) { const pa0 = Pk.a, pa1 = Pk.a + Pk.w, pk0 = y0 + Pk.y, pk1 = pk0 + Pk.h, xr = rx - 0.001;   // (a flush one: painted on -- in one plane with the band round it (they meet, never overlap: no sliver of the wall between them), the rim in front)
      if (Pk.image && !Pk.grooves && Pk.screen && Pk.imageOn) {   // (`screen`: off its picture, on `imageOn` with snack.par's text -- vr/main.js turns it)
        const offP = cropPlane(pa0, pa1, pk0, pk1, xr, Pk.image), onT = screenOnTexture(Pk.imageOn, Pk.text), onP = cropPlane(pa0, pa1, pk0, pk1, xr - 0.0005, Pk.image);
        onP.material.map = onT.texture; onP.visible = false; extras.push(offP, onP); screenParts = { off: offP, on: onP, write: onT.write };
      } else if (Pk.image && !Pk.grooves) extras.push(cropPlane(pa0, pa1, pk0, pk1, xr, Pk.image));   // (`image`: the close-up's own pixels there)
      else if (Pk.grooves) {   // (painted round its grooves: the cells of its grid not in one)
        const gs = grooves.filter((g3) => g3.pk === Pk), xsG = [...new Set([pa0, pa1, ...gs.flatMap((g3) => [g3.a0, g3.a1])])].sort((p2, q2) => p2 - q2);
        const ysG = [...new Set([pk0, pk1, ...gs.flatMap((g3) => [g3.y0, g3.y1])])].sort((p2, q2) => p2 - q2), cc = colour(Pk.colour);
        for (let i = 0; i < xsG.length - 1; i++) for (let j = 0; j < ysG.length - 1; j++) {
          const ca = (xsG[i] + xsG[i + 1]) / 2, cy2 = (ysG[j] + ysG[j + 1]) / 2;
          if (gs.some((g3) => ca > g3.a0 && ca < g3.a1 && cy2 > g3.y0 && cy2 < g3.y1)) continue;
          const [qa0, qa1, qy0, qy1] = [xsG[i], xsG[i + 1], ysG[j], ysG[j + 1]];
          const cellP = [[qa0, qy0, xr], [qa1, qy0, xr], [qa1, qy1, xr], [qa0, qy0, xr], [qa1, qy1, xr], [qa0, qy1, xr]];
          if (Pk.image) putP(Pk, cellP); else put(cellP, cc); }
      } else put([[pa0, pk0, xr], [pa1, pk0, xr], [pa1, pk1, xr], [pa0, pk0, xr], [pa1, pk1, xr], [pa0, pk1, xr]], colour(Pk.colour)); }
    // (the grooves: a surface over each -- its depth behind the wall the less of the cylinder's (across) and of the
    // 45 degree slopes at its ends (along); from the painting's plane, so no step shows; each facet by its facing, the
    // close-up's button greys)
    for (const g3 of grooves) { const G = g3.pk.grooves, hh = (g3.y1 - g3.y0) / 2, yc = (g3.y0 + g3.y1) / 2;
      const dMax = g3.r - Math.sqrt(Math.max(0, g3.r * g3.r - hh * hh)), x0w = rx - 0.001;
      // (`ends: 'sphere'`: its ends half spheres instead -- from the front a stadium, flat outside it in the panel's plane;
      // tried, the user kept the slopes)
      const zc = g3.r - dMax, sa0 = g3.a0 + hh, sa1 = g3.a1 - hh, sph = G.ends === 'sphere';
      const depth = sph ? (a, y) => { const da = a < sa0 ? sa0 - a : a > sa1 ? a - sa1 : 0, d2 = da * da + (y - yc) * (y - yc);
        return Math.max(0, Math.sqrt(Math.max(0, g3.r * g3.r - d2)) - zc); }
        : (a, y) => Math.max(0, Math.min((g3.kz ?? 1) * (Math.sqrt(Math.max(0, g3.r * g3.r - (y - yc) * (y - yc))) - (g3.r - dMax)), a - g3.a0, g3.a1 - a));
      const as = sph ? [...Array.from({ length: 9 }, (_, k) => g3.a0 + (hh * k) / 8), ...Array.from({ length: 9 }, (_, k) => sa1 + (hh * k) / 8)]
        : [...Array.from({ length: 5 }, (_, k) => g3.a0 + (dMax * (g3.kz ?? 1) * k) / 4), ...Array.from({ length: 5 }, (_, k) => g3.a1 - dMax * (g3.kz ?? 1) + (dMax * (g3.kz ?? 1) * k) / 4)];
      const ys3 = Array.from({ length: 9 }, (_, k) => g3.y0 + ((g3.y1 - g3.y0) * k) / 8);
      const ptG = (a, y) => [a, y, depth(a, y) > 0 ? rx + depth(a, y) : x0w];
      const gramp = G.ramp ?? ['#181818', '#202020', '#303030', '#404040', '#4c504c'];
      // (a collar round its opening, from the painting's plane back to the wall's, the panel's colour -- else, looking in
      // at an angle, the wall's edge behind the painting showed, a thin light line)
      const cc0 = colour(g3.pk.colour), [ca0, ca1, cy0, cy1] = [g3.a0, g3.a1, g3.y0, g3.y1];
      for (const [p0, p1] of [[[ca0, cy0], [ca1, cy0]], [[ca1, cy0], [ca1, cy1]], [[ca1, cy1], [ca0, cy1]], [[ca0, cy1], [ca0, cy0]]])
      { const colP = [[p0[0], p0[1], x0w], [p1[0], p1[1], x0w], [p1[0], p1[1], rx + 0.0005], [p0[0], p0[1], x0w], [p1[0], p1[1], rx + 0.0005], [p0[0], p0[1], rx + 0.0005]];
        if (g3.pk.image) putP(g3.pk, colP); else put(colP, cc0); }
      // (its buttons -- `buttons`: [x, w] pixels from its left, each a spherocylinder lying along it, `r` pixels round
      // (its height's half less the margin), its axis `at` pixels behind the panel's plane (0: half standing out); each
      // facet by its facing, the close-up's button greys)
      const Bt = G.buttons; if (Bt) { const gp = g3.pk.w / (G.cols ?? G.rows), ky = g3.pk.h / G.rows / gp, br = Bt.r * gp, bxc = x0w + (Bt.at ?? 0) * gp + (Bt.back ?? 0), bramp = Bt.ramp;   // (back: m further in; ky: its height stretched, as its panel's)
        for (const [bi, [bx, bw]] of (Bt.at0 ?? []).entries()) {   // (the first, numbered, the button; the rest decoration -- the user's)
          const ba0 = g3.a0 + bx * gp, ba1 = ba0 + bw * gp, ca = [ba0 + br, ba1 - br], N = 16, Kc = 6;
          // (its rings: [along, radius] -- the left cap's from its tip, the straight part, the right cap's to its tip)
          const rings2 = [...Array.from({ length: Kc + 1 }, (_, k) => { const t = (k / Kc) * (Math.PI / 2); return [ca[0] - br * Math.cos(t), br * Math.sin(t)]; }),
            ...Array.from({ length: Kc + 1 }, (_, k) => { const t = (k / Kc) * (Math.PI / 2); return [ca[1] + br * Math.sin(t), br * Math.cos(t)]; })];
          const bp = (ra, rad, t) => [ra, yc + rad * ky * Math.cos(t), bxc - rad * Math.sin(t)];   // (t: 0 up, pi/2 toward the corridor)
          for (let k = 0; k < rings2.length - 1; k++) for (let j = 0; j < N; j++) {
            const t0 = (j / N) * 2 * Math.PI, t1 = ((j + 1) / N) * 2 * Math.PI, tm = (t0 + t1) / 2;
            const [[ra0, r0], [ra1b, r1]] = [rings2[k], rings2[k + 1]];
            if (Math.abs(ra1b - ra0) < 1e-12 && Math.abs(r1 - r0) < 1e-12) continue;
            const am = (ra0 + ra1b) / 2, cA = am < ca[0] ? ca[0] : am > ca[1] ? ca[1] : am;   // (its normal: from the axis's nearest point)
            const mid3 = new THREE.Vector3(am, yc + ((r0 + r1) / 2) * Math.cos(tm), bxc - ((r0 + r1) / 2) * Math.sin(tm));
            const nB = mid3.clone().sub(new THREE.Vector3(cA, yc, bxc)).normalize();
            const e = bramp[Math.max(0, Math.min(bramp.length - 1, Math.round(((nB.dot(L) + 1) / 2) * (bramp.length - 1))))];
            const btP = [bp(ra0, r0, t0), bp(ra1b, r1, t0), bp(ra1b, r1, t1), bp(ra0, r0, t0), bp(ra1b, r1, t1), bp(ra0, r0, t1)];
            if (g3.pk.image) { if (bi === 0) putPB(g3.pk, g3.row, btP); else putP(g3.pk, btP); } else put(btP, colour(e));   // (its row's numbered button a mesh of its own: clickable, lit)
          }
        } }
      // (a hole for the numbered button only: the one that moves)
      // (`buttons.hole`: a hole cut for each button, its outline the button's `clear` m wider, `deep` m in -- the surface in
      // thin strips, each leaving out the hole at its height; walls at every edge of it, its back closed: watertight)
      const BH = Bt?.hole, hl = BH ? (Bt.at0 ?? []).slice(0, 1).map(([bx, bw]) => { const gp2 = g3.pk.w / (G.cols ?? G.rows), ky2 = g3.pk.h / G.rows / gp2, br2 = Bt.r * gp2, ba = g3.a0 + bx * gp2;
        return { c0: ba + br2, c1: ba + bw * gp2 - br2, rA: br2 + BH.clear, rY: br2 * ky2 + BH.clear }; }) : [];
      const holeAt = (y) => hl.flatMap((h4) => { const dy = Math.abs(y - yc); if (dy >= h4.rY) return []; const e2 = h4.rA * Math.sqrt(1 - (dy / h4.rY) ** 2); return [[h4.c0 - e2, h4.c1 + e2]]; });
      const NS = hl.length ? 32 : 0, ysH = NS ? Array.from({ length: NS + 1 }, (_, k) => g3.y0 + ((g3.y1 - g3.y0) * k) / NS) : ys3;
      const xDeep = rx + (BH?.deep ?? 0), cW = BH && colour(BH.wall), cB = BH && colour(BH.back);
      const sq4 = (q, cc) => put([q[0], q[1], q[2], q[0], q[2], q[3]], cc);
      for (let j = 0; j < ysH.length - 1; j++) { const yA = ysH[j], yB = ysH[j + 1], hs = NS ? holeAt((yA + yB) / 2) : [];
        const brk = [...new Set([...as, ...hs.flat()])].sort((p2, q2) => p2 - q2);
        for (let i = 0; i < brk.length - 1; i++) { const am = (brk[i] + brk[i + 1]) / 2; if (hs.some(([h0, h1]) => am > h0 && am < h1)) continue;
          const q = [ptG(brk[i], yA), ptG(brk[i + 1], yA), ptG(brk[i + 1], yB), ptG(brk[i], yB)];
          groovePiece(q); }
        for (const [h0, h1] of hs) {   // (its walls at this strip's ends, its back)
          sq4([ptG(h0, yA), ptG(h0, yB), [h0, yB, xDeep], [h0, yA, xDeep]], cW); sq4([ptG(h1, yB), ptG(h1, yA), [h1, yA, xDeep], [h1, yB, xDeep]], cW);
          sq4([[h0, yA, xDeep], [h1, yA, xDeep], [h1, yB, xDeep], [h0, yB, xDeep]], cB); }
        if (j < ysH.length - 2) { const hn = holeAt((yB + ysH[j + 2]) / 2), cuts = [...new Set([...hs.flat(), ...hn.flat()])].sort((p2, q2) => p2 - q2);   // (where the next strip's hole differs: a wall along it)
          for (let i = 0; i < cuts.length - 1; i++) { const am = (cuts[i] + cuts[i + 1]) / 2, inA = hs.some(([h0, h1]) => am > h0 && am < h1), inB = hn.some(([h0, h1]) => am > h0 && am < h1);
            if (inA !== inB) sq4([ptG(cuts[i], yB), ptG(cuts[i + 1], yB), [cuts[i + 1], yB, xDeep], [cuts[i], yB, xDeep]], cW); } } }
      function groovePiece(q) {
        const v = q.map((p3) => new THREE.Vector3(...p3)), n = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[3].clone().sub(v[0])).normalize();
        if (n.z > 0) n.negate();   // (facing out of the wall: toward the corridor)
        const flatHere = q.every((p3) => p3[2] <= x0w + 1e-9);   // (outside the stadium: the panel, painted)
        const e = gramp[Math.max(0, Math.min(gramp.length - 1, Math.round(((n.dot(L) + 1) / 2) * (gramp.length - 1))))];
        if (g3.pk.image) putP(g3.pk, [q[0], q[1], q[2], q[0], q[2], q[3]]);
        else put([q[0], q[1], q[2], q[0], q[2], q[3]], flatHere ? colour(g3.pk.colour) : colour(e));
      } }
    for (const Pk of Pks) { const pa0 = Pk.a, pa1 = Pk.a + Pk.w, px = rx + Pk.d, pk0 = y0 + Pk.y, pk1 = pk0 + Pk.h;   // (each pocket: its back, its top, its foot, its sides)
      // (`sides`: its inner sides' own colours -- { left, top, bottom, right }, the close-up's: shadow and lit)
      const sideQ = (q, n, which) => (Pk.sides?.[which] != null ? put([q[0], q[1], q[2], q[0], q[2], q[3]], colour(Pk.sides[which])) : quad(q, n));
      const pkC = Pk.colour != null ? colour(Pk.colour) : null;
      // (`inside`: a box behind a door -- its back that colour (ani\hh2's green), the door its picture at its mouth,
      // sliding up into the machine to open: vr/main.js; `doorAt` m behind the band's plane)
      // (the door `doorAt` m out of its mouth -- by default where its walls start, the band's plane; `open(t)`: its bottom edge up t of its
      // height and its picture with it -- sliding up into the machine, its top part gone)
      if (Pk.image && Pk.inside) { const xd = rx + (Pk.doorAt ?? (R.pocketsBack ? -0.001 : 0)),   // (in the plane its walls start from -- nothing of them in front of it)
        dm = cropPlane(pa0, pa1, pk0, pk1, xd, Pk.image); extras.push(dm);
        const dp = dm.geometry.attributes.position, du = dm.geometry.attributes.uv;
        doorParts = { door: dm, open: (t) => { const yb = pk0 + t * (pk1 - pk0);
          [P(pa0, yb, xd), P(pa1, yb, xd), P(pa1, pk1, xd), P(pa0, pk1, xd)].forEach((p3, i) => dp.setXYZ(i, ...p3));
          [[0, t], [1, t], [1, 1], [0, 1]].forEach(([u, v], i) => du.setXY(i, u, v - t));
          dp.needsUpdate = true; du.needsUpdate = true; dm.visible = t < 0.999; } };
        put([[pa0, pk0, px], [pa1, pk0, px], [pa1, pk1, px], [pa0, pk0, px], [pa1, pk1, px], [pa0, pk1, px]], colour(Pk.inside)); }
      else if (Pk.image) extras.push(cropPlane(pa0, pa1, pk0, pk1, px, Pk.image));   // (`image`: its back the close-up's own pixels there -- the user's, exactly its look)
      else if (pkC) put([[pa0, pk0, px], [pa1, pk0, px], [pa1, pk1, px], [pa0, pk0, px], [pa1, pk1, px], [pa0, pk1, px]], pkC);   // (`colour`: its back that one entry)
      else quad([[pa0, pk0, px], [pa1, pk0, px], [pa1, pk1, px], [pa0, pk1, px]], [0, 0, -1]);
      // (its sides from the band's plane in front of the wall (`pocketsBack`), not the wall's: else that step showed, a
      // thin light frame round it)
      const rf = R.pocketsBack ? rx - 0.001 : rx;
      sideQ([[pa0, pk1, rf], [pa1, pk1, rf], [pa1, pk1, px], [pa0, pk1, px]], [0, -1, 0], 'top');
      sideQ([[pa0, pk0, px], [pa1, pk0, px], [pa1, pk0, rf], [pa0, pk0, rf]], [0, 1, 0], 'bottom');
      sideQ([[pa0, pk0, rf], [pa0, pk0, px], [pa0, pk1, px], [pa0, pk1, rf]], [1, 0, 0], 'left');
      sideQ([[pa1, pk0, px], [pa1, pk0, rf], [pa1, pk1, rf], [pa1, pk1, px]], [-1, 0, 0], 'right'); }
    // (`recess.pocketsBack`: its back wall painted one colour within `margin` m of any of its pockets -- round them and in
    // the gaps between, not over their openings; just in front of the wall, under the rims)
    const PB = R.pocketsBack; if (PB && PksAll.length) {
      const ex = PksAll.map((q2) => [q2.a - PB.margin, y0 + q2.y - PB.margin, q2.a + q2.w + PB.margin, y0 + q2.y + q2.h + PB.margin])
        .concat((PB.extra ?? []).map(([ea0, ey0, ea1, ey1]) => [ea0, y0 + ey0, ea1, y0 + ey1]));
      // (`wall`: more of it -- `rect` [a0, y0, a1, y1], the back wall between the wedges -- drawn by `gradient`; in the
      // band's grid, so their edges meet)
      const PW = PB.wall, wr = PW ? [PW.rect[0], y0 + PW.rect[1], PW.rect[2], y0 + PW.rect[3]] : null;
      if (wr) ex.push(wr);
      // (`sides` [[a0, a1, y1], ...]: strips beside it, from its foot up to y1 -- under the wedges, raised: its nearest edge's
      // column carried on, in the band's grid too)
      const wsd = PW?.sides ? PW.sides.map(([sa, sb, sy]) => [sa, wr[1], sb, y0 + sy]) : [];
      for (const r4 of wsd) ex.push(r4);
      const wTex = wr ? (PW.glow ? glowTexture(PW.glow, wr[2] - wr[0], wr[3] - wr[1]) : gradientTexture(PW.gradient)) : null;   // (`glow`: instead the corridor's picture's)   // (`extra`: more of it, [a0, y0, a1, y1] -- the close-up's band where the margins leave a corner)
      const ho = PksAll.map((q2) => [q2.a, y0 + q2.y, q2.a + q2.w, y0 + q2.y + q2.h]);
      // (split at the grooves' lines too: the grooved paintings' cells end there, and an edge of theirs met by one long
      // edge of the band's left hairline cracks, the wall's light through them)
      const gr4 = grooves.map((g3) => [g3.a0, g3.y0, g3.a1, g3.y1]);
      const xsB = [...new Set([...ex, ...ho, ...gr4].flatMap((r4) => [r4[0], r4[2]]))].sort((p2, q2) => p2 - q2);
      const ysB = [...new Set([...ex, ...ho, ...gr4].flatMap((r4) => [r4[1], r4[3]]))].sort((p2, q2) => p2 - q2);
      const inR = (r4, ca, cy2) => ca > r4[0] && ca < r4[2] && cy2 > r4[1] && cy2 < r4[3];
      const pbC = colour(PB.colour), xr = rx - 0.001;
      for (let i = 0; i < xsB.length - 1; i++) for (let j = 0; j < ysB.length - 1; j++) {
        const ca = (xsB[i] + xsB[i + 1]) / 2, cy2 = (ysB[j] + ysB[j + 1]) / 2;
        if (!ex.some((r4) => inR(r4, ca, cy2)) || ho.some((r4) => inR(r4, ca, cy2))) continue;
        const [qa0, qa1, qy0, qy1] = [Math.max(xsB[i], ra0), Math.min(xsB[i + 1], ra1), ysB[j], ysB[j + 1]];
        const cellB = [[qa0, qy0, xr], [qa1, qy0, xr], [qa1, qy1, xr], [qa0, qy0, xr], [qa1, qy1, xr], [qa0, qy1, xr]];
        if (qa1 - qa0 <= 1e-9) continue;
        if (wr && ca > wr[0] && ca < wr[2] && cy2 > wr[1] && cy2 < wr[3]) putT(wTex, cellB, (a, y) => [(a - wr[0]) / (wr[2] - wr[0]), (y - wr[1]) / (wr[3] - wr[1])]);
        else if (wsd.some((r4) => ca > r4[0] && ca < r4[2] && cy2 > r4[1] && cy2 < r4[3])) { const uE = ca < wr[0] ? 0.5 / PW.gradient.w : 1 - 0.5 / PW.gradient.w;
          putT(wTex, cellB, (a, y) => [uE, (y - wr[1]) / (wr[3] - wr[1])]); }
        else put(cellB, pbC);
      }
      // (under each flat painting -- no pocket, no grooves -- the band's colour once more, just behind it and 5 mm past
      // its edges: where the band's cells meet its one long edge a hairline cracked, the wall's light through it)
      for (const q2 of PksAll.filter((q3) => !(q3.d > 0) && !q3.grooves)) {
        const [ua0, uy0, ua1, uy1, xu] = [Math.max(ra0, q2.a - 0.005), y0 + q2.y - 0.005, Math.min(ra1, q2.a + q2.w + 0.005), y0 + q2.y + q2.h + 0.005, rx - 0.0005];
        put([[ua0, uy0, xu], [ua1, uy0, xu], [ua1, uy1, xu], [ua0, uy0, xu], [ua1, uy1, xu], [ua0, uy1, xu]], pbC); } }
    // (`recess.rims`: a thin frame painted on its back wall round some of its pockets together -- `pockets` (their indices
    // in the list), `gap` m off them, `w` m wide, one colour; just in front of the wall)
    for (const Rm of R.rims ?? []) { const ps = Rm.pockets.map((i) => R.pockets[i]);
      const ia0 = Math.min(...ps.map((q2) => q2.a)) - Rm.gap, ia1 = Math.max(...ps.map((q2) => q2.a + q2.w)) + Rm.gap;
      const [gDn, gUp] = Rm.grow ?? [0, 0];   // (`grow` [down, up]: that much taller than its pockets and gap)
      const iy0 = y0 + Math.min(...ps.map((q2) => q2.y)) - Rm.gap - gDn, iy1 = y0 + Math.max(...ps.map((q2) => q2.y + q2.h)) + Rm.gap + gUp;
      const [oa0, oa1, oy0, oy1, xr] = [ia0 - Rm.w, ia1 + Rm.w, iy0 - Rm.w, iy1 + Rm.w, rx - 0.003];
      const rc2 = colour(Rm.colour);
      for (const [qa0, qy0, qa1, qy1] of [[oa0, oy0, oa1, iy0], [oa0, iy1, oa1, oy1], [oa0, iy0, ia0, iy1], [ia1, iy0, oa1, iy1]])
        put([[qa0, qy0, xr], [qa1, qy0, xr], [qa1, qy1, xr], [qa0, qy0, xr], [qa1, qy1, xr], [qa0, qy1, xr]], rc2);
      // (`lines`: a line `w` wide along an edge of it, 'in'side or 'out'side, one colour or a picture's piece -- the
      // close-up's lighter lines hugging it; an outer side line runs on over an outer top or bottom one, as its pixels)
      const L = Rm.lines ?? {}, w = Rm.w, xl = rx - 0.002;
      const sy0 = L.bottom?.[0] === 'out' ? oy0 - w : oy0, sy1 = L.top?.[0] === 'out' ? oy1 + w : oy1;
      const lineR = { top: { in: [ia0, iy1 - w, ia1, iy1], out: [oa0, oy1, oa1, oy1 + w] },
        bottom: { in: [ia0, iy0, ia1, iy0 + w], out: [oa0, oy0 - w, oa1, oy0] },
        left: { in: [ia0, iy0, ia0 + w, iy1], out: [oa0 - w, sy0, oa0, sy1] },
        right: { in: [ia1 - w, iy0, ia1, iy1], out: [oa1, sy0, oa1 + w, sy1] } };
      for (const [edge, [where, c]] of Object.entries(L)) { const [la0, ly0, la1, ly1] = lineR[edge][where];
        if (Array.isArray(c)) extras.push(cropPlane(la0, la1, ly0, ly1, xl, c));
        else put([[la0, ly0, xl], [la1, ly0, xl], [la1, ly1, xl], [la0, ly0, xl], [la1, ly1, xl], [la0, ly1, xl]], colour(c)); } }
    lid(botRing, y0, false);   // (its underside: round the recess, its edges curved in)
  } else lid(botRing, y0, false);
  // (`sign`: the SNACKBAR sign on its top -- `h` m tall, `d` m deep, as wide as it, its front `back` m behind the machine's
  // (behind its top's rounding, on the flat); its front drawn `px` m a pixel: a `frame` round a `bg` gradient (its ends,
  // its middle), `text` in `ink`; its ends, top and back one colour each)
  // (`inset`: that much in from each of its ends -- on the flat of its top, not over its rounded side edges; `spacing`
  // px between letters, `stretch` their width)
  const SG = S.sign; if (SG) { const sx0 = xf + SG.back, sx1 = sx0 + SG.d, sy0 = y1, sy1 = y1 + SG.h, sq = (pts, cc) => put([pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]], colour(cc));
    const [a0, a1] = [-S.w / 2 + (SG.inset ?? 0), S.w / 2 - (SG.inset ?? 0)];
    const nu = Math.round((a1 - a0) / SG.px), nv = Math.round(SG.h / SG.px), cv = document.createElement('canvas'); cv.width = nu; cv.height = nv;
    const g2c = cv.getContext('2d'), fw = SG.frame.w, grd = g2c.createLinearGradient(0, 0, nu, 0);
    grd.addColorStop(0, SG.bg[0]); grd.addColorStop(0.5, SG.bg[1]); grd.addColorStop(1, SG.bg[0]);
    g2c.fillStyle = SG.frame.colour; g2c.fillRect(0, 0, nu, nv); g2c.fillStyle = grd; g2c.fillRect(fw, fw, nu - 2 * fw, nv - 2 * fw);
    g2c.fillStyle = SG.ink; g2c.textAlign = 'center'; g2c.textBaseline = 'middle'; g2c.font = `${SG.weight ?? 'bold'} ${Math.round((nv - 2 * fw) * 0.8)}px sans-serif`;
    g2c.letterSpacing = `${SG.spacing ?? 0}px`; const sxs = SG.stretch ?? 1; g2c.setTransform(sxs, 0, 0, 1, 0, 0);
    g2c.fillText(SG.text, nu / 2 / sxs, nv / 2 + 1, (nu - 4 * fw) / sxs);
    if (SG.outline) { g2c.strokeStyle = SG.ink; g2c.lineWidth = SG.outline; g2c.lineJoin = 'round'; g2c.strokeText(SG.text, nu / 2 / sxs, nv / 2 + 1, (nu - 4 * fw) / sxs); }   // (`outline`: px of ink round them -- bolder)
    g2c.setTransform(1, 0, 0, 1, 0, 0);
    const st = pixelTexture(cv), sf = [[a0, sy0, sx0], [a1, sy0, sx0], [a1, sy1, sx0], [a0, sy1, sx0]];
    putT(st, [sf[0], sf[1], sf[2], sf[0], sf[2], sf[3]], (a, y) => [(a - a0) / (a1 - a0), (y - sy0) / (sy1 - sy0)]);
    sq([[a0, sy1, sx0], [a1, sy1, sx0], [a1, sy1, sx1], [a0, sy1, sx1]], SG.top);
    sq([[a0, sy0, sx1], [a1, sy0, sx1], [a1, sy1, sx1], [a0, sy1, sx1]], SG.rear);
    sq([[a0, sy0, sx0], [a0, sy1, sx0], [a0, sy1, sx1], [a0, sy0, sx1]], SG.ends);
    sq([[a1, sy0, sx0], [a1, sy0, sx1], [a1, sy1, sx1], [a1, sy1, sx0]], SG.ends); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  for (const [tex, b] of texd) {   // (the ones with a picture of their own: a mesh each)
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    const tm = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const tmesh = new THREE.Mesh(tg, tm); if (readerTex.includes(tex)) tmesh.userData.readerFace = true;
    extras.push(tmesh);
  }
  const buttonMeshes = [];
  for (const [row, b] of projB) {   // (the buttons' rows: a mesh each, the panel's picture -- its own material, to light it)
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    const bm = new THREE.MeshBasicMaterial({ map: cropTexture(b.Pk.image[0], b.Pk.image[1], b.Pk.image[2]), side: THREE.DoubleSide });
    const mb = new THREE.Mesh(bg, bm); mb.userData.snackButton = row; buttonMeshes[row] = mb; extras.push(mb);
  }
  for (const [Pk, b] of proj) {   // (the projected ones: a mesh each, its picture's piece its texture)
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    const pm = new THREE.MeshBasicMaterial({ map: cropTexture(Pk.image[0], Pk.image[1], Pk.image[2]), side: THREE.DoubleSide });
    extras.push(new THREE.Mesh(pg, pm));
  }
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, poleMaterial(THREE.DoubleSide)), ...extras);
  grp.userData.snack = true;
  // (pointed at, from the cell in front of it, while off: its card reader brighter -- `slot.highlight.bright` times, its
  // faces' colour over their pictures; vr/main.js -- the cell `opts.id`'s)
  const SH = S.recess?.reader?.slot?.highlight;
  if (SH) { const parts = String(opts.id ?? '').split('/'), cell = parts.length > 2 ? parts.slice(1, -1).join('/') : null;
    grp.userData.snackSlot = { machine: grp, cell, id: opts.id, reader: extras.filter((m) => m.userData.readerFace), bright: SH.bright, screen: screenParts, buttons: buttonMeshes, door: doorParts };
    // (the burger: on the reader's top under the door -- `burger.at` [along, in from the back], shown only bought (or
    // `preview`: the user's, to look at it))
    const BG = R.burger, Rd3 = R.reader; if (BG && Rd3) { const fl = y0 + (BG.floor ?? Rd3.y + Rd3.h), by = fl + (BG.lift ?? 0) + 0.001, rxb = xf + R.d;   // (floor: on the box's floor -- on its stand)
      // (`stand`: a cylinder under it, `h` m tall, `r` round, on `ramp` by its faces' facing -- its plate's edge clear of the floor, to take)
      const SD = BG.stand; if (SD) { const sg = new THREE.CylinderGeometry(SD.r, SD.r, SD.h, 24).toNonIndexed(), sp = sg.attributes.position, spos = [], scol = [], c5 = new THREE.Color();
        for (let i = 0; i < sp.count; i += 3) { const v = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(sp, i + k)), nn = new THREE.Vector3().crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0])).normalize();
          const cc = c5.setStyle(SD.ramp[Math.max(0, Math.min(SD.ramp.length - 1, Math.round(((nn.y * 0.8 - nn.z * 0.2 + 1) / 2) * (SD.ramp.length - 1))))], THREE.SRGBColorSpace);
          for (const w of v) { spos.push(...P(BG.at[0] + w.x, fl + SD.h / 2 + w.y, rxb - BG.at[1] + w.z)); scol.push(cc.r, cc.g, cc.b); } }
        const sgm = new THREE.BufferGeometry(); sgm.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3)); sgm.setAttribute('color', new THREE.Float32BufferAttribute(scol, 3));
        grp.add(new THREE.Mesh(sgm, poleMaterial(THREE.DoubleSide))); }
      const bm = burgerMesh(BG, L, (la, ly, lz) => P(BG.at[0] + la, by + ly, rxb - BG.at[1] + lz)); bm.visible = !!BG.preview;
      grp.add(bm); grp.userData.snackSlot.burger = bm;
      // (the hand that takes it: the card's hand, its fingers forward under the plate's front edge, its thumb over it,
      // tilted `pick.tilt` degrees down -- `pick(at, away)`: its grip at the plate's front edge (a point, the machine's
      // frame), `away` m out from there; null hides it)
      const PH = BG.pick, CH = S.recess.reader.slot.card?.hand;
      const MHP = PH && CH && HANDS?.pick;
      if (PH && CH) { const pm = MHP ? mhHandMesh('pick', CH) : handMesh({ ...CH, ...PH }); pm.visible = false; pm.matrixAutoUpdate = false; grp.add(pm);
        const oA = new THREE.Vector3(...P(0, 0, 0)), eA = new THREE.Vector3(...P(1, 0, 0)).sub(oA).normalize(), eUp = new THREE.Vector3(...P(0, 1, 0)).sub(oA).normalize(), eIn = new THREE.Vector3(...P(0, 0, 1)).sub(oA).normalize();
        const tl = THREE.MathUtils.degToRad(PH.tilt), zF = eIn.clone().multiplyScalar(Math.cos(tl)).addScaledVector(eUp, -Math.sin(tl)), yF = new THREE.Vector3().crossVectors(zF, eA).negate();
        if (yF.dot(eUp) < 0) yF.negate();   // (its up up: its thumb over the plate, as the card's hand has its axes)
        // (`up`: that much higher -- its way in from over the plate, down onto it)
        grp.userData.snackSlot.up = eUp;
        grp.userData.snackSlot.pick = { mesh: pm, place: (at3, away = 0, up = 0) => { if (!at3) { pm.visible = false; return; }
          const p3 = at3.clone().addScaledVector(eIn, -away).addScaledVector(eUp, up);
          if (MHP) { pm.matrix.makeBasis(yF, eA, zF).setPosition(p3); pm.visible = true; return; }   // (a MakeHuman hand: its frame's 0 its grip, its thumb up)
          p3.addScaledVector(zF, -PH.grip); pm.matrix.makeBasis(eA, yF, zF).setPosition(p3); pm.visible = true; } };
        grp.userData.snackSlot.plateFront = (() => { const c0 = new THREE.Vector3(...P(BG.at[0], by + PH.y, rxb - BG.at[1])); return c0.addScaledVector(eIn, -PH.r); })(); }
      // (the player's words (snack.par's pr): a panel hovering `say.out` m in front of it at `say.y` over its foot, facing
      // out -- `place(w, h)` sizes it; vr/main.js draws on it)
      const SY = R.say;
      if (SY) { const ctr = new THREE.Vector3(...P(0, y0 + SY.y, xf - SY.out)), eA = new THREE.Vector3(...P(1, y0 + SY.y, xf - SY.out)).sub(ctr).normalize();
        const eY = new THREE.Vector3(...P(0, y0 + SY.y + 1, xf - SY.out)).sub(ctr).normalize(), eO = new THREE.Vector3(...P(0, y0 + SY.y, xf - SY.out - 1)).sub(ctr).normalize();
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        sm.matrixAutoUpdate = false; sm.visible = false; sm.renderOrder = 10; grp.add(sm);
        grp.userData.snackSlot.say = { mesh: sm, px: SY.px, maxW: S.w, place: (w, h) => { sm.matrix.makeBasis(eA.clone().multiplyScalar(w), eY.clone().multiplyScalar(h), eO).setPosition(ctr); } }; }
      grp.userData.snackSlot.out = new THREE.Vector3(...P(0, 0, 0)).sub(new THREE.Vector3(...P(0, 0, 1))).normalize();
      // (`clear`: how far straight out until it is past the machine's front, its plate too, 3 cm on)
      grp.userData.snackSlot.clear = R.d - BG.at[1] + Math.max(...BG.parts.filter((q) => q.profile).flatMap((q) => q.profile.map(([r3]) => r3))) + 0.03; }   // (out of the machine, toward the corridor)
    // (the card: `card` { w, l, t } m -- flat, its short side first into the slot; `place(s, lift, side)` puts it `s` m into
    // the slot from its mouth (its leading edge), `lift` m over and `side` m beside it; hidden until used)
    const CD = S.recess.reader.slot.card;
    if (CD && slotRect) { const [sa0, sy0, sa1, sy1, sxr] = slotRect, ac = (sa0 + sa1) / 2, yc = (sy0 + sy1) / 2;
      const o = new THREE.Vector3(...P(ac, yc, sxr)), ea = new THREE.Vector3(...P(ac + 1, yc, sxr)).sub(o).normalize(), ey = new THREE.Vector3(...P(ac, yc + 1, sxr)).sub(o).normalize();
      const ex = new THREE.Vector3(...P(ac, yc, sxr + 1)).sub(o).normalize();
      grp.userData.snackSlot.card = makeCardInsert(grp, o, ea, ey, ex, CD); } }
  return grp;
}

// (every kind built once, then copied: a template per kind -- its name, record, bank and wall -- built in a side's own
// frame (AT0, a side whose turn is 0), each placing a copy turned to its side; the copies share its geometry and
// materials. Not the tank nor the fire: their shaders are laid out in the world. A snack machine's copy gets its own of what
// changes -- vr/main.js's state: snackCopy)
const TEMPLATES = new Map(), ids = new WeakMap(); let idN = 0;
/** Every object template made so far (warmFixtures): their textures to upload ahead -- vr/main.js warmAllPalettes. */
export const fixtureTemplates = () => TEMPLATES.values();
// (every kind asked for, with its options -- what another palette's cels need templates of: warmFixtures)
const CALLS = new Map();
const tplKey = (name, record, cels, tail) => `${name}|${idOf(record)}|${idOf(cels)}|${tail}`;
/** The picture banks the kinds asked for so far were drawn from (each its own cels: warmFixtures). */
export const fixtureSets = () => [...new Set([...CALLS.values()].map((c) => c[2]))].filter(Boolean);
/** A template built once for every palette whose colours it reads are the same (the user's: the palettes' warm-up, 2 s):
 *  the first time through a palette that records which entries are read -- its own and its pictures' (cels's methods
 *  read `this.pal`) -- then for another palette, those entries' colours compared: the same, the template that was
 *  built (templates are only copied, never changed: makeFixture's copyOf). */
const SHARED = new Map();   // name|record|set|tail -> [{ idx, sig, tpl }]
const palSig = (pal, idx) => { let h = ''; for (const i of idx) h += `${pal[i]},`; return h; };
function shareBuild(name, record, cels, opts, tail) {
  const k = `${name}|${idOf(record)}|${cels?.set}|${tail}`, list = SHARED.get(k) ?? (SHARED.set(k, []), SHARED.get(k));
  const pal = cels?.pal;
  if (!pal) return makeFixture0(name, record, AT0, cels, { ...opts, id: null });
  for (const it of list) if (it.pal ? it.pal === pal : palSig(pal, it.idx) === it.sig) return it.tpl;
  const read = new Set();
  const rec = new Proxy(pal, { get(t, p) {
    if (p === PAL_RAW) return t;
    if (typeof p === 'string' && p.length < 4 && p >= '0' && p <= '9') read.add(+p);
    const v = t[p]; return typeof v === 'function' ? v.bind(t) : v; } });
  const c2 = Object.create(cels); c2.pal = rec;   // (its methods, its caches the palette's own: only `pal` the recording one)
  const tpl = makeFixture0(name, record, AT0, c2, { ...opts, id: null });
  const idx = [...read].sort((a, b) => a - b);
  // (nothing read: its pictures from cels's caches, made by another's build -- the stairs' second _TREPPO picture, the
  // first one's -- which colours it shows not known: shared in this palette only, not every one -- E12's yellow on E21's
  // stairs from the side, the user's)
  list.push({ idx, sig: palSig(pal, idx), tpl, pal: idx.length ? null : pal });
  return tpl;
}
/** The templates of every kind built so far made for `cels` too (another palette's) -- one after another till
 *  `until` (performance.now()): true when all are there. vr/main.js warms the palettes P and O would go to. */
export function warmFixtures(cels, until) {
  for (const [name, record, set, opts, tail] of CALLS.values()) {
    if (set !== cels.set) continue;
    const key = tplKey(name, record, cels, tail);
    if (TEMPLATES.has(key)) continue;
    if (performance.now() > until) return false;
    TEMPLATES.set(key, shareBuild(name, record, cels, opts, tail));
  }
  return true;
}
const idOf = (o) => { if (o == null || typeof o !== 'object') return String(o); if (!ids.has(o)) ids.set(o, ++idN); return ids.get(o); };
const AT0 = (a, y, x) => [a, y, -x];
const NO_COPY = new Set(['_AQUA', '_FEUER']);   // (and the fire: its flames' shader set from its own mesh before it is drawn)
function turnOf(at) {   // (the side's turn, if `at` is AT0 turned about the vertical; else null)
  const o = at(0, 0, 0), u = at(1, 0, 0), v = at(0, 1, 0), w = at(0, 0, 1);
  if (Math.hypot(...o) > 1e-6 || Math.abs(v[1] - 1) > 1e-6 || Math.abs(u[1]) > 1e-6) return null;
  const th = Math.atan2(-u[2], u[0]), c = Math.cos(th), sn = Math.sin(th);
  return Math.hypot(w[0] + sn, w[1], w[2] + c) < 1e-6 ? th : null;
}
function copyOf(tpl) {   // (its tree again, every node's own place, sharing its geometry and materials; a map from its nodes)
  const map = new Map();
  const rec = (o) => { const ud = o.userData; o.userData = {}; const c = o.clone(false); o.userData = ud; c.userData = { ...ud, shared: true };   // (its userData aside: three.js copies it through JSON, and a snack machine's points back at it)
    map.set(o, c); for (const k of o.children) c.add(rec(k)); return c; };
  const root = rec(tpl); return { root, map };
}
/**
 * The object of `name` on a wall: a group to add to the cell's piece.
 * `cels` the floor's CelTextures, `record` its corri01.dsc record, `opts`
 * { wall, surfaceAt(y), height, door } -- the wall's distance (the niche's
 * back), the blocks' surface at a height, the corridor's height, half a
 * niche's width.
 */
export function makeFixture(name, record, at, cels, opts) {   // (the objects in the corridor's fog too -- the user's: vr/main.js kitFog)
  const th = NO_COPY.has(name) ? null : turnOf(at);
  if (th === null) return makeFixture0(name, record, at, cels, opts);
  // (its options in the key: plain values as they are, objects and functions by which they are -- the stairs' two
  // _TREPPO pictures differ only by their `half`, one object each: both the left one's made them one picture)
  const prim = Object.fromEntries(Object.entries(opts ?? {}).filter(([k]) => k !== 'id')
    .map(([k, v]) => [k, v !== null && (typeof v === 'object' || typeof v === 'function') ? `#${idOf(v)}` : v]));
  const tail = JSON.stringify(prim), key = tplKey(name, record, cels, tail);
  let tpl = TEMPLATES.get(key);
  CALLS.set(`${name}|${idOf(record)}|${cels?.set}|${tail}`, [name, record, cels?.set, opts, tail]);
  if (!tpl) { tpl = shareBuild(name, record, cels, opts, tail); TEMPLATES.set(key, tpl); }
  const { root, map } = copyOf(tpl);
  if (tpl.userData.snackSlot) { root.userData.snackSlot = snackCopy(tpl.userData.snackSlot, map, opts); root.userData.snackSlot.machine = root; }
  root.rotation.y = th; return root;
}
// (a snack machine's copy: its state's parts its own -- the reader's faces, its buttons, its burger, its screen and its
// words' panel their own materials; its door its own geometry; what its template's functions move, moved on it too)
function snackCopy(T, map, opts) {
  const m = (o) => (o ? map.get(o) ?? o : o), ownMat = (o) => { if (o?.material) o.material = o.material.clone(); return o; };
  const sync = (a, b) => { if (!a || !b) return; b.matrixAutoUpdate = a.matrixAutoUpdate; b.matrix.copy(a.matrix); if (a.matrixAutoUpdate) { b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); } b.visible = a.visible; };
  const parts = String(opts?.id ?? '').split('/'), cell = parts.length > 2 ? parts.slice(1, -1).join('/') : null;
  const C = { ...T, machine: null, cell, id: opts?.id, reader: T.reader.map((o) => ownMat(m(o))), buttons: T.buttons.map((o) => ownMat(m(o))) };
  if (T.burger) C.burger = ownMat(m(T.burger));
  if (T.screen) { const on = m(T.screen.on), off = m(T.screen.off); C.screen = { ...T.screen, on, off }; }
  if (T.door) { const dd = m(T.door.door); dd.geometry = T.door.door.geometry.clone(); dd.userData.shared = false;   // (its own geometry: freed with the cells -- vr/main.js rebuild)
    C.door = { ...T.door, door: dd, open: (t) => { T.door.open(t);
    for (const k of ['position', 'uv']) { dd.geometry.attributes[k].array.set(T.door.door.geometry.attributes[k].array); dd.geometry.attributes[k].needsUpdate = true; } dd.visible = T.door.door.visible; } }; }
  if (T.card) { const cm = m(T.card.mesh), hm = m(T.card.handMesh);
    C.card = { ...T.card, mesh: cm, handMesh: hm, place: (...a) => { T.card.place(...a); sync(T.card.mesh, cm); }, hand: (...a) => { T.card.hand(...a); sync(T.card.handMesh, hm); } }; }
  if (T.pick) { const pm = m(T.pick.mesh); C.pick = { ...T.pick, mesh: pm, place: (...a) => { T.pick.place(...a); sync(T.pick.mesh, pm); } }; }
  if (T.say) { const sm = ownMat(m(T.say.mesh)); C.say = { ...T.say, mesh: sm, place: (...a) => { T.say.place(...a); sync(T.say.mesh, sm); } }; }
  return C;
}
function makeFixture0(name, record, at, cels, opts) {
  if (name === 'SNACK') return snackMachine(at, opts, cels.pal);
  if (name === '_BLUM1') return blum1(at, cels.pal, cels.cel(name, record));
  if (name === '_BLUM7') { const g7 = cactus7(at, cels.pal, amphora(at, cels.pal, POT7)); g7.userData.plant = '_BLUM7'; return g7; }
  if (name === '_BLUM5') return blum1(at, cels.pal, cels.cel(name, record), BLUM5);
  if (name === '_BLUM8') return blum1(at, cels.pal, cels.cel(name, record), BLUM8);
  if (name === '_BLUM9') return blum1(at, cels.pal, cels.cel(name, record), BLUM9);
  if (name === '_BLUME2') return blum1(at, cels.pal, cels.cel(name, record), BLUME2);
  if (`${cels.set}:${name}` === 'gmod01:_BLUM6') return blum1(at, cels.pal, cels.cel(name, record), BLUM6);
  if (name === '_AMPH2') return amphora(at, cels.pal);
  if (`${cels.set}:${name}` === 'gmod01:_AMPH1') return amphora(at, cels.pal, AMPHORA1);
  if (`${cels.set}:${name}` === 'gmod02:_BLUM3') return blum3Remake(at, opts, cels.pal);
  if (`${cels.set}:${name}` === 'gmod02:_ASCHE') return stationaryIonisator(at, cels.pal, cels.cel(name, record));
  if (`${cels.set}:${name}` === 'gmod02:_AQUA') return aquaRemake(at, opts, cels.pal);   // (its remake -- the lava lamp it was once, gone)
  if (`${cels.set}:${name}` === 'gmod02:_OSKAR') return makeOskar(at, opts, cels, name, record);
  if (`${cels.set}:${name}` === 'gmod01:_OSKAR') {
    const e = cels.corr.indexed['gmod01:_OSKAR.R'];
    const sideCel = e && { raw: Uint8Array.from(atob(e.p), (ch) => ch.charCodeAt(0)), w: e.w, h: e.h };
    if (sideCel) return oskarStatue(at, cels.pal, cels.cel(name, record), sideCel);
  }
  const block = PICTURE_BLOCKS[`${cels.set}:${name}`];   // (the baked look: its 3D remake)
  if (block) return makeBlock(at, opts, cels, { picture: name, d: 0.05, out: 0.20, face: [1.20, 2.50], struts: STRUTS, ...block });
  const g = new THREE.Group();
  const kind = fixtureKind(cels.set, name);
  if (!kind) return g;
  const side = facing(at);
  const cut = kind !== 'window' && kind !== 'box';
  const t = cels.front(name, cut);
  if (!t) return g;
  const sx = 160 - (record?.x ?? t.w >> 1); const sy = record?.y ?? 0;
  let s0 = (sx + t.left - 160) / PX; let s1 = s0 + t.w / PX;
  let y1 = rowY(sy + t.top); let y0 = y1 - t.h / PX;
  const fit = FIT[`${cels.set}:${name}`];
  if (fit) {
    const k = fit.scale ?? 1; const c = (s0 + s1) / 2;
    s0 = c + (s0 - c) * k; s1 = c + (s1 - c) * k;
    const h = (y1 - y0) * k;
    y0 = fit.bottom ?? (y0 + (y1 - y0 - h) / 2 - (fit.down ?? 0)); y1 = y0 + h;
  }
  if (`${cels.set}:${name}` === 'gmod01:_ISCHE') return wallStatue(at, opts, cels.pal, s0 + 22 / PX);   // (her hips' middle: column 22)
  if (`${cels.set}:${name}` === 'gmod01:TUSSI' && STATUES.tussi) return wallStatue(at, opts, cels.pal, s0 + 25 / PX, TUSSI, STATUES.tussi);
  const mat = pictureMaterial(t.tex);
  const { wall } = opts;
  if (opts.screen) {                             // (a part of it alone, cols x rows of its pixels, s0..s1 x
    const { cols, rows, s0: a0, s1: a1, y0: b0, y1: b1, x } = opts.screen;   // y0..y1 at x: the info terminal's screen)
    const m = quadMesh([at(side(a0), b0, x), at(side(a1), b0, x), at(side(a1), b1, x), at(side(a0), b1, x)], mat);
    const u0 = cols[0] / t.w; const u1 = cols[1] / t.w; const v0 = 1 - rows[1] / t.h; const v1 = 1 - rows[0] / t.h;
    m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v1], 2));
    g.add(m);
    return g;
  }
  if (opts.half) {                               // (its columns half.cols [from, to) alone, at half.x: from half.left
    const { cols, left, right, top, hide, stretch, x, lower = 0 } = opts.half;   // to half.right, half.stretch
    const h = y1 - y0 + stretch;                 // taller, its top hide rows over half.top, half.lower under that --
    y1 = top + (hide / PX) * (h / (y1 - y0)) - lower; y0 = y1 - h;   // the one-way 3D stairs' middle wall's front,
                                                 // vr/baked.js STAIR_FACE)
    const u0 = cols[0] / t.w; const u1 = (cols[1] ?? t.w) / t.w;
    if (opts.half.wall) {                        // (on a side wall instead: across, a; its columns from deep, from, to deep, to,
      const { a, from, to, cut = from } = opts.half.wall;   // cut off short of cut)
      const c0 = u0 + ((cut - from) / (to - from)) * (u1 - u0);
      const m = quadMesh([at(side(a), y0, cut), at(side(a), y0, to), at(side(a), y1, to), at(side(a), y1, cut)], mat);
      m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([c0, 0, u1, 0, u1, 1, c0, 1], 2));
      g.add(m);
      return g;
    }
    g.add(cardPart(at, side, mat, left, right, y0, y1, x, u0, u1));
    return g;
  }
  // Nearer than the wall it was drawn on: smaller, along the same lines of
  // sight from the cell's middle (so it covers what it covered there).
  const nearer = (x) => {
    const k = x / wall;
    s0 *= k; s1 *= k; y0 = EYE + (y0 - EYE) * k;
    return EYE + (y1 - EYE) * k;
  };
  // (the baked look cuts no niche for them -- but gmod02's _ASCHE's, its own: they stood inside the wall's
  // blocks; there in front of them instead, where the blocks come nearest over their height -- the user's)
  const front = () => { let x = wall; for (let k = 0; k <= 8; k++) x = Math.min(x, opts.surfaceAt(y0 + ((y1 - y0) * k) / 8)); return x; };
  if (kind === 'window') {
    g.add(card(at, side, mat, s0, s1, y0, y1, front() - 0.025));
  } else if (kind === 'alcove') {
    const x = front() - 0.20;   // standing in the niche, before the blocks
    const top = nearer(x);
    g.add(card(at, side, mat, s0, s1, y0, top, x), crossCard(at, side, mat, s0, s1, y0, top, x));
  } else if (kind === 'wall') {
    // Where the blocks come nearest over its height, a little in front.
    let x = wall;
    for (let k = 0; k <= 4; k++) x = Math.min(x, opts.surfaceAt(y0 + ((y1 - y0) * k) / 4));
    g.add(card(at, side, mat, s0, s1, y0, y1, x - 0.025));
  } else if (kind === 'stand' || kind === 'pole') {
    const x = wall - 1.3125;                     // in front of the base
    let top = nearer(x);
    if (LATHES[`${cels.set}:${name}`]?.side) {   // (turned from its side view: sideLathe)
      g.add(sideLathe(at, side, cels, name, s0 + ((s1 - s0) * (t.w / 2)) / t.w, x, (s1 - s0) / t.w, LATHES[`${cels.set}:${name}`]));
      return g;
    }
    if (LATHES[`${cels.set}:${name}`]) {         // (turned from its picture: latheMesh)
      g.add(latheMesh(at, side, t, s0, s1, y0, top, x, { ...cels.cel(name, record), pal: cels.pal }, LATHES[`${cels.set}:${name}`]));
      return g;
    }
    if (kind === 'pole') { y0 = 0; top = opts.height; }   // floor to ceiling
    if (POLES[`${cels.set}:${name}`]) g.add(poleMesh(at, side, (s0 + s1) / 2, x, top, cels.pal, POLES[`${cels.set}:${name}`]));
    else g.add(card(at, side, mat, s0, s1, y0, top, x), crossCard(at, side, mat, s0, s1, y0, top, x));
  } else if (kind === 'box') {
    // Measured off its side view (SNACK.R, beside you one cell ahead at
    // full size: columns 237..290, rows 0..99, the sign rows 0..16): about
    // 2.5 m along the wall, its face 1 m out from it, above the base (from
    // 0.5 m) up to the sector stripe, the SNACKBAR sign over it; its back
    // on the blocks' fronts, not the wall behind them.
    const front = wall - 1.0;
    const k = front / wall;
    const c = (s0 + s1) / 2; s0 = c + (s0 - c) * k; s1 = c + (s1 - c) * k;
    const bottom = 0.5; const top = opts.stripe;
    // Its front corners round (as SNACK.R shows them): the picture's outer
    // columns carried round a quarter circle onto the side.
    const R = 0.12; const W = s1 - s0;
    g.add(cardPart(at, side, mat, s0 + R, s1 - R, bottom, top, front, R / W, 1 - R / W));
    const ARC = 6;
    const arc = (left, i) => {                    // i 0 (on the front) .. ARC (on the side)
      const th = (i / ARC) * Math.PI / 2;
      const ds = R - R * Math.sin(th);
      return { s: left ? s0 + ds : s1 - ds, x: front + R - R * Math.cos(th), u: left ? ds / W : 1 - ds / W };
    };
    const uvQuad = (pts, uvs, m) => {
      const q = quadMesh(pts, m);
      q.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2));
      return q;
    };
    for (const left of [true, false]) {
      for (let i = 0; i < ARC; i++) {
        const p = arc(left, i); const q = arc(left, i + 1);
        g.add(uvQuad([at(side(p.s), bottom, p.x), at(side(q.s), bottom, q.x), at(side(q.s), top, q.x), at(side(p.s), top, p.x)],
          [[p.u, 0], [q.u, 0], [q.u, 1], [p.u, 1]], mat));
      }
    }
    const edge = sideMaterial(t.tex);
    // Its sides, band by band of height, back to the blocks' surface there
    // -- across a groove straight from the block below to the one above, not
    // into the gap -- and a few millimetres short of it (ending in it, they
    // flickered with the blocks); from behind the round corner.
    const ys = [bottom, ...opts.bands.filter((y) => y > bottom && y < top), top];
    const SHORT = 0.003;
    const face = (y, up) => {
      const x = opts.surfaceAt(y + (up ? 1e-3 : -1e-3));
      return Math.max(front + R, (x < wall - 1e-6 ? x : opts.surfaceAt(y + (up ? -1e-3 : 1e-3))) - SHORT);
    };
    const sideFront = front + R; const depth = wall - sideFront;
    const sideUv = (x, y) => [(x - sideFront) / depth, (y - bottom) / (top - bottom)];
    for (let i = 0; i + 1 < ys.length; i++) {
      const ya = ys[i]; const yb = ys[i + 1];
      const groove = opts.surfaceAt((ya + yb) / 2) >= wall - 1e-6;
      const xa = groove ? face(ya, false) : face(ya, true); const xb = groove ? face(yb, true) : face(yb, false);
      for (const sv of [s0, s1]) {
        g.add(uvQuad([at(side(sv), ya, sideFront), at(side(sv), ya, xa), at(side(sv), yb, xb), at(side(sv), yb, sideFront)],
          [sideUv(sideFront, ya), sideUv(xa, ya), sideUv(xb, yb), sideUv(sideFront, yb)], edge));
      }
    }
    // Its top and bottom: round at the front as the corners, back to the blocks.
    const lid = (y, x) => {
      const ring = [];
      for (let i = ARC; i >= 0; i--) ring.push(arc(true, i));
      for (let i = 0; i <= ARC; i++) ring.push(arc(false, i));
      ring.push({ s: s1, x }, { s: s0, x });
      const cs = (s0 + s1) / 2; const cx = (front + x) / 2;
      const pos = [];
      for (let i = 0; i < ring.length; i++) {
        const p = ring[i]; const q = ring[(i + 1) % ring.length];
        pos.push(...at(side(cs), y, cx), ...at(side(p.s), y, p.x), ...at(side(q.s), y, q.x));
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0.3), 2));
      const m = new THREE.Mesh(geo, edge); m.frustumCulled = false;
      return m;
    };
    g.add(lid(top, face(top, false)), lid(bottom, face(bottom, true)));
    // The sign.
    const w = (s1 - s0) * 0.9; const sc = (s0 + s1) / 2;
    g.add(card(at, side, signMaterial(cels.pal), sc - w / 2, sc + w / 2, top, top + 0.4375, front - 0.0125));
  }
  return g;
}

/**
 * gmod02's `_AQUA` remade (the user's), from its base up:  so far the base -- a block 2 m along the wall, 0.30..0.45 m
 * (the lower wall block's foot, block #2, at 0.40 m, and 5 cm under it), and its copy under the sector strip, its front over the
 * base's; each on into the wall to its back, its front's two vertical edges chamfered -- 30 cm along the front, at 45 degrees to it -- its front's middle
 * 1.4 m 10 cm further out, the 1 m either side angled out to it; centred on the segment; the wall's greys.
 */
const AQUA_PLATE = { w: 2.0, h: 0.25, out: 0.70, chamfer: 0.30, chamferAngle: 45, middle: { w: 0.6, out: 0.10 }, top: 15, front: 13, chamfers: 12, sides: 11, under: 8,
  bands: [12, 9, 113, 7] };   // (a little darker; its faces round, sides and front, in four bands, top down: greys, a dark bronze -- the user's; not 14)
const AQUA = { plates: [{ ...AQUA_PLATE, y0: 0.30, h: 0.15, wallAt: [0.35, 0.50], bands: [...AQUA_PLATE.bands].reverse() },   // (its bands
  // the other way up: the dark at its top -- the user's)   // (the base: 15 cm -- the user's; its wall taken
  // where it was before it moved 5 cm down -- the base block's slope under 0.35 m, nearer, pushed it out)
  { ...AQUA_PLATE, y0: 3.198 - 0.30, h: 0.15, frontOf: 0 }],              // (its copy, 15 cm, 15 cm under the sector strip)
  back: { w: 2.0, d: 0.05, deep: 1.0, post: 0, frame: { w: 0.05, d: 0.15, front: 7, sides: 7 }, top: 0.02, clear: 0.001, forward: [0.13, 0.20], segments: 10,   // (the back plate between them,
    bends: [0, -0.36, -0.55, -0.62, -0.67, -0.67, -0.61, -0.54, -0.42, -0.25, 0],   // 10 segments up, its 11 edges' moves: bowed back
    // (frozen -- the user's: the purple's foot -0.25, the red's -0.42, the dark blue's -0.36, the yellow's -0.54, the orange's -0.55, the light blue's -0.61)
    front: 7, sides: 7, backFace: 7, light: null },   // (all of it the base plate's top band's colour -- the user's; no light: [92, 87, 79] once)
  glass: { colour: 0xa8dce0, opacity: 0.05, edge: null,   // (both lights the top's colour now -- the user's)   // (its edges' stripes off -- the user's: { w: 0.03, colour: 0xe8f6f8, opacity: 0.2 } they were)
    glow: [225, 212, 182], glowTop: [225, 212, 182],
    grille: null, rings: null },   // (the top light's grille, the
    // base light's rings -- the user's)   // (glow: inside, the base's top and the
  // top plate's underside a little light -- the user's)   // (the aquarium's glass: 3 cm in from the plates' edges)
  // (its sludge: four layers -- `density` per m,
  // marched in `steps` of `step` m: aquaSludge)
  // (foot to top: orange, red, a thin milky white -- the yellow gone, the two taller: the user's; each a step lighter than it shows, the filtering deepens it -- filled to
  // `fill` of its height; `mix` each boundary's blend, foot up; seen through the glass in blocks -- `pixel` screen pixels, or
  // `pixelM` metres of the tank's own (the user's: 4 cm): the original's pixels; the layers mixed where they meet; its bubbles
  // still, faint and clear -- the user's)
  sludge: { layers: [88, 81, 38], thickness: [0.2, 0.2, 0],   // (the liquid a light tint, its colours mostly the algae's -- the user's; [1, 1, 0.12] once)
    heights: [3, 3, 1], fill: 6 / 7, surface: 0.2, pixel: 1, pixelM: 0.02, mix: [0.48, 0.06], density: 1.6, step: 0.06, steps: 60,   /* (6 cm a step up close too -- 3 once, the low-detail one's 6 then: the tanks' frame time halved, the user's, 2026-12-31) */
    still: true, drift: { amp: 0.08, speed: 0.12 }, bubbleGlow: 0.7, bubbleRim: [255, 244, 200], bubbleSharp: 1.5, bubbleKeep: 1.0, bubbleFill: 0.4, clear: 0.01, topFree: false,   // (clear: no bubble nearer the glass or plates)
    filter: 2.4, lift: 0.3, haze: 0, glow: 0.2 },   // (filter: how strongly a layer stops the colours it hasn't; haze: all
    // of them a little; glow: its own light, added)
  // (its slush, the algae: horizontal layers floating in it at `at` (shares of its height), each `thick` m, broken into
  // patches -- `cover` the share of it the noise leaves -- light grey, not too thick: the user's; `at` shares of the liquid)
  slush: { at: [0.119,0.1388,0.1517,0.175,0.1948,0.2147,0.2252,0.2462,0.2625,0.2893,0.3068,0.3185,0.3477,0.3663,0.3803,0.399,0.4118,0.4293,0.4538,0.4667,0.4877,0.5063,0.5227,0.546,0.5647,0.588,0.602,0.623,0.6393,0.6603,0.6767,0.693,0.7198,0.7385,0.7548,0.7723,0.7863,0.8038,0.8225,0.8388,0.8657,0.8797],
    thick: 0.04, cover: 0.6, density: 2.4, colours: [85, 78], vary: 0.3, glow: 0.4, drift: 0.01,
    extra: [{ at: 0.988, under: 0.0, thick: 0.05, cover: 0.7, density: 2.5, colour: 85 },   // (orange, just under the surface, 10 cm -- thick each way -- the user's)
      { at: 0.0, thick: 0.18, cover: 0.9, density: 3.5, colour: 85 },
      // (and ten yellow, at random heights, strong yellow to medium: 90..94 -- the user's)
      { at: 0.209, thick: 0.04, cover: 0.6, density: 2.4, colour: 92 },
      { at: 0.251, thick: 0.04, cover: 0.6, density: 2.4, colour: 93 },
      { at: 0.307, thick: 0.04, cover: 0.6, density: 2.4, colour: 94 },
      { at: 0.408, thick: 0.04, cover: 0.6, density: 2.4, colour: 90 },
      { at: 0.477, thick: 0.04, cover: 0.6, density: 2.4, colour: 94 },
      { at: 0.537, thick: 0.04, cover: 0.6, density: 2.4, colour: 93 },
      { at: 0.608, thick: 0.04, cover: 0.6, density: 2.4, colour: 91 },
      { at: 0.682, thick: 0.04, cover: 0.6, density: 2.4, colour: 91 },
      { at: 0.812, thick: 0.04, cover: 0.6, density: 2.4, colour: 90 },
      { at: 0.871, thick: 0.04, cover: 0.6, density: 2.4, colour: 92 },
      // (and ten more yellow in the bottom 20 %, closest round 10 % -- the user's)
      ...[[0.025, 91], [0.05, 93], [0.07, 90], [0.085, 94], [0.095, 92], [0.105, 91], [0.115, 93], [0.13, 90], [0.15, 94], [0.18, 92]]
        .map(([at, colour]) => ({ at, thick: 0.04, cover: 0.6, density: 2.4, colour })),
      // (and twenty red in the top half, 50 .. 97 %, the reds 74..78 -- the user's)
      ...[[0.506, 75], [0.531, 74], [0.548, 78], [0.572, 78], [0.595, 78], [0.622, 74], [0.649, 74], [0.669, 78], [0.696, 78], [0.714, 75], [0.747, 78], [0.776, 78], [0.793, 74], [0.824, 74], [0.839, 75], [0.858, 75], [0.886, 78], [0.905, 75], [0.925, 78], [0.959, 76]]
        .map(([at, colour]) => ({ at, thick: 0.04, cover: 0.6, density: 2.4, colour }))] } };   // (and a thick one on the bottom: heavier algae piled up)   // (orange at the foot to red,
    // each layer lighter or darker -- the user's; dark grey 12 once)   // (2 cm each, darker, thinner -- the user's; none at the yellow's foot nor the red's top, all
    // under the top layer)
// (their colours then, bottom up: 40 olive, 62 dark blue, 81 orange, 102 teal, 120 brown, 6 black, 50 light blue, 92 yellow,
// 74 red, 109 purple -- the names the edges went by)
// (a plate's outline from above -- aquaRemake's ring, (a, x) -- without its two back corners, moved `d` in: each corner
// along both its edges' inward normals, mitred; the sides still along x)
function aquaInner(ring, d) {
  const pl = ring.map(([a, x]) => [a, x]);
  let area = 0; for (let i = 0; i < pl.length; i++) { const [ai, xi] = pl[i], [aj, xj] = pl[(i + 1) % pl.length]; area += ai * xj - aj * xi; }
  const sg = Math.sign(area);
  const nrm = (p1, p2) => { const da = p2[0] - p1[0], dx = p2[1] - p1[1], L = Math.hypot(da, dx); return [-dx / L * sg, da / L * sg]; };
  return pl.slice(1, pl.length - 1).map((v, j) => { const i = j + 1;
    const n1 = nrm(pl[i - 1], v), n2 = nrm(v, pl[i + 1]); const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [v[0] + (n1[0] + n2[0]) * k, v[1] + (n1[1] + n2[1]) * k]; });
}
function aquaRemake(at, opts, pal) {
  const side = facing(at); const c = new THREE.Color(); const inner = aquaInner;
  const rgb = rgbOf(pal, c);
  const P = (a, y, x) => at(side(a), y, x);
  const pos = [], col = [];
  const tri = (q, e) => { const cc = rgb(e); for (const p3 of q) { pos.push(...P(...p3)); col.push(cc.r, cc.g, cc.b); } };
  const quad = (q, e) => { tri([q[0], q[1], q[2]], e); tri([q[0], q[2], q[3]], e); };
  const rings = [];   // (each plate's outline from above: the glass follows the base's)
  let glassMesh = null, sludgeMesh = null, edgeMesh = null;
  // (each plate's front `out` m out of the wall's surface there -- the nearest it comes -- or, `frontOf`, that plate's:
  // seen from above, the two the same -- the user's)
  const front = (B) => { const [r0, r1] = B.wallAt ?? [B.y0, B.y0 + B.h];   // (`wallAt`: the heights its wall is taken at)
    return Math.min(...[r0, (r0 + r1) / 2, r1].map((y) => opts.surfaceAt(y))) - B.out; };
  for (const B of AQUA.plates) {
  const y0 = B.y0, y1 = B.y0 + B.h;
  const X = [B.frontOf !== undefined ? front(AQUA.plates[B.frontOf]) : front(B), AQUA.back?.deep ? opts.wall + 0.03 + AQUA.back.deep : opts.wall],
    A = [-B.w / 2, B.w / 2], Y = [y0, y1];   // (back into the room behind the wall, deep, or to the wall's back)
  // (its outline from above -- (a, x): the front's two corners cut off, `chamfer` m along the front, the cut's face at
  // `chamferAngle` degrees to the front -- 45 the same both ways; more, further back along the side)
  const ch = Math.min(B.chamfer ?? 0, (A[1] - A[0]) / 2);
  const chx = Math.min(ch * Math.tan(((B.chamferAngle ?? 45) * Math.PI) / 180), X[1] - X[0]);
  // (and its front's middle, `middle.w` wide, `middle.out` further out: the front's faces either side of it run out to
  // it from the corners' chamfers, angled -- a second chamfer, as it looks (the user's); each [a, x, the face from
  // this point on: 0 side, 1 chamfer, 2 front, 3 the angled front])
  const M = B.middle; const mo = M ? M.out : 0, mw = M ? M.w / 2 : 0;
  const ring = [[A[0], X[1], 0], [A[0], X[0] + chx, 1], [A[0] + ch, X[0], M ? 3 : 2],
    ...(M ? [[-mw, X[0] - mo, 2], [mw, X[0] - mo, 3]] : []),
    [A[1] - ch, X[0], 1], [A[1], X[0] + chx, 0], [A[1], X[1], -1]];
  const faceE = [B.sides, B.chamfers, B.front, B.angled ?? B.chamfers];
  rings.push(ring);
  for (let k = 0; k < ring.length - 1; k++) {
    const [p, q] = [ring[k], ring[k + 1]];
    if (B.bands && p[2] >= 0) {   // (its faces round -- the sides, the chamfers, the angled ones, the middle -- in horizontal bands, top
      const nb = B.bands.length;   // down: the user's)
      B.bands.forEach((e, j) => { const yt = Y[1] - ((Y[1] - Y[0]) * j) / nb, yb = Y[1] - ((Y[1] - Y[0]) * (j + 1)) / nb;
        quad([[p[0], yb, p[1]], [q[0], yb, q[1]], [q[0], yt, q[1]], [p[0], yt, p[1]]], e); });
    } else quad([[p[0], Y[0], p[1]], [q[0], Y[0], q[1]], [q[0], Y[1], q[1]], [p[0], Y[1], p[1]]], faceE[p[2]]);
  }
  const hub = [(A[0] + A[1]) / 2, X[1]];   // (the top and the underside: fans from its back's middle -- the outline,
  for (let k = 0; k < ring.length - 1; k++) {   // its notches shallow, seen whole from there)
    const [p, q] = [ring[k], ring[k + 1]];
    tri([[hub[0], Y[1], hub[1]], [p[0], Y[1], p[1]], [q[0], Y[1], q[1]]], B.top);
    tri([[hub[0], Y[0], hub[1]], [q[0], Y[0], q[1]], [p[0], Y[0], p[1]]], B.under);
  }
  }
  // the back plate: from the base's top to the top plate's foot, along the wall, `d` deep, leaning
  const K = AQUA.back; if (K) {
    const lo = AQUA.plates[0].y0 + AQUA.plates[0].h, hi = AQUA.plates[1].y0, n = K.segments;
    const ys = Array.from({ length: n + 1 }, (_, k) => lo + ((hi - lo) * k) / n);   // (its segments' edges, foot to top)
    // (straight, leaning -- the user's: its top against the wall under the top plate, where the wall comes nearest in its
    // last `top` m; its foot out along the base just as far as the line up to the top then misses the wall all the way,
    // and `clear` more; then all of it `forward` -- [its foot, its top] -- out; and each edge between its segments moved
    // `bends[k]` m more out (- back toward the wall))
    let xt = Infinity; for (let y = hi - K.top; y <= hi + 1e-9; y += 0.005) xt = Math.min(xt, opts.surfaceAt(y));
    let xf = Infinity;
    for (let y = lo; y < hi - K.top; y += 0.005) { const t = (y - lo) / (hi - lo); xf = Math.min(xf, (opts.surfaceAt(y) - xt * t) / (1 - t)); }
    xf -= K.clear;
    const fwd = (t) => (K.forward?.[0] ?? 0) * (1 - t) + (K.forward?.[1] ?? 0) * t;
    const room = K.deep ? opts.wall + 0.03 + K.deep : null;   // (deep: the room behind the wall's cut -- corridor.py AQUA_ROOM --
    // its back that far behind the wall's back, the back plate standing on it, vertical: the user's)
    const bowed = ys.map((y, k) => { const t = (y - lo) / (hi - lo); return xf + (xt - xf) * t - fwd(t) - (K.bends?.[k] ?? 0); });
    const back = ys.map((y, k) => room ?? bowed[k]);
    // (the frame: two posts, `frame.w` wide at its ends -- their fronts the bowed plate's that was, `frame.d` out of its
    // line -- on back into the wall to the back plate in the room: the user's)
    const Fr = K.frame; if (Fr && room) for (const [A0, A1] of [[-K.w / 2, -K.w / 2 + Fr.w], [K.w / 2 - Fr.w, K.w / 2]]) {
      const xb2 = room - K.d;   // (to the back plate's face)
      for (let k = 0; k < n; k++) {
        const [ya, yb] = [ys[k], ys[k + 1]]; const [fa, fb] = [bowed[k] - Fr.d, bowed[k + 1] - Fr.d];
        quad([[A0, ya, fa], [A1, ya, fa], [A1, yb, fb], [A0, yb, fb]], Fr.front);                  // (its face)
        quad([[A0, ya, xb2], [A0, ya, fa], [A0, yb, fb], [A0, yb, xb2]], Fr.sides);                 // (its sides, back to the plate)
        quad([[A1, ya, fa], [A1, ya, xb2], [A1, yb, xb2], [A1, yb, fb]], Fr.sides);
      }
    }
    // (of it two posts only, `post` m wide at its two ends -- the frame's, the user's; glass between them: below)
    const parts = K.post ? [[-K.w / 2, -K.w / 2 + K.post], [K.w / 2 - K.post, K.w / 2]] : [[-K.w / 2, K.w / 2]];
    for (const [A0, A1] of parts) {
    for (let k = 0; k < n; k++) {
      const [ya, yb] = [ys[k], ys[k + 1]]; const [fa, fb] = [back[k] - K.d, back[k + 1] - K.d]; const [ba, bb] = [back[k], back[k + 1]];
      const e = K.colours?.[k % K.colours.length] ?? K.front;
      if (K.light) {   // (its face a light, behind the sludge -- the user's: lit through, the layers colourful and clear)
        const cc = new THREE.Color().setRGB(...K.light.map((v) => v / 255), THREE.SRGBColorSpace);
        for (const p3 of [[A0, ya, fa], [A1, ya, fa], [A1, yb, fb], [A0, ya, fa], [A1, yb, fb], [A0, yb, fb]]) { pos.push(...P(...p3)); col.push(cc.r, cc.g, cc.b); }
      } else quad([[A0, ya, fa], [A1, ya, fa], [A1, yb, fb], [A0, yb, fb]], e);             // (its face)
      quad([[A0, ya, ba], [A0, ya, fa], [A0, yb, fb], [A0, yb, bb]], K.sides);                // (its ends)
      quad([[A1, ya, fa], [A1, ya, ba], [A1, yb, bb], [A1, yb, fb]], K.sides);
      quad([[A1, ya, ba], [A0, ya, ba], [A0, yb, bb], [A1, yb, bb]], K.backFace ?? K.sides);   // (its back)
    }
    const [b0, f0, b1, f1] = [back[0], back[0] - K.d, back[n], back[n] - K.d];   // (its top and its foot)
    quad([[A0, ys[0], b0], [A1, ys[0], b0], [A1, ys[0], f0], [A0, ys[0], f0]], K.sides);
    quad([[A0, ys[n], f1], [A1, ys[n], f1], [A1, ys[n], b1], [A0, ys[n], b1]], K.sides);
    }
    // the glass, closing it: a slab as thick as the frame's posts are wide -- its outer face the plates' outline itself,
    // its inner that outline moved in, mitred (the user's) -- round the corners' chamfers, the angled faces, the middle,
    // from the base's top to the top plate's foot; its sides at the outline's ends, back to the posts' fronts (or the
    // back plate's face)
    const G = AQUA.glass; if (G) {
      const t = Fr?.w ?? 0.03;
      const fr = inner(rings[0], 0), fi = inner(rings[0], t);
      const sideTo = (k) => (Fr && room ? bowed[k] - Fr.d : back[k] - K.d);
      const gp = [];
      const gq = (q) => { for (const j of [0, 1, 2, 0, 2, 3]) gp.push(...P(...q[j])); };
      for (const L of [fr, fi]) {
        for (let k = 0; k < L.length - 1; k++) {
          const [p, q] = [L[k], L[k + 1]];
          gq([[p[0], lo, p[1]], [q[0], lo, q[1]], [q[0], hi, q[1]], [p[0], hi, p[1]]]);
        }
        for (const [a, x] of [L[0], L[L.length - 1]]) for (let k = 0; k < n; k++)   // (its two sides)
          gq([[a, ys[k], x], [a, ys[k], sideTo(k)], [a, ys[k + 1], sideTo(k + 1)], [a, ys[k + 1], x]]);
      }
      if (K.post) for (let k = 0; k < n; k++) {   // (its back, between the posts: the back plate's face's line, bowed)
        const [aL2, aR2] = [fi[0][0], fi[fi.length - 1][0]];
        gq([[aL2, ys[k], back[k] - K.d], [aR2, ys[k], back[k] - K.d], [aR2, ys[k + 1], back[k + 1] - K.d], [aL2, ys[k + 1], back[k + 1] - K.d]]);
      }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
      if (!aquaGlass) {
        aquaGlass = new THREE.MeshBasicMaterial({ color: G.colour, transparent: true, opacity: G.opacity, depthWrite: false, side: THREE.DoubleSide });
        // (both faces in one pass -- one faint colour, the same in either order: three.js's two, transparent and double-sided,
        // flagged it for a new program look-up at each, every frame -- 2026-12-31, its garbage most of the frame's)
        aquaGlass.forceSinglePass = true;
      }
      glassMesh = new THREE.Mesh(gg, aquaGlass); glassMesh.renderOrder = 2;
      // (brighter where its panes meet -- the user's: a stripe down each of its six vertical edges, the front's four bends
      // and where the sides meet the front, half on each pane either side, `edge.w` wide)
      if (G.edge) {
        const ep = []; const eq = (q) => { for (const j of [0, 1, 2, 0, 2, 3]) ep.push(...P(...q[j])); };
        const hw = G.edge.w / 2;
        fr.forEach(([a, x], k) => {
          const dirs = [];
          if (k > 0) dirs.push([fr[k - 1][0] - a, fr[k - 1][1] - x]); else dirs.push([0, 1]);   // (the side pane: back)
          if (k < fr.length - 1) dirs.push([fr[k + 1][0] - a, fr[k + 1][1] - x]); else dirs.push([0, 1]);
          for (const [da, dx] of dirs) { const L = Math.hypot(da, dx); const ua = da / L * hw, ux = dx / L * hw;
            eq([[a, lo, x], [a + ua, lo, x + ux], [a + ua, hi, x + ux], [a, hi, x]]); }
        });
        const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3));
        if (!aquaEdge) {
          aquaEdge = new THREE.MeshBasicMaterial({ color: G.edge.colour, transparent: true, opacity: G.edge.opacity, depthWrite: false,
            side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
        }
        edgeMesh = new THREE.Mesh(eg, aquaEdge); edgeMesh.renderOrder = 3;
      }
      // (inside it the base's top and the top plate's underside glowing a little -- the user's: a light panel each, over
      // the glass's outline from above, a millimetre in)
      if (G.glow) {
        const glowCol = (g) => new THREE.Color().setRGB(...g.map((v) => v / 255), THREE.SRGBColorSpace);
        const fan = (y, up) => { const cc = glowCol(up ? (G.glowTop ?? G.glow) : G.glow); const hub = [(fi[0][0] + fi[fi.length - 1][0]) / 2, (back[0] - K.d + back[n] - K.d) / 2];
          const ringIn = [...fi, [fi[fi.length - 1][0], (up ? back[n] : back[0]) - K.d], [fi[0][0], (up ? back[n] : back[0]) - K.d]];
          for (let k = 0; k < ringIn.length; k++) { const p = ringIn[k], q = ringIn[(k + 1) % ringIn.length];
            for (const p3 of (up ? [[hub[0], y, hub[1]], [q[0], y, q[1]], [p[0], y, p[1]]] : [[hub[0], y, hub[1]], [p[0], y, p[1]], [q[0], y, q[1]]])) { pos.push(...P(...p3)); col.push(cc.r, cc.g, cc.b); } } };
        fan(lo + 0.001, false); fan(hi - 0.001, true);
        // (patterns on them -- the user's: under the top a light grille, a grid of dark lines; on the base rings, inset
        // copies of its outline; each a millimetre off its light, in the tank's outline from above)
        const poly = (up) => [...fi, [fi[fi.length - 1][0], (up ? back[n] : back[0]) - K.d], [fi[0][0], (up ? back[n] : back[0]) - K.d]];
        const put = (pts, y, e) => { const cc = rgb(e); for (const [a, x] of pts) { pos.push(...P(a, y, x)); col.push(cc.r, cc.g, cc.b); } };
        const inPoly = (pl, a, x) => { let c2 = false; for (let i2 = 0, j2 = pl.length - 1; i2 < pl.length; j2 = i2++) {
          const [ai, xi] = pl[i2], [aj, xj] = pl[j2]; if ((xi > x) !== (xj > x) && a < ((aj - ai) * (x - xi)) / (xj - xi) + ai) c2 = !c2; } return c2; };
        const Gr = G.grille; if (Gr) {   // (the grille: lines along and across, `step` apart, `w` wide -- in 1 cm pieces, kept inside)
          const pl = poly(true), y = hi - 0.002, sq = 0.01;
          const as = pl.map((p2) => p2[0]), xs2 = pl.map((p2) => p2[1]);
          const [a0, a1, x0b, x1b] = [Math.min(...as), Math.max(...as), Math.min(...xs2), Math.max(...xs2)];
          for (let a = a0; a < a1; a += sq) for (let x = x0b; x < x1b; x += sq) {
            const ac = a + sq / 2, xc = x + sq / 2; if (!inPoly(pl, ac, xc)) continue;
            const onA = Math.abs(((ac - a0) % Gr.step) - Gr.step / 2) > Gr.step / 2 - Gr.w / 2, onX = Math.abs(((xc - x0b) % Gr.step) - Gr.step / 2) > Gr.step / 2 - Gr.w / 2;
            if (onA || onX) put([[a, x], [a + sq, x + sq], [a + sq, x], [a, x], [a, x + sq], [a + sq, x + sq]], y, Gr.colour);
          }
        }
        const Rg = G.rings; if (Rg) {   // (the rings: its outline inset `at` m each, `w` wide)
          const pl = poly(false), y = lo + 0.002;
          let area = 0; for (let i2 = 0; i2 < pl.length; i2++) { const [ai, xi] = pl[i2], [aj, xj] = pl[(i2 + 1) % pl.length]; area += ai * xj - aj * xi; }
          const sg = Math.sign(area);
          const inset = (d) => pl.map((v, i2) => {   // (each corner moved in along both its edges' inward normals: mitred)
            const pv = pl[(i2 - 1 + pl.length) % pl.length], nx2 = pl[(i2 + 1) % pl.length];
            const nrm = (p1, p2) => { const da = p2[0] - p1[0], dx = p2[1] - p1[1], L = Math.hypot(da, dx); return [-dx / L * sg, da / L * sg]; };
            const n1 = nrm(pv, v), n2 = nrm(v, nx2); const k2 = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
            return [v[0] + (n1[0] + n2[0]) * k2, v[1] + (n1[1] + n2[1]) * k2]; });
          for (const d of Rg.at) { const pa = inset(d), pb2 = inset(d + Rg.w);
            for (let i2 = 0; i2 < pl.length; i2++) { const j2 = (i2 + 1) % pl.length;
              put([pa[i2], pa[j2], pb2[j2], pa[i2], pb2[j2], pb2[i2]], y, Rg.colour); } }
        }
      }
    }
    // the sludge: the glass's inside filled -- a mesh of its shape, its shader marching each view ray through it
    // (aquaSludge): layers by height, their boundaries wavy, swirls of noise in them, bubbles rising (the user's)
    const S2 = AQUA.sludge; if (S2 && G) {
      const fr = inner(rings[0], (K.frame?.w ?? 0.03) + 0.002);
      sludgeMesh = aquaSludge(P, fr, ys, back.map((b) => b - K.d - 0.002), pal, S2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, poleMaterial()));
  if (sludgeMesh) grp.add(sludgeMesh);
  if (glassMesh) grp.add(glassMesh);
  if (edgeMesh) grp.add(edgeMesh);
  return grp;
}
let aquaGlass = null, aquaEdge = null;   // (the aquarium's glass, its edges' stripes: one material each)


/**
 * The aquarium's sludge: the volume inside its glass -- `fr` the glass's front from above, (a, x) from side to side;
 * `ys` heights, `bx` the back plate's face at each -- as a mesh of that shape, drawn both sides, its shader marching
 * each view ray through it from where it enters (its exit faces dropped: the point just before them inside): in the
 * aquarium's own frame (a along, y up, x toward the wall -- P's), the colour and thickness of the layer at that
 * height -- `layers` palette entries, foot to top, their boundaries wavy and drifting -- swirls of noise in them, a
 * bright line where two meet, bubbles rising from the base (ray-sphere, moved here each frame).
 */
const SLUDGE_BUBBLES = 32;
const SLUDGE_LOD = 5, SLUDGE_PROFILE = 160;   // (m: a tank further off than that the low-detail one -- the user's; 9 m once, 5 since 2026-12-31: the full one the frame's biggest cost)
/** The sludge's noise lattice, 128 a side, repeating: sh(i) of the shader (its hash of the corner) at each, a byte --
 *  made once, shared by every tank (the shader's `sn`). */
let sludgeNoise = null;
function SLUDGE_NOISE() {
  if (sludgeNoise) return sludgeNoise;
  const N = 128, d = new Uint8Array(N * N * N);
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
    const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; d[o] = Math.round((h - Math.floor(h)) * 255);
  }
  const t = new THREE.Data3DTexture(d, N, N, N);
  t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.unpackAlignment = 1;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.generateMipmaps = false;
  t.needsUpdate = true;
  return (sludgeNoise = t);
}
// (the sludge's sn, GLSL: its value noise from SLUDGE_NOISE's lattice -- the tank's march and its slush field alike)
const SLUDGE_SN = `float sn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return texture(sNoise, (i + f + 0.5) * ${(1 / 128).toFixed(7)}).r; }`;

/** The slush's patches worked out once a frame, not at every step of every pixel's march (the user's, 2026-12-31: three
 *  noise look-ups a layer within reach, 84 layers, the other half of a tank's time): for each layer (a tile each, in an
 *  atlas) its wave's offset (r) and its patches' value (g) over the tank's floor plan, every SLUDGE_FIELD_RES m -- the
 *  same sums of sn as the march had, read back between the samples. One field for every tank alike (their plan, their
 *  layers: the key), drawn before the frame where one was drawn the frame before (updateSludgeFields). */
const SLUDGE_FIELD_RES = 0.0125;
/** The near tanks' blocks (sludgeAtlas in aquaSludge): each tank's, drawn before a frame it was near in the one before. */
const sludgeAtlases = new Set();
let sludgeFrame = 0;   // (updateSludgeFields' count: an atlas drawn for this frame has it)
const sludgeFields = new Map();
const FIELD_T0 = typeof performance !== 'undefined' ? performance.now() : 0;
function sludgeField(x0, x1, z0, z1, keys, drift) {
  const key = [x0, x1, z0, z1].map((v) => v.toFixed(3)).join(',') + `|${keys.join(',')}|${drift}`;
  if (sludgeFields.has(key)) return sludgeFields.get(key);
  const R = SLUDGE_FIELD_RES, tx = Math.ceil((x1 - x0) / R) + 2, tz = Math.ceil((z1 - z0) / R) + 2, n = keys.length;
  const cols = Math.ceil(Math.sqrt(n * tz / tx)), rows = Math.ceil(n / cols), W = cols * tx, H = rows * tz;
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  rt.texture.wrapS = rt.texture.wrapT = THREE.ClampToEdgeWrapping;
  const ox = x0 - R, oz = z0 - R;   // (a sample's margin round the plan: read between them to its edge)
  const mat = new THREE.ShaderMaterial({
    uniforms: { sNoise: { value: SLUDGE_NOISE() }, sTime: { value: 0 }, sK: { value: keys.map(Number) } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform highp sampler3D sNoise; uniform float sTime; uniform float sK[${n}];
      ${SLUDGE_SN}
      void main() {
        vec2 px = floor(gl_FragCoord.xy), tile = floor(px / vec2(${tx}.0, ${tz}.0));
        int j = int(tile.y) * ${cols} + int(tile.x);
        if (j >= ${n}) { gl_FragColor = vec4(0.0); return; }
        vec2 ij = px - tile * vec2(${tx}.0, ${tz}.0);
        float x = ${ox.toFixed(5)} + (ij.x + 0.5) * ${R.toFixed(5)}, z = ${oz.toFixed(5)} + (ij.y + 0.5) * ${R.toFixed(5)};
        float fj = sK[j];
        float yOff = 0.025 * (sn(vec3(x * 1.7, z * 1.7, fj * 3.1)) - 0.5);
        float pn = sn(vec3(x * 2.6 + fj * 5.3 + sTime * ${drift.toFixed(3)}, z * 2.6, fj * 1.7)) * 0.65
                 + sn(vec3(x * 7.0, z * 7.0, fj * 2.3 + sTime * ${drift.toFixed(3)})) * 0.35;
        gl_FragColor = vec4(yOff, pn, 0.0, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(quad);
  const f = { rt, mat, scene, cam: new THREE.Camera(), used: true,
    A: new THREE.Vector4(ox, oz, 1 / R, cols), B: new THREE.Vector4(tx, tz, 1 / W, 1 / H) };
  sludgeFields.set(key, f);
  return f;
}
/** Each slush field a tank drew with the frame before drawn anew, for this one -- vr/main.js, before the frame's render
 *  (and at the warm-up's, so its program is made at the load). Out of the headset's own drawing: its own target. */
export function updateSludgeFields(renderer, camera) {
  sludgeFrame++;
  let any = false; for (const f of sludgeFields.values()) if (f.used) { any = true; break; }
  for (const a of sludgeAtlases) if (a.want) { any = true; break; }
  if (!any) return;
  const rt0 = renderer.getRenderTarget(), xr = renderer.xr.enabled, reset = renderer.info.autoReset;
  renderer.xr.enabled = false; renderer.info.autoReset = false;
  const t = (performance.now() - FIELD_T0) / 1000;
  for (const f of sludgeFields.values()) {
    if (!f.used) continue;
    f.used = false; f.mat.uniforms.sTime.value = t;
    renderer.setRenderTarget(f.rt); renderer.render(f.scene, f.cam);
  }
  // (then the near tanks' blocks, from the eyes as they are for this frame -- after the fields: they read them)
  let cams = null;
  for (const a of sludgeAtlases) {
    if (!a.want || !camera) continue;
    if (!cams) { if (xr && renderer.xr.isPresenting) { renderer.xr.updateCamera(camera); cams = renderer.xr.getCamera().cameras; } else { camera.updateMatrixWorld(); cams = [camera]; } }
    a.want = false; a.stamp = sludgeFrame; a.prep(cams);
    renderer.setRenderTarget(a.rt); renderer.render(a.scene, a.cam);
  }
  renderer.setRenderTarget(rt0); renderer.xr.enabled = xr; renderer.info.autoReset = reset;
}
/** Which eye `camera` is of the headset's (0 left, 1 right) -- 0 off the headset. */
function eyeIndex(renderer, camera) {
  if (!renderer.xr.isPresenting) return 0;
  const i = renderer.xr.getCamera().cameras.indexOf(camera); return i > 0 ? 1 : 0;
}
function aquaSludge(P, fr, ys, bx, pal, S) {
  // (its algae layers, each its own: the regular ones -- at, from colours[0] at the foot to colours[1] at the top, each a
  // random share lighter or darker, vary -- and the extra ones, each its own place, thickness, cover, density, colour)
  const SLUSH = (() => { const Sl = AQUA.slush; if (!Sl) return { n: 0, at: [0], cols: [new THREE.Color()], thick: [0], cover: [0], dens: [0] };
    const colOf = (e) => new THREE.Color().setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace);
    const [ca, cb] = (Sl.colours ?? [Sl.colour, Sl.colour]).map(colOf); const r2 = (k) => ((Math.sin(k * 91.7 + 3.1) * 43758.5) % 1 + 1) % 1;
    const L = { at: [], cols: [], thick: [], cover: [], dens: [] };
    Sl.at.forEach((h, k) => { L.at.push(h); L.cols.push(ca.clone().lerp(cb, Math.min(1, h / (Sl.at[Sl.at.length - 1] || 1))).multiplyScalar(1 + (Sl.vary ?? 0) * (2 * r2(k + 1) - 1)));
      L.thick.push(Sl.thick); L.cover.push(Sl.cover); L.dens.push(Sl.density); });
    for (const x of Sl.extra ?? []) { L.at.push(x.at); L.cols.push(colOf(x.colour)); L.thick.push(x.thick); L.cover.push(x.cover); L.dens.push(x.density); }
    return { n: L.at.length, ...L }; })();
  const n = ys.length - 1, lo = ys[0], hi = ys[n];
  // (an extra layer with `under`: its top edge that far under the surface -- its middle put there by its thickness,
  // each way `thick` m: so a thicker one grows down, not out of the liquid)
  { const H = (hi - lo) * (S.fill ?? 1), base = SLUSH.n - (AQUA.slush?.extra?.length ?? 0);
    (AQUA.slush?.extra ?? []).forEach((x, i) => { if (x.under != null) SLUSH.at[base + i] = 1 - (x.under + x.thick) / H; }); }
  // (sorted by height, each its own number kept for its patches' noise (sSlushK): a step looks only at those within reach
  // of it -- found by halving, then on up -- not at every one of them, a hundred, at every step: with many tanks in
  // view the frame rate fell, the user's. The same picture)
  { const order = SLUSH.at.map((_, k) => k).sort((a, b) => SLUSH.at[a] - SLUSH.at[b]);
    for (const f of ['at', 'cols', 'thick', 'cover', 'dens']) SLUSH[f] = order.map((k) => SLUSH[f][k]);
    SLUSH.key = order; SLUSH.reach = Math.max(0, ...SLUSH.thick) + 0.03; }
  // (and its average by height, for the low-detail one: at each of SLUDGE_PROFILE heights from foot to surface, the
  // layers' colour and density as their patches cover them on the whole -- their stripes and colours, not their patches)
  const PROFILE = (() => { const H = (hi - lo) * (S.fill ?? 1), out = [];
    for (let i = 0; i < SLUDGE_PROFILE; i++) { const y = (i / (SLUDGE_PROFILE - 1)) * H; let w = 0, d = 0; const c = new THREE.Color(0, 0, 0);
      for (let j = 0; j < SLUSH.n; j++) { const t = SLUSH.thick[j], x = Math.abs(y - SLUSH.at[j] * H); if (x >= t) continue;
        const u = 1 - x / t, band = u * u * (3 - 2 * u), wj = band * SLUSH.cover[j];   // (smoothstep(t, 0, x); its patches' share)
        w += wj; d += wj * SLUSH.dens[j]; c.r += wj * SLUSH.cols[j].r; c.g += wj * SLUSH.cols[j].g; c.b += wj * SLUSH.cols[j].b; }
      out.push(new THREE.Vector4(w > 0 ? c.r / w : 0, w > 0 ? c.g / w : 0, w > 0 ? c.b / w : 0, d)); }
    return out; })();
  // (its mesh: the front, its sides, the back plate's face, its top and foot)
  const pos = []; const q4 = (q) => { for (const j of [0, 1, 2, 0, 2, 3]) pos.push(...P(...q[j])); };
  for (let k = 0; k < fr.length - 1; k++) { const [p, q] = [fr[k], fr[k + 1]]; q4([[p[0], lo, p[1]], [q[0], lo, q[1]], [q[0], hi, q[1]], [p[0], hi, p[1]]]); }
  const [aL, xL] = fr[0], [aR, xR] = fr[fr.length - 1];
  for (let k = 0; k < n; k++) {
    q4([[aL, ys[k], xL], [aL, ys[k], bx[k]], [aL, ys[k + 1], bx[k + 1]], [aL, ys[k + 1], xL]]);
    q4([[aR, ys[k], xR], [aR, ys[k], bx[k]], [aR, ys[k + 1], bx[k + 1]], [aR, ys[k + 1], xR]]);
    q4([[aL, ys[k], bx[k]], [aR, ys[k], bx[k]], [aR, ys[k + 1], bx[k + 1]], [aL, ys[k + 1], bx[k + 1]]]);
  }
  for (const [y, b] of [[lo, bx[0]], [hi, bx[n]]]) for (let k = 0; k < fr.length - 1; k++) {
    const [p, q] = [fr[k], fr[k + 1]];
    pos.push(...P(p[0], y, p[1]), ...P(q[0], y, q[1]), ...P(q[0], y, b), ...P(p[0], y, p[1]), ...P(q[0], y, b), ...P(p[0], y, b));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  // (its frame: P is affine -- origin and three axes -- so the world to it a matrix)
  const o = new THREE.Vector3(...P(0, 0, 0));
  const ax = (a, y, x) => new THREE.Vector3(...P(a, y, x)).sub(o);
  const toWorld = new THREE.Matrix4().makeBasis(ax(1, 0, 0), ax(0, 1, 0), ax(0, 0, 1)).setPosition(o);
  const col = (e) => new THREE.Color().setRGB(pal[e * 3] / 255, pal[e * 3 + 1] / 255, pal[e * 3 + 2] / 255, THREE.SRGBColorSpace);
  // (its slush's field: shared by every tank of this plan and these layers -- sludgeField)
  const field = SLUSH.n && AQUA.slush ? (() => { const zs = [...fr.map((p) => p[1]), ...bx];
    return sludgeField(aL, aR, Math.min(...zs), Math.max(...zs), SLUSH.key, AQUA.slush.drift ?? 0); })() : null;
  // (convex, its liquid -- the front's plan bending outward, z >= frontX(x) with the slopes rising, the back's
  // profile inward, z <= backX(y) with them falling, x within the front's points: then a ray is in it once, its span
  // where it is the planes' -- each segment's line, the slabs -- worked out once a pixel (sludgeSpan), not tested at
  // each step: inside() two loops, 7 and 15 rounds, at every one of the march's steps. Otherwise tested as before)
  const convex = (() => {
    const sl = []; for (let k = 0; k + 1 < fr.length; k++) { const da = fr[k + 1][0] - fr[k][0]; if (da <= 0) return false; sl.push((fr[k + 1][1] - fr[k][1]) / da); }
    for (let k = 0; k + 1 < sl.length; k++) if (sl[k + 1] < sl[k] - 1e-9) return false;
    for (let k = 0; k + 2 <= n; k++) if (bx[k + 2] - bx[k + 1] > bx[k + 1] - bx[k] + 1e-9) return false;
    return aL >= fr[0][0] - 1e-9 && aR <= fr[fr.length - 1][0] + 1e-9 && hi > lo;
  })();
  // (its blocks' atlas -- sludgeAtlas: a texel each 2 cm block of the front (by x and y, and in z: a column of the glass
  // slanted crosses into the cells beside the one at its middle, up to one either way at a slope of 1) and of either
  // side (by z and y), each eye a row of them; the filter's in one texture, the glow's in another, drawn together)
  const PM = S.pixelM || 0, cellOf = (v) => Math.floor(v / PM);
  const AT = PM ? (() => { const zs = [...fr.map((p) => p[1]), ...bx];
    const L = [cellOf(aL), cellOf(lo), cellOf(Math.min(...zs))], N = [cellOf(aR) - L[0] + 1, cellOf(hi) - L[1] + 1, cellOf(Math.max(...zs)) - L[2] + 1];
    return { L, N, W: 3 * N[0] + 2 * N[2] }; })() : null;   // (the front's columns three texels each: its cells in z, the middle one's and either side)
  const U = {
    sConvex: { value: convex ? 1 : 0 },
    sEye: { value: 0 }, sEyes: { value: [new THREE.Vector3(), new THREE.Vector3()] }, sAtlas: { value: null }, sAtlasG: { value: null },
    sAtlasL: { value: AT ? new THREE.Vector3(...AT.L) : new THREE.Vector3() }, sAtlasN: { value: AT ? new THREE.Vector4(...AT.N, AT.W) : new THREE.Vector4() },
    sToLocal: { value: toWorld.clone().invert() }, sTime: { value: 0 }, sCamObj: { value: new THREE.Vector3() },
    sObjFromClip: { value: new THREE.Matrix4() }, sViewport: { value: new THREE.Vector4(0, 0, 1, 1) },
    sFrontA: { value: fr.map((p) => p[0]).concat(Array(8 - fr.length).fill(1e3)) }, sFrontX: { value: fr.map((p) => p[1]).concat(Array(8 - fr.length).fill(0)) },
    sFrontN: { value: fr.length }, sBack: { value: bx.concat(Array(16 - bx.length).fill(bx[n])) }, sBackN: { value: n },
    sLo: { value: lo }, sHi: { value: hi }, sTop: { value: lo + (hi - lo) * (S.fill ?? 1) }, sAL: { value: aL }, sAR: { value: aR },
    sLayers: { value: S.layers.map(col) }, sDensity: { value: S.density }, sLayerD: { value: S.layers.map((_, k) => S.thickness?.[k] ?? 1) }, sMix: { value: S.layers.slice(1).map((_, k) => (Array.isArray(S.mix) ? S.mix[k] : S.mix)) }, sSlushAt: { value: SLUSH.at }, sSlushCols: { value: SLUSH.cols }, sSlushT: { value: SLUSH.thick }, sSlushC: { value: SLUSH.cover }, sSlushD: { value: SLUSH.dens }, sSlushK: { value: SLUSH.key.map(Number) }, sProfile: { value: PROFILE }, sLayerH: { value: (() => { const h = S.layers.map((_, k) => S.heights?.[k] ?? 1); const t = h.reduce((a, b) => a + b, 0); return h.map((v) => v / t); })() }, sBubbles: { value: Array.from({ length: SLUDGE_BUBBLES }, () => new THREE.Vector4(0, -9, 0, 0)) },
    sNoise: { value: SLUDGE_NOISE() },
    sField: { value: field?.rt.texture ?? null }, sFieldA: { value: field?.A ?? new THREE.Vector4(0, 0, 1, 1) }, sFieldB: { value: field?.B ?? new THREE.Vector4(1, 1, 1, 1) },
  };
  // (its bubbles: rising from the base's vents, wobbling, slowing as they go; in its frame -- a, y, x, radius)
  const rnd = (k) => ((Math.sin(k * 127.1) * 43758.5453) % 1 + 1) % 1;
  const bubbles = Array.from({ length: SLUDGE_BUBBLES }, (_, k) => ({
    a: aL + 0.15 + (aR - aL - 0.3) * rnd(k + 1), x: 0, phase: rnd(k + 7) ** 1.15, speed: 0.03 + 0.03 * rnd(k + 3), r: 0.105 + 0.295 * rnd(k + 5) }));   // (21..80 cm across -- the largest 80, 60 once: the user's;
  // a few more of them low down -- their heights' share to the 1.15 (squared once: too many there) -- slow: the user's)
  // (two passes -- the user's: its colour a filter, not a cover: (0) the background multiplied by what the sludge lets
  // through, per channel -- each layer passing its own colour, stopping the rest; then (1) its own glow added)
  // (lo: the low-detail one, for a tank further off than SLUDGE_LOD -- no algae layers, its steps twice as long: the
  // user's, the frame rate with rows of them in view)
  // (the shaders' parts: the uniforms and helpers; the march, a ray from pe along rd -- its filter and glow, as the
  // two passes draw them; the tank's own pass and its blocks' (sludgeAtlas) alike)
  const SLUDGE_DECL = `uniform mat4 sToLocal; uniform float sTime; uniform vec3 sCamObj; uniform mat4 sObjFromClip; uniform vec4 sViewport;
      uniform float sFrontA[8]; uniform float sFrontX[8]; uniform int sFrontN; uniform float sBack[16]; uniform int sBackN;
      uniform float sLo; uniform float sHi; uniform float sTop; uniform float sAL; uniform float sAR; uniform vec3 sLayers[${S.layers.length}];
      uniform float sDensity; uniform float sLayerD[${S.layers.length}]; uniform float sLayerH[${S.layers.length}]; uniform float sMix[${S.layers.length - 1}];
      uniform float sSlushAt[${SLUSH.n}]; uniform vec3 sSlushCols[${SLUSH.n}]; uniform float sSlushT[${SLUSH.n}]; uniform float sSlushC[${SLUSH.n}]; uniform float sSlushD[${SLUSH.n}]; uniform float sSlushK[${SLUSH.n}]; uniform vec4 sProfile[${SLUDGE_PROFILE}]; uniform vec4 sBubbles[${SLUDGE_BUBBLES}];
      float sh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      // (its value noise read from sNoise -- SLUDGE_NOISE: the lattice's values a texture, its eight corners one
      // trilinear look-up at the smoothed position; before, eight sines a call, six to eight calls a step, 132 steps:
      // a tank close by 80 ms a frame of the GPU's for two eyes, the user's friend's headset dipping)
      uniform highp sampler3D sNoise;
      ${SLUDGE_SN}
      // (the slush's wave and patches, layer j at (x, z) of its plan: its field -- sludgeField, drawn once a frame)
      uniform sampler2D sField; uniform vec4 sFieldA; uniform vec4 sFieldB;
      vec2 slushAt(int j, float x, float z) {
        float tj = float(j); vec2 tile = vec2(mod(tj, sFieldA.w), floor(tj / sFieldA.w)) * sFieldB.xy;
        vec2 p = clamp((vec2(x, z) - sFieldA.xy) * sFieldA.z, vec2(0.5), sFieldB.xy - 0.5);
        return texture(sField, (tile + p) * sFieldB.zw).xy; }
      float frontX(float a) { float x = sFrontX[0];
        for (int k = 0; k < 7; k++) { if (k + 1 >= sFrontN) break;
          if (a >= sFrontA[k] && a <= sFrontA[k + 1]) x = mix(sFrontX[k], sFrontX[k + 1], (a - sFrontA[k]) / max(1e-5, sFrontA[k + 1] - sFrontA[k])); }
        return x; }
      float backX(float y) { float t = clamp((y - sLo) / (sHi - sLo), 0.0, 1.0) * float(sBackN); int k = int(min(floor(t), float(sBackN - 1)));
        float b0 = sBack[0], b1 = sBack[1]; for (int j = 0; j < 15; j++) { if (j == k) { b0 = sBack[j]; b1 = sBack[j + 1]; } }
        return mix(b0, b1, t - float(k)); }
      bool inside(vec3 q) { return q.y >= sLo && q.y <= sTop && q.x >= sAL && q.x <= sAR && q.z >= frontX(q.x) && q.z <= backX(q.y); }
      // (the span of the ray o + d t in it, the liquid convex -- sConvex: each plane n.q <= c cuts it once)
      uniform int sConvex;
      void sClip(inout vec2 sp, vec3 nn, float c, vec3 o, vec3 d) { float dn = dot(nn, d), r = c - dot(nn, o);
        if (abs(dn) < 1e-9) { if (r < 0.0) sp = vec2(1.0, 0.0); } else if (dn > 0.0) sp.y = min(sp.y, r / dn); else sp.x = max(sp.x, r / dn); }
      vec2 sludgeSpan(vec3 o, vec3 d) {
        vec2 sp = vec2(-1e9, 1e9);
        sClip(sp, vec3(0.0, 1.0, 0.0), sTop, o, d); sClip(sp, vec3(0.0, -1.0, 0.0), -sLo, o, d);
        sClip(sp, vec3(1.0, 0.0, 0.0), sAR, o, d); sClip(sp, vec3(-1.0, 0.0, 0.0), -sAL, o, d);
        for (int k = 0; k < 7; k++) { if (k + 1 >= sFrontN) break;   // (z >= X_k + m (x - A_k): m x - z <= m A_k - X_k)
          float m = (sFrontX[k + 1] - sFrontX[k]) / (sFrontA[k + 1] - sFrontA[k]);
          sClip(sp, vec3(m, 0.0, -1.0), m * sFrontA[k] - sFrontX[k], o, d); }
        float bh = (sHi - sLo) / float(sBackN);
        for (int j = 0; j < 15; j++) { if (j >= sBackN) break;   // (z <= B_j + m (y - y_j): z - m y <= B_j - m y_j)
          float m = (sBack[j + 1] - sBack[j]) / bh;
          sClip(sp, vec3(0.0, -m, 1.0), sBack[j] - m * (sLo + bh * float(j)), o, d); }
        return sp; }
`;
  const SLUDGE_MARCH = (lo) => `
      void sMarch(vec3 pe, vec3 rd, out vec3 T, out vec3 acc, out float sheen) {
        // (the nearest bubble along the ray)
        float tb = 1e9, te = 1e9; vec3 nb = vec3(0.0);   // (the nearest bubble: where the ray enters it, leaves it)
        for (int k = 0; k < ${SLUDGE_BUBBLES}; k++) { vec4 b = sBubbles[k]; vec3 oc = pe - b.xyz; float bb = dot(oc, rd); float c = dot(oc, oc) - b.w * b.w;
          float h = bb * bb - c; if (h > 0.0) { float t = -bb - sqrt(h); if (t > 0.0 && t < tb) { tb = t; te = -bb + sqrt(h); nb = normalize(oc + rd * t); } } }
        acc = vec3(0.0); T = vec3(1.0); float ds = ${S.step.toFixed(3)}; bool bubbled = false;
        // (the liquid's surface, sTop -- air above it: the user's -- a sheen where the ray crosses it, the more at a
        // grazing angle, as water's: a straight bright line seen from just below it)
        float tS = abs(rd.y) > 1e-4 ? (sTop - pe.y) / rd.y : -1.0;
        vec3 qS = pe + rd * tS;
        bool hitS = tS > 0.0 && qS.x >= sAL && qS.x <= sAR && qS.z >= frontX(qS.x) && qS.z <= backX(qS.y);
        sheen = hitS ? ${(S.surface ?? 0).toFixed(2)} * (0.08 + 0.92 * pow(1.0 - abs(rd.y), 6.0)) : 0.0;
        bool entered = false;
        // (convex: from its first step in it to its last -- the same steps as tested, none outside visited)
        int s0 = 0; float tEnd = 1e9;
        if (sConvex == 1) { vec2 sp = sludgeSpan(pe, rd); sp.x = max(sp.x, 0.0);
          if (sp.x > sp.y) s0 = ${S.steps + 12}; else { s0 = int(ceil(sp.x / ds - 0.5)); tEnd = sp.y; } }
        for (int s = s0; s < ${S.steps + 12}; s++) {
          float t = (float(s) + 0.5) * ds; vec3 q = pe + rd * t;
          if (sConvex == 1) { if (t > tEnd) break; }
          else if (!inside(q)) { if (entered) break; continue; }
          entered = true;
          if (!bubbled && t >= tb) { bubbled = true;                 // (a bubble: its rim bright, its middle clear)
            float rim = pow(1.0 - abs(dot(nb, rd)), ${S.bubbleSharp.toFixed(1)});   // (its border bright and coloured -- the user's)
            rim *= smoothstep(-0.2, 0.9, nb.y);   // (white along its top, none along its foot: lit from above -- the user's)
            acc += T * vec3(${S.bubbleRim.map((v) => (v / 255).toFixed(3)).join(', ')}) * rim * ${S.bubbleGlow.toFixed(2)};
            T *= ${S.bubbleKeep.toFixed(2)}; }
          float inB = (t >= tb && t <= te) ? ${S.bubbleFill.toFixed(2)} : 1.0;   // (inside it less sludge: clearer -- some kept, so not
          // darker than the glowing liquid round it -- the user's)
          float h = (q.y - sLo) / (sTop - sLo);   // (its share of the liquid's height: up to its surface, sTop)
          float w = 0.035 * (sn(vec3(q.x * 1.3, q.z * 1.3, sTime * 0.05)) - 0.5) + 0.02 * sin(q.x * 2.1 + sTime * 0.2)
                  + 0.05 * (sn(q * vec3(4.0, 2.0, 4.0) + vec3(sTime * 0.03, 0.0, 0.0)) - 0.5);   // (wavy, wispy boundaries)
          // (the layers' shares of the height -- heights: the top one half the others -- as a layer index L, 0..n)
          float hh = clamp(h + w, 0.0, 0.9999); float L = 0.0; float acc0 = 0.0;
          for (int j = 0; j < ${S.layers.length}; j++) { float sz = sLayerH[j]; if (hh >= acc0 && hh < acc0 + sz) L = float(j) + (hh - acc0) / sz; acc0 += sz; }
          L = clamp(L, 0.0, ${S.layers.length}.0 - 0.001); float fl = fract(L);
          // (the layers mixed where they meet: each blended into the next over \`mix\` of a layer -- the user's)
          float Lm = clamp(L - 0.5, 0.0, ${S.layers.length}.0 - 1.001); int j0 = int(Lm);
          float mx = sMix[0]; for (int j = 0; j < ${S.layers.length - 1}; j++) if (j == j0) mx = sMix[j];   // (each boundary its own)
          float tm = smoothstep(0.5 - mx, 0.5 + mx, fract(Lm));
          vec3 c0 = sLayers[0], c1 = sLayers[0]; float d0 = sLayerD[0], d1 = sLayerD[0];
          for (int j = 0; j < ${S.layers.length}; j++) { if (j == j0) { c0 = sLayers[j]; d0 = sLayerD[j]; } if (j == j0 + 1) { c1 = sLayers[j]; d1 = sLayerD[j]; } }
          if (L < 0.5) { c1 = c0; d1 = d0; }
          vec3 c = mix(c0, c1, tm); float dl = mix(d0, d1, tm);
          float swirl = sn(q * 3.0 + vec3(0.0, sTime * 0.03, sTime * 0.02)) * 0.6 + sn(q * 7.0 - vec3(sTime * 0.04)) * 0.4;
          float sigma = sDensity * dl * (0.6 + 0.8 * swirl) * (1.0 + 0.8 * (1.0 - h)) * inB;   // (denser low down; each layer its own)
          float edge = 0.5 * smoothstep(0.08, 0.0, min(fl, 1.0 - fl));                  // (where two meet: a softer bright line)
          float slushW = 0.0;
          ${SLUSH.n && lo ? `{   // (low detail: the slush's average at this height, from the table -- its stripes, no patches)
            float fi = clamp(h, 0.0, 1.0) * ${SLUDGE_PROFILE - 1}.0; int i0 = int(floor(fi)); int i1 = min(i0 + 1, ${SLUDGE_PROFILE - 1});
            vec4 pr = mix(sProfile[i0], sProfile[i1], fi - float(i0)); float sd = pr.a;
            if (sd > 0.0) { float wgt = sd / (sigma + sd + 1e-4); c = mix(c, pr.rgb, wgt); sigma += sd; slushW = wgt; }
          }` : ''}
          ${SLUSH.n && !lo ? `{   // (the slush: thin layers floating, broken into patches -- thick, murky)
            float slush = 0.0, slushD = 0.0; vec3 scol = vec3(0.0);
            // (the first within reach below it, by halving the sorted heights; then up while still within reach)
            float yFrom = (q.y - ${SLUSH.reach.toFixed(3)} - sLo) / (sTop - sLo);
            int j0 = 0, j1 = ${SLUSH.n};
            for (int it = 0; it < 9; it++) { if (j0 >= j1) break; int jm = (j0 + j1) / 2; if (sSlushAt[jm] < yFrom) j0 = jm + 1; else j1 = jm; }
            for (int j = j0; j < ${SLUSH.n}; j++) {
              float yj0 = sLo + (sTop - sLo) * sSlushAt[j];
              if (yj0 > q.y + ${SLUSH.reach.toFixed(3)}) break;                   // (the rest higher still: none)
              if (abs(q.y - yj0) >= sSlushT[j] + 0.0125) continue;   // (its wave at most 1.25 cm off: beyond that its band 0)
              vec2 fd = slushAt(j, q.x, q.z);                                 // (its wave and patches here: its field)
              float yj = yj0 + fd.x;
              float band = smoothstep(sSlushT[j], 0.0, abs(q.y - yj));
              if (band <= 0.0) continue;                                      // (none here: its patches not worked out)
              float pn = fd.y;
              float wj = band * smoothstep(1.0 - sSlushC[j], 1.0 - sSlushC[j] + 0.12, pn);
              slush += wj; scol += wj * sSlushCols[j]; slushD += wj * sSlushD[j];   // (each layer its own colour, thickness, cover, density)
            }
            float sd = slushD;
            if (sd > 0.0) { float wgt = sd / (sigma + sd + 1e-4); c = mix(c, scol / slush, wgt); sigma += sd; slushW = wgt; }
          }` : ''}
          vec3 emit = c * (0.75 + 0.5 * swirl) * (1.0 + slushW * ${(AQUA.slush?.glow ?? 0).toFixed(2)}) + edge * 0.35 * vec3(1.0, 0.9, 0.7);   // (the slush its own glow)
          // (each channel stopped by how little of it the colour has -- a red layer lets red through, stops the rest)
          vec3 cf = mix(c, vec3(1.0), ${S.lift.toFixed(2)});   // (the filter's colour a little toward white: vivid, not dusky)
          vec3 absorb = sigma * (${S.filter.toFixed(2)} * (vec3(1.0) - cf) + ${S.haze.toFixed(3)});
          vec3 pass = exp(-absorb * ds);
          acc += T * (1.0 - exp(-sigma * ds)) * emit * ${S.glow.toFixed(2)}; T *= pass;
          if (max(T.r, max(T.g, T.b)) < 0.01) break;
        }
      }
      void sOut(vec3 pe, vec3 rd, out vec3 filt, out vec3 glow) { vec3 T, acc; float sheen; sMarch(pe, rd, T, acc, sheen);
        filt = T * (1.0 - 0.5 * sheen); glow = acc + sheen * vec3(0.9, 0.93, 0.95); }
`;
  // (a pixel of the tank's own pass: its block's filter and glow from the atlas -- false where its face has none there)
  const SLUDGE_READ = `
      uniform highp sampler2D sAtlas; uniform highp sampler2D sAtlasG; uniform int sEye; uniform vec3 sAtlasL; uniform vec4 sAtlasN;
      bool sAtlasRead(vec3 p, out vec3 filt, out vec3 glow) {
        float M = ${PM.toFixed(4)}; int nx = int(sAtlasN.x), ny = int(sAtlasN.y), nz = int(sAtlasN.z), w = int(sAtlasN.w);
        int iy = int(floor(p.y / M) - sAtlasL.y), col;
        if (abs(p.x - sAL) < 1e-3) col = 3 * nx + int(floor(p.z / M) - sAtlasL.z);
        else if (abs(p.x - sAR) < 1e-3) col = 3 * nx + nz + int(floor(p.z / M) - sAtlasL.z);
        else if (p.z <= frontX(p.x) + 1e-3) { float cx = floor(p.x / M);
          int k = int(floor(p.z / M) - floor(frontX(clamp((cx + 0.5) * M, sAL, sAR)) / M)) + 1;
          if (k < 0 || k > 2) return false;
          col = 3 * int(cx - sAtlasL.x) + k; }
        else return false;
        if (col < 0 || col >= w || iy < 0 || iy >= ny) return false;
        ivec2 at = ivec2(col, iy + sEye * ny);
        filt = texelFetch(sAtlas, at, 0).rgb; glow = texelFetch(sAtlasG, at, 0).rgb; return true; }
`;
  // (the atlas's own pass: each texel its block's ray, from that eye to the block's middle -- the front's at the glass's
  // depth there, a side's in its cell -- marched once; a side only if that eye is beyond it, else it is never seen)
  const ATLAS_FRAG = `layout(location = 0) out highp vec4 gFilt; layout(location = 1) out highp vec4 gGlow;
      uniform vec3 sEyes[2]; uniform vec3 sAtlasL; uniform vec4 sAtlasN;
      ${SLUDGE_DECL}${SLUDGE_MARCH(false)}
      void main() {
        float M = ${PM.toFixed(4)}; int nx = int(sAtlasN.x), ny = int(sAtlasN.y), nz = int(sAtlasN.z), w = int(sAtlasN.w);
        ivec2 px = ivec2(gl_FragCoord.xy); int col = px.x, eye = px.y >= ny ? 1 : 0, iy = px.y - eye * ny;
        gFilt = vec4(1.0); gGlow = vec4(0.0);
        vec3 ro = (sToLocal * vec4(sEyes[eye], 1.0)).xyz;
        float y = (float(iy) + sAtlasL.y + 0.5) * M; vec3 pb;
        if (col < 3 * nx) { int ix = col / 3, k = col - 3 * ix; float x = (float(ix) + sAtlasL.x + 0.5) * M;
          float iz = floor(frontX(clamp(x, sAL, sAR)) / M) + float(k - 1);
          // (a cell the glass does not pass through in this column: none of its pixels -- the front's depth at the
          // column's ends, and its middle, against the cell's)
          float xl = clamp(x - 0.5 * M, sAL, sAR), xr = clamp(x + 0.5 * M, sAL, sAR);
          float fl = frontX(xl), fr = frontX(xr), fm = frontX(clamp(x, sAL, sAR));
          if (min(fl, min(fr, fm)) > (iz + 1.0) * M + 1e-4 || max(fl, max(fr, fm)) < iz * M - 1e-4) return;
          pb = vec3(x, y, (iz + 0.5) * M); }
        else { col -= 2 * nx; int sd = col < nx + nz ? 0 : 1;
          if ((sd == 0 && ro.x >= sAL) || (sd == 1 && ro.x <= sAR)) return;
          float xs = sd == 0 ? sAL : sAR; pb = vec3((floor(xs / M) + 0.5) * M, y, (float(col - nx - sd * nz) + sAtlasL.z + 0.5) * M); }
        vec3 rd = normalize(pb - ro); vec3 pe = ro + rd * (max(dot(pb - ro, rd), 0.0) - 0.25);
        vec3 filt, glow; sOut(pe, rd, filt, glow);
        gFilt = vec4(filt, 1.0); gGlow = vec4(glow, 1.0);
      }`;
  const makeMat = (mode, lo = false, atlas = false) => {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: mode === 0 ? THREE.ZeroFactor : THREE.OneFactor, blendDst: mode === 0 ? THREE.SrcColorFactor : THREE.OneFactor });
  mat.forceSinglePass = true;   // (both faces in one pass: its blending, a multiply and an add, the same in any order -- three.js's two passes, transparent and double-sided, flagged its program for a new look-up twice a draw, every frame: the user's friend's headset dipping)
  mat.customProgramCacheKey = () => `aquaSludge${mode}${lo ? 'lo' : ''}${atlas ? 'atlas' : ''}`;   // (its own program each: the same onBeforeCompile's text once
  // shared them -- the glow pass drew what the sludge lets through, added: white where it was clearest)
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    before?.call(mat, shader, renderer);
    Object.assign(shader.uniforms, U);
    shader.vertexShader = 'varying vec3 vSObj;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSObj = transformed;');
    shader.fragmentShader = 'varying vec3 vSObj;\n' + SLUDGE_DECL + SLUDGE_MARCH(lo) + (atlas ? SLUDGE_READ : '')
      + '\n' + shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
      {
        vec3 ro = (sToLocal * vec4(sCamObj, 1.0)).xyz; vec3 pe = (sToLocal * vec4(vSObj, 1.0)).xyz;   // (in its object's frame: P's)
        // (pixelated -- the user's: its ray through the middle of this pixel's block, from the eye (sObjFromClip: the screen
        // to its frame) -- each block one colour; marched from a little before where this face is along it, so a block
        // across the glass's seams is the same either side of them -- the face's own derivatives were not, there)
        vec2 bcen = (floor((gl_FragCoord.xy - sViewport.xy) / ${S.pixel.toFixed(1)}) + 0.5) * ${S.pixel.toFixed(1)};
        vec4 cp = sObjFromClip * vec4(bcen / sViewport.zw * 2.0 - 1.0, 0.5, 1.0);
        vec3 pb = (sToLocal * vec4(cp.xyz / cp.w, 1.0)).xyz;
        ${S.pixelM ? `pb = (floor(pe / ${S.pixelM.toFixed(3)}) + 0.5) * ${S.pixelM.toFixed(3)};   // (pixelM: the blocks the tank's own, a grid of
        // that many metres -- the ray to the middle of the cell the face is in: real pixels, larger as you come nearer)` : ''}
        vec3 rd = normalize(pe - ro);
        if (inside(pe - rd * 0.004)) discard;                    // (an exit face: the entry draws it)
        vec3 pf = pe;                                            // (the face's point: its block in the atlas)
        rd = normalize(pb - ro); pe = ro + rd * (max(dot(pe - ro, rd), 0.0) - 0.25);   // (25 cm before it: then into it)
        vec3 filt, glow;
        ${atlas ? 'if (!sAtlasRead(pf, filt, glow)) sOut(pe, rd, filt, glow);   // (its block worked out once this frame: sludgeAtlas)' : 'sOut(pe, rd, filt, glow);'}
        gl_FragColor = vec4(${mode === 0 ? 'filt' : 'glow'}, 1.0);
      }`);
  };
  // (the corridor's fade with distance: the glow, added, toward nothing, the filter, multiplied, toward letting all
  // through -- a far tank's glow added grey over a near one, the far ones grey, the user's)
  return fogToward(mat, mode === 0 ? 'vec3(1.0)' : 'vec3(0.0)'); };
  const mesh = new THREE.Mesh(g, makeMat(0)); mesh.renderOrder = 1; mesh.frustumCulled = false; mesh.userData.sludge = true; mesh.userData.U = U;
  // (its glow right after its own filter, not after every tank's: the tanks far to near, each its filter then its glow --
  // a near one's filter over a far one's glow too. All glows last, a row of tanks along a wall had the far ones' glow
  // added over the near one, undimmed, the user's. The same order, the same place: three.js's sort by distance, then
  // by id -- the glow made after)
  const glow = new THREE.Mesh(g, makeMat(1)); glow.renderOrder = 1; glow.frustumCulled = false; mesh.add(glow);
  // (near and far: the full one, the low-detail one -- chosen each frame by how far off it is, for the next)
  const mats = { near: [mesh.material, glow.material], far: [makeMat(0, true), makeMat(1, true)], atlas: AT ? [makeMat(0, false, true), makeMat(1, false, true)] : null };
  // (its blocks' atlas: drawn before the frame where the tank was near the frame before -- updateSludgeFields --
  // its own pass then reading its pixels' blocks from it; the frame it is not there yet, each pixel marched as before)
  const atlas = AT ? (() => {
    const rt = new THREE.WebGLRenderTarget(AT.W, 2 * AT.N[1], { count: 2, type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
    const am = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: ATLAS_FRAG, depthTest: false, depthWrite: false });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), am); quad.frustumCulled = false;
    const scene = new THREE.Scene(); scene.add(quad);
    const A = { rt, scene, cam: new THREE.Camera(), want: false, stamp: -1,
      // (the eyes now, in its frame; its time)
      prep(cams) { inv.copy(mesh.matrixWorld).invert(); for (let i = 0; i < 2; i++) eyeOf(cams[Math.min(i, cams.length - 1)], U.sEyes.value[i]).applyMatrix4(inv);
        U.sTime.value = (performance.now() - t0) / 1000; } };
    sludgeAtlases.add(A); return A; })() : null;
  if (atlas) { U.sAtlas.value = atlas.rt.textures[0]; U.sAtlasG.value = atlas.rt.textures[1]; }
  // (what the load compiles besides what is drawn -- vr/main.js's warm-up: the far and atlas passes, the atlas's own --
  // so the first tank come near is no stall)
  mesh.userData.warm = [...mats.far, ...(mats.atlas ?? [])].map((m) => new THREE.Mesh(g, m)).concat(atlas ? [atlas.scene.children[0]] : []);
  const where = new THREE.Vector3(), eye = new THREE.Vector3();
  const t0 = performance.now();
  const inv = new THREE.Matrix4();
  let bubbleAt = -1;
  // (what does not change between frames worked out once: each bubble's hashes, the layers' heights, the top -- a
  // headset's frame time the tight one, no garbage per frame)
  const hashK = bubbles.map((b, k) => [0, 1, 2, 3, 4, 5].map((j) => { const x = Math.sin((k + 1) * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); }));
  const WANDER_W = [0.5, 0.3, 0.2], clearM = S.clear ?? 0.01;
  const hsB = S.heights ?? S.layers.map(() => 1), hsumB = hsB.reduce((x, y) => x + y, 0);
  const topB = lo + (hi - lo) * (S.fill ?? 1) * (S.topFree ? (hsumB - hsB[hsB.length - 1]) / hsumB : 1);
  const toFront = (aa, xx) => { let d = Infinity;                                      // (to the front's faces, from above)
    for (let j = 0; j < fr.length - 1; j++) {
      const p = fr[j], q = fr[j + 1], ux = q[0] - p[0], uz = q[1] - p[1], L2 = ux * ux + uz * uz;
      const tt = Math.max(0, Math.min(1, ((aa - p[0]) * ux + (xx - p[1]) * uz) / L2));
      const dx = aa - p[0] - tt * ux, dz = xx - p[1] - tt * uz;
      d = Math.min(d, Math.sqrt(dx * dx + dz * dz));
    } return d; };
  mesh.onBeforeRender = (renderer, scene, camera) => {
    { const far = eyeOf(camera, eye).distanceTo(mesh.getWorldPosition(where)) > SLUDGE_LOD;
      const m = far ? mats.far : atlas?.stamp === sludgeFrame && !globalThis.__sludgeAtlasOff ? mats.atlas : mats.near;   // (__sludgeAtlasOff: a test's, each pixel marched)
      if (mesh.material !== m[0]) { mesh.material = m[0]; glow.material = m[1]; }
      if (!far && atlas) atlas.want = true;                  // (its blocks drawn for the next frame)
      if (field && !far) field.used = true; }   // (its slush field drawn for the next frame)
    U.sEye.value = eyeIndex(renderer, camera);
    const t = (performance.now() - t0) / 1000; U.sTime.value = t;
    eyeOf(camera, U.sCamObj.value).applyMatrix4(inv.copy(mesh.matrixWorld).invert());   // (the eye in its frame)
    U.sObjFromClip.value.copy(inv).multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);   // (the screen to it)
    renderer.getCurrentViewport(U.sViewport.value);
    if (renderer.info.render.frame === bubbleAt) return;   // (the bubbles once a frame: a headset draws each eye in it)
    bubbleAt = renderer.info.render.frame;
    for (let k = 0; k < bubbles.length; k++) {
      const b = bubbles[k];
      const go = S.still ? 0 : t;                          // (`still`: where they are, no rise, no wobble -- the user's)
      // (`drift`: up and down slowly, each its own way -- two slow waves of its own, out of step with the rest: the user's)
      // (each its own: three waves, their speeds and starts from its own hashes -- a third to three times the base
      // speed, unrelated to the next one's)
      const Dr = S.drift, hk = hashK[k];
      let wander = 0;
      if (Dr) { for (let j = 0; j < 3; j++) wander += WANDER_W[j] * Math.sin(t * Dr.speed * (0.35 + 2.6 * hk[j]) + 6.2832 * hk[j + 3]); wander *= Dr.amp; }
      const u = Math.min(0.999, Math.max(0, ((b.phase + go * b.speed / (hi - lo)) % 1) + wander));  // (its way up, 0 the base, 1 the top)
      let r = b.r * (1.5 - u);                              // (bigger the lower: half as big again at the foot)
      // (none touching the glass, nor the plates: `clear` m off them all -- the front's distance the real one, to its
      // slanted faces; too big for where it is, smaller -- the user's)
      const m = clearM, top = topB;   // (topFree: under the top layer -- none in it: the user's -- and under the liquid's surface)
      const y = Math.min(top - r - m, Math.max(lo + r + m, lo + (top - lo) * u));
      const a = Math.min(aR - r - m, Math.max(aL + r + m, b.a + (S.still ? 0 : 0.03 * Math.sin(t * 1.7 + k))));
      const kk = Math.min(n - 1, Math.max(0, Math.floor((y - lo) / (hi - lo) * n)));
      const xb = bx[kk] + (bx[kk + 1] - bx[kk]) * ((y - lo) / (hi - lo) * n - kk) - r - m;   // (the furthest back it may be)
      let x = fr[0][1]; for (let j = 0; j < fr.length - 1; j++) if (a >= fr[j][0] && a <= fr[j + 1][0]) x = fr[j][1] + (fr[j + 1][1] - fr[j][1]) * (a - fr[j][0]) / (fr[j + 1][0] - fr[j][0]);
      const xff = x; x = xff + (xb + r + m - xff) * (0.2 + 0.6 * ((k * 0.618) % 1)) + (S.still ? 0 : 0.02 * Math.cos(t * 1.3 + k));
      while (toFront(a, x) < r + m && x < xb) x += 0.005;   // (back off the front glass)
      if (x > xb) { x = (xff + xb + r + m) / 2; r = Math.max(0.01, Math.min(r, toFront(a, x) - m, xb + r - x)); }   // (no room: smaller)
      U.sBubbles.value[k].set(a, y, x, r);
    }
  };
  return mesh;
}

const signs = new Map();
/** The snack bar's sign: "SNACKBAR" in dark red on orange, in hard pixels, in the floor's palette. */
function signMaterial(pal) {
  if (signs.has(pal)) return signs.get(pal);
  const W = 64; const H = 11;
  const ink = document.createElement('canvas'); ink.width = W; ink.height = H;
  const g = ink.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.font = 'bold 9px monospace'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillText('SNACKBAR', W / 2, H / 2 + 0.5);
  const text = g.getImageData(0, 0, W, H).data;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const out = c.getContext('2d'); const img = out.createImageData(W, H);
  const col = (i) => [pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], 255];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4;
    const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
    img.data.set(edge ? col(72) : text[o] > 110 ? col(70) : col(82), o);
  }
  out.putImageData(img, 0, 0);
  const m = new THREE.MeshBasicMaterial({ map: pixelTexture(c), side: THREE.DoubleSide });
  signs.set(pal, m);
  return m;
}

const sides = new Map();
/** A box's sides: the mean colour of its picture's first columns (the
 *  column itself, stretched, scattered its odd pixels as dashes that
 *  flickered as you moved), and as SNACK.R draws them: a dark line down
 *  the middle of the side and one across it half way up, a light strip
 *  along the round front edge. u runs back from the front, v up. */
function sideMaterial(tex) {
  if (sides.has(tex)) return sides.get(tex);
  const img = tex.image; const g = img?.getContext?.('2d');
  let rgb = [115, 77, 51];
  if (g) {
    const d = g.getImageData(0, 0, Math.min(4, img.width), img.height).data;
    let n = 0; const sum = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; n++; }
    if (n) rgb = sum.map((v) => v / n);
  }
  const W = 32; const H = 96;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const tone = (k) => `rgb(${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`;
  x.fillStyle = tone(1); x.fillRect(0, 0, W, H);
  x.fillStyle = tone(1.25); x.fillRect(0, 0, 3, H);                 // the light along the round edge
  x.fillStyle = tone(0.55); x.fillRect(W / 2 - 1, 0, 1, H);           // down the middle
  x.fillStyle = tone(1.15); x.fillRect(W / 2, 0, 1, H);
  x.fillStyle = tone(0.55); x.fillRect(0, H / 2 - 1, W, 1);           // across, half way up
  x.fillStyle = tone(1.15); x.fillRect(0, H / 2, W, 1);
  const m = new THREE.MeshBasicMaterial({ map: pixelTexture(c), side: THREE.DoubleSide });
  sides.set(tex, m);
  return m;
}

const pixelTexture = (c) => {
  return canvasTexture(c, { mag: 'nearest', min: 'nearest' });
};

