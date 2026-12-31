// The page's start, before the game (vr/main.js) loads: the game's files come from the player's own copy, unpacked
// in the browser (unpack/) and kept there -- the start's menu over the night sea (ours, nothing of the game's: the
// Pier's sea, sky, dolphins, clouds -- vr/room.js buildPierView) with one button, "Datei auswählen"; the
// zip picked, unpacked, the bar in the button's place, the game loading on it (vr/index.html `loading`), then the
// game's own menu over the same sea (vr/main.js) -- the copy given as a zip of the game's folder (unpack/zip.js). The
// files kept in this browser already: the bar at once. Its letters VT323 (vr/fonts, the SIL Open Font License) -- the game's own font is in the game's files.
//
// A plain start (/vr/) is a player's wherever it runs, a development server too; a test start (an address with a
// query: ?etage=, ?do=) loads from a server's assets/ built by `make`, without the sea: the old dark bar.

import { buttonAt } from './seapanel.js';
import { serviceWorker, unpacked, lacking, amigaVersion, unpackAndKeep, setSource, VERSION } from '../unpack/store.js';
import { metrics, track } from './metrics.js';
// (the statistics: docs/metrics.md -- the build's commit and the unpacking's VERSION. Not from the page's load: picking
// a file is the consent, nothing sent before it -- or a copy kept here, picked before: the user's, 2026-12-31)
const statsStart = () => metrics.init({ buildId: `${typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'modules'} v${VERSION}` });
import { zipEntries } from '../unpack/zip.js';

const BARE = [...new URLSearchParams(location.search).keys()].every((k) => k === 'desk');   // (?desk alone still bare: the desk tried on the desktop)
const loading = globalThis.loading;

/** The game itself: the pictures' pack (vr/imagepack.js, a classic script, before the modules), then vr/main.js. */
async function startGame() {
  await new Promise((ok) => { const s = document.createElement('script'); s.src = 'imagepack.js'; s.onload = s.onerror = ok; document.head.append(s); });
  await import('./main.js');
}

/** Whether the server has the game's files (a development server, `make`): the export's first file there. */
const serverHas = () => fetch('../assets/game/rooms.json', { method: 'HEAD', cache: 'no-store' }).then((r) => r.ok).catch(() => false);

// -- the sea and the menu --------------------------------------------------------------------------------------------
// (drawn in a worker where the browser can hand it the canvas -- vr/seaworker.js: the water going on while the game's
// load holds this page, as it does a second at a time -- else here, vr/sea.js; the panel's state kept here, sent whole)
let sea = null;                                             // { panel(state), resize(), stop() }
const ui = { mode: 'button', bar: 0, text: '', lit: false, failed: false, lines: [], onClick: null };
const panel = (s) => { Object.assign(ui, s); const { onClick, ...state } = ui; sea?.panel(state); };

async function showSea() {
  const size = () => ({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio || 1 });
  const fresh = () => { const c = document.createElement('canvas');
    Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '4' });   // (over the game's canvas till its menu is there)
    document.body.append(c); return c; };
  let canvas = fresh();
  const here = async () => {
    const { makeSea } = await import('./sea.js'), S = makeSea(canvas, size());
    return { panel: S.panel, resize: () => { const z = size(); S.resize(z.width, z.height, z.dpr); }, stop: S.stop };
  };
  if (canvas.transferControlToOffscreen) {
    const off = canvas.transferControlToOffscreen(), w = new Worker(new URL(typeof __BUNDLED__ !== 'undefined' ? './dist/seaworker.js' : './seaworker.js', import.meta.url), { type: 'module' });   // (bundled: tools/bundle.mjs)
    const ok = await new Promise((done) => {
      w.onmessage = ({ data }) => { if (data.ready) done(true); if (data.error) { console.warn('the sea in a worker:', data.error); done(false); } };
      w.onerror = (e) => { console.warn('the sea in a worker:', e.message); done(false); };
      w.postMessage({ init: { canvas: off, ...size(), font: new URL('fonts/VT323-Regular.ttf', import.meta.url).href } }, [off]);
    });
    if (ok) sea = { panel: (st) => w.postMessage({ panel: st }), resize: () => w.postMessage({ resize: size() }), stop: () => { w.postMessage({ stop: true }); setTimeout(() => w.terminate(), 200); } };
    else { w.terminate(); canvas.remove(); canvas = fresh(); }   // (its canvas the worker's: a new one here)
  }
  if (!sea) sea = await here();
  addEventListener('resize', () => sea?.resize());
  panel({});
  // (pointed at: lit; clicked: the button's)
  const pressable = () => ui.mode === 'button' || ui.mode === 'error';   // (an error's OK where the button is)
  canvas.addEventListener('pointermove', (e) => { const lit = pressable() && buttonAt(e.clientX, e.clientY, innerWidth, innerHeight);
    if (lit !== ui.lit) panel({ lit }); canvas.style.cursor = lit ? 'pointer' : ''; });
  canvas.addEventListener('click', (e) => { if (!pressable() || !buttonAt(e.clientX, e.clientY, innerWidth, innerHeight)) return;
    if (ui.mode === 'error') panel({ mode: 'button', lines: [] }); else ui.onClick?.(); });   // (OK: the message gone, the button again)
  sea.canvas = canvas;
}
const showBar = (bar, text) => { panel({ mode: 'bar', bar, text, lit: false }); if (sea) sea.canvas.style.cursor = ''; };

/** The sea's start gone, the game's menu there (vr/main.js loading.done). */
function endSea() {
  if (!sea) return;
  const S = sea; sea = null;
  S.canvas.style.transition = 'opacity .4s'; S.canvas.style.opacity = '0';
  setTimeout(() => { S.stop(); S.canvas.remove(); }, 450);
}

// -- the start -----------------------------------------------------------------------------------------------------
const SAY = { zip: 'ZIP', extract: 'Archive', berufe: 'Berufe', arcade: 'Spielhalle', text: 'Texte', export: 'Spieldaten', chip: 'Musik', keep: 'Speichern' };
const picker = Object.assign(document.createElement('input'), { type: 'file', accept: '.zip,application/zip', hidden: true });   // (a zip of the game's folder: one file, any browser can pick it)
document.body.append(picker);

async function main() {
  // (a plain start as a player's, wherever it runs -- the copy kept here, else the zip asked for: the user's; a test
  // start -- a query: ?etage=, the tests -- from a server's assets/ (`make`). That nothing waits for the service
  // worker: some browsers -- the tests' headless one -- never give it the page)
  const server = !BARE && await serverHas();
  const sw = server ? false : await serviceWorker().catch(() => false);
  if (server) { await Promise.race([setSource('server').catch(() => {}), new Promise((ok) => setTimeout(ok, 300))]); serviceWorker().catch(() => {}); }   // (the source written first: a worker already in charge answers from it at once; not waited for long: the tests' headless browser never answers)
  const kept = !server && sw && await unpacked();
  if (kept) statsStart();
  if (sw) await setSource('browser').catch(() => {});
  if (!BARE && (kept || server)) return startGame();       // (a test start: as before, the dark bar)
  await document.fonts.load('13px VT323').catch(() => {});
  await showSea();
  loading.hide?.();                                         // (its bar on the panel: vr/index.html `loading` onSet)
  let share = 0;                                            // (the bar's part the unpacking took: the game's load the rest)
  if (!kept && !server) {
    if (!sw) { panel({ failed: true }); showBar(0, 'Dieser Browser kann die Spieldateien nicht behalten'); return; }
    // (the zip looked into first -- its list only: VISION, the files the unpacking needs -- then given to the worker)
    const check = async (zip) => {
      statsStart();   // (a file picked: the statistics from here -- metrics.init once)
      let miss;
      // (not one, or not the game's: said on the panel, as the menu's questions, with OK -- the user's: not the browser's
      // alert; the reason in the console)
      let amiga = false, rock = null;
      try { const files = zipEntries(await zip.arrayBuffer()); miss = lacking(files); amiga = miss.length > 0 && amigaVersion(files); rock = Object.entries(files).find(([p]) => p.toUpperCase() === 'ROCKDATA.PC')?.[1]?.size ?? null; } catch (e) { miss = null; console.warn(`${zip.name}: not a zip:`, e);
        panel({ mode: 'error', lines: ['Diese Datei ist kein ZIP.', 'Bitte ein ZIP des Spielordners', 'von VISION wählen.'], lit: false }); }
      // (the Amiga version -- its disk images or their packs: unpack/store.js amigaVersion -- said as such)
      if (amiga) { console.warn(`${zip.name}: the Amiga version`);
        panel({ mode: 'error', lines: ['Das ist die Amiga-Version von VISION.', 'Vision VR braucht die DOS-Version', 'als ZIP des Spielordners.'], lit: false }); }
      else if (miss?.length) { console.warn(`${zip.name}: missing`, miss);
        panel({ mode: 'error', lines: ['Das ist nicht VISION:', `im ZIP fehlt ${miss.length > 1 ? `${miss[0]} und mehr` : miss[0]}.`, 'Bitte den Spielordner zippen.'], lit: false }); }
      // (the statistics: which way it went -- the release told by ROCKDATA.PC's size, the zip's in MB; the missing file's
      // name, one of lacking's fixed list)
      track('zip', !miss ? 'not a zip' : amiga ? 'amiga' : miss.length ? 'not vision' : 'picked',
        { name: miss?.length && !amiga ? miss[0] : undefined, detail1: rock ? `rockdata ${rock}` : undefined, detail2: `${Math.round(zip.size / 1048576)} MB` });
      return Boolean(miss && !miss.length);
    };
    const files = await new Promise((ok) => {
      globalThis.unpackPicked = async (zip) => { if (await check(zip)) ok(zip); };   // (a test hook: a zip as picked -- headless can't pick)
      ui.onClick = () => picker.click();
      picker.onchange = async () => { const zip = picker.files[0]; picker.value = ''; if (zip && await check(zip)) ok(zip); };
    });
    share = 0.6;
    showBar(0, 'Entpacken 0 %');
    let done;
    try {
      done = await unpackAndKeep(files, (f, what) => showBar(share * f, `${SAY[what] ?? 'Entpacken'} ${Math.floor(100 * share * f)} %`));
    } catch (e) {
      console.error(e); panel({ failed: true }); showBar(0, 'Entpacken fehlgeschlagen');
      track('zip', 'failed', { name: String(e?.message ?? e).slice(0, 120) }); return;
    }
    track('zip', 'unpacked', { value: Math.round(done.ms / 1000), detail1: `${done.files} files` });
    console.log(`unpacked: ${done.files} files in ${done.ms} ms (unpacking ${done.unpackMs}, keeping ${done.keepMs})`); globalThis.unpackTiming = done;
    await setSource('browser');
  }
  loading.onSet = (w, name) => showBar(share + (1 - share) * w, `${name} ${Math.floor(100 * (share + (1 - share) * w))} %`);
  loading.onDone = endSea;
  loading.onFail = (msg) => { panel({ failed: true }); showBar(ui.bar, `Fehler: ${msg}`.slice(0, 40)); };
  showBar(share, `Programm ${Math.floor(100 * share)} %`);
  await startGame();
}
main().catch((e) => { console.error(e); loading.fail(String(e?.message ?? e)); });
