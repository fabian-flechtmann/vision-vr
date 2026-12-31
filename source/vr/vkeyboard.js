// A keyboard to point at, for a headset -- there is none to type on (the user's, 2026-12-31): a German layout in the
// game's font (shared/gamefont.js, the conversations' white sheet), bright frames on the dark blue of the menu, drawn on
// a canvas like the menu (vr/main.js drawMenu). vr/main.js shows it where the game takes typed keys -- a conversation
// asking a line (your name, a code word), the rooms that own the keyboard (`keyena 0`: the Kapelle's organ, the music
// shop), the Notizbuch -- and sends its keys through onKey as a real keyboard's.
import * as THREE from 'three';
import { drawText, widthOf } from '../shared/gamefont.js';
import { canvasTexture } from './textures.js';

const S = 6, U = 16, PAD = 4, GAP = 2;   // (canvas pixels a game pixel; a key's width, its gaps -- in game pixels)
const BACK = 'rgba(10, 22, 66, 0.92)', FRAME = '#f2f6ff';   // (vr/main.js MENU)
// (the rows: a key its label and what it sends; `w` its width in keys. Lower case, `shift` the upper -- the font has
// Ä Ö Ü ß ä ö ü, no backslash: the organ's highest note left to a real keyboard)
const ROWS = [
  [...'1234567890ß'].map((k) => ({ k })).concat([{ label: '<-', send: 'Backspace', w: 1.5 }]),
  [...'qwertzuiopü'].map((k) => ({ k })),
  [...'asdfghjklöä'].map((k) => ({ k })).concat([{ label: 'OK', send: 'Enter', w: 1.5 }]),
  [{ label: 'ABC', shift: true, w: 1.5 }].concat([...'yxcvbnm,.-'].map((k) => ({ k }))),
  [{ label: '', send: ' ', w: 7 }, { label: 'Fertig', send: 'Escape', w: 3, only: 'notebook' }],
];
const UPPER = { ß: '?', ',': ';', '.': ':', '-': '!', 1: '!', 2: '"', 3: '§', 4: '$', 5: '%', 6: '&', 7: '/', 8: '(', 9: ')', 0: '=' };

/** The keyboard: `mesh` (in the rig, placed by vr/main.js), `show(mode)` ('talk' | 'room' | 'notebook'), `hide()`,
 *  `at(ray)` the key a ray points at, `press(ray)` its key sent as `onKey` takes one (null: none hit), `hover(ray)`. */
export function makeKeyboard({ font, sheet }) {
  const wide = Math.max(...ROWS.map((r) => r.reduce((w, k) => w + (k.w ?? 1), 0)));
  const W = PAD * 2 + wide * U, H = PAD * 2 + ROWS.length * U;
  const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const tex = canvasTexture(c, { mag: 'nearest' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
  const M = 0.85;   // (m across: keys of about 6 cm, 75 cm off -- vr/main.js holdKeyboard; 0.62 at half a metre once, the user's: bigger)
  mesh.scale.set(M, (M * H) / W, 1); mesh.renderOrder = 54; mesh.visible = false; mesh.name = 'keyboard';
  const st = { mode: null, shift: false, lit: null, keys: [] };
  const labelOf = (key) => (key.k ? (st.shift ? UPPER[key.k] ?? key.k.toUpperCase() : key.k) : key.label);
  const draw = () => {
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
    g.fillStyle = BACK; g.fillRect(0, 0, W, H);
    st.keys = [];
    ROWS.forEach((row, r) => {
      const keys = row.filter((k) => !k.only || k.only === st.mode);
      const rowW = keys.reduce((w, k) => w + (k.w ?? 1), 0);
      let x = PAD + ((wide - rowW) * U) / 2;   // (each row in the middle)
      const y = PAD + r * U;
      for (const key of keys) {
        const w = (key.w ?? 1) * U, box = { x: x + GAP / 2, y: y + GAP / 2, w: w - GAP, h: U - GAP, key };
        st.keys.push(box);
        const on = st.lit === box.key || (key.shift && st.shift);
        if (on) { g.fillStyle = 'rgba(255, 255, 255, 0.22)'; g.fillRect(box.x, box.y, box.w, box.h); }
        g.strokeStyle = FRAME; g.lineWidth = 1; g.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);
        const t = labelOf(key);
        if (t && font && sheet) drawText(g, font, sheet, t, Math.round(box.x + box.w / 2 - widthOf(font, t) / 2), Math.round(box.y + box.h / 2 - 4));
        x += w;
      }
    });
    tex.needsUpdate = true;
  };
  const at = (ray) => {
    if (!mesh.visible) return null;
    const hit = ray.intersectObject(mesh)[0]; if (!hit?.uv) return null;
    const x = hit.uv.x * W, y = (1 - hit.uv.y) * H;
    return st.keys.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.key ?? (hit ? 'pad' : null);
  };
  return {
    mesh,
    get visible() { return mesh.visible; },
    get mode() { return st.mode; },
    show(mode) { if (mesh.visible && st.mode === mode) return; st.mode = mode; st.shift = false; st.lit = null; mesh.visible = true; draw(); },
    hide() { mesh.visible = false; st.mode = null; },
    /** Whether the ray is on the keyboard at all (a click there is the keyboard's, key or not). */
    on(ray) { return Boolean(at(ray)); },
    hover(ray) { const k = ray ? at(ray) : null, lit = k && k !== 'pad' ? k : null; if (lit !== st.lit) { st.lit = lit; draw(); } },
    /** The key pointed at, as a key event's `key` (Shift: its own, nothing sent); null off the keys. */
    press(ray) {
      const key = at(ray); if (!key || key === 'pad') return null;
      if (key.shift) { st.shift = !st.shift; draw(); return null; }
      const send = key.send ?? labelOf(key);
      if (key.k && st.shift) { st.shift = false; draw(); }   // (one capital, as a phone's)
      return send;
    },
  };
}
