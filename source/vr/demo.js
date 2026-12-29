// A demo floor: every kind of thing in the corridors, near the start -- the
// objects of both banks (gmod01, gmod02; `set` the floor's, the other's beside it). In
// LEVELS.DAT's own form (vr/corridor.js reads it as any floor): 80 x 50
// cells as runs, rows 0..24 the cells, 25..49 the records on them (record
// + 1). You start before the Pier's door (ring 3, gangx 32), facing it; the corridor
// out from it has an object in every wall cell either side, and crosses a
// ring two cells on whose walls hold the rest. Beside the lift a door that
// opens (record 0, `_TUER`) and one that is a picture; stairs end the
// corridors.

export const DEMO = 99;                           // its etage
// (its doors' signs, as the tower's (levels.json `doors`: etage/gangx/gangy -> [{ gangd, label }]): the door beside the
// lift to the room pictures, the ring's to the panoramas, the two beside it to the Erlebniswelt -- the user's)
export const DEMO_DOORS = {
  [`${DEMO}/40/1`]: [{ gangd: 2, label: 'Räume', label_source: 'vr/demo.js' }],
  [`${DEMO}/35/3`]: [{ gangd: 1, label: 'Panoramen', label_source: 'vr/demo.js' }],
  [`${DEMO}/34/3`]: [{ gangd: 0, label: 'Erlebniswelt E10', label_source: 'vr/demo.js' }, { gangd: 1, label: 'Spiele', label_source: 'vr/demo.js' }],
  [`${DEMO}/33/3`]: [{ gangd: 1, label: 'Erlebniswelt E21', label_source: 'vr/demo.js' }, { gangd: 0, label: 'Erlebniswelt E16', label_source: 'vr/demo.js' }],
  [`${DEMO}/32/3`]: [{ gangd: 0, label: 'Erlebniswelt E11', label_source: 'vr/demo.js' }, { gangd: 1, label: 'Pier', label_source: 'vr/demo.js' }],
};

const WALK = 0x00; const EMPTY = 0x80; const DOOR = 0x20; const PLAIN = 0x01; const STAIRS = 0x10;

/** The demo floor for `records` (corri01.dsc's names): { etage, runs, walkers }. */
export function demoFloor(records, set) {
  const W = 80; const cells = new Array(W * 50).fill(0);
  for (let i = 0; i < W * 25; i++) cells[i] = EMPTY;
  const put = (x, y, v, name = null) => {
    cells[y * W + x] = v;
    if (name !== null) cells[(y + 25) * W + x] = recordOf(name) + 1;
  };
  // A name's record: in gmod02 its own where records 24..35 hold one (their
  // texts are for its pictures), else the first.
  const recordOf = (name) => {
    const all = records.map((n, i) => [n, i]).filter(([n]) => n === name).map(([, i]) => i);
    const own = set === 'gmod02' ? all.find((i) => i >= 24 && i <= 35) : undefined;
    return own ?? all[0];
  };
  const X = 39;                                   // gangx 40: the lift's column
  for (let y = 1; y <= 16; y++) put(X, y, WALK);  // out from the lift
  for (let x = 31; x <= 47; x++) put(x, 3, WALK); // the ring it crosses
  // Beside the lift: a door that opens, one that is a picture.
  put(X - 1, 1, DOOR, '_TUER'); put(X + 1, 1, PLAIN);
  // The objects, nearest first: either side of the corridor out, then the
  // ring's walls -- the floor's bank's (`set`), then the other's: every
  // object of both. The other bank's are no records in the grid (a record
  // there is drawn in the floor's bank -- and its _BLUM3 / _BLUM6, the info
  // terminal of one, would cut a terminal into the wall): plain wall, the
  // object in `pieces` (cell x/y/gangd -> { set, name }), as the Blender
  // scene's SCENE_PIECES.
  // (two snack machines -- the user's: the second where the fire was, the fire further on, below; both banks' lists alike)
  const NAMES = ['_BLUM5', 'SNACK', '_AQUA', 'SNACK', '_OSKAR', '_SEULE', 'TUSSI', '_ISCHE', '_TEIL1', '_BLUM3',
    '_ASCHE', '_AMPH2', '_BLUM6', '_AMPH1', '_BLUM1', '_BLUME2', '_BLUM7', '_BLUM8', '_BLUM9'];
  const other = set === 'gmod01' ? 'gmod02' : 'gmod01';
  const slots = [];                               // [wall x, y, the walkway's cell x, y, gangd toward the wall]
  for (const y of [2, ...Array.from({ length: 13 }, (_, k) => 4 + k)]) slots.push([X - 1, y, X, y, 2], [X + 1, y, X, y, 3]);
  for (const x of [37, 41, 36, 42, 35, 43, 34, 44, 33, 45, 32, 46, 31, 47]) slots.push([x, 2, x, 3, 1], [x, 4, x, 3, 0]);
  const pieces = {};
  // (the floor's own -- but the plantation: on the ring, below, as the tower's on its rings)
  // (gmod02's laser barriers, TUSSI and _ISCHE, not here either: below, in pairs -- one on each wall, as the floors')
  const LASER = ['TUSSI', '_ISCHE'];
  const ownSkip = (name) => name === '_AMPH1' || (set === 'gmod02' && LASER.includes(name));
  NAMES.forEach((name, i) => { const [x, y] = slots[i]; if (!ownSkip(name)) put(x, y, EMPTY, name); });
  // (the start: at the junction, where the corridor out from the lift crosses the ring -- the user's)
  // (the start: before the door into the Erlebniswelt's E21, facing it -- the user's; it was a cell west of the junction)
  const start = { x: 32, y: 3, d: 1, face: true };   // (before the Pier's door, facing it -- the user's, 2026-12-17; once before the game room's, "Spiele", before that the lift, the E21 door)
  NAMES.forEach((name, i) => {
    const [x, y, cx, cy, d] = slots[NAMES.length + i];
    put(x, y, EMPTY);
    if (!(other === 'gmod02' && LASER.includes(name))) pieces[`${cx}/${cy}/${d}`] = { set: other, name };
  });
  // The rest: a door that opens on the ring, stairs at the ends.
  const rest = slots.slice(2 * NAMES.length);
  // (the plantation on the ring, both its sides at one place: out of the tower (+y) its window, in a wall --
  // the floor's own record, its bank's beds -- the user's; then a door that opens)
  const bed = rest.find((r) => r[4] === 0);
  const across = bed && rest.find((r) => r[4] === 1 && r[2] === bed[2]);
  if (bed) put(bed[0], bed[1], EMPTY, set === 'gmod02' ? '_AMPH1' : null);
  if (across) put(across[0], across[1], EMPTY, set === 'gmod02' ? '_AMPH1' : null);
  if (set !== 'gmod02') { if (bed) pieces[`${bed[2]}/${bed[3]}/0`] = { set: 'gmod02', name: '_AMPH1' }; if (across) pieces[`${across[2]}/${across[3]}/1`] = { set: 'gmod02', name: '_AMPH1' }; }
  // (and the next place along toward the stairs the same: two plantations side by side -- the user's)
  if (bed) for (const [wy, dd] of [[bed[1], 0], [across ? across[1] : 2, 1]]) {
    const nx = bed[0] + 1;
    put(nx, wy, EMPTY, set === 'gmod02' ? '_AMPH1' : null);
    delete pieces[`${nx}/3/${dd}`];
    if (set !== 'gmod02') pieces[`${nx}/3/${dd}`] = { set: 'gmod02', name: '_AMPH1' };
  }
  // (the laser barriers past them toward the stairs: _ISCHE (on) and TUSSI (off), each on both walls of its
  // cell, side by side -- the user's)
  if (bed) LASER.slice().reverse().forEach((name, k) => {
    const nx = bed[0] + 2 + k;
    for (const [wy, dd] of [[4, 0], [2, 1]]) {
      put(nx, wy, EMPTY, set === 'gmod02' ? name : null);
      delete pieces[`${nx}/3/${dd}`];
      if (set !== 'gmod02') pieces[`${nx}/3/${dd}`] = { set: 'gmod02', name };
    }
  });
  const door = rest.find((r) => r !== bed && r !== across && r[0] !== bed[0] + 1 && r[0] !== bed[0] + 2 && r[0] !== bed[0] + 3);
  if (door) put(door[0], door[1], DOOR, '_TUER');
  // (and beside it two into the Erlebniswelt, E10's and E21's -- the user's: across the ring one cell on, and on its
  // own wall two on -- DEMO_DOORS their names, vr/main.js DEMO_ROOM_DOORS what they lead to)
  // (and across from E21's E16's, across from E11's the Pier -- the user's)
  // (and across from E10's the game room: the jobs and the games hall's programs on a screen -- vr/gameroom.js, the user's)
  const ERL_DOORS = [[33, 4], [32, 2], [31, 4], [32, 4], [31, 2], [33, 2]];
  for (const [x, y] of ERL_DOORS) put(x, y, DOOR, '_TUER');   // (E10, E21, E11 by the stairs, E16, the Pier, the games)
  // (the fire: the first free wall after them -- the floor's own, and the other bank's on the wall across)
  const free = rest.filter((r) => r !== bed && r !== across && r !== door && ![1, 2, 3].includes(r[0] - bed[0]) && !ERL_DOORS.some(([x, y]) => r[0] === x && r[1] === y));
  if (free[0]) put(free[0][0], free[0][1], EMPTY, '_FEUER');
  if (free[1]) { put(free[1][0], free[1][1], EMPTY); pieces[`${free[1][2]}/${free[1][3]}/${free[1][4]}`] = { set: other, name: '_FEUER' }; }
  put(X, 17, STAIRS, '_TREPPOU');
  put(30, 3, STAIRS, '_TREPPO');
  put(48, 3, STAIRS, '_TREPPU');
  const runs = [];
  for (const v of cells) {
    const last = runs[runs.length - 1];
    if (last && last[1] === v) last[0] += 1; else runs.push([1, v]);
  }
  // (a walker, borrowed from E34 -- its first: person01, speed 15, its click script floor34-00 (levels.json) -- between
  // the lift and the panorama room's door on the ring (34/3): out from the lift to the junction, then along the ring;
  // from either end (swap 2). walkPaths its cells by its path's bit, in order; the tower's floors mark them in their
  // second layer -- vr/walkers.js, the user's)
  // (and E3's Larsen, the tower's one walker with a bump script (floor03-00: `exec dialog larsen gangtref`, the box
  // to carry) -- person01, speed 17, his condition (stufe < 2, money < 101) left out: by the statues, gmod01's
  // (TUSSI, _ISCHE, _OSKAR on the corridor out from the lift, 39/14..16), back and forth over 5 cells for good
  // (`pace`, VR's) -- the user's)
  const walkers = [{ person: 1, speed: 15, path: 1, swap: 2, click: 'floor34-00', bump: null, cond: null },
    { person: 1, speed: 17, path: 2, swap: 0, click: 'floor03-00', bump: 'floor03-00', cond: null, pace: true }];
  const walkPaths = { 1: [`${X}/1`, `${X}/2`, ...Array.from({ length: X - 34 + 1 }, (_, i) => `${X - i}/3`)], 2: Array.from({ length: 5 }, (_, i) => `${X}/${12 + i}`) };
  return { etage: DEMO, runs, scripts: [], walkers, walkPaths, pieces, set, start };   // (set: its bank -- vr/kitcells.js isTerminal)
}

// The Blender scene's floor (blender/corridor.py junction_layout), for
// quick bakes of only its cells and views to set beside Blender's. Blender's
// N is the grid's +y (out from the core), E -x, S -y, W +x -- so its east
// and west arms, along a ring, bend south toward the core, as Blender's do. A
// junction on ring 12 at gangx 40. North, outward: the door's segment (the
// door on its left, west), the T opening east (a branch of one cell), one
// more, the corner turning east and on along ring 16, straight. East and
// west: ten cells along ring 12, bent BEND degrees a cell (SCENE_BEND, not
// the tower's ring rule: blender/corridor.py's). South, inward: ten cells,
// the last a dead end.
export const SCENE = 97;                          // its etage
const SX = 39; const SY = 12;
export const SCENE_START = { x: SX + 1, y: SY - 1, d: 0 };   // Blender's south camera: into the junction
// (positive: toward the core, -y -- Blender's S, away from the north arm)
// Its door's sign, as Blender's (levels.json `doors` form: etage/gangx/gangy -> [{ gangd, label }]).
export const SCENE_DOORS = { [`97/${SX + 1}/${SY + 1}`]: [{ gangd: 3, label: 'Instandsetzung', label_source: 'blender/corridor.py' }] };
// (objects of the tower's other bank, gmod02 -- the scene's is gmod01: one on
// the west wall of the door's segment, opposite the door, the ionisator
// (vr/fixtures.js LATHES; the glass tube of fire was there before) -- the user's; its wall cell the stairs' south
// of the T, whose record faces the other way)
export const SCENE_PIECES = { [`${SX}/${SY + 1}/2`]: { set: 'gmod01', name: '_OSKAR' } , [`${SX + 2}/${SY}/0`]: { set: 'gmod02', name: '_AMPH1' } };   // (cell x/y/gangd: the Oskar statue in its niche -- vr/kitcells.js isAlcove -- and the plantation out of the tower, the east arm's +y wall)
export const SCENE_BEND = (y) => (y === SY ? (2 * Math.PI) / 180 : 0);   // the turn a cell along ring y

export function sceneFloor(records) {
  const W = 80; const cells = new Array(W * 50).fill(0);
  for (let i = 0; i < W * 25; i++) cells[i] = EMPTY;
  const put = (x, y, v) => { cells[y * W + x] = v; };
  const X = SX; const Y = SY;
  put(X, Y, WALK);                                // the junction
  for (let y = Y + 1; y <= Y + 4; y++) put(X, y, WALK);   // north: the door's, the T, one more, the corner
  put(X + 1, Y + 1, 0x01);                        // the door, west of the first segment (code 1: facing
  cells[(Y + 1 + 25) * W + X + 1] = records.indexOf('_TUER') + 1;   // along x only; its record: it opens)
  put(X - 1, Y + 2, WALK);                        // the T's branch, east
  put(X + 1, Y + 2, 0x11);                        // across from it, next to the door, two-way stairs in 3D (code 1:
  cells[(Y + 2 + 25) * W + X + 1] = records.indexOf('_TREPPOU') + 1;   // seen from the cell to their -x alone, the T)
  // (the original's flat stairs pictures beside the 3D ones were here -- south of the T's branch, and
  // the corner's next -- gone: 3D stairs only -- the user's)
  cells[(Y + 3 + 25) * W + X - 1] = records.indexOf('_BLUM3') + 1;     // the info terminal (its plan), north of the T's branch
  put(X - 2, Y + 2, 0x12);                        // and east of it the same in 3D (code 2: seen from the cell to
  cells[(Y + 2 + 25) * W + X - 2] = records.indexOf('_TREPPOU') + 1;   // their +x alone -- corridor.py make_stairwell)
  for (let x = X - 1; x >= X - 6; x--) put(x, Y + 4, WALK);   // on from the corner, east
  put(X - 2, Y + 5, 0x13);                        // on it, the corner's next, north: only-down stairs in 3D (code 3: seen from the cell to their -y
  cells[(Y + 5 + 25) * W + X - 2] = records.indexOf('_TREPPU') + 1;    // alone -- corridor.py make_stairwell_down)
  for (let k = 1; k <= 10; k++) { put(X - k, Y, WALK); put(X + k, Y, WALK); }   // east and west
  for (let y = Y - 1; y >= Y - 10; y--) put(X, y, WALK);   // south, the last a dead end
  const runs = [];
  for (const v of cells) {
    const last = runs[runs.length - 1];
    if (last && last[1] === v) last[0] += 1; else runs.push([1, v]);
  }
  // (the south arm's dead end a lift, as blender/corridor.py's: its wall across, -y)
  // (the terminal's wall shows it to the corner's arm north of it and the north arm west of it too: not there)
  return { etage: SCENE, runs, scripts: [], walkers: [], lifts: [`${X}/${Y - 10}/1`], pieces: SCENE_PIECES, hidden: [`${X - 1}/${Y + 4}/1`, `${X}/${Y + 3}/2`] };
}
