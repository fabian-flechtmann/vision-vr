// The Blender corridor's wall, for what stands against it (vr/fixtures.js `opts`: KIT_WALL) -- its profile as
// blender/corridor.py's blocks have it, heights over the floor. What is left of the first port of the Blender look
// (its own geometry, lit live): the page's corridor now the kit port's (vr/corridorkit.js), painted flat
// (vr/baked.js); that look removed (the user's: an old state, never used).

import * as THREE from 'three';

// -- corridor.py's sizes (metres; its z up, x across, y along) --------------------
const WIDTH = 1.0; const HEIGHT = 3.0; const ANGLE = 45; const GAP = 0.05;
const TOP_H = 0.85; const BOTTOM_H = 0.35; const OVERALL = 8.0;
const ARC = 64;                                   // segments of the whole arc (corridor.py 128)
const HX = WIDTH / 2;
const SHIFT = -OVERALL / 2 + HX;                  // a block's middle to the wall's back at -4
const RUN = 1 / Math.tan(THREE.MathUtils.degToRad(ANGLE));
const FLOOR = -GAP - BOTTOM_H;                    // the floor's top in corridor.py's z (-0.40: at the bottom blocks' foot)
const CEIL = HEIGHT + GAP + TOP_H + GAP;          // the ceiling slab's underside (3.95)
const BACK = OVERALL / 2;                         // the walls' backs, from the middle
const LIFT = -FLOOR;                              // corridor.py's z to height over the floor
// A door's or a niche's opening: through the blocks under the top block,
// as wide as the original's door (so the stairs' and the objects' pictures fit).
const DOOR_HALF = 55 / 38.4;                      // (its half, 55 px of the original's picture at 38.4 px a metre: vr/simple.js PIC)

// -- profiles (corridor.py, its x across and z up) -------------------------------

/** corridor.py cut_profile: a width x height rectangle with a cylinder cut
 *  out of its right side, the slice z_lo..z_hi. */
function cutProfile(zLo, zHi) {
  const a = THREE.MathUtils.degToRad(ANGLE);
  const zc = HEIGHT / 2; const r = zc / Math.cos(a); const xc = WIDTH / 2 + zc * Math.tan(a);
  const t = (z) => Math.PI - Math.asin((z - zc) / r);
  const t0 = t(zLo); const t1 = t(zHi);
  const n = Math.max(1, Math.round((ARC * (t0 - t1)) / (Math.PI - 2 * a)));
  const out = [[-HX, zLo]];
  for (let k = 0; k <= n; k++) {
    const th = t0 + ((t1 - t0) * k) / n;
    out.push([xc + r * Math.cos(th), zc + r * Math.sin(th)]);
  }
  out.push([-HX, zHi]);
  return out;
}

const FACE_BACK = 0.10;                            // (corridor.py's: the blocks' faces but the bottom one's this much back)
const SLOPE = [[HX + GAP * RUN - FACE_BACK, HEIGHT + GAP], [HX + (GAP + TOP_H) * RUN - FACE_BACK, HEIGHT + GAP + TOP_H]];
const TOP_BLOCK = [[-HX, SLOPE[0][1]], SLOPE[0], SLOPE[1], [-HX, SLOPE[1][1]]];

const FOOT_SLOPE = [[HX + (GAP + BOTTOM_H) * RUN - 0.05, -GAP - BOTTOM_H], [HX + GAP * RUN - 0.05, -GAP]];   // (corridor.py FOOT_BACK)
const FOOT_UP = new THREE.Vector2(FOOT_SLOPE[1][0] - FOOT_SLOPE[0][0], FOOT_SLOPE[1][1] - FOOT_SLOPE[0][1]);
FOOT_UP.normalize();
const FOOT_BORDER = 0.05;

/** The wall's parts under and beside the top block: [profile, material, cut by a door, its glowing side]. */
function wallParts() {
  const parts = [];
  const cuts = [0];
  for (const f of [0.25, 0.80]) cuts.push(f * HEIGHT - GAP / 2, f * HEIGHT + GAP / 2);   // (corridor.py's)
  cuts.push(HEIGHT);
  const band = 0.05;
  for (let i = 0; i < cuts.length; i += 2) {
    const lo = cuts[i]; const hi = cuts[i + 1];
    const back = (p) => p.map(([x, z]) => [x > -HX + 1e-6 ? x - FACE_BACK : x, z]);
    if (i + 2 < cuts.length) { parts.push([back(cutProfile(lo, hi)), i === 0 ? 'lower' : 'middle', true]); continue; }
    const mid = lo + 0.7 * (hi - lo);
    parts.push([back(cutProfile(lo, mid - band / 2)), 'middle', true], [back(cutProfile(mid - band / 2, mid + band / 2)), 'glow', true],
      [back(cutProfile(mid + band / 2, hi)), 'band', true]);
  }
  const z1 = SLOPE[1][1];
  parts.push([[[-HX, z1], [SLOPE[1][0], z1], [SLOPE[1][0], z1 + GAP], [-HX, z1 + GAP]], 'purple', false]);
  // The bottom block: its 45 degree face glowing faintly but for a 5 cm
  // border (the profile's side 2, `FOOT`), a weak light along it.
  const [f0, f1] = FOOT_SLOPE;
  const a = [f0[0] + FOOT_UP.x * FOOT_BORDER, f0[1] + FOOT_UP.y * FOOT_BORDER];
  const b = [f1[0] - FOOT_UP.x * FOOT_BORDER, f1[1] - FOOT_UP.y * FOOT_BORDER];
  parts.push([[[-HX, -GAP - BOTTOM_H], f0, a, b, f1, [-HX, -GAP]], 'base', true, 2]);
  return parts.map(([p, m, cut, glows]) => [p.map(([x, z]) => [x + SHIFT, z]), m, cut, glows]);
}
const PARTS = wallParts();
const shifted = (p) => p.map(([x, z]) => [x + SHIFT, z]);

/** The blocks' surface at a height over the floor: its distance from the
 *  middle (the wall's back, BACK, where a gap is) -- for the objects. */
const SURFACE = (() => {
  const solid = [...PARTS.map(([p]) => p), shifted(TOP_BLOCK)];
  const at = (z) => {
    let best = null;
    for (const p of solid) {
      for (let i = 0; i < p.length; i++) {
        const [x0, z0] = p[i]; const [x1, z1] = p[(i + 1) % p.length];
        if ((z0 - z) * (z1 - z) > 0 || z0 === z1) continue;
        const x = x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);
        if (best === null || x > best) best = x;
      }
    }
    return best === null ? BACK : Math.min(BACK, -best);
  };
  return at;
})();
/** The wall for vr/fixtures.js (its `opts`), heights over the floor. */
export const KIT_WALL = {
  // The lift's mask round its door: depth only, behind the blocks (what moves past the door's edges hides behind it).
  mask: new THREE.MeshBasicMaterial({ colorWrite: false }),
  wall: BACK, door: DOOR_HALF, height: CEIL + LIFT,
  stripe: LIFT + 2.41 + 0.7 * 0.59 - 0.025,         // the yellow strip's bottom (the top wall block 2.41..3.0, it at 70 %)
  surfaceAt: (y) => SURFACE(y - LIFT),
  bands: [...new Set([...PARTS, [TOP_BLOCK]].flatMap(([p]) => p.map(([, z]) => Math.round((z + LIFT) * 1e4) / 1e4)))].sort((a, b) => a - b),
};
