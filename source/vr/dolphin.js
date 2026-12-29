// Dolphins leaping out of the sea -- the intro's (INTRO.PC's first film: the dolphin leaps three times, docs/format.md
// *INTRO.EXE*), here before the Pier's open side (the user's). No model of the original's: built here, as the
// statues and plants are -- a body of rings along it, oval, a beak, a dorsal fin, two flippers, the flukes; dark grey
// on top, pale under it, lit from above by its vertices' colours (the rooms are drawn unlit).
import * as THREE from 'three';
import { canvasTexture } from './textures.js';

const DOLPHIN = {
  len: 2.4,                                   // m, beak to flukes, as built -- shown `size` long
  size: 3.0,                                  // m: as long as a grown bottlenose (the user's)
  // (its body along it, 0 the beak's tip .. 1 the tail: [share, half height, half width] -- the beak, the melon, the
  // belly, the narrow tail stock)
  body: [[0, 0.012, 0.012], [0.05, 0.035, 0.032], [0.09, 0.05, 0.045], [0.12, 0.10, 0.085], [0.2, 0.17, 0.14], [0.35, 0.21, 0.17],
    [0.5, 0.20, 0.16], [0.65, 0.155, 0.115], [0.8, 0.105, 0.065], [0.9, 0.08, 0.04], [0.96, 0.055, 0.028], [1, 0.035, 0.02]],   // (its tail stock deep and strong, flat from the sides -- the user's)
  top: new THREE.Color(0x3d4652), belly: new THREE.Color(0xc5cbd2), light: new THREE.Vector3(0.3, 1, 0.2).normalize(),
  // (its eyes, a bottlenose's: where along it (share), how far up the side (of its half height); the eye almond-shaped,
  // `a` long and `b` high (m, as built), its back end a little up (`tilt`, rad); round it a darker patch, `patch` times
  // as large, fading into the skin; the iris near black, brown, its pupil darker, a glint up toward the front)
  eye: { t: 0.15, up: 0.12, a: 0.024, b: 0.014, tilt: 0.18, patch: 2.3, bulge: 0.005 },
  iris: new THREE.Color(0x2a1d14), pupil: new THREE.Color(0x070605), lid: new THREE.Color(0x1e2329), glint: new THREE.Color(0xf2f5f8),
};

/** One dolphin: a mesh along +x (its beak at +len / 2), up +y; `mat` a material taking vertex colours. Its body smooth --
 *  each vertex its own normal, its colour blended from the dark back into the pale belly along a curving line (by the
 *  face, the line went in steps: the user's); its fins and flukes thin solids, their outlines a dolphin's (flat
 *  triangles they looked flat, 2D: the user's). */
export function makeDolphin(mat) {
  const D = DOLPHIN, L = D.len, pos = [], col = [], N = 28;
  const lit = (n) => 0.55 + 0.45 * Math.max(0, n.dot(D.light));
  const put = (p, c) => { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); };
  const skin = (t, s) => {   // (the body's colour at share t, s up round the ring (-1..1))
    const line = -0.15 - 0.25 * t + 0.12 * Math.sin(t * 9);   // (where round the ring the pale begins: a gentle wave)
    return D.belly.clone().lerp(D.top, THREE.MathUtils.smoothstep(s, line - 0.12, line + 0.12));
  };
  // (the body: a ring at each share, its belly a little flatter; each vertex its ellipse's normal, its colour by where
  // round the ring it is -- the line between back and belly lower toward the tail, a soft band)
  const ring = ([t, h, w]) => Array.from({ length: N }, (_, j) => {
    const a = (j / N) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), hh = (s > 0 ? h : h * 0.8) * 1.2, ww = w * 1.2;
    const p = new THREE.Vector3(L / 2 - t * L, hh * s, ww * c), n = new THREE.Vector3(0, s / hh, c / ww).normalize();
    return { p, c: skin(t, s).multiplyScalar(lit(n)) };
  });
  // (more rings: 41, between the table's -- by a curve through its points (Catmull-Rom), no corners along it)
  const B = D.body, at = (u) => { let i = 0; while (i < B.length - 2 && B[i + 1][0] < u) i++;
    const P = (k) => B[Math.max(0, Math.min(B.length - 1, k))], f = (u - B[i][0]) / (B[i + 1][0] - B[i][0]);
    const cr = (j) => { const p0 = P(i - 1)[j], p1 = P(i)[j], p2 = P(i + 1)[j], p3 = P(i + 2)[j];
      return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); };
    return [u, Math.max(0.008, cr(1)), Math.max(0.008, cr(2))]; };
  const rings = Array.from({ length: 41 }, (_, k) => ring(at(k / 40)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) {
    const a = rings[i][j], b = rings[i][(j + 1) % N], c = rings[i + 1][(j + 1) % N], d = rings[i + 1][j];
    for (const q of [a, b, c, a, c, d]) put(q.p, q.c);
  }
  // (a fin: a thin solid -- its outline `pts` in a plane (u, v), `place(u, v, w)` the point at w off it, `thick` at its
  // root, thinner out to its edge; dark, lit by its faces)
  const fin = (pts, place, thick, rootV = 0) => {
    const tri = THREE.ShapeUtils.triangulateShape(pts.map(([u, v]) => new THREE.Vector2(u, v)), []);
    const th = ([u, v]) => thick * Math.max(0.15, 1 - Math.abs(v - rootV) / 0.5);
    const face = (q, w) => q.map((pt) => place(pt[0], pt[1], w * th(pt)));
    const emit = (P) => { const n = new THREE.Vector3().crossVectors(P[1].clone().sub(P[0]), P[2].clone().sub(P[0])).normalize(), cc = D.top.clone().multiplyScalar(lit(n) * 0.9); for (const q of P) put(q, cc); };
    for (const t of tri) { const q = t.map((i) => pts[i]); emit(face(q, 0.5)); emit(face([q[0], q[2], q[1]], -0.5)); }
    for (let i = 0; i < pts.length; i++) {   // (its edge round it)
      const p0 = pts[i], p1 = pts[(i + 1) % pts.length], [a0, b0] = [place(p0[0], p0[1], 0.5 * th(p0)), place(p0[0], p0[1], -0.5 * th(p0))], [a1, b1] = [place(p1[0], p1[1], 0.5 * th(p1)), place(p1[0], p1[1], -0.5 * th(p1))];
      emit([a0, b0, b1]); emit([a0, b1, a1]);
    }
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // (the dorsal fin: in x-y, swept back, its trailing edge curved in)
  fin([[0.1, 0.22], [-0.04, 0.31], [-0.19, 0.4], [-0.26, 0.42], [-0.24, 0.35], [-0.25, 0.27], [-0.34, 0.2]], (u, v, w) => V(u, v, w), 0.06, 0.22);   // (smaller: about a third less -- the user's)
  // (the flippers: down and out, tapered, their tips swept back)
  for (const sz of [-1, 1]) fin([[0.6, 0], [0.48, 0.0], [0.28, 0.3], [0.22, 0.34], [0.3, 0.22], [0.42, 0.06]],
    (u, v, w) => V(u, -0.1 - 0.35 * v + w, sz * (0.14 + 0.62 * v)), 0.05, 0);
  // (the flukes: flat, out either side, swept back, the notch in the middle of the trailing edge)
  const tx = -L / 2 + 0.04;
  // (fuller -- deeper from front to back, thicker at the root -- and a little less wide: a strong tail, the user's)
  fin([[tx + 0.14, 0], [tx + 0.02, 0.14], [tx - 0.14, 0.3], [tx - 0.3, 0.4], [tx - 0.34, 0.37], [tx - 0.27, 0.24], [tx - 0.22, 0.1], [tx - 0.25, 0],
    [tx - 0.22, -0.1], [tx - 0.27, -0.24], [tx - 0.34, -0.37], [tx - 0.3, -0.4], [tx - 0.14, -0.3], [tx + 0.02, -0.14]], (u, v, w) => V(u, w, v), 0.08, 0);
  // (its eyes -- the user's: as a real one's, not a bead: almond-shaped, all but flush with the skin -- a dark lens a few
  // millimetres proud of it -- a little over the mouth's line behind the beak; round each a darker patch fading into the
  // skin; each patch and eye a fan of rings laid on the body's surface (its ellipse at that share), lit as the body)
  { const E = D.eye, x0 = L / 2 - E.t * L, [, h0] = at(E.t), y0 = h0 * 1.2 * E.up, ct = Math.cos(E.tilt), st = Math.sin(E.tilt);
    const surf = (x, y) => {   // (the body's surface there, z > 0: the point and its normal)
      const [t, h, w] = at(THREE.MathUtils.clamp((L / 2 - x) / L, 0, 1)), hh = (y > 0 ? h : h * 0.8) * 1.2, ww = w * 1.2;
      const s = THREE.MathUtils.clamp(y / hh, -1, 1), z = ww * Math.sqrt(1 - s * s);
      return { t, s, z, n: new THREE.Vector3(0, y / (hh * hh), z / (ww * ww)).normalize() };
    };
    // (an ellipse's fan: `a` x `b`, at ρ, φ the point lifted `lift(ρ)` off the skin, coloured `paint(ρ, u, v, here)`)
    const disc = (a, b, lift, paint, nR = 7, nA = 28) => {
      const pt = (r, k) => { const f = (k / nA) * 2 * Math.PI, u = r * Math.cos(f), v = r * Math.sin(f);
        const x = x0 - (u * a * ct - v * b * st), y = y0 + u * a * st + v * b * ct, here = surf(x, y);   // (u +: toward the tail)
        return { x, y, z: here.z + lift(r), c: paint(r, u, v, here).multiplyScalar(lit(here.n)) }; };
      const rows = Array.from({ length: nR + 1 }, (_, i) => Array.from({ length: nA }, (_, k) => pt(i / nR, k)));
      for (const side of [-1, 1]) for (let i = 0; i < nR; i++) for (let k = 0; k < nA; k++) {
        const q = [rows[i][k], rows[i][(k + 1) % nA], rows[i + 1][(k + 1) % nA], rows[i + 1][k]];
        for (const o of [q[0], q[1], q[2], q[0], q[2], q[3]]) put(new THREE.Vector3(o.x, o.y, side * o.z), o.c.clone());
      }
    };
    // (the patch: the lid's darker grey round the eye, longer toward the tail, faded out into the skin by its edge)
    disc(E.a * E.patch, E.b * E.patch * 1.15, () => 0.0015, (r, u, v, here) => skin(here.t, here.s).lerp(D.lid, 0.85 * (1 - THREE.MathUtils.smoothstep(r, 0.35, 1))));
    // (the eye: the iris's dark brown, the pupil's black in its middle, a thin dark lid's line at its edge; the glint a
    // small light spot up and forward)
    disc(E.a, E.b, (r) => 0.002 + E.bulge * (1 - r * r), (r, u, v) => {
      const c = D.iris.clone().lerp(D.pupil, 1 - THREE.MathUtils.smoothstep(r, 0.3, 0.55)).lerp(D.lid, THREE.MathUtils.smoothstep(r, 0.82, 1));
      const g = Math.hypot(u + 0.3, v - 0.35);
      return c.lerp(D.glint, 0.9 * (1 - THREE.MathUtils.smoothstep(g, 0.1, 0.22)));
    }, 10, 32);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, mat); m.scale.setScalar(D.size / D.len);   // (its bend in its own frame: bendDolphin)
  m.userData.rest = Float32Array.from(pos);
  return m;
}

/** A dolphin bent along its body as it leaps -- an arch, its middle up, beak and tail down (`k`, 1/m: the spine's
 *  curvature), and its tail flicked on further (`flick`, rad at the flukes) -- the photo's, the user's: each vertex
 *  turned about a centre `1 / k` under the spine by its place along it. */
export function bendDolphin(m, k, flick = 0) {
  const r = m.userData.rest, p = m.geometry.attributes.position, a = p.array, L = DOLPHIN.len;
  const R = Math.abs(k) > 1e-4 ? 1 / k : 1e4, bent = (x, y) => { const th = k * x; return [(R + y) * Math.sin(th), (R + y) * Math.cos(th) - R]; };
  // (the flick about the tail stock -- not the arch's centre, metres under it: there it threw the flukes metres off)
  const xs = -L * 0.2, [px, py] = bent(xs, 0);
  for (let i = 0; i < r.length; i += 3) {
    const x = r[i], y = r[i + 1], tail = Math.max(0, (xs - x) / (L * 0.3));   // (0 ahead of the tail stock .. 1 at the flukes)
    let [bx, by] = bent(x, y);
    if (tail > 0 && flick) { const an = -flick * Math.min(1, tail), c = Math.cos(an), sn = Math.sin(an), dx = bx - px, dy = by - py; bx = px + dx * c - dy * sn; by = py + dx * sn + dy * c; }
    a[i] = bx; a[i + 1] = by; a[i + 2] = r[i + 2];
  }
  p.needsUpdate = true; m.geometry.computeBoundingSphere();
}

/** A texture for the water's marks, white, its alpha the mark: `foam` a lumpy patch, thick in its middle, broken at
 *  its edge, bubbles in it; `ripple` a thin ring at its edge, uneven -- thicker and thinner, broken in places. */
function waterTexture(kind) {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), im = g.createImageData(n, n);
  let s = kind === 'foam' ? 101 : 202; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // (a little value noise: lumps by angle and by radius -- smooth, wrapping round)
  const wav = Array.from({ length: 6 }, () => [rnd() * 6.28, 2 + Math.floor(rnd() * 9), rnd()]);
  const ang = (a) => wav.reduce((v, [p, f, w]) => v + Math.sin(a * f + p) * (0.3 + 0.7 * w), 0) / wav.length;
  const blobs = Array.from({ length: 90 }, () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.85; return [Math.cos(a) * r, Math.sin(a) * r, 0.03 + rnd() * 0.09]; });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n * 2 - 1, v = (y + 0.5) / n * 2 - 1, r = Math.hypot(u, v), a = Math.atan2(v, u);
    let al = 0;
    if (kind === 'foam') {
      // (thick in the middle, thinning out, its edge lumpy; holes and bubbles in it)
      const edge = 0.75 + 0.18 * ang(a);
      let m = Math.max(0, 1 - Math.pow(r / edge, 2.2));
      let b = 0; for (const [bx, by, br] of blobs) { const d = Math.hypot(u - bx, v - by) / br; if (d < 1) b = Math.max(b, 1 - d * d); }
      al = m * (0.45 + 0.55 * b) * (0.8 + 0.2 * Math.sin(u * 37 + v * 23) * Math.sin(u * 17 - v * 41));
    } else {
      // (a ring at 0.9 of the way out, its width and strength changing round it, broken where the noise is low)
      const w = 0.035 + 0.03 * (0.5 + 0.5 * ang(a * 1.3 + 1)), str = Math.max(0, 0.35 + 0.65 * ang(a));
      al = Math.exp(-(((r - 0.88) / w) ** 2)) * str;
    }
    const o = (y * n + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = Math.round(Math.max(0, Math.min(1, al)) * 255);
  }
  g.putImageData(im, 0, 0);
  const t = canvasTexture(c); return t;
}

/** Splashes on the sea (the user's): where a dolphin goes in or comes out -- droplets thrown up and out, falling back
 *  (points, a metre's size each, fading as they fall), a ring of foam spreading on the water and fading; the dive's
 *  bigger, the leap's out smaller, carried along its way. `clip` the planes they are cut by (the sea's among them: none
 *  under it). `burst(x, z, dir, big)`, `tick(t)` (s, any clock: its steps). */
export function makeSplashes({ sea, clip = [] }) {
  const group = new THREE.Group(), N = 900, R = 16;
  const pos = new Float32Array(N * 3), alpha = new Float32Array(N), size = new Float32Array(N);
  const vel = new Float32Array(N * 3), life = new Float32Array(N), age = new Float32Array(N).fill(1e9);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1)); geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const halfH = { value: 400 };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, clipping: true, clippingPlanes: clip,
    uniforms: { halfH, col: { value: new THREE.Color(0xeef5fa) } },
    vertexShader: `attribute float alpha; attribute float size; uniform float halfH; varying float vA;
      #include <clipping_planes_pars_vertex>
      void main() { vA = alpha; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = alpha > 0.0 ? size * projectionMatrix[1][1] * halfH / max(0.05, -mvPosition.z) : 0.0;   // (its size in metres)
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `uniform vec3 col; varying float vA;
      #include <clipping_planes_pars_fragment>
      void main() {
        #include <clipping_planes_fragment>
        vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;   // (round, soft at its edge)
        gl_FragColor = vec4(col, vA * (1.0 - r * r));
        #include <colorspace_fragment>
      }`,
  });
  const drops = new THREE.Points(geo, mat); drops.frustumCulled = false; group.add(drops);
  drops.onBeforeRender = (renderer) => { const v = renderer.getDrawingBufferSize(new THREE.Vector2()); halfH.value = v.y / 2; };
  // (on the water, each splash (the user's: one even ring looked bland): a patch of foam where it went through, lumpy
  // and broken, spreading a little as it fades; and three ripples running out after it, thin, uneven, fainter as they go)
  const foamTex = waterTexture('foam'), rippleTex = waterTexture('ripple');
  const flat = (tex, color, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0, clippingPlanes: clip }));
    m.rotation.x = -Math.PI / 2; m.position.y = sea + y; m.visible = false; group.add(m); return m;
  };
  const rings = Array.from({ length: R }, () => ({
    foam: flat(foamTex, 0xf4f8fa, 0.025), ripples: [0, 1, 2].map((k) => flat(rippleTex, 0xdcebf4, 0.015 + 0.002 * k)),
    age: 1e9, life: 1, big: false,
  }));
  let next = 0, ringNext = 0, last = null, seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  /** A splash at (x, z) on the water: `dir` the dolphin's way (x, z unit), `big` its dive (else its leap out). */
  const burst = (x, z, dir, big) => {
    const n = big ? 110 : 60;
    for (let i = 0; i < n; i++) {
      const k = next; next = (next + 1) % N;
      const a = rnd() * 2 * Math.PI, out = (big ? 0.6 : 0.3) + rnd() * (big ? 1.8 : 1.0), up = (big ? 2.2 : 1.4) + rnd() * (big ? 3.2 : 2.0);
      const along = (big ? 0.8 : 1.8) * (0.4 + rnd());   // (carried on its way -- out of the water more)
      pos[3 * k] = x + Math.cos(a) * 0.25; pos[3 * k + 1] = sea + 0.02; pos[3 * k + 2] = z + Math.sin(a) * 0.25;
      vel[3 * k] = Math.cos(a) * out + dir[0] * along; vel[3 * k + 1] = up; vel[3 * k + 2] = Math.sin(a) * out + dir[1] * along;
      size[k] = 0.025 + rnd() * (big ? 0.06 : 0.045);   // (fine drops: larger ones looked like popcorn)
      age[k] = 0; life[k] = 0.6 + rnd() * 0.6;
    }
    const g = rings[ringNext]; ringNext = (ringNext + 1) % R;
    g.age = 0; g.life = big ? 2.6 : 1.9; g.big = big;
    for (const m of [g.foam, ...g.ripples]) { m.position.x = x; m.position.z = z; m.rotation.z = rnd() * 2 * Math.PI; m.visible = true; }
  };
  const tick = (t) => {
    const dt = last === null ? 0 : Math.max(0, Math.min(0.1, t - last)); last = t;
    for (let k = 0; k < N; k++) {
      if (age[k] > life[k]) { if (alpha[k]) alpha[k] = 0; continue; }
      age[k] += dt; vel[3 * k + 1] -= 9.81 * dt;
      pos[3 * k] += vel[3 * k] * dt; pos[3 * k + 1] += vel[3 * k + 1] * dt; pos[3 * k + 2] += vel[3 * k + 2] * dt;
      if (pos[3 * k + 1] < sea && vel[3 * k + 1] < 0) { age[k] = 1e9; alpha[k] = 0; continue; }   // (back in the water)
      alpha[k] = 0.75 * (1 - age[k] / life[k]);
    }
    geo.attributes.position.needsUpdate = geo.attributes.alpha.needsUpdate = geo.attributes.size.needsUpdate = true;
    for (const g of rings) {
      if (g.age > g.life) { if (g.foam.visible) for (const m of [g.foam, ...g.ripples]) m.visible = false; continue; }
      g.age += dt;
      // (the foam: up to its size at once, then slowly a little more, fading -- thinning out over its life)
      const fl = g.life * 0.75, fu = Math.min(1, g.age / fl), fs = (g.big ? 1.1 : 0.7) * (0.6 + 0.4 * Math.min(1, g.age / 0.25) + 0.5 * fu);
      g.foam.scale.setScalar(fs); g.foam.material.opacity = 0.85 * (1 - fu) * (1 - fu); g.foam.visible = fu < 1;
      // (the ripples: each its own start, 0.18 s after the last, out at 1.6 m/s (the first faster), fading as it spreads)
      g.ripples.forEach((m, k) => {
        const a = g.age - 0.18 * k, life = g.life - 0.18 * k;
        if (a <= 0 || a >= life) { m.visible = false; return; }
        const u = a / life, r = 0.35 + (1.9 - 0.25 * k) * a * (g.big ? 1 : 0.8);
        m.scale.setScalar(r); m.material.opacity = (g.big ? 0.55 : 0.4) * (1 - u) * Math.min(1, a / 0.12); m.visible = true;
      });
    }
  };
  const reset = () => { age.fill(1e9); alpha.fill(0); for (const g of rings) { g.age = 1e9; for (const m of [g.foam, ...g.ripples]) m.visible = false; } last = null; };
  return { group, burst, tick, reset };
}

/** A pod of `n` dolphins, swimming together along a line before you at a constant speed (`speed` m/s), each on a
 *  wave of its own -- up out of the water `high` m, `above` of the time, `wave` m from leap to leap (the user's):
 *  leaps and dives in turn, nose along its path, arched in the air; under the water clipped away (the sea's plane: the
 *  caller's material). Past the line's end, round again from its start. `tick(t)` (s) places them. */
export function makePod({ mat, sea, n = 6, from = [-40, -45], to = [40, -45], speed = 4.5, high = 1.5, above = 0.4, wave = 9 }) {
  const group = new THREE.Group(), A = new THREE.Vector3(from[0], sea, from[1]), B = new THREE.Vector3(to[0], sea, to[1]);
  const dir = B.clone().sub(A), span = dir.length(); dir.normalize();
  const yaw = Math.atan2(-dir.z, dir.x), side = new THREE.Vector3(-dir.z, 0, dir.x);
  // (`above`: the share of each wave out of the water -- under it longer than over it, the user's: the sine cut at c,
  // its top `high` m over the water)
  const c = Math.sin(Math.PI * (0.5 - above)), amp = high / (1 - c), mid = -amp * c, k = (2 * Math.PI) / wave;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // (the group: two staggered rows, a couple of metres apart, each its own place in its wave)
  const pod = Array.from({ length: n }, (_, i) => {
    const m = makeDolphin(mat); m.visible = false; group.add(m);
    return { m, lane: ((i % 3) - 1) * 2.2 + (rnd() - 0.5) * 0.4, ahead: Math.floor(i / 3) * -5 + ((i % 3) - 1) * 1.2, phase: rnd() * 2 * Math.PI };
  });
  // (their splashes, going in and coming out -- the sea's plane among the material's: none under it)
  const splash = makeSplashes({ sea, clip: mat.clippingPlanes ?? [] }); group.add(splash.group);
  let t0 = null, rise = null;
  /** `leap` false: swimming under the water, unseen; true: leaping -- from that moment rising into their waves over
   *  1.5 s, not all at once. */
  const tick = (t, leap = true, rel = false) => {   // (rel: t its own clock's, from 0 -- the intro's)
    t0 ??= rel ? 0 : t;
    if (leap) rise ??= t; else rise = null;
    const r = rise === null ? 0 : Math.min(1, (t - rise) / 1.5), go = (t - t0) * speed;
    for (const d of pod) {
      const along = (((go + d.ahead) % span) + span) % span, th = k * along + d.phase, sn = Math.sin(th);
      const p = A.clone().addScaledVector(dir, along).addScaledVector(side, d.lane); p.y = sea - 1.5 + r * (mid + amp * sn + 1.5);
      // (its middle through the water's surface: a splash -- going in the bigger; not where it comes round to the line's
      // start again)
      const h = p.y - sea;
      if (d.h !== undefined && Math.sign(h) !== Math.sign(d.h) && Math.abs(along - d.along) < 5 && r > 0.5) splash.burst(p.x, p.z, [dir.x, dir.z], h < 0);
      d.h = h; d.along = along;
      d.m.position.copy(p);
      d.m.rotation.set(0, yaw, Math.atan(r * amp * k * Math.cos(th)));   // (its nose along its path)
      // (arched as it flies, most at the top; its tail beating all along)
      bendDolphin(d.m, 0.12 + 0.38 * Math.max(0, (sn - c) / (1 - c)), 0.35 * Math.sin(th * 3));
      d.m.visible = true;
    }
    splash.tick(t);
  };
  /** Not there, and from the start again at the next tick (the intro: from just before its theme). */
  const reset = () => { t0 = null; rise = null; for (const d of pod) { d.m.visible = false; d.h = undefined; } splash.reset(); };
  return { group, tick, reset };
}
