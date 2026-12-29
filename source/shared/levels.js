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
export function sectorColour(gangx) {
  if (gangx < 11 || gangx > 70) return [226, 52, 52];
  if (gangx <= 30) return [52, 200, 60];
  if (gangx <= 50) return [126, 52, 196];
  return [214, 200, 44];
}
