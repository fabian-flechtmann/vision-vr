// A scene a room's script plays as a job and comes back from: `exec welt klatsch0` in Erika's Redaktion (35201100) --
// ROCK.EXE runs the scene, its picture and its clicks, till its `return`, then the room's script on from the next
// line (web/app.js sceneStack). These are its own scripts, not BERUFE.EXE's: Erika's two gossip puzzles, the
// whiskies of three gentlemen (`klatsch0`) and three job candidates against six conditions (`klatsch1`), on
// klatsch.pi -- the table written into its black rows under the picture, the clues a click on the desk.
//
// Played on the job room's screen as a port is (vr/gameroom.js, kind `scene`): the scene's script run by the engine
// (shared/engine.js) on its own state -- its INIT, then on each click its handlers, `hot` the zone under the pointer
// (its hot map; 0 none -- the table), `mausx` / `mausy` the pixel; what it draws read off the trace as the rooms'
// (vr/roomscript.js read): `pic`, `wr` / `vwr` in the `font` set, drawn on the screen and left there (a row of `@`,
// font 1's black block, blanks what was there); `pr` its words in the black rows over the picture, till the next
// click; its `return` the end -- what it set handed back (BBACK_1, BBACK_2).

import { Engine } from '../shared/engine.js';
import { drawText, widthOf } from '../shared/gamefont.js';
import { host as gameHost } from '../web/berufe/vga.js';
import { loadImage } from '../shared/images.js';

/** The scenes played so: their titles (the game room's list, the demo floor). */
// (`help`: how it goes, in the black rows over the picture while no clue is shown -- the original says nothing, Erika's
// talk only that there are jokers with useless information: "i dont get it", the user's)
export const SCENE_JOBS = {
  klatsch0: { title: 'Klatsch: Drei Whiskys', help: ['Wer trinkt welchen Whisky, und wie?', 'Klick auf den Tisch: ein Hinweis.', 'Klick in die Tabelle: ändern. Fertig: EXIT.'] },
  klatsch1: { title: 'Klatsch: Drei Bewerber', help: ['Wer erfüllt welche Bedingung?', 'Klick auf den Tisch: ein Hinweis.', 'Klick in die Tabelle: j / n. Fertig: EXIT.'] },
};

const W = 320, H = 200;
const POINTER = { N: 'NORMAL', '@': 'NORMAL', S: 'LABER', F: 'FRAGEZEI', G: 'GRABSCH', U: 'UMDREHEN', V: 'VORWARTS', R: 'DREHRECH', L: 'DREHLINK' };   // (a zone's `def` letter, as the rooms': web/app.js ZONE_POINTER)
const COLOUR = { w: 'weiss', g: 'gelb', r: 'rot', s: 'schwarz' };   // (`font 1 w`: its colour's first letter)

/** The scene `name` as a game: `{ start({ canvas, done }) }` -- `rooms` the scripts, `scenes` scenes.json (its
 *  pictures, hot maps, font, pointers); null if there is no such scene. */
export function sceneJob(name, { rooms, scenes }) {
  if (!SCENE_JOBS[name] || !rooms?.[name]) return null;
  return {
    title: SCENE_JOBS[name].title,
    async start({ canvas, done, music = null }) {
      const font = scenes.font, sheetOf = {}, pointers = {};
      await Promise.all(Object.entries(font.sheets).filter(([k]) => k === 'white' || k.startsWith('1'))
        .map(([k, f]) => loadImage(`../assets/game/${f}`).then((im) => { sheetOf[k] = im; }).catch(() => {})));
      await Promise.all(Object.entries(scenes.pointers ?? {}).map(([k, f]) => loadImage(`../assets/game/${f}`).then((im) => { pointers[k] = im; }).catch(() => {})));
      // (the pointers as the job room draws a port's -- shared: its cel in palette indices, a palette of their own --
      // at the ray, the game's size, the page's cursor hidden over it: vr/gameroom.js drawPointer)
      const dac = new Uint8Array(768), colours = new Map(), cels = {};
      for (const [k, im] of Object.entries(pointers)) {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const cg = c.getContext('2d'); cg.drawImage(im, 0, 0);
        const d = cg.getImageData(0, 0, im.width, im.height).data, px = new Uint8Array(im.width * im.height);
        for (let i = 0; i < px.length; i++) {
          if (d[i * 4 + 3] < 128) continue;
          const key = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2];
          if (!colours.has(key) && colours.size < 255) { const n = colours.size + 1; colours.set(key, n); dac[n * 3] = d[i * 4] >> 2; dac[n * 3 + 1] = d[i * 4 + 1] >> 2; dac[n * 3 + 2] = d[i * 4 + 2] >> 2; }
          px[i] = colours.get(key) ?? 1;
        }
        cels[k] = { w: im.width, h: im.height, px };
      }
      const showPointer = () => {
        if (!at || stopped) { gameHost.pointer = null; return; }
        const p = POINTER[defs[zoneAt(at.x, at.y)]] ?? 'NORMAL', hot = scenes.pointerHot?.[p] ?? [0, 0], cel = cels[p] ?? cels.NORMAL;
        gameHost.pointer = cel ? { cel, n: p, dac, ox: -hot[0], oy: -hot[1], t: performance.now() } : null;
      };
      const keepPointer = setInterval(showPointer, 100);   // (the room's sprite wants it fresh: 250 ms)
      music?.play('rfjobmus');   // (the jobs' music -- the original has none here, Erika's script fades its song out before: the user's)
      const screen = document.createElement('canvas'); screen.width = W; screen.height = H;
      const sg = screen.getContext('2d'); sg.imageSmoothingEnabled = false;
      const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
      const eng = new Engine({ rooms });
      eng.inlineScenes = true;
      eng.rng = (node) => Math.floor(Math.random() * (Number(node.args?.[1]) || 1));
      const t0 = performance.now(), minute = () => Math.floor((performance.now() - t0) / 60000) % 60;   // (its clock: `se elo minute` at the start, the minutes since at the end)
      let hotName = null, defs = [], fontNow = { n: 0, colour: '' }, said = [], at = null, over = false, stopped = false;
      const zoneAt = (x, y) => {
        const runs = hotName && scenes.hots?.[hotName]; if (!runs) return 0;
        let k = Math.floor(y / 2) * 160 + Math.floor(x / 2);
        for (let i = 0; i < runs.length; i += 2) { if (k < runs[i]) return runs[i + 1] || 0; k -= runs[i]; }
        return 0;
      };
      const write = (x, y, text) => {
        const one = fontNow.n === 1, sheet = one ? sheetOf[`1${COLOUR[fontNow.colour?.[0]] ?? 'weiss'}`] ?? sheetOf['1weiss'] : sheetOf.white;
        if (!sheet) return;
        const left = x === 'c' ? Math.round(W / 2 - widthOf(font, text) / 2) : x;
        drawText(sg, font, sheet, text, left, y, one ? font.widths1 : null);
      };
      const picture = async (file) => {
        const n = String(file).split('\\').pop().toLowerCase(), f = scenes.pictures?.[n];
        sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H);
        if (f) { const im = await loadImage(`../assets/png/ROCKDATA/grafix/${f}`).catch(() => null); if (im) sg.drawImage(im, 0, 0); }
      };
      // (what a run did, in its order: the screen drawn, its words, its end)
      const read = async (trace) => {
        for (const e of trace) {
          const op = String(e.op || '').toLowerCase(), args = e.args || [], src = String(e.source ?? '').trim();
          const drawn = e.kind === 'skip' || e.kind === 'unknown';
          if (drawn && op === 'pic' && args[0]) await picture(args[0]);
          else if (drawn && op === 'hot' && args[0]) hotName = String(args[0]).split('\\').pop().toLowerCase();
          else if (drawn && (op === 'def' || op === 'de') && args[1]) [...String(args[1])].forEach((ch, i) => { defs[(Number(args[0]) || 0) + i] = ch.toUpperCase(); });
          else if (drawn && (op === 'font' || op === 'fo')) fontNow = { n: Number(args[0]) || 0, colour: String(args[1] ?? '').toLowerCase() };
          else if (e.kind === 'print' && /^v?wr\s/i.test(src)) { if (e.at) write(e.at.x, e.at.y, e.at.words); }   // (where and what as it ran: shared/engine.js)
          else if (e.kind === 'print' && e.text) said.push(...String(e.raw ?? e.text).split('#').map((l) => l.trim()).filter(Boolean));
          else if (e.kind === 'return') over = true;
        }
      };
      // (the screen, its words over the picture's black top rows, the pointer by the zone under it)
      const draw = () => {
        g.drawImage(screen, 0, 0);
        // (all its lines: a clue of three `pr`s six -- the black under them past the picture's top as far as they go;
        // the last three only cut Anton's off at its start, the user's)
        const lines = said.length ? said : SCENE_JOBS[name].help ?? [];
        if (lines.length) {
          g.fillStyle = '#000'; g.fillRect(0, 0, W, Math.max(31, lines.length * 10 + 2));
          const sheet = said.length ? sheetOf.white : sheetOf['1gelb'] ?? sheetOf.white, wide = said.length ? null : font.widths1;   // (the help in font 1, yellow; a clue as the game's words)
          const width = (l) => (wide ? [...l].reduce((n, ch) => n + (wide[ch] ?? 6) - 1, 1) : widthOf(font, l));
          lines.forEach((l, i) => { if (sheet) drawText(g, font, sheet, l, Math.max(2, Math.round(W / 2 - width(l) / 2)), 1 + i * 10, wide); });
        }
        showPointer();
      };
      const pixelOf = (e) => { const r = canvas.getBoundingClientRect(); return { x: Math.max(0, Math.min(W - 1, Math.floor((e.clientX - r.left) * W / r.width))), y: Math.max(0, Math.min(H - 1, Math.floor((e.clientY - r.top) * H / r.height))) }; };
      const finish = () => {
        if (stopped) return; stopped = true; clearInterval(keepPointer); gameHost.pointer = null;
        const out = {};
        for (const k of ['bback_1', 'bback_2', 'bback_3', 'bback_4']) { const v = eng.state.get(k); if (v !== undefined && v !== 0 && v !== '0') out[k.toUpperCase()] = Number(v) || 0; }
        if (!('BBACK_2' in out)) out.BBACK_2 = 0;
        out.BREAK = 0;
        done(out);
      };
      let busy = false;
      const onMove = (e) => { at = pixelOf(e); if (!busy) draw(); };
      const onDown = async (e) => {
        if (busy || stopped || e.button !== 0) return;
        busy = true;
        const p = pixelOf(e), z = zoneAt(p.x, p.y), s = eng.state;
        at = p; said = [];
        s.set('hot', z); s.set('mausx', p.x); s.set('mausy', p.y); s.set('minute', minute());
        const from = eng.trace.length;
        eng.run(name, `hot${z}`);
        await read(eng.trace.slice(from));
        draw(); busy = false;
        if (over) finish();
      };
      const onKey = (e) => { if (e.key === 'Escape' && !stopped) { stopped = true; clearInterval(keepPointer); gameHost.pointer = null; done({ BBACK_2: 0, BREAK: 1 }); } };
      canvas.scene = { eng, get said() { return said; }, get busy() { return busy; }, get stopped() { return stopped; }, zoneAt };   // (tests: tools' checks)
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('keydown', onKey);
      eng.state.set('minute', minute());
      await read(eng.run(name, 'init'));
      draw();
      return () => { stopped = true; clearInterval(keepPointer); gameHost.pointer = null; canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
    },
  };
}
