// A conversation in VR: the original's dialogue screen as a panel in front of you, in the direction of whom you talk
// to (the user's) -- as the game draws it over the picture (rows 32..199): their hi-res picture top right (`face_frz`,
// at 160/33), the line they say top left on the view itself (from 5/42, 149 px wide, 10 a line), your answers in the
// black band under it (flush left at 2, 12 a line; white, the one under the pointer yellow), all in the game's font
// (`zsatz.blk`, scenes.json font; web/app.js drawLine, layoutAnswers, drawText). A choice clicked, the conversation
// goes on (the workbench's own engine: shared/conversation.js, its rules, gates and effects on the game state).

import { tintPixels } from './hourtint.js';
import * as THREE from 'three';
import { Conversation } from '../shared/conversation.js';
import { hintVariable } from '../shared/maxhints.js';
import { substituteVars, accentOf, rolledR, rToL } from '../shared/varref.js';
import { layLine, writtenAt, wrapSaid, wrapAnswer } from '../shared/writer.js';
import { loadImage } from '../shared/images.js';
import { widthOf, drawText } from '../shared/gamefont.js';
import { canvasTexture } from './textures.js';
// (conversations whose last line waits for a click, not closed by itself: Rita's -- DialogueView tick, the user's)
const HOLD = /^rita\//;

export const DIALOGUE = {
  at: 2.2,             // m in front of you, where there is no edge to stand in
  high: 2.5,           // m: the panel's height, its bottom on the floor (the user's); as wide as its pixels want then --
                       // 320 x 168 (rows 32..199), each 1.2 times as high as wide: 3.97 m
  scale: 4,            // the canvas's pixels a game pixel
  closer: 1,           // m: from the edge toward you (the user's)
};
const WIDE = DIALOGUE.high * 320 / (168 * 1.2);


/** A pool of talk (`exec dialog who gang` -- the corridors' --, `random` -- the rooms'), as ROCK.EXE draws from it
 *  (0D4D:1147; web/app.js drawFromPool, its port): `stufe`, clamped to 1..7 (else 1), picks the range of files --
 *  `random` 0-12, 13-21, 22-28, 29-36, 37-40, 41-46, 42-48 at stage 7; `gang` 0-12, 13-26, 27-38, 39-46, 47-53, 54-58,
 *  55-60 (DS:03C1, DS:03C9) -- and `random$` / `gang$` count each file heard, a character apiece. From stage 2 on, one
 *  time in three the first never-heard file of an earlier stage, if there is one; else from a random file of the range
 *  the least-heard one from there on, drawn again if it is the one taken last time. Its count goes up by one.
 *  Changed from the original (the user's: Stufe 5's few talks in a loop once every earlier one was heard): every file
 *  unlocked -- the range's and all before it -- drawn at random, weighted by how often heard, 1 / (1 + heard)^2 (never
 *  1, once 1/4, twice 1/9: the new ones first), not the one taken last time; the counts as before. web/app.js keeps
 *  the original's. */
export function poolKey(pool, state, dialogues, rnd = (n) => Math.floor(Math.random() * n)) {
  const gang = pool === 'gang';
  let stage = Number(state.get('stufe')) || 0;
  if (stage < 1 || stage > 7) stage = 1;
  const tops = gang ? [-1, 12, 26, 38, 46, 53, 58, 60] : [-1, 12, 21, 28, 36, 40, 46, 48];
  const high = tops[stage];
  const exists = (i) => Boolean(dialogues[`${pool}/${String(i).padStart(2, '0')}`]);
  const marks = [...String(state.get(`${pool}$`) || '').padEnd(high + 1, '0')];
  const last = (poolKey.last ||= {});
  // (every file unlocked, 0 .. the range's last, weighted by how often heard -- not the one taken last time, unless it
  // is the only one)
  const heard = (i) => Math.max(0, marks[i].charCodeAt(0) - 48), weight = (i) => 1 / (1 + heard(i)) ** 2;
  let pool0 = []; for (let i = 0; i <= high; i++) if (exists(i)) pool0.push(i);
  if (pool0.length > 1) pool0 = pool0.filter((i) => i !== last[pool]);
  if (!pool0.length) return null;
  const total = pool0.reduce((t, i) => t + weight(i), 0);
  let at = (rnd(1 << 30) / (1 << 30)) * total, pick = pool0[pool0.length - 1];
  for (const i of pool0) { at -= weight(i); if (at < 0) { pick = i; break; } }
  last[pool] = pick;
  const first = marks[pick] === '0';
  marks[pick] = String.fromCharCode(marks[pick].charCodeAt(0) + 1);
  state.set(`${pool}$`, marks.join(''));
  if (first && allHeard(state, dialogues)) poolKey.onAllHeard?.();   // (the last one never heard: Plaudertasche -- vr/main.js)
  return `${pool}/${String(pick).padStart(2, '0')}`;
}

/** Whether every talk of both pools -- the corridors' `gang`, the rooms' `random` -- has been heard at least once: its
 *  mark in `gang$` / `random$` past '0' (a mark without its file not counted). */
export function allHeard(state, dialogues) {
  return ['gang', 'random'].every((pool) => {
    const marks = String(state.get(`${pool}$`) || '');
    for (let i = 0; i < 61; i++) if (dialogues[`${pool}/${String(i).padStart(2, '0')}`] && (marks[i] ?? '0') === '0') return false;
    return true;
  });
}

const CHARS = '../assets/png/ROCKDATA/chars/';   // (the faces and their moving parts: scenes.json faces' files)
const PASSWORDS = new Set(['putz$', 'multi$']);   // (typed answers that are passwords: their spaces dropped -- type)
const BAND_TOP = 145;                    // (the answers' band from row 145: 0D4D:00F0 [3C20])
const ANSWER_X = 2;                      // (flush left: x 2 in the workbench's DOSBox capture of Max's quiz)
/** Their line laid out on the picture (shared/writer.js: wrapped as the writer does, at 149 pixels, its paragraphs `\` a
 *  pause and a gap; `ticks` the mouth's step) -- web/app.js saidLines. Blank: nothing. */
export function saidLines(font, text, ticks = 11, accent = null) {
  const wrap = (p) => wrapSaid(p, 149, (l) => widthOf(font, l)).map((l) => (accent === 'zeng' ? rToL(l) : l));   // (Zeng's L: after the measuring)
  return layLine(String(text).trim() ? String(text).split('\\').map(wrap) : [], { ticks });
}

/** The answer under the pointer: the white sheet with its white yellow -- the font's yellow (255, 226, 36) -- and its
 *  grey edges a yellow as bright as their grey (a lighter yellow for the light grey). The font's own yellow sheet's
 *  edges brighter on the black than the grey: the letters looked bolder, as if they jumped; grey left grey looked
 *  unchanged at the edges -- the user's. */
function yellowed(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  const Y = [255, 226, 36], lumY = 0.2126 * Y[0] + 0.7152 * Y[1] + 0.0722 * Y[2];
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3] || p[i] !== p[i + 1] || p[i] !== p[i + 2] || !p[i]) continue;   // (its greys and white; black and clear as they are)
    const k = p[i] > 200 ? 1 : p[i] / lumY;
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, Math.round(Y[c] * k));
  }
  g.putImageData(d, 0, 0);
  return c;
}

export class DialogueView {
  /** `font` scenes.json's (its glyphs; its white and yellow sheets loaded now). */
  constructor(font) {
    const S = DIALOGUE.scale;
    this.font = font;
    this.sheets = {};
    for (const c of ['white', 'yellow']) loadImage(`../assets/game/${font.sheets[c]}`).then((im) => { this.sheets[c] = im; if (c === 'white') this.sheets.hot = yellowed(im); });
    this.faces = new Map();            // src -> image (loaded with the page: vr/main.js)
    this.canvas = document.createElement('canvas'); this.canvas.width = 320 * S; this.canvas.height = 168 * S;
    this.tex = canvasTexture(this.canvas);
    // (in the transparent pass, drawn last: over the corridor, its glass and marker too)
    const m = new THREE.MeshBasicMaterial({ map: this.tex, side: THREE.DoubleSide, transparent: true });   // (depth-tested: the floor hides what reaches into it -- the user's)
    this.plane = new THREE.PlaneGeometry(WIDE, DIALOGUE.high);
    this.mesh = new THREE.Mesh(this.plane, m);
    this.mesh.renderOrder = 20; this.mesh.visible = false;
    this.conv = null; this.rows = []; this.hot = null; this.top = BAND_TOP;
  }

  /** A face's picture loaded (at the page's load). */
  async preload(src) { if (src && !this.faces.has(src)) this.faces.set(src, await loadImage(src).catch(() => null)); }
  /** A face's moving parts loaded too: its mouth's frames (`sprech`), its eyes' (`auge`) -- scenes.json faces. */
  async preloadFace(f) { await Promise.all([f?.face, ...(f?.sprech?.files ?? []), ...(f?.auge?.files ?? [])].filter(Boolean).map((x) => this.preload(CHARS + x))); }

  /** Begin: `key` the conversation (`who/name`), `face` the picture's src, `faceAt` its scenes.json entry (where it
   *  sits, its mouth, its eyes), `state` { get, set }, `from` your eye, `at` the middle of the edge of your cell it stands
   *  on and `toward` the way out over it (all THREE.Vector3): the panel across it, DIALOGUE.closer nearer you,
   *  DIALOGUE.high tall, its bottom on the floor (`floor` its height). */
  async open({ dialogues, key, label = null, face, faceAt = null, who = null, state, from, at, toward, floor = 0, mirror = false, screen = false, restore = null }) {   // (restore: a Conversation's snapshot -- a game loaded mid-conversation)
    await this.preload(face);
    await this.preloadFace(faceAt);
    this.face = this.faces.get(face) ?? null;
    this.faceAt = faceAt;                   // (where its cut-out sits on the screen: scenes.json faces' x, y -- Celal's 174, 46)
    this.accent = accentOf(who);            // (the speaker word's speech: Oleg's rolled R, Zeng's L -- shared/varref.js)
    this.mirror = mirror;                   // (`exec dialog !who name m`: the portrait on the left, mirrored -- 0D4D:039E)
    this.screen = screen;                   // (on a screen -- `2e-tuer2`: the portrait halved into it, web/app.js SCREEN)
    this.state = state;
    // (`^name:label` the speaker's other files; `^..\random\help11:go` another's -- web/app.js: else the jump not found,
    // its line shown as it is written)
    const fileKey = (name) => {
      const parts = String(name).split(/[\\/]+/).filter((x) => x && x !== '..'), file = parts[parts.length - 1];
      return parts.length > 1 ? `${parts[parts.length - 2]}/${file}` : `${(this.conv?.key ?? key).split('/')[0]}/${file}`;
    };
    this.conv = new Conversation({ dialogues, key, state, fileKey });
    if (restore) { this.conv.restore(restore); this.line = null; } else this.conv.start(label);
    this.told();
    const d = toward.clone().setY(0).normalize(), far = Math.max(0.5, Math.hypot(at.x - from.x, at.z - from.z));
    this.mesh.position.set(at.x, floor + DIALOGUE.high / 2, at.z).addScaledVector(d, -Math.min(DIALOGUE.closer, far - 0.5));
    this.mesh.rotation.set(0, Math.atan2(-d.x, -d.z), 0);
    this.mesh.scale.setScalar(1);            // (a room's on its picture: scaled, over the floor -- vr/main.js talkOnPicture)
    if (this.mesh.geometry !== this.plane) this.mesh.geometry = this.plane;   // (a panorama's: on its arc -- talkOnPicture)
    this.mesh.material.depthTest = true; this.mesh.renderOrder = 0;
    this.mesh.visible = true;
    this.hot = null; this.top = BAND_TOP;   // (each conversation's band from row 145 again: 0D4D:00F0)
    const now = performance.now();
    this.line = null; this.blink = now + 1500; this.mouth = { step: -1, frame: 0 }; this.drawn = null;
    this.draw(now);
  }

  /** `@vorname$` and the like, what the state holds, as the game's writers fill them in (shared/varref.js substituteVars:
   *  a number in two digits at least -- 0 "00" -- a space before punctuation dropped; `@maxtipp$` ours, Max's hint,
   *  shared/maxhints.js). */
  sub(text) {
    return substituteVars(text, (n) => this.state.get(n), (n) => hintVariable(n, (k) => this.state.get(k)));
  }

  /** Each frame: drawn again only if something moved -- the line written on, the mouth, the eyes (web/app.js drawArt). */
  tick(now = performance.now()) {
    if (!this.mesh.visible || !this.conv) return;
    const sig = this.state3(now).sig;
    if (sig !== this.drawn) this.draw(now);
    // (over on their line, nothing for you to say: closed by itself, as ROCK.EXE's -- 0D4D:0F37 returns at once, the
    // line held only while the writer's 0BB7:18DE lets the mouth and eyes run 30 steps, then 10 retraces: some 4.9 s at
    // the usual 11 ticks a step; not before it is written out. A click on its "..." sooner. The user's: no click needed)
    // (Rita's not: her lines -- a job's terms, its time -- held till you click; her desk's clock starts once her talk is
    // closed (its script's `set kurzeit` after it: shared/courier.js), the reading not counted -- the user's)
    const c = this.conv, L = this.line;
    if (c.ended && c.why === 'no options' && L && L.npc === c.npc && !HOLD.test(c.rulesKey ?? c.key ?? '') && !HOLD.test(c.key ?? '')) {
      const TICK = 1000 / 70, ticks = this.faceAt?.sprech?.ticks || 11;
      if (now >= Math.max(L.t0 + (30 * ticks + 10) * TICK, L.t0 + L.ms + 500)) { this.close(); this.onEnd?.(); }
    }
  }

  /** Where the line, the mouth and the eyes are at `now` (web/app.js drawFace, drawLine): the line written out at 8 lines a
   *  second (shared/writer.js, a paragraph's pause in it), its mouth moving as long -- `sprech` a random frame every `ticks` retraces (mode Z, 0BB7:0DB2) -- the eyes
   *  through their frames, then the pause their header asks (`W R s` s seconds, else a random 1..s + 1: 0BB7:0CD0). */
  state3(now) {
    const c = this.conv, f = this.faceAt, TICK = 1000 / 70;
    if (this.line?.npc !== c.npc) {
      // (its text filled in once, as the line changes -- not every frame)
      const text = c.npc?.text && !String(c.npc.text).trim().startsWith('^') ? this.sub(this.accent === 'oleg' ? rolledR(c.npc.text) : c.npc.text) : '';   // (a jump not a line: web/app.js)
      this.top = BAND_TOP;   // (the band down again with each line of theirs -- risen only as far as these answers need: a band kept up from an earlier turn cut the last of a long line, Erika's tenth, the user's; changed from the original, which keeps it up)
      // (a blank line -- fifty begin so -- nothing written: the writer goes over its spaces, no letter, no mouth --
      // 0BB7:1145..11FE -- the hold after it as any line's; its paragraphs, `\`, a pause and a gap: shared/writer.js)
      const laid = saidLines(this.font, text, f?.sprech?.ticks || 11, this.accent);
      this.line = { npc: c.npc, ...laid, t0: now, revealed: !laid.lines.length };
      this.line.talkUntil = this.line.revealed ? 0 : now + laid.ms;
    }
    const L = this.line, w = L.revealed ? { shown: L.total, talking: false } : writtenAt(L, now - L.t0), shown = w.shown;
    let mouth = -1;
    if (f?.sprech && w.talking && now < L.talkUntil) {
      const step = Math.floor(now / ((f.sprech.ticks || 11) * TICK));
      if (this.mouth.step !== step) { this.mouth.step = step; this.mouth.frame = Math.floor(Math.random() * f.sprech.files.length); }
      mouth = this.mouth.frame;
    }
    let eyes = -1;
    if (f?.auge) {
      const a = f.auge, frameMs = (a.ticks || 7) * TICK;
      if (now > this.blink + frameMs * a.frames) {
        const sec = a.seconds || 3;
        this.blink = now + (a.end === 'W' ? (a.wait === 'R' ? sec * 1000 : 1000 + Math.random() * sec * 1000) : 0);
      }
      if (now >= this.blink) eyes = Math.min(a.frames - 1, Math.floor((now - this.blink) / frameMs));
    }
    const blink = Math.floor(now / 500) % 2 === 0, typed = this.asking ? `${this.typed.text}|${blink}` : '';
    return { shown, writing: shown < L.total, mouth, eyes, blink, sig: `${shown}|${mouth}|${eyes}|${this.hot}|${this.top}|${typed}` };
  }

  /** The portrait put together at its full size: the face, its mouth's frame, its eyes' -- each at its place on the
   *  screen less the face's (web/app.js drawFace: halved for a screen after). */
  portrait(mouth, eyes) {
    const f = this.faceAt, face = this.face;
    if (!face) return null;
    const pc = (this.pc ??= document.createElement('canvas'));
    if (pc.width !== face.width || pc.height !== face.height) { pc.width = face.width; pc.height = face.height; }
    const g = pc.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, pc.width, pc.height); g.drawImage(face, 0, 0);
    const fx = f?.x ?? 160, fy = f?.y ?? 33, part = (a, k) => { const im = a && k >= 0 && this.faces.get(CHARS + a.files[k]); if (im) g.drawImage(im, a.x - fx, a.y - fy); };
    part(f?.sprech, mouth); part(f?.auge, eyes);
    // (in a room tinted by the hour -- its `.pic` picture: the original's whole palette so -- the face too: `tintNow()`
    // vr/main.js's, [r, g, b] percent; its words not, the original's in its loader's colours, 248..255)
    const t = this.tintNow?.();
    if (t && t.some((v) => Math.round(v) !== 100)) { const d = g.getImageData(0, 0, pc.width, pc.height); tintPixels(d.data, t.map((v) => Math.round(v))); g.putImageData(d, 0, 0); }
    return pc;
  }

  /** Drawn in game pixels, scaled up square: the face, their line on it, the black band and the answers. */
  draw(now = performance.now()) {
    const S = DIALOGUE.scale, c = this.conv, font = this.font, st = this.state3(now);
    // (the answers laid out first, as the original's (0BB7:02FD..0604): flush left, wrapped at the screen's width at the
    // last space, a wrapped line 8 rows below the one before (2 of its 4-row steps), the next answer 12 (3); then
    // the band (0D4D:0C14): from row 145, or -- the answers higher than the 55 rows under it -- from 200 less their
    // height, over the picture; the original's never back down while the conversation lasts -- ours down again with
    // each line of theirs (state3). No smaller font, no scrolling)
    const ask = this.asking;
    const options = c.ended ? [{ slot: null, text: '...' }] : ask ? [{ slot: c.options[0].slot, typed: true }] : c.silent ? [{ slot: c.options[0].slot, text: '...' }] : c.options;   // (going on, or over: "..." -- the workbench's)
    const laid = []; let u = 0;
    for (const o of options) { const lines = o.typed ? [this.typed.text] : wrapAnswer(this.sub(o.text) || '...', 320 - ANSWER_X, (l) => widthOf(font, l)), at = u; u += 2 * (lines.length - 1) + 3; laid.push({ o, lines, at, to: u }); }
    if (u * 4 > 200 - this.top) this.top = 200 - u * 4;
    const g = this.canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
    // (the portrait a cut-out where the game puts it -- its foot on the band, row 144 -- on the right; mirrored, its
    // pixel x at 319 - x (008D:137E), on the left, the line's column on the right then, 160 further (0BB7:10DD); on a
    // screen halved: web/app.js drawFace)
    const fx = this.faceAt?.x ?? 160, fy = this.faceAt?.y ?? 33, pc = this.portrait(st.mouth, st.eyes);
    if (pc && this.screen) {
      // (on a screen -- a door's intercom, the lift's videophone: halved the way the game does it (0BB7:0CB6 -> 16C8):
      // only the rows at an even screen y, in them every other pixel, at (76 + x / 2, 27 + y / 2), cut to the screen)
      const sy = fy & 1, w = pc.width, h = pc.height, src = pc.getContext('2d').getImageData(0, 0, w, h).data;
      const half = (this.half ??= document.createElement('canvas')); half.width = Math.ceil(w / 2); half.height = Math.ceil((h - sy) / 2);
      const hg = half.getContext('2d'), out = hg.createImageData(half.width, half.height);
      for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) { const i = ((sy + 2 * y) * w + 2 * x) * 4, o = (y * out.width + x) * 4; for (let k = 0; k < 4; k++) out.data[o + k] = src[i + k]; }
      hg.putImageData(out, 0, 0);
      g.save(); g.beginPath(); g.rect(154, 41 - 32, 80, 52); g.clip();
      g.drawImage(half, 76 + (fx >> 1), 27 + ((fy + sy) >> 1) - 32);
      g.restore();
    } else if (pc && this.mirror) { g.save(); g.scale(-1, 1); g.drawImage(pc, fx - 320, fy - 32); g.restore(); }
    else if (pc) g.drawImage(pc, fx, fy - 32);
    // (black from row 144, the picture's end -- on the original's screen that row is black too, though the band is
    // from 145 -- or from the band's top, risen)
    const { white, yellow } = this.sheets;
    // (their line on the picture, written out letter by letter, 8 lines a second (web/app.js) -- before the band: a band
    // risen over the picture covers what of it is under it, as the original's, not the answers mixed into it)
    if (white) {
      let left = st.shown;
      this.line.lines.forEach(({ text: l, y }) => { if (left <= 0) return; drawText(g, font, white, l.slice(0, left), this.mirror && !this.screen ? 165 : 5, 42 - 32 + y); left -= l.length; });
    }
    const black = Math.min(this.top, 144);
    g.fillStyle = '#000'; g.fillRect(0, black - 32, 320, 200 - black);
    this.rows = [];
    if (white && yellow) {
      // (the answers once their line is all there: web/app.js)
      const y = (n) => this.top - 32 + n * 4;   // (the panel's rows: the screen's from 32)
      if (!st.writing) for (const { o, lines, at, to } of laid) {
        const i = this.rows.length;
        // (a line to type: what is typed, white, the font's bar blinking after it in yellow -- web/app.js drawAnswers)
        if (o.typed) { const x = drawText(g, font, white, lines[0], ANSWER_X, y(at) + 1); if (st.blink) drawText(g, font, yellow, '|', x, y(at) + 1); }
        else lines.forEach((l, k) => drawText(g, font, this.hot === i ? this.sheets.hot ?? yellow : white, l, ANSWER_X, y(at + 2 * k) + 1));   // (a row under the band's top: 146 in the capture)
        this.rows.push({ y0: y(at), y1: y(to), slot: o.slot });   // (its rows, for the pointer: the original's 3C5F table, 4 rows a step)
      }
    }
    this.drawn = st.sig;
    this.tex.needsUpdate = true;
  }

  /** The answer a ray (THREE.Raycaster) points at: its index, or -1. */
  rowAt(ray) {
    const h = this.mesh.visible && ray.intersectObject(this.mesh)[0];
    if (!h?.uv) return -1;
    const y = (1 - h.uv.y) * 168;
    return this.rows.findIndex((r) => y >= r.y0 && y < r.y1);
  }

  /** The pointer moved: the answer under it yellow. */
  hover(ray) { const i = this.rowAt(ray); if (i !== (this.hot ?? -1)) { this.hot = i < 0 ? null : i; this.draw(); } }

  /** The variable a line to type asks for (`@vorname$`: shared/conversation.js asks), or null -- its typing begun empty
   *  for each such turn (`multi$`, the switch rooms' scratch, held a "-" before the Silizian's code word: web/app.js). */
  get asking() {
    const c = this.conv, v = c && !c.ended ? c.asks : null;
    if (!v) return null;
    if (this.typed?.turn !== c.options) this.typed = { turn: c.options, text: '' };
    return v;
  }
  /** A key typed (KeyboardEvent.key) while it asks: a letter of the game's font -- not its markers, `@` the
   *  variables', `#` `^` the scripts', the bar, the block -- as long as the line holds (VR's: one line, under the
   *  pointer's width); Backspace one off; Enter says it -- the variable set to it, the first answer taken, as the
   *  workbench's (web/app.js renderDialogue). True if it was taken; 'end' once that closed the conversation. */
  type(key) {
    if (!this.asking) return false;
    if (this.writing) this.reveal();   // (their line still being written: all of it at once, as a click -- the key taken too)
    const T = this.typed;
    if (key === 'Backspace') T.text = T.text.slice(0, -1);
    else if (key === 'Enter') {
      // (a password -- `putz$` Armin's ALIENSLIME, `multi$` the Silizian's INTERFACE and TUORESAL, all one word -- without
      // its spaces and in capitals, as the scripts all take it: "ALIEN SLIME", "AlienSlime", "tuoresal" taken; changed
      // from the original, which compares it as typed, a few spellings each -- the user's. Names and the job keep theirs)
      const text = PASSWORDS.has(String(this.asking).toLowerCase()) ? T.text.replace(/\s+/g, '').toUpperCase() : T.text.trim();
      if (!text) return true;
      this.state.set(this.asking, text);
      return this.say(this.conv.options[0].slot) ?? true;
    } else if (key.length === 1 && key !== ' ' ? this.font.glyphs[key] && !'@#^|█'.includes(key) : key === ' ') {
      if (key === ' ' && (!T.text || T.text.endsWith(' '))) return true;
      if (widthOf(this.font, `${T.text}${key}|`) > 320 - ANSWER_X) return true;
      T.text += key;
    } else return false;
    this.draw();
    return true;
  }

  /** Their line still being written. */
  get writing() { return Boolean(this.line && !this.line.revealed && this.state3(performance.now()).writing); }
  /** All of their line at once, the mouth still (a click while it is written: web/app.js). */
  reveal() { if (!this.line) return; this.line.revealed = true; this.line.talkUntil = performance.now(); this.draw(); }

  /** A click (a ray): a choice -- the conversation goes on; 'end' once it is over and closed, else null. */
  click(ray) {
    // (a click while their line is still being written: all of it at once, the mouth still -- web/app.js)
    if (this.writing) { if (ray.intersectObject(this.mesh)[0]) this.reveal(); return null; }
    const i = this.rowAt(ray);
    if (i < 0) return null;
    if (this.conv.ended) { this.close(); return 'end'; }
    if (this.asking) return this.type('Enter') === 'end' ? 'end' : null;   // (the line to type clicked: said, if anything is typed)
    return this.say(this.rows[i].slot);
  }

  /** Answer number `n` (1, 2, ...) by its key, as a click on its row -- the line still being written all of it first, the
   *  "..." going on with 1; 'end' once it is over and closed, else null (the user's). */
  answerKey(n) {
    if (this.writing) { this.reveal(); return null; }
    const row = this.rows[n - 1];
    if (!row || this.asking) return null;
    if (this.conv.ended) { this.close(); return 'end'; }
    return this.say(row.slot);
  }

  /** Answer `slot` said: the conversation on; 'end' once it is over and closed, else null. */
  say(slot) {
    this.conv.pick(slot);
    this.told();
    // (over on your own line -- "Nichts, danke", a goodbye: nothing more to read, closed at once, no "..." -- the
    // user's; over on theirs, the "..." to click once it is read)
    if (this.conv.ended && this.conv.why === 'no reply') { this.close(); return 'end'; }
    this.draw();
    return null;
  }

  close() { this.mesh.visible = false; this.conv = null; }
  /** The line they say now, told (`onLine(key, node)` -- vr/main.js: an achievement on a line, Loretta's "pünktlich"). */
  told() { const c = this.conv; if (c?.npc) this.onLine?.(c.npc.key ?? c.key, c.npc.node); }
}
