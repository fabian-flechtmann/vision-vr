// A floor's corridors as a graph, from assets/game/levels.json (LEVELS.DAT,
// docs/format.md *ROCK.EXE: how rooms and corridors are drawn*). No three.js
// here: cells, their neighbours, the doors, and where each cell lies in the
// round tower.
//
// The grid is 80 columns (gangx 1..80, index gangx - 1) by rows (gangy):
// the rows are rings around the core, the columns directions around it --
// a ring wraps, padding cells (07h) are skipped along it (an inner ring has
// fewer cells), and a cell joins the one at the same column on the next
// ring. 00h is corridor, 10h..14h stairs, 80h empty; 20h and 01h..06h are
// doors beside a corridor. The lift lets you out on ring 1 at each sector's
// shaft (engine.js `shaftAreas`).

import { stairsArrival } from './stairs.js';

export const W = 80;
const PAD = 0x07;
export const isStairs = (v) => v >= 0x10 && v <= 0x14;
// (which cells see stairs: their code's low bits as a door's, as the
// original's view builders read them -- 0 every way, else the side of the
// cell that sees them they are on: 1 its +x, 2 its -x, 3 its +y, 4 its -y
// (web/app.js CORR_CODES, corrDoorSet); `dir` that side, from the cell)
const stairsFace = (v, dir) => {
  const k = v & 0x0f;
  return k === 0 || k === (dir.dx > 0 ? 1 : dir.dx < 0 ? 2 : dir.dy > 0 ? 3 : 4);
};
// Only 00h is stood on: the forward step goes over value 0 alone
// (docs/format.md); a stair cell is the staircase you face from the cell
// before it and take (`xtrepp`), never a place you stand.
export const isWalk = (v) => v === 0x00;
export const isDoor = (v) => v === 0x20 || (v >= 0x01 && v <= 0x06);

// gangd: 0 +y (outward), 1 -y (inward), 2 -x, 3 +x (the view builders
// 2CD5, 309A, 374F, 3469).
export const DIRS = [
  { d: 0, name: '+y', dx: 0, dy: 1 },
  { d: 1, name: '-y', dx: 0, dy: -1 },
  { d: 2, name: '-x', dx: -1, dy: 0 },
  { d: 3, name: '+x', dx: 1, dy: 0 },
];

/** The cells of floor `etage`, unpacked from its runs. */
export function floorCells(levels, etage) {
  const floor = levels.floors.find((f) => f.etage === etage);
  if (!floor) return null;
  const out = [];
  for (const [count, value] of floor.runs) for (let i = 0; i < count; i++) out.push(value);
  return out;
}

/**
 * The graph of a floor: `cells` (Map key `x/y`, x 0-based) with each
 * walkable cell's neighbours by gangd (key or null), its doors (by gangd:
 * `{ code, label, room }`, stairs `{ stairs, rec }`) and the objects in the
 * walls round it (by gangd: `{ rec, name }`). `records` are corri01.dsc's
 * names (scenes.json corridor.records): a wall cell's second-layer value is
 * its record + 1 (the record's cels are its object's views).
 */
export function corridorGraph(levels, etage, records = [], backs = true) {
  const c = floorCells(levels, etage);
  if (!c) return null;
  const at = (x, y) => (y < 0 || y > 24 ? 0x80 : c[y * W + ((x % W) + W) % W]);
  // The record on a cell: the second layer (rows 25..49), record + 1.
  const recAt = (x, y) => {
    if (y < 1 || y > 24) return null;
    const v = c[(y + 25) * W + ((x % W) + W) % W];
    return v >= 1 && v - 1 < records.length ? v - 1 : null;
  };
  // Along a ring, skip the padding.
  const along = (x, y, step) => {
    let q = x;
    for (let i = 0; i < W; i++) {
      q = (q + step + W) % W;
      if (at(q, y) !== PAD) return q;
    }
    return x;
  };
  const labels = new Map();
  for (const [key, entries] of Object.entries(levels.doors || {})) {
    const [e, gx, gy] = key.split('/').map(Number);
    if (e !== etage) continue;
    for (const en of entries) labels.set(`${gx - 1}/${gy}/${en.gangd}`, en);
  }
  const cells = new Map();
  for (let y = 1; y <= 22; y++) {
    for (let x = 0; x < W; x++) {
      const v = at(x, y);
      if (!isWalk(v)) continue;
      const near = {};
      const doors = {};
      const objects = {};
      for (const dir of DIRS) {
        const nx = dir.dx ? along(x, y, dir.dx) : x;
        const ny = y + dir.dy;
        const nv = at(nx, ny);
        near[dir.d] = isWalk(nv) && ny >= 1 && ny <= 22 ? `${nx}/${ny}` : null;
        // (a door code says which way it faces, as the original's view
        // builders read it: 1, 2, 5 on a cell's sides along x, 3, 4, 6 along
        // y, 20h every way -- web/app.js corrDoorSet)
        const facesHere = nv === 0x20 || ([0x01, 0x02, 0x05].includes(nv) ? dir.dx !== 0 : dir.dy !== 0);
        if (isDoor(nv) && facesHere) {
          const lab = labels.get(`${x}/${y}/${dir.d}`);
          // A door's cell can hold a record too, drawn in front of the door
          // as the engine draws a wall's (the ashtrays by the lift's side
          // doors on E8): kept as the door's `obj`.
          const rec = recAt(nx, ny); const name = rec === null ? null : records[rec];
          // A `_TUER` record is the door's own: its square, whose script opens it. A stairs record
          // (`_TREPP*`) on a door's cell makes it stairs: its picture there, its script the climb
          // (E10's 1/10, E11's 40..42/20 -- the original's view builder takes it as a door facing
          // you, the record its picture and its click).
          if (name && /^_TREPP/.test(name)) {
            doors[dir.d] = { code: nv, stairs: true, label: 'Treppe', room: null, at: `${nx}/${ny}`, rec, name };
            continue;
          }
          doors[dir.d] = { code: nv, label: lab?.label || null, room: lab?.room || null,
                           obj: name && name !== '_TUER' && name !== '_LIFT' ? { rec, name } : null,
                           tuer: name === '_TUER' ? rec : null };
        } else if (isStairs(nv) && ny >= 1 && ny <= 22 && stairsFace(nv, dir)) {
          const rec = recAt(nx, ny);
          doors[dir.d] = { code: nv, stairs: true, label: 'Treppe', room: null, at: `${nx}/${ny}`, rec, name: rec === null ? null : records[rec] };
        } else if (nv !== 0x00 && nv !== PAD && !isStairs(nv) && ny >= 1) {   // (stairs facing away: nothing, not their picture as an object)
          const rec = recAt(nx, ny);
          const name = rec === null ? null : records[rec];
          if (name && name !== '_TUER' && name !== '_LIFT') objects[dir.d] = { rec, name };
        }
      }
      cells.set(`${x}/${y}`, { x, y, v, near, doors, objects });
    }
  }
  // (lifts: ring 1's ends at the core -- the original's rule, vr/kitcells.js
  // isLift -- and those a floor names itself, `x/y/gangd`: the Blender scene's)
  const floor = levels.floors.find((f) => f.etage === etage);
  // (and the sides a floor keeps an object off, `x/y/gangd` -- a wall cell's
  // record shows to every corridor beside it: the Blender scene's)
  for (const k of floor?.hidden || []) {
    const [x, y, d] = k.split('/');
    delete cells.get(`${x}/${y}`)?.objects[d];
  }
  // (flat: the cells of its stairs kept the original's picture, even two-way ones)
  // (pieces: objects not in the grid, by cell x/y/gangd -> { set, name } -- another bank's (vr/demo.js))
  if (backs) for (const [k, b] of stairsBacks(levels, etage, records)) { const [x, y, d] = k.split('/'); const door = cells.get(`${x}/${y}`)?.doors[d]; if (door) door.back = b; }
  return { etage, cells, lifts: new Set(floor?.lifts || []), flat: new Set(floor?.flat || []), pieces: floor?.pieces || {}, set: floor?.set || null };
}

/** The labyrinth's one-way stairs walked back (E11..E21, the user's): a `_TREPPU` / `_TREPPO` where a staircase of
 *  the floor it does not lead to puts you beside it -- E17's 39/12 down onto E16's 37/12, which goes on down only --
 *  goes there too, back onto that staircase: by `x/y/gangd` its door's `back`, { up, gangx, gangy, gangd } for
 *  stairsArrival on that floor. (The laser stairs keep their way: E6's, out of these floors; and only these records
 *  here, none with a route of its own.) Found once per floor. */
const BACK_FLOORS = [11, 21];
const backsOf = new WeakMap();
function stairsBacks(levels, etage, records) {
  if (etage < BACK_FLOORS[0] || etage > BACK_FLOORS[1]) return new Map();
  if (!backsOf.has(levels)) backsOf.set(levels, new Map());
  const known = backsOf.get(levels);
  if (known.has(etage)) return known.get(etage);
  const out = new Map();
  known.set(etage, out);
  const here = corridorGraph(levels, etage, records, false), cellsHere = floorCells(levels, etage);
  const near = (k, x, y) => { const [kx, ky] = k.split('/').map(Number), dx = ((kx - x) % W + W) % W; return (dx <= 1 || dx >= W - 1) && Math.abs(ky - y) <= 1; };
  for (const [k, cell] of here.cells) for (const [d, door] of Object.entries(cell.doors)) {
    if (!door.stairs || (door.name !== '_TREPPU' && door.name !== '_TREPPO')) continue;
    const up = door.name === '_TREPPU', other = up ? etage + 1 : etage - 1;   // (the way it does not go)
    const there = levels.floors.some((f) => f.etage === other) && corridorGraph(levels, other, records, false);
    if (!there) continue;
    // (the staircases there leading here, and where each puts you: beside this one -- right on its cell first, then
    // the one over or under it)
    const toHere = up ? ['_TREPPU', '_TREPPOU', null] : ['_TREPPO', '_TREPPOU', null];
    let best = null;
    for (const [, a] of there.cells) for (const [ad, ad0] of Object.entries(a.doors)) {
      if (!ad0.stairs || !toHere.includes(ad0.name ?? null)) continue;
      const to = stairsArrival(cellsHere, a.x + 1, a.y, Number(ad));
      if (!near(k, to.gangx - 1, to.gangy)) continue;
      const score = (to.gangx - 1 === cell.x && to.gangy === cell.y ? 2 : 0) + (a.x === cell.x && a.y === cell.y ? 1 : 0);
      if (!best || score > best.score) best = { score, up, gangx: a.x + 1, gangy: a.y, gangd: Number(ad) };
    }
    if (best) { const { score, ...b } = best; out.set(`${k}/${d}`, b); }
  }
  return out;
}

/** Where the lift lets you out on this floor: ring 1 cells at the shafts (gangx 20, 40, 60, 80). */
export function liftCells(graph) {
  const out = [];
  for (const gx of [20, 40, 60, 80]) {
    // The shaft's corridor cell on ring 1 near that column.
    let best = null;
    for (const cell of graph.cells.values()) {
      if (cell.y !== 1) continue;
      const dist = Math.min(Math.abs(cell.x - (gx - 1)), W - Math.abs(cell.x - (gx - 1)));
      if (dist <= 4 && (!best || dist < best.dist)) best = { cell, dist };
    }
    if (best) out.push(best.cell);
  }
  return out;
}

// -- the local unfolding ------------------------------------------------------
// The original never builds a consistent space: it draws the cells ahead of
// you, each the same size, bent along a ring by how tight the ring is. So do
// we -- around the player only, to a few steps, rebuilt at every step:
// each cell one CELL further in its direction; along a ring the heading
// turns toward the core by the original's bend, 11 - gangy / 2 (the corridor
// view shifts each depth's pieces by (5 - depth) * bend / 5 pixels, 05FD:
// 2326), so an inner ring curves more and ring 22 not at all; along a column
// it goes straight. Locally this is an exact 3D space; as a whole the tower
// need not fit together.

// A cell's length: the corridor's width (a side corridor's opening spans one
// cell). The game has no metres; 7.5 m makes the corridor 4 m high and puts
// a 1.60 m eye where the original's view has it (it was 6 m, with the eye
// at 1.28 m: everything 1.25 times as big now). The corridors built are the
// kit's, 8 m a cell (vr/corridorkit.js buildKit `depth`, vr/main.js
// baked.cell): this is only the default where no size is given.
export const CELL = 7.5;

/** Real cells per ring (row) of a floor: padding (07h) is no cell. */
export function ringCounts(levels, etage) {
  const c = floorCells(levels, etage);
  const out = [];
  for (let y = 0; y <= 24; y++) {
    let n = 0;
    for (let x = 0; x < W; x++) if (c[y * W + x] !== 0x07) n++;
    out.push(Math.max(n, 4));
  }
  return out;
}

/** A heading's unit vectors on the floor (x, z): +x along the ring, +y outward -- on its right, as in
 *  the original (the workbench's view at E8 43/9 facing +x has the stairs at 44/10 on the right). */
export const along = (th) => ({ x: Math.cos(th), z: Math.sin(th) });
export const outward = (th) => ({ x: -Math.sin(th), z: Math.cos(th) });

// The turn per cell for one unit of bend: matched to the original's view --
// on ring 9 (bend 7) its corridor's end, five cells ahead, sits about 2 % of
// the screen's width off centre (the view along E8 ring 9 at 43/9).
export const BEND_TURN = 0.00307;      // radians per cell per unit of bend (0.18 degrees)
export const bendOf = (y) => Math.max(0, 11 - Math.floor(y / 2));

/** The turn a step along ring y makes, and the ring's local radius (Infinity: straight). */
export function ringBend(counts, y, cell = CELL, pivot = 0, turnAt = null) {
  const d = turnAt ? turnAt(y) : BEND_TURN * bendOf(y);
  return { d, rho: d ? cell / d + Math.sign(d) * pivot : Infinity };   // (a turn the other way: the pivot on the other side)
}

/**
 * Unfold `graph` around cell `root` placed at `pose` ({ x, z, th }): every
 * cell within `depth` steps gets a pose, the first way it is reached; `cell`
 * the size of a cell (the Blender look's are larger, vr/kit.js KIT_CELL);
 * `pivot` how far in from a cell's middle a ring's turn is about (the baked
 * Blender look's: its inner wall's back, where its joints stay closed --
 * blender/corridor.py's bent arms; 0: the middle); `turnAt(y)` a ring's turn a
 * cell, if not the tower's rule (the Blender scene's, vr/demo.js SCENE_BEND).
 */
export function unfold(graph, counts, root, pose, depth = 6, cell = CELL, pivot = 0, turnAt = null) {
  const placed = new Map([[root, { ...pose, depth: 0 }]]);
  const queue = [root];
  while (queue.length) {
    const key = queue.shift();
    const p = placed.get(key);
    if (p.depth >= depth) continue;
    const here = graph.cells.get(key);
    for (const d of [0, 1, 2, 3]) {
      const nk = here.near[d];
      if (!nk || placed.has(nk)) continue;
      let q;
      if (d === 0 || d === 1) {                 // along the column: straight out or in
        const o = outward(p.th); const s = d === 0 ? cell : -cell;
        q = { x: p.x + o.x * s, z: p.z + o.z * s, th: p.th };
      } else {                                   // along the ring: an arc of one cell about the core
        // (the ring turns at every joint, a junction's too: the junction -- a
        // cell open both ways -- stays square, its radial arms leave it
        // straight; the ring's cell beside it takes the whole turn at its end
        // there, vr/baked.js bendPiece, as blender/corridor.py's bent arms --
        // straight through a junction the ring ran on three cells unturned)
        const { d: bent } = ringBend(counts, here.y, cell, pivot, turnAt);
        const turn = bent;
        if (!turn) {                             // no bend: straight on
          const a = along(p.th); const s = d === 3 ? cell : -cell;
          q = { x: p.x + a.x * s, z: p.z + a.z * s, th: p.th };
        } else {
          // (turned about the joint's inner corner -- the inner wall's back,
          // `pivot` in, at the cell's end -- as vr/baked.js bendPiece mitres
          // the ends: each end's plane through it at half the turn, the two
          // cells' ends on one plane; about the ring's centre, `rho` in, the
          // joint was off by cell * turn^2 / 12 along -- a hairline gap)
          const a = along(p.th); const o = outward(p.th); const s = d === 3 ? 1 : -1;
          const cx = p.x + a.x * s * cell / 2 - o.x * Math.sign(turn) * pivot;
          const cz = p.z + a.z * s * cell / 2 - o.z * Math.sign(turn) * pivot;
          const phi = d === 3 ? -turn : turn;               // +x goes round the centre on the left: the heading falls
          const bx = p.x + a.x * s * cell - cx; const bz = p.z + a.z * s * cell - cz;   // (the next cell's middle, straight on)
          const c = Math.cos(phi); const sn = Math.sin(phi);
          q = { x: cx + bx * c - bz * sn, z: cz + bx * sn + bz * c, th: p.th + phi };
        }
      }
      placed.set(nk, { ...q, depth: p.depth + 1 });
      queue.push(nk);
    }
  }
  return placed;
}

/**
 * The cells you can see from `root`: of `placed` (unfold's, far enough out),
 * those a line of sight reaches -- rays fanned out from the cell's middle
 * and a few points round it (as far as you can lean or step in it), marched
 * through the corridors: inside a cell (in its own frame, `along` its x,
 * `outward` its y) free within `free` of its middle across, and on out of
 * a side only where a neighbour is (a junction's corners only where both
 * are). A ring's curve, a corner, a wall ends them. The root and its
 * neighbours always (where a step goes). `cell` the cells' size.
 */
export function visibleCells(graph, placed, root, cell, { free = 3.0, rays = 512, step = 0.25, reach = 320, lean = 2.0 } = {}) {
  const seen = new Set([root]);
  const start = graph.cells.get(root);
  for (const d of [0, 1, 2, 3]) if (start.near[d] && placed.has(start.near[d])) seen.add(start.near[d]);
  const half = cell / 2;
  // (a point in a cell's frame: u along its x, v along its y)
  const local = (p, x, z) => {
    const a = along(p.th); const o = outward(p.th);
    const dx = x - p.x; const dz = z - p.z;
    return [dx * a.x + dz * a.z, dx * o.x + dz * o.z];
  };
  // free in this cell at (u, v)?
  const open = (c, u, v) => {
    const out = [u > free ? 3 : u < -free ? 2 : -1, v > free ? 0 : v < -free ? 1 : -1];
    return out.every((d) => d < 0 || Boolean(c.near[d]));
  };
  const root0 = placed.get(root);
  const origins = [[0, 0], [lean, 0], [-lean, 0], [0, lean], [0, -lean]].map(([u, v]) => {
    const a = along(root0.th); const o = outward(root0.th);
    return [root0.x + a.x * u + o.x * v, root0.z + a.z * u + o.z * v];
  });
  const steps = Math.ceil(reach / step);
  for (const [ox, oz] of origins) {
    for (let r = 0; r < rays; r++) {
      const ang = (2 * Math.PI * r) / rays;
      const dx = Math.cos(ang) * step; const dz = Math.sin(ang) * step;
      let key = root; let c = start; let p = root0;
      let x = ox; let z = oz;
      for (let i = 0; i < steps; i++) {
        x += dx; z += dz;
        let [u, v] = local(p, x, z);
        // (out of this cell's square: on into the neighbour that way, if any)
        for (let hop = 0; hop < 2 && (Math.abs(u) > half || Math.abs(v) > half); hop++) {
          const d = Math.abs(u) - half > Math.abs(v) - half ? (u > 0 ? 3 : 2) : (v > 0 ? 0 : 1);
          const nk = c.near[d];
          if (!nk || !placed.has(nk)) { key = null; break; }
          key = nk; c = graph.cells.get(nk); p = placed.get(nk);
          [u, v] = local(p, x, z);
        }
        if (!key || !open(c, u, v)) break;
        seen.add(key);
      }
    }
  }
  // (a junction seen: its neighbours too -- the tube is wider than `free` at
  // some heights, its blocks curving back, and through a junction's sides
  // a view at a shallow angle reaches past what the rays allow)
  for (const k of [...seen]) {
    const c = graph.cells.get(k);
    if ((c.near[0] || c.near[1]) && (c.near[2] || c.near[3])) {
      for (const d of [0, 1, 2, 3]) if (c.near[d] && placed.has(c.near[d])) seen.add(c.near[d]);
    }
  }
  return new Map([...placed].filter(([k]) => seen.has(k)));
}
