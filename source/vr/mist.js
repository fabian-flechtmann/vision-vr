// Mist where the Pier's walls stand in the sea (the user's, 2026-12-21: the hard line where the tower meets the
// water looked unreal): along each wall's foot a few upright veils, one behind the other out from the wall, lower the
// further out, white at the water fading upward, broken up by a slow-drifting noise -- a little volume, no particles.
// Coloured by the sun as the low clouds are (vr/clouds.js): white by day, rose and gold at dawn, dark at night.

import * as THREE from 'three';

/** The veils: m out from the wall, m high, their strength at the water. */
export const MIST = { layers: [{ off: 0.05, h: 2.4, a: 0.5 }, { off: 0.9, h: 1.7, a: 0.35 }, { off: 2.0, h: 1.0, a: 0.25 }], under: 0.4, drift: 0.12, ends: 1.5 };   // (ends: m over which a veil thins out at either end)

const VERT = /* glsl */`
#include <clipping_planes_pars_vertex>
varying vec3 vP; varying float vUp; varying vec2 vS;
attribute float up; attribute vec2 along;
void main() {
  vP = position; vUp = up; vS = along;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  #include <clipping_planes_vertex>
  gl_Position = projectionMatrix * mvPosition;
}`;
const FRAG = /* glsl */`
#include <clipping_planes_pars_fragment>
uniform vec3 uCol; uniform float uTime, uLit;
varying vec3 vP; varying float vUp; varying vec2 vS;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  #include <clipping_planes_fragment>
  float t = uTime * ${MIST.drift.toFixed(3)};
  vec3 q = vec3(vP.x * 0.35 + t, vP.y * 0.7 - t * 0.6, vP.z * 0.35 - t * 0.4);
  float n = 0.55 * noise(q) + 0.3 * noise(q * 2.1 + 7.0) + 0.15 * noise(q * 4.3 + 13.0);
  float a = vUp < 0.0 ? 1.0 : pow(clamp(1.0 - vUp, 0.0, 1.0), 1.6);   // (full at the water and under it, nothing at its top)
  float ends = smoothstep(0.0, ${MIST.ends.toFixed(2)}, min(vS.x, vS.y - vS.x));   // (thinning out at its ends: no edge)
  gl_FragColor = vec4(uCol, a * ends * smoothstep(0.2, 0.75, n) * uLit);
  #include <colorspace_fragment>
}`;

/**
 * The mist along `walls` -- each `{ a: [x, z], b: [x, z], n: [nx, nz] }`, a wall's foot from a to b, `n` its face's
 * way out (into the water) -- at the water's height `wet`, cut by `clip` (the hall's planes). `{ group, tick(sun, t) }`:
 * its colour by the sun (the outlook's, y -1..1), its drift by the time (s).
 */
export function makeWallMist({ walls, wet, clip = null }) {
  const pos = [], up = [], along = [], idx = [];
  for (const L of MIST.layers) {
    for (const { a, b, n } of walls) {
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
      const ax = a[0] - ux * L.off + n[0] * L.off, az = a[1] - uz * L.off + n[1] * L.off;   // (a little past the ends: the corners closed)
      const bx = b[0] + ux * L.off + n[0] * L.off, bz = b[1] + uz * L.off + n[1] * L.off;
      const k = pos.length / 3, all = len + 2 * L.off;
      for (const [x, z, at] of [[ax, az, 0], [bx, bz, all]]) {
        pos.push(x, wet - MIST.under, z, x, wet, z, x, wet + L.h, z);
        up.push(-1, 0, 1);
        along.push(at, all, at, all, at, all);
      }
      for (let j = 0; j < 2; j++) idx.push(k + j, k + 3 + j, k + j + 1, k + j + 1, k + 3 + j, k + 4 + j);
    }
  }
  // (each veil's strength: in its own material -- three, one per layer, the geometry split by groups)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('up', new THREE.Float32BufferAttribute(up, 1));
  g.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
  g.setIndex(idx);
  const per = walls.length * 12;
  const col = { value: new THREE.Color(1, 1, 1) }, time = { value: 0 };
  const mats = MIST.layers.map((L, i) => {
    g.addGroup(i * per, per, i);
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      clipping: Boolean(clip), clippingPlanes: clip, uniforms: { uCol: col, uTime: time, uLit: { value: L.a } } });
  });
  const mesh = new THREE.Mesh(g, mats);
  mesh.renderOrder = 2; mesh.frustumCulled = false;
  const group = new THREE.Group(); group.add(mesh);
  const night = new THREE.Color(0x1a2030), dawn = new THREE.Color(0xffb08a), day = new THREE.Color(0xf2f5fa);
  const tick = (sun, t) => {
    const y = sun.y, lit = THREE.MathUtils.smoothstep(y, -0.15, 0.05), warm = 1 - THREE.MathUtils.smoothstep(y, 0.02, 0.35);
    col.value.copy(day).lerp(dawn, warm * 0.5).lerp(night, 1 - lit);
    time.value = t;
  };
  return { group, tick };
}
