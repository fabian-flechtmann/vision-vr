// The baked Blender look's cells (blender/bake.py bakes them, vr/baked.js
// lays them): what a cell of a floor is, in blender/corridor.py's terms --
// its open sides, what is on each closed one, which sides of each open
// neighbour have a wall -- and which baked variant it is, turned how. No
// three.js here: tools/kit_manifest.mjs uses it under node too.
//
// Sides as corridor.py's junction has them, seen from above with Blender's
// y up: N +y, E +x, S -y, W -x. The grid's (vr/corridor.js gangd d: 0 +y,
// 1 -y, 2 -x, 3 +x) are N = d 1, S = d 0, W = d 2, E = d 3: Blender's +y is
// the glTF export's -z, the cell frame's -z, the grid's -y.

import { SCENE } from './demo.js';

export const SIDES = ['N', 'E', 'S', 'W'];
export const SIDE_OF_D = { 0: 'S', 1: 'N', 2: 'W', 3: 'E' };
export const D_OF_SIDE = { S: 0, N: 1, W: 2, E: 3 };

/** Whether a cell's closed side d is a lift's door: a ring-1 corridor's end
 *  at the core (the original's: 309A, its front cell's index below 81), or
 *  one the floor names (graph.lifts, `x/y/d`: the Blender scene's dead end). */
export const isLift = (graph, cell, d) => (cell.y === 1 && d === 1 && !cell.near[1]) || Boolean(graph.lifts?.has(`${cell.x}/${cell.y}/${d}`));

/** An info terminal on a wall: gmod01's `_BLUM3` (E10..E42, the Blender scene), gmod02's `_BLUM6`
 *  elsewhere -- the same panel (gmod02's `_BLUM3` a lamp): corridor.py cuts it into the middle block
 *  (make_terminal), not the original's picture. */
const TERMINAL_OF = { gmod01: '_BLUM3', gmod02: '_BLUM6' };
export const isTerminal = (graph, cell, d) => {
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];   // (another bank's, vr/demo.js: its own terminal)
  if (piece) return piece.name === TERMINAL_OF[piece.set];
  const set = graph.set || ((graph.etage >= 10 && graph.etage <= 42) || graph.etage === SCENE ? 'gmod01' : 'gmod02');   // (the demo floor: its own)
  return cell.objects?.[d]?.name === TERMINAL_OF[set];
};
/** The labyrinth's one-way stairs walked back (vr/corridor.js stairsBacks) or not: Optionen's "Treppen" --
 *  Locker (on) both flights, Original (off) the one way as shipped. Read as cells are built (and vr/main.js stairsGo). */
export const STAIR_BACKS = { on: true };
/** Stairs drawn in 3D, not the original's picture, as which side: "treppe" (corridor.py
 *  make_stairwell) those without a record and the two-way ones (`_TREPPOU`), "treppeo"
 *  (make_stairwell_up) the only-up ones (`_TREPPO`), "treppeu" (make_stairwell_down) the
 *  only-down ones (`_TREPPU`) -- else null: the picture, as on the cells a floor keeps so
 *  (flat: the Blender scene's, beside its 3D ones). */
export function stairs3D(graph, door) {
  if (!door?.stairs || graph.flat?.has(door.at)) return null;
  if (!door.name || door.name === '_TREPPOU' || (door.back && STAIR_BACKS.on)) return 'treppe';   // (back: one-way walked back, vr/corridor.js stairsBacks)
  return door.name === '_TREPPO' ? 'treppeo' : door.name === '_TREPPU' ? 'treppeu' : null;
}
/** A niche in the wall, the door's opening closed by a wall in its bands (corridor.py make_door
 *  alcove): gmod02's `_ASCHE`, the stationary ionisator, stands in it. */
// (and `_AMPH2`, the amphora, in either bank: the tower's stand in front of doors that do not open -- a door cell's
// record, its picture the wall's bands where the door was, the amphora before them -- so a niche: the user's)
const ALCOVE_OF = { gmod02: ['_ASCHE', '_AMPH2', '_BLUM1', '_BLUM5', '_BLUM7', '_BLUM8', '_BLUM9', '_BLUME2'], gmod01: ['_OSKAR', '_AMPH2', '_AMPH1', '_BLUM1', '_BLUM5', '_BLUM6', '_BLUM7', '_BLUM8', '_BLUM9', '_BLUME2'] };   // (`_BLUM1` the amphora with a plant in it; gmod01's `_BLUM6` the big bush, gmod02's the terminal; gmod01's `_AMPH1` an urn, the same, gmod02's the plantation; gmod01's `_OSKAR` the Oskar statue on its pedestal)
export const isAlcove = (graph, cell, d) => {
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];
  if (piece) return Boolean(ALCOVE_OF[piece.set]?.includes(piece.name));
  const set = graph.set || ((graph.etage >= 10 && graph.etage <= 42) || graph.etage === SCENE ? 'gmod01' : 'gmod02');
  const name = cell.objects?.[d]?.name ?? (cell.doors?.[d]?.tuer == null ? cell.doors?.[d]?.obj?.name : null);
  return Boolean(ALCOVE_OF[set]?.includes(name));
};
/** The plantation (gmod02's `_AMPH1`): a room behind an opening, its bed of plants, out of the
 *  tower a window on the sea facing out (+y, gangd 0: corridor.py make_plantation "plant"), else
 *  its back a wall ("plantwall") -- the original's PFLANZ1.BLK and PFLANZ2.BLK. */
export const isPlantation = (graph, cell, d) => {
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];
  if (piece) return piece.set === 'gmod02' && piece.name === '_AMPH1';
  const set = graph.set || ((graph.etage >= 10 && graph.etage <= 42) || graph.etage === SCENE ? 'gmod01' : 'gmod02');
  return set === 'gmod02' && cell.objects?.[d]?.name === '_AMPH1';
};
/** gmod02's `_AQUA`, the aquarium: the wall cut open behind it, a room as deep (corridor.py make_aquarium_room), the
 *  tank in it vr/fixtures.js aquaRemake's. */
export const isAquarium = (graph, cell, d) => {
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];
  if (piece) return piece.set === 'gmod02' && piece.name === '_AQUA';
  const set = graph.set || ((graph.etage >= 10 && graph.etage <= 42) || graph.etage === SCENE ? 'gmod01' : 'gmod02');
  return set === 'gmod02' && cell.objects?.[d]?.name === '_AQUA';
};
/** A laser barrier's emitter (gmod02's `_ISCHE`, on, and `TUSSI`, off): a post on the wall bent to it
 *  (corridor.py make_laser_posts), the beams vr/fixtures.js's. */
export const isLaser = (graph, cell, d) => {
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];
  if (piece) return piece.set === 'gmod02' && (piece.name === '_ISCHE' || piece.name === 'TUSSI');
  const set = graph.set || ((graph.etage >= 10 && graph.etage <= 42) || graph.etage === SCENE ? 'gmod01' : 'gmod02');
  const n = cell.objects?.[d]?.name;
  return set === 'gmod02' && (n === '_ISCHE' || n === 'TUSSI');
};
/** gmod02's `_OSKAR`, the control device: the middle block cut out for it (corridor.py make_oskar_cut), it
 *  vr/fixtures.js makeOskar's. */
export const isOskar = (graph, cell, d) => {
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];
  if (piece) return piece.set === 'gmod02' && piece.name === '_OSKAR';
  const set = graph.set || ((graph.etage >= 10 && graph.etage <= 42) || graph.etage === SCENE ? 'gmod01' : 'gmod02');
  return set === 'gmod02' && cell.objects?.[d]?.name === '_OSKAR';
};
/**
 * A cell's spec (corridor.py build_cell's): { open: "NS", sides: { E:
 * "wall" | "door" | "shut" | "lift" | "opening" | "treppe" | "treppeo" | "treppeu" | "terminal" | "alcove" } for the closed sides, walled: { N: "EW" }
 * for the open ones -- which of that neighbour's sides are closed }. A
 * door: a room's (a cell.doors entry, not stairs); an opening: stairs, the
 * lift (a ring-1 corridor's end at the core: vr/main.js sideThing).
 */
export function cellSpec(graph, key) {
  const cell = graph.cells.get(key);
  const closed = (c) => SIDES.filter((s) => !c.near[D_OF_SIDE[s]]).join('');
  const spec = { open: SIDES.filter((s) => cell.near[D_OF_SIDE[s]]).join(''), sides: {}, walled: {} };
  for (const s of SIDES) {
    const d = D_OF_SIDE[s];
    if (cell.near[d]) {
      const n = graph.cells.get(cell.near[d]);
      spec.walled[s] = n ? closed(n) : '';
      continue;
    }
    const door = cell.doors[d];
    const lift = isLift(graph, cell, d);   // (its own door: corridor.py make_lift_door; stairs an opening)
    // (a door that opens -- its record, `_TUER`, has the square to click --
    // has a doorbell, one that does not none: corridor.py make_door's bell)
    const opens = door && door.tuer !== null && door.tuer !== undefined;
    const threeD = stairs3D(graph, door);
    spec.sides[s] = lift ? 'lift' : door?.stairs ? (threeD || 'opening') : isAlcove(graph, cell, d) ? 'alcove'   // (an alcove first: a
      : door ? (opens ? 'door' : 'shut') : isTerminal(graph, cell, d) ? 'terminal'                      // shut door's may be one)
      : isPlantation(graph, cell, d) ? (d === 0 ? 'plant' : 'plantwall') : isLaser(graph, cell, d) ? 'laser' : isOskar(graph, cell, d) ? 'oskar'
      : isAquarium(graph, cell, d) ? 'aquarium' : 'wall';   // (out of the tower (+y) a window, else a wall: the original's
      // PFLANZ1 / PFLANZ2 by the way you face (28E0) -- every +y one on the floors' outer rings, nothing beyond)
  }
  return spec;
}

// A quarter turn counter-clockwise (seen from above): N -> W -> S -> E -> N.
const CCW = { N: 'W', W: 'S', S: 'E', E: 'N' };
export const turnSide = (s, r) => { for (let i = 0; i < r; i++) s = CCW[s]; return s; };
const turnSides = (letters, r) => SIDES.filter((s) => [...letters].map((x) => turnSide(x, r)).includes(s)).join('');

/** The spec turned r quarter turns counter-clockwise. */
export function turnSpec(spec, r) {
  const out = { open: turnSides(spec.open, r), sides: {}, walled: {} };
  for (const [s, v] of Object.entries(spec.sides)) out.sides[turnSide(s, r)] = v;
  for (const [s, v] of Object.entries(spec.walled)) out.walled[turnSide(s, r)] = turnSides(v, r);
  return out;
}

/** A spec as a string, sides in N E S W order: the same cell gives the same key. */
const LETTER = { treppeo: 'u', treppeu: 'v', terminal: 'i', alcove: 'a', plant: 'p', plantwall: 'q', laser: 'z', oskar: 'k', aquarium: 'y' };   // (a closed side's letter: its kind's first, unless taken -- treppe's t)
export function specKey(spec) {
  return SIDES.map((s) => (spec.open.includes(s) ? `${s}:${spec.walled[s] || '-'}` : `${s}=${LETTER[spec.sides[s]] || spec.sides[s][0]}`)).join(' ');
}

/**
 * The variant a spec is: the key of its turn that sorts first, and r, how
 * far that variant is to be turned (counter-clockwise, quarter turns) to be
 * this cell -- turnSpec(variant, r) is spec.
 */
export function variantOf(spec) {
  let best = null;
  for (let r = 0; r < 4; r++) {
    const key = specKey(turnSpec(spec, r));            // this cell turned r: a candidate variant
    if (!best || key < best.key) best = { key, r: (4 - r) % 4, spec: turnSpec(spec, r) };
  }
  return best;
}

/** A variant's file name (assets/kit/): its key, made safe. */
export const variantFile = (key) => key.replace(/ /g, '_').replace(/:/g, '-').replace(/=/g, '.');

// The walls' panels' details (blender/corridor.py panel_hash, panel_tiles:
// the same numbers): a hash of the seed, a cell (gangx, gangy), a wall's
// side (gangd) and a panel's number along it picks one detail for its lower
// block and one for its middle block, by their weights.
export const PANEL_SEED = 1992;
const PANEL_LOWER = [5, 2, 2, 1];          // plain, vent, hatch, kick plate
const PANEL_MIDDLE = [4, 3, 2, 1];         // plain, access hatch, conduits, data port
export function panelHash(gx, gy, d, k, seed = PANEL_SEED) {
  let x = (seed ^ Math.imul(gx, 0x27d4eb2d) ^ Math.imul(gy, 0x165667b1) ^ Math.imul(d, 0x9e3779b1) ^ Math.imul(k, 0x85ebca77)) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 0x2c1b3c6d) >>> 0;
  x = (x ^ (x >>> 12)) >>> 0;
  x = Math.imul(x, 0x297a2d39) >>> 0;
  return (x ^ (x >>> 15)) >>> 0;
}
const pick = (r, weights) => {
  r %= weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) { if (r < weights[i]) return i; r -= weights[i]; }
  return 0;
};
/** The four panels' details along a cell's wall on side d (gangd), from the
 *  lower grid coordinate up: lower + 4 * middle each. */
export function panelTiles(gx, gy, d) {
  return [0, 1, 2, 3].map((k) => {
    const x = panelHash(gx, gy, d, k);
    return pick(x & 0xffff, PANEL_LOWER) + 4 * pick(x >>> 16, PANEL_MIDDLE);
  });
}
