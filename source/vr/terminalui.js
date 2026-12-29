// The info terminal's list in the Blender look: the floor's rooms -- its entries in the tower's
// directory (the lift's, tower.json `book`), sorted; the Blender scene's doors' names --
// six at a time on the orange screen, as infoterm.par's `xyinit 2` lists a floor (0EC8:620F: from
// (142, 45) of infoterm.pi, a line every 9 pixels, in `font 1 Gelb`); its buttons move through it
// as `xyhoch` / `xyrunter` (61E4, 62D5: the outer ones five lines, the inner ones one -- here no further
// than the last entry on the last line, not on to blank ones); a line
// clicked is picked (`xyAnklick`, 5C83) -- marked on the plan, at its entry's place (vr/terminalmap.js), clicked
// again not; the line looked at drawn white (`font 1 weiss`).
import * as THREE from 'three';
import { sharedImage, withImage } from './terminalmap.js';
import { layGlyphs } from '../shared/gamefont.js';
import { canvasTexture } from './textures.js';
import { sixToEight } from '../shared/vga.js';

const SCREEN = { x: 141, y: 44, w: 89, h: 57 };      // (infoterm.pi's screen, the list's ground)
const LINES = 6; const FROM = { x: 142, y: 45 }; const STEP = 9;

/** The list for the floor -- `book`, its directory entries ({ name, plan }), or else `graph`'s doors --
 *  on a canvas texture, from infoterm.pi (`pic`: its indexed pixels and palette, scenes' mega) and the
 *  font (`font`, its sheets `1gelb`, `1weiss`). */
export function terminalList(graph, pic, font, book = null) {
  const entries = book ? [...book] : [];
  const seen = new Set();
  if (!book) for (const [key, cell] of graph.cells) for (const d of [0, 1, 2, 3]) {
    const door = cell.doors[d];
    if (!door || door.stairs || !door.label || seen.has(door.label)) continue;
    seen.add(door.label);
    entries.push({ name: door.label, cell: key, gangx: cell.x + 1, gangy: cell.y });
  }
  entries.sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN.w; canvas.height = SCREEN.h;
  const ctx = canvas.getContext('2d');
  const texture = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' });
  // (the ground: infoterm.pi's screen, its own palette, 6-bit)
  const ground = ctx.createImageData(SCREEN.w, SCREEN.h);
  if (pic) {
    const px = pic.px ?? Uint8Array.from(atob(pic.p), (ch) => ch.charCodeAt(0));   // (from the mega pack: its bytes; the JSON's: base64)
    for (let y = 0; y < SCREEN.h; y++) for (let x = 0; x < SCREEN.w; x++) {
      const i = px[(SCREEN.y + y) * pic.w + SCREEN.x + x]; const o = (y * SCREEN.w + x) * 4;
      for (let c = 0; c < 3; c++) ground.data[o + c] = sixToEight(pic.palette[i * 3 + c]);
      ground.data[o + 3] = 255;
    }
  }
  const sheets = {};
  const load = (name) => new Promise((ok) => {
    const url = `../assets/game/${font.sheets[name]}`, im = sharedImage(url);   // (fetched at load: vr/terminalmap.js preloadImages)
    if (im.complete && !im.naturalWidth) { ok(); return; }
    withImage(url, (img) => {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      sheets[name] = x.getImageData(0, 0, c.width, c.height);
      ok();
    });
    im.addEventListener('error', ok, { once: true });
  });
  const state = { top: 0, picked: -1, over: -1 };
  // (a line, its glyphs' pixels: the lit ones and the darker border round them, as the original's)
  const text = (out, sheet, line, x, y) => layGlyphs(font, line, x, font.widths1, ([gx, gy, , gh], x0, gw) => {
    for (let yy = 0; yy < gh; yy++) for (let xx = 0; xx < gw; xx++) {
      const k = ((gy + yy) * sheet.width + gx + xx) * 4;
      if (sheet.data[k + 3] === 0) continue;
      const X = x0 + xx; const Y = y + yy;
      if (X < 0 || Y < 0 || X >= SCREEN.w || Y >= SCREEN.h) continue;
      const o = (Y * SCREEN.w + X) * 4;
      out.data[o] = sheet.data[k]; out.data[o + 1] = sheet.data[k + 1]; out.data[o + 2] = sheet.data[k + 2]; out.data[o + 3] = 255;
    }
  });

  const draw = () => {
    const out = new ImageData(new Uint8ClampedArray(ground.data), SCREEN.w, SCREEN.h);
    for (let k = 0; k < LINES; k++) {
      const n = state.top + k; const e = entries[n];
      const sheet = sheets[n === state.over ? '1weiss' : '1gelb'];
      if (e && sheet) text(out, sheet, e.name, FROM.x - SCREEN.x, FROM.y - SCREEN.y + STEP * k);
    }
    ctx.putImageData(out, 0, 0);
    texture.needsUpdate = true;
  };
  draw();
  Promise.all([load('1gelb'), load('1weiss')]).then(draw);
  const lineAt = (uv) => {
    const line = Math.floor(((1 - uv.y) * SCREEN.h + SCREEN.y - FROM.y) / STEP);
    return line >= 0 && line < LINES && entries[state.top + line] ? state.top + line : -1;
  };
  return {
    texture, entries,
    get picked() { return entries[state.picked] || null; },
    /** Button k (0..3: up five, up one, down one, down five) -- no further down than the last entry on
     *  the last line (the original's on to it alone at the top, the rest blank). */
    button(k) {
      const last = Math.max(0, entries.length - LINES);
      state.top = Math.max(0, Math.min(last, state.top + [-5, -1, 1, 5][k]));
      draw();
    },
    /** The screen clicked at uv (its own, 0..1 up): the line there picked -- or, picked, not. */
    click(uv) {
      const n = lineAt(uv);
      if (n < 0) return;
      state.picked = state.picked === n ? -1 : n;
    },
    /** Back as it was first shown: at the top, nothing picked (you left the terminal's cell). */
    reset() {
      if (state.top === 0 && state.picked === -1 && state.over === -1) return;
      state.top = 0; state.picked = -1; state.over = -1;
      draw();
    },
    /** The screen looked at, at uv (null: not): that line white. */
    look(uv) {
      const n = uv ? lineAt(uv) : -1;
      if (n === state.over) return;
      state.over = n;
      draw();
    },
  };
}
