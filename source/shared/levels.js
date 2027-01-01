// The floors' plans (levels.json, tools/vision/levels.py): what a cell's value means, the rings drawn, and the lift's
// colours for the four sectors -- for the workbench's map (web/app.js) and the info terminals' (vr/terminalmap.js).

/** A cell's value: 0x00 the corridor (what the game's own plans draw), 0x80 the empty space between corridors, 0x07
 *  padding where a ring has no cell, 1..4 walls, 0x10..0x14 stairs, 0x20 doors. */
export const CELL = { OPEN: 0x80, CORRIDOR: 0x00, SOLID: 0x07, DOOR: 0x20 };
export const isStairs = (v) => v >= 0x10 && v <= 0x14;
/** Where one can stand: the corridor, a door's cell, the stairs. */
export const standable = (v) => v === CELL.CORRIDOR || v === CELL.DOOR || isStairs(v);
/** The rings drawn, 1..22 (beyond ring 19, E5..E10 have spokes, stairs and two doors), round a hub this share of the
 *  radius. */
export const RING_MIN = 1, RING_MAX = 22, HUB = 0.28;

/** The lift's own colour for a sector, sampled from its plans: by `gangx`, the bands `infoterm.par` picks its four
 *  `LEV_*.GRA` banks by -- ten columns off the 20-wide sector blocks, the game's choice. */
/** The colours' borders turned per floor, in columns (half ones through a column's middle; + counter-clockwise on the
 *  plans, towards higher gangx), to sit on the floor's corridors -- the user's, 2027-01-01: E1 and E2 through their
 *  spokes at 29/69 and 9, E3 through its jog at 10 (seen from the underworld), E15 and E16 through their
 *  north-west spoke at 31 (its T and corner two colours in the middle), E17 through its spokes at 11 and 51. Only the colours: the game's own
 *  sectors (the corridor's name, "Ebene 11 Gelb") stay the original's columns. */
export const SECTOR_TURN = { 1: -1.5, 2: -1.5, 3: -0.5, 15: 0.5, 16: 0.5, 17: 0.5 };

/** The colour's sector (0 red, 1 green, 2 purple, 3 yellow) at `u` round the ring, in columns -- column g's middle
 *  at g, its edges at g +- 0.5 -- the borders (10|11, 30|31, 50|51, 70|71 unturned) turned `turn` columns. */
export function sectorAt(u, turn = 0) {
  return Math.floor(((((u - 70.5 - turn) % 80) + 160) % 80) / 20);
}

/** A sector's colour on the plans (sectorColour's). */
export const SECTOR_PLAN_RGB = [80, 20, 40, 60].map((g) => sectorColour(g));

export function sectorColour(gangx) {
  if (gangx < 11 || gangx > 70) return [226, 52, 52];
  if (gangx <= 30) return [52, 200, 60];
  if (gangx <= 50) return [126, 52, 196];
  return [214, 200, 44];
}
