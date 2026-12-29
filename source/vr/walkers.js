// The corridor's walkers in VR: the people walking a floor (levels.json `walkers`), as the original walks them
// (docs/format.md "Walkers", 05FD:124E; the workbench's web/app.js walker*) -- one at a time; it sets off from one end
// of its path, not one you can see, along the cells of its path, in short hops (an eighth of a cell, a frame of its
// gait each, as the game's), and where the path ends it is gone; then, after a while, the next. Through your cell as
// the original (the user's, 2026-12-22; before, it jumped over it): stepping aside to pass you (`pass`), greeting you as
// it comes into it -- a short word over its head; one with a bump script stops at its edge and talks. You stepping into
// its, it stays where it is, stepping aside as when it passes you (the original's: nothing made way). Clicked in your
// cell or the next, it talks (vr/main.js startTalk, nextTo; the user's).
//
// The figure: the original's sprites (PERSON0n.GRA, scenes.json corridor.indexed `person0n:V0`...), a picture that
// turns to face you -- from the front coming toward you (V0..V7), from behind going away (H8..H15), both only on the
// line of cells yours is on, else from the side the way it goes (R0..R3 walking left, L0..L3 mirrored walking right);
// greeting you, its face to you a moment; each frame as tall as a person, the original's growing
// with nearness taken out: only the gait left; a frame a hop, onward whichever way it walks.

import * as THREE from 'three';
import { canvasTexture } from './textures.js';
import { WALK_HELLO, WALK_HUNGRY, WALK_TIRED } from '../shared/walkrules.js';

export const WALKER = {
  height: 1.75,        // m: a walker's height (each frame scaled to it)
  speed: 2.6,          // m/s at the original's speed 15 (ticks a frame) -- faster for less, slower for more (the user's: faster)
  base: 15,
  pause: [5, 12],      // s: before the next sets off
  far: 20,             // m: an end it may set off from at least that far from you (the original: not in view)
  hello: 2.5,          // s: a greeting shown
  face: 2,             // hops: greeting you, turned to you for two of its steps -- 0.66 s at speed 13, 1.02 s at 20 (the user's, 2026-12-27; 1.2 s before)
  hops: 8,             // a cell's hops (the original's 8 frames a cell)
  hurry: 10,           // cells/s out of view (the original's a cell a tick, 70: unseen either way)
  pass: null,          // [m, m]: passing you, that far to your side, from that far before you to as far after -- [1.1, 5] till
                       // 2026-12-26; none now, the original's: it walks on through you (trying it, the user's)
  near: [0.8, 0.1],     // its opacity passing you: 0.8 at your eye, 0.1 more a metre (a hop) off -- whole from 2 m (the user's)
};
// (the original's greetings, a walker with no bump script -- web/app.js WALK_HELLO, walkerMeet; hungry under 100 kcal)
const W_PAUSE = () => WALKER.pause[0] + Math.random() * (WALKER.pause[1] - WALKER.pause[0]);
const SPRITES = new WeakMap();         // palette -> person -> its frames

/** A cel of the corridor's bank (`person01:V0`) as a canvas in `pal` (index 0 clear), or null. */
function celCanvas(corr, key, pal) {
  const e = corr.indexed?.[key];
  if (!e) return null;
  const px = Uint8Array.from(atob(e.p), (ch) => ch.charCodeAt(0));
  const c = document.createElement('canvas'); c.width = e.w; c.height = e.h;
  const g = c.getContext('2d'), img = g.createImageData(e.w, e.h);
  for (let i = 0; i < px.length; i++) { const v = px[i]; if (!v) continue; img.data[4 * i] = pal[3 * v]; img.data[4 * i + 1] = pal[3 * v + 1]; img.data[4 * i + 2] = pal[3 * v + 2]; img.data[4 * i + 3] = 255; }
  g.putImageData(img, 0, 0);
  return c;
}
const texOf = (canvas) => { const t = canvasTexture(canvas, { mag: 'nearest', min: 'mipmap' }); return t; };

/** Words over a walker's head: white on a dark band, as the snack machine's. */
function sayCanvas(lines) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), size = 28;
  g.font = `${size}px sans-serif`;
  const w = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + 24, h = lines.length * (size + 6) + 16;
  c.width = w; c.height = h;
  g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillRect(0, 0, w, h);
  g.font = `${size}px sans-serif`; g.fillStyle = '#fff'; g.textBaseline = 'top';
  lines.forEach((l, i) => g.fillText(l, 12, 8 + i * (size + 6)));
  return c;
}

/** One walker on its way: its picture, its word over its head, where it is. */
class Walk {
  constructor(group) {
    this.mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, transparent: true });   // (transparent: its opacity near you -- WALKER.near)
    this.body = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat); this.body.visible = false;
    this.sayMat = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide });
    this.say = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.sayMat); this.say.visible = false; this.say.renderOrder = 10;
    group.add(this.body, this.say);
    this.walking = null;               // { w, cells, s, dir, greeted, bumped }
    this.saying = 0;
    this.facing = 0;                   // (s left turned to you: a greeting)
  }
  cell() { const k = this.walking; return k ? k.cells[Math.round(Math.floor(k.s * WALKER.hops) / WALKER.hops)] : null; }
  hide() { this.body.visible = false; this.say.visible = false; }
}

export class Walkers {
  /** `list` the floor's walkers ({ person, speed, path, swap, bump, click }; `pace` -- VR's, the demo floor's: back
   *  and forth on its path for good, beside the floor's one at a time), `paths` each path's cells in order
   *  ({ bit: [key...] }), `corr` scenes.json's corridor (its sprites), `pal` the floor's palette (768 bytes).
   *  `onBump(record)`: a walker with a bump script reaching your cell (vr/main.js: its conversation).
   *  `rules` (the tower's floors -- vr/walkrules.js): { schedule: () => WalkerSchedule, go: (record) => its condition
   *  says go } -- who sets off as the original's, each record's `ways` its cells from either end (walkerPath); without,
   *  the demo floor's: in turn, a while apart. */
  constructor(list, paths, corr, pal, onBump = () => {}, rules = null) {
    this.rules = rules;
    list.forEach((w, i) => { w.index ??= i; });   // (its place on the floor's list: the schedule's)
    const ok = list.filter((w) => (w.ways ? w.ways.some((c) => c.length > 1) : paths[w.path]?.length > 1));
    this.list = ok.filter((w) => !w.pace);
    this.paths = paths;
    this.onBump = onBump;
    this.group = new THREE.Group();
    this.corr = corr; this.people = ok;
    this.setPalette(pal);
    this.queue = new Walk(this.group);          // (the floor's: one at a time, as the original)
    this.pacers = ok.filter((w) => w.pace).map((w) => { const a = new Walk(this.group); a.walking = { w, cells: paths[w.path], s: 0, dir: 1, greeted: false }; return a; });
    this.walks = [this.queue, ...this.pacers];
    this.talking = null;               // (the record of whom you talk to: it stands where it was, unseen -- its picture in front of you)
    this.next = 0;                     // which of the list sets off next
    this.wait = 2;                     // s until the next may set off
    this.schedule = rules?.schedule() ?? null;
    this.t = 0;                        // s since you came into the corridor
  }
  /** Their pictures in palette `pal` (768 bytes) -- the floor's, or the night's 98 (vr/main.js corridorPalette): person ->
   *  { V, H, R, L: [{ tex, aspect }] }, made once a palette, the floors sharing one sharing them. */
  setPalette(pal) {
    if (!pal || this.pal === pal) return;
    this.pal = pal;
    if (!SPRITES.has(pal)) SPRITES.set(pal, new Map());
    this.sprites = SPRITES.get(pal);
    for (const w of this.people) if (!this.sprites.has(w.person)) {
      const bank = `person${String(w.person).padStart(2, '0')}`;
      const frames = (names) => names.map((n) => celCanvas(this.corr, `${bank}:${n}`, pal)).filter(Boolean).map((c) => ({ tex: texOf(c), aspect: c.width / c.height }));
      const seq = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${p}${a + i}`);
      this.sprites.set(w.person, { V: frames(seq('V', 0, 7)), H: frames(seq('H', 8, 15)), R: frames(seq('R', 0, 3)), L: frames(seq('L', 0, 3)) });
    }
  }
  /** You came into the corridor (the floor's, or out of a room): who walks starts again -- the original's loader. */
  restart() { this.schedule = this.rules?.schedule() ?? null; this.queue.walking = null; this.queue.hide(); this.wait = 0.5; this.t = 0; }
  /** `rec` met (clicked, walking into you): the schedule's -- the next waits twice as long. */
  meet(rec) { if (this.schedule && rec?.index !== undefined) this.schedule.meet(rec.index, this.minutes()); }
  /** Minutes since you came into the corridor: its ticks, 70 a second, times 4 by 60 -- web/app.js walkMinutes, a
   *  minute 15 s. */
  minutes() { return Math.floor((this.t * 4) / 60); }

  gone(a) { a.walking = null; a.hide(); this.wait = this.rules ? 0.25 : W_PAUSE(); }

  /** The cells they are in. */
  cells() { return this.walks.map((a) => a.cell()).filter(Boolean); }
  /** The record ({ person, click, ... }) of the one a ray (THREE.Raycaster) meets, else null -- `near(cell)` (if
   *  given) whether one in that cell, standing there (its feet, x/z), may be met. */
  hit(ray, near = null) {
    const hits = this.walks.filter((a) => a.walking && a.body.visible && (!near || near(a.cell(), a.body.position))).map((a) => ({ a, h: ray.intersectObject(a.body)[0] })).filter((x) => x.h);
    hits.sort((p, q) => p.h.distance - q.h.distance);
    return hits[0]?.a.walking.w ?? null;
  }
  /** Where `rec` stands (its foot), or null. */
  where(rec) { const a = this.walks.find((x) => x.walking?.w === rec); return a ? a.body.position.clone().setY(0) : null; }
  /** Where `rec` walks now: its cell, and the cells before and after it on its way (null at an end) -- the panel's
   *  edge (vr/main.js talkEdge). */
  wayAt(rec) {
    const a = this.walks.find((x) => x.walking?.w === rec), k = a?.walking;
    if (!k) return null;
    const i = Math.round(Math.floor(k.s * WALKER.hops) / WALKER.hops);
    return { cell: k.cells[i] ?? null, before: k.cells[i - 1] ?? null, after: k.cells[i + 1] ?? null };
  }

  /** On by `dt` s: `eye` where you are, `poseOf(key)` a cell's pose (or none), `here` your cell, `kcal` and `muede`
   *  yours. */
  update(dt, eye, poseOf, here, kcal = 300, muede = 10) {
    const W = WALKER;
    this.t += dt;
    if (!this.queue.walking && this.rules) {
      // (the original's: the next on the list tried -- a quarter second apart, not every retrace -- by its condition,
      // or not met and the delay gone by; from its end, the far one by its record (swap 1, or either for 2), neither
      // end in view: both at least `far` from you)
      this.queue.hide();
      if ((this.wait -= dt) <= 0 && this.schedule) {
        this.wait = 0.25;
        const minutes = this.minutes(), i = this.schedule.next(minutes, this.rules.go);
        const w = i === null ? null : this.list.find((x) => x.index === i);
        const far = w && (w.swap === 1 || (w.swap === 2 && Math.random() < 0.5));
        const cells = w?.ways[far ? 1 : 0];
        const ends = cells?.length > 1 ? [cells[0], cells[cells.length - 1]].map((c) => poseOf(c)) : null;
        if (ends && ends.every((p) => !p || Math.hypot(p.x - eye.x, p.z - eye.z) >= W.far)) {   // (not built round you: not in view)
          this.queue.walking = { w, cells, s: 0, dir: 1, greeted: false };
        }
      }
    } else if (!this.queue.walking) {
      this.queue.hide();
      if ((this.wait -= dt) <= 0 && this.list.length) {
        // (the next on the list, from an end far from you -- or, both near, it waits)
        const w = this.list[this.next % this.list.length], cells = this.paths[w.path];
        const ends = [0, cells.length - 1].map((i) => ({ i, p: poseOf(cells[i]) })).filter((e) => e.p);
        const far = ends.filter((e) => Math.hypot(e.p.x - eye.x, e.p.z - eye.z) >= W.far);
        if (!far.length) this.wait = 1;
        else {
          const from = w.swap === 2 ? far[Math.floor(Math.random() * far.length)] : far.find((e) => e.i === (w.swap ? cells.length - 1 : 0)) ?? far[0];
          this.queue.walking = { w, cells, s: from.i, dir: from.i === 0 ? 1 : -1, greeted: false };
          this.next++;
        }
      }
    }
    for (const a of this.walks) if (a.walking) this.step(a, dt, eye, poseOf, here, kcal, muede);
  }

  step(a, dt, eye, poseOf, here, kcal, muede) {
    const W = WALKER, k = a.walking;
    if (k.w === this.talking) { a.hide(); return; }
    const speed = W.speed * (W.base / (k.w.speed || W.base));
    // (along its cells: s the place between them, a cell a step)
    // (the segment it is on, j to j + 1, whichever way it walks -- walking back, toward the path's start, it was measured
    // from j to j - 1: in the last cell from the start to itself, 0 long, so crossed at a run -- the user's)
    const i0 = Math.max(0, Math.min(k.cells.length - 2, Math.floor(k.s))), pa = poseOf(k.cells[i0]), pb = poseOf(k.cells[i0 + 1]);
    if (!pa || !pb) {
      if (k.w.pace) { a.hide(); return; }
      if (!this.rules) { a.walking = null; a.hide(); this.wait = 1; return; }
      // (out of view -- its cells not built round you -- unseen, it hurries on: the original's a cell a tick)
      a.hide(); k.s += k.dir * W.hurry * dt;
      if ((k.dir > 0 && k.s >= k.cells.length - 1) || (k.dir < 0 && k.s <= 0)) this.gone(a);
      return;
    }
    const len = Math.max(0.5, Math.hypot(pb.x - pa.x, pb.z - pa.z));
    // (into your cell and on through it, as the original -- one with a bump script stops at its edge and talks, once
    // while you stay in that cell: the original's bump, the user's)
    let ahead = k.s + k.dir * (speed * dt) / len;
    const cellAt = (s) => Math.round(Math.floor(s * W.hops) / W.hops), hi = k.cells.indexOf(here);
    if (hi >= 0 && cellAt(ahead) === hi && cellAt(k.s) !== hi && k.w.bump && k.bumped !== here && !this.talking) { k.bumped = here; ahead = k.s; this.onBump(k.w); }
    k.s = ahead;
    const end = k.dir > 0 ? k.cells.length - 1 : 0;
    if ((k.dir > 0 && k.s >= end) || (k.dir < 0 && k.s <= end)) {
      if (!k.w.pace) { this.gone(a); return; }   // (its path's end: gone)
      k.s = end; k.dir = -k.dir; k.greeted = false;   // (a pacer: turned round)
    }
    const sq = Math.floor(k.s * W.hops) / W.hops;   // (in hops: where it stands, a hop at a time -- the game's)
    const j = Math.min(k.cells.length - 2, Math.floor(sq)), f = sq - j, p = poseOf(k.cells[j]), q = poseOf(k.cells[j + 1]);
    if (!p || !q) { a.hide(); return; }   // (its next cells not built: not left standing where it was last drawn)
    let x = p.x + (q.x - p.x) * f, z = p.z + (q.z - p.z) * f;
    // (passing you: aside, to the side of its way you are not on -- most at your side, eased in and out along its way --
    // not through you)
    // (worked out from where it is between its hops, not the hop it stands on: by the hop, a jump with each -- the user's)
    { const sj = Math.max(0, Math.min(k.cells.length - 2, Math.floor(k.s))), sp = poseOf(k.cells[sj]) ?? p, sq2 = poseOf(k.cells[sj + 1]) ?? q, sf = Math.max(0, Math.min(1, k.s - sj));
      const L = Math.hypot(sq2.x - sp.x, sq2.z - sp.z) || 1, ux = (sq2.x - sp.x) / L, uz = (sq2.z - sp.z) / L;
      const rx = sp.x + (sq2.x - sp.x) * sf - eye.x, rz = sp.z + (sq2.z - sp.z) * sf - eye.z;
      const on = rx * ux + rz * uz, side = rx * -uz + rz * ux, [D, R] = W.pass ?? [0, 0];
      let px = 0, pz = 0;
      if (W.pass && Math.abs(on) < R && Math.abs(side) < D) {
        const sg = Math.abs(side) > 0.05 ? Math.sign(side) : k.dir, push = (D - Math.abs(side)) * 0.5 * (1 + Math.cos((Math.PI * on) / R));
        px = -uz * sg * push; pz = ux * sg * push;
      }
      // (eased toward it: you stepping into its cell, it steps aside, not a jump)
      const o = (a.aside ??= { x: 0, z: 0 }), e = Math.min(1, dt * 10);
      o.x += (px - o.x) * e; o.z += (pz - o.z) * e; x += o.x; z += o.z; }
    // (its way and the way to you, flat -- plain numbers: every walker, every frame)
    let dx = (q.x - p.x) * k.dir, dz = (q.z - p.z) * k.dir; { const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; }
    // (seen from you: coming, going or crossing -- and which way across)
    let tx = eye.x - x, tz = eye.z - z; { const n = Math.hypot(tx, tz) || 1; tx /= n; tz /= n; }
    const c = dx * tx + dz * tz, sp = this.sprites.get(k.w.person);
    // (which way it looks: the way it goes, as the original picks its cels by the corridor, not by the angle to you --
    // coming or going only on the line of cells yours is on, along it, else from the side the whole way; by the angle,
    // crossing before you it looked at you, then aside, then away, a quarter turn at a time, the user's. Greeting
    // you: turned to you a moment, `face`. Not in a cell -- the lift --: by the angle, as before)
    const xy = (key) => String(key).split('/').map(Number), [ax, ay] = xy(k.cells[j]), [bx, by] = xy(k.cells[j + 1]);
    const me = here && /^\d+\/\d+$/.test(here) ? xy(here) : null;
    const along = me ? (ay === by && ay === me[1]) || (ax === bx && ax === me[0]) : null;
    let set = sp.V, mirror = false;
    if (a.facing > 0) a.facing -= dt;   // (greeting: its face to you)
    else if (along === false || (along === null && Math.abs(c) <= 0.5)) {
      // (your right, looking at it: -to x up = (tz, 0, -tx))
      if (dx * tz - dz * tx < 0) set = sp.R; else { set = sp.L; mirror = true; }   // (R walks left; L mirrored, right)
    } else if (c < 0) { set = sp.H; mirror = true; }   // (going: the H cels mirrored, as the original draws them -- docs/format.md "Walkers")
    if (!set?.length) return;
    // (a frame of its gait each hop, onward whichever way it walks -- counted by its place on the path, walking back
    // toward the path's start played the gait backwards: facing one way, going the other, the user's)
    const hop = Math.floor(sq * W.hops) * k.dir, fr = set[((hop % set.length) + set.length) % set.length];
    if (a.mat.map !== fr.tex) { a.mat.map = fr.tex; a.mat.needsUpdate = true; }
    const h = W.height, w = h * fr.aspect;
    a.body.scale.set(mirror ? -w : w, h, 1);
    a.body.position.set(x, h / 2, z);
    { const [o0, per] = W.near, d = Math.hypot(x - eye.x, z - eye.z); a.mat.opacity = Math.min(1, o0 + per * d); }   // (WALKER.near)
    a.body.rotation.set(0, Math.atan2(tx, tz), 0);
    a.body.visible = true;
    // (reaching your cell: its greeting, over its head -- not one that talks instead)
    if (!k.greeted && !k.w.bump && (hi >= 0 ? cellAt(k.s) === hi : Math.hypot(x - eye.x, z - eye.z) < 9)) {   // (into your cell, the original's; its way not through yours: near, crossing by)
      k.greeted = true;
      const lines = kcal < 100 ? WALK_HUNGRY : muede < 3 ? WALK_TIRED : [WALK_HELLO[Math.floor(Math.random() * WALK_HELLO.length)]];
      const cv = sayCanvas(lines); a.sayMat.map?.dispose(); a.sayMat.map = texOf(cv); a.sayMat.needsUpdate = true;
      a.say.userData.size = [cv.width / cv.height * 0.22 * lines.length, 0.22 * lines.length];
      a.saying = W.hello; a.facing = (W.face * len / W.hops) / speed;   // (its steps, at its own speed)
    }
    if (a.saying > 0) {
      a.saying -= dt;
      const [sw, sh] = a.say.userData.size;
      a.say.scale.set(sw, sh, 1); a.say.position.set(x, h + 0.25 + sh / 2, z); a.say.rotation.set(0, Math.atan2(tx, tz), 0);
      a.say.visible = a.saying > 0;
    } else a.say.visible = false;
  }
}
