// The lift's panel as its script draws it (aufzug.par, run by vr/roomscript.js): the original's screen band, rows
// 32..144, 320 x 112 -- what each run draws is left on it, as on the original's screen: `pic grafix\infolift.pi` the
// panel itself, each `big` animation's frames over what is there, never erased (a screen closed is its animation played
// back to the panel's own pixels), `wr` / `vwr` texts in the font set. vr/baked.js paints it onto the panel's face.
//
// Timing as the workbench's (web/app.js roomViewNow): the `big`s queued till a `wait` (or the run's end), then played
// one after another, the last queued first, each backwards (the loader stores them last first), `!` forwards; a frame
// every `ticks` retraces (70 Hz). A click while a run still plays is not taken -- ROCK.EXE runs a script to its end
// before it reads the mouse again.
//
// The lift's own commands for the tower and the ride (docs/format.md "The lift's own commands"; web/app.js roomViewNow
// and drawLayers): `xinit` keeps the indicator's column, `xsektor` the badge of the shaft the lift reaches and on E10..24
// the Erlebniswelt in the screen, `xwriteetage` the indicator, `xaufab` the ride -- their doings on the state in
// liftCommand, as the script runs; `fx` the lift's sounds, each till the next on its channel.
//
// What is not drawn here: `i_hand`, the hand putting the card in and taking it out -- in VR your own card does that
// (vr/main.js liftCard), the animation left on its frame with the card in. The lists (`xy...`), the newspaper (`xz...`),
// `megaani` not yet. The Telefonbuch: a name clicked called, the keypad's number dialled (`xyAnklick`, `xywaehlen`).
import { drawText, wrapText, widthOf } from '../shared/gamefont.js';
import { evaluateCondition } from '../shared/engine.js';
import { TICK_MS } from '../shared/vga.js';
import { sectorShaft, dirEntries, newsLayout, newsWidths, NEWS_INDENT } from '../shared/liftlists.js';
/** Whether a condition holds in the state `get` reads (the lists' and the Zeitung's: shared/liftlists.js). */
export const holdsIn = (get) => (c) => Boolean(evaluateCondition(c, { handler: 'init', keys: new Set(), get }));
import { tintPixels } from './hourtint.js';
import { CP437_PRINTABLE } from '../shared/cp437.js';
import { loadImage } from '../shared/images.js';

const ROW0 = 32, ROWS = 112, TICK = TICK_MS;   // (a retrace: shared/vga.js)
// (a soft hyphen not written; the directory's backtick -- `Käpt`n Sensible` -- an apostrophe, the font having no glyph
// for it: a question mark otherwise, the user's; as the terminals have it, vr/terminalmap.js)
const readable = (t) => String(t ?? '').replace(/\u00ad/g, '').replace(/`/g, "'");
/** The six buttons' animations (aufzug.par hot1..6): frame 0 lit, 1 pressed, 2 up. */
const BUTTONS = ['i_mx_p', 'i_tl_p', 'i_ap_p', 'i_eb_p', 'i_da_p', 'i_ne_p'];
/** The lift's x-commands' doings on the state, as the script runs them (RoomScript xcommand): the state they found
 *  kept on their trace entry (`at`, for the panel); `xsektor` leaves its shaft in GANGX1 (0EC8:5967; 0 none) and, the
 *  Erlebniswelt shown, `elo` 1 (1808); `xwriteetage` the target dot's height in TOM4 (1398), the tower's clicks' base. */
export function liftCommand(scenes, book = null) {
  // (the list on the yellow screen -- its mode, its top line -- as the script's commands leave it: xyinit, xyhoch,
  // xyrunter, xyanklick, xydisplay (0EC8:620F, 61E4, 62D5, 5C83, 6187 -- web/app.js roomViewNow))
  let dir = null, zeit = null;   // (the list; the Zeitung: its layout, its top line)
  const big = (arg) => ({ op: 'big', args: [arg], source: `big ${arg}` });
  return (op, args, st, eng) => {
    const e = eng.trace[eng.trace.length - 1], v = (n) => Number(st.get(n)) || 0, get = (n) => st.get(n);
    // (what is typed on the keypad now, for `exec`'s `elo1` 3: shared/engine.js, 0EC8:0D66)
    eng.phoneTyped ??= () => (dir?.keypad ? dir.typed || '' : '');
    let result;
    // (a call (21E1, web/app.js): the screen it is on opened first -- `i_tele4`, `i_tele3`, `!i_gelb`, the keypad's
    // `!i_tele` if it is up, `wait` -- then the Com-Code's handler's ring (shared/engine.js addPhones: `exec dialog !who
    // 2telefda`, or `2telefweg` when they are out), held in the command; after it `elo1` 2, the script's own
    // post-call branch's)
    const call = (code) => {
      const phone = eng.rooms?.aufzug?.phones?.find((p) => String(p.code) === String(code));
      if (!phone) return undefined;
      const open = [big('ani\\i_tele4'), big('ani\\i_tele3'), big('!ani\\i_gelb'), ...(v('elo1') === 1 ? [big('!ani\\i_tele')] : []), { op: 'wait', args: [], source: 'wait' }];
      return { inline: [...open, ...phone.ring], thenSet: { elo1: 2 } };   // (as data: a game saved during the call keeps it -- shared/engine.js applyThenSet)
    };
    const at = { etage: v('etage'), etage1: v('etage1'), gangx1: v('gangx1'), elo1: v('elo1'), elo: v('elo'), open: String(st.get('aussteig$') ?? '') };
    if (e) e.at = at;
    if (op === 'xsektor') {
      at.found = sectorShaft(scenes?.tower, at.etage1, at.gangx1, args[0]);
      st.set('gangx1', at.found || 0);
      if (at.etage >= 10 && at.etage <= 24 && !at.elo && ((at.elo1 === 1 && at.etage1 === at.etage) || Number(args[0]) === 99)) st.set('elo', 1);
    } else if (op === 'xwriteetage') st.set('tom4', Math.max(35, 113 - 2 * at.etage1));
    else if (op === 'xyinit') {
      const m = Number(args[0]) || 1;
      dir = { mode: m === 4 ? 3 : m, top: 0, hidden: false, keypad: m === 4 };
    } else if (dir && op === 'xydisplay') {
      const n = args.length ? Number(args[0]) : 1;
      if (n === 1) dir.hidden = false; if (n === 2) dir.keypad = true; if (n === 3) dir.hidden = true;
      at.draw = n === 1;   // (1 draws it again; 0, 2, 3 nothing)
    } else if (dir && (op === 'xyhoch' || op === 'xyrunter')) {
      // (a line up or down -- five near the button's outer edge)
      const n = dirEntries(book, dir.mode, at.etage, get, scenes?.font, holdsIn(get)).length, mx = v('mausx');
      if (op === 'xyhoch' && dir.top > 0) dir.top -= mx < 164 && dir.top > 5 ? 5 : 1;
      if (op === 'xyrunter' && dir.top < n - 1) dir.top += mx >= 208 && dir.top < n - 5 ? 5 : 1;
      dir.top = Math.max(0, Math.min(Math.max(0, n - 1), dir.top));
    } else if (dir && op === 'xyanklick') {
      // (a line clicked: on the floor's plan its place marked; on the tower the directory's entry's floor; in the
      // Telefonbuch the one on it called -- or, `# Nummer wählen`, the keypad brought up, `elo1` 1 (612F, 613B))
      const book3 = dir.mode === 3, line = Math.min(book3 ? 3 : 5, Math.floor((v('mausy') - 45) / (book3 ? 20 : 9)));
      const entry = line >= 0 && line < (book3 ? 3 : 6) ? dirEntries(book, dir.mode, at.etage, get, scenes?.font, holdsIn(get))[dir.top + line] : null;
      if (entry && dir.mode !== 3) at.mark = { entry, mode: dir.mode };
      if (entry && dir.mode === 3) {
        if (String(entry.name).startsWith('#')) { dir.keypad = true; dir.typed = ''; dir.note = null; st.set('elo1', 1); result = { inline: [big('ani\\i_tele')] }; }
        else result = call(entry.code);
      }
    } else if (dir && op === 'xywaehlen') {
      // (the keypad, 6321 -- web/app.js: 0..3 in its first row of 15-pixel keys from x 156, then delete and 4..6, then
      // dial and 7..9; up to 13 digits; delete with nothing typed back to the list (`elo1` 0); dialled, the number
      // looked up among the Telefonbuch's entries (234B) and called -- or "Kein Anschluß", the number cleared under it)
      const x = v('mausx'), y = v('mausy');
      let key = null;
      dir.typed ??= ''; dir.note = null;
      if (y >= 49 && y <= 60 && x >= 156 && x <= 215) key = String(Math.floor((x - 156) / 15));
      else if (y >= 61 && y <= 72) key = x >= 156 && x <= 170 ? 'del' : x >= 171 && x <= 215 ? String(Math.floor((x - 171) / 15) + 4) : null;
      else if (y >= 73 && y <= 85) key = x >= 156 && x <= 170 ? 'dial' : x >= 171 && x <= 215 ? String(Math.floor((x - 171) / 15) + 7) : null;
      if (key === 'del' && !dir.typed) st.set('elo1', 0);
      else if (key === 'del') dir.typed = dir.typed.slice(0, -1);
      else if (key === 'dial') {
        const n = /^\d+$/.test(dir.typed) ? Number(dir.typed) : 0;
        // (among every record, not the ones the list shows: xyinit indexes them all (0EC8:6250..62AA), 234B searches
        // that -- McClone's secret number, 4862, unlisted (`phone` 0), Tom's to dial at Stufe 4: "Kein Anschluß" here
        // before, the story stuck -- the user's)
        const hit = n > 0 && (book ?? []).find((d) => Number(d.code) === n);
        dir.typed = '';
        if (hit) result = call(hit.code); else if (n > 0) dir.note = 'Kein Anschluß';
      } else if (key !== null && dir.typed.length < 13) dir.typed += key;
      at.typed = true;
    }
    if (dir) at.dir = { ...dir, entries: dirEntries(book, dir.mode, at.etage, get, scenes?.font, holdsIn(get)) };   // (as it stands now, for the panel)
    if (op === 'xzinit') {
      // (the Zeitung of your Stufe, its paragraphs by the game's state -- web/app.js: newsLayout(stufe))
      const laid = newsLayout(scenes, v('stufe'), holdsIn(get));
      zeit = laid ? { laid, top: 0 } : null;
      at.zeit = zeit && { ...zeit };
    } else if (zeit && (op === 'xzhoch' || op === 'xzrunter')) {
      // (a line, or eight on the buttons' outer halves (31C0, 31D9); at the top, up draws nothing again)
      const d = op === 'xzhoch' ? (v('mausy') < 62 ? -8 : -1) : (v('mausy') > 111 ? 8 : 1);
      if (!(d < 0 && zeit.top === 0)) {
        let top = Math.max(0, zeit.top + d);
        if (zeit.laid.count >= 10) top = Math.min(top, zeit.laid.count - 10);
        zeit = { laid: zeit.laid, top };
        at.zeit = { ...zeit };
      }
    }
    return result;
  };
}
const load = (src) => loadImage(src, { orNull: true });
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** `n` steps, one every `ms`, on the clock: each animation frame the step the time is at drawn (`draw(k)`, k 0..n-1,
 *  each once, in order, a late frame's skipped ones too) -- not a timer a step, which drifts and bunches against the
 *  display's frames (the Erlebniswelt's scroll in the lift's window came uneven, the user's). False if cut (`alive`). */
function stepped(n, ms, draw, alive, paint, now = () => performance.now()) {   // (now: the clock it steps by -- the game's, held while the menu is open)
  return new Promise((ok) => {
    const t0 = now(); let k = 0;
    const tick = () => {
      if (!alive()) { ok(false); return; }
      const el = now() - t0, want = Math.min(n, Math.floor(el / ms) + 1);
      if (k < want) { while (k < want) draw(k++); paint(); }   // (the panel painted once a frame)
      if (el >= n * ms) { ok(true); return; }                  // (done when its last step's time is over)
      requestAnimationFrame(tick);
    };
    tick();
  });
}

export class LiftScreen {
  /** `scenes` scenes.json; `draw()` the panel painted again, `button(hot, dir)` a button's face moving, 'in' or 'out'. */
  constructor(scenes, { draw = () => {}, button = () => {} } = {}) {
    this.scenes = scenes; this.button = button;
    this.screen = document.createElement('canvas'); this.screen.width = 320; this.screen.height = ROWS;   // (what the script drew)
    this.g = this.screen.getContext('2d');
    // (the panel shown: the screen and over it what `pr` wrote -- till the next click, as the workbench's (web/app.js:
    // `view.text`), not drawn into the screen)
    this.canvas = document.createElement('canvas'); this.canvas.width = 320; this.canvas.height = ROWS;
    this.text = null;
    this.draw = () => {
      const o = this.canvas.getContext('2d'); o.clearRect(0, 0, 320, ROWS); o.drawImage(this.screen, 0, 0);
      if (this.text) this.say(o, this.text);
      draw();
    };
    this.frames = new Map(); this.sheets = new Map(); this.tower = new Map();
    this.wait = sleep;                   // (its waits; the VR page's on the game's session -- vr/main.js, shared/tasks.js)
    this.now = () => performance.now();  // (the clock its steps go by: the VR page's the session's, stopped while paused)
    this.busy = false; this.run = 0; this.column = null; this.strip = 0;
    // (all at the page's load: the panel, the lift's animations -- those coloured by its palette -- and the fonts)
    const A = scenes?.anims ?? {}, F = scenes?.font;
    this.ready = Promise.all([
      load('../assets/png/ROCKDATA/grafix/infolift_pi.png').then((im) => { this.base = im; }),
      ...Object.entries(A).filter(([, a]) => /^infolift\./.test(a.palette_from ?? ''))
        .map(([n, a]) => Promise.all(a.files.map((f) => load(`../assets/game/${f}`))).then((ims) => this.frames.set(n, ims))),
      ...Object.entries(F?.sheets ?? {}).map(([k, f]) => load(`../assets/game/${f}`).then((im) => this.sheets.set(k, im))),
      // (the tower's: the badges, the Erlebniswelt round the shafts and its four strips -- web/app.js)
      ...Object.entries(scenes?.tower?.badges ?? {}).map(([k, b]) => load(`../assets/game/${b.png}`).then((im) => this.tower.set(`badge:${k}`, im))),
      ...(scenes?.tower?.pano ? [load(`../assets/game/${scenes.tower.pano}`).then((im) => this.tower.set('pano', im))] : []),
      ...Object.entries(scenes?.tower?.strips ?? {}).map(([k, f]) => load(`../assets/game/${f}`).then((im) => this.tower.set(`strip:${k}`, im))),
      // (the Zeitung's pictures, newspics.gra)
      ...Object.entries(scenes?.news?.pictures ?? {}).map(([k, p]) => load(`../assets/game/${p.png}`).then((im) => this.tower.set(`news:${k}`, im))),
      // (the floors' plans the Ebene shows: scenes.json plans, `levelmap`)
      ...Object.entries(scenes?.plans?.levelmap ?? {}).map(([k, p]) => load(`../assets/game/${p.png}`).then((im) => this.tower.set(`plan:levelmap:${k}`, im))),
    ]).then(() => this.rest());
  }

  /** The panel as it stands when you come in, its INIT played: the panel, the menu's and the hand's animations on their
   *  first frames (the six buttons, the card in its reader) -- and as it is left when you go. */
  rest() {
    this.run += 1; this.busy = false; this.stopBlink(); this.marked = false; this.spill = null; this.dropHints(); this.plan = null; this.lastBadge = null; this.lastFloors = null; this.text = null; this.win = null;
    this.picture();
    for (const n of ['i_hand', 'i_menu', 'i_menu1']) this.frame(n, 0);
    this.draw();
  }

  picture() { this.g.fillStyle = '#000'; this.g.fillRect(0, 0, 320, ROWS); if (this.base) this.g.drawImage(this.base, 0, ROW0, 320, ROWS, 0, 0, 320, ROWS); }

  frame(stem, k) {
    const a = this.scenes?.anims?.[stem], im = this.frames.get(stem)?.[k];
    if (a && im) this.g.drawImage(im, a.x, a.y - ROW0);
  }

  /** A run's steps (RoomScript outcome's) played onto the panel; resolves true when done, false when the run is cut
   *  (rest, another run). */
  async play(steps, { instant = false } = {}) {
    await this.ready;
    const run = ++this.run, queue = [];
    this.stopBlink();   // (a marked entry blinks till the next input: 0EC8:60DB)
    // (`instant`: drawn at once, no waits and no sounds -- each animation its last frame, the ride none: the lift's INIT,
    // its panel as it stands then -- the user's)
    if (instant) { this.instant = true; try { return await this.playSteps(steps, run, queue); } finally { this.instant = false; } }
    return this.playSteps(steps, run, queue);
  }

  async playSteps(steps, run, queue) {
    this.busy = true;
    const drain = async () => { while (queue.length && run === this.run) await this.anim(queue.pop(), run); };
    for (let i = 0; i < (steps ?? []).length; i++) {
      const st = steps[i];
      if (run !== this.run) return false;   // (cut: false, as at the end -- undefined read as played to its end, `done !== false`)
      if (st.big) { this.dropHints(); queue.push(st.big); }   // (a picture over the panel: the hints under it gone with it)
      else if ('fx' in st && !this.instant) {
        // (`fx n ch` as the game plays it: the page's FXDRIVER, the effect on its voice over `rfjobmus` -- the ride's
        // `fx 31` after the click on 5 going up, on 10 going down (the hi-hat, in rhythm mode); `fx 99` its voice off.
        // vr/main.js chipFx)
        this.fx?.(st.fx, st.ch);
      }
      // (`song`: the script's own tune, in its order -- the jingle after Elo's call about the robot, after Max's
      // about the puzzle: vr/main.js scriptTune)
      else if ('tune' in st) { if (!this.instant) await this.tune?.(st); }
      else if (st.x) { await drain(); await this.x(st.x, run); }
      // (`megaani ani\maxplo.gra maxplo. 1 37 0 32 7 1 0`: Max's explosion after his call about the puzzle -- each cel over
      // what is there at (x, y) plus its own, one every `ticks` retraces, never erased (web/app.js megaLayer): vr/main.js
      // liftMega, the rooms' banks)
      else if (st.mega) { await drain(); if (!this.instant) await this.mega?.(st.mega, () => run === this.run); }
      else if ('wait' in st) { await drain(); if (st.wait && !this.instant) await this.wait(st.wait * TICK); }
      else if (st.write) { await drain(); this.write(st.write); this.draw(); }
      else if ('backdrop' in st && st.backdrop === 'infolift.pi') { this.dropHints(); this.picture(); this.draw(); }
      else if (st.plan) { await drain(); this.dropHints(); this.drawPlan(st.plan); this.draw(); }
    }
    await drain();
    if (run === this.run) this.busy = false;
    return run === this.run;   // (played to its end)
  }

  /** A `big` animation, frame by frame: backwards, `forwards` (`!`) as stored. A button's: its face in or out with it. */
  async anim({ stem, forwards }, run) {
    const a = this.scenes?.anims?.[stem], ims = this.frames.get(stem);
    if (!a || !ims) return;
    if (stem === 'i_hand') { this.frame(stem, 0); this.draw(); return; }   // (the card: your own -- left in)
    const b = BUTTONS.indexOf(stem);
    if (b >= 0) this.button(b + 1, forwards ? 'out' : 'in');
    const order = ims.map((_, k) => k); if (!forwards) order.reverse();
    // (the marked screen's area drawn over -- another screen, the map again: what the mark covered back first, its name's
    // end past the picture gone with it -- keepUnder)
    if (this.spill) { const t = this.spill.area, im0 = ims[0];
      if (!t || (a.x < t[0] + t[2] && a.x + im0.width > t[0] && a.y < t[1] + t[3] && a.y + im0.height > t[1])) this.unspill(); }
    if (this.instant) { this.frame(stem, order[order.length - 1]); this.draw(); return; }
    for (const k of order) {
      if (run !== this.run) return;
      this.frame(stem, k); this.draw();
      await this.wait(Math.max(1, a.ticks || 5) * TICK);
    }
  }

  /** What `pr` wrote (web/app.js): centred at the picture's foot, `#` a line's end, each centred, 10 apart, the block
   *  centred on y 126 (0EC8:20C1, 216E) -- in the white font. */
  say(o, text) {
    const F = this.scenes?.font, im = this.sheets.get('white'); if (!F || !im) return;
    const lines = wrapText(F, readable(String(text).replace(/#/g, '\n')), 300).slice(0, 6);
    // (centred on row 122; `below`: its first line on 122, the rest under it -- Max's hint under his "Außer Betrieb.",
    // vr/main.js liftPlay)
    const top = this.textBelow ? 122 : 122 - 5 * (lines.length - 1);
    lines.forEach((line, k) => drawText(o, F, im, line, Math.round(160 - widthOf(F, line) / 2), top + 10 * k - ROW0));
  }
  /** The Erlebniswelt's picture in the window -- its panorama, the ride's strips -- tinted by the hour as the original does
   *  them (0EC8:17E3, 5156 -> 70C4: vr/hourtint.js), `tintNow()` the page's, [r, g, b] percent: a copy made once a tint (a
   *  whole percent), kept till it changes. */
  tinted(key, im) {
    const t = (this.tintNow?.() ?? [100, 100, 100]).map((v) => Math.round(v));
    if (!im || t.every((v) => v === 100)) return im;
    this.tints ??= new Map();
    const k = t.join(','), had = this.tints.get(key);
    if (had?.k === k && had.src === im) return had.c;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height); tintPixels(d.data, t); g.putImageData(d, 0, 0);
    this.tints.set(key, { k, src: im, c });
    return c;
  }
  /** The window (74 x 50 at (156, 43)) drawn from the Erlebniswelt's picture `key` ('pano', 'strip:k'), its column `x`
   *  (round past 640: the panorama) and row `row`, tinted by the hour now -- and remembered, with what it left there:
   *  retint. */
  windowFrom(key, x, row) {
    const im = this.tinted(key, this.tower.get(key)); if (!im) return;
    const g = this.g, first = Math.min(74, im.width - x), y = 43 - ROW0;
    g.drawImage(im, x, row, first, 50, 156, y, first, 50);
    if (first < 74) g.drawImage(im, 0, row, 74 - first, 50, 156 + first, y, 74 - first, 50);
    this.win = { key, x, row, k: this.tintKey(), snap: g.getImageData(156, y, 74, 50).data };
  }
  tintKey() { return (this.tintNow?.() ?? [100, 100, 100]).map((v) => Math.round(v)).join(','); }
  /** Each frame: the hour's tint changed while you stand in the lift -- its window drawn again in the new one (the
   *  original tints it only as it draws it; the user's). Only if what is there is still what it drew: anything over it
   *  since -- the window shut, the panel's own pictures -- and it is left alone, forgotten. */
  retint() {
    const w = this.win; if (!w) return;
    const k = this.tintKey(); if (k === w.k) return;
    const now = this.g.getImageData(156, 43 - ROW0, 74, 50).data;
    for (let i = 0; i < now.length; i++) if (now[i] !== w.snap[i]) { this.win = null; return; }
    this.windowFrom(w.key, w.x, w.row); this.draw();
  }
  /** `pr`'s text over the panel (null: none); `below`: its first line where a single one stands, the rest under it. */
  setText(text, { below = false } = {}) { this.text = text || null; this.textBelow = below; this.draw(); }

  /** An x-command: what it draws, as the original's (`at` the state it found). */
  async x({ op, args, at }, run) {
    const T = this.scenes?.tower, g = this.g;
    if (!at && op !== 'xinit') return;
    if (op === 'xinit') {
      // (the indicator's column, x 62..91, y 25..136 -- in the band from 32: restored by each xwriteetage -- from x 58
      // here: a number of 22..24, 27, 32..34, 37, 42..44 starts at 61, its glyphs' dark edge left behind there on each
      // step, a trail going up -- the user's)
      this.column = g.getImageData(58, 0, 34, 137 - ROW0);
    } else if (op === 'xsektor') {
      const b = T?.badges?.[{ 20: 'grn', 40: 'blu', 60: 'yel', 80: 'red' }[at.found] ?? 'nix'], im = this.tower.get(`badge:${{ 20: 'grn', 40: 'blu', 60: 'yel', 80: 'red' }[at.found] ?? 'nix'}`);
      if (b && im) { g.drawImage(im, b.x, b.y - ROW0); this.lastBadge = [im, b.x, b.y - ROW0]; }
      this.draw();
      // (E10..24, the window open on this floor or `xsektor 99`: the Erlebniswelt in the screen, 74 x 50 at (156, 43), from
      // the floor's row and column shaft * 160 + 42 -- shafts 40 and 80 swapped; a new one scrolled there two columns a
      // retrace, on round to one or two shafts on, back to the one before: 0EC8:14D4, 19DE / 1A71)
      const ninety = Number(args[0]) === 99, pano = this.tower.get('pano');   // (by the hour: tinted -- windowFrom)
      // (and, VR's (the user's), arrived by a ride from outside the band, the window not opened (elo1 2): it too -- the
      // view moving to the shaft the sector button chose, as the cabin does; the original leaves it as the ride's strip)
      if (pano && at.etage >= 10 && at.etage <= 24 && (((at.elo1 === 1 || at.elo1 === 2) && at.etage1 === at.etage) || ninety)) {
        const swap = (k) => (k === 1 ? 3 : k === 3 ? 1 : k), index = (x) => { const k = Math.floor(x / 20) - 1; return k >= 0 && k <= 3 ? swap(k) : 0; };
        const a = index(at.gangx1), b = ninety ? a : index(at.found ?? at.gangx1), row = T.stripRows?.[at.etage] ?? 0;
        const cols = [a * 160 + 42];
        if (a !== b) {
          const on = (b > a && b - a <= 2) || (a > b && a - b >= 2), to = on ? b * 160 + 44 : b * 160 + 40;
          for (let x = cols[0]; cols.length < 400;) { x = on ? (x + 2) % 640 : (x === 0 ? 638 : x - 2); if (x === to) break; cols.push(x); }
        }
        const show = (x) => this.windowFrom('pano', x, row);
        if (cols.length === 1) { show(cols[0]); this.draw(); }
        else await stepped(cols.length, TICK, (k) => show(cols[k]), () => run === this.run, () => this.draw(), this.now);
      }
    } else if (op === 'xwriteetage') {
      // (another floor picked: a name marked on the tower gone first, as for a ride -- the indicator's column alone
      // restored cut it, the rest of it left in pieces, the user's)
      this.unmark();
      this.floors(at.etage, at.etage1, at.open); this.draw();
    } else if (op === 'xaufab') {
      // (an entry marked on the tower (mark, the lift's directory): the tower drawn again first, as for the next mark --
      // the ride restores only the indicator's column (1281), the name and "Level N" past it stayed on the tower, the
      // user's; the original's likely too, its column the same)
      this.unmark();
      await this.ride(at, args, run);
    } else if (/^xy(init|hoch|runter)$/.test(op) || (op === 'xydisplay' && at.draw)) {
      this.list(at.dir); this.draw();
    } else if (op === 'xyanklick' && at.mark) {
      this.mark(at.mark, at.etage); this.draw();
    } else if (op === 'xywaehlen' && at.typed && at.dir?.keypad) {
      this.typed(at.dir); this.draw();
    } else if (/^xz(init|hoch|runter)$/.test(op) && at.zeit) {
      this.news(at.zeit); this.draw();
    }
  }

  /** The Zeitung's window as 2442 draws it (web/app.js drawNews): from line `top`, nine lines from y 90 of its buffer
   *  (the nine before read for pictures reaching down into them), on its grey, at (13, 43), 200 x 90. */
  news(z) {
    const F = this.scenes?.font, N = this.scenes?.news, g = this.g;
    const sheets = { 0: this.sheets.get('0schwarz'), 1: this.sheets.get('1schwarz') };
    if (!F || !N || !sheets[0] || !sheets[1]) return;
    const W = newsWidths(F), { out } = z.laid;
    let y, pos = 0;
    if (z.top > 9) { for (let k = 0; k < z.top - 9; k += 1) pos = out.indexOf('\r', pos) + 1; y = 0; } else y = (9 - z.top) * 10;
    g.save(); g.beginPath(); g.rect(13, 43 - ROW0, 200, 90); g.clip();
    const bg = N.background || [198, 198, 198];
    g.fillStyle = `rgb(${bg.join(',')})`; g.fillRect(13, 43 - ROW0, 200, 90);
    const X = (x) => 13 + x, Y = (yy) => 43 + yy - 90 - ROW0;
    let x = 0, t = 0;
    while (y < 180 && pos < out.length) {
      const ch = out[pos++];
      if (ch === '\r') { y += 10; x = 0; }
      else if (ch === '~') {
        let name = '';
        while (pos < out.length && out.charCodeAt(pos) < 0x7f && out[pos] !== '\r') name += out[pos++];
        const left = name.endsWith('L'), key = name.slice(0, -1).toUpperCase(), pic = N.pictures?.[key], im = this.tower.get(`news:${key}`);
        if (pic && im) g.drawImage(im, X(left ? 0 : 200 - pic.w), Y(y));
      } else if (ch === 'ⁿ') t = 1;
      else if (ch === '²') t = 0;
      else if (ch === 'ß' || (ch >= ' ' && ch <= '\x7f') || CP437_PRINTABLE.includes(ch) || ch === NEWS_INDENT) {
        if (y > 89 && ch !== ' ' && ch !== NEWS_INDENT) {
          const gl = F.glyphs[ch] || F.glyphs[ch.toUpperCase()] || F.glyphs['?'];
          if (gl) { const gw = t === 1 ? (F.widths1[ch] ?? gl[2]) : gl[2]; g.drawImage(sheets[t], gl[0], gl[1], gw, gl[3], X(x), Y(y), gw, gl[3]); }
        }
        x += W[t](ch) - 1;
      }
    }
    g.restore();
  }

  /** A floor's plan (`megaani ... levelmap.gra lev. etage`): its picture at (x, y) and its own offset -- kept, to draw
   *  it again under a new mark. */
  drawPlan({ bank, n, x, y }) {
    const p = this.scenes?.plans?.[bank]?.[n], im = this.tower.get(`plan:${bank}:${n}`);
    if (!p || !im) return;
    this.g.drawImage(im, x + p.x, y + p.y - ROW0);
    this.plan = { bank, n, x, y };
  }

  /** The list on the yellow screen (web/app.js drawLayers' directory): its screen first (i_gelb, open), then six lines
   *  of 9 rows from (142, 45) -- the Telefonbuch three of 20, each its number under it -- in font 1's yellow. */
  list(dir) {
    if (!dir || dir.hidden || (dir.keypad && dir.mode === 3)) return;
    this.frame('i_gelb', 0);
    const F = this.scenes?.font, sh = this.sheets.get('1gelb'); if (!F || !sh) return;
    const book = dir.mode === 3;
    dir.entries.slice(dir.top, dir.top + (book ? 3 : 6)).forEach((d, k) => {
      const y = (book ? 44 + 20 * k : 45 + 9 * k) - ROW0;
      drawText(this.g, F, sh, readable(d.name), 142, y, F.widths1);
      if (book && d.code) drawText(this.g, F, sh, String(d.code), 142, y + 9, F.widths1);
    });
  }

  /** The keypad's number box (6321, web/app.js drawLayers): the keypad as it stands open (`i_tele`'s first frame) --
   *  what was typed before gone -- then the number typed, or "Kein Anschluß", centred at x 186, y 89, in font 1's
   *  yellow. */
  typed(dir) {
    this.frame('i_tele', 0);
    const F = this.scenes?.font, sh = this.sheets.get('1gelb'), line = readable(dir.note || dir.typed || '');
    if (!F || !sh || !line) return;
    drawText(this.g, F, sh, line, 186 - Math.floor(widthOf(F, line, F.widths1) / 2), 89 - ROW0, F.widths1);
  }

  /** An entry marked (0EC8:5F4C, 5D6D): on the floor's plan at its place -- its name and "Level N <sector>" under it,
   *  right-aligned past x 90, in font 2 (the LCD's); on the tower (the lift's directory) at its floor; and a dot at it,
   *  font 0's over font 2's and back every 20 retraces till the next input (2055, 2013). The plan drawn again first:
   *  the last mark gone. */
  mark({ entry: e, mode }, etage) {
    this.clearHints();
    const F = this.scenes?.font, lcd = this.sheets.get('2:infolift'), zero = this.sheets.get('0:infolift'); if (!F || !lcd || !zero) return;
    const w1 = F.widths1, width = (l) => widthOf(F, l, w1);
    const sector = (p) => { const dx = p.x - 76, dy = p.y - 87; return Math.abs(dx) < Math.abs(dy) ? (dy < 0 ? ' grün' : ' gelb') : (dx > 0 ? ' rot' : ' blau'); };
    let x, y, lines;
    if (mode === 2 && e.plan) {
      if (this.plan) { this.frame('i_ebnpln', 0); this.drawPlan(this.plan); }
      x = e.plan.x - 1; y = e.plan.y - 6; lines = [readable(e.name), readable(`Level ${e.etage ?? etage}${sector(e.plan)}`)];
      this.keepUnder(x, y, lines.map((l) => [x < 90 ? x : x - width(l), width(l)]), 'i_ebnpln');
      lines.forEach((l, k) => drawText(this.g, F, lcd, l, x < 90 ? x : x - width(l), y + 9 * (k + 1) - ROW0, w1));
      this.planMark = true;
    } else if (mode === 1) {
      // (the tower drawn again first -- its picture, the indicator as it stands: the last mark gone)
      this.frame('i_aufpln', 0); if (this.lastBadge) this.g.drawImage(...this.lastBadge); if (this.lastFloors) this.floors(...this.lastFloors);
      // (on the tower: x from the record's own byte, scaled past 16 (5D91..5E88), y its floor's)
      let u = e.unknown ?? 0;
      if (u >= 0x11 && u <= 0x19) u = Math.trunc((u * 8) / 10); else if (u >= 0x1a && u <= 0x25) u = Math.trunc((u * 6) / 10); else if (u >= 0x26 && u <= 0x2a) u = Math.trunc((u * 5) / 10);
      x = 0x49 - u; y = 113 - 2 * e.etage;
      const two = [readable(e.name), readable(`Level ${e.etage}${e.plan ? sector(e.plan) : ''}`)];
      this.keepUnder(x, y, two.map((l) => [x, width(l)]), 'i_aufpln');
      for (const [k, l] of two.entries()) drawText(this.g, F, lcd, l, x, y + 9 * (k + 1) - ROW0, w1);
      this.marked = true;
    } else return;
    const dots = [() => drawText(this.g, F, zero, '.', x, y - 1 - ROW0), () => drawText(this.g, F, lcd, '.', x, y - ROW0, w1)];
    let flip = false;
    const blink = () => { (flip ? [...dots].reverse() : dots).forEach((d) => d()); flip = !flip; this.draw(); };
    blink(); this.blinkJob = setInterval(blink, 20 * TICK);
  }
  stopBlink() { if (this.blinkJob) { clearInterval(this.blinkJob); this.blinkJob = null; } }
  /** A name marked on the tower (mark, mode 1) taken off: the tower drawn again, its badge and indicator as they stand. */
  unmark() { if (!this.marked) return; this.stopBlink(); this.unspill(); this.frame('i_aufpln', 0); if (this.lastBadge) this.g.drawImage(...this.lastBadge); if (this.lastFloors) this.floors(...this.lastFloors); this.marked = false; this.draw(); }
  /** What a mark will cover -- its dot at (x, y), its lines [left, width] under it -- kept, to be put back (unspill): a
   *  long name past its screen's picture (`stem`, the tower's or the floor's plan), on the panel by the screen, which
   *  nothing draws again -- "Argenta Silberblick"'s end on the tower; on the plan names left-aligned short of x 90 out
   *  past its right, and closing the map left them -- the user's. All of it kept, put back before anything is drawn there. */
  keepUnder(x, y, lines, stem) {
    const x0 = Math.max(0, Math.min(x, ...lines.map(([l]) => l)) - 2), x1 = Math.min(this.g.canvas.width, Math.max(x + 6, ...lines.map(([l, w]) => l + w)) + 2);
    const y0 = Math.max(0, y - 2 - ROW0 - 2), y1 = Math.min(this.g.canvas.height, y + 9 * (lines.length + 1) - ROW0 + 4);   // (line k's top at y + 9 (k + 1): drawText)
    if (x1 <= x0 || y1 <= y0) return;
    const a = this.scenes?.anims?.[stem], im = this.frames.get(stem)?.[0];
    this.spill = { x: x0, y: y0, img: this.g.getImageData(x0, y0, x1 - x0, y1 - y0), area: a && im ? [a.x, a.y, im.width, im.height] : null };
  }
  /** The hints on the panel -- an entry marked (mark), a line at its foot (write: the plan's "Dies ist der Plan von
   *  Level N. Hier befindest du dich gerade.", "ETAGE GESPERRT") -- each new one taking the last away: the plan or the
   *  tower drawn again without the mark, what the line covered put back. The original's stayed, the next drawn over
   *  them, a name over half the plan's line -- the user's, 2027-01-01. */
  clearHints() {
    this.stopBlink(); this.unspill();
    if (this.planMark && this.plan) { this.frame('i_ebnpln', 0); this.drawPlan(this.plan); }
    this.planMark = false;
    if (this.marked) { this.frame('i_aufpln', 0); if (this.lastBadge) this.g.drawImage(...this.lastBadge); if (this.lastFloors) this.floors(...this.lastFloors); this.marked = false; }
    if (this.hintUnder) { this.g.putImageData(this.hintUnder.img, this.hintUnder.x, this.hintUnder.y); this.hintUnder = null; }
  }
  /** The hints forgotten, not taken away: the panel drawn over where they were (another page). */
  dropHints() { this.planMark = false; this.hintUnder = null; }
  /** What a mark covered put back (keepUnder). */
  unspill() { if (this.spill) { this.g.putImageData(this.spill.img, this.spill.x, this.spill.y); this.spill = null; } }

  /** The indicator (0EC8:1281): the column restored, then a dot at x 73, y 113 - 2 * floor for the floor you are on and
   *  the one you go to, the first's number right-aligned to x 72, the second's from x 76, none higher than y 35 -- font
   *  3 (the lift's yellows), the target's font 2 where `aussteig$` does not let you out (1322). */
  floors(from, to, open) {
    this.lastFloors = [from, to, open];
    this.onFloor?.(from);   // (the cabin's floor display: vr/main.js)
    const F = this.scenes?.font, own = this.sheets.get('3:infolift'), shut = this.sheets.get('2:infolift');
    if (this.column) this.g.putImageData(this.column, 58, 0);
    if (!F || !own || !shut) return;
    const w1 = F.widths1, width = (l) => widthOf(F, l, w1), y = (f) => 113 - 2 * f - ROW0;
    drawText(this.g, F, own, '.', 73, y(from), w1);
    drawText(this.g, F, own, String(from), 72 - width(String(from)), Math.max(35 - ROW0, y(from)), w1);
    const right = open.charAt(to) === '+' ? own : shut;
    drawText(this.g, F, right, '.', 73, y(to), w1);
    drawText(this.g, F, right, String(to), 76, Math.max(35 - ROW0, y(to)), w1);
  }

  /** The ride (0EC8:4E5C): a floor every five retraces, the indicator climbing; from or to the Erlebniswelt (E10..24)
   *  floor by floor to its edge, then its strip scrolled through the window a row a retrace, the floor following as
   *  the rows pass, the window shut (`!i_tele3`) leaving it, on floor by floor (4FD7..52EF) -- `xaufab 0` (the window
   *  shut) past it without. Resolves at the floor. */
  async ride(at, args, run) {
    const a = at.etage, b = at.etage1, T = this.scenes?.tower ?? {}, rows = T.stripRows ?? [], band = (f) => f >= 10 && f <= 24;
    if (a === b) return;
    const floorsTo = (from, to) => (from === to ? Promise.resolve(true)
      : stepped(Math.abs(to - from), 5 * TICK, (k) => { if (k) this.floors(from + Math.sign(to - from) * k, b, at.open); }, () => run === this.run, () => this.draw(), this.now)
        .then((ok) => { if (ok) { this.floors(to, b, at.open); this.draw(); } return ok; }));
    const arg = args?.length ? (/^-?\d+$/.test(String(args[0])) ? Number(args[0]) : at[String(args[0]).toLowerCase()] ?? at.elo1) : 1;
    if ((band(a) || band(b)) && arg !== 0) {
      const edge = a < 10 ? 10 : a > 24 ? 24 : a, end = b < 10 ? 10 : b > 24 ? 24 : b;
      if (!(await floorsTo(a, edge))) return;
      // (at the band's edge, the window shut -- `elo1` 2, you got in outside it: opened first, `ani\i_tele3` played
      // backwards, then the strip in it (0EC8:4FB2..4FD4); else the strip on the bare panel, no screen round it)
      if (at.elo1 === 2) await this.anim({ stem: 'i_tele3', forwards: false }, run);
      if (run !== this.run) return;
      let k = Math.floor(at.gangx1 / 20) - 1;
      if (k < 0) k = this.strip; this.strip = k;
      if (k & 1) k ^= 2;
      const sk = `strip:${k}`, strip = this.tower.get(sk);   // (by the hour: tinted -- windowFrom)
      let p = rows[edge], cur = edge;
      const goal = rows[end], seq = [];
      // (repeat .. until: the window drawn once at least -- a ride to the band's edge, E9 to E10, where the strip has no
      // rows to go, shows it at that row; before, `while`, nothing: the screen left black but for i_tele3's pink line --
      // the user's, 2026-12-29. 0EC8:5189..5239: a row on toward the goal, none if there, drawn (520F), until there)
      let n = 0;
      do {
        if (goal < p) { p -= 1; if (rows[cur] > p + 1 && cur < 24) cur += 1; } else if (goal > p) { p += 1; if (rows[cur] < p - 1 && cur > 10) cur -= 1; }
        seq.push([p, cur]);
      } while (p !== goal && ++n < 400);
      if (!(await stepped(seq.length, TICK, (k) => { const [q, c] = seq[k];
        if (strip) this.windowFrom(sk, 0, q);
        this.floors(c, b, at.open); }, () => run === this.run, () => this.draw(), this.now))) return;
      if (!band(b)) {
        await this.anim({ stem: 'i_tele3', forwards: true }, run);
        if (run !== this.run || !(await floorsTo(end, b))) return;
      }
    } else if (!(await floorsTo(a, b))) return;
    if (run !== this.run) return;          // (cut off -- out of the lift, a game loaded: the panel rested meanwhile, not drawn over)
    this.floors(b, b, at.open); this.draw();
  }

  /** A text (`wr` / `vwr`) at its place, in its font's sheet; `#` a line further down, 10 rows. */
  write({ x, y, text, sheet }) {
    const F = this.scenes?.font, im = this.sheets.get(sheet);
    if (!F || !im) return;
    const widths = /^[123]/.test(sheet) ? F.widths1 : null;   // (fonts 1..3 font 1's table: web/app.js drawLayers' floors)
    // (a line at the panel's foot -- y 118 on: the plan's, "ETAGE GESPERRT"; the Daten's values above it -- a hint: the
    // last one taken away first, what this one covers kept -- clearHints)
    if (Number(y) >= 118) {
      this.clearHints();
      const ls = String(text).split('#'), w = Math.max(...ls.map((l) => widthOf(F, l, widths)));
      const x0 = Math.max(0, (x === 'c' ? Math.round(160 - w / 2) : Number(x)) - 2), y0 = Math.max(0, Number(y) - ROW0 - 2);
      const x1 = Math.min(320, x0 + w + 6), y1 = Math.min(this.g.canvas.height, Number(y) - ROW0 + 10 * ls.length + 8);
      if (x1 > x0 && y1 > y0) this.hintUnder = { x: x0, y: y0, img: this.g.getImageData(x0, y0, x1 - x0, y1 - y0) };
    }
    String(text).split('#').forEach((line, k) => {
      const w = widthOf(F, line, widths);
      drawText(this.g, F, im, line, x === 'c' ? Math.round(160 - w / 2) : x, y - ROW0 + 10 * k, widths);
    });
  }
}
