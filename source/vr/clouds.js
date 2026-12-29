// Low clouds over the sea, before the Pier -- the intro's (the user's): banks of soft puffs, each cloud a cluster
// of them, flat-bottomed, heaped on top, its underside in shadow; lit by the sun as it rises -- black at night, rose and
// gold at sunrise, white by day (`tick(sun)`, the outlook's sun: vr/fixtures.js skyNow). Inside the camera's far plane
// (250 m): in three layers 50, 80, 120 m off, the near ones higher.
import * as THREE from 'three';
import { canvasTexture } from './textures.js';

/** A puff's picture: a soft round blot, lumpy at its edge, 64 x 64. */
function puffTexture(seed) {
  const n = 64, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), im = g.createImageData(n, n);
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const blobs = Array.from({ length: 9 }, () => [0.3 + 0.4 * rnd(), 0.3 + 0.4 * rnd(), 0.14 + 0.16 * rnd()]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n, v = (y + 0.5) / n;
    let a = 0;
    for (const [bx, by, br] of blobs) { const d = Math.hypot(u - bx, v - by) / br; a = Math.max(a, 1 - d * d); }
    a = Math.max(0, Math.min(1, a)) ** 1.5;
    const k = (y * n + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.round(a * 255);
  }
  g.putImageData(im, 0, 0);
  const t = canvasTexture(c); return t;
}

/** The clouds' three layers -- the intro's (the user's), as INTRO.EXE's sky and its two cloud strips, `wolke.blk` and
 *  `wolke1.blk` (0000:0326: the sky half a pixel a frame, the strips one and two, all to the left): here still, going
 *  by as the camera does -- the nearest the fastest by their distance alone. `dist` m out, `n` clouds, `up` their
 *  feet that much of their distance over the sea (the near higher, the far lower: the user's). */
export const CLOUD_LAYERS = [{ dist: 120, n: 9, up: [0.03, 0.07] }, { dist: 80, n: 8, up: [0.05, 0.12] }, { dist: 50, n: 7, up: [0.09, 0.18] }];   // (closer: the user's)
/** The clouds, in a frame with the sea at y `sea`, out along -z (`from` its nearest z); `clip` the
 *  page's clipping planes. `drift(x)`: round the eye at `x` -- a cloud gone out of the view on one side back
 *  on the other (each layer `span` m wide, more than it sees). */
export function makeLowClouds({ sea, from, clip = null, layers = CLOUD_LAYERS }) {
  const group = new THREE.Group(), puffs = [], banks = [], tex = [1, 2, 3].map((k) => puffTexture(k * 7919));
  let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const L of layers) {
    const span = 2.9 * L.dist + 60;   // (its view's width at its distance, 107 degrees, and a cloud more)
    for (let b = 0; b < L.n; b++) {
      // (a cloud: soft puffs heaped up, flat at its foot -- the first ones, the best: the user's; across its layer)
      const x0 = (b + rnd() * 0.7) / L.n * span - span / 2, cz = from - L.dist + (rnd() - 0.5) * 0.2 * L.dist;
      const foot = sea + L.dist * (L.up[0] + (L.up[1] - L.up[0]) * rnd()), wide = L.dist * (0.22 + 0.2 * rnd()), n = 8 + Math.floor(rnd() * 6);
      const bank = { x0, span, sprites: [] };
      for (let i = 0; i < n; i++) {
        const up = rnd() ** 1.6, size = (0.45 - 0.2 * up) * wide * (0.7 + 0.6 * rnd());
        const mat = new THREE.SpriteMaterial({ map: tex[i % 3], transparent: true, depthWrite: false, fog: false, clippingPlanes: clip });
        const sp = new THREE.Sprite(mat), dx = (rnd() - 0.5) * wide;
        sp.position.set(x0 + dx, foot + size * 0.3 + up * wide * 0.35, cz + (rnd() - 0.5) * wide * 0.4);
        sp.scale.set(size, size * 0.7, 1); sp.renderOrder = 1;
        group.add(sp); puffs.push({ sp, up }); bank.sprites.push([sp, dx]);
      }
      banks.push(bank);
    }
  }
  const drift = (x) => {
    for (const B of banks) {
      const u = (((B.x0 - x + B.span / 2) % B.span) + B.span) % B.span - B.span / 2;   // (where it is, from the eye, wrapped)
      for (const [sp, dx] of B.sprites) sp.position.x = x + u + dx;
    }
  };
  const night = new THREE.Color(0x05060a), dawn = new THREE.Color(0xff9a6a), gold = new THREE.Color(0xffd6a0), day = new THREE.Color(0xf4f6fa);
  const shade = new THREE.Color(0x6f7a8c), c = new THREE.Color(), hazeCol = new THREE.Color();
  /** Their colours by the sun's height (y, -1..1): night, the dawn's rose and gold, the day's white; their feet greyer. */
  const tick = (sun, eye = null, haze = null) => {   // (eye: the camera, the group's frame; haze: vr/room.js HAZE -- faded by distance)
    const y = sun.y, lit = THREE.MathUtils.smoothstep(y, -0.15, 0.05), warm = 1 - THREE.MathUtils.smoothstep(y, 0.02, 0.35);
    if (eye && haze) hazeCol.copy(haze.col.value).convertLinearToSRGB();   // (the haze's colour once a frame, not each puff's)
    for (const { sp, up } of puffs) {
      c.copy(day).lerp(gold, warm * 0.6).lerp(dawn, warm * warm * 0.7 * (1 - up));
      c.lerp(shade, (1 - up) * 0.45);
      c.lerp(night, 1 - lit);
      if (eye && haze) c.lerp(hazeCol, 1 - Math.exp(-sp.position.distanceTo(eye) / haze.dist.value));
      sp.material.color.copy(c); sp.material.opacity = 0.25 + 0.65 * lit;
    }
  };
  return { group, tick, drift };
}
