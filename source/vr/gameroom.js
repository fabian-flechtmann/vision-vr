// The demo floor's game room (the user's): every ported job (BERUFE.EXE, web/berufe/) and games hall program
// (GAMES\, web/arcade/), one at a time -- Ctrl+Right the next (the next higher number), Ctrl+Left the one before; a job at its first level (its
// first start in the story, a new game's values: berufeFirstStart; of a game the story starts by several numbers the
// first). The game is the room: its screen the back wall, as a room picture is -- the band it draws in, rows 32..143
// (all the jobs and four of the games hall's), or Logical's whole screen -- the room as wide as that, as high as a
// room; the floor, the ceiling and the sides the colours along its edges, the wall behind you its middle's, as a room's
// from its picture (vr/room.js buildRoomView), taken from its first picture and kept. Each runs as the workbench runs it, on a canvas of
// its own: a hidden one on the page, 320 x 200 CSS pixels at its corner, for the game's input to read positions off
// (vga.js Input: the pointer events on it, the keys on the document) -- the ray on the back wall its pointer, a click or
// a trigger its button. Its end: what it wrote, and what that means (the tab's words: explain.js); Enter or a click again.
// The pointer (the user's): where the ray is, the game's window and slowing left out, and the EXE's own pointer -- the
// arrow, the hand -- drawn here at the ray each frame, not by the game (vga.js `host`): no second cursor lagging behind
// VR's, which is hidden over the wall. The games with a pointer of their own drawing (the Algenautomat's hand, the
// cranes, the Boot's, the Roboter's, the Manager's, the Maschinen's) draw it as before, where the ray is.

import * as THREE from 'three';
import { ROOM_VIEW } from './room.js';
import { SCENE_JOBS, sceneJob } from './scenejob.js';
import { berufeGame, playableNumbers, berufeStoryLevels, berufeExplain, berufeVars, berufePayouts, berufeFacts } from '../web/berufe.js';
import { GRAB as ROBOT_GRAB } from '../web/berufe/robot.js';
import { arcadeGame, playablePrograms } from '../web/arcade.js';
import { pageMusic, refreshGameAudio, host as gameHost } from '../web/berufe/vga.js';
import { chipSound } from './chipsound.js';
import { canvasTexture } from './textures.js';
import { sixToEight } from '../shared/vga.js';

// (the caption: how high above the floor, how far before the back wall, its width's share of the wall; shown that long
// after a switch. On the floor, upright: higher, it covered the game -- the Gärtner's bed -- the user's)
export const GAMEROOM = { backdrop: 0.35,   // (a tall room's back wall: the game's whole picture this bright (sRGB) -- backdrop)
  caption: 0, before: 0.5, share: 0.45, shown: 4, read: 1,   // (`read`: a result's seconds before a click starts the next)
  params: {},   // (a job's values in the room over its first start in the story, if any: none now -- the fishing jobs end early, as the story's)
  // (a job's rounds in the room in place of the story's: the museum's machines, each of the nine running -- the story
  // never sets BERUF_1, so every start there showed the still picture and ended at once, docs/berufe/maschine.md)
  rounds: { maschine: () => Array.from({ length: 9 }, (_, m) => ({ params: { BERUF_1: 1, BERUF_2: 0, BERUF_3: m }, site: 'museum' })) } };
const W = 320, H = 200;
const BAND = [ROOM_VIEW.row0, ROOM_VIEW.row0 + ROOM_VIEW.rows];   // (rows 32..143: where the jobs draw)
const FULL = new Set(['logical', ...Object.keys(SCENE_JOBS)]);   // (the whole screen: Logical's, the scenes' -- Erika's puzzles' tables under the picture)

// (a job the story starts by another number as well, playing otherwise there: in the room after it, its own entry --
// Erika Erger's Volontariat, the Info-Assistent's N 15, three texts with gaps, untimed: the user's)
const ALSO = { infoassi: [{ n: 15, title: 'Info-Assistent (Volontariat)' }] };

/** The room's games, jobs first by their number, then the arcade's: { kind, n | program, title, key }. */
async function gameList() {
  const out = [];
  const seen = new Set();
  for (const n of [...await playableNumbers()].sort((a, b) => a - b)) {
    const g = await berufeGame(n);
    if (!g || seen.has(g.game.game)) continue;
    seen.add(g.game.game);
    out.push({ kind: 'job', n, title: g.game.title, key: g.game.game });
    for (const x of ALSO[g.game.game] ?? []) out.push({ kind: 'job', n: x.n, title: x.title, key: g.game.game });
  }
  // (the scenes played as jobs -- Erika's gossip puzzles, vr/scenejob.js -- after the jobs, the user's)
  for (const [scene, x] of Object.entries(SCENE_JOBS)) out.push({ kind: 'scene', scene, title: x.title, key: scene });
  for (const program of [...await playablePrograms()].sort()) {
    const g = await arcadeGame(program);
    if (g) out.push({ kind: 'arcade', program, title: g.info?.title || program, key: g.key });
  }
  return out;
}

/** The game room: `rooms` the scripts (for the jobs' presets; or a function giving them, asked when a job starts), `volume()` the music's 0..1, `quiet()` the page's
 *  tune stopped while a game plays. */
export function makeGameRoom({ rooms, scenes = null, volume, quiet }) {
  const R = { list: null, i: 0, root: null, view: null, box: null, room: null, wall: null, cap: null, mats: null, front: [],
    rows: BAND, lv: 0, lvs: 1, mask: 0, stop: null, running: false, result: null, held: false, token: 0, since: 0, sampled: 0, at: null, sprite: null, spriteKey: '' };
  // (the game's canvas: on the page, unseen, where the input reads positions off)
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:200px;overflow:hidden;opacity:0;pointer-events:none;z-index:-1';
  document.body.append(host);
  // (the games' music and effects go by the page's volume slider -- VR's: kept in step, unseen)
  let slider = document.getElementById('music-volume');
  if (!slider) { slider = document.createElement('input'); slider.type = 'range'; slider.id = 'music-volume'; slider.min = 0; slider.max = 100; slider.hidden = true; document.body.append(slider); }
  // (held at the door, or the menu open: silent. Changed -- the menu's slider -- the games' song and effects told, as
  // the workbench's slider does: a song not started at 0 % starts, the user's)
  const level = () => {
    const v = String(R.hold ? 0 : Math.round(100 * volume()));
    if (slider.value === v) return;
    slider.value = v;
    if (R.running && !R.paused) refreshGameAudio();
  };
  const info = document.createElement('canvas');
  const capC = document.createElement('canvas'); capC.width = 1024; capC.height = 110;
  const probe = document.createElement('canvas'); probe.width = W; probe.height = H;   // (the game's screen, read for its edges)
  let canvas = null, tex = null;
  const texOf = (c, nearest = true) => canvasTexture(c, { mag: nearest ? 'nearest' : 'linear', min: 'linear', mips: false });
  let infoTex = null;
  const capTex = texOf(capC, false);

  function caption() {
    const g = capC.getContext('2d'), it = R.list?.[R.i];
    g.clearRect(0, 0, capC.width, capC.height);
    g.fillStyle = 'rgba(10,12,30,0.85)'; g.fillRect(0, 0, capC.width, capC.height);
    g.fillStyle = '#ffd34d'; g.font = 'bold 40px sans-serif'; g.textBaseline = 'top';
    g.fillText(it ? `${R.i + 1}/${R.list.length}  ${it.title}${it.kind === 'arcade' ? ' (Spielhalle)' : ''}${R.lvs > 1 ? `  · Stufe ${R.lv + 1}/${R.lvs}` : ''}` : 'Keine Spiele', 20, 10);
    g.fillStyle = '#dde'; g.font = '28px sans-serif';
    g.fillText(`Strg ← / Strg →: anderes Spiel${R.lvs > 1 ? ' · Strg ↑ / Strg ↓: Stufe' : ''}`, 20, 62);
    capTex.needsUpdate = true;
    R.since = performance.now() / 1000;
  }
  const wrap = (g, text, w) => { const out = []; let line = ''; for (const word of String(text).split(/\s+/)) { const t = line ? `${line} ${word}` : word; if (line && g.measureText(t).width > w) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; };
  /** Words on the back wall (loading, the result), in its shape. */
  function showInfo(lines, dark = true) {
    if (!R.wall) return;
    const g = info.getContext('2d'), s = info.height / 400;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05060a'; g.fillRect(0, 0, info.width, info.height);
    g.setTransform(s, 0, 0, s, 0, 0);
    let y = 40;
    // (a line's third part: words after its own on its last row, in the head's yellow, in its font -- the last round's)
    for (const [text0, style, tail = null] of lines) {
      const text = tail ? `${text0} · ${tail}` : text0;
      // (a pay tier: 'on' the one paid -- a bar behind it, bright -- 'off' the others, dim)
      g.fillStyle = style === 'head' ? '#ffd34d' : style === 'dim' || style === 'off' ? '#99a' : style === 'on' ? '#fff3c4' : '#eef';
      g.font = style === 'head' ? 'bold 30px sans-serif' : style === 'on' ? 'bold 22px sans-serif' : '22px sans-serif';
      const rows = wrap(g, text, info.width / s - 100), tier = style === 'on' || style === 'off';
      if (style === 'on') { g.save(); g.fillStyle = 'rgba(255, 211, 77, 0.22)'; g.fillRect(30, y + 2, info.width / s - 60, rows.length * 28 + 4); g.restore(); }
      rows.forEach((ln, i) => {
        const x = tier ? 60 : 40, at = y + (style === 'head' ? 26 : 20);
        const cut = tail && i === rows.length - 1 && ln.endsWith(tail) ? ln.length - tail.length : ln.length;
        g.fillText(ln.slice(0, cut), x, at);
        if (cut < ln.length) { const ink = g.fillStyle; g.fillStyle = '#ffd34d'; g.fillText(ln.slice(cut), x + g.measureText(ln.slice(0, cut)).width, at); g.fillStyle = ink; }
        y += style === 'head' ? 40 : 28;
      });
      if (style === 'on') { g.fillStyle = '#ffd34d'; g.fillText('▶', 38, y - 8); }
      y += tier ? 2 : 6;
    }
    infoTex.needsUpdate = true;
    R.wall.material.map = infoTex; R.wall.material.color.set(0xffffff); R.wall.material.needsUpdate = true;
    if (dark) colours(null);
  }

  // -- the room: built for the game's screen -------------------------------------------------------------------------
  /** The room for rows `rows` of the screen: as high as the room it stands in (its box's), as wide as the band at a
   *  room's pixel shape (ROOM_VIEW.aspect), the back wall `back` off, its walls from the door's wall on. `tall`: the
   *  room that many times as high, the screen as before -- moved up and down the wall (the U-boat's rides: tick). */
  function build(rows, tall = 1) {
    if (R.room) { R.root.remove(R.room); R.room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
    const V = ROOM_VIEW, { lo, hi: hi0 } = R.box, high = hi0 - lo, hi = lo + high * tall, wide = high * W / ((rows[1] - rows[0]) * V.aspect), X = wide / 2;
    const z0 = V.inside - V.wall, z1 = -V.back;
    const g = new THREE.Group();
    const mat = (opts) => { const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...opts }); return m; };
    const P = (x, y, z) => new THREE.Vector3(x, y, z);
    const quad = (m, a, b, c, d) => { const q = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]), m); g.add(q); return m; };
    R.mats = {
      floor: quad(mat({ color: 0x202020 }), P(-X, lo, z0), P(X, lo, z0), P(X, lo, z1), P(-X, lo, z1)),
      ceiling: quad(mat({ color: 0x202020 }), P(-X, hi, z0), P(X, hi, z0), P(X, hi, z1), P(-X, hi, z1)),
      left: quad(mat({ color: 0x202020 }), P(-X, lo, z0), P(-X, lo, z1), P(-X, hi, z1), P(-X, hi, z0)),
      right: quad(mat({ color: 0x202020 }), P(X, lo, z0), P(X, lo, z1), P(X, hi, z1), P(X, hi, z0)),
      // (a tall room: the wall over the door's, up to its ceiling -- the corridor's beyond it, else seen there)
      ...(tall > 1 ? { over: quad(mat({ color: 0x202020 }), P(-X, hi0, z0), P(X, hi0, z0), P(X, hi, z0), P(-X, hi, z0)),
        // (and the back wall behind the screen, all its height: the screen not the only thing there -- the game's whole
        // picture on it once it hands it over, dimmed: tick)
        back: (() => { const m = mat({ color: 0x202020 }); const b = new THREE.Mesh(new THREE.PlaneGeometry(wide, hi - lo), m); b.position.set(0, (lo + hi) / 2, z1 - 0.01); g.add(b); return m; })() } : {}),
    };
    R.wall = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), mat({ map: null, color: 0x000000 }));   // (black till a picture: built white, it flashed -- the user's)
    R.wall.position.set(0, (lo + hi0) / 2, z1); g.add(R.wall);
    R.tall = tall; R.top = hi; R.screen = high;
    const cw = wide * GAMEROOM.share, ch = cw * capC.height / capC.width;
    R.cap = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({ map: capTex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    R.cap.position.set(0, lo + GAMEROOM.caption + ch / 2, z1 + GAMEROOM.before); R.cap.renderOrder = 5; g.add(R.cap);
    // (the words' canvas in the wall's shape)
    info.width = 1280; info.height = Math.round(1280 * high / wide);
    infoTex?.dispose(); infoTex = texOf(info, false);
    R.rows = rows; R.room = g; R.root.add(g);
  }
  /** The walls' colours from the screen's edges (`c` the game's canvas; null: dark, the words shown). */
  function colours(c) {
    if (!R.mats) return;
    const set = (m, col) => m.color.copy(col);
    if (!c) { const d = new THREE.Color(0x141418); for (const m of Object.values(R.mats)) set(m, d); for (const f of R.front) f.m.color.copy(d).multiplyScalar(f.k); return; }
    const g = probe.getContext('2d', { willReadFrequently: true });
    g.drawImage(c, 0, 0, W, H);
    const [y0, y1] = R.rows, E = ROOM_VIEW.edge;
    const avg = (x, y, w, h) => { const px = g.getImageData(x, y, w, h).data, s = [0, 0, 0]; for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) s[k] += px[i + k]; const n = px.length / 4; return new THREE.Color().setRGB(s[0] / n / 255, s[1] / n / 255, s[2] / n / 255, THREE.SRGBColorSpace); };
    set(R.mats.ceiling, avg(0, y0, W, E)); set(R.mats.floor, avg(0, y1 - E, W, E));
    set(R.mats.left, avg(0, y0, E, y1 - y0)); set(R.mats.right, avg(W - E, y0, E, y1 - y0));
    const wall = avg(Math.round(W / 3), y0 + Math.round((y1 - y0) / 4), Math.round(W / 3), Math.round((y1 - y0) / 3));
    for (const f of R.front) f.m.color.copy(wall).multiplyScalar(f.k);
    if (R.mats.over) set(R.mats.over, wall);
    if (R.mats.back && !R.mats.back.map) set(R.mats.back, wall);
  }
  /** The Roboter's start: its connector -- the orange arrow the wire leaves from -- lit, brightened and pulsing, while a
   *  press would start the wire: the wire not yet begun and the pointer within GRAB of its end (the page's rule,
   *  robot.js) -- the user's: not a frame of ours, and not for a wire taken up again mid-way. */
  function drawGrab() {
    const v = R.running && !R.paused && R.list?.[R.i]?.key === 'robot' ? berufeVars() : null;
    const on = v?.start?.cel && v.state === 0 && v.pen && v.pointer && v.startPen && v.pen.x === v.startPen.x && v.pen.y === v.startPen.y
      && Math.abs(v.pointer.x - v.pen.x) <= ROBOT_GRAB && Math.abs(v.pointer.y - v.pen.y) <= ROBOT_GRAB;
    if (!on) { if (R.grab) R.grab.visible = false; return; }
    const c = v.start.cel, key = `${v.start.x},${v.start.y}`;
    if (!R.grab || R.grabKey !== key) {
      // (the connector's own pixels in its colours, lifted halfway to a warm white)
      const cv = document.createElement('canvas'); cv.width = c.w; cv.height = c.h;
      const g = cv.getContext('2d'), im = g.createImageData(c.w, c.h), D = v.dac;
      for (let i = 0; i < c.w * c.h; i++) {
        const k = c.px[i]; if (!k) continue;
        const rgb = [0, 1, 2].map((j) => sixToEight(D[k * 3 + j])), lift = [255, 244, 190];
        for (let j = 0; j < 3; j++) im.data[i * 4 + j] = Math.round(rgb[j] + (lift[j] - rgb[j]) * 0.55);
        im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      if (R.grab) { R.grab.material.map?.dispose(); R.grab.removeFromParent(); }
      R.grab = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texOf(cv), transparent: true, depthWrite: false, fog: false }));
      R.grab.renderOrder = 6; R.grabKey = key;
    }
    if (R.grab.parent !== R.room) R.room.add(R.grab);
    const gp = R.wall.geometry.parameters, [y0, y1] = R.rows, sx = gp.width / W, sy = gp.height / (y1 - y0);
    R.grab.scale.set(c.w * sx, c.h * sy, 1);
    R.grab.position.set((v.start.x + c.w / 2) * sx - gp.width / 2, R.wall.position.y + gp.height / 2 - (v.start.y + c.h / 2 - y0) * sy, R.wall.position.z + 0.012);
    R.grab.material.opacity = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(performance.now() / 140));
    R.grab.visible = true;
  }
  /** Whether the game's canvas has anything drawn in its rows yet (its first frames: nothing). */
  function drew(c) {
    if (!c) return false;
    const g = probe.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, W, H); g.drawImage(c, 0, 0, W, H);
    const [y0, y1] = R.rows, px = g.getImageData(0, y0, W, y1 - y0).data;
    for (let i = 0; i < px.length; i += 4 * 37) if (px[i + 3] && px[i] + px[i + 1] + px[i + 2] > 0) return true;
    return false;
  }
  /** The walls' colours now, and back (the menu's dark between). */
  const keep = () => ({ mats: Object.fromEntries(Object.entries(R.mats ?? {}).map(([k, m]) => [k, m.color.clone()])), front: R.front.map((f) => f.m.color.clone()) });
  const restore = (k) => { for (const [n, c] of Object.entries(k.mats)) R.mats?.[n]?.color.copy(c); k.front.forEach((c, i) => R.front[i]?.m.color.copy(c)); };
  /** A tall room's back wall: the game's whole picture (vga.js `host.backdrop`) dimmed to GAMEROOM.backdrop -- the
   *  screen a lit window moving over it (the user's, 2026-12-21); drawn again when its palette changes (a fade), black
   *  with the screen while the menu is open. */
  function backdrop() {
    const m = R.mats?.back, b = gameHost.backdrop;
    if (!m) return;
    if (b && b !== R.bdFor) { R.bdFor = b; R.bdDac = ''; }
    const dac = b ? Array.prototype.join.call(b.dac) : '';
    if (b && (dac !== R.bdDac || !m.map)) {
      R.bdDac = dac;
      const c = R.bdCanvas ??= document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'), im = g.createImageData(W, H), D = b.dac;
      for (let i = 0; i < W * H; i++) { const k = b.px[i]; for (let j = 0; j < 3; j++) im.data[i * 4 + j] = sixToEight(D[k * 3 + j]); im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0);
      if (!m.map) { m.map = texOf(c); m.needsUpdate = true; } else m.map.needsUpdate = true;
    }
    if (m.map) { const d = R.paused ? 0 : GAMEROOM.backdrop; m.color.setRGB(d, d, d, THREE.SRGBColorSpace); }
  }
  /** The game's screen on the back wall: its rows `rows` of the 200. */
  function onWall() {
    if (!R.wall || !tex) return;
    const [y0, y1] = R.rows;
    tex.repeat.set(1, (y1 - y0) / H); tex.offset.set(0, 1 - y1 / H);
    R.wall.material.map = tex; R.wall.material.color.set(R.paused ? 0x000000 : 0xffffff); R.wall.material.needsUpdate = true;
  }

  // -- a game ----------------------------------------------------------------------------------------------------------
  function halt() {
    R.mask = 0;
    gameHost.direct = false; gameHost.own = false; gameHost.pointer = null; gameHost.paused = false; R.paused = false; gameHost.aim = { dx: 0, dy: 0 }; gameHost.scroll = null; gameHost.backdrop = null;
    R.token += 1;
    const stop = R.stop; R.stop = null; R.running = false; R.held = false;
    try { stop?.(); } catch { /* */ }
    pageMusic.stop();
    // (its last picture left on the wall till the next game has drawn -- not a black or a "lädt" between them, a
    // flicker at each switch: the user's)
    if (canvas) { canvas.remove(); canvas = null; }
    if (tex) { R.oldTex?.dispose(); R.oldTex = tex; tex = null; }
  }
  async function start() {
    halt();
    const it = R.story ? (R.story.program ? { kind: 'arcade', program: R.story.program, title: R.story.title, key: R.story.key }
      : R.story.scene ? { kind: 'scene', scene: R.story.scene, title: R.story.title, key: R.story.key }
      : { kind: 'job', n: R.story.n, title: R.story.title, key: R.story.key }) : R.list?.[R.i], token = R.token;
    const rows = it && FULL.has(it.key) ? [0, H] : BAND;
    // (the U-boat's ride: the room as high as the boat's whole picture, its 200 rows at the screen's size -- the screen
    // where the window is in it, moving with the scroll: tick -- the user's, 2026-12-21; from the top going down, from
    // row 88 coming up)
    const tall = R.story?.quiet ? H / (BAND[1] - BAND[0]) : 1;
    if (R.root && (rows[0] !== R.rows[0] || rows[1] !== R.rows[1] || !R.room || tall !== R.tall)) build(rows, tall);
    R.screenAt = tall > 1 && Number(R.story?.params?.BOOT) === 2 ? 0x58 : 0;
    caption();
    if (!it) { showInfo([['Keine Spiele', 'head']]); return; }
    // ("lädt" only if it takes a while: else the last game's picture stays till this one's first; none for the U-boat's
    // ride, `quiet` -- the user's)
    if (R.story?.quiet) { /* nothing written */ } else if (!R.oldTex) showInfo([[it.title, 'head'], ['lädt…', 'dim']], false);
    setTimeout(() => { if (token === R.token && !R.running && !R.story?.quiet) showInfo([[it.title, 'head'], ['lädt…', 'dim']], false); }, 600);
    if (!R.hold) quiet();
    level();
    gameHost.direct = true; gameHost.own = true; gameHost.pointer = null;   // (the pointer ours: see above)
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    canvas.style.cssText = 'display:block;width:320px;height:200px';
    host.append(canvas);
    tex = texOf(canvas);
    R.result = null;
    const finish = (result, lines0) => {
      if (token !== R.token) return;
      // (the story's job: no result screen -- what the script makes of it says how it went; the text jobs' marks after
      // OK are in the game, before this. Its result to the story, vr/main.js endJob -- the user's)
      if (R.story) {
        gameHost.direct = false; gameHost.own = false; gameHost.pointer = null;
        R.running = false; R.stop = null; R.result = result; pageMusic.stop();
        const s = R.story; setTimeout(() => s.done(result ?? {}), 0);
        return;
      }
      const more = R.lv + 1 < R.lvs;
      // (the last round: a click starts nothing -- it said so, and how on: the user's)
      const lines = more
        ? [...lines0, [`${R.i + 1}/${R.list.length} ${it.title} · Stufe ${R.lv + 1}/${R.lvs} · Klick: nächste Stufe · Enter: nochmal · Strg ← / Strg →: anderes Spiel · Strg ↑ / Strg ↓: Stufe`, 'dim']]
        : [...lines0.slice(0, -1), [...lines0[lines0.length - 1].slice(0, 2), R.lvs > 1 ? `Das war die letzte Stufe (${R.lvs}/${R.lvs}).` : 'Dieses Spiel hat nur eine Stufe.'],
          [`${R.i + 1}/${R.list.length} ${it.title} · Strg ← / Strg →: anderes Spiel${R.lvs > 1 ? ' · Strg ↓: andere Stufe' : ''} · Enter: nochmal`, 'dim']];
      gameHost.direct = false; gameHost.own = false; gameHost.pointer = null;
      R.running = false; R.stop = null; R.result = result; R.shownAt = performance.now(); pageMusic.stop();
      showInfo(lines); caption();
    };
    try {
      if (it.kind === 'job') {
        // (the story's round R.lv -- Ctrl+Up / Down, a click on the result the next: the user's)
        // (a job the story started -- vr/main.js enterJob: its own values, one round)
        const g = await berufeGame(it.n), levels = R.story ? [{ params: { ...R.story.params }, site: R.story.site }]
          : GAMEROOM.rounds[it.key]?.() ?? await berufeStoryLevels(it.n, typeof rooms === 'function' ? rooms() : rooms);
        if (token !== R.token) return;
        R.lvs = levels.length; R.lv = Math.min(R.lv, R.lvs - 1); caption();
        const { params, site } = levels[R.lv];
        R.params = params;
        if (!R.story) Object.assign(params, GAMEROOM.params[it.key] ?? {});   // (the room's own: shorter rounds -- the user's)
        R.stop = await g.start({ canvas, params, music: pageMusic, site, n: it.n, getvar: (v) => (String(v).endsWith('$') ? '' : Number(params[String(v).toUpperCase()]) || 0),
          done: (result) => {
            // (the raw result first, then a line for each pay tier and its condition, the one paid lit -- the user's;
            // a job paying nothing here its sentence instead)
            const vars = Object.entries(result ?? {}).map(([k, v]) => `${k} ${v}`).join(' · ') || 'nichts geschrieben';
            const pays = berufePayouts(it.key, result, params, site);
            const said = pays ? null : berufeExplain(it.key, result, params, site);
            const said0 = berufeFacts(it.key, result, params);   // (at the top: what it wrote, in words, the raw values after it -- the user's)
            finish(result, [[`${it.title}: Ergebnis`, 'head'], [said0 ? `${said0} (${vars})` : vars],
              ...(pays ? [[`${pays.who} zahlt:`, 'dim'], ...pays.lines.map((l) => [`${l.pay} Rocks -- ${l.when}`, l.on ? 'on' : 'off'])] : said ? [[said, 'dim']] : []),
              [`Gespielt mit ${Object.entries(params).map(([k, v]) => `${k} ${v}`).join(', ') || 'nichts'}`, 'dim']]);
          } });
      } else if (it.kind === 'scene') {
        // (a scene played as a job: one round, its own picture and table; what it wrote back shown as a job's -- in the
        // story to the script, vr/main.js endJob)
        const g = sceneJob(it.scene, { rooms: typeof rooms === 'function' ? rooms() : rooms, scenes });
        if (!g) throw new Error(`no scene ${it.scene}`);
        R.lvs = 1; R.lv = 0; R.params = null; caption();
        R.stop = await g.start({ canvas, music: pageMusic, done: (result) => {
          const r = result ?? {};
          const right = Number(r.BBACK_2) > 0, vars = Object.entries(r).map(([k, v]) => `${k} ${v}`).join(' · ') || 'nichts geschrieben';
          finish(r, [[`${it.title}: Ergebnis`, 'head'], [`${right ? 'Richtig gelöst' : r.BREAK ? 'Abgebrochen' : 'Nicht richtig gelöst'} (${vars})`]]);
        } });
      } else {
        const g = await arcadeGame(it.program);
        if (token !== R.token) return;
        R.lvs = 1; R.lv = 0; R.params = null; caption();
        R.stop = await g.start({ canvas, music: pageMusic, sound: R.story?.sound ?? true,   // (the hall's `nosound`: MUSIK off)
          done: (result) => {
            const r = result ?? {};
            const line = r.score !== undefined ? `Punkte ${r.score}${r.record ? ' -- neuer Rekord!' : r.high !== undefined ? ` · Rekord ${r.high}` : ''}` : Object.entries(r).map(([k, v]) => `${k} ${v}`).join(' · ') || 'vorbei';
            finish(r, [[`${it.title}: Ergebnis`, 'head'], [line]]);
          } });
      }
      if (token !== R.token) { try { R.stop?.(); } catch { /* */ } return; }
      R.running = true; caption();
      // (its picture on the wall once it has drawn -- a few frames: before, its canvas is empty, black -- checked each
      // frame, and its walls' colours with it in the same frame: tick)
      R.pending = token; R.drawnFor = 0;
    } catch (err) {
      // (not started -- its files, a port throwing: stopped if it got so far; the story's job given up, `{ BREAK: 1 }`
      // as its door or Esc writes it -- before, `{}`, as if played and nothing earned -- the room's its error shown)
      console.error(`${it.title}:`, err);
      try { R.stop?.(); } catch { /* not running */ }
      finish(R.story ? { BREAK: 1 } : null, [[`${it.title}: Fehler`, 'head'], [String(err?.message ?? err)]]);
    }
  }
  /** Where a ray meets the back wall, in the game's pixels (`fx`, `fy` exact, `x`, `y` the pixel), or null. */
  function pixel(ray) {
    if (!R.wall) return null;
    const hit = ray.intersectObject(R.wall, false)[0];
    if (!hit?.uv) return null;
    const [y0, y1] = R.rows, fx = hit.uv.x * W, fy = y0 + (1 - hit.uv.y) * (y1 - y0);
    return { fx, fy, x: Math.min(W - 1, Math.max(0, Math.floor(fx))), y: Math.min(H - 1, Math.max(0, Math.floor(fy))) };
  }
  /** The EXE's pointer, drawn here: its cel in the game's colours now (made again when it or they change), at the ray
   *  plus where the game puts it against the pointer; none if the game has not drawn it of late or the ray is off. */
  function drawPointer() {
    // (over the whole back wall -- the game's own pointer parked outside its window meanwhile, nothing under it put
    // back over the screen; a click there nothing, as the original's pointer never got there: the user's)
    const P = gameHost.pointer, on = R.running && R.at && sharedPointer() && P?.cel;
    if (!on) { if (R.sprite) R.sprite.visible = false; return; }
    const c = P.cel, key = `${P.n}|${c.w}x${c.h}|${[...P.dac.subarray(0, 48)].join(',')}|${P.dac[765]}`;
    if (!R.sprite) {
      R.sprite = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, depthWrite: false, fog: false }));
      R.sprite.renderOrder = 6;
    }
    if (R.sprite.parent !== R.room) R.room.add(R.sprite);
    if (key !== R.spriteKey) {
      R.spriteKey = key;
      const cv = document.createElement('canvas'); cv.width = c.w; cv.height = c.h;
      const g = cv.getContext('2d'), im = g.createImageData(c.w, c.h);
      for (let i = 0; i < c.w * c.h; i++) { const v = c.px[i]; if (!v) continue; for (let k = 0; k < 3; k++) im.data[i * 4 + k] = sixToEight(P.dac[v * 3 + k]); im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0);
      R.sprite.material.map?.dispose(); R.sprite.material.map = texOf(cv); R.sprite.material.needsUpdate = true;
    }
    const gp = R.wall.geometry.parameters, [y0, y1] = R.rows, sx = gp.width / W, sy = gp.height / (y1 - y0);
    // (where the ray puts it, by the game's own offset; cut at the wall's edges -- not over the side walls)
    // (the game's point the ray's plus its aim -- the Algenautomat's: its fingertips under the ray -- vga.js `host.aim`)
    // (on the game's pixels -- the point the game is given, rounded down: the Roboter's wire drawn there, the pen's
    // tip on it, not up to a pixel off between them, the user's)
    const left = R.at.x + gameHost.aim.dx + P.ox, top = R.at.y + gameHost.aim.dy + P.oy;
    const a = Math.max(left, 0), b = Math.min(left + c.w, W), t = Math.max(top, y0), u = Math.min(top + c.h, y1);
    if (b <= a || u <= t) { R.sprite.visible = false; return; }
    const map = R.sprite.material.map;
    map.repeat.set((b - a) / c.w, (u - t) / c.h); map.offset.set((a - left) / c.w, 1 - (u - top) / c.h);
    R.sprite.scale.set((b - a) * sx, (u - t) * sy, 1);
    R.sprite.position.set((a + b) / 2 * sx - gp.width / 2, R.wall.position.y + gp.height / 2 - ((t + u) / 2 - y0) * sy, R.wall.position.z + 0.01);
    R.sprite.visible = true;
  }
  /** Whether the game's pointer is the EXE's shared one -- drawn by the room (vga.js `host.pointer`, lately). */
  const sharedPointer = () => Boolean(gameHost.pointer && performance.now() - gameHost.pointer.t < 250);
  // (`R.mask` the buttons held: 1 the left, 2 the right -- the Schatten turns a piece with it; vga.js reads `button`)
  const send = (type, p, button = 0) => {
    if (!canvas || !p) return;
    const r = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new PointerEvent(type, { clientX: r.left + (p.x + 0.5) * r.width / W, clientY: r.top + (p.y + 0.5) * r.height / H,
      button, buttons: R.mask, pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: false, cancelable: true }));
  };

  return {
    get running() { return R.running; },
    /** The story's job on: the room is a job room (vr/main.js). */
    get story() { return R.story; },
    /** The job room left by its door: the game stopped, `DOOR` 1 -- the round not started (shared/engine.js jobDone);
     *  a games hall program's door its end, with what it has so far (Logical's levels won: its stop's `result`). */
    giveUp() { const s = R.story; if (!s) return; const sofar = R.stop?.result?.() ?? {}; halt(); setTimeout(() => s.done({ ...sofar, BREAK: 1, DOOR: 1 }), 0); },
    get canvas() { return canvas; },   // (tests: the game's own)
    /** A picture on the screen, the game over -- the U-boat's ride's station after it (vr/main.js rideOut): drawn over
     *  its canvas, the wall's texture told. */
    picture(img) { if (!canvas || !tex || !img) return; const g = canvas.getContext('2d'); g.drawImage(img, 0, 0, W, H); tex.needsUpdate = true; if (R.tall > 1) { gameHost.scroll = null; gameHost.backdrop = null; R.screenAt = H - (BAND[1] - BAND[0]); const m = R.mats?.back; if (m?.map) { m.map.dispose(); m.map = null; m.needsUpdate = true; m.color.set(0x141418); } } },   // (after a ride: on the floor, the ride's picture off the wall)
    get inside() { return Boolean(R.root); },
    get state() { const it = R.story ? { key: R.story.key, kind: R.story.program ? 'arcade' : 'job' } : R.list?.[R.i]; return { i: R.i, count: R.list?.length ?? 0, game: it?.key ?? null, kind: it?.kind ?? null, running: R.running, result: R.result, lv: R.lv, lvs: R.lvs, params: R.params ?? null, rows: R.rows, at: R.at, sprite: Boolean(R.sprite?.visible), paused: Boolean(R.paused), floor: R.mats?.floor.color.getHexString() ?? null,
      wall: !R.wall ? null : `${R.wall.material.map === tex && tex ? 'game' : R.wall.material.map && R.wall.material.map === R.oldTex ? 'old' : R.wall.material.map === infoTex && infoTex ? 'info' : 'none'}${R.wall.material.color.getHex() ? '' : ' black'}` }; },
    /** The room built for `root` (you at its origin looking along -z) in place of `view`, the picture's room in it --
     *  put away; the wall behind you (root's other children: the door's front) the game's colour too. No game yet:
     *  the back wall black -- seen so through the door as it opens (the games hall's picture there flashed: the user's). */
    show(root, view) {
      if (R.root === root) return;
      if (R.root) this.leave();
      R.root = root; R.view = view; R.box = view.userData.box; view.visible = false;
      R.front = [];
      for (const c of root.children) if (c !== view) c.traverse((o) => {
        if (!o.isMesh || !o.material?.color) return;
        const base = view.userData.sides?.wall, k = base ? Math.max(o.material.color.r, o.material.color.g, o.material.color.b) / Math.max(1e-3, base.r, base.g, base.b) : 1;
        R.front.push({ o, was: o.material, m: (o.material = o.material.clone()), k });   // (put back as it was: leave -- the front kept on its view, vr/main.js placeRoom)
      });
      R.rows = null; build(BAND); colours(null);
    },
    /** The room (show) and its game on -- as its door begins to open (the room seen through it the game's already:
     *  the user's), not again once in. `story` -- a job the story started (vr/main.js enterJob): { n, key, title,
     *  params, site, done(result) }, or a games hall program ({ program, key, title, sound, done }): played once, no
     *  list, no caption, no result screen. */
    async enter(root, view, { hold = false, story = null } = {}) {
      if (R.root === root && R.started) return;
      this.show(root, view);
      R.started = true; R.hold = hold; R.story = story; R.lv = 0; R.lvs = 1;
      R.list ??= await (R.listing ??= gameList());
      if (R.root !== root) return;
      start();
    },
    /** In through the door: the game held at its first picture (enter's `hold`) on from there, its song now, the
     *  page's tune off. */
    release() {
      if (!R.hold) return;
      R.hold = false; level(); quiet();
      if (R.running && !R.paused) gameHost.paused = false;
      if (pageMusic.wanted) pageMusic.refresh(true);
    },
    /** The games listed and their modules loaded ahead (the page's load): the first door opens on a game at once. */
    preload() { R.listing ??= gameList().then((l) => (R.list ??= l)); return R.listing; },
    leave() {
      halt();
      chipSound.hold(false);              // (a game left with the menu open: the driver let go)
      // (all of it freed, as build does -- its materials too, the grab's and the pointer's pictures; the door's front its
      // own materials back, the copies coloured for the game gone)
      if (R.room) { R.root.remove(R.room); R.room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
      for (const t of [R.grab?.material.map, R.sprite?.material.map]) t?.dispose();
      R.grab?.geometry.dispose(); R.grab?.material.dispose(); R.sprite?.geometry.dispose(); R.sprite?.material.dispose();
      for (const f of R.front ?? []) { f.m.dispose(); f.o.material = f.was; }
      if (R.view) R.view.visible = true;
      R.oldTex?.dispose(); R.oldTex = null; R.started = false; R.hold = false; R.story = null;
      R.root = null; R.view = null; R.room = null; R.wall = null; R.cap = null; R.mats = null; R.front = []; R.sprite = null; R.spriteKey = ''; R.at = null; R.grab = null; R.grabKey = '';
    },
    /** Each frame: the running game on the back wall, its edges on the walls; the caption a while after a switch. */
    tick() {
      const now = performance.now() / 1000;
      // (a tall room: the screen where the game's window is in its picture -- its top row `scroll` down from the ceiling)
      if (R.tall > 1 && R.wall) {
        if (gameHost.scroll !== null) R.screenAt = gameHost.scroll;
        R.wall.position.y = R.top - R.screen / 2 - (R.screenAt ?? 0) * R.screen / (R.rows[1] - R.rows[0]);
        backdrop();
      }
      // (the ray off the wall: the game's pointer parked on its bottom row, under the band the wall shows -- its own
      // drawing of it (the 7 that draw their own) not seen; the room's of the others not drawn: the user's. Not with the
      // whole screen on the wall (FULL, LOGICAL): its bottom row seen, the pointer there another shape -- it stays where
      // it was, the user's)
      // (the game's aim changed -- the Algenautomat's hand taken up or let go: its point sent again from where the ray is)
      const aimKey = `${gameHost.aim.dx},${gameHost.aim.dy}`;
      if (R.running && R.at && aimKey !== R.aimKey) send('pointermove', R.at);
      R.aimKey = aimKey;
      const whole = R.rows?.[0] === 0 && R.rows?.[1] === H;   // (the whole screen on the wall: FULL)
      if (R.running && !R.at && !R.held && !whole) { gameHost.park = true; try { send('pointermove', { x: R.lastX ?? W / 2, y: H - 1 }); } finally { gameHost.park = false; } }
      // (the new game's first picture, once its pointer is parked a few frames: it and its walls at once)
      if (R.pending === R.token && R.running && drew(canvas) && ++R.drawnFor > 3) {
        R.pending = null; tex.needsUpdate = true; onWall(); colours(canvas); if (R.paused) { R.kept = keep(); colours(null); } R.oldTex?.dispose(); R.oldTex = null;
        if (R.hold) gameHost.paused = true;   // (seen through the door: its first picture, held there till you are in)
      }
      // (the walls' colours taken once, from its first picture -- its pointer parked -- and kept: sampled as it played,
      // they changed as the pointer came near an edge, the user's)
      if (R.running && tex && !R.paused) tex.needsUpdate = true;
      if (R.paused) { if (R.sprite) R.sprite.visible = false; } else drawPointer();
      drawGrab();
      // (a few seconds after a switch; not over the words on the wall -- a result says it in its own last lines)
      if (R.cap) { const t = now - R.since, on = R.running && !R.story && t < GAMEROOM.shown; R.cap.material.opacity = !R.running || R.story ? 0 : on ? 1 : Math.max(0, 1 - (t - GAMEROOM.shown) / 0.5); R.cap.visible = R.cap.material.opacity > 0; }
      level();
    },
    /** The menu open (`on`) or shut: the game held -- its frames, its clock, its song (vga.js `host.paused`) -- and its
     *  wall black, nothing of it to study meanwhile (the user's). */
    pause(on) {
      on = Boolean(on && R.running);
      if (on === Boolean(R.paused)) return;
      R.paused = on; gameHost.paused = on || (R.hold && !R.pending);
      chipSound.hold(on);                 // (its song held where it is -- the page's driver: vr/chipsound.js)
      if (!on && pageMusic.wanted) level();   // (on where it was, at the volume now)
      if (R.wall) { R.wall.material.color.set(on ? 0x000000 : 0xffffff); R.wall.material.needsUpdate = true; }
      if (on) { R.kept ??= keep(); colours(null); } else if (R.kept) { restore(R.kept); R.kept = null; }
    },
    /** The game `i` (wrapped), started at the story's first round (the user's). */
    get list() { return R.list; },
    /** The story's job again, its next round -- `story` its values now (vr/main.js endJob): in the same room, at once. */
    next(story) { if (!R.started) return; R.story = story; R.lv = 0; R.lvs = 1; start(); },
    pick(i) { if (!R.list?.length) return; R.i = ((i % R.list.length) + R.list.length) % R.list.length; R.lv = 0; R.lvs = 1; start(); },
    step(d) { this.pick(R.i + d); },
    /** The story's round `d` up or down (kept within its rounds), started. */
    round(d) { const lv = Math.max(0, Math.min(R.lvs - 1, R.lv + d)); if (lv === R.lv) return; R.lv = lv; start(); },
    /** A key in the room: Ctrl+Left / Right the games, Ctrl+Up / Down the story's rounds; Enter a finished one again; while one runs the rest are its own
     *  but Escape.
     *  True: taken (not VR's). */
    key(e) {
      if (!R.root || e.key === 'Escape') return false;   // (Escape VR's: the menu -- vr/main.js)
      // (Ctrl+Right the next, Ctrl+Left the one before -- caught before the games: vr/main.js; Page Up / Down the games'
      // again: the Info-Assistent's pages, the user's)
      if (R.story) return R.running;   // (the story's job: no other game nor round, nothing after it)
      if (e.ctrlKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); this.step(e.key === 'ArrowRight' ? 1 : -1); return true; }
      if (e.ctrlKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); this.round(e.key === 'ArrowUp' ? 1 : -1); return true; }
      if (!R.running && e.key === 'Enter') { start(); return true; }
      return R.running;
    },
    /** The pointer: down on the back wall (true: the game's -- no look, no room click), moving, up. */
    // (on a result: its next round, the user's)
    // (the last round's result: a click starts nothing -- the keys do, as it says)
    // (a result: a click only after GAMEROOM.read seconds -- a click still meant for the game not taken as the next;
    // the keys at once. The user's)
    down(ray) { const p = pixel(ray); if (!p) return false; if (!R.running && R.story) return true; if (!R.running) { if (R.result !== null && performance.now() - (R.shownAt ?? 0) < GAMEROOM.read * 1000) return true; if (R.result !== null) { if (R.lv + 1 >= R.lvs) return true; R.lv += 1; } start(); return true; } R.held = true; R.at = p; R.lastX = p.x; R.mask |= 1; send('pointermove', p); send('pointerdown', p); return true; },
    move(ray) { if (!R.running) return; const p = pixel(ray); R.at = p; if (p) { R.lastX = p.x; send('pointermove', p); } },
    up(ray) { if (!R.held) return false; R.held = false; R.mask &= ~1; send('pointerup', pixel(ray) ?? { x: 0, y: 0 }); return true; },
    /** The right button pressed (`on`) or let go, the ray where it is (true: the game's). Pressed on the wall only;
     *  let go anywhere, at the game's last point off it. */
    right(ray, on) {
      if (!R.running || Boolean(R.mask & 2) === Boolean(on)) return false;
      const p = pixel(ray);
      if (on && !p) return false;
      if (p) { R.at = p; R.lastX = p.x; }
      if (on) R.mask |= 2; else R.mask &= ~2;
      send(on ? 'pointerdown' : 'pointerup', p ?? R.at ?? { x: R.lastX ?? W / 2, y: H - 1 }, 2);
      return true;
    },
    onScreen(ray) { return Boolean(pixel(ray)); },
    /** Whether the game takes the pointer where the ray is now -- over its window (vga.js `host.inWindow`). */
    get inGame() { return R.running && Boolean(R.at) && (gameHost.inWindow || sharedPointer()); },   // (the shared pointer the room's: the whole wall)
    /** (tests) The world point of game pixel x, y on the back wall. */
    pointOf(x, y) {
      if (!R.wall) return null;
      const g = R.wall.geometry.parameters, [y0, y1] = R.rows; R.wall.updateMatrixWorld(true);
      return R.wall.localToWorld(new THREE.Vector3((x + 0.5) / W * g.width - g.width / 2, g.height / 2 - (y + 0.5 - y0) / (y1 - y0) * g.height, 0));
    },
  };
}
