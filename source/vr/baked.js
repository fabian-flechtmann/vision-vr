// The Blender look (V in vr/main.js, ?light=kit): blender/corridor.py's
// corridor as the kit's port builds it (vr/corridorkit.js) -- every cell
// variant the floors need (vr/kitcells.js), built in workers at load, laid
// cell by cell and turned into place. No lights and nothing baked: each
// surface shows its palette colour, lit 1 (KIT_LIGHT -- the lightmaps
// blender/bake.py once baked, and the stand-in that kept three's lightmap
// code for it, are gone, the user's). A door opens as the
// original's (its panel up, then its halves apart into the wall) where its
// record has a square to click; the game's objects stand on
// the walls (vr/fixtures.js, KIT_WALL).

import * as THREE from 'three';
import { cellSpec, variantOf, turnSide, D_OF_SIDE, SIDE_OF_D, panelTiles } from './kitcells.js';
import { buildVariant, cutKinds, kitOf, meshPrint } from './corridorkit.js';
import { loadImage } from '../shared/images.js';
import { sectorAt } from '../shared/levels.js';
import { canvasTexture } from './textures.js';

const BASE = '../assets/kit/';

/** The look's settings (?baked=aGap:0.2,tone:1,...). */
export const BAKED = { table: !/[?&]notable\b/.test(globalThis.location?.search ?? ''), exposure: 1.0, bloomRadius: 0.5, threshold: 1.8, halo: 0, nicheDebug: 0, grain: 0, doorBlend: 0.02, doorStep: 0.20, panels: 0, sectors: 1, floorRough: 0.5,
  aGap: 0.15, tone: 0 };
// (every surface lit 1, no reflections, highlights or bloom -- the palette's colours as the original paints them
// (KIT_LIGHT); aGap the light left in the blocks' horizontal gaps; tone:1 the Neutral tone mapping, 0 none -- the
// colours 1:1. The lamps' light worked out per pixel (aFlat 0), never used, is gone -- the user's)
// (halo: the sector strips' own halo -- 0: it spilled over the dark blocks round them, olive)
// (floorRough: the floor's roughness, its strip and lines too)
// (sectors:0, the yellow strip yellow everywhere, as in the Blender scene)
// (panels:1, the walls' hull panels, GLSL_PANELS -- off for now, as corridor.py's PANELS_ON)
for (const kv of (new URLSearchParams(location.search).get('baked') || '').split(',').filter(Boolean)) {
  const [k, v] = kv.split(':');
  if (k in BAKED) BAKED[k] = Number(v);
}

// corridor.py's section (build_kit), in its z: the 3 m wall's three blocks
// in the original's proportions (SECTION_ROWS 15 : 26 : 17), 5 cm gaps, the
// bottom block 35 cm under it, the top block 85 cm over it, the yellow
// strip 5 cm at 70 % of the wall's top block. Keep it as corridor.py has it.
export const SECTION = (() => {
  const wall = 3.0, gap = 0.05, rows = [15, 26, 17], baseH = 0.35, topH = 0.85;
  const blocks = rows.map((r) => ((wall - 2 * gap) * r) / rows.reduce((a, b) => a + b));
  const cuts = [0, blocks[0], blocks[0] + gap, blocks[0] + gap + blocks[1], blocks[0] + 2 * gap + blocks[1], wall];
  const stripBottom = cuts[4] + 0.7 * (cuts[5] - cuts[4]) - 0.05 / 2;
  return { wall, gap, cuts, stripBottom, floor: -gap - baseH, doorBase: -gap - baseH - gap, base: [-gap - baseH, -gap], top: [wall + gap, wall + gap + topH],
    gaps: [[-gap, 0], [cuts[1], cuts[2]], [cuts[3], cuts[4]], [wall, wall + gap]],   // (the blocks' horizontal gaps -- none under the bottom one: it stands on the floor)
    // (the lamps' niche in the top block, its middle: across from the
    // corridor's middle, up -- 2 cm gaps had it at 2.655, 3.445; the top
    // block's slope 45 degrees, so a wider gap moves it in and up as much)
    niche: [2.655 - (gap - 0.02), 3.445 + (gap - 0.02), (((8.0 - gap) - 2 * 0.2 - 2 * 0.4) / 3 - 2 * (0.015 + 3 * 0.008) + 2 * 0.005) / 2] };   // (its half length: corridor.py's lamps' rule)
})();

/** What the look needs of the kit -- the cell, the floor, the blocks' paint -- the port's own (vr/corridorkit.js
 *  buildKit, as blender/bake.py wrote them to baked.json once, equal to its 5 digits): nothing fetched. */
export function loadBakedInfo() {
  const k = kitOf();
  return { cell: k.depth, floor: k.bottom, blocks: k.blockPaint };
}

// The light's three channels, in the floor's palette (shared by every material).
const MIX = { kitLight: { value: new THREE.Color() }, kitStripe: { value: new THREE.Color() }, kitYellow: { value: new THREE.Color() } };
// On the tower's floors the yellow strip is the sector's colour, as the
// original's sector stripe (05FD:3ECA): by the cell's
// gangx -- 1..10 and 71..80 red, 11..30 green, 31..50 purple, 51..70 yellow
// (the original's pairs 0x4f/0x4a, 0x2f/0x2c, 0x34/0x37, 0x5e/0x58); pure
// red, green and yellow, the purple the ceiling's own purple glow (palette
// entry 109, the lamps' frames, the stripe); each cell's materials its sector's
// (BakedKit.sectorMaterial). The Blender scene and the demo floor: a yellow sector's
// throughout (buildBaked's dims.sector).
const SECTOR_RGB = [[1, 0, 0], [0, 1, 0], null, [1, 1, 0]];   // (null: palette entry 109)
// (the red's own glow lower: its one channel past 0.8 turned it pink-white
// under the Neutral tone mapping, which whitens the brightest colours --
// its strongest channel 0.8, glowing; its light as the others')
const SECTOR_GLOW = [0.8, 0.8, 0.8, 0.8];   // (the strongest channel when glowing; null: the material's glow -- all 0.8: green and yellow were 6-8x the others)
export const sectorOf = (gx) => Math.floor(((((gx - 0.5) / 80) * 360 + 45) % 360) / 90);
const SECTOR_YELLOW = SECTOR_RGB.map(() => ({ value: new THREE.Color() }));
// (the stripe across its height, top down: a dark red edge (68) 1 cm, the
// sector's main entry 3 cm, then its light one 1 cm --
// its pairs [light, main], SECTOR_PAIRS; read off the corridor's
// screenshots, a yellow sector's and a blue one's)
const SECTOR_PAIRS = [[0x4f, 0x4a], [0x2f, 0x2c], [0x34, 0x37], [0x5e, 0x58]];
const SECTOR_LIGHT = { value: SECTOR_PAIRS.map(() => new THREE.Color()) };
const STRIP_EDGE = { value: [68, 67].map(() => new THREE.Color()) };
// (each wall in the colour of the column it stands in -- the cell beyond it:
// a walkway on a sector's border has its two walls in two colours -- an open
// side the cell's own; per pixel by how near each of the cell's four sides
// it is, its strip's glow and the light it casts)
const SECTOR_COLS = { value: SECTOR_YELLOW.map((u) => u.value) };
const GLSL_SECTORS = `
  uniform vec3 kitSectorCols[4]; uniform vec4 kitSides;   // (the sides N -z, E +x, S +z, W -x: their sectors; an open one 4 + the cell's own; a wall a border runs through the middle of 8 + 4 its -along half's + its +along half's)
  float kitSideSec(float s, float along) { if (s < 7.5) return mod(s, 4.0); float c = s - 8.0; float lo = floor(c / 4.0); return along < 0.0 ? lo : c - 4.0 * lo; }
  vec4 kitSideSecs() { return vec4(kitSideSec(kitSides.x, vKitObj.x), kitSideSec(kitSides.y, vKitObj.z), kitSideSec(kitSides.z, vKitObj.x), kitSideSec(kitSides.w, vKitObj.z)); }
  vec4 kitSideClosed() { return step(kitSides, vec4(3.5)) + step(vec4(7.5), kitSides); }
  vec3 kitSectorCol(float k) { return k < 0.5 ? kitSectorCols[0] : k < 1.5 ? kitSectorCols[1] : k < 2.5 ? kitSectorCols[2] : kitSectorCols[3]; }
  uniform vec3 kitSectorLights[4]; uniform vec3 kitStripEdge[2];
  float kitSideK() {                               // (the sector of the nearest wall -- across the corridor, not along it)
    vec4 d = vec4(4.0 + vKitObj.z, 4.0 - vKitObj.x, 4.0 - vKitObj.z, 4.0 + vKitObj.x);
    vec4 closed = kitSideClosed();
    vec4 dd = mix(vec4(99.0), d, closed);
    vec4 k = kitSideSecs();
    if (min(min(dd.x, dd.y), min(dd.z, dd.w)) > 98.0) return k.x;   // (no wall: every side open, the cell's own)
    float m = min(min(dd.x, dd.y), min(dd.z, dd.w));
    return dd.x == m ? k.x : dd.y == m ? k.y : dd.z == m ? k.z : k.w;
  }
  vec3 kitYellowAt() {                             // (the stripe's colour at this height: dark red 1 cm, main 3, light 1)
    float k = kitSideK();
    float t = clamp((${(SECTION.stripBottom + 0.05).toFixed(4)} - vKitObj.y) / 0.05, 0.0, 0.9999);   // (0 its top, 1 its foot)
    int r = int(floor(t * 5.0));                   // (1 cm rows: red 1, main 3, light 1)
    vec3 main = kitSectorCol(k);
    vec3 light = k < 0.5 ? kitSectorLights[0] : k < 1.5 ? kitSectorLights[1] : k < 2.5 ? kitSectorLights[2] : kitSectorLights[3];
    return r == 0 ? kitStripEdge[0] : r == 4 ? light : main;
  }
  // (the strip's glow: its colour times the material's glow, but where a sector's peak is set, to that)
  vec3 kitGlowCol(float k, float glow) {
    vec3 c = kitSectorCol(k); float p = k < 0.5 ? ${(SECTOR_GLOW[0] ?? 0).toFixed(3)} : k < 1.5 ? ${(SECTOR_GLOW[1] ?? 0).toFixed(3)} : k < 2.5 ? ${(SECTOR_GLOW[2] ?? 0).toFixed(3)} : ${(SECTOR_GLOW[3] ?? 0).toFixed(3)};
    return p > 0.0 ? c * (p / max(max(c.r, c.g), max(c.b, 1e-3))) : c * glow;
  }
  vec3 kitGlowAt(float glow) {
    vec4 d = vec4(4.0 + vKitObj.z, 4.0 - vKitObj.x, 4.0 - vKitObj.z, 4.0 + vKitObj.x);
    vec4 closed = kitSideClosed();
    vec4 w = closed * exp(-max(d, 0.0) / 1.2);
    float sum = dot(w, vec4(1.0));
    vec4 k = kitSideSecs();
    if (sum < 1e-4) return kitGlowCol(k.x, glow);
    return (w.x * kitGlowCol(k.x, glow) + w.y * kitGlowCol(k.y, glow) + w.z * kitGlowCol(k.z, glow) + w.w * kitGlowCol(k.w, glow)) / sum;
  }`;
// (no reflections: a cube map taken after every step, box-projected, once -- at half strength on rough non-metals it
// added less than a colour step, and cost 1.2 s at the load and a capture a step: removed, the user's)
// The walls' grain (corridor.py matte_material's noise bump): a value noise
// a few millimetres across bumping the normal, per pixel, faded out where it
// would be finer than a pixel (it would shimmer).
const GLSL_GRAIN = `
  float kitGrainHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float kitGrainNoise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(kitGrainHash(i), kitGrainHash(i + vec3(1, 0, 0)), f.x), mix(kitGrainHash(i + vec3(0, 1, 0)), kitGrainHash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(kitGrainHash(i + vec3(0, 0, 1)), kitGrainHash(i + vec3(1, 0, 1)), f.x), mix(kitGrainHash(i + vec3(0, 1, 1)), kitGrainHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  vec3 kitGrain(vec3 n) {
    vec3 p = vKitWorld * 160.0;                    // (about 6 mm)
    float fade = 1.0 - smoothstep(0.4, 1.0, length(fwidth(p)));
    float h = (kitGrainNoise(p) + 0.5 * kitGrainNoise(p * 2.1)) * ${(0.0006 * BAKED.grain).toFixed(5)} * fade;
    vec3 pos = -vViewPosition;
    vec3 sx = dFdx(pos); vec3 sy = dFdy(pos);
    vec2 dh = vec2(dFdx(h), dFdy(h));
    vec3 r1 = cross(sy, n); vec3 r2 = cross(n, sx);
    float det = dot(sx, r1);
    vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
    return normalize(abs(det) * n - grad);
  }`;

const GLSL_BOX = `
  // Inside a lamp's frame on the top block (corridor.py's lamps: the frame
  // 20 cm either side of the face's middle up it, 1.2 m either side of each
  // lamp along the cell), 2 mm to 20 cm behind the face, in the cell's own
  // frame -- whichever lights are in the pool: the tubes, niches, separator.
  // (the variant's walls, N S along x and E W along z -- its key, BakedKit
  // adopt: N is Blender's +y, the export's -z): a lamp niche is looked for in
  // each wall there is, along it, its lamps at the middle and 2.67 m either
  // way -- but for one at an end that is walled (a corner's: dropped)
  uniform vec4 kitWalls;                           // (N, E, S, W)
  bool kitNicheIn(float across, float up, float along, float lo, float hi) {
    vec2 d = vec2(across - ${SECTION.niche[0].toFixed(4)}, up - ${SECTION.niche[1].toFixed(4)});   // (the top block 10 cm back: corridor.py FACE_BACK)
    float u = dot(d, vec2(-0.70711, 0.70711));
    float depth = dot(d, vec2(0.70711, 0.70711));
    float a = min(abs(along), min(hi > 0.5 ? 9.0 : abs(along - 2.6667), lo > 0.5 ? 9.0 : abs(along + 2.6667)));
    return abs(u) < 0.2 && depth > 0.002 && depth < 0.2 && a < ${(SECTION.niche[2] + 0.02).toFixed(3)};   // (behind the face only: where a lamp is
    //  left out, at a corner, the face runs on -- dark patches there otherwise)
  }
  bool kitNicheAt() {
    vec3 p = vKitObj;
    // (E +x, W -x: along z, from N at -z to S at +z; N -z, S +z: along x, from W to E)
    if (p.x > 0.0 && kitWalls.y > 0.5 && kitNicheIn(p.x, p.y, p.z, kitWalls.x, kitWalls.z)) return true;
    if (p.x < 0.0 && kitWalls.w > 0.5 && kitNicheIn(-p.x, p.y, p.z, kitWalls.x, kitWalls.z)) return true;
    if (p.z < 0.0 && kitWalls.x > 0.5 && kitNicheIn(-p.z, p.y, p.x, kitWalls.w, kitWalls.y)) return true;
    if (p.z > 0.0 && kitWalls.z > 0.5 && kitNicheIn(p.z, p.y, p.x, kitWalls.w, kitWalls.y)) return true;
    return false;
  }
`;

const KIT_GAPS = SECTION.gaps;
const GAP_SHADED = /^Corridor_(base|lower|middle|band|upper|upper_plain)(_end|_chamfer|_joint|_jointchamfer)?$/;   // (the wall blocks' materials)
const GLSL_GAPS = `
  // (the wall blocks' horizontal gaps dark, as the bake had them: the light
  // there aGap of it -- corridor.py's z, the 2 cm gaps between the blocks)
  float kitGapShade(float z) {
    float inGap = 0.0;
    ${KIT_GAPS.map(([a, b]) => `inGap = max(inGap, step(${(a - 0.001).toFixed(3)}, z) * step(z, ${(b + 0.001).toFixed(3)}));`).join('\n    ')}
    return mix(1.0, ${BAKED.aGap.toFixed(3)}, inGap);
  }`;
// The light: every surface lit 1, its palette colour as it is -- the light's hue (kitLight, the palette's: lampLight)
// at luminance 1, darker in the blocks' gaps (KIT_GAP_SHADE) -- after three's own maps (none), as its indirect
// diffuse light: the material's colour times it (its Lambert's 1/pi undone by the pi). Its own, not three's
// lightmap code: no lightmap, no stand-in for one.
const KIT_LIGHT = `#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
  irradiance += KIT_GAP_SHADE * kitLight / max( dot( kitLight, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 ) * PI;
#endif`;

// corridor.py's materials: their palette entry (or a fixed sRGB colour) and finish.
const FIXED_YELLOW = [1.0, 0.95, 0.0];
const MATERIALS = {
  // (the lower three as hull panels: corridor.py wall_panels_image, GLSL_PANELS)
  // (each the entry the original paints it most with: corridor.py ROLES)
  Corridor_base: { slot: 96, rough: 0.8, grain: 1, kind: 'bands', bands: 'base' }, Corridor_lower: { slot: 98, rough: 0.8, grain: 1, kind: 'bands', bands: 'lower' },
  Corridor_middle: { slot: 108, rough: 0.8, grain: 1, kind: 'bands', bands: 'middle' }, Corridor_band: { slot: 104, rough: 0.8, grain: 1, kind: 'bands', bands: 'band' },
  Corridor_upper: { slot: 108, rough: 0.35, coat: 0.12, coatWeight: 0.3, kind: 'bands', bands: 'upper' },   // fibreglass (corridor.py's lacquer, a third)
  Corridor_cut_side: { slot: 106, rough: 0.45 },   // (the lamps' cuts' ends: a little lighter than the block -- the user's)
  Corridor_upper_plain: { slot: 108, rough: 0.35, coat: 0.12, coatWeight: 0.3, kind: 'bands', bands: 'upperPlain' },   // (its pieces past the outer lamps: no stripes)
  Corridor_ceiling: { slot: 108, rough: 0.45, kind: 'ceiling', dist: 'ceiling' },   // (over the walls dark: seen through the gaps -- kind)                     // satin
  Corridor_floor: { slot: 103, rough: 0.3, floor: 1, kind: 'dist', dist: 'floor' },                       // polished resin, satin (corridor.py resin_material)
  Corridor_trim: { slot: 5, shade: BAKED.aGap, rough: 0.45, both: 1 },   // (darkened as the gaps are, aGap: the colour in the gap
  // under the top block, where both sides are 5)   // (the back the gaps and joints show, dark as over the strip;
  // both sides -- at a junction's corner, between two arms' ends, seen from behind: through it, a slit of light)
  Corridor_frame_line: { slot: 106, rough: 0.45 },   // (the lamps' frames' middle line: 109 106 109)
  Corridor_corner_side: { slot: 5, rough: 0.45 },   // (a junction corner's prisms' upright faces: as the walls' ends)
  Corridor_glow: { rgb: FIXED_YELLOW, rough: 0.35, coat: 0.03, glow: 1.5 },
  Corridor_stripe: { slot: 109, rough: 0.35, coat: 0.03, glow: 1.5, kind: 'bands', bands: 'stripe' },   // (the lamps' top stripe: BLOCK_BANDS.stripe)
  Corridor_line_light: { slot: 38, rough: 0.45, glow: 1.0, kind: 'linelight' },   // the tubes (and, baked before, the strip)
  Corridor_ceiling_light: { slot: 38, rough: 0.45, glow: 0.5 },   // (the ceiling's strip's white middle)   // the ceiling's strip: half the tubes' glow
  Corridor_line_floor: { slot: 101, rough: 0.3, glow: 0.1, floor: 1, kind: 'dist', dist: 'strip' },   // (the middle strip: the original's middle distance's)
  Corridor_line_floor_edge: { slot: 99, rough: 0.3, floor: 1 },        // (its edges, a pixel each)
  Corridor_floor_foot_108: { slot: 108, rough: 0.3, floor: 1 },
  Corridor_floor_foot_99: { slot: 99, rough: 0.3, floor: 1 },
  Corridor_floor_foot_98: { slot: 98, rough: 0.3, floor: 1 },
  Corridor_floor_foot_97: { slot: 97, rough: 0.3, floor: 1 },
  Corridor_floor_foot_96: { slot: 96, rough: 0.3, floor: 1 },
  Corridor_floor_foot_103: { slot: 103, rough: 0.3, floor: 1 },          // (the floor at the walls' feet: corridor.py FOOT_LINES)
  Corridor_floor_foot_101: { slot: 101, rough: 0.3, floor: 1 },
  Corridor_floor_foot_102: { slot: 102, rough: 0.3, floor: 1 },
  Corridor_door_floor: { slot: 110, rough: 0.3, floor: 1 },
  Corridor_plant_frame: { slot: 16, rough: 0.45, kind: 'plantframe', both: 1 },
  Corridor_bed_front: { slot: 23, rough: 0.45, kind: 'bedfront' },
  Corridor_plant_back: { slot: 15, rough: 0.45, kind: 'plantback' },   // (the walled plantation's back: PLANT_BACK)   // (the plantation's bed's front: BED_FRONT)
  Corridor_bed_side: { slot: 21, rough: 0.45, kind: 'bedfront', flat: 1 },   // (its ends: the rows, not darkened along them)
  Corridor_plant_chamfer: { slot: 11, rough: 0.45, both: 1 },   // (its edges' chamfers: darker than the cut -- the user's)   // (the plantation's opening's cut: grey, darker toward the corridor -- PLANT_FRAME)
  // (a stairwell's, corridor.py make_stairwell: its faces by where they face, STAIR_PAINT)
  Corridor_stair_tread: { slot: 101, rough: 0.5 },
  Corridor_stair_riser: { slot: 97, rough: 0.5 },
  Corridor_stair_soffit: { slot: 99, rough: 0.5 },
  Corridor_stair_wall: { slot: 98, rough: 0.5 },
  Corridor_terminal: { slot: 107, rough: 0.5 },
  Corridor_terminal_107: { slot: 107, rough: 0.5 },         // (its circle: its face, its side's two shades -- corridor.py TERMINAL_RING_SHADES)
  Corridor_terminal_103: { slot: 103, rough: 0.5 },
  Corridor_terminal_7: { slot: 7, rough: 0.5 },
  Corridor_terminal_4: { slot: 4, rough: 0.5 },             // (its screen's sides, its box's top: corridor.py TERMINAL_SCREEN_SIDES, TERMINAL_TOP_SLOT)
  Corridor_terminal_100: { slot: 100, rough: 0.5 },             // (the info terminal's notch, corridor.py make_terminal: TERMINAL_SLOT)
  Corridor_stair_side: { slot: 98, rough: 0.5 },            // (the stairs seen from the side, treppes: corridor.py make_stairwell_side, STAIR_SIDE_FILL)
  Corridor_stair_ceiling: { slot: 96, rough: 0.5, kind: 'ceiltilt' },
  Corridor_stair_rightwall: { slot: 98, rough: 0.5, kind: 'tilt' },
  Corridor_stair_backwall: { slot: 98, rough: 0.5, kind: 'tilt', back: true },
  Corridor_stair_leftwall: { slot: 98, rough: 0.5, kind: 'tilt', left: true },          // (the opening's floor: corridor.py DOOR_FLOOR)
  Corridor_door_line_79: { slot: 79, rough: 0.3, floor: 1 },           // (the stripe into a door: corridor.py DOOR_LINE)
  Corridor_door_line_81: { slot: 81, rough: 0.3, floor: 1 },
  Corridor_door_line_82: { slot: 82, rough: 0.3, floor: 1 },
  Corridor_door_line_85: { slot: 85, rough: 0.3, floor: 1 },
  Corridor_line_orange: { slot: 78, rough: 0.3, floor: 1, kind: 'dist', dist: 'orange' },           // (the palette's orange)
  Corridor_door: { slot: 52, rough: 0.45, kind: 'door' },
  Corridor_alcove_wall: { slot: 52, rough: 0.45, kind: 'doorbands' },   // (a niche's back: the door's bands alone -- corridor.py make_door alcove)
  Corridor_door_frame: { slot: 61, rough: 0.45, kind: 'frame' },
  Corridor_door_rim: { slot: 63, rough: 0.45, kind: 'rim' },   // (the door's parts' chamfers and sides: by their facing)
  Corridor_door_groove: { slot: 63, rough: 0.45, kind: 'groove' },             // (its side parts' round the panel: dark, corridor.py DOOR_GROOVE)
  // (the doorbell: the original's sprite on the plate -- BELL)
  Corridor_door_plate: { rgb: [1, 1, 1], rough: 0.5, kind: 'bell' },
  // (the lift's door, corridor.py make_lift_door: its greys the palette's, as the original's _LIFT.M)
  Corridor_lift_steel: { slot: 23, rough: 0.65 },
  Corridor_lift_frame: { slot: 32, rough: 0.35 },
  Corridor_lift_dark: { slot: 6, rough: 0.45 },
  Corridor_lift_cabin: { slot: 8, rough: 0.5 },   // (the shaft's plate, dark: _LIFT.M's ribs' ground)
  Corridor_lift_rib: { slot: 14, rough: 0.5 },     // (its ribs, lighter: the stripes)
  // (the leaves' bevel lines and "i" sign gone -- plain blocks, the door's picture on them: the user's)
};

// corridor.py's door (make_door), its paint by palette slots: bands up it
// (DOOR_BANDS, floor up), the three squares (DOOR_SQUARES up them, their
// sides and the door's sides DOOR_SQUARE_SIDE), the frame by the angle it is
// seen at (DOOR_FRAME, head on to edge on). Heights in corridor.py's z.
// The door's paint floor up (corridor.py DOOR_LAYERS): [from m over the
// floor, entry], a pair the two in a checkerboard -- the original's, all of it in
// DOOR_PX's rows (taller than the walls' KIT_PX by that much, from the floor), then
// 27 cm lower (corridor.py DOOR_PIXEL, DOOR_LAYERS_DOWN; the squares, the sign where they are).
const DOOR_PX = 0.025; const DOOR_DOWN = 0.27;
const PANEL_HALF = 0.945;                        // (the door's panel, half its width: corridor.py centre_w -- its front 1.85 m, 74 DOOR_PX)
const DOOR_LAYERS = [[0.0, 63], [1.0434, [62, 63]], [1.0666, 62], [1.2059, [61, 62]], [1.2291, 61], [1.2755, 60], [1.3916, [59, 60]],
  [1.438, 59], [1.5077, 110], [1.6934, 57], [1.7863, 56], [1.8095, 109], [1.972, 53], [2.3898, 52],
  [2.5988, [102, 52]], [2.6684, 102], [2.7613, 101], [2.8077, 99], [2.8309, 98]].map(([lo, e]) => [lo ? lo * (DOOR_PX / (1.30 / 56)) - DOOR_DOWN : 0.0, e]);
const DOOR_PAINT = (() => {
  const bottom = SECTION.doorBase; const top = SECTION.stripBottom;   // the doors' floor (the old one, corridor.py door_base); the opening's top (the strip's bottom)
  // (the squares on the panel's middle: corridor.py DOOR_SQUARES_UP)
  const mid = (bottom + top) / 2 + 0.2675; const half = 1.25; const gap = 0.01; const size = (half - 0.002) / 2; const centreH = 1.0;   // (corridor.py: the squares x = the door's width / 4)
  const panelBottom = mid - centreH - 0.10;   // (the panel 10 cm lower: corridor.py centre_dz)
  const edges = [panelBottom, (panelBottom + mid - size / 2) / 2, mid, mid + centreH + 0.30 - 0.10 - 0.25];   // (the panel's top 30 cm higher: corridor.py centre_up)
  // (corridor.py make_door's: the bands' 2 cm blend, a 20 cm stripe of half
  // of each where they change -- segments floor up, each [lo, hi, slot, slot])
  const blend = BAKED.doorBlend; const step = BAKED.doorStep;
  const bands = [61, 58, 55, 52, 98];
  const segs = [];
  bands.forEach((slot, k) => {
    segs.push([k ? edges[k - 1] + step / 2 + blend / 2 : bottom, k < edges.length ? edges[k] - step / 2 - blend / 2 : top, slot, slot]);
    if (k < edges.length) segs.push([edges[k] - step / 2 + blend / 2, edges[k] + step / 2 - blend / 2, slot, bands[k + 1]]);
  });
  const edge = half - 0.002;                       // (the outer parts fill the opening: corridor.py fit)
  return { segs, mid, size, edge,
    // (the outer two 0.4x further out, past the door's sides, 1.4x wide: corridor.py)
    squares: [[-(edge + 0.4 * size + edge - size) / 2, 1.4 * size], [0, 1.4 * size], [(edge + 0.4 * size + edge - size) / 2, 1.4 * size]],
    sqStops: [[0.0, 72], [10 / 28, 75], [12 / 28, 76], [13 / 28, 78], [14 / 28, 79], [17 / 28, 81]], sqSide: 72,   // (corridor.py DOOR_SQUARES: sharp)
    frame: [63, 62, 61, 60, 59, 57] };
})();
// The wall blocks' colours (lower, middle, band, base): the port's paint, corridor.py's block_paint
// (vr/corridorkit.js buildKit().blockPaint, its MIDDLE_LAYERS, LOWER_LAYERS, BAND_LAYERS) -- put into BLOCK_BANDS by
// the kit's constructor (setBlockBands), before any material is made. (Its own copy of the tables here, drifted from
// the port's, was never what was painted: gone.)
const C = SECTION.cuts;
// The original's pixel on the wall: a row of the middle block as the wall
// straight ahead has it (its 56 rows over the block's height, 2.3 cm).
const KIT_PX = (C[3] - C[2]) / 56;
const PLANT_PX = 0.035;
// (the plantation's opening's cut, from the wall's back out to the corridor: the original's jambs, light
// inside, dark at their edge -- PFLANZ1.BLK)
const PLANT_FRAME = [18, 17, 16, 15, 13, 11, 8, 5];
// (the plantation's bed's front as the original's, PFLANZ1/2.BLK rows 103..111 -- its rows top down over its
// height (a lip, a band, a groove, a band, a light line, the rest), each grey darker toward its ends, as the
// picture's are: by so many steps of the palette's grey ramp (8..33) -- corridor.py's bed: its top, height, half width)
const BED_FRONT = { rows: [31, 23, 24, 19, 23, 33, 25, 25, 25], darken: 10, top: 0.15, height: 0.55, half: 3.08 };
// (the walled plantation's back: lighter downward, 21 at the floor to 8 under the room's ceiling -- but 14, green or
// orange in some palettes, not a grey in them: skipped -- the palette's grey
// ramp dithered between neighbours in squares as the walls' (KIT_PX_ALONG) -- 4 x 4 ordered: no bands)
const PLANT_BACK = { lo: SECTION.floor, top: SECTION.stripBottom + 0.30, light: 21, dark: 8, hw: 3.35 };   // (hw: corridor.py
// PLANT_ROOM's: its squares whole across it, and up it -- none cut off at its edges)
PLANT_BACK.rows = Math.round((PLANT_BACK.top - PLANT_BACK.lo) / (8.0 / 250));
PLANT_BACK.py = (PLANT_BACK.top - PLANT_BACK.lo) / PLANT_BACK.rows;
PLANT_BACK.px = (2 * PLANT_BACK.hw) / Math.round((2 * PLANT_BACK.hw) / PLANT_BACK.py);
const GREYS = { value: Array.from({ length: 34 }, () => new THREE.Color()) };
const PLANT_FRAME_COLS = { value: PLANT_FRAME.map(() => new THREE.Color()) };                          // (the plantation's plants' pixels, m)
// (the walls' checkerboard: square, about 250 to a cell (the user's) -- a whole number of them along a
// block, 7.95 m (corridor.py wall_length), from its end: 248 of 3.21 cm; up the wall the same size, from
// each layer's top -- the layers themselves as they were, in KIT_PX's rows: a thin one a row of a part)
const KIT_WALL_LEN = 8.0 - 0.05;
const KIT_PX_ALONG = KIT_WALL_LEN / Math.round(KIT_WALL_LEN / (8.0 / 250));
const STAIR_STEP = 2 * 1.6 / 21; const STAIR_LIP = 0.04;   // (a stairwell's step, its lip's height: corridor.py STAIR_STEP_H, STAIR_NOSE_H)
const STAIR_SQUARE = 0.10;                       // (its lip's checkerboard: squares this size, a row from the lip's top)
const BLOCK_BANDS = {
  // (lower, middle, band, base: the port's -- setBlockBands)
  upper: { z: SECTION.top, bands: [[0.80, 108], [0.20, 5]] },   // (the top block, the lamps')
  stripe: { z: [SECTION.top[1], SECTION.top[1] + 0.05], bands: [[0.5, 109], [0.5, 13]] },   // (the 5 cm over the top block: the lamps' top stripe, 109 over 13 -- the user's; 14 once, but the palettes make it green, orange, pink: 13 their grey)
};
// (`above`: the block over its top, z1 -- past the strip -- one entry: a band
// of its own, the shares and z rescaled to the block's top, corridor.py's 3 m)
for (const b of Object.values(BLOCK_BANDS)) if (b.above !== undefined) {
  const [z0, z1] = b.z, f = (z1 - z0) / (SECTION.wall - z0);
  b.bands = [[1 - f, b.above], ...b.bands.map(([share, slot]) => [share * f, slot])]; b.z = [z0, SECTION.wall];
}
for (const b of Object.values(BLOCK_BANDS)) {
  b.cols = { value: b.bands.map(() => new THREE.Color()) };
  b.cols2 = { value: b.bands.map(() => new THREE.Color()) };   // (a pair's second; else the first again)
}
// The blocks' paint as corridor.py laid it along their faces (baked.json
// "blocks", block_paint): each band [z top, z bottom, s top, entry] -- s its
// length along the face from the top, the face's (z, s) table with it, its
// checkerboards' rows counted along the face: the same size on every block,
// whatever its slope. (Without it, the layers above by height.)
function setBlockBands(blocks) {
  for (const [r, b] of Object.entries(blocks || {})) {
    const [z0, z1] = b.z;
    BLOCK_BANDS[r] = { z: [z0, z1], bands: b.bands.map(([zt, zb, , e]) => [(zt - zb) / (z1 - z0), e]),
      sTops: b.bands.map(([, , st]) => st), face: b.face,
      faceTab: { value: b.face.map(([z, sv]) => new THREE.Vector2(z, sv)) } };
    BLOCK_BANDS[r].cols = { value: b.bands.map(() => new THREE.Color()) };
    BLOCK_BANDS[r].cols2 = { value: b.bands.map(() => new THREE.Color()) };
  }
}
// (the ceiling's middle strip's checkerboard band's inner edge, off the
// middle: corridor.py's c_ceil (21 of the original's 47 px to the ceiling's
// edge, CEIL_EDGE) less its single bands (7 px) and the checkerboard's 3 pixels)
// (the ceiling's middle at the top blocks' inner edge, 1.75 m off the middle -- vr/corridorkit.js ceilingEdge: WALL_POLE
// - 0.5 + 0.9 back from the wall's 3.5; 2.2 here before, the checkerboard's squares then begun a ceiling pixel off its
// frame's edge, its outer column cut -- the user's)
const CEIL_EDGE = 1.75;
const CEIL_CHECK_IN = (21 - 7) * (CEIL_EDGE / 47) - 3 * ((SECTION.cuts[3] - SECTION.cuts[2]) / 56);
const END_SLOT = 5, CHAMFER_SLOT = END_SLOT;    // (corridor.py: a block's end toward a junction, dark as over the strip; its chamfer half this, half the wall's)
const JOINT_SLOT = 5;                            // (corridor.py: a block's end in a joint, dark; its chamfer half this)
const glslBands = ({ z: [z0, z1], bands, sTops, face }) => `
  uniform vec3 bandCols[${bands.length}]; uniform vec3 bandCols2[${bands.length}];
  ${face ? `uniform vec2 faceTab[${face.length}];
  float kitFaceS(float z) {                        // (the length along the face from its top, at height z;
    vec2 a = faceTab[0];                           // over its top, on by height, less than 0: the strip's block's
    if (z > a.x) return a.y - (z - a.x);           // part over its strip -- its band's top there)
    for (int k = 1; k < ${face.length}; k++) {
      vec2 b = faceTab[k];
      if (z >= b.x) return mix(a.y, b.y, clamp((a.x - z) / max(a.x - b.x, 1e-6), 0.0, 1.0));
      a = b;
    }
    return a.y;
  }` : `float kitFaceS(float z) { return ${z1.toFixed(4)} - z; }`}
  // (1 on every other of the original's pixels, a checkerboard on the wall:
  // across by height, along by the way the wall runs -- x or z, by its facing)
  float kitChecker(float top, float sf) {          // (its rows from the layer's top, along the face: whole ones)
    float along = abs(vKitObjN.x) > abs(vKitObjN.z) ? vKitObj.z : vKitObj.x;
    vec2 p = vec2(along + ${(KIT_WALL_LEN / 2).toFixed(4)}, sf - top) / ${KIT_PX_ALONG.toFixed(6)};   // (from the block's end; sf past top: the band's own)
    vec2 g = floor(p);
    // (half and half where its pixels get smaller than the screen's: there it
    // would shimmer, a moire -- and the eye mixes them anyway)
    // (its size by the face's own position, smooth -- not p: p restarts at
    // each layer's top, and that jump read as tiny pixels, a line of the mix)
    vec2 q = vec2(along, sf) / ${KIT_PX_ALONG.toFixed(6)};
    float w = max(length(vec2(dFdx(q.x), dFdy(q.x))), length(vec2(dFdx(q.y), dFdy(q.y))));
    return mix(mod(g.x + g.y, 2.0), 0.5, smoothstep(0.5, 1.0, w));
  }
  vec3 bandPaint(float z) {
    // (the band by its length along the face too, as its checkerboard's rows:
    // by height they parted by a hair, a sliver of a row at a layer's edge)
    float sf = kitFaceS(z);
    vec3 c = bandCols[0]; vec3 c2 = bandCols2[0]; float top = ${(sTops ? sTops[0] : 0).toFixed(5)};
    ${(() => { let at = 0; return bands.slice(0, -1).map(([share], k) => { at += share; const st = sTops ? sTops[k + 1] : at * (z1 - z0); return `{ float s = step(${st.toFixed(5)}, sf); c = mix(c, bandCols[${k + 1}], s); c2 = mix(c2, bandCols2[${k + 1}], s); top = mix(top, ${st.toFixed(5)}, s); }`; }).join('\n    '); })()}
    return mix(c, c2, kitChecker(top, sf));
  }
  vec3 bandMix(float z) {                          // (a pair half and half: no checkerboard -- the chamfers')
    float t = (${z1.toFixed(3)} - z) / ${(z1 - z0).toFixed(3)};
    vec3 c = bandCols[0]; vec3 c2 = bandCols2[0];
    ${(() => { let at = 0; return bands.slice(0, -1).map(([share], k) => { at += share; return `{ float s = step(${at.toFixed(4)}, t); c = mix(c, bandCols[${k + 1}], s); c2 = mix(c2, bandCols2[${k + 1}], s); }`; }).join('\n    '); })()}
    return mix(c, c2, 0.5);
  }`;
// The tubes as the original paints its light panels' tubes (its frontal
// panel, FRONTAL4): across each, seen from wherever, its core 38 falling off to
// its edges -- by how far across its width (the facing's sine) a pixel is.
const TUBE_RAMP = [38, 96, 98, 101, 103];   // (core to edge: the frontal panel's, FRONTAL4 6..15 -- white at the core)
const TUBE_COLS = { value: TUBE_RAMP.map(() => new THREE.Color()) };
const GLSL_TUBE = `
  uniform vec3 tubeCols[${TUBE_RAMP.length}];
  vec3 tubePaint(float across) {                   // (0 at the core, 1 at the edge as seen)
    float k = floor(clamp(across, 0.0, 0.9999) * ${TUBE_RAMP.length.toFixed(1)});
    vec3 c = tubeCols[0];
    ${TUBE_RAMP.slice(1).map((_, k) => `c = mix(c, tubeCols[${k + 1}], step(${(k + 1).toFixed(1)}, k));`).join('\n    ')}
    return c;
  }`;
// The lamps (corridor.py: each group one panel on its cut in the top block's
// face, round LAMP_ZONE's middle, its UVs u along, v up): painted here -- the
// two tubes' bands (LAMP_ACROSS) and the blue between (LAMP.lampUp the group's
// middle off the panel's, each tube 41 cm, LAMP.lampHalf half that); the
// stripes beside it the top block's. Sizes in m (corridor.py's tube_length, between).
const LAMP_FACE = 0.85 * Math.SQRT2;              // (the top block's 45 degree face's length)
const LAMP_ZONE = [0.22, 0.97];                   // (corridor.py LAMP_ZONE)
const LAMP_W = 0.03 + 4 * 0.205;                 // (the panel: the tubes' width, corridor.py between, LAMP_TUBE -- on the lamps' cut)
// (the lamps' rule, corridor.py's: three groups a wall, the outer ones'
// tubes LAMP_RULE.edge in from the wall's ends (10 cm short of its 3 cm
// chamfer), LAMP_RULE.gap between them,
// the three alike in the rest -- on a curve bendPiece keeps the distances,
// the groups longer or shorter)
const LAMP_RULE = { wall: 8.0 - 0.05, edge: 0.03 + 0.10, gap: 0.10 };
LAMP_RULE.group = (LAMP_RULE.wall - 2 * LAMP_RULE.edge - 2 * LAMP_RULE.gap) / 3;
const LAMP_GEOM = { length: LAMP_RULE.group, between: 0.03 };
const LAMP = { lampUp: { value: 0.0 }, lampHalf: { value: 0.205 } };   // (corridor.py LAMP_TUBE)
// (the stripes along a group, as the original's (a corridor screenshot, the
// second ring's lamps), apart (the user's): from the tubes out, above them a
// line of the block's 108, the stripe 107 over 109, 108 to the panel's top
// -- the upper stripe, 109 over 13, the 5 cm over the top block
// (BLOCK_BANDS.stripe); below them 108, then 109; [entry, m] each)
const LAMP_STRIPES = {
  above: [[108, 0.015], [109, 0.015], [107, 0.015]],
  below: [[108, 0.015], [109, 0.015]],
};
// (the stripes on along the whole wall, not the groups' length
// alone: the top block's bands get them too, at the same heights -- its 45
// degree face, a line's height its place up the face over sqrt 2; the
// panel's middle LAMP_ZONE's, the lines `reach` and on off it; not on past
// the outer groups, Corridor_upper_plain)
{
  const [z0, z1] = SECTION.top, H = z1 - z0;
  const mid = LAMP_FACE * (LAMP_ZONE[0] + LAMP_ZONE[1]) / 2;
  const reach = LAMP_GEOM.between / 2 + 2 * LAMP.lampHalf.value;
  const lines = [];                                // ([share top, share bottom, entry])
  for (const [side, dir] of [['above', 1], ['below', -1]]) {
    let at = 0;
    for (const [e, w] of LAMP_STRIPES[side]) {
      const u = [mid + dir * (reach + at), mid + dir * (reach + at + w)];
      at += w;
      if (e === 108) continue;                     // (the block's own)
      // (on the flat face beside the lamps' cut, and the gaps')
      const [ta, tb] = u.map((v) => (z1 - (z0 + v / Math.SQRT2)) / H).sort((p, q) => p - q);   // (shares from the top)
      lines.push([ta, tb, e]);
    }
  }
  const up = BLOCK_BANDS.upper, ends = [];
  BLOCK_BANDS.upperPlain = { z: up.z, bands: up.bands, cols: up.cols, cols2: up.cols2 };   // (the stripes only between the groups)
  let at = 0;
  for (const [share, slot] of up.bands) { ends.push([at, at + share, slot]); at += share; }
  const cuts = [...new Set([0, 1, ...ends.map(([, t]) => t), ...lines.flatMap(([a, b]) => [a, b])])].sort((p, q) => p - q);
  up.bands = cuts.slice(0, -1).map((t, k) => {
    const m = (t + cuts[k + 1]) / 2;
    const line = lines.find(([a, b]) => m > a && m < b);
    const slot = line ? line[2] : ends.find(([a, b]) => m >= a && m < b)[2];
    return [cuts[k + 1] - t, slot];
  });
  up.cols = { value: up.bands.map(() => new THREE.Color()) };
  up.cols2 = { value: up.bands.map(() => new THREE.Color()) };
}
// (across the panel, from a tube's outer edge in: the original's bands --
// palette 1's 506161 618191 71aea1 91d291, the core f2f2b2, 91d291 618191 --
// then the blue 4c69ce between the two, and the other tube the same way back
// out (the user's); each tube's bands alike in width)
const LAMP_ACROSS = [106, 103, 101, 98, 96, 98, 103];
const LAMP_MIDDLE = 52;
const LAMP_COLS = { value: [...LAMP_ACROSS, LAMP_MIDDLE].map(() => new THREE.Color()) };
const GLSL_LAMP = `
  uniform float lampUp; uniform float lampHalf; uniform vec3 lampCols[${LAMP_ACROSS.length + 1}];
  vec3 lampPaint(vec2 uv) {                        // (uv: the variant's own, v up -- vKitUv)
    float y = (1.0 - uv.y) * ${LAMP_W.toFixed(4)} - ${(LAMP_W / 2).toFixed(4)} - lampUp;   // (m up the face, from the group's middle)
    float ay = abs(y);
    float reach = ${(LAMP_GEOM.between / 2).toFixed(4)} + 2.0 * lampHalf;   // (the tubes' outer edges)
    if (ay < ${(LAMP_GEOM.between / 2).toFixed(4)}) return lampCols[${LAMP_ACROSS.length}];   // (between the tubes)
    int k = int(clamp(floor((reach - ay) / (2.0 * lampHalf) * ${LAMP_ACROSS.length.toFixed(1)}), 0.0, ${(LAMP_ACROSS.length - 1).toFixed(1)}));
    vec3 c = lampCols[0];
    ${LAMP_ACROSS.slice(1).map((_, k) => `if (k == ${k + 1}) c = lampCols[${k + 1}];`).join('\n    ')}
    return c;
  }`;
// The floor by its distance from you, as the original draws it: darker near,
// lighter far -- read off its screenshot of a straight corridor row by row,
// each row's distance by the corridor's joints: the rings where its cells
// meet cross the horizon row 148, 74, 38 and 20 px from the middle, half as
// far each cell further (the original's view: the nearest 3.75 m off, a cell 7.5
// m), the floor 2.0 m under the eye there (0.533 of a ring's half width
// under the horizon) -- in our 8 m cells. Its floor nearer than ~7.6 m is
// under the picture: the nearest band on to you. [from m, entry] each, a
// pair a checkerboard of the two.
const FLOOR_DIST = {
  floor: [[0, 103], [6.2, [102, 103]], [6.6, 102], [9.5, [101, 102]], [9.9, 101], [18.0, [99, 101]], [20.5, 99],
    [24.0, [98, 99]], [30.0, 98]],   // (tried live, U/J I/K: the user's)
  strip: [[0, 102], [6.0, 101], [6.9, [99, 101]], [7.3, 99], [8.0, [98, 99]], [8.7, 98], [13.0, [97, 98]], [15.0, 97],
    [17.0, [96, 97]], [19.0, 96], [21.0, [38, 96]], [23.0, 38]],   // (tried live, U/J I/K: the user's)
  orange: [[0, 78], [11, 79], [13, 81]],   // (the user's)
  // (the ceiling beside its middle strip: 108 near, on to 107, 109 and the
  // blue 52 far off -- its rows above the horizon as the floor's below)
  ceiling: [[0, 108], [14, [107, 108]], [16, 107], [18, [107, 109]], [20, 109], [22, [52, 109]], [24, 52]],   // (the user's)
};
export { FLOOR_DIST, KIT_PX };
// The kit's colour tables in one texture (2026-12-31, the user's: more frames). Every kit material had some 35 arrays of
// colours as uniforms -- the palette's greys, the doors' bands, the tubes', the sectors' -- the same objects in all of
// them; three uploads a material's arrays whenever it changes material, flattening each colour on the way, with no
// cache: some 730 floats and 35 calls at each of ~360 switches a frame and eye, half the CPU's frame. Now each array
// has its place in one row of texels (KIT_TAB, packed once a frame: updateKitTable), its reads in the shader
// `name[i]` -> `kitTab(place + i)` (tableShader), the uniform gone. A place an array's for good, given as it is
// first met: a program shared by its cache key reads the same arrays (bands, dist: in the key), at the same places.
const KIT_TAB_W = 512;
const KIT_TAB = new THREE.DataTexture(new Float32Array(KIT_TAB_W * 4), KIT_TAB_W, 1, THREE.RGBAFormat, THREE.FloatType);
KIT_TAB.minFilter = KIT_TAB.magFilter = THREE.NearestFilter; KIT_TAB.generateMipmaps = false; KIT_TAB.needsUpdate = true;
const KIT_TAB_U = { value: KIT_TAB }, tabAt = new Map();   // (uniform object -> its first texel)
let tabEnd = 0;
// (the kinds: GLSL type, texels an element, the read; a mat4 by its columns. Only arrays all materials share --
// panelTiles is each material's own: a place by the uniform object, the program by its key, it would read another's)
const TAB_KIND = { vec3: [1, (i) => `kitTab( ${i} ).rgb`], vec4: [1, (i) => `kitTab( ${i} )`], mat4: [4, (i) => `kitTabM( ${i} )`] };
const TAB_SKIP = new Set(['panelTiles']);
const kindOf = (u) => {
  const v = u?.value; if (!Array.isArray(v) || !v.length) return null;
  if (v.every((c) => c?.isColor || c?.isVector3)) return 'vec3';
  if (v.every((c) => c?.isVector4)) return 'vec4';
  if (v.every((c) => c?.isMatrix4)) return 'mat4';
  return null;
};
function tabPlace(u, kind) {
  let at = tabAt.get(u);
  if (at === undefined) {
    const n = u.value.length * TAB_KIND[kind][0];
    if (tabEnd + n > KIT_TAB_W) return -1;   // (full: left a uniform)
    at = tabEnd; tabEnd += n; tabAt.set(u, at); packTable(u, at);
  }
  return at;
}
function packTable(u, at) {
  const a = KIT_TAB.image.data; let changed = false, o = at * 4;
  const put = (x, y, z, w) => { if (a[o] !== x || a[o + 1] !== y || a[o + 2] !== z || a[o + 3] !== w) { a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = w; changed = true; } o += 4; };
  for (const c of u.value) {
    if (c.isColor) put(c.r, c.g, c.b, 0);
    else if (c.isMatrix4) { const e = c.elements; for (let k = 0; k < 16; k += 4) put(e[k], e[k + 1], e[k + 2], e[k + 3]); }
    else put(c.x, c.y, c.z, c.w ?? 0);
  }
  if (changed) KIT_TAB.needsUpdate = true;
}
/** Once a frame: the tables as they are now into their texels (the palette, the sectors' lights, the lifts' tracks). */
export function updateKitTable() { for (const [u, at] of tabAt) packTable(u, at); }
/** `name[i]` -> the read of element `at + i * per` in `src`, the brackets balanced. */
function readsToTab(src, name, at, per, read) {
  const re = new RegExp(`\\b${name}\\s*\\[`, 'g'); let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    let d = 1, j = m.index + m[0].length;
    for (; j < src.length && d; j++) { if (src[j] === '[') d++; else if (src[j] === ']') d--; }
    const i = src.slice(m.index + m[0].length, j - 1);
    out += src.slice(last, m.index) + read(per === 1 ? `${at} + int( ${i} )` : `${at} + ${per} * int( ${i} )`);
    last = j; re.lastIndex = j;
  }
  return out + src.slice(last);
}
// A kit material drawn as a BatchedMesh (vr/cellbatch.js, 2026-12-31, the user's: fewer draws): the cells' copies of every
// shape with this material's name in one draw, each copy's own of what told the cells' materials apart -- its walls
// (kitWalls), its sides' sectors (kitSides) and its own sector (the strip's yellow), its panels' tiles -- from a texture
// of KIT_INST_TEXELS texels a copy (its index from three's batching, gl_DrawID's), not uniforms. Off a BatchedMesh the
// uniforms as before (USE_BATCHING in the vertex shader, KIT_BATCHED in the fragment's).
export const KIT_INST_TEXELS = 8;
function batchShader(shader, spec) {
  let f = shader.fragmentShader;
  const has = { walls: f.includes('uniform vec4 kitWalls;'), sides: f.includes('uniform vec4 kitSides;'), tiles: f.includes('uniform vec4 panelTiles[4];') };
  shader.vertexShader = '#ifdef USE_BATCHING\nflat varying highp float vKitInst;\n#endif\n' + shader.vertexShader.replace('#include <batching_vertex>', '#include <batching_vertex>\n#ifdef USE_BATCHING\n  vKitInst = getIndirectIndex( gl_DrawID );\n#endif');
  const swap = (decl, glob) => { f = f.replace(decl, `\n#ifdef KIT_BATCHED\n${glob}\n#else\n${decl}\n#endif\n`); };
  if (has.walls) swap('uniform vec4 kitWalls;', 'vec4 kitWalls;');
  if (has.sides) swap('uniform vec4 kitSides;', 'vec4 kitSides;');
  if (has.tiles) swap('uniform vec4 panelTiles[4];', 'vec4 panelTiles[4];');
  f = `#ifdef KIT_BATCHED\nflat varying highp float vKitInst; uniform highp sampler2D kitInstTex;\nvec4 kitInst( int k ) { int i = int( vKitInst + 0.5 ) * ${KIT_INST_TEXELS} + k, w = textureSize( kitInstTex, 0 ).x; return texelFetch( kitInstTex, ivec2( i % w, i / w ), 0 ); }\n#endif\n` + f;
  const load = [has.walls && 'kitWalls = kitInst( 0 );', has.sides && 'kitSides = kitInst( 1 );', has.tiles && 'for ( int i = 0; i < 4; i ++ ) panelTiles[ i ] = kitInst( 3 + i );'].filter(Boolean).join(' ');
  const at = f.lastIndexOf('void main() {');
  if (at >= 0) f = f.slice(0, at) + `void main() {\n#ifdef KIT_BATCHED\n  ${load}\n#endif\n` + f.slice(at + 'void main() {'.length);
  // (the strip's yellow its sector's: SECTOR_COLS by the copy's sector -- colour() put it in the material's colour)
  if (spec.rgb === FIXED_YELLOW && has.sides) f = f.replace('vec4 diffuseColor = vec4( diffuse, opacity );',
    `vec4 diffuseColor = vec4( diffuse, opacity );\n#ifdef KIT_BATCHED\n  { vec4 sc = kitInst( 2 ); if ( sc.y > 0.5 ) diffuseColor.rgb = kitSectorCols[ int( sc.x + 0.5 ) ] * ${(spec.shade ?? 1).toFixed(4)}; }\n#endif`);
  // (three defines USE_BATCHING for the vertex shader alone: the fragment's own flag, from its parameters)
  shader.fragmentShader = (shader.batching ? '#define KIT_BATCHED\n' : '') + f;
}
/** A kit material's shader, its colour tables read from KIT_TAB. */
function tableShader(shader) {
  let used = false;
  for (const [name, u] of Object.entries(shader.uniforms)) {
    const kind = !TAB_SKIP.has(name) && kindOf(u); if (!kind) continue;
    const decl = new RegExp(`uniform\\s+${kind}\\s+${name}\\s*\\[[^\\]]*\\]\\s*;`);
    if (!decl.test(shader.vertexShader) && !decl.test(shader.fragmentShader)) continue;
    const at = tabPlace(u, kind); if (at < 0) continue;
    const [per, read] = TAB_KIND[kind];
    for (const k of ['vertexShader', 'fragmentShader']) shader[k] = readsToTab(shader[k].replace(decl, ''), name, at, per, read);
    delete shader.uniforms[name]; used = true;
  }
  if (!used) return;
  shader.uniforms.kitTabTex = KIT_TAB_U;
  const head = 'uniform highp sampler2D kitTabTex;\nvec4 kitTab( int i ) { return texelFetch( kitTabTex, ivec2( i, 0 ), 0 ); }\n'
    + 'mat4 kitTabM( int i ) { return mat4( kitTab( i ), kitTab( i + 1 ), kitTab( i + 2 ), kitTab( i + 3 ) ); }\n';
  for (const k of ['vertexShader', 'fragmentShader']) if (shader[k].includes('kitTab')) shader[k] = head + shader[k];
}
   // (the Erlebniswelt's landings banded as the corridor's floor: vr/room.js)
for (const f of Object.values(FLOOR_DIST)) {
  f.froms = { value: f.map(([from]) => from) };   // (live: setStripBand -- the bands' starts, to try)
  f.cols = { value: f.map(() => new THREE.Color()) };
  f.cols2 = { value: f.map(() => new THREE.Color()) };
}
// (a square round you, not a circle: the larger of the two distances along
// your cell's own axes -- FLOOR_AXIS, its heading's cos and sin: setFloorAxis)
const FLOOR_AXIS = { value: new THREE.Vector2(1, 0) };
// (and its middle: your cell's, not your eye's -- the bands by the cell you stand in, still as you move about in it;
// they change with a step -- the user's)
const FLOOR_CENTRE = { value: new THREE.Vector2(0, 0) };
/** Your cell's heading and middle (vr/main.js: its pose's th, x, z), for the floor's square round you. */
export function setFloorAxis(th, x = null, z = null) { FLOOR_AXIS.value.set(Math.cos(th), Math.sin(th)); if (x !== null) FLOOR_CENTRE.value.set(x, z); }

const glslDist = (bands) => `
  uniform vec3 distCols[${bands.length}]; uniform vec3 distCols2[${bands.length}]; uniform vec2 floorAxis; uniform vec2 floorCentre;
  uniform float distFroms[${bands.length}];
  vec3 distPaint() {
    vec2 r = vKitWorld.xz - floorCentre;
    vec2 q = vec2(dot(r, floorAxis), dot(r, vec2(-floorAxis.y, floorAxis.x)));
    float d = max(abs(q.x), abs(q.y));
    vec3 c = distCols[0]; vec3 c2 = distCols2[0];
    ${bands.slice(1).map((_, k) => `{ float s = step(distFroms[${k + 1}], d); c = mix(c, distCols[${k + 1}], s); c2 = mix(c2, distCols2[${k + 1}], s); }`).join('\n    ')}
    // (its checkerboard on the floor: the walls' pixels, its grid along your
    // cell's axes -- q -- so it runs with the corridor, bent or not)
    vec2 p = (q + vec2(dot(floorCentre, floorAxis), dot(floorCentre, vec2(-floorAxis.y, floorAxis.x)))) / ${KIT_PX.toFixed(6)};
    float w = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    float k = mix(mod(floor(p.x) + floor(p.y), 2.0), 0.5, smoothstep(0.5, 1.0, w));
    return mix(c, c2, k);
  }`;
// The panel's bottom chamfer, the door's middle out, a wall pixel each: the
// original's (FTUER5's row 94, x 1-34), its blues and purples brighter where
// the light catches it, 53 the brightest; past them the last (the 45 degree
// cuts: 110, 109 at their ends).
const DOOR_EDGE = [62, 60, 60, 110, 109, 109, 53, 53, 53, 53, 53, 53, 109, 109, 109, 56, 57,
  110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 110, 60, 60, 60, 62, 62];
// The door's frame, the opening's sides (the jamb): the original's (the ring
// door's, palette 15 seen from the side) by height -- from the floor up to
// the panel's bottom edge [m over the floor, entry], a pair a checkerboard
// (59 28287d, 60 202071, 61 1c1c65, 62 181859, 63 14144c); 63 on to the
// squares, 62 by them, 60 above -- but for its upper corner by the door,
// on the top block: 110 next to the door, then 59, wider the higher
// (JAMB_CORNER: px off the door at the top block's top, the 59's width).
// Facing up 110 (the opening's floor's, corridor.py DOOR_FLOOR); facing
// down 63.
const JAMB_PANEL = DOOR_PAINT.mid - 0.2675 - 0.88;      // (the panel's bottom: corridor.py panel_bottom)
const JAMB_CHECK = JAMB_PANEL - 2 * KIT_PX;              // (the checkerboard: two rows of the walls' pixel, under the panel's bottom)
const JAMB_LOW = [...[[0, 59], [3 / 11, 60], [4 / 11, 61], [6 / 11, 62]]
  .map(([f, e]) => [SECTION.floor + f * (JAMB_CHECK - SECTION.floor), e]), [JAMB_CHECK, [62, 63]], [JAMB_PANEL, 63]];   // (the original's rows, 3 1 2 5, then the 2)
const JAMB_BANDS = [...JAMB_LOW, [DOOR_PAINT.mid - DOOR_PAINT.size / 2, 62], [DOOR_PAINT.mid + DOOR_PAINT.size / 2, 60]];
const JAMB_CORNER = [14, 4];
// A stairwell's right wall (corridor.py make_stairwell's, Corridor_stair_rightwall):
// layers of these entries, top down, evenly from STAIR_TILT.hi down to .lo (metres
// over the ground floor's level at the room's front: what the opening shows of
// the wall from the corridor), tilted -- the colour's axis turned STAIR_TILT.deg
// from upright toward the opening; between each two three layers of both in
// squares (.square): a quarter of the next, half (a checkerboard), three
// quarters, each a layer as high; past them the first or the last.
const STAIR_TILT = { cols: [108, 107, 106, 104, 103, 102, 101, 100, 99, 97], deg: 25, lo: 0.2, hi: 4.0, front: 4.06, square: 0.08, rightSquare: 0.10, layerH: 0.20, rightLayerH: 0.10, rightDown: 5, rightWidths: {},   // (rightWidths: some of its layers their own width, from the top -- none now: all rightLayerH)
    // (rightDown: the right wall's pattern that many layers lower than the corner's match)
 
  // (and its back wall: the same layers, level, a square high each, from the back landing at eye height up -- .backFrom,
  // corridor.py STAIR_RISE: 81c291, 99, its first; Corridor_stair_backwall)
  backFrom: 10 * 2 * 1.6 / 21, backFirst: 32,   // (backFrom: the back landing's right half's top, corridor.py's)
  steps: 4, depth: 3.0 };   // (depth: the back wall off the room's front, corridor.py STAIR_D)   // (steps: a colour's layers, it and the three between it and the next)
// And its ceiling: layers from the near right corner (seen from the corridor)
// toward the far left, .deg off the room's width (90: along the stairs), these entries in .layerW layers with the
// walls' dither between (a quarter, half, three quarters), STAIR_TILT.square squares
// along them -- right: the room's depth turned a quarter clockwise, in any cell.
const STAIR_CEIL = { cols: [98, 97, 96, 38], layerW: 0.24, half: 1.5, deg: 60,
  widths: { 4: 0.08, 5: 0.08, 6: 0.08 } };   // (some layers their own width: the pure 97, c2e2a1, and the two after it, one row each -- the lighter ones nearer)
// And its left wall: these entries top down, in layers .layerH across, tilted as the right
// wall's, squares .square; its top .top over the floor at the back left corner. Under the
// back landing the back wall takes them too (level, to meet the left's in the corner).
const STAIR_LEFT = { cols: [108, 107, 106, 104, 103, 102, 101, 100, 99, 98, 97, 96], layerH: 0.10, square: 0.10, top: 3.2, up: 8, backRows: 2 };   // (up: the pattern that many layers higher; backRows: the back wall's rows a layer under the landing)
const PAINT = {
  leftCols: { value: STAIR_LEFT.cols.map(() => new THREE.Color()) },
  ceilCols: { value: STAIR_CEIL.cols.map(() => new THREE.Color()) },
  tiltCols: { value: STAIR_TILT.cols.map(() => new THREE.Color()) },
  doorBand: { value: DOOR_LAYERS.map(() => new THREE.Color()) }, doorBand2: { value: DOOR_LAYERS.map(() => new THREE.Color()) },
  doorRim: { value: [96, 101, 110, 110, 62].map(() => new THREE.Color()) },
  doorEdge: { value: DOOR_EDGE.map(() => new THREE.Color()) },
  doorSq: { value: Array.from({ length: 6 }, () => new THREE.Color()) },
  doorSide: { value: new THREE.Color() },
  doorFrame: { value: Array.from({ length: 6 }, () => new THREE.Color()) },
  jambBand: { value: JAMB_BANDS.map(() => new THREE.Color()) }, jambBand2: { value: JAMB_BANDS.map(() => new THREE.Color()) },
  jambCorner: { value: [59, 110].map(() => new THREE.Color()) }, jambUp: { value: new THREE.Color() },
};
const GLSL_TERRAZZO = `
  vec3 tzHash(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
    return fract(sin(p) * 43758.5453123);
  }
  vec2 tzCell(vec3 x) {                            // Voronoi: the nearest point's distance, its cell's random
    vec3 i = floor(x); vec3 f = fract(x); float best = 9.0; float id = 0.0;
    for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int n = -1; n <= 1; n++) {
      vec3 g = vec3(float(n), float(j), float(k)); vec3 r = g + tzHash(i + g) - f; float d = dot(r, r);
      if (d < best) { best = d; id = tzHash(i + g + 17.0).x; }
    }
    return vec2(sqrt(best), id);
  }
  vec3 terrazzo(vec3 colour, vec3 p) {             // corridor.py terrazzo_material: chips of two sizes
    vec2 b = tzCell(p * 30.0); vec2 s = tzCell(p * 90.0);
    float inBig = smoothstep(0.32, 0.28, b.x); float inSmall = smoothstep(0.28, 0.24, s.x);
    float shade = mix(s.y, b.y, min(inBig, 1.0)); float chip = max(inBig, inSmall);
    vec3 chipColour = shade > 0.92 ? vec3(0.85, 0.85, 0.82) : colour * mix(0.5, 1.5, shade);
    return mix(colour * 0.85, chipColour, chip);
  }`;
const GLSL_DOOR = `
  uniform vec3 doorBand[${DOOR_LAYERS.length}]; uniform vec3 doorBand2[${DOOR_LAYERS.length}]; uniform vec3 doorSq[6]; uniform vec3 doorSide; uniform float doorTurn;
  vec2 doorLocal(vec2 b) {                         // corridor.py's (x, y) in the cell -> the door's frame
    float a = -doorTurn * 1.5707963; return vec2(b.x * cos(a) - b.y * sin(a), b.x * sin(a) + b.y * cos(a));
  }
  vec3 doorBands(vec3 o, vec3 n) {                 // (the door's bands alone, no squares: a niche's back -- along
    float y = abs(n.x) > abs(n.z) ? o.z : o.x; float z = o.y;   // the wall by its facing, not the door's frame)
    vec3 c = doorBand[0]; vec3 c2 = doorBand2[0];
    ${DOOR_LAYERS.slice(1).map(([lo], k) => `{ float s = step(${(SECTION.doorBase + lo).toFixed(4)}, z); c = mix(c, doorBand[${k + 1}], s); c2 = mix(c2, doorBand2[${k + 1}], s); }`).join('\n    ')}
    vec2 pp = vec2(y, ${(SECTION.doorBase + 3.005 * (DOOR_PX / (1.30 / 56)) - DOOR_DOWN).toFixed(4)} - z) / ${DOOR_PX.toFixed(6)} + vec2(0.0, 0.5);
    float w = max(length(vec2(dFdx(pp.x), dFdy(pp.x))), length(vec2(dFdx(pp.y), dFdy(pp.y))));
    return mix(c, c2, mix(mod(floor(pp.x) + floor(pp.y), 2.0), 0.5, smoothstep(0.5, 1.0, w)));
  }
  vec3 doorPaint(vec3 o, vec3 n, out float glowing) {
    vec2 p = doorLocal(vec2(o.x, -o.z)); vec2 q = doorLocal(vec2(n.x, -n.z));
    float y = p.y; float z = o.y;
    vec3 c = doorBand[0]; vec3 c2 = doorBand2[0];   // (the original's bands, floor up: DOOR_LAYERS -- a pair a checkerboard)
    ${DOOR_LAYERS.slice(1).map(([lo], k) => `{ float s = step(${(SECTION.doorBase + lo).toFixed(4)}, z); c = mix(c, doorBand[${k + 1}], s); c2 = mix(c2, doorBand2[${k + 1}], s); }`).join('\n    ')}
    { vec2 pp = vec2(y, ${(SECTION.doorBase + 3.005 * (DOOR_PX / (1.30 / 56)) - DOOR_DOWN).toFixed(4)} - z) / ${DOOR_PX.toFixed(6)} + vec2(0.0, 0.5);   /* (rows from the panel's top, half a row in: the original's -- DOOR_PX's, scaled and lowered as the bands) */ float w = max(length(vec2(dFdx(pp.x), dFdy(pp.x))), length(vec2(dFdx(pp.y), dFdy(pp.y))));
      c = mix(c, c2, mix(mod(floor(pp.x) + floor(pp.y), 2.0), 0.5, smoothstep(0.5, 1.0, w))); }
    float inside = 0.0;
    ${DOOR_PAINT.squares.map(([sy, sw]) => `inside = max(inside, step(abs(y - ${sy.toFixed(4)}), ${(sw / 2).toFixed(4)}) * step(abs(z - ${DOOR_PAINT.mid.toFixed(4)}), ${(DOOR_PAINT.size / 2).toFixed(4)}));`).join('\n    ')}
    float t = clamp((z - ${(DOOR_PAINT.mid - DOOR_PAINT.size / 2).toFixed(4)}) / ${DOOR_PAINT.size.toFixed(4)}, 0.0, 1.0);
    // (towards the door's sides through the same ramp, 0.65 to 0.35 from 0.3x to 0.15x off the side: corridor.py)
    t = min(t, mix(0.65, 0.0, clamp((abs(y) - ${(DOOR_PAINT.edge - 0.25 * DOOR_PAINT.size).toFixed(4)}) / ${(0.1 * DOOR_PAINT.size).toFixed(4)}, 0.0, 1.0)));   // (its outer end red: the original's 4 px)
    vec3 face = doorSq[0];
    ${DOOR_PAINT.sqStops.slice(1).map(([pos], k) => `face = mix(face, doorSq[${k + 1}], step(${pos.toFixed(4)}, t));`).join('\n    ')}
    vec3 paint = abs(q.x) > 0.5 ? face : doorSide; // facing the corridor, or turned aside
    glowing = inside;
    return mix(c, paint, inside);
  }`;
const GLSL_FRAME = `
  uniform vec3 doorFrame[6];
  vec3 framePaint(float facing) {                  // 0 head on .. 1 edge on
    float f = clamp(facing, 0.0, 1.0) * 5.0; int i = int(min(floor(f), 4.0));
    vec3 a = doorFrame[0]; vec3 b = doorFrame[1];
    for (int k = 0; k < 5; k++) if (k == i) { a = doorFrame[k]; b = doorFrame[k + 1]; }
    return mix(a, b, fract(f));
  }
  uniform vec3 jambBand[${JAMB_BANDS.length}]; uniform vec3 jambBand2[${JAMB_BANDS.length}]; uniform vec3 jambCorner[2]; uniform vec3 jambUp;
  vec3 frameRamp(vec3 o, float up) {              // (the door's jamb: JAMB_BANDS)
    if (up > 0.5) return jambUp;
    if (up < -0.5 || o.y > ${(SECTION.stripBottom - 0.004).toFixed(4)}) return jambBand[${JAMB_LOW.length - 1}];   /* (the opening's top, and its last few mm: the chamfers' corners) */
    float y = o.y; vec3 c = jambBand[0]; vec3 c2 = jambBand2[0];
    ${JAMB_BANDS.slice(1).map(([from], k) => `if (y >= ${from.toFixed(4)}) { c = jambBand[${k + 1}]; c2 = jambBand2[${k + 1}]; }`).join('\n    ')}
    vec2 pp = vec2(max(abs(o.x), abs(o.z)), y - ${JAMB_CHECK.toFixed(4)}) / ${KIT_PX.toFixed(6)};   /* (across the jamb its depth; rows from the checkerboard's bottom) */
    float w = max(length(vec2(dFdx(pp.x), dFdy(pp.x))), length(vec2(dFdx(pp.y), dFdy(pp.y))));
    c = mix(c, c2, mix(mod(floor(pp.x) + floor(pp.y), 2.0), 0.5, smoothstep(0.5, 1.0, w)));
    /* (the upper corner by the door: off the door's side parts, corridor.py x -4.01 -- door_back + 0.12 -- in px) */
    float s = clamp((y - ${SECTION.cuts[4].toFixed(4)}) / ${(SECTION.stripBottom - SECTION.cuts[4]).toFixed(4)}, 0.0, 1.0);
    float off = (4.01 - max(abs(o.x), abs(o.z))) / ${KIT_PX.toFixed(6)};
    if (s > 0.0 && off < ${JAMB_CORNER[0].toFixed(1)} * s + ${JAMB_CORNER[1].toFixed(1)}) c = off < ${JAMB_CORNER[0].toFixed(1)} * s ? jambCorner[1] : jambCorner[0];
    return c;
  }`;

// The doorbell (corridor.py make_door): the original's sprite (corr_gmod01__TUER.M,
// 22 x 21 palette indices, top row first) on the plate, a pixel the walls'
// (KIT_PX: the original's middle square 38 of them wide), centred on the door's
// line (DOOR_PAINT.mid); its colours the palette's (BakedKit.colour fills the
// texture), each pixel a whole one, the mip levels mixing them far off.
const BELL_SPRITE = [
  '102 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 102',
  '108 102 102 48 48 48 48 48 48 96 38 38 96 48 48 48 48 48 48 102 102 108',
  '108 48 48 101 104 104 104 104 104 104 104 104 104 104 104 104 104 104 101 48 48 108',
  '108 48 48 101 104 104 104 104 104 104 104 104 104 104 104 104 104 104 101 48 48 108',
  '108 101 101 101 1 1 1 1 1 1 1 1 1 1 1 1 1 1 101 101 101 108',
  '108 101 101 101 1 1 1 1 57 110 110 110 110 57 1 1 1 1 101 101 101 108',
  '108 101 101 101 1 1 1 110 110 1 1 1 1 110 110 1 1 1 101 101 101 108',
  '108 101 101 101 1 1 1 110 110 1 1 1 1 110 110 1 1 1 101 101 101 108',
  '108 101 101 101 3 3 3 54 54 1 43 43 1 54 54 3 3 3 101 101 101 108',
  '108 101 101 102 63 63 63 72 72 1 1 1 1 72 72 63 63 63 102 101 101 108',
  '108 102 102 103 63 63 63 63 67 72 74 74 72 67 63 63 63 63 103 102 102 108',
  '108 102 102 103 63 63 63 63 63 63 63 63 63 63 63 63 63 63 103 102 102 108',
  '108 102 102 103 8 8 8 8 8 8 8 8 8 8 8 8 8 8 103 102 102 108',
  '108 103 103 104 101 101 101 48 48 96 38 38 96 48 48 101 101 101 104 103 103 108',
  '108 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 108',
  '108 104 104 48 48 48 48 48 48 48 107 107 48 48 48 48 48 48 48 104 104 108',
  '108 104 104 48 48 48 48 48 48 48 107 107 48 48 48 48 48 48 48 104 104 108',
  '108 104 104 102 102 102 102 102 102 102 108 108 102 102 102 102 102 102 102 104 104 108',
  '108 104 104 102 102 102 102 102 102 102 8 8 102 102 102 102 102 102 102 104 104 108',
  '108 53 53 108 107 107 108 107 107 108 107 107 108 107 107 108 107 107 108 53 53 108',
  '108 53 53 108 107 107 108 107 107 108 107 107 108 107 107 108 107 107 108 53 53 108',
].map((r) => r.split(' ').map(Number));
const BELL_W = BELL_SPRITE[0].length, BELL_H = BELL_SPRITE.length;
const bellTex = new THREE.DataTexture(new Uint8Array(BELL_W * BELL_H * 4), BELL_W, BELL_H);
bellTex.colorSpace = THREE.SRGBColorSpace;
bellTex.magFilter = THREE.NearestFilter; bellTex.minFilter = THREE.LinearMipmapLinearFilter;
bellTex.generateMipmaps = true; bellTex.anisotropy = 8;
let bellPal = null, bellDark = 0;
const BELL_RING = new Set([110, 57, 54, 43, 72, 74, 67]);   // (its little screen's ring -- its red lower part too -- and dot, on the screen's black, 1)
const bellFill = (pal) => {
  bellPal = pal;
  const d = bellTex.image.data;
  BELL_SPRITE.forEach((row, y) => row.forEach((slot0, x) => {
    const ring = y >= 4 && y <= 10 && BELL_RING.has(slot0), f = ring ? bellDark : 0;   // (faded toward the black by bellDark: bellBlink)
    const o = ((BELL_H - 1 - y) * BELL_W + x) * 4;     // (the texture's rows bottom up)
    for (let k = 0; k < 3; k++) d[o + k] = Math.round(pal[slot0 * 3 + k] * (1 - f) + pal[1 * 3 + k] * f);
    d[o + 3] = 255;
  }));
  bellTex.needsUpdate = true;
};
/** The doorbells' little screens: their ring and dot faded toward the screen's black by `dark` (0 as they are, 1 gone)
 *  -- the Pier's bell as you ring (vr/main.js pierRing). Every bell the kit has: one picture. */
export function bellBlink(dark) { if (bellDark === dark) return; bellDark = dark; if (bellPal) bellFill(bellPal); }
export const BELL = { bellColor: { value: bellTex }, bellTime: { value: 0 } };
const GLSL_BELL = `
  uniform sampler2D bellColor; uniform float doorTurn;
  vec3 bellPaint(vec3 o) {
    float a = -doorTurn * 1.5707963;
    vec2 b = vec2(o.x, -o.z);
    float y = b.x * sin(a) + b.y * cos(a);
    vec2 uv = vec2(y / ${(BELL_W * KIT_PX).toFixed(4)} + 0.5, (o.y - ${DOOR_PAINT.mid.toFixed(4)}) / ${(BELL_H * KIT_PX).toFixed(4)} + 0.5);
    return texture2D(bellColor, clamp(uv, vec2(0.5 / ${BELL_W}.0, 0.5 / ${BELL_H}.0), vec2(1.0 - 0.5 / ${BELL_W}.0, 1.0 - 0.5 / ${BELL_H}.0))).rgb;
  }`;

// The walls' hull panels (corridor.py wall_panels_image, panel_paint): an
// image of four 2 m columns of details over a wall's height (PANELS_Z) --
// red a shade (x 2) of the palette colour, green a height (0.5 flush,
// +-PANELS_DEPTH): the seams, vents, hatches, conduits and bolts, their
// bevels shading the live light (a bump from the height's screen
// derivatives, as three's perturbNormalArb). A cell's walls face x or z in
// its frame, so the way along one is the other axis; its four
// panels each take a column for their lower block and one for their middle
// block, by the cell's panelTiles (vr/kitcells.js, as corridor.py's: each
// cell's materials their own, buildBaked), lower + 4 * middle per panel, a
// vec4 per side of the variant's frame (N E S W).
// (loaded only with the panels on -- ?baked=panels:1: Blender's export, assets/kit, not what a player's browser unpacks)
const wallPanels = BAKED.panels ? new THREE.TextureLoader().load(`${BASE}wall_panels.png`) : new THREE.Texture();
wallPanels.colorSpace = THREE.NoColorSpace;
wallPanels.anisotropy = 8;
const PANELS = { wallPanels: { value: wallPanels } };
const NO_WALLS = { value: new THREE.Vector4(0, 1, 0, 1) };   // (a straight cell's: E and W)
const NO_TILES = { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) };
const PANELS_Z = [-0.40, 3.05];
const PANELS_SPLIT = [0.90, 2.10];
const PANELS_DEPTH = 0.003;
const GLSL_PANELS = `
  uniform sampler2D wallPanels; uniform vec4 panelTiles[4];
  vec2 panelsUv(vec3 o, vec3 n) {
    // (which wall: by the way it faces -- near a cell's end its side wall is
    // nearer the end than the side; by where it is only for a face up or down)
    bool ew = abs(n.y) < 0.9 ? abs(n.x) > abs(n.z) : abs(o.x) > abs(o.z);
    int side = ew ? (o.x > 0.0 ? 1 : 3) : (o.z > 0.0 ? 2 : 0);
    float along = ew ? o.z : o.x;
    float k = clamp(floor((along + 4.0) / 2.0), 0.0, 3.0);
    float local = along + 4.0 - 2.0 * k;
    vec4 t = panelTiles[side];
    float tile = floor((k < 0.5 ? t.x : k < 1.5 ? t.y : k < 2.5 ? t.z : t.w) + 0.5);
    float mid = floor(tile / 4.0); float low = tile - 4.0 * mid;
    float col = o.y < ${PANELS_SPLIT[0].toFixed(2)} ? low : (o.y < ${PANELS_SPLIT[1].toFixed(2)} ? mid : 0.0);
    return vec2((col * 2.0 + local) / 8.0, (o.y - ${PANELS_Z[0].toFixed(3)}) / ${(PANELS_Z[1] - PANELS_Z[0]).toFixed(3)});
  }
  vec3 panelsBump(vec3 n, vec3 o, vec3 viewPos) {
    float h = (texture2D(wallPanels, panelsUv(o, vKitObjN)).g - 0.5) * 2.0 * ${PANELS_DEPTH.toFixed(4)};
    vec3 sx = dFdx(-viewPos); vec3 sy = dFdy(-viewPos);
    float hx = dFdx(h); float hy = dFdy(h);
    vec3 r1 = cross(sy, n); vec3 r2 = cross(n, sx);
    float det = dot(sx, r1);
    vec3 grad = sign(det) * (hx * r1 + hy * r2);
    return normalize(abs(det) * n - grad);
  }`;

/** A cell's sides N E S W (the variant's frame, as cellPanelTiles) in sectors:
 *  a wall the column beyond it (gangx one less or more across x, the same
 *  across y), an open side 4 + the cell's own (`own`). */
// (the floor's borders turned, SECTOR_TURN: a border through a column's middle splits the walls across it -- its
// two halves, along the wall, each their own, 8 + 4 lo + hi, lo the half towards the frame's -x or -z)
function cellSectorSides(cell, r, own, fixed, turn = 0) {
  const gx = cell.x + 1;
  return ['N', 'E', 'S', 'W'].map((s) => {
    const d = D_OF_SIDE[turnSide(s, r)];
    if (cell.near[d]) return 4 + own;
    if (fixed !== undefined) return fixed;          // (one sector throughout: the scene's)
    if (d === 2) return sectorAt(gx - 0.501, turn);  // (across x: the column beyond)
    if (d === 3) return sectorAt(gx + 0.501, turn);
    const lo = sectorAt(gx - 0.25, turn), hi = sectorAt(gx + 0.25, turn);
    if (lo === hi) return lo;
    const forward = turnSide(s === 'N' || s === 'S' ? 'E' : 'S', r) === 'E';   // (the frame's +along the grid's +x)
    return forward ? 8 + 4 * lo + hi : 8 + 4 * hi + lo;
  });
}

/** A cell's panels' details as the shader takes them: per side of the
 *  variant's frame (N E S W), its four panels along the frame's axis (x for
 *  N and S, z for E and W) from -4 m -- the cell's own wall on that side
 *  turned v.r into place, its tiles by the grid coordinate. */
function cellPanelTiles(cell, r) {
  const up = (g) => g === 'E' || g === 'S';     // (the grid's +x, +y)
  return ['N', 'E', 'S', 'W'].map((s) => {
    const tiles = panelTiles(cell.x, cell.y, D_OF_SIDE[turnSide(s, r)]);
    const forward = up(turnSide(s === 'N' || s === 'S' ? 'E' : 'S', r));
    const t = forward ? tiles : tiles.slice().reverse();
    return new THREE.Vector4(...t);
  });
}

// Where a cell you can see is not loaded yet: a fog gate across its opening
// to each built neighbour -- an opaque wall at the opening, as wide and high
// as the corridor (its walls frame it), slowly swirling, and
// close in front of it three thin layers of cloud drifting over its face,
// each its own way and speed, thinning at the floor and the ceiling; in the
// palette's light (38, the colour the original's far fade goes to).
const FOG_HEIGHT = 4.6;
const FOG_COLOUR = { value: new THREE.Color(1, 1, 1) };
const FOG_TIME = { value: 0 };
export { FOG_TIME };
const FOG_NOISE = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }`;
const fogShader = (layer) => new THREE.ShaderMaterial({
  uniforms: { fogColour: FOG_COLOUR, fogTime: FOG_TIME },
  defines: { LAYER: layer, FOG_HEIGHT: FOG_HEIGHT.toFixed(2) },
  vertexShader: `
    varying vec2 vAt;
    void main() {
      vAt = vec2(position.x * length(modelMatrix[0].xyz), (position.y + 0.5) * length(modelMatrix[1].xyz));   // (metres: across, up)
      gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 fogColour; uniform float fogTime;
    varying vec2 vAt;
    ${FOG_NOISE}
    void main() {
      vec2 p = vAt * 0.35;
      float t = fogTime;
    #if LAYER == 0
      // (the wall: opaque, a slow swirl of light over it)
      vec2 w = vec2(fbm(p * 0.6 + vec2(t * 0.03, 0.0)), fbm(p * 0.6 + vec2(5.2, t * 0.025)));
      float v = fbm(p * 0.8 + 2.0 * w);
      gl_FragColor = vec4(fogColour * (0.42 + 0.35 * v), 1.0);   // (dimmer than the clouds: they show on it)
    #else
      // (a layer of cloud: drifting, warped by a slower field, thin where the noise is low)
      float k = float(LAYER);
      vec2 drift = vec2(cos(k * 2.1), sin(k * 1.7) * 0.4) * t * (0.10 + 0.06 * k);
      vec2 w = vec2(fbm(p * 0.7 + drift * 0.5 + k * 3.1), fbm(p * 0.7 - drift * 0.4 + k * 7.3));
      float v = fbm(p * (1.0 + 0.25 * k) + drift + 1.6 * w);
      float a = smoothstep(0.38, 0.72, v) * (0.75 - 0.12 * k);
      a *= smoothstep(0.0, 0.6, vAt.y) * smoothstep(FOG_HEIGHT, FOG_HEIGHT - 0.9, vAt.y);   // (thin at the floor, the ceiling)
      if (a < 0.004) discard;
      gl_FragColor = vec4(fogColour * (0.85 + 0.35 * v), a);
    #endif
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  transparent: layer > 0, depthWrite: layer === 0, side: THREE.DoubleSide, fog: false,
});
const FOG_MATS = [0, 1, 2, 3].map(fogShader);
const FOG_PLANE = new THREE.PlaneGeometry(1, 1);
const FOG_AT = [0.02, 0.12, 0.22, 0.32];          // (from the opening into the built cell: the wall, then the clouds, 10 cm apart)
/** The fog gate in cell frame `frame` (grid frame: d3 +x, d2 -x, d0 +z, d1 -z) on side d, `cell` its size. */
function fogWall(frame, d, cell) {
  const n = { 3: [1, 0], 2: [-1, 0], 0: [0, 1], 1: [0, -1] }[d];
  FOG_MATS.forEach((m, k) => {
    const q = new THREE.Mesh(FOG_PLANE, m);
    const at = cell / 2 + FOG_AT[k];
    q.position.set(n[0] * at, FOG_HEIGHT / 2, n[1] * at);   // (the corridor's rectangle, no larger: past it,
    q.scale.set(cell, FOG_HEIGHT, 1);                       // it showed under a side opening's blocks)
    q.rotation.y = n[0] ? Math.PI / 2 : 0;
    q.renderOrder = 10 - k;                        // (the farther layers first)
    q.userData.shared = true;                      // (its geometry kept between builds)
    frame.add(q);
  });
}

/**
 * The lamps' light on a floor: palette entry 38's hue, as bright as the
 * palette's light says -- 100 W a cell at none, 200 W at full (its luminance
 * 0..1, linear: white 200 W, E16's sand 159, the night's 122) -- over the
 * 300 W a cell the bake had (blender/corridor.py CELL_LIGHT). Its hue the
 * light's (KIT_LIGHT: kitLight at luminance 1).
 */
export const LAMP_WATTS = [100, 200]; const BAKED_WATTS = 300;
export function lampLight(pal) {
  const c = new THREE.Color().setRGB(pal[38 * 3] / 255, pal[38 * 3 + 1] / 255, pal[38 * 3 + 2] / 255, THREE.SRGBColorSpace);
  const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const watts = LAMP_WATTS[0] + (LAMP_WATTS[1] - LAMP_WATTS[0]) * lum;
  return c.multiplyScalar(watts / BAKED_WATTS / Math.max(lum, 1e-3));
}

// (one geometry for all the variants' meshes alike -- their fingerprint, meshPrint: read only once built, as every
// variant's already is (its clones share it, bends make their own, rebuild frees none of it: userData.shared) -- the
// user's, 2026-12-31: 155 MB of the corridors' geometry was 15 MB over and over)
const PORT_GEOS = new Map();
/** The port's parts (vr/corridorkit.js buildVariant) as a loaded .glb's scene: a group a part (its name bake.py's
 *  group: cell, door_<side>_<part>, stair_<side>[_s]), a mesh a material in it (the material only named: adopt). */
function portScene(parts) {
  const scene = new THREE.Group();
  for (const [part, mats] of Object.entries(parts)) {
    const g = new THREE.Group(); g.name = part;
    for (const [name, m] of Object.entries(mats)) {
      const print = m.print ?? meshPrint(m);
      let geo = PORT_GEOS.get(print);
      if (!geo) {
        geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(m.positions, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(m.normals, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(m.uvs, 2));
        geo.setIndex(new THREE.BufferAttribute(m.indices, 1));
        geo.computeBoundingSphere();
        PORT_GEOS.set(print, geo);
      }
      const mat = new THREE.MeshBasicMaterial(); mat.name = name;
      const mesh = new THREE.Mesh(geo, mat); mesh.name = name;
      g.add(mesh);
    }
    scene.add(g);
  }
  return scene;
}
// (the port's corridors kept in this browser -- the user's, 2026-12-31: the "Corridors" stage, 1.7 s of a 6.8 s load
// with the workers building all 237 variants again, now read back in ~0.1 s. One entry: the unique geometries one
// after another in a buffer, a JSON index before them (each variant's parts, each part's meshes by fingerprint, its
// spec to check it). Keyed by the workers' code itself, its SHA-256: the geometry is the kit's alone (buildVariant: the
// spec in, nothing of the game's files), so another build of the kit another key, the old one deleted. Bundled only --
// unbundled (`make web` without esbuild) the modules change underfoot, nothing kept)
const PORT_CACHE = 'vision-vr-corridors';
const portCacheUrl = (hash) => new URL(`./corridors-${hash}.bin`, location.href).href;
async function sha256(bytes) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...h.slice(0, 12)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
/** The kept variants for `hash`: Map key -> { spec (JSON), parts [[part, [[material, print]]]] } with their geometries
 *  put in PORT_GEOS -- or null (none kept, no Cache Storage, a broken entry). */
async function readPortCache(hash) {
  try {
    const hit = await (await caches.open(PORT_CACHE)).match(portCacheUrl(hash));
    if (!hit) return null;
    const buf = await hit.arrayBuffer(), n = new DataView(buf).getUint32(0, true);
    const index = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = (4 + n + 7) & ~7;
    for (const [print, pos, nrm, uv, idx, idxCount, wide] of index.geos) {
      if (PORT_GEOS.has(print)) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, base + pos[0], pos[1]), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(buf, base + nrm[0], nrm[1]), 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf, base + uv[0], uv[1]), 2));
      geo.setIndex(new THREE.BufferAttribute(new (wide ? Uint32Array : Uint16Array)(buf, base + idx, idxCount), 1));
      geo.computeBoundingSphere();
      PORT_GEOS.set(print, geo);
    }
    return new Map(Object.entries(index.variants));
  } catch (e) { console.warn('baked: the kept corridors not read', e); return null; }
}
/** Every variant in `kept` (key -> { spec, parts }) kept for `hash`, their geometries from PORT_GEOS; others deleted. */
async function writePortCache(hash, kept) {
  try {
    const geos = [], at = new Map(), chunks = []; let off = 0;
    const put = (arr) => { const o = off; chunks.push(arr); off += (arr.byteLength + 7) & ~7; return o; };
    for (const { parts } of kept.values()) for (const [, meshes] of parts) for (const [, print] of meshes) {
      if (at.has(print)) continue;
      const g = PORT_GEOS.get(print), a = g.attributes, ix = g.index.array;
      at.set(print, geos.length);
      geos.push([print, [put(a.position.array), a.position.array.length], [put(a.normal.array), a.normal.array.length],
        [put(a.uv.array), a.uv.array.length], put(ix), ix.length, ix instanceof Uint32Array ? 1 : 0]);
    }
    const json = new TextEncoder().encode(JSON.stringify({ geos, variants: Object.fromEntries(kept) }));
    const base = (4 + json.length + 7) & ~7, out = new Uint8Array(base + off);
    new DataView(out.buffer).setUint32(0, json.length, true); out.set(json, 4);
    let o = base; for (const c of chunks) { out.set(new Uint8Array(c.buffer, c.byteOffset, c.byteLength), o); o += (c.byteLength + 7) & ~7; }
    const cache = await caches.open(PORT_CACHE), url = portCacheUrl(hash);
    for (const r of await cache.keys()) if (r.url !== url) await cache.delete(r);
    await cache.put(url, new Response(out, { headers: { 'Content-Type': 'application/octet-stream' } }));
  } catch (e) { console.warn('baked: the corridors not kept', e); }
}
const partsOf = (parts) => Object.entries(parts).map(([p, mats]) => [p, Object.entries(mats).map(([n, m]) => [n, m.print])]);
const keptScene = (parts) => portScene(Object.fromEntries(parts.map(([p, meshes]) => [p, Object.fromEntries(meshes.map(([n, print]) => [n, { print }]))])));

/** About how long the port takes on a variant, relative (its order in buildPort's queue): a plantation by an inner
 *  corner (its cut made for it alone) far the most, any plantation (its leaves) more, any opening a little. */
const ENDS_OF = { W: ['S', 'N'], S: ['E', 'W'], E: ['N', 'S'], N: ['W', 'E'] };
function portCost(spec) {
  let c = 1;
  for (const [s, what] of Object.entries(spec.sides)) {
    if (what === 'plant' || what === 'plantwall') c += ENDS_OF[s].some((b) => !spec.open.includes(b)) ? 20 : 4;
    else if (what !== 'wall') c += 1;
  }
  return c;
}
/** About how long a variant takes, ms (the bar's measure: portCost orders, this weighs -- measured on the port's workers,
 *  vr.baked.portTiming.ms, by portCost: 250 a plain one, a plantation 1.4 to 2.5 s). */
const PORT_MS = [0, 250, 320, 520, 970, 1140, 1260];
const portMs = (spec) => { const c = portCost(spec); return PORT_MS[c] ?? (c < 20 ? 1400 : 2400); };
/** A variant's spec from its key (vr/kitcells.js specKey's inverse). */
const KIND_OF = { w: 'wall', d: 'door', s: 'shut', l: 'lift', o: 'opening', t: 'treppe', u: 'treppeo', v: 'treppeu', i: 'terminal', a: 'alcove', p: 'plant', q: 'plantwall', z: 'laser', k: 'oskar', y: 'aquarium' };
function specOfKey(key) {
  const spec = { open: '', sides: {}, walled: {} };
  for (const part of key.split(' ')) {
    const s = part[0];
    if (part[1] === ':') { spec.open += s; spec.walled[s] = part.slice(2) === '-' ? '' : part.slice(2); }
    else spec.sides[s] = KIND_OF[part.slice(2)];
  }
  return spec;
}

/** The baked kit: its variants, loaded as they are needed, and their materials. */
export class BakedKit {
  constructor(info, font = null) {
    setBlockBands(info.blocks);                   // (the walls' paint as corridor.py laid it)
    this.cell = info.cell;
    this.floor = -info.floor;                     // corridor.py's floor (z) up to the view's 0
    this.variants = new Map();                    // key -> { scene, materials }
    this.pal = null;
    this.onLoad = null;                           // called when variants arrive
    // The doors' signs: the game's font (tools/exportgame.py: scenes.json `font`, its sheet).
    this.font = font;
    this.signs = new Map();
    if (font) {
      this.sheet = new Image();
      this.sheet.onload = () => this.onLoad?.('font');
      this.sheet.src = `../assets/game/${font.sheets.white}`;
    }
  }

  /** A room's name as corridor.py text_image sets it: its strokes only, white (its material's
   *  colour the ink, signInk), each glyph advancing by its width less one, a space 4 pixels, a
   *  pixel's margin round it, upscaled 8 times; { texture, cols, rows } (font pixels), or null. */
  sign(label) {
    if (!this.font || !this.sheet?.complete || !this.sheet.naturalWidth || !label) return null;
    if (this.signs.has(label)) return this.signs.get(label);
    const { glyphs, height } = this.font;
    const chars = [...label.replace(/`/g, "'")].filter((ch) => ch === ' ' || glyphs[ch]);   // (the backtick the apostrophe: ROCK.EXE's DS:01DD)
    const advance = chars.map((ch) => (ch === ' ' ? 4 : glyphs[ch][2] - 1));
    const cols = advance.reduce((a, b) => a + b, 0) + 3; const rows = height + 2;
    if (!this.sheetPixels) {   // (the sheet's pixels read once, not for every label)
      const src = document.createElement('canvas');
      src.width = this.sheet.naturalWidth; src.height = this.sheet.naturalHeight;
      const sctx = src.getContext('2d');
      sctx.drawImage(this.sheet, 0, 0);
      this.sheetPixels = { data: sctx.getImageData(0, 0, src.width, src.height).data, width: src.width };
    }
    const { data: sheet } = this.sheetPixels, src = this.sheetPixels;
    const up = 8;
    const canvas = document.createElement('canvas');
    canvas.width = cols * up; canvas.height = rows * up;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    let x = 1;
    chars.forEach((ch, i) => {
      if (ch !== ' ') {
        const [gx, gy, gw, gh] = glyphs[ch];
        for (let yy = 0; yy < gh; yy++) for (let xx = 0; xx < gw; xx++) {
          const k = ((gy + yy) * src.width + gx + xx) * 4;
          if (sheet[k + 3] > 0 && sheet[k] > 0.45 * 255) ctx.fillRect((x + xx) * up, (1 + yy) * up, up, up);   // (the strokes)
        }
      }
      x += advance[i];
    });
    const texture = canvasTexture(canvas, { anisotropy: 4 });
    const out = { texture, cols, rows };
    this.signs.set(label, out);
    return out;
  }

  /** The floor's palette (256 RGB, 8-bit): every material recoloured. */
  setPalette(pal) {
    this.pal = pal;
    const srgb = (i) => new THREE.Color().setRGB(pal[i * 3] / 255, pal[i * 3 + 1] / 255, pal[i * 3 + 2] / 255, THREE.SRGBColorSpace);
    MIX.kitLight.value.copy(lampLight(pal));
    MIX.kitStripe.value.copy(srgb(109));
    MIX.kitYellow.value.setRGB(...FIXED_YELLOW, THREE.SRGBColorSpace);
    SECTOR_PAIRS.forEach(([light, main], k) => { SECTOR_YELLOW[k].value.copy(srgb(main)); SECTOR_LIGHT.value[k].copy(srgb(light)); });   // (the palette's pairs)
    [68, 67].forEach((slot, k) => STRIP_EDGE.value[k].copy(srgb(slot)));
    DOOR_LAYERS.forEach(([, e], k) => { PAINT.doorBand.value[k].copy(srgb(Array.isArray(e) ? e[0] : e)); PAINT.doorBand2.value[k].copy(srgb(Array.isArray(e) ? e[1] : e)); });
    {                                              // (the doors' signs: the bands' brightest and darkest, the frame the second from the top)
      const luma = (i) => 0.2126 * pal[i * 3] + 0.7152 * pal[i * 3 + 1] + 0.0722 * pal[i * 3 + 2];
      const entries = [...new Set(DOOR_LAYERS.flatMap(([, e]) => (Array.isArray(e) ? e : [e])))].sort((a, b) => luma(a) - luma(b));
      signBlack.color.copy(srgb(entries[0]));
      signInk.copy(srgb(entries[entries.length - 1]));
      const [, second] = DOOR_LAYERS[DOOR_LAYERS.length - 2];   // (its frame: the second band from the top)
      signFrame.color.copy(srgb(Array.isArray(second) ? second[0] : second));
    }
    [96, 101, 110, 110, 62].forEach((slot, k) => PAINT.doorRim.value[k].copy(srgb(slot)));
    STAIR_TILT.cols.forEach((slot, k) => PAINT.tiltCols.value[k].copy(srgb(slot)));
    STAIR_CEIL.cols.forEach((slot, k) => PAINT.ceilCols.value[k].copy(srgb(slot)));
    STAIR_LEFT.cols.forEach((slot, k) => PAINT.leftCols.value[k].copy(srgb(slot)));
    DOOR_EDGE.forEach((slot, k) => PAINT.doorEdge.value[k].copy(srgb(slot)));   // (the groove under it 110, not 109: the original's mostly)
    DOOR_PAINT.sqStops.forEach(([, slot], k) => PAINT.doorSq.value[k].copy(srgb(slot)));
    PAINT.doorSide.value.copy(srgb(DOOR_PAINT.sqSide));
    for (const b of Object.values(BLOCK_BANDS)) b.bands.forEach(([, slot], k) => (Array.isArray(slot)
      ? (b.cols.value[k].copy(srgb(slot[0])), b.cols2.value[k].copy(srgb(slot[1])))
      : (b.cols.value[k].copy(srgb(slot)), b.cols2.value[k].copy(srgb(slot)))));
    TUBE_RAMP.forEach((slot, k) => TUBE_COLS.value[k].copy(srgb(slot)));
    for (const f of Object.values(FLOOR_DIST)) f.forEach(([, e], k) => {
      f.cols.value[k].copy(srgb(Array.isArray(e) ? e[0] : e)); f.cols2.value[k].copy(srgb(Array.isArray(e) ? e[1] : e));
    });
    [...LAMP_ACROSS, LAMP_MIDDLE].forEach((slot, k) => LAMP_COLS.value[k].copy(srgb(slot)));
    PLANT_FRAME.forEach((slot, k) => PLANT_FRAME_COLS.value[k].copy(srgb(slot)));
    GREYS.value.forEach((c, k) => c.copy(srgb(k)));
    FOG_COLOUR.value.copy(srgb(38));
    bellFill(pal);
    DOOR_PAINT.frame.forEach((slot, k) => PAINT.doorFrame.value[k].copy(srgb(slot)));
    JAMB_BANDS.forEach(([, e], k) => { PAINT.jambBand.value[k].copy(srgb(Array.isArray(e) ? e[0] : e)); PAINT.jambBand2.value[k].copy(srgb(Array.isArray(e) ? e[1] : e)); });
    [59, 110].forEach((slot, k) => PAINT.jambCorner.value[k].copy(srgb(slot)));
    PAINT.jambUp.value.copy(srgb(110));
    for (const m of new Set([...this.variants.values()].flatMap((v) => [...v.materials.values()]))) this.colour(m);   // (shared ones once)
    for (const m of this.panelMats?.values() || []) this.colour(m);
    for (const m of this.sectorMats?.values() || []) this.colour(m);
  }

  /** `m` for a cell whose sides N E S W (its frame's) are in sectors `sides` (sectorOf), its own `k`. */
  sectorMaterial(m, sides, k) {
    this.sectorMats ||= new Map();
    const key = `${m.uuid}|${sides.join(',')}`;
    if (!this.sectorMats.has(key)) {
      const c = this.material(m.name, m.userData.side);
      if (m.userData.panelTiles) c.userData.panelTiles = m.userData.panelTiles;
      c.userData.walls = m.userData.walls;
      c.userData.sector = k;
      c.userData.sides = { value: new THREE.Vector4(...sides) };
      this.colour(c);
      this.sectorMats.set(key, c);
    }
    return this.sectorMats.get(key);
  }

  /** A panels material for one cell: `m`'s, with the cell's details (cellPanelTiles), shared by the cells that have the same. */
  panelMaterial(m, tiles) {
    this.panelMats ||= new Map();
    const key = `${m.uuid}|${tiles.map((t) => t.toArray().join(',')).join(';')}`;
    if (!this.panelMats.has(key)) {
      const c = this.material(m.name, m.userData.side);
      c.userData.panelTiles = { value: tiles };
      c.userData.walls = m.userData.walls;
      this.colour(c);
      this.panelMats.set(key, c);
    }
    return this.panelMats.get(key);
  }

  colour(m) {
    const spec = m.userData.spec;
    const c = new THREE.Color();
    if (spec.rgb === FIXED_YELLOW && m.userData.sector !== undefined) c.copy(SECTOR_YELLOW[m.userData.sector].value);   // (the strip: the sector's)
    else if (spec.rgb) c.setRGB(...spec.rgb, THREE.SRGBColorSpace);
    else if (spec.slot !== undefined && this.pal) {
      let rgb = [0, 1, 2].map((k) => this.pal[spec.slot * 3 + k] / 255);
      if (spec.lift) rgb = rgb.map((v) => v + (1 - v) * spec.lift);
      c.setRGB(...rgb, THREE.SRGBColorSpace);
      if (spec.mix !== undefined) c.lerp(new THREE.Color().setRGB(...[0, 1, 2].map((k) => this.pal[spec.mix * 3 + k] / 255), THREE.SRGBColorSpace), 0.5);   // (linear light)
    } else c.setRGB(0.5, 0.5, 0.5);
    if (spec.shade) c.multiplyScalar(spec.shade);
    if (spec.slot2 && this.pal) m.userData.col2.value.setRGB(...[0, 1, 2].map((k) => this.pal[spec.slot2 * 3 + k] / 255), THREE.SRGBColorSpace);
    m.color.copy(c);
    if (spec.glow) m.emissive.copy(c);
  }

  material(name, side = null) {
    // (a block's chamfer in a door's opening: half its colour, half the frame's -- corridor.py chamfer_paint)
    const chamferOf = /^Corridor_door_chamfer_(\w+)$/.exec(name);
    // (a wall block's end toward a junction END_SLOT, its chamfer there half
    // its colour, half CHAMFER_SLOT -- corridor.py end_paint)
    // (at a joint, toward the next segment: dark, JOINT_SLOT -- corridor.py end_paint's joint)
    // (the ceiling's middle strip's bands -- corridor.py CEIL_BANDS: an entry, or two a checkerboard)
    const ceilOf = /^Corridor_ceil_(\d+)(?:_(\d+))?$/.exec(name);
    const stairX = /^Corridor_stair_tread_(\d+)$/.exec(name);   // (a stairwell's treads: their entry by how deep in, corridor.py STAIR_TREADS)
    const lipX = /^Corridor_stair_(check|backcheck)_(\d+)_(\d+)$/.exec(name);   // (a lip's front, a step's back strip: two entries a checkerboard, corridor.py STAIR_LIPS, STAIR_BACKS)
    const footX = /^Corridor_mix_(\d+)_(\d+)$/.exec(name);   // (an orange line, a door's stripe across a wall-foot line: half of each)
    const slotX = /^Corridor_(?:slot|room)_(\d+)$/.exec(name);   // (room: a room door's room, corridor.py make_door_room -- its own, for the bake's density)
    const pixX = /^Corridor_pix_(\d+)_(\d+)$/.exec(name);   // (the plantation's leaves, flowers: in pixels -- `pixels`, one palette entry each, plain: corridor.py make_plantation's)
    const endOf = /^Corridor_(base|lower|middle|band|upper)_(end|chamfer|joint|jointchamfer)$/.exec(name);
    const plain = (r) => (r === 'upper' ? 'upper_plain' : r);   // (the top block's ends, chamfers: without the lamps' stripes)
    const block = endOf && { ...MATERIALS[`Corridor_${plain(endOf[1])}`], kind: undefined };
    const endSlot = endOf && endOf[2].startsWith('joint') ? JOINT_SLOT : END_SLOT;
    // (a banded block's: its bands round the chamfer, half and half with the frame's -- bandframe)
    const spec = pixX ? { slot: Number(pixX[1]), slot2: Number(pixX[2]), rough: 0.5, both: 1, kind: 'pixels' } : slotX ? { slot: Number(slotX[1]), rough: 0.5, both: 1 } : stairX ? { slot: Number(stairX[1]), rough: 0.5 }
      : lipX ? { slot: Number(lipX[2]), slot2: Number(lipX[3]), rough: 0.5, kind: lipX[1] === 'check' ? 'upchecker' : 'lowchecker' }
      : footX ? { slot: Number(footX[1]), mix: Number(footX[2]), rough: 0.3, floor: 1 }
      : ceilOf ? { slot: Number(ceilOf[1]), slot2: ceilOf[2] && Number(ceilOf[2]), rough: 0.45, kind: ceilOf[2] ? 'checker' : '' }
      : chamferOf && MATERIALS[`Corridor_${plain(chamferOf[1])}`]
      ? (MATERIALS[`Corridor_${plain(chamferOf[1])}`].bands ? { ...MATERIALS[`Corridor_${plain(chamferOf[1])}`], rough: 0.45, kind: 'bandframe' }
        : { slot: MATERIALS[`Corridor_${plain(chamferOf[1])}`].slot, rough: 0.45, kind: 'framemix' })
      : endOf ? (endOf[2] === 'end' || endOf[2] === 'joint' ? { ...block, slot: endSlot, bands: undefined }
        : block.bands ? { ...block, slot: endSlot, kind: 'bandmix' } : { ...block, mix: endSlot })
      : MATERIALS[name] || { rgb: [0.5, 0.5, 0.5], rough: 0.5 };
    // (Lambert, not three's physical material -- the user's, 2027-01-01: the light is the palette's alone (KIT_LIGHT, an
    // indirect diffuse), no lacquer, no specular, no reflections, so the physical one's BRDF drew the same picture the long
    // way -- pixel for pixel the same, half the GPU's time, a shorter program to compile)
    const m = new THREE.MeshLambertMaterial({ emissiveIntensity: spec.glow ?? 0, side: spec.both ? THREE.DoubleSide : THREE.FrontSide });
    m.userData.spec = spec;
    if (spec.slot2) m.userData.col2 = { value: new THREE.Color() };   // (a checkerboard's second entry)
    m.userData.side = side;
    m.userData.kit = true;                        // (no lit twin: vr/photo.js photoTwins)
    m.name = name;
    const kind = spec.kind === 'panels' && !BAKED.panels ? '' : spec.kind || '';
    const turn = { value: side ? TURN[side] : 0 };
    // (its copies in a row of cells drawn as one -- vr/cellbatch.js: vKitWorld and vKitAxis through the copy's own matrix)
    m.userData.batchable = true;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, MIX, m.userData.col2 ? { kitCol2: m.userData.col2 } : {}, PAINT, { tubeCols: TUBE_COLS, lampCols: LAMP_COLS, plantFrame: PLANT_FRAME_COLS, greys: GREYS }, LAMP, spec.dist ? { distCols: FLOOR_DIST[spec.dist].cols, distCols2: FLOOR_DIST[spec.dist].cols2, distFroms: FLOOR_DIST[spec.dist].froms, floorAxis: FLOOR_AXIS, floorCentre: FLOOR_CENTRE } : {}, BELL, PANELS, spec.bands ? { bandCols: BLOCK_BANDS[spec.bands].cols, bandCols2: BLOCK_BANDS[spec.bands].cols2, ...(BLOCK_BANDS[spec.bands].faceTab ? { faceTab: BLOCK_BANDS[spec.bands].faceTab } : {}) } : {}, { doorTurn: turn, panelTiles: m.userData.panelTiles || NO_TILES,
        kitWalls: m.userData.walls || NO_WALLS });
      Object.assign(shader.uniforms, TRACK_PAINT);   // (the lifts' tracks under their doorways' top: paintTracks)
      const sectors = m.userData.sides !== undefined;
      if (sectors) Object.assign(shader.uniforms, { kitSectorCols: SECTOR_COLS, kitSectorLights: SECTOR_LIGHT, kitStripEdge: STRIP_EDGE, kitSides: m.userData.sides });
      // (centroid, the view position too: with multisampling a sample at a
      // triangle's edge is shaded at the pixel's middle, its varyings
      // extrapolated past the triangle -- on the thin separator between the
      // tubes the niche test failed and the lights came through: dotted lines)
      shader.vertexShader = shader.vertexShader.replace('varying vec3 vViewPosition;', 'centroid varying vec3 vViewPosition;');
      shader.fragmentShader = shader.fragmentShader.replace('varying vec3 vViewPosition;', 'centroid varying vec3 vViewPosition;');
      // (vKitAxis, the tubes': the way they run, in view space -- x or z of the
      // variant's, the one its normal has none of; at its top and bottom, by where it is)
      // (vKitUv: the variant's own UVs, v up -- the lamp panels' (lampPaint), as the lightmap's transform once gave them)
      shader.vertexShader = 'varying vec3 vKitWorld; centroid varying vec3 vKitObj; varying vec3 vKitObjN; varying vec3 vKitAxis; varying vec2 vKitUv;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\n  mat4 kitModel = modelMatrix * instanceMatrix; mat3 kitRot = mat3(instanceMatrix);\n#elif defined( USE_BATCHING )\n  mat4 kitModel = modelMatrix * batchingMatrix; mat3 kitRot = mat3(batchingMatrix);\n#else\n  mat4 kitModel = modelMatrix; mat3 kitRot = mat3(1.0);\n#endif\n  vKitUv = vec2(uv.x, 1.0 - uv.y);\n  vKitWorld = (kitModel * vec4(transformed, 1.0)).xyz; vKitObj = transformed; vKitObjN = objectNormal;\n  vKitAxis = normalize(normalMatrix * kitRot * (abs(objectNormal.x) + 0.01 < abs(objectNormal.z) ? vec3(1.0, 0.0, 0.0) : abs(objectNormal.z) + 0.01 < abs(objectNormal.x) ? vec3(0.0, 0.0, 1.0) : abs(transformed.x) > abs(transformed.z) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)));   // (a tube: its normal never along it)');
      let paint = '';
      if (kind === 'terrazzo') paint = 'diffuseColor.rgb = terrazzo(diffuseColor.rgb, vKitWorld);';
      if (kind === 'door') paint = 'float kitGlow; diffuseColor.rgb = doorPaint(vKitObj, vKitObjN, kitGlow);   // (the squares unlit: corridor.py glow 0)';
      if (kind === 'doorbands') paint = 'diffuseColor.rgb = doorBands(vKitObj, vKitObjN);';
      if (kind === 'frame') paint = 'diffuseColor.rgb = frameRamp(vKitObj, inverseTransformDirection(normal, viewMatrix).y);';
      if (kind === 'linelight') paint = `{ diffuseColor.rgb = lampPaint(vKitUv);   // (a lamp group's panel: GLSL_LAMP)
    totalEmissiveRadiance = vec3( 0.0 ); }   // (the tubes: their gradient; lit 1, no glow over it)`;
      if (kind === 'panels') paint = 'diffuseColor.rgb *= texture2D(wallPanels, panelsUv(vKitObj, vKitObjN)).r * 2.0;';
      if (sectors && spec.rgb === FIXED_YELLOW) paint = `diffuseColor.rgb = kitYellowAt(); totalEmissiveRadiance = kitGlowAt(${(spec.glow ?? 0).toFixed(2)});`;
      if (kind === 'ceiling') paint = 'diffuseColor.rgb = distPaint();';   // (over a wall too: seen up through a gap, the ceiling's colour)
      if (kind === 'dist') paint = 'diffuseColor.rgb = distPaint();';   // (the floor by its distance from you: FLOOR_DIST)
      // (two entries, the walls' pixels -- whole ones from the band's inner edge:
      // the ceiling's strip's, CEIL_CHECK_IN, corridor.py's c_ceil less its bands)
      // (an upright face's checkerboard -- a stair lip's front: STAIR_SQUARE squares,
      // along it and up, the rows from each lip's bottom (STAIR_STEP, STAIR_LIP), so
      // a lip is one row; a face along x or z, the other constant there)
      // (and a step's back strip: its rows from the step's bottom, so it is one row too)
      // (its layers: t up the tilted axis from the ground at the room's front -- the
      // depth off the cell's middle, whichever side, toward the opening less)
      // (the walls' dithered layers: a colour, then a quarter, half, three quarters of the next, in
      // squares -- `cols` the uniform, `n` its entries, `fx` the layer (0 the first's), `px` the squares' place)
      const dither = (cols, n, fx, px) => `{ float f = clamp(${fx}, 0.0, ${(STAIR_TILT.steps * (n - 1)).toFixed(1)});
    int i = int(floor(f / ${STAIR_TILT.steps}.0)); int j = int(ceil(f / ${STAIR_TILT.steps}.0));   /* (the colour, the next) */
    float share = mod(f, ${STAIR_TILT.steps}.0) / ${STAIR_TILT.steps}.0;   /* (how much of the next: 0, a quarter, half, three) */
    vec3 ca = ${cols}[0]; vec3 cb = ${cols}[0];
    for (int k = 0; k < ${n}; k++) { if (k == i) ca = ${cols}[k]; if (k == j) cb = ${cols}[k]; }
    vec2 p = ${px} + 1e-3;
    float w = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    vec2 q = mod(floor(p), 2.0);
    /* (a quarter: along the row, one square of each four the other colour -- which one by a hash of
       the four's place and the row, so it does not repeat; three quarters the same the other way) */
    float g = floor(floor(p.x) / 4.0);
    float pick = floor(fract(sin(g * 12.9898 + floor(p.y) * 78.233) * 43758.5453) * 4.0);
    float one = mod(floor(p.x), 4.0) == pick ? 1.0 : 0.0;
    float b = share < 0.125 ? 0.0 : share < 0.375 ? one : share < 0.625 ? mod(q.x + q.y, 2.0) : 1.0 - one;   /* (half: the checkerboard) */
    diffuseColor.rgb = mix(ca, cb, mix(b, share, smoothstep(0.5, 1.0, w))); }`;
      const tA = STAIR_TILT.deg * Math.PI / 180;
      const nRight = STAIR_TILT.steps * (STAIR_TILT.cols.length - 1) + 1;
      // (the right wall's layers .rightLayerH, tilted, its squares with them; its top so that at the
      // back corner a layer begins at the back landing's level, .rightDown layers lower than the back
      // wall's .backFirst there)
      const rightW = (k) => STAIR_TILT.rightWidths[k] ?? STAIR_TILT.rightLayerH;
      const rightAt = (m) => { let x = 0; for (let k = 0; k < m; k++) x += rightW(k); return x; };   // (the first m layers' width)
      const tHi = STAIR_TILT.backFrom * Math.cos(tA) - STAIR_TILT.depth * Math.sin(tA) + rightAt(STAIR_TILT.backFirst - STAIR_TILT.rightDown);
      // (the left wall's, STAIR_LEFT: the same tilt, its own colours; its top .top over the floor
      // at the back left corner; the back wall under the back landing the same colours, level, each
      // layer as high as the left's there -- .layerH / cos -- so the corner's layers meet all the way)
      const L = STAIR_LEFT;
      const hL = L.layerH / Math.cos(tA);
      const topL = L.top + L.up * hL;          // (its top, raised .up layers)
      const tHiL = topL * Math.cos(tA) - STAIR_TILT.depth * Math.sin(tA);
      const head = `float a = ${tA.toFixed(5)};
    float yy = vKitObj.y - ${SECTION.floor.toFixed(4)}; float dd = max(abs(vKitObj.x), abs(vKitObj.z)) - ${STAIR_TILT.front.toFixed(3)};
    float t = yy * cos(a) - dd * sin(a); float sAlong = yy * sin(a) + dd * cos(a);
    float across = max(abs(vKitObj.x), abs(vKitObj.z)) + (abs(vKitObj.x) > abs(vKitObj.z) ? vKitObj.z : vKitObj.x);   /* (along the back wall) */`;
      const rightF = `${Array.from({ length: nRight - 1 }, (_, k) => `step(${rightAt(k + 1).toFixed(4)}, ${tHi.toFixed(4)} - t)`).join(' + ')}`;
      const backUp = dither('tiltCols', STAIR_TILT.cols.length,
        `${STAIR_TILT.backFirst.toFixed(1)} - floor((yy - ${STAIR_TILT.backFrom.toFixed(4)}) / ${STAIR_TILT.layerH.toFixed(4)})`,
        `vec2(across / ${STAIR_TILT.square.toFixed(4)}, floor((yy - ${STAIR_TILT.backFrom.toFixed(4)}) / ${STAIR_TILT.layerH.toFixed(4)}) * ${Math.ceil(STAIR_TILT.layerH / STAIR_TILT.square - 1e-6)}.0
      + mod(yy - ${STAIR_TILT.backFrom.toFixed(4)}, ${STAIR_TILT.layerH.toFixed(4)}) / ${STAIR_TILT.square.toFixed(4)})`);   /* (its rows from each layer's bottom) */
      const backDown = dither('leftCols', L.cols.length, `floor((${topL.toFixed(4)} - yy) / ${hL.toFixed(5)})`,
        `vec2(across / ${(hL / L.backRows).toFixed(5)}, (${topL.toFixed(4)} - yy) / ${(hL / L.backRows).toFixed(5)})`);   /* (.backRows rows a layer, its squares square) */
      const left = dither('leftCols', L.cols.length, `floor((${tHiL.toFixed(4)} - t) / ${L.layerH.toFixed(4)})`,
        `vec2(sAlong, ${tHiL.toFixed(4)} - t) / ${L.square.toFixed(4)}`);
      const right = dither('tiltCols', STAIR_TILT.cols.length, rightF, `vec2(sAlong, ${tHi.toFixed(4)} - t) / ${STAIR_TILT.rightSquare.toFixed(4)}`);
      if (kind === 'tilt') paint = `{ ${head}
    ${spec.back ? `if (yy < ${STAIR_TILT.backFrom.toFixed(4)}) ${backDown} else ${backUp}` : spec.left ? left : right} }`;
      if (kind === 'ceiltilt') paint = `{ vec2 o = vec2(vKitObj.x, vKitObj.z);
    vec2 D = abs(o.x) > abs(o.y) ? vec2(sign(o.x), 0.0) : vec2(0.0, sign(o.y)); vec2 R = vec2(-D.y, D.x);
    float dd = dot(o, D) - ${STAIR_TILT.front.toFixed(3)}; float rr = ${STAIR_CEIL.half.toFixed(3)} - dot(o, R);   /* (in from the front, the right) */
    float u = dd * ${Math.cos(STAIR_CEIL.deg * Math.PI / 180).toFixed(5)} + rr * ${Math.sin(STAIR_CEIL.deg * Math.PI / 180).toFixed(5)};   /* (across the layers) */
    float v = dd * ${Math.sin(STAIR_CEIL.deg * Math.PI / 180).toFixed(5)} - rr * ${Math.cos(STAIR_CEIL.deg * Math.PI / 180).toFixed(5)};   /* (along them) */
    float f = 0.0;   /* (the layers passed: their widths, layerW but where .widths says) */
    ${(() => { const n = STAIR_TILT.steps * (STAIR_CEIL.cols.length - 1); let at = 0; const out = [];
      for (let k = 0; k < n; k++) { at += STAIR_CEIL.widths[k] ?? STAIR_CEIL.layerW; out.push(`f += step(${at.toFixed(4)}, u);`); }
      return out.join(' '); })()}
    int i = int(floor(f / ${STAIR_TILT.steps}.0)); int j = int(ceil(f / ${STAIR_TILT.steps}.0));
    float share = mod(f, ${STAIR_TILT.steps}.0) / ${STAIR_TILT.steps}.0;
    vec3 ca = ceilCols[0]; vec3 cb = ceilCols[0];
    for (int k = 0; k < ${STAIR_CEIL.cols.length}; k++) { if (k == i) ca = ceilCols[k]; if (k == j) cb = ceilCols[k]; }
    vec2 p = vec2(v, u) / ${STAIR_TILT.square.toFixed(4)} + 1e-3;
    float w = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    vec2 q = mod(floor(p), 2.0);
    float g = floor(floor(p.x) / 4.0);
    float pick = floor(fract(sin(g * 12.9898 + floor(p.y) * 78.233) * 43758.5453) * 4.0);
    float one = mod(floor(p.x), 4.0) == pick ? 1.0 : 0.0;
    float b = share < 0.125 ? 0.0 : share < 0.375 ? one : share < 0.625 ? mod(q.x + q.y, 2.0) : 1.0 - one;
    diffuseColor.rgb = mix(ca, cb, mix(b, share, smoothstep(0.5, 1.0, w))); }`;
      if (kind === 'lowchecker') paint = `{ vec2 p = vec2((vKitObj.x + vKitObj.z) / ${STAIR_SQUARE.toFixed(4)}, mod(vKitObj.y - ${SECTION.floor.toFixed(4)} + 1e-4, ${STAIR_STEP.toFixed(4)}) / ${STAIR_SQUARE.toFixed(4)}) + 1e-3;
    float w = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    diffuseColor.rgb = mix(diffuseColor.rgb, kitCol2, mix(mod(floor(p.x) + floor(p.y), 2.0), 0.5, smoothstep(0.5, 1.0, w))); }`;
      // (in pixels: each PLANT_PX cube of space one of two entries or a darker third -- the original's look)
      if (kind === 'pixels') paint = `{ vec3 g = floor(vKitObj / ${PLANT_PX.toFixed(4)} + 0.37);   /* (off the cubes' edges: a face on one, the soil's top, flickered between two) */ float h = fract(sin(dot(g, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        diffuseColor.rgb = h < 0.55 ? diffuseColor.rgb : (h < 0.85 ? kitCol2 : diffuseColor.rgb * 0.55); }`;
      if (kind === 'bedfront') paint = `{ float along = abs(vKitObjN.x) > abs(vKitObjN.z) ? vKitObj.z : vKitObj.x;
        float r = clamp(floor((${BED_FRONT.top.toFixed(3)} - vKitObj.y) / ${BED_FRONT.height.toFixed(3)} * ${BED_FRONT.rows.length.toFixed(1)}), 0.0, ${(BED_FRONT.rows.length - 1).toFixed(1)});
        float e = ${BED_FRONT.rows[0].toFixed(1)};
        ${BED_FRONT.rows.slice(1).map((v, k) => `if (r > ${(k + 0.5).toFixed(1)}) e = ${v.toFixed(1)};`).join(' ')}
        float u = abs(along) / ${BED_FRONT.half.toFixed(3)};
        ${spec.flat ? '' : `e -= floor(${BED_FRONT.darken.toFixed(1)} * smoothstep(0.55, 1.0, u) + 0.5);`}
        int ei = int(clamp(e, 0.0, 33.0)); vec3 c = greys[0];
        for (int k = 0; k < 34; k++) if (k == ei) c = greys[k];
        diffuseColor.rgb = c; }`;
      // (in rows, each one grey -- plain lines -- stepping through the ramp; where it steps one row a checkerboard
      // of the two: as the walls' layers)
      if (kind === 'plantback') paint = `{ float along = abs(vKitObjN.x) > abs(vKitObjN.z) ? vKitObj.z : vKitObj.x;
        float row = floor((vKitObj.y - ${PLANT_BACK.lo.toFixed(4)}) / ${PLANT_BACK.py.toFixed(5)});
        float col = floor((along + ${PLANT_BACK.hw.toFixed(3)}) / ${PLANT_BACK.px.toFixed(5)});
        float steps = ${(PLANT_BACK.light - PLANT_BACK.dark - 1).toFixed(1)};   /* (14 skipped: not a grey in every palette) */
        float per = ${PLANT_BACK.rows.toFixed(1)} / steps;            /* (rows a grey) */
        float k = floor(row / per); float inr = row - k * per;
        float e = ${PLANT_BACK.light.toFixed(1)} - k;
        if (inr >= per - 1.0 && mod(row + col, 2.0) > 0.5) e -= 1.0;   /* (the last row of each: a checkerboard into the next) */
        if (e <= 14.0) e -= 1.0;
        int ei = int(clamp(e, 0.0, 33.0)); vec3 c = greys[0];
        for (int q = 0; q < 34; q++) if (q == ei) c = greys[q];
        diffuseColor.rgb = c; }`;
      if (kind === 'plantframe') paint = `{ float dist = abs(vKitObjN.x) > abs(vKitObjN.z) ? abs(vKitObj.z) : abs(vKitObj.x);   /* (across the wall: the cut's sides face along it -- max of the two was its place along, one shade) */
        if (abs(vKitObjN.y) > 0.7) dist = max(abs(vKitObj.x), abs(vKitObj.z));   /* (its top: either way) */
        float t = clamp((4.0 - dist) / 1.4, 0.0, 0.999);
        int k = int(floor(t * ${PLANT_FRAME.length.toFixed(1)})); vec3 c = plantFrame[0];
        ${PLANT_FRAME.map((_, k) => `if (k == ${k}) c = plantFrame[${k}];`).join(' ')} diffuseColor.rgb = c; }`;
      if (kind === 'upchecker') paint = `{ vec2 p = vec2((vKitObj.x + vKitObj.z) / ${STAIR_SQUARE.toFixed(4)}, (mod(vKitObj.y - ${SECTION.floor.toFixed(4)} + 1e-4, ${STAIR_STEP.toFixed(4)}) - ${STAIR_STEP.toFixed(4)} + ${STAIR_LIP.toFixed(4)}) / ${STAIR_SQUARE.toFixed(4)}) + 1e-3;
    float w = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    diffuseColor.rgb = mix(diffuseColor.rgb, kitCol2, mix(mod(floor(p.x) + floor(p.y), 2.0), 0.5, smoothstep(0.5, 1.0, w))); }`;
      if (kind === 'checker') paint = `{ vec2 p = (abs(vKitObj.xz) - ${CEIL_CHECK_IN.toFixed(5)}) / ${KIT_PX.toFixed(6)} + 1e-3;
    float w = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
    diffuseColor.rgb = mix(diffuseColor.rgb, kitCol2, mix(mod(floor(p.x) + floor(p.y), 2.0), 0.5, smoothstep(0.5, 1.0, w))); }`;
      // (lit from above, as the original's: facing up 96, aside 59, down 62)
      // (the original's, palette 15's too: its top rim light 96, its sides 101
      // above the middle, its bottom and lower corners purple 110; the side
      // parts' rim facing up under it purple 110, else dark)
      // (its bottom edge 62, the purple 110 only on the lower 45 degree cuts: the
      // original's -- the face's normal along the door, rimAlong, tells them apart)
      // (the side parts' ledge under the panel, facing up, the original's row of
      // accents, DOOR_EDGE; under its 45 degree cuts 110, 109 at their ends)
      if (kind === 'rim') paint = `{ float up = inverseTransformDirection(normal, viewMatrix).y;
    float ra = -doorTurn * 1.5707963; vec2 rn = vec2(vKitObjN.x, -vKitObjN.z);
    float rimAlong = abs(rn.x * sin(ra) + rn.y * cos(ra));
    diffuseColor.rgb = up > 0.3 ? doorRim[0] : up < -0.3 ? (rimAlong > 0.3 ? doorRim[2] : doorRim[4])
      : vKitObj.y > ${DOOR_PAINT.mid.toFixed(4)} ? doorRim[1] : diffuseColor.rgb; }`;
      if (kind === 'groove') paint = `{ float up = inverseTransformDirection(normal, viewMatrix).y;
    float ra = -doorTurn * 1.5707963; vec2 rn = vec2(vKitObjN.x, -vKitObjN.z);
    float rimAlong = abs(rn.x * sin(ra) + rn.y * cos(ra));
    float h = (vKitObj.y - ${(DOOR_PAINT.mid - 0.2675 - 0.88).toFixed(4)}) / ${KIT_PX.toFixed(6)};   /* (over the panel's bottom, corridor.py panel_bottom, in pixels) */
    float along = abs(vKitObj.x * sin(ra) - vKitObj.z * cos(ra)) * ${(DOOR_EDGE.length / (PANEL_HALF - 0.12)).toFixed(4)};   /* (the row over the bottom edge, to the cuts: corridor.py centre_w, round_r) */
    vec3 ledge = doorEdge[int(clamp(floor(along), 0.0, ${DOOR_EDGE.length - 1}.0))];
    vec3 cut = (h < 1.0 || h > ${(0.12 / KIT_PX - 1).toFixed(3)}) ? doorEdge[4] : doorRim[3];
    if (up > 0.3) diffuseColor.rgb = abs(h) < 6.0 ? (rimAlong > 0.3 ? cut : ledge) : doorRim[3]; }`;
      if (kind === 'bands') paint = 'diffuseColor.rgb = bandPaint(vKitObj.y);';
      if (kind === 'bandmix') paint = 'diffuseColor.rgb = mix(bandMix(vKitObj.y), diffuseColor.rgb, 0.5);';   // (half the wall's, half the end's: even, no stray pixels)
      if (kind === 'bell') paint = 'diffuseColor.rgb = bellPaint(vKitObj);';
      if (kind === 'bandframe') paint = 'diffuseColor.rgb = mix(framePaint(1.0 - abs(dot(normal, normalize(vViewPosition)))), bandMix(vKitObj.y), 0.5);';
      if (kind === 'framemix') paint = 'diffuseColor.rgb = mix(framePaint(1.0 - abs(dot(normal, normalize(vViewPosition)))), diffuseColor.rgb, 0.5);';
      if (BAKED.nicheDebug === 2) shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor = vec4( clamp( vKitObj * 0.1 + 0.5, 0.0, 1.0 ), 1.0 );');
      shader.fragmentShader = 'uniform vec3 kitLight; uniform vec3 kitStripe; uniform vec3 kitYellow;\n' + (m.userData.col2 ? 'uniform vec3 kitCol2;\n' : '')
        + 'varying vec3 vKitWorld; centroid varying vec3 vKitObj; varying vec3 vKitObjN; varying vec3 vKitAxis;\n' + GLSL_TRACK + 'varying vec2 vKitUv;\n' + GLSL_BOX + '\n' + GLSL_GAPS + '\n'
        + (kind === 'terrazzo' ? GLSL_TERRAZZO : '') + (kind === 'door' || kind === 'doorbands' ? GLSL_DOOR : '') + (kind === 'frame' || kind === 'framemix' || kind === 'bandframe' ? GLSL_FRAME : '') + (kind === 'bell' ? GLSL_BELL : '') + (kind === 'tilt' ? `uniform vec3 tiltCols[${STAIR_TILT.cols.length}]; uniform vec3 leftCols[${STAIR_LEFT.cols.length}];\n` : '') + (kind === 'ceiltilt' ? `uniform vec3 ceilCols[${STAIR_CEIL.cols.length}];\n` : '') + (kind === 'rim' || kind === 'groove' ? 'uniform vec3 doorRim[5];\n' + `uniform float doorTurn; uniform vec3 doorEdge[${DOOR_EDGE.length}];\n` : '') + (kind === 'linelight' ? GLSL_TUBE + GLSL_LAMP : '') + (kind === 'plantframe' ? `uniform vec3 plantFrame[${PLANT_FRAME.length}];\n` : '') + (kind === 'bedfront' || kind === 'plantback' ? 'uniform vec3 greys[34];\n' : '') + (spec.bands ? glslBands(BLOCK_BANDS[spec.bands]) : '') + (spec.dist ? glslDist(FLOOR_DIST[spec.dist]) : '') + (kind === 'panels' ? GLSL_PANELS : '') + (sectors ? GLSL_SECTORS : '')
        + '\n' + shader.fragmentShader.replace('#include <lights_fragment_maps>', KIT_LIGHT)
          .replace('void main() {', `#define KIT_GAP_SHADE ${GAP_SHADED.test(name) ? 'kitGapShade( vKitObj.y )' : '1.0'}\n${GLSL_GRAIN}\nvoid main() {`)   // (after three's own declarations: vViewPosition)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n  ${spec.grain && BAKED.grain ? 'normal = kitGrain( normal );' : ''}${kind === 'panels' ? '\n  normal = panelsBump( normal, vKitObj, vViewPosition );' : ''}`)
          // (the yellow strip, whatever its sector's colour, marks itself for the
          // bloom: its alpha 2 -- vr/photo.js PhotoPost `marked` -- its own halo)
          .replace('#include <opaque_fragment>', spec.rgb === FIXED_YELLOW ? '#include <opaque_fragment>\n  gl_FragColor.a = 2.0;' : '#include <opaque_fragment>')
          .replace('#include <tonemapping_fragment>', '{ vec3 tc; if ( kitTrackAt( tc, inverseTransformDirection( normal, viewMatrix ) ) ) gl_FragColor = vec4( tc, 1.0 ); }   // (a lift track painted in, flat: paintTracks)\n#include <tonemapping_fragment>')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  ${paint}\n  totalEmissiveRadiance = vec3( 0.0 );   // (nothing glows -- the palette's colours alone)${BAKED.nicheDebug === 1 ? '\n  if ( kitNicheAt() ) totalEmissiveRadiance = vec3( 2.0, 0.0, 0.0 );' : ''}${BAKED.nicheDebug === 2 ? '\n  totalEmissiveRadiance = vec3( 100.0 ); diffuseColor.rgb = vec3( 0.0 );' : ''}`);
    };
    // (the strip's program its own: it marks itself for the bloom, alpha 2 --
    // shared, by the key, with the materials of no kind, it marked the
    // ceiling and the lamps too, the Blender scene white with haze)
    { const obc = m.onBeforeCompile; m.onBeforeCompile = (shader, r) => { obc(shader, r); batchShader(shader, spec); if (BAKED.table) tableShader(shader); }; }   // (a batch's per-copy data -- vr/cellbatch.js; the colour tables from one texture)
    m.customProgramCacheKey = () => `baked-${kind}${spec.dist ? `-${spec.dist}` : ''}${GAP_SHADED.test(name) ? "-gaps" : ""}${spec.bands ? `-${spec.bands}` : ''}${m.userData.sides ? '-sectors' : ''}${spec.rgb === FIXED_YELLOW ? '-glow' : ''}${spec.live !== undefined ? `-live${spec.live}` : ''}${spec.back ? '-back' : ''}${spec.left ? '-left' : ''}${spec.flat ? '-flat' : ''}`;   // (the stairwell's back wall: its own layers)
    this.colour(m);
    return m;
  }

  /**
   * Every variant in `specs` (a Map key -> spec, vr/kitcells.js variantOf) built by the kit's port (vr/corridorkit.js)
   * in workers, one a core (kitportworker.js), and made ready as a loaded one is (adopt) -- nothing fetched. Resolves
   * when all are there; `progress(done, all, f)` as they come -- `f` 0..1 of the work: the cuts its first quarter (about
   * their share of the time), the variants the rest by their time (portMs), so the bar moves as the time does.
   */
  async buildPort(specs, progress = null) {
    this.specs = specs;
    let jobs = [...specs].filter(([k]) => !this.variants.has(k));
    if (!jobs.length) return;
    // (bundled -- tools/bundle.mjs: the worker one file, fetched once and every worker started from that copy, not a
    // request each; its modules, unbundled, each worker its own -- relative imports, which a blob's address has not)
    const bundled = typeof __BUNDLED__ !== 'undefined', url = new URL(bundled ? './dist/kitportworker.js' : './kitportworker.js', import.meta.url);
    const res = bundled ? await fetch(url) : null;
    if (res && !res.ok) throw new Error(`baked: no ${url.pathname} (${res.status})`);
    const code = bundled ? await res.arrayBuffer() : null;
    // (the variants kept in this browser at an earlier load, by this very kit: taken as built, the rest built --
    // PORT_CACHE. `?nokeep`: built anyway, for timing the workers)
    const t00 = performance.now(), canKeep = bundled && globalThis.crypto?.subtle && globalThis.caches && !/[?&]nokeep\b/.test(location.search);
    const hash = canKeep ? await sha256(code) : null, kept = hash ? await readPortCache(hash) : null, keep = new Map();
    let fromCache = 0;
    if (kept) {
      jobs = jobs.filter(([key, spec]) => {
        const k = kept.get(key);
        if (!k || k.spec !== JSON.stringify(spec)) return true;
        this.adopt(key, { scene: keptScene(k.parts) }); keep.set(key, k); fromCache++;
        return false;
      });
    }
    this.portTiming = { kept: fromCache, keptMs: Math.round(performance.now() - t00) };
    if (!jobs.length) { progress?.(specs.size, specs.size, 1); return; }
    // (what the workers build kept too, with what was read: written once all are there, for the next load)
    const keepAll = () => { if (hash) writePortCache(hash, keep); };
    const n = Math.max(1, Math.min(jobs.length, (navigator.hardwareConcurrency || 4) - 1, 12));
    const src = bundled ? URL.createObjectURL(new Blob([code], { type: 'text/javascript' })) : url;
    const workers = Array.from({ length: n }, () => new Worker(src, { type: 'module' }));
    // (first the openings' cuts -- the slow part, a kind of side's the same in every variant -- one worker each, at once;
    // then every worker takes them in and builds its share of the variants)
    const kinds = cutKinds(new Set(jobs.flatMap(([, spec]) => Object.values(spec.sides))));
    // (each worker its share of them, one after another: fewer workers than cuts -- a machine of few cores -- still all)
    const CUTS = kinds.length ? 0.25 : 0, costAll = jobs.reduce((c, [, spec]) => c + portMs(spec), 0);
    let cutsDone = 0, costDone = 0, done = 0;
    const tell = () => progress?.(done, jobs.length, CUTS * cutsDone / Math.max(1, kinds.length) + (1 - CUTS) * costDone / costAll);
    const cuts = Promise.all(workers.map((w, i) => new Promise((resolve) => {
      const mine = kinds.filter((_, k) => k % n === i), made = [];
      const next = () => (made.length === mine.length ? resolve(made) : w.postMessage({ cut: mine[made.length] }));
      w.onmessage = ({ data }) => { if (data.error) console.warn('baked: a cut failed', data.error); made.push(data.cut); cutsDone++; tell(); next(); };
      // (the worker itself failing -- its module not loading: what it made so far, it out of the work; the cuts it did
      // not make made where a variant wants them. Before, no handler: the load waited for good)
      w.onerror = (e) => { console.warn('baked: a port worker failed', e.message); w.dead = true; w.terminate(); resolve(made); };
      next();
    }))).then((lists) => lists.flat().filter(Boolean));
    let open = 0;
    const t0 = performance.now(); Object.assign(this.portTiming, { workers: n, cuts: kinds });   // (what it took, ms: vr.baked.portTiming)
    // (the variants handed out one at a time, to whichever worker is free, the costliest first -- a plantation by a
    // dead end's inner corner, its cut its own (a second), first of all: no worker left with the long ones at the end)
    const queue = jobs.slice().sort((a, b) => portCost(b[1]) - portCost(a[1]));
    return cuts.then((made) => new Promise((resolve) => {
      this.portTiming.cutsMs = performance.now() - t0;
      // (two in hand each: the next one there when one is done, not waiting for this thread to send it)
      const inHand = new Map(workers.map((w) => [w, 0]));
      const give = (worker) => {
        const job = queue.shift();
        if (job) { inHand.set(worker, inHand.get(worker) + 1); worker.postMessage({ jobs: [job] }); return true; }
        if (inHand.get(worker) > 0) return false;
        (this.portTiming.finished ||= []).push(Math.round(performance.now() - t0));   // (each worker's end: how even)
        worker.terminate();
        if (--open === 0) { this.portTiming.allMs = performance.now() - t0; keepAll(); resolve(); }
        return false;
      };
      const alive = workers.filter((w) => !w.dead);
      open = alive.length;
      if (!open) { resolve(); return; }   // (none left: every variant built where it is wanted -- ensure)
      alive.forEach((worker) => {
        worker.onmessage = ({ data }) => {
          if (data.done) { if (data.first) { give(worker); give(worker); } else { inHand.set(worker, inHand.get(worker) - 1); give(worker); } return; }
          if (data.error) console.warn('baked: the port failed on', data.key, data.error);
          else { const ta = performance.now(); this.adopt(data.key, { scene: portScene(data.parts) }); keep.set(data.key, { spec: JSON.stringify(specs.get(data.key)), parts: partsOf(data.parts) }); this.portTiming.adoptMs = (this.portTiming.adoptMs ?? 0) + performance.now() - ta; }
          (this.portTiming.ms ||= {})[data.key] = Math.round(data.ms ?? 0);   // (each variant's build: portCost's check)
          done++; costDone += portMs(specs.get(data.key) ?? specOfKey(data.key)); tell();
        };
        worker.onerror = (e) => { console.warn('baked: a port worker failed', e.message); worker.terminate(); if (--open === 0) resolve(); };
        worker.postMessage({ cuts: made, jobs: [] });   // (the cuts taken in; its first variant at its `done`)
      });
    }));
  }

  /** Variant `key` built: by the port's workers at the start (buildPort), else here and now (one a cell needs that
   *  was not among them). */
  ensure(key) {
    if (this.variants.has(key)) return Promise.resolve(this.variants.get(key));
    const spec = this.specs?.get(key) ?? specOfKey(key);
    try { return Promise.resolve(this.adopt(key, { scene: portScene(buildVariant(spec)) })); }
    catch (e) { console.warn('baked: the port failed on', key, e); return Promise.resolve(null); }
  }

  /** A built variant made ready: its materials -- shared with every other variant's of the same name, door side and
   *  walls (a variant's walls the only thing its own: 16 ways), so a few hundred materials for all the floors, not
   *  one set a variant. */
  adopt(key, gltf) {
    const materials = new Map();
    // (its walls -- "N=" in its key, a wall, a door, an opening: kitNicheAt; N is
    // Blender's +y, the export's -z)
    const walled = (s) => key.split(' ').some((part) => part.startsWith(`${s}=`));
    const bits = ['N', 'E', 'S', 'W'].map((s) => (walled(s) ? 1 : 0));
    this.wallUniforms ||= new Map(); this.sharedMats ||= new Map();
    const wk = bits.join('');
    const walls = this.wallUniforms.get(wk) ?? this.wallUniforms.set(wk, { value: new THREE.Vector4(...bits) }).get(wk);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const name = o.material.name;
      // (a door's parts: their own paint, in their door's frame -- door_<side>_<part>)
      let side = null;
      for (let a = o; a; a = a.parent) { const m = /^door_([NESW])_/.exec(a.name || ''); if (m) { side = m[1]; break; } }
      const mk = side ? `${name}|${side}` : name;
      if (!materials.has(mk)) {
        const sk = `${mk}|${wk}`;
        let m = this.sharedMats.get(sk);
        if (!m) {
          m = this.material(name, side);
          m.userData.walls = walls;
          this.sharedMats.set(sk, m);
        }
        materials.set(mk, m);
      }
      o.material = materials.get(mk);
    });
    const v = { scene: gltf.scene, materials };
    this.variants.set(key, v);
    return v;
  }

}

// A wall's frame for what stands on it (vr/fixtures.js `at`), in the cell's
// frame: grid side d (vr/kit.js's, the wall built at -z turned there).
const SIDE_TURN = { 1: 0, 0: Math.PI, 2: Math.PI / 2, 3: -Math.PI / 2 };
/** The lift's inner door (corridor.py make_lift_door's _cabin: a 2 cm plate, ribs 1.5 cm proud on the corridor's
 *  side) made one plate -- the user's: LIFT_PLATE_OUT thick (12 cm, in the middle of the cabin's 16 cm doorframe), its
 *  two faces alike: LIFT_GROOVES.n grooves across the 2.5 m opening, one at each `pitch`'s end (the opening's edges two
 *  of them, so even about its middle) -- each a V at 45 degrees, its light side then its dark (`light`, `dark` of the
 *  pitch each), the rest between them flat, the rib, medium. Its greys the original's (_LIFT.M's ribs' row, `pix.ribs`:
 *  its light, medium and dark columns -- its own ribs 4 to 6 pixels apart, uneven cut into the plate: these even, its
 *  3 : 1 : 1). Its old ribs gone; `way`, `flip` as dressLift's, `frame` the door's frame (atOf), `d` its side. */
// (the outer leaves' guide, down the sides of the doorway: the middle of their track (3.89..3.99, vr/corridorkit.js
// liftHole) and as wide as the inner door's, BIG_CABIN.sill.lineW -- liftTrack)
const LIFT_GUIDE = { x: 3.94, w: 0.008 };
const LIFT_PLATE_OUT = [4.03, 4.15];   // (12 cm, round the doorframe's middle; 14 before -- its grooves still 2.5 cm deep: the user's)
const LIFT_GROOVES = { n: 20, light: 0.2, dark: 0.2 };
let grooveMat = null;
function grooveDoor(cabin, way, flip, pix, frame, d) {
  const meshes = []; cabin.traverse((m) => { if (m.isMesh) meshes.push(m); });
  const plate = meshes.find((m) => m.name === 'Corridor_lift_cabin') ?? meshes[0]; if (!plate) return;
  for (const m of meshes) if (m !== plate) m.parent.remove(m);
  const c = Math.cos(SIDE_TURN[d]), sn = Math.sin(SIDE_TURN[d]);
  const at = (a, y, x) => new THREE.Vector3(a * c - x * sn, y, -a * sn - x * c);   // (atOf's, as a point)
  frame.updateMatrixWorld(true);
  const M = new THREE.Matrix4().copy(frame.matrixWorld).invert().multiply(plate.matrixWorld), Mi = M.clone().invert();
  const uOf = (P) => flip * P.clone().applyMatrix4(Mi).dot(way);   // (dressLift's u: across the opening, the picture's way)
  const beta = uOf(at(0, 0, 4.09)), alpha = uOf(at(1, 0, 4.09)) - beta, aOf = (u) => (u - beta) / alpha;
  // (its extent: the old plate's, across and up)
  const p = plate.geometry.attributes.position, q = new THREE.Vector3();
  let u0 = Infinity, u1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i); const u = flip * q.dot(way); u0 = Math.min(u0, u); u1 = Math.max(u1, u);
    const y = q.applyMatrix4(M).y; y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  // (its greys: the original row's lightest, its middle and its darkest columns)
  const cv = pix.ribs.map.image, dat = cv.getContext('2d').getImageData(0, 0, cv.width, 1).data, cols = [];
  for (let x = 0; x < cv.width; x++) cols.push([dat[4 * x], dat[4 * x + 1], dat[4 * x + 2]]);
  const lum = (k) => k[0] + k[1] + k[2], byLum = [...cols].sort((x, y) => lum(x) - lum(y));
  const grey = (k) => new THREE.Color().setRGB(k[0] / 255, k[1] / 255, k[2] / 255, THREE.SRGBColorSpace).toArray();
  const DARK = grey(pix.dark1 ?? byLum[0]), MID = grey(byLum[byLum.length >> 1]), LIGHT = grey(byLum[byLum.length - 1]);   // (the dark one palette 1's on every floor: vr/main.js liftPixels)
  // (the profile: [u, depth, colour of the face from here to the next point])
  const G = LIFT_GROOVES, half = DOOR.half, P = (2 * half) / G.n, wl = G.light * P, wd = G.dark * P, pts = [];
  const grooves = [];
  for (let k = Math.ceil((u0 + half - wd) / P); k <= Math.floor((u1 + half + wl) / P); k++) {
    const ug = -half + k * P - (wl - wd) / 2;   // (its bottom; a V centred on the pitch's end when light = dark)
    if (ug - wl > u0 && ug + wd < u1) grooves.push(ug);
  }
  pts.push([u0, 0, MID]);
  for (const ug of grooves) pts.push([ug - wl, 0, LIGHT], [ug, (wl + wd) / 2, DARK], [ug + wd, 0, MID]);
  pts.push([u1, 0, MID]);
  const [o0, o1] = LIFT_PLATE_OUT, pos = [], col = [];
  const quad = (A, B, C, D, k) => { for (const [u, y, o] of [A, B, C, A, C, D]) { pos.push(...at(aOf(u), y, o).applyMatrix4(Mi).toArray()); col.push(...k); } };
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ua, da, k] = pts[i], [ub, db] = pts[i + 1];
    quad([ua, y0, o0 + da], [ub, y0, o0 + db], [ub, y1, o0 + db], [ua, y1, o0 + da], k);
    quad([ua, y0, o1 - da], [ub, y0, o1 - db], [ub, y1, o1 - db], [ua, y1, o1 - da], k);
    quad([ua, y1, o0 + da], [ub, y1, o0 + db], [ub, y1, o1 - db], [ua, y1, o1 - da], MID);
    quad([ua, y0, o0 + da], [ub, y0, o0 + db], [ub, y0, o1 - db], [ua, y0, o1 - da], MID);
  }
  // (its ends -- the one left in the opening seen, open -- #444444, as the outer leaves' top and foot (LEAF_CAP): the user's)
  const END = new THREE.Color(0x444444).toArray();
  for (const u of [u0, u1]) quad([u, y0, o0], [u, y0, o1], [u, y1, o1], [u, y1, o0], END);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  plate.geometry = g;
  grooveMat ??= new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });   // (its faces whichever way they wind)
  plate.material = grooveMat;
}
const atOf = (d) => {
  const c = Math.cos(SIDE_TURN[d]); const s = Math.sin(SIDE_TURN[d]);
  return (a, y, x) => [a * c + -x * s, y, -a * s + -x * c];
};
// corridor.py's wall turns (build_cell TURN): a side's door frame, from the left wall's.
const TURN = { W: 0, S: 1, E: 2, N: 3 };
// corridor.py's door (make_door): 2.5 m wide, from the floor to just under the yellow strip.
// corridor.py's lift door (make_lift_door): each leaf as far as it is high (LIFT_LEAF of the opening's 3.09 m: 0.758, 0.734).
// (travel: each leaf's, the left down, the right up -- 2 cm of each left in sight, open: the left's top over the floor,
// the right's foot under the opening's top -- the user's; LIFT_LEAF their heights, corridor.py's)
const LIFT_LEAF = [97 / 128, 94 / 128], LIFT_LEFT = 0.0;   // (open, flush with the floor and the opening's top: the floor cut for the low one, vr/corridorkit.js liftHole -- 2 cm stood out before, the user's)
// (the high one 4 mm short: its foot 2 mm under the doorframe's top (3.118 m), seen -- it went 2 mm past it, behind the
// frame, no slot cut there as in the floor -- the user's)
const LIFT_HIGH_SHORT = 0.004;
const LIFT = { travel: LIFT_LEAF.map((f, k) => f * (SECTION.stripBottom - SECTION.floor) - LIFT_LEFT - (k ? LIFT_HIGH_SHORT : 0)),
  leaves: 1.1, cabin: 0.8, slide: 2.53 };   // (cabin, leaves: s -- ani\infotuer.gra's frames 1..8 and 9..19, 7 ticks of 70 a second each)   // (slide: the inner door, 2.6 m wide, to 2 cm of it left in the opening's 2.5 m -- the user's; before, 2.65, gone into the doorframe)
// corridor.py make_stairwell's flights from the floor, in a side's frame (atOf: along the wall, up, off
// the cell's middle toward it): each a target -- its slope from its foot to its head, its
// side (right: seen from the corridor), up or down a floor (the original's _TREPPOU: its
// left half down, its right half up). Keep it as corridor.py has it (STAIR_*).
const ARROW_MID = 1.5, ARROW_APART = 0.6;     // m: the stairs' arrows' middles over the floor (vr/main.js)
const STAIR = (() => {
  const front = 4.0 + 0.011 + 0.05; const L = 0.5; const run = 2.0; const w = 3.0; const mid = 0.04;
  const r = 2 * 1.6 / 21; const n = 10;
  const a = front + L; const b = front + L + run;     // (a flight's ends off the middle: the front landing's edge, the back's)
  return { w, mid, front, L, r, top: (2 * n + 1) * r, arrowOff: 0.25 * w, flights: [   // (arrowOff: the markers' middles off the room's, 0.25 and 0.75 of its width; up and down
    // ARROW_APART over and under ARROW_MID)
    { right: true, x0: a, y0: 0, x1: b, y1: n * r, dir: 1, arrowUp: ARROW_MID + ARROW_APART },                // (up from the floor, away, on the right)
    { right: false, x0: b, y0: -n * r, x1: a, y1: 0, dir: -1, arrowUp: ARROW_MID - ARROW_APART },             // (down from the floor, on the left)
  ] };
})();
// (the one-way stairs' middle wall's front, all of the side with no flight: x off the cell's middle, a
// little in front of it -- the 2D stairs' picture's part on it, vr/main.js: its columns cols, [from, to),
// to the white band in the middle; across from left to right, 3 cm into the side wall, to the face's edge
// by the flight; stretch m taller, its top row's red line, hide rows, behind the top landing: over its
// underside, top. treppeo: the only-up ones, their left side; treppeu: the only-down ones, their right.)
const SIDE_W = STAIR.w / 2 + 0.03 + STAIR.mid / 2;   // (treppeo's picture's width on its middle wall)
const FACE = { x: STAIR.front + STAIR.L - 0.005, top: STAIR.top - STAIR.r, hide: 2, stretch: 0.43 };
export const STAIR_FACE = {
  treppeo: { ...FACE, cols: [0, 55], left: -STAIR.w / 2 - 0.03, right: STAIR.mid / 2 },
  // (the room seen from the side, treppes: treppeo's on both its side walls by the opening -- half as wide
  // again, from 13 cm into the front wall (cut off where the front wall ends, short of the dark back
  // wall), its top a step higher, to the ceiling with no top landing, its bottom 30 cm higher -- its left
  // part toward the opening, on either wall: the right one's mirrored)
  treppesL: { ...FACE, cols: [0, 55], lower: -STAIR.r, stretch: FACE.stretch + STAIR.r - 0.30, wall: { a: -STAIR.w / 2 + 0.005, from: STAIR.front - 0.13, to: STAIR.front - 0.13 + 1.5 * SIDE_W, cut: STAIR.front - 0.05 } },
  treppesR: { ...FACE, cols: [0, 55], lower: -STAIR.r, stretch: FACE.stretch + STAIR.r - 0.30, wall: { a: STAIR.w / 2 - 0.005, from: STAIR.front - 0.13, to: STAIR.front - 0.13 + 1.5 * SIDE_W, cut: STAIR.front - 0.05 } },
  treppeu: { ...FACE, cols: [51], left: -STAIR.mid / 2, right: STAIR.w / 2 + 0.06, lower: 0.05, stretch: FACE.stretch - 0.085 },   // (5 cm more of it seen at the top, 3.5 cm at the bottom)
};
// The info terminal (corridor.py make_terminal): _BLUM3.M's 80 x 28 over the box cut out of all the
// middle block, as long as that (TERMINAL_PIXEL), in the wall's middle, its elements where the original
// has them. Its back 3.780 m off the cell's middle (the block's face where deepest) + TERMINAL_IN 1.5 cm:
// the screen's card on the floor of its recess (TERMINAL_SCREEN_IN 2 cm), the plan's on the circle's
// face, the buttons' targets on theirs (2 cm out) -- 1 mm in front of each (vr/main.js furnish).
export const TERMINAL_SCREEN = (() => {
  const high = SECTION.cuts[3] - SECTION.cuts[2]; const px = (2.88 / 80) * high; const pz = high / 28;
  const out = 0.02; const long = 80 * px;
  const col = (c) => -long / 2 + c * px;
  const top = SECTION.cuts[3] - SECTION.floor;             // (over the floor: the view's y)
  const row = (r) => top - r * pz;
  const back = 3.780 + 0.015;   // (the middle block's face where deepest: 3.721 once, before the wall's section changed --
  // measured off the baked recess now: the screen stood 6 cm out of it -- the user's)
  return { cols: [36, 57], rows: [4, 17], s0: col(36), s1: col(57), y0: row(17), y1: row(4), x: back + 0.02 - 0.001,
    // (3 mm out, before VR's floor buttons' 2 mm: the plan's names past its circle, over the buttons' strip, drawn over
    // them -- they hid them, the user's; its square see-through but for what it draws, its clicks the circle's only:
    // vr/main.js terminalOnRay)
    disc: { s: col(19), y: row(14.5), r: (24 * px + 23 * pz) / 4, x: back - out - 0.003 },
    // (its buttons, corridor.py TERMINAL_BUTTONS: four as wide over x 35.5..57.5, y 18..20.5, their
    // faces in from their bases by their 45 degree sides)
    buttons: [0, 1, 2, 3].map((k) => ({ s0: col(35.5 + 5.5 * k) + out, s1: col(35.5 + 5.5 * (k + 1)) - out,
      y0: row(20.5) + out, y1: row(18) - out, x: back - out - 0.002 })),
    // (and VR's own two, up and down through the floors' plans -- the user's: at the left, between the screen's
    // border and the plan's circle, one over the other round its middle)
    // (taller than wide, half as large again as at first, the user's)
    floors: [-1, 1].map((k) => { const a = col(1.5), b = col(19) - (24 * px + 23 * pz) / 4 - px, mid = (a + b) / 2, w = (b - a) / 4, h = 3.25;
      const yc = k < 0 ? 14.5 - 0.25 - h / 2 : 14.5 + 0.25 + h / 2;   // (close together round the plan's middle, half a row between -- the user's)
      return { s0: mid - w, s1: mid + w, y0: row(yc + h / 2), y1: row(yc - h / 2), x: back - out - 0.002, up: k < 0 }; }) };
})();
const DOOR = { half: 1.25, lift: 2.4, apart: 1.14, back: 0.10, times: [0.25, 0.5, 0.5] };   // (back, up, apart: seconds; apart: the parts' inner edges, 10 cm of the opening left covered)

/** Into the wall behind a door on corridor.py side `side` (its back), in a cell's frame. */
function intoDoor(side) {
  const a = (TURN[side] * Math.PI) / 2;          // Blender's (-1, 0, 0) turned, as three's (x, 0, -y)
  return new THREE.Vector3(-Math.cos(a), 0, Math.sin(a));
}

/** The lift's door in the original's pixels (vr/main.js liftPixels): on its leaves _LIFT.M as it stands shut, the
 *  opening's width its columns, its height its rows -- each leaf's part of it, by where it stands shut (its own UVs,
 *  uv3, made once for the variant's geometry: the cells share it); on the shaft's plate and ribs the ribs' strip
 *  repeated. `way` along the door, its middle the wall's (corridor.py make_door's door_y 0). */
// (a leaf's top and foot one grey, not its picture: their texture one row of it, its ribs drawn out into stripes -- seen
// open, flush in the floor and the opening's top among the band (liftTrack). Both leaves #444444, as the inner door's
// end (grooveDoor END) -- not the band's metal: in it they were not seen; #898989 and #555555 before -- the user's)
const LEAF_CAP = [0x444444, 0x444444], leafCapMats = new Map();
function leafCaps(m, colour) {
  if (m.children.some((o) => o.userData.leafCap)) return;
  const g = m.geometry;
  if (!g.userData.capGeometry) {   // (the geometry split once -- the cells' leaves share it)
    const P = g.attributes.position, idx = g.index ? Array.from(g.index.array) : [...Array(P.count).keys()];
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), keep = [], caps = [];
    for (let i = 0; i < idx.length; i += 3) {
      a.fromBufferAttribute(P, idx[i]); b.fromBufferAttribute(P, idx[i + 1]); c.fromBufferAttribute(P, idx[i + 2]);
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      (Math.abs(n.y) > 0.99 ? caps : keep).push(idx[i], idx[i + 1], idx[i + 2]);
    }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', P); cg.setIndex(caps);
    g.setIndex(keep); g.userData.capGeometry = cg;
  }
  if (!leafCapMats.has(colour)) leafCapMats.set(colour, new THREE.MeshBasicMaterial({ color: colour }));
  const cap = new THREE.Mesh(g.userData.capGeometry, leafCapMats.get(colour)); cap.name = `${m.name}_cap`; cap.userData.leafCap = true; m.add(cap);
}
function dressLift(leaves, cabin, way, pix, frame, d) {
  const lo = SECTION.doorBase, hi = SECTION.stripBottom, half = DOOR.half;
  const meshes = (o) => { const out = []; o?.traverse((m) => { if (m.isMesh) out.push(m); }); return out; };
  // (which end of the opening is the picture's left: the left leaf's -- the low one, the "i" on it -- there)
  const p = new THREE.Vector3(); let side = 0, n = 0;
  for (const m of meshes(leaves[0])) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 7) { side += p.fromBufferAttribute(a, i).dot(way); n++; } }
  const flip = n && side / n > 0 ? -1 : 1;
  // (each leaf its own rectangle of the picture, in its pixels -- wherever its edges are: a lift not baked again since
  // its leaves were set to the picture's (corridor.py LIFT_LEAF, LIFT_SPLIT) still shows each whole, a little stretched)
  const uvs = (ms, rect) => {
    let a0 = Infinity, a1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    if (rect) for (const m of ms) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const u = flip * p.dot(way);
      a0 = Math.min(a0, u); a1 = Math.max(a1, u); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } }
    for (const m of ms) {
      const g = m.geometry;
      if (g.attributes.uv3) continue;
      const a = g.attributes.position, uv = new Float32Array(a.count * 2);
      for (let i = 0; i < a.count; i++) {
        p.fromBufferAttribute(a, i);
        const u = flip * p.dot(way);
        if (rect) {                          // (its rectangle: columns x0..x1, rows r0 (its top)..r1 of the whole picture's -- a
          // twentieth of a pixel in from each edge: on the edge itself the pixels either side of it took turns, crisp, the
          // next row's ribs speckling its black line; a third in made the lines two thirds of a pixel -- the user's: whole)
          const e = 0.05, [c0, c1, r0, r1] = [rect[0] + e, rect[1] - e, rect[2] + e, rect[3] - e];
          uv[2 * i] = (c0 + ((u - a0) / (a1 - a0)) * (c1 - c0)) / pix.w;
          uv[2 * i + 1] = 1 - (r0 + ((y1 - p.y) / (y1 - y0)) * (r1 - r0)) / pix.h;
        }
      }
      g.setAttribute('uv3', new THREE.BufferAttribute(uv, 2));
    }
  };
  // (_LIFT.M's leaves: the left columns 1..58 (0 is the jamb's; 58 the seam, its black line on the left's right side),
  // its rows from its top's black line, 31, down; the right 59..111, rows 0 to its foot's black line, 93 -- in the
  // whole picture's pixels)
  leaves.forEach((leaf, k) => { const ms = meshes(leaf); uvs(ms, k === 0 ? [1, 59, 31, pix.h] : [59, pix.w, 0, 94]); for (const m of ms) { m.material = pix.leaves; leafCaps(m, LEAF_CAP[k]); } });
  if (cabin && frame) grooveDoor(cabin, way, flip, pix, frame, d);   // (the inner door: one plate, its grooves cut)
  if (cabin && frame) liftTrack(cabin, frame, d, leaves[0], leaves[1]);   // (leaves[0]: the low one; [1] the high)
}
/** Round the outer doors' frame -- on its floor, its two sides and under its top -- from the orange stripe's end: a band
 *  12 cm deep in the inner doorframe's metal (BIG_CABIN.sill.colour), then 1 cm black up to the inner doorframe (from
 *  4.01 m: LIFT_PLATE_OUT's 16 cm frame), whose own first cm is black (BIG_CABIN.sill.edge): a 2 cm line where the lift
 *  meets the frame -- the user's. Distances from
 *  the cell's middle; the leaves' rim's front at 3.89 (vr/corridorkit.js LIFT_LEAF_OUT), the orange stripe's end at 3.88.
 *  Each on its surface's own plane, ahead of it in the depth test only (polygonOffset): the floor across the opening;
 *  the sides from the floor to the top; the top only over the low leaf -- over the high one its slot. In the cell's
 *  frame. The Erlebniswelt's painted in its own (vr/room.js). */
const LIFT_TRACK = { metal: [3.88, 4.00], black: [4.00, 4.01] };   // (the metal from the orange stripe's end, 12 cm; then its last cm black, up to the inner frame -- whose first cm is black too, BIG_CABIN.sill.edge: the 2 cm line, the user's)
function liftTrack(cabin, frame, d, low, high) {
  for (const m of frame.children.filter((o) => o.userData.liftTrack && o.userData.d === d)) frame.remove(m);
  const c = Math.cos(SIDE_TURN[d]), sn = Math.sin(SIDE_TURN[d]), half = DOOR.half, top = SECTION.stripBottom - SECTION.floor;
  const at = (a, y, x) => new THREE.Vector3(a * c - x * sn, y, -a * sn - x * c);   // (atOf's, as a point)
  // (the low leaf's span across the opening, in the frame's `a`: where the frame's top is)
  const inv = new THREE.Matrix4().copy(frame.matrixWorld).invert(), p = new THREE.Vector3();
  let a0 = Infinity, a1 = -Infinity;
  low?.traverse((m) => { if (!m.isMesh) return; m.updateMatrixWorld(true); const P = m.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); const a = p.x * c - p.z * sn; a0 = Math.min(a0, a); a1 = Math.max(a1, a); } });
  if (!(a1 > a0)) { a0 = -half; a1 = half; }
  a0 = Math.max(a0, -half); a1 = Math.min(a1, half);
  // (the high leaf's footprint under the top, shut: across, and out from the cell's middle -- its slot, cut into the frame
  // there (TRACK_PAINT), the leaf's top flush in it as the low one's foot in the floor's hole)
  const hole = [Infinity, -Infinity, Infinity, -Infinity];
  high?.traverse((m) => { if (!m.isMesh) return; m.updateMatrixWorld(true); const P = m.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
      const a = p.x * c - p.z * sn, x = -(p.x * sn + p.z * c);
      hole[0] = Math.min(hole[0], a); hole[1] = Math.max(hole[1], a); hole[2] = Math.min(hole[2], x); hole[3] = Math.max(hole[3], x); } });
  if (!(hole[1] > hole[0])) hole.splice(0, 4, 0, 0, 0, 0);
  const mats = { metal: new THREE.MeshBasicMaterial({ color: BIG_CABIN.sill.colour }), black: new THREE.MeshBasicMaterial({ color: 0x000000 }), guide: new THREE.MeshBasicMaterial({ color: BIG_CABIN.sill.lineColour }) };
  for (const m of Object.values(mats)) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  // (the gaps' blocks: solid, not laid on anything -- no offset)
  Object.assign(mats, { fill: new THREE.MeshBasicMaterial({ color: BIG_CABIN.sill.colour }), fillLine: new THREE.MeshBasicMaterial({ color: BIG_CABIN.sill.lineColour }) });
  const out = [], centre = at(0, top / 2, 3.9);
  // (a quad facing `want`: its four corners)
  const quad = (q, want, what, name) => {
    const n = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[2], q[0]));
    const order = n.dot(want) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(order.flatMap((i) => q[i].toArray()), 3));
    const m = new THREE.Mesh(g, mats[what]); m.name = name; m.userData = { liftTrack: true, d }; frame.add(m); out.push(m);
  };
  for (const what of ['metal', 'black']) {
    const [x0, x1] = LIFT_TRACK[what];
    // (on the floor round the low leaf's hole -- its footprint 3.89..3.99 across its span, vr/corridorkit.js liftHole --
    // not over it)
    const H = [3.89, 3.99], floorQ = (xa, xb, aa, ab) => { if (xb - xa > 1e-6 && ab - aa > 1e-6) quad([at(aa, 0.0005, xa), at(ab, 0.0005, xa), at(ab, 0.0005, xb), at(aa, 0.0005, xb)], new THREE.Vector3(0, 1, 0), what, `lift_track_floor_${what}`); };
    const lo = Math.max(x0, H[0]), hi = Math.min(x1, H[1]);
    if (hi <= lo) floorQ(x0, x1, -half, half);
    else { floorQ(x0, lo, -half, half); floorQ(hi, x1, -half, half); floorQ(lo, hi, -half, a0); floorQ(lo, hi, a1, half); }
    for (const sa of [-half, half]) {   // (the sides, facing into the opening)
      const want = centre.clone().sub(at(sa, top / 2, 3.9)).setY(0);
      // (and in the metal, a guide for the outer leaves: down the middle of their track, as far as each leaf's edge
      // goes -- the low one's side from the floor to its top shut, the high one's from its foot shut to the top -- the
      // metal round it, not under it: no two faces in one place -- the user's)
      const G = what === 'metal' ? LIFT_GUIDE : null, low = Math.abs(sa - a0) < Math.abs(sa - a1);
      const [ya, yb] = low ? [0, LIFT_LEAF[0] * top] : [top - LIFT_LEAF[1] * top, top], [g0, g1] = G ? [G.x - G.w / 2, G.x + G.w / 2] : [x1, x1];
      const side = (xa, xb, y0, y1, kind) => { if (xb - xa > 1e-6 && y1 - y0 > 1e-6) quad([at(sa, y0, xa), at(sa, y0, xb), at(sa, y1, xb), at(sa, y1, xa)], want, kind, `lift_track_side_${kind}`); };
      // (the metal and the black on the sides painted too, in the door frame's plane -- laid on, they fought with it
      // round the 1 cm black lines, the user's: TRACK_PAINT. The guide stays: over the frame's slot, nothing under it)
      // (interrupted where the corridor's blocks have their gaps (SECTION.gaps, from the doorway's floor): the guide in the
      // blocks' face only, not across a gap -- the user's)
      if (G) {
        const cuts = SECTION.gaps.map(([z0, z1]) => [z0 - SECTION.floor, z1 - SECTION.floor]).filter(([u0, u1]) => u1 > ya && u0 < yb).sort((p1, p2) => p1[0] - p2[0]);
        let y = ya;
        for (const [u0, u1] of cuts) { side(g0, g1, y, Math.max(y, u0), 'guide'); y = Math.max(y, u1); }
        side(g0, g1, y, yb, 'guide');
        // (in each of the blocks' gaps the frame is not there: a block filling it, 12 x 12 cm -- the track's metal along the
        // side, as deep into the wall -- as high as the gap; its face to the doorway the metal, the guide across it where
        // the guide runs; its top and foot in the blocks' faces, left out -- the user's)
        const F = LIFT_TRACK.metal, deep = F[1] - F[0], out = sa > 0 ? 1 : -1;
        for (const [z0, z1] of SECTION.gaps) {
          const u0 = z0 - SECTION.floor, u1 = z1 - SECTION.floor;
          if (u1 <= 0 || u0 >= top) continue;
          const sb = sa + out * deep;
          const face = (xa, xb, kind) => quad([at(sa, u0, xa), at(sa, u0, xb), at(sa, u1, xb), at(sa, u1, xa)], want, kind, 'lift_gap_block');
          const line = u1 > ya && u0 < yb;   // (the guide over this gap: its leaf's edge goes past it)
          if (line) { face(F[0], g0, 'fill'); face(g0, g1, 'fillLine'); face(g1, F[1], 'fill'); } else face(F[0], F[1], 'fill');
          const toCorr = at(0, 0, -1).sub(at(0, 0, 0)), toShaft = toCorr.clone().negate(), into = at(sb, 0, 0).sub(at(sa, 0, 0)).setY(0);
          for (const [x, w] of [[F[0], toCorr], [F[1], toShaft]]) quad([at(sa, u0, x), at(sb, u0, x), at(sb, u1, x), at(sa, u1, x)], w, 'fill', 'lift_gap_block');   // (its ends along the side)
          quad([at(sb, u0, F[0]), at(sb, u0, F[1]), at(sb, u1, F[1]), at(sb, u1, F[0])], into, 'fill', 'lift_gap_block');   // (its back, in the wall)
        }
      }
    }
  }
  cabin.userData.track = out;
  // (its top -- under the doorway's top, over the low leaf -- painted into what is there, the door frame 2 mm lower and
  // the glow band in its plane: a quad laid on it flickered, the user's. TRACK_PAINT, paintTracks)
  for (const e of TRACKS) if (e.frame === frame && e.d === d) TRACKS.delete(e);
  TRACKS.add({ frame, d, a0, a1, top, c, sn, hole }); tracksAdded++;
}
/** The lifts' track tops painted into the corridor's materials: the nearest TRACK_N lifts' door frames (from world to
 *  their own a, y, x -- atOf's -- `ltM`), each its span over the low leaf and the top's height (`ltS`); a fragment in
 *  that plane (within 4 mm), between the orange stripe's end and the inner frame (LIFT_TRACK), coloured as the quads
 *  were: flat, before the tone mapping, as an unlit material's. */
const TRACK_N = 4, TRACKS = new Set();
const TRACK_PAINT = { ltM: { value: [...Array(TRACK_N)].map(() => new THREE.Matrix4()) }, ltS: { value: [...Array(TRACK_N)].map(() => new THREE.Vector4()) },
  ltH: { value: [...Array(TRACK_N)].map(() => new THREE.Vector4()) },
  ltN: { value: 0 }, ltMetal: { value: new THREE.Color() }, ltBlack: { value: new THREE.Color(0x000000) } };
const GLSL_TRACK = `uniform mat4 ltM[${TRACK_N}]; uniform vec4 ltS[${TRACK_N}]; uniform vec4 ltH[${TRACK_N}]; uniform int ltN; uniform vec3 ltMetal; uniform vec3 ltBlack;
bool kitTrackAt( out vec3 col, vec3 nW ) {
  for ( int i = 0; i < ${TRACK_N}; i++ ) {
    if ( i >= ltN ) break;
    vec3 q = ( ltM[i] * vec4( vKitWorld, 1.0 ) ).xyz;   // (a across the door, y up, x out from the cell's middle)
    vec3 n = mat3( ltM[i] ) * nW;   // (the face's way, in the same terms: only faces turned so -- not round the corners,
    // the wall's front and the gaps between the blocks within its 4 mm, the user's)
    bool under = abs( q.y - ltS[i].z ) < 0.004 && abs( q.x ) <= ltS[i].w && n.y < -0.9;   // (under the doorway's top, facing down)
    bool side = abs( abs( q.x ) - ltS[i].w ) < 0.004 && q.y >= 0.0 && q.y <= ltS[i].z && abs( n.x ) > 0.9;   // (its two sides, facing across)
    if ( !under && !side ) continue;
    // (the high leaf's slot: the frame and the glow band not there -- the leaf's own top seen, flush, as the low one's foot
    // in the floor; over it they stood in its plane, the leaf standing out, the user's)
    if ( under && q.x > ltH[i].x && q.x < ltH[i].y && q.z > ltH[i].z && q.z < ltH[i].w ) discard;
    if ( q.z >= ${LIFT_TRACK.metal[0].toFixed(3)} && q.z < ${LIFT_TRACK.metal[1].toFixed(3)} ) { col = ltMetal; return true; }   // (the metal all round: grey round the high leaf too, as round the low one -- the user's)
    // (its black all the way across, and 4 mm on: under it the cabin's first black cm reaches 3 mm forward into this plane
    // (BIG_CABIN.sill.edge, cabinFront) -- over the frame's own colour it fought there, a dotted line, the user's)
    if ( q.z >= ${LIFT_TRACK.black[0].toFixed(3)} && q.z < ${(LIFT_TRACK.black[1] + 0.004).toFixed(3)} ) { col = ltBlack; return true; }
  }
  return false;
}
`;
const trackTmp = new THREE.Matrix4(), trackDir = new THREE.Matrix4(), trackPos = new THREE.Vector3(), trackEye = new THREE.Vector3();
const trackList = [];                    // (each frame's, kept: { d, e } -- no arrays made a frame)
// (worked out anew only when it may have changed: the camera moved, a lift built -- else at most every 15 frames, a
// quarter second, for what moves under a still camera (a floor changed round you). Each time it walked every lift's
// parents, its world position and the nearest's inverse, every frame)
const trackLast = new THREE.Vector3(NaN, NaN, NaN);
let tracksAdded = 0, tracksSeen = -1, trackAge = 0;
const byNear = (x, y) => x.d - y.d;
/** Each frame: the nearest lifts' tracks (still in the scene) for the paint. */
export function paintTracks(camera) {
  const eye = camera.getWorldPosition(trackEye);
  if (tracksSeen === tracksAdded && ++trackAge < 15 && eye.distanceToSquared(trackLast) < 1e-4) return;
  tracksSeen = tracksAdded; trackAge = 0; trackLast.copy(eye);
  let n = 0;
  for (const e of TRACKS) {
    let o = e.frame; while (o.parent) o = o.parent;
    if (!o.isScene) { TRACKS.delete(e); continue; }   // (its cell built away)
    const it = (trackList[n++] ??= { d: 0, e: null });
    it.d = e.frame.getWorldPosition(trackPos).distanceToSquared(eye); it.e = e;
  }
  trackList.length = n;
  trackList.sort(byNear);
  const U = TRACK_PAINT, k = Math.min(TRACK_N, n); U.ltN.value = k;
  U.ltMetal.value.set(BIG_CABIN.sill.colour);
  for (let i = 0; i < k; i++) {
    const { e } = trackList[i];
    trackDir.set(e.c, 0, -e.sn, 0, 0, 1, 0, 0, -e.sn, 0, -e.c, 0, 0, 0, 0, 1);   // (the frame's x, z to atOf's a, x)
    U.ltM.value[i].multiplyMatrices(trackDir, trackTmp.copy(e.frame.matrixWorld).invert());
    U.ltS.value[i].set(e.a0, e.a1, e.top, DOOR.half);
    U.ltH.value[i].set(e.hole[0], e.hole[1], e.hole[2], e.hole[3]);
  }
}

/** The lift's cabin in reds for now (the user's): the palette's red ramp (entries 64..77, dark to bright) by each part's
 *  grey (its corridor.py entry: the floor darkest, the band brightest) and by height, lighter upward -- as vertex colours,
 *  between the ramp's entries smoothly; made again for another palette (the cells share the geometry). */
// (the shaft's ribbed plate behind the lift's leaves (corridor.py make_lift_door's _cabin): there -- off, the cabin was
// seen through the gaps instead)
const LIFT_PLATE = true;
const CABIN_RED = { from: 64, to: 77, grey: [4, 30], up: 4.0, high: 3.6 };
// (every lift's cabin -- the corridor's, the Erlebniswelt's pillar's (copies of it): 4 m wide, 6 m deep, 3.5 m high, the
// controls on the right wall as you go in -- the user's: in its door's frame, x along the door, z in, y up; the
// baked one's front and floor kept (`front`, its back's face behind the ribbed front; the door's opening `open`
// wide, 3 m high), its own walls round them)
// (its opening the corridor's doorway, as it is from outside -- the lift door's `square`: 2.5 x 3.0 m; the doorframe and
// its doors the same size from both sides, the cabin as big as it likes -- the user's: 2.7 wide before, the frame wider
// from inside)
const BIG_CABIN = { w: 3.0, d: 4.0, h: 3.5, t: 0.05, open: 2.5, openH: 3.118, reach: 0.11,
  // (the corridor's first three gaps (blender/corridor.py: 0.35, 1.15 and 2.50 m up, 5 cm each) cut 5 cm into the side and
  // back walls, and a cut 5 cm wide down each corner -- the user's: the walls' slabs before an outer shell, the room as
  // large as before; the cuts' faces shades of the wall's colour -- `shade` (vertex colours on it, cabinSlab))
  groove: { d: 0.05, gaps: [[0.35, 0.40], [1.15, 1.20], [2.50, 2.55]], shade: { face: 1, top: 0.82, under: 0.58, end: 0.7, back: 0.45 } },
  // (its opening the corridor's door frame's (Corridor_door_frame: ±1.25, 3.118 high, to 0.21 m behind the wall's face),
  // its front wall reaching `reach` out of the cabin to that frame's back -- one doorframe, measured on the baked door)
  // (3 m across, 4 m deep -- the user's, from 4 x 6; left and right as you go in, +x the left)
  colours: { floor: '#1c201c', ceiling: '#dadace', left: '#ffffff', right: '#ffffff', back: '#ffffff', front: '#959991' },   // (the front round the door one grey: cabinFront)
  // (its greys -- palette 10's ramp, the corridor's (entries 96..106), the light from above -- the user's: the ceiling the
  // lightest, each band of the walls a step darker than the one over it and lighter at its top than at its foot, the floor
  // darkest; the walls' own colour white, their greys vertex colours (cabinGrey), the cuts' shades on them. Bands by
  // height over the floor: [from, to, foot, top])
  greys: [[0, 0.35, '#555d55', '#656d61'], [0.40, 1.15, '#656d61', '#858981'], [1.20, 2.50, '#858981', '#a5aa9d'], [2.55, 3.5, '#a5aa9d', '#cacabe']],
  // (and their faces in the corridor's pixels (blender/corridor.py layer_bands): flat rows of palette 10's entries, a
  // checkerboard between each two, a square the walls' (KIT_PX_ALONG, ~3.2 cm); a light row at a band's top, a dark one
  // at its foot -- the user's. Each band's entries top down, its top row's and its foot's: cabinPixels)
  // (its floor as the corridor's (blender/corridor.py): its grey (103), the lines at the walls' feet (FOOT_LINES, its brightest
  // strip, 96, left out -- too bright and wide, the user's -- pixels
  // from the wall in, entries), and the orange stripe into the door carried on in, in its brightest entry (DOOR_LINE's 85),
  // `len` in, a crossbar `bar` deep and `barW` wide at its end; `w` the corridor's stripe's width
  // -- the user's. In the walls' squares (KIT_PX_ALONG): cabinFloor; under the cuts the darkest (`colours.floor`, 108))
  floor: { base: '#656d61', foot: [[1, '#1c201c'], [1, '#656d61'], [1, '#858981'], [1, '#cacabe'], [3, '#b6baae'], [1, '#a5aa9d'], [1, '#858981']],
    stripe: [[1, '#ffa50c']], w: 0.32, len: 2.5, bar: 0.32, barW: 0.81 },   // (all the yellow-orange it starts with, its stem 2.5 m, its arms 24.5 cm, the bar as deep as the stem is wide -- the user's)
  // (its light on the ceiling, the corridor's middle strip (blender/corridor.py CEIL_BANDS) as a rectangle: `w` its width
  // -- the corridor's, 21 of its ceiling's 47 pixels each side -- `len` long, its bands from the edge in a frame each
  // (pixels, colour; a pair a checkerboard), white within -- the user's: cabinLight)
  // (as the corridor's middle strip: standing `stand` out of the ceiling (corridor.py stand), its outermost frame -- the
  // blue, `flat` pixels -- its sides, `side`; its underside the rest -- cabinLight)
  light: { w: 2 * 21 * (1.75 / 47), len: 2.5, px: 1.75 / 47, middle: '#ffffff', stand: 0.05, flat: 1, side: '#004061',
    frames: [[1, '#004061'], [1, '#656d61'], [1, '#858981'], [1, '#b6baae'], [1, '#cacabe'], [2, '#dadace'], [2, ['#ffffff', '#dadace']]] },
  pixels: [{ rows: ['#656d61', '#555d55'], top: '#757d71', foot: '#484c44' },
    { rows: ['#858981', '#757d71', '#656d61'], top: '#959991', foot: '#555d55' },
    { rows: ['#a5aa9d', '#959991', '#858981'], top: '#b6baae', foot: '#757d71' },
    { rows: ['#cacabe', '#b6baae', '#a5aa9d'], top: '#959991', foot: '#959991' }],   // (the top band's top row darker -- the ceiling's own grey there hid the wall's edge, the user's)
  // (no two walls that meet one colour -- their corner gone, the user's; lines on the walls and round the floor tried, gone)
  // (the inner doorframe's four faces -- from the leaves' back in -- the `sill`'s metal and guide, below)
  display: { w: 0.9, h: 0.22 },   // (over the door inside: the floor's number -- cabinDisplay)
  // (a handrail and a folding seat tried, gone -- the user's)
  // (its light box -- the user's: on the left wall, `at` its middle's height, its picture `w` x `h` (the band's 320 x 112
  // and its name under it), `frame` round it, `deep` out from the wall -- cabinDecor; a bench and a plant tried, gone)
  decor: { metal: '#2a2d33', poster: { at: 1.6, w: 2.6, h: 1.04, frame: 0.035, deep: 0.04 } },   // (2.6 m: 1.8 before, the wall 4 m -- the user's)
  // (the doorframe's floor -- the narrow gap the inner door and the two outer doors live in, from the outer doors' face
  // `front` m before the cabin's front to it -- metal on its inner half only, under the inner door, a darker line across
  // that strip's middle, the door's guide; the opening wide -- the user's; measured on the baked door; its sides and its
  // top the same, their guide along them: cabinFront)
  sill: { front: 0.22, lineW: 0.008, h: 0.0005, colour: 0x6f747b, lineColour: 0x1f2124, edge: 0.01 },   // (edge: its first cm black -- with the outer frame's last, LIFT_TRACK, the 2 cm line where the lift meets it, the user's; h: as high as the doorway's floor before it and the cabin's after, 3 mm before -- the user's)
  panel: { at: 1.6, w: 1.5, y0: 0.95, y1: 2.15, plate: 5, screen: 0, frame: 101, button: 101, lit: 78 } };
/** The cabin's doorframe -- its cut faces, its floor -- beside the cabin, not in it: drawn whatever the doors do, the
 *  cabin only while they are open or you in it -- seen between the leaves and the inner door through their gaps, the
 *  user's. `inside.jamb`, its place the cabin's; one of the door's parts (the lift door below, vr/main.js liftKit). */
function cabinJamb(inside) {
  const J = inside.jamb ?? (inside.jamb = new THREE.Group());
  J.name = 'cabin_doorframe';
  if (inside.parent && J.parent !== inside.parent) inside.parent.add(J);
  J.matrixAutoUpdate = false; inside.updateMatrix(); J.matrix.copy(inside.matrix);
  return J;
}
/** A wall's box shaded by its faces (vertex colours, the wall's colour times them -- the material's, a world's): `face` the
 *  one toward the room, `back` toward the shell, `ends` toward the corners, its top and underside; a number: all one. */
let cabinLo = 0;   // (the cabin's floor, its inside's y: bigCabin -- the greys go by height over it)
/** The walls' grey at `h` over the cabin's floor (BIG_CABIN.greys): along its band from foot to top; in a cut, the
 *  nearest band's end. Linear, as vertex colours want. */
function cabinGrey(h) {
  const G = BIG_CABIN.greys;
  let band = G.find(([a, b]) => h >= a - 1e-4 && h <= b + 1e-4);
  if (!band) band = G.reduce((best, r) => (Math.min(Math.abs(h - r[0]), Math.abs(h - r[1])) < Math.min(Math.abs(h - best[0]), Math.abs(h - best[1])) ? r : best));
  const [a, b, foot, top] = band, u = Math.max(0, Math.min(1, (h - a) / (b - a)));
  return new THREE.Color(foot).lerp(new THREE.Color(top), u);
}
/** A band's face in pixels (BIG_CABIN.pixels[k], over a band `h` m high): a canvas 2 wide, a row a square -- its top row
 *  light, its entries in flat runs with a checkerboard between each two (half a run long), its foot's row dark --
 *  repeated along the wall; each band's material made once. */
const cabinPixMats = new Map();
function cabinPixels(k, h) {
  const key = `${k}|${h.toFixed(3)}`;
  if (cabinPixMats.has(key)) return cabinPixMats.get(key);
  const B = BIG_CABIN.pixels[k], n = Math.max(4, Math.round(h / KIT_PX_ALONG)), rows = [B.top];
  const runs = B.rows.length * 2 - 1, inner = n - 2, unit = inner / (B.rows.length + 0.5 * (B.rows.length - 1));   // (a flat run 1, a checkerboard 0.5)
  let done = 0;
  for (let i = 0; i < runs; i++) {
    const flat = i % 2 === 0, want = i === runs - 1 ? inner - done : Math.round(unit * (flat ? 1 : 0.5));   // (the last run the rest)
    for (let r = 0; r < want && done < inner; r++, done++) rows.push(flat ? B.rows[i / 2] : [B.rows[(i - 1) / 2], B.rows[(i + 1) / 2]]);
  }
  while (rows.length < n - 1) rows.push(B.rows[B.rows.length - 1]);
  rows.push(B.foot);
  const c = document.createElement('canvas'); c.width = 2; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) => { for (let x = 0; x < 2; x++) { g.fillStyle = Array.isArray(r) ? r[(x + y) & 1] : r; g.fillRect(x, y, 1, 1); } });
  const tex = canvasTexture(c, { mag: 'nearest', min: 'nearest' });
  tex.generateMipmaps = false; tex.wrapS = THREE.RepeatWrapping;
  const m = new THREE.MeshBasicMaterial({ map: tex }); cabinPixMats.set(key, m); return m;
}
/** A band's face (cabinPixels), the quad a b c d (foot left, foot right, top right, top left -- THREE.Vector3s) facing
 *  `want`, the slab's room face itself (cabinSlab leaves its own out); `len` its length along the wall. */
function cabinPixFace(to, a, b, c, d, want, k, h, len) {
  const q = [a, b, c, d].map((p) => p.clone());   // (in the slab's face's own plane -- its face left out: cabinSlab)
  const u = len / (2 * KIT_PX_ALONG), uv = [[0, 0], [u, 0], [u, 1], [0, 1]];
  const n = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[2], q[0]));
  const order = n.dot(want) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(order.flatMap((i) => [q[i].x, q[i].y, q[i].z]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(order.flatMap((i) => uv[i]), 2));
  g.userData.pixels = true;
  const m = new THREE.Mesh(g, cabinPixels(k, h)); m.name = 'cabin_pixels'; to.add(m); return m;
}
/** The cabin's pictures and their materials, made once a size (cabinFloor, cabinLight): every cabin cloned on a corridor
 *  step painted them anew, uploaded, never freed. */
const CABIN_PICS = new Map();
/** The cabin's floor in pixels (BIG_CABIN.floor): the corridor's grey, its wall-foot lines along the side and back walls
 *  -- cut square along the front wall -- and its orange stripe in from the door with a crossbar; one picture, a square the walls', on a
 *  plane a hair over the floor from wall to wall. */
function cabinFloor(inside, { lo, hw, zf, z1, oh }) {
  const F = BIG_CABIN.floor, px = KIT_PX_ALONG, W = Math.round((2 * hw) / px), H = Math.round((z1 - zf) / px);
  const key = `floor:${W}x${H}`;
  if (!CABIN_PICS.has(key)) CABIN_PICS.set(key, new THREE.MeshBasicMaterial({ map: cabinFloorPicture(F, W, H) }));
  const y0 = lo + 0.0005, geo = new THREE.BufferGeometry();   // (the floor box's top, which it takes the place of)
  // (x -hw..hw, z zf..z1; canvas row 0 at the door: v 1 there, the texture's top)
  const P = [[-hw, zf, 0, 1], [hw, zf, 1, 1], [hw, z1, 1, 0], [-hw, z1, 0, 0]], order = [0, 2, 1, 0, 3, 2];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(order.flatMap((i) => [P[i][0], y0, P[i][1]]), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(order.flatMap((i) => [P[i][2], P[i][3]]), 2));
  const m = new THREE.Mesh(geo, CABIN_PICS.get(key)); m.name = 'cabin_floor_pixels'; inside.add(m);
  return m;
}
function cabinFloorPicture(F, W, H) {
  const px = KIT_PX_ALONG;
  const c = document.createElement('canvas'); c.width = W; c.height = H;   // (x across from -hw, rows from the door's wall in)
  const g = c.getContext('2d'); g.fillStyle = F.base; g.fillRect(0, 0, W, H);
  // (the strips a rectangle round the whole floor, the front wall's too, across the doorway -- each a frame `d` in, so
  // they turn in the corners; the orange stripe painted over them, as outside where it crosses the walls' foot lines --
  // the user's, 2026-12-21: before, the side walls' only, cut square at the front, none along it)
  let d = 0;
  for (const [n, col] of F.foot) {
    g.fillStyle = col;
    g.fillRect(d, d, W - 2 * d, n); g.fillRect(d, H - d - n, W - 2 * d, n);   // (the front wall's, the back wall's)
    g.fillRect(d, d, n, H - 2 * d); g.fillRect(W - d - n, d, n, H - 2 * d);   // (the side walls')
    d += n;
  }
  const sw = Math.round(F.w / px), sx = Math.round(W / 2 - sw / 2), len = Math.round(F.len / px), total = F.stripe.reduce((a, [n]) => a + n, 0);
  let y = 0;
  F.stripe.forEach(([n, col], i) => { const y1 = i === F.stripe.length - 1 ? len : y + Math.round((len * n) / total); g.fillStyle = col; g.fillRect(sx, y, sw, y1 - y); y = y1; });
  const arm = Math.round((F.barW - F.w) / 2 / px);   // (the crossbar: the stem and an arm each side, as many squares each -- its own width rounded made one a square longer, the user's)
  g.fillRect(sx - arm, len, sw + 2 * arm, Math.round(F.bar / px));
  return canvasTexture(c, { mag: 'nearest', min: 'nearest', mips: false });
}
/** The cabin's light (BIG_CABIN.light): a rectangle on the ceiling's middle, its bands nested frames round its white,
 *  one picture in the corridor ceiling's pixels, a hair under the ceiling, facing down. */
function cabinLight(inside, { hi, zc, x0, x1, z0, z1, mat: ceilMat }) {
  const L = BIG_CABIN.light, W = Math.round(L.w / L.px), H = Math.round(L.len / L.px);
  if (!CABIN_PICS.has('light')) CABIN_PICS.set('light', { mat: new THREE.MeshBasicMaterial({ map: cabinLightPicture(L, W, H) }), sides: new THREE.MeshBasicMaterial({ color: new THREE.Color(L.side) }) });
  const { mat, sides: sideMat } = CABIN_PICS.get('light');
  const hx = (W * L.px) / 2, hz = (H * L.px) / 2;
  // (a quad facing down at `y`: x -a..a, z zc-b..zc+b, its picture's part u0..u1, v0..v1)
  const down = (y, a, b, u0, u1, v0, v1, name) => {
    const geo = new THREE.BufferGeometry(), P = [[-a, zc - b, u0, v1], [a, zc - b, u1, v1], [a, zc + b, u1, v0], [-a, zc + b, u0, v0]], order = [0, 1, 2, 0, 2, 3];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(order.flatMap((i) => [P[i][0], y, P[i][1]]), 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(order.flatMap((i) => [P[i][2], P[i][3]]), 2));
    const m = new THREE.Mesh(geo, mat); m.name = name; inside.add(m); return m;
  };
  // (as the corridor's middle strip: standing `stand` out of the ceiling, its outermost frame -- the blue, `flat` pixels --
  // its sides, the step itself; its underside the rest of the picture, from the first grey in -- the user's, from the
  // corridor's; the ceiling up to its edge)
  const e = L.flat * L.px, du = L.flat / W, dv = L.flat / H, bx = hx - e, bz = hz - e;
  down(hi - L.stand, bx, bz, du, 1 - du, dv, 1 - dv, 'cabin_light_block');
  const sg = boxWithout(boxWithout(new THREE.BoxGeometry(2 * bx, L.stand, 2 * bz), 2), 2);   // (its sides only: top and underside out -- the +y, then the -y in its place)
  sg.translate(0, hi - L.stand / 2, zc);
  const sides = new THREE.Mesh(sg, sideMat); sides.name = 'cabin_light_sides'; inside.add(sides);
  // (the ceiling round it, in its plane: four pieces, the block's rectangle left out)
  for (const [a0, a1, b0, b1] of [[bx, x1, z0, z1], [x0, -bx, z0, z1], [-bx, bx, z0, zc - bz], [-bx, bx, zc + bz, z1]]) {
    const g = new THREE.BufferGeometry(), P = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], order = [0, 1, 2, 0, 2, 3];   // (facing down)
    g.setAttribute('position', new THREE.Float32BufferAttribute(order.flatMap((k) => [P[k][0], hi, P[k][1]]), 3)); g.userData.face = 'ceiling';
    inside.add(new THREE.Mesh(g, ceilMat));
  }
  return sides;
}
/** The cabin light's picture: its bands nested frames round its white (made once: CABIN_PICS). */
function cabinLightPicture(L, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = L.middle; g.fillRect(0, 0, W, H);
  let d = 0;
  for (const [n, col] of L.frames) {
    for (let y = d; y < H - d; y++) for (let x = d; x < W - d; x++) {
      if (x >= d + n && x < W - d - n && y >= d + n && y < H - d - n) continue;   // (the frame only: n wide round)
      g.fillStyle = Array.isArray(col) ? col[(x + y) & 1] : col; g.fillRect(x, y, 1, 1);
    }
    d += n;
  }
  return canvasTexture(c, { mag: 'nearest', min: 'nearest', mips: false });
}
/** A BoxGeometry without one of its faces (its order: +x, -x, +y, -y, +z, -z): where another surface takes its place in
 *  its plane -- a picture -- not laid over it (two in one plane flicker, the user's). */
function boxWithout(g, f) {
  const idx = g.index.array, keep = [];
  for (let k = 0; k < idx.length / 6; k++) if (k !== f) for (let j = 0; j < 6; j++) keep.push(idx[k * 6 + j]);   // (faces as many as are left)
  g.setIndex(keep); g.clearGroups(); return g;
}
function cabinSlab(m, { face, back, ends = [] }, S) {
  const g = m.geometry, n = g.attributes.position.count, col = new Float32Array(n * 3), P = g.attributes.position;
  for (let i = 0; i < n; i++) {
    const f = Math.floor(i / 4);   // (four corners a face, in BoxGeometry's order)
    const v = typeof S === 'number' ? S : f === face ? S.face : f === back ? S.back : ends.includes(f) ? S.end : f === 2 ? S.top : S.under;
    const c = cabinGrey(P.getY(i) - cabinLo).multiplyScalar(v);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (face !== undefined) boxWithout(g, face);   // (its room face: the band's pixels in its place -- cabinPixFace)
  return m;
}
/** A wedge on a slab's end (bigCabin): the triangle A (its inner edge), B (the shell behind it), C (on the shell toward the
 *  corner), points (x, z), from `y0` to `y1` -- its slant, top and underside shaded as the cuts (cabinSlab's `S`), its
 *  back on the shell; its face's material, as the walls'. */
function cabinWedge(inside, mat, face, y0, y1, A, B, C, S) {
  const pos = [], col = [], P = (p, y) => new THREE.Vector3(p[0], y, p[1]);
  const tri = (a, b, c, want, v) => {   // (wound to face `want`)
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    for (const q of n.dot(want) >= 0 ? [a, b, c] : [a, c, b]) { const k = cabinGrey(q.y - cabinLo).multiplyScalar(v); pos.push(q.x, q.y, q.z); col.push(k.r, k.g, k.b); }
  };
  const quad = (a, b, c, d, want, v) => { tri(a, b, c, want, v); tri(a, c, d, want, v); };
  const [a0, b0, c0, a1, b1, c1] = [P(A, y0), P(B, y0), P(C, y0), P(A, y1), P(B, y1), P(C, y1)];
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const out = (from, to) => new THREE.Vector3(to[0] - from[0], 0, to[1] - from[1]);
  quad(a0, c0, c1, a1, out(B, mid(A, C)), S.end);                    // (its slant: away from the right angle at B)
  quad(b0, c0, c1, b1, out(A, B), S.back);                           // (its back, on the shell)
  tri(a1, b1, c1, new THREE.Vector3(0, 1, 0), S.top); tri(a0, b0, c0, new THREE.Vector3(0, -1, 0), S.under);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); g.userData.face = face;
  const m = new THREE.Mesh(g, mat); inside.add(m); return m;
}
/** The cabin's front round the door's opening, in `inside` (bigCabin's): its inner face round an opening `oh` either
 *  side, `oH` high, and -- `reach` m out of the cabin -- the opening's cut faces from there to that face: a
 *  wall, the opening cut through it, its cut faces the doorframe, the inner door in a slot in it, the leaves before it.
 *  The opening the corridor's door frame's (BIG_CABIN), the cut faces on from that frame's back, edge on edge -- and the
 *  Erlebniswelt's niche's, the same (vr/room.js) -- the user's: one doorframe, no frame of the cabin's own beside it.
 *  Built anew: the old one gone. */
function cabinFront(inside, { oh, oH, reach }) {
  const B = inside.userData.big, C = BIG_CABIN, { lo, z0, hw, hi } = B, t = C.t;
  for (const m of inside.children.filter((m) => m.geometry?.userData.front)) inside.remove(m);
  const fallback = inside.children.find((m) => m.isMesh)?.material;
  const J = cabinJamb(inside); for (const m of J.children.filter((m) => m.geometry?.userData.front)) J.remove(m);
  const quad = (q, face = 'front', to = inside) => { const g = new THREE.BufferGeometry(), at = [0, 1, 2, 0, 2, 3].map((j) => q[j]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(at.flat(), 3));
    g.computeVertexNormals(); Object.assign(g.userData, { front: true }, face === 'sill' || face === 'sillLine' || face === 'sillEdge' ? { [face]: true } : { face });
    const m = new THREE.Mesh(g, inside.userData.faceMats?.[face] ?? fallback); to.add(m); return m; };
  const zf = z0 + t;
  // (its inner face, round the opening)
  // (one solid grey round the door -- the walls' bands and pixels tried here, the user's: BIG_CABIN.colours.front)
  const face = (x0, x1, y0, y1) => quad([[x0, y0, zf], [x1, y0, zf], [x1, y1, zf], [x0, y1, zf]]);
  const G = C.groove.d;   // (out to the shell: the corners' cuts' side, bigCabin)
  face(-hw - G, -oh, lo, hi); face(oh, hw + G, lo, hi); face(-oh, oh, lo + oH, hi);
  // (its cut faces, facing into the opening: the doorframe's sides and its top -- the floor's metal, its dark guide along
  // their middle as across the floor's (bigCabin), half a millimetre in -- the user's)
  const zb = z0 - reach, zl = (zb + zf) / 2, lw = C.sill.lineW / 2;
  // (each in three strips side by side, metal, guide, metal -- in the face, not over it: the user's)
  // (its black forward over the whole of the corridor's black cm before it (LIFT_TRACK.black, painted on the door frame):
  // 3 mm only, in the blocks' gaps the light came through where the frame stops short, white dots -- the user's)
  const thirds = [[zb - (LIFT_TRACK.black[1] - LIFT_TRACK.black[0]), zb + C.sill.edge, 'sillEdge'],
     [zb + C.sill.edge, zl - lw, 'sill'], [zl - lw, zl + lw, 'sillLine'], [zl + lw, zf, 'sill']];   // (its first cm black, as its floor's)
  // (the sides metal only: the inner door's guide just under and over it, floor and top -- the user's)
  for (const sx of [-1, 1]) for (const [za, zc, what] of thirds) {
    const x = sx * oh, q = [[x, lo, za], [x, lo + oH, za], [x, lo + oH, zc], [x, lo, zc]]; quad(sx > 0 ? q.reverse() : q, what === 'sillLine' ? 'sill' : what, J);
  }
  { const y = lo + oH; for (const [za, zc, what] of thirds) quad([[-oh, y, za], [oh, y, za], [oh, y, zc], [-oh, y, zc]], what, J); }
}
/** The cabin's light box (BIG_CABIN.decor -- the user's): on the left wall as you go in, at your eyes, one of the
 *  Erlebniswelt's worlds, its name under it, another each time you get in (vr/main.js cabinPoster), in a slim dark
 *  frame. `furnish` the page's (its pictures); none: nothing. */
let decorMetal = null;
function cabinDecor(inside, furnish) {
  const B = inside.userData.big, D = BIG_CABIN.decor, { lo, hw, z0, z1 } = B, zf = z0 + BIG_CABIN.t;
  decorMetal ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(D.metal) });
  const box = (x0, x1, y0, y1, za, zb, mat, to) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, zb - za).translate((x0 + x1) / 2, (y0 + y1) / 2, (za + zb) / 2), mat); to.add(m); return m; };
  // (the light box: on the left wall, its picture lit -- unlit as all the cabin, as bright as it is)
  const pic = furnish?.cabinPoster?.();
  if (pic) {
    const L = D.poster, g = new THREE.Group(); g.name = 'cabin_poster';
    const zc = (zf + z1) / 2, yc = lo + L.at, x = hw - L.deep, W = L.w, H = L.h, F = L.frame;
    box(x, hw, yc - H / 2 - F, yc + H / 2 + F, zc - W / 2 - F, zc + W / 2 + F, decorMetal, g);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: pic }));
    face.rotation.y = -Math.PI / 2; face.position.set(x - 0.001, yc, zc); g.add(face);   // (facing in, -x)
    inside.add(g);
  }
}
/** The baked cabin's inside replaced by BIG_CABIN's: its six inside faces (each flagged `face`, its colour greyCabin's),
 *  the doorframe's floor, the front round the opening (cabinFront), the floor's display over it; its panel apart
 *  (cabinPanel). */
function bigCabin(inside) {
  const C = BIG_CABIN, mats = []; inside.traverse((m) => { if (m.isMesh) mats.push(m); });
  if (!mats.length) return null;
  const b = new THREE.Box3(), inv = new THREE.Matrix4().copy(inside.matrixWorld).invert();
  for (const m of mats) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); }
  if (inside.userData.big) { for (const m of [...inside.children, ...(inside.jamb?.children ?? [])]) m.parent.remove(m); }   // (built already: anew)
  const mat = mats[0].material, z0 = b.min.z, lo = (cabinLo = b.min.y + C.t), hw = C.w / 2, z1 = z0 + C.d, hi = lo + C.h, t = C.t, oh = C.open / 2, oH = C.openH;
  for (const m of mats) m.parent?.remove(m);
  const box = (x0, x1, y0, y1, za, zb, face, to = inside) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, zb - za).translate((x0 + x1) / 2, (y0 + y1) / 2, (za + zb) / 2);
    if (face) g.userData.face = face;
    const m = new THREE.Mesh(g, mat); to.add(m); return m;
  };
  const G = C.groove.d;
  boxWithout(box(-hw - G - t, hw + G + t, lo - t, lo + 0.0005, z0, z1 + G + t, 'floor').geometry, 2);   // (its top: the floor's picture and the cuts' floor in its place -- cabinFloor)
  // (the doorframe's floor: metal from under the inner door -- the frame's inner half -- into the cabin to its corner, the
  // front wall's inner face; its guide across the strip's middle -- the user's; the doorframe's: cabinJamb)
  { const T = C.sill, za = z0 - T.front / 2, zl = (za + z0 + t) / 2, J = cabinJamb(inside);
    // (its guide a strip of its own between two of metal, all as high: in it, not on it -- the user's)
    box(-oh, oh, lo, lo + T.h, za - 0.003, za + T.edge, null, J).geometry.userData.sillEdge = true;   // (its first cm black: the line where the lift meets the frame -- 3 mm forward, over the black before it: no crack)
    box(-oh, oh, lo, lo + T.h, za + T.edge, zl - T.lineW / 2, null, J).geometry.userData.sill = true;
    box(-oh, oh, lo, lo + T.h, zl - T.lineW / 2, zl + T.lineW / 2, null, J).geometry.userData.sillLine = true;
    box(-oh, oh, lo, lo + T.h, zl + T.lineW / 2, z0 + t, null, J).geometry.userData.sill = true; }
  boxWithout(box(-hw - G - t, hw + G + t, hi, hi + t, z0, z1 + G + t, 'ceiling').geometry, 3);   // (its underside: pieces round the light, cabinLight)
  // (the walls: an outer shell `G` further out -- the cuts' back -- and before it the slabs, the room's faces where they
  // were, stopping short of the cuts and `G` short of each corner: cabinSlab; the front wall plain -- cabinFront)
  const S = C.groove.shade, zf = z0 + t;
  cabinSlab(box(hw + G, hw + G + t, lo - t, hi + t, z0, z1 + G + t, 'left'), {}, S.back);
  cabinSlab(box(-hw - G - t, -hw - G, lo - t, hi + t, z0, z1 + G + t, 'right'), {}, S.back);
  cabinSlab(box(-hw - G - t, hw + G + t, lo - t, hi + t, z1 + G, z1 + G + t, 'back'), {}, S.back);
  const rows = [0, ...C.groove.gaps.flat(), C.h].map((y) => lo + y);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (let k = 0; k < rows.length; k += 2) {
    const y0 = rows[k], y1 = rows[k + 1], band = k / 2, h = y1 - y0;
    // (the slabs' faces in pixels -- cabinPixFace)
    cabinPixFace(inside, V(hw, y0, z1 - G), V(hw, y0, zf + G), V(hw, y1, zf + G), V(hw, y1, z1 - G), V(-1, 0, 0), band, h, z1 - zf - 2 * G);
    cabinPixFace(inside, V(-hw, y0, zf + G), V(-hw, y0, z1 - G), V(-hw, y1, z1 - G), V(-hw, y1, zf + G), V(1, 0, 0), band, h, z1 - zf - 2 * G);
    cabinPixFace(inside, V(-hw + G, y0, z1), V(hw - G, y0, z1), V(hw - G, y1, z1), V(-hw + G, y1, z1), V(0, 0, -1), band, h, 2 * (hw - G));
    // (BoxGeometry's faces in turn: +x, -x, +y, -y, +z, -z -- which one faces the room, which the shell, which the corners)
    cabinSlab(box(hw, hw + G, y0, y1, zf + G, z1 - G, 'left'), { face: 1, back: 0, ends: [4, 5] }, S);
    cabinSlab(box(-hw - G, -hw, y0, y1, zf + G, z1 - G, 'right'), { face: 0, back: 1, ends: [4, 5] }, S);
    cabinSlab(box(-hw + G, hw - G, y0, y1, z1, z1 + G, 'back'), { face: 5, back: 4, ends: [0, 1] }, S);
    // (and at each slab's ends a wedge: from its inner edge back to the shell at 45 degrees -- the corners' cuts opening
    // out, as the corridor's blocks are chamfered at a junction -- the user's; points (x, z): A its inner edge, B the
    // shell behind it, C on the shell G toward the corner)
    const W = (face, A, B, C) => cabinWedge(inside, mat, face, y0, y1, A, B, C, S);
    for (const sx of [1, -1]) {
      const fx = sx * hw, bx = sx * (hw + G), face = sx > 0 ? 'left' : 'right';
      W(face, [fx, z1 - G], [bx, z1 - G], [bx, z1]); W(face, [fx, zf + G], [bx, zf + G], [bx, zf]);
      W('back', [sx * (hw - G), z1], [sx * (hw - G), z1 + G], [fx, z1 + G]);
    }
  }
  inside.userData.big = { lo, z0, z1, hw, hi };
  cabinFront(inside, { oh, oH, reach: C.reach });
  cabinFloor(inside, { lo, hw, zf, z1, oh });
  // (the floor in the cuts, beside the floor's picture, as high -- the floor box's top left out: dark, `colours.floor`)
  for (const [x0, x1, za, zc] of [[hw, hw + G, zf, z1 + G], [-hw - G, -hw, zf, z1 + G], [-hw, hw, z1, z1 + G]]) {
    const g = new THREE.BufferGeometry(), y = lo + 0.0005, P = [[x0, za], [x1, za], [x1, zc], [x0, zc]], order = [0, 2, 1, 0, 3, 2];   // (facing up)
    g.setAttribute('position', new THREE.Float32BufferAttribute(order.flatMap((i) => [P[i][0], y, P[i][1]]), 3)); g.userData.face = 'floor';
    inside.add(new THREE.Mesh(g, mat));
  }
  cabinLight(inside, { hi, zc: (zf + z1) / 2, x0: -hw - G, x1: hw + G, z0: zf, z1: z1 + G, mat });
  // (the display over the door, on the front's inner face, in a dark rim: the floor's number -- cabinDisplay)
  const dy = lo + (oH + C.h) / 2, P = C.display;
  const rim = new THREE.Mesh(new THREE.PlaneGeometry(P.w + 0.03, P.h + 0.03), new THREE.MeshBasicMaterial({ color: 0x0b0d10 }));
  rim.position.set(0, dy, zf + 0.002); rim.name = 'cabin_display_rim'; inside.add(rim);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.h), new THREE.MeshBasicMaterial({ map: cabinDisplayTexture() }));
  disp.position.set(0, dy, zf + 0.004); disp.name = 'cabin_display'; inside.add(disp);
  return inside.userData.big;
}
let liftPanelTex = null, liftPanelPlain = null;
/** The lift's buttons' faces (aufzug.par hot1..6), moved as the script plays their animations (vr/liftscreen.js): one
 *  down at a time -- `down` its number, 0 none; `moves` the buttons on their way, { hot, t0, dir: 'in' | 'out' }, over
 *  the animation's frames up (2), pressed (1), lit (0), 7 retraces each -- in backwards (`big ani\i_xx_p`), out forwards
 *  (`big !ani\i_xx_p`). `screen`: what the script drew (LiftScreen's canvas), the panel's picture once there. */
export const LIFT_BUTTONS = { down: 0, moves: [], anims: {}, screen: null };
const LIFT_BUTTON_GEOS = {};   // (hot -> each lift's button mesh: its raised corners, set by liftButtonDepth)
/** A button's face `s` pixel widths out from the block (1 up, -1 pressed in). */
function liftButtonDepth(hot, s) {
  for (const B of LIFT_BUTTON_GEOS[hot] ?? []) {
    const p = B.geo.attributes.position, x = B.base + s * B.dp;
    if (B.s === s) continue; B.s = s;
    for (const i of B.top) p.setX(i, x);
    p.needsUpdate = true;
  }
}
/** A button's face set off in or out, as its animation starts (vr/liftscreen.js). */
export function moveLiftButton(hot, dir) {
  const B = LIFT_BUTTONS;
  B.moves = B.moves.filter((q) => q.hot !== hot); B.moves.push({ hot, t0: performance.now(), dir });
  if (dir === 'in') B.down = hot; else if (B.down === hot) B.down = 0;
  paintLiftPanel();
}
/** All up at once (you out of the lift). */
export function resetLiftButtons() { LIFT_BUTTONS.down = 0; LIFT_BUTTONS.moves = []; paintLiftPanel(); }
/** Each frame: the buttons moving drawn on. */
export function tickLiftButtons() {
  const B = LIFT_BUTTONS; if (!B.moves.length) return;
  const now = performance.now();
  B.moves = B.moves.filter((m) => { const A = B.anims[m.hot]; return A && now - m.t0 < (3 * A.ticks * 1000) / 70; });
  paintLiftPanel();
}
export function paintLiftPanel() {
  if (!liftPanelTex || !liftPanelPlain) return;
  const g = liftPanelTex.image.getContext('2d');
  if (LIFT_BUTTONS.screen) g.drawImage(LIFT_BUTTONS.screen, 0, 0); else g.putImageData(liftPanelPlain, 0, 0);
  const now = performance.now();
  for (let hot = 1; hot <= 6; hot++) {
    const A = LIFT_BUTTONS.anims[hot];
    // (its face in or out with its animation: along its move, out 1 .. in -1, smoothly; down: in; up: out)
    const m = LIFT_BUTTONS.moves.find((q) => q.hot === hot);
    let s = LIFT_BUTTONS.down === hot ? -1 : 1;
    if (m && A) { const u = Math.min(1, (now - m.t0) / ((2 * A.ticks * 1000) / 70)), e = u * u * (3 - 2 * u); s = m.dir === 'in' ? 1 - 2 * e : -1 + 2 * e; }
    liftButtonDepth(hot, s);
  }
  liftPanelTex.needsUpdate = true;
}
/** The page's scenes.json, given (vr/main.js) -- not fetched and parsed again here: 4 MB, a second copy, the user's load. */
let liftScenesSet; const liftScenes = new Promise((ok) => { liftScenesSet = ok; });
export function setLiftScenes(scenes) { liftScenesSet(scenes); }
/** The original's lift panel as it stands once you are in (aufzug.par's INIT: `pic grafix\infolift.pi`, `big
 *  ani\i_menu1`, `ani\i_menu`, `ani\i_hand`, played backwards, last queued first -- each left on its first frame:
 *  the menu's six buttons, the card in its reader): its band, rows 32..144, 320 x 112, in its own palette. */
function liftPanelTexture() {
  if (liftPanelTex) return liftPanelTex;
  const c = document.createElement('canvas'); c.width = 320; c.height = 112;
  liftPanelTex = canvasTexture(c, { mag: 'nearest' });
  const g = c.getContext('2d'), load = (src) => loadImage(src, { orNull: true });
  (async () => {
    const scenes = await liftScenes;
    const base = await load('../assets/png/ROCKDATA/grafix/infolift_pi.png');
    if (base) g.drawImage(base, 0, 32, 320, 112, 0, 0, 320, 112);
    for (const n of ['i_hand', 'i_menu', 'i_menu1']) {
      const a = scenes?.anims?.[n]; if (!a) continue;
      const im = await load(`../assets/game/${a.files[0]}`); if (im) g.drawImage(im, a.x, a.y - 32);
    }
    liftPanelPlain = g.getImageData(0, 0, 320, 112);
    // (and the six buttons' animations' speed -- i_mx_p .. i_ne_p, aufzug.par's hot1..6: their faces move with them)
    for (const [k, n] of ['i_mx_p', 'i_tl_p', 'i_ap_p', 'i_eb_p', 'i_da_p', 'i_ne_p'].entries()) {
      const a = scenes?.anims?.[n]; if (a) LIFT_BUTTONS.anims[k + 1] = { ticks: a.ticks ?? 7 };
    }
    paintLiftPanel();
  })();
  return liftPanelTex;
}
/** The cabin's colours: each inside face its own (BIG_CABIN.colours -- the walls' greys their vertex colours), the
 *  doorframe its metal and guide. The same in every world: the worlds' colours tried, gone -- the user's. */
function greyCabin(inside) {
  const mats = Object.fromEntries(Object.entries(BIG_CABIN.colours).map(([k, hex]) => [k, new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), vertexColors: k === 'left' || k === 'right' || k === 'back' })]));   // (the walls' greys and their cuts' shades: cabinGrey, cabinSlab)
  const sill = new THREE.MeshBasicMaterial({ color: BIG_CABIN.sill.colour, side: THREE.DoubleSide }), sillLine = new THREE.MeshBasicMaterial({ color: BIG_CABIN.sill.lineColour, side: THREE.DoubleSide });
  const sillEdge = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
  inside.userData.faceMats = { ...mats, sill, sillLine, sillEdge };   // (a front built anew: cabinFront)
  for (const root of [inside, inside.jamb].filter(Boolean)) root.traverse((m) => {   // (and its doorframe, beside it)
    if (!m.isMesh) return;
    const u = m.geometry.userData;
    if (u.sill) m.material = sill; else if (u.sillLine) m.material = sillLine; else if (u.sillEdge) m.material = sillEdge; else if (u.face) m.material = mats[u.face];
  });
}
let displayCanvas = null, displayTex = null;
/** The floor's display's picture -- one for every cabin (you ride in one): dark glass, the floor's number in teal,
 *  arrows while riding. */
function cabinDisplayTexture() {
  if (displayTex) return displayTex;
  displayCanvas = document.createElement('canvas'); displayCanvas.width = 512; displayCanvas.height = 128;
  displayTex = canvasTexture(displayCanvas, { anisotropy: 4 });
  cabinDisplay('', 0);
  return displayTex;
}
/** The display showing floor `floor` (a number, or '' none), `dir` the way you ride (1 up, -1 down, 0 still). */
export function cabinDisplay(floor, dir = 0) {
  if (!displayCanvas) return;
  const g = displayCanvas.getContext('2d'), W = displayCanvas.width, H = displayCanvas.height;
  g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H);
  const teal = '#5fe0c8';
  g.fillStyle = teal; g.shadowColor = teal; g.shadowBlur = 14; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 92px "DejaVu Sans Mono", "Consolas", monospace';
  g.fillText(floor === '' ? '' : String(floor), W / 2, H / 2 + 4);
  if (dir) { g.beginPath(); const x = W / 2 - 150, y = H / 2, s = 26 * dir; g.moveTo(x - 24, y + s * 0.6); g.lineTo(x + 24, y + s * 0.6); g.lineTo(x, y - s); g.closePath(); g.fill();
    g.beginPath(); const x2 = W / 2 + 150; g.moveTo(x2 - 24, y + s * 0.6); g.lineTo(x2 + 24, y + s * 0.6); g.lineTo(x2, y - s); g.closePath(); g.fill(); }
  g.shadowBlur = 0;
  if (displayTex) displayTex.needsUpdate = true;
}
/** Its controls on the right wall as you go in (-x, looking at it along -x: +z on your left) -- outlines where the
 *  original's lift panel has its parts (infolift.pi, its band rows 32..144, 320 wide; the user's): the screen where each
 *  function opens, the six function buttons (3 rows of 2: Max, Telefon / Aufzug, Ebene / Daten, News -- aufzug.par
 *  hot1..6), under them the card slot (hot7, out). Mapped onto the wall `W` m wide from `left` m in from the door,
 *  the band's top at `top`. */
const PANEL_PARTS = [
  { name: 'screen', x: [8, 232], y: [38, 136] },
  ...[0, 1, 2].flatMap((r) => [0, 1].map((c) => ({ name: `button${r * 2 + c + 1}`, x: [242 + c * 34, 273 + c * 34], y: [40 + r * 21, 59 + r * 21] }))),
  { name: 'card', x: [242, 307], y: [110, 134] },
];
function cabinPanel(inside, at, pal) {
  // (a pixel 1 cm wide -- the user's: 3.2 x 1.34 m; its depths scaled with it, `k` of what they were at 4.4 m)
  const P = { W: 3.2, line: 0.012, entry: 28 }, k = P.W / 4.4;
  // (in the middle of the wall along it; up it, its middle at your eyes, 1.6 m (vr/main.js EYE) -- the user's: at the
  // wall's middle, 1.75 m, it was over them)
  P.left = (BIG_CABIN.d + P.W) / 2; P.top = 1.6 + (P.W * 112 * 1.2) / 320 / 2;
  const H = (P.W * 112 * 1.2) / 320, col = new THREE.Color().setRGB(pal[P.entry * 3] / 255, pal[P.entry * 3 + 1] / 255, pal[P.entry * 3 + 2] / 255, THREE.SRGBColorSpace);
  const mat = new THREE.MeshBasicMaterial({ color: col });
  const g = new THREE.Group(); g.name = 'cabin_panel';
  const x = -at.hw + 0.053 * (P.W / 4.4), zOf = (px) => at.z0 + P.left - (px / 320) * P.W, yOf = (py) => at.lo + P.top - ((py - 32) / 112) * H;
  const bar = (za, zb, ya, yb) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(zb - za), Math.abs(yb - ya)), mat);
    m.rotation.y = Math.PI / 2; m.position.set(x, (ya + yb) / 2, (za + zb) / 2); g.add(m); };
  // (the original's panel itself, set in the wood -- liftPanelTexture; no frame: the user's)
  { const z0 = zOf(0), z1 = zOf(320), y0 = yOf(144), y1 = yOf(32), F = 0.04;
    // (a block, one of its pixels deep -- the user's: 4.4 m / 320, 1.4 cm -- its front the picture, its edges the
    // panel's dark steel, its foot's band)
    // (its middle -- all but its top's and sides' outer pixel and its foot's two -- 5 cm out from the wall, its edge
    // sloping up to it over those pixels: a bevel, the user's; each face its part of the picture)
    const D = P.W / 320, R = 0.05 * k, edge = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0e2530) }), face = new THREE.MeshBasicMaterial({ map: liftPanelTexture(), side: THREE.DoubleSide });
    const X0 = -at.hw + 0.001, X1 = X0 + R;   // (its back on the wall, its front 5 cm out -- six faces: front, back, four sloping sides, the user's)
    const V = (px, py, xx) => [xx, yOf(py), zOf(px)], UV = (px, py) => [px / 320, 1 - (py - 32) / 112];
    let pos = [], uvs = [];
    const quad = (a, b, c, d) => { for (const q of [a, b, c, a, c, d]) { pos.push(...V(q[0], q[1], q[2])); uvs.push(...UV(q[0], q[1])); } };
    const o = [0, 32, X0], o1 = [320, 32, X0], o2 = [320, 144, X0], o3 = [0, 144, X0];         // (outer corners, at the base's front)
    const i0 = [1, 33, X1], i1 = [319, 33, X1], i2 = [319, 142, X1], i3 = [1, 142, X1];         // (inner corners, raised)
    // (the middle -- round the card reader a frame of three pixels (infolift.pi, x 238..311, y 110..137 -- the user's):
    // its outer pixel sloping 45 degrees into the panel, its middle one flat down there, its inner one back out at 45;
    // the rest of the middle flat)
    const CR = [238, 311, 110, 137], dp = P.W / 320;   // (45 degrees: as deep as a pixel is wide)
    const rect = (x0, x1, y0, y1, xx) => quad([x0, y0, xx], [x0, y1, xx], [x1, y1, xx], [x1, y0, xx]);
    // (the buttons' frame, four pixels round x 238..311, y 37..107 -- its outer pixel sloping out at 45 degrees, its
    // second and third flat out there, its inner back in -- the user's; the buttons inside it as they were)
    const BF = [238, 311, 37, 107], BO = dp;   // (45 degrees: out as far as a pixel is wide, 1.4 cm -- not 2 cm, the user's)
    rect(1, 319, 33, BF[2], X1); rect(1, 319, BF[3], CR[2], X1); rect(1, BF[0], BF[2], BF[3], X1); rect(BF[1], 319, BF[2], BF[3], X1);
    rect(1, 319, CR[3], 142, X1); rect(1, CR[0], CR[2], CR[3], X1); rect(CR[1], 319, CR[2], CR[3], X1);
    const ring = (F, k, a, b) => {   // (between frame F's rect inset k and k + 1 pixels: depth a outside, b inside)
      const [x0, x1, y0, y1] = [F[0] + k, F[1] - k, F[2] + k, F[3] - k], [u0, u1, v0, v1] = [x0 + 1, x1 - 1, y0 + 1, y1 - 1];
      const O = [[x0, y0, a], [x1, y0, a], [x1, y1, a], [x0, y1, a]], I = [[u0, v0, b], [u1, v0, b], [u1, v1, b], [u0, v1, b]];
      for (let j = 0; j < 4; j++) quad(O[j], I[j], I[(j + 1) % 4], O[(j + 1) % 4]);
    };
    const bevel = (F) => { ring(F, 0, X1, X1 - dp); ring(F, 1, X1 - dp, X1 - dp); ring(F, 2, X1 - dp, X1); };   // (in, flat, out)
    // (and inside it the reader's controls -- the box with its lamp and lines, x 244..261, y 114..133 -- framed so too)
    const CB = [244, 261, 114, 133], In = [CR[0] + 3, CR[1] - 3, CR[2] + 3, CR[3] - 3];
    bevel(CR);
    ring(BF, 0, X1, X1 + BO); ring(BF, 1, X1 + BO, X1 + BO); ring(BF, 2, X1 + BO, X1 + BO); ring(BF, 3, X1 + BO, X1);
    // (in it the six buttons as one: their outline, x 245..303, y 42..102, sloping 45 degrees out, all of them a pixel's
    // width out from the face -- the user's)
    const BI = [BF[0] + 4, BF[1] - 4, BF[2] + 4, BF[3] - 4], BB = [245, 303, 42, 102];
    rect(BI[0], BI[1], BI[2], BB[2], X1); rect(BI[0], BI[1], BB[3], BI[3], X1); rect(BI[0], BB[0], BB[2], BB[3], X1); rect(BB[1], BI[1], BB[2], BB[3], X1);
    ring(BB, 0, X1, X1 + dp);
    // (and on it each button -- 25 x 16 of its 29 x 20, two columns, three rows -- its edge sloping 45 degrees out, the
    // button another pixel's width out: the user's)
    const XS = [[247, 272], [276, 301]], YS = [[44, 60], [64, 80], [84, 100]], BX = [BB[0] + 1, BB[1] - 1, BB[2] + 1, BB[3] - 1];
    const ys = [BX[2], ...YS.flat(), BX[3]], xs = [BX[0], ...XS.flat(), BX[1]];
    for (let i = 0; i < ys.length - 1; i += 2) rect(BX[0], BX[1], ys[i], ys[i + 1], X1 + dp);        // (the rows between the buttons)
    for (const [y0, y1] of YS) for (let i = 0; i < xs.length - 1; i += 2) rect(xs[i], xs[i + 1], y0, y1, X1 + dp);   // (beside them)
    // (each a mesh of its own: pressed, its edge turns from 45 degrees out to 45 in, its face a pixel's width in from
    // the block instead of out -- the user's: liftButtonDepth)
    const keep = [pos, uvs];
    YS.forEach(([y0, y1], r) => XS.forEach(([x0, x1], c) => {
      pos = []; uvs = [];
      ring([x0, x1, y0, y1], 0, X1 + dp, X1 + 2 * dp); rect(x0 + 1, x1 - 1, y0 + 1, y1 - 1, X1 + 2 * dp);
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      const top = []; for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i] - (X1 + 2 * dp)) < 1e-6) top.push(i / 3);   // (its raised corners)
      const hot = r * 2 + c + 1; (LIFT_BUTTON_GEOS[hot] ??= []).push({ geo: bg, top, base: X1 + dp, dp });
      g.add(new THREE.Mesh(bg, face));
    }));
    [pos, uvs] = keep;
    // (each button's place, to be pointed at -- its face, a pick: aufzug.par's hot1..6, in its order: Max, Telefon /
    // Aufzug, Ebene / Daten, News, rows top down, left then right)
    const pickM = new THREE.MeshBasicMaterial({ visible: false }), buttons = [];
    YS.forEach(([y0, y1], r) => XS.forEach(([x0, x1], c) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(zOf(x0) - zOf(x1), yOf(y0) - yOf(y1)), pickM);
      m.rotation.y = Math.PI / 2; m.position.set(X1 + 2 * dp + 0.001, (yOf(y0) + yOf(y1)) / 2, (zOf(x0) + zOf(x1)) / 2); m.userData.hot = r * 2 + c + 1;
      g.add(m); buttons.push(m);
    }));
    inside.userData.buttons = buttons;
    // (and beside it the card slot's intake, x 265..304, y 120..131: a funnel -- its deepest the slot's dark line, row
    // 122, x 267..297, 4 cm in; from there up to its outline straight: steep over its two rows above, gentle over the
    // eight below, two columns on the left, seven on the right -- the user's; a pixel grid, each corner its depth)
    const SL = [265, 304, 120, 131], DK = [267, 297, 122, 123], SD = 0.04 * k;
    rect(In[0], In[1], In[2], CB[2], X1); rect(In[0], In[1], CB[3], In[3], X1); rect(In[0], CB[0], CB[2], CB[3], X1);
    rect(CB[1], In[1], CB[2], SL[2], X1); rect(CB[1], In[1], SL[3], CB[3], X1); rect(CB[1], SL[0], SL[2], SL[3], X1); rect(SL[1], In[1], SL[2], SL[3], X1);
    const ramp = (v, a, b, c, d) => (v <= b ? (v - a) / (b - a) : v <= c ? 1 : (d - v) / (d - c));
    const depthAt = (px, py) => X1 - SD * Math.max(0, Math.min(1, Math.min(ramp(px, SL[0], DK[0], DK[1], SL[1]), ramp(py, SL[2], DK[2], DK[3], SL[3]))));
    for (let py = SL[2]; py < SL[3]; py++) for (let px = SL[0]; px < SL[1]; px++)
      quad([px, py, depthAt(px, py)], [px, py + 1, depthAt(px, py + 1)], [px + 1, py + 1, depthAt(px + 1, py + 1)], [px + 1, py, depthAt(px + 1, py)]);
    // (the slot's mouth -- its dark line's middle, 4 cm in -- and its ways, in the cabin's frame: for the card (vr/main.js
    // liftCard); its width, the dark line's)
    inside.userData.slot = { o: new THREE.Vector3(X1 - SD, yOf((DK[2] + DK[3]) / 2), zOf((DK[0] + DK[1]) / 2)), ea: new THREE.Vector3(0, 0, -1),
      ey: new THREE.Vector3(0, 1, 0), ex: new THREE.Vector3(-1, 0, 0), w: zOf(DK[0]) - zOf(DK[1]) };
    bevel(CB);
    rect(CB[0] + 3, CB[1] - 3, CB[2] + 3, CB[3] - 3, X1);
    quad(o, i0, i1, o1); quad(o1, i1, i2, o2); quad(o2, i2, i3, o3); quad(o3, i3, i0, o);   // (the slopes: top, right, foot, left)
    quad(o, o1, o2, o3);                                      // (its back, on the wall)
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const faceMesh = new THREE.Mesh(geo, face); g.add(faceMesh);
    inside.userData.face = faceMesh;   // (its picture's pixel where you point: the face's uv -- vr/main.js liftPixel)
    void edge; void D;
    P.front = X1;
  }
  // (its parts' places on it -- not drawn: the user's, kept for what comes there)
  for (const part of [{ name: 'panel', x: [0, 320], y: [32, 144] }, ...PANEL_PARTS]) {
    const z0 = zOf(part.x[0]), z1 = zOf(part.x[1]), y0 = yOf(part.y[1]), y1 = yOf(part.y[0]);
    g.userData[part.name] = { z: [z1, z0], y: [y0, y1] };
  }
  void bar;
  // (the card reader -- always there, the way out (aufzug.par hot7): at the card slot's place, as the original's
  // (infolift.pi): a raised plate; on it the reader, a small box, its red lamp on top, three lines on its face; beside
  // it the slot, dark, a light lip under it)
  { const C = g.userData.card, zc = (C.z[0] + C.z[1]) / 2, yc = (C.y[0] + C.y[1]) / 2, Wd = C.z[1] - C.z[0], Hd = C.y[1] - C.y[0];
    const steel = (hx) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hx) });
    const reader = new THREE.Group(); reader.name = 'card_reader';
    const blk = (dz, dy, w, h, d, out, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(d, h, w), m); b.position.set(x + out + d / 2, yc + dy, zc + dz); reader.add(b); return b; };
    blk(0, 0, Wd, Hd, 0.02, -0.004, steel(0x21404d));                                        // (the plate)
    const rz = Wd * 0.31, rw = Wd * 0.2, rh = Hd * 0.75;                                      // (the reader: on the left as you face it, the slot right of it -- as drawn)
    blk(rz, 0, rw, rh, 0.05, 0.016, steel(0x1a3340));
    blk(rz, rh * 0.36, rw * 0.5, rh * 0.06, 0.004, 0.066, steel(0xe02020));                   // (its red lamp)
    for (const k of [0, 1, 2]) blk(rz, rh * (0.12 - k * 0.18), rw * 0.5, rh * 0.04, 0.003, 0.066, steel(0x9aa8ae));   // (its lines)
    const sw = Wd * 0.55, sz = -Wd * 0.14;
    blk(sz, Hd * 0.08, sw, Hd * 0.36, 0.004, 0.016, steel(0x050a0d));                         // (the slot)
    blk(sz, -Hd * 0.16, sw, Hd * 0.1, 0.03, 0.016, steel(0x4f6670));                           // (its lip)
    reader.visible = false;   // (not drawn: the original's picture shows it -- liftPanelTexture; its place still the click's)
    g.add(reader); inside.userData.reader = reader; }
  inside.add(g);
  return g;
}
function redCabin(inside, pix) {
  const R = CABIN_RED, lo = SECTION.doorBase, pal = pix.pal, c0 = new THREE.Color(), c1 = new THREE.Color();
  const entry = (k) => c0.setRGB(pal[k * 3] / 255, pal[k * 3 + 1] / 255, pal[k * 3 + 2] / 255, THREE.SRGBColorSpace);
  inside.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry;
    if (g.userData.redFor !== pal) {
      const e = (g.userData.redEntry ??= Number(/(\d+)$/.exec(m.material?.name ?? '')?.[1] ?? 10));   // (its grey: kept, its material red after)
      const base = R.from + Math.max(0, Math.min(1, (e - R.grey[0]) / (R.grey[1] - R.grey[0]))) * (R.to - R.from - R.up);
      const a = g.attributes.position, col = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) {
        const k = Math.max(R.from, Math.min(R.to, base + R.up * Math.max(0, Math.min(1, (a.getY(i) - lo) / R.high))));
        const k0 = Math.floor(k); c1.copy(entry(Math.min(R.to, k0 + 1))); entry(k0).lerp(c1, k - k0);
        col[3 * i] = c0.r; col[3 * i + 1] = c0.g; col[3 * i + 2] = c0.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.userData.redFor = pal;
    }
    m.material = pix.red;
  });
}

/** The direction along a door on corridor.py side `side` (its left part to -, right to +), in a cell's frame. */
function alongDoor(side) {
  const a = (TURN[side] * Math.PI) / 2;          // Blender's (0, 1, 0) turned TURN quarter turns, as three's (x, 0, -y)
  return new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
}

// corridor.py's sign (make_door): 13 cm over the squares, a font pixel 9.8 mm,
// on black (2 cm round the text) in a silver frame (1.5 cm), on the panel's front.
// (corridor.py's: grown with the panel, 1.9 m wide, was 1.5 -- SIGN_SCALE)
const SIGN_K = 0.95 / 0.75;
// (its letters and its ground: the brightest and the darkest of the door's bands' entries in the
// floor's palette, its frame the second band from the top's -- setPalette; not the full white and
// black, too hard on some)
const signInk = new THREE.Color(1, 1, 1);
const SIGN = { pixel: 0.0098 * SIGN_K, pad: 0.02 * SIGN_K, border: 0.015 * SIGN_K, front: -4.0 - 0.13 + 0.02 + 0.12,   // (front: corridor.py door_back -- DOOR_SET behind the wall's back)
  maxW: 2 * PANEL_HALF - 0.10 - 2 * (0.015 + 0.02) * SIGN_K };
// (unlit, as the rest of the corridor -- KIT_LIGHT: its colours as they are, no lights or reflections;
// corridor.py's sign is lit, glow 0)
const signFrame = new THREE.MeshBasicMaterial({ color: 0x8a8c90, side: THREE.DoubleSide });
const signBlack = new THREE.MeshBasicMaterial({ color: 0x020203, side: THREE.DoubleSide });

/** A door's sign, its pieces in the door's side `side`'s frame (the variant's). */
function makeSign(sign, side, flip = false) {   // (flip: its text mirrored -- for a mirrored door, read right: insideSign)
  const a = (TURN[side] * Math.PI) / 2;
  const toView = (x, y, z) => new THREE.Vector3(x * Math.cos(a) - y * Math.sin(a), z, -(x * Math.sin(a) + y * Math.cos(a)));
  const pixel = Math.min(SIGN.pixel, SIGN.maxW / sign.cols);
  const textW = sign.cols * pixel; const textH = sign.rows * pixel;
  const signH = 12 * SIGN.pixel + 2 * SIGN.pad + 2 * SIGN.border;
  const z = SECTION.doorBase + 2.7736;   // (14 cm over the door's 102/52 checkerboard's middle as it was, before its bands went down: corridor.py DOOR_SIGN_AT)
  const quad = (w, h, x, mat) => {                 // a rectangle on the panel, facing the corridor (+x)
    const g = new THREE.BufferGeometry();
    const pts = [toView(x, -w / 2, z - h / 2), toView(x, w / 2, z - h / 2), toView(x, w / 2, z + h / 2), toView(x, -w / 2, z + h / 2)];
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap((p) => p.toArray()), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(flip ? [1, 0, 0, 0, 0, 1, 1, 1] : [0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    return new THREE.Mesh(g, mat);
  };
  const innerW = textW + 2 * SIGN.pad; const innerH = signH - 2 * SIGN.border;
  const group = new THREE.Group();
  group.add(quad(innerW + 2 * SIGN.border, signH, SIGN.front + 0.015, signFrame));
  group.add(quad(innerW, innerH, SIGN.front + 0.017, signBlack));
  group.add(quad(textW, textH, SIGN.front + 0.0175 + 0.001,
    Object.assign(new THREE.MeshBasicMaterial({ map: sign.texture, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { color: signInk })));
  return group;
}

/** The sign on a door's room side, where its corridor sign `s0` stands on the door's mirrored twin (vr/main.js
 *  doorMirror): `label` in the same look, its text mirrored so it reads right through the mirroring; null: none. */
export function insideSign(kit, s0, label) {
  const sign = kit.sign(label);
  if (!sign || s0?.userData.side === undefined) return null;
  const g = makeSign(sign, s0.userData.side, true);
  g.position.copy(s0.position); g.quaternion.copy(s0.quaternion); g.scale.copy(s0.scale);
  g.userData.insideSign = true;
  return g;
}

// The bent pieces' geometry, by variant, turn and bend.
const BENT = new Map();

/** `piece` (a variant's clone, turned into its cell) mitred where it meets
 *  the next cell along a bent ring: what is at an end along the ring by t
 *  times its distance from the inner edge, in the cell's frame (x along the
 *  ring, z outward, the inner wall's back at z = -half). */
function bendPiece(kit, piece, key, t, side = 1, ends = [1, 1]) {   // (side -1: the inner edge at z = +half;
                                                                     //  ends: which of the -x, +x ends are mitred)
  const half = kit.cell / 2;
  piece.updateMatrix();
  const toCell = piece.matrix.clone();
  const v = new THREE.Vector3();
  let k = 0;
  piece.traverse((o) => {
    if (!o.isMesh) return;
    const id = `${key}|${k++}`;
    if (!BENT.has(id)) {
      o.updateMatrix();
      const m = new THREE.Matrix4();                // the mesh's own frame -> the cell's
      for (let a = o; a && a !== piece; a = a.parent) { a.updateMatrix(); m.premultiply(a.matrix); }
      m.premultiply(toCell);
      const back = m.clone().invert();
      const g = o.geometry.clone();
      const pos = g.attributes.position;
      const mat = (Array.isArray(o.material) ? o.material[0] : o.material)?.name;
      const lamp = mat === 'Corridor_line_light';
      // (the top block's lamp and gap pieces, their cut: with the lamps; its
      // end pieces' and fills', but for at the wall's ends -- the inner end with its lamp)
      const cut = mat === 'Corridor_upper' || mat === 'Corridor_upper_plain' || mat === 'Corridor_cut_side';
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m);
        if (lamp || (cut && Math.abs(v.x) < half - 0.06)) {                                 // (a lamp group: the lamps' rule -- the distances kept,
          const { wall: W, edge: e, gap: gp, group: G } = LAMP_RULE;   // the wall's extra length theirs)
          const along = t * (half + side * v.z);
          const dl = along * ends[0]; const dr = along * ends[1];
          const G2 = G + (dl + dr) / 3;
          const k = Math.max(0, Math.min(2, Math.round((v.x - (-W / 2 + e + G / 2)) / (G + gp))));
          const c = -W / 2 + e + G / 2 + k * (G + gp);
          const c2 = -W / 2 - dl + e + G2 / 2 + k * (G2 + gp);
          v.x = c2 + (v.x - c) * (G2 / G);
          v.applyMatrix4(back);
          pos.setXYZ(i, v.x, v.y, v.z);
          continue;
        }
        // (only what is at an end -- the floor's and the ceiling's edge, the
        // blocks' ends, 1 cm short of it, their chamfers, their backing -- moves, as
        // blender/corridor.py's bent ends: the cell's inside stays as it is)
        // (and the blocks' chamfers there, 4 cm in: with the end, not stretched to it)
        if (Math.abs(v.x) >= half - 0.06) v.x += Math.sign(v.x) * t * (half + side * v.z) * (v.x < 0 ? ends[0] : ends[1]);
        v.applyMatrix4(back);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeBoundingSphere();
      BENT.set(id, g);
    }
    o.geometry = BENT.get(id);
  });
}

/** A junction's geometry past its -x and +x edges (`sides`: which) turned as
 *  its ring neighbours there are, `t` the tangent of the ring's turn: each
 *  point across by t times how far past the edge it is (cached as bendPiece's). */
function shearPiece(kit, piece, key, t, sides) {
  const half = kit.cell / 2;
  piece.updateMatrix();
  const toCell = piece.matrix.clone();
  const v = new THREE.Vector3();
  let k = 0;
  piece.traverse((o) => {
    if (!o.isMesh) return;
    const id = `${key}|${k++}`;
    if (!BENT.has(id)) {
      o.updateMatrix();
      const m = new THREE.Matrix4();
      for (let a = o; a && a !== piece; a = a.parent) { a.updateMatrix(); m.premultiply(a.matrix); }
      m.premultiply(toCell);
      const back = m.clone().invert();
      const g = o.geometry.clone();
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m);
        const past = Math.abs(v.x) - half;
        if (past > 1e-4 && sides[v.x < 0 ? 0 : 1]) v.z -= past * t;   // (toward the core, as the ring turns)
        v.applyMatrix4(back);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeBoundingSphere();
      BENT.set(id, g);
    }
    o.geometry = BENT.get(id);
  });
}

/**
 * The cells of `placed` in the baked look: { meshes, floors, doors, missing }
 * (`missing` the variants still loading -- asked
 * for, kit.onLoad says when). `furnish` vr/main.js's, `dims` the wall's for
 * what stands on it (vr/kit.js KIT_WALL).
 */
export function buildBaked(kit, graph, placed, floorMat, furnish, dims, bendAt = () => 0) {
  const meshes = []; const floors = []; const doors = []; const stairs = []; const stairRooms = [];
  const pickMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });   // (the stairs' targets: hit from either side)
  let missing = 0;
  for (const [key, p] of placed) {
    const cell = graph.cells.get(key);
    if (!cell) continue;
    const frame = new THREE.Group();
    frame.position.set(p.x, 0, p.z);
    frame.rotation.y = -p.th;
    const spec = cellSpec(graph, key);
    const v = variantOf(spec);
    if (!kit.variants.has(v.key)) kit.ensure(v.key);   // (not among the start's: built here, now)
    const variant = kit.variants.get(v.key);
    let piece = null;
    if (!variant) {                              // (the port failed on it)
      missing++;
      // (a fog gate where it opens to a cell that is built, till it comes)
      const built = (k) => Boolean(graph.cells.get(k) && kit.variants.has(variantOf(cellSpec(graph, k)).key));
      for (const d of [0, 1, 2, 3]) if (cell.near[d] && placed.has(cell.near[d]) && built(cell.near[d])) fogWall(frame, d, kit.cell);
    }
    else {
      piece = variant.scene.clone(true);         // (shares geometry and materials)
      piece.rotation.y = (v.r * Math.PI) / 2;
      piece.position.y = kit.floor;
      // On a bent ring (vr/corridor.js unfold, turned about the inner wall's
      // back): the cell mitred as blender/corridor.py's bent arms -- every
      // point along the ring by tan(half the turn) times its distance from the
      // inner edge, so the cells' joints stay closed (their own geometry, cached).
      // (each end on its own: every ring neighbour's joint turns, vr/corridor.js
      // unfold; a junction, a cell open both ways, stays square itself)
      const joins = (c) => Boolean(c && (c.near[0] || c.near[1]) && (c.near[2] || c.near[3]));
      const turn = !joins(cell) && (cell.near[2] || cell.near[3]) ? bendAt(cell.y) : 0;
      // (each end that turns: half the turn, its neighbour the other half; at a
      // junction, square, the whole of it)
      const endAt = (d) => (cell.near[d] ? (joins(graph.cells.get(cell.near[d])) ? 2 : 1) : 0);
      const ends = [endAt(2), endAt(3)];   // (the -x end, the +x end)
      if (turn && (ends[0] || ends[1])) {
        bendPiece(kit, piece, `${v.key}|${v.r}|${turn.toFixed(5)}|${ends}`, Math.tan(Math.abs(turn) / 2), Math.sign(turn), ends);
      }
      // (a junction on a bent ring: its corners' prisms and plates, past its
      // edge, behind its ring neighbours' walls -- those turned the whole turn
      // at their end there: turned with them, else a slit or an overlap)
      const ringTurn = joins(cell) ? bendAt(cell.y) : 0;
      if (ringTurn && (cell.near[2] || cell.near[3])) {
        shearPiece(kit, piece, `${v.key}|${v.r}|shear|${ringTurn.toFixed(5)}|${Boolean(cell.near[2])}${Boolean(cell.near[3])}`,
          Math.tan(ringTurn), [Boolean(cell.near[2]), Boolean(cell.near[3])]);
      }
      piece.traverse((o) => { if (o.isMesh) o.userData.shared = true; });
      // (the walls' panels: this cell's own details, its own materials)
      const tiles = cellPanelTiles(cell, v.r);
      piece.traverse((o) => {
        if (!o.isMesh) return;
        // (its own, for the strips off the walls: a split column's the original's half)
        const turn = dims.turn ?? 0;
        const sector = dims.sectors ? dims.sector ?? sectorAt(cell.x + 1 + 1e-3 * Math.sign(turn), turn) : null;
        const sides = sector === null ? null : cellSectorSides(cell, v.r, sector, dims.sector, turn);
        const swap = (m0) => {
          const m = BAKED.panels && m0.userData.spec?.kind === 'panels' ? kit.panelMaterial(m0, tiles) : m0;
          return sector === null ? m : kit.sectorMaterial(m, sides, sector);
        };
        o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
      });
      frame.add(piece);
      frame.updateMatrixWorld(true);
      // The doors: their parts on their own, opening where the record has a square.
      for (const [s, what] of Object.entries(spec.sides)) {
        if (what !== 'door' && what !== 'shut' && what !== 'lift') continue;
        const d = D_OF_SIDE[s];
        const vs = turnSide(s, (4 - v.r) % 4);  // the side in the variant's own frame
        const part = (n) => piece.getObjectByName(`door_${vs}_${n}`);
        if (what === 'lift') {
          // The lift's door (corridor.py make_lift_door): first its leaves part --
          // the left, low one down into the floor, the right, high one up into the
          // wall (LIFT.leaves s) -- then the cabin's front behind slides away right
          // to left (LIFT.cabin s), eased.
          const left = part('left'); const right = part('right'); const cabin = part('cabin');
          if (!left || !right) continue;
          const inside = part('room');       // (its cabin's inside -- corridor.py make_lift_cabin: in the lift's own cell,
          // met by nothing else; seen through the gaps too, the shaft's plate away for now -- liftPlate)
          const pix = furnish?.liftPixels?.();
          if (pix) dressLift([left, right], cabin, alongDoor(vs), pix, frame, d);
          piece.updateMatrixWorld(true);
          const big = inside ? bigCabin(inside) : null;   // (every lift's cabin the same: BIG_CABIN)
          if (pix && inside) (big ? greyCabin : redCabin)(inside, pix);   // (the big one its faces' colours)
          if (pix && inside && big) cabinPanel(inside, big, pix.pal);
          if (inside && big) cabinDecor(inside, furnish);
          // (the kit cabin's sill under the leaves (corridor.py make_lift_cabin's Lift_sill, the cell's own Corridor_room_5):
          // the big cabin's doorframe sill over it, as high -- they flickered where the inner door runs, the user's)
          if (big) piece.traverse((o) => { if (o.name === 'Corridor_room_5' && o.parent?.name === 'cell') o.visible = false; });
          if (cabin) cabin.visible = LIFT_PLATE;
          if (inside) inside.visible = !LIFT_PLATE;
          const homes = [left, right, cabin].map((o) => o?.position.clone());
          const way = alongDoor(vs);
          const at = atOf(d);
          const sq = new THREE.BufferGeometry();
          sq.setAttribute('position', new THREE.Float32BufferAttribute([at(-DOOR.half, 0, 3.8), at(DOOR.half, 0, 3.8),
            at(DOOR.half, 3.0, 3.8), at(-DOOR.half, 3.0, 3.8)].flat(), 3));
          sq.setIndex([0, 1, 2, 0, 2, 3]);
          const square = new THREE.Mesh(sq, floorMat);
          frame.add(square);
          const ease = (t) => t * t * (3 - 2 * t);
          const total = LIFT.leaves + LIFT.cabin;
          const phase = (open, from, len) => ease(Math.min(1, Math.max(0, (open * total - from) / len)));
          // (from the corridor the leaves first, then the inner door, at the original's times (ani\infotuer.gra: 8 and 11
          // frames); from the cabin only the inner door, the leaves open behind it -- vr/main.js cabinDoor -- the user's)
          const set = (open) => {
            const k = phase(open, 0, LIFT.leaves);
            left.position.copy(homes[0]).setY(homes[0].y - k * LIFT.travel[0]);
            right.position.copy(homes[1]).setY(homes[1].y + k * LIFT.travel[1]);
            if (cabin) cabin.position.copy(homes[2]).addScaledVector(way, -phase(open, LIFT.leaves, LIFT.cabin) * LIFT.slide);
            if (inside && LIFT_PLATE) inside.visible = open > 0 || Boolean(inside.userData.held);   // (the plate there: the cabin only once it opens -- or you in it)
          };
          doors.push({ square, set, cell: key, d, door: null, lift: true, open: 0, since: -1, opening: total,
            parts: { left, right, cabin, inside, jamb: inside?.jamb ?? null }, liftTimes: { ...LIFT } });   // (its parts: copied elsewhere -- the Erlebniswelt's pillar, vr/main.js)
          continue;
        }
        const panel = part('panel'); const left = part('left'); const right = part('right');
        const door = cell.doors[d];
        if (!panel || !left || !right) continue;
        const room = part('room');           // (its room behind -- corridor.py make_door_room, a placeholder: seen only
        if (room) room.visible = false;      // while it opens, so as big as the door's grid cell, met by nothing else)
        // Its sign: the room's name, on the panel (it goes up with it) -- a
        // door that opens only, as its doorbell (a `shut` one has neither).
        const sign = what === 'door' ? kit.sign(door?.label) : null;
        if (sign) {
          panel.updateMatrix();
          const s0 = makeSign(sign, vs);
          s0.applyMatrix4(panel.matrix.clone().invert());   // (in the panel's frame: it moves with it)
          s0.userData.sign = true;           // (not on the door's room side: vr/main.js enterRoom, mirrored)
          s0.userData.side = vs;             // (its side, for the room side's own: insideSign)
          panel.add(s0);
        }
        if (door?.tuer === null || door?.tuer === undefined) continue;
        const way = alongDoor(vs); const into = intoDoor(vs);
        const homes = [panel, left, right].map((o) => o.position.clone());
        // What a click is on: the door's opening (drawn by nothing).
        const at = atOf(d);
        const sq = new THREE.BufferGeometry();
        const top = 3.0;                         // (the opening: 3.1 m up from the floor)
        sq.setAttribute('position', new THREE.Float32BufferAttribute([at(-DOOR.half, 0, 3.8), at(DOOR.half, 0, 3.8),
          at(DOOR.half, top, 3.8), at(-DOOR.half, top, 3.8)].flat(), 3));
        sq.setIndex([0, 1, 2, 0, 2, 3]);
        const square = new THREE.Mesh(sq, floorMat);
        frame.add(square);
        // Opening (DOOR.times, seconds): the panel 10 cm back into the wall, then
        // slowly up, then the outer parts apart.
        const [tb, tu, ta] = DOOR.times; const total = tb + tu + ta;
        const phase = (open, from, len) => Math.min(1, Math.max(0, (open * total - from) / len));
        const set = (open) => {
          const back = phase(open, 0, tb); const up = phase(open, tb, tu);
          panel.position.copy(homes[0]).addScaledVector(into, back * DOOR.back).setY(homes[0].y + up * DOOR.lift);
          const apart = phase(open, tb + tu, ta) * DOOR.apart;
          left.position.copy(homes[1]).addScaledVector(way, -apart);
          right.position.copy(homes[2]).addScaledVector(way, apart);
          if (room) room.visible = open > 0;
        };
        doors.push({ square, set, cell: key, d, door, open: 0, since: -1, opening: total, parts: [panel, left, right], placeholder: room });   // (placeholder: its dummy room, corridor.py make_door_room)
      }
    }
    // What stands on each closed side (the lift, stairs' pictures, objects).
    if (furnish && variant) for (const d of [0, 1, 2, 3]) if (!cell.near[d]) furnish.add(cell, d, atOf(d), frame, key, dims);   // (none in a cell still loading: fog there)
    // The stairs in 3D (a "treppe" side): their right half up, their left half down (the
    // original's _TREPPOU) -- each a target by the way you look, not how far up or down: a
    // wall standing in the opening's half, drawn by nothing (vr/main.js stairOnRay: a level
    // ray); `mark` where its marker goes, an arrow up or down across
    // its flight, as deep in as its middle (up a little higher than down), facing `toward` (in the cell's frame).
    if (variant) for (const [s, what] of Object.entries(spec.sides)) {
      if (what !== 'treppe' && what !== 'treppeo' && what !== 'treppeu') continue;   // (treppeo: make_stairwell_up's,
      // only up -- its right flight alone; treppeu: make_stairwell_down's, only down -- its left one)
      const d = D_OF_SIDE[s]; const at = atOf(d);
      const o = new THREE.Vector3(...at(0, 0, 0)); const into = new THREE.Vector3(...at(0, 0, 1)).sub(o);
      const along = new THREE.Vector3(...at(1, 0, 0)).sub(o);
      const sg = along.dot(new THREE.Vector3().crossVectors(into, new THREE.Vector3(0, 1, 0))) > 0 ? 1 : -1;   // (+a to the right, facing it)
      // (the stairwell itself, with its picture, vr/main.js furnish, and its room as seen from the
      // side, treppes, with its pictures -- blender/bake.py's stair_<side>, _s: the one shown, vr/main.js
      // showStairRooms)
      const vs = turnSide(s, (4 - v.r) % 4);
      const part = (tag) => [piece?.getObjectByName(`stair_${vs}${tag}`),
        ...frame.children.filter((c) => c.userData.stairRoom === (tag || 'real') && c.userData.d === d)].filter(Boolean);
      // (seen from the side: only from the corridor running past them, straight on from the cell
      // before them either way -- the steepest you see them at; from anywhere else themselves)
      const past = new Set();
      for (const w of d < 2 ? [2, 3] : [0, 1]) {
        for (let k = cell.near[w]; k && k !== key && !past.has(k); k = graph.cells.get(k)?.near[w]) past.add(k);
      }
      // (and its opening's plane -- at the stairs' front, `toward` the corridor, in the cell's frame: from behind it nothing
      // of them seen, vr/main.js showStairRooms)
      { const P = (aa, x, y) => at(sg * aa, y, x);
        stairRooms.push({ cell: key, past, real: part(''), side: part('_s'), frame, front: new THREE.Vector3(...P(0, STAIR.front, 0)),
          toward: new THREE.Vector3(...P(0, 0, 0)).sub(new THREE.Vector3(...P(0, 1, 0))).normalize() }); }
      for (const fl of STAIR.flights) {
        if ((what === 'treppeo' && fl.dir < 0) || (what === 'treppeu' && fl.dir > 0)) continue;
        const [a0, a1] = fl.right ? [0, STAIR.w / 2] : [-STAIR.w / 2, 0];
        const P = (aa, x, y) => at(sg * aa, y, x);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute([P(a0, STAIR.front, -10), P(a1, STAIR.front, -10),
          P(a1, STAIR.front, 10), P(a0, STAIR.front, 10)].flat(), 3));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        const mesh = new THREE.Mesh(g, pickMat);
        frame.add(mesh);
        const toward = new THREE.Vector3(...P(0, 0, 0)).sub(new THREE.Vector3(...P(0, 1, 0)));   // (toward the corridor)
        stairs.push({ mesh, cell: key, d, dir: fl.dir, toward,
          mark: new THREE.Vector3(...P((fl.right ? 1 : -1) * STAIR.arrowOff, (fl.x0 + fl.x1) / 2, fl.arrowUp)) });   // (as deep in as its flight's middle)
      }
    }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(kit.cell, kit.cell), floorMat);
    f.rotation.x = -Math.PI / 2;
    f.position.y = 0.00125;
    f.userData.cell = key;
    frame.add(f);
    floors.push(f);
    meshes.push(frame);
  }
  return { meshes, floors, doors, missing, stairs, stairRooms };
}

export { SIDE_OF_D };
