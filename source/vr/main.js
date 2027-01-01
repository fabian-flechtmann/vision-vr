// VISION in VR: the corridors (a first prototype). A floor of the tower from
// LEVELS.DAT, drawn the way the original draws it: not one consistent space,
// but the cells around you, each the same size, unfolded from where you
// stand and bent by how tight each ring is (vr/corridor.js `unfold`) --
// rebuilt at every step, at once (what is near you stays where it was). The player rig is ready for
// WebXR: the head owns the camera, moving means stepping the rig.
//
// Desktop: drag to look, click the floor to step one cell that way, W / Up
// a cell ahead (the way you look), S / Down a cell back, Q / E a 45-degree
// snap turn, R recenter; the page's tools behind Ctrl (onKey: G the game state, F the info panel, P / O the palette, U / H / J / K the free camera);
// blender/corridor.py's corridor, the kit's port (vr/corridorkit.js) painted by vr/baked.js -- nothing baked,
// nothing of Blender's fetched, its cells 8.1 m.
// In VR ("Enter VR"): point at the floor and pull the trigger: one cell that way.
// ?etage=8 picks the floor, ?x=&y= the start cell (gangx, gangy),
// ?do=w,e,aim:x:y moves at load (a test hook), ?d= faces a gangd (0 +y, 1 -y,
// 2 -x, 3 +x). True perspective, the desktop and VR alike (the classic camera, the original's warped view, removed:
// the user's).

import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { corridorGraph, floorCells, liftCells, ringCounts, unfold, visibleCells, ringBend, CELL, outward as outwardOf, along as alongOf } from './corridor.js';
import { CelTextures } from './objects.js';
import { batchCells, cullCells, showCells, disposeCells, trackCells, unbatchedCopy } from './cellbatch.js';
import { updateSludgeFields, makeFixture, warmFixtures, fixtureSets, fixtureTemplates, makeCardInsert, SNACK_CARD, makeOcean, makeOutlook, makeCalmWater, windowBearing, skyNow, makeLaserBeams, SUN, makeTerminalPlan, makeTerminalPanel, wantsNiche, SNACK_BAKE, loadSnackBake, statuesReady, shiftSea } from './fixtures.js';
import { demoFloor, DEMO, DEMO_DOORS, sceneFloor, SCENE, SCENE_START, SCENE_BEND, SCENE_DOORS } from './demo.js';
import { Walkers } from './walkers.js';
import { forgetAll } from '../unpack/store.js';
import { walkerPath, WalkerSchedule, walkerGo } from '../shared/walkrules.js';
import { walkerHeld } from '../shared/whereabouts.js';
import { RoomScript } from './roomscript.js';
import { addTime, hunger, bodyEvents } from './clock.js';
import { addPhones, laserTables, evaluateCondition, programWrites } from '../shared/engine.js';
import { DialogueView, DIALOGUE, poolKey } from './dialogue.js';
import { wrapText, drawText, widthOf, layGlyphs } from '../shared/gamefont.js';
import { NotebookView } from './notebook.js';
import { parseNotebook, notebookFromSave } from '../shared/notebook.js';
import { text as cp437Text } from '../shared/cp437.js';
import { paintIndexed, cyclePalette, blitCel, TICK_MS, fadeSteps, cycleStep } from '../shared/vga.js';
import { Session, begin, stopWhenStarted } from '../shared/tasks.js';
import { makeGameRoom } from './gameroom.js';
import { berufeGame, playableNumbers } from '../web/berufe.js';
import { arcadeGame, playablePrograms } from '../web/arcade.js';
import { ROOM_VIEW, loadRoomView, loadRoomPack, buildRoomView, buildRoomFront, panoramaData, buildPanoramaView, buildAtriumView, ATRIUM, buildPierView, PIER, HAZE, hazeBySun, AHAZE, atriumHaze, ROOM_TINT, roomTint, loadImage } from './room.js';
import { PhotoPost } from './photo.js';
import { KIT_WALL } from './kit.js';
import { shareGeometry } from './sharegeo.js';
import { SCENE_JOBS } from './scenejob.js';
import { OURS, hintVariable } from '../shared/maxhints.js';
import { metrics, track } from './metrics.js';
import { roomSigns, roomName } from '../shared/roomnames.js';
// (the statistics' own state -- here, before anything at load can reach it: vr/main.js metrics.state below)
let metricsQuiet = false, liftWas = false, achKnown = { earned: new Set(), missed: new Set() }, achSummaryAt = Date.now(), optionsTimer = 0;
import { hourTint } from './hourtint.js';
import { WOLK_SKY, wolkMask, wolkOffset, wolkFill } from '../shared/wolk.js';
import { BakedKit, updateKitTable, buildBaked, insideSign, sectorOf, loadBakedInfo, setLiftScenes, BAKED, BELL, bellBlink, FOG_TIME, setFloorAxis, STAIR_FACE, TERMINAL_SCREEN, SECTION, moveLiftButton, resetLiftButtons, tickLiftButtons, paintLiftPanel, LIFT_BUTTONS, cabinDisplay, paintTracks } from './baked.js';
import { SECTOR_TURN } from '../shared/levels.js';
import { LiftScreen, liftCommand, holdsIn } from './liftscreen.js';
import { dirEntries } from '../shared/liftlists.js';
import { terminalMap, terminalPlanMap, terminalPlanOf, preloadImages } from './terminalmap.js';
import { terminalList } from './terminalui.js';
import { stairsScript, stairsArrival } from './stairs.js';
import { ENTRY_PLACES } from './planfixes.js';
import { cellSpec, variantOf, isLift, stairs3D, isTerminal, isPlantation, isLaser, STAIR_BACKS } from './kitcells.js';
import * as game from './gamestate.js';
import { Achievements } from './achievements.js';
import { chipSound, chipData } from './chipsound.js';
import { canvasTexture } from './textures.js';
import { makeKeyboard } from './vkeyboard.js';
import { makeDesk, DESK_LAYER } from './desk.js';

/** The game being played, one at a time (shared/tasks.js): what waits in it -- a dream's steps, the U-boat's ride, a
 *  job and its retries, the lift's panel, a conversation's placing, a text's timer -- runs in its session, and a load
 *  or a new game ends it (endSession), wherever that waits: a dream cut short by a load wrote the old room's clock and
 *  money over the save, a job still loading put its outcome into the next room. `live(s)`: `s` still the game played. */
let session = new Session();
const live = (s) => s === session && s.alive;
let frameNo = 0;                         // (the frame loop's count: what is worked out once a frame -- atriumNear)
let pickMark = { p: null, v: null };     // (the terminal's pick as the floor plans mark it: made again when it changes)

const q = new URLSearchParams(location.search);
const BARE = [...new URLSearchParams(location.search).keys()].every((k) => k === 'desk');   // (/vr/ opened bare: the start's menu, and the address kept so -- only the page's own state changes, the user's)
// ?etage=N a floor of the tower; without, the demo floor (vr/demo.js).
// (?etage=scene: blender/corridor.py's scene, vr/demo.js sceneFloor)
// (the default: the Blender scene; another floor: ?etage= in the address)
let ETAGE = q.get('etage') === null || q.get('etage') === 'scene' || q.get('etage') === 'blender' ? SCENE : q.get('etage') === 'demo' ? DEMO : Number(q.get('etage'));
// The desktop eye's height (?eye= at load): 1.60 m, chosen by eye against the original
// (40 cm under the 2.0 m the pictures' rows are measured from, vr/simple.js EYE, which stays). In VR the headset's own height above the floor.
const EYE_STANDARD = 1.6;
// True perspective's angle across, degrees (?fov=):
// the same whatever the window's shape. 107 is what 75 degrees up and down
// gave on a 16:9 window before.
const FOV_STANDARD = 107;
let FOV = Number(q.get('fov')) || FOV_STANDARD;
let EYE = Number(q.get('eye')) || EYE_STANDARD;
const DEPTH = 60;                // how many steps round you are placed -- of them only what you can see is built (vr/corridor.js visibleCells)
const hud = document.getElementById('hud');

// The desktop view is drawn at the window's own resolution (`setLens`).
// (multisampled, 4x -- the user's, 2027-01-01: rough edges; off horrible, 2x much better, 4x great, 8x no better. Off
// while the desktop's post-processing smoothed them (SMAA); the page draws as the headset now, and three gives the
// headset's frame 4 samples by this flag -- a phone's chip resolves them in its tiles, a standalone headset's usual)
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.localClippingEnabled = true;   // (the Erlebniswelt cut at its door's plane, seen from the corridor: clipAtria)
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
document.body.append(renderer.domElement);
const vrButton = VRButton.createButton(renderer);
vrButton.style.visibility = 'hidden';    // (till the first load is done: not into the headset half loaded)
document.body.append(vrButton);
// (WebXR's state -- shown in Optionen, not as three's "VR NOT SUPPORTED" at the bottom (the user's): the button only
// where a headset can be used, its ENTER VR)
const XR = { state: 'checking', loaded: false };
const XR_TEXT = { checking: 'wird geprüft…', none: 'nicht verfügbar', unsupported: 'keine VR-Brille gefunden', ready: 'bereit', active: 'aktiv' };
const showVrButton = () => { vrButton.style.display = XR.state === 'ready' || XR.state === 'active' ? '' : 'none'; if (XR.loaded) vrButton.style.visibility = ''; };
showVrButton();
if (!navigator.xr) XR.state = 'none';
else navigator.xr.isSessionSupported('immersive-vr').then((ok) => { XR.state = ok ? 'ready' : 'unsupported'; }, () => { XR.state = 'unsupported'; })
  .then(() => { showVrButton(); XR.changed?.(); });   // (Optionen redrawn, once the menu is there: XR.changed)
renderer.xr.addEventListener('sessionstart', () => { XR.state = 'active'; showVrButton(); XR.since = Date.now(); track('vr', 'start'); });
renderer.xr.addEventListener('sessionend', () => { XR.state = 'ready'; showVrButton(); track('vr', 'end', { value: Math.round((Date.now() - (XR.since ?? Date.now())) / 60000) }); });
// (the first load's bar, vr/index.html: its stages' shares by about how long each takes -- the pictures the most on a
// slow line, the shaders' linking on a fast one)
const loading = globalThis.loading ?? { stage() {}, part() {}, mark() {}, busy() {}, done() {}, fail() {} };
loading.stage('Data', 0.05, 0.08);   // (the stages' shares of the bar about their shares of the time, measured)

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);
// One look: blender/corridor.py's corridor (vr/baked.js) -- the painted, ceiling-lit and photorealistic ones of
// before removed, and the classic camera with them (the user's).

// The rig: the floor's origin moves (steps, snap turns); the camera in it is
// the head -- in VR the headset sets it, on the desktop the mouse.
const rig = new THREE.Group();
scene.add(rig);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.0625, 250);
camera.position.set(0, EYE, 0);
camera.layers.enable(5);   // (OVER: what stands over a fade -- in VR seen as any object)
const HUD_LAYER = 6;       // (the controllers' lasers and the headset's own fade: seen in the world and at the desk -- renderDesk)
camera.layers.enable(HUD_LAYER);
/** Set the camera: lens, eye height. */
let lensEye = EYE;   // (the eye height setLens last put the camera at: the camera starts there, above)
function setLens() {
  if (renderer.xr.isPresenting) return;
  // The window's own pixels (the headset keeps its own).
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(innerWidth, innerHeight);
  camera.position.y += EYE - lensEye; lensEye = EYE;   // (only by the eye's change: the free camera's offset kept -- + and - reset it, the user's)
  camera.fov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV) / 2) / (innerWidth / innerHeight)) * 180 / Math.PI;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
// (the headset's own offset, between the rig and the camera -- the user's friend, 2026-12-31: on the Steam Frame the head
// stood metres from the rig, SteamVR's floor origin the play area's middle; the rig the game's, as on the desktop (your
// spot, its way), this group the headset's: set by alignHead so the head is on the rig's spot facing its way, else left
// alone -- the controllers, the desk, the keyboard and the menu in it too, as the head is. Off a headset: nothing)
const xrPad = new THREE.Group(); rig.add(xrPad);
/** The eyes' height over the floor you stand on: in a headset the headset's, with xrPad's lift (alignHead); else EYE. */
const headUp = () => (renderer.xr.isPresenting ? camera.position.y + xrPad.position.y : EYE);
xrPad.add(camera);

// -- the floor's data ---------------------------------------------------------

// (the snack machines' kept textures, fetched from the start and in before anything is built -- or, ?snackbake=1,
// every one computed recorded: make snack)
if (q.get('snackbake')) SNACK_BAKE.record = (globalThis.snackBake = []);
const snackKept = q.get('snackbake') ? Promise.resolve(0) : loadSnackBake('../assets/snack/');
// (the dreams', the visions', the terminal's pixel data in one binary file -- tools/packmega.py: one request, nothing to
// decode -- asked for now, beside the rest; null without it, the JSON files then: the user's)
const megaPack = fetch('../assets/game/mega.pack').then((r) => (r.ok ? r.arrayBuffer() : null)).then((buf) => {
  if (!buf || buf.byteLength < 8 || new TextDecoder().decode(new Uint8Array(buf, 0, 4)) !== 'MPK1') return null;
  const n = new DataView(buf).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), at = 8 + n;
  const bytes = ([off, len]) => new Uint8Array(buf, at + off, len);
  return { head, bytes };
}).catch(() => null);
const [levels, scenes] = await Promise.all(['levels', 'scenes'].map((f) => fetch(`../assets/game/${f}.json`).then((r) => r.json())));
// (the statistics' room names: shared/roomnames.js -- the sign on its door, the game's own text (levels.json's doors,
// before the demo floor's added), else the game's name for it, else its script's; a flat `Wohnung`, never its sign:
// your name -- docs/metrics.md, the user's)
const ROOM_SIGN = roomSigns(levels.doors);
const roomEntered = (script) => track('room', 'enter', { name: roomName(script, ROOM_SIGN) ?? script, detail1: script });
setLiftScenes(scenes);   // (the lift panel's: this one, not its own fetch)
const tower = await fetch('../assets/game/tower.json').then((r) => r.json()).catch(() => null);   // (its floors' places; the lift's directory, `book`)
loading.mark('levels, scenes, tower');
// The corridor's records (corri01.dsc) and the object cels: gmod01 on E10..E42, gmod02 elsewhere.
const corr = scenes.corridor;
const records = corr.records;
// The objects' bank: gmod01 on E10..E42, gmod02 elsewhere (?set= for the demo).
const setOf = (e) => q.get('set') || ((e >= 10 && e <= 42) || e === SCENE ? 'gmod01' : 'gmod02');   // (the Blender scene gmod01's: its info terminal, _BLUM3)
let SET = setOf(ETAGE);
// (every floor at once, the demo floor and the Blender scene too: the stairs and L go from one to another in the page)
const demoData = demoFloor(records.map((r) => r.name), setOf(DEMO));
levels.floors.push(demoData, sceneFloor(records.map((r) => r.name)));
Object.assign(levels.doors, SCENE_DOORS, DEMO_DOORS);
let demo = ETAGE === DEMO ? demoData : null;
// The palettes, P / O to step through them: palette.0..15, the night's 98,
// 99, then corri01 -- each only if no earlier one has the same colours where
// the corridor's pictures have any (0..127: walls, doors, objects, people).
const PALETTES = [];
{
  const seen = new Set();
  for (const id of [...Array.from({ length: 16 }, (_, i) => String(i)), '98', '99', 'corri01']) {
    const pal = corr.palettes[id];
    if (!pal) continue;
    const key = pal.slice(0, 128 * 3).join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    PALETTES.push(id);
  }
}
const paletteOf = (e) => String(corr.floorPalette[String(e)] ?? (e === DEMO ? 1 : e === SCENE ? 3 : 0));   // (the scene: Blender's palette 3)
let palette = paletteOf(ETAGE);
/** The palette a floor's corridor is loaded in: between 1 and 5 o'clock palette 98, every floor's -- the original's night
 *  (05FD:04CE: the floor's own, DS:2FA1, swapped for 98 while the clock's hour, DS:27AF, is 1..5) -- else its own; the demo
 *  floor and the Blender scene theirs. A switch at a load, as the original's: setFloor, corridorNightCheck. */
const corridorPalette = (e) => { const h = Number(game?.get?.('st')) || 0; return h >= 1 && h <= 5 && corr.palettes['98'] && e !== DEMO && e !== SCENE ? '98' : paletteOf(e); };
let cels = new CelTextures(corr, SET, corr.palettes[palette]);
// (the other bank's, for the Blender scene's objects of it: vr/demo.js SCENE_PIECES)
const otherCels = new Map();
const celsOfIn = (set, p) => otherCels.get(`${set}|${p}`) || otherCels.set(`${set}|${p}`, new CelTextures(corr, set, corr.palettes[p])).get(`${set}|${p}`);
const celsOf = (set) => (set === SET ? cels : celsOfIn(set, palette));
// (each palette's object pictures, kept once made -- and with them the objects' templates, vr/fixtures.js: P and O
// back to one is a step's build; those next to it made while nothing happens, warmPalettes)
const celsByPalette = new Map([[`${SET}|${palette}`, cels]]);   // (by bank and palette: a floor of the other bank its own)
const celsFor = (id) => celsByPalette.get(`${SET}|${id}`) ?? celsByPalette.set(`${SET}|${id}`, new CelTextures(corr, SET, corr.palettes[id])).get(`${SET}|${id}`);
const celsAt = (set, id) => (set === SET ? celsFor(id) : celsOfIn(set, id));   // (a bank's in a palette: the floor's own, or the other's)
let graph = corridorGraph(levels, ETAGE, records.map((r) => r.name));
if (!graph) {                            // (no such floor: say so, and what there is, not a TypeError further on)
  const floors = levels.floors.map((f) => f.etage).filter((e) => e !== SCENE && e !== DEMO).sort((a, b) => a - b);
  const msg = `No floor "${q.get('etage')}": ?etage= takes a tower floor (${floors[0]}..${floors[floors.length - 1]}), scene (or blender, or none: the Blender scene) or demo.`;
  hud.textContent = msg;
  loading.fail(msg);
  throw new Error(msg);
}
if (!graph.cells.size) {                  // (a floor with no corridor -- E24..E26, E43, E44: their cells all outside the
  // rows the corridors use, their places reached other ways (E43's the underworld's rooms) -- said, not a TypeError
  // in the first unfold)
  const msg = `E${ETAGE} has no corridor to stand in (none of its cells is walkable): nothing to show in VR. Another floor: ?etage= in the address.`;
  hud.textContent = msg;
  loading.fail(msg);
  throw new Error(msg);
}
// (the flats' doors, by career level yours -- spiel11..71 their scripts, no name in the directory: their record's
// (`_TUER`, corri01's 36..42) -- `if stufe=N`: your name on it, `vwr c 45 vorname$ ' ' name$`, else `wr c 45 In
// Renovierung` -- by the game's state: at its Stufe yours (the user's), E5's at 2 .. E40's at 8)
function flatLabels(g) {
  for (const [, c] of g.cells) for (const door of Object.values(c.doors)) {
    if (door.flatStufe === undefined) {
      const script = door.tuer !== null && door.tuer !== undefined ? records[door.tuer]?.script : null;
      const says = script && /(?:^|\^)wr c 45 ([^^]+)/i.exec(script), at = script && /if stufe=(\d+)/i.exec(script);
      if (!says || !/^spiel\d+$/.test(door.label || '')) continue;
      const to = /lo welt (\w+)/i.exec(script);
      door.flatStufe = at ? Number(at[1]) : null; door.flatShut = says[1].trim(); door.flatRoom = to ? to[1].toLowerCase() : null;
    }
    if (door.flatStufe === null) continue;
    const name = `${game.get('vorname$') || ''} ${game.get('name$') || ''}`.trim(), yours = Number(game.get('stufe')) === door.flatStufe;
    door.label = yours && name ? name : door.flatShut;
    // (yours: its door opens -- into the flat, its record's `lo welt spielN1` -- with one click (the original's two:
    // the first writes your name, the second goes in; the user's))
    if (yours && door.flatRoom) flatsYours.add(door.flatRoom); else flatsYours.delete(door.flatRoom);
  }
  return g;
}
const flatsYours = new Set();             // (the flat rooms whose door is yours now: flatLabels -- hasRoomView, rebuild)
// (and every flat's Stufe, from its door's record wherever it is -- `if stufe=N` ... `lo welt spielN1` (corri01's _TUER
// records): a flat yours at its Stufe though its door is on another floor -- the piano bar's `load welt spiel11` on E27,
// your new flat on E5, the screen left black: the user's)
const FLAT_STUFE = new Map();
for (const r of records) { const to = /lo(?:ad)? welt (spiel\d+)/i.exec(r?.script ?? ''), at = /if stufe=(\d+)/i.exec(r?.script ?? ''); if (to && at && !FLAT_STUFE.has(to[1].toLowerCase())) FLAT_STUFE.set(to[1].toLowerCase(), Number(at[1])); }
/** The flats' signs and the terminals' lists again, by the game's state as it stands: the view built anew. */
function relabelFlats() {
  if (!graph) return;
  flatLabels(graph); floorList = null;
  if (here && !warming && !inRoom && !inLift) rebuild(here, { ...poseOf(here) });
}
flatLabels(graph);
let counts = ringCounts(levels, ETAGE);
let lift = new Set(liftCells(graph).map((c) => `${c.x}/${c.y}`));
// (the corridor's distance fade, as the original's -- the user's: far off toward a light grey, the palette's light
// (entry 38) a little darker, from 5 segments off, all of it at 9 (KIT_FOG); the objects too; in a room
// none -- the same fog, pushed out of reach: no shader built again)
// (none up to 5 segments, 6 25 %, 7 50 %, 8 75 %, 9 (72.9 m) all of it, straight between -- the user's; n the segments
// off. The renderer's linear fog made so: its fog_fragment's)
const KIT_FOG = { near: 0, far: 9 * 8.1 };   // (far moved by the trailer's hook, vr.fogSegments: a segment more there, the user's)
THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );',
  'float fogN = 9.0 * max( vFogDepth - fogNear, 0.0 ) / ( fogFar - fogNear ); float fogFactor = clamp( 0.25 * ( fogN - 5.0 ), 0.0, 1.0 );');
const kitFog = new THREE.Fog(0xcccccc, KIT_FOG.near, KIT_FOG.far);
const kitFogColour = () => kitFog.color.setRGB(...[0, 1, 2].map((i) => (cels.pal[38 * 3 + i] / 255) * 0.82), THREE.SRGBColorSpace);
kitFogColour(); scene.fog = kitFog;   // (from the start: its shaders compiled with it at the load)
// The Blender look's post-processing (vr/baked.js).
const kitPost = new PhotoPost(renderer, scene, camera, { bloom: 0, radius: BAKED.bloomRadius, threshold: BAKED.threshold, knee: true, marked: true });   // (EEVEE's glare)
kitPost.bloom.materialHighPassFilter.uniforms.markedHalo.value = BAKED.halo;   // (the sector strips' own halo, vr/photo.js)
// (drawn as a headset draws, everywhere -- the user's, 2027-01-01: made for VR, the desktop fast anyway; their friend
// plays on the Steam Frame, its own browser on a phone's chip): straight onto the page, no post-processing. The two ways
// of drawing need programs of their own each (three keys them by where they draw: the page or a headset, or a target
// the post-processing reads); the warm-up builds the corridor's for this one only -- some 30 -- and the rest's, cheap,
// for both (the desk's screen draws into a target). `?target=screen`: the desktop's post-processing again.)
const XR_FIRST = q.get('target') !== 'screen';
// The baked Blender look (vr/baked.js), if blender/bake.py has baked it: its
// variants load as the cells round you need them, the cells built again
// once they are there.
const bakedInfo = loadBakedInfo();
loading.mark('bake info');
const baked = bakedInfo ? new BakedKit(bakedInfo, scenes.font) : null;
// (every floor's cells, every variant they are -- the demo floor's and the Blender scene's too -- built by the kit's
// port (vr/corridorkit.js) in workers: nothing fetched, nothing built later; the stairs and L another floor at once.
// Begun now, the workers at it while this thread fetches and decodes the rooms -- they need only the levels -- and
// waited for where the corridors come (the user's: the load's computing and fetching one after another before)
// (Optionen's "Treppen", kept in the browser -- read here, before the first cells are built: TREPPEN)
STAIR_BACKS.on = (() => { try { return localStorage.getItem('vr-stairs') !== 'original'; } catch { return true; } })();
const port = (() => {
  if (!baked) return null;
  const specs = new Map();
  for (const f of levels.floors) {
    let g = null;
    try { g = f.etage === ETAGE ? graph : corridorGraph(levels, f.etage, records.map((r) => r.name)); } catch (err) { console.warn('no graph for', f.etage, err); }
    if (!g?.cells?.size) continue;
    // (both ways of Optionen's "Treppen" -- STAIR_BACKS: the stairs walked back two-way or one-way -- so that a
    // change of it builds nothing)
    const was = STAIR_BACKS.on;
    for (const on of [true, false]) { STAIR_BACKS.on = on; for (const k of g.cells.keys()) { const v = variantOf(cellSpec(g, k)); if (!specs.has(v.key)) specs.set(v.key, v.spec); } }
    STAIR_BACKS.on = was;
  }
  const P = { specs, got: 0, all: specs.size, f: 0, onPart: null };
  P.done = baked.buildPort(specs, (got, all, f) => { P.got = got; P.all = all; P.f = f; P.onPart?.(got, all, f); });
  return P;
})();
baked?.setPalette(cels.pal);
// (no bloom -- the original has none; the strip, lit 1 as well
// as glowing, went past the threshold, its halo yellowing the walls by it)
let here = null;                         // the cell the rig stands on (declared before anything can read it: baked.onLoad's timer)
let rebuildSoon = 0;
let warming = false;                     // (the warm-up at load: its world kept till it is done -- the view built after it anyway)
if (baked) baked.onLoad = () => {
  clearTimeout(rebuildSoon);
  rebuildSoon = setTimeout(() => { if (here && !warming) rebuild(here, { ...poseOf(here) }); }, 30);
};

// What stands on a cell's closed side d: the lift
// (where a ring-1 corridor ends at the core: the original's view facing -y
// ends at `_LIFT` whatever the cell holds, app.js), stairs, an object (on a
// wall, or in front of a door: the ashtrays by the lift's doors).
function sideThing(cell, d) {
  if (isLift(graph, cell, d)) return { lift: true };
  const piece = graph.pieces?.[`${cell.x}/${cell.y}/${d}`];   // (vr/demo.js: another bank's)
  if (piece) return { piece };
  const door = cell.doors[d];
  if (door?.stairs) return door.name ? { name: door.name, rec: door.rec, niche: true } : null;
  if (door?.obj) return { name: door.obj.name, rec: door.obj.rec, niche: false };
  const o = cell.objects[d];
  return o ? { name: o.name, rec: o.rec, niche: wantsNiche(SET, o.name) } : null;
}
// (the lift's cabin -- the original's own scene, its palette never the corridor's night (palette 98, corridorPalette) --
// in the floor's own palette: its cap here, its reds liftPixels' `pal`; its door's leaves, seen from the corridor, the
// corridor's -- the user's)
const ownPal = () => corr.palettes[paletteOf(ETAGE)] ?? cels.pal;
// (the lift's door in the original's pixels: _LIFT.M in the floor's palette on its leaves, the picture as it stands shut
// -- each leaf its part of it, moving with it; its ribs, a strip of the picture repeated, on the shaft's plate sliding
// past the gaps. Per palette: vr/baked.js liftPixels -- the user's)
const liftPix = new Map();
function liftPixels() {
  const key = `${palette}|${paletteOf(ETAGE)}`;   // (the corridor's palette for its leaves, the floor's own for its cabin)
  if (liftPix.has(key)) return liftPix.get(key);
  const c = cels.cel('_LIFT');
  let out = null;
  if (c) {
    // (the picture as it is: the black lines added where the leaves meet the opening's frame -- the right's top, the left's
    // foot -- taken out again, the user's; its own black edges kept)
    const raw = c.raw;
    const paint = (x0, y0, w, h) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d'), img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = raw[(y + y0) * c.w + x + x0] * 3, o = (y * w + x) * 4;
        img.data[o] = cels.pal[p]; img.data[o + 1] = cels.pal[p + 1]; img.data[o + 2] = cels.pal[p + 2]; img.data[o + 3] = 255; }
      g.putImageData(img, 0, 0);
      const t = canvasTexture(cv, { mag: 'nearest' });
      t.minFilter = THREE.LinearMipmapLinearFilter; t.channel = 3;   // (its own UVs: vr/baked.js, uv3)
      return t;
    };
    const mat = (t) => new THREE.MeshBasicMaterial({ map: t });
    // (the leaves: each its rectangle of it, past its first column -- the corridor's jamb, its blue and red; the
    // ribs: five of them (they repeat every 5 pixels), from the strip's middle over the left leaf -- toward its ends they
    // darken, a seam each tile -- one row of it, down: no band where the rows change)
    const ribs = paint(13, 10, 25, 1); ribs.wrapS = ribs.wrapT = THREE.RepeatWrapping;
    const red = new THREE.MeshBasicMaterial({ vertexColors: true });   // (the cabin's reds: vr/baked.js redCabin)
    // (the inner door's dark grey, its grooves' shade: the rib row's darkest in palette 1 on every floor -- by the
    // floor's palette it changed from floor to floor, the user's; its light and middle greys the floor's -- grooveDoor)
    const P1 = corr.palettes['1']?.rgb ?? corr.palettes['1'] ?? cels.pal, row = [...Array(25)].map((_, i) => raw[10 * c.w + 13 + i]);
    const p1 = (k) => [0, 1, 2].map((j) => Number(P1[k * 3 + j]) || 0), dark1 = row.map(p1).sort((x, y) => x[0] + x[1] + x[2] - (y[0] + y[1] + y[2]))[0];
    out = { leaves: mat(paint(0, 0, c.w, c.h)), ribs: mat(ribs), red, pal: ownPal(), w: c.w, h: c.h, ribW: 25, ribH: c.h, dark1 };   // (the whole: each leaf its rectangle of it, vr/baked.js dressLift)
  }
  liftPix.set(key, out);
  return out;
}
/** The lift cabin's light box -- the user's: one of the Erlebniswelt's worlds (vr/baked.js cabinDecor), its picture's
 *  band (rows 32..143) and its name under it in the game's white font. Another, at random, each time a lift's doors shut
 *  with you outside (cabinNext). The cabin itself grey in every world (vr/baked.js BIG_CABIN.greys). */
const CABIN_POSTERS = [
  ['wald_pic.png', 'ERLEBNISWELT - WALDLAND'],
  ['pils_pic.png', 'ERLEBNISWELT - PILZLAND'],
  ['ruinen_pic.png', 'ERLEBNISWELT - DIE ALTEN RUINEN'],
  ['vulcano_pic.png', 'ERLEBNISWELT - VULKAN']];
let cabinPosterTex = null, cabinPosterAt = Math.floor(Math.random() * CABIN_POSTERS.length);
const cabinPosterIms = new Map();
function cabinPoster() {
  if (cabinPosterTex) return cabinPosterTex;
  const c = document.createElement('canvas'); c.width = 640; c.height = 256;
  cabinPosterTex = canvasTexture(c, { anisotropy: 4 });
  CABIN_POSTERS.forEach(([file], k) => loadImage(`../assets/png/ROCKDATA/grafix/${file}`).then((im) => {
    cabinPosterIms.set(k, im); if (cabinPosterAt === k) cabinPosterShow(k);
  }).catch(() => {}));
  return cabinPosterTex;
}
/** The light box showing world `k`'s picture. */
function cabinPosterShow(k) {
  cabinPosterAt = k;
  if (!cabinPosterTex) return;
  const im = cabinPosterIms.get(k), c = cabinPosterTex.image, g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  if (!im) { cabinPosterTex.needsUpdate = true; return; }
  g.imageSmoothingEnabled = false; g.drawImage(im, 0, 32, 320, 112, 0, 0, 640, 224);
  const line = fontLine(CABIN_POSTERS[k][1], 'weiss', 3);
  if (line) g.drawImage(line, Math.round((c.width - 2 * line.width) / 2), 224 + Math.round((32 - 2 * line.height) / 2) + 4, 2 * line.width, 2 * line.height);
  cabinPosterTex.needsUpdate = true;
}
/** A lift's doors shut, you outside: the next lift another world than this, at random. */
function cabinNext() {
  const n = CABIN_POSTERS.length;
  cabinPosterShow(n > 1 ? (cabinPosterAt + 1 + Math.floor(Math.random() * (n - 1))) % n : 0);
}
let furnishDims = null;
/** The snack machine built at the load, in both banks' (gmod01 the tower's 10..42, gmod02 the rest), whatever floor
 *  you start on: its first build ~1 s -- else on the first floor with one round where you come out, the lift's arrival
 *  held that long, the user's. Its palettes then with the rest (warmAllPalettes: shared where its colours are the
 *  same); added hidden to the world, its shaders in the warm-up's. */
function warmSnack() {
  const rec = records.findIndex((r) => r.name === 'SNACK');
  if (rec < 0 || !furnishDims) return 0;
  let n = 0;
  for (const set of new Set([setOf(10), setOf(4)])) {
    const g = makeFixture('SNACK', records[rec], (a, y, x) => [a, y, -x], celsAt(set, palette), { ...furnishDims, id: 'warm' });
    g.visible = false; world.add(g); n++;
  }
  return n;
}
const furnish = {
  liftPixels,
  cabinPoster,
  lift: (cell, d) => Boolean(sideThing(cell, d)?.lift),
  niche: (cell, d) => { const t = sideThing(cell, d); return Boolean(t && (t.lift || t.niche)); },
  add(cell, d, at, mesh, key, dims) {
    furnishDims = dims;                  // (the build's options: warmSnack's)
    // (stairs in 3D in the baked look: its stairwell, vr/kitcells.js stairs3D -- no picture; the
    // one-way ones part of it on their middle wall's front, shown with it: tagged for vr/baked.js)
    // (and the room they show from the side, treppes, the only-up ones' picture on both its side walls)
    const threeD = stairs3D(graph, cell.doors[d]);
    if (threeD) {
      const card = (name, half, room) => {
        const g = makeFixture(name, records[records.findIndex((r) => r.name === name)], at, cels, { ...dims, half });
        g.userData = { stairRoom: room, d };
        mesh.add(g);
      };
      if (STAIR_FACE[threeD]) card(cell.doors[d].name, STAIR_FACE[threeD], 'real');
      card('_TREPPO', STAIR_FACE.treppesL, '_s');
      card('_TREPPO', STAIR_FACE.treppesR, '_s');
      return;
    }
    // (a laser barrier: its emitter the cell's own, baked -- corridor.py make_laser_posts; not the old picture)
    if (isLaser(graph, cell, d)) {
      const nameOf = (dd) => graph.pieces?.[`${cell.x}/${cell.y}/${dd}`]?.name ?? cell.objects?.[dd]?.name;
      const across = { 0: 1, 1: 0, 2: 3, 3: 2 }[d];
      // (its beams, switched on (_ISCHE) -- from one of the pair's walls only, to the other's: vr/fixtures.js)
      if (nameOf(d) === '_ISCHE' && (d === 0 || d === 2) && isLaser(graph, cell, across)) mesh.add(makeLaserBeams(at, dims, cels.pal));
      return;
    }
    // (the plantation, out of the tower: its window's view -- corridor.py make_plantation, vr/fixtures.js makeOcean)
    if (isPlantation(graph, cell, d)) {
      if (d === 0) mesh.add(makeOcean(at, dims, { gx: cell.x + 1, d, etage: ETAGE === SCENE || ETAGE === DEMO ? 7 : ETAGE }));   // (out of the tower only: the sun by
      // where it faces; its height by the floor -- the scene, the demo: E7's)
      return;
    }
    const t = sideThing(cell, d);
    if (!t) return;
    // (the info terminal: corridor.py's, cut into the wall -- of the original's picture its screen alone)
    if (isTerminal(graph, cell, d)) {
      // (on its circle, always, the floor's plan, drawn from its cells -- what the original's hand-drawn
      // plans leave out left out (mapShown) -- you on it: vr/terminalmap.js; on its screen the floor's
      // rooms, its buttons moving through them, a line clicked picked -- marked on the plan:
      // vr/terminalui.js -- from the cell before it)
      // (the list: the floor's entries in the tower's directory, as the original's (shared/liftlists.js dirEntries)
      // -- those listed always, `listed` ''; not those never listed ('0') nor those listed by the game's
      // state (none here), nor your own flat ('$', its name yours); the Blender scene, not in it, its doors)
      // (now by the game's state too, as the lift's -- your flat at your Stufe under your name, the user's)
      // (the floor the terminal shows: yours, or the one its up and down buttons went to -- termFloor)
      const shows = termFloor.cell === key && termFloor.etage !== null ? termFloor.etage : ETAGE;
      if (!floorList || floorList.etage !== shows) floorList = listFor(shows);
      // (the plan: the original's, hand-drawn -- its mistakes put right, vr/planfixes.js -- as
      // infoterm.par picks it from the cell before it, "you are here" in it; the Blender scene, no
      // floor of the tower, its cells drawn, you on them)
      const pick = ETAGE === SCENE ? null : terminalPlanOf(ETAGE, cell.x + 1, cell.y);
      const plan = pick && scenes.plans?.[pick.bank]?.[pick.tom];
      const mapKey = plan ? `${pick.bank}/${pick.tom}@${cell.x + 1}/${cell.y}` : 'cells';   // (a terminal's own: its mark)
      if (!floorMaps.has(mapKey)) floorMaps.set(mapKey, plan ? terminalPlanMap(plan, scenes.font, ETAGE, `${pick.bank}/${pick.tom}`, `${cell.x + 1}/${cell.y}`) : terminalMap(levels, ETAGE, scenes.font, mapShown()));
      const floorMap = floorMaps.get(mapKey);
      // (the circle, its plan: the question mark over it, clicked its words -- infoterm.par's zone 10, `f`)
      const planDisc = makeTerminalPlan(at, floorMap.texture, TERMINAL_SCREEN.disc);
      planDisc.userData.terminal = { cell: key, plan: true, gangx: cell.x + 1, gangy: cell.y };
      mesh.add(planDisc);
      terminalPicks.push(planDisc);
      // (VR's up and down through the floors' plans, E1..E23 -- the stairs' floors -- and yours: termFloor)
      if (plan && ETAGE >= 1 && ETAGE <= 23) for (const b of TERMINAL_SCREEN.floors) {   // (only on the stairs' floors, E1..E23 -- above, none: the user's)
        const btn = makeTerminalPanel(at, floorButtonTexture(b.up), b);
        btn.userData.terminal = { cell: key, floorStep: b.up ? 1 : -1, disc: planDisc };
        mesh.add(btn);
        terminalPicks.push(btn);
      }
      if (termFloor.cell === key && termFloor.etage !== ETAGE) showTermFloor(planDisc);   // (rebuilt while looking at another floor)
      const screen = makeTerminalPanel(at, floorList.texture, TERMINAL_SCREEN);
      screen.userData.terminal = { cell: key, screen: true };
      mesh.add(screen);
      terminalPicks.push(screen);
      TERMINAL_SCREEN.buttons.forEach((b, k) => {
        const pick = makeTerminalPanel(at, null, b);
        pick.userData.terminal = { cell: key, button: k };
        mesh.add(pick);
        terminalPicks.push(pick);
      });
      return;
    }
    if (t.piece) {                     // (the other bank's: its pictures, its record -- the bank's own, the
      const { set, name } = t.piece;   // last of that name: corri01.dsc's records gmod01's first)
      const rec = records.findLastIndex((r) => r.name === name);
      // (its words its own bank's record: gmod02's among 24..35, gmod01's the first of the name -- gmod01's _ASCHE is
      // "Rocky Rocks", gmod02's the stationary ionisator, the user's; vr/demo.js recordOf)
      const all = records.map((r, i) => [r.name, i]).filter(([n]) => n === name).map(([, i]) => i);
      const words = (set === 'gmod02' ? all.find((i) => i >= 24 && i <= 35) : all.find((i) => i < 24)) ?? all[0];
      mesh.add(pickable(makeFixture(name, records[rec], at, celsOf(set), { ...dims, id: `${ETAGE}/${key}/${d}` }), key, d, words));
      return;
    }
    if (t.lift) return;                // (the lift is its cell's own door: vr/baked.js)
    mesh.add(pickable(makeFixture(t.name, records[t.rec], at, cels, { ...dims, id: `${ETAGE}/${key}/${d}` }), key, d, t.rec));
  },
};
/** A corridor object, built: tagged with its cell, wall and record, kept for the ray when it has words (wallObjectAt). */
function pickable(g, cell, d, rec) {
  if (g && recordText(rec)) { g.userData.wallObject = { cell, d, rec }; objectPicks.push(g); }
  return g;
}

// What a step's ray lands on: the floors, drawn by nothing.
const pickFloorMat = new THREE.MeshBasicMaterial({ visible: false });

// -- the world around you: rebuilt at every step ------------------------------

let world = null;                        // the group of what is built now
let unfoldedPoses = new Map();           // cell key -> its pose: every cell unfolded round you, in view or not (the walkers')
let placed = new Map();                  // cell key -> its pose { x, z, th } in the world now
let floors = [];                         // what a step's ray may land on
let doors = [];                          // the doors that open, in view
let stairs = [];                         // the 3D stairs' flights, each a target (vr/baked.js buildBaked)
let stairRooms = [];                     // the 3D stairs' rooms: themselves, and as seen from the side (vr/baked.js)
const floorMaps = new Map();             // the info terminals' plans, by picture (vr/terminalmap.js): marked as you go
let floorList = null;                    // their list of the floor's rooms (vr/terminalui.js)
let terminalPicks = [];                  // their screens and buttons, as built: what a click on them does
let objectPicks = [];                    // the corridor objects with words, as built (pickable)
let bedPicks = [];                       // the plantations' beds' meshes (baked: a cell's worth each)
let snackSlots = [];                     // the snack machines, as built: { machine, cell, reader (its faces), bright }
// (the machines' state, one for all (docs/vr-snack.md): off, or the card going in (`since`) and then on -- at the
// machine `id` (vr/fixtures.js snackMachine); kept across rebuilds, put back on the machine built again)
const snack = { state: 'off', id: null, since: 0 };
// (the card's way: up from under the slot on a circle `r` m round, from `arc` degrees to its mouth, `side` m beside it
// at first; then `deep` m in -- all of it, gone into the reader; `move`, `slide` seconds)
// (the hand pushes it in to `push` m, lets go -- back `away` m in `retreat` s -- and the machine takes it the rest)
// (as ani\handin: the card pointing `pitch` degrees up, the hand on it moving its way -- into the machine and up -- from
// `from` m before the slot to `push` m in, in `move` s; then letting go, back `away` m in `retreat` s, the card taken in)
// (its way: level into the slot; before it bending down on a circle `r` m round -- the card along it, its nose up as it comes)
// (its times the original's: ani\handin, 9 frames of 8 ticks (1/70 s each: scenes.json `ticks`, tools/vision/anim.py)
// -- 5 coming, 4 letting go)
const SNACK_IN = { move: 5 * 8 / 70, retreat: 4 * 8 / 70, r: 0.30, from: -0.14, push: 0.15, deep: 0.22, away: 0.12, preview: false };
const snackTotal = () => SNACK_IN.move + SNACK_IN.retreat;
const snackOff = () => snack.state === 'off';
// (a burger on its way: the door moving, the burger out or flying -- the card can't come out, you can't step away)
const snackBusy = () => snack.state !== 'off' && (snack.shelf != null || !!snack.eating || snack.doorSince > 0);
const snackMoney = () => `${game.get('money') ?? 0} Rocks`;
// (the game's font 1 for its screen: its glyphs, its widths, a sheet a colour -- snack.par's rot and weiss)
const snackFont = { glyphs: {}, widths: {}, sheets: {} };
for (const colour of ['rot', 'weiss']) { const im = new Image(); im.onload = () => snackSlots.forEach((sl) => snackShow(sl, sl.id === snack.id && snack.state === 'on' ? 1 : null)); im.src = `../assets/game/scenes/font1_${colour}.png`; snackFont.sheets[colour] = im; }
/** A line in the game's font 1 (`colour`: rot, weiss) on a canvas of its own, `pad` px round it; null while loading. */
function fontLine(line, colour, pad = 0) {
  const F = scenes.font, sh = snackFont.sheets[colour];
  if (!F?.glyphs || !sh?.complete) return null;
  const c = document.createElement('canvas'); c.width = widthOf(F, line, F.widths1) + 2 * pad; c.height = 10 + 2 * pad;
  drawText(c.getContext('2d'), F, sh, line, pad, pad, F.widths1);   // (shared/gamefont.js)
  return c;
}
// (the player's words, snack.par's pr: hovering before the machine -- its lines ('#' between), centred, white on a dark
// band, for `2.5 + 0.06` s a letter, fading out at the end)
const says = new Map();   // (machine id -> { text, since, for, drawn })
function sayCanvas(text) {
  const lines = text.split('#').map((l) => fontLine(l, 'weiss')); if (lines.some((l) => !l)) return null;
  const w = Math.max(...lines.map((l) => l.width)) + 8, h = lines.length * 12 + 4, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = SAY_BACKING; g.fillRect(0, 0, w, h);
  lines.forEach((l, i) => g.drawImage(l, Math.round((w - l.width) / 2), 3 + i * 12)); return c;
}
/** The words floating before you: their dark band (SAY_BACKING) under `c`, on a canvas of its own. */
const SAY_BACKING = 'rgba(0,0,0,0.55)';
function backed(c) {
  const bg = document.createElement('canvas'); bg.width = c.width; bg.height = c.height; const g = bg.getContext('2d');
  g.fillStyle = SAY_BACKING; g.fillRect(0, 0, bg.width, bg.height); g.drawImage(c, 0, 0);
  return bg;
}
function snackSay(sl, text) { if (sl?.say) says.set(sl.id, { text, since: performance.now(), for: 2.5 + 0.06 * text.length, drawn: null }); }
function tickAll() {
  for (const sl of snackSlots) { const S2 = sl.say, sy = says.get(sl.id); if (!S2) continue;
    if (!sy) { S2.mesh.visible = false; continue; }
    const f = (performance.now() - sy.since) / 1000 / sy.for;
    if (f >= 1) { says.delete(sl.id); S2.mesh.visible = false; continue; }
    if (sy.drawn !== S2.mesh) { const c = sayCanvas(sy.text); if (!c) continue;   // (drawn on this panel -- a machine built again (a palette) has a new one)
      const t = canvasTexture(c, { mag: 'nearest', min: 'nearest' });
      S2.mesh.material.map?.dispose(); S2.mesh.material.map = t; S2.mesh.material.needsUpdate = true;
      const k = Math.min(S2.px, S2.maxW / c.width); S2.place(c.width * k, c.height * k); sy.drawn = S2.mesh; }
    S2.mesh.visible = true; S2.mesh.material.opacity = f < 0.8 ? 1 : 1 - (f - 0.8) / 0.2; }
}
// (a line floating in the world, at eye height `SNACK_SAY_AT` m ahead along `dir`, facing you, fading out: words of yours
// that belong to no machine -- the step refused)
const SNACK_SAY_AT = 1.5, SNACK_SAY_FOR = 3.0;
let floatSay = null;
/** The floating line gone -- out of the scene, its texture, material and plane freed (each line makes its own: kept,
 *  one more on the GPU with every object looked at). */
function dropSay() {
  if (!floatSay) return;
  const m = floatSay.mesh; scene.remove(m);
  m.material.map?.dispose(); m.material.dispose(); m.geometry.dispose();
  floatSay = null;
}
function sayAhead(text, dir) {
  const c = fontLine(text, 'weiss', 3); if (!c) return;
  const bg = backed(c), t = canvasTexture(bg, { mag: 'nearest', min: 'nearest' });
  const px = 0.005, m = new THREE.Mesh(new THREE.PlaneGeometry(bg.width * px, bg.height * px), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = 999;
  const eye = camera.getWorldPosition(new THREE.Vector3()); m.position.copy(eye).addScaledVector(dir.clone().setY(0).normalize(), SNACK_SAY_AT); m.lookAt(eye);
  dropSay();
  scene.add(m); floatSay = { mesh: m, since: performance.now() };
}
/** The record a cell's wall `d` holds, for its words: the floor's own, or the other bank's piece's -- its own bank's
 *  (gmod02's among 24..35, gmod01's the first of the name: vr/demo.js recordOf). */
function wallRecord(c, d) {
  if (c.objects?.[d]) return c.objects[d].rec;
  const piece = graph.pieces?.[`${c.x}/${c.y}/${d}`];
  if (!piece) return null;
  const all = records.map((r, i) => [r.name, i]).filter(([n]) => n === piece.name).map(([, i]) => i);
  return (piece.set === 'gmod02' ? all.find((i) => i >= 24 && i <= 35) : all.find((i) => i < 24)) ?? all[0] ?? null;
}
/** A plantation's bed on a wall of your cell a ray meets (baked into the cell: the side of it the hit is on, its
 *  record's words -- `_AMPH1`, "Hier findet die Nahrungsmittelvorsorgung statt", the user's), or null. */
function bedAt(r, p) {
  const c = graph.cells.get(here), hit = c && r.intersectObjects(bedPicks, false)[0];
  if (!hit) return null;
  const out = outwardOf(p.th), al = alongOf(p.th), v = { x: hit.point.x - p.x, z: hit.point.z - p.z };
  const ways = [out, { x: -out.x, z: -out.z }, { x: -al.x, z: -al.z }, al];   // (gangd 0 +y outward, 1 inward, 2 -x, 3 +x)
  const d = [0, 1, 2, 3].reduce((b, k) => (v.x * ways[k].x + v.z * ways[k].z > v.x * ways[b].x + v.z * ways[b].z ? k : b), 0);
  const side = d < 2 ? al : out, along = Math.abs(v.x * side.x + v.z * side.z);   // (along its wall)
  if (c.near[d] || !isPlantation(graph, c, d) || along > (baked?.cell ?? CELL) / 2) return null;   // (on your cell's own wall)
  const rec = wallRecord(c, d), text = rec === null ? null : recordText(rec);
  return text ? { d, rec, text, at: { x: p.x + ways[d].x * 1.3, z: p.z + ways[d].z * 1.3, top: 2.0 }, distance: hit.distance } : null;
}
/** A corridor object's words, where it stands -- whatever you look at or click (the user's): over its middle, at
 *  your eyes' height (all of them, the user's -- the snack machine's words their own place), 30 cm out from its wall,
 *  across the corridor; fading. */
function objectSay(obj) {
  // (its lines, `#` between -- the terminal's plan's two -- each centred)
  const ls = String(obj.text).split('#').map((l) => fontLine(l, 'weiss', 3)); if (ls.some((l) => !l)) return;
  const c = document.createElement('canvas'); c.width = Math.max(...ls.map((l) => l.width)); c.height = ls.reduce((h, l) => h + l.height, 0) - 6 * (ls.length - 1);
  ls.reduce((y, l) => { c.getContext('2d').drawImage(l, Math.round((c.width - l.width) / 2), y); return y + l.height - 6; }, 0);
  const bg = backed(c), t = canvasTexture(bg, { mag: 'nearest', min: 'nearest' });
  const p = poseOf(here);
  let mid;
  if (obj.object) { obj.object.updateWorldMatrix(true, true); mid = new THREE.Box3().setFromObject(obj.object).getCenter(new THREE.Vector3()); }
  else mid = new THREE.Vector3(obj.at.x, 0, obj.at.z);   // (a bed: over its side of the cell)
  const n = obj.toward ? obj.toward.clone() : new THREE.Vector3(p.x - mid.x, 0, p.z - mid.z), far = obj.toward ? Math.hypot(headPos().x - mid.x, headPos().z - mid.z) : n.length(); n.normalize();   // (from it to the corridor's middle: off its wall -- or `toward`, a lift's inside)
  // (as large, from the corridor's middle, as the other lines 1.5 m away -- SNACK_SAY_AT)
  const px = 0.005 * Math.max(1, (far - 0.3) / SNACK_SAY_AT);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(bg.width * px, bg.height * px), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = 999;
  m.position.set(mid.x, headPos().y, mid.z).addScaledVector(n, 0.3);   // (every object's at your eyes' height -- the user's; the snack machine's its own)
  m.lookAt(m.position.clone().add(n));
  dropSay();
  scene.add(m); floatSay = { mesh: m, since: performance.now() };
}
function fadeSay() {
  if (!floatSay) return; const f = (performance.now() - floatSay.since) / 1000 / SNACK_SAY_FOR;
  if (f >= 1) { dropSay(); return; }
  floatSay.mesh.material.opacity = f < 0.7 ? 1 : 1 - (f - 0.7) / 0.3;
}
const snackWrite = (sl) => { Object.assign(snackFont, { glyphs: scenes.font?.glyphs ?? {}, widths: scenes.font?.widths1 ?? {} });
  if (snack.note) sl.screen.write(snack.note, 'rot', snackFont);   // (a refusal: in red, snack.par's)
  else if (snack.selected != null) { const [nm, pr, bx] = BURGERS[snack.selected];
    sl.screen.write([nm, `${pr} Rocks`], 'weiss', snackFont, { image: HAMI.images[0], x: HAMI.x, y: HAMI.y }, [bx, bx]); }
  else sl.screen.write(['Kontostand', snackMoney()], 'rot', snackFont); };
/** The machine the ray (set) lands on, from the cell before it, or null. */
function snackOnRay() {
  const mine = snackSlots.filter((sl) => sl.cell === here);
  // (the first of it shown: three.js's rays meet hidden meshes too -- its words' panel, the card, the burger)
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  // (and not its words' panel: the ray goes through the text, to the reader behind it)
  const words = new Set(mine.map((sl) => sl.say?.mesh).filter(Boolean));
  const hit = mine.length ? ray.intersectObjects(mine.map((sl) => sl.machine), true).find((h) => shown(h.object) && !words.has(h.object)) ?? null : null;
  const sl = hit ? mine.find((s2) => { let o = hit.object; while (o && o !== s2.machine) o = o.parent; return o === s2.machine; }) : null;
  if (sl) snackHitObject = hit.object;   // (what of it: its card reader, its card -- useSnack)
  return sl;
}
let snackHitObject = null;
/** A machine's card and screen as its state has them: `t` 0..1 along the card's way, null not shown. */
function snackShow(sl, t) {
  if (!sl.card) return;
  if (t === null && SNACK_IN.preview && snack.id !== sl.id) {   // (`preview`: off, card and hand shown where they start -- the user's, to look at them)
    const I = SNACK_IN, d = I.from, pz = d >= 0 ? [d, 0, 0, 0] : [I.r * Math.sin(d / I.r), -I.r + I.r * Math.cos(d / I.r), 0, -d / I.r]; sl.card.place(...pz); sl.card.hand(...pz, 0); }
  else if (t === null || t >= 1) { sl.card.mesh.visible = false; sl.card.hand(null); }   // (in: inside the reader, unseen)
  else { const ease = (x) => x * x * (3 - 2 * x), I = SNACK_IN, ta = I.move / snackTotal();
    const at = (d) => (d >= 0 ? [d, 0, 0, 0] : [I.r * Math.sin(d / I.r), -I.r + I.r * Math.cos(d / I.r), 0, -d / I.r]);   // (d m along its way from the slot's mouth)
    if (t < ta) { const pz = at(I.from + (I.push - I.from) * ease(t / ta)); sl.card.place(...pz); sl.card.hand(...pz, 0); }
    else { const u = ease((t - ta) / (1 - ta)); sl.card.place(...at(I.push + (I.deep - I.push) * u)); sl.card.hand(...at(I.push), I.away * u); if (u > 0.98) sl.card.hand(null); } }   // (let go: the hand back, the card taken)
  const on = snack.state === 'on' && snack.id === sl.id;
  // (its door as it is -- a machine built again (a palette, a rebuild) mid-way: the one in use where its door is in its
  // move, the loop moving it on and the hand coming for the burger then; another shut, the state left alone)
  if (snack.id === sl.id && snack.state !== 'off') { if (sl.burger) sl.burger.visible = snack.doorOpen && snack.shelf != null; if (snack.doorSince > 0 || snack.doorOpen) snackDoorAt(sl); else sl.door?.open(0); }
  else { sl.door?.open(0); if (sl.burger) sl.burger.visible = false; }
  if (sl.screen) { sl.screen.on.visible = on; sl.screen.off.visible = !on; if (on) snackWrite(sl); }
}
/** The machine clicked: off -- its card goes in, then it is on; on, its card reader (or the card) -- the card comes out, then it is off. */
// (the burgers, snack.par's: button k's name and price)
// (and the x its wr writes them at: snack.par moves the long ones left)
// (its calories, snack.par's add kalorie; FULL its 600 -- Snackbar Locker's limit, docs/vr-snack.md)
const BURGERS = [['Algenburger', 4, 120, 80], ['Bick Meck', 6, 120, 100], ['Algo Rojal TS', 7, 116, 120], ['Dönerburger', 5, 118, 110]];
const SNACK_FULL = 600;
// (its picture: snack.par's BIGANI ani\hami 1 -- its first frame, at 114/61 (scenes.json anims.hami); the others fade
// it out, for later)
const HAMI = { x: 114, y: 61, images: [0, 1, 2, 3].map((i) => { const im = new Image(); im.src = `../assets/game/scenes/anim_hami_0${i}.png`; im.onload = () => { if (snack.state === 'on' && snack.selected != null) { const sl = snackSlots.find((s2) => s2.id === snack.id); if (sl) snackWrite(sl); } }; return im; }) };
const onReader = (sl) => sl.reader.includes(snackHitObject) || snackHitObject === sl.card?.mesh;
const onButton = (sl) => sl.buttons.indexOf(snackHitObject);
/** What a machine's part pointed at says (snack.par's INIT: `DEF 0 Nufffffffff`, its zones 6 and 7 the question
 *  mark's -- `PR Dies ist der Snack-Mon.`, `PR Dies ist die Snack-Ausgabe.`), on or off (the user's: the original's only
 *  with the card in), else null. Its card reader's (zone 8, "KL-6203. Die Standard-Kartenleseeinheit.") not: in VR the
 *  reader takes the card in and gives it back (docs/vr-snack.md). */
const snackPartText = (sl) => (snackHitObject && (snackHitObject === sl.screen?.on || snackHitObject === sl.screen?.off) ? 'Dies ist der Snack-Mon.'
  : snackHitObject && snackHitObject === sl.door?.door ? 'Dies ist die Snack-Ausgabe.' : null);
function useSnack(sl) {
  { const t = snackPartText(sl); if (t) { snackSay(sl, t); return; } }   // (its screen, its dispenser: what they are -- snack.par's zones 6, 7)
  if (snack.state === 'off') { if (onReader(sl)) {
      // (snack.par's INIT: no job, or too full -- said, and the card not even in: its checks come before handin;
      // else in it goes, and very hungry said so)
      const kal = game.get('kalorie') ?? 0;
      const no = (game.get('stufe') ?? 0) === 0 ? 'Meine EuroCard paßt leider nicht!#Und sonst kommt da auch nichts raus.'
        : (SNACKBAR.way === 'original' ? kal > 750 : kal >= SNACK_FULL) ? 'Ich bin eigentlich völlig satt!#Da muß ich gar nichts mehr essen.' : null;   // (Locker: from 600 -- more would be paid for nothing)
      if (no) { snackSay(sl, no); return; }
      snack.state = 'in'; snack.id = sl.id; snack.since = performance.now(); snack.reject = null;
      snack.elo = kal;   // (snack.par's INIT `set elo kalorie`: what you had coming -- Snackbar Original puts it back)
      if (kal < 100) snackSay(sl, 'Endlich etwas zu essen.#Ich habe einen Superhunger!'); } return; }
  if (snack.id !== sl.id) { if (onReader(sl)) snackSay(sl, 'Meine Karte ist noch im Automaten gegenüber.'); return; }   // (the other machine's reader)
  if (snack.state !== 'on') return;
  if (onReader(sl) && snackBusy()) return;
  if (onReader(sl)) { snack.state = 'out'; snack.since = performance.now(); snack.selected = null; snack.note = null; snack.shelf = null; snackDoor(sl, false); return; }   // (a burger left: gone, paid for -- the plan's)
  if (snack.shelf != null) return;   // (a burger out: the buttons nothing)
  const k = onButton(sl);   // (a button: its burger on the screen -- the plan's SELECTED k, docs/vr-snack.md)
  if (k < 0 || !sl.screen) return;
  presses.set(sl.buttons[k], { sl, since: performance.now() });   // (pressed: in and out again)
  if (snack.selected !== k) { snack.selected = k; snack.note = null; snackWrite(sl); return; }
  // (pressed again: bought -- not with too little money, nor past the limit; then paid, the door open, the burger there)
  const [, price, , kcal] = BURGERS[k], money = game.get('money') ?? 0, kal = game.get('kalorie') ?? 0;
  snack.selected = null;
  if (money < price) { snack.note = ['Du hast zu', 'wenig Geld!']; snackSay(sl, 'Ohne Kohlen nix zu holen'); }
  else { game.set('money', money - price); snack.shelf = k; snack.note = null; snackDoor(sl, true); }
  snackWrite(sl);
}
/** Eaten: its calories, the door shut, the burger back in place unseen; past the limit the card out (docs/vr-snack.md). */
// (the hand taking the burger: in from `from` m before the plate's edge in `reach` s, then both `out` m out in `back` s)
// (its times the original's, 14 ticks a frame -- snack.par's queue played last first, each backwards (0EC8:09DB,
// 0BB7:0953; docs/format.md): handham the hand coming, 7 frames; handham1 gripping, 4, still; hh2 and hh3 taking it
// out, 6 and 4 -- the last 2 of hh3 the window shutting)
const SNACK_PICK = { from: 0.40, reach: 7 * 14 / 70 / 2, grip: 0.2, back: 10 * 14 / 70 / 2, out: 0.40, over: 0.06, preview: false };   // (reach and back at twice the original's pace -- the user's: 0.7 s and 1.0 s, not 1.4 and 2.0; the grip 0.2 s, not 0.8)   // (over: m higher at `from`; preview: shown at its start when still -- the user's, to look at it)
const pickRest = (sl) => { if (!sl?.pick) return; if (SNACK_PICK.preview && sl.plateFront) sl.pick.place(sl.plateFront, SNACK_PICK.from, SNACK_PICK.over); else sl.pick.place(null); };
function snackEaten(sl) {
  const k = snack.shelf; snack.shelf = null;
  game.set('kalorie', (game.get('kalorie') ?? 0) + BURGERS[k][3]);
  if (sl) { snackDoor(sl, false); sl.burger.scale.setScalar(1); sl.burger.position.set(0, 0, 0); snackWrite(sl); }
  const kn = game.get('kalorie') ?? 0;   // (snack.par's labertext: a remark by the new total)
  // (snack.par 184..188 as it is: past 600 sick, the calories back to what you had coming, at least 600 -- Original:
  // this visit's burgers lost if you came in over 600, though paid, and the machine on. Locker -- the card only taken
  // under 600, so this is 600 -- and the card out once at 600: nothing more to be paid for nothing)
  if (kn > SNACK_FULL) {
    game.set('kalorie', Math.max(Number(snack.elo) || 0, SNACK_FULL)); snackSay(sl, 'Wenn ich noch mehr esse, muß ich mich übergeben!');
  } else snackSay(sl, kn > 400 ? 'Jetzt bin ich so richtig gut satt.' : kn > 250 ? 'Hat das gut geschmeckt!'
    : kn > 150 ? 'Da kann man glatt noch einen von essen!' : kn > 100 ? 'Supergut.#Aber mein Hunger ist noch lange nicht gestillt!' : 'Hätte ich nicht bald etwas zu essen bekommen,#wäre ich erschöpft umgefallen!');
  if (SNACKBAR.way === 'locker' && kn >= SNACK_FULL) { snack.state = 'out'; snack.since = performance.now(); snack.selected = null; snack.note = null; }
}
// (a button pressed: `SNACK_PRESS` m into the machine in `in` s, held `hold`, out in `back`)
const SNACK_PRESS = { deep: 0.012, in: 0.06, hold: 0.05, back: 0.15 }, presses = new Map();
function pressAll() {
  for (const [m, pr] of presses) { const t = (performance.now() - pr.since) / 1000, P2 = SNACK_PRESS;
    const f = t < P2.in ? t / P2.in : t < P2.in + P2.hold ? 1 : Math.max(0, 1 - (t - P2.in - P2.hold) / P2.back);
    if (pr.sl.out) m.position.copy(pr.sl.out).multiplyScalar(-P2.deep * f);
    if (t > P2.in + P2.hold + P2.back) { m.position.set(0, 0, 0); presses.delete(m); } }
}
/** Its door opening (sliding up, `SNACK_DOOR` s) or shutting -- `now`: at once; the burger in the box behind it. */
const SNACK_DOOR = { open: 9 * 14 / 70, shut: 2 * 14 / 70 };   // (the original's: hambur backwards opening it, 9 frames of 14 ticks; hh3's last 2 shutting it)
// The sound: the game's own FXDRIVER on the game's own chip, in the page (vr/chipsound.js) -- the songs (playTune,
// fadeTune), the `fx` effects on their voices over the song loaded (the lift's, voice 5 over `rfjobmus`, voice 10 its
// hi-hat; the snack machine's over the corridor's song), the rooms' keys (`so fx`). One chip as the game has one: an
// effect's patch stays on its voice till the music's next instrument there, a key again is the note off and on
// microseconds apart, its attack from the level the note is at (the user's). The music's slider on the music's
// voices, the effects' on the voices an effect or a key played last. No MP3s, no WAVs.
/** The sliders on the chip's two outputs; the context running once the browser lets it (heard). */
function chipVolumes() {
  chipSound.volumes(VOL.music / 100, VOL.fx / 100);
  if (heard) chipSound.resume();
}
const notesOn = new Set();               // (the voices a key has sounded: `fx 99`'s)
// (a room's playable keys, the Kapelle's organ and the music shop: a key's `so fx` calls played as it is typed, on the
// timbres of the song the room loaded (its script stopped the music first: the song loaded here, nothing playing); a
// key replaces the last on the same voices, as the driver's channels do; the keyboard given back or the room left, all
// let go (`fx 99`: their notes off, the level 0). The user's)
async function playNote(room, key) {
  const r = (await chipData)?.rooms?.[room], n = r?.keys?.[key] ?? r?.keys?.[key.toUpperCase()];   // (the script's keys as written, `key'Y`: either case, as it matches)
  if (!n) return;
  if (chipSound.loaded !== r.song) { chipSound.load(r.song); tuneNow = null; }
  for (const c of n.calls) notesOn.add(c[0]);
  chipVolumes();
  chipSound.so(n.calls);
}
function notesOff() { if (!notesOn.size) return; const v = [...notesOn]; notesOn.clear(); chipSound.off(v); }
/** `fx n ch` (n 99: its voice off), on the song loaded's timbres. */
function chipFx(n, ch) {
  chipVolumes();
  chipSound.fx(n, ch);
  globalThis.trailerOnFx?.(n, ch);   // (the trailer's: the page's own effects marked for its sound track -- a recording has no audio)
}
function snackDoor(sl, open, now = false) {
  if (!now && open === Boolean(snack.doorOpen)) return;   // (already so, or on its way: a card taken out with the door shut shut it
  // again -- from open: snackDoorAt plays the move from the other end)
  if (open && !now) chipFx(10, 5);   // (snack.par's `fx 10 5`: the loaded song's slot 21 on voice 5 -- the corridor's)
  snack.doorOpen = open; snack.doorSince = now ? -Infinity : performance.now();
  if (sl.burger) sl.burger.visible = open;
  snackDoorAt(sl);
}
function snackDoorAt(sl) {
  if (!sl.door) return;
  const f = Math.min(1, (performance.now() - snack.doorSince) / 1000 / (snack.doorOpen ? SNACK_DOOR.open : SNACK_DOOR.shut)), e = f * f * (3 - 2 * f), t = snack.doorOpen ? e : 1 - e;
  sl.door.open(t);
  // (fully open with a burger behind it: out it flies, to you -- the user's)
  if (f >= 1 && snack.doorOpen && snack.shelf != null && !snack.eating && snack.doorSince > 0) snack.eating = performance.now();
  return f < 1;
}
const terminalPic = await megaPack.then((M) => { const p = M?.head.pictures['infoterm.pi']; return p ? { ...p, px: M.bytes(p.at) } : null; })
  .then((p) => p ?? fetch('../assets/game/mega/infoterm_pi.json').then((r) => r.json())).catch(() => null);   // (infoterm.pi: the list's ground)
loading.mark('kit, terminal');
// (every floor's terminal plans and the terminals' font sheets, at the first load: a floor's terminal built later --
// the stairs, L -- draws from them, nothing fetched then: vr/terminalmap.js sharedImage)
const terminalImages = preloadImages([...Object.values(scenes.plans ?? {}).flatMap((bank) => Object.values(bank).map((p) => `../assets/game/${p.png}`)),
  ...['1gelb', '1weiss', '2:infoterm'].filter((n) => scenes.font?.sheets?.[n]).map((n) => `../assets/game/${scenes.font.sheets[n]}`)]);
// (the rooms behind doors, for now the demo floor's door beside the lift: every room picture there, one at a time -- N
// and M the last and the next, numbered 1..224 in the game data's order (scenes.json `scenes`), the room scripts that
// show each named (rooms.json `pic`); the first flat's (spiel11's INIT, `pic grafix\raum224.mix`) at the start.
// Their pictures and cels all loaded now, at the first load; a room built (vr/room.js) when first shown -- no new shaders)
const DEMO_ROOM_DOORS = { '39/1': 'mix', '34/3': 'pano', '33/3/0': 'erl10', '33/3/1': 'games', '32/3/1': 'erl21', '32/3/0': 'erl16', '31/3/0': 'erl11', '31/3/1': 'pier' };   // (and the Erlebniswelt's: E10's, E21's, E16's, E11's; the Pier -- a cell with a door on each side: cell/side)
const PIER_ROOM = { script: 'pier' };   // (the Pier's room: its own view, no script in the original's rooms)
/** What a door of the demo floor leads to: by its cell and side (d), else its cell. */
const roomDoorKind = (cell, d) => ROOM_DOORS[`${cell}/${d}`] ?? ROOM_DOORS[cell];
let ROOM_DOORS = ETAGE === DEMO ? DEMO_ROOM_DOORS : {};   // (the door beside the lift: the room pictures; the
// door at 34/3, on the ring: the panorama rooms -- the original's scrolling ones, docs/vr-rooms.md)
// (the panorama rooms' scripts, numbered on after the room pictures (225..231) -- Wasserplattform, Instandsetzung (E8;
// E43's 08400900 its pictures), Piano Bar, Labor, LBS-Zentrale, the loft, Rocky's lair in the underworld)
// (loaded whatever floor the page starts on: the demo floor reached by L, its rooms then ready)
const PANO_LIST = ['03801000', '08360900', '27800400', '32801100', '34200300', 'loft', 'rockboes'];
let panoPick = 0;
// (their arcs, degrees, where not 90 for every 320 px (at least 180): Rocky's lair 340, the gap behind you a wall, no
// door (360 closed it) -- the user's. The LBS-Zentrale's was 270, its three counters round the three directions of its
// doors round the tower (its `start`s 0, 170, 320); 180 now, as its 640 px want -- the user's, 2026-12-22)
// (Rocky's lair: 340 left a gap narrower than the door's wall (P0.door either side), which stood over the picture's ends
// there -- the user's, 2026-12-23: the arc closed only as far as that wall, its ends on its edges: 331 degrees)
const PANO_ANGLE = { rockboes: 360 - 2 * THREE.MathUtils.radToDeg(Math.asin(ROOM_VIEW.pano.door / ROOM_VIEW.pano.r)) };
// (their floor, ceiling and walls where not black: the LBS-Zentrale's neutral solid tones -- the user's, 2026-12-22;
// no two faces that meet in a corner the same, or the corner is gone: the door's wall darker than the side walls)
const PANO_SIDES = { '34200300': { floor: 0x5c5a56, ceiling: 0xb4b1aa, left: 0x8c8983, right: 0x8c8983, wall: 0x726f6a } };
// (their arc's radius and place where not 6 m round you: the LBS-Zentrale's 15 m (20 tried), its middle on the door's wall -- the
// picture starting at the wall either side, its middle facing the door; no side walls -- the user's, 2026-12-22)
// (the Instandsetzung's too, at its own 6.55 m -- its two scripts, the room from its two corridor doors: no side walls,
// the picture from the door's wall either side -- the user's, 2026-12-22)
// (an oval -- 1.4 times as deep as wide: its middle further from you, the user's -- its pixels evenly along it)
const OVAL = { onWall: true, oval: 1.4 };   // (the Instandsetzung's, then the Wasserplattform's, the Piano Bar's, the Labor's and the loft's -- the user's, 2026-12-23)
const PANO_FORM = { '34200300': { radius: 15, onWall: true }, '08360900': OVAL, '08400900': OVAL, '03801000': OVAL, '27800400': OVAL, '32801100': OVAL, loft: OVAL };
// (the original's moving clouds, `wolk` -- shared/wolk.js: what ROCK.EXE does, each picture's sky, the pace; here on a
// layer just before a box room's picture, wherever its script runs `wolk` (vr/roomscript.js) -- the user's, 2026-12-22)
// (wolke, RGBA 320x200; by picture: its sky (wolkMask))
const wolk = { clouds: null, masks: new Map() };
// (pictures a panorama's script shows that are rooms of their own: the LBS-Zentrale's three counters close up -- the
// Jobvermittlung, the Servicezentrale, the Sparkasse -- each a box room built from it (its band, its edges' colours, as
// the plain pictures' rooms), walked into, and the nearer view at its counter (`jobnah`, `lbsnah`, `sparnah`, the person
// a cut-out on it) one more; the panorama again when the script shows it (`j begin`'s `back`s). Not half the arc black
// beside them, nor the panorama dimmed round them -- the user's, 2026-12-22). Each with its column on the panorama:
// its counter's middle (the script's `start`s 0, 170, 320, plus 160), where you face coming back out (shopFacing)
const PANO_SHOPS = { '34200300': new Map([['jobmit.pic', 160], ['lbsmit.pic', 330], ['sparmit.pic', 480], ['jobnah.pic', 160], ['lbsnah.pic', 330], ['sparnah.pic', 480]]) };
/** How deep a panorama's shop is: its counter 1, the nearer view at it 2 (the panorama 0). */
const shopDepth = (pic) => (!pic ? 0 : /nah\.pic$/.test(pic) ? 2 : 1);
// (the Erlebniswelt's floors the demo floor's doors lead to: its INIT's row of the atrium (`xe Y`) and n (E10's + 4,
// its ceiling over it) -- erlebnis.par)
const ERLEBNIS_AT = { 10: [444, 4], 11: [370, 8], 12: [340, 0], 13: [290, 0], 14: [262, 0], 15: [225, 0], 16: [192, 0], 17: [168, 0],
  18: [145, 0], 19: [125, 0], 20: [102, 0], 21: [83, 0], 22: [59, 0], 23: [29, 0], 24: [0, 0] };   // (every floor of it: its INIT's table)
// (the landings' decks set by hand, the picture's row of their upper edge -- the user's: E21's and E18's at the foot of
// their passage's door to the Wohnwelt, its sill on the ledge -- E21 row 140, E18 row 206; E16's, its one walkway the
// Pilzland's, into the dark green under the mushroom -- row 244; the rest at the painting's horizon, for now)
// (E11's a row over the purple line round the atrium, the front of its shops' floor -- row 453's upper edge, its 2 cm
// under it; E10's on the picture's black bottom row, row 550's upper edge, as E11's)
const ERLEBNIS_DECK = { 21: 140, 18: 206, 16: 244, 11: 453, 10: 550 };
const ERLEBNIS_RAISE = { 21: 0.3, 18: 0.3, 16: -1.3, 13: -1.0, 14: 1.55, 11: -0.02, 10: -0.02 };   // (m on top of that, by hand -- the user's)
// (and E11's shops' walkway: a ring along the inside of the picture, 5 m wide, at its landing's height -- the user's)
const ERLEBNIS_OUTER = { 11: [20.0, 459] };   // (E11's ring along the picture: 20 m wide, a ledge on its inner edge, its underside at row 459's upper edge -- the dark blue's foot: the user's)
const ERLEBNIS_LIFT = [10, 11, 13, 14, 16, 18, 21];   // (the floors the lift lets you out into it: aufzug.par's zone 7)
// (the walkways erlebnis.par builds, `megaani steg.gra` after `add elo N` -- the floor, N: the picture's column 640 + N
// from any door (the sector's start and its `elo` cancel), each at its place's zone: the Schwimmbad, the passage to the
// Wohnwelt, the Ruinen on E21; the Pilzland E16; the Waldland, the Tower Hall, Vulcano E13; the passage E18)
const ERLEBNIS_BRIDGES = [[21, 56, 1], [21, 190, 2], [21, 944, 21], [16, -120, 3], [13, 186, 4], [13, 498, 18], [13, 686, 20], [18, 678, 22],
  [10, 317, 19, true],   // (floor, the scroll's add, the place's zone; a path on the floor: E10's to the Kapelle, its zone's middle -- the user's)
  // (E11's eight out to its outer ring, there for good -- N, NE, E ... round the compass, the room's angles k * pi / 4, the
  // landing's column 1280 - 160 k: the user's)
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [11, 640 - 160 * k, 0, 'ring'])];
let atrium = null;                        // (its picture, loaded with the page)
let atriumOver = {};                      // (E11's ground and E10's ceiling, lev11gnd / lev10dec: the ring's top and underside)
let atriumWhere = { gx: 34, d: 0 };       // (the door you came in by: the outlook's compass -- placeRoom)
const atriumViews = new Map();            // etage -> the atrium, you on its floor
/** The Erlebniswelt's zones: `erlebhot.pic`, the atrium at a quarter of its pixels -- 320 x 200, a zone a 4 x 4 of
 *  them, rows from its INIT's Y / 4, columns from 200 (sector 0's 800 / 4: ERLEBNIS_C0) -- six rows lower than the
 *  picture's (its 7680 less: web/app.js erlebnisZones); on your floor's band its last rows, 136..143, zone 23, back
 *  to the lift. `x` the room's picture's column, `y` the screen's row of your band (32..143; above it less, below more:
 *  no zone -- the other floors' things seen, not clicked). */
let erlebnisHot = null;
/** The Erlebniswelt's hot map, 320 x 200 (scenes.json erlebnis.zones, runs), once; null without it. */
function erlebnisHotMap() {
  const E = scenes.erlebnis;
  if (!E?.zones) return null;
  if (!erlebnisHot) { erlebnisHot = new Uint8Array(64000); let k = 0; for (let i = 0; i < E.zones.length; i += 2) erlebnisHot.fill(E.zones[i + 1], k, k += E.zones[i]); }
  return erlebnisHot;
}
function erlebnisZone(view, x, y) {
  const A = view.userData.atrium;
  if (!erlebnisHotMap()) return 0;
  // (all of it, from any landing -- the user's: whose floor a place is the script says, `Es liegt in Ebene 21`; the lift's
  // strip, zone 23, its rows of your view, gone: the lifts are in the pillar now)
  const p = y - ROOM_VIEW.row0 + A.bandRow0, row = Math.floor((p + 6) / 4), col = Math.floor((((800 + Math.floor(x)) % 1280) + 1280) % 1280 / 4);
  return row >= 0 && row < 200 ? erlebnisHot[row * 320 + col] : 0;
}
/** The floor of the Erlebniswelt you are on: the game's `etage` (a shop's way back sets it), else E21. */
const erlebnisFloor = () => { const e = Number(game.get('etage')); return ERLEBNIS_AT[e] ? e : 21; };
/** Your eyes over the sea in the Erlebniswelt on floor `etage`: its floor -- E10's -- 60 m over it (the windows' rule:
 *  10 m and 5 m a floor), then where you stand in it, as high as it is (not 5 m a floor: the user's), your eyes over that. */
const ERLEBNIS_FLOOR_ABOVE = 60;
function atriumAbove(etage) {
  const A = atriumViews.get(etage)?.userData.atrium;
  return A ? ERLEBNIS_FLOOR_ABOVE + (-EYE - A.bottom) + EYE : 10 + 5 * etage + EYE;
}
/** The Erlebniswelt's pillar lit live (vr/room.js pillarMaterial): the sun where the outlook has it, weaker toward the
 *  horizon, none at night (the user's). */
function lightPillar(view) {
  const P = view.userData.atrium?.pillar;
  if (!P || P.userData.lit) return;
  P.userData.lit = true;
  const u = P.material.uniforms;
  P.onBeforeRender = () => {
    const { sun } = skyNow();
    u.sun.value.copy(sun);
    const up = THREE.MathUtils.smoothstep(sun.y, 0, 0.3), day = THREE.MathUtils.smoothstep(sun.y, -0.12, 0.10);
    u.day.value = day; u.sunI.value = day * (0.4 + 0.6 * up);
  };
}
/** The Erlebniswelt with you on floor `etage`: where its band ends -- its `xe Y n`'s first row, + 112 (vr/room.js). */
function atriumView(etage) {
  ATRIUM.pal ??= corr.palettes['3'] ?? corr.palettes[paletteOf(DEMO)];   // (its own palette, always: palette 3 -- the user's)
  if (!atriumViews.has(etage) && atrium && ERLEBNIS_AT[etage]) {
    // (a floor: its view's first row of the picture -- its `xe Y n`'s, the screen's 32 -- and its landing's deck where set
    // by hand, ERLEBNIS_DECK; else vr/room.js puts your eyes at the painting's horizon)
    const floor = (e) => { const [Y, n] = ERLEBNIS_AT[e]; let o = Y * 1280 + 800 + 320 * (n & 3); if (o > 7680) o -= 7680; return { r0: Math.floor(o / 1280), deck: ERLEBNIS_DECK[e] ?? null, raise: ERLEBNIS_RAISE[e] ?? 0, outer: ERLEBNIS_OUTER[e] ? [...ERLEBNIS_OUTER[e], atriumOver] : null }; };
    atriumViews.set(etage, buildAtriumView(atrium, floor(etage), EYE, (r) => makeOutlook(r, () => ({ ...atriumWhere, etage, above: atriumAbove(etage) }), AHAZE),
      ERLEBNIS_LIFT.map(floor), ERLEBNIS_BRIDGES.map(([e, off, zone, kind]) => ({ floor: floor(e), col: (((640 + off) % 1280) + 1280) % 1280, zone, ground: kind === true, ring: kind === 'ring' }))));
    shareGeometry(atriumViews.get(etage), ATRIUM_GEOS);   // (the landings' 18,876 geometries 1,019 shapes: one each -- the user's, 2026-12-31)
  }
  return atriumViews.get(etage) ?? null;
}
const ATRIUM_GEOS = new Map();   // (fingerprint -> the one geometry: shareGeometry)
const panoData = new Map(), panoViews = new Map();   // script -> { data, pics, width } ; built
const roomNames = new Map();   // room script -> its directory name (tower.json), for the status
const ROOM_LIST = Object.keys(scenes.scenes ?? {});
let roomPick = Math.max(0, ROOM_LIST.indexOf('raum224.mix'));
const roomScripts = new Map();
const roomInfo = new Map();
const ROOM_SUBMARINE = ['02131500', '02161500'];
// (the submarine hall's way back, zone 2 -- the original's strip under the picture, rows 136..143, a line at your feet
// here -- the submarine itself and its pool too: [zone, x0, x1, y0, y1] in the picture's pixels, where it has no zone of
// its own -- the user's)
/** The submarine hall's way back, zone `z` of it: its pointer the question mark till it is clicked -- its handler's
 *  `cnt1`, "Hier geht's zurück ins Uboot" -- then the arrow, the next click the ride (the user's; the Erlebniswelt's so). */
const subWay = (z) => (z === 2 && ROOM_SUBMARINE.includes(roomRun?.room)) || loftWay(z);
/** The loft's guests, zone 1 (`if hot1`, the closing conversations): two clicks as the submarine's -- roomClick. */
const loftWay = (z) => z === 1 && roomRun?.room === 'loft';
const ROOM_ZONES_ADDED = Object.fromEntries(ROOM_SUBMARINE.map((k) => [k, [[2, 70, 256, 96, 143]]]));
/** The room's zone at its picture's pixel (x, y): its script's (vr/roomscript.js zoneAt), else one added here. */
/** The middle, across, of zone `z` clicked (roomZone's { zone, x, px }): the run of the picture's columns either side
 *  of the click with the zone in any row (its hot map's 2-pixel steps) -- the object there, not one of the same zone
 *  elsewhere; in a panorama's whole width (px). */
function zoneMid(z) {
  const has = (x) => { for (let y = 0; y < 200; y += 2) if (roomZoneAt(x, y) === z.zone) return true; return false; };
  const ov = inRoom.overlay, end = ov?.pano && ov.backName ? 320 : (inRoom.view?.userData.pano?.width ?? 320);   // (a picture shown on a panorama: its own 320)
  let a = z.x, b = z.x;
  while (a - 2 >= 0 && has(a - 2)) a -= 2;
  while (b + 2 < end && has(b + 2)) b += 2;
  return (a + b) / 2 + (z.px - z.x);
}
function roomZoneAt(x, y) {
  const z = roomRun.zoneAt(x, y); if (z) return z;
  for (const [zone, x0, x1, y0, y1] of ROOM_ZONES_ADDED[roomRun.room] ?? []) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return zone;
  return 0;
}   // (unter1.mix's two scripts: the submarine hall)               // room script -> { pic, back: { kind: corridor | room | erlebnis, to } }
const plainPics = new Set();                 // (the plain pictures rooms are built from: roomInfo's `plain:x`)
const roomForward = new Map();            // room script -> the one it only sends you on to (`load welt X`)
let roomScript = null;                    // the room script you are in (or the door leads to) -- its turn-round, the door behind you
const roomData = new Map(), roomViews = new Map();
// (the room scripts, fetched once for the rooms and the walkers; the conversations from now on too, beside the rooms)
const roomsJson = fetch('../assets/game/rooms.json').then((r) => r.json()).catch(() => ({}));
const roomPack = ROOM_LIST.length ? loadRoomPack('../assets/game/scenes/rooms.pack') : null;   // (the room pictures, one file: tools/packrooms.py)
const dialoguesJson = fetch('../assets/game/dialogues.json').then((r) => r.json()).catch(() => ({}));
// (the game state: the game's variable table, a new game after the quiz -- init.par run by the workbench's engine --
// or the one kept: vr/gamestate.js)
const gameReady = Promise.all([roomsJson, dialoguesJson, fetch('../assets/game/saves.json').then((r) => r.json()).catch(() => ({}))])
  .then(([rooms, dialogues, saves]) => {
    // (the lift's engine code written out as its script, as the workbench's (shared/engine.js addPhones): Max's `xmax`
    // -- data\maxvb.dat, condition / conversation pairs -- an if/else chain of `exec dialog !max <name>`; each
    // Com-Code's call a `phone<code>` handler)
    addPhones(rooms, tower, dialogues);
    game.init({ rooms, dialogues, saves }, { changes: liftExits }); roomRun = new RoomScript({ rooms, dialogues, saves }, game, scenes.hots, scenes);
    walkRun = new RoomScript({ rooms, dialogues, saves }, game, scenes.hots, scenes);   // (a walker met: its script -- startTalk)
    playableNumbers().then((set) => { roomRun.playable = set; }).catch(() => {});   // (the jobs the story's scripts wait for: enterJob)
    playablePrograms().then((set) => { roomRun.arcade = new Set([...set].map((x) => String(x).toLowerCase())); }).catch(() => {});   // (and the games hall's)
    liftRun = new RoomScript({ rooms, dialogues, saves }, LIFT_GAME, scenes.hots, scenes); liftRun.writes = true; liftRun.keep = new Set(['tom', 'elo', 'elo1', 'gangx', 'gangy', 'gangd']); liftRun.xcommand = liftCommand(scenes, tower?.book ?? []);
    loading.mark('game state'); });
let walkRun = null;                      // (a walker met, its click or bump script run: startTalk)
let roomRun = null;                      // (the room you are in, its script run: vr/roomscript.js)
/** VR's test start (a page loaded with a query): a card that lets you out at every floor the game ever opens to it --
 *  the LBS-Zentrale's at the promotion to Stufe 3 (34200300 line 221), 31 floors, every earlier card's among them (a
 *  new game's 8 and 34; 27800400's 20 at Stufe 1; 34200300's 7 at Stufe 0). A game's own card is its `aussteig$`, as
 *  the original's. Not `anfang`'s, every floor: a second start, not the story's. */
const LIFT_CARD = '-+++++++++++-++-+-+--+-----+++++++++++++++-';
// (and at Stufe 1 for now (the user's): past the first ride -- Loretta's call, down to 34 by itself, each time in at
// Stufe 0 -- the lift yours to drive; Stufe 0 set by hand (Ctrl+G) for that ride)
function liftExits() { return { 'aussteig$': LIFT_CARD, stufe: 1 }; }
// (the lift's own: aufzug.par, its panel drawn by it -- vr/liftscreen.js -- on the game's state, and what it and its
// calls set written back to the game's (its conversations' too: Max's, Loretta's, the money a call brings) -- a new
// game's first ride as the original's (`IF stufe=0`: Loretta's call, down to 34 by itself). Its own, not written:
// where it stands, the floor you are on and its shaft -- `etage`, `gangx` (liftAt) -- and the corridor's place it would
// put you (gangy, gangd: VR's own way out). Your card the game's own, `aussteig$`, as the original's (a new game's, a
// save's -- the user's); the test start's (a query: VR's start state, liftExits) the widest the story gives, LIFT_CARD
let liftRun = null;
const liftAt = { etage: 0, gangx: 0 };
const LIFT_OWN = new Set(['etage', 'gangx', 'gangy', 'gangd']);
const LIFT_GAME = { all: () => game.all().map((v) => (v.name === 'etage' && liftAt.etage ? { ...v, value: liftAt.etage } : v.name === 'gangx' && liftAt.gangx ? { ...v, value: liftAt.gangx } : v)),
  set: (n, v) => { if (!LIFT_OWN.has(String(n).toLowerCase())) game.set(n, v); } };
const liftScreen = new LiftScreen(scenes, { draw: paintLiftPanel, button: moveLiftButton });
/** The floor's display over the cabin's door (vr/baked.js cabinDisplay): the floor the indicator shows
 *  (liftScreen.floors), arrows the way it rides while the floors pass. */
const LIFT_DISPLAY = { hold: 0.45, at: null, dir: 0, until: 0 };
liftScreen.onFloor = (f) => {
  const D = LIFT_DISPLAY, now = performance.now() / 1000;
  if (D.at !== null && f !== D.at) { D.dir = Math.sign(f - D.at); D.until = now + D.hold; }
  D.at = f; cabinDisplay(f, now < D.until ? D.dir : 0);
};
function tickLiftDisplay() {
  const D = LIFT_DISPLAY;
  if (D.dir && performance.now() / 1000 > D.until) { D.dir = 0; cabinDisplay(D.at ?? '', 0); }
}
// (the lift's script's songs: its jingles -- playTune's `lift`; not once you are on your way out -- hot7's `song stop`
// after its animations came when the corridor's tune had begun, and silenced it: liftLeave, liftOut its music)
/** A `mega` on the lift's panel (liftscreen.js playSteps): its cels in the bank's palette (scenes.json mega.palettes --
 *  Max's explosion, `maxplo`), over the panel at the cel's place plus the script's (the panel from screen row 32). */
liftScreen.mega = async (m, alive) => {
  const pal = roomArt.megaPal.get(m.on) ?? scenes.mega?.palettes?.[m.bank] ?? null;
  if (!pal) return;
  for (const f of m.frames) {
    if (!inLift || !alive()) return;
    const im = megaCel(m.bank, f, pal);
    if (im) { liftScreen.g.drawImage(im.cv, im.x + m.x, im.y + m.y - 32); liftScreen.draw(); }
    await session.wait(m.ticks * TICK_MS);
  }
};
// (the panel's waits and steps on the game's clock -- held while the menu is open, ended with the game. A run the game's
// end leaves waiting -- one started outside a sequence too, the first part of a ride (liftRide) -- never goes on: its
// promise left pending, harmless, as leaving the lift (endSession, leavePlace) rests the panel and counts its `run` on,
// so nothing of it draws again)
liftScreen.wait = (ms) => session.wait(ms);
liftScreen.now = () => session.now();
liftScreen.tune = (st) => (inLift && !inLift.card && !inLift.to && !inLift.leaving ? scriptTune(st, { lift: true }) : undefined);
LIFT_BUTTONS.screen = liftScreen.canvas;
if (ROOM_LIST.length) {
  loading.stage('Rooms', 0.08, 0.48);
  const rooms = await roomsJson;
  loading.mark('rooms.json'); loading.part(0.05);
  const walk = (o, room) => {
    if (Array.isArray(o)) { for (const v of o) walk(v, room); return; }
    if (!o || typeof o !== 'object') return;
    if (String(o.op).toLowerCase() === 'pic' && o.args?.[0]) {
      const pic = String(o.args[0]).toLowerCase().split('\\').pop();
      if (!roomScripts.has(pic)) roomScripts.set(pic, new Set());
      roomScripts.get(pic).add(room);
    }
    for (const v of Object.values(o)) walk(v, room);
  };
  for (const [k, v] of Object.entries(rooms)) walk(v, k);
  for (const fl of Object.values(tower?.floors ?? {})) for (const e of fl) if (e.room) roomNames.set(String(e.room), `${e.name}, E${e.etage}`);
  // (the panorama rooms: each slot's first `back` picture, the scroll's range -- the panorama 320 + it wide)
  const stmts0 = (o, out = []) => { if (Array.isArray(o)) { for (const v of o) stmts0(v, out); } else if (o && typeof o === 'object') { if (o.op) out.push(o); for (const v of Object.values(o)) stmts0(v, out); } return out; };
  // (and every panorama room a door of the tower leads to: its pictures scrolled, no .mix -- levels.json's doors' rooms)
  const isPano = (k) => { const a = stmts0(rooms[k]); const op = (o) => String(o.op).toLowerCase();
    return a.some((o) => op(o) === 'back') && a.some((o) => op(o) === 'scroll') && !a.some((o) => op(o) === 'pic' && String(o.args?.[0] ?? '').toLowerCase().endsWith('.mix')); };
  const doorPanos = Object.values(levels.doors).flat().map((d) => d.room).filter((k) => k && rooms[k] && isPano(k));
  await Promise.all([...new Set([...PANO_LIST, ...doorPanos])].map(async (k) => {
    const all = stmts0(rooms[k]), slots = [];
    let range = 0;
    for (const o of all) {
      const op = String(o.op).toLowerCase();
      if (op === 'back' && o.args?.[0]) { const n = Number(o.args[1]) || 1; slots[n - 1] ??= String(o.args[0]).toLowerCase().split('\\').pop(); }
      if (op === 'scroll' && String(o.args?.[0]).toLowerCase() === 'auto') range = Math.max(range, Number(o.args[2]) || 0);
    }
    const ims = await Promise.all(slots.map((n) => (scenes.pictures?.[n] ? loadImage(`../assets/png/ROCKDATA/grafix/${scenes.pictures[n]}`).catch(() => null) : null)));
    panoData.set(k, { data: panoramaData(ims, 320 + range), pics: slots, width: 320 + range });
  }));
  // (the Erlebniswelt: the atrium's picture, all of it -- its columns turned to start where sector 0's view does (its
  // INIT's `xe Y n`: from Y * 1280 + 800 + 320 * (n & 3), less 7680 past it -- web/app.js erlebnisPart), one room for
  // every floor, each floor where you stand in it: the row its band ends at (ERLEBNIS_AT; atriumView)
  const E = scenes.erlebnis, all = E && await loadImage(`../assets/game/${E.all}`).catch(() => null);
  // (and the two the game lays over E11's and E10's views -- the outer ring's top and underside: vr/room.js)
  if (E) for (const k of ['ground', 'ceiling']) atriumOver[k] = E[k] ? await loadImage(`../assets/game/${E[k]}`).catch(() => null) : null;
  if (all) {
    const c = document.createElement('canvas'); c.width = all.width; c.height = all.height; const g = c.getContext('2d'), col = 800 % all.width;
    g.drawImage(all, col, 0, all.width - col, all.height, 0, 0, all.width - col, all.height);
    g.drawImage(all, 0, 0, col, all.height, all.width - col, 0, col, all.height);
    // (its sky -- one colour, palette entry 1, all but the whole of its top rows -- see-through: the outlook beyond the
    // glass seen there, the user's)
    const im = g.getImageData(0, 0, c.width, c.height), px = im.data, count = new Map();
    for (let i = 0; i < c.width * 4; i += 4) { const k = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]; count.set(k, (count.get(k) ?? 0) + 1); }
    const sky = [...count].sort((a, b) => b[1] - a[1])[0][0];
    // (none below E13's walkways: the tower's lower floors there, not sky -- the user's -- from the row its deck is at, as
    // vr/room.js puts it: its view's row of the painting's horizon less the eyes, less its raise, in the picture's rows)
    const W = c.width, rowM = ((2 * Math.PI * ATRIUM.picture) / W) * ROOM_VIEW.aspect, [Y13] = ERLEBNIS_AT[13];
    let o13 = Y13 * 1280 + 800; if (o13 > 7680) o13 -= 7680;
    const opaqueFrom = Math.floor(o13 / 1280) + (ATRIUM.horizon - ROOM_VIEW.row0) + EYE / rowM - (ERLEBNIS_RAISE[13] ?? 0) / rowM;
    // (and the sky's colour where it is no sky -- the user's: two glints under a ledge, rows 278 and 311 from column 553,
    // 78 and 70 long; a gap in a facade, column 772, rows 307 and 310..312 -- the picture's own columns, here 800 on)
    const keep = new Set();
    for (const [y, x0, n] of [[278, 553, 78], [311, 553, 70], [307, 772, 1], [310, 772, 1], [311, 772, 1], [312, 772, 1]])
      for (let x = x0; x < x0 + n; x++) keep.add(y * W + ((x - 800 + 1280) % 1280));
    for (let i = 0; i < px.length; i += 4) {
      const k = i / 4;
      if (((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]) === sky && Math.floor(k / W) < opaqueFrom && !keep.has(k)) px[i + 3] = 0;
    }
    // (the rows behind E11's ring, deck to underside, all round -- painted over with the rows next to them, the upper half
    // the row above's, the lower the row below's: at the ring's edges the picture's lookup, its rows' boundary, now and
    // then took the row behind it, a dotted line of its light pixels -- the user's)
    for (const [e, [, under]] of Object.entries(ERLEBNIS_OUTER)) {
      const r0 = ERLEBNIS_DECK[e], mid = (r0 + under) / 2;
      for (let y = r0; y < under; y++) {
        const from = y < mid ? r0 - 1 : under;
        for (let x = 0; x < W; x++) for (let k = 0; k < 4; k++) px[(y * W + x) * 4 + k] = px[(from * W + x) * 4 + k];
      }
    }
    g.putImageData(im, 0, 0);
    atrium = c;
  }
  loading.mark('panorama pictures'); loading.part(0.08);
  // (each room script's picture -- its first `.mix` -- and where turning round in it goes, as the original's: its zones'
  // pointers (`def`, U the turn-round), that zone's handler (`if hotN`): `lo gang` the corridor, `lo welt X` room X,
  // the Erlebniswelt one of them; else -- the submarine, nothing -- the corridor for now)
  const stmts = (o, out = []) => { if (Array.isArray(o)) { for (const v of o) stmts(v, out); } else if (o && typeof o === 'object') { if (o.op) out.push(o); for (const v of Object.values(o)) stmts(v, out); } return out; };
  for (const [k, v] of Object.entries(rooms)) {
    const all = stmts(v);
    const pic = all.find((o) => String(o.op).toLowerCase() === 'pic' && String(o.args?.[0] ?? '').toLowerCase().endsWith('.mix'));
    // (or a plain picture, the whole screen's -- the Kapelle's `pic kapelle.pi`, the Bibliothek's: the room built from it,
    // its back wall that picture, no layers; who is there by the hour its script's cut-outs on it)
    const plainOp = !pic && !panoData.has(k) && all.find((o) => { const n = String(o.op).toLowerCase() === 'pic' && String(o.args?.[0] ?? '').toLowerCase().split('\\').pop();
      return n && !n.endsWith('.mix') && scenes.pictures?.[n] && !/@\d+,\d+\.png$/.test(scenes.pictures[n]) && !/^(back01|infolift|infoterm)\./.test(n); });
    const plain = plainOp ? String(plainOp.args[0]).toLowerCase().split('\\').pop() : null;
    if (!pic && !plain && !panoData.has(k)) continue;
    // (its turn-round zones: `def N letters` -- zone N on, a letter each; `def 1 f` one -- U or u the turn-round)
    const zones = new Set();
    // (`de` too, as ROCK.EXE reads its commands by two letters -- Tom's Gameworld's `de 1 ufffffff`: without it no
    // turn-round, its wall sealed, no way out, the user's)
    for (const o of all) if (/^def?$/i.test(String(o.op)) && o.args?.[1]) [...String(o.args[1])].forEach((ch, i) => { if (ch.toUpperCase() === 'U') zones.add((Number(o.args[0]) || 0) + i); });
    // (none: no door behind you -- its ways out are in the picture, or there are none; the user's)
    let back = zones.size ? { kind: 'corridor' } : { kind: 'none' };
    // (every way out to the corridor by a turn-round zone, and where it lets you out -- its `se gangx` / `se etage`
    // before its `load gang`: the LBS-Zentrale's three, at its own door, the Jobvermittlung's, the Sparkasse's -- its
    // door's label by the one it takes, ROOM_EXIT)
    const exits = [];
    for (const o of all) {
      const m = /^\s*if\s+hot(\d+)\s*$/i.exec(String(o.source ?? ''));
      if (!m || !zones.has(Number(m[1]))) continue;
      const lines = stmts(o).map((x) => String(x.source ?? '')).join(' | ');
      if (!/\b(?:lo|load)\s+gang\b/i.test(lines)) continue;
      const gx = /\bse(?:t)?\s+gangx\s+(\d+)/i.exec(lines), et = /\bse(?:t)?\s+etage\s+(\d+)/i.exec(lines);
      exits.push({ zone: Number(m[1]), gangx: gx ? Number(gx[1]) : null, etage: et ? Number(et[1]) : null });
    }
    for (const o of all) {
      const m = /^\s*if\s+hot(\d+)\s*$/i.exec(String(o.source ?? ''));
      if (!m || !zones.has(Number(m[1]))) continue;
      const lines = stmts(o).map((x) => String(x.source ?? '')).join(' | ');
      const to = /\b(?:lo|load)\s+welt\s+(\w+)/i.exec(lines);
      if (/\b(?:lo|load)\s+gang\b/i.test(lines)) back = { kind: 'corridor', zone: Number(m[1]), exits };   // (zone: the way out the door asks first -- roomClick; exits: all of them)
      else if (to) back = to[1].toLowerCase() === 'erlebnis' ? { kind: 'erlebnis', zone: Number(m[1]) } : { kind: 'room', to: to[1] };
      else continue;   // (one that leads nowhere passed over: Rasta's Flowershop's zone 6, a plant's "Na und?" -- its zone 36
      // the Erlebniswelt, the user's)
      break;
    }
    // (the rooms behind its back wall: those its picture's zones load -- not its turn-round's -- coming back out of one,
    // you may face its door: KEEP_FACING, moveToRoom)
    const inner = new Set();
    for (const o of all) {
      const m = /^\s*if\s+hot(\d+)\s*$/i.exec(String(o.source ?? ''));
      if (!m || zones.has(Number(m[1]))) continue;
      for (const x of stmts(o)) { const to = /^\s*(?:lo|load)\s+welt\s+(\w+)/i.exec(String(x.source ?? '')); if (to && !/^(erlebnis|aufzug)$/i.test(to[1])) inner.add(to[1].toLowerCase()); }
    }
    roomInfo.set(k, { pic: pic ? String(pic.args[0]).toLowerCase().split('\\').pop() : plain ? `plain:${plain}` : null, back, inner });
    // (every plain picture it shows: a room each -- the Kapelle's kapelle.pi, its later kapello.pi)
    if (plain) for (const o of all) { const n = String(o.op).toLowerCase() === 'pic' && String(o.args?.[0] ?? '').toLowerCase().split('\\').pop();
      if (n && !n.endsWith('.mix') && scenes.pictures?.[n] && !/@\d+,\d+\.png$/.test(scenes.pictures[n])) plainPics.add(n); }
  }
  // (changed from the original, docs/vr-rooms.md: the underworld's arrival hall, where the submarine docks -- no door
  // behind you, no turning round; the submarine itself the way back, its ride to the tower -- the user's)
  for (const k of ROOM_SUBMARINE) if (roomInfo.has(k)) roomInfo.get(k).back = { kind: 'submarine' };
  // (the keypads before the underworld's locked doors -- no turn-round in the original, out only by a wrong code (`load
  // welt 02191403`, `load gang`): a door behind you to where you came from, as a room's -- the user's)
  if (roomInfo.has('code1')) roomInfo.get('code1').back = { kind: 'room', to: '02191403' };
  if (roomInfo.has('code2')) roomInfo.get('code2').back = { kind: 'corridor' };
  // (and Rocky's lair: the game's end, no door and no way out -- the original's turn-round goes to unter121; the user's)
  roomInfo.set('rockboes', { pic: null, back: { kind: 'end' } });
  // (and the Erlebniswelt, all round you: no door behind you -- its ways out its own, its lifts' doors in the pillar)
  roomInfo.set('erlebnis', { pic: null, back: { kind: 'none' } });
  // (a script that is only `load welt X` -- the Jobvermittlung's and the Sparkasse's, E34: on into the LBS-Zentrale,
  // the panorama with their counters -- its door leads to X)
  for (const [k, v] of Object.entries(rooms)) {
    const b = (v.body || []).filter((n) => n.op !== ':label');
    const m = b.length === 1 && /^\s*(?:lo|load)\s+welt\s+(\w+)\s*$/i.exec(String(b[0].source ?? ''));
    const to = m && (rooms[m[1]] ? m[1] : rooms[m[1].toLowerCase()] ? m[1].toLowerCase() : null);
    if (to) roomForward.set(k, to);
    // (a passage -- `Zur Erlebniswelt`, E18's and E21's: its INIT only `se`s, then `load welt erlebnis` -- its door into
    // it, from the place it is (erlebnisWayOf))
    const inner = b.length === 1 && /^if\s+init$/i.test(String(b[0].source ?? '').trim()) ? b[0].then ?? [] : null;
    if (inner?.length && inner.every((n) => /^\s*(se|set|grafix)\b/i.test(String(n.source ?? '')) || /^\s*(?:lo|load)\s+welt\s+erlebnis\s*$/i.test(String(n.source ?? '')))
      && /welt\s+erlebnis/i.test(String(inner[inner.length - 1].source ?? ''))) roomForward.set(k, 'erlebnis');
  }
  for (const shops of Object.values(PANO_SHOPS)) for (const n of shops.keys()) if (scenes.pictures?.[n]) plainPics.add(n);
  if (scenes.pictures?.['krank.pi']) plainPics.add('krank.pi');   // (the hospital's operating room: krank.par's picture, hospital)   // (a panorama's shops: PANO_SHOPS)
  // (the plain pictures' rooms: their picture as a room's -- its band, its edges' colours, no layers)
  await Promise.all([...plainPics].map(async (n) => {
    const im = await loadImage(`../assets/png/ROCKDATA/grafix/${scenes.pictures[n]}`).catch(() => null);
    if (!im) return;
    const c = document.createElement('canvas'); c.width = im.width; c.height = 200; c.getContext('2d').drawImage(im, 0, 0);
    const url = c.toDataURL();
    roomData.set(`plain:${n}`, await loadRoomView({ base: url, cels: [] }, '').catch(() => null));
  }));
  await wolkLoad();   // (the original's clouds: shared/wolk.js)
  roomInfo.set(PIER_ROOM.script, { pic: null, back: null });   // (the Pier: its own view, buildPierView -- no script yet)
  loading.mark('room scripts read'); loading.part(0.15);
  let got = 0;
  loading.busy(true);   // (on till the rooms are built: the pictures' decoding, the pier's building, steps without parts)
  const pack = await roomPack;
  loading.mark(pack ? 'room pack' : 'room pack (none: one file each)');
  await Promise.all(ROOM_LIST.map(async (pic) => {
    roomData.set(pic, await loadRoomView(scenes.scenes[pic], undefined, pack).catch(() => null));
    loading.part(0.15 + 0.38 * ++got / ROOM_LIST.length);   // (decoded all at once, they end about together: the sheen moving meanwhile)
  }));
  loading.mark('room pictures');
}
const ROOM_HIGH = SECTION.top[1] - SECTION.floor;   // (as high as the corridor, its floor to its top block's top -- the user's; as wide as the picture then)
function panoView(k) {
  if (!panoViews.has(k)) {
    const d = panoData.get(k);
    panoViews.set(k, d ? buildPanoramaView(d.data, EYE, PANO_ANGLE[k], PANO_SIDES[k], PANO_FORM[k]) : null);
  }
  return panoViews.get(k);
}
/** A room picture's view -- with the cels `mask` keeps (who is present: RoomScript present), each its own, kept. */
function roomView(pic, mask = null, own = null) {
  // (`own`: a view of its own under that name -- the job room's, the games hall's picture: Tom's Gameworld's own, whose
  // view the job room took away from it, the shop black after LOGICAL -- the user's)
  const masked = mask && mask.some((m) => !m), key = own ? `${pic}|${own}` : masked ? `${pic}|${mask.map(Number).join('')}` : pic;
  if (!roomViews.has(key)) {
    let d = roomData.get(pic);
    // (a panorama's shop -- the LBS-Zentrale's counters -- in the panorama's plain greys, not its picture's edges: the
    // Servicezentrale's red all round -- the user's, 2026-12-22)
    const shopOf = Object.keys(PANO_SHOPS).find((k) => PANO_SHOPS[k].has(String(pic).replace(/^plain:/, '')));
    if (d && shopOf && PANO_SIDES[shopOf]) d = { ...d, sides: { ...d.sides, ...Object.fromEntries(Object.entries(PANO_SIDES[shopOf]).map(([k, c]) => [k, new THREE.Color(c)])) } };
    roomViews.set(key, d ? buildRoomView(masked ? { ...d, cels: d.cels.filter((_, i) => mask[i]) } : d, EYE, ROOM_HIGH) : null);
  }
  return roomViews.get(key);
}
// (the Pier: built at the load, as the rest -- its outlook's compass the door's you came in by, its eye over the
// water the platform's 5 m and yours)
let pierWhere = { gx: 32, d: 1 };
// (its sea the outlook's, as far under the camera as the hall's water is -- the intro's camera half a metre over it:
// at the platform's 4.6 m always, the sea lay far under the dolphins' water line)
const pierSeaTmp = new THREE.Vector3();
const pierAbove = () => { const F = pierView?.userData.pier; if (!F || !pierView.parent) return PIER.deck + EYE;
  return Math.max(0.2, introCam().getWorldPosition(pierSeaTmp).y - pierView.localToWorld(pierSeaTmp.set(0, F.wet, 0)).y); };   // (at the desk the screen's camera's height: yours there is the hall's -- the far sea drawn from metres up, crawling, the user's)
loading.part(0.53); await new Promise(requestAnimationFrame);   // (built in one go, a second and more: the bar shown first)
const pierView = buildPierView(EYE, (r) => makeOutlook(r, () => ({ ...pierWhere, above: pierAbove() })),
  (w, d, clip) => makeCalmWater(w, d, 0.75, clip));
pierView.userData.setPalette?.(corr.palettes[PIER.palette]);   // (its walls in its palette's entries (5): vr/room.js pierPixelMat)
if (ROOM_LIST.length) { roomView(ROOM_LIST[roomPick]); roomScript = scriptOf(ROOM_LIST[roomPick]); }
if (PANO_LIST.length) panoView(PANO_LIST[panoPick]);   // (and a panorama: its shaders too)
loading.mark('rooms built'); loading.part(0.83); loading.busy(false);
// (the floors' walkers -- vr/walkers.js: the tower's by the original's rules, vr/walkrules.js; the demo floor's, vr/demo.js,
// in turn -- made for every floor at load, their pictures once a palette, shown on their floor only: setFloor)
const onWalkerBump = (rec) => { if (!talk.mesh.visible) startTalk(rec, rec.bump); };
const floorWalkers = new Map();          // etage -> Walkers
for (const f of levels.floors) {
  if (!f.walkers?.length) continue;
  let w = null;
  if (f.etage === DEMO) w = new Walkers(f.walkers, f.walkPaths ?? {}, corr, corr.palettes[paletteOf(DEMO)], onWalkerBump);
  else if (f.etage !== SCENE) {
    const cells = floorCells(levels, f.etage);
    const list = f.walkers.map((rec, index) => ({ ...rec, index, ways: [walkerPath(cells, rec), walkerPath(cells, rec, true)] }));
    w = new Walkers(list, {}, corr, corr.palettes[paletteOf(f.etage)], onWalkerBump,
      { schedule: () => new WalkerSchedule(list, game.get('st'), (rec) => walkerHeld(rec, roomRun?.data?.rooms ?? walkRun?.data?.rooms, game.get)), go: (rec) => walkerGo(rec.cond, (n) => game.get(n)) });   // (shared/walkrules.js)
  }
  if (!w || !(w.list.length || w.pacers.length)) continue;
  w.group.visible = false; scene.add(w.group); floorWalkers.set(f.etage, w);
}
let walkers = floorWalkers.get(ETAGE) ?? null;
if (walkers) walkers.group.visible = true;
let dialogues = {};
dialogues = await dialoguesJson;          // (the walkers' and the rooms' conversations)
await gameReady;
await statuesReady;   // (the statues' meshes in, before any object is built -- vr/fixtures.js)
// (the flats' doors and the terminals' lists by the game's state: once the page is up (relabelFlats at its end), and
// whenever your Stufe or name changes -- the G panel, a save loaded)
game.onChange((ch) => { if (!ch || ['stufe', 'vorname$', 'name$'].some((n) => n in ch)) relabelFlats(); });
const talk = new DialogueView(scenes.font);
// (the Notizbuch -- 'N', ESC: vr/notebook.js -- in the world where you looked as it opened, over everything but the menu; its text the game's,
// kept with the save (`notebook`), a new game's the original's DATA\notebook.txt -- the user's)
const notebook = new NotebookView(scenes.font, '../assets/');
scene.add(notebook.mesh); notebook.mesh.layers.set(5); notebook.mesh.renderOrder = 1e9 + 1;   // (over a fade too -- layer OVER, as overVeil puts the menu --, under the menu: the veil's 1e9 + 2)
let notes = null;                        // (this game's lines; null: the new game's, notesDefault)
let notesDefault = [''];
fetch('../assets/raw/DATA/notebook.txt').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { const l = b && parseNotebook(cp437Text(new Uint8Array(b))); if (l) notesDefault = l; }).catch(() => {});
const notesNow = () => notes ?? notesDefault;
talk.onEnd = () => endTalk();   // (a talk over by itself -- on their line, nothing to say: DialogueView.tick)
// (the achievements -- data/achievements.json, vr/achievements.js: a conversation opened tells them its file, its label
// and what it sees (a room's script's own variables, before they are written back); not one reopened from a save)
const ach = new Achievements();
// (Plaudertasche: the pick that marks the last never-heard talk of both pools says so -- vr/dialogue.js poolKey, the
// corridors' and the rooms' alike; the notice waits till the conversation is over. The user's)
poolKey.onAllHeard = () => ach.event('all-small-talk');
talk.onLine = (key, node) => ach.node(key, node);   // (a line reached: Loretta's "pünktlich" -- vr/dialogue.js told)
fetch('../data/achievements.json').then((r) => r.json()).then((j) => ach.load(j.achievements ?? [])).catch(() => {});
{ const open = talk.open.bind(talk);
  talk.open = (o) => { if (!o.restore) ach.talk(o.key, o.label, (n) => (o.state?.get ? o.state.get(n) : game.get(n))); return open(o); }; }
const faceSrc = (who) => { const f = scenes.faces?.[who]?.face; return f ? `../assets/png/ROCKDATA/chars/${f}` : null; };
// (every portrait, with its mouth's and eyes' frames, with the page: the walkers' and every room's conversations -- no
// loading later)
await Promise.all(Object.values(scenes.faces ?? {}).map((f) => talk.preloadFace(f)));
loading.mark('walkers, dialogues'); loading.part(0.93);
scene.add(talk.mesh);
// (the conversations' game state: the game's, vr/gamestate.js -- your name init.par's till the game asks it)
const talkState = { get: (v) => game.get(v), set: (v, x) => game.set(v, x) };
/** A walker clicked (or bumping into you: `script` its bump script): its script run (walkRun -- its `if hot1`, a
 *  person's own `` `schurk `` inline) and the conversation it starts, in front of you where it stands -- it, meanwhile,
 *  unseen (the user's); met, for who walks next (vr/walkrules.js). `restore`: a game loaded mid-conversation, `saved`
 *  its snapshot (talkSnapshot). */
function startTalk(rec, script = rec?.click, restore = null, saved = null) {
  if (!walkRun || !script) return;
  if (restore) {   // (before you, the walker not there: the script where it was held, else run again to it)
    const res = saved?.rs ? (walkRun.restore(saved.rs), { talk: saved.t }) : walkRun.meet(script);
    const head = headPos(), dir = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    const way = corridorAxis(dir);   // (square with the corridor, the way you look nearest)
    walkerTalk(res, script, { from: head, at: head.clone().addScaledVector(way, 2), toward: way }, restore);
    return;
  }
  const res = walkRun.meet(script);
  if (!res?.talk) { walkRun.leave(); return; }
  walkers?.meet(rec);
  walkerMusic(res);
  const head = headPos(), it = walkers?.where(rec) ?? head;
  if (walkers) walkers.talking = rec;
  hunger(game, 1);   // (a conversation starting: half a calorie -- 0D4D:0D01)
  walkerTalk(res, script, { from: head, ...talkEdge(it, walkers?.wayAt(rec)) });
}
/** The conversation a walker's script is held at (`res` its outcome), opened `where` -- or, none to be had, its
 *  script on (the next it starts), else over. */
function walkerTalk(res, script, where, restore = null) {
  for (let n = 0; res?.talk && n < 8; n++) {
    const key = restore?.key ?? walkRun.resolveTalk(res.talk);   // (a pool's -- `gang` -- the one drawn then)
    if (key && dialogues[key]) {
      talkNow = { kind: 'walker', script, t: plainTalk(res.talk) };
      talk.open({ dialogues, key, label: res.talk.label, face: faceSrc(res.talk.character), faceAt: scenes.faces?.[res.talk.character] ?? null, who: res.talk.character,
        state: walkRun.talkState, ...where, restore })
        // (failed to open -- a conversation not found: the walker back, walking on, not left unseen -- the user's, 2026-12-23)
        .catch((err) => { console.error('walker talk failed', key, err); if (walkTalking === where) walkTalking = null; talkNow = null; talk.mesh.visible = false; walkRun.leave(); if (walkers) walkers.talking = null; });
      walkTalking = where;
      return;
    }
    res = walkRun.resume();
  }
  walkRun.leave();
  if (walkers) walkers.talking = null;
}
/** A walker's script's `song`s and `wait`s, in its order -- Schurk's reward after the robot: `rflbskln`, 190 retraces,
 *  then `rfwohnen` (playStepsNow's way; its pictures, none in the corridor, left out). */
function walkerMusic(res) { session.run(walkerMusicSequence, res); }
function* walkerMusicSequence(res) {
  for (const st of res?.steps ?? []) {
    if ('tune' in st) yield scriptTune(st);
    else if (st.wait) yield session.wait(st.wait * TICK_MS);
  }
}
let walkTalking = null;                  // (a walker's conversation open: where it stands -- the next its script starts there too)
/** The corridor's way at your cell nearest `rough` (flat): along it or across it -- by the ways to the cells beside
 *  yours -- so a conversation's panel lies square with the corridor, not with your view or the thing it is for (the
 *  user's); no cell beside: `rough` itself. */
function corridorAxis(rough) {
  const p = poseOf(here) ?? unfoldedPoses.get(here), r = rough.clone().setY(0).normalize();
  const [x, y] = here.split('/').map(Number);
  let best = null, bestC = -Infinity;
  for (const key of [`${x + 1}/${y}`, `${x - 1}/${y}`, `${x}/${y + 1}`, `${x}/${y - 1}`]) {
    const q = graph.cells.has(key) && unfoldedPoses.get(key);
    if (!p || !q) continue;
    const w = new THREE.Vector3(q.x - p.x, 0, q.z - p.z).normalize();
    for (const c of [w, w.clone().negate(), new THREE.Vector3(-w.z, 0, w.x), new THREE.Vector3(w.z, 0, -w.x)]) { const d = c.dot(r); if (d > bestC) { bestC = d; best = c; } }
  }
  return best ?? r;
}
/** Where the conversation stands (the user's, 2026-12-22): on the border of your cell, roughly where you see the walker
 *  at `it`, never before a wall -- `way` its walkers.js wayAt. In the next cell: the border toward it. In yours: a
 *  border its way crosses -- of the two (the cell it came from, the one it goes to) the one it is nearer, at an end of
 *  its way the one there is. Else (its way not known) the border nearest the way from your cell's middle to it.
 *  { at: the border's middle, toward: the way over it }. */
function talkEdge(it, way = null) {
  const p = poseOf(here) ?? unfoldedPoses.get(here), head = headPos();
  // (its neighbours the corridor's own (cell.near): along a ring past the columns it has no cell in -- E1's ring 5 from
  // 23 straight to the spoke at 29; x +- 1 found no border toward Wendy coming out of it, only the one behind you, the
  // conversation there -- the user's, 2027-01-01)
  const near = Object.values(graph.cells.get(here)?.near ?? {}).filter(Boolean)
    .map((key) => ({ key, q: graph.cells.has(key) && unfoldedPoses.get(key) })).filter((n) => p && n.q)
    .map((n) => ({ key: n.key, at: new THREE.Vector3((p.x + n.q.x) / 2, 0, (p.z + n.q.z) / 2), toward: new THREE.Vector3(n.q.x - p.x, 0, n.q.z - p.z) }));
  const border = (key) => near.find((n) => n.key === key);
  // (only where and which way: the border's `key`, its cell's, spread into the conversation's options overwrote its
  // dialogue's key -- the conversation not found, the walker gone with no panel, the user's, 2026-12-23)
  const edge = (n) => ({ at: n.at, toward: n.toward });
  if (way?.cell && way.cell !== here && border(way.cell)) return edge(border(way.cell));   // (the next cell: toward it)
  if (way?.cell === here) {
    const sides = [way.before, way.after].map(border).filter(Boolean);
    if (sides.length) return edge(sides.reduce((a, b) => (Math.hypot(it.x - a.at.x, it.z - a.at.z) <= Math.hypot(it.x - b.at.x, it.z - b.at.z) ? a : b)));
  }
  const to = new THREE.Vector3(it.x - (p?.x ?? head.x), 0, it.z - (p?.z ?? head.z));
  if (to.length() < 0.5) to.copy(camera.getWorldDirection(new THREE.Vector3()).setY(0));
  to.normalize();
  let best = null;
  for (const n of near) { const c = n.toward.clone().normalize().dot(to); if (!best || c > best.c) best = { c, ...n }; }
  if (best) return { at: best.at, toward: best.toward };
  const ax = corridorAxis(to);   // (no border at all: before you, square with the corridor)
  return { at: head.clone().addScaledVector(ax, DIALOGUE.at), toward: ax };
}
/** A click while talking: a choice, or, over, back to walking. */
function talkClick(r) {
  if (talk.click(r) === 'end') endTalk();
}
/** Where a room's script goes (`load welt X`, `load gang`, a place it names): behind the fade, another room where this
 *  one stands -- you in it as through its door, the door behind you its own -- or out into the corridor, as by the
 *  door. A room with nothing to show (no picture, no panorama): stays. */
function roomGo(go) {
  if (!inRoom) return;
  if (go.corridor) {
    // (as ROCK.EXE: `load gang` ends the script (0EC8:40BA), and the corridor's loader blanks the screen at once --
    // 05FD:04EF -> 008D:0D50: the palette black, the screen cleared -- loads the floor, puts its palette on in one go
    // (008D:0098) and draws it straight to the screen: black at once, the corridor there within a second (the user's,
    // the Instandsetzung's doors). No door opening, no fade: a cut, you where the script says, facing as it says)
    const at = go.at, there = at && floorUsable(at.etage) && (at.etage !== ETAGE || graph.cells.has(`${at.x - 1}/${at.y}`)) ? at : null;
    fadeThen(() => { if (!inRoom) return; leaveRoom(); if (there) setFloor(there.etage, { x: there.x, y: there.y, d: there.d, arrive: true }); }, { cut: true });
    return;
  }
  // (the lift -- the Erlebniswelt's zone 23, `load welt aufzug`: the pillar's door nearest you opening, in)
  if (go.room === 'aufzug') { const l = nearestPillarDoor(); if (l) { if (l.state !== 'open' && l.state !== 'opening') useLiftDoor(l); l.exit = true; } return; }
  if (!hasRoomView(go.room, true)) return;
  if (go.room === 'erlebnis') atriumNext = erlebnisWayOf(roomScript);   // (from the place you are in: there -- atriumPose)
  // (a room with a door of its own elsewhere -- another floor, another cell: there first, before its door, and in
  // through it, so its door leads out where it is -- the user's: Loretta's `load welt spiel11` from the piano bar on
  // E27, your flat on E5. One behind the door you came in by, or with no door of its own: where this one stands)
  // (the ending's rooms -- no door of their own but the flat's, spiel71's on E40: there, not behind the door you came in
  // by -- out of Rocky's lair `load welt spiel74`, the flat behind the station's door, out of it the station: the user's)
  const home = go.room !== 'erlebnis' && (roomHome(go.room) || (FINALE_ROOMS.has(go.room) && roomHome('spiel71')));
  if (home && (home.etage !== ETAGE || home.cell !== inRoom.door.cell) && floorUsable(home.etage)) {
    fadeThen(() => {
      if (!inRoom) return;
      BODY.busy = true; leaveRoom(); BODY.busy = false;   // (not into the corridor: no step's time or calories)
      const [x, y] = home.cell.split('/').map(Number);
      if (!setFloor(home.etage, { x: x + 1, y })) return;
      // (its door into it as the script sends you, whatever it would open on from the corridor -- the loft's, E40's
      // flat, at the game's end: yours by the script, not by your Stufe)
      const door = doors.find((d) => d.cell === home.cell && d.d === home.d);
      if (door && !door.room) { door.room = true; door.roomScript = go.room; }
      if (door) enterRoom(door);
    }, { hold: true });   // (held black for its INIT's own `fade in` -- the ending's bed, `PIC raum020.MIX b`: else lit a moment, then black, then faded in, the flash; the user's)
    return;
  }
  fadeThen(() => moveToRoom(go.room));
}
/** Where a room's door is: { etage, cell, d } -- the first floor whose map has a door into it (its room, or a flat's),
 *  by its script or the one it is forwarded to (roomForward); null: none. Found once. */
const roomHomes = new Map();
function roomHome(script) {
  if (!roomHomes.size) {
    const names = records.map((r) => r.name);
    for (const f of levels.floors) {
      const g = f.etage === ETAGE ? graph : corridorGraph(levels, f.etage, names);
      if (!g) continue;
      for (const [k, c] of g.cells) for (const [d, door] of Object.entries(c.doors)) {
        if (door.stairs) continue;
        const own = door.room ?? door.flatRoom ?? (/^spiel\d+$/.test(door.label || '') ? door.label : null); if (!own) continue;   // (a flat's: its label its room on another floor's map, flatLabels not run there)
        for (const sc of new Set([own, roomForward.get(own) ?? own])) if (!roomHomes.has(sc)) roomHomes.set(sc, { etage: f.etage, cell: k, d: Number(d) });
      }
    }
  }
  return roomHomes.get(script) ?? null;
}
// (a job the story starts -- `exec berufe N`, a ported one: you go into a job room of its own, the games room's box on
// the room's spot, the job on its back wall as the Spiele room plays it (vr/gameroom.js, its story mode: one round, no
// caption, no result screen). Done -- or out by its door, given up as Esc: `break` 1 -- the room you came from again,
// the script on with the result: what the one who gave the job says, the pay. The clock held meanwhile: the script
// adds the job's time after it, as the original's (`time 0 4 07 23`). The user's)
let job = null;
/** The museum's machine the script shows (`exec berufe 17`, BERUFE.EXE 02DD:7314 -- web/berufe/maschine.js, its
 *  BERUF_2 and BERUF_3 the script's): drawn on a canvas of its own, over the room as a script's whole picture -- the
 *  script's own `backdrop`, so the screen keeps it through the guides' talk (its `pic grafix\muspal.pi` a palette:
 *  nothing shown, the original's screen left as it is) till the next. Turning (BERUF_2 0 forward, 1 backward) it runs
 *  MUSEUM_RUN s -- BERUF_1 1, its belts' colours cycled, a part turning on four of them -- then stands, its last frame
 *  shown; still (2: the question's) at once. In the story BERUF_1 is never set, every machine still though the guides
 *  say it turned (docs/berufe/maschine.md) -- the user's: seen turning, and no machines seen at all before. */
const MUSEUM_RUN = 5.0;   // (s: 2 first, the user's)
function* museumMachine() {
  const s = session;
  const g = yield berufeGame(17).catch(() => null); if (!g?.port || !inRoom) return;
  const params = Object.fromEntries(g.game.reads.map((v) => [v, v.endsWith('$') ? String(roomRun.get(v) ?? '') : Number(roomRun.get(v)) || 0]));
  // (turning only after its question: shown still just before -- its answer's run; the first, Zsazsa's, before her talk
  // still -- the user's)
  const name = `masch:${params.BERUF_3 ?? 0}`;
  const turns = (params.BERUF_2 === 0 || params.BERUF_2 === 1) && inRoom?.overlay?.backName === name;
  params.BERUF_1 = turns ? 1 : 0;
  // (machines 4 and 5 -- the hammer's -- have no way back: their backward runner returns at once (7263 `ret`,
  // docs/berufe/maschine.md); the tour runs 5 backward always (`set beruf_2 1`), so it never moved: forward instead --
  // the user's)
  if (turns && params.BERUF_2 === 1 && (params.BERUF_3 === 4 || params.BERUF_3 === 5)) params.BERUF_2 = 0;
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 200;
  const show = () => { roomArt.pics.set(name, canvas); roomRun.backdrop = name; roomRun.cutouts = []; roomBackdrop(name, []); };   // (the script's: kept so, its outcome does not take it away)
  let over = false, ok = null;
  const done = new Promise((r) => { ok = r; });
  // (begun so that a throw at once is a failed start, over at once -- not out of here with the room's script held:
  // shared/tasks.js begin)
  const starting = begin(() => g.start({ canvas, params, music: null, site: roomRun.room, n: 17, getvar: (v) => (String(v).endsWith('$') ? '' : Number(params[String(v).toUpperCase()]) || 0),
    done: () => { over = true; s.timeout(ok, 0); } }));
  starting.catch((err) => { console.error('museum machine:', err); over = true; ok(); });
  try {   // (ended -- the game over, another loaded -- its machine stopped all the same)
  if (turns) {   // (on the screen while it runs: drawn anew each frame, MUSEUM_RUN s -- a click or a key ends it sooner, as the original's)
    // (the still one left up till the canvas has its first frame -- shown before, empty, it flickered: the user's)
    const drawn = () => canvas.getContext('2d').getImageData(160, 100, 1, 1).data[3] > 0;
    let t0 = null; const begun = s.now();   // (on the game's clock: held while the menu is open)
    yield new Promise((ok) => { const frame = () => {
      if (!inRoom || !live(s) || (t0 === null && s.now() - begun > 3000)) return ok();   // (never drawn: on without it)
      if (t0 === null && (drawn() || over)) t0 = s.now();
      if (t0 !== null) show();
      if (over || (t0 !== null && s.now() - t0 > MUSEUM_RUN * 1000)) return ok();
      requestAnimationFrame(frame); }; frame(); });
  } else yield Promise.race([done, s.wait(4000)]);   // (still: drawn and done at once -- never hold the museum up)
  } finally { stopWhenStarted(starting); }   // (over, or ended -- the game over, another loaded: its machine stopped, once it has started)
  if (inRoom) show();
}
function enterJob(n) { session.run(enterJobSequence, n); }
function* enterJobSequence(n) {
  if (!inRoom || job) return;
  const s = session;
  // (the U-boat's rides -- the Boot with `boot` 1 down to the underworld, 2 back up -- played as a job is, in the job
  // room: the dock's hatch, the boat sinking, the view following it down (web/berufe/boot.js rideDown, rideUp); skipped
  // once, only a shot of the station and the fade, the user's)
  // (not a job: the museum's machines (`exec berufe 17`, still in the story: BERUF_1 0) shown over the room, as the
  // original leaves them on the screen under the guides' talk -- museumMachine)
  if (Number(n) === 17) {   // (its outcome whatever became of the machine -- not when ended: then nothing after)
    try { yield* museumMachine(); } catch (err) { console.error('museum machine:', err); }
    if (inRoom) roomOutcome(roomRun.finishGame({}));
    return;
  }
  let told;
  // (its files not loading, its module failing: given up, `BREAK 1` as its door or Esc writes it, the script on --
  // before, the room's script held for good)
  try { told = yield jobStory(n); } catch (err) { console.error(`job ${n}:`, err); if (inRoom) roomOutcome(roomRun.finishGame({ BREAK: 1 })); return; }
  if (!inRoom) return;
  if (!told) { roomOutcome(roomRun.finishGame({})); return; }
  const { story, arcade } = told;
  // (the U-boat's ride: no door in the job room -- turned round, out of the boat mid-way through it: the user's)
  job = { n, site: roomRun.room, ride: String(n) === '1' && Number(roomRun.get('boot')) > 0 };
  track('job', 'start', { name: `${story.key ?? n}`, detail1: story.title });   // (the statistics: docs/metrics.md)
  // (a fade still going -- the last job's way back, its script going straight on to the next: Erika's three rounds of
  // the Info-Times, the second never came, `job` left set -- again a moment later, as endJob does, the user's)
  const start = () => { if (job?.n !== n || job.prev || !live(s)) return; if (!fadeThen(() => {
    if (!inRoom || !job || !live(s)) return;
    const prev = { root: inRoom.root, view: inRoom.view, into: inRoom.into, script: roomScript, mirror: inRoom.mirror.visible,
      at: rig.position.clone(), yaw: rigYaw(), tune: tuneNow };
    const placed = placeRoom({ ...inRoom.door, job: true, sealed: job.ride });   // (the ride's: its wall whole, no door)
    if (!placed) { job = null; roomOutcome(roomRun.finishGame({})); return; }
    sealRoom(placed.root);
    roomSay(null);
    scene.remove(inRoom.root); scene.add(placed.root);
    rig.position.y = 0;
    const head = standPos(); rig.position.x += placed.at.x - head.x; rig.position.z += placed.at.z - head.z;
    faceInto(placed.into);
    Object.assign(inRoom, { root: placed.root, view: placed.view, into: placed.into, games: true });
    inRoom.mirror.visible = !job.ride;   // (its door: the way back, given up -- none on the U-boat's ride)
    job.prev = prev;
    theGameRoom().enter(placed.root, placed.view, { story: { ...story, site: job.site, quiet: job.ride, done: (result) => endJob(arcade ? programWrites(result) : result) } });
    gameRoom.release();
  })) session.timeout(start, 50); };   // (on the game's clock: ended with it)
  start();
}
/** A job the script starts (`exec berufe N`, `arcade:<name>[:nosound]`, `scene:<name>`) as the job room plays it:
 *  { story, arcade } -- its values the script's now -- or null (none ported). */
async function jobStory(n) {
  // (a games hall program -- `arcade:<name>[:nosound]`: the same room, only its upper-case keys written back (Logical's
  // levels won, BBACK_1: shared/engine.js programWrites) -- the hall's script on)
  const arcade = String(n).startsWith('arcade:') ? String(n).split(':') : null;
  // (a scene played and come back from -- `scene:<name>`, Erika's puzzles (vr/scenejob.js): in the job room too, its
  // result written back as a job's)
  const sceneJob = String(n).startsWith('scene:') ? String(n).slice(6) : null;
  const found = sceneJob ? (SCENE_JOBS[sceneJob] ? { port: true } : null) : arcade ? await arcadeGame(arcade[1]) : await berufeGame(n);
  if (!found?.port) return null;
  const params = arcade || sceneJob ? {} : Object.fromEntries(found.game.reads.map((v) => [v, v.endsWith('$') ? String(roomRun.get(v) ?? '') : Number(roomRun.get(v)) || 0]));
  const story = sceneJob ? { scene: sceneJob, key: sceneJob, title: SCENE_JOBS[sceneJob].title, params }
    : arcade ? { program: arcade[1], key: found.key, title: found.info?.title || arcade[1], sound: arcade[2] !== 'nosound' }
    : { n: Number(n), key: found.game.game, title: found.game.title, params };
  return { story, arcade };
}
/** The job over (its result, `{ BREAK: 1 }` given up): back in the room it was given in, the script on -- or, its script
 *  going straight on to the same job again (Erika's three rounds of the Info-Times, `j anfang`), the next round in the
 *  job room: not back in her room for a moment between them -- a fade, before it the lift's arrival tone (`fx 30`,
 *  aufzug.par's) if the round ended perfectly (the port's `perfect`), the user's. */
function endJob(result) {
  if (!job) return;
  const s = session;
  const { prev } = job;
  // (a fade still going -- the job room's own way in: again a moment later, not dropped -- the game over, never left)
  if (veilJob) { session.timeout(() => endJob(result), 50); return; }
  const ride = String(job.n) === '1' && Number(roomRun.get('boot')) > 0;   // (the U-boat's ride, not its job: rideOut)
  // (the statistics: the game, its result's numbers -- BBACK_1..4, as the scripts read them -- given up or perfect)
  track('job', result?.BREAK ? 'given up' : 'end', { name: `${job.n}`, value: Number(result?.BBACK_1) || 0,
    detail1: `bback ${[1, 2, 3, 4].map((k) => result?.[`BBACK_${k}`] ?? '').join('/')}`, detail2: result?.perfect ? 'perfect' : undefined });
  const res = roomRun.finishGame(result);
  if (ride && res?.go && inRoom?.games && gameRoom) { rideOut(res); return; }
  if (res?.minigame !== undefined && String(res.minigame) === String(job.n) && inRoom?.games && gameRoom) {
    const n = job.n;
    if (result?.perfect) chipFx(30, 5);
    session.run(function* () {           // (the next round: ended with the game, as it loads)
      let told = null;
      try { told = yield jobStory(n); } catch (err) { console.error(`job ${n}:`, err); }   // (not loading: back in the room, as with none)
      if (!told || job?.n !== n || !inRoom?.games) { backFromJob(prev, res); return; }
      const go = () => { if (!fadeThen(() => { if (job?.n === n && live(s)) gameRoom.next({ ...told.story, site: job.site, done: (r) => endJob(told.arcade ? programWrites(r) : r) }); })) session.timeout(go, 50); };
      go();
    });
    return;
  }
  backFromJob(prev, res);
}
/** The U-boat's ride over (`exec berufe 1`, `boot` 1 or 2): not back in the room it set off from, but on there -- its
 *  script's picture after the ride (the station, `pic grafix\unterwlt.pic b`) on the job room's screen, faded in and
 *  out as it has it, its song and its time, then where it goes (the underworld's arrival hall, Scotty's workshop) --
 *  the user's: the station seen from the boat, then the arrival. */
function rideOut(res) { session.run(rideOutSequence, res); }
function* rideOutSequence(res) {
  // (its picture: a plain one, `pic ... .pic b` -- RoomScript's backdrop step, its file scenes.json's pictures)
  const steps = res.steps ?? [], pic = steps.find((st) => st.backdrop), file = pic && scenes.pictures?.[pic.backdrop];
  if (file) {
    yield veilTo(1, 0);
    const img = yield loadImage(`../assets/png/ROCKDATA/grafix/${file}`).catch(() => null);
    if (img) gameRoom?.picture(img);
  }
  // (what it plays, in its order: the station faded in and out, waited on; its song; its time)
  for (const st of steps) {
    if (!inRoom) break;
    if ('tune' in st) yield scriptTune(st);
    else if (st.clock) clockStep(st.clock);
    else if (st.fade && pic) yield veilTo(st.fade === 'out' ? 1 : 0, st.n);
    else if (st.wait && pic) yield session.wait(st.wait * TICK_MS);
  }
  // (the game over meanwhile -- another loaded: ended where it waited, nothing of the ride's written to it)
  for (const st of steps) if (st.clock && !st.clock.done) clockStep(st.clock);
  // (the screen black first -- the script's `grafix` after `exec berufe 1`: the ride up has no picture after it, so the
  // job room, the games hall's picture, Tom's Gameworld, stood there a moment before the fade to Scotty's, the user's)
  if (veilDark() < 63) yield veilTo(1, 0);
  // (out of the job room, the game left; then on, as the script goes)
  job = null; gameRoom?.leave();
  if (inRoom) Object.assign(inRoom, { games: false });
  roomOutcome({ ...res, steps: [] });
}
/** Out of the job room, back in the room the job was given in -- behind a fade -- and the script's outcome there. */
function backFromJob(prev, res, s = session) {
  if (!live(s)) return;
  if (veilJob) { session.timeout(() => backFromJob(prev, res, s), 50); return; }
  fadeThen(() => {
    if (!live(s)) return;
    job = null;
    if (!inRoom || !prev) return;
    gameRoom?.leave();
    scene.remove(inRoom.root); scene.add(prev.root);
    Object.assign(inRoom, { root: prev.root, view: prev.view, into: prev.into, games: false });
    inRoom.mirror.visible = prev.mirror;
    rig.position.copy(prev.at); setRigYaw(prev.yaw);
    faceInto(prev.into);
    if (prev.tune) playTune(prev.tune);
    roomOutcome(res);
  });
}
/** Whether the Erlebniswelt's script stops its rftraum on its way into `script`: a `song stop` before that `load welt`
 *  (erlebnis.par 235, 325: 11200301, 11800301 -- read off the script); into the others -- the shops, the
 *  Beschwerdestelle, Jaques's -- it plays on, as the original's (the user's: silent through Oleg's job, wrongly). Out to
 *  the corridor it always stops (157, 491: leaveRoom). */
let erlebnisStops = null;
function erlebnisStopsInto(script) {
  if (!erlebnisStops) {
    if (!roomRun?.data?.rooms?.erlebnis) return false;   // (not loaded yet: asked again later)
    erlebnisStops = new Set();
    const walk = (nodes) => {
      let stop = false;
      for (const n of nodes ?? []) {
        const src = String(n.source ?? '').trim().toLowerCase();
        if (/^(song|so) stop\b/.test(src)) stop = true;
        const m = /^(load|lo) welt (\S+)/.exec(src); if (m && stop) erlebnisStops.add(m[2]);
        walk(n.then); walk(n.else); walk(n.body);
      }
    };
    walk(roomRun?.data?.rooms?.erlebnis?.body);
  }
  return erlebnisStops.has(String(script).toLowerCase());
}
/** The demo floor's two picking doors -- the room pictures' beside the lift (39/1), the panoramas' at 34/3 (the user's,
 *  2026-12-23: back, behind Ctrl -- removed with the other test keys on 2026-12-06): Ctrl+M the next room of the door
 *  you are in, else of the one in your cell, round to the first after the last (Ctrl+N, the last, left out: the
 *  browser's new window); in it, swapped where you stand, its script entered. */
const PICK_DOORS = { '39/1': 'mix', '34/3': 'pano' };
function pickDoor() {
  if (ETAGE !== DEMO) return null;
  const cell = inRoom?.door?.cell ?? here;
  return PICK_DOORS[cell] && (!inRoom || roomDoorKind(inRoom.door.cell, inRoom.door.d) === PICK_DOORS[cell]) ? cell : null;
}
function pickRoom(by) {
  const cell = pickDoor();
  if (!cell) return;
  if (PICK_DOORS[cell] === 'pano') panoPick = (panoPick + by + PANO_LIST.length) % PANO_LIST.length;
  else roomPick = (roomPick + by + ROOM_LIST.length) % ROOM_LIST.length;
  if (inRoom && inRoom.state === 'in') {
    roomDark(false); roomSay(null);
    const placed = placeRoom(inRoom.door);
    if (placed) {
      sealRoom(placed.root);
      scene.remove(inRoom.root); scene.add(placed.root);
      roomScript = placed.script; roomEntered(roomScript);   // (the statistics: docs/metrics.md)
      rig.position.y = 0;
      const head = standPos(); rig.position.x += placed.at.x - head.x; rig.position.z += placed.at.z - head.z;
      Object.assign(inRoom, { root: placed.root, view: placed.view, into: placed.into, next: null, state: 'in' });
      labelRoomDoor(); inRoom.mirror.visible = roomHasDoor();
      placed.view.userData.pic = placed.pic;
      if (placed.script) enterScript(placed.script);
    }
  } else if (!inRoom) unpeekRoom();   // (the one seen through the door: the new one next time it opens)
  status();
}
/** The room picked at the door you are at, for the panel (Ctrl+F): its number, what it is, the keys. */
function pickLine() {
  const cell = pickDoor();
  if (!cell) return '';
  const pano = PICK_DOORS[cell] === 'pano', k = pano ? PANO_LIST[panoPick] : ROOM_LIST[roomPick];
  const what = pano ? `panorama ${k}${roomNames.has(k) ? ` (${roomNames.get(k)})` : ''}` : `${k}${roomNames.has(scriptOf(k)) ? ` (${roomNames.get(scriptOf(k))})` : ''}`;
  return `\nroom ${(pano ? panoPick : roomPick) + 1}/${pano ? PANO_LIST.length : ROOM_LIST.length}: ${what} · Ctrl+M next room`;
}
function moveToRoom(script) {
  if (!inRoom) return;
  if (inRoom.view?.userData.atrium && script !== 'erlebnis' && erlebnisStopsInto(script)) playTune(null);   // (out of the Erlebniswelt into a room: its `song stop`, where its script has one)
  const from = String(roomScript ?? '').toLowerCase();   // (the room you come out of)
  roomDark(false);
  const pic = panoData.has(script) || script === 'erlebnis' ? null : roomInfo.get(script)?.pic ?? null;
  const placed = placeRoom(inRoom.door, pic, false, script);
  if (!placed) return;
  sealRoom(placed.root);
  roomSay(null);
  scene.remove(inRoom.root); scene.add(placed.root);
  roomScript = script; if (pic) roomPick = Math.max(0, ROOM_LIST.indexOf(pic));
  roomEntered(script);   // (the statistics: docs/metrics.md)
  // (your feet on the room's floor; the free camera's offset kept -- U H J K your head moved, as a headset's, carried
  // through doors -- the user's: the room itself at the corridor's eye height, placeRoom)
  rig.position.y = 0;
  const head = standPos(); rig.position.x += placed.at.x - head.x; rig.position.z += placed.at.z - head.z;   // (you -- not the free camera: its offset carried, as a head's)
  // (back out of a room behind its back wall -- the flats' next rooms, the Schaltzentrale's switch rooms: facing its
  // door, turned round, if Optionen keeps your way (KEEP_FACING: An); else into it, the back wall ahead)
  const outOf = KEEP_FACING.way === 'on' && roomInfo.get(script)?.inner?.has(from);
  faceInto(outOf ? placed.into.clone().negate() : placed.into);
  Object.assign(inRoom, { root: placed.root, view: placed.view, into: placed.into, next: null, state: 'in' });
  labelRoomDoor();
  atriumArrive(placed.view);
  inRoom.mirror.visible = roomHasDoor();
  placed.view.userData.pic = placed.pic;
  enterScript(script);
  status();
}
// (the game's end -- after the loft, `megadrea`: every dream and vision once more, then `return` with nothing to return
// to; ROCK.EXE leaves graphics and quits to DOS (0EC8:447F, 0000:07DF, Halt(0)). VR as the workbench (web/app.js
// GAME_END, END_LINES): black, "ENDE" and "Danke fürs Spielen!" in the game's font, the intro's song fading in; a
// click, back to the start -- its menu over the sea at night)
const GAME_END = 'megadrea', END_LINES = ['ENDE', 'Danke fürs Spielen!'];
let endCard = null;
function gameEnd() { session.run(gameEndSequence); }
function* gameEndSequence() {
  if (endCard) return;
  ach.event('game-end');
  yield veilTo(1, 10);
  const ls = END_LINES.map((l) => fontLine(l, 'weiss', 3)).filter(Boolean);
  const c = document.createElement('canvas'); c.width = Math.max(...ls.map((l) => l.width)); c.height = ls.reduce((h, l) => h + l.height + 10, 0);
  ls.reduce((y, l) => { c.getContext('2d').drawImage(l, Math.round((c.width - l.width) / 2), y); return y + l.height + 10; }, 0);
  const t = canvasTexture(c, { mag: 'nearest' });
  const px = 0.012, m = new THREE.Mesh(new THREE.PlaneGeometry(c.width * px, c.height * px), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = veil.renderOrder + 2; m.position.set(0, 0, -2); camera.add(m);
  endCard = m;
  tuneNow = null; playTune('rfintro');
  const again = (e) => {
    if (!endCard) return;
    e?.stopPropagation();
    endCardOff();
    startNewGame({ menu: true });   // (the start: its menu, at night over the sea)
  };
  // (after 1.5 s: a click, a key or a controller's trigger -- selectend -- takes it away)
  session.timeout(() => { if (endCard) { endCardAgain = again; addEventListener('pointerdown', again, true); addEventListener('keydown', again, true); } }, 1500);
}
let endCardAgain = null;
/** The end card gone -- clicked away, or the game over otherwise (endSession): its listeners, its mesh. */
function endCardOff() {
  if (endCardAgain) { removeEventListener('pointerdown', endCardAgain, true); removeEventListener('keydown', endCardAgain, true); }
  const again = endCardAgain; endCardAgain = null;
  if (!endCard) return again;
  camera.remove(endCard); endCard.geometry.dispose(); endCard.material.map.dispose(); endCard.material.dispose(); endCard = null;
  return again;
}
/** A room's script entered (its INIT): what it shows, plays, says and where it goes -- roomOutcome. */
function enterScript(script) {
  if (script === 'spiel74') BODY.finale = true;
  ach.room(script, (n) => game.get(n));
  roomSay(null);
  // (a game loaded mid-conversation in this room: its run as it was (restored before you came in: enterSaved), not its
  // INIT again; what it showed over the picture; the conversation open where it was)
  const back = restoring?.kind === 'room' && (restoring.room === script || (restoring.room === 'init' && script === PIER_ROOM.script)) ? restoring : null;   // (Max's quiz: init.par, run at the Pier's door)
  // (and its music: the one playing when it was saved -- its INIT not run again, which would have set it; Loretta's in
  // your first flat, before its own `song`, whatever came in with you -- the user's)
  if (back) { restoring = null; if (back.backdrop || back.cuts?.length) roomBackdrop(back.backdrop ?? null, back.cuts ?? []); if (back.tune !== undefined) playTune(back.tune); roomTalk({ talk: back.t }, back.conv, back.bare ?? false); return; }
  // (a game saved in a job: the room that gave it, its script held there -- the job's round again from its start)
  if (restoring?.kind === 'job' && restoring.room === script) { const j = restoring; restoring = null; if (j.tune !== undefined) playTune(j.tune); enterJob(j.n); return; }
  roomOutcome(roomRun.enter(script));
}   // (spiel74: the ending's bed -- BODY.finale)
/** Another picture in the room you are in (a script's `pic x.mix`): the room shown anew where it stands, its layers
 *  the picture's -- the same script on. One not loaded (no room picture): as it is. */
function roomPicture(pic) {
  if (!inRoom || !pic || !roomData.get(pic)) return;
  // (the same picture again: only if who is in it changed -- its presence lines (roomRun.present), the room's views one
  // each (roomView); Andy gone from the Seismologiezentrale in its `fade out` after "hat frei", `j anf` -- the user's)
  if (inRoom.view?.userData.pic === pic && roomView(pic, roomRun?.present(roomData.get(pic).cels, roomScript) ?? null) === inRoom.view) return;
  roomDark(false);
  const placed = placeRoom(inRoom.door, pic, false, roomScript);
  if (!placed) return;
  sealRoom(placed.root);
  if (inRoom.view?.userData.loops) panoLoops(inRoom.view, []);   // (the picture before's `ani`s gone with it)
  scene.remove(inRoom.root); scene.add(placed.root);
  Object.assign(inRoom, { root: placed.root, view: placed.view });
  placed.view.userData.pic = pic;
  return placed;
}
/** Out of a panorama's shop (PANO_SHOPS) into the panorama again -- its script showing its pictures: as roomPicture. */
function roomPanoAgain() {
  if (!inRoom || inRoom.view?.userData.pano || !panoData.has(roomScript)) return;
  const left = String(inRoom.view?.userData.pic ?? '').replace(/^plain:/, '');
  roomDark(false);
  const placed = placeRoom(inRoom.door, null, false, roomScript);
  if (!placed?.view?.userData.pano) return;
  sealRoom(placed.root);
  scene.remove(inRoom.root); scene.add(placed.root);
  Object.assign(inRoom, { root: placed.root, view: placed.view });
  placed.view.userData.pic = placed.pic ?? null;
  shopFacing(placed.view, left);
}
/** Back out of a panorama's shop onto the panorama (Optionen's "Blickrichtung beibehalten": An -- your way kept, the door
 *  behind you clicked, facing it still; else facing the shop you left, its counter on the panorama -- the user's). */
function shopFacing(view, left) {
  const col = PANO_SHOPS[roomScript]?.get(left), P = view?.userData.pano;
  if (col === undefined || !P || KEEP_FACING.way === 'on') return;
  const c = P.pointAt(col);
  view.updateMatrixWorld(true);
  const at = view.localToWorld(new THREE.Vector3(c.x, 0, c.z));
  faceInto(at.sub(standPos()));
}
/** A conversation over: back to walking -- a room's, its script on from where it started it. */
function endTalk() {
  const was = talkNow; talkNow = null;
  liftBandSidesOff(); liftTalkKey(false); liftFit = null;   // (the lift's band's block, and its black left out: liftTalk)
  // (a walker's: its script on -- the next conversation it starts, where this one stood; else it walks on)
  if (walkTalking) { const where = walkTalking; walkTalking = null; const res = walkRun.resume();
    walkerMusic(res);
    if (res?.talk) { walkerTalk(res, was?.script, where); return; } walkRun.leave(); }
  if (walkers) walkers.talking = null;
  if (roomTalking) { roomTalking = false; roomPeople(true); roomOutcome(roomRun.resume()); }
  // (the lift's call over: its script on -- the caller's last picture left in the window, as the original's screen
  // keeps it, till the script's own animations draw over it: Elo's after Marvin, a tune of 2.7 s before the window
  // shuts, it stood empty and purple, the user's)
  if (liftTalking) { liftTalking = false; if (inLift) { liftKeepFace(); liftPlay(liftRun.resume()); } }
}
/** For checks: answer row i of the conversation shown (its last click: closed). */
function talkAnswer(i = 0) {
  if (!talk.conv) return;
  if (talk.conv.ended) { talk.close(); endTalk(); return; }
  if (talk.writing) talk.reveal();      // (the answers only once their line is written)
  talk.conv.pick(talk.rows[i].slot);
  talk.told();
  if (talk.conv.ended && talk.conv.why === 'no reply') { talk.close(); endTalk(); return; }   // (over on your own line: closed at once, as a click -- DialogueView.click)
  talk.draw();
}   // (one built now: the warm-up draws it, its shaders every room's)

/** Build the cells around `root` (at `pose`): the unfolding, its corridors, signs and lights. */
function rebuild(root, pose, all = false) {   // (all: every cell placed built, not only those in view -- the warm-up at load)
  const t0 = performance.now();
  terminalPicks = [];                    // (the terminals' targets: built again with the cells)
  objectPicks = [];                      // (the objects with words: so too)
  disposeCells(cellBatch); cellBatch = null;
  if (world) {
    scene.remove(world);
    // (geometry goes -- not a template's, `shared` (vr/fixtures.js copyOf); the textures and materials are cached for the
    // next build: the object pictures, the signs' (BakedKit.sign), the lift cabin's (vr/baked.js CABIN_PICS))
    world.traverse((o) => { if (!o.userData.shared) o.geometry?.dispose?.(); });
  }
  world = new THREE.Group();
  const wasOpening = new Map(doors.filter((dr) => dr.since >= 0).map((dr) => [`${dr.cell}|${dr.d}`, dr]));   // (its since, and whether you went through it)   // (a door opening, held, shutting: so again)
  doors = [];
  const turnAt = ETAGE === SCENE ? SCENE_BEND : null;   // (the Blender scene: its own bend)
  const size = baked.cell;
  const unfolded = unfold(graph, counts, root, pose, DEPTH, size, baked.cell / 2, turnAt);
  const t1 = performance.now();
  unfoldedPoses = unfolded;
  placed = all ? new Map([...unfolded].filter(([k]) => graph.cells.has(k))) : visibleCells(graph, unfolded, root, size);
  // (the variants still to load: nearest you now first)
  const t2 = performance.now();
  const built = buildBaked(baked, graph, placed, pickFloorMat, furnish, { ...KIT_WALL, sectors: BAKED.sectors > 0, sector: ETAGE === SCENE || ETAGE === DEMO ? 3 : undefined, turn: SECTOR_TURN[ETAGE] ?? 0 }, (y) => ringBend(counts, y, size, 0, turnAt).d)
  for (const m of built.meshes) { world.add(m); singlePassFlat(m); }
  floors = built.floors;
  stairs = built.stairs || [];
  stairRooms = built.stairRooms || [];
  doors = [...built.doors];
  liftKit();                             // (the first lift built: its parts for the Erlebniswelt's pillar)
  for (const dr of doors) { const was = dr.cell !== undefined && wasOpening.get(`${dr.cell}|${dr.d}`); if (was) { dr.since = was.since; dr.entered = was.entered; } }   // (not again through a room's door left open behind you)
  for (const dr of doors) {
    if (dr.lift || !dr.door) continue;
    // (a door into a room: the demo floor's two, the room last entered; every other its own -- its room script
    // (levels.json), if that shows a room: its picture's or a panorama -- vr/room.js)
    const gd = graph.cells.get(dr.cell)?.doors[dr.d];   // (a flat's, yours: its room -- flatLabels)
    // (and a door whose record's script takes you in itself -- `load welt code2`, the Schaltraum's on E3: levels.json
    // `via` -- that scene, the door's room; before the room of its cell, as ROCK.EXE runs the record's script: the
    // underworld's doors on E2, `texttur` (the Silizian's code word, then the Elektronenanalyse) and `strom` (its
    // switch's power, then the Dockstation -- not 02161500, which only has the cell's coordinates). Not the lift's
    // (`_LIFT`, `load welt aufzug`), not a flat's (`spielN1`: yours by flatLabels))
    const via = !gd?.flatRoom && gd?.tuer !== null && gd?.tuer !== undefined ? /(?:^|\^)\s*(?:lo|load)\s+welt\s+(\w+)/i.exec(records[gd.tuer]?.script ?? '')?.[1]?.toLowerCase() : null;
    const through = via && via !== 'aufzug' && !/^spiel\d+$/.test(via) ? via : null;
    const own = roomDoorKind(dr.cell, dr.d) ? null : through ?? gd?.room ?? (gd?.flatRoom && flatsYours.has(gd.flatRoom) ? gd.flatRoom : null), script = roomForward.get(own) ?? own;
    if (!roomDoorKind(dr.cell, dr.d) && !hasRoomView(script)) continue;
    dr.room = true;
    dr.roomScript = script;
    dr.passage = script === 'erlebnis' && own !== script ? own : null;   // (a passage's: the place it is in the Erlebniswelt)
    if (dr.placeholder) { const set = dr.set; dr.set = (open) => { set(open); dr.placeholder.visible = false; }; dr.placeholder.visible = false; }   // (not the bake's dummy room behind it: the room's own there)
  }
  scene.add(world);
  snackSlots = [];                       // (the snack machines' card slots in view: vr/fixtures.js snackMachine)
  world.traverse((o) => { if (o.userData.snackSlot && o === o.userData.snackSlot.machine) snackSlots.push(o.userData.snackSlot); });
  for (const sl of snackSlots) { snackShow(sl, sl.id === snack.id && snack.state === 'on' ? 1 : null); pickRest(sl); }   // (a machine on, built again: its card in)
  world.updateMatrixWorld(true);
  // (the plantations' beds, baked into their cells: their meshes, for the ray -- wallObjectAt)
  bedPicks = []; world.traverse((o) => { if (o.isMesh && /^Corridor_(plant|bed)/.test(o.material?.name ?? '')) bedPicks.push(o); });
  // (the cells' static parts drawn as one a geometry and material, the cells beyond the fog not drawn: vr/cellbatch.js)
  cellBatch = batchCells(world);
  // (what the last rebuild took, ms: vr.timing)
  timing = { unfold: t1 - t0, visible: t2 - t1, build: performance.now() - t2, cells: placed.size, at: performance.now() };
}
let timing = null;
let cellBatch = null;                    // (the world's cells batched and culled: vr/cellbatch.js)
/** Before the frame is drawn: the cells some eye sees and the fog does not hide -- up to its end and DRAW_BEYOND m more,
 *  by its own depth (the user's, 2026-12-31: none drawn past the fog). All of them at the desk (the CRT's view), in the
 *  warm-up, in a room. */
const DRAW_BEYOND = 5;
function holdCells() {
  if (!cellBatch) return;
  if (warming || DESK.was || !world?.visible || inRoom) showCells(cellBatch);
  else {
    let cams;
    if (renderer.xr.isPresenting) { renderer.xr.updateCamera(camera); cams = renderer.xr.getCamera().cameras; }
    else { camera.updateWorldMatrix(true, false); cams = [camera]; }
    cullCells(cellBatch, cams, kitFog.far + DRAW_BEYOND);
  }
  trackCells(cellBatch);                 // (the doors' and stairs' copies where their parts are now, shown as they are)
}

const poseOf = (key) => placed.get(key);
const headNow = new THREE.Vector3();   // (the frame's own: the stairs' and the walkers' -- read, not kept)
/** Your head in the world: `out` filled (a frame's own scratch, not a new vector each call), else a new vector. */
const headPos = (out = new THREE.Vector3()) => camera.getWorldPosition(out);

/** Stand on cell `key` (already placed): the rig moves there and the world is unfolded anew round it. */
// (an active laser barrier: its beams across the cell, `_ISCHE` on a wall and an emitter on the one across -- as
// furnish draws them. The original never shows you in such a cell (05FD:2066 draws side objects from a cell ahead
// only), and clicking one says why: corri01's record 26)
const ACROSS = { 0: 1, 1: 0, 2: 3, 3: 2 };
const laserNameOf = (c, d) => graph.pieces?.[`${c.x}/${c.y}/${d}`]?.name ?? c.objects?.[d]?.name;
const laserOn = (key) => { const c = graph.cells.get(key);
  return Boolean(c) && [0, 1, 2, 3].some((d) => laserNameOf(c, d) === '_ISCHE' && isLaser(graph, c, d) && isLaser(graph, c, ACROSS[d])); };
function standOn(key) {
  if (key !== here && (doorBusy() || inRoom)) return;   // (in a room: out only by its door -- enterRoom)
  if (key !== here && talk?.mesh.visible) {   // (talking: no walking off -- said where you would have gone, the user's)
    const a = poseOf(here), b = key && poseOf(key);
    if (a && b) sayAhead('Ich bin in einem Gespräch.', new THREE.Vector3(b.x - a.x, 0, b.z - a.z));
    return; }
  if (key !== here && here && laserOn(key)) {   // (no step into an active barrier: said where you would have gone -- the user's)
    const a = poseOf(here), b = key && poseOf(key);
    if (a && b) sayAhead('Durch die Laserbarrieren kann man nicht gehen!', new THREE.Vector3(b.x - a.x, 0, b.z - a.z));
    return; }
  if (key !== here && snack.state !== 'off') {   // (no step while the card is in a machine, or on its way: docs/vr-snack.md -- said where you would have gone)
    const a = poseOf(here), b = key && poseOf(key);
    if (a && b) sayAhead('Meine Karte ist noch im Automaten.', new THREE.Vector3(b.x - a.x, 0, b.z - a.z));
    return; }
  const p = poseOf(key);
  if (!p) return;
  // (into a walker's cell: it stays, stepping aside -- vr/walkers.js `pass`; no making way any more, the user's, 2026-12-22)
  const from = here && key !== here ? poseOf(here) : null;
  const head = headPos();
  rig.position.x += p.x - head.x;
  rig.position.z += p.z - head.z;
  // (along a bent ring the next cell is turned: not you with it -- the tower turned round you, the new cell built with
  // the old one's heading (rebuild below), so you keep looking along the corridor and your heading never changes but
  // by your own turns -- the user's: the segment you are in held still, the others round it. With the step, at once, as
  // before; the sky through each window its own, by its bearing: makeOcean)
  if (key !== here) floorList?.reset();   // (a terminal used, the cell left: its list back at the top, nothing picked -- the user's)
  here = key;
  // (where you are, the game's own as the original keeps it with each step -- `etage`, `gangx`, `gangy`: a room's
  // `load gang #` (back where you came from) goes by them; stale, it took you to the floor the lift last stood on, E34
  // from the Algenpresse on E4, the user's. Not on the demo floor or the Blender scene: no floor of the tower)
  if (ETAGE !== DEMO && ETAGE !== SCENE) { const c = graph.cells.get(key); if (c) { game.set('etage', ETAGE); game.set('gangx', c.x + 1); game.set('gangy', c.y); } }
  rebuild(key, { x: p.x, z: p.z, th: from ? from.th : p.th });
  status();
}

/** A step: straight onto the cell, the world rebuilt round it (the free camera back on it). */
function step(key) {
  if (!key || inLift || BODY.busy) return;   // (in the lift: no steps -- its door is the way out; nor in a spell)
  if (termFloor.cell && key !== termFloor.cell) { termFloor.cell = null; termFloor.etage = null; }   // (off a terminal's cell: back to your floor, before the step builds it again)
  camera.position.set(0, EYE, 0);
  const was = here;
  standOn(key);
  if (here !== was) spend(25);   // (a step: + 25 s, half a calorie -- 05FD:0F96, 0ACE; a turn free, the user's)
}

// The free camera: Ctrl+U/H/J/K move the camera alone -- ahead, left, back, right
// along where you look (ahead and back up or down with it, as you look up or
// down), FREE_STEP a press, anywhere (not cell by cell); a step (W/A/S/D, a
// click) puts it back on its cell, at eye height. Not in the headset.
const FREE_STEP = 0.25;
const FREE = { u: [0, 1], j: [0, -1], h: [-1, 0], k: [1, 0] };
function freeMove(side, fwd) {
  if (renderer.xr.isPresenting) return;
  const ahead = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));   // (the camera's look in the rig)
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  camera.position.addScaledVector(ahead, fwd * FREE_STEP).addScaledVector(right, side * FREE_STEP);
}

/** The rig's heading, read from its quaternion (Euler 'YXZ'), and set as a heading only: its Euler (0, yaw, 0). Never
 *  `rig.rotation.y` itself -- a heading of more than 90 degrees from a quaternion reads back (180, 180 - yaw, 180): a
 *  turn by it the other way, a ride's heading carried over wrong (docs/pitfalls.md). */
const rigYaw = () => new THREE.Euler().setFromQuaternion(rig.quaternion, 'YXZ').y;
const setRigYaw = (y) => rig.rotation.set(0, y, 0);
/** Turn the rig about you by `deg` (snap turn): about the head in a headset; on the screen about where you stand, the
 *  free camera's offset turned with you -- U H J K your head moved (the user's). */
function snapTurn(deg) {
  const head = standPos();
  rig.position.sub(head);
  rig.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg));
  rig.position.add(head);
  setRigYaw(rigYaw() + THREE.MathUtils.degToRad(deg));
}

/** The neighbour most in a direction (a unit vector on the floor), within 60 degrees. */
function neighbourToward(want) {
  const cell = graph.cells.get(here);
  const from = poseOf(here);
  if (!cell || !from) return null;
  let best = null;
  for (const nk of Object.values(cell.near)) {
    const to = nk && poseOf(nk);
    if (!to) continue;
    const dot = new THREE.Vector3(to.x - from.x, 0, to.z - from.z).normalize().dot(want);
    if (dot > 0.5 && (!best || dot > best.dot)) best = { nk, dot };
  }
  return best?.nk ?? null;
}
/** One step the way the head looks. */
function ahead() {
  const look = new THREE.Vector3();
  camera.getWorldDirection(look);
  look.y = 0;
  return neighbourToward(look.normalize());
}
/** One step back, against the way the head looks (still facing it). */
function behind() {
  const look = new THREE.Vector3();
  camera.getWorldDirection(look);
  look.y = 0;
  return neighbourToward(look.normalize().negate());
}
/** One step sideways (side -1 left, 1 right of the way the head looks), still facing it. */
function beside(side) {
  const look = new THREE.Vector3();
  camera.getWorldDirection(look);
  const right = new THREE.Vector3(-look.z, 0, look.x).normalize();   // the look turned a quarter clockwise, seen from above
  return neighbourToward(right.multiplyScalar(side));
}
/** One step toward a floor point -- never further, as in the original. */
function stepToward(pt) {
  const from = poseOf(here);
  if (!from) return null;
  const want = new THREE.Vector3(pt.x - from.x, 0, pt.z - from.z);
  if (want.length() < 1.5) return null;                 // pointing at where you stand
  return neighbourToward(want.normalize());
}

const ray = new THREE.Raycaster();
ray.layers.enable(5);   // (and what stands over a fade, OVER -- the menu: clicked, pointed at)

/** A pointer event's place in the view (-1..1). */
function ndcOf(e) {
  const v = { x: 0, y: 0, w: innerWidth, h: innerHeight };
  return new THREE.Vector2(((e.clientX - v.x) / v.w) * 2 - 1, -((e.clientY - v.y) / v.h) * 2 + 1);
}
/** The stairs a ray (set) points at, by the way it looks only (level: not how far up or down),
 *  in the cell you stand in: their right half up, their left half down (vr/baked.js). */
function stairOnRay() {
  if (!stairs.length) return null;
  const level = ray.ray.direction.clone(); level.y = 0;
  if (level.lengthSq() < 1e-6) return null;
  const flat = new THREE.Raycaster(ray.ray.origin, level.normalize());
  const hit = flat.intersectObjects(stairs.filter((st) => st.cell === here).map((st) => st.mesh))[0];
  return (hit && stairs.find((st) => st.mesh === hit.object)) || null;
}
/** Which cells the info terminals' plan draws -- as the original's hand-drawn plans, not every one:
 *  those joined to where you come in (the lift, the stairs from the floors over and under leading
 *  here; the terminals' own) -- not the parts reached only through a room (the laser lanes, the
 *  secret ways). A test (gangx, gangy) => boolean; a cell not walked on (a door, stairs) drawn if
 *  one beside it is. */
function mapShown() {
  const keep = new Set();
  const terminals = [...graph.cells].filter(([, c]) => [0, 1, 2, 3].some((d) => isTerminal(graph, c, d))).map(([k]) => k);
  // (where you come in: the lift, and off the stairs of the floors over and under leading here --
  // beside them, as the start does from ?stairs=: -x, +x, -y, +y round them, the last open one kept)
  const arrivals = [];
  for (const [other, here2] of [[ETAGE - 1, ['_TREPPO', '_TREPPOU']], [ETAGE + 1, ['_TREPPU', '_TREPPOU']]]) {
    const g = levels.floors.some((f) => f.etage === other) && corridorGraph(levels, other, records.map((r) => r.name));
    if (!g) continue;
    for (const [, c] of g.cells) for (const dr of Object.values(c.doors)) {
      if (!dr.stairs || (dr.name && !here2.includes(dr.name))) continue;
      const [tx, ty] = dr.at.split('/').map(Number);
      let at = null;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const k = `${(tx + dx + 80) % 80}/${ty + dy}`; if (graph.cells.has(k)) at = k; }
      if (at) arrivals.push(at);
    }
  }
  const queue = [...new Set([...lift, ...arrivals, ...terminals])].filter((k) => graph.cells.has(k));
  for (const k of queue) keep.add(k);
  while (queue.length) {                   // (joined to the lift)
    const k = queue.shift();
    for (const n of Object.values(graph.cells.get(k).near)) if (n && !keep.has(n)) { keep.add(n); queue.push(n); }
  }
  const at = (gx, gy) => keep.has(`${gx - 1}/${gy}`);
  return (gx, gy) => (graph.cells.has(`${gx - 1}/${gy}`) ? at(gx, gy)
    : at(gx === 80 ? 1 : gx + 1, gy) || at(gx === 1 ? 80 : gx - 1, gy) || at(gx, gy - 1) || at(gx, gy + 1));
}
/** A room's door on the floor (its name its label): its corridor cell, or null. */
function doorCell(name) {
  for (const [, c] of graph.cells) if (Object.values(c.doors).some((dr) => dr.label === name)) return c;
  return null;
}
// (an info terminal's plan through the floors -- VR's, the user's: its up and down buttons at the left, E1..E23 (the
// floors the stairs reach; E24 empty; terminals above them without the buttons); the same sector's plan there (terminalPlanOf from the terminal's cell), without
// the "you are here" -- the floor's own mark the terminal's; off its cell, back to your floor)
const termFloor = { cell: null, etage: null };
/** What a terminal's plan says: infoterm.par's for your floor; for another, how far over or under you (the user's). */
function planText(seen) {
  const diff = seen - ETAGE;
  if (!diff) return `Dies ist der Plan von Level ${ETAGE === SCENE || ETAGE === DEMO ? 7 : ETAGE}.#Hier befindest du dich gerade.`;
  return `Dies ist der Plan von Level ${seen}.#Es liegt ${Math.abs(diff)} Level ${diff > 0 ? 'über' : 'unter'} Dir.`;
}
const TERM_FLOORS = () => Array.from({ length: 23 }, (_, i) => i + 1).filter((e) => levels.floors.some((f) => f.etage === e)).sort((a, b) => a - b);
const floorButtonTex = new Map();
/** A button's face as the list's four under the screen (corridor.py TERMINAL_BUTTONS, as baked): the panel's own
 *  grey-green, a light bevel along its top and a softer one down its left, its foot and right side dark; on it their
 *  arrow -- the original's pixels, infoterm.pi's (corridor.py TERMINAL_ARROW_PIXELS: the inner pair, a line up, a
 *  line down; # dark, + light), in the same original pixels' size. 10 x 13 of them: taller than wide (the user's). */
const TERM_ARROWS = {
  up: ['  #    ', ' ###   ', '#+#+#  ', '+.#+++ ', '  #+   ', '  ++   '],
  down: ['  #    ', '  #+   ', '#.#+#+ ', ' ###+  ', '  #+   ', '  +    '],
};
// (in the floor's palette -- the four buttons' own entries in _BLUM3.M (x 35..57, y 18..21): their face 6Bh, the top
// edge 64h, the left 67h, the right 68h, the shadow under them and the symbols 07h -- not fixed colours, which were
// palette 1's: on E19 they stood out green among the grey four, the user's)
function floorButtonTexture(up) {
  const key = `${palette}|${up}`;
  if (floorButtonTex.has(key)) return floorButtonTex.get(key);
  const P = cels.pal, rgb = (i) => `rgb(${P[i * 3]},${P[i * 3 + 1]},${P[i * 3 + 2]})`;
  const FACE = rgb(0x6b), TOP = rgb(0x64), LEFT = rgb(0x67), RIGHT = rgb(0x68), DARK = rgb(0x07);
  const W = 10, H = 13, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  box(FACE, 0, 0, W, H);
  box(TOP, 0, 0, W, 1); box(LEFT, 0, 1, W, 1); box(LEFT, 0, 0, 1, H - 1);
  box(RIGHT, W - 1, 1, 1, H - 1); box(DARK, 0, H - 1, W, 1);
  const A = TERM_ARROWS[up ? 'up' : 'down'], x0 = Math.floor((W - A[0].length) / 2) + 1, y0 = Math.floor((H - A.length) / 2);
  A.forEach((line, y) => [...line].forEach((ch, x) => { if (ch === '#') box(DARK, x0 + x, y0 + y, 1, 1); else if (ch === '+') box(LEFT, x0 + x, y0 + y, 1, 1); }));
  const t = canvasTexture(c, { mag: 'nearest' });
  floorButtonTex.set(key, t); return t;
}
/** A floor's list on the terminals' yellow screen: its entries in the tower's directory (book), where their doors are. */
function listFor(e) {
  const book = ETAGE === SCENE ? null : dirEntries(tower?.book || [], 2, e, (n) => game.get(n), scenes.font, holdsIn((n) => game.get(n)))
    .map((b) => { const at = ENTRY_PLACES[e]?.[b.name]; return { name: b.name, plan: at ? { x: at[0], y: at[1] } : b.plan }; });   // (where its door is: vr/planfixes.js)
  return Object.assign(terminalList(graph, terminalPic, scenes.font, book), { etage: e });
}
function termPlanMap(e, gangx, gangy) {
  const key = `other:${e}:${gangx}/${gangy}`;
  if (!floorMaps.has(key)) {
    const pick = terminalPlanOf(e, gangx, gangy), plan = pick && scenes.plans?.[pick.bank]?.[pick.tom];
    floorMaps.set(key, plan ? Object.assign(terminalPlanMap(plan, scenes.font, e, `${pick.bank}/${pick.tom}`, null), { other: true, floor: e }) : null);
  }
  return floorMaps.get(key);
}
function showTermFloor(disc) {
  const t = disc.userData.terminal, m = termFloor.etage === ETAGE ? null : termPlanMap(termFloor.etage, t.gangx, t.gangy);
  disc.userData.ownMap ??= disc.material.map;
  disc.material.map = m ? m.texture : disc.userData.ownMap; disc.material.needsUpdate = true;
}
function stepTermFloor(t, k) {
  if (termFloor.cell !== t.cell) { termFloor.cell = t.cell; termFloor.etage = ETAGE; }
  const list = TERM_FLOORS(), i = list.indexOf(termFloor.etage), next = list[i + k];
  if (next === undefined) return;   // (at E1 or E23: nothing further)
  termFloor.etage = next; showTermFloor(t.disc);   // (what it is: only the plan clicked says, the user's)
  // (and its yellow screen that floor's rooms -- the user's: a line picked marked on that floor's plan)
  floorList?.texture?.dispose(); floorList = listFor(next);   // (the old list's picture freed)
  for (const p of terminalPicks) if (p.userData.terminal.cell === t.cell && p.userData.terminal.screen) { p.material.map = floorList.texture; p.material.needsUpdate = true; }
}
/** An info terminal's screen or button a ray (set) lands on, from the cell before it: the hit, or null. */
function terminalOnRay() {
  const picks = terminalPicks.filter((p) => p.userData.terminal.cell === here);
  // (the plan's square is wider than its circle -- its margin over the list: only the circle itself counts)
  const inCircle = (h) => { const [kx, ky] = h.object.material.map?.userData.span || [1, 1], u = (h.uv.x - 0.5) * 2 * kx, v = (h.uv.y - 0.5) * 2 * ky; return u * u + v * v <= 1; };
  return picks.length ? ray.intersectObjects(picks).find((h) => !h.object.userData.terminal.plan || (h.uv && inCircle(h))) || null : null;
}
function terminalAt(ndc) {
  ray.setFromCamera(ndc, camera);
  return terminalOnRay();
}
/** A terminal clicked: a button moves its list, its screen picks the line there (vr/terminalui.js). */
function useTerminal(hit) {
  const t = hit.object.userData.terminal;
  // (its plan: infoterm.par's `vwr 40 120 'Dies ist der Plan von Level ' etage '.#Hier befindest du dich gerade.'`;
  // the demo floor and the Blender scene, no floor of the tower: E7's, as their sun)
  // (another floor's -- VR's buttons: how far over or under you, the user's)
  if (t.plan) { objectSay({ text: planText(termFloor.cell === t.cell ? termFloor.etage : ETAGE), object: hit.object }); if (floatSay) floatSay.plan = true; return; }
  if (floatSay?.plan) dropSay();   // (anything else on the panel clicked: the plan's line gone -- the user's, 2027-01-01)
  if (t.floorStep) { stepTermFloor(t, t.floorStep); return; }
  if (t.screen) floorList?.click(hit.uv);
  else floorList?.button(t.button);
}
/** The stairs under a view point (perspective only). */
function stairAt(ndc) {
  ray.setFromCamera(ndc, camera);
  return stairOnRay();
}
/** The stairs the head looks at (W, no pointer). */
function stairAhead() { return stairAt(new THREE.Vector2(0, 0)); }
/** Where a stairs door takes you (vr/stairs.js stairsScript, with the game's state): its record's script -- none, the
 *  way taken. The red stairwell's way down (record 35, E7 2/10) routed by `laser$` into E6's lanes: its own patterns
 *  first, then laser.par's, the same routing's other table (shared/engine.js laserTables: which staircase is whose the
 *  data does not say), else its own lane 12. */
const LASER_RECORD = 35;
/** Take the stairs (the original's `xtrepp`): a floor up or down, onto the corridor beside the
 *  same stairs there, facing away from them -- the page again, ?etage= and ?stairs=x/y. */
function stairsGo(door, up) {
  const rec = door.rec !== null && door.rec !== undefined ? records[door.rec] : null;
  if (!rec) return { n: up ? 1 : 3 };
  if (door.back && STAIR_BACKS.on && door.back.up === up) return { n: up ? 1 : 3, gangx: door.back.gangx, gangy: door.back.gangy, gangd: door.back.gangd };   // (one-way, walked back: vr/corridor.js stairsBacks)
  const go = stairsScript(rec.script, up, (n) => game.get(n));
  const rooms = roomRun?.data?.rooms;
  if (go && door.rec === LASER_RECORD && go.n === 3 && rooms) {
    const L = String(game.get('laser$') ?? ''), [own, other] = laserTables(rooms);
    const hit = !own.routes.some(([p]) => p === L) && other.routes.find(([p]) => p === L);
    if (hit) go.gangx = hit[1];
  }
  return go;
}
function takeStairs(st) {
  if (doorBusy()) return;   // (a door opening: nowhere else)
  if (cardStillIn(st.mark ? st.mesh.localToWorld(st.mark.clone()) : null)) return;
  // (their record's script, a new game's: up or down, maybe its own place -- vr/stairs.js; no record
  // -- no picture -- the way taken; then where xtrepp puts you there, facing as it leaves you)
  const cell = graph.cells.get(st.cell); const door = cell?.doors[st.d];
  if (!door) return;
  if (stairsTalk(door, st)) return;
  const go = stairsGo(door, st.dir > 0);
  if (!go) return;
  for (const [n, v] of go.sets ?? []) game.set(n, v);   // (what else its script sets: record 35's story at Stufe 4)
  const next = ETAGE + 2 - go.n;
  const cells = levels.floors.some((f) => f.etage === next) && floorCells(levels, next);
  if (!cells) return;
  const to = stairsArrival(cells, go.gangx ?? cell.x + 1, go.gangy ?? cell.y, go.gangd ?? st.d);
  addTime(game, 0, 0, 2, 13); spend(25);   // (the stairs: + 2:13, then in the corridor + 25 s and half a calorie -- xtrepp, 0EC8:5C13)
  fadeFloor(next, { x: to.gangx, y: to.gangy, d: to.gangd, arrive: true });   // (in the page: every floor built at load)
}
/** A stairs record's script that talks first -- the station's way down (record 43): the android Alex, `exec dialog alex
 *  android3`, after the broken lollie `androi32`, down only once `alex` is 3 -- run as a walker's (walkRun, its zone 6,
 *  as ROCK.EXE runs the record clicked): its conversation opened by the stairs, true; none, false -- the stairs taken
 *  (stairsGo). Before, only its `xtrepp` read: no conversation, the stairs dead -- the user's. */
function stairsTalk(door, st) {
  const rec = door.rec !== null && door.rec !== undefined ? records[door.rec] : null, rooms = walkRun?.data?.rooms;
  if (!rec?.room || !rooms || !/\bexec\s+dialog\b/i.test(rec.script ?? '')) return false;
  const key = `stairs:${door.rec}`;
  rooms[key] ??= { ...rec.room, hot: 6 };
  const res = walkRun.meet(key);
  if (!res?.talk) { walkRun.leave(); return false; }
  walkerMusic(res);
  hunger(game, 1);   // (a conversation starting: half a calorie -- 0D4D:0D01)
  // (in front of the stairs: your cell's edge on their side, facing them -- not another edge, as a walker's, the user's)
  const it = st.mesh.localToWorld(st.mark ? st.mark.clone() : new THREE.Vector3()), head = headPos(), p = poseOf(here) ?? { x: head.x, z: head.z };
  const toward = corridorAxis(new THREE.Vector3(it.x - p.x, 0, it.z - p.z));   // (square with the corridor)
  walkerTalk(res, key, { from: head, at: new THREE.Vector3(p.x, 0, p.z).addScaledVector(toward, (baked?.cell ?? CELL) / 2), toward });   // (the edge: half the kit's 8 m -- the old CELL's 7.5 had it 25 cm short)
  return true;
}
/** Where `takeStairs` would put you from `cell` (of floor e's graph) by its door d, without going (tests: routes driven
 *  through tools/vrsession.mjs): { etage, x, y, d } -- gangx, gangy, gangd -- or null. */
function stairsTo(e, cell, d, up) {
  const door = cell?.doors[d];
  if (!door) return null;
  const go = stairsGo(door, up);
  if (!go) return null;
  const next = e + 2 - go.n;
  const cells = levels.floors.some((f) => f.etage === next) && floorCells(levels, next);
  if (!cells) return null;
  const to = stairsArrival(cells, go.gangx ?? cell.x + 1, go.gangy ?? cell.y, go.gangd ?? d);
  return { etage: next, x: to.gangx, y: to.gangy, d: to.gangd };
}
/** The floor point under a view point: a ray. */
function floorAt(ndc) {
  ray.setFromCamera(ndc, camera);
  return ray.intersectObjects(floors)[0]?.point ?? null;
}

// -- the doors that open ---------------------------------------------------------
// A click on a door's square opens it as the record's `me ani\\tuer.gra
// tuer. 1 21 ... 5` does (5 ticks of 70 a second a frame): the panel slides
// up (frames 5..11, half a second), then the halves apart (13..18), the
// dark room behind. It stays open a while, then shuts.
const OPENING = 1; const HELD = 3;
/** A door's doorbell: its plate (vr/baked.js Corridor_door_plate, the original's sprite on it) -- of its parts, or of
 *  their twins in a room. */
const bellsOf = (parts) => { const out = []; for (const p of parts) p.traverse((o) => { if (o.isMesh && o.material?.name === 'Corridor_door_plate') out.push(o); }); return out; };
/** The door of your cell a ray points at -- a door's doorbell only, a lift's door (the user's) -- as { door, distance },
 *  or null. */
function doorAt(r, ndc = null) {
  let best = null;
  for (const door of doors) {
    if (door.cell !== here) continue;
    const bells = door.lift || !door.parts ? null : bellsOf(door.parts);   // (found anew: each step builds the doors again)
    const hit = r.intersectObjects(bells?.length ? bells : [door.square], true)[0];
    if (hit && (!best || hit.distance < best.distance)) best = { door, distance: hit.distance };
  }
  return best;
}
/** In a lift's cabin (the demo floor's): { door, from: where you stood, leaving } -- the user's. */
let inLift = null;
/** The lift's card -- the snack machine's, its card and hand (vr/fixtures.js makeCardInsert), scaled to the lift's slot
 *  -- the same size, into its dark line's middle (the user's): in as you come in, out again before you leave -- the
 *  original's `big ani\i_hand` (aufzug.par's INIT) and `big !ani\i_hand` at the exit (hot7), the user's. */
function liftCard(I) {
  if (I.userData.card) return I.userData.card;
  const S = I.userData.slot, CD = SNACK_CARD(); if (!S || !CD) return null;
  const holder = new THREE.Group(); holder.position.copy(S.o); I.add(holder);   // (as the snack machine's, real size -- the user's; into the slot's middle)
  I.userData.card = makeCardInsert(holder, new THREE.Vector3(0, 0, 0), S.ea, S.ey, S.ex, CD);
  return I.userData.card;
}
/** The lift's card: the snack machine's way, its part near the slot only -- the lift's own hand (aufzug.par `i_hand`,
 *  11 frames of 5 ticks) 0.79 s, the snack's (`handin`) 1.03: its approach begun that much later along the same curve,
 *  as fast, its letting go as it is (the user's). `s0` how far along the approach it starts. */
const LIFT_CARD_S = 55 / 70, LIFT_CARD_CUT = snackTotal() - LIFT_CARD_S, LIFT_CARD_S0 = LIFT_CARD_CUT / SNACK_IN.move;
/** The card along its way, t 0 (held out) .. 1 (in, let go): the snack machine's (snackShow). */
function cardAt(card, t) {
  if (!card) return;
  if (t === null || t >= 1) { card.mesh.visible = false; card.hand(null); return; }
  const ease = (x) => x * x * (3 - 2 * x), I = SNACK_IN, ta = (I.move - LIFT_CARD_CUT) / LIFT_CARD_S;
  const at = (d) => (d >= 0 ? [d, 0, 0, 0] : [I.r * Math.sin(d / I.r), -I.r + I.r * Math.cos(d / I.r), 0, -d / I.r]);
  if (t < ta) { const pz = at(I.from + (I.push - I.from) * ease(LIFT_CARD_S0 + (1 - LIFT_CARD_S0) * (t / ta))); card.place(...pz); card.hand(...pz, 0); }
  else { const u = ease((t - ta) / (1 - ta)); card.place(...at(I.push + (I.deep - I.push) * u)); card.hand(...at(I.push), I.away * u); if (u > 0.98) card.hand(null); }
}
/** Each frame: the lift's card in or out (inLift.card { since, back }); out done, its doors open. */
function tickLiftCard() {
  const L = inLift?.card; if (!L) return;
  const t = Math.min(1, (performance.now() / 1000 - L.since) / LIFT_CARD_S);
  cardAt(L.card, L.back ? 1 - t : t);
  if (t >= 1) {
    inLift.card = null;
    if (L.back) { cardAt(L.card, null); liftOut(); }   // (out: the doors then -- or, ridden, the other floor's)
  }
}
/** You in a lift's cabin, in its middle (the user's), facing on in -- the controls on your right: its `into`. */
function liftPlace(door) {
  const I = door.parts?.inside, B = I?.userData.big;
  if (!I || !B) return null;
  I.userData.held = true; I.visible = true;
  I.updateMatrixWorld(true);
  const at = I.localToWorld(new THREE.Vector3(0, 0, (B.z0 + B.z1) / 2)), o = I.localToWorld(new THREE.Vector3(0, 0, 0)), into = I.localToWorld(new THREE.Vector3(0, 0, 1)).sub(o).setY(0).normalize();
  const from = rig.position.clone(), rot = rigYaw();
  // (in its middle, facing as you faced -- placed, not turned: as a step in the corridor, the user's)
  const head = standPos(); rig.position.x += at.x - head.x; rig.position.z += at.z - head.z;
  marker.visible = false;
  return { door, from, rot, into, leaving: false };
}
function enterLift(door) {
  const I = door.parts?.inside, L = liftPlace(door);
  if (!L) return;
  inLift = L;
  // (where it stands, for its script: this floor -- the demo floor the game's own, else 8, a new game's (aufzug.par's
  // `se etage 8`) -- and the lift's shaft, its cell's x)
  liftAt.etage = ETAGE === DEMO ? Number(game.get('etage')) || 8 : ETAGE; liftAt.gangx = Number(String(door.cell).split('/')[0]) + 1 || 0;
  LIFT_DISPLAY.at = null; cabinDisplay(liftAt.etage, 0);   // (its display: this floor)
  playTune('rfjobmus', { fadeIn: true });   // (the lift's tune, as the original's: aufzug.par's INIT, `song load rfjobmus 255 / song in`)
  const cd = liftCard(I); if (cd) inLift.card = { card: cd, since: performance.now() / 1000, back: false };   // (your card in)
  const back = restoring?.kind === 'lift' && restoring.conv ? restoring : null;   // (saved with no call: as when you walk in -- talkSnapshot)
  if (back) {   // (a game loaded mid-call: its run as it was, not its INIT again; the screen on, the call open)
    restoring = null; liftAt.etage = back.etage ?? liftAt.etage; liftAt.gangx = back.gangx ?? liftAt.gangx;
    liftRun.restore(back.rs);
    if (/^2/.test(String(back.t?.dialogue ?? ''))) { const n = liftScreen.frames.get('i_tele4')?.length; if (n) { liftScreen.frame('i_tele4', n - 1); liftScreen.draw(); } }
    liftTalk(back.t, back.conv);
  } else liftPlay(liftRun?.enter('aufzug'), true);   // (its INIT: drawn at once -- no waiting to start, the user's)
  inLift.etage = Number(liftRun?.eng?.state.get('etage')) || 0;   // (the floor it stands at, as its script has it)
  status();
}
/** Out at the floor the lift has gone to (its script's `etage`, `gangx` -- aufzug.par's OK, `set etage etage1`): that
 *  floor's corridor, behind the fade, you in its lift's cabin there -- the one at the shaft, else the nearest -- its
 *  doors opening, out. The Erlebniswelt's floors (E10..24: `load welt erlebnis`) their corridors too, for now. */
function liftArrive(to) {
  const L = inLift;
  // (a cut, no fade: the card taken, there -- the original's `load gang`, the user's; every floor built at the load, the
  // switch is a frame's)
  (() => {
    const I = L.door.parts?.inside; if (I) I.userData.held = false;
    if (L.pillar) { L.pillar.riding = false; pillarBacking(L.pillar, false); L.pillar.state = 'shut'; L.pillar.open = 0; setLiftDoor(L.pillar, 0); }
    inLift = null; resetLiftButtons(); liftScreen.rest(); liftRun?.leave();
    cabinNext();   // (out, its doors shut behind you: the next lift another world)
    // (E10, 11, 13, 14, 16, 18, 21: the Erlebniswelt -- `load welt erlebnis`: out of its pillar onto the floor's landing)
    if (erlebnisStop(to.etage)) { atriumFromLift(to.etage, to.x); return; }
    if (inRoom) leaveRoom();
    // (out at once, the original's pace -- the card taken, `load gang`: the corridor, no doors opening -- the user's):
    // before the lift at the shaft, facing away from it, its doors shut, the corridor's tune
    if (!setFloor(to.etage, { x: to.x, y: 1 })) { status(); return; }
    const want = `${to.x - 1}/1`, lifts = doors.filter((d) => d.lift && d.square);
    const pos = (d) => new THREE.Box3().setFromObject(d.square).getCenter(new THREE.Vector3());
    const door = lifts.find((d) => d.cell === want) ?? lifts.sort((a, b) => pos(a).distanceTo(rig.position) - pos(b).distanceTo(rig.position))[0];
    if (door) { door.since = -1; door.entered = false; setOpen(door, 0);
      const c = pos(door), h = standPos(), away = new THREE.Vector3(h.x - c.x, 0, h.z - c.z);
      if (away.lengthSq() > 1e-6) faceToward(away.normalize()); }
    playTune(corridorTune(ETAGE));
    status();
  })();
}
/** Floor `e`'s lift at shaft `x` -- its door in the corridor, or null. */
function liftDoorOn(x) {
  const want = `${x - 1}/1`, lifts = doors.filter((d) => d.lift && d.parts?.inside?.userData.big);
  const pos = (d) => d.parts.inside.getWorldPosition(new THREE.Vector3());
  return lifts.find((d) => d.cell === want) ?? lifts.sort((a, b) => pos(a).distanceTo(rig.position) - pos(b).distanceTo(rig.position))[0] ?? null;
}
const yawOf = (o) => new THREE.Euler().setFromQuaternion(o.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
/** You in the lift, the lift to floor `e`'s shaft `x` (the user's: the ride arrived, the sector chosen): that floor's
 *  cabin there -- its corridor's lift, or the Erlebniswelt's pillar's door -- you where you stood in it, its panel and
 *  its script on as they were. Getting out then the doors there. */
let liftMoving = false;                  // (the lift taking you elsewhere, you still in it: its tune held -- playTune)
function liftMove(e, x) {
  liftMoving = true;
  try { return liftMoveTo(e, x); } finally { liftMoving = false; }
}
/** The doors of the lift you are in, from inside -- the user's: only its inner door moving, the leaves behind it unseen
 *  and set at once (shut once it is, open before it opens); shut as you open the floors (the Aufzug button) or a ride
 *  sets off, open as it arrives, at once; open, they stay so till then -- you in, arrived (the user's). `o` the door's
 *  0..1 as its `set` takes it
 *  (vr/baked.js: the leaves to `c`, the inner door from there), `then` waiting for it shut. */
function cabinDoor() {
  const L = inLift; if (!L) return null;
  if (!L.dc) {
    const T = L.pillar ? liftTemplate?.times : L.door.liftTimes; if (!T) return null;
    // (inside only the inner door moves, the leaves open behind it -- set at once, `c` of the way -- the user's)
    L.dc = { o: 0, c: T.leaves / (T.leaves + T.cabin), inner: T.cabin, from: 0, to: 0, since: 0, dur: 0, then: [] };
  }
  return L.dc;
}
function cabinDoorSet(o) {
  const L = inLift; if (!L) return;
  L.dc.o = o;
  if (L.pillar) { const l = L.pillar; l.open = o; l.state = o > 0 ? 'held' : 'shut'; setLiftDoor(l, o); pillarBacking(l, o === 0); }   // (held: tickLiftDoors leaves it to us)
  else { L.door.since = -1; setOpen(L.door, o); }
}
/** The inner door on its way, `open` or shut -- `then` once shut (at once if it is). */
function cabinDoorGo(open, then) {
  const D = cabinDoor(); if (!D) { then?.(); return; }
  if (then) D.then.push(then);
  if (!open && D.o <= D.c) { cabinDoorSet(0); D.dur = 0; const f = D.then; D.then = []; f.forEach((g) => g()); return; }
  if (open && D.o < D.c) cabinDoorSet(D.c);   // (the leaves open at once, behind it)
  D.from = D.o; D.to = open ? 1 : D.c; D.since = performance.now() / 1000;
  D.dur = (Math.abs(D.to - D.from) / (1 - D.c)) * D.inner;
}
function tickCabinDoor() {
  const D = inLift?.dc; if (!D) return;
  const now = performance.now() / 1000;
  if (D.dur <= 0) return;
  const t = Math.min(1, (now - D.since) / D.dur);
  cabinDoorSet(D.from + (D.to - D.from) * t);   // (its easing the door's own: vr/baked.js phase)
  if (t < 1) return;
  D.dur = 0;
  if (D.to !== 1) { cabinDoorSet(0); const f = D.then; D.then = []; f.forEach((g) => g()); }   // (shut: the leaves too, behind it)
}
/** In: the doors as they stand, open, yours now (cabinDoor) -- open till you choose the floor or ride. */
function cabinDoorIn() { if (cabinDoor()) cabinDoorSet(liftTalking ? 0 : 1); }   // (shut if a call is on: a save loaded mid-call, liftTalk before this)
function liftMoveTo(e, x) {
  const L = inLift; if (!L) return false;
  const I0 = L.door.parts?.inside; if (!I0) return false;
  I0.updateMatrixWorld(true);
  const local = I0.worldToLocal(rig.position.clone()), turn = rigYaw() - yawOf(I0), playing = tuneNow;
  const cab0 = I0.getWorldPosition(new THREE.Vector3()), yaw0 = yawOf(I0), rig0 = rig.position.clone(), rigYaw0 = rigYaw();   // (the cabin, you: kept -- below)
  let held = false;                      // (the floor built round the cabin as it stands: you not moved)
  // (the camera's own turn in the rig -- the mouse's -- kept through all of it: the Erlebniswelt entered on the way
  // (atriumFromLift -> enterRoom -> faceInto) set it to nought, and a ride turned you by what you had dragged -- 180
  // degrees, two quarter turns right to face the panel, the user's)
  const camYaw = yaw, camPitch = pitch;
  I0.userData.held = false;
  if (!L.pillar && L.door) { L.door.since = -1; setOpen(L.door, 0); }   // (its doors, if open still: shut -- the ride's)
  if (L.pillar) { const l = L.pillar; l.riding = false; pillarBacking(l, false); l.state = 'shut'; l.open = 0; setLiftDoor(l, 0); }
  inLift = null;
  let P = null, pillar = null;
  const A = inRoom?.view?.userData.atrium;
  quietVeil = erlebnisStop(e);   // (its INIT, if it runs, not to black the screen out -- roomOutcome)
  if (erlebnisStop(e) && A && ETAGE === e && L.pillar) {
    // (on this landing, another of its pillar's doors -- the Erlebniswelt as it is, not built again, its script and its
    // tune not started again: before, the screen flickered, the music began anew -- the user's)
    const k = Math.max(0, PILLAR_SHAFTS.indexOf(Number(x))), t = A.targets?.[2 * k];
    if (t) { goToTarget(t); const c = inRoom.view.localToWorld(new THREE.Vector3(A.cx, 0, A.cz)), p = t.mesh.getWorldPosition(new THREE.Vector3());
      faceToward(new THREE.Vector3(p.x - c.x, 0, p.z - c.z).normalize()); }
    const l = nearestPillarDoor();
    if (l?.parts?.inside) { l.riding = true; pillar = l; P = liftPlace({ parts: l.parts, square: l.pick, lift: true, pillar: l, cell: '19/0', d: 0, since: -1 }); pillarBacking(l, true); l.state = 'shut'; l.open = 0; setLiftDoor(l, 0); }
  } else if (erlebnisStop(e)) {
    atriumFromLift(e, x);   // (on its landing, before the shaft's door)
    const l = nearestPillarDoor();
    if (l?.parts?.inside) { l.riding = true; pillar = l; P = liftPlace({ parts: l.parts, square: l.pick, lift: true, pillar: l, cell: '19/0', d: 0, since: -1 }); pillarBacking(l, true); l.state = 'shut'; l.open = 0; setLiftDoor(l, 0); }
  } else {
    if (inRoom) leaveRoom();
    // (another floor, or another shaft of this one: built round the cabin -- the floor's start where its lift's cabin
    // comes out exactly on the one you stand in, the tower turned and moved round it, a sector a quarter round the lift;
    // you not moved, not turned -- the user's: the segment you are in held still, the rest put round it)
    if (setFloor(e, { x, y: 1 })) {
      const I1 = liftDoorOn(x)?.parts?.inside;
      if (I1) {
        I1.updateMatrixWorld(true);
        const d = yaw0 - yawOf(I1), c = Math.cos(d), sn = Math.sin(d), p1 = I1.getWorldPosition(new THREE.Vector3());
        const turnXZ = (x0, z0) => [x0 * c + z0 * sn, -x0 * sn + z0 * c];   // (a point turned by d about y, as three.js turns)
        const [qx, qz] = turnXZ(p1.x, p1.z), tx = cab0.x - qx, tz = cab0.z - qz, s0 = poseOf(here) ?? { x: 0, z: 0, th: 0 };
        const [sx, sz] = turnXZ(s0.x, s0.z);
        rebuild(here, { x: sx + tx, z: sz + tz, th: s0.th - d });   // (a heading turns the other way: along(th) is (cos, sin))
        held = true;
      }
      const door = liftDoorOn(x); if (door) { door.since = -1; door.entered = false; setOpen(door, 0); P = liftPlace(door); }
      // (liftPlace's stepping in -- the cabin's middle, facing in -- undone: you where you were in it, as you faced; out
      // of it later onto the cell before its doors, this floor's)
      if (held && P) {
        rig.position.copy(rig0); setRigYaw(rigYaw0);
        const c = poseOf(here), head = standPos();
        if (c) P.from = rig0.clone().add(new THREE.Vector3(c.x - head.x, 0, c.z - head.z));
      }
    }
  }
  quietVeil = false;
  if (!P) { status(); return false; }
  inLift = { ...L, ...P, pillar, to: null, leaving: false, card: null, etage: e };
  liftAt.etage = e; liftAt.gangx = x;
  const I = inLift.door.parts.inside; I.updateMatrixWorld(true);
  // (the Erlebniswelt's pillar -- a room, built where it stands: you carried over into its cabin, where you stood in it,
  // as you faced -- the panel, the door; put in its middle facing in, it turned you from the panel, the user's)
  if (!held) { const w = I.localToWorld(local); rig.position.x = w.x; rig.position.z = w.z; setRigYaw(yawOf(I) + turn); }
  if (!renderer.xr.isPresenting) { yaw = camYaw; pitch = camPitch; camera.rotation.set(pitch, yaw, 0, 'YXZ'); }
  // (the lift's still -- not the corridor's, the Erlebniswelt's; silent if its script had faded it out: a new game's
  // first ride after Loretta's call, `song out`)
  cabinDoorGo(true);   // (arrived: its doors open at once, you in it -- out by the card as ever, the user's)
  if (playing) playTune('rfjobmus');
  status();
  return true;
}
/** Out of the lift onto floor `e`'s landing in the Erlebniswelt (aufzug.par hot7, `load welt erlebnis`): there, before
 *  the pillar's door you came out of -- open behind you, shutting after a while. From the corridor: the floor's corridor
 *  under it (its passages lead back to it), the Erlebniswelt behind one of its doors, gone through at once. */
function atriumFromLift(e, gangx = 20) {
  game.set('etage', e); atriumNext = null;
  if (inRoom?.view?.userData.atrium && ETAGE === e) moveToRoom('erlebnis');
  else {
    if (inRoom) leaveRoom();
    // (the floor's corridor under it -- where its ways out lead -- you at one of its doors, a way into the Erlebniswelt
    // if it has one (levels.json doors: its passages, its shops), the door it stands behind)
    const own = Object.entries(levels.doors ?? {}).map(([k, v]) => [k.split('/').map(Number), v]).filter(([[f]]) => f === e);
    const pick = own.find(([, v]) => v.some((d) => erlebnisWayOf(d.room)?.floor === e)) ?? own[0];
    if (!setFloor(e, pick ? { x: pick[0][1], y: pick[0][2] } : {})) return;
    const anchor = doors.find((d) => d.door && d.parts?.length && d.square && !d.lift) ?? doors.find((d) => d.parts?.length && d.square);
    if (!anchor) return;
    const placed = placeRoom(anchor, null, false, 'erlebnis'); if (!placed) return;
    unpeekRoom(); scene.add(placed.root); roomPeek = { key: `${anchor.cell}|${anchor.d}`, ...placed };
    enterRoom(anchor);
  }
  // (out of the shaft's door -- 20, 40, 60, 80 the pillar's doors 0..3 round from the one you come in by (PILLAR_SHAFTS):
  // on its place, looking out; its door shut behind you at once)
  const k = Math.max(0, PILLAR_SHAFTS.indexOf(Number(gangx))), A = inRoom?.view?.userData.atrium, t = A?.targets?.[2 * k];
  if (k && t) { goToTarget(t); const v = inRoom.view, c = v.localToWorld(new THREE.Vector3(A.cx, 0, A.cz)), p = t.mesh.getWorldPosition(new THREE.Vector3());
    faceToward(new THREE.Vector3(p.x - c.x, 0, p.z - c.z).normalize()); }
  const l = nearestPillarDoor(); if (l) { l.state = 'shut'; l.open = 0; setLiftDoor(l, 0); }
  // (the address: the floor alone -- loaded again, here again, not at the corridor's door under it)
  const u = new URLSearchParams(location.search); for (const k of ['x', 'y', 'd', 'arrive']) u.delete(k); u.set('etage', LEVEL); if (!BARE) history.replaceState(null, '', `?${u}`);
}
/** What a run of the lift's script drew, played on its panel. A call it starts (Max's, Loretta's: `exec dialog`) not
 *  yet -- carried on past, as if over; where it goes (`load gang`) not taken: the card is the way out. */
function liftPlay(res, instant = false) { return session.run(liftPlaySequence, res, instant); }
function* liftPlaySequence(res, instant = false) {
  // (what it drew till here played; a call it starts (`exec dialog !loretta 2zumir`, Max's `!max intro`) then on the
  // panel's videophone -- its window the script's own animations opened -- the script held there till it is over,
  // then on from there: liftTalk, endTalk)
  // (what it wrote with `pr` -- Max "Außer Betrieb.", Daten's "Dein aktueller Kontostand" -- over the panel, once its
  // pictures are played, till the next click: liftClick clears it)
  const played = liftScreen.play(res?.steps ?? [], { instant });
  // (a variable in it, `@name`, its value -- ours too: Max's hint under "Außer Betrieb.", `@maxtipp$`, after his
  // explosion (tools/exportgame.py REPLACED_LINES); "Außer Betrieb." where it stood, the hint under it -- the user's)
  const fill = (t) => String(t).replace(/@([a-z0-9_]+\$?)/gi, (whole, n) => String(hintVariable(n, (k) => game.get(k)) ?? game.get(n.toLowerCase()) ?? ''));
  // (no hint -- Max gone and none applying: "Außer Betrieb." alone, where it stood -- the user's)
  const shown = (t) => fill(t).replace(/#\s*$/, ''), hinted = (t) => /@maxtipp\$/i.test(t) && shown(t).includes('#');
  const done = yield played;
  // (cut -- the lift left (its panel rested, its script with it), or another run begun, which owns the panel and the
  // script now (a click or a key waits while one plays: liftClick, liftKey): nothing of this one's after. Before, a cut
  // with a call to come resumed the script past the call, a third run cutting the second)
  if (done === false || !inLift) return false;
  if (res?.text) liftScreen.setText(shown(res.text), { below: hinted(res.text) });
  if (res?.text && hinted(res.text)) {   // (the statistics: Max's hint shown -- the step, in-game hours on it, docs/metrics.md)
    const at = Number(game.get('maxfort')), now = ((Number(game.get('tag')) || 0) * 24 + (Number(game.get('st')) || 0)) * 60 + (Number(game.get('minute')) || 0);
    track('hint', 'shown', { value: at >= 0 ? Math.round((now - at) / 60) : 0 });
  }
  if (res?.talk) liftTalk(res.talk);
  // (the script itself taking you out -- not the card reader's hot7: a new game's first ride, `load gang #` after
  // its ride to 34 -- the lift there, then the card out, out: liftScriptOut)
  else if (res?.go?.corridor && res.go.at) liftScriptOut(res.go.at);
  return done;
}
/** Out where the lift's script puts you (`se etage 34`, `se gangx 20`, `load gang #`): the cabin there, the card
 *  taken back, out (tickLiftCard, liftOut). */
function liftScriptOut(at) {
  if (!inLift || inLift.card || inLift.leaving) return;
  if (at.etage && (at.etage !== liftAt.etage || (at.x && at.x !== liftAt.gangx))) liftMove(at.etage, at.x || liftAt.gangx);
  const L = inLift; if (!L) return;
  L.to = { etage: liftAt.etage, x: liftAt.gangx };
  const cd = liftCard(L.door.parts.inside), now = performance.now() / 1000;
  cabinDoorGo(true);   // (its doors opening as the card comes back -- from inside, cabinDoor)
  if (cd) L.card = { card: cd, since: now, back: true }; else liftOut();
}
let liftTalking = false;
let talkNow = null;                      // (the conversation open: its kind and what reopens it -- talkSnapshot)
let restoring = null;                    // (a game being loaded mid-conversation: enterScript, enterLift take it up)
/** A call in the lift on its panel's videophone: the conversation's picture over the panel, row for row -- rows
 *  32..143 the panel's own, its portrait halved into the window (dialogue.js `screen`), its answers' band under it --
 *  2 mm before the panel's insides (3 cm out it stood off it: the face slid over the window's frame as you looked, not
 *  cut at its top as the original's, the user's), drawn over its buttons. Not found: on past it. */
function liftTalk(t, restore = null) {
  const key = liftRun.resolveTalk(t), I = inLift?.door.parts?.inside, f = I?.userData.face;
  if (!key || !dialogues[key] || !f) { liftPlay(liftRun.resume()); return; }
  liftTalking = true; if (!restore) hunger(game, 1);   // (a conversation starting: half a calorie)
  // (its doors shutting as the call starts: a ride the script makes after it -- a new game's first, Loretta's `2zumir`
  // then to 34 -- went with them open, not through liftRide's wait; open again as the card comes back -- the user's)
  cabinDoorGo(false);
  talkNow = { kind: 'lift', t: plainTalk(t), etage: liftAt.etage, gangx: liftAt.gangx, cell: inLift.door.cell, d: inLift.door.d };
  const head = headPos(), dir = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  const opened = talk.open({ dialogues, key, label: t.label, face: faceSrc(t.character), faceAt: scenes.faces?.[t.character] ?? null, who: t.character, state: liftRun.talkState,
    // (a call -- `2zumir`, `2robbitel` -- halved into the window; Max's own (`!max intro`, no `2`) his portrait as it
    // is, made for the window: 76 x 51 at (155, 43) -- web/app.js)
    from: head, at: head.clone().addScaledVector(dir, 2), toward: dir, mirror: t.mirror, screen: /^2/.test(String(t.dialogue ?? '')), restore });
  session.run(function* () {
    yield opened;
    if (!inLift || !talk.mesh.visible) return;
    I.updateMatrixWorld(true); f.geometry.computeBoundingBox();
    const b = f.geometry.boundingBox, rowM = (b.max.y - b.min.y) / 112;   // (the panel: x out of the wall, its front at max.x; y rows 32..144)
    const mid = b.max.y - (116 - 32) * rowM;                              // (rows 32..199, 168 of them: their middle, 84 rows down -- at 115.5 the whole of it half a row high, the user's)
    // (2 mm before the panel's insides -- its picture, a centimetre back from its rim (the face's box's front): the black
    // band under it as deep as they, not hovering before them, the user's -- found by a ray through its middle)
    const zc = (b.min.z + b.max.z) / 2, fromL = new THREE.Vector3(b.max.x + 0.5, b.max.y - (88 - 32) * rowM, zc);
    const inward = new THREE.Vector3(-1, 0, 0).transformDirection(I.matrixWorld);
    const hit = new THREE.Raycaster(I.localToWorld(fromL.clone()), inward).intersectObject(f, false)[0];
    const front = hit ? b.max.x + 0.5 - hit.distance : b.max.x;
    const p = I.localToWorld(new THREE.Vector3(front + 0.002, mid, zc));
    const n = new THREE.Vector3(1, 0, 0).transformDirection(I.matrixWorld);
    talk.mesh.position.copy(p);
    talk.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const k = (rowM * 168) / DIALOGUE.high;
    talk.mesh.scale.setScalar(k);
    // (the black band under the panel, rows 144..199: on the panel's lower front edge -- in its front's plane, its top on
    // that edge, which stays where it is wherever you stand; the bevel under it behind it. Before, behind the panel with
    // the picture's rows and raised by where your eye was: wall seen between, the user's. The upper part, the picture's
    // rows, where it is)
    // (its front: the outermost of its faces as wide as the panel -- the buttons stand further out, but only in their
    // block -- and that front's lowest point, its lower edge)
    const P = f.geometry.attributes.position, layers = new Map();
    for (let i = 0; i < P.count; i++) {
      const x = Math.round(P.getX(i) * 1e4), L = layers.get(x) ?? { y: Infinity, z0: Infinity, z1: -Infinity };
      L.y = Math.min(L.y, P.getY(i)); L.z0 = Math.min(L.z0, P.getZ(i)); L.z1 = Math.max(L.z1, P.getZ(i)); layers.set(x, L);
    }
    const wide = [...layers.entries()].filter(([, L]) => L.z1 - L.z0 > 0.9 * (b.max.z - b.min.z)).sort((p, q) => q[0] - p[0])[0];
    const faceX = wide ? wide[0] / 1e4 : b.max.x, edgeY = wide ? wide[1].y : b.min.y;
    // (and as wide as that front -- the panel's outline at the wall a bevel wider: the band stuck out past its sides, the
    // user's -- its ends in the plane's x, which runs along the cabin's z one way or the other)
    let band = null;
    if (wide) {
      const xl = new THREE.Vector3(1, 0, 0).applyQuaternion(talk.mesh.quaternion).transformDirection(new THREE.Matrix4().copy(I.matrixWorld).invert());
      const sgn = Math.sign(xl.z) || 1, e0 = (sgn * (wide[1].z0 - zc)) / k, e1 = (sgn * (wide[1].z1 - zc)) / k;
      band = [Math.min(e0, e1), Math.max(e0, e1)];
    }
    const up = (edgeY + 0.001 - b.min.y) / k;   // (a millimetre over the edge -- two meshes, their shared edge rounded each its own way: no hairline of wall between, the user's)
    liftFit = { I, up, fwd: (faceX + 0.0008 - (front + 0.002)) / k, band, k, mid, faceX, edgeY, b, wide, s: null };   // (a hair before the block)
    liftBandFit();
    talk.mesh.material.depthTest = false; talk.mesh.material.needsUpdate = true; talk.mesh.renderOrder = 10;   // (over the buttons standing out of the panel)
  });
}
/** The lift's band fitted to the answers (liftTalk's measures, `liftFit`): from the band's top -- row 144, or higher when
 *  the answers need more than the 55 rows under it (vr/dialogue.js: the original's band rises over the picture,
 *  0D4D:0C14) -- to row 199, its top still on the panel's lower edge: longer downward, the block with it; again whenever
 *  the dialogue raises it (the frame loop). Rows 144..199 only before: a risen band's first answer cut at the panel's
 *  edge, the user's. */
let liftFit = null;
function liftBandFit() {
  const F = liftFit; if (!F || !talk.mesh.visible) return;
  const top = Math.min(talk.top, 144); F.s = top;
  const { I, up, fwd, band, k, mid, faceX, edgeY, b, wide } = F, H = talk.plane.parameters.height;
  talk.mesh.geometry = liftTalkPlane(up, fwd, band, top);
  liftKeyU.bandV.value = 1 - (top - 32) / 168;
  // (the band's black a solid block, one mesh: its front in the panel's front plane, its ends back to the wall under the
  // panel's bevelled sides, its four upper corners the panel's four lower ones -- the front's two, the bevel's feet at
  // the wall -- every vertical edge straight down; the answers' letters on it, the dialogue picture's black left out
  // (liftTalkKey) -- its black a texture, edged by filtering and seamed to the ends, showed a light line and dots: the
  // user's)
  if (wide) {
    liftBandBlock(I, { fx: faceX + 0.0003, wx: b.min.x + 0.0003, top: edgeY + 0.001, topW: b.min.y + 0.001,
      bot: mid + k * (H / 2 - (112 / 168) * H + up - ((200 - top) / 168) * H), z: [wide[1].z0, wide[1].z1], zw: [b.min.z, b.max.z] });
    liftTalkKey(true);
  }
}
/** The answers' band's black in the lift (liftTalk): one solid black block -- its front between `z` in the plane `fx`, its
 *  ends from the front's ends back to the wall (`wx`, `zw`), its top the panel's lower outline (`top` at the front,
 *  `topW` at the wall), down to `bot` -- in the cabin's frame (x out of the wall); gone with the conversation (endTalk). */
let liftBandMesh = null;
const liftBandMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
function liftBandBlock(I, o) {
  liftBandSidesOff();
  const [z0, z1] = o.z, [w0, w1] = o.zw;
  const FT0 = [o.fx, o.top, z0], FT1 = [o.fx, o.top, z1], FB0 = [o.fx, o.bot, z0], FB1 = [o.fx, o.bot, z1];
  const WT0 = [o.wx, o.topW, w0], WT1 = [o.wx, o.topW, w1], WB0 = [o.wx, o.bot, w0], WB1 = [o.wx, o.bot, w1];
  const pos = [], quad = (a, b2, c, d) => { for (const v of [a, b2, c, a, c, d]) pos.push(...v); };
  quad(FT0, FT1, FB1, FB0); quad(FT0, WT0, WB0, FB0); quad(FT1, WT1, WB1, FB1);   // (its front; its two ends, their front edges the front's own)
  quad(FB0, FB1, WB1, WB0);   // (its bottom, black too -- seen from under it: open, the user's)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  liftBandMesh = new THREE.Mesh(g, liftBandMat); liftBandMesh.name = 'lift_band'; I.add(liftBandMesh);
}
function liftBandSidesOff() { if (liftBandMesh) { liftBandMesh.parent?.remove(liftBandMesh); liftBandMesh.geometry.dispose(); liftBandMesh = null; } }
/** The dialogue's material leaving out the band's black (its rows under the picture's, 144..199: their darkest texels
 *  discarded) -- on for the lift's conversations (the block behind them), off again at every conversation's end. */
const liftKeyU = { bandKey: { value: 0 }, bandV: { value: 1 - 112 / 168 } };
function liftTalkKey(on) {
  const m = talk.mesh?.material; if (!m) return;
  if (!m.userData.liftKey) {
    m.userData.liftKey = true;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, liftKeyU);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float bandKey; uniform float bandV;\nvoid main() {')
        .replace('#include <map_fragment>', '#include <map_fragment>\n  if (bandKey > 0.5 && vMapUv.y < bandV && max(max(sampledDiffuseColor.r, sampledDiffuseColor.g), sampledDiffuseColor.b) < 0.12) discard;');
    };
    m.needsUpdate = true;
  }
  liftKeyU.bandKey.value = on ? 1 : 0;
}
/** The conversation's plane in the lift: as DialogueView's (WIDE x DIALOGUE.high, rows 32..199), its black band (rows
 *  144..199) `up` higher and `fwd` further out (its own units) than the picture's rows over it. */
let liftTalkGeom = null;
/** The conversation's window (the videophone's, x 154..233, rows 41..92) put on the lift's panel as it was last drawn. */
function liftKeepFace() {
  const c = talk.canvas, k = c?.width / 320; if (!k) return;
  const g = liftScreen.g; g.imageSmoothingEnabled = false;
  g.drawImage(c, 154 * k, 9 * k, 80 * k, 52 * k, 154, 9, 80, 52);   // (both from row 32)
  liftScreen.draw();
}
function liftTalkPlane(up, fwd = 0, band = null, top = 144) {   // (top: the band's top row -- liftBandFit)
  const sig = `${up}|${fwd}|${band?.join(',') ?? ''}|${top}`;
  if (liftTalkGeom?.userData.sig === sig) return liftTalkGeom;
  liftTalkGeom?.dispose();
  const W = talk.plane.parameters.width, H = talk.plane.parameters.height, f = (top - 32) / 168, x0 = -W / 2, x1 = W / 2;
  const ys = H / 2 - f * H, yb = H / 2 - (112 / 168) * H + up, hb = ((200 - top) / 168) * H;   // (the picture's rows down to `top`; the band's top on the edge, `hb` long)
  // (the band as wide as the panel's front, `band` its ends -- its picture squeezed to them, a pixel or two: cut, the
  // answers' first letters went)
  // (its picture taken a texel and a half in from its top and its sides: filtered on the edge, the picture's rows over it
  // blended in, a light line along its top, the user's)
  const cw = talk.canvas?.width || 320, ch = talk.canvas?.height || 168, eu = 1.5 / cw, ev = 1.5 / ch;
  const [b0, b1] = band ?? [x0, x1], u0 = eu, u1 = 1 - eu;
  const pos = [x0, ys, 0, x1, ys, 0, x1, H / 2, 0, x0, H / 2, 0, b0, yb - hb, fwd, b1, yb - hb, fwd, b1, yb, fwd, b0, yb, fwd];
  // (the picture's part -- its rows over the panel, transparent but for the text and the portrait -- likewise a texel and a
  // half in from its edges: its bottom row, filtered, took a grey from the band's black under it, a line drawn over all
  // past the band's ends -- the user's)
  const uv = [eu, 1 - f + ev, 1 - eu, 1 - f + ev, 1 - eu, 1 - ev, eu, 1 - ev, u0, 0, u1, 0, u1, 1 - f - ev, u0, 1 - f - ev];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.computeBoundingSphere(); g.userData.sig = sig;
  return (liftTalkGeom = g);
}
/** A key the lift's script reads (aufzug.par, `if tom=3` the tower, `if tom=6` the Zeitung -- shared/engine.js): Page Up /
 *  Page Down (`EKC'I`, `EKC'Q`) a floor up or down on the tower, the Zeitung scrolled; Enter (`key'`) on the tower the
 *  ride to the floor chosen, if your card lets you out there -- else "ETAGE GESPERRT". As a zone clicked: liftClick.
 *  Its `key$='Q'` (out, as the card reader) not: Q is VR's turn. True if the lift took it. */
function liftKey(k) {
  if (!inLift || doorBusy() || BODY.busy || liftScreen.busy || inLift.card || inLift.leaving || inLift.to || inLift.ride) return false;
  liftScreen.setText(null);
  const res = liftRun.key(k);
  if (!res) return false;
  const rode = res.steps?.some((q) => q.x?.op === 'xaufab'), st = liftRun.eng?.state, v = (n) => Number(st?.get(n)) || 0;
  liftRide(res, rode, v);
  return true;
}
/** Out by the card reader (aufzug.par hot7): its script's -- where it goes, `load gang` (or `welt erlebnis`), at the
 *  floor it has ridden to; none, the card refused (`fx 34`: E12, 15, 17, 19, 20, 22..26). Then the card out, the
 *  doors or the other floor's, out (tickLiftCard). False if refused. */
function liftLeave(x = 253, y = 123) {
  if (!inLift || inLift.card || inLift.leaving || inLift.to) return false;
  // (a ride waiting for its doors: not played -- out at the floor chosen, its card's rules there (the script's state its
  // floor: liftAt, read at the click); refused there, the ride on as it was -- the user's)
  const ride = inLift.ride, at0 = { ...liftAt };
  if (ride) { inLift.ride = null; liftAt.etage = ride.etage; liftAt.gangx = ride.x; }
  const res = liftRun.click(7, x, y), st = liftRun.eng?.state, go = Boolean(res?.go && st);
  if (ride) { Object.assign(liftAt, at0); if (!go) inLift.ride = ride; }   // (where it stands: back -- liftOut, the floor chosen another)
  if (go) inLift.to = { etage: Number(st.get('etage')) || 0, x: Number(st.get('gangx')) || 0 };
  // (the card taken back at once (the original's hand, 0.79 s: here your card, 1.03 s) and its doors opening with it,
  // the panel shutting its screen meanwhile; the card out, out at once -- `load gang` -- not waiting for the doors, the
  // user's)
  liftPlay(res);
  if (!go) return false;
  const L = inLift, here = L.to.etage === L.etage && (!L.to.x || L.to.x === liftAt.gangx), now = performance.now() / 1000;
  if (here) cabinDoorGo(true);   // (its doors opening as the card comes back -- from inside, cabinDoor)
  const cd = liftCard(L.door.parts.inside);
  fadeTune();   // (hot7's `song out`: fading while the card comes back; out, `song stop`, the corridor's own -- liftOut)
  if (cd) L.card = { card: cd, since: now, back: true };
  else liftOut();
  return true;
}
/** The Erlebniswelt's floors the lift lets you out at (aufzug.par hot7, `load welt erlebnis`): onto their landing. */
const erlebnisStop = (e) => Boolean(atrium && ERLEBNIS_LIFT.includes(e) && ERLEBNIS_AT[e]);
/** The card out: out of the lift -- its doors here, the floor not changed; else, ridden, at the floor gone to. */
function liftOut() {
  const L = inLift, to = L.to ?? { etage: L.etage };
  // (here: this floor and this shaft -- the sector button (`xsector 20`, hot14) another: out at it, as the original's
  // `set gangx gangx1`, `load gang` -- the user's)
  const here = to.etage === L.etage && (!to.x || to.x === liftAt.gangx) && (L.pillar ? erlebnisStop(to.etage) : !erlebnisStop(to.etage));
  if (!here) { liftArrive(to); return; }
  // (out at once, a cut: before its doors -- shut behind you at once, as ever -- the original's `load gang`, the user's)
  L.leaving = true;
  if (!L.pillar && L.door) { L.door.since = -1; L.door.entered = false; setOpen(L.door, 0); }
  exitLift();
  setTimeout(corridorNightCheck, 0);     // (out where you got in: the corridor's palette by the hour)
}
/** The shafts the pillar's four doors on a landing are, round from the one you come in by (vr/room.js doorAngles:
 *  pi + k pi / 2): the original's sector -- gangx 20, 40, 60, 80 its 0, 3, 2, 1 (erlebnis.par, docs/format.md), a
 *  quarter of the picture each, the view's columns on as the room's angle falls -- so door k = 0, 1, 2, 3. */
const PILLAR_SHAFTS = [20, 40, 60, 80];
const pillarShaft = (l) => PILLAR_SHAFTS[((Math.round((l.group.rotation.y - Math.PI) / (Math.PI / 2)) % 4) + 4) % 4];
/** The Erlebniswelt's lift door on your landing nearest you, or null. */
function nearestPillarDoor() {
  const A = inRoom?.view?.userData.atrium, L = A?.liftDoors; if (!L?.length) return null;
  const feet = standPos().y - headUp(), at = standPos();
  const mine = L.filter((l) => Math.abs(l.pick.getWorldPosition(new THREE.Vector3()).y - ATRIUM.liftDoor.h / 2 - feet) < 0.5);
  return mine.sort((a, b) => a.pick.getWorldPosition(new THREE.Vector3()).distanceTo(at) - b.pick.getWorldPosition(new THREE.Vector3()).distanceTo(at))[0] ?? null;
}
/** Behind a pillar's lift door, seen from its cabin: dark, as the corridor's frame round its lift -- the gaps either
 *  side of its leaves else open onto the Erlebniswelt (the user's). Only while you ride in it: from outside it would be
 *  over the leaves. */
function pillarBacking(l, on) {
  const I = l.parts?.inside, B = I?.userData.big; if (!B) return;
  if (!l.backing) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * B.hw, B.hi - B.lo + 0.6), new THREE.MeshBasicMaterial({ color: 0x14191c, side: THREE.DoubleSide }));
    m.position.set(0, (B.lo + B.hi) / 2 - 0.3, B.z0 - 0.5);   // (half a metre out of its front, past its leaves; down past its floor: the sill's corners too)
    I.add(m); l.backing = m;
  }
  l.backing.visible = on;
}
/** Into the Erlebniswelt's lift (its pillar's door `l` open): its cabin -- the corridor's copied, its panel and its
 *  script the same -- its doors shutting behind you; the lift where it stands: this landing's floor. */
function pillarLift(l) {
  if (inLift || !l.parts?.inside) return;
  const door = { parts: l.parts, square: l.pick, lift: true, pillar: l, cell: '19/0', d: 0, since: -1 };
  l.riding = true;
  const L = liftPlace(door);
  if (!L) { l.riding = false; return; }
  inLift = { ...L, pillar: l };
  liftAt.etage = Number(roomRun?.eng?.state.get('etage')) || Number(game.get('etage')) || 0; liftAt.gangx = pillarShaft(l);   // (its shaft: which of the four)
  LIFT_DISPLAY.at = null; cabinDisplay(liftAt.etage, 0);
  playTune('rfjobmus', { fadeIn: true });   // (aufzug.par's INIT: `song in`)
  const cd = liftCard(l.parts.inside); if (cd) inLift.card = { card: cd, since: performance.now() / 1000, back: false };
  liftPlay(liftRun?.enter('aufzug'), true);
  inLift.etage = Number(liftRun?.eng?.state.get('etage')) || liftAt.etage;
  cabinDoorIn();   // (its doors yours now, open, from inside -- cabinDoor)
  atriumSay(null); roomSay(null);
  status();
}
/** The panel's pixel (the original's screen, x 0..319, y 32..143) a ray points at, or null. */
function liftPixel(r) {
  const f = inLift?.door.parts?.inside?.userData.face, hit = f && r.intersectObject(f, false)[0];
  return hit?.uv ? { x: Math.min(319, Math.floor(hit.uv.x * 320)), y: Math.min(143, 32 + Math.floor((1 - hit.uv.y) * 112)) } : null;
}
/** The lift's zone a ray points at (aufzug.par's hot map, info1..6.hot): { zone, x, y, letter }, or null. */
function liftZone(r) {
  const p = liftPixel(r), zone = p && liftRun?.room === 'aufzug' ? liftRun.zoneAt(p.x, p.y) : 0;
  return zone ? { zone, ...p, letter: liftRun.letter(zone) } : null;
}
function liftClick(r) {
  if (!inLift || doorBusy() || BODY.busy) return;
  spend(10);   // (a click in the lift -- a room -- on a zone or not: + 10 s, half a calorie -- the scene loop, 0EC8:01DA, 0223)
  // (its card reader the way out -- the original's: the hand takes the card, the doors open, out (aufzug.par hot7, its
  // zone the reader's box, x 248..266 -- the slot beside it none): its script's -- where it goes, `load gang` (or `welt
  // erlebnis`), at the floor it has ridden to; none, the card refused (`fx 34`: E12, 15, 17, 19, 20, 22..26)
  const z = liftZone(r);
  if (z?.zone === 7) { if (!liftScreen.busy) liftLeave(z.x, z.y); return; }
  // (anything else on the panel: its zone's handler run, what it draws played on it -- the buttons, the screens'
  // own; not while a run still plays, as ROCK.EXE reads the mouse only once its script is done. `fx 10`, the click,
  // the script's own for hot1..7)
  if (z) { liftPress(z); return; }
  // (its doors: not opened from inside -- "Meine Karte ist noch im Lift", the user's: the card in its reader is the way out)
  liftDoorSay(r);
}
/** What a click or a key on the panel played: a ride -- OK, another floor or shaft (the sector's too: `xsector 20` only
 *  chooses it, hot14) -- waits for its doors shut (cabinDoorGo), what came before it played at once (its click); then the
 *  ride, and at its end that floor's lift, you in it, its doors opening (liftMove) -- in it you stay till the card reader
 *  (the user's). The card taken while it waits: out at the floor chosen, the ride not played (liftLeave). */
function liftRide(res, rode, v) {
  const moves = () => rode && (v('etage') !== liftAt.etage || v('gangx') !== liftAt.gangx);
  function* ride(r) { const done = yield* liftPlaySequence(r); if (done && inLift && moves()) liftMove(v('etage'), v('gangx')); }
  if (!moves()) { session.run(ride, res); return; }
  const steps = res.steps ?? [], k = steps.findIndex((q) => q.x?.op === 'xaufab'), L = inLift;
  if (k > 0) liftScreen.play(steps.slice(0, k));
  L.ride = { etage: v('etage'), x: v('gangx') };   // (where it goes: the card's, taken meanwhile -- liftLeave)
  cabinDoorGo(false, () => { if (inLift !== L || !L.ride) return; L.ride = null; session.run(ride, { ...res, steps: k > 0 ? steps.slice(k) : steps }); });
}
/** A zone of the lift's panel pressed (liftClick, `{ zone, x, y }`): its handler run, what it draws played on it, a
 *  ride or a sector taken -- a test hook too (window.vr.liftPress). */
function liftPress(z) {
  if (!inLift || !z) return;
  {
    if (liftScreen.busy || inLift.ride) return;   // (a ride waiting for its doors: the card only)
    // (its sounds the script's own: `fx 10` the click. OK ridden -- `xaufab` -- the card out and you out at once, at
    // the floor: the original's -- the user's)
    liftScreen.setText(null);   // (what `pr` wrote: gone at a click)
    // (the question mark again, the list of places open (aufzug.par's `if tom=3` / `elo1=0`, which has no hot11): as the
    // house beside it, hot10 -- the list shut, back to the window: the house free for something else -- the user's)
    const st0 = liftRun.eng?.state;
    // (a list's line -- the Telefonbuch, the tower, the floor's plan: aufzug.par's `if tom3=0` took the first click for
    // turning the pointer back (DEF_FIXES) and did nothing else; its `else` at once, one click -- the user's, 2027-01-01)
    if (z.zone === 12 && [2, 3, 4].includes(Number(st0?.get('tom'))) && Number(st0?.get('tom3')) === 0) st0.set('tom3', 1);
    if (z.zone === 11 && Number(st0?.get('tom')) === 3 && Number(st0?.get('elo1')) === 0) z = { ...z, zone: 10 };
    // (the house, on the tower (aufzug.par's hot10 -- its own the list's way back, now the question mark's): your flat
    // marked as your name picked in the list would -- its floor, its name, the dot (LiftScreen.mark) -- the user's)
    else if (z.zone === 10 && Number(st0?.get('tom')) === 3) {
      const get = (n) => st0.get(n), etage = Number(get('etage')) || 0, flat = dirEntries(tower?.book ?? [], 1, etage, get, scenes.font, holdsIn(get)).find((e) => e.flat);
      chipFx(10, 5);   // (its click, as the script's for the panel's buttons: `fx 10 5`)
      if (flat) { liftScreen.stopBlink(); liftScreen.mark({ entry: flat, mode: 1 }, etage); liftScreen.draw(); }
      return;
    }
    const res = liftRun.click(z.zone, z.x, z.y), rode = res?.steps?.some((q) => q.x?.op === 'xaufab');
    const st = liftRun.eng?.state, v = (n) => Number(st?.get(n)) || 0;
    if (z.zone === 3) cabinDoorGo(false);   // (the Aufzug button, the floors to choose: its doors shut -- the user's)
    liftRide(res, rode, v);
  }
}
/** A click in the lift on its doors: they are not opened from inside -- its card the way out. */
function liftDoorSay(r) {
  const sq = inLift.door.square, side = sq.material.side; sq.material.side = THREE.DoubleSide;
  const atDoor = r.intersectObject(sq, true).length > 0; sq.material.side = side;
  if (atDoor) objectSay({ text: 'Meine Karte ist noch im Lift', object: sq, toward: inLift.into });
}
function exitLift() {
  const L = inLift; if (!L) return;
  inLift = null;
  const I = L.door.parts?.inside; if (I) I.userData.held = false;
  if (!L.pillar && L.door) { L.door.since = -1; L.door.entered = false; setOpen(L.door, 0); }   // (its doors shut behind you at once)
  resetLiftButtons(); liftScreen.rest(); liftRun?.leave();   // (out: all its buttons up again, its screens shut)
  if (L.pillar) { const l = L.pillar; l.riding = false; pillarBacking(l, false); l.state = 'shut'; l.open = 0; setLiftDoor(l, 0); }   // (its door shut behind you at once, as the corridor's -- the user's)
  // (out onto the cell before its doors -- or the landing -- facing as you faced: placed, not turned, as a step in the
  // corridor, the user's; before, turned away from the lift)
  rig.position.copy(L.from);
  cabinNext();   // (its doors shut behind you: the next lift another world)
  playTune(L.pillar && inRoom ? 'rftraum' : corridorTune(ETAGE));   // (out: the corridor's again -- the card taken, `song out`, hot7; the Erlebniswelt's)
  status();
  if (!BODY.busy && !introJob && !inRoom) spend(25);   // (into the corridor: + 25 s, half a calorie -- exec gang)
}
// (a door or lift opening -- open, held, shutting: nothing else meanwhile, no step, no click -- the user's)
const doorBusy = () => doors.some((d) => d.since >= 0 && d !== inLift?.door);   // (the lift's you are in: not -- its panel yours while they move)
/** The card back in your hand, whatever a snack machine was doing with it: a floor changed, a game loaded (the snack
 *  machine is not in a save -- a game loaded with the card in a machine could not step, the user's). */
function cardBack() {
  if (snack.state === 'off') return;
  snack.state = 'off'; snack.id = null; snack.shelf = null; snack.selected = null; snack.note = null; snack.eating = null; snack.doorSince = 0;
}
/** Your card still in a snack machine (or on its way in or out): no going anywhere -- said towards where you would have
 *  gone, as a step's (standOn); true then. A door, the lift's, the stairs as a step: through them before, with the card in
 *  a machine you left it there -- on another floor no step at all, the user's. */
function cardStillIn(at) {
  if (snack.state === 'off') return false;
  const eye = camera.getWorldPosition(new THREE.Vector3());
  sayAhead('Meine Karte ist noch im Automaten.', at ? at.clone().sub(eye).setY(0) : camera.getWorldDirection(new THREE.Vector3()).setY(0));
  return true;
}
function openDoor(door) {
  if (door.since >= 0 || doorBusy()) return;
  if (cardStillIn(door.square?.getWorldPosition(new THREE.Vector3()) ?? null)) return;
  // (the Pier's: it never opens nor moves -- the user's: through it at once, a fade)
  // (its intro then -- the user's: from black, the camera out over the sea, the intro's tune; in a headset straight in)
  if (door.room && !inRoom && roomDoorKind(door.cell, door.d) === 'pier') { enterRoom(door, { quiet: true }); startIntro(); return; }   // (quiet: the menu or the intro told instead, the Pier when it ends -- endIntro; in a headset both on the desk's screen: DESK)
  door.since = performance.now() / 1000;
}
// A door, or a lift (its own `set` and time to open: the cabin's 8 frames
// and the door's 9, 7 ticks each).
const setOpen = (door, t) => door.set(t);
function animateDoors() {
  const now = performance.now() / 1000;
  let peeking = false;                   // (a room's door opening from the corridor: the room through it)
  for (const door of doors) {
    if (door.since < 0) continue;
    const t = now - door.since; const O = door.opening ?? OPENING;
    if (door.room && !inRoom) { peekRoom(door); peeking = true; }
    // (a room's: open, in you go -- and it is shut behind you at once, as when you come out: the user's)
    if (door.room && t >= O && !door.entered && !inRoom) { enterRoom(door, { walked: true }); door.since = -1; door.entered = false; setOpen(door, 0); continue; }
    // (a lift: open, in you go -- its cabin round you, its doors shutting behind you; its card taken, open, out again --
    // the user's; every floor's, its panel riding you to another)
    if (door.lift && !inRoom && t >= O && door.parts?.inside?.userData.big) {
      if (!inLift && !door.entered) {   // (in: its doors yours, from inside -- cabinDoor, the user's)
        enterLift(door);
        if (inLift?.door === door) cabinDoorIn(); else { door.since = -1; door.entered = false; setOpen(door, 0); }
        continue;
      }
      else if (inLift?.door === door && inLift.leaving) { exitLift(); door.since = -1; door.entered = false; setOpen(door, 0); continue; }   // (out: its doors shut at once behind you -- the user's)
    }
    if (t < O) setOpen(door, t / O);
    else if (t < O + HELD) setOpen(door, 1);
    else if (t < 2 * O + HELD) setOpen(door, 1 - (t - O - HELD) / O);
    else { setOpen(door, 0); door.since = -1; door.entered = false; if (door.lift && !inLift) cabinNext(); }   // (a lift's shut, you outside: the next another world)
  }
  if (!peeking && !inRoom) unpeekRoom();
}

// -- a room --------------------------------------------------------------------------------------
// In through its door (vr/room.js): once it is open you stand past it, facing in, the room's picture in layers ahead;
// its side of the door shuts behind you and the corridor (never gone) is hidden. Out: turn round, click the door -- it
// opens on the corridor, you step out facing along it and the corridor's door shuts. Inside: no steps, nothing else.
let inRoom = null;                       // { door, root, mirror, twins, into, state: 'in' | 'opening', since }
const ROOM_UP = new THREE.Vector3(0, 1, 0);
/** Into a room: the view reset -- the desktop's own turn and tilt (the drag's) none -- and turned to look along `dir`;
 *  whatever room you come into, from the corridor, another room, a game: the user's. */
function faceInto(dir) {
  if (!renderer.xr.isPresenting) { yaw = 0; pitch = 0; camera.rotation.set(0, 0, 0, 'YXZ'); }
  faceToward(dir);
}
function faceToward(dir) {               // (the head turned about itself to look along dir, on the floor)
  const f = camera.getWorldDirection(new THREE.Vector3()); f.y = 0; f.normalize();
  const d = dir.clone().setY(0).normalize();
  snapTurn(THREE.MathUtils.radToDeg(Math.atan2(f.clone().cross(d).dot(ROOM_UP), f.dot(d))));
}
/** Transparent, double-sided and flat: drawn in one pass (three.js draws such in two -- back faces, then front -- and
 *  flags the material for a new program look-up twice a draw, every frame: the headset's dips, the user's friend's,
 *  2026-12-31). A flat thing cannot cover itself: one pass the same picture. Its geometry's box thinner than 0.1 mm. */
const spfBox = new THREE.Box3(), spfSize = new THREE.Vector3();
function singlePassFlat(root) {
  root?.traverse((o) => {
    if (!o.geometry) return;
    for (const m of [o.material].flat()) {
      if (!m || !m.transparent || m.side !== THREE.DoubleSide || m.forceSinglePass) continue;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      spfBox.copy(o.geometry.boundingBox).getSize(spfSize);
      if (Math.min(spfSize.x, spfSize.y, spfSize.z) < 1e-4) m.forceSinglePass = true;
    }
  });
}
/** A room's view out of the corridor's fog (once; at the load for those built then -- no shader built again later). */
function unfogView(view) {
  if (!view || view.userData.unfogged) return;
  view.userData.unfogged = true;
  view.traverse((o) => { for (const m of [o.material].flat()) if (m && m.fog) { m.fog = false; m.needsUpdate = true; } });
}
/** A room where it stands behind its door (vr/room.js): its picture in layers, its walls and its side of the door's wall
 *  -- placed as you will see it once in: { root, at, into } (at: where you stand in it, at eye height). */
function placeRoom(door, pic = null, beyond = false, script = null) {
  // (the door's kind of room: a picture's (pic: the one picked, or given) or a panorama's (its script) -- a tower door's
  // its own script's (rebuild: roomScript), the demo floor's two the ones picked)
  let pano, viewKey = null, arrival = null;
  // (into the Erlebniswelt from a place of it -- a shop, a passage: there, its walkway built out to you -- atriumPose)
  if (!script && !door.job && door.roomScript === 'erlebnis' && atrium) { script = 'erlebnis'; atriumNext = door.passage ? erlebnisWayOf(door.passage) : null; }
  // (a job room -- enterJob: the games hall's picture, no script, whatever the door's own room)
  if (door.job) { script = null; pic = 'plain:spielo.pi'; pano = false; }
  else if (script === 'erlebnis' && atrium) {   // (back from a shop: where its way back put you)
    arrival = atriumNext; if (arrival?.floor && ERLEBNIS_AT[arrival.floor]) game.set('etage', arrival.floor);
    pano = true; viewKey = erlebnisFloor(); pic = null; }
  else if (script) pano = !pic && panoData.has(script);
  else if (door.roomScript) { script = door.roomScript; pano = panoData.has(script); pic = pano ? null : roomInfo.get(script)?.pic ?? null; }
  else {
    const kind = roomDoorKind(door.cell, door.d), erl = /^erl(\d+)$/.exec(kind ?? '');
    pano = kind === 'pano' || Boolean(erl);
    // (the Pier: a room of its own, no script yet -- a plain one for now, PIER_ROOM)
    if (kind === 'pier') { script = PIER_ROOM.script; pic = null; pano = false; }
    // (the game room: the games hall's picture, no script -- its screen the jobs' and the arcade's: vr/gameroom.js)
    else if (kind === 'games') { script = null; pic = 'plain:spielo.pi'; pano = false; }
    // (the Erlebniswelt: its script, its floor's view round you -- the demo floor's doors into it)
    else if (erl) { script = 'erlebnis'; viewKey = Number(erl[1]); pic = null; game.set('etage', viewKey); }   // (its INIT, its clicks: by the floor)
    else if (pano) { script = PANO_LIST[panoPick]; pic = null; } else { pic ??= ROOM_LIST[roomPick]; script = scriptOf(pic); }
  }
  // (the Erlebniswelt's INIT run ahead for another floor: again, for this one -- what it shows and its pointers by it)
  if (script === 'erlebnis' && roomRun?.prepared?.room === 'erlebnis' && Number(roomRun.prepared.eng.state.get('etage')) !== Number(game.get('etage'))) roomRun.prepared = null;
  // (who is there: the room's INIT run ahead -- its random `perso` -- and its presence lines; the same run in it once in)
  if (script && roomRun) roomRun.prepare(script);
  const mask = !pano && script && roomRun && roomData.get(pic) ? roomRun.present(roomData.get(pic).cels, script) : null;
  const view = script === PIER_ROOM.script ? pierView : viewKey ? atriumView(viewKey) : pano ? panoView(script) : roomView(pic, mask, door.job ? 'job' : null);
  if (view === pierView && door.cell) { const c = graph.cells.get(door.cell); if (c) pierWhere = { gx: c.x + 1, d: door.d }; }
  if (!view) return null;
  // (a room out of the corridor's fog, seen through its door too: as inside, where the fog is pushed away -- through the
  // door the Erlebniswelt's far places came fogged, then clear, the user's)
  unfogView(view);
  // (its ways out its lifts now -- the floor's and ceiling's spots gone, the user's)
  if (viewKey) { dressLiftDoors(view); showWalkways(view, false); lightPillar(view); if (door.cell) { const c = graph.cells.get(door.cell); if (c) atriumWhere = { gx: c.x + 1, d: door.d }; }
    // (the room's -z that bearing, as the outlook's -- to the nearest quarter: N E S W then on the places before the lift
    // doors, the places and the doors fixed to the door you came in by -- the user's; up to 45 degrees off the true)
    // (N E S W by the picture now, not by the door: vr/room.js -- the compass not turned)
    view.userData.atrium.compass.rotation.y = 0;
    atriumPose(view, arrival); }
  if (pano) {   // (its pictures and its `ani`s as its INIT shows them -- who is at work in the Instandsetzung -- nothing over it)
    const sh = roomRun?.shown(script), L = panoLayers(view);
    if (sh) { paintPano(view, sh.parts); panoLoops(view, sh.loops); }
    L.over.mesh.visible = false; if (view.userData.panoText) view.userData.panoText.visible = false;
  }
  const inside = view.userData.inside ?? ROOM_VIEW.inside;   // (where you stand past the opening: further in for a panorama past 180 degrees)
  const box = new THREE.Box3().setFromObject(door.square), mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const p = poseOf(here), into = new THREE.Vector3(mid.x - p.x, 0, mid.z - p.z).normalize();
  // (beyond: the room on the far side of the room's door, as the corridor would see it -- the next room, turning round
  // in a room behind a room: mirrored across the door's wall, facing back)
  if (beyond) { mid.addScaledVector(into, 2 * ROOM_VIEW.wall); into.negate(); }
  // (at your eyes' height over the corridor's floor -- the door's -- not the camera's: moved off with the free camera, or
  // still at an Erlebniswelt landing's height, the room came in shifted against its door, the user's; in a headset
  // your head's own over the floor)
  const eyeY = renderer.xr.isPresenting ? headPos().y - rig.position.y : EYE;
  const at = mid.clone().addScaledVector(into, inside).setY(eyeY);
  // (a box room's overlay from the last visit gone -- the view is kept, its overlay was not: what its script showed last
  // stood over the room the next time in, the submarine hall's door picture (`pic grafix\\untertur.pi`) -- the user's)
  for (const o of view.children.filter((c) => c.userData.overlay)) { view.remove(o); o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); }
  const root = new THREE.Group();
  root.position.copy(at); root.rotation.y = Math.atan2(-into.x, -into.z);
  root.add(view);
  const plane = new THREE.Box3().setFromObject(door.parts[0]).getCenter(new THREE.Vector3());
  const wallAt = inside - ROOM_VIEW.wall;   // (the room's side of the door's wall: the corridor wall's back, the door just in front of it)
  // (the frame round the door itself, shut -- its parts' outline in the room's frame: the click square under it was lower,
  // the door poked out over the lintel -- the user's; the next frame moves its parts on as they were)
  setOpen(door, 0); root.updateMatrixWorld(true);
  const shut = new THREE.Box3(); for (const part of door.parts) shut.union(new THREE.Box3().setFromObject(part));
  let half = 0, top = -Infinity;
  for (const x of [shut.min.x, shut.max.x]) for (const y of [shut.min.y, shut.max.y]) for (const z of [shut.min.z, shut.max.z]) {
    const q = root.worldToLocal(new THREE.Vector3(x, y, z)); half = Math.max(half, Math.abs(q.x)); top = Math.max(top, q.y);
  }
  const floor = box.min.y - at.y;
  // (a hall built for any door -- the Pier: its wall's opening the door's own outline, no gap round it)
  view.userData.fitDoor?.(half + 0.01, top - floor + 0.01);   // (its back fitted once in, by the door as seen from inside: enterRoom)
  const doorless = door.sealed || (!beyond && NO_DOOR.includes(roomInfo.get(script)?.back?.kind));   // (sealed: the U-boat's ride's job room -- enterJob)   // (the submarine hall, Rocky's lair, no turn-round: no door)
  if (!view.userData.closed) {
    // (no door behind you: the wall whole once you are in (sealRoom) -- coming in, through the opening door, the room
    // seen through it, not a wall -- the user's)
    const opening = { w: Math.max(2 * half, Math.max(size.x, size.z)), h: Math.max(top - floor, size.y), floor };
    // (kept on the view, one an opening: built anew for every room glimpsed through a door, they were never freed --
    // a view is in one root at a time, so its front moves with it)
    const fronts = (view.userData.fronts ??= new Map()), fkey = [opening.w, opening.h, floor, wallAt].map((v) => v.toFixed(3)).join('|');
    if (!fronts.has(fkey)) fronts.set(fkey, { front: buildRoomFront(opening, view, wallAt).group, seal: null });
    const F = fronts.get(fkey);
    F.front.visible = true; root.add(F.front);
    if (doorless) {
      F.seal ??= buildRoomFront(opening, view, wallAt, true).group;
      F.seal.visible = false; root.add(F.seal); root.userData.seal = { front: F.front, seal: F.seal };
    }
  }
  return { root, at, into, plane, pic, view, script };
}
const portalTmp = { e: new THREE.Vector3(), p: [0, 1, 2, 3].map(() => new THREE.Vector3()), c: new THREE.Vector3() };
/** A material's copy cut by `planes` (the Erlebniswelt's doorway's), one a material and set of planes. */
const cutCopies = new WeakMap();
function cutCopy(m, planes) {
  let by = cutCopies.get(planes); if (!by) cutCopies.set(planes, by = new Map());
  if (!by.has(m)) {   // (its shader patch and key kept: clone() leaves them, and the kit's look is in them)
    const c = m.clone(); c.clippingPlanes = planes; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; by.set(m, c); }
  return by.get(m);
}
const SHOP_SILL = 0.46;                 // m: a shop's door wall, 0.44 deep -- its sill at the ground's height -- and a little (clipAtria)
const NEG_Z = new THREE.Vector3(0, 0, -1);   // (a plane's normal, read only: Plane.set copies it)
/** Each frame: the Erlebniswelt seen from the corridor through its door only -- a portal: the door's plane and the four
 *  planes through your eye and the doorway's edges (its geometry runs through the corridor elsewhere: a ring bends round
 *  onto the room's side); whole once you are in (vr/room.js buildAtriumView). */
function clipAtria() {
  for (const v of atriumViews.values()) clipAtrium(v);
  clipAtrium(pierView);   // (and the Pier: its portal the same)
}
function clipAtrium(v) {
  const A = v?.userData.atrium ?? v?.userData.portal; if (!A || !v.parent) return;
  // (the portal in the door's frame: the view's own, else -- turned to a place's walkway, atriumPose -- its root's;
  // that frame's matrix alone brought up to date, not the thousands under it: the renderer does theirs)
  const F = v.userData.portalFrame && v.parent ? v.parent : v; F.updateWorldMatrix(true, false);
  const D = A.doorway, T = portalTmp, eye = F.worldToLocal(camera.getWorldPosition(T.e));
  // (whole only once the corridor is gone -- in it, the world hidden: till then what of it lies on the corridor's side
  // of the door -- the pillar's middle is beyond it, the lift behind you as you come in with its cabin -- stayed in the
  // corridor for a frame or two, a block in the doorway: the user's)
  const whole = inRoom?.view === v && inRoom.state === 'in' && !world.visible;
  // (its lift doors -- the corridor's parts: their materials, shared with the corridor's lifts, copied once here with
  // the doorway's cut -- seen through a doorway too, not gaps in the pillar where they stand: the user's)
  for (const l of A.liftDoors ?? []) for (const m of Object.values(l.parts ?? {})) {
    if (!m.userData.cut) { m.userData.cut = true; m.traverse((o) => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map((x) => cutCopy(x, A.clip)) : cutCopy(o.material, A.clip); }); }
    m.visible = m !== l.parts.inside || l.open > 0 || Boolean(l.riding);
  }
  // (and what lies past the doorframe -- the lift behind the door you came in by, its niche, its stripe: cut there
  // while the corridor is shown, wherever you are -- the user's)
  // (from a shop -- its door the doorway, the view turned to its walkway: portalFrame -- that lift a lift as the rest:
  // hidden, a hole in the pillar where it stands, the user's)
  for (const m of A.pastDoor ?? []) m.visible = whole || Boolean(v.userData.portalFrame);
  if (whole) { for (const p of A.clip) p.set(NEG_Z, 1e9); return; }
  // (a little short of the door's plane: the pillar's face touches it there, right over the lift door behind you -- on
  // the plane itself it flickered, cut and not, with the corridor's wall: the user's)
  // (from a shop -- portalFrame: its doorway's depth too, the shop's floor in it -- the Erlebniswelt's ground at its
  // height there, in stripes, the user's)
  A.clip[0].set(NEG_Z, D.z - (v.userData.portalFrame ? SHOP_SILL : 0.08));
  if (eye.z < D.z) {   // (through the door already, the corridor still there: its side cut away, the rest whole)
    for (let i = 1; i < A.clip.length; i++) A.clip[i].set(NEG_Z, 1e9);
    A.clip[0].applyMatrix4(F.matrixWorld);
    return;
  }
  // (in the room's frame, then to the world's)
  const P = T.p; P[0].set(D.x0, D.y0, D.z); P[1].set(D.x1, D.y0, D.z); P[2].set(D.x1, D.y1, D.z); P[3].set(D.x0, D.y1, D.z);
  const mid = T.c.set((D.x0 + D.x1) / 2, (D.y0 + D.y1) / 2, D.z - 1);   // (a point seen through it, in the room)
  for (let i = 0; i < 4; i++) {   // (its four edges, each a plane through your eye)
    const pl = A.clip[i + 1].setFromCoplanarPoints(eye, P[i], P[(i + 1) % 4]);
    if (pl.distanceToPoint(mid) < 0) pl.negate();
  }
  for (const p of A.clip) p.applyMatrix4(F.matrixWorld);
}
// (on a landing two places to go to at a time, each highlighted within 20 degrees of the pointer -- the user's)
const ATRIUM_REACH = { count: 2, angle: 20 };
/** The places you may go to from where you stand on the landing: the place you are on's links (vr/room.js placeTargets:
 *  its neighbours round its ring, its spoke -- E11's outer ring's too), else the two nearest but yours. */
// (worked out once a frame -- the marker, the places' marks and a click all ask (atriumTarget, placeMarks, showMarker),
// E11's 16 places each time: `frameNo`, the frame loop's; each place's position in a vector of its own, kept)
// (and where you stand: a step between two frames -- two keys in one, a test's -- asked again, not the old neighbours)
let nearMemo = { T: null, frame: -1, x: NaN, z: NaN, out: [] };
function atriumNear(T) {
  const head = standPos();
  if (nearMemo.T === T && nearMemo.frame === frameNo && Math.abs(nearMemo.x - head.x) < 1e-3 && Math.abs(nearMemo.z - head.z) < 1e-3) return nearMemo.out;
  const at = T.map((t) => { const e = (t.near ??= { t, q: new THREE.Vector3(), len: 0 }); t.mesh.getWorldPosition(e.q); e.len = Math.hypot(e.q.x - head.x, e.q.z - head.z); return e; });   // (each place's entry its own, kept)
  const here = at.reduce((b, e) => (!b || e.len < b.len ? e : b), null);
  const out = here && here.len < 1.8 && here.t.links?.length ? at.filter((e) => here.t.links.includes(e.t))
    : at.filter((e) => e.len >= 1.8).sort((a, b) => a.len - b.len).slice(0, ATRIUM_REACH.count);
  nearMemo = { T, frame: frameNo, x: head.x, z: head.z, out };
  return out;
}
/** The place on the Erlebniswelt's landing a ray points at (its compass letters, a ring each), or null. */
const aimDir = new THREE.Vector3(), aimTo = new THREE.Vector3();
function atriumTarget(r) {
  const T = inRoom?.state === 'in' && inRoom.view?.userData.atrium?.targets;
  if (!T?.length) return null;
  // (two to go to at a time -- your neighbours round the pillar, the two nearest places but yours -- and one of them
  // only when the ray points within 20 degrees of it, from your eye: the user's)
  const d = aimDir.copy(r.ray.direction).normalize();   // (scratch vectors: asked on every hover)
  const near = atriumNear(T);
  let best = null, bestA = THREE.MathUtils.degToRad(ATRIUM_REACH.angle);
  const wall = pillarAlong(r);
  for (const { t, q } of near) {
    if (q.distanceTo(r.ray.origin) > wall) continue;   // (behind the pillar)
    const a = aimTo.copy(q).sub(r.ray.origin).normalize().angleTo(d);
    if (a <= bestA) { bestA = a; best = t; }
  }
  return best;
}
/** A place of the Erlebniswelt clicked (the user's): the first time its words -- its script's first click, its name --
 *  shown by it, its pointer the arrow at once (only it); clicked again: there, if on your floor (its second click), else
 *  where it is: "Der Flowershop liegt in Ebene 11." -- its name and article off its first words, the floor off the
 *  script's second ("Er liegt in Ebene 11."). */
// (places the script answers on one floor only -- the Kapelle, E10's: from elsewhere as the others, the user's)
// (the Erlebniswelt's places, one table for every landing -- the user's: each zone its name and its floor, read once
// off the original's own script, asked from a floor with none of its own (E12: its `else`, every place named, then
// "Es liegt in Ebene N"); the Kapelle E10's, which only E10's branch names. Then one rule from any landing: the first
// click its name; the second, on your floor, the script's own -- its walkway built, in -- else where it is)
const ATRIUM_ALSO = { 19: { name: 'Dies ist die Kapelle.', floor: 10 } };
let atriumPlaces = null;
function erlebnisPlaces() {
  if (atriumPlaces) return atriumPlaces;
  const all = game.all().map(({ name, value }) => ({ name, value: name === 'etage' ? 12 : value }));
  const tmp = new RoomScript(roomRun.data, { all: () => all, set() {} }, roomRun.hots, roomRun.scenes);
  tmp.enter('erlebnis');
  atriumPlaces = {};
  for (let z = 1; z <= 22; z++) {
    const a = tmp.click(z, 0, 0)?.text ?? null, b = tmp.click(z, 0, 0)?.text ?? null;
    const floor = Number(/Ebene\s+(\d+)/.exec(b ?? '')?.[1]) || null;
    if (a) atriumPlaces[z] = { name: a, floor };
  }
  Object.assign(atriumPlaces, ATRIUM_ALSO);
  return atriumPlaces;
}
function atriumClick(z) {
  if (z.zone === 23) { atriumSay(null); roomGo({ room: 'aufzug' }); return; }   // (its last rows: back to the lift -- erlebnis.par `if hot23`)
  const R = roomRun, again = R.po?.zone === z.zone && inRoom.atriumLast === z.zone;
  atriumSay(null);
  const here = Number(R.eng?.state.get('etage')), P = erlebnisPlaces()[z.zone];
  if (!P) return;
  if (!again) {   // (its first click: its name; the arrow on it)
    inRoom.atriumLast = z.zone; R.po = { zone: z.zone, letter: 'V' };
    atriumSay(P.name, z.zone);
    return;
  }
  inRoom.atriumLast = null; R.po = null;
  if (P.floor === here) {   // (on your floor: the script's own -- its first click its words, its next in: as many as it takes)
    // (its walkway still coming apart -- you just came from there: not again till it is done, the user's)
    { const v = inRoom.view, feet = v.worldToLocal(rig.getWorldPosition(new THREE.Vector3())).y;
      const w = v.userData.atrium.walkways.find((x) => x.zone === z.zone && x.bridge && Math.abs(x.y - feet) < 1);
      if (w && walkwayMoving(w)) { inRoom.atriumLast = z.zone; R.po = { zone: z.zone, letter: 'V' }; return; } }
    let r = null;
    for (let i = 0; i < 2; i++) { r = R.click(z.zone, z.x, z.y); if (r?.go || r?.talk || r?.steps?.length) break; }
    if (r?.go || r?.talk || r?.steps?.length) {
      // (a place a walkway leads to: the walkway built out to it first, you held -- then in, the user's)
      const v = inRoom.view, feet = v.worldToLocal(rig.getWorldPosition(new THREE.Vector3())).y;
      const w = v.userData.atrium.walkways.find((x) => x.zone === z.zone && x.bridge && Math.abs(x.y - feet) < 1);   // (from your landing)
      if (w) { buildWalkway(v, w, () => roomOutcome(r)); return; }
      roomOutcome(r); return;
    }
    atriumSay(r?.text ?? P.name, z.zone); return;   // (what it says instead -- closed, not yet: its own words)
  }
  // (another floor's: where it is -- "Der Flowershop liegt in Ebene 11."; one of no floor, the waterfall: its name)
  atriumSay(P.floor ? whereIs(P.name, P.floor) ?? P.name : P.name, z.zone);
}
/** The Erlebniswelt's walkways: their six parts not there till one is built (the original's `megaani steg.gra`), the
 *  landing's piece to each closed at its cut by a ledge's block (the user's); `on` all built. */
function showWalkways(view, on, only = null) {
  for (const w of view.userData.atrium?.walkways ?? []) {
    if (only && w !== only) continue;
    const b = w.bridge; if (!b) continue;
    for (const p of b.userData.parts ?? []) { p.visible = on; p.position.y = 0; if (p.userData.homeZ !== undefined) p.position.z = p.userData.homeZ; }
    if (b.userData.block) { b.userData.block.visible = !on; b.userData.block.position.y = (A_BLOCK_Y(b)); }
  }
}
const A_BLOCK_Y = (b) => (b.userData.blockY ??= b.userData.block.position.y);
/** A walkway built out to a place (the user's): the block at its cut sinking away, then all its parts together under
 *  the landing, out of the pillar, sliding outward; each time the front one comes to the next gap it rises into it and
 *  stays, the rest going on under it -- you held meanwhile (no step, no click: as a door opening) -- then `then`. */
const WALKWAY_BUILD = { block: 0.5, each: 0.8, drop: 0.52, rise: 0.35, after: 0.3 };   // (s a part, about the original's -- steg.gra 20..29 frames, 0.2 s each; m under)
let walkwayJobs = [];                     // (the walkways moving: one built, ones taken apart -- each its own)
function buildWalkway(view, w, then, back = false) {
  const parts = (w.bridge.userData.parts ?? []).slice().sort((a, b) => a.position.z - b.position.z);
  parts.forEach((p) => { p.userData.homeZ ??= p.position.z; if (!back) p.visible = false; });
  walkwayJobs = walkwayJobs.filter((j) => j.w !== w);
  walkwayJobs.push({ view, w, parts, t0: performance.now() / 1000, then, back });   // (back: taken apart -- the build played backwards)
}
function tickWalkway() { for (const J of [...walkwayJobs]) tickWalkwayJob(J); }
function tickWalkwayJob(J) {
  const W = WALKWAY_BUILD, n0 = J.parts.length, r0 = W.rise / W.each, g0 = (2 * r0) / (1 - r0), all = W.block + ((2 + g0) * (n0 - 1) + 1) / ((2 + g0) / W.each) + W.rise + W.after;
  const el = performance.now() / 1000 - J.t0, t = J.back ? Math.max(0, all - el) : el, blk = J.w.bridge.userData.block, ease = (u) => u * u * (3 - 2 * u);
  if (blk) { const u = Math.min(1, t / W.block); blk.position.y = A_BLOCK_Y(J.w.bridge) - ease(u) * W.drop; blk.visible = u < 1; }   // (down as far as the parts come from, then gone)
  const n = J.parts.length, home = J.parts.map((p) => p.userData.homeZ), pitch = n > 1 ? home[1] - home[0] : 1;
  // (the train's front at gap s -- 0 the first, by the landing -- part k (1 + g) k behind it: it reaches its own, k, at
  // s = (2 + g) k. The gap g between them as long as lets each rise before the next slides in under it -- the user's:
  // its front edge at k - g when k starts rising, at k when k is up: g = sv rise, sv a rise every W.each)
  const r = W.rise / W.each, g = (2 * r) / (1 - r), step = 2 + g, s0 = -1, sv = step / W.each, s = s0 + Math.max(0, t - W.block) * sv;
  J.parts.forEach((p, k) => {
    const at = step * k, z = s >= at ? home[k] : home[0] + (s - (1 + g) * k) * pitch;
    const up = s >= at ? Math.min(1, (s - at) / sv / W.rise) : 0;
    p.position.z = z; p.position.y = -W.drop * (1 - ease(up));
    p.visible = t > W.block && z >= ATRIUM.pillar[0] - 0.5;   // (out of the pillar: not before)
  });
  const done = W.block + (step * (n - 1) - s0) / sv + W.rise + W.after;
  if (J.back ? el >= all : t >= done) { walkwayJobs = walkwayJobs.filter((j) => j !== J); J.parts.forEach((p, k) => { p.position.set(p.position.x, 0, home[k]); }); J.then(); }
}
/** A walkway being built: you held -- no step, no click (as a door opening). One taken apart holds nothing: you walk on,
 *  only its own place not to be gone to till it is done (walkwayMoving) -- the user's. */
const atriumBusy = () => walkwayJobs.some((j) => !j.back);
const walkwayMoving = (w) => walkwayJobs.some((j) => j.w === w);
/** Where in the Erlebniswelt a room or a passage is -- { floor, zone } its place (null: none), off erlebnis.par: the
 *  zone whose second click is `load welt <room>` on that floor (the Tower Hall: E13's 18); a passage (`Zur
 *  Erlebniswelt`: `se etage 21`, `load welt erlebnis`) the zone whose `load gang` comes out at its door (E21's 65/12:
 *  zone 2; E18's 41/9: 22) -- else its floor's one that does. */
let erlWays = null;
function erlebnisWayOf(script) {
  const R = roomRun?.data.rooms ?? {};
  if (!erlWays) {
    erlWays = { room: {}, gang: [] };
    const walk = (nodes, zone, floor) => {
      let gx = null, gy = null;
      for (const n of nodes ?? []) {
        const src = String(n.source ?? '').trim();
        if (n.op === 'if') {
          const z = /^if\s+hot(\d+)$/i.exec(src), f = /^if\s+etage\s*=\s*(\d+)$/i.exec(src);
          walk(n.then, z ? Number(z[1]) : zone, f ? Number(f[1]) : floor); walk(n.else, zone, floor); continue;
        }
        const sx = /^se\w*\s+gangx\s+(-?\d+)$/i.exec(src), sy = /^se\w*\s+gangy\s+(-?\d+)$/i.exec(src);
        if (sx) gx = Number(sx[1]); if (sy) gy = Number(sy[1]);
        const to = /^(?:lo|load)\s+welt\s+(\w+)$/i.exec(src);
        if (to && zone && floor) erlWays.room[to[1].toLowerCase()] ??= { floor, zone };
        if (/^(?:lo|load)\s+gang\b/i.test(src) && zone && floor) erlWays.gang.push({ floor, zone, x: gx, y: gy });
      }
    };
    walk(R.erlebnis?.body, null, null);
  }
  const k = String(script ?? '').toLowerCase();
  if (erlWays.room[k]) return erlWays.room[k];
  const set = JSON.stringify(R[script]?.body ?? '').match(/se\w*\s+etage\s+(\d+)/i), floor = set ? Number(set[1]) : null;
  if (!floor) return null;
  const at = Object.entries(levels.doors ?? {}).find(([, v]) => v.some((d) => d.room === script))?.[0]?.split('/').map(Number);
  return erlWays.gang.find((g) => g.floor === floor && at && g.x === at[1] && g.y === at[2]) ?? erlWays.gang.find((g) => g.floor === floor) ?? { floor, zone: null };
}
let atriumNext = null;                    // (where the next way into the Erlebniswelt comes from: { floor, zone } -- placeRoom)
/** The Erlebniswelt seen from a place's walkway (the user's): behind the door you open, its far end, the pillar ahead --
 *  the view turned and moved in its frame so (the portal then the door's frame: clipAtria); the walkway built out. None
 *  (no place, or no walkway to it): as before, you before the pillar's door. */
function atriumPose(view, arrival) {
  const A = view.userData.atrium, T = A.targets, y = T?.[0] ? T[0].mesh.position.y - 0.035 : 0;
  // (E11's shops on its ground: the ring's way out nearest the shop, first -- the Flowershop's door on the Erlebniswelt
  // from there, the pillar ahead, the user's; Tom's Gameworld's zone has a bridge too, and out of it the bridge was
  // seen built from its door to the pillar, not the ground and the short bridge outside it: the user's)
  const toward = arrival?.zone ? ringToward(view, arrival.zone, y) : null, ring = toward?.w ?? null;
  const w = !ring && arrival?.zone ? A.walkways.find((x) => x.zone === arrival.zone && x.bridge && Math.abs(x.y - y) < 1) : null;
  view.position.set(0, 0, 0); view.rotation.set(0, 0, 0); view.userData.portalFrame = false; view.userData.arrival = null;
  showWalkways(view, false);
  // (a place with no walkway -- E10's Kapelle: no way seen from its door; you out on the landing's marker nearest its
  // zone, facing the pillar -- atriumArrive -- not before the lift's door looking away from it, the user's)
  if (!w && !ring) { const ang = arrival?.zone ? zoneBearing(view, arrival.zone) : null; if (ang !== null) view.userData.arrival = { ang, y }; return; }
  if (w) showWalkways(view, true, w);
  // (its far end: where you stand looking through the door -- your eyes the landing's, as there)
  // (along it: its last part's start and its length, a part's pitch -- in its own frame, out from the pillar's middle)
  const b = w ? w.bridge : ring.ring, zs = (b.userData.parts ?? []).map((p) => p.userData.homeZ ?? p.position.z).sort((x, y) => x - y);
  // (a shop on E11's ground: its door at the picture, the shop's front, where the ground ends -- the ground before it,
  // then the ring's short bridge to the landing, as outside it; at the bridge's end the door hid the ground, and a metre
  // short of the picture the ground's last came into the shop, the user's)
  const far = !w ? ATRIUM.picture + 1.0 : zs.length > 1 ? zs[zs.length - 1] + (zs[zs.length - 1] - zs[zs.length - 2]) : ATRIUM.landing + 10;
  // (the door `inside` behind where you stand (placeRoom): it a metre in from the walkway's end, inside the picture)
  // (on the ground the shop's own bearing, not the bridge's: the ring's bridges at the compass, off to its side -- seen
  // straight from the door, the user's)
  const phi = !w && toward ? toward.ang : b.rotation.y, r = far - 1.0 - (view.userData.inside ?? ROOM_VIEW.inside), E = new THREE.Vector3(A.cx + r * Math.sin(phi), 0, A.cz + r * Math.cos(phi));
  view.rotation.y = -phi;   // (its way to the pillar, -(sin, cos) phi, your -z)
  view.position.copy(E.applyAxisAngle(new THREE.Vector3(0, 1, 0), -phi).negate());
  view.userData.portalFrame = true; view.userData.arrival = { w: w ?? ring, built: Boolean(w), ang: phi };   // (ang: the way's bearing -- on E11's ground the shop's own)
}
/** A zone's bearing round the pillar: its columns in the picture's band, as pixelAt reads them -- or null. */
function zoneBearing(view, zone) {
  const P = view.userData.pano; if (!P) return null;
  let sx = 0, sz = 0, n = 0;
  for (let row = ROOM_VIEW.row0; row < ROOM_VIEW.row0 + ROOM_VIEW.rows; row += 2) for (let x = 0; x < P.width; x += 4) {
    if (erlebnisZone(view, x, row) !== zone) continue;
    const a = P.start + (1 - x / P.width) * P.theta; sx += Math.sin(a); sz += Math.cos(a); n++;
  }
  return n ? Math.atan2(sx, sz) : null;
}
/** E11's ring way out nearest a shop: its zone's columns in the picture's band, their bearing round the pillar (as
 *  pixelAt reads them), the ring's walkway at the landing `y` closest to it, and that bearing -- { w, ang }, or null. */
function ringToward(view, zone, y) {
  const A = view.userData.atrium, ang = zoneBearing(view, zone); if (ang === null) return null;
  const w = A.walkways.filter((x) => x.ring && Math.abs(x.y - y) < 1).sort((p, q) => Math.cos(q.phi - ang) - Math.cos(p.phi - ang))[0];
  return w ? { w, ang } : null;   // (and the shop's own bearing: its door there, the ring's bridge off to its side)
}
/** In the Erlebniswelt from a place: on the landing's place nearest its walkway, facing the pillar -- the walkway taking
 *  itself apart behind you, as it was built backwards (no click meanwhile) -- the user's. */
function atriumArrive(view) {
  const a = view?.userData.arrival; atriumNext = null;
  if (!a) return;
  view.userData.arrival = null;
  const A = view.userData.atrium, w = a.w;
  view.updateMatrixWorld(true);
  const facePillar = (y) => { const mid = view.localToWorld(new THREE.Vector3(A.cx, y, A.cz)), head = standPos(); faceToward(new THREE.Vector3(mid.x - head.x, 0, mid.z - head.z).normalize()); };
  if (!w) {   // (a place with no walkway: the marker nearest its bearing -- atriumPose)
    const at = view.localToWorld(new THREE.Vector3(A.cx + ATRIUM.landing * Math.sin(a.ang), a.y, A.cz + ATRIUM.landing * Math.cos(a.ang)));
    const t = [...A.targets].sort((p, q) => p.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(at) - q.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(at))[0];
    if (t) goToTarget(t);
    facePillar(a.y); return;
  }
  const B = w.bridge ?? w.ring, phi = B.rotation.y;
  // (out of a shop on E11's ground: on the ground ring's marker nearest the shop's door, facing the pillar -- its lifts --
  // not the landing's, looking back at the shop -- the user's)
  if (!a.built && w.ring) {
    const outer = A.targets.filter((t) => t.out), door = view.localToWorld(new THREE.Vector3(A.cx + ATRIUM.picture * Math.sin(a.ang), w.y, A.cz + ATRIUM.picture * Math.cos(a.ang)));
    const t = outer.sort((p, q) => p.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(door) - q.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(door))[0];
    if (t) {
      goToTarget(t);
      facePillar(w.y); return;
    }
  }
  const end = view.localToWorld(new THREE.Vector3(A.cx + ATRIUM.landing * Math.sin(phi), w.y, A.cz + ATRIUM.landing * Math.cos(phi)));
  const t = [...A.targets].sort((p, q) => p.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(end) - q.mesh.getWorldPosition(new THREE.Vector3()).distanceTo(end))[0];
  if (t) goToTarget(t);
  facePillar(w.y);   // (the pillar -- its lifts -- as out of E11's shops, not back along the walkway to the place: the user's)
  if (a.built) buildWalkway(view, w, () => showWalkways(view, false, w), true);   // (E11's ring: there for good, not taken apart)
}
/** "Dies ist der Flowershop." and its floor -> "Der Flowershop liegt in Ebene 11." (the Ruinen: liegen); null: no name. */
function whereIs(first, n) {
  const t = String(first ?? '').replace(/#/g, ' ').trim().replace(/\.$/, '');
  let m = /^Dies (?:ist|sind|sie) (der|die|das) (.+)$/i.exec(t);
  if (m) { const plural = /n$/.test(m[2]) && m[1].toLowerCase() === 'die' && /Ruinen/.test(m[2]); return `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]} ${plural ? 'liegen' : 'liegt'} in Ebene ${n}.`; }
  m = /^Ein(e?) (.+)$/.exec(t);
  if (m) return `${m[1] ? 'Diese' : 'Dieser'} ${m[2].replace(/ zur Wohnwelt$/, '')} liegt in Ebene ${n}.`;   // ("Dieser Durchgang liegt...": its first words said where it goes)   // ("Ein Durchgang..." -- this one: the user's)
  m = /^Dies ist (.+)$/i.exec(t);
  if (m) return `${m[1]} liegt in Ebene ${n}.`;
  return null;
}
/** Words in the Erlebniswelt, by the place they are of: straight, facing the pillar's middle, at the middle of its zone in
 *  the picture, a little before it -- till the next click; null: none. */
const atriumZoneMid = new Map();
let atriumText = null;
let atriumSayTimer = null;
function atriumSay(text, zone) {
  if (atriumText) { atriumText.parent?.remove(atriumText); atriumText = null; }
  session.clear(atriumSayTimer); atriumSayTimer = null;
  const v = inRoom?.view, A = v?.userData.atrium;
  if (!text || !A) return;
  // (gone by itself after a while, as a room's (roomSay), and its first click with it -- the next click on the place its
  // name again, not in: the user's)
  const at = inRoom;
  atriumSayTimer = session.timeout(() => { atriumSayTimer = null; if (inRoom !== at) return; atriumSay(null);
    if (at.atriumLast === zone) { at.atriumLast = null; if (roomRun?.po?.zone === zone) roomRun.po = null; } }, ROOM_SAY_MS);
  text = ROOM_TEXT[String(text).trim()] ?? text;   // (the original's typos put right: "Dies sind die Ruinen.")
  const key = `${v.uuid}|${zone}`;
  if (!atriumZoneMid.has(key)) {   // (its middle: round the circle and up the picture, where its zone is)
    let sx = 0, sy = 0, sr = 0, n = 0;
    for (let p = 0; p < 551; p += 3) for (let x = 0; x < 1280; x += 3) {
      if (erlebnisZone(v, x, p + ROOM_VIEW.row0 - A.bandRow0) !== zone) continue;
      const a = 2 * Math.PI * (x / 1280); sx += Math.cos(a); sy += Math.sin(a); sr += p; n++;
    }
    atriumZoneMid.set(key, n ? { x: ((Math.atan2(sy, sx) / (2 * Math.PI)) * 1280 + 1280) % 1280, row: sr / n } : null);
  }
  const mid = atriumZoneMid.get(key); if (!mid) return;
  const lines = String(text).split('#').map((l) => fontLine(l.trim(), 'weiss', 3)).filter(Boolean); if (!lines.length) return;
  const c = document.createElement('canvas'); c.width = Math.max(...lines.map((l) => l.width)); c.height = lines.reduce((h, l) => h + l.height, 0);
  const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, c.width, c.height);
  lines.reduce((y, l) => { g.drawImage(l, Math.round((c.width - l.width) / 2), y); return y + l.height; }, 0);
  const t = canvasTexture(c, { mag: 'nearest', min: 'nearest' });
  // (as large to the eye wherever it is -- far below, high above: as the corridor's words at 1.5 m, by its distance)
  const P0 = v.userData.pano, a0 = (1 - mid.x / P0.width) * 2 * Math.PI, rowM0 = ((2 * Math.PI * ATRIUM.picture) / P0.width) * ROOM_VIEW.aspect;
  const spot = v.localToWorld(new THREE.Vector3(A.cx + (ATRIUM.picture - 4) * Math.sin(a0), A.top - mid.row * rowM0, A.cz + (ATRIUM.picture - 4) * Math.cos(a0)));
  const px = (0.005 * spot.distanceTo(headPos())) / 1.5, m = new THREE.Mesh(new THREE.PlaneGeometry(c.width * px, c.height * px), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = 999;
  const P = v.userData.pano, a = (1 - mid.x / P.width) * 2 * Math.PI, r = ATRIUM.picture - 4, rowM = ((2 * Math.PI * ATRIUM.picture) / P.width) * ROOM_VIEW.aspect;
  m.position.set(A.cx + r * Math.sin(a), A.top - mid.row * rowM, A.cz + r * Math.cos(a));
  v.add(m); m.lookAt(v.localToWorld(new THREE.Vector3(A.cx, m.position.y, A.cz)));
  atriumText = m;
}
/** Whether a ray meets the Erlebniswelt's landing you stand on, its deck between the pillar and the edge (before
 *  anything else it could reach: the picture beyond). */
function onAtriumDeck(r) {
  const v = inRoom?.view, A = v?.userData.atrium, T = A?.targets;
  if (!T?.length) return false;
  const y = T[0].mesh.getWorldPosition(new THREE.Vector3()).y, d = r.ray.direction, o = r.ray.origin;
  if (d.y > -1e-3) return false;
  const q = o.clone().addScaledVector(d, (y - o.y) / d.y), c = v.localToWorld(new THREE.Vector3(A.cx, y, A.cz)), rr = Math.hypot(q.x - c.x, q.z - c.z);
  return rr >= ATRIUM.pillar[0] && rr <= ATRIUM.landing;
}
/** W A S D in the Erlebniswelt: to the place on the landing that way from you -- ahead, behind, left, right of where
 *  you look -- the nearest within 60 degrees of it (the user's); null: none that way. */
function atriumStep(fwd, side) {
  const T = inRoom?.state === 'in' && inRoom.view?.userData.atrium?.targets;
  if (!T?.length) return null;
  const head = standPos(), f = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), r = new THREE.Vector3(-f.z, 0, f.x);
  const want = f.clone().multiplyScalar(fwd).addScaledVector(r, side).normalize();
  // (the pillar that way -- the step within 30 degrees of the way to its middle: only a place straight ahead (within 35
  // degrees) and before its face, a bridge's toward it (E11's); outside it, as any step -- looking at it, W stepped round
  // it: the user's)
  let wall = Infinity;
  { const A = inRoom.view.userData.atrium, c = inRoom.view.localToWorld(new THREE.Vector3(A.cx, 0, A.cz)), tx = c.x - head.x, tz = c.z - head.z;
    const dist = Math.hypot(tx, tz);
    if (dist > 0 && (tx * want.x + tz * want.z) / dist >= Math.cos(THREE.MathUtils.degToRad(30))) wall = dist - ATRIUM.pillar[0]; }
  let best = null, bestD = Infinity;
  // (only your two neighbours, as the pointer's -- ATRIUM_REACH)
  const near = atriumNear(T).map((e) => e.t);
  for (const t of near) {
    const p = t.mesh.getWorldPosition(new THREE.Vector3()), d = new THREE.Vector3(p.x - head.x, 0, p.z - head.z), len = d.length();
    const dot = len < 0.5 ? -1 : d.normalize().dot(want);
    if (dot <= 0) continue;   // (that way at all: within 90 degrees -- of two neighbours, the one more that way)
    if (wall < Infinity && (dot < Math.cos(THREE.MathUtils.degToRad(35)) || len * dot >= wall)) continue;   // (the pillar ahead: straight ahead, before it, only)
    // (not through the pillar: the straight way there nearer its middle than its radius)
    const A = inRoom.view.userData.atrium, c = inRoom.view.localToWorld(new THREE.Vector3(A.cx, 0, A.cz)), ax = head.x - c.x, az = head.z - c.z;
    const u = Math.max(0, Math.min(1, -(ax * d.x + az * d.z) / len)), nx = ax + d.x * len * u, nz = az + d.z * len * u;
    if (Math.hypot(nx, nz) < ATRIUM.pillar[0]) continue;
    if (-dot < bestD) { bestD = -dot; best = t; }
  }
  return best;
}
/** Where you stand in the Erlebniswelt, for its places: the head in a headset; on the screen the rig's, the free
 *  camera's moves (U H J K) not counted -- else a step from it put you off its place, the floor's bands off you. */
const standPos = () => (renderer.xr.isPresenting ? headPos() : rig.localToWorld(new THREE.Vector3(0, EYE, 0)));
/** A step on the Erlebniswelt's landing (a place clicked, W A S D): to the place, and the atrium turned round you by
 *  how far round the pillar it is -- the pillar where it was behind you, the walkways ahead: a corridor's ring, the
 *  place you stand on held still (the user's). Done as you turned by it: the room one whole round you, the same
 *  picture (its door's mirror and the corridor through it no part to move). Arriving and leaving its own (resets). */
function atriumGo(t) {
  const A = inRoom?.view?.userData.atrium;
  if (!A) { goToTarget(t); return; }
  const c = inRoom.view.localToWorld(new THREE.Vector3(A.cx, 0, A.cz)), a = standPos().sub(c).setY(0);
  goToTarget(t);
  const b = standPos().sub(c).setY(0);
  if (a.lengthSq() < 0.01 || b.lengthSq() < 0.01) return;
  const turn = Math.atan2(a.z * b.x - a.x * b.z, a.dot(b));   // (a to b about +y, as three.js turns)
  if (Math.abs(turn) > 1e-4) snapTurn(THREE.MathUtils.radToDeg(turn));
}
/** There: you on it, looking as you were -- not turned (in a headset the world swung round you -- the user's). */
function goToTarget(t) {
  if (!renderer.xr.isPresenting) camera.position.set(0, EYE, 0);   // (the free camera back on you, as a step does)
  const p = t.mesh.getWorldPosition(new THREE.Vector3()), head = headPos();
  rig.position.x += p.x - head.x; rig.position.z += p.z - head.z;
  // (and your height: your feet on its deck -- the place 1.5 cm over it -- your eyes 1.6 m over them; a headset's its own)
  rig.position.y = p.y - 0.015;
  if (!renderer.xr.isPresenting) camera.position.y = EYE;
}
/** The Erlebniswelt's lift door a ray points at, on your floor (its opening), or null. */
function liftDoorAt(r) {
  const A = inRoom?.state === 'in' && inRoom.view?.userData.atrium, L = A?.liftDoors;
  if (!L?.length) return null;
  const feet = standPos().y - headUp();
  // (and only standing right before it -- on its place on the landing, `stand` out from its opening -- not from the ground
  // ring across a bridge nor a neighbouring place: the user's, as the corridor's lifts, only from their door's cell)
  const head = standPos(), near = (p) => Math.hypot(p.x - head.x, p.z - head.z) <= ATRIUM.stand + 0.7;
  const mine = L.filter((l) => { const p = l.pick.getWorldPosition(new THREE.Vector3()); return Math.abs(p.y - ATRIUM.liftDoor.h / 2 - feet) < 0.5 && near(p); });
  const hit = r.intersectObjects(mine.map((l) => { l.pick.visible = true; return l.pick; }))[0];
  mine.forEach((l) => { l.pick.visible = false; });
  return hit ? mine.find((l) => l.pick === hit.object) : null;
}
/** The corridor's lift -- its leaves, the cabin's front plate, the cabin -- as a copy to put elsewhere: each part's place
 *  in the door's frame (its opening's foot's middle, x along it, y up, z out of the lift), and how far each moves open
 *  (vr/baked.js's set at 0 and 1, measured). From the first lift of the floor built; null till one is. */
let liftTemplate = null;
function liftKit() {
  if (liftTemplate) return liftTemplate;
  const L = doors.find((d) => d.lift && d.parts?.left);
  if (!L) return null;
  L.square.updateMatrixWorld(true);
  const P = L.square.geometry.attributes.position, v = (i) => new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(L.square.matrixWorld);
  const p0 = v(0), p1 = v(1), o = p0.clone().add(p1).multiplyScalar(0.5), x = p1.clone().sub(p0).normalize(), y = new THREE.Vector3(0, 1, 0), z = x.clone().cross(y);
  const F = new THREE.Matrix4().makeBasis(x, y, z).setPosition(o), Fi = F.clone().invert();
  const was = L.open;
  const rel = (open) => { L.set(open); const out = {}; for (const [k, m] of Object.entries(L.parts)) if (m) { m.updateMatrixWorld(true); out[k] = Fi.clone().multiply(m.matrixWorld); } return out; };
  const shut = rel(0), half = rel(L.liftTimes.leaves / (L.liftTimes.cabin + L.liftTimes.leaves)), wide = rel(1);   // (half: the leaves open, the inner door not yet)
  L.set(was);
  // (its parts copied now, their geometry their own: kept, the floor's build they come from gone with the next step --
  // before, the live parts were kept, the first build with them, their geometry freed under the Erlebniswelt's copies)
  liftTemplate = { parts: Object.fromEntries(Object.entries(L.parts).map(([k, m]) => [k, m ? copyPart(m, true) : m])), shut, half, wide, times: L.liftTimes };
  return liftTemplate;
}
/** A part copied, its tree with it -- `ownGeometry`, its geometry copied too -- each node's data its own, pointing at
 *  the copy's nodes where it pointed into the part (clone copies it as JSON: the cabin's panel face, card slot, buttons
 *  left as plain data); not the corridor cabin's card. */
function copyPart(m, ownGeometry = false) {
  const c = unbatchedCopy(m.clone(true));
  const a = [], b = []; m.traverse((o) => a.push(o)); c.traverse((o) => b.push(o));
  const map = new Map(a.map((o, i) => [o, b[i]]));
  a.forEach((o, i) => {
    const u = {};
    for (const [key, v] of Object.entries(o.userData)) { if (key === 'card' || key === 'held' || key === 'batched') continue;
      u[key] = v?.isObject3D ? map.get(v) ?? null : Array.isArray(v) && v.some((x) => x?.isObject3D) ? v.map((x) => map.get(x) ?? x) : v; }
    b[i].userData = u;
    if (ownGeometry && b[i].geometry) b[i].geometry = b[i].geometry.clone();
  });
  return c;
}
/** The Erlebniswelt's lift doors dressed as the corridor's: its parts copied into each (sharing their materials), its
 *  door's frame at the niche's front (the user's). */
function dressLiftDoors(view) {
  const D = view.userData.atrium?.liftDoors, K = liftKit();
  if (!D || !K || D[0]?.parts) return;
  for (const l of D) {
    l.parts = {};
    for (const [k, m] of Object.entries(K.parts)) {
      if (!m) continue;
      const c = copyPart(m); c.matrixAutoUpdate = false; c.visible = false;   // (shown once you are in: clipAtria)
      c.traverse((o) => { o.frustumCulled = false; });
      l.group.add(c); l.parts[k] = c;
    }
    // (the stripes across its doors' frame, where they stand in the corridor's -- liftKit's `track`)
    // (the stripes across its frame: painted into the landing's deck and the niche's lintel there -- vr/room.js -- not
    // copies laid on them: they flickered, the user's)
    // (and dark behind its lintel and under its floor, where the leaves' stubs go -- the corridor's wall and floor there,
    // here the sky past the pillar, seen in white dots through the leaves' 2 mm to the opening's sides: the user's)
    const dark = new THREE.MeshBasicMaterial({ color: 0x0a0c0e });
    for (const [y0, y1] of [[3.121, 3.6], [-0.5, -0.003]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, y1 - y0, 0.16), dark);
      b.position.set(0, (y0 + y1) / 2, l.zf - 0.145); b.name = 'lift_slot_dark'; l.group.add(b);   // (round the leaves' 3.89..4.00 m: 9 to 20 cm behind the frame)
    }
    setLiftDoor(l, 0);
    // (all of it hazed and tinted by the hour with the Erlebniswelt (vr/room.js atriumHaze): on copies of the corridor
    // lift's materials, the corridor's own left so -- by a tint of its own, CABIN_TINT: the Erlebniswelt's seen from it,
    // none while you are in the lift -- the original's scene of its own, its palette never tinted; all of it, its front
    // and walls round you too (not all under a cabin part: else the night's blue in it, the user's))
    l.group.traverse((o) => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(atriumCopy) : atriumCopy(o.material); });
    atriumHaze(l.group, () => true, CABIN_TINT);
  }
}
const CABIN_TINT = { value: new THREE.Vector3(1, 1, 1) };   // (the pillar's cabins' tint: animateRoom)
const atriumCopies = new Map();
const atriumCopy = (m) => { if (!m || m.userData?.ahazed) return m; if (!atriumCopies.has(m)) atriumCopies.set(m, m.clone()); return atriumCopies.get(m); };
/** A copied lift door `open` (0..1) of the way: its parts between the corridor's shut, its leaves gone, and open. */
const liftFront = new THREE.Matrix4();
function setLiftDoor(l, open) {
  const K = liftTemplate; if (!K || !l.parts) return;
  const T = K.times, c = T.leaves / (T.cabin + T.leaves);   // (the leaves first, then the inner door)
  for (const [k, m] of Object.entries(l.parts)) {
    const a = open <= c ? K.shut[k] : K.half[k], b = open <= c ? K.half[k] : K.wide[k], t = open <= c ? open / c : (open - c) / (1 - c);
    const e = t * t * (3 - 2 * t), pa = new THREE.Vector3().setFromMatrixPosition(a), pb = new THREE.Vector3().setFromMatrixPosition(b);
    liftFront.makeTranslation(0, 0, l.zf);
    m.matrix.copy(liftFront).multiply(a.clone().setPosition(pa.lerp(pb, e)));
    m.matrixWorldNeedsUpdate = true;
    if (k === 'inside') m.visible = open > 0 || Boolean(l.riding);   // (you in it: its cabin there, its doors shut)
  }
}
/** A lift door clicked: open -- a while open, then shut again; open, clicked: shut. */
const LIFT_DOOR = { held: 5.0 };
const liftTotal = () => (liftTemplate ? liftTemplate.times.cabin + liftTemplate.times.leaves : 1.9);
function useLiftDoor(l) {
  const now = performance.now() / 1000;
  if (l.state === 'shut' || l.state === 'closing') { l.state = 'opening'; l.since = now - l.open * liftTotal(); }
  else { l.state = 'closing'; l.since = now - (1 - l.open) * liftTotal(); }
}
const shadeTmp = new THREE.Vector3();
/** The Erlebniswelt's view seen (yours, a room's next, through a door): its matrices brought up to date -- the one
 *  whole update a frame (animateRoom, clipAtria the view's own only) -- its shading by where you stand. */
function tickAtriumShade() {
  // (the room's -- or seen through the door: from the corridor, roomPeek; from a room, its next -- the Tower Hall's: else
  // its walkways' shading in the frame it last stood in, their stripes diagonal, the user's)
  const v = [inRoom?.view, inRoom?.next?.view, roomPeek?.view].find((x) => x?.userData.atrium), A = v?.userData.atrium;
  if (!A?.shadeU) return;
  v.updateMatrixWorld(true);
  A.shadeRoom.value.copy(v.matrixWorld).invert();
  const h = v.worldToLocal(rig.getWorldPosition(shadeTmp));
  // (from the corridor: as if at the place you will come in at -- straight out from the door)
  A.shadeU.playerA.value = inRoom?.view === v && inRoom.state === 'in' ? Math.atan2(h.x - A.cx, h.z - A.cz) : Math.PI;
}
/** Each frame: the lift doors moving, as the corridor's -- one clicked to go: open, out (`exit`). */
function tickLiftDoors() {
  tickAtriumShade();
  const L = inRoom?.view?.userData.atrium?.liftDoors;
  if (!L) return;
  { // (the landings' floor shaded round the pillar from where you stand: your angle in the room's frame -- set each frame
    // too while it is seen from the corridor (tickAtriumShade), else its last visit's: the far shades by the door)
    // (its matrices and shadeRoom just set: tickAtriumShade, the line before)
    const v = inRoom.view, A = v.userData.atrium;
    // (where you stand -- the rig, not the head: in a headset its own moves not counted, the user's)
    const h = v.worldToLocal(rig.getWorldPosition(shadeTmp)); A.shadeU.playerA.value = Math.atan2(h.x - A.cx, h.z - A.cz);
  }
  if (!L[0]?.parts) dressLiftDoors(inRoom.view);
  const now = performance.now() / 1000;
  for (const l of L) {
    if (l.state === 'shut') continue;
    const t = (now - l.since) / liftTotal();
    if (l.state === 'opening') { l.open = Math.min(1, t); if (t >= 1) { l.state = 'open'; l.since = now; } }
    if (l.state === 'open' && l.exit) { l.exit = false; pillarLift(l); }   // (open: into its cabin -- the lift, aufzug.par)
    else if (l.state === 'open' && l.out) { l.out = false; exitLift(); }   // (ridden here, open: out onto the landing)
    else if (l.state === 'open') { if (now - l.since > LIFT_DOOR.held) { l.state = 'closing'; l.since = now; } }
    else if (l.state === 'closing') { l.open = Math.max(0, 1 - t); if (t >= 1) { l.state = 'shut'; if (l.riding) pillarBacking(l, true); if (!inLift) cabinNext(); } }
    setLiftDoor(l, l.open);
  }
}
/** A room with no door behind you, once you are in it: its wall there whole (placeRoom). */
function sealRoom(root) { const s2 = root?.userData.seal; if (s2) { s2.front.visible = false; s2.seal.visible = true; } }
// (the room seen through its door while it opens from the corridor -- not the bake's dummy room: the room itself, where
// it stands -- the user's)
let roomPeek = null;                      // { key, root }
let gameRoom = null;                      // (the demo floor's game room: vr/gameroom.js, made the first time in)
function peekRoom(door) {
  const key = `${door.cell}|${door.d}`;
  if (roomPeek?.key === key) return;
  unpeekRoom();
  const placed = placeRoom(door);
  if (!placed) return;
  scene.add(placed.root);
  const turned = peekTurn(placed, door);
  roomPeek = { key, ...placed, turned };
  if (roomDoorKind(door.cell, door.d) === 'games') { roomPeek.games = true; theGameRoom().enter(placed.root, placed.view, { hold: true }); }   // (the game room, seen as the door opens: its game's first picture, its walls its colours -- held till you are in)
}
/** The game room (vr/gameroom.js), made the first time it is needed. */
function theGameRoom() {
  return (gameRoom ??= makeGameRoom({ rooms: () => roomRun?.data?.rooms ?? {}, scenes, volume: () => VOL.music / 100, quiet: () => playTune(null) }));
}
/** A shop turned on the way in (ROOM_TURN_IN, KEEP_FACING), seen through its door: turned round about where you will
 *  stand, as you will be in it -- its door's wall ahead, its own door in it, its back wall behind, cut where the room
 *  begins -- so going in is no jump (the user's). Its turn (radians), or 0. */
function peekTurn(placed, door) {
  if (!turnsIn(placed.script) || !placed.view.userData.picture || door.job) return 0;
  const { root, plane, into } = placed;
  const psi = Math.PI;   // (straight round: the door ahead, the back wall behind)
  root.updateMatrixWorld(true);
  const R0 = root.matrixWorld.clone();
  // (its door from inside, as enterRoom shows it: the corridor's parts mirrored across the door's plane -- shut)
  const n = into, M = new THREE.Matrix4().makeTranslation(plane.x, plane.y, plane.z)
    .multiply(new THREE.Matrix4().set(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, 0, -2 * n.y * n.x, 1 - 2 * n.y * n.y, -2 * n.y * n.z, 0,
      -2 * n.z * n.x, -2 * n.z * n.y, 1 - 2 * n.z * n.z, 0, 0, 0, 0, 1))
    .multiply(new THREE.Matrix4().makeTranslation(-plane.x, -plane.y, -plane.z));
  const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(R0.clone().invert().multiply(M));
  for (const part of door.parts) {
    part.updateMatrixWorld(true);
    const t = unbatchedCopy(part.clone(true)); t.matrixAutoUpdate = false; t.matrix.copy(part.matrixWorld);
    t.traverse((o) => { if (o.userData.sign) o.visible = false; });
    signTwin(t, exitLabel(placed.script, door));
    g.add(t);
  }
  // (what turns onto the corridor's side cut where the room begins, the corridor wall's back -- not in the corridor, nor
  // in the wall: at the door's plane it showed in the door's recess, over it at its corners, the user's -- the room's
  // own, not the door's)
  const mid = new THREE.Box3().setFromObject(door.square).getCenter(new THREE.Vector3()).addScaledVector(into, ROOM_VIEW.wall), cut = [new THREE.Plane(into.clone(), -into.dot(mid))];
  root.traverse((o) => { if (o.isMesh) o.material.clippingPlanes = cut; });
  root.add(g); placed.turnDoor = g;
  root.rotation.y += psi;
  return psi;
}
/** A turned look through the door undone, the room as it stands with you in it (enterRoom), or gone (unpeekRoom). */
function unturnPeek(p) {
  if (!p?.turned) return;
  p.root.rotation.y -= p.turned; p.turned = 0;
  if (p.turnDoor) { p.root.remove(p.turnDoor); p.turnDoor = null; }
  p.root.traverse((o) => { if (o.isMesh && o.material.clippingPlanes) o.material.clippingPlanes = null; });
}
function unpeekRoom() {
  if (!roomPeek) return;
  unturnPeek(roomPeek);
  if (roomPeek.games && !inRoom?.games) gameRoom?.leave();
  scene.remove(roomPeek.root);
  roomPeek = null;
}
// (the door's sign seen from inside -- where it leads, the user's: the corridor -- its floor and the sector its door
// stands in, "Ebene 11 Gelb" (baked.js sectorOf: the corridor's colours); the underworld's rooms "Gang" -- the
// Erlebniswelt "Zur Erlebniswelt"; a room before this one "Zurück", the Schaltzentrale's switch rooms its name (the
// main room, no one's name); none without a door -- the submarine hall, Rocky's lair, dreams)
const SECTOR_NAMES = ['Rot', 'Grün', 'Blau', 'Gelb'];
const BACK_NAMED = { '07310702': 'Schaltzentrale' };
const underworldCell = (etage, y) => etage <= 3 && y >= 12;   // (the underworld's rows on E0..E3: its rooms' doors 14, 15; the tower's there 10 at most)
/** What the door of room `script` says from inside (its way out: roomInfo back), or null. */
// (rooms whose door takes one way out of several, always: the LBS-Zentrale -- one hall behind E34's three doors, the
// original's back arrow by the part of its panorama you look at (hot4 the Jobvermittlung's door, hot5 its own, hot6 the
// Sparkasse's) -- always out by its own, E34 green, whichever door you came in by: the user's. Its label so from the
// start, not another while the door opens)
const ROOM_EXIT = { '34200300': 5 };
function exitLabel(script, door) {
  // (the Pier's door: where it leads, the Instandsetzung -- the user's, 2026-12-17)
  if (door?.cell !== undefined && roomDoorKind(door.cell, door.d) === 'pier') return 'Instandsetzung';
  const back = roomInfo.get(script)?.back;
  if (!back || !door?.cell || ETAGE === DEMO) return null;
  // (in a close-up its door the way back -- the LBS-Zentrale's counters, DOOR_BACK -- "Zurück", the user's; before its
  // fixed way out, which named it "Ebene 34 Grün" at the counters too)
  const db = DOOR_BACK[script];
  if (db && roomRun?.room === script && db.when((n) => Number(roomRun.eng?.state.get(n)) || 0)) return 'Zurück';
  const fixed = ROOM_EXIT[script] && back.exits?.find((x) => x.zone === ROOM_EXIT[script]);
  if (fixed?.gangx && back.kind === 'corridor') return `Ebene ${fixed.etage ?? ETAGE} ${SECTOR_NAMES[sectorOf(fixed.gangx)]}`;
  if (back.kind === 'erlebnis') return 'Zur Erlebniswelt';
  if (back.kind === 'room') return BACK_NAMED[back.to] ?? 'Zurück';
  if (back.kind !== 'corridor') return null;
  const [x, y] = String(door.cell).split('/').map(Number);
  return underworldCell(ETAGE, y) ? 'Gang' : `Ebene ${ETAGE} ${SECTOR_NAMES[sectorOf(x + 1)]}`;
}
/** A door's mirrored twin `t` given its sign from inside, `label` (none: without) -- its last one gone. */
function signTwin(t, label) {
  const olds = [], s0s = [];
  t.traverse((o) => { if (o.userData.insideSign) olds.push(o); else if (o.userData.sign) s0s.push(o); });
  // (the old ones freed -- their plane and material; the label's texture kept, the kit's cache: BakedKit.sign)
  for (const o of olds) { o.parent.remove(o); o.traverse((c) => { c.geometry?.dispose(); for (const m of [c.material].flat()) m?.dispose(); }); }
  if (!label || !baked) return;
  for (const s0 of s0s) { const g = insideSign(baked, s0, label); if (g) s0.parent.add(g); }
}
/** The room you are in: its door's sign from inside, by where it leads now (exitLabel). */
function labelRoomDoor() {
  if (!inRoom?.twins) return;
  const label = exitLabel(roomScript, inRoom.door);
  if (inRoom.doorLabel === label && inRoom.labelled === inRoom.twins) return;   // (as it is: not built again)
  inRoom.doorLabel = label; inRoom.labelled = inRoom.twins;
  for (const { t } of inRoom.twins) signTwin(t, label);
}
const mirrorCopies = new Map();
// (a copy as the corridor's: its compile's own additions and, a shader's, its uniforms the same objects -- clone() leaves
// the one out and copies the other: a palette changed, the copy not)
const mirrorCopy = (m) => {
  if (!m || m.userData?.mirrorOwn) return m;
  if (!mirrorCopies.has(m)) {
    const c = m.clone(); c.userData = { ...c.userData, mirrorOwn: true, rtinted: false };
    if (m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) c.onBeforeCompile = m.onBeforeCompile;
    if (m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) c.customProgramCacheKey = m.customProgramCacheKey;
    if (m.isShaderMaterial) c.uniforms = m.uniforms;
    mirrorCopies.set(m, c);
  }
  return mirrorCopies.get(m);
};
/** The door seen from inside a room: the corridor's own parts, mirrored across the door's plane (its middle `plane`,
 *  the room's way in `into`) -- moving as they do; not its name sign, which would read backwards (the user's). */
function doorMirror(door, plane, into) {
  const n = into.clone(), R = new THREE.Matrix4().makeTranslation(plane.x, plane.y, plane.z)
    .multiply(new THREE.Matrix4().set(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, 0, -2 * n.y * n.x, 1 - 2 * n.y * n.y, -2 * n.y * n.z, 0,
      -2 * n.z * n.x, -2 * n.z * n.y, 1 - 2 * n.z * n.z, 0, 0, 0, 0, 1))
    .multiply(new THREE.Matrix4().makeTranslation(-plane.x, -plane.y, -plane.z));
  const mirror = new THREE.Group(); mirror.matrixAutoUpdate = false; mirror.matrix.copy(R);
  const twins = door.parts.map((part) => {
    const t = unbatchedCopy(part.clone(true)); t.matrixAutoUpdate = false;
    t.traverse((o) => { if (o.userData.sign) o.visible = false; });
    // (its materials its own -- the room's side of the door tinted with the room by the hour (roomTint), the corridor's
    // doors, whose materials these were, not: the user's. One copy each, the rooms' mirrors sharing it)
    t.traverse((o) => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(mirrorCopy) : mirrorCopy(o.material); });
    mirror.add(t); return { part, t };
  });
  scene.add(mirror);
  return { mirror, twins };
}
// (leaving a room by its script -- `load gang` -- the door it lets you out by: the room, you in it, moved behind the
// corridor's door there, the corridor built round it; then that door opens -- the user's: as the original, which keeps
// no door -- a save is the state and the scene's name -- the room's own script says where it leads, a loaded room's
// first way out too, and Rasta's Flowershop's picture door to E11's 20/3, not the one you came in by)
/** The room moved behind the door its script lets you out by (`at`: { etage, x, y, d }, the variables' cell) -- the
 *  corridor built round it: true, that door now the room's (inRoom.door), to open as usual; false: no door of a room
 *  there (no corridor door to move behind: the fade, roomGo). */
function reanchorRoom(at) {
  if (!inRoom || !at || !floorUsable(at.etage)) return false;
  const cell = `${at.x - 1}/${at.y}`;
  if (at.etage === ETAGE && cell === inRoom.door.cell) return true;
  // (its door there, on the floor's map: a room's -- this one's first, else the cell's only one; not stairs, not a lift)
  const g = at.etage === ETAGE ? graph : corridorGraph(levels, at.etage, records.map((r) => r.name));
  const c = g?.cells.get(cell); if (!c) return false;
  const sides = Object.entries(c.doors).filter(([d, x]) => x && !x.stairs && !isLift(g, c, Number(d)) && (x.room || x.flatRoom || x.label || x.tuer !== null && x.tuer !== undefined));
  const mine = sides.find(([, x]) => [x.room, x.flatRoom, x.label].includes(roomScript)) ?? (sides.length === 1 ? sides[0] : null);
  if (!mine) return false;
  const side = Number(mine[0]);
  // (where you stand in the room, kept: the room's frame now, the new one's after)
  const R = inRoom.root; R.updateMatrixWorld(true); rig.updateMatrixWorld(true);
  const inRoomPose = R.matrixWorld.clone().invert().multiply(rig.matrixWorld);
  if (!setFloor(at.etage, { x: at.x, y: at.y, force: true })) return false;
  const door = doors.find((d) => d.cell === cell && d.d === side);
  if (!door) return false;
  door.room = true; door.roomScript ??= roomScript;
  // (the room at that door as placeRoom puts one: past its middle by the view's `inside`, facing in -- its view, what
  // it shows, kept)
  const view = inRoom.view, inside = view.userData.inside ?? ROOM_VIEW.inside;
  const box = new THREE.Box3().setFromObject(door.square), mid = box.getCenter(new THREE.Vector3());
  const p = poseOf(here), into = new THREE.Vector3(mid.x - p.x, 0, mid.z - p.z).normalize();
  const eyeY = renderer.xr.isPresenting ? headPos().y - rig.position.y : EYE;
  R.position.copy(mid.clone().addScaledVector(into, inside).setY(eyeY)); R.rotation.set(0, Math.atan2(-into.x, -into.z), 0);
  R.updateMatrixWorld(true);
  const m = R.matrixWorld.clone().multiply(inRoomPose), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  // (only its heading: a quaternion of more than 90 degrees, copied, read back as the Euler (180, 180 - yaw, 180) -- and
  // every turn after it, `rotation.y +=`, the wrong way: along a ring the view off by twice its bend a step, 3.2
  // degrees on ring 5, the user's)
  m.decompose(pos, q, sc); rig.position.copy(pos); setRigYaw(new THREE.Euler().setFromQuaternion(q, 'YXZ').y); rig.updateMatrixWorld(true);
  // (its door from inside: the new one's parts)
  scene.remove(inRoom.mirror);
  setOpen(door, 0); for (const part of door.parts) part.updateMatrixWorld(true);
  const plane = new THREE.Box3().setFromObject(door.parts[0]).getCenter(new THREE.Vector3());
  const { mirror, twins } = doorMirror(door, plane, into);
  mirror.visible = true;
  Object.assign(inRoom, { door, into, mirror, twins });
  labelRoomDoor();
  return true;
}
/** The room's door opening, you to go out by it (its state 'opening': leaveRoom when open) -- or, a room behind it, a fade into that. */
function openRoomDoor() {
  if (job && gameRoom?.story) { gameRoom.giveUp(); return; }   // (the job room's door: the job given up, back -- endJob)
  // (a room behind a room -- back into the one before it, your flat's, the underworld's, the switch rooms': a fade, and
  // you in it as come in by its door, facing into it -- the door opening on it showed it from where you never stood, the
  // user's)
  const back = roomBack();
  if (back) { roomSay(null); fadeThen(() => moveToRoom(back)); return; }
  inRoom.state = 'opening'; inRoom.since = performance.now() / 1000;
  inRoom.door.since = inRoom.since; inRoom.door.entered = true;   // (the corridor's side of it opening too, as long: no way in again)
  for (const part of inRoom.door.parts) part.visible = false;   // (only its mirrored twins seen from in here: the corridor's own,
  // shown with the corridor, stood a little off them -- the door jumped toward you, the user's)
}
// (Rasta's Flowershop, Nin-Ten's Shop, the Tower Hall: their way to the corridor drawn on the back wall; walked in from
// the corridor, you turned round to face the door you came by, if Optionen keeps your way (KEEP_FACING): enterRoom)
const ROOM_TURN_IN = new Set(['11200301', '11800301', '13600301']);
/** Whether walking into `script` from the corridor turns you round to its door (KEEP_FACING: An). */
const turnsIn = (script) => ROOM_TURN_IN.has(script) && KEEP_FACING.way !== 'off';
function enterRoom(door, { walked = false, quiet = false } = {}) {   // (walked: through its door from the corridor -- ROOM_TURN_IN; quiet: not told to the statistics -- openDoor's Pier)
  const key = `${door.cell}|${door.d}`;
  const placed = roomPeek?.key === key ? roomPeek : placeRoom(door);   // (the one seen through the door: in it you go)
  unturnPeek(roomPeek); roomPeek = null;   // (turned as you will be: now you are)
  if (!placed) return;
  const { root, at, into, plane, view } = placed;
  sealRoom(root);
  roomScript = placed.script; if (!quiet) roomEntered(roomScript);   // (the statistics: docs/metrics.md)
  const head = standPos();   // (you, not the free camera: its offset carried, as a head's)
  rig.position.x += at.x - head.x; rig.position.z += at.z - head.z;
  faceInto(into);
  // (a shop between the corridor and the Erlebniswelt, walked into from the corridor: turned round, facing the door you
  // came by, straight -- its way to the corridor drawn on the back wall behind you (KEEP_FACING); from the Erlebniswelt
  // -- its door gone in by behind the fade, roomGo -- or a save, facing the back wall, the user's)
  if (walked && turnsIn(placed.script) && !door.job) faceInto(into.clone().negate());
  // (the door from inside: the corridor's own parts, mirrored where they stand -- the same door, moving as it does;
  // not its name sign, which would read backwards -- the user's)
  const { mirror, twins } = doorMirror(door, plane, into);
  if (!root.parent) scene.add(root);
  // (a hall built for any door -- the Pier: its wall's opening the door's outline from inside, its face flush
  // with the door's front -- in it, no slit round it, the user's)
  if (view.userData.fitDoor) {
    for (const { part, t } of twins) { part.updateMatrixWorld(true); t.matrix.copy(part.matrixWorld); }   // (where they are -- the frame's tick does it, not yet run: each its part's own matrix till then, the door's box a cell's)
    mirror.updateMatrixWorld(true); view.updateMatrixWorld(true);
    const b = new THREE.Box3(); for (const { t } of twins) b.union(new THREE.Box3().setFromObject(t));
    // (into the hall's frame as a box: all eight corners -- the hall may be turned against the world)
    b.applyMatrix4(view.matrixWorld.clone().invert());
    const lo = b.min, hi = b.max;
    const F = view.userData.pier;
    view.userData.fitDoor(Math.max(Math.abs(lo.x), Math.abs(hi.x)) + 0.005, Math.max(lo.y, hi.y) - F.foot + 0.005, Math.min(lo.z, hi.z) + 0.004);   // (the wall's face at the door frame's front, 4 mm in: the door in the wall, as a corridor's)
  }
  inRoom = { door, root, view, mirror, twins, into, state: 'in', since: performance.now() / 1000 };
  labelRoomDoor();
  view.userData.pic = placed.pic;
  atriumArrive(view);
  if (roomRun && roomScript) enterScript(roomScript);   // (its INIT now: its tune, its picture -- not at the first look at a zone)
  if (view === pierView) playTune('rfintro');
  if (roomDoorKind(door.cell, door.d) === 'games') { inRoom.games = true; theGameRoom().enter(root, view); gameRoom.release(); }   // (the Pier: the intro's tune, always -- the user's)
  mirror.visible = roomHasDoor();
  status();
}
function leaveRoom() {
  const wasAtrium = Boolean(inRoom?.view?.userData.atrium);
  roomSay(null);
  notesOff();
  job = null;                            // (a job room left otherwise -- a game loaded: its job gone with it)
  // (a conversation in it over, its screen blank: going in again, it was still there -- the Pier's Max, the user's)
  if (roomTalking) { talk.close(); roomTalking = false; }
  roomPeople(true);                      // (the views are kept: its people back for the next time)
  const S = inRoom?.view?.userData.screen;
  if (S) { S.mesh.visible = S.back.visible = S.low.visible = false; }
  roomDark(false);                       // (its walls' colours back: the views are kept)
  atriumSay(null);
  rig.position.y = 0;                    // (back on the corridor's floor -- a landing's height not kept: each visit lower, the user's)
  if (inRoom?.games) gameRoom?.leave();   // (the game room: its game stopped, its screen gone)
  // (the Erlebniswelt left: cut to nothing till its door's planes are set again -- clipAtria)
  for (const p of inRoom?.view?.userData.atrium?.clip ?? []) p.set(new THREE.Vector3(0, 0, -1), -1e9);
  // (the Erlebniswelt's lift doors shut again for next time)
  for (const l of inRoom?.view?.userData.atrium?.liftDoors ?? []) { l.state = 'shut'; l.open = 0; l.exit = false; setLiftDoor(l, 0); }
  roomRun?.leave();
  setTimeout(corridorNightCheck, 0);     // (the corridor's palette by the hour, once out: corridorNightCheck)
  const { door, root, mirror, into, view } = inRoom;
  if (view?.userData.loops) panoLoops(view, []);   // (a box room's `ani`s gone with it: its INIT sets them again)
  if (view?.userData.pano?.idx) { view.userData.pano.idx = null; view.userData.pano.painted = null; }   // (its cycles too: its INIT starts them again, painted anew)
  scene.remove(root); scene.remove(mirror); root.remove(view);
  // (and what its door was opening on -- the next room, the Erlebniswelt -- left mid-way, a game loaded: it stayed in
  // the scene, its floor seen through the next rooms, the user's)
  if (inRoom.next?.root) scene.remove(inRoom.next.root);
  inRoom = null;
  world.visible = true;
  for (const part of door.parts) part.visible = true;
  door.since = -1; door.entered = false; setOpen(door, 0);   // (the corridor's door shut behind you already -- the user's; before
  // the step out builds the corridor again: else its door came back open)
  standOn(here);
  faceToward(into.clone().negate());
  walkers?.restart();                    // (back in the corridor: who walks starts again -- the original's loader, 05FD:0458)
  // (the head level again: out by the Erlebniswelt's ceiling, looking up, you stared at the corridor's -- the user's;
  // a headset's its own)
  if (!renderer.xr.isPresenting) { pitch = 0; camera.rotation.set(0, camera.rotation.y, 0, 'YXZ'); }
  // (the music as the original's: what the room played goes on -- the Piano Bar's rfwohnen, the underworld's rfunterw --
  // the corridor's own only if nothing plays (05FD:0127); out of the Erlebniswelt by our ways, its door, a passage, its
  // `song stop` first, as each of its own ways out (erlebnis.par 157, 235, 325, 491) -- its rftraum never carried out)
  if (wasAtrium) playTune(null);
  if (!tuneNow) playTune(corridorTune(ETAGE));
  status();
  if (!BODY.busy && !introJob) spend(25);   // (into the corridor: + 25 s, half a calorie -- exec gang, 05FD:01EF)
}
const NO_DOOR = ['submarine', 'end', 'none'];   // (no door behind you: the submarine hall, Rocky's lair, rooms with no turn-round)
/** What a room's door says when its script will not let you out (changed from the original, the user's): yours, for
 *  the script's -- the LBS-Zentrale's "Willst Du nicht erst in die Sparkasse?" (34200300 hot4..6). */
const DOOR_REFUSES = { '34200300': 'Ich muss erst noch zur Sparkasse' };
// (a room whose door, in a close-up, is its way back -- its back zone, `when` its state says you are in one: the
// LBS-Zentrale's counters, `tom3` 1..6 (the counter, the person), hot8 back out, `j begin` the panorama -- the user's)
const DOOR_BACK = { '34200300': { zone: 8, when: (v) => v('tom3') > 0 } };
/** Whether the room you are in has a door behind you (all but the submarine hall: docs/vr-rooms.md). */
const roomHasDoor = () => !job?.ride && !NO_DOOR.includes(roomInfo.get(roomScript)?.back?.kind);
/** A room's zone as the pointer may use it: a turn-round (U) only where it is the way out -- a panorama with no door
 *  behind you (the submarine hall's submarine: `back.kind` 'submarine'); where the door is there (the LBS-Zentrale's
 *  three along its foot, every plain room's), none: the door the way out -- before, the LBS-Zentrale's still showed the
 *  turn-round and took you out, the user's friend's, 2026-12-31. */
const liveZone = (z) => (z && z.letter === 'U' && !subWay(z.zone) && !((inRoom?.view?.userData.pano || roomInfo.get(roomScript)?.back?.kind === 'submarine') && !roomHasDoor()) ? null : z);   // (the U-boat's ride: none -- enterJob)
/** Where the door behind you leads, in a room behind a room: the room script turning round goes to (shown in VR), or
 *  null -- the corridor (the Erlebniswelt's shops, the submarine: the corridor for now). */
function roomBack() {
  const b = roomInfo.get(roomScript)?.back;
  // (or a panorama, from the ending's rooms: the penthouse's way back, `load welt loft`, up to the rooftop -- else out
  // into E40's corridor, the user's)
  return b?.kind === 'room' && roomInfo.has(b.to) && (ROOM_LIST.includes(roomInfo.get(b.to).pic) || (FINALE_ROOMS.has(roomScript) && panoData.has(b.to))) ? b.to : null;
}
/** Through the door into the next room: it becomes the room you are in, where a room stands behind the corridor's door,
 *  you at its way in facing it, its door behind you shut -- seen from you, nothing moves. */
function throughRoom() {
  const R = inRoom, { door, next } = R;
  if (R.view?.userData.atrium && next.script !== 'erlebnis' && erlebnisStopsInto(next.script)) playTune(null);   // (out of the Erlebniswelt into a room: its `song stop`, where its script has one)
  if (R.games) { gameRoom?.leave(); R.games = false; }   // (a game room gone through: its game stopped, its screen gone -- left it hid the pointer where it stood)
  job = null;
  scene.remove(R.root); scene.remove(next.root);
  roomScript = next.script; if (next.pic) roomPick = ROOM_LIST.indexOf(next.pic);
  for (const part of door.parts) part.visible = true;
  door.since = -1; door.entered = false; setOpen(door, 0);
  const placed = placeRoom(door, next.pic, false, next.script);
  sealRoom(placed?.root);
  const head = standPos(); rig.position.x += placed.at.x - head.x; rig.position.z += placed.at.z - head.z;   // (you, not the free camera)
  faceInto(placed.into);
  scene.add(placed.root);
  Object.assign(R, { root: placed.root, view: placed.view, into: placed.into, next: null, state: 'in' });
  labelRoomDoor();
  R.mirror.visible = roomHasDoor();
  atriumArrive(placed.view);
  placed.view.userData.pic = placed.pic;
  if (roomRun) enterScript(roomScript);
  status();
}
/** Whether a room script shows a room here: a panorama's, or a picture's loaded (not the flats', spiel11..71: no game). */
function hasRoomView(script, sent = false) {   // (sent: by a script, `load welt` -- the flats' rule for their doors only: the loft's rooms at the game's end, spiel74, the user's)
  if (!script || (!sent && /^spiel\d+$/.test(script) && !flatsYours.has(script) && FLAT_STUFE.get(script) !== Number(game.get('stufe')))) return false;   // (a flat: only yours -- flatLabels on this floor, FLAT_STUFE from any: Loretta's `load welt spiel11` from E27)
  if (panoData.has(script) || (script === 'erlebnis' && atrium)) return true;
  const pic = roomInfo.get(script)?.pic;
  return Boolean(pic && roomData.get(pic));
}
/** The room script shown for a picture: the first (by name) of those that show it. */
function scriptOf(pic) { return [...(roomScripts.get(pic) ?? [])].filter((k) => roomInfo.get(k)?.pic === pic).sort()[0] ?? null; }
const ahazeTmp = new THREE.Vector3();
/** Whether the room shows one of the original's `.pic` pictures now -- its own (a plain one), a panorama's pieces, the
 *  picture over it (a counter's close-up, `back01` behind a conversation): the original tints those by the hour as they
 *  load (0EC8:3898, 43DA -> 70C4), the whole screen in its palette. */
function roomShowsPic() {
  const R = roomTinted();
  if (!R) return false;
  const isPic = (n) => /\.pic$/i.test(String(n ?? '').replace(/^plain:/, ''));
  const v = R.view;
  return isPic(v?.userData.pic) || String(v?.userData.pano?.painted ?? '').split('|').some(isPic) || (R === inRoom && isPic(roomRun?.backdrop));
}
/** The room the tint by the hour is on: the one you are in -- its door opening too, on the way out or into the room
 *  behind it -- else the one seen through the corridor's door as it opens (roomPeek): not by day while a door moves,
 *  the user's, 2026-12-22. Not a game room, not the Erlebniswelt (its own tint, `pal`). */
function roomTinted() {
  const R = inRoom ?? roomPeek;
  if (!R || R.games || R.view?.userData.atrium) return null;
  return R === inRoom && !['in', 'opening', 'through'].includes(R.state) ? null : R;
}
/** The tint by the hour now ([r, g, b] percent, vr/hourtint.js): worked out once a game minute -- the rooms', the
 *  Erlebniswelt's, the faces', the lift's window all ask, every frame; not to be changed (a copy, if need be). `lin` the
 *  same in the shaders' linear terms (each its 2.2th power). */
const TINT = { at: null, pct: null, lin: [1, 1, 1] };
function tintNow() {
  const h = Number(game.get('st')) || 0, m = Number(game.get('minute')) || 0, at = h * 60 + m;
  if (at !== TINT.at) { TINT.at = at; TINT.pct = hourTint(h, m); TINT.lin = TINT.pct.map((v) => Math.pow(v / 100, 2.2)); }
  return TINT.pct;
}
/** A room's tint by the hour, live -- the clock running on, a watch skip: at once (vr/hourtint.js, vr/room.js ROOM_TINT):
 *  every material of it tinted (roomTint, its new ones too, now and then), the face in its conversation (dialogue.js). */
let roomTintAt = 0, roomTintRoot = null;
function tickRoomTint() {
  roomNightCheck();
  const on = roomShowsPic();
  if (on) {
    tintNow(); ROOM_TINT.value.fromArray(TINT.lin);
    const R = roomTinted();   // (a new one -- the room behind the corridor's door just placed: at once, not up to 15 frames by day)
    if (++roomTintAt % 15 === 1 || R.root !== roomTintRoot) { roomTintRoot = R.root; roomTint(R.root); if (R.mirror) roomTint(R.mirror); }   // (what it built since: its overlay; and its door seen from inside, the mirror -- not under its root -- on its own materials: doorMirror)
  } else ROOM_TINT.value.set(1, 1, 1);
  talk.tintNow = on ? tintNow : null;   // (one function, not a new one every frame)
}
function animateRoom() {
  // (the Erlebniswelt's haze: by the height from where you are in it -- your place there, the free camera not counted;
  // seen through its door from the corridor, where you will come in: its frame's origin -- not the corridor's, the user's)
  { const v = [inRoom?.view, inRoom?.next?.view, roomPeek?.view].find((x) => x?.userData.atrium), A = v?.userData.atrium;   // (a room's next too: tickAtriumShade)
    if (A) {
      v.updateWorldMatrix(true, false);   // (its own matrix: its children's tickAtriumShade's, this frame)
      const p = inRoom?.view === v && inRoom.state === 'in' ? standPos() : v.localToWorld(ahazeTmp.set(0, 0, 0));
      AHAZE.eyeY.value = p.y;
      // (the original's tint by the hour -- its `pal` (0EC8:4341 -> 70C4): night blue, sunrise and sunset orange -- on
      // all of it, after the haze; followed live, its changes blended over the hour round each (vr/hourtint.js) -- the
      // user's. The percentages on its stored colours: in the shader's linear terms their 2.2th power)
      { tintNow(); AHAZE.tint.value.fromArray(TINT.lin);
        if (inLift?.pillar) CABIN_TINT.value.set(1, 1, 1); else CABIN_TINT.value.copy(AHAZE.tint.value); }   // (in its lift: its cabin as the lift's)
      // (its colour always the same pale blue grey: the Erlebniswelt lit day and night -- the user's)
      // (and its sky hazed by how far under the tower's top you are -- the user's: from E11, 133 m under it, all of it;
      // from E16, 72 m, a third; from E21 none -- the sky over the higher floors clear)
      const d = A.top - v.worldToLocal(ahazeTmp.copy(p)).y;
      AHAZE.sky.value = Math.max(0, Math.min(1, (d - 40) / 90));
    } }
  if (!inRoom) return;
  // (the Pier's dolphins: leaping, never under the sea's surface -- its plane in the world, for their clipping)
  const S = inRoom.view?.userData.screen;
  if (S) { S.back.visible = S.mesh.visible || (talk.mesh.visible && roomTalking);   // (its black screen: while it shows a picture or a conversation)
    S.low.visible = S.mesh.visible && !(talk.mesh.visible && roomTalking);   // (its lower band: the panel's own once it is there)
    inRoom.mirror.visible = !S.back.visible && roomHasDoor(); }   // (the door behind it then not: over its top, the user's)
  const pod = inRoom.view?.userData.pod;
  if (pod) {
    const v = inRoom.view, P = v.userData.seaClip, wet = v.userData.pier.wet;
    v.updateMatrixWorld(true);
    P.normal.set(0, 1, 0).transformDirection(v.matrixWorld); P.constant = -P.normal.dot(v.localToWorld(ahazeTmp.set(0, wet, 0)));
    // (the intro: from its start swimming with the camera, under the water; leaping from just before its theme)
    const it = introJob ? (introJob.t0 ? performance.now() / 1000 - introJob.t0 : -1) : Infinity;
    // (on the intro's own clock, from its start, as the camera: they keep together -- and on it after it, no jump)
    if (it < 0) pod.reset(); else if (introJob) pod.tick(it, it >= INTRO.dolphins, true); else pod.tick(performance.now() / 1000 - (podStart ?? 0), true, podStart !== null);
    // (the haze's colour: the horizon's by the sun -- night's dark blue, dawn's rose, the day's pale blue)
    const { sun } = skyNow();
    hazeBySun(sun);
    v.userData.clouds?.tick(sun, v.worldToLocal(introCam().getWorldPosition(ahazeTmp)), HAZE);   // (at the desk: round the screen's camera)
    v.userData.mist?.tick(sun, performance.now() / 1000);   // (the mist at the walls' feet: vr/mist.js)
  }
  tickIntro();
  const R = inRoom, O = R.door.opening ?? OPENING;
  for (const { part, t } of R.twins) { part.updateMatrixWorld(true); t.matrix.copy(part.matrixWorld); }   // (the door from inside: as the corridor's moves)
  if (R.state === 'opening' && performance.now() / 1000 - R.since >= O) { leaveRoom(); return; }   // (open: out)
  if (R.state === 'through' && performance.now() / 1000 - R.since >= O) { throughRoom(); return; }   // (open: into the next room)
  world.visible = R.state === 'opening';  // (the corridor: seen while its door is open, else hidden -- a room behind a room too)
  if (!R.view?.userData.atrium) marker.visible = false;   // (but on the Erlebniswelt's landing: its places' -- showMarker)
}
/** The Pier's door rung (the user's, 2026-12-17, to try): the music stopped, the bell's little screen fading to
 *  its black and back, twice -- half a second each way -- and only then Max's intercom, its conversation and its music
 *  (init.par's INIT). On the game's clock: held under the menu. */
let pierRinging = false;
const PIER_RING = { fade: 0.5, times: 2 };
function* pierRing() {
  pierRinging = true;
  try {
    playTune(null);
    const s = session, t0 = s.now(), all = PIER_RING.fade * 2 * PIER_RING.times * 1000;
    for (let t = 0; t < all; t = s.now() - t0) {
      const u = (t / (PIER_RING.fade * 1000)) % 2;   // (0..1 to black, 1..2 back)
      bellBlink(u < 1 ? u : 2 - u);
      yield s.wait(33);
    }
  } finally { bellBlink(0); pierRinging = false; }
  if (inRoom?.view === pierView && roomRun.room !== 'init') roomOutcome(roomRun.enter('init'));
}
/** A click in a room: on its door (from inside), out -- else nothing. */
function roomClick(r) {
  if (!inRoom || inRoom.state !== 'in' || atriumBusy() || introJob || BODY.busy || stepsPlaying) return;   // (a walkway building, the intro: nothing else)
  spend(10);   // (a click in a room, on a zone or not: + 10 s, half a calorie -- the scene loop, 0EC8:01DA, 0223)
  if (/^spiel\d+$/.test(String(roomRun?.room ?? ''))) bedFrom = Number(game.get('muede')) || 0;   // (in a flat: tiredness before its bed -- sleepMetric)
  // (the Pier's door: Max's intercom on, his greeting, the quiz -- init.par's INIT run there, its pictures on the
  // hall's screen over the door; at its end it takes you on, `load welt 08360900`, the user's)
  // (its door never opens: clicked, the quiz -- once; while it runs, nothing)
  if (inRoom.view === pierView && roomDoorAt(r)) { if (roomRun.room !== 'init' && !pierRinging) { roomSay(null); session.run(pierRing); } return; }
  // (a lift door in its pillar: open, and once it is, out -- the Erlebniswelt's way out, the lift's stand-in: the door
  // you came in by, as the original's zone 23 for now -- the user's)
  const ld = liftDoorAt(r); if (ld) { roomSay(null); if (ld.state !== 'open' && ld.state !== 'opening') useLiftDoor(ld); ld.exit = true; return; }
  // (a place on its landing -- by the ray's way, as its marker -- unless it points at one of the picture's zones: those
  // its script's; the deck itself always a step)
  const zoneHere = !onAtriumDeck(r) && roomZone(r);
  const tg = !zoneHere && atriumTarget(r); if (tg) { roomSay(null); atriumGo(tg); return; }
  // (a job's or a games hall program's room: its door the way back, the game given up -- the script on in the room it
  // came from, Tom's Gameworld after `exec games\log`; not that room's own way out run, its turn-round's `load welt
  // erlebnis` -- the user's)
  if (roomDoorAt(r) && job && gameRoom?.story) { roomSay(null); gameRoom.giveUp(); return; }
  // (a shop of the Erlebniswelt: its door behind you back into it -- its turn-round's `lo welt erlebnis`)
  // (its turn-round's handler run as the door's click -- clicked till it goes, as its own `if tom#2` asks a second: what
  // it sets first, the floor it puts you on -- the Tower Hall's `set etage 13`; without it the last floor the game had,
  // E16 -- the user's)
  if (roomDoorAt(r) && roomInfo.get(roomScript)?.back?.kind === 'erlebnis' && atrium) {
    const z = roomInfo.get(roomScript).back.zone;
    for (let k = 0; k < 3 && z; k++) { const res = roomRun.click(z, 0, 0); if (res?.go?.room === 'erlebnis') break; }
    roomSay(null);
    // (the door opening on it -- the Erlebniswelt from this place's walkway, the pillar ahead -- then through: the user's)
    atriumNext = erlebnisWayOf(roomScript);
    const next = placeRoom(inRoom.door, null, true, 'erlebnis');
    if (!next?.root) { fadeThen(() => moveToRoom('erlebnis')); return; }
    inRoom.next = { ...next, script: 'erlebnis' }; scene.add(next.root);
    inRoom.state = 'through'; inRoom.since = performance.now() / 1000;
    inRoom.door.since = inRoom.since; inRoom.door.entered = true;
    for (const part of inRoom.door.parts) part.visible = false;
    return; }
  // (in a close-up of a panorama's -- the LBS-Zentrale's counters -- the door its way back, as the script's back zone, and
  // shut: from the person to the counter, from the counter to the panorama; from the panorama out as below -- the user's)
  const doorBack = DOOR_BACK[roomScript];
  if (roomDoorAt(r) && doorBack && roomRun?.room === roomScript && doorBack.when((n) => Number(roomRun.eng?.state.get(n)) || 0)) {
    roomSay(null); roomOutcome(roomRun.click(doorBack.zone, 0, 0)); return;
  }
  if (roomDoorAt(r)) {   // (its doorbell, as from the corridor -- the user's; the submarine hall: no door -- its submarine, once rooms run their scripts)
    roomSay(null);
    // (out to the corridor only if its script lets you, as the original's turn-round: its handler run first -- clicked
    // till it goes, its `if tom#2` asking a second -- and if it never does, what it says and you stay: the LBS-Zentrale
    // with nothing on your account, "Willst Du nicht erst in die Sparkasse?" till Karl has opened it -- the user's)
    const way = roomInfo.get(roomScript)?.back;
    if (way?.kind === 'corridor' && way.zone && roomRun && !roomBack()) {
      if (roomRun.room !== roomScript) enterScript(roomScript);
      const zone = ROOM_EXIT[roomScript] ?? way.zone;   // (the LBS-Zentrale's: always its own, E34 green -- ROOM_EXIT)
      let res = null;
      for (let k = 0; k < 3; k++) { res = roomRun.click(zone, 0, 0); if (res?.go) break; }
      // (what the door says then -- in your words, not the script's: the LBS-Zentrale's, the user's)
      // (shown at the door, as an object's words in the corridor: in a panorama its own text stood on its screen,
      // behind you as you face the door -- not seen, the user's)
      if (!res?.go?.corridor) {
        const say = res?.text ? DOOR_REFUSES[roomScript] ?? res.text : null, bell = bellsOf(inRoom.twins.map((x) => x.t))[0];
        roomOutcome(say && bell ? { ...res, text: null } : res);
        if (say && bell) { const c = new THREE.Box3().setFromObject(bell).getCenter(new THREE.Vector3()), h = headPos(); objectSay({ text: say, object: bell, toward: new THREE.Vector3(h.x - c.x, 0, h.z - c.z) }); }   // (toward you, in the room)
        return;
      }
      // (and where it says, if not out by this door: another floor -- a room come to by `load welt` from elsewhere, the
      // tower's submarine hall's door on E5, 1/5, reached from the underworld -- or another cell: there, behind the fade)
      // (there, its door -- the room moved behind it, the corridor round it, and that door opening: reanchorRoom; no
      // door there, the fade)
      const at = res.go.at;
      if (at && (at.etage !== ETAGE || `${at.x - 1}/${at.y}` !== inRoom.door.cell) && !reanchorRoom(at)) { roomGo(res.go); return; }
    }
    // (a room behind a room: the door opens on the next room, as if from the corridor -- else on the corridor)
    openRoomDoor();
    return;
  }
  // (the picture: its zone clicked -- its handler run, what it says shown, a conversation it starts held (the
  // turn-round's the door behind you: not here); any click clears the last)
  const z = roomZone(r);
  // (the Erlebniswelt: a place clicked goes there at once, as its second click -- the first names it -- or, on another
  // floor, the script's "Es liegt in Ebene 21" -- the user's)
  if (z && inRoom.view?.userData.atrium) { atriumClick(z); return; }
  if (z?.px !== undefined) inRoom.clickX = zoneMid(z);   // (a panorama's: the object clicked -- what it shows then shown over its middle, not where the pointer was: the user's, 2026-12-21)
  roomSay(null);
  // (a doorless panorama's U zones are its ways out in the picture (liveZone) -- the submarine hall's its submarine, a
  // portal back into the tower -- named at the first click, "Hier geht's zurück ins Uboot", at the second its handler's
  // `load welt 05010502`, the ride (`exec berufe 1`) skipped: the user's. The LBS-Zentrale's three no more: its door)
  // (the loft's guests: its first click their line alone, "Sie warten nur auf Dich" -- the script's own `pr`, at once
  // under the closing conversations in the original; the next click those -- changed from the original, the user's)
  if (z && loftWay(z.zone) && !(roomRun.clicks?.zone === z.zone && roomRun.clicks.n >= 1)) { roomRun.clicks = { zone: z.zone, n: 1 }; roomSay('Sie warten nur auf Dich'); return; }
  if (liveZone(z)) roomOutcome(roomRun.click(z.zone, z.x, z.y));
}
/** What a room's script did: its text shown; a conversation it started opened in front of you, the script held till
 *  it is over (talkClick: resume) -- one it cannot find passed over. */
let roomTalking = false;
const ROOM_TALK_AT = 4.0;                // m: a room's conversation in front of you
let quietVeil = false;                   // (the next room's run not to black the screen out: liftMoveTo)
function roomOutcome(res) {
  if (!res) return;
  queueMicrotask(labelRoomDoor);   // (the door's sign by what this click changed: a close-up's "Zurück" -- exitLabel)
  if (!roomRun?.keysOwn) notesOff();   // (the keyboard the game's again -- the organ left: its `fx 99`s, silent)
  // (a script's `stop` -- init.par 204, Max's third wrong answer: ROCK.EXE ends the game there -- the screen out and
  // back to the start's menu, not left hanging: the user's)
  if (roomRun?.eng?.halted && inRoom) { scriptStopped(); return; }
  // (come by the lift, in its cabin: the Erlebniswelt's INIT's `black` and `fade in` not played -- the screen blacked
  // out and back, a flicker of the cabin, the user's)
  if (quietVeil) { quietVeil = false; if (res.steps) res.steps = res.steps.filter((st) => !st.black && !st.fade); }
  if (res.tune !== undefined && !res.steps?.some((st) => 'tune' in st)) playTune(res.tune);   // (else in the script's order: playSteps)
  // (what it shows, in its order -- the pictures, the fades, the animations -- then what it says, where it goes, the
  // conversation it leads to: the door's close-up fading in, the monitor rising, then the Silizian)
  // (its run's own: a game loaded meanwhile -- another run, or none -- not taken on by what this one had left to do)
  const eng = roomRun?.eng, ours = () => roomRun?.eng === eng;
  const after = () => {
    if (!ours()) return;
    if (res.text) roomSay(res.text);
    if (res.go && (res.go.corridor || res.go.room !== roomScript)) { roomGo(res.go); return; }
    // (to itself -- the Kapelle after its vision, the museum after the tour, `unter`: the scene started anew, its INIT
    // again, as ROCK.EXE's `load welt` -- the organ's close-up gone, the keyboard the game's again; none loads itself
    // from its INIT. The user's)
    if (res.go && res.go.room === roomScript && !res.talk) { enterScript(roomScript); return; }
    if (res.minigame !== undefined) { enterJob(res.minigame); return; }   // (a job the script started: its room, its result back)
    if (roomScript === GAME_END && !res.talk && !res.go) { gameEnd(); return; }   // (its last line: the end -- left black)
    session.run(function* () { yield unveil(); if (ours()) roomTalk(res); });   // (never left black -- a fade out with nothing after it, a `b` picture)
  };
  if (res.steps?.length) {
    // (a `time` among them: the game's clock held where it was till it is played -- the bed's night after its fade and
    // dream, the user's: clockStep)
    const first = res.steps.find((st) => st.clock);
    if (first) for (const [n, v] of Object.entries(first.clock.before)) if (v !== undefined) game.set(n, v);
    session.run(function* (s) { yield* stepsSequence(res.steps, s); after(); }, session); return;   // (ended: not after)
  }
  if (res.picture !== undefined) roomPicture(res.picture);
  // (only if it changed -- else the overlay cleared on every click: the INIT's animations' last frames gone with it, the
  // Kapelle's organist -- the user's)
  if ('backdrop' in res) { const o = inRoom?.overlay, cuts = (res.cutouts ?? []).join('|');
    const own = inRoom?.view?.userData.pic === `plain:${res.backdrop}`, want = own ? null : res.backdrop ?? null;   // (a plain room's own picture: none over it)
    if (!o || (o.backName ?? null) !== want || (o.cutNames ?? []).join('|') !== cuts) roomBackdrop(res.backdrop, res.cutouts); }
  after();
}
/** A room script's steps in turn (RoomScript read): a picture, a plain one, cut-outs; `fade in` / `out` (the game's
 *  times: 0EC8:6CB5), `black`; the `big`s of a run together last queued first (web/app.js screenIntro); `mega`; `wait`
 *  (retraces); `grafix` the animations' leavings gone. Resolves when done -- or you are out of the room. */
// (while they play -- a dream, a close-up's animations, its fades -- the room takes no click and shows no zone's pointer:
// ROCK.EXE reads the mouse only once its script is done, the user's: the first dream was cut short by a click)
let stepsPlaying = 0;
/** The steps played, a sequence of the game's (shared/tasks.js): its Task -- `done` once played; ended with the game. */
function playSteps(steps) { return session.run(stepsSequence, steps, session); }
function* stepsSequence(steps, s) {
  stepsPlaying += 1;
  try { yield* playStepsNow(steps); } finally {
    stepsPlaying -= 1;
    // (cut short -- out of the room: the time gone all the same; not once the game is over -- another loaded meanwhile)
    if (live(s)) for (const st of steps) if (st.clock && !st.clock.done) clockStep(st.clock);
  }
}
/** A script's `time`, where it stands among what it shows (vr/roomscript.js clockNotes): the clock, tiredness, the rent
 *  as it left them -- the bed's night after its fade and dream, not at its first click, the user's. */
function clockStep(c) {
  c.done = true;
  for (const [n, v] of Object.entries(c.after)) if (v !== undefined) game.set(n, v);
  try { sleepMetric(c); } catch { /* (statistics never break the game) */ }
}
function* playStepsNow(steps) {
  for (let i = 0; i < steps.length; i++) {
    if (!inRoom) return;
    const st = steps[i];
    if (st.parts) { roomPanoAgain(); paintPano(inRoom.view, st.parts); roomBackdrop(null, []); }   // (a panorama's pictures: it again)
    else if ((st.cycle || st.color) && panoCycle(st)) { /* (a panorama's panels: panoCycle) */ }
    else if (st.cycle || st.color) { const o = roomOverlay(); if (o?.idx) { if (st.cycle) o.idx.cycles.push({ ...st.cycle, t0: session.now() }); else o.idx.colors.push(st.color); drawIndexed(o); } }
    else if ('tune' in st) yield scriptTune(st);
    else if (st.loops) panoLoops(inRoom.view, st.loops);
    else if (st.big) {
      const group = []; while (i < steps.length && steps[i].big) group.push(steps[i++].big); i--;
      yield new Promise((ok) => playRoomAnims(group.reverse(), ok));
      animsOn(group);
    } else if (st.picture !== undefined) {
      roomPicture(st.picture); roomBackdrop(null, []);
      if (!st.keepBlack) yield veilTo(0, 0);
    } else if ('backdrop' in st) {
      roomBackdrop(st.backdrop, st.cutouts);
      if (!st.keepBlack) yield veilTo(0, 0);
    } else if (st.fade) yield veilTo(st.fade === 'out' ? 1 : 0, st.n);
    else if (st.clock) clockStep(st.clock);
    else if (st.black) yield veilTo(1, 0);
    else if (st.grafix) { const o = roomOverlay(); if (o) roomBackdrop(o.backName, o.cutNames); }
    else if (st.mega) yield* playMega(st.mega);
    else if (st.wait) yield session.wait(st.wait * TICK_MS);
  }
}
/** A script's `fade out|in n` as ROCK.EXE does it (0EC8:6CB5, 6D87): the palette one step at a time -- out, every
 *  channel less one step till all are black; in, every channel up one step till it is at the picture's own -- a step of
 *  1 every 12 - n retraces (n up to 10), else of n - 10 every retrace, 63 levels. So the dark colours are gone first
 *  and back first, the brightest last: not black blended evenly over the view (that kept the scene half there half way
 *  through, the fades felt slow -- the user's). The veil does it: out, subtracted from the frame (its colour the step,
 *  in the palette's terms); in, the frame capped at it. In the headset the frame holds the palette's terms, so it is
 *  exact; on the desktop the same done after the frame's output, in its post-processing (vr/photo.js `fade`): its
 *  linear frame holds values over 1, which a subtraction there left showing. What stands over the dark -- the stars, Mr.
 *  Med -- is on its own layer, OVER, drawn after it. */
const OVER = 5;                          // (the layer of what is drawn over a fade: overVeil -- not 1 or 2, WebXR's eyes')
/** `o` drawn over the veil (`on`) or back as any object. */
function overVeil(o, on) { o.renderOrder = on ? veil.renderOrder + 2 : 0; o.traverse((c) => { if (on) c.layers.set(OVER); else c.layers.set(0); }); }
function veilMode(mode) {
  if (veil.userData.mode === mode) return;
  veil.userData.mode = mode;
  const m = veil.material;
  if (mode === 'alpha') { m.blending = THREE.NormalBlending; m.color.set(0x000000); }
  else {
    m.blending = THREE.CustomBlending; m.opacity = 1;
    m.blendEquation = mode === 'sub' ? THREE.ReverseSubtractEquation : THREE.MinEquation;
    m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor;
    m.blendEquationAlpha = THREE.AddEquation; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  }
  m.needsUpdate = true;
}
/** How many of the 63 steps toward black the view is. */
const veilDark = () => (!veil.visible ? 0 : veil.userData.mode === 'alpha' || !veil.userData.mode ? Math.round(veil.material.opacity * 63) : veil.userData.k ?? 63);
function veilAt(k, dir) {
  veil.userData.k = k; veil.userData.dir = dir;
  if (k <= 0) { veil.visible = false; return; }
  veil.visible = true;
  if (dir === 'in') { veilMode('min'); const v = (63 - k) / 63; veil.material.color.setRGB(v, v, v, THREE.SRGBColorSpace); }
  else { veilMode('sub'); const v = k / 63; veil.material.color.setRGB(v, v, v, THREE.SRGBColorSpace); }
}
/** The view to black (`to` 1: `fade out n`) or back (0: `fade in n`); `n` 0 at once. */
// (each fade the only one: a new one -- a script's or the page's (fadeThen) -- ends any still running, from where the
// view is; two at once, each writing its own step, could leave the view part-way, the user's: `veilGen`. `veilLoop` the
// one running, if any -- the frame loop clears a part-way view with none: veilSafe)
let veilGen = 0, veilLoop = null;
function veilTo(to, n) {
  const gen = ++veilGen, s = session;   // (its steps on the game's clock: held while the menu is open, ended with the game)
  return new Promise((ok) => {
    const dir = to ? 'out' : 'in', goal = to ? 63 : 0;
    let k = veilDark();
    if (!n || k === goal) { veilLoop = null; veilAt(goal, dir); ok(); return; }
    const { step, per } = fadeSteps(n);
    veilLoop = gen; veilAt(k, dir);
    const tick = () => {
      if (gen !== veilGen) { ok(); return; }   // (a newer fade took over)
      k = to ? Math.min(63, k + step) : Math.max(0, k - step);
      veilAt(k, dir);
      if (k === goal) { veilLoop = null; ok(); return; }
      s.timeout(tick, per * TICK_MS);
    };
    s.timeout(tick, per * TICK_MS);
  });
}
/** The safety net (each frame): the view left part-way dark -- not black, which a script may hold -- with no fade
 *  running (no veilTo, no fadeThen): cleared. A stuck part-way fade, a few times after a load, never caught: the user's. */
function veilSafe() {
  if (!veil.visible || veilJob || veilLoop !== null) return;
  const k = veilDark();
  if (k > 0 && k < 63) { veil.visible = false; veil.userData.k = 0; veil.material.opacity = 0; console.warn('a fade left part-way, cleared', k); }
}
/** Out of black, if a script left it so: back in, as a fade in would. */
const unveil = () => (veil.visible && veilDark() > 0 && !veilJob ? veilTo(0, 15) : Promise.resolve());
/** A `mega`: its cels one by one on the overlay, each at its place plus (x, y), one every `ticks` retraces, never
 *  erased -- in the palette of the picture they play on (assets/game/mega; else the overlay's as it is). */
// (by its palette, then bank and cel: one cel shown in two palettes -- a bank's own and the picture it is on -- each its own)
const megaImages = new WeakMap();
function megaCel(bank, cel, pal) {
  if (!pal) return null;
  let byPal = megaImages.get(pal); if (!byPal) megaImages.set(pal, (byPal = new Map()));
  const key = `${bank}|${cel}`;
  if (byPal.has(key)) return byPal.get(key);
  const c = roomArt.mega.get(bank)?.get(cel.toLowerCase());
  let im = null;
  if (c) {
    const cv = document.createElement('canvas'); cv.width = c.w; cv.height = c.h;
    const g = cv.getContext('2d'), data = g.createImageData(c.w, c.h);
    paintIndexed(data, pal, c.px, 0, c.px, c.px.length);   // (index 0 clear: the cel itself its mask)
    g.putImageData(data, 0, 0); im = { cv, x: c.x, y: c.y };
  }
  if (c) byPal.set(key, im);   // (its bank not loaded yet: asked again)
  return im;
}
function* playMega(m) {
  const o = roomOverlay();
  const pal = roomArt.megaPal.get(m.on) ?? scenes.mega?.palettes?.[m.bank] ?? null;
  if (!o || !pal) return;
  o.mesh.visible = true;
  if (o.idx) {   // (into the picture's indices, coloured as its palette stands: the dreams)
    const bank = roomArt.mega.get(m.bank), I = o.idx;
    for (const f of m.frames) {
      if (!inRoom || inRoom.overlay?.idx !== I) return;
      const c = bank?.get(f.toLowerCase());
      if (c) blitCel(I.px, c, c.x + m.x, c.y + m.y);
      drawIndexed(o);
      yield session.wait(m.ticks * TICK_MS);
    }
    return;
  }
  for (const f of m.frames) {
    if (!inRoom || inRoom.overlay !== o) return;   // (its overlay gone -- another picture, a room left: not drawn on)
    const im = megaCel(m.bank, f, pal);
    if (im) { o.g.drawImage(im.cv, im.x + m.x + o.ox, im.y + m.y - ROOM_VIEW.row0); o.tex.needsUpdate = true; }
    yield session.wait(m.ticks * TICK_MS);
  }
}
/** The room's people shown or not: its picture's cels (vr/room.js) -- gone while a conversation started by a click runs
 *  (web/app.js dialogueArt: the band put back from the copy the `.mix` loader kept, 0D4D:0429..044D -- the scene
 *  without its own cels, the people; the screen from before put back at the end, 05A4). */
function roomPeople(show) { inRoom?.view?.traverse((o) => { if (o.userData.cel) o.visible = show; }); }
/** Whether a conversation now leaves the room without its people: a zone clicked (HOT; 0 in a room's INIT, -1 after
 *  a job), not the bed (BETT, 0D4D:041B), over a `.mix` -- the last `pic` one, no plain picture over it. */
function talkBare(t) {
  const pic = String(inRoom?.view?.userData.pic ?? '');
  return /\.mix$/i.test(pic) && !inRoom?.overlay?.backName && !inRoom?.view?.userData.pano
    && String(t?.character ?? '').replace(/^!/, '').toUpperCase() !== 'BETT' && Number(roomRun?.eng?.state.get('hot')) > 0;
}
function roomTalk(res, restore = null, bareWas = undefined) {
  if (!res?.talk) return;
  const key = roomRun.resolveTalk(res.talk);
  if (!key || !dialogues[key]) { roomOutcome(roomRun.resume()); return; }
  const head = headPos(), dir = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  roomSay(null);
  roomTalking = true; if (!restore) hunger(game, 1);   // (a conversation starting: half a calorie)
  const bare = bareWas ?? talkBare(res.talk);   // (a conversation reopened from a save: as it was)
  talkNow = { kind: 'room', room: roomRun.room, t: plainTalk(res.talk), bare };
  roomPeople(!bare);
  // (4 m ahead -- then, a box room's, on its picture: talkOnPicture)
  const opened = talk.open({ dialogues, key, label: res.talk.label, face: faceSrc(res.talk.character), faceAt: scenes.faces?.[res.talk.character] ?? null, who: res.talk.character, state: roomRun.talkState, from: head, at: head.clone().addScaledVector(dir, ROOM_TALK_AT), toward: dir, mirror: res.talk.mirror,
    screen: /^2/.test(String(res.talk.dialogue ?? "")), restore });   // (`2e-tuer2`: on a screen -- a door's intercom, the lift's videophone)
  session.run(function* () { yield opened; talkOnPicture(); });
}
/** The overlay over the room's picture -- its band, rows 32..144 of the screen, just before its layers -- what the
 *  script shows there: a plain picture (`pic x.pi`), the `big` animations on it. Made for the room you are in. */
function roomOverlay() {
  const v = inRoom?.view, pic = v?.userData.picture, box = v?.userData.box;
  if (inRoom?.overlay?.view === v) return inRoom.overlay;
  if (v?.userData.pano) {   // (a panorama's: its arc's layer, the panorama's width -- what is shown at `ox`, roomBackdrop)
    const L = panoLayers(v).over;
    inRoom.overlay = { view: v, mesh: L.mesh, canvas: L.canvas, g: L.g, tex: L.tex, ox: 0, pano: true };
    return inRoom.overlay;
  }
  if (v?.userData.screen) {   // (a hall with a screen of its own -- the Pier's, over its door: what its script shows, on it)
    const S = v.userData.screen, canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = ROOM_VIEW.rows;
    const tex = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' }), old = S.mesh.material;
    S.mesh.material = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, clippingPlanes: old.clippingPlanes });
    S.mesh.material.userData.overlay = true;
    if (old.userData.overlay) { old.map?.dispose(); old.dispose(); }   // (the last visit's: freed -- each visit made a new one, never freed)
    inRoom.overlay = { view: v, mesh: S.mesh, canvas, g: canvas.getContext('2d'), tex, ox: 0, screen: true };
    return inRoom.overlay;
  }
  if (!pic || !box) return null;
  // (the last picture's overlay -- not a panorama's layer or a hall's screen, theirs to keep: gone, and freed -- each picture
  // changed left its texture, material and plane on the card)
  const was = inRoom.overlay;
  if (was && !was.pano && !was.screen) { was.mesh.parent?.remove(was.mesh); was.mesh.geometry.dispose(); was.tex.dispose(); was.mesh.material.dispose(); }
  const V = ROOM_VIEW, high = box.hi - box.lo, d = pic.front - 0.02, k = d / pic.back;
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = V.rows;
  const tex = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' });
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const wide = (high * 320) / (V.rows * V.aspect);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide * k, high * k), m);
  mesh.position.set(0, (box.hi - high / 2) * k, -d); mesh.visible = false; mesh.userData.overlay = true;
  v.add(mesh);
  inRoom.overlay = { view: v, mesh, canvas, g: canvas.getContext('2d'), tex, ox: 0 };
  return inRoom.overlay;
}
/** A plain picture over the room's (null: none -- the room's own again), and the cut-outs on it (`pic karlmit.pic b`:
 *  each at its place, its file's `@x,y`). */
function roomBackdrop(name, cutouts = []) {
  // (a plain picture's room showing another of its pictures: the room built from that -- as a `.mix`'s, roomPicture;
  // and a panorama's shop, PANO_SHOPS: into its room. First, so what goes on it -- the cut-outs, Karl at the counter --
  // is on that room's overlay)
  const was = String(inRoom?.view?.userData.pic ?? ''), plainNow = was.startsWith('plain:'), shop = inRoom?.view?.userData.pano && PANO_SHOPS[roomScript]?.has(name);
  if (name && (plainNow || shop) && roomData.get(`plain:${name}`)) {
    const placed = roomPicture(`plain:${name}`);
    // (a panorama's shop: going in -- the counter, its nearer view -- facing its back wall, what you clicked; back out
    // (the nearer view to the counter) as Optionen says, shopFacing)
    if (placed && PANO_SHOPS[roomScript]?.has(name)) { const inner = shopDepth(name) > shopDepth(was.replace(/^plain:/, '')); if (inner || KEEP_FACING.way !== 'on') faceInto(placed.into); }
    name = null;
  }
  const o = roomOverlay();
  if (!o) return;
  const im = name ? roomArt.pics.get(name) : null, cuts = cutouts.map((n) => roomArt.cuts.get(n)).filter(Boolean);
  // (a panorama's: one picture in its place -- the LBS-Zentrale's counters close up, `pic lbsmit.pic`: on the original's
  // screen alone, scrolled to 0 (web/app.js) -- in VR where you clicked, 320 pixels of the arc, the rest of it black)
  // (`back01.pic`, the gradient a panorama's conversation stands on -- no zones of its own: where you clicked, the person,
  // cut at the panorama's ends or carried round a whole circle's; a close-up with zones -- the counters' -- whole, inside
  // it: the user's)
  const Wp = o.canvas.width, cx = Math.round(inRoom.clickX ?? Wp / 2);
  if (o.pano && im && !o.backName) o.ox = name === 'back01.pic' ? cx - 160 : Math.max(0, Math.min(Wp - 320, cx - 160));
  if (o.pano && !im) o.ox = 0;
  o.backName = name; o.cutNames = cutouts;
  o.g.clearRect(0, 0, o.canvas.width, o.canvas.height);
  if (im && o.pano) { o.g.fillStyle = '#000'; o.g.fillRect(0, 0, o.canvas.width, o.canvas.height); }
  // (a picture the `mega`s play on in its indices -- the dreams: drawn from them, as video memory, the palette's
  // `color`s and `cycle`s on it -- web/app.js drawIndexed; else the picture as it is)
  const mp = name ? roomArt.megaPic.get(name) : null;
  o.idx = mp ? { px: mp.px.slice(), pal: mp.palette, colors: [], cycles: [], steps: null } : null;
  if (o.idx) drawIndexed(o);
  else if (im) {
    const round = o.pano && inRoom.view.userData.pano.theta >= 2 * Math.PI - 1e-3;   // (a whole circle: what is past one end at the other)
    for (const x of round ? [o.ox - Wp, o.ox, o.ox + Wp] : [o.ox]) o.g.drawImage(im, 0, ROOM_VIEW.row0, 320, o.canvas.height, x, 0, 320, o.canvas.height);
  }
  // (a whole picture: the screen's alone -- the room's walls black; not `back01.pic`, the gradient behind a conversation
  // at the LBS-Zentrale's counters: their walls lit on -- the user's, 2026-12-22)
  roomDark(Boolean(im || o.idx) && !o.pano && name !== 'back01.pic');
  for (const c of cuts) o.g.drawImage(c.im, o.ox + c.x, c.y - ROOM_VIEW.row0);
  o.tex.needsUpdate = true; o.mesh.visible = Boolean(im || cuts.length);
}
/** Whether any cycle has stepped since the picture was drawn (shared/vga.js cycleStep; its steps then, `I.steps`:
 *  cycleMark) -- what changes the colours. Numbers compared, each frame -- not a string made of them. */
function cycleMoved(I, now) { for (let i = 0; i < I.cycles.length; i++) if (cycleStep(I.cycles[i], now) !== I.steps?.[i]) return true; return false; }
function cycleMark(I, now) { I.steps = I.cycles.map((c) => cycleStep(c, now)); }
/** A palette (6-bit, 768) as the script left it now: the `color` entries written, each `cycle` range turned
 *  (shared/vga.js cyclePalette). */
const PAL_NOW = new Uint8Array(768);    // (kept: each draw's palette written into it, used at once -- paintIndexed)
const cycledPal = (pal0, I, now) => cyclePalette(pal0, I.colors, I.cycles, now, PAL_NOW);
/** An indexed picture on the overlay (web/app.js drawIndexed): its indices, the `mega` cels drawn into them so far,
 *  coloured by the palette as it stands -- the `color` entries written, each `cycle` range turned (direction 1: a
 *  colour to the next higher entry, the last's to the first). */
function drawIndexed(o, now = session.now()) {   // (the cycles on the game's clock: held while the menu is open)
  const I = o.idx, R = ROOM_VIEW, pal = cycledPal(I.pal, I, now);
  const img = (I.img ??= o.g.createImageData(320, R.rows));
  paintIndexed(img, pal, I.px, R.row0 * 320, null, 320 * R.rows);   // (its band's rows: 320 wide, one run)
  o.g.putImageData(img, o.ox, 0); o.tex.needsUpdate = true; o.mesh.visible = true;
  cycleMark(I, now);
}
/** A panorama's `cycle` / `color` (its INIT's, Rocky's lair: `cycle 79 80 30 1`, its laser shield and lights): on
 *  every panel it shows that the export has in indices (tools/exportgame.py export_mega), the arc drawn from them --
 *  else nothing moved, the user's. True if it was a panorama's. */
function panoCycle(st) {
  const P = inRoom?.view?.userData.pano;
  if (!P) return false;
  const I = (P.idx ??= { cycles: [], colors: [], steps: null });
  if (st.cycle) I.cycles.push({ ...st.cycle, t0: session.now() }); else I.colors.push(st.color);
  drawPanoIndexed(P);
  return true;
}
function drawPanoIndexed(P, now = session.now()) {
  const I = P.idx, R = ROOM_VIEW, g = P.base.getContext('2d');
  let palOf = null;   // (the panels sharing a palette -- most do: it worked out once a draw, not a panel)
  (P.painted ?? '').split('|').forEach((n, k) => {
    const mp = n && roomArt.megaPic.get(n); if (!mp) return;
    const img = ((P.imgs ??= [])[k] ??= g.createImageData(320, R.rows));   // (each panel's kept: not one made a step)
    if (palOf !== mp.palette) { cycledPal(mp.palette, I, now); palOf = mp.palette; }
    paintIndexed(img, PAL_NOW, mp.px, R.row0 * 320, null, 320 * R.rows);
    g.putImageData(img, k * 320, 0);
  });
  P.tex.needsUpdate = true;
  cycleMark(I, now);
}
/** Each frame: an indexed picture's cycles turned on -- the overlay's, a panorama's. */
function tickIndexed(now) {
  const o = inRoom?.overlay, I = o?.idx;
  if (I?.cycles.length && cycleMoved(I, now)) drawIndexed(o, now);
  const P = inRoom?.view?.userData.pano;
  if (P?.idx?.cycles.length && cycleMoved(P.idx, now)) drawPanoIndexed(P, now);
}
/** The room's walls, floor and ceiling black while a whole picture is shown (a dream, a close-up: on the original's
 *  screen alone -- the user's), their colours again after. */
function roomDark(on) {
  if (!inRoom || Boolean(inRoom.dark) === on) return;
  if (inRoom.view?.userData.screen && on) return;   // (a hall with its own screen: the picture on it, the hall lit on round it)
  inRoom.dark = on;
  inRoom.root.traverse((m) => {
    const mat = m.isMesh && m.material;
    if (!mat || mat.map || !mat.color || m === inRoom.overlay?.mesh) return;
    if (on) { mat.userData.lit ??= mat.color.clone(); mat.color.setRGB(0, 0, 0); } else if (mat.userData.lit) mat.color.copy(mat.userData.lit);
  });
}
/** The `big` animations in turn on the overlay -- a frame every `ticks` retraces (1/70 s), each at its place, the last
 *  frame left there (till the next picture: web/app.js) -- then `then`. */
function playRoomAnims(anims, then) {
  const o = roomOverlay(), seq = [];
  for (const a of anims) {
    const spec = scenes.anims[a.stem], ims = roomArt.anims.get(a.stem);
    if (!spec || !ims) continue;
    for (const im of a.forwards ? ims : [...ims].reverse()) if (im) seq.push({ im, x: spec.x + (o?.ox ?? 0), y: spec.y - ROOM_VIEW.row0, ms: Math.max(1, spec.ticks) * TICK_MS });
  }
  if (!o || !seq.length) { then(); return; }
  o.mesh.visible = true;
  let i = 0;
  const step = () => {
    if (!inRoom || inRoom.overlay !== o || i >= seq.length) { then(); return; }   // (its overlay gone -- another picture, a room left: over)
    const f = seq[i++]; o.g.drawImage(f.im, f.x, f.y); o.tex.needsUpdate = true;
    session.timeout(step, f.ms);
  };
  step();
}
/** VR's own: `big`s that go on after their lap -- back and forth from the frame they ended on, on the overlay, till it
 *  goes (another picture, the room left). The Kapelle's `kapelle2`, the shimmer on the organ risen (`kapelle1`) before
 *  Stufe 4: the original's stops after one lap (end `E`), the room still then -- longer, the user's (2026-12-29). */
const ANIMS_ON = new Set(['kapelle2']);
function animsOn(anims) {
  const o = roomOverlay();
  for (const a of anims) {
    const spec = ANIMS_ON.has(a.stem) && scenes.anims[a.stem], ims = spec && roomArt.anims.get(a.stem), n = ims?.length ?? 0;
    if (!o || n < 2) continue;
    const ms = Math.max(1, spec.ticks) * TICK_MS, lap = 2 * n - 2, at = (k) => { const b = k % lap; return b < n ? b : lap - b; };
    let k = 1;   // (it ended on ims[0] played backwards, the original's way -- on from there; forwards, on ims[n - 1])
    const step = () => {
      if (!inRoom || inRoom.overlay !== o) return;
      const im = ims[a.forwards ? n - 1 - at(k) : at(k)]; k += 1;
      if (im) { o.g.drawImage(im, spec.x + (o.ox ?? 0), spec.y - ROOM_VIEW.row0); o.tex.needsUpdate = true; }
      session.timeout(step, ms);
    };
    session.timeout(step, ms);
  }
}
/** A room's conversation where the original draws it: on the room's picture -- the panel just before the picture's
 *  layers, as large as its rows 32..144 cover the picture's band seen from where you stand, the room's picture behind
 *  the portrait, the band below it (web/app.js dialogueArt: the screen's 320 x 200). A panorama's: as it is. */
function talkOnPicture(v = inRoom?.view) {   // (v: a picture shown not as the room you are in -- the hospital's operating room)
  const pic = v?.userData.picture, box = v?.userData.box, P = v?.userData.pano;
  if (v?.userData.screen && talk.mesh.visible) {   // (a hall's own screen -- the Pier's, before its door: on it, its rows 32..199)
    const S = v.userData.screen, rows = 200 - ROOM_VIEW.row0;
    v.updateMatrixWorld(true);
    talk.mesh.geometry = talk.plane;
    talk.mesh.position.copy(v.localToWorld(new THREE.Vector3(S.x ?? 0, S.foot + (200 - (ROOM_VIEW.row0 + rows / 2)) * S.px, S.z)));
    talk.mesh.quaternion.copy(v.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromAxisAngle(ROOM_UP, Math.PI));
    talk.mesh.scale.setScalar((S.px * rows) / DIALOGUE.high);
    // (depth-tested here, 1 cm before its black screen: over everything, seen from the side it stood out through the
    // floor and the wall, a second black slab -- the user's)
    talk.mesh.material.depthTest = true; talk.mesh.material.needsUpdate = true; talk.mesh.renderOrder = 10;
    return;
  }
  if (talk.mesh.visible) { talk.mesh.material.depthTest = false; talk.mesh.material.needsUpdate = true; }   // (elsewhere over the room's picture, as before)
  if (P && talk.mesh.visible) {
    // (a panorama's: on the panorama, as a room's on its picture -- straight, the portrait and the lines as drawn, the
    // panorama round behind it (the user's): its middle on the screen's 320 pixels where you clicked, or on the picture
    // shown there (the LBS-Zentrale's `back01.pic`, the blur behind Loretta); as large as a box room's (panoFlat)
    // (its height from the floor to row 32's -- not a row as large as the room's, row 144 on the floor: its answers' band,
    // rows 145..199, went into the ground, drawn through it -- the user's, 2026-12-23; as wide as its aspect wants then)
    const f = panoFlat(v, 0.05), h = f.row * (ROOM_VIEW.rows);
    talk.mesh.geometry = talk.plane;
    talk.mesh.position.copy(f.at(f.top - h / 2)); talk.mesh.quaternion.copy(f.q);
    talk.mesh.scale.setScalar(h / DIALOGUE.high);
    talk.mesh.material.depthTest = false; talk.mesh.renderOrder = 10;
    return;
  }
  if (!pic || !box || !talk.mesh.visible) return;
  // (in the room, its answers' band too: as near as puts its foot, row 199, on the floor -- before, at the picture's
  // layers, the band went under the floor, drawn through it: the user's -- seen from you as on the screen still)
  const V = ROOM_VIEW, high = box.hi - box.lo, rows = 200 - V.row0;   // (the panel's rows: the screen's 32..199, DIALOGUE.high m)
  const kFloor = box.lo / (box.hi - (rows / V.rows) * high), d = Math.min(pic.front - 0.05, kFloor * pic.back), k = d / pic.back;
  // (no nearer than the picture's front: there its foot still under the floor -- then smaller, its top kept, from the
  // floor up, as wide as its aspect wants: the user's, 2026-12-23)
  const top = box.hi * k, rowH = Math.min((high / V.rows) * k, (top - box.lo) / rows);
  const s = rowH / (DIALOGUE.high / rows);
  const y = top - (rows / 2) * rowH;   // (its middle: the screen's row 115.5)
  v.updateMatrixWorld(true);
  talk.mesh.position.copy(v.localToWorld(new THREE.Vector3(0, y, -d)));
  talk.mesh.quaternion.copy(v.getWorldQuaternion(new THREE.Quaternion()));
  talk.mesh.scale.setScalar(s);
  talk.mesh.material.depthTest = true; talk.mesh.material.needsUpdate = true; talk.mesh.renderOrder = 10;
}

/** Where a panorama shows a straight panel -- its conversation, its texts: just before the arc (`off` m) at the middle
 *  of the screen's 320 pixels where you clicked, or of the picture shown there; a screen row as large as a box room's
 *  seen from where you stand (the user's: the arc's own, nearer, too large), row 144 -- the picture's foot -- on the
 *  floor as there. { at(y): the world point at height y (the room's frame), q: facing you, row: m a row, top: row
 *  32's height }. */
function panoFlat(v, off) {
  const P = v.userData.pano, ov = inRoom.overlay, W = P.width, R = ROOM_VIEW;
  // (where you clicked -- the person -- on the panorama, not kept 160 pixels inside its ends: Karma at the Piano Bar's
  // 34 had her conversation at 160, the user's)
  const cx = ov?.pano && ov.backName ? ov.ox + 160 : Math.max(0, Math.min(W, Math.round(inRoom.clickX ?? W / 2)));
  // (its place on the arc, `off` before it -- an oval's too: pointAt)
  const mx = P.cx ?? 0, mz = P.cz ?? 0;   // (the room's middle: you, or the Erlebniswelt's pillar)
  const c = P.pointAt ? P.pointAt(cx, off) : null, phi = c ? c.phi : P.start + (1 - cx / W) * P.theta, d = c ? Math.hypot(c.x - mx, c.z - mz) : P.r - off;
  const row = (ROOM_HIGH / R.rows / R.back) * d, lo = P.hi - P.high, top = lo + row * R.rows;
  v.updateMatrixWorld(true);
  const q = v.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromAxisAngle(ROOM_UP, phi + Math.PI));
  return { at: (y) => v.localToWorld(c ? new THREE.Vector3(c.x, y, c.z) : new THREE.Vector3(mx + d * Math.sin(phi), y, mz + d * Math.cos(phi))), q, row, top };
}

/** The room's door a ray points at, from inside -- its doorbell, on the mirrored door, as from the corridor (the
 *  user's) -- or false. */
function roomDoorAt(r) {
  if (!inRoom || inRoom.state !== 'in' || !roomHasDoor()) return false;
  const bells = bellsOf(inRoom.twins.map((x) => x.t));
  return Boolean(r.intersectObjects(bells.length ? bells : inRoom.twins.map((x) => x.t), true)[0]);
}

/** The zone of the room's picture a ray points at: { zone, letter, x, y } (x, y the screen pixel), or null -- a box
 *  room's only (vr/roomscript.js; the panoramas not yet). Its script run when you are first in it. */
const ATRIUM_REACH_V = 80;   // m: the Erlebniswelt's places clicked or pointed at, over or under you at most (the user's)
/** How far along the ray the Erlebniswelt's pillar is -- it, or a lift door in it (Infinity: neither) -- what is behind
 *  it neither clicked nor pointed at through it, the user's. */
function pillarAlong(r) {
  const A = inRoom?.view?.userData.atrium;
  if (!A?.pillar) return Infinity;
  return r.intersectObjects([A.pillar, ...(A.liftDoors ?? []).map((l) => l.group)], true)[0]?.distance ?? Infinity;
}
function roomZone(r) {
  if (inRoom?.games) return null;   // (a game's or a job's room: the game's back wall, none of the room's zones round it -- Tom's Gameworld's question marks over LOGICAL's walls, the user's)
  const pic = inRoom?.state === 'in' && (inRoom.view?.userData.picture ?? inRoom.view?.userData.pano);
  if (!pic || !roomRun || !roomScript) return null;   // (a room with no script -- the game room: no zones)
  if (roomRun.room !== roomScript) enterScript(roomScript);
  inRoom.view.updateMatrixWorld(true);
  const inv = inRoom.view.matrixWorld.clone().invert();
  const o = r.ray.origin.clone().applyMatrix4(inv), d = r.ray.direction.clone().transformDirection(inv);
  const at = pic.pixelAt(o, d);
  if (!at) return null;
  // (the Erlebniswelt: nothing more than 80 m over or under you -- its far end not clicked, nor pointed at, from the
  // other: the user's; its haze 64 % there)
  if (inRoom.view.userData.atrium && at.h !== undefined && Math.abs(at.h - inRoom.view.worldToLocal(standPos()).y) > ATRIUM_REACH_V) return null;
  if (inRoom.view.userData.atrium && pillarAlong(r) < Infinity) return null;   // (the band round it farther: behind the pillar)
  // (a panorama's x its whole width's -- its panel's hot map; one picture shown on it instead, that picture's: where
  // it is, nothing beside it)
  let x = at.x;
  const ov = inRoom.overlay;
  if (ov?.pano && ov.backName) { x -= ov.ox; if (x < 0 || x >= 320) return null; }
  const zone = inRoom.view.userData.atrium ? erlebnisZone(inRoom.view, x, at.y) : roomZoneAt(x, at.y);
  return zone ? { zone, letter: roomRun.letter(zone), x, y: at.y, px: at.x } : null;
}
/** A panorama's layers on its arc (vr/room.js pano.layer): its `ani`s, what its script shows over it. */
function panoLayers(v) {
  const P = v?.userData.pano;
  return P ? (P.layers ??= { loops: P.layer(1), over: P.layer(2) }) : null;
}
/** A panorama's pictures in their slots (its script's `back`s), drawn into its arc's picture. */
function paintPano(v, parts) {
  const P = v?.userData.pano, key = (parts ?? []).join('|');
  if (!P || !parts?.length || P.painted === key) return;
  P.painted = key; P.idx = null;   // (other pictures: their own palette, the cycles gone -- panoCycle)
  const g = P.base.getContext('2d'), R = ROOM_VIEW;
  parts.forEach((n, k) => { const im = n && roomArt.pics.get(n); if (im) { g.clearRect(k * 320, 0, 320, R.rows); g.drawImage(im, 0, R.row0, im.width, R.rows, k * 320, 0, im.width, R.rows); } });
  P.tex.needsUpdate = true;
}
/** Where a room's `ani`s are drawn: a panorama's its layer on the arc; a box room's -- a plain picture's, the Kapelle's
 *  candles -- a plane just before its picture, under what a click shows over it (roomOverlay's way), made once. */
function loopLayer(v) {
  const P = panoLayers(v);
  if (P) return P.loops;
  const pic = v?.userData.picture, box = v?.userData.box;
  if (!pic || !box) return null;
  if (v.userData.loops) return v.userData.loops;
  const V = ROOM_VIEW, high = box.hi - box.lo, d = pic.front - 0.01, k = d / pic.back;
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = V.rows;
  const tex = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(((high * 320) / (V.rows * V.aspect)) * k, high * k), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.position.set(0, (box.hi - high / 2) * k, -d); mesh.visible = false;
  v.add(mesh);
  return (v.userData.loops = { mesh, canvas, g: canvas.getContext('2d'), tex });
}
/** The original's clouds made ready (shared/wolk.js): wolke, and each picture's sky pixels (wolkMask). */
async function wolkLoad() {
  const px = async (file) => { const im = await loadImage(`../assets/png/ROCKDATA/grafix/${file}`).catch(() => null); if (!im) return null;
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, 320, 200).data; };
  const w = await px('wolke_pic.png'); if (!w) return;
  wolk.clouds = w;
  await Promise.all(Object.entries(WOLK_SKY).map(async ([n, cols]) => {
    const p = scenes.pictures?.[n] && await px(scenes.pictures[n]);
    if (p) wolk.masks.set(n, wolkMask(p, cols));
  }));
}
/** The clouds' layer on a box room's picture: just before it, under its `ani`s and what a click shows -- made once. */
function cloudLayer(v) {
  const pic = v?.userData.picture, box = v?.userData.box;
  if (!pic || !box) return null;
  if (v.userData.wolk) return v.userData.wolk;
  const V = ROOM_VIEW, high = box.hi - box.lo, d = pic.front - 0.005, k = d / pic.back;
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = V.rows;
  const g = canvas.getContext('2d'), tex = canvasTexture(canvas, { mag: 'nearest', min: 'nearest' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(((high * 320) / (V.rows * V.aspect)) * k, high * k), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5 }));
  mesh.position.set(0, (box.hi - high / 2) * k, -d); mesh.visible = false;
  v.add(mesh);
  // (`wolk`, not `clouds`: the Pier's own cloud banks are its view's `clouds`, vr/clouds.js)
  return (v.userData.wolk = { mesh, canvas, g, tex, im: g.createImageData(320, V.rows), off: null });
}
/** The clouds drifting, each frame (shared/wolk.js): in the room you are in while its script has them (`wolk`) and its
 *  picture has a sky -- the offset by the game's clock, its pixels drawn anew when it moved. */
function tickClouds(now) {
  const v = inRoom?.view, n = String(v?.userData.pic ?? '').replace(/^plain:/, ''), W = inRoom ? roomRun?.wolk : null;
  const mask = W && wolk.masks.get(n), cl = wolk.clouds;
  if (!mask || !cl) { if (v?.userData.wolk) v.userData.wolk.mesh.visible = false; return; }
  const L = cloudLayer(v); if (!L) return;
  const off = wolkOffset(now, W), at = `${off}|${W.rows}`;
  L.mesh.visible = true;
  if (L.off === at) return;
  L.off = at;
  wolkFill(L.im.data, cl, mask, off, W.rows);
  L.g.putImageData(L.im, 0, 0); L.tex.needsUpdate = true;
}
/** A room's `ani`s from now: each on its panel, round and round (DialogueView-like, drawn as they change). */
function panoLoops(v, loops) {
  const L = loopLayer(v);
  if (!L) return;
  const t0 = performance.now();
  L.list = (loops ?? []).map((l) => ({ ...l, t0 })); L.sig = null;
  L.mesh.visible = L.list.length > 0;
  if (!L.list.length) { L.g.clearRect(0, 0, L.canvas.width, L.canvas.height); L.tex.needsUpdate = true; }
}
/** The frame an `ani` shows at `t` (web/app.js animFrame): once through (end E), last frame first unless `!`; else
 *  round again -- after a pause with W (`R`: its seconds, else half a second more than one plus half of them); mode
 *  Z a random frame each step, P back and forth. */
function loopFrame(l, a, t) {
  const n = a.files.length, ms = Math.max(1, a.ticks || 5) * TICK_MS, order = (k) => (l.back ? n - 1 - k : k);
  const step = Math.max(0, Math.floor((t - l.t0) / ms));
  if (a.end === 'E') return order(Math.min(n - 1, step));
  if (a.mode === 'Z') { const x = Math.sin((step + 1) * 12.9898 + n * 78.233) * 43758.5453; return Math.floor((x - Math.floor(x)) * n); }
  if (a.mode === 'P') { const k = step % Math.max(1, 2 * n - 2); return order(k < n ? k : 2 * n - 2 - k); }
  let lap = n;
  if (a.end === 'W') { const sec = a.seconds || 3; lap += Math.round((a.wait === 'R' ? sec * 1000 : 1000 + (sec * 1000) / 2) / ms); }
  return order(Math.min(n - 1, step % lap));
}
/** Each frame: the `ani`s of the panorama you are in or look into, drawn again when a frame changes. */
function tickPanoLoops(now) {
  const v = (inRoom ?? roomPeek)?.view, L = v && (v.userData.pano ? panoLayers(v).loops : v.userData.loops);
  if (!L?.list?.length) return;
  const frames = L.list.map((l) => { const a = scenes.anims[l.stem]; return a ? loopFrame(l, a, now) : -1; }), sig = frames.join();
  if (sig === L.sig) return;
  L.sig = sig;
  L.g.clearRect(0, 0, L.canvas.width, L.canvas.height);
  L.list.forEach((l, i) => { const a = scenes.anims[l.stem], im = roomArt.anims.get(l.stem)?.[frames[i]]; if (im) L.g.drawImage(im, a.x + l.dx, a.y - ROOM_VIEW.row0); });
  L.tex.needsUpdate = true;
}

/** What a click in a room says (`#` its line breaks), on the picture as the original prints it -- each line centred,
 *  10 pixels apart, the block on row 126 (web/app.js, 0EC8:20C1, 216E) -- in front of its layers; till the next click.
 *  null: none. */
let roomText = null;                     // the room view whose text is shown
// (the original's typos in what a room says, put right -- the user's)
const ROOM_TEXT = { 'Dies sie die Ruinen.': 'Dies sind die Ruinen.' };
// (a room's text gone by itself after a while -- the user's: "Dies ist der Flowershop." stood till the next click -- and
// the clicks counted with it: the next click on the place a first again, its name said again (`if cnt1`), not in)
const ROOM_SAY_MS = 4000;
let roomSayTimer = null;
function roomSay(text) {
  session.clear(roomSayTimer); roomSayTimer = null;
  if (text) {
    const run = roomRun;
    roomSayTimer = session.timeout(() => { roomSayTimer = null; if (!inRoom) return; roomSay(null); if (run === roomRun) { run.clicks = null; run.po = null; } }, ROOM_SAY_MS);
  }
  if (text) text = ROOM_TEXT[String(text).trim()] ?? text;
  const shown = roomText?.userData.textMesh;
  if (shown) shown.visible = false;
  roomText = null;
  const view = inRoom?.view, pic = view?.userData.picture, font = scenes.font, sheet = talk.sheets.white;
  if (text && view?.userData.pano && font && sheet) {
    // (a panorama's: straight, on a panel as the conversation's (panoFlat) -- the screen's 320 pixels, rows 32..143 --
    // the text centred, as a box room's)
    const S = 4, f = panoFlat(view, 0.08);
    let m = view.userData.panoText;
    if (!m) {
      const c = document.createElement('canvas'); c.width = 320 * S; c.height = ROOM_VIEW.rows * S;
      const tex = canvasTexture(c, { mag: 'nearest' });
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, side: THREE.DoubleSide });
      m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.renderOrder = 9; m.userData.canvas = c;
      scene.add(m); view.userData.panoText = m;
    }
    const c = m.userData.canvas, g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
    const lines = wrapText(font, String(text).replace(/#/g, '\n'), 300).slice(0, 6);
    lines.forEach((line, k) => drawText(g, font, sheet, line, Math.round(160 - widthOf(font, line) / 2), 122 - 5 * (lines.length - 1) + 10 * k - 32));
    m.material.map.needsUpdate = true;
    m.scale.set((f.row * 320) / ROOM_VIEW.aspect, f.row * ROOM_VIEW.rows, 1);   // (a pixel `aspect` times as high as wide)
    m.position.copy(f.at(f.top - (f.row * ROOM_VIEW.rows) / 2)); m.quaternion.copy(f.q);
    m.visible = true; view.userData.textMesh = m; roomText = view;
    return;
  }
  if (!text || !pic || !font || !sheet) return;
  let m = view.userData.textMesh;
  if (!m) {
    const S = 4, c = document.createElement('canvas'); c.width = pic.width * S; c.height = 112 * S;
    const tex = canvasTexture(c, { mag: 'nearest' });
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
    m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    // (in front of the nearest layer, as large as covers the picture seen from where you come in)
    const d = pic.front - 0.05, k = d / pic.back, l = pic.X(0) * k, r = pic.X(pic.width) * k, t = pic.Y(32) * k, b = pic.Y(144) * k;
    m.position.set((l + r) / 2, (t + b) / 2, -d); m.scale.set(r - l, t - b, 1);
    m.userData.canvas = c; view.add(m); view.userData.textMesh = m;
  }
  const c = m.userData.canvas, g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.setTransform(4, 0, 0, 4, 0, 0);
  const lines = wrapText(font, String(text).replace(/#/g, '\n'), 300).slice(0, 6);
  lines.forEach((line, k) => drawText(g, font, sheet, line, Math.round(pic.width / 2 - widthOf(font, line) / 2), 122 - 5 * (lines.length - 1) + 10 * k - 32));
  m.material.map.needsUpdate = true; m.visible = true;
  roomText = view;
}

// Desktop: drag to look, click to step, keys.
let yaw = 0; let pitch = 0; let dragged = false; let down = null;
let hover = null;                       // the pointer over the canvas (NDC), or null
// (a spell -- the fade to black, the stars, the fade back; the hospital: no clicks, keys or wheel at all -- not a step, a
// turn, a door, a skip -- but Escape and the menu it opens, the user's: BODY.busy. First, before every other handler)
// (but the hospital's Mr. Med while he talks, BODY.talk: his answers clicked -- blocked, the talk never ended, the
// Krankenstation never came, all black, the user's)
// (a key let go not: Z's the watch's going -- held into the stars, it stayed after them, the user's; a release starts nothing)
const spellBlocks = (e) => BODY.busy && !BODY.talk && !menuOpen() && e.type !== 'keyup' && !(e.type === 'keydown' && e.key === 'Escape');
// (and while the page still loads -- this module's own `await`s, the pictures, the corridors: the handlers below reach
// functions defined further down, not there yet -- bundled, a key let go or the window left meanwhile was "JL is not a
// function", hideWatch, the user's: no input of any kind till its last line has run, `pageUp`)
let pageUp = false;
for (const type of ['pointerdown', 'pointerup', 'pointermove', 'click', 'keydown', 'keyup', 'wheel', 'contextmenu', 'blur']) addEventListener(type, (e) => { if (!pageUp || spellBlocks(e)) { e.stopImmediatePropagation(); if (e.cancelable && pageUp) e.preventDefault(); } }, { capture: true, passive: false });
renderer.domElement.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; dragged = false; });
// (the game room's screen: the pointer the game's -- pressed on it, no look round and no room click; moved, released --
// vr/gameroom.js)
const gameRay = (e) => { ray.setFromCamera(ndcOf(e), camera); return ray; };
// (the right button the game's too -- the Schatten turns its piece with it, pressed alone or with the left held: a
// press with another one held comes as a pointermove, so it is followed by `buttons`; the browser's menu not shown)
const gameRight = (e) => (inRoom?.games && inRoom.state === 'in' && !menuOpen() && !renderer.xr.isPresenting
  && gameRoom?.right(gameRay(e), Boolean(e.buttons & 2)));
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!inRoom?.games || inRoom.state !== 'in' || menuOpen() || renderer.xr.isPresenting || watchOn()) return;
  if (e.button === 2) { if (gameRight(e)) { e.stopImmediatePropagation(); down = null; } return; }
  if (e.button !== 0) return;
  if (gameRoom?.down(gameRay(e))) { e.stopImmediatePropagation(); down = null; }
}, true);
renderer.domElement.addEventListener('contextmenu', (e) => { if (inRoom?.games) e.preventDefault(); });
addEventListener('pointermove', (e) => { if (e.target === renderer.domElement && inRoom?.games && gameRoom?.running && !renderer.xr.isPresenting) { gameRoom.move(gameRay(e)); gameRight(e); } });
addEventListener('pointerup', (e) => {
  if (e.target === gameRoom?.canvas || !inRoom?.games) return;
  if (e.button === 2) { if (gameRight(e)) e.stopImmediatePropagation(); return; }
  if (gameRoom?.up(gameRay(e))) e.stopImmediatePropagation();
}, true);
// (the watch shown -- Z held: a press on its button the button's; any other the view's to drag round, its click
// nothing -- no step, no zone, no door: the user's)
addEventListener('pointerdown', (e) => {
  if (!watchOn()) return;
  ray.setFromCamera(ndcOf(e), camera);
  if (watchButtonAt(ray)) { e.stopImmediatePropagation(); down = null; watchSkip(); }
}, true);
addEventListener('pointerup', (e) => { if (watchOn() && !dragged) down = null; }, true);
// (Optionen's Tastenbelegung -- the user's, 2026-12-31: each action its keys, fixed (two for some: W or the arrow), and
// one controller input to assign -- chosen by pressing it, kept in the browser; Standard puts them back. Escape always
// the menu, the digits a conversation's answers)
const KEY_ACTIONS = [
  ['forward', 'Schritt vor', ['w', 'ArrowUp']], ['back', 'Schritt zurück', ['s', 'ArrowDown']],
  ['left', 'Schritt nach links', ['a', null]], ['right', 'Schritt nach rechts', ['d', null]],
  ['turnLeft', '45° nach links drehen', ['q', 'ArrowLeft']], ['turnRight', '45° nach rechts drehen', ['e', 'ArrowRight']],
  ['reset', 'Kamera zurücksetzen', ['r', null]], ['notebook', 'Notizbuch', ['n', null]], ['watch', 'Uhr (gedrückt halten)', ['z', null]],
];
const keyName = (k) => (k.length === 1 ? k.toLowerCase() : k);   // (a letter as typed, Shift or not)
const BIND = Object.fromEntries(KEY_ACTIONS.map(([a, , k]) => [a, k]));
/** Whether the key event is one of `action`'s keys. */
const isKey = (e, action) => e.action === action || (BIND[action]?.includes(keyName(e.key)) ?? false);   // (e.action: a controller's or gamepad's button as the action itself -- pollPads)
/** A key's name in the game's font: a letter in capitals, the others by their German names. */
const keyLabel = (k) => (k == null ? '-' : { ' ': 'Leertaste', Enter: 'Enter', Backspace: 'Rück', Delete: 'Entf', Home: 'Pos1', End: 'Ende', PageUp: 'Bild hoch', PageDown: 'Bild runter', Insert: 'Einfg',
  ArrowUp: 'Pfeil hoch', ArrowDown: 'Pfeil runter', ArrowLeft: 'Pfeil links', ArrowRight: 'Pfeil rechts' }[k] ?? (k.length === 1 ? k.toUpperCase() : k));
addEventListener('keyup', (e) => { if (isKey(e, 'watch')) hideWatch(); });
addEventListener('blur', () => hideWatch());   // (the key let go elsewhere: no keyup here)
addEventListener('pointerup', (e) => {
  if (down && notebook.open && !menuOpen()) { down = null; return; }   // (the Notizbuch open: no click through it)
  if (down && !dragged && !renderer.xr.isPresenting && menuOpen()) { ray.setFromCamera(ndcOf(e), camera); if (DESK.was) { const r = crtRay(ray); if (r) menuClick(r); } else menuClick(ray); down = null; return; }   // (the start's menu: its lines only)
  if (down && !dragged && !renderer.xr.isPresenting && talk.mesh.visible) { ray.setFromCamera(ndcOf(e), camera); talkClick(ray); down = null; return; }   // (talking: its choices only)
  // (in the lift -- the Erlebniswelt's too -- its panel first: a walker outside its open door not clicked through it)
  if (down && !dragged && !renderer.xr.isPresenting && inLift) { ray.setFromCamera(ndcOf(e), camera); liftClick(ray); down = null; return; }
  if (down && !dragged && !renderer.xr.isPresenting && walkers && !inRoom) { ray.setFromCamera(ndcOf(e), camera); const w = walkers.hit(ray, nextTo); if (w) { startTalk(w); down = null; return; } }   // (a walker: its conversation)
  if (down && !dragged && !renderer.xr.isPresenting && inRoom) { ray.setFromCamera(ndcOf(e), camera); roomClick(ray); down = null;
    // (the pointer as the click left it -- `po v` after a first click: the arrow at once, not after a move, the user's)
    renderer.domElement.dispatchEvent(new PointerEvent('pointermove', { clientX: e.clientX, clientY: e.clientY, bubbles: true }));
    return; }   // (in a room: its door, its picture)
  if (down && !dragged && !renderer.xr.isPresenting && doorBusy()) { down = null; return; }   // (a door opening: no click)
  if (down && !dragged && !renderer.xr.isPresenting) {
    const th = terminalAt(ndcOf(e));
    if (!th) { ray.setFromCamera(ndcOf(e), camera); const sm = snackOnRay(); if (sm) { useSnack(sm); down = null; return; } }   // (a snack machine: its card -- and the press over, else no more hovering)
    ray.setFromCamera(ndcOf(e), camera);
    const door = th ? null : doorAt(ray, ndcOf(e))?.door;
    const st = door || th ? null : stairAt(ndcOf(e));
    ray.setFromCamera(ndcOf(e), camera);
    const obj = th || door || st ? null : wallObjectAt(ray);
    if (th) useTerminal(th);
    else if (door) openDoor(door);
    else if (st) takeStairs(st);
    else if (obj) objectSay(obj);   // (what it is: its record's words -- corri01.dsc, the user's)
    else {
      const pt = floorAt(ndcOf(e));
      if (pt) step(stepToward(pt));
    }
  }
  down = null;
});
/** A corridor object's words when clicked: its record's script (corri01.dsc, scenes.json corridor.records) where it
 *  is only that -- `wr c 45 <text>`, the question mark its pointer (`_BLUM5`: "Eine Spontifex rankulus"); the others
 *  (doors, stairs, the lift, the snack machine, the info terminal) have clicks of their own. Else null. */
const RECORD_TEXT = { 'Ein Oskar für gutes Gamedesign': 'Ein Oskar für gute 3D-Portierung' };   // (gmod01's _OSKAR: the user's)
const recordText = (i) => { const r = records[i], m = /^\s*wr\s+c\s+\d+\s+([^^]*)$/i.exec(r?.script ?? ''); return m ? RECORD_TEXT[m[1].trim()] ?? m[1].trim() : null; };
// (whatever its pointer: gmod01's `_ISCHE`, "Echt Jugendstil", has the arrow (N) -- clicked, the original says it all the
// same; in VR the question mark over all of them -- the user's)
/** The object in your cell a ray meets, if it has words to say: { d, rec, text, dir } (dir: toward it), or null --
 *  the object itself, not its wall (the user's); only in the cell you stand in, as everything. */
function wallObjectAt(r) {
  const p = poseOf(here);
  if (!p || inRoom) return null;
  const hit = r.intersectObjects(objectPicks.filter((g) => g.userData.wallObject.cell === here), true)[0];
  if (!hit) return bedAt(r, p);
  let g = hit.object; while (g && !g.userData.wallObject) g = g.parent;
  const { d, rec } = g.userData.wallObject, text = recordText(rec);
  return text ? { d, rec, text, object: g, distance: hit.distance } : null;
}
/** A walker may be clicked: within TALK_REACH of your cell's middle, where it is now (the user's, 2026-12-23: the diagonal
 *  cells' too -- one coming round a junction's corner seen there, not clickable till it turned). The original's: in your
 *  cell or the next (docs/format.md, LABER) -- a cell 8 m (the kit's, vr/corridorkit.js; along a ring a little more,
 *  8.12 m middle to middle): the next's far end 12 m off, so as far, the one after it not; the diagonal's from its near
 *  corner, 5.7 m, to past its middle, 11.3 m. `cell` its cell (not in one: no), `at` its feet. */
const TALK_REACH = 12;   // m
const nextTo = (cell, at) => { if (!cell || !here || !at) return false; const p = poseOf(here); return Boolean(p) && Math.hypot(at.x - p.x, at.z - p.z) <= TALK_REACH; };
// (the game's pointers, twice their pixels -- the user's; sharp, as web/app.js gameCursor: their points with them --
// the speech bubble (LABER) over a walker, the question mark (FRAGEZEI) over what a room's picture or a corridor object
// says, the arrow forward (VORWARTS) over a door -- one click opens it (the user's))
const gameCursors = {}, cursorPics = {};
for (const name of ['LABER', 'FRAGEZEI', 'VORWARTS', 'GRABSCH', 'NORMAL', 'UMDREHEN', 'DREHRECH', 'DREHLINK']) {
  const SCALE = 2, hot = scenes.pointerHot?.[name] ?? [0, 0];
  gameCursors[name] = 'pointer';
  loadImage(`../assets/game/${scenes.pointers?.[name]}`).then((im) => {
    const c = document.createElement('canvas'); c.width = im.width * SCALE; c.height = im.height * SCALE;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, c.width, c.height);
    const [hx, hy] = hot.map((v) => v * SCALE + Math.floor(SCALE / 2));
    gameCursors[name] = `url(${c.toDataURL('image/png')}) ${hx} ${hy}, pointer`;
    cursorPics[name] = { canvas: c, hot: [hx, hy] };   // (the headset's pointer at the laser's end: laserPointer)
  }).catch(() => {});
}
renderer.domElement.addEventListener('pointermove', (e) => { hover = ndcOf(e); updateCursor(); });
/** The pointer's look for what is under it (`hover`): on every move of the mouse, and when a walker comes under it or
 *  leaves while it is still (tickWalkerCursor). */
let cursorOnWalker = false;
/** A zone's `def` letter's pointer, as ROCK.EXE picks it (0EC8:0C10; docs/format.md "Pointers and keys"): N (and @)
 *  NORMAL -- in a room and the lift the original's arrow wherever no other, not the system's (the user's, 2026-12-23: the
 *  Wasserplattform, all N and one U, showed none of the game's) --, U UMDREHEN, R/L DREHRECH/DREHLINK. */
const POINTER_OF = { V: 'VORWARTS', R: 'DREHRECH', L: 'DREHLINK', N: 'NORMAL', '@': 'NORMAL', F: 'FRAGEZEI', G: 'GRABSCH', S: 'LABER', U: 'UMDREHEN' };
function updateCursor() {
  if (!hover) return;
  // (a spell -- the stars of a warning, the hospital: the dark, nothing to point at -- the plain pointer, the user's)
  if (BODY.busy && !BODY.talk) { renderer.domElement.style.cursor = ''; return; }
  // (over a walker: the original's speech bubble, LABER -- its point at 7/14)
  ray.setFromCamera(hover, camera);
  if (watchOn()) { const on = watchButtonAt(ray); drawWatchButton(on); renderer.domElement.style.cursor = on ? 'pointer' : ''; return; }   // (the watch's button lit, pointed at)
  if (menuOpen() && DESK.was) { const r = crtRay(ray); renderer.domElement.style.cursor = r && menuHover(r) ? 'pointer' : ''; if (!r && menu.hover !== -1) { menu.hover = -1; drawMenu(); } return; }   // (?desk: through the screen)
  if (menuOpen()) { renderer.domElement.style.cursor = menuHover(ray) ? 'pointer' : ''; return; }
  if (talk.mesh.visible) { talk.hover(ray); renderer.domElement.style.cursor = talk.rowAt(ray) >= 0 ? 'pointer' : ''; return; }
  // (the game room's back wall: no cursor of ours -- the game's own pointer, drawn where the ray is: vr/gameroom.js)
  if (inRoom?.games && gameRoom?.running && gameRoom.onScreen(ray)) { gameRoom.move(ray); renderer.domElement.style.cursor = gameRoom.inGame ? 'none' : ''; return; }   // (outside the game's window ours -- the game told first: where it takes the pointer)
  // (in the lift: its zones' pointers, the script's `def` -- the six buttons and the card reader the hand (the user's),
  // the screens' own as they open: the hand over Telefon's arrows, the question mark over its list)
  if (inLift) { const z = liftZone(ray);
    renderer.domElement.style.cursor = gameCursors[POINTER_OF[z?.letter]] ?? gameCursors.NORMAL; return; }
  const onWalker = walkers && !inRoom && !talk.mesh.visible && walkers.hit(ray, nextTo);
  cursorOnWalker = Boolean(onWalker);
  const inZone0 = inRoom && !stepsPlaying && !onAtriumDeck(ray) && liveZone(roomZone(ray)), inZone = inZone0 && inRoom.view?.userData.atrium ? { ...inZone0, letter: roomRun.po?.zone === inZone0.zone ? 'V' : 'F' } : inZone0 && subWay(inZone0.zone) ? { ...inZone0, letter: roomRun.clicks?.zone === inZone0.zone && roomRun.clicks.n >= 1 ? 'V' : 'F' } : inZone0, door = !inRoom && doorAt(ray, hover), inDoor = inRoom && !stepsPlaying && (roomDoorAt(ray) || liftDoorAt(ray) || onAtriumDeck(ray));   // (the arrow over the landing's deck only, as the corridor's floor)
  const obj = !inRoom && !onWalker && !door && !doorBusy() && wallObjectAt(ray);   // (a corridor object with words: the question mark)
  const sm = !inRoom && !onWalker && !door && !obj && snackOnRay(), part = sm && snackPartText(sm);   // (its screen, its dispenser)
  ray.setFromCamera(hover, camera);
  // (the arrow forward: a door's bell, the stairs, the floor a step goes to -- the user's)
  const onPlan = !inRoom && !onWalker && terminalAt(hover)?.object.userData.terminal.plan;   // (a terminal's plan: the question mark, as infoterm.par's `f`)
  const go = !inRoom && !onWalker && !obj && !sm && !onPlan && !doorBusy() && (stairAt(hover) || floorAt(hover));
  renderer.domElement.style.cursor = onWalker || inZone?.letter === 'S' ? gameCursors.LABER : inZone?.letter === 'F' || obj || part || onPlan ? gameCursors.FRAGEZEI
    : inZone?.letter === 'G' ? gameCursors.GRABSCH : inZone?.letter === 'V' ? gameCursors.VORWARTS
    : door || inDoor || go ? gameCursors.VORWARTS : sm ? 'pointer'
    : inZone && POINTER_OF[inZone.letter] ? gameCursors[POINTER_OF[inZone.letter]]
    : inRoom?.state === 'in' && !inRoom.games ? gameCursors.NORMAL : '';   // (in a room: the original's arrow wherever no other)
}
renderer.domElement.addEventListener('pointerleave', () => { hover = null; });
/** Each frame, the mouse held still in the corridor: whether a walker it may talk to (nextTo) came under it or left --
 *  the speech bubble then, or what was there before; walkers only (a few planes), the rest only then (updateCursor).
 *  Before, it changed only as the mouse moved: one walking under a still pointer showed none -- the user's, 2026-12-22. */
function tickWalkerCursor() {
  if (!hover || !walkers || inRoom || inLift || talk.mesh.visible || BODY.busy || watchOn() || menuOpen() || renderer.xr.isPresenting) return;
  ray.setFromCamera(hover, camera);
  if (Boolean(walkers.hit(ray, nextTo)) !== cursorOnWalker) updateCursor();
}
addEventListener('pointermove', (e) => {
  if (!down || renderer.xr.isPresenting || introJob) return;   // (the intro: the camera its own)
  const dx = e.clientX - down.x; const dy = e.clientY - down.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) dragged = true;
  yaw -= e.movementX * 0.004;
  pitch = Math.max(-1.3, Math.min(1.3, pitch - e.movementY * 0.004));
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
});
let gamePanel = null;                    // (the game state's panel: below, once the page is up)
function onKey(e) {
  if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;   // (typing in a field: not a step)
  if (inRoom?.games && !menuOpen() && gameRoom?.key(e)) return;   // (the game room: its keys, and a running game's all its own)
  // (the Notizbuch open: every key its own, ESC closing it -- its text then the game's, as the original wrote its file)
  if (notebook.open) { e.preventDefault(); if (notebook.key(e) === 'close') notes = notebook.hide(); return; }
  if (menuOpen() && menu.page === 'keys' && menu.rebind) { e.preventDefault(); if (e.key === 'Delete') setPadBind(menu.rebind, null); menu.rebind = null; drawMenu(); return; }   // (Tastenbelegung, a controller input waited for: Entf empties the slot, any other key gives up)
  if (e.key === 'Escape' && menuOpen() && menu.page === 'keys') { showOptions(menu.optionsFrom ?? 'start'); return; }
  // (Escape: the menu in the game, again to close it -- the user's; the start's stays till you choose)
  if (e.key === 'Escape') { if (menuOpen()) { if (menu.page === 'achievements' || menu.page === 'options') showMenu(menu.from); else if (menu.page === 'wipe') showMenu('options', menu.optionsFrom ?? 'start'); else if (menu.page === 'error') showMenu(menu.errorFrom ?? 'start'); else if (menu.page === 'leave') showMenu('game'); else if (menu.page === 'game') closeMenu(); } else if (!introJob || introJob.t0) openMenu('game'); return; }   // (the intro begun too -- not the start's menu's sea)
  if (menuOpen() && menu.page === 'achievements' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { scrollAchievements(e.key === 'ArrowUp' ? -0.5 : 0.5); return; }
  if (menuOpen()) return;   // (the menu open: the game waits)
  // (a conversation asking a line to type -- your name for Max, the Silizian's code word: the keys its, no step, no
  // watch, Escape still the menu; Enter says it -- vr/dialogue.js type)
  if (talk.mesh.visible && talk.asking && !e.ctrlKey && !e.altKey && !e.metaKey) {
    const r = talk.type(e.key);
    if (r) { e.preventDefault(); if (r === 'end') endTalk(); }
    return;
  }
  // (a conversation's answers by their number, 1 the top one -- as a click on it; the digits nothing else's while
  // talking, the user's)
  if (talk.mesh.visible && /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
    e.preventDefault(); if (!e.repeat && talk.answerKey(Number(e.key)) === 'end') endTalk(); return;
  }
  // (the keyboard the room's -- `keyena 0`, the Kapelle's organ, the music shop: a character typed goes to its script, no
  // step, no watch (Z is a note), Escape still the menu: vr/roomscript.js key -- the user's)
  if (inRoom && roomRun?.keysOwn && !talk.mesh.visible && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
    e.preventDefault(); const room = roomRun.room; roomOutcome(roomRun.key(e.key)); playNote(room, e.key); return;
  }
  if (watchOn()) return;   // (the watch shown: Z held -- nothing else meanwhile)
  // (N: the Notizbuch -- wherever the game takes keys, as the original's 026E:0975 / 05FD:0B64: not where the room has
  // them (above), nor in the intro, a spell, a door or a fade)
  if (isKey(e, 'notebook') && !e.ctrlKey && !e.altKey && !e.metaKey && !e.repeat && !introJob && !BODY.busy && !BODY.finale && !endCard && !(inRoom && inRoom.state !== 'in') && !doorBusy()) {
    e.preventDefault(); notebook.show(notesNow(), camera); return;
  }
  // (in the lift, the Telefonbuch's keypad up (`elo1` 1): digits, Backspace and Enter as clicks on its keys -- 0..9,
  // delete, dial: zone 12's `xywaehlen`, vr/liftscreen.js liftCommand -- the user's; the original's own typing,
  // 0EC8:0D66, not ported)
  // (only with the keypad itself up: `elo1` 1 is also the tower's, the window open on E10..24 -- there Enter dialled
  // nothing instead of riding, the user's)
  const padUp = () => { const dir = [...(liftRun?.eng?.trace ?? [])].reverse().find((t) => t.at?.dir)?.at.dir; return Boolean(dir?.keypad && dir.mode === 3); };
  if (inLift && !talk.mesh.visible && !e.ctrlKey && !e.altKey && !e.metaKey && Number(liftRun?.eng?.state?.get('elo1')) === 1 && Number(liftRun?.eng?.state?.get('tom')) !== 3 && padUp()) {
    const k = /^[0-9]$/.test(e.key) ? Number(e.key) : e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'dial' : null;
    if (k !== null) {
      e.preventDefault();
      if (e.repeat && k === 'dial') return;
      const at = k === 'del' ? [163, 66] : k === 'dial' ? [163, 79] : k <= 3 ? [163 + 15 * k, 54] : k <= 6 ? [178 + 15 * (k - 4), 66] : [178 + 15 * (k - 7), 79];
      liftPress({ zone: 12, x: at[0], y: at[1] });
      return;
    }
  }
  // (in the lift: Page Up, Page Down, Enter its script's -- liftKey)
  const liftKeyOf = { PageUp: 'ekc:i', PageDown: 'ekc:q', Enter: '\r' }[e.key];
  if (inLift && liftKeyOf && !talk.mesh.visible && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); if (!e.repeat || e.key !== 'Enter') liftKey(liftKeyOf); return; }
  if (isKey(e, 'watch') && !e.repeat && !introJob && !e.ctrlKey) { showWatch(); return; }
  // (the page's own tools behind Ctrl -- the plain keys the game's and moving's (the user's); not N, T, W: Ctrl with
  // those the browser's, a new window, a tab, the tab closed)
  if (e.ctrlKey && !e.altKey && !e.metaKey) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const tool = {
      g: () => gamePanel?.toggle(),                        // (the game state's panel: vr/gamestate.js)
      f: () => { hud.hidden = !hud.hidden; },              // (the panel at the top left: hidden at first -- the user's)
      p: () => stepPalette(1), o: () => stepPalette(-1),
      ...(pickDoor() ? { m: () => pickRoom(1) } : {}),   // (at the demo floor's picking doors: pickRoom -- the next only, Ctrl+N the browser's)
    }[k] ?? (FREE[k] ? () => freeMove(...FREE[k]) : null);   // (the camera alone, off the cells: U/H/J/K)
    if (tool) { e.preventDefault(); tool(); }
    return;
  }
  // (in the lift: W at its doors as a click on them -- the card still in it: liftDoorSay, the user's)
  if (inLift && isKey(e, 'forward')) {
    liftDoorSay(new THREE.Raycaster(camera.getWorldPosition(new THREE.Vector3()), camera.getWorldDirection(new THREE.Vector3())));
    return;
  }
  // (in the Erlebniswelt: from place to place on its landing -- atriumStep)
  if (inRoom?.view?.userData.atrium && ['forward', 'back', 'left', 'right'].some((a) => isKey(e, a))) {
    if (atriumBusy()) return;
    const t = atriumStep(isKey(e, 'forward') ? 1 : isKey(e, 'back') ? -1 : 0, isKey(e, 'right') ? 1 : isKey(e, 'left') ? -1 : 0);
    if (t) atriumGo(t);
    return;
  }
  if (isKey(e, 'forward')) { const st = stairAhead(); if (st) takeStairs(st); else step(ahead()); }
  else if (isKey(e, 'back')) step(behind());
  else if (isKey(e, 'left')) step(beside(-1));
  else if (isKey(e, 'right')) step(beside(1));
  else if (isKey(e, 'turnLeft')) snapTurn(45);
  else if (isKey(e, 'turnRight')) snapTurn(-45);
  else if (isKey(e, 'reset') && !renderer.xr.isPresenting) { yaw = 0; pitch = 0; camera.rotation.set(0, 0, 0, 'YXZ'); camera.position.set(0, EYE, 0); }   // (the view straight, the free camera back on you)
}
addEventListener('keydown', onKey);
// (the game room: Escape VR's -- the menu, as anywhere -- not the game's (a job given up only by leaving: its door
// behind you), Ctrl+Left / Right the room's (another game), and no key the game's while the menu is open; caught
// before the games' own listeners -- the user's)
const gameKeyHeld = (e) => inRoom?.games && gameRoom?.running && (e.key === 'Escape' || menuOpen() || (e.ctrlKey && /^Arrow(Left|Right|Up|Down)$/.test(e.key)));   // (and Ctrl+arrows: the room's, the next game or round -- not an arrow of the game's)
addEventListener('keydown', (e) => { if (gameKeyHeld(e)) { e.stopImmediatePropagation(); onKey(e); } }, true);
addEventListener('keyup', (e) => { if (gameKeyHeld(e)) e.stopImmediatePropagation(); }, true);

// VR: a ray from each controller; the trigger steps one cell where it points.
const pointers = [];
let lastHand = 0;                        // the controller that last pointed or pulled
/** The ray (`ray`) along a controller's pointer -- only set, no matrix made (several times a frame in a headset). */
const ctlRot = new THREE.Matrix4();
const aimController = (ctl) => {
  ctlRot.extractRotation(ctl.matrixWorld);
  ray.ray.origin.setFromMatrixPosition(ctl.matrixWorld);
  ray.ray.direction.set(0, 0, -1).applyMatrix4(ctlRot);
};
/** ... and the floor it meets, if any (aimController's ray). */
const controllerRay = (ctl) => { aimController(ctl); return ray.intersectObjects(floors)[0]; };
const controllerStair = (ctl) => { aimController(ctl); return stairOnRay(); };   // (the ray set, the flight on it)
// (the laser ends where it meets the first thing seen, the game's pointer there -- the user's, 2026-12-31: as the desktop's
// cursor, the original's pictures by what a click would do (updateCursor's rules, on the controller's ray): the arrow
// forward over a door, the stairs, the floor a step goes to; the speech bubble over a walker; the question mark over
// what says something; the hand to take; the plain arrow elsewhere -- the menus, a conversation, the keyboard too, they
// light up themselves. Its point on the spot, the picture facing you, as large to the eye wherever; the other hand's
// laser its full length)
const LASER = { len: 8, size: 0.06 };   // (size: the picture's height a metre away, m)
const laserRay = new THREE.Raycaster(); laserRay.params.Line.threshold = 0.001; laserRay.params.Points.threshold = 0.001;
laserRay.far = LASER.len;   // (only as far as the laser: a mesh further off skipped on its bounding sphere -- every visible one tested to its triangles, the whole corridor down the ray, was the frame's biggest cost of ours)
// (a picture from the start, a blank one: its program as it will be drawn, built in the warm-up -- given its first at the
// first use in a headset, it was built then)
const laserMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: Object.assign(new THREE.DataTexture(new Uint8Array(4), 1, 1), { needsUpdate: true }), depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
laserMark.renderOrder = 1e9 + 4; laserMark.layers.set(HUD_LAYER); laserMark.visible = false; laserMark.frustumCulled = false; scene.add(laserMark);
const laserTex = new Map();
/** What a click with the controller would do now, as the desktop's cursor tells it: a pointer's name, or null (none:
 *  the game's own drawn on its screen, a spell's dark). `ray` aimed already. */
function laserKind() {
  if (BODY.busy && !BODY.talk) return null;
  if (vkb?.visible && vkb.on(ray)) return 'NORMAL';
  if (DESK.was || menuOpen() || talk.mesh.visible || notebook.open || watchOn()) return 'NORMAL';
  if (inRoom?.games && gameRoom?.running && gameRoom.onScreen(ray) && gameRoom.inGame) return null;
  if (inLift) { const z = liftZone(ray); return POINTER_OF[z?.letter] ?? 'NORMAL'; }
  if (walkers && !inRoom && walkers.hit(ray, nextTo)) return 'LABER';
  if (inRoom) {
    const z0 = !stepsPlaying && !onAtriumDeck(ray) && liveZone(roomZone(ray));
    const z = z0 && inRoom.view?.userData.atrium ? { ...z0, letter: roomRun.po?.zone === z0.zone ? 'V' : 'F' }
      : z0 && subWay(z0.zone) ? { ...z0, letter: roomRun.clicks?.zone === z0.zone && roomRun.clicks.n >= 1 ? 'V' : 'F' } : z0;
    if (z?.letter === 'S') return 'LABER';
    if (z?.letter === 'F') return 'FRAGEZEI';
    if (z?.letter === 'G') return 'GRABSCH';
    if (z?.letter === 'V') return 'VORWARTS';
    if (!stepsPlaying && (roomDoorAt(ray) || liftDoorAt(ray) || onAtriumDeck(ray))) return 'VORWARTS';
    return POINTER_OF[z?.letter] ?? 'NORMAL';
  }
  if (doorBusy()) return 'NORMAL';
  const th = terminalOnRay(); if (th) return th.object.userData.terminal.plan ? 'FRAGEZEI' : 'NORMAL';
  const sm = snackOnRay(); if (sm) return snackPartText(sm) ? 'FRAGEZEI' : 'NORMAL';
  if (doorAt(ray)?.door || stairOnRay()) return 'VORWARTS';
  if (wallObjectAt(ray)) return 'FRAGEZEI';
  if (ray.intersectObjects(floors)[0]) return 'VORWARTS';
  return 'NORMAL';
}
/** What the headset draws now, for the lasers to stop at -- at the desk the desk alone -- not what is hidden, the sky's
 *  sphere, what hangs on your head, a laser: made once a frame. */
const laserList = [];
function laserTargets() {
  laserList.length = 0;
  laserRay.layers.mask = DESK.was ? 1 << DESK_LAYER : camera.layers.mask & ~(1 << HUD_LAYER);
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.parent === camera || o.parent?.parent === camera) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || m.visible === false || (m.depthWrite === false && o.renderOrder < 0)) return;
    laserList.push(o);
  });
}
/** Where the ray (`ray`, aimed) first meets one of them: its distance, or null. */
// (nearest first: the meshes by where the ray enters their bounding sphere, each tested to its triangles only while it
// could still be nearer than the best so far -- the corridor's walls behind the first one met not tested at all)
const laserCand = [], laserHits = [], laserSphere = new THREE.Sphere(), laserTmp = new THREE.Vector3();
function laserHit() {
  if (laserList.stale) { laserTargets(); laserList.stale = false; }
  laserRay.ray.copy(ray.ray); laserCand.length = 0;
  const R = laserRay.ray, far = laserRay.far;
  for (const o of laserList) {
    if (!o.layers.test(laserRay.layers)) continue;
    const g = o.geometry; if (!g) continue;
    // (a batch of cells' copies -- vr/cellbatch.js: its own bounds, round its copies; a mesh its geometry's)
    if (o.isInstancedMesh || o.isBatchedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); laserSphere.copy(o.boundingSphere); }
    else { if (!g.boundingSphere) g.computeBoundingSphere(); laserSphere.copy(g.boundingSphere); }
    laserSphere.applyMatrix4(o.matrixWorld);
    const toC = laserTmp.subVectors(laserSphere.center, R.origin), along = toC.dot(R.direction), d2 = toC.lengthSq() - along * along, r2 = laserSphere.radius * laserSphere.radius;
    if (d2 > r2) continue;
    const enter = along - Math.sqrt(r2 - d2); if (enter > far || along + Math.sqrt(r2 - d2) < 0) continue;
    laserCand.push([Math.max(0, enter), o]);
  }
  laserCand.sort((x, y) => x[0] - y[0]);
  let best = Infinity;
  for (const [enter, o] of laserCand) {
    if (enter >= best) break;
    laserHits.length = 0; o.raycast(laserRay, laserHits);
    for (const h of laserHits) if (h.distance < best) best = h.distance;
  }
  return best === Infinity ? null : best;
}
/** Where the ray (`ray`, aimed) meets what is drawn over everything -- the menu, a conversation's panel, the keyboard,
 *  the Notizbuch: its distance, or null. Those first, whatever is nearer behind them (they are drawn over it): the
 *  laser ending on them, the pointer there -- before, it went through to the wall behind, under the panel, the user's
 *  friend's, 2026-12-31. */
const overHits = [];
function overlayHit() {
  let best = null;
  const test = (o) => { if (!o?.visible) return; overHits.length = 0; ray.intersectObject(o, true, overHits); const h = overHits[0]; if (h && (best === null || h.distance < best)) best = h.distance; };
  if (menuOpen() && !DESK.was) test(menu.mesh);
  if (talk.mesh.visible) test(talk.mesh);
  if (vkb?.visible) test(vkb.mesh);
  if (notebook.open) test(notebook.mesh);
  return best;
}
function holdLaser() {
  if (!renderer.xr.isPresenting) { laserMark.visible = false; return; }
  laserList.stale = true;   // (the seen meshes listed once a frame, only if a laser is worked out: laserHit)
  let d = null;
  for (const [i, c] of pointers.entries()) {   // (both lasers to what they meet; the pointer on the one that clicks)
    if (!c.userData.line) continue;
    aimController(c);
    // (the last answer kept while the hand holds still -- 4 mm, 0.4 degrees -- and the other hand's every second frame;
    // anew every tenth regardless: a door, a walker moved into it)
    const L = c.userData.laser ??= { o: new THREE.Vector3(), dir: new THREE.Vector3(), d: null, at: -99 };
    const still = L.o.distanceToSquared(ray.ray.origin) < 1.6e-5 && L.dir.dot(ray.ray.direction) > 0.999976;
    const due = frameNo - L.at >= 10 || (!still && (i === lastHand || frameNo - L.at >= 2));
    if (due) { L.d = laserHit(); L.at = frameNo; L.o.copy(ray.ray.origin); L.dir.copy(ray.ray.direction); }
    const over = overlayHit(), di = over ?? L.d;   // (a panel over everything: there, every frame -- a few planes)
    c.userData.line.scale.z = di ?? LASER.len;
    if (i === lastHand) d = di;
  }
  const ctl = pointers[lastHand];
  if (!ctl?.userData.line || d === null) { laserMark.visible = false; return; }
  aimController(ctl);
  // (the menu's button, a conversation's answer pointed at: lit, as under the desktop's mouse -- at the desk holdDesk's)
  if (menuOpen() && !DESK.was) menuHover(ray); else if (talk.mesh.visible && !menuOpen()) talk.hover(ray);
  aimController(ctl);
  const kind = laserKind();
  aimController(ctl);   // (laserKind's own rays may have moved it)
  const pic = kind && cursorPics[kind];
  if (!pic) { laserMark.visible = false; return; }
  let t = laserTex.get(kind); if (!t) { t = canvasTexture(pic.canvas, { mag: 'nearest' }); laserTex.set(kind, t); }
  const M = laserMark.material; if (M.map !== t) { M.map = t; M.needsUpdate = true; }
  const h = LASER.size * d, w = h * pic.canvas.width / pic.canvas.height;
  laserMark.scale.set(w, h, 1);
  laserMark.center.set(pic.hot[0] / pic.canvas.width, 1 - pic.hot[1] / pic.canvas.height);   // (its point on the spot)
  laserMark.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, d * 0.995);   // (a hair before it: on the near side)
  laserMark.visible = true;
}
for (let i = 0; i < 2; i++) {
  const ctl = renderer.xr.getController(i);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]),
    new THREE.LineBasicMaterial({ color: 0xf2d16b, transparent: true, depthTest: false, depthWrite: false }));
  // (over everything: it ends at the first thing it meets anyway (holdLaser), so nothing is in front of it -- and drawn
  // after the panels drawn over the world, the menu, a conversation's: under them before, the user's friend's)
  line.renderOrder = 1e9 + 3;
  line.scale.z = LASER.len; line.layers.set(HUD_LAYER);   // (seen at the desk too: renderDesk)
  ctl.add(line); ctl.userData.line = line;
  ctl.addEventListener('selectstart', () => { lastHand = i; if (BODY.busy) return; if (inRoom?.games && inRoom.state === 'in' && !menuOpen()) { aimController(ctl); ctl.userData.game = Boolean(gameRoom?.down(ray)); } });
  // (the grip the right button on the game room's screen: the Schatten's turn)
  ctl.addEventListener('squeezestart', () => { if (BODY.busy) return; if (inRoom?.games && inRoom.state === 'in' && !menuOpen()) { aimController(ctl); gameRoom?.right(ray, true); } });
  ctl.addEventListener('squeezeend', () => { if (inRoom?.games) { aimController(ctl); gameRoom?.right(ray, false); } });
  ctl.addEventListener('selectend', () => {
    if (endCard && endCardAgain) { endCardAgain(); return; }   // (the end card: a trigger as a click -- gameEnd)
    if (BODY.busy && !menuOpen()) return;   // (a spell: nothing -- spellBlocks)
    if (vkb?.visible) { aimController(ctl); if (vkb.on(ray)) { const k = vkb.press(ray); if (k) keyFromPad(k); return; } }   // (the keyboard: its key -- a click on it never through to what is behind)
    if (ctl.userData.game) { ctl.userData.game = false; aimController(ctl); gameRoom?.up(ray); return; }   // (the game room's screen: the game's)
    if (DESK.was && introJob?.t0 && !menuOpen()) { if (!introJob.turn && performance.now() / 1000 - introJob.t0 > 1) turnIntro(); return; }   // (the desk's intro: a trigger as a click -- the turn)
    if (menuOpen()) { aimController(ctl); if (DESK.was) { const r = crtRay(ray); if (r) menuClick(r); return; } menuClick(ray); return; }   // (the start's menu -- at the desk through its screen)
    if (notebook.open) return;   // (the Notizbuch: its keys only)
    if (talk.mesh.visible) { aimController(ctl); talkClick(ray); return; }   // (talking: its choices only)
    if (inLift) { aimController(ctl); liftClick(ray); return; }   // (in the lift -- the Erlebniswelt's too -- its panel first: not a walker outside)
    if (walkers && !inRoom) { aimController(ctl); const w = walkers.hit(ray, nextTo); if (w) { startTalk(w); return; } }
    if (inRoom) { aimController(ctl); roomClick(ray); return; }   // (in a room: its door, its picture)
    if (doorBusy()) return;   // (a door opening: no click)
    aimController(ctl);
    const th = terminalOnRay();
    if (th) { useTerminal(th); return; }
    const sm = snackOnRay(); if (sm) { useSnack(sm); return; }
    const sq = doorAt(ray);   // (only the cell you stand in, a door's doorbell: doorAt)
    const door = sq?.door;
    const hit = controllerRay(ctl);
    const st = controllerStair(ctl);
    const obj = !door && !st ? wallObjectAt(ray) : null;
    if (door && (!hit || sq.distance < hit.distance)) openDoor(door);
    else if (st) takeStairs(st);
    else if (obj) objectSay(obj);   // (a corridor object: its words)
    else if (hit) step(stepToward(hit.point));
  });
  xrPad.add(ctl);
  pointers.push(ctl);
}
// (a headset's head where the screen's eye was, facing as it faced: the headset sets the camera inside the rig from its
// floor space's origin -- a Quest's where you stood as the session began, SteamVR's the play area's middle, so on the
// Steam Frame you stood metres off: behind the Pier's door, the pointers at your hands all the same -- the user's friend,
// 2026-12-31. At the session's start, once the headset has a pose (two frames drawn), and after a recentring in the
// headset's own menu (its space's `reset`): the rig turned (a reset: docs/vr-view.md) and moved, its height kept)
const XR_ALIGN = { want: null, frames: 0 };   // (want: { yaw } -- the head's way against the rig's, radians; 0 the rig's own)
/** The way the camera looks now against the rig's -z (radians, about +y): kept across an alignment. */
const yawInRig = () => { const d = rig.worldToLocal(camera.getWorldDirection(new THREE.Vector3()).add(rig.getWorldPosition(new THREE.Vector3()))); return Math.atan2(-d.x, -d.z); };
function alignHead() {
  const A = XR_ALIGN;
  if (!A.want || !renderer.xr.isPresenting || ++A.frames < 3) return;
  // (no head yet -- the headset's pose not in a session's first frames: waited for, up to ~2 s, so the height is set
  // with the rest, at the desk too -- before, skipped there till the next alignment, the Pier's -- the user's, 2027-01-01)
  if (camera.position.y <= 0.2 && A.frames < 180) return;
  const yaw = A.want.yaw ?? 0; A.want = null;
  // (the camera's pose in xrPad is the headset's in its floor space: turned so its way is `yaw` in the rig, moved so
  // it stands over the rig's origin -- and raised or lowered so the eyes are at the desktop's height, EYE, standing or
  // sitting (the user's, 2027-01-01: the Steam Frame's floor is a standing one; seated the camera sank 50 cm). Measured
  // here, at each alignment -- the reset button, a session's start, the headset's own recentring; crouching and leaning
  // still move you. No height after the wait: left as it was)
  const phi = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y, turn = yaw - phi;
  xrPad.rotation.set(0, turn, 0);
  const c = new THREE.Vector3(camera.position.x, 0, camera.position.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
  xrPad.position.set(-c.x, camera.position.y > 0.2 ? EYE - camera.position.y : xrPad.position.y, -c.z); xrPad.updateMatrixWorld(true);
}
/** In a headset: you put back on your spot, facing `yaw` against the rig's way (0: its own) -- in a few frames. */
const realign = (yaw = 0) => { if (renderer.xr.isPresenting) Object.assign(XR_ALIGN, { want: { yaw }, frames: 0 }); };
renderer.xr.addEventListener('sessionstart', () => {
  Object.assign(XR_ALIGN, { want: { yaw: introJob ? 0 : yawInRig() }, frames: 0 });   // (the way the screen looked -- the intro's flight not: at the desk then, the hall the way the rig faces)
  renderer.xr.getReferenceSpace()?.addEventListener?.('reset', () => { if (!XR_ALIGN.want) Object.assign(XR_ALIGN, { want: { yaw: yawInRig() }, frames: 0 }); });   // (a recentring: on your spot again, the way you looked)
  camera.position.set(0, 0, 0); setLens();
});
renderer.xr.addEventListener('sessionend', () => { xrPad.position.set(0, 0, 0); xrPad.rotation.set(0, 0, 0); camera.position.set(0, EYE, 0); setLens(); });

// -- where a step would land: a translucent marker on the floor ---------------
const marker = new THREE.Group();
{
  const soft = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false });
  const edge = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.125, 48), soft);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.025, 1.15, 48), edge);
  for (const m of [disc, ring]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 2; marker.add(m); }
  marker.visible = false;
  scene.add(marker);
}
/** The Erlebniswelt's places on your landing, each marked as the step marker is (pulsing as it), always -- but the one under the
 *  pointer (`hot`: the marker itself there) and the one you stand on; none anywhere else. */
const atriumMarks = [];
function placeMarks(hot) {
  const T = inRoom?.state === 'in' ? inRoom.view?.userData.atrium?.targets ?? [] : [];
  while (atriumMarks.length < T.length) { const m = marker.clone(true); m.visible = false; scene.add(m); atriumMarks.push(m); }
  const here = standPos();
  // (only those you can go to from where you stand: its two neighbours round its ring and its spoke -- E11's three --
  // atriumNear; before, every place of the floor, E11's sixteen: the user's)
  const near = atriumNear(T);   // (no set made a frame: a handful to look through)
  atriumMarks.forEach((m, i) => {
    const t = T[i];
    let go = false; for (const e of near) if (e.t === t) { go = true; break; }
    if (!t || t === hot || !go) { m.visible = false; return; }
    t.mesh.getWorldPosition(m.position); m.scale.setScalar(0.92 + 0.08 * Math.sin(performance.now() / 300));   // (pulsing as the marker -- the user's)
    m.visible = m.position.distanceTo(here) >= 1.8;
  });
}
// (the stairs' marker: an arrow, up or down, standing beside the middle wall facing you)
const arrow = new THREE.Group();
{
  const soft = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  const edge = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
  const s = new THREE.Shape();                    // (pointing up, 0.6 m tall, its middle at 0; shown 1.3 times that)
  for (const [x, y] of [[0, 0.3], [0.25, 0.02], [0.1, 0.02], [0.1, -0.3], [-0.1, -0.3], [-0.1, 0.02], [-0.25, 0.02]]) {
    if (x === 0 && y === 0.3) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  const fill = new THREE.Mesh(new THREE.ShapeGeometry(s), soft);
  const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(s.getPoints()), edge);
  const shape = new THREE.Group(); shape.add(fill, line);
  for (const m of [fill, line]) m.renderOrder = 2;
  arrow.add(shape);
  arrow.userData.shape = shape;
  arrow.visible = false;
  scene.add(arrow);
}
/** Stairs two cells lead into, the same stairs cell (E18's 60/13, from 60/12 and from 59/13): only those of the cell
 *  nearer you drawn -- the other unseen from there, the corner in between; both drawn, they cut through each other in
 *  the stairwell (the user's). */
let sharedOf = null, sharedGroups = [];   // (the grouping, made again only when the stairs are: rebuild)
function showSharedStairs() {
  if (sharedOf !== stairs) {
    const groups = new Map();
    for (const st of stairs) {
      const at = graph.cells.get(st.cell)?.doors[st.d]?.at;
      if (!at || !st.mesh) continue;
      (groups.get(at) ?? groups.set(at, []).get(at)).push(st);
    }
    sharedOf = stairs; sharedGroups = [...groups.values()];
  }
  const head = headPos(headNow);
  for (const list of sharedGroups) {
    if (list.length < 2) { list[0].mesh.visible = true; continue; }
    const far = (st) => { const p = unfoldedPoses.get(st.cell) ?? placed.get?.(st.cell); return p ? Math.hypot(p.x - head.x, p.z - head.z) : Infinity; };
    const near = list.reduce((a, b) => (far(b) < far(a) ? b : a));
    for (const st of list) st.mesh.visible = st === near;
  }
}
const stairFront = new THREE.Vector3(), stairToward = new THREE.Vector3();
/** Each 3D stairs as the original shows it (05FD:2066, its `.R` -- every kind's the same): from the corridor running
 *  past them -- straight on from the cell before them, not that cell -- their treppes (Treppe seitlich); from anywhere
 *  else (before them, head-on further off, another corridor) themselves. And only from the half of the world before
 *  its opening, the corridor's side of the plane its front lies in: from behind it, or past it at the side, nothing of
 *  it to see, so nothing of it there (empty space) -- else two stairwells cut through each other, E17's, on every floor
 *  alike (the user's). */
function showStairRooms() {
  const head = headPos(headNow);
  for (const r of stairRooms) {
    const aside = r.past.has(here);
    let facing = true;
    if (r.frame && r.front) {
      r.frame.localToWorld(stairFront.copy(r.front)); stairToward.copy(r.toward).transformDirection(r.frame.matrixWorld);
      facing = (head.x - stairFront.x) * stairToward.x + (head.z - stairFront.z) * stairToward.z > -0.05;   // (on the corridor's side: toward is out of it)
    }
    for (const o of r.real) o.visible = facing && !aside;
    for (const o of r.side) o.visible = facing && aside;
  }
}
/** The cell a step would land on now: the controller's ray in VR, the pointer on the desktop, else W's. */
function target() {
  let hit = null;
  if (renderer.xr.isPresenting) { const st = controllerStair(pointers[lastHand]); if (st) return st; hit = controllerRay(pointers[lastHand]); }
  else if (hover && !down) { const st = stairAt(hover); if (st) return st; const pt = floorAt(hover); if (pt) return stepToward(pt); }
  if (hit) return stepToward(hit.point);
  return renderer.xr.isPresenting ? null : stairAhead() || ahead();
}
const NDC_CENTER = new THREE.Vector2(0, 0), markTmp = new THREE.Vector3(), markQuat = new THREE.Quaternion();   // (showMarker's, each frame)
let marksHidden = false;   // (no marker, arrow or places' marks at all: the trailer's shots but one, the user's -- vr.hideMarks)
function showMarker() {
  // (in a lift: no marker, no arrow, no places' marks -- you leave it by its card, not a step: the user's)
  if (inLift || BODY.busy || marksHidden) { marker.visible = false; arrow.visible = false; marker.userData.cell = null; for (const m of atriumMarks) m.visible = false; return; }   // (nor in a spell: BODY.busy)   // (the Erlebniswelt's places' marks too -- placeMarks(null) shows them, the user's)
  if (!inRoom?.view?.userData.atrium) placeMarks(null);   // (out of the Erlebniswelt: its places' marks gone)
  // (in the Erlebniswelt: on the place on its landing under the pointer, as the corridor's -- atriumTarget)
  if (inRoom?.view?.userData.atrium) {
    arrow.visible = false;
    let t = null;
    if (renderer.xr.isPresenting && pointers[lastHand]) { aimController(pointers[lastHand]); t = atriumTarget(ray); }
    else if (hover && !down && !renderer.xr.isPresenting) { ray.setFromCamera(hover, camera); t = atriumTarget(ray); }
    else { ray.setFromCamera(NDC_CENTER, camera); t = atriumTarget(ray); }   // (no pointer: where you look, as the corridor's ahead)
    if (t && t.mesh.getWorldPosition(markTmp).distanceTo(standPos()) < 1.8) t = null;   // (the one you stand on: none)
    if (t && !onAtriumDeck(ray) && roomZone(ray)) t = null;   // (over one of the picture's zones: its click, not a step)
    if (t && liftDoorAt(ray)) t = null;   // (over a lift door: its click)
    // (and every place on your landing marked, always -- the marker's copies, still; the one under the pointer the marker
    // itself, as the corridor's; none on the one you stand on -- the user's)
    placeMarks(t);
    if (!t) { marker.visible = false; return; }
    marker.position.copy(t.mesh.getWorldPosition(markTmp));
    marker.scale.setScalar(0.92 + 0.08 * Math.sin(performance.now() / 300));   // (as the corridor's: between the orange lines)
    marker.visible = true; marker.userData.cell = null;
    return;
  }
  const key = target();
  if (key && typeof key === 'object') {          // (stairs: their arrow, up or down)
    marker.visible = false;
    const at = key.mesh.parent.localToWorld(key.mark.clone());
    const q = key.mesh.parent.getWorldQuaternion(markQuat);
    arrow.position.copy(at);
    arrow.lookAt(at.clone().add(key.toward.clone().applyQuaternion(q)));
    arrow.userData.shape.rotation.z = key.dir > 0 ? 0 : Math.PI;
    arrow.scale.setScalar(1.3 * (0.92 + 0.08 * Math.sin(performance.now() / 300)));   // (0.8 m tall)
    arrow.visible = true;
    marker.userData.cell = null;
    return;
  }
  arrow.visible = false;
  const p = key && poseOf(key);
  if (!p || key === here) { marker.visible = false; return; }
  marker.position.set(p.x, 0.025, p.z);
  marker.scale.setScalar(0.92 + 0.08 * Math.sin(performance.now() / 300));
  marker.visible = true;
  marker.userData.cell = key;
}

/** Another palette: the walls' colours and the objects' pictures made again, the cells rebuilt. */
function stepPalette(by) {
  const i = PALETTES.indexOf(palette);
  usePalette(PALETTES[((i < 0 ? 0 : i + by) % PALETTES.length + PALETTES.length) % PALETTES.length]);
}
/** Back in the corridor without a new floor -- out of a room, out of the lift where you got in: the original's corridor
 *  loaded again (05FD:0445), its palette by the hour then -- the night's 98, or the floor's own again: corridorPalette. */
function corridorNightCheck() {
  if (inRoom || inLift) return;
  const want = corridorPalette(ETAGE);
  if (want !== palette || paletteStale) { paletteStale = false; usePalette(want); }
  walkers?.setPalette(corr.palettes[want]);   // (they too: the original draws them in the corridor's palette)
}
/** In a room as the hour passes (slept, the watch, the clock) the corridor seen through its door in the palette of now
 *  -- else the night's there till you were out, the day's past the door: the user's. Its colours only (applyPalette,
 *  the door's mirror's copies); built again once out (paletteStale: corridorNightCheck) -- not under the room's door. */
let paletteStale = false;
function roomNightCheck() {
  if (!inRoom || inLift) return;
  // (the Pier's its own, palette 5 (first 12) -- its door's mirrored parts in it too: the user's, 2026-12-20)
  const want = inRoom.view === pierView ? PIER.palette : corridorPalette(ETAGE);
  if (want === palette) return;
  applyPalette(want); paletteStale = true;
  for (const [m, c] of mirrorCopies) { if (m.color) c.color.copy(m.color); if (m.emissive) c.emissive.copy(m.emissive); }
  walkers?.setPalette(corr.palettes[want]);
}
function usePalette(id) {
  applyPalette(id);
  rebuild(here, { ...poseOf(here) });
  status();
  warmPalettes();
}
/** The palette `id` in use, all that is painted by it -- not built again (usePalette, setFloor: after it). */
function applyPalette(id) {
  palette = id;
  cels = celsFor(palette);
  baked?.setPalette(cels.pal);
  kitFogColour();
}

// (a floor changed -- the stairs, L: a fade to black and back, as the original's stairs; the change made while it is
// black, its first build -- a floor's new objects' templates, ~0.1-0.4 s -- unseen)
const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
veil.position.z = -0.1; veil.renderOrder = 1e9; veil.frustumCulled = false; veil.visible = false;
camera.add(veil);
const VEIL = { out: 220, in: 320, cut: 300 };   // ms: to black, back; a cut's black (fadeThen's `cut`)
let veilJob = null;
/** A floor with a corridor to stand in. */
const usableFloors = new Map();   // (each floor's answer kept: a corridor graph built per call before -- at every load and floor list)
const floorUsable = (e) => { if (!usableFloors.has(e)) usableFloors.set(e, Boolean(levels.floors.some((f) => f.etage === e) && corridorGraph(levels, e, records.map((r) => r.name))?.cells.size)); return usableFloors.get(e); };
/** Another floor (setFloor's), behind the fade. */
function fadeFloor(e, opts = {}) {
  if (veilJob || inRoom || !floorUsable(e)) return false;
  return fadeThen(() => setFloor(e, opts));
}
/** `then` done behind the fade: to black, it, back. */
function fadeThen(then, { cut = false, hold = false } = {}) {   // (hold: into a room, left black for it to come back by itself)
  if (veilJob) return false;
  veilGen += 1; veilLoop = null;   // (a script's fade still running: ended, this one from where it is -- veilTo)
  const from = cut ? 1 : veilDark() / 63;   // (from as dark as it is: after a script's `black`, no flash; a cut black at once)
  veilMode('alpha');                // (VR's own fade, the floor changing behind it: black blended over the view)
  veilJob = { t0: performance.now(), then, switched: false, from, cut, hold, session };   // (session: its change made only in the game that asked for it)
  veil.material.opacity = from; veil.visible = true;
  return true;
}
function stepVeil(now) {
  if (!veilJob) return;
  if (!veilJob.switched) {
    const t = now - veilJob.t0, out = veilJob.cut ? 0 : VEIL.out;
    veil.material.opacity = Math.min(1, veilJob.from + (1 - veilJob.from) * (out ? t / out : 1));
    if (t >= out + 20) {                  // (black drawn once first)
      if (veilJob.session === session) try { veilJob.then(); } catch (err) { console.warn('the change behind the fade failed', err); }   // (never stuck black; another game loaded meanwhile: not its)
      // (`hold`, a room come to: left black, its own coming back -- its INIT's `fade in`, else its unveil (roomOutcome) --
      // not ours over it: ours begun, its `black` after it flashed the room away, the Erlebniswelt's loaded, the user's.
      // As the original: the screen blacked at the load, the scene's INIT from it. Nothing of its own: unveiled anyway)
      // (held whether or not the room is entered yet -- from the start's menu, the Pier left first, the room after
      // it: held only once in a room, ours faded in over the Erlebniswelt and its `black` flashed it -- the user's probe)
      if (veilJob.hold) {
        veilJob = null;
        // (black again, whatever the load did to it: from the start's menu its intro ended (endIntro), the veil hidden with
        // it -- the Erlebniswelt shown before its `black`, the flash: the user's probe)
        veilMode('alpha'); veil.material.opacity = 1; veil.visible = true;
        // (nothing of its own to come back by: unveiled once you are in and its steps are done -- 3 s at most)
        const t0 = performance.now(); let quiet = null;   // (since when in it, nothing of its own playing: 300 ms of that first)
        const check = () => { if (veilJob || !veil.visible || veilDark() < 63) return;
          const now = performance.now(); quiet = inRoom?.state === 'in' && !stepsPlaying ? quiet ?? now : null;
          if ((quiet !== null && now - quiet >= 300) || now - t0 > 3000) { unveil(); return; } setTimeout(check, 100); };
        setTimeout(check, 150);
        return;
      }
      veilJob.switched = true; veilJob.t1 = performance.now();
    }
  } else if (veilJob.cut) {
    if (now - veilJob.t1 >= VEIL.cut) { veil.visible = false; veil.userData.k = 0; veilJob = null; }   // (black a moment, then all at once)
  } else {
    const u = (now - veilJob.t1) / VEIL.in;
    veil.material.opacity = Math.max(0, 1 - u);
    if (u >= 1) { veil.visible = false; veil.userData.k = 0; veilJob = null; }
  }
}

/**
 * Another floor, in the page (the stairs, L): its graph, palette, bank, rooms and walkers; you on (x, y) there (or its
 * start), facing `d` -- off the stairs (`arrive`) as xtrepp leaves you. Nothing loaded: every floor's variants were
 * built at load (BakedKit buildPort). False if the floor has no corridor to stand in.
 */
function setFloor(e, { x = null, y = null, d = null, arrive = false, force = false } = {}) {
  if (inRoom && !force) return false;   // (force: the corridor built behind a room you are in -- reanchorRoom)
  const g = levels.floors.some((f) => f.etage === e) ? corridorGraph(levels, e, records.map((r) => r.name)) : null;
  if (!g || !g.cells.size) return false;
  // (the card still in a snack machine on the floor left -- some way out not stopped by cardStillIn: back in your hand,
  // not left there with no step possible on the new floor, the user's)
  cardBack();
  ETAGE = e; LEVEL = levelOf(e); SET = setOf(e); demo = e === DEMO ? demoData : null;
  graph = flatLabels(g);
  counts = ringCounts(levels, e);
  lift = new Set(liftCells(graph).map((c) => `${c.x}/${c.y}`));
  ROOM_DOORS = e === DEMO ? DEMO_ROOM_DOORS : {};
  if (walkers) walkers.group.visible = false;
  walkers = floorWalkers.get(e) ?? null;
  if (walkers) { walkers.group.visible = true; walkers.restart(); walkers.setPalette(corr.palettes[corridorPalette(e)]); }   // (into the corridor: who walks starts again -- 05FD:0458; in the corridor's palette, the night's too)
  floorList?.texture?.dispose(); floorList = null;
  for (const m of floorMaps.values()) m?.texture?.dispose();   // (the last floor's plans freed)
  floorMaps.clear(); termFloor.cell = null; termFloor.etage = null;   // (the terminals' list and plans: this floor's, made as they are built)
  doors = [];                            // (no door of the last floor's left opening)
  applyPalette(corridorPalette(e));   // (the night's 98 between 1 and 5 o'clock: corridorPalette)
  start = startCell(x, y); here = start;
  rebuild(start, { x: 0, z: 0, th: 0 });
  faceStart(d !== null ? String(d) : null, arrive || (d === null && x === null && Boolean(startOf(e)?.face)));
  standOn(start);
  if (!tuneNow) playTune(corridorTune(e));   // (nothing playing: the corridor's -- a room's tune goes on down the stairs)
  const u = new URLSearchParams(location.search);   // (the address as it would load this: no reload)
  for (const k of ['etage', 'x', 'y', 'd', 'do', 'stairs', 'arrive']) u.delete(k);
  u.set('etage', LEVEL);
  if (x !== null && y !== null) { u.set('x', x); u.set('y', y); }
  if (d !== null) u.set('d', d);
  if (arrive) u.set('arrive', '1');
  if (!BARE) history.replaceState(null, '', `?${u}`);
  status();
  warmPalettes();
  return true;
}
let warmJob = 0;
/** Every palette's object pictures and templates made now, their textures on the GPU -- at the page's load: no palette's
 *  first switch waits for them (the user's). The floor's objects' (fixtureSets): a floor changed, warmPalettes the rest. */
function warmAllPalettes() {
  for (const p of PALETTES) for (const set of fixtureSets()) warmFixtures(celsAt(set, p), Infinity);
  const seen = new Set();
  for (const t of fixtureTemplates()) t?.traverse?.((o) => {
    for (const m of [o.material].flat()) for (const v of Object.values(m ?? {})) if (v?.isTexture && !seen.has(v)) { seen.add(v); renderer.initTexture(v); }
  });
  return seen.size;
}
/** The palettes P and O go to from this one: their pictures and templates made now, a little at a time while the
 *  page is idle (a template each, ~5..25 ms) -- so the switch is a step's build, not every object's again. */
function warmPalettes() {
  const job = ++warmJob;
  const ids = PALETTES.filter((p) => p !== palette);   // (all of them, not only the next two: the user's)
  const later = (f) => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 50));
  const tick = (dl) => {
    if (job !== warmJob) return;          // (another switch since: its own)
    const until = performance.now() + Math.max(4, Math.min(12, dl?.timeRemaining?.() ?? 8));
    for (const p of ids) for (const set of fixtureSets()) {   // (each bank the floor's objects are drawn from)
      const have = set === SET ? celsByPalette.has(`${SET}|${p}`) : otherCels.has(`${set}|${p}`);
      if (!have) { celsAt(set, p); return later(tick); }   // (its pictures: one go)
      if (!warmFixtures(celsAt(set, p), until)) return later(tick);
    }
  };
  later(tick);
}
/** The lens's settings, each with how far it is from the standard. */
function lensLine() {
  // (only what differs from the standard: ?eye=, ?fov=)
  return [FOV !== FOV_STANDARD && `${FOV}°`, EYE !== EYE_STANDARD && `eye ${EYE.toFixed(2)} m`].filter(Boolean).join(' · ');
}

// Which version is on screen: when the page was loaded, and when its code
// and the bake last changed on the server (asked past the browser's cache,
// every 10 s) -- later than the load: reload (Ctrl+Shift+R) to see it.
const LOADED = new Date();
const versions = { code: null };
const hhmm = (d) => d ? d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '?';
async function checkVersions() {
  const modified = async (url) => {
    try {
      const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      const t = r.headers.get('Last-Modified');
      return r.ok && t ? new Date(t) : null;
    } catch { return null; }
  };
  const code = (await Promise.all(['./main.js', './baked.js', './kit.js', './kitcells.js', './corridor.js', './photo.js', './simple.js', './fixtures.js', './terminalmap.js', './terminalui.js', './planfixes.js', './stairs.js', './demo.js', './stars.js', './statues.js']
    .map(modified))).filter(Boolean);
  versions.code = code.length ? new Date(Math.max(...code)) : null;
  status();
}
function versionLine() {
  // (Last-Modified is to the second: a file saved the second the page loaded counts as older; shown to the minute)
  const stale = versions.code && versions.code.getTime() > LOADED.getTime() + 999;
  return `loaded ${hhmm(LOADED)}${stale ? ` · code ${hhmm(versions.code)}, newer: reload (Ctrl+Shift+R)` : ''}`;
}

// The level (?etage= in the address: another floor, the page again) and its name: the Blender scene, the demo floor,
// the tower's floors by number.
const levelOf = (e) => (e === SCENE ? 'scene' : e === DEMO ? 'demo' : String(e));
let LEVEL = levelOf(ETAGE);
function levelName() { return ETAGE === SCENE ? 'Blender scene' : ETAGE === DEMO ? 'demo floor' : `E${ETAGE}`; }

function status() {
  // (two lines -- the user's: what is loaded and where you are, then the page's tools)
  const cell = graph.cells.get(here), lens = renderer.xr.isPresenting ? '' : lensLine();
  // (your view against the corridor at your cell, degrees: the same from step to step unless you turn -- changing as
  // you walk along a ring, a turn skipped; the user's, to catch a drift that comes and goes)
  const pose = poseOf(here), f = camera.getWorldDirection(new THREE.Vector3());
  const off = pose ? ((((Math.atan2(f.z, f.x) - pose.th) * 180) / Math.PI + 540) % 360) - 180 : null;
  hud.textContent = `${levelName()} · gang ${cell ? `${cell.x + 1}/${cell.y}` : '?'}${off !== null ? ` · view ${off.toFixed(1)}°` : ''}${inRoom && roomScript ? ` · room ${roomScript}` : ''} · palette ${palette}${lens ? ` · ${lens}` : ''} · ${versionLine()}\n`
    + 'Ctrl+G game state · Ctrl+P/O palette · Ctrl+U/H/J/K camera · Ctrl+F hide' + pickLine();
}

// (once a minute: its HEADs filled the network tab -- the user's; and only on a test start -- a page with a query, the
// demo floor's and the others' --, not in the game played from the start's menu)
// (a test start's -- and not where the code is only bundled, a release (tools/release.py): no modules to ask, stopped)
if (!BARE) checkVersions().then(() => { if (versions.code) setInterval(checkVersions, 60000); });

// -- the start ----------------------------------------------------------------
// ?x=&y=, else the first lift exit; facing an open way, outward first.
const startOf = (e) => (e === SCENE ? SCENE_START : e === DEMO ? demoData?.start : null);   // (the scene's, the demo floor's: vr/demo.js)
/** The cell to stand on: (x, y) if a corridor's, else the floor's start, else its first lift exit. */
const startCell = (x, y) => {
  const S = startOf(ETAGE), sx = Number(x) || (S ? S.x : 0), sy = Number(y) || (S ? S.y : 0);
  return (sx && sy && graph.cells.has(`${sx - 1}/${sy}`)) ? `${sx - 1}/${sy}` : [...lift][0] || graph.cells.keys().next().value;
};
let start = startCell(q.get('x'), q.get('y'));
here = start;
// The baked look: first every cell you can see from the start, loaded (the
// page still says "loading"), then you are placed; the rest after that, by
// how far away (below, BakedKit prefetch).
await terminalImages;
loading.mark('terminal pictures'); loading.part(0.94);
// (the rooms' plain pictures -- a close-up a script shows over the room, `pic grafix\tuernah.pi` -- and the frames of
// their `big` animations, at the first load: nothing fetched when a click shows one)
const roomArt = { pics: new Map(), anims: new Map(), cuts: new Map(), mega: new Map(), megaPal: new Map(), megaPic: new Map() };
await (async () => {
  const rooms = await roomsJson, wanted = { pics: new Set(), anims: new Set(), cuts: new Set() };
  const stmts = (o, out = []) => { if (Array.isArray(o)) for (const v of o) stmts(v, out); else if (o && typeof o === 'object') { if (o.op) out.push(o); for (const [k, v] of Object.entries(o)) if (k !== 'condition') stmts(v, out); } return out; };
  for (const r of Object.values(rooms)) for (const o of stmts(r)) {
    const op = String(o.op).toLowerCase(), a = String(o.args?.[0] ?? '').toLowerCase().split('\\').pop();
    if ((op === 'pic' || op === 'back') && !a.endsWith('.mix') && scenes.pictures?.[a]) (/@\d+,\d+\.png$/.test(scenes.pictures[a]) ? wanted.cuts : wanted.pics).add(a);   // (and a panorama's pictures, every one a slot can show)
    if ((op === 'big' || op === 'ani') && scenes.anims?.[a.replace(/^!/, '').split('/').pop()]) wanted.anims.add(a.replace(/^!/, '').split('/').pop());
  }
  await Promise.all([
    ...[...wanted.pics].map((n) => loadImage(`../assets/png/ROCKDATA/grafix/${scenes.pictures[n]}`).then((im) => roomArt.pics.set(n, im)).catch(() => {})),
    ...[...wanted.cuts].map((n) => { const [, x, y] = /@(\d+),(\d+)\.png$/.exec(scenes.pictures[n]);
      return loadImage(`../assets/png/ROCKDATA/grafix/${scenes.pictures[n]}`).then((im) => roomArt.cuts.set(n, { im, x: Number(x), y: Number(y) })).catch(() => {}); }),
    ...[...wanted.anims].map((n) => Promise.all(scenes.anims[n].files.map((f) => loadImage(`../assets/game/${f}`).catch(() => null))).then((ims) => roomArt.anims.set(n, ims))),
  ]);
})();
// (and the `mega` banks the rooms play -- the underworld door opening, the agency's, Max's explosion, the organ, the
// bed's dreams -- in palette indices, with the pictures they play on, theirs too: assets/game/mega; the dreams drawn
// from them, their palettes cycling -- roomBackdrop)
await (async () => {
  // (from the pack, its bytes as they are -- else each file's base64, decoded)
  const M = await megaPack;
  if (M) {
    for (const [k, cels0] of Object.entries(M.head.banks)) {
      const cels = new Map(); for (const [name, [off, len, w, h, x, y]] of Object.entries(cels0)) cels.set(name.toLowerCase(), { w, h, x, y, px: M.bytes([off, len]) });
      roomArt.mega.set(k, cels);
    }
    for (const [k, p] of Object.entries(M.head.pictures)) { roomArt.megaPal.set(k, p.palette); if (p.w === 320 && p.h === 200) roomArt.megaPic.set(k, { px: M.bytes(p.at), palette: p.palette }); }
    return;
  }
  const b64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const banks = Object.entries(scenes.mega?.banks ?? {}), pics = Object.entries(scenes.mega?.pictures ?? {});
  await Promise.all([
    ...banks.map(([k, f]) => fetch(`../assets/game/${f}`).then((r) => r.json()).then((d) => {
      const cels = new Map(); for (const [name, c] of Object.entries(d)) cels.set(name.toLowerCase(), { ...c, px: b64(c.p) });
      roomArt.mega.set(k, cels); }).catch(() => {})),
    ...pics.map(([k, f]) => fetch(`../assets/game/${f}`).then((r) => r.json()).then((d) => {
      roomArt.megaPal.set(k, d.palette); if (d.w === 320 && d.h === 200) roomArt.megaPic.set(k, { px: b64(d.p), palette: d.palette }); }).catch(() => {})),
  ]);
})();
loading.mark(`room pictures, cut-outs, animations (${roomArt.pics.size}, ${roomArt.cuts.size}, ${roomArt.anims.size}; mega ${roomArt.mega.size})`);
await snackKept;   // (before the first build)
if (port) {   // (the corridors' port, begun at the start: the rest of it waited for -- port)
  // (begun with the page, its workers busy while the rooms loaded: the stage what is left of it, no jump at its start)
  const f0 = port.f < 1 ? port.f : 0;
  loading.stage('Corridors', 0.48, 0.74); loading.part(0);
  port.onPart = (_got, _all, f) => loading.part((f - f0) / (1 - f0));
  const before = port.got;
  await port.done;
  loading.mark(`corridors built (${port.specs.size} variants, ${before} of them before the rooms were done)`);
}
// (the warm-up, before you see anything: every cell placed round you built at once -- every kind of object on the floor
// built (its template: vr/fixtures.js makeFixture), every shader compiled, for the view and for the reflections, and
// all of it drawn once into them, so on the GPU -- then the view built as it is; no step later meets anything new)
if (baked) {
  warming = true;
  loading.stage('Objects', 0.74, 0.78);
  await new Promise(requestAnimationFrame);   // (the bar drawn before the build holds the page)
  loading.mark('frame drawn');
  rebuild(start, { x: 0, z: 0, th: 0 }, true);
  loading.mark(`built (${placed.size} cells)`);
  loading.mark(`snack machines (${warmSnack()})`);
  loading.mark(`palettes ready (${PALETTES.length}, ${warmAllPalettes()} textures)`);   // (every palette's at the first load -- the user's)
  loading.stage('Shaders', 0.78, 1);
  const frame = () => new Promise(requestAnimationFrame);   // (the bar drawn: a step shown)
  // (the Erlebniswelt's landings, every one the lift lets you out at, built now whatever floor this is -- not at your
  // first way in: all at the first load, the user's -- and so in the warm-up; the bar a step each)
  if (atrium) { const t = performance.now(); let i = 0;
    for (const e of ERLEBNIS_LIFT) { atriumView(e); loading.part(0.15 * ++i / ERLEBNIS_LIFT.length); await frame(); }
    loading.mark(`Erlebniswelt landings built (${atriumViews.size}, ${Math.round(performance.now() - t)} ms)`); }
  // (all of it shown and drawn whatever the camera sees: the hidden parts, those behind you)
  const warmViews = [...roomViews.values(), ...panoViews.values(), ...atriumViews.values()].filter(Boolean), undo0 = [];
  for (const v of [...warmViews, pierView]) unfogView(v);   // (out of the corridor's fog before their shaders are built)
  // (a door as seen from inside a room: its parts' copies (doorMirror) -- not batched, their materials their own -- and its
  // sign from inside, one door's built and drawn too; it compiled at the first look back at a door, in a room)
  { const dm = doors.find((d) => d.room && d.parts?.length);
    if (dm) { const { mirror, twins } = doorMirror(dm, new THREE.Vector3(), new THREE.Vector3(0, 0, 1)); for (const { t } of twins) signTwin(t, 'Lager'); undo0.push(() => scene.remove(mirror)); } }
  const roomWarm = new THREE.Group(); for (const v of warmViews) roomWarm.add(v); world.add(roomWarm);   // (the rooms' layers, a panorama: drawn once too)
  // (the batches' every copy shown -- the moving parts' too, a door's room behind it -- not the meshes they draw: those
  // stay hidden, their programs never needed -- vr/cellbatch.js)
  if (cellBatch) { cellBatch.force = true; trackCells(cellBatch); undo0.push(() => { cellBatch.force = false; }); }
  const undo = [() => { world.remove(roomWarm); for (const v of warmViews) roomWarm.remove(v); }, ...undo0]; world.traverse((o) => { if (!o.visible && !o.userData.batched) { undo.push(() => { o.visible = false; }); o.visible = true; } if (o.frustumCulled) { undo.push(() => { o.frustumCulled = true; }); o.frustumCulled = false; } });
  renderer.domElement.style.visibility = 'hidden';   // (not seen: shown again with the first frame of the view)
  // (the bar's sheen on the compositor, moving while a step holds the page. The tone mapping as the frame sets it -- in
  // a shader's key. No reflections: removed, the user's)
  loading.busy(true);
  scene.environment = null; scene.background.set(0x000000);
  renderer.toneMapping = !BAKED.tone ? THREE.NoToneMapping : THREE.NeutralToneMapping; renderer.toneMappingExposure = BAKED.exposure;
  // (every shader compiled, then every geometry drawn once: the scene's things a lot at a time -- each lot as the whole
  // scene's lights and fog have it, drawn with the rest hidden -- a frame between lots, the bar a step each. Compiling holds
  // the page, the linking runs on in parallel, where the browser can, waited for before the drawing. Then the frame's
  // own passes, the frame drawn whole: nothing new left in it)
  const all = [], things = []; scene.traverse((o) => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !o.userData.batched) { all.push(o); if (o.visible) things.push(o); } for (const w of o.userData.warm ?? []) all.push(w); });   // (warm: materials it swaps in, compiled too -- the sludge tanks')
  singlePassFlat(scene);   // (before their programs are built: the flag is in their key)   // (compiled all: the hidden ones too -- the veil, the panels; drawn the seen)
  const LOTS = 12, lot = (k) => { const a = Math.floor(things.length * k / LOTS), b = Math.floor(things.length * (k + 1) / LOTS); things.forEach((o, i) => { o.visible = i >= a && i < b; }); };
  // (three.js compiles every material of what it is given, seen or not: a lot given as an object of its own -- these
  // things its traverse -- the scene its target, for the lights; then one wait for them all, a thing a material)
  const asObject = (list) => ({ traverse: (f) => list.forEach(f), traverseVisible: () => {} });
  // (where it draws, as the frame will (XR_FIRST): straight onto the page, as a headset's -- or into a target, as the
  // post-processing's; the rest but the corridor's for the other too: the desk's screen in a headset draws into a
  // target, the menu on the desktop onto the page)
  const warmRT = XR_FIRST ? null : new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType }), otherRT = XR_FIRST ? new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType }) : null;
  const kitOf = (o) => o.isBatchedMesh || [o.material].flat().some((m) => m?.name?.startsWith('Corridor_'));
  const rest = all.filter((o) => !kitOf(o));
  for (let k = 0; k < LOTS; k++) {
    renderer.setRenderTarget(warmRT);
    renderer.compile(asObject(all.slice(Math.floor(all.length * k / LOTS), Math.floor(all.length * (k + 1) / LOTS))), camera, scene);
    renderer.setRenderTarget(otherRT);
    renderer.compile(asObject(rest.slice(Math.floor(rest.length * k / LOTS), Math.floor(rest.length * (k + 1) / LOTS))), camera, scene);
    renderer.setRenderTarget(null);
    loading.part(0.15 + 0.25 * (k + 1) / LOTS); await frame();
  }
  { const one = new Map(); for (const o of all) for (const m of [o.material].flat()) if (m && !one.has(m)) one.set(m, o);
    renderer.setRenderTarget(warmRT); const p = renderer.compileAsync?.(asObject([...one.values()]), camera, scene).catch(() => {}); renderer.setRenderTarget(null); await p; }
  loading.mark(`compiled (${renderer.info.programs?.length ?? '?'} programs, for ${XR_FIRST ? 'a headset' : 'the screen'})`);
  for (const o of things) o.visible = false;
  if (!XR_FIRST) kitPost.render();
  loading.part(0.45); await frame();
  for (let k = 0; k < LOTS; k++) {
    lot(k); updateSludgeFields(renderer, camera); updateKitTable(); renderer.setRenderTarget(warmRT); renderer.render(scene, camera); renderer.setRenderTarget(null);
    loading.part(0.45 + 0.45 * (k + 1) / LOTS); await frame();
  }
  for (const o of things) o.visible = true;
  loading.part(0.9); await frame();
  if (!XR_FIRST) kitPost.render();
  warmRT?.dispose(); otherRT?.dispose();
  loading.mark(`drawn once (${things.length} things, ${renderer.info.memory.geometries} geometries)`);
  loading.part(1); loading.busy(false);
  for (const f of undo) f();
  warming = false;
}
rebuild(start, { x: 0, z: 0, th: 0 });
loading.mark('view built');
// (the first frame of the view drawn: shown, the bar gone, the headset button there)
// (the Pier's intro -- the user's: the camera low over the water at night, strafing across it with the
// dolphins, the intro's tune from its start, the sun rising; low clouds. As long as INTRO.EXE's (0D5D..0EE0,
// docs/format.md): the held start and the dolphins' leaps (from 18 s, 13 s of them: as before, the user's), the boats'
// stretch (frames 34..149), the credits rolling over the sea (frames 150..165 66 times, a row of them a frame), its last
// frames. Its end or a click the turn: the hall put behind the camera then, the curve into it onto your place, looking
// south. In the room's frame (vr/room.js buildPierView: you at the origin, -z south); times in s.)
const FRAME = 0.102;   // (a frame of INTRO.EXE's: 3 counts of its timer at divisor 158, 29.4 Hz -- docs/format.md)
const INTRO = { dolphins: 18, boats: 31, turn: 10, noon: 12.5 };
INTRO.credits = INTRO.boats + 116 * FRAME;   // (frames 34..149: the sailing craft, the speedboat -- 0E05)
INTRO.tail = INTRO.credits + 66 * 16 * FRAME;   // (frames 150..165 66 times -- 0E43: the credits the while)
INTRO.end = INTRO.tail + 17 * FRAME;   // (frames 166..182, then its fade -- 0EA4)
INTRO.hours = [[0, 5.6], [INTRO.dolphins, 6.6], [INTRO.credits, 7.6], [INTRO.end, 11.5]];   // (night to day; on to 12:30 in the turn)
// (the credits: INTRO.EXE's window on them, 56 rows from row 50 of its band (0000:028A), a row up each frame, in from
// below -- under the title, VISION, the film's (INTRO.PC frames 125..145 it coming, a star growing into it; 165..169
// gone). Here its band, 320 x 111, on a plane before the camera, going with it: as wide as the view 8 m out (`size`)
// and where the original's screen has it (rows 32..143 of 200; the screen's middle where the camera looks), then 2 m
// further back (`dist`) -- behind the dolphins, a little smaller: the user's; a pixel 1.2 times as high as wide; out at the turn
// fading, `fade` s (the user's); scenes/credits.png and vision.png,
// tools/exportgame.py export_credits, export_title)
const CREDITS = { rows: 56, top: 50, size: 8, dist: 10, fade: 2.5 };
const TITLE = { x0: 0, x1: 182, y0: 0, y1: 111, come: [125, 145], go: [165, 169] };   // (its box in the band; its frames -- export_title)
let introJob = null, podStart = null;   // (podStart: the intro's start on the dolphins' clock -- tickIntro)
let introMenu = false;                   // (the next intro begins with the start's menu, not at once)
/** A new game as the original starts one (the G panel's New game -- the state already the original's, resetOriginal):
 *  out of wherever you are, before the Pier's door (the demo floor's 31/3), in, its intro -- out over the sea,
 *  the dolphins, rfintro, the credits -- then the hall, its door Max's intercom and his quiz (init.par). With `menu`:
 *  the start's menu over the sea first, at night (/vr/ opened bare -- the user's). */
function startNewGame({ menu = false, fresh = false } = {}) {
  if (menu) { ach.active = false; tuneNow = null; chipSound.hush(); }   // (the start's menu: no game on till one is begun or loaded; the music gone at once -- VR's own way back, no song stop of the game's to keep)
  BODY.finale = false;
  gamePanel?.close();   // (the panel shut: the intro to be seen)
  introMenu = menu;
  endSession();
  if (fresh) newGameState();   // (the G panel's: the old game ended once, then the new one's values)
  if (!setFloor(DEMO, { x: 32, y: 3 })) return;
  const door = doors.find((d) => d.cell !== undefined && roomDoorKind(d.cell, d.d) === 'pier');
  if (door) openDoor(door);
}
/** The original's new game's values (init.par, Stufe 0) and its achievements afresh -- the game before ended first
 *  (endSession): the menu's Neues Spiel, the G panel's. */
function newGameState() { track('start', 'new'); metricsBaseline(); game.resetOriginal(); ach.newGame(); notes = null; if (notebook.open) notebook.hide(); ach.changed(null, (n) => game.get(n)); }
function startIntro() {
  veil.visible = false; veil.material.opacity = 0;
  introJob = { t0: null };
  const v = inRoom?.view;
  // (out over the open sea: the hall not there till the turn; the dolphins and clouds where they start)
  if (v?.userData.hall) { v.userData.hall.visible = false; v.userData.pod.group.position.x = 0; v.userData.clouds.group.position.x = 0; }
  v?.userData.pod?.reset();
  // (a click or a key later: the turn -- the sky's hour on through it to the game's 12:30, where it lands; another in
  // it nothing: the curve not cut short -- the user's. Escape not: the game's menu over the intro, as in the game --
  // and nothing while it is open, its clicks its own)
  const skip = (e) => {
    const J = introJob; if (!J?.t0 || performance.now() / 1000 - J.t0 < 1) return;
    if (e.key === 'Escape' || menuOpen()) return;
    e.stopPropagation(); e.preventDefault?.();
    if (!J.turn) turnIntro();
  };
  introJob.skip = skip; addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true);
  // (then the menu, or the intro -- after its listeners)
  // (the statistics: the start's menu, else the intro -- not the Pier's room, entered only as it ends: the user's, 2026-12-31)
  if (introMenu) { introMenu = false; playTune(null); openMenu('start'); track('menu', 'open'); }   // (no music under the menu -- the user's)
  else beginIntro();
}
function beginIntro() {
  const J = introJob; if (!J) return;
  closeMenu(); track('intro', 'play');
  J.t0 = performance.now() / 1000;
  // (a new game's music at 20 % -- the user's: the slider so, kept as you set it after)
  setVolume('music', 20);
  podStart = J.t0; inRoom?.view?.userData.pod?.reset();   // (the dolphins from their start with it)
  if (inRoom?.view?.userData.pod) inRoom.view.userData.pod.group.position.x = 8 * (J.m ?? 0);   // (beside the camera: as far on as the menu took it)
  tuneNow = null; playTune('rfintro');   // (from its start)
}
const lerpKeys = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return va + ((t - a) / (b - a)) * (vb - va); } return keys[keys.length - 1][1]; };
const smooth = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** Where the turn's curve starts: just south of the hall's east wall, 80 cm over the water (on your left, looking
 *  south: -x) -- the strafe passes it at INTRO.boats. */
const introB = (F) => new THREE.Vector3(-PIER.w / 2, F.wet + 0.8, F.zS - 4);
/** The turn (a click, or the intro's end): the camera put back on the curve's start -- the hall that far on, behind it
 *  now -- and with it the sea's waves and the sky's clouds (fixtures.js shiftSea), the dolphins, the low clouds: none of
 *  them jump; the hall shown; then the curve. */
function turnIntro() {
  const J = introJob; if (!J?.t0 || J.turn) return;
  const v = inRoom?.view; if (!v?.userData.hall) { endIntro(true); return; }
  const t = performance.now() / 1000 - J.t0, dx = -8 * ((J.m ?? 0) + t - INTRO.boats);   // (the curve's start less where the camera is)
  v.updateMatrixWorld(true);
  const w = v.localToWorld(new THREE.Vector3(dx, 0, 0)).sub(v.localToWorld(new THREE.Vector3()));
  shiftSea(-w.x, -w.z);
  v.userData.pod.group.position.x += dx; v.userData.clouds.group.position.x += dx;
  v.userData.hall.visible = true;
  J.turn = { t0: performance.now() / 1000, h0: SUN.hour };
}
/** Each frame of the intro (and of the menu before it): the camera, the light, the credits; false once over. */
function tickIntro() {
  const J = introJob; if (!J) return false;
  const v = inRoom?.view, F = v?.userData.pier; if (!F) return true;
  const now = performance.now() / 1000, t = J.t0 ? now - J.t0 : 0, B = introB(F);
  if (J.t0 && !J.turn && t >= INTRO.end) turnIntro();
  const south = new THREE.Vector3(0, -0.08, -1), ahead = new THREE.Vector3(0, -0.02, -1);   // (always due south -- the user's: only up and down)
  let p, look = south;
  if (!J.turn) {
    // (low across the water past the open side, left to right with the dolphins at 8 m/s, 4 m from their nearest --
    // under the menu already, the way it has come then, `J.m` s of it, added: the intro on from there; the low clouds
    // still in their three layers, passing by as it goes, the nearest the fastest -- the user's)
    if (!J.t0) J.m = (J.m ?? 0) + Math.min(0.1, now - (J.last ?? now)); J.last = now;
    p = B.clone(); p.x += 8 * ((J.m ?? 0) + t - INTRO.boats);
    SUN.hour = lerpKeys(INTRO.hours, t);
    v.userData.clouds.drift(p.x);
    tickCredits(v, F, J.t0 ? t : -1, p);
  } else {
    // (one direct curve into the hall onto your place, not past it and back: a cubic Bezier ending straight in from the
    // south, run along its length at 8 m/s at first, slowing to a stop (s = L (1 - (1 - u)^n)))
    const D = new THREE.Vector3(0, 0, 0);
    // (a Bezier in 3D -- the user's: leaving as the strafe, level; arriving northward, level, onto your place)
    const P1 = B.clone().add(new THREE.Vector3(10, 0, 0)), P2 = D.clone().add(new THREE.Vector3(0, 0, -8));
    const bez = (u) => { const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
      return B.clone().multiplyScalar(a).addScaledVector(P1, b).addScaledVector(P2, c).addScaledVector(D, d); };
    if (!J.path) {   // (its length along it, once)
      const pts = Array.from({ length: 201 }, (_, i) => bez(i / 200)), len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
      J.path = { pts, len, L: len[len.length - 1] };
    }
    const { pts, len, L } = J.path, T2 = INTRO.turn, u = Math.min(1, (now - J.turn.t0) / T2), n = Math.max(1, (8 * T2) / L);
    const sAt = L * (1 - (1 - u) ** n); let i = 1; while (i < len.length - 1 && len[i] < sAt) i++;
    const f = (sAt - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]);
    p = pts[i - 1].clone().lerp(pts[i], f);
    const g = sAt / L;
    look = south.clone().lerp(ahead, smooth(g)).add(new THREE.Vector3(0, -0.18 * Math.sin(Math.PI * g), 0));   // (down on the dolphins as it rises)
    SUN.hour = J.turn.h0 + (INTRO.noon - J.turn.h0) * smooth(u);
    // (the title and the credits going on as they were -- across with the strafe, rolling -- while they fade: the user's)
    if ((now - J.turn.t0) < CREDITS.fade) { const pv = B.clone(); pv.x += 8 * (now - J.turn.t0); tickCredits(v, F, t, pv); }
    fadeCredits((now - J.turn.t0) / CREDITS.fade);
    if (u >= 1) { if (DESK.was) { deskOut(now); return true; } endIntro(true); return true; }   // (at the desk: to black first, then the hall -- deskOut)
  }
  if (introCam() === crtCam) { crtCam.position.copy(v.localToWorld(p.clone())); crtCam.lookAt(v.localToWorld(p.clone().add(look))); return true; }   // (at the desk: the screen's camera, the head left alone)
  rig.updateMatrixWorld(true);
  camera.position.copy(camera.parent.worldToLocal(v.localToWorld(p.clone())));
  camera.lookAt(v.localToWorld(p.clone().add(look)));
  return true;
}
let credits = null, title = null;        // the credits' plane, the title's, in the Pier's view (made at its first intro)
/** A plane on the intro's band: `w` x `h` of its pixels, its picture `src` (nearest, clamped). */
function bandPlane(src, w, h) {
  const tex = new THREE.TextureLoader().load(src);
  tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  tex.wrapT = THREE.ClampToEdgeWrapping;   // (past its last row: that row, empty)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 1.2),   // (in the band's pixels: scaled to metres, onBand)
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.renderOrder = 50; m.visible = false; return m;   // (always on top -- no depth test, drawn last: the dolphins, the clouds under it, the user's)
}
/** A plane's place on the band: its box x0..x1, y0..y1 in the band's pixels, the band before `p` -- the original's
 *  screen as wide as the view `CREDITS.dist` m out, its middle row (100) where the camera looks (a little down). */
function onBand(m, v, F, p, x0, x1, y0, y1) {
  if (m.parent !== v) v.add(m);
  const V = introCam(), D = CREDITS.size, tanH = Math.tan(THREE.MathUtils.degToRad(V.fov) / 2) * V.aspect, px = (2 * D * tanH) / 320;   // (the screen's camera at the desk)
  m.scale.setScalar(px);
  m.position.set(p.x + ((x0 + x1) / 2 - 160) * px, p.y - 0.08 * D + (100 - ((y0 + y1) / 2 + 32)) * px * 1.2, p.z - CREDITS.dist);
  m.material.opacity = 1;
}
/** The title and the credits fading where they are (the turn: `u` 0..1 of it gone). */
function fadeCredits(u) {
  for (const m of [credits, title]) if (m?.visible) { m.material.opacity = Math.max(0, 1 - u); if (u >= 1) m.visible = false; }
}
/** The title and the credits as INTRO.EXE shows them, at the intro's `t` (s; -1 before it): the title from frame 125
 *  (frames 34..149 a frame each from INTRO.boats), there while the credits roll, gone over 165..169 at their end; the
 *  credits from frame 150, a row up each frame, in from below. */
function tickCredits(v, F, t, p) {
  credits ??= bandPlane('../assets/game/scenes/credits.png', 320, CREDITS.rows);
  title ??= bandPlane('../assets/game/scenes/vision.png', TITLE.x1 - TITLE.x0, TITLE.y1 - TITLE.y0);
  const T = TITLE, nT = T.come[1] - T.come[0] + 1 + T.go[1] - T.go[0] + 1;
  const comeAt = (f) => INTRO.boats + (f - 34) * FRAME, goAt = (f) => INTRO.tail + (f - T.go[0]) * FRAME;
  let k = -1;   // (the title's state: its sheet's row)
  if (t >= comeAt(T.come[0]) && t < goAt(T.go[1] + 1)) k = t < goAt(T.go[0]) ? Math.min(T.come[1] - T.come[0], Math.floor((t - comeAt(T.come[0])) / FRAME)) : T.come[1] - T.come[0] + 1 + Math.floor((t - goAt(T.go[0])) / FRAME);
  title.visible = k >= 0 && k < nT;
  if (title.visible) { title.material.map.repeat.set(1, 1 / nT); title.material.map.offset.set(0, 1 - (k + 1) / nT); onBand(title, v, F, p, T.x0, T.x1, T.y0, T.y1); }
  credits.visible = t >= INTRO.credits && t < INTRO.tail;
  if (!credits.visible) return;
  const rows = credits.material.map.image?.height || 1000, r = 1 + Math.floor((t - INTRO.credits) / FRAME) - CREDITS.rows;   // (its window's first row: from below, empty above at first)
  credits.material.map.repeat.set(1, CREDITS.rows / rows); credits.material.map.offset.set(0, 1 - (r + CREDITS.rows) / rows);
  credits.material.map.wrapT = THREE.ClampToEdgeWrapping;
  onBand(credits, v, F, p, 0, 320, CREDITS.top, CREDITS.top + CREDITS.rows);
}
function endIntro(landed = false) {   // (landed: at its end, in the hall -- not a save loaded over it)
  const J = introJob; if (!J) return;
  if (landed && roomScript) roomEntered(roomScript);   // (the statistics: now at the Pier -- openDoor's quiet)
  if (J.skip) { removeEventListener('pointerdown', J.skip, true); removeEventListener('keydown', J.skip, true); }
  introJob = null; veil.visible = false; veil.material.opacity = 0;
  closeMenu(); if (credits) credits.visible = false; if (title) title.visible = false;
  if (inRoom?.view?.userData.hall) inRoom.view.userData.hall.visible = true;
  skyFromClock();   // (the game's own clock's again: its 12:30 at a new game, init.par's)
  camera.position.set(0, EYE, 0); yaw = 0; pitch = 0; camera.rotation.set(0, 0, 0, 'YXZ');   // (you, on your place, looking south)
  realign(0);   // (in a headset: your head there -- alignHead)
}
// (the menu -- the user's: at the start (/vr/ opened bare) over the sea at night, before the intro; in the game Escape
// brings it back. Bright on the dark, in the game's font, on a panel 2.5 m before you. New game the intro (the original's
// start state); four buttons, bright frames and letters on nothing; saving and loading with files on disc only (gamestate.js saveFile, loadFile: the workbench's JSON, or
// the original's STAND.n -- nothing lost with another browser); options and the official homepage there, doing nothing
// yet; no "quit" in a browser.)
const MENU = { S: 6, w: 200, pad: 6, m: 2.2, high: 1.3, bx: 22, frame: '#f2f6ff', back: 'rgba(10, 22, 66, 0.92)' };   // (bx: a button's frame from the panel's side)
let menu = null;                         // { mesh, page, items: [{ label, act, off }], hover, top, step, h }
addEventListener('wheel', (e) => { if (menuOpen() && menu.page === 'achievements') { scrollAchievements(Math.sign(e.deltaY) * 0.5); e.preventDefault(); } }, { passive: false });
const menuFile = document.createElement('input'); menuFile.type = 'file'; menuFile.hidden = true; document.body.append(menuFile);
// (a file that is no save: said on a page of the menu, as its others -- the user's: not the browser's alert -- its
// reason in the console only; OK back to the page it came from)
/** The game saved as a file (vr/gamestate.js saveFile: a download) -- in a headset too: Chrome's "download multiple
 *  files?" question, asked once a site, shows on the desktop only -- answered there after "VR beenden" (the user's,
 *  2026-12-31: the page cannot tell whether it is allowed, so no leaving VR of its own). */
function saveToFile() {
  track('save', 'save'); const t = talkSnapshot();
  // (in a job: no view -- the job room's, not the room it is loaded into)
  game.saveFile(inRoom && roomRun?.room ? roomRun.room : null, t, { achievements: ach.toSave(), tune: t?.kind === 'job' ? t.tune : tuneNow, ...(t?.kind === 'job' ? {} : { view: viewSnapshot() }), notebook: notesNow() });
  closeMenu();
}
const loadFromFile = () => { const from = menu?.page ?? 'start';
  // (in a headset: out of VR first -- the browser's file picker opens on the desktop, never in the headset; tried at
  // once (the trigger's click may still count as one), the menu left open on the desktop for the mouse if it does not
  // -- the user's, 2026-12-31: the file saves kept, VR left to load one)
  const session = renderer.xr.isPresenting ? renderer.xr.getSession() : null;
  const pick = () => game.pickFile(menuFile, (r) => loadSave(r), (err) => { console.warn('not a save:', err); if (menu) menu.errorFrom = from; showMenu('error'); });
  if (session) { session.end().then(() => { showMenu(from); menu.mesh.visible = true; pick(); }, pick); return; }
  pick(); };
/** A save read (gamestate.js loadFile) loaded: out of where you are first -- a conversation, the lift, a room, whose
 *  script writes its variables back as you leave (a room restored from another save: its `etage` 18 over this one's,
 *  the user's: loading two saves in turn put you on the first's floor) -- then the game state from the save alone
 *  (every variable it lacks a new game's), its achievements, and you put where it was saved. */
function loadSave(r) {
  // (behind the page's fade -- the original blacks its screen as it loads, 026E:15CD -> 008D:0D50 -- the game put in
  // place in the black, then back in, the music running on; no sound for it, as the original's -- a click tried, the
  // user's: not wanted)
  const apply = () => {
    endSession();                        // (the game being played over first: then the save's)
    game.load(r.values, r?.achievements?.game?.records?.['job-kurier'] ?? null);   // (an older save migrated: shared/ownvars.js)
    track('start', 'save'); metricsBaseline();   // (the statistics: docs/metrics.md -- the save's achievements not told as new)
    ach.fromSave(r?.achievements);
    notes = notebookFromSave(r?.notebook); if (notebook.open) notebook.hide();   // (an older save: none -- the new game's)
    // (the game loaded before the achievements were on for it: once more now -- what its state already holds, the save's
    // own, earned without a notice: not earned just now)
    ach.changed(null, (n) => game.get(n)); ach.queue.length = 0;
    startLoaded(r?.room, r?.talk, r?.tune);
    restoreView(r?.view);
  };
  if (!fadeThen(apply, { hold: Boolean(r?.room) })) apply();   // (into a room: held black for its own coming back -- fadeThen)
}
/** Where you stand and look, for a save (the user's): the place, your standing -- in a room (the Erlebniswelt's too) in
 *  its frame, wherever it is put again; in the corridor the cell, which the save's position restores -- your facing (the
 *  rig's turn, against the room's), and off a headset the camera's own: its offset (U H J K), its turn and tilt. */
function viewSnapshot() {
  // (in a room its picture's own frame, `frame: 'view'` -- not the room's: the Erlebniswelt's is moved and turned in it
  // by the way you came in (atriumPose), so loaded -- in by another way -- the same numbers put you 50 m out over the
  // sea, saved in its pillar's lift; older saves the room's, restoreView, the user's)
  const frame = inRoom?.view ?? inRoom?.root ?? null; frame?.updateMatrixWorld(true);
  const fy = frame ? new THREE.Euler().setFromQuaternion(frame.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0;
  // (in the corridor which way it lies round you: its heading -- the tower turned round you, not you (rebuild) -- and
  // where your cell is built; else the camera's turn came back against another heading, the user's)
  const pose = !inRoom && !inLift && here ? poseOf(here) : null;
  return { where: inRoom ? `room:${roomRun?.room ?? ''}` : inLift ? 'lift' : `gang:${ETAGE}:${here ?? ''}`, ...(frame ? { frame: 'view' } : {}),
    ...(pose ? { pose: { x: pose.x, z: pose.z, th: pose.th } } : {}),
    at: (frame ? frame.worldToLocal(rig.position.clone()) : rig.position.clone()).toArray(), yaw: rigYaw() - fy,
    cam: renderer.xr.isPresenting ? null : { at: camera.position.toArray(), yaw, pitch } };
}
/** A save's view put back (viewSnapshot) -- as soon as the load has you in its place again, behind its fade (black:
 *  not seen turning -- the user's); then watched till the fade is over, put back again only after a reset (a room's
 *  door gone through facing you in), your own turns meanwhile kept. Elsewhere (another place than saved) nothing. */
function restoreView(v) {
  if (!v?.where) return;
  // (an older save in the Erlebniswelt -- its room's frame, the picture in it moved by the way in: its place not to be
  // trusted -- where the load puts you, its lift's cabin if saved in it, the user's)
  if (v.frame !== 'view' && v.where === 'room:erlebnis') return;
  const t0 = performance.now();
  let done = false;
  const placeNow = () => (inRoom ? `room:${roomRun?.room ?? ''}` : inLift ? 'lift' : `gang:${ETAGE}:${here ?? ''}`);
  const frameOf = () => (v.frame === 'view' ? inRoom?.view : inRoom?.root) ?? null;   // (viewSnapshot: older saves the room's)
  const yawOf = () => { const f = frameOf(); return f ? new THREE.Euler().setFromQuaternion(f.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0; };
  const apply = () => {
    const frame = frameOf(); frame?.updateMatrixWorld(true);
    // (the corridor: built round your cell again with its heading as saved, you on it as then; in a room where you stood)
    if (!frame && v.pose && here && !inLift && !done) { rebuild(here, { x: v.pose.x, z: v.pose.z, th: v.pose.th }); if (Array.isArray(v.at)) rig.position.fromArray(v.at); }
    if (frame && Array.isArray(v.at)) rig.position.copy(frame.localToWorld(new THREE.Vector3().fromArray(v.at)));
    if (Number.isFinite(v.yaw)) setRigYaw(v.yaw + yawOf());
    if (v.cam && !renderer.xr.isPresenting) {
      if (Array.isArray(v.cam.at)) camera.position.fromArray(v.cam.at);
      yaw = Number(v.cam.yaw) || 0; pitch = Number(v.cam.pitch) || 0; camera.rotation.set(pitch, yaw, 0, 'YXZ');
    }
    done = true;
  };
  // (put back again only after a reset -- a room's door facing you in, the intro's end: the camera's own turn and tilt
  // zeroed -- not after your own turns meanwhile, the mouse's or a snap turn's: yours, the user's)
  const kept = () => !v.cam || renderer.xr.isPresenting || yaw !== 0 || pitch !== 0 || (!Number(v.cam.yaw) && !Number(v.cam.pitch));
  const step = () => {
    if (performance.now() - t0 > 30000) return;   // (never there: left as the load put you -- 30 s: a first load from the start can take its time)
    const there = placeNow() === v.where && !(inRoom && inRoom.state !== 'in');
    if (there && (!done || !kept())) apply();
    if (!done || veilJob || veil.visible) session.timeout(step, 50);   // (till its fade is over: then left to you -- on the game's clock: another loaded, not its place)
  };
  step();
}
/** The game being played ended (`session`): its conversation, the intro, the lift, the room left while it is still
 *  the game they write to (leaving a room writes its script's variables back), the card back, the end card gone, then
 *  every sequence and timer it set off -- and only then the next one's values come in. */
function endSession() {
  leavePlace();
  cardBack();                            // (the card in your hand: a save knows nothing of the snack machine)
  endCardOff();
  job = null;
  // (what the old game's clock and body had brought on and not played yet -- a hospital waiting out a conversation --
  // and a spell going: not in the next game)
  bodyEvents.length = 0; BODY.busy = false; BODY.talk = false; BODY.acc = 0;
  if (starsPanel) starsPanel.visible = false;
  // (a script's fade still going -- a spell's `fade out`, the hospital's -- stopped where it is: its steps ran on into the
  // next game, darkening it after the intro had cleared it; a fade of the page's own (fadeThen: a load) not)
  veilGen += 1; veilLoop = null;
  session.end();                         // (every sequence it ran ended where it waited, its timers cleared: shared/tasks.js)
  session = new Session();
}
/** Out of a conversation, the intro, the lift, a room -- as a game ends (endSession). */
function leavePlace() {
  if (talk.mesh.visible) { talk.close(); roomTalking = false; liftTalking = false; talkNow = null; }
  if (walkTalking) { walkTalking = null; walkRun?.leave(); if (walkers) walkers.talking = null; }
  if (introJob) endIntro();
  if (inLift) exitLift();
  if (inRoom) leaveRoom();
}
const GITHUB = 'https://github.com/fabian-flechtmann/vision-vr';   // (the public repo: the built page, GitHub Pages -- tools/publish.py)
/** For finding a black frame (the user's: an Erlebniswelt save flashing black on load, not seen here): for `seconds` from
 *  now each frame's brightness on screen and the page's state; then, in the console, every frame dark after the picture
 *  had been there, with the frames round it. `vr.probeLoad()`, then load the save. */
function probeLoad(seconds = 6) {
  const gl = renderer.getContext(), px = new Uint8Array(12), frames = [], t0 = performance.now(), orig = renderer.render.bind(renderer);
  const state = () => ({ veil: veil.visible ? `${veil.userData.mode ?? 'alpha'} ${veil.userData.mode === 'alpha' || !veil.userData.mode ? veil.material.opacity.toFixed(2) : veil.userData.k}` : '-',
    room: roomRun?.room ?? '-', inRoom: inRoom?.state ?? '-', steps: stepsPlaying, talk: talk.mesh.visible, lift: Boolean(inLift), world: world.visible,
    clip: inRoom?.view?.userData.atrium?.clip?.map((p) => (p.constant < -1e8 ? 'X' : 'o')).join('') ?? '-', menu: Boolean(menuOpen()),
    cam: camera.getWorldPosition(new THREE.Vector3()).toArray().map((x) => x.toFixed(1)).join(',') });
  renderer.render = function (sc, cam) {
    orig(sc, cam);
    if (renderer.getRenderTarget() !== null) return;
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; let sum = 0;
    for (const [fx, fy] of [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5]]) { gl.readPixels(Math.floor(w * fx), Math.floor(h * fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sum += px[0] + px[1] + px[2]; }
    frames.push({ t: Math.round(performance.now() - t0), bright: Math.round(sum / 9), ...state() });
  };
  setTimeout(() => {
    renderer.render = orig;
    let lit = false; const dark = [];
    frames.forEach((f, i) => { if (f.bright > 30) lit = true; else if (lit && f.bright < 8) { dark.push(i); lit = false; } });
    console.log(`probeLoad: ${frames.length} frames, ${dark.length} dark after lit`);
    for (const i of dark) console.table(frames.slice(Math.max(0, i - 3), i + 4));
    window.__probe = frames;
  }, seconds * 1000);
  return `probing ${seconds} s: load the save now`;
}
/** What the page keeps in the browser deleted -- the game's unpacked files and their service worker (unpack/store.js
 *  forgetAll), the volumes, the visit's state -- and the page started anew: the start, the game's files asked for again
 *  (unless served). */
async function wipeBrowserData() {
  await forgetAll().catch(() => {});
  for (const k of ['vr-volume', 'vr-fx-volume', SHOW_MISSED.key, KEEP_FACING.key, SNACKBAR.key, SCHLAFEN.key, 'dejavu.vr.state']) { try { localStorage.removeItem(k); } catch { /* (private mode) */ } }
  location.replace(location.pathname);   // (/vr itself, its start -- not a test start's query)
}
function menuPage(page) {
  // (the project's page: the code and its docs -- in a tab of its own, the game on here)
  // (in a headset: "VR beenden" in its place -- the page's EXIT VR button is outside the headset, the controllers cannot
  // reach it, nor a new tab: the user's friend's, 2026-12-31)
  const later = [renderer.xr.isPresenting ? { label: 'VR beenden', act: () => { closeMenu(); renderer.xr.getSession()?.end(); } }
    : { label: 'Github', act: () => window.open(GITHUB, '_blank', 'noopener') }, { label: 'Optionen', act: () => showMenu('options', page) }];
  if (page === 'game') return { step: 22, title: null, items: [
    { label: 'Zurück ins Spiel', act: () => closeMenu() },
    { label: 'Spiel speichern', act: saveToFile },
    { label: 'Spiel laden', act: loadFromFile },
    { label: 'Erfolge', act: () => showMenu('achievements', 'game') },
    ...later,
    // (back to the start's menu -- a new game is begun there, the user's: the game left, lost if not saved)
    { label: 'Hauptmenü', act: () => showMenu('leave') },   // (first "Zurück ins Hauptmenü" -- the user's, 2026-12-17)
  ] };
  if (page === 'error') return { step: 22, title: 'Diese Datei ist kein#Spielstand von VISION.', items: [
    { label: 'OK', act: () => showMenu(menu.errorFrom ?? 'start') },
  ] };
  // (Optionen's "Browserdaten löschen" from the game: asked first, as the way to the main menu is -- /vr starts anew, the
  // game gone; from the start's menu at once -- the user's)
  if (page === 'wipe') return { step: 22, title: 'Wirklich alle Browserdaten löschen?#Der aktuelle Fortschritt#geht verloren!', items: [
    { label: 'Ja, löschen', act: () => wipeBrowserData() },
    { label: 'Lieber nicht', act: () => showMenu('options', menu.optionsFrom ?? 'start') },
  ] };
  // (asked first, in the menu itself -- the game's menu not shown meanwhile: the user's)
  if (page === 'leave') return { step: 22, title: 'Wirklich ins Hauptmenü?#Der aktuelle Fortschritt#geht verloren!', items: [
    { label: 'Mir doch egal', act: () => { closeMenu(); startNewGame({ menu: true }); } },
    { label: 'Dann lieber nicht', act: () => showMenu('game') },
  ] };
  return { step: 22, title: null, items: [
    // (over the intro, held at the start: no game on -- the one before ended as the menu came (startNewGame) -- the new
    // one's values, the intro on. Ending a session here ended the intro too: no intro, the corridor before the pier's
    // door. No intro under it: as the G panel's, the Pier again)
    { label: 'Neues Spiel', act: () => { if (introJob) { newGameState(); beginIntro(); } else startNewGame({ fresh: true }); } },
    { label: 'Spiel laden', act: loadFromFile },
    { label: 'Erfolge', act: () => showMenu('achievements', 'start') },
    ...later] };
}
function showMenu(page, from = null) {
  if (page === 'achievements') return showAchievements(from ?? menu?.page ?? 'start');
  if (page === 'options') return showOptions(from ?? menu?.page ?? 'start');
  // (a page's question over its buttons, in the game's font, wrapped to the panel's width (`#` a line's end), 10 a line)
  const P = menuPage(page), font = scenes.font, room = MENU.w - 2 * MENU.pad - 4;
  const titleLines = !P.title ? [] : font ? P.title.split('#').flatMap((t) => wrapText(font, t, room)) : P.title.split('#');
  const top = MENU.pad + 4 + (titleLines.length ? titleLines.length * 10 + 8 : 0), h = top + P.items.length * P.step - (P.step - 16) + MENU.pad;
  if (!menu) {
    const c = document.createElement('canvas'), tex = canvasTexture(c, { mag: 'nearest' });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
    // (2.5 m before you, a little under the eye: on the camera; drawn after everything but an achievement's notice -- a
    // room's or the lift's conversation (10, no depth test, nearer) came out over it, the user's)
    mesh.renderOrder = 55; mesh.position.set(0, -0.15, -2.5); camera.add(mesh); menu = { mesh, canvas: c };
    overVeil(mesh, true);   // (and over a fade -- a room's, the lift's, a script's: not dimmed with the world, the user's)
  }
  Object.assign(menu, { page, items: P.items, title: P.title, titleLines, top, step: P.step, h, hover: -1, buttons: null });
  // (the question asked from the game's menu at its size: shorter, it came out larger, its letters twice the size -- the
  // user's)
  sizeMenu(h, MENU.high, page === 'leave' || page === 'wipe' || page === 'error' ? gameMenuH() : h);
  drawMenu();
}
// (an achievement earned: a box where you look -- "Erfolg freigeschaltet", its title -- quickly in, sparks rising from
// it, 3 s, out; never over a conversation, a fade, the menu, the intro or a room's way in -- it waits; one after another
// -- the user's; no sound yet)
const NOTICE = { fadeIn: 0.2, hold: 3, fadeOut: 0.4, dist: 1.5, drop: 0.12, w: 0.62, sparks: 26 };
// (the watch, Z -- the original's (026E:29F9): `uhr.blk` with the game's time on it, HH:MM:SS in the text font. In
// VR while Z is held (the user's): put before you as it is pressed, `w` m wide `dist` m off, a little over your eyes'
// height, and left there -- you look round it; under it a button, "+10 Minuten", the clock on by that much -- the
// user's, for an appointment or a shop's opening; not the original's time skips (a click on it + 3:12, `+` an hour))
const WATCH = { dist: 1.1, w: 0.42, drop: -0.03, scale: 6, button: { w: 0.26, gap: 0.01, px: [80, 16] } };   // (button.px: its canvas's pixels, before `scale`)
const WATCH_SKIP = 10;                   // minutes a click on its button
let watch = null;
const watchImg = new Image(); watchImg.src = '../assets/game/scenes/watch.png';
function showWatch() {
  const W = scenes.watch; if (!W || !watchImg.complete || !watchImg.naturalWidth) return;
  if (!watch) {
    const S = WATCH.scale, c = document.createElement('canvas'); c.width = watchImg.naturalWidth * S; c.height = watchImg.naturalHeight * S;
    const tex = canvasTexture(c, { mag: 'nearest' });
    const h = WATCH.w * c.height / c.width, group = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(WATCH.w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
    mesh.renderOrder = 58; group.add(mesh);
    // (the button: as the menu's, a bright frame, the letters in the game's font, dark blue behind them)
    const B = WATCH.button, bc = document.createElement('canvas'); bc.width = B.px[0] * S; bc.height = B.px[1] * S;
    const btex = canvasTexture(bc, { mag: 'nearest' });
    const bh = B.w * B.px[1] / B.px[0];
    const button = new THREE.Mesh(new THREE.PlaneGeometry(B.w, bh), new THREE.MeshBasicMaterial({ map: btex, transparent: true, depthTest: false, fog: false }));
    button.renderOrder = 58; button.position.y = -h / 2 - B.gap - bh / 2; group.add(button);
    group.visible = false; scene.add(group);
    watch = { group, mesh, c, tex, button, bc, btex, lit: null, shown: '' };
  }
  // (where you look, level, `dist` m off: there till Z is let go)
  const head = camera.getWorldPosition(new THREE.Vector3()), f = camera.getWorldDirection(new THREE.Vector3()).setY(0);
  if (f.lengthSq() < 1e-6) f.set(0, 0, -1);
  f.normalize();
  watch.group.position.copy(head).addScaledVector(f, WATCH.dist).add(new THREE.Vector3(0, -WATCH.drop, 0));
  watch.group.lookAt(head.x, watch.group.position.y, head.z);
  watch.group.visible = true; watch.shown = ''; watch.lit = null; tickWatch(); drawWatchButton(false);
}
function hideWatch() { if (watch) watch.group.visible = false; }   // (declarations: there from the start -- listeners above call them)
function watchOn() { return Boolean(watch?.group.visible); }
/** The watch's button drawn, pointed at (`lit`) or not. */
function drawWatchButton(lit) {
  if (!watch || watch.lit === lit) return;
  watch.lit = lit;
  const B = WATCH.button, S = WATCH.scale, g = watch.bc.getContext('2d'), font = scenes.font, white = talk.sheets.white, [w, h] = B.px, label = `+${WATCH_SKIP} Minuten`;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, watch.bc.width, watch.bc.height); g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
  g.fillStyle = MENU.back; g.fillRect(0, 0, w, h);
  if (lit) { g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(0, 0, w, h); }
  g.strokeStyle = MENU.frame; g.lineWidth = lit ? 2 : 1; g.strokeRect(0.5, 0.5, w - 1, h - 1);
  if (font && white) drawText(g, font, white, label, Math.round(w / 2 - widthOf(font, label) / 2), Math.round(h / 2 - 4));
  else { g.fillStyle = '#fff'; g.font = '9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h / 2); }
  watch.btex.needsUpdate = true;
}
/** Whether a ray points at the watch's button. */
const watchButtonAt = (r) => Boolean(watchOn() && r.intersectObject(watch.button, false)[0]);
/** The watch's button clicked: the clock on by WATCH_SKIP minutes (not with the clock stopped -- the game's end). */
function watchSkip() {
  if (!clockRuns()) return;
  addTime(game, 0, 0, WATCH_SKIP, 0);
  tickWatch();
}
/** The watch's face again when the time on it changes: the picture, its display's box black (f8), the time. */
function tickWatch() {
  if (!watchOn()) return;
  const two = (n) => String(Math.max(0, Number(game.get(n)) || 0) % 100).padStart(2, '0');   // (026E:0E97: two digits, a leading 0)
  const now = `${two('st')}:${two('minute')}:${two('sekunde')}`;
  if (now === watch.shown) return;
  watch.shown = now;
  const W = scenes.watch, S = WATCH.scale, g = watch.c.getContext('2d'), font = scenes.font, white = talk.sheets.white;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, watch.c.width, watch.c.height);
  g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
  g.drawImage(watchImg, 0, 0);
  g.fillStyle = '#000'; g.fillRect(...W.box);
  if (font && white) {
    const [h, m, sec] = now.split(':');
    [h, m, sec].forEach((t, i) => drawText(g, font, white, t, W.digits[i], W.row));
    W.colons.forEach((x) => drawText(g, font, white, ':', x, W.colonRow));
  }
  watch.tex.needsUpdate = true;
}
let notice = null;
let quietSince = 0;                       // (s: since when nothing has held the notices back)
const NOTICE_QUIET = 0.5;                // s of quiet before one is shown
// (the achievements told, not looked for: a variable changed -- what it names --, a conversation's line reached
// (Loretta's "pünktlich": the view says, vr/dialogue.js onLine) -- the user's)
game.onChange((ch) => ach.changed(ch, (n) => game.get(n)));
function tickAchievements(now) {
  const t = now / 1000;
  if (notice) {
    // (the menu opened over it: hidden, its time held -- on again once the menu is shut)
    if (menuOpen() && menu.page !== 'start') { notice.box.visible = false; notice.held ??= t; return; }
    if (notice.held !== undefined) { notice.t0 += t - notice.held; delete notice.held; notice.box.visible = true; }
    if (!stepNotice(t)) notice = null;
    return;
  }
  // (the start's menu -- Max's third wrong answer sends you there, the user's: shown over it, above its buttons)
  const onStart = menuOpen() && menu.page === 'start';
  // (in a conversation too -- on its panel's middle, over it: showNotice; "Der Abend vor dem Morgen danach" as Loretta
  // says it, not with Ankunft after her fanfare, the user's -- not while one is opening, its face loading: the notice
  // then came where you looked and the panel over it -- then after a moment's quiet)
  const busy = veil.visible || BODY.busy || (talkNow && !talk.mesh.visible)
    || (!onStart && (introJob || menuOpen() || (inRoom && inRoom.state !== 'in') || doorBusy()));
  if (busy) quietSince = t;
  // (a missed one told only once nothing is pending -- no conversation, no room script waiting on one: what the script
  // was about to do might still earn it, the user's)
  if (!busy && !talkNow && !roomRun?.eng?.suspended && ach.maybeMissed.size) ach.flushMissed((n) => game.get(n));
  if (!busy && t - quietSince >= NOTICE_QUIET && ach.queue.length) notice = showNotice(ach.queue.shift(), t, onStart);
}
function showNotice(a, t, above = false) {
  // (as wide as its longer line needs -- a long title not cut off, the user's -- 170 at least)
  const font0 = scenes.font, wOf = (t) => (font0 ? widthOf(font0, t) : t.length * 6);
  // (a missed one -- SHOW_MISSED: "Erfolg verpasst", grey, no sparks)
  const head = a.lost ? 'Erfolg verpasst' : 'Erfolg freigeschaltet', ink = a.lost ? '#8a90a6' : '#ffd34d';
  const S = 6, W = Math.max(170, 30 + Math.max(wOf(head), wOf(a.title)) + 12), H = 38, c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
  g.fillStyle = MENU.back; g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 4); g.fill();
  g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.roundRect(1.5, 1.5, W - 3, H - 3, 4); g.stroke();
  // (a trophy: a cup, its handles, its foot -- a missed one's struck through)
  g.fillStyle = ink; g.beginPath(); g.moveTo(9, 10); g.lineTo(21, 10); g.lineTo(19, 19); g.lineTo(11, 19); g.closePath(); g.fill();
  g.fillRect(14, 19, 2, 4); g.fillRect(11, 23, 8, 2);
  if (a.lost) { g.strokeStyle = '#d04040'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(6, 26); g.lineTo(24, 8); g.stroke(); }
  g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.arc(9, 13, 2.5, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(21, 13, 2.5, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  const font = scenes.font, white = talk.sheets.white, yellow = talk.sheets.yellow ?? white;
  const line = (txt, y, sheet) => { if (font && sheet) drawText(g, font, sheet, txt, 30, y); else { g.fillStyle = '#fff'; g.font = '8px sans-serif'; g.textBaseline = 'top'; g.fillText(txt, 30, y); } };
  line(head, 8, a.lost ? white : yellow); line(a.title, 21, white);
  const tex = canvasTexture(c, { mag: 'nearest' });
  const box = new THREE.Mesh(new THREE.PlaneGeometry(NOTICE.w * W / 170, NOTICE.w * H / 170), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, fog: false }));
  box.renderOrder = 60;
  // (where you look, now -- and there it stays)
  const eye = camera.getWorldPosition(new THREE.Vector3()), dir = camera.getWorldDirection(new THREE.Vector3());
  // (over the start's menu: above its buttons, on the camera as the menu is -- the sea's scene drifts under you there)
  if (above) { box.position.set(0, 0.42, -NOTICE.dist); camera.add(box); }
  else if (talk.mesh.visible) noticeOnTalk(box);
  else { box.position.copy(eye).addScaledVector(dir, NOTICE.dist); box.position.y -= NOTICE.drop; box.lookAt(eye); }
  const n = NOTICE.sparks, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * NOTICE.w; pos[i * 3 + 1] = (Math.random() - 0.3) * 0.1; pos[i * 3 + 2] = 0.01; vel.push([(Math.random() - 0.5) * 0.08, 0.12 + Math.random() * 0.22]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd34d, size: 0.012, transparent: true, opacity: 0, depthTest: false, fog: false }));
  sparks.visible = !a.lost;
  sparks.renderOrder = 61; box.add(sparks);
  if (!above) scene.add(box);
  return { box, sparks, pos, vel, t0: t, a };
}
/** A notice shown while a conversation is open: in the middle of its panel, over it, turned to you, as large as where
 *  it usually stands -- placed once, as any (the user's: not following it). */
function noticeOnTalk(box) {
  talk.mesh.geometry.computeBoundingBox();
  const c = talk.mesh.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(talk.mesh.matrixWorld);
  const eye = camera.getWorldPosition(new THREE.Vector3()), toEye = eye.clone().sub(c);
  const d = Math.max(0.5, toEye.length()); toEye.normalize();
  box.scale.setScalar(d / NOTICE.dist);
  box.position.copy(c).addScaledVector(toEye, 0.05);   // (5 cm before it, toward you)
  box.lookAt(eye);
}
function stepNotice(t) {
  const N = notice, u = t - N.t0, all = NOTICE.fadeIn + NOTICE.hold + NOTICE.fadeOut;
  if (u >= all) { N.box.parent?.remove(N.box); N.box.material.map.dispose(); N.box.material.dispose(); N.box.geometry.dispose(); N.sparks.geometry.dispose(); N.sparks.material.dispose(); return false; }
  N.box.material.opacity = u < NOTICE.fadeIn ? u / NOTICE.fadeIn : u > NOTICE.fadeIn + NOTICE.hold ? 1 - (u - NOTICE.fadeIn - NOTICE.hold) / NOTICE.fadeOut : 1;
  // (the sparks: up from the box for its first second and a half, fading)
  const life = 1.5;
  N.sparks.material.opacity = u < life ? Math.min(1, u / 0.1) * (1 - u / life) : 0;
  if (u < life) {
    for (let i = 0; i < N.vel.length; i++) { N.pos[i * 3] += N.vel[i][0] / 60; N.pos[i * 3 + 1] += N.vel[i][1] / 60; }
    N.sparks.geometry.attributes.position.needsUpdate = true;
  }
  return true;
}
const menuW = () => (menu?.page === 'options' || menu?.page === 'keys' ? OPT.w : menu?.page === 'achievements' ? ACH.wide : MENU.w);   // (a page's width: Optionen twice the rest's, Erfolge a fifth more)
/** The game's menu's height in its pixels: other pages sized as it is, their letters as large (sizeMenu's `by`). */
function gameMenuH() { const G = menuPage('game'); return MENU.pad + 4 + G.items.length * G.step - (G.step - 16) + MENU.pad; }
/** The menu's canvas and plane for a page `h` pixels high, scaled as one `by` high would be (MENU.m wide, at most
 *  `high` m high) -- `by` another page's: its letters as large as there. */
function sizeMenu(h, high = MENU.high, by = h) {
  const W = menuW();
  menu.canvas.width = W * MENU.S; menu.canvas.height = h * MENU.S;
  menu.mesh.material.map.dispose(); menu.mesh.material.map = canvasTexture(menu.canvas, { mag: 'nearest' });
  const wide = Math.min(MENU.m * W / MENU.w, (high * W) / (by * 1.2));   // (MENU.m wide -- a wider page as much wider -- at most `high` high: the longer list smaller)
  menu.mesh.scale.set(wide, (wide * h * 1.2) / W, 1);   // (a pixel 1.2 times as high as wide)
}
// (the achievements -- behind their own button, in the start's menu and the game's (the user's): every one with its
// state in the game loaded -- earned (its tick, in yellow), open (dimmed), missed (struck through, "Verpasst"; only with
// Optionen's "Verpasste Erfolge einblenden" on, SHOW_MISSED -- on at first; off, shown as open) -- in
// their sections, a description only once earned; a window of the list, scrolled by its buttons, the wheel,
// the arrow keys; Zurück or Escape back to the menu it came from)
const ACH = { top: 20, view: 180, row: 9, gap: 4, x: 8, w: 224, wide: 240, small: 0.75 };   // (small: the descriptions' size, the titles' 1 -- the user's; its window a fifth wider and taller than the menu's 200 x 150, `wide` x `view`, the letters as large: the user's)
const ACH_GROUPS = [['story', 'Geschichte'], ['job', 'Berufe'], ['extra', 'Extras']];
function showAchievements(from) {
  if (!menu) { showMenu(from); }
  const h = ACH.top + ACH.view + 24 + MENU.pad;
  const by = ACH.top + ACH.view + 6, bw = 52, gap = (ACH.wide - 3 * bw) / 4;
  const buttons = [['Hoch', () => scrollAchievements(-1)], ['Runter', () => scrollAchievements(1)], ['Zurück', () => showMenu(menu.from)]]
    .map(([label, act], k) => ({ label, act, x: gap + k * (bw + gap), y: by, w: bw }));
  Object.assign(menu, { page: 'achievements', from: from === 'achievements' ? 'start' : from, items: [], h, hover: -1, buttons, scroll: 0, top: 0, step: 1 });
  sizeMenu(h, 2.1 * h / (ACH.top + 150 + 24 + MENU.pad));   // (taller than the menu: 2.1 m as it was 150 rows of list -- its pixels as large now, the page larger)
  menu.mesh.visible = true;
  drawMenu();
}
// (Optionen: the music's volume and the effects', each a bar -- clicked where it is set -- with - and + beside it, ten
// a step; Zurück or Escape back to the menu it came from -- the user's: two volumes, not the one slider at the bottom)
const KEYS_COL = { pad: 20, name: 24, keys: 178, pw: 96 };   // (the page's columns: the action, its keys, its controller slot)
/** The Tastenbelegung's rows: the actions with keys, and the menu (Escape, fixed) -- each its controller slot. */
const PAD_ROWS = [...KEY_ACTIONS, ['menu', 'Menü', ['Escape', null]]];
function showKeys(from) {
  const rows = PAD_ROWS.length, top = 42, step = 18, by = top + rows * step + 50, h = by + 16 + MENU.pad + 4;
  const buttons = PAD_ROWS.map(([a], k) => ({ slot: a, x: OPT.w - KEYS_COL.pad - KEYS_COL.pw, y: top + k * step, w: KEYS_COL.pw,
    act: () => { if (menu.rebind === a) { setPadBind(a, null); menu.rebind = null; } else { menu.rebind = a; PAD.armed = false; } drawMenu(); } }));   // (clicked again while waiting: emptied)
  buttons.push({ label: 'Standard', x: OPT.w / 2 - 6 - 70, y: by, w: 70, act: () => { for (const k of Object.keys(PAD_BIND)) PAD_BIND[k] = PAD_DEFAULT[k] ?? null; savePadBind(); menu.rebind = null; drawMenu(); } });
  buttons.push({ label: 'Zurück', x: OPT.w / 2 + 6, y: by, w: 70, act: () => showOptions(menu.optionsFrom ?? 'start') });
  Object.assign(menu, { page: 'keys', optionsFrom: from, items: [], h, hover: -1, buttons, top: 0, step: 1, rebind: null, keysTop: top, keysStep: step });
  sizeMenu(h, MENU.high, gameMenuH());
  menu.mesh.visible = true;
  drawMenu();
}
function drawKeys(g) {
  const font = scenes.font, white = talk.sheets.white, yellow = talk.sheets.yellow ?? white;
  const text = (t, x, y, sheet = white) => { if (font && sheet) drawText(g, font, sheet, t, x, y); else { g.fillStyle = '#fff'; g.font = '8px sans-serif'; g.textBaseline = 'top'; g.fillText(t, x, y); } };
  const width = (t) => (font ? widthOf(font, t) : t.length * 5);
  const mid = (t, y, sheet) => text(t, Math.round(OPT.w / 2 - width(t) / 2), y, sheet);
  g.globalAlpha = 1; g.fillStyle = 'rgb(10, 22, 66)'; g.fillRect(2, 2, OPT.w - 4, menu.h - 4);
  g.strokeStyle = MENU.frame; g.lineWidth = 1; g.strokeRect(2.5, 2.5, OPT.w - 5, menu.h - 5);
  mid('Tastenbelegung', 10, yellow);
  const T = menu.keysTop, S = menu.keysStep, KX = KEYS_COL.keys;
  text('Tastatur', KX, T - 14, yellow); text('Controller', OPT.w - KEYS_COL.pad - KEYS_COL.pw, T - 14, yellow);
  PAD_ROWS.forEach(([, name, keys], k) => { text(name, KEYS_COL.name, T + k * S); text(keys.filter(Boolean).map(keyLabel).join(' / '), KX, T + k * S); });
  const y0 = T + PAD_ROWS.length * S + 6;
  mid(menu.rebind ? 'Controller-Taste drücken (nochmal anklicken: leeren)' : 'Ein Feld anklicken, dann die Controller-Taste drücken.', y0, menu.rebind ? yellow : white);
  mid(`Controller: ${padProfiles()}`, y0 + 12);
  mid(`Zuletzt gedrückt: ${PAD.last ?? '-'}`, y0 + 24);
  menu.buttons.forEach((b, k) => {
    const waiting = b.slot && menu.rebind === b.slot, lit = k === menu.hover || waiting;
    if (lit) { g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(b.x, b.y - 4, b.w, 17); }
    g.strokeStyle = MENU.frame; g.lineWidth = lit ? 2 : 1; g.strokeRect(b.x + 0.5, b.y - 3.5, b.w - 1, 16);
    const t = b.slot ? (waiting ? '...' : padLabel(PAD_BIND[b.slot])) : b.label;
    text(t, Math.round(b.x + b.w / 2 - width(t) / 2), b.y, waiting ? yellow : white);
  });
}
const OPT = { rows: [['music', 'Musik'], ['fx', 'Effekte']], top: 30, step: 34, bar: { x: 60, w: 96, h: 9 }, btn: 16, w: MENU.w * 2 };   // (w: its page twice the menu's, the user's)
const optBar = () => ({ ...OPT.bar, x: OPT.bar.x + (OPT.w - MENU.w) / 2 });   // (the volumes' bars in its middle)
XR.changed = () => { if (menu?.page === 'options') drawMenu(); };
// (Optionen: a missed achievement told the moment it is missed, as an earned one is -- Erfolge shows the missed ones
// always: on at first (first off -- the two missed in a game's first minutes gone: the user's, 2026-12-18), kept in the
// browser, the user's)
const SHOW_MISSED = { key: 'vr-show-missed', on: (() => { try { return localStorage.getItem('vr-show-missed') !== '0'; } catch { return true; } })(),
  set(v) { this.on = Boolean(v); try { localStorage.setItem(this.key, this.on ? '1' : '0'); } catch { /* (private mode) */ } optionsChanged(); } };
ach.tellMissed = () => SHOW_MISSED.on;   // (Optionen's "Verpasste Erfolge einblenden": a missed one told as it is missed, as an earned one is)
// (Optionen: which way you face coming out of a door on a room's back wall -- back out of a room behind it (moveToRoom),
// or walked from the corridor into a shop between it and the Erlebniswelt, the door drawn on its back wall the one you
// came by (enterRoom, ROOM_TURN_IN): 'off' facing the back wall, as always; 'on' your way kept, facing the door, straight
// -- turned round, no angle. On at first, kept in the browser, the user's (2026-12-28: An at first, and no "Nur in
// Erlebniswelt" between the two -- one kept from before counts as An).
// The LBS-Zentrale's shops (PANO_SHOPS) too: back out with 'on' facing as you were; else the place you left -- the
// counter's back wall, on the panorama the shop's counter: shopFacing)
const KEEP_FACING = { key: 'vr-keep-facing', ways: ['off', 'on'], names: { off: 'Aus', on: 'An' },
  way: (() => { try { return localStorage.getItem('vr-keep-facing') === 'off' ? 'off' : 'on'; } catch { return 'on'; } })(),
  next() { this.way = this.ways[(this.ways.indexOf(this.way) + 1) % this.ways.length]; try { localStorage.setItem(this.key, this.way); } catch { /* (private mode) */ } optionsChanged(); } };
// (Optionen: the snack machine and the bed, each "Original" -- the game's own rules -- or "Locker", ours: Locker at
// first, kept in the browser, the user's. Snackbar Locker: the original's, but the card only taken under 600 and out
// once at 600 -- nothing paid for nothing; Original: in up to 750, past 600 sick, burgers lost from over 600 (snackEaten).
// Schlafen Locker: the original's sleep, never more tired than you lay down -- MUEDE after it the larger of the original's
// and what you had; Original: as shipped (`schlaflocker`, shared/maxhints.js OURS: the bed's script reads it,
// tools/exportgame.py BED_FLOOR))
const choice = (key, def) => ({ key, ways: ['locker', 'original'], names: { locker: 'Locker', original: 'Original' },
  way: (() => { try { const v = localStorage.getItem(key); return v === 'locker' || v === 'original' ? v : def; } catch { return def; } })(),
  next() { this.way = this.way === 'locker' ? 'original' : 'locker'; try { localStorage.setItem(this.key, this.way); } catch { /* (private mode) */ } this.changed?.(); optionsChanged(); } });
const SNACKBAR = choice('vr-snackbar', 'locker'), SCHLAFEN = choice('vr-sleep', 'locker');
SCHLAFEN.changed = () => { OURS.schlaflocker = SCHLAFEN.way === 'locker' ? 1 : 0; };
SCHLAFEN.changed();
// (Optionen: two of the original's puzzles, each "Locker" -- ours, at first -- or "Original" (the user's, 2026-12-28).
// Treppen Locker: the four down-only staircases on E16..E17 where stairs from above set you down walked back up
// (vr/corridor.js stairsBacks; README "one-way stairs"); Original: one way, as shipped -- the view built again, every
// variant built at load (STAIR_BACKS), in a room or the lift with the corridor's next build.
// Schalter Locker: each switch powers one thing; Original: the four switches' combinations, the labels saying
// them (`schalteroriginal` 1, shared/maxhints.js OURS: the scripts read it, tools/exportgame.py ORIGINAL_ON))
const TREPPEN = choice('vr-stairs', 'locker'), SCHALTER = choice('vr-switches', 'locker');
TREPPEN.changed = () => {
  STAIR_BACKS.on = TREPPEN.way === 'locker';
  if (baked && here && world && !warming && !inRoom && !inLift) rebuild(here, { ...poseOf(here) });
};
SCHALTER.changed = () => { OURS.schalteroriginal = SCHALTER.way === 'original' ? 1 : 0; };
SCHALTER.changed();

// (the statistics, docs/metrics.md (the user's, 2026-12-29): the game state sent with every event -- numbers only (Max's
// hint once went with Stufe and robot as a `stand`: a spoiler in every request, the two numbers sent anyway -- the
// user's); never a name or a save --
// and the events read from the game's changes and the page's state. vr/metrics.js sends only from the hosted page)
metrics.state = () => {
  const v = (n) => Number(game.get(n)) || 0;
  const xs = XR.state === 'active' ? renderer.xr.getSession?.() : null;
  return { stufe: v('stufe'), robot: v('robot'), dream: v('dream'),
    days: v('tag'), money: v('money'), muede: v('muede'), kalorie: v('kalorie'), etage: v('etage'),
    headset: XR.state === 'active' ? 'in session' : XR.state === 'ready' ? 'available' : 'none',
    ...(xs ? { input: [...(xs.inputSources ?? [])].some((i) => i.hand) ? 'hands' : 'controllers' } : {}) };
};
const STORY_VARS = ['stufe', 'robot', 'dream'], SIDE_VARS = ['kurier', 'almaata', 'tomspiel'];
game.onChange((ch) => {
  if (!ch || metricsQuiet) return;   // (a game loaded: all at once, not progress)
  for (const n of STORY_VARS) if (n in ch && ch[n][0] !== ch[n][1]) track('story', n, { value: Number(ch[n][1]) || 0, detail1: `${Number(ch[n][0]) || 0} -> ${Number(ch[n][1]) || 0}` });
  for (const n of SIDE_VARS) if (n in ch && ch[n][0] !== ch[n][1]) track('side', n, { value: Number(ch[n][1]) || 0, detail1: `${Number(ch[n][0]) || 0} -> ${Number(ch[n][1]) || 0}` });
});
// (a sleep: a flat's bed script moving the clock by 3, 8 or 12 hours (docs/time-and-body.md) -- the hours, and tiredness
// as you clicked the bed and once the night is gone (high is rested). Before, any drop in tiredness: every game hour
// one, the bed's own halving mid-script -- a wrong number, events without a bed, the user's, 2026-12-30)
let bedFrom = null;
function sleepMetric(c) {
  if (!/^spiel\d+$/.test(String(roomRun?.room ?? ''))) return;
  const at = (v) => ((Number(v.tag) || 0) * 24 + (Number(v.st) || 0)) * 60 + (Number(v.minute) || 0);
  const h = Math.round((at(c.after) - at(c.before)) / 60);
  if (![3, 8, 12].includes(h)) return;
  const from = bedFrom ?? (Number(c.before.muede) || 0), to = Number(c.after.muede) || 0;
  track('sleep', 'slept', { value: h, detail1: `muede ${from} -> ${to}` });
  bedFrom = null;
}
// (once a second: the lift entered and left, achievements earned or missed -- against what was known; every 30 minutes
// all of them counted)
function metricsBaseline() {   // (a game begun or loaded: its achievements as they are, not told as new; its changes a moment unheard)
  metricsQuiet = true; setTimeout(() => { metricsQuiet = false; achKnown = { earned: new Set(ach.earned), missed: new Set(ach.missedSeen) }; optionsChanged(true); }, 1500);
}
if (metrics.on) setInterval(() => {
  try {
    if (Boolean(inLift) !== liftWas) { liftWas = Boolean(inLift); track('lift', liftWas ? 'enter' : 'leave', { value: Number(game.get('etage')) || 0 }); }
    if (!ach.active || metricsQuiet) return;
    for (const id of ach.earned) if (!achKnown.earned.has(id)) { achKnown.earned.add(id); track('achievement', 'earned', { name: id }); }
    for (const id of ach.missedSeen) if (!achKnown.missed.has(id)) { achKnown.missed.add(id); track('achievement', 'missed', { name: id }); }
    if (Date.now() - achSummaryAt > 30 * 60000) {
      achSummaryAt = Date.now();
      const n = ach.list?.length ?? 0, e = ach.earned.size, m = ach.missedSeen.size;
      track('achievement', 'summary', { value: e, detail1: `earned ${e} missed ${m} open ${Math.max(0, n - e - m)}`, detail2: [...ach.earned].join(',') });
    }
  } catch { /* (statistics never break the game) */ }
}, 1000);
/** Optionen's switches and volumes, one line -- sent 2 s after the last change (a volume's steps one event), or at once. */
function optionsChanged(now = false) {
  clearTimeout(optionsTimer);
  const go = () => { try {
    track('options', now ? 'at start' : 'changed', { detail1: `snackbar ${SNACKBAR.way}, schlafen ${SCHLAFEN.way}, treppen ${TREPPEN.way}, schalter ${SCHALTER.way}, blick ${KEEP_FACING.way}, verpasst ${SHOW_MISSED.on ? 'an' : 'aus'}`,
      detail2: `musik ${Math.round(VOL.music / 10) * 10}, effekte ${Math.round(VOL.fx / 10) * 10}` });
  } catch { /* (before the switches are there) */ } };
  if (now) go(); else optionsTimer = setTimeout(go, 2000);
}
/** Optionen's rows under the volumes: the VR line's y (vy), each switch's row (missed, facing -- its two lines), the two
 *  buttons'; the names from `left`, the values' boxes at x, vw wide -- as wide as the widest value, the same for both. */
function optLayout() {
  const vy = OPT.top + OPT.rows.length * OPT.step, font = scenes.font;
  const vw = Math.max(...['An', 'Aus', ...Object.values(KEEP_FACING.names), ...Object.values(SNACKBAR.names)].map((t) => (font ? widthOf(font, t) : t.length * 5))) + 14;
  const snack = vy + 44 + 30, last = snack + 20 * 3;   // (Snackbar, Schlafen, Treppen, Schalter: 20 apart)
  return { vy, left: 30, x: OPT.w - 30 - vw, vw, missed: vy + 22, facing: vy + 44, snack, sleep: snack + 20, stairs: snack + 40, switches: last, keys: last + 20 + 14, wipe: last + 20 + 36, back: last + 20 + 58 };
}
function showOptions(from) {
  if (!menu) showMenu(from);
  const L = optLayout(), h = L.back + 16 + MENU.pad;   // (the volumes, the VR line, the switches' rows, the two buttons)
  const buttons = [];
  OPT.rows.forEach(([kind], k) => {
    const y = OPT.top + k * OPT.step + 12, b = optBar();
    buttons.push({ label: '-', x: b.x - OPT.btn - 6, y, w: OPT.btn, act: () => { setVolume(kind, VOL[kind] - 10); drawMenu(); } });
    buttons.push({ label: '', bar: kind, x: b.x, y, w: b.w, actAt: (x) => { setVolume(kind, ((x - b.x) / b.w) * 100); drawMenu(); } });
    buttons.push({ label: '+', x: b.x + b.w + 6, y, w: OPT.btn, act: () => { setVolume(kind, VOL[kind] + 10); drawMenu(); } });
  });
  // (missed achievements shown in Erfolge -- struck through, "Verpasst" -- or not, as open: off at first, the user's)
  buttons.push({ label: '', toggle: () => (SHOW_MISSED.on ? 'An' : 'Aus'), lit: () => SHOW_MISSED.on, x: L.x, y: L.missed, w: L.vw, act: () => { SHOW_MISSED.set(!SHOW_MISSED.on); drawMenu(); } });
  // (the facing in rooms behind rooms: Aus, An in turn -- KEEP_FACING)
  buttons.push({ label: '', toggle: () => KEEP_FACING.names[KEEP_FACING.way], lit: () => KEEP_FACING.way !== 'off', x: L.x, y: L.facing + 5, w: L.vw, act: () => { KEEP_FACING.next(); drawMenu(); } });
  // (the snack machine and the bed: Locker, Original in turn -- SNACKBAR, SCHLAFEN; Locker's tip while pointed at, the user's)
  for (const [o, y, tip] of [[SNACKBAR, L.snack, 'Essen kann Hunger nicht verstärken.'], [SCHLAFEN, L.sleep, 'Schlaf kann Müdigkeit nicht verstärken.'],
    [TREPPEN, L.stairs, 'Keine Einbahntreppen in E16 und E17.'], [SCHALTER, L.switches, 'Vereinfachte Schalterrätsel gegen Ende des Spiels.']])
    buttons.push({ label: '', toggle: () => o.names[o.way], lit: () => o.way === 'locker', tip: () => (o.way === 'locker' ? tip : null), x: L.x, y, w: L.vw, act: () => { o.next(); drawMenu(); } });
  // (everything the page keeps in the browser -- asked first in a game: the 'wipe' page; as wide as the menu's buttons)
  buttons.push({ label: 'Tastenbelegung', x: (OPT.w - MENU.w) / 2 + MENU.bx, y: L.keys, w: MENU.w - 2 * MENU.bx, act: () => showKeys(menu.from) });   // (the keys' own page -- showKeys)
  buttons.push({ label: 'Browserdaten löschen', x: (OPT.w - MENU.w) / 2 + MENU.bx, y: L.wipe, w: MENU.w - 2 * MENU.bx, act: () => { const back = menu.from; if (back !== 'game') { wipeBrowserData(); return; } showMenu('wipe'); menu.optionsFrom = back; } });
  buttons.push({ label: 'Zurück', x: (OPT.w - 60) / 2, y: L.back, w: 60, act: () => showMenu(menu.from) });
  Object.assign(menu, { page: 'options', from: from === 'options' ? 'start' : from, items: [], h, hover: -1, buttons, top: 0, step: 1 });
  sizeMenu(h, MENU.high, gameMenuH());   // (its letters as large as the game's menu's -- sized by its own height they came out half as large, blurred: the user's)
  menu.mesh.visible = true;
  drawMenu();
}
function drawOptions(g) {
  const font = scenes.font, white = talk.sheets.white, yellow = talk.sheets.yellow ?? white;
  const text = (t, x, y, sheet = white) => { if (font && sheet) drawText(g, font, sheet, t, x, y); else { g.fillStyle = '#fff'; g.font = '8px sans-serif'; g.textBaseline = 'top'; g.fillText(t, x, y); } };
  const width = (t) => (font ? widthOf(font, t) : t.length * 5);
  g.globalAlpha = 1; g.fillStyle = 'rgb(10, 22, 66)'; g.fillRect(2, 2, OPT.w - 4, menu.h - 4);
  g.strokeStyle = MENU.frame; g.lineWidth = 1; g.strokeRect(2.5, 2.5, OPT.w - 5, menu.h - 5);
  text('Optionen', Math.round(OPT.w / 2 - width('Optionen') / 2), 10, yellow);
  OPT.rows.forEach(([kind, name], k) => {
    const y = OPT.top + k * OPT.step, b = optBar(), v = VOL[kind];
    text(name, b.x - OPT.btn - 6, y);
    const pct = `${v} %`; text(pct, b.x + b.w + 6 + OPT.btn - width(pct), y);
    // (the bar: filled as far as it is set)
    g.strokeStyle = MENU.frame; g.lineWidth = 1; g.strokeRect(b.x + 0.5, y + 12 - 3.5, b.w - 1, b.h + 3);
    g.fillStyle = '#ffd34d'; g.fillRect(b.x + 2, y + 12 - 2, Math.round((b.w - 4) * v / 100), b.h);
  });
  // (WebXR: whether a headset can be used here -- XR_TEXT)
  const vy = OPT.top + OPT.rows.length * OPT.step;
  const st = `VR: ${XR_TEXT[XR.state] ?? XR.state}`; text(st, Math.round(OPT.w / 2 - width(st) / 2), vy, XR.state === 'ready' || XR.state === 'active' ? yellow : white);
  // (the switches: each its name on the left, its value on the right -- SHOW_MISSED, KEEP_FACING in two lines)
  const L = optLayout();
  text('Verpasste Erfolge einblenden', L.left, L.missed);
  text('Blickrichtung beibehalten', L.left, L.facing); text('in verschachtelten Räumen', L.left, L.facing + 10);
  text('Snackbar', L.left, L.snack); text('Schlafen', L.left, L.sleep);
  // (the four of stairsBacks: E16 37/12 blau, 60/12 gelb; E17 60/12, 59/13 gelb -- baked.js sectorOf)
  text('Treppen', L.left, L.stairs); text('Schalter', L.left, L.switches);
  menu.buttons.forEach((b, k) => {
    if (b.bar) return;
    const lit = k === menu.hover;
    if (lit) { g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(b.x, b.y - 4, b.w, 17); }
    g.strokeStyle = MENU.frame; g.lineWidth = lit ? 2 : 1; g.strokeRect(b.x + 0.5, b.y - 3.5, b.w - 1, 16);
    const label = b.toggle ? b.toggle() : b.label;
    text(label, Math.round(b.x + b.w / 2 - width(label) / 2), b.y, b.toggle && b.lit() ? yellow : white);
  });
  // (the switch pointed at: its tip, if it has one, centred in the free line under the switches -- covering nothing)
  const tip = menu.buttons[menu.hover]?.tip?.();
  if (tip) text(tip, Math.round(OPT.w / 2 - width(tip) / 2), L.switches + 18, yellow);
}
/** The list's lines, laid out: { y, h, draw(g, y) } each, its height in all. */
function achievementLines() {
  const font = scenes.font, out = []; let y = 0;
  const get = (n) => game.get(n);
  for (const [group, name] of ACH_GROUPS) {
    const list = ach.list.filter((a) => a.group === group);
    if (!list.length) continue;
    out.push({ y, h: 15, head: name }); y += 15;   // (its line, 2 down its name, then the gap between two titles: ACH.gap)
    for (const a of list) {
      const st = ach.status(a, get);   // (missed shown always -- SHOW_MISSED its notice the moment it is missed, the user's)
      // (its description only once earned -- open or missed, the title alone, the user's)
      const desc = st !== 'earned' ? [] : font ? wrapText(font, a.description, (ACH.w - 10) / ACH.small) : [a.description];
      if (st === 'missed') desc.unshift(null);   // ("Verpasst" a line of its own, under the title)
      const hh = ACH.row * (1 + desc.length * ACH.small) + ACH.gap;
      out.push({ y, h: hh, a, st, desc }); y += hh;
    }
  }
  return { lines: out, total: y };
}
function scrollAchievements(dir) {
  if (menu?.page !== 'achievements') return;
  const { total } = achievementLines();
  menu.scroll = Math.max(0, Math.min(Math.max(0, total - ACH.view), menu.scroll + dir * (ACH.view - 20)));
  drawMenu();
}
function drawAchievements(g) {
  const font = scenes.font, white = talk.sheets.white, yellow = talk.sheets.yellow ?? white;
  const text = (t, x, y, sheet = white) => { if (font && sheet) drawText(g, font, sheet, t, x, y); else { g.fillStyle = '#fff'; g.font = '8px sans-serif'; g.textBaseline = 'top'; g.fillText(t, x, y); } };
  const width = (t) => (font ? widthOf(font, t) : t.length * 5);
  g.globalAlpha = 1; g.fillStyle = 'rgb(10, 22, 66)'; g.fillRect(2, 2, ACH.wide - 4, menu.h - 4);   // (opaque: the corridor behind not through the list)
  g.strokeStyle = MENU.frame; g.lineWidth = 1; g.strokeRect(2.5, 2.5, ACH.wide - 5, menu.h - 5);
  const n = ach.list.length, got = ach.list.filter((a) => ach.earned.has(a.id)).length, head = `Erfolge   ${got} / ${n}`;
  text(head, Math.round(ACH.wide / 2 - width(head) / 2), 8, yellow);
  const { lines } = achievementLines();
  g.save(); g.beginPath(); g.rect(0, ACH.top, ACH.wide, ACH.view); g.clip();
  for (const L of lines) {
    const y = ACH.top + L.y - menu.scroll;
    if (y + L.h < ACH.top || y > ACH.top + ACH.view) continue;
    g.globalAlpha = 1;
    if (L.head) { g.fillStyle = 'rgba(242, 246, 255, 0.35)'; g.fillRect(ACH.x, y + 0.5, ACH.w, 0.5); text(L.head, ACH.x, y + 2, yellow); continue; }   // (the line above the heading -- the user's)
    const { a, st, desc } = L;
    g.globalAlpha = st === 'earned' ? 1 : st === 'missed' ? 0.4 : 0.6;
    if (st === 'earned') {   // (a tick)
      g.strokeStyle = '#ffd34d'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ACH.x, y + 4); g.lineTo(ACH.x + 2.5, y + 6.5); g.lineTo(ACH.x + 6.5, y + 1); g.stroke();
    } else { g.strokeStyle = MENU.frame; g.lineWidth = 0.8; g.strokeRect(ACH.x + 0.5, y + 1.5, 5, 5); }
    // (the title its full size -- narrowed to the row if too long for it)
    const tw = width(a.title), fit = Math.min(1, (ACH.w - 10) / tw);
    g.save(); g.translate(ACH.x + 10, y); g.scale(fit, 1); text(a.title, 0, 0, st === 'earned' ? yellow : white); g.restore();
    if (st === 'missed') { g.fillStyle = MENU.frame; g.fillRect(ACH.x + 10, y + 4, tw * fit, 0.8); }   // (struck through)
    desc.forEach((d, k) => {   // (smaller than the title; "Verpasst" first if missed, in yellow)
      g.save(); g.translate(ACH.x + 10, y + ACH.row * (1 + k * ACH.small)); g.scale(ACH.small, ACH.small);
      if (d === null) { const ga = g.globalAlpha; g.globalAlpha = 0.85; text('Verpasst', 0, 0, yellow); g.globalAlpha = ga; } else text(d, 0, 0);
      g.restore();
    });
  }
  g.restore();
  // (more above, more below: a fade at the window's edge)
  g.globalAlpha = 1;
  for (const b of menu.buttons) {
    const lit = menu.buttons.indexOf(b) === menu.hover;
    if (lit) { g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(b.x, b.y - 4, b.w, 17); }
    g.strokeStyle = MENU.frame; g.lineWidth = lit ? 2 : 1; g.strokeRect(b.x + 0.5, b.y - 3.5, b.w - 1, 16);
    text(b.label, Math.round(b.x + b.w / 2 - width(b.label) / 2), b.y);
  }
}
function drawMenu() {
  // (each line a button of its own -- the user's: a bright frame, the letters bright in the game's font (the
  // conversations', `scenes.font`'s white sheet), nothing behind them: the dark water through; pointed at, lit; not
  // there yet, dimmed)
  const { canvas: c, items } = menu, S = MENU.S, g = c.getContext('2d'), font = scenes.font, sheet = talk.sheets.white;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.setTransform(S, 0, 0, S, 0, 0);
  if (menu.page === 'achievements') { drawAchievements(g); g.globalAlpha = 1; menu.mesh.material.map.needsUpdate = true; return; }
  if (menu.page === 'options') { drawOptions(g); g.globalAlpha = 1; menu.mesh.material.map.needsUpdate = true; return; }
  if (menu.page === 'keys') { drawKeys(g); g.globalAlpha = 1; menu.mesh.material.map.needsUpdate = true; return; }
  // (its question: on the dark blue, as the buttons in the game, each line in the middle)
  if (menu.titleLines?.length) {
    const L = menu.titleLines, y0 = MENU.pad;
    g.globalAlpha = 1; g.fillStyle = MENU.back; g.fillRect(MENU.pad, y0 - 3, MENU.w - 2 * MENU.pad, L.length * 10 + 6);
    L.forEach((line, i) => {
      if (font && sheet) drawText(g, font, sheet, line, Math.round(MENU.w / 2 - widthOf(font, line) / 2), y0 + i * 10);
      else { g.fillStyle = '#fff'; g.font = '9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(line, MENU.w / 2, y0 + i * 10); }
    });
  }
  items.forEach((it, k) => {
    const y = menu.top + k * menu.step, lit = k === menu.hover && !it.off;
    // (in the game -- Escape -- each on dark blue: over the bright corridor the letters lost, the user's; at the start
    // nothing behind them, the night sea through)
    const inGame = ['game', 'leave', 'wipe'].includes(menu.page) || (menu.page === 'error' && menu.errorFrom === 'game');   // (its questions too)
    if (inGame) { g.globalAlpha = 1; g.fillStyle = MENU.back; g.fillRect(MENU.bx, y - 4, MENU.w - 2 * MENU.bx, 17); }
    g.globalAlpha = it.off ? 0.4 : 1;
    if (lit) { g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(MENU.bx, y - 4, MENU.w - 2 * MENU.bx, 17); }
    g.strokeStyle = MENU.frame; g.lineWidth = lit ? 2 : 1;
    g.strokeRect(MENU.bx + 0.5, y - 3.5, MENU.w - 2 * MENU.bx - 1, 16);
    if (font && sheet) drawText(g, font, sheet, it.label, Math.round(MENU.w / 2 - widthOf(font, it.label) / 2), y);
    else { g.fillStyle = '#fff'; g.font = '9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(it.label, MENU.w / 2, y); }
  });
  g.globalAlpha = 1;
  menu.mesh.material.map.needsUpdate = true;
}
/** Whether the menu is open -- over everything, and holding the game: its session's clock stopped (the frame loop). */
function menuOpen() { return Boolean(menu?.mesh.visible); }
function openMenu(page = 'start') { showMenu(page); menu.mesh.visible = true; }
function closeMenu() { if (menu) menu.mesh.visible = false; }
// (the desk -- the user's, 2026-12-31: in a headset the start happens at a desk in the dark, an old CRT on it showing the
// night sea and the start's menu, then the intro, from a camera of its own (crtCam) -- the head can't be moved, so the
// intro's camera can't be yours. At its end, to black, and you stand in the hall. Up whenever the intro's job is on in a
// headset (the menu before it too): entering or leaving the headset mid-way moves it onto the screen or back
// (viewMode). vr/desk.js)
const crtCam = new THREE.PerspectiveCamera(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(90) / 2) / (4 / 3)) * 180 / Math.PI, 4 / 3, 0.0625, 250);   // (90 degrees across: the desktop's 107 too wide for a 4:3 tube)
crtCam.layers.enable(OVER); scene.add(crtCam);   // (the menu on it -- OVER; in the scene: what hangs on it drawn)
const DESK = { d: null, was: false, fadeIn: null, last: performance.now() };
// (?desk: the desk on the desktop too -- the user's, 2026-12-31: to try it without a headset; the mouse as the
// controller's ray, a drag to look round)
const DESK_TRY = new URLSearchParams(location.search).has('desk');
const deskOn = () => (renderer.xr.isPresenting || DESK_TRY) && Boolean(introJob) && !XR_ALIGN.want;
/** The camera the intro moves: the screen's at the desk, else yours. */
const introCam = () => (DESK.was ? crtCam : camera);
/** What shows the game now -- the switch every mode-dependent part asks (the user's: one place, not each its own):
 *  'screen' the desktop, 'vr' a headset in the world, 'desk' a headset at the desk. */
const viewMode = () => (DESK.was ? 'desk' : renderer.xr.isPresenting ? 'vr' : 'screen');
const fadeBall = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
fadeBall.renderOrder = 1e9 + 5; fadeBall.layers.set(HUD_LAYER); fadeBall.visible = false; camera.add(fadeBall);   // (the headset's own black: the desk's end)
const fadeTo = (k) => { fadeBall.visible = k > 0; fadeBall.material.opacity = Math.min(1, Math.max(0, k)); };
const crtRaycaster = new THREE.Raycaster(); crtRaycaster.layers.enable(OVER);
/** A ray on the desk's screen as the screen's camera's own (its menu clicked through the glass); null off it. */
function crtRay(r) { const uv = DESK.d?.uvOf(r); if (!uv) return null; crtRaycaster.setFromCamera({ x: uv.u * 2 - 1, y: uv.v * 2 - 1 }, crtCam); return crtRaycaster; }
/** The intro's end at the desk: to black over 0.4 s, then the hall (endIntro, alignHead) and back from black. */
function deskOut(now) {
  const J = introJob; J.out ??= now;
  const k = (now - J.out) / 0.4; fadeTo(k);
  if (k >= 1) { endIntro(true); DESK.fadeIn = performance.now() / 1000 + 0.1; }
}
function holdDesk() {
  const now = performance.now(), dt = Math.min(0.1, (now - DESK.last) / 1000); DESK.last = now;
  const on = deskOn();
  if (on && !DESK.was) {
    const d = DESK.d ??= (() => { const d = makeDesk(); xrPad.add(d.group); return d; })();
    const f = camera.getWorldDirection(new THREE.Vector3()); xrPad.worldToLocal(f.add(headPos())).sub(camera.position).setY(0);
    if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
    d.place(camera.position, f); d.group.visible = true; d.on = true;
    if (!renderer.xr.isPresenting) {   // (?desk on the desktop: looking at the screen -- a head would look down at it itself)
      d.group.updateMatrixWorld(true); camera.rotation.order = 'YXZ'; camera.lookAt(d.screen.getWorldPosition(new THREE.Vector3()));
      yaw = camera.rotation.y; pitch = camera.rotation.x;
    }
  } else if (!on && DESK.was) { DESK.d.group.visible = false; DESK.d.on = false; }
  DESK.was = on;
  DESK.d?.tick(dt);
  if (on && renderer.xr.isPresenting && menuOpen() && pointers[lastHand]) { aimController(pointers[lastHand]); const r = crtRay(ray); if (r) menuHover(r); else if (menu.hover !== -1) { menu.hover = -1; drawMenu(); } }
  if (DESK.fadeIn !== null) { const k = 1 - (now / 1000 - DESK.fadeIn) / 0.4; fadeTo(k); if (k <= 0) DESK.fadeIn = null; }
}
/** The frame at the desk: the screen's picture (the world from crtCam, as a desktop sees it -- WebXR off for it), then
 *  the headset's view of the desk alone on black. */
const DESK_BLACK = new THREE.Color(0x000000);
function renderDesk() {
  const d = DESK.d, xrOn = renderer.xr.enabled, rt = renderer.getRenderTarget();
  crtCam.add(veil);   // (a script's fade on the screen, not over the desk)
  renderer.xr.enabled = false; renderer.setRenderTarget(d.target); renderer.render(scene, crtCam); renderer.setRenderTarget(rt); renderer.xr.enabled = xrOn;
  camera.add(veil);
  const mask = camera.layers.mask, bg = scene.background, fog = scene.fog;
  camera.layers.set(DESK_LAYER); camera.layers.enable(HUD_LAYER); scene.background = DESK_BLACK; scene.fog = null;
  renderer.render(scene, camera);
  camera.layers.mask = mask; scene.background = bg; scene.fog = fog;
}
// (the keyboard to point at, in a headset only -- the user's, 2026-12-31: where the game takes typed keys -- a
// conversation asking a line, a room owning the keyboard (the organ, the music shop), the Notizbuch -- put low before you
// as it appears, tilted toward you like a desk's, out of the way of what you look at; its keys sent as a real keyboard's
// through onKey: vr/vkeyboard.js)
let vkb = null;
const keyboard = () => vkb ??= (() => { const k = makeKeyboard({ font: talk.font ?? scenes.font, sheet: talk.sheets.white }); xrPad.add(k.mesh); return k; })();
const keyboardWants = () => (!renderer.xr.isPresenting || menuOpen() || XR_ALIGN.want ? null
  : notebook.open ? 'notebook'
  : talk.mesh.visible && talk.asking && !talk.writing ? 'talk'   // (only once their line is written: the answer to type due -- not while Max talks, the user's)
  : inRoom && inRoom.state === 'in' && roomRun?.keysOwn && !talk.mesh.visible ? 'room' : null);
function holdKeyboard() {
  const mode = keyboardWants();
  if (!mode) { if (vkb?.visible) vkb.hide(); return; }
  const k = keyboard(), was = k.visible;
  k.show(mode);
  if (!was) {   // (placed as it appears: 75 cm before you the way you look, 35 cm under the eye, tilted toward you -- higher,
    // further off and bigger than at first (half a metre, 55 cm under, 62 cm wide: too low, the user's, 2026-12-31))
    const f = camera.getWorldDirection(new THREE.Vector3()); xrPad.worldToLocal(f.add(headPos())).sub(camera.position).setY(0);
    if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
    k.mesh.position.copy(camera.position).addScaledVector(f, 0.75); k.mesh.position.y -= 0.35;
    k.mesh.rotation.set(-0.45, Math.atan2(-f.x, -f.z), 0, 'YXZ');
  }
  if (pointers[lastHand]) { aimController(pointers[lastHand]); k.hover(ray); }
}
// (the controllers' and a gamepad's buttons -- the user's, 2026-12-31: as the actions' keys, through onKey, so they
// count wherever the keys do. A headset's controllers: one input an action, assigned on the Tastenbelegung (PAD_BIND,
// kept in the browser) -- an input `<hand>-b<i>` a button (xr-standard: 0 the trigger -- the pointer's click, never
// assigned -- 1 the grip, 3 the stick pressed, 4 A / X, 5 B / Y), `<hand>-<up|down|left|right>` the stick pushed that
// way (axes 2, 3; a controller with two axes only, 0, 1), `<hand>-pad-<way>` a touchpad's (axes 0, 1 beside a stick).
// A stick a button past 0.6, let go under 0.3. Its defaults: the left stick the steps, the right one's sideways the
// turns, pressed the reset; B the menu, Y the Notizbuch, X the watch while held. A gamepad (the standard mapping, off a
// headset): fixed -- the D-pad the steps, LB / RB the turns, the right stick pressed the reset, Start the menu, Back the
// Notizbuch, Y the watch)
const PAD = { was: new Map(), on: new Map(), armed: false, last: null, profiles: '' };
const PAD_DEFAULT = { forward: 'l-up', back: 'l-down', left: 'l-left', right: 'l-right', turnLeft: 'r-left', turnRight: 'r-right', reset: 'r-b3', notebook: 'l-b5', watch: 'l-b4', menu: 'r-b5' };
const PAD_BIND = (() => {
  const b = { ...PAD_DEFAULT };
  try { const kept = JSON.parse(localStorage.getItem('vr-pad') || '{}'); for (const k of Object.keys(b)) if (k in kept) b[k] = typeof kept[k] === 'string' && kept[k] ? kept[k] : null; } catch { /* (private mode, or none) */ }
  return b;
})();
const savePadBind = () => { try { localStorage.setItem('vr-pad', JSON.stringify(PAD_BIND)); } catch { /* (private mode) */ } };
/** Action `a`'s controller input set (null: none) -- an action that had it given `a`'s old one. */
function setPadBind(a, id) {
  if (id) for (const o of Object.keys(PAD_BIND)) if (o !== a && PAD_BIND[o] === id) PAD_BIND[o] = PAD_BIND[a];
  PAD_BIND[a] = id; savePadBind();
}
const PAD_WAY = { up: 'hoch', down: 'runter', left: 'links', right: 'rechts' };
/** An input's name on the page: the hand, the button's name by xr-standard and its number -- what to report. */
function padLabel(id) {
  if (!id) return '-';
  const m = /^([lrn])-(?:b(\d+)|(pad-)?(up|down|left|right))$/.exec(id); if (!m) return id;
  const H = { l: 'L', r: 'R', n: '' }[m[1]];
  if (m[4]) return `${H} ${m[3] ? 'Pad' : 'Stick'} ${PAD_WAY[m[4]]}`.trim();
  const i = Number(m[2]), name = [null, 'Griff', 'Touchpad', 'Stick'][i] ?? (i === 4 ? (m[1] === 'l' ? 'X' : 'A') : i === 5 ? (m[1] === 'l' ? 'Y' : 'B') : 'Taste');
  return `${H} ${name} (${i})`.trim();
}
/** The headset's controllers' profiles (WebXR's names, the most specific first), else a gamepad's id. */
function padProfiles() {
  if (PAD.profiles) return PAD.profiles;
  const gp = [...(navigator.getGamepads?.() ?? [])].find(Boolean);
  return gp ? gp.id.slice(0, 48) : 'keiner gefunden';
}
function padAction(action, down) {
  if (action === 'watch') { if (down) onKey({ key: '', action, target: null, ctrlKey: false, altKey: false, metaKey: false, repeat: false, preventDefault() {} }); else hideWatch(); return; }
  if (!down) return;
  if (action === 'reset' && renderer.xr.isPresenting) { realign(0); return; }   // (in a headset: back on your spot, facing the way the rig does)
  onKey({ key: action === 'menu' ? 'Escape' : '', action: action === 'menu' ? null : action, target: null, ctrlKey: false, altKey: false, metaKey: false, repeat: false, preventDefault() {} });
}
const GAMEPAD_MAP = [[12, 'forward'], [13, 'back'], [14, 'left'], [15, 'right'], [4, 'turnLeft'], [5, 'turnRight'], [11, 'reset'], [9, 'menu'], [8, 'notebook'], [3, 'watch']];
/** The headset's controllers' inputs now: id -> held (sticks with their give, PAD.on the last frame's). */
function xrInputs() {
  const on = new Map(), profiles = [];
  for (const src of renderer.xr.getSession()?.inputSources ?? []) {
    const gp = src.gamepad; if (!gp) continue;
    const h = src.handedness === 'left' ? 'l' : src.handedness === 'right' ? 'r' : 'n';
    profiles.push(`${h.toUpperCase()} ${src.profiles?.[0] ?? '?'}`);
    gp.buttons.forEach((bt, i) => on.set(`${h}-b${i}`, Boolean(bt?.pressed)));
    const ways = (pre, x, y) => { for (const [w, v] of [['up', -y], ['down', y], ['left', -x], ['right', x]]) { const id = `${h}-${pre}${w}`; on.set(id, PAD.on.get(id) ? v > 0.3 : v > 0.6); } };
    if (gp.axes.length >= 4) { ways('', gp.axes[2] ?? 0, gp.axes[3] ?? 0); if (gp.axes[0] || gp.axes[1]) ways('pad-', gp.axes[0] ?? 0, gp.axes[1] ?? 0); }
    else ways('', gp.axes[0] ?? 0, gp.axes[1] ?? 0);
  }
  const p = profiles.sort().join(', ');
  if (p !== PAD.profiles) { PAD.profiles = p; if (menu?.page === 'keys' && menuOpen()) drawMenu(); }
  return on;
}
function pollPads() {
  const now = new Map();
  const press = (id, on, action) => { now.set(id, on); const was = PAD.was.get(id) ?? false; if (on !== was) padAction(action, on); };
  if (renderer.xr.isPresenting) {
    const on = xrInputs(), fresh = [...on].filter(([id, v]) => v && !PAD.on.get(id)).map(([id]) => id);
    PAD.on = on;
    if (fresh.length) { PAD.last = padLabel(fresh[0]); if (menu?.page === 'keys' && menuOpen()) drawMenu(); }   // (what was pressed: the page says it -- to report)
    // (a slot waiting: nothing held first -- the trigger's click that chose it let go -- then the first input pressed, the
    // trigger not; meanwhile no action)
    if (menuOpen() && menu.page === 'keys' && menu.rebind) {
      if (![...on.values()].some(Boolean)) PAD.armed = true;
      const id = PAD.armed && fresh.find((x) => !/-b0$/.test(x));
      if (id) { setPadBind(menu.rebind, id); menu.rebind = null; drawMenu(); }
      PAD.was = new Map(); return;
    }
    for (const [action, id] of Object.entries(PAD_BIND)) if (id) press(`x-${action}`, Boolean(on.get(id)), action);
  } else {
    for (const gp of navigator.getGamepads?.() ?? []) {
      if (!gp || gp.mapping !== 'standard') continue;
      for (const [i, action] of GAMEPAD_MAP) press(`g${gp.index}-${i}`, Boolean(gp.buttons[i]?.pressed), action);
    }
  }
  PAD.was = now;
}
/** A key of the keyboard, as a real one's keydown. */
const keyFromPad = (key) => onKey({ key, target: null, ctrlKey: false, altKey: false, metaKey: false, repeat: false, preventDefault() {}, stopPropagation() {} });
// (where the menu stands: on the screen on the camera, as before; in a headset not on your head -- there every little
// movement of it, a tilt too, carried it, and against the sea it turned (the user's, 2026-12-31) -- but put once, as it
// opens (or a session starts or ends with it open), 2.5 m before you the way you look, level and upright, in the rig: a
// snap turn or a step takes it along as it takes you)
const MENU_AT = { open: false, mode: null };
function holdMenu() {
  const open = menuOpen(), mode = viewMode(), xr = mode === 'vr';
  if (open && renderer.xr.isPresenting && XR_ALIGN.want) return;   // (a session's first frames: no pose yet -- placed once it is aligned, alignHead)
  if (open && (!MENU_AT.open || mode !== MENU_AT.mode)) {
    const m = menu.mesh;
    if (!xr) { (mode === 'desk' ? crtCam : camera).add(m); m.position.set(0, mode === 'desk' ? -0.08 : -0.15, mode === 'desk' ? -1.45 : -2.5); m.rotation.set(0, 0, 0); }   // (on the tube nearer: its letters readable, its lines easy to point at)   // (at the desk on the screen's camera: in the picture)
    else {
      const f = camera.getWorldDirection(new THREE.Vector3()); xrPad.worldToLocal(f.add(headPos())).sub(camera.position).setY(0);
      if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
      xrPad.add(m); m.position.copy(camera.position).addScaledVector(f, 2.5); m.position.y -= 0.15;
      m.rotation.set(0, Math.atan2(-f.x, -f.z), 0);
    }
  }
  // (at the desk: each page as far back as it needs to fit the tube -- the user's, 2026-12-31: Optionen ran off its top
  // and bottom; 0.85 of the picture, its corners bent away by the glass's curve)
  if (open && mode === 'desk') { const m = menu.mesh, tv = Math.tan(THREE.MathUtils.degToRad(crtCam.fov) / 2), th = tv * crtCam.aspect;
    m.position.set(0, 0, -Math.max(1.45, m.scale.y / 2 / (tv * 0.85), m.scale.x / 2 / (th * 0.85))); }
  Object.assign(MENU_AT, { open, mode });
}
/** The menu's line a ray points at (-1: none). */
function menuAt(r) {
  if (!menuOpen()) return -1;
  const hit = r.intersectObject(menu.mesh)[0]; if (!hit?.uv) return -1;
  if (menu.buttons) { const x = hit.uv.x * menuW(), y = (1 - hit.uv.y) * menu.h; menu.hitX = x; return menu.buttons.findIndex((b) => x >= b.x && x <= b.x + b.w && y >= b.y - 4 && y <= b.y + 13); }
  const y = (1 - hit.uv.y) * menu.h, k = Math.floor((y - menu.top + 4) / menu.step);
  return k >= 0 && k < menu.items.length ? k : -1;
}
function menuHover(r) { const k = menuAt(r); if (k !== menu.hover) { menu.hover = k; drawMenu(); } return k >= 0 && !(menu.buttons ?? menu.items)[k].off; }
function menuClick(r) { const k = menuAt(r), it = (menu.buttons ?? menu.items)[k]; if (it?.actAt) it.actAt(menu.hitX); else if (it && !it.off && it.act) it.act(); }
/** A game loaded from a file: out of whatever you are in -- the intro, a room, the lift, a conversation -- to where it
 *  was saved (`etage`, `gangx`, `gangy`). */
function startLoaded(room = null, saved = null, tune = undefined) {
  BODY.finale = false; restoring = null;
  closeMenu();
  leavePlace();   // (already left by loadSave: nothing then)
  const e = Number(game.get('etage')), x = Number(game.get('gangx')), y = Number(game.get('gangy'));
  if (!(floorUsable(e) && (x ? setFloor(e, { x, y }) || setFloor(e) : setFloor(e)))) setFloor(DEMO);
  relabelFlats();
  // (the music playing when it was saved -- before a room's INIT runs again: Loretta's greeting in your first flat
  // under the piano bar's `rfwohnen`, as when you first came, not the corridor's -- the user's; an older save: the place's)
  if (tune !== undefined) playTune(tune);
  // (mid-conversation: in the lift -- its door, the cabin, the call; with a walker -- the talk before you; in a room --
  // below, into it, its run restored first)
  if (saved?.kind === 'lift' && !saved.pillar) { restoring = saved; const [lx, ly] = String(saved.cell).split('/').map(Number); if (floorUsable(saved.etage ?? e) && setFloor(saved.etage ?? e, { x: lx + 1, y: ly })) { const ld = doors.find((d) => d.cell === saved.cell && d.d === saved.d && d.lift) ?? doors.find((d) => d.lift && d.cell === saved.cell); if (ld) { enterLift(ld); if (inLift?.door === ld) cabinDoorIn(); } } restoring = null; return; }   // (its doors as when you walk in: open -- shut mid-call, cabinDoorIn; before, never set: shut, the user's)
  if (saved?.kind === 'walker') { if (saved.tune !== undefined) playTune(saved.tune); startTalk(null, saved.script, saved.conv, saved); return; }
  if ((saved?.kind === 'room' || saved?.kind === 'job') && saved.rs) { restoring = saved; roomRun.restore(saved.rs); }   // (a job's: its script held at the job, enterScript starts it)
  const r = room ? String(room).toLowerCase() : null;
  if (r === 'init') enterPier();   // (saved in Max's quiz: at the Pier's door, the intro not again)
  else if (r && roomRun?.data?.rooms?.[r]) {
    if (saved?.kind === 'lift' && saved.pillar && saved.gangx) game.set('gangx', saved.gangx);   // (out of that shaft's door: atriumFromLift)
    enterSaved(r);
    // (saved in the Erlebniswelt's lift: from the landing back into it -- its door open, you in its cabin, its panel begun
    // as when you walk in -- talkSnapshot)
    const l = saved?.kind === 'lift' && saved.pillar && inRoom?.view?.userData.atrium ? nearestPillarDoor() : null;
    if (l?.parts) { l.open = 1; l.state = 'open'; setLiftDoor(l, 1); pillarLift(l); }
  }
  restoring = null;
}
/** The conversation open now, for a save (null: none): its kind and what reopens it, where it stands (Conversation
 *  snapshot), the script held at it (RoomScript snapshot: a room's, the lift's), what a room showed over its picture. */
function talkSnapshot() {
  // (in the lift with no call: the lift all the same, its floor and door -- loaded, you in its cabin, its panel begun as
  // when you walk in (enterLift); not the corridor before it -- the user's. The Erlebniswelt's: saved as its room)
  // (the Erlebniswelt's, E10..24: saved as its room, and this: its shaft -- loaded, the landing, then into that lift -- the user's)
  const quiet = () => (inLift?.pillar ? { kind: 'lift', pillar: true, etage: liftAt.etage, gangx: liftAt.gangx, tune: tuneNow }
    : inLift?.door ? { kind: 'lift', etage: liftAt.etage, gangx: liftAt.gangx, cell: inLift.door.cell, d: inLift.door.d, tune: tuneNow } : null);
  // (in a job: which, and the script that gave it held at its `exec berufe` -- loaded, its room, then the job's round
  // from its start: the original saves no game while a job runs, the user's, 2026-12-23)
  if (job && inRoom?.games && roomRun?.eng?.suspended?.minigame !== undefined && roomRun.room === job.site) return { kind: 'job', n: job.n, room: job.site, rs: roomRun.snapshot(), tune: job.prev?.tune ?? tuneNow };
  if (!talk.mesh.visible || !talk.conv || !talkNow) return quiet();
  if (talkNow.kind === 'lift' && inLift?.pillar) return quiet();   // (the Erlebniswelt's lift, in a room: saved as the room and its lift, the call not)
  const rs = talkNow.kind === 'room' ? roomRun?.snapshot() : talkNow.kind === 'lift' ? liftRun?.snapshot() : talkNow.kind === 'walker' ? walkRun?.snapshot() : null;
  return { ...talkNow, conv: { ...talk.conv.snapshot() }, rs, backdrop: inRoom?.overlay?.backName ?? null, cuts: inRoom?.overlay?.cutNames ?? [], tune: tuneNow };
}
/** A script's talk entry (`exec dialog`), its plain fields only: who, which file, its label, mirrored or on a screen. */
const plainTalk = (t) => JSON.parse(JSON.stringify(t ?? {}));
// (a save made in a room -- its `room`, the workbench's too -- loaded into it: through its own door, or the door of the
// first room on the way that has one (a room its scripts lead from: the loft's inner rooms through spiel71's on E40,
// Rocky's lair from the underworld) -- the door opened whatever it would by your Stufe, the saved room in it at once,
// its INIT run as when you walk in. In the ending's rooms the clock and hunger stopped again (BODY.finale))
const FINALE_ROOMS = new Set(['spiel74', 'spiel73', 'spiel72', 'spiel71', 'loft', 'megadrea']);
let roomsFrom = null;                    // room -> the rooms whose scripts `load welt` it
function enterSaved(room) {
  if (!hasRoomView(room, true)) return;
  // (the Erlebniswelt: on the saved floor's landing, as its lift lets you out there -- its own floor's corridor under it;
  // through the nearest door into it, E21's passage, it came up on E21 -- the user's)
  if (room === 'erlebnis' && ERLEBNIS_AT[Number(game.get('etage'))] && floorUsable(Number(game.get('etage')))) { atriumFromLift(Number(game.get('etage')), Number(game.get('gangx')) || 20); return; }
  if (!roomsFrom) {
    roomsFrom = new Map();
    for (const [k, v] of Object.entries(roomRun?.data?.rooms ?? {})) {
      const walk = (ns) => { for (const n of ns || []) { const m = /^\s*(?:lo|load)\s+welt\s+(\w+)/i.exec(String(n.source ?? '')); if (m) { const t = m[1].toLowerCase(); if (!roomsFrom.has(t)) roomsFrom.set(t, new Set()); roomsFrom.get(t).add(k); } walk(n.then); walk(n.else); walk(n.body); } };
      walk(v.body);
    }
  }
  // (a shop of the Erlebniswelt with no door of its own -- Tom's Gameworld, `spielo`: in from its floor's landing, as the
  // Erlebniswelt itself -- through a passage it came up over E18's corridor, the user's)
  const eE = Number(game.get('etage'));
  if (!roomHome(room) && roomsFrom.get(room)?.has('erlebnis') && ERLEBNIS_AT[eE] && floorUsable(eE)) { atriumFromLift(eE, Number(game.get('gangx')) || 20); if (inRoom?.view?.userData.atrium) moveToRoom(room); return; }
  // (the nearest door: the room's own, else breadth first back along the rooms that lead to it)
  let home = roomHome(room);
  if (!home) { const seen = new Set([room]), q = [room]; while (q.length && !home) { const r = q.shift(); for (const p of roomsFrom.get(r) ?? []) { if (seen.has(p)) continue; seen.add(p); home = roomHome(p); if (home) break; q.push(p); } } }
  if (!home || !floorUsable(home.etage)) return;
  // (where the save has you, kept: the door gone through to get in only the way in -- the Moserecke's on E11, come to
  // through E18's way into the Erlebniswelt, not on E18, the user's; each step writes its floor and cell -- standOn)
  const at = Object.fromEntries(['etage', 'gangx', 'gangy', 'gangd'].map((n) => [n, game.get(n)]));
  const [hx, hy] = home.cell.split('/').map(Number);
  if (!setFloor(home.etage, { x: hx + 1, y: hy })) return;
  const door = doors.find((d) => d.cell === home.cell && d.d === home.d);
  if (!door) return;
  door.room = true; door.roomScript = room;
  if (FINALE_ROOMS.has(room) && Number(game.get('stufe')) >= 7) BODY.finale = true;
  // (before the room is built and its INIT runs: as the original, the scene run again with the saved variables -- the
  // Erlebniswelt on the saved floor's landing, not the door's)
  for (const [n, v] of Object.entries(at)) game.set(n, v);
  enterRoom(door);
}
/** In at the Pier (a game saved in Max's quiz, init.par): the demo floor's pier door, its hall -- no intro. */
function enterPier() {
  if (!setFloor(DEMO, { x: 32, y: 3 })) return;
  const door = doors.find((d) => d.cell !== undefined && roomDoorKind(d.cell, d.d) === 'pier');
  if (!door) return;
  door.room = true;
  enterRoom(door);
}
/** A script's `stop` (init.par: Max's third wrong answer, the game over): out, back to the start's menu. */
function scriptStopped() { session.run(scriptStoppedSequence); }
function* scriptStoppedSequence() {
  if (BODY.busy) return;
  ach.event('script-stop', { room: roomRun?.room ?? null });
  // (the statistics: Max's third wrong answer at the door -- init.par's \`stop\` -- back to the menu, the user's,
  // 2026-12-30; another script's \`stop\` by its room)
  track('start', roomRun?.room === 'init' ? 'kicked out' : 'stopped', { name: roomRun?.room ?? '' });
  BODY.busy = true;
  try { yield veilTo(1, 10); } finally { BODY.busy = false; }
  startNewGame({ menu: true });
}
// (the game's clock and body as the original's -- the user's, turns free: vr/clock.js AddTime, Hunger. The clock 4 s a
// real second while you play -- the corridor, a room, the lift, a conversation (026E:0E5E, 70 retraces); a step + 25 s,
// a click in a room or the lift + 10 s, each half a calorie, a conversation starting half a calorie, into the corridor
// + 25 s and half a calorie, the stairs 2:13 more; the scripts' `time` through AddTime too (vr/roomscript.js). Not in
// the intro or the menu. What it brings on played in turn (tickBody): the warnings, a dizzy spell into the dark and
// back (`krank1`, `krank2`: fade out 4, the stars, fade in 4); the hospital (`krank`).)
const BODY = { busy: false, talk: false, clockAt: null, acc: 0, finale: false };   // (talk: the hospital's Mr. Med on, a spell's input let through -- spellBlocks)
// (finale: woken in Rockfellow's bed at the game's end, spiel74 -- the clock and hunger stopped from there, so the
// ending cannot be lost to the hospital: changed from the original, the user's)
const clockRuns = () => !introJob && !menuOpen() && !notebook.open && !BODY.busy && !BODY.finale && !job;   // (a job: the script adds its time)
/** A step's or a click's cost: `s` game seconds and half a calorie. */
function spend(s) { if (!clockRuns()) return; addTime(game, 0, 0, 0, s); hunger(game, 1); }
function tickClock(now) {
  const was = BODY.clockAt; BODY.clockAt = now;
  if (was === null || !clockRuns()) { skyFromClock(); return tickBody(); }
  BODY.acc += Math.min(0.25, (now - was) / 1000);
  while (BODY.acc >= 1) { BODY.acc -= 1; addTime(game, 0, 0, 0, 1); }   // (a game second a second -- the original's
  // four as VR's first, the user's: a time skip on the backlog, docs/vr-gamestate.md)
  tickBody();
  skyFromClock();
}
/** What the clock and hunger brought on, once you are free -- no conversation, no door or room on the move. */
function tickBody() {
  if (BODY.finale) { bodyEvents.length = 0; return; }
  if (BODY.busy || !bodyEvents.length || introJob || talk.mesh.visible || veilJob || doorBusy() || (inRoom && inRoom.state !== 'in')) return;
  const krank = bodyEvents.includes('krank'), ev = krank ? 'krank' : bodyEvents[0];
  bodyEvents.length = krank ? 0 : bodyEvents.length; if (!krank) bodyEvents.shift();
  if (ev === 'krank') session.run(hospital); else session.run(dizzy, ev);   // (the game's: ended with it -- a load meanwhile, none of it in the next)
}
/** A warning (`krank1`, `krank2`), as its script runs: `fade out 4` -- 7 s, the original's steps --, the stars a while
 *  (no click: nothing is taken in a spell -- spellBlocks), back where you were: its `fade in 4`, the dark lifting as slowly (`load gang` the corridor as it is) -- at once
 *  before, on the click, the user's. */
function* dizzy(script) {
  BODY.busy = true; hideWatch();   // (the watch gone with the stars coming: time skipped to them -- the user's)
  try {
    const back = yield* playStarsScript(script);
    starsPanel.visible = false; yield veilTo(0, back ?? 0);
  } finally { BODY.busy = false; if (starsPanel) starsPanel.visible = false; }
}
// (the stars of the warnings and the hospital: `pic grafix\stars.pi` -- black -- and `mega ani\stars.gra`, the twinkling
// over it, on a plane in the corridor before you as a walker's conversation stands (the user's): 2 m off where you
// look, as big as the conversation's pixels, over the veil; the script's own lines played -- its waits, the cels laps
// and ticks (vr/roomscript.js `mega`), a bare `wait` till a click, a key or the trigger)
const STARS = { rows: 112, top: 32, hold: 3000 };   // (the band: the original's rows 32..143; hold: a bare `wait` among them, ms -- the original's waits for a key)
let starsPanel = null, starsCanvas = null;
function showStars() {
  if (!starsPanel) {
    starsCanvas = document.createElement('canvas'); starsCanvas.width = 320; starsCanvas.height = STARS.rows;
    const tex = canvasTexture(starsCanvas, { mag: 'nearest', min: 'nearest' });
    const high = DIALOGUE.high * STARS.rows / 168, wide = DIALOGUE.high * 320 / (168 * 1.2);
    starsPanel = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false, toneMapped: false }));
    overVeil(starsPanel, true); starsPanel.frustumCulled = false; scene.add(starsPanel);
  }
  const g = starsCanvas.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 320, STARS.rows); starsPanel.material.map.needsUpdate = true;
  const head = headPos(), dir = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  starsPanel.position.copy(head).addScaledVector(dir, 2); starsPanel.lookAt(head.x, starsPanel.position.y, head.z);
  starsPanel.visible = true;
}
/** A script's INIT as far as the stars go: its `fade out`, `pic stars.pi`, `wait`s and `mega`s; stops at its `fade in`
 *  or its `time` (the hospital's: what comes after is VR's, hospital). */
function* playStarsScript(script) {
  const rooms = yield roomsJson, steps = [];
  const walk = (nodes) => { for (const nd of nodes || []) { if (nd.op === 'if') { walk(nd.then); continue; } steps.push(nd); } };
  walk(rooms[script]?.body);
  const pal = roomArt.megaPal.get('stars.pi') ?? scenes.mega?.palettes?.stars ?? null;
  for (const nd of steps) {
    const op = String(nd.op || '').toLowerCase(), args = nd.args || [];
    if (op === 'fade' && /^out$/i.test(args[0])) yield veilTo(1, Number(args[1]) || 10);
    else if (op === 'fade' && /^in$/i.test(args[0])) return Number(args[1]) || 10;   // (its `fade in`: the way back, its speed -- dizzy)
    else if (op === 'fade' || op === 'time' || op === 'load') return;
    else if (op === 'pic' && /stars\.pi$/i.test(String(args[0]))) showStars();
    else if (op === 'wait') { if (args.length && Number(args[0])) yield session.wait(Number(args[0]) * TICK_MS); else if (starsPanel?.visible) yield new Promise((ok) => session.timeout(ok, STARS.hold)); }   // (not a click: a hold -- nothing is taken in a spell, the user's)
    else if (op.startsWith('me') && args.length >= 6 && starsPanel?.visible && pal) {
      const first = Number(args[2]) || 0, raw = Number(args[3]) || 0, last = raw % 1000, ticks = Math.max(1, Number(args[6]) || 1);
      const x = Number(args[4]) || 0, y = Number(args[5]) || 0, g = starsCanvas.getContext('2d');
      for (let lap = 0; lap <= Math.min(40, Math.floor(raw / 1000)); lap += 1) for (let k = lap ? first + 1 : first; k <= last; k += 1) {
        const im = megaCel('stars', `${args[1]}${k}`, pal);
        if (im) { g.drawImage(im.cv, im.x + x, im.y + y - STARS.top); starsPanel.material.map.needsUpdate = true; }
        yield session.wait(ticks * TICK_MS);
      }
    }
  }
}
/** The hospital (`krank`, run when `MUEDE` or `KALORIE` is 0), as krank.par: `fade out 10`, the stars; `MUEDE` 9,
 *  `KALORIE` 400, a day and an hour on; `pic grafix\krank.pi` -- the operating room, you in its bed: a room round you, the
 *  Krankenstation's door on E31 its own (the room it lies behind, `Operationssaal`) -- `song load rfwohnen`, `fade in
 *  6`, `wait 210`, Mr. Med (`mrmed arzt`) on its picture; 200 Rocks (all you have if less); `load welt 31801003`, the
 *  Krankenstation, E31 at 80/10. Before, Mr. Med came in the dark, the operating room left out -- the user's. */
function* hospital() {
  BODY.busy = true; hideWatch();
  let op = null;   // (the operating room's placing: taken away however it ends)
  try {
  yield* playStarsScript('krank');   // (`fade out 10`, the stars: `wait 35`, four laps of them, `wait 15`)
  if (starsPanel) starsPanel.visible = false;
  if (talk.mesh.visible) { talk.close(); roomTalking = false; liftTalking = false; }
  if (inLift) exitLift();
  if (inRoom) leaveRoom();
  game.set('muede', 9); game.set('kalorie', 400); addTime(game, 1, 1, 0, 0); bodyEvents.length = 0;
  // (the operating room behind the Krankenstation's door -- a room's picture, placed as a room is (placeRoom), its
  // script none: not entered, only you in it, facing its picture)
  const ward = () => doors.find((d) => d.roomScript === '31801003');
  if (setFloor(31, { x: 80, y: 10 }) && ward()) {
    op = placeRoom({ ...ward(), roomScript: null }, 'plain:krank.pi');
    if (op) { scene.add(op.root); rig.position.y = 0; const h = standPos(); rig.position.x += op.at.x - h.x; rig.position.z += op.at.z - h.z; faceInto(op.into); }
  }
  playTune('rfwohnen', { fadeIn: true });   // (`song load rfwohnen 213`, `song in`)
  yield veilTo(0, 6);                       // (`fade in 6`)
  yield session.wait(210 * TICK_MS);        // (`wait 210`)
  // (Mr. Med on its picture, as a room's conversation -- talkOnPicture; clicked though the spell holds the rest: BODY.talk)
  const head = headPos(), dir = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
  if (dialogues['mrmed/arzt']) {
    yield talk.open({ dialogues, key: 'mrmed/arzt', label: null, face: faceSrc('mrmed'), faceAt: scenes.faces?.mrmed ?? null, state: talkState, from: head, at: head.clone().addScaledVector(dir, ROOM_TALK_AT), toward: dir });
    if (op) talkOnPicture(op.view);
    BODY.talk = true;
    while (talk.mesh.visible) yield session.wait(200);
    BODY.talk = false;
  }
  const money = Number(game.get('money')) || 0; game.set('money', money > 199 ? money - 200 : 0);
  bodyEvents.length = 0;
  // (`load welt 31801003`: a cut, as a room's `load welt` -- the operating room gone, the Krankenstation, through its
  // door behind it, at once)
  if (op) { scene.remove(op.root); op = null; }
  if (setFloor(31, { x: 80, y: 10 }) && ward()) enterRoom(ward());
  yield veilTo(0, 0);   // (should the stars' veil still be up: gone)
  } finally {
    BODY.busy = false; BODY.talk = false;
    if (starsPanel) starsPanel.visible = false;
    if (op) scene.remove(op.root);
  }
}
relabelFlats();   // (the flats' doors and the terminals' lists by the game's state, now it is there)
// (the Erlebniswelt's pillar doors are a corridor lift's parts copied (liftKit): a floor with none -- E10..23, their
// lifts in the pillar -- one built first, behind the loading screen, then back: else, in from its passage, the doors
// gone, the niches empty -- the user's)
const liftKitFirst = () => {
  if (liftKit() || ETAGE === SCENE || ETAGE === DEMO || !floorUsable(27)) return;
  const back = { e: ETAGE, x: here ? Number(here.split('/')[0]) + 1 : null, y: here ? Number(here.split('/')[1]) : null, rot: rigYaw() };
  if (setFloor(27, { x: 20, y: 1 })) { liftKit(); setFloor(back.e, back.x !== null ? { x: back.x, y: back.y } : {}); setRigYaw(back.rot); }
};
// (the page opened bare, /vr/ with no query: the start's menu over the sea, at night -- the user's; with a query
// (?etage=, ?x=) where it says, VR's start state: the test bed. The menu set up before the view is shown, and shown
// once it has been drawn twice: shown first, the canvas had the last frame of the load on it -- the start state's floor
// in the day's light -- a flash before the night sea, the user's)
requestAnimationFrame(() => { liftKitFirst(); if (BARE) startNewGame({ menu: true }); setTimeout(() => theGameRoom().preload().catch(() => {}), 2000);   // (the game room's games ready ahead)
  requestAnimationFrame(() => requestAnimationFrame(() => { renderer.domElement.style.visibility = ''; loading.done(); XR.loaded = true; showVrButton(); warmPalettes(); })); });
// (a floor whose lift is in the Erlebniswelt's pillar -- E10, 11, 13, 14, 16, 18, 21 -- opened without a cell: by its
// lift, on its landing, as the lift lets you out there -- the user's. Its pillar's doors the corridor's lift copied: a
// floor with one built first if none has been, E27's at shaft 20)
if (!q.has('x') && !q.has('y') && ERLEBNIS_LIFT.includes(ETAGE)) {
  const e = ETAGE;
  (async () => {
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));   // (the page's own start done first)
    for (let k = 0; k < 600 && !(atrium && roomRun && liftRun); k++) await new Promise((ok) => setTimeout(ok, 50));
    if (!erlebnisStop(e) || inRoom) return;
    if (!liftKit()) { setFloor(27, { x: 20, y: 1 }); liftKit(); }
    atriumFromLift(e);
  })();
}
/** Facing at the start cell: ?d= (or the floor's start's), else an open way, outward first; off the stairs (`arrive`)
 *  as xtrepp leaves you. */
function faceStart(wantD, arrive) {
  const c = graph.cells.get(start), START = startOf(ETAGE);
  const want = wantD ?? (START ? String(START.d) : null);
  const open = want !== null && c.near[Number(want)] ? c.near[Number(want)] : [0, 3, 2, 1].map((d) => c.near[d]).find(Boolean);
  const to = open && poseOf(open);
  if (to) setRigYaw(Math.atan2(-to.x, -to.z) + (want === null ? Math.PI : 0));   // the head (looking along -z) faces it -- by default the other way round, its back to it (the user's)
  // (off the stairs, ?arrive=1: facing as xtrepp leaves you, ?d=, even toward a wall -- their back to
  // them; the start stands at th 0: d 0 outward, 1 in, 2 against along, 3 along)
  if (arrive && want !== null) {
    const d = Number(want); const o = d < 2 ? outwardOf(0) : alongOf(0); const sg = d === 0 || d === 3 ? 1 : -1;
    setRigYaw(Math.atan2(-sg * o.x, -sg * o.z));
  }
  // (the head's own turn taken off -- dragged round in a room before, or a headset's: else the view off by it, out of
  // the Instandsetzung's other door looking anywhere -- the user's)
  setRigYaw(rigYaw() - new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y);
}
faceStart(q.get('d'), Boolean(q.get('arrive')) || (q.get('d') === null && Boolean(startOf(ETAGE)?.face)));   // (a start that faces a wall: its door)
setLens();
standOn(start);
// A test hook: `?do=w,w,e` plays steps at load (w ahead, q / e snap turn,
// aim:x:y a click at a screen point, -1..1; yaw:deg a turn of the head, key:Name a key pressed).
for (const m of String(q.get('do') || '').split(',').filter(Boolean)) {
  if (m === 'w') { const n = ahead(); if (n) standOn(n); }
  else if (m === 's') { const n = behind(); if (n) standOn(n); }
  else if (m === 'a' || m === 'd') { const n = beside(m === 'a' ? -1 : 1); if (n) standOn(n); }
  else if (m === 'q') snapTurn(45);
  else if (m === 'e') snapTurn(-45);
  else if (m.startsWith('pal:')) usePalette(m.slice(4));
  else if (m.startsWith('key:')) { const k = m.slice(4), c = /^ctrl\+./i.test(k); dispatchEvent(new KeyboardEvent('keydown', { key: c ? k.slice(5) : k, ctrlKey: c })); }   // (key:ctrl+g: the page's tools)
  else if (m.startsWith('yaw:')) { yaw += THREE.MathUtils.degToRad(Number(m.slice(4))); camera.rotation.set(pitch, yaw, 0, 'YXZ'); }
  else if (m.startsWith('open:')) {
    // The doors here that open, held that far open (0..1), for a picture.
    for (const door of doors) if (door.cell === here) setOpen(door, Number(m.slice(5)));
  } else if (m.startsWith('click:')) {
    // A click at a view point (-1..1): the square's door opens.
    const [, x, y] = m.split(':').map(Number);
    scene.updateMatrixWorld(true);
    const at = new THREE.Vector2(x, y); ray.setFromCamera(at, camera);
    const door = doorAt(ray, at)?.door;
    if (door) { setOpen(door, 1); console.log('opened', door.cell, door.d); }
  } else if (m.startsWith('aim:')) {
    const [, x, y] = m.split(':').map(Number);
    hover = new THREE.Vector2(x, y);
    const k = target();
    if (k) standOn(k);
  }
}

addEventListener('resize', () => {
  setLens();
  kitPost.setSize(innerWidth, innerHeight);
});
let walkedAt = performance.now();
renderer.setAnimationLoop(() => {
  frameNo++;
  alignHead();
  pollPads();                            // (the controllers' and gamepads' buttons as the actions' keys -- pollPads)
  holdDesk();                            // (in a headset while the intro's job is on: the desk -- DESK)
  holdKeyboard();                        // (in a headset where typing is wanted: the keyboard -- vkeyboard.js)
  updateSludgeFields(renderer, camera);  // (the sludge tanks' slush, drawn for this frame where one was seen -- vr/fixtures.js)
  holdLaser();                           // (the active controller's laser to what it meets, the game's pointer there)
  holdMenu();                            // (the menu: on the camera on the screen, put before you in a headset -- MENU_AT)                           // (a headset's start or recentring: you where you were -- XR_ALIGN)
  stepVeil(performance.now());
  tickAchievements(performance.now());   // (a notice shown)
  tickClock(performance.now());          // (the game's clock: a second a second -- and what it brings on, tickBody)
  tickWatch();                           // (the watch, if shown: its time)
  if (inLift) liftScreen.retint();       // (its Erlebniswelt window in the hour's new tint, the clock on: liftscreen.js)
  if (inRoom?.games && gameRoom) gameRoom.pause(menuOpen() || notebook.open);   // (the menu open: the game held, its wall black)
  // (and the game's own clock -- what its scripts set off: a dream's steps and fades, the lift's panel, the hospital, a
  // job's retries -- held where it is while the menu is open, on from there once it is shut: the original's menu holds
  // its script, the user's. Its music, the walkers, the sea not. shared/tasks.js pause)
  if (menuOpen() || notebook.open) session.pause(); else session.resume();   // (the Notizbuch too: the original's game waits under it)
  if ((inRoom?.games || roomPeek?.games) && gameRoom) { if (inRoom?.games && renderer.xr.isPresenting && gameRoom.running) { aimController(pointers[lastHand] ?? pointers[0]); gameRoom.move(ray); } gameRoom.tick(); }   // (the game room: its screen, a controller's pointer)
  talk.tick();                           // (a conversation's line written on, the mouth and the eyes moving)
  if (liftFit && Math.min(talk.top, 144) !== liftFit.s) liftBandFit();   // (the lift's band longer as the answers raise its top)
  tickPanoLoops(performance.now());     // (a panorama's `ani`s)
  tickWalkerCursor();
  tickClouds(session.now());             // (the original's clouds, where a script runs `wolk` -- on the game's clock, held with it)
  tickIndexed(session.now());           // (a dream's palette cycling -- on the game's clock)
  paintTracks(camera);                  // (the lifts' track tops, painted in: vr/baked.js)
  tickLiftDoors();                       // (its lift doors opening, shutting)
  tickLiftDisplay();                     // (the lift's floor display: its arrows off once the ride is over)
  tickCabinDoor();                       // (the lift's doors, you in it)
  tickWalkway();                         // (a walkway building)
  if (walkers) {                         // (on, a frame's time, whenever the corridor is seen -- not in a room, the corridor hidden)
    const now = performance.now(), dt = Math.min(0.1, (now - walkedAt) / 1000); walkedAt = now;
    walkers.group.visible = !inRoom || world.visible;
    // (as long as they are shown: in a room with its door open, the corridor behind it -- the Erlebniswelt's lift too --
    // they stood still, shown and not moved, the user's)
    // (in the lift none of the corridor's cells yours: none stepped round, greeted or bumped into for you)
    if (walkers.group.visible && !menuOpen()) walkers.update(dt, headPos(headNow), (key) => unfoldedPoses.get(key), inLift ? null : here, Number(game.get('kalorie')), Number(game.get('muede')));
  }
  showMarker();
  showStairRooms();
  showSharedStairs();                    // (stairs two cells lead into: the nearer's only)
  if (floorMaps.size) {                  // (the room picked: on the original's plans at its directory place; on
    const c = graph.cells.get(here); const p = floorList?.picked;   // the drawn one at its door)
    // (the pick with its door's place: made once a pick, not each frame and map)
    if (pickMark.p !== p) { const at = p && doorCell(p.name); pickMark = { p, v: p ? { ...p, gangx: at ? at.x + 1 : 0, gangy: at?.y } : null }; }
    for (const m of floorMaps.values()) m?.mark(c ? c.x + 1 : 0, c ? c.y : 0, p && (m.floor ?? ETAGE) === (floorList?.etage ?? ETAGE) ? pickMark.v : null, performance.now());   // (a room picked: on its own floor's plan only)
    if (termFloor.cell && termFloor.cell !== here) { termFloor.cell = null; termFloor.etage = null; }   // (off its cell: back to your floor -- its disc rebuilt with the step)
  }
  if (floorList) {                       // (the list's line looked at: white)
    const th = renderer.xr.isPresenting ? (pointers[lastHand] ? (aimController(pointers[lastHand]), terminalOnRay()) : null)
      : hover && !down ? terminalAt(hover) : null;
    floorList.look(th?.object.userData.terminal.screen ? th.uv : null);
  }
  if (snack.state === 'in' || snack.state === 'out') {   // (the card going in: then on; coming out -- the way back: then off)
    const sl = snackSlots.find((s2) => s2.id === snack.id), t = Math.min(1, (performance.now() - snack.since) / 1000 / snackTotal());
    if (snack.state === 'out' && sl?.screen) { sl.screen.on.visible = false; sl.screen.off.visible = true; }   // (its screen off at once, as the original's grafix)
    if (t >= 1) { if (snack.state === 'in') { if (snack.reject) { snackSay(sl, snack.reject); snack.reject = null; snack.state = 'out'; snack.since = performance.now(); } else snack.state = 'on'; }
      else { snack.state = 'off'; snack.id = null; if (sl) snackShow(sl, null); } }
    if (sl) snackShow(sl, snack.state === 'out' ? 1 - t : snack.state === 'off' ? null : t);
  }
  tickAll(); fadeSay(); pressAll();
  if (snack.eating) {                    // (the burger taken: a hand in to its plate, both out a little, gone -- the user's)
    const sl = snackSlots.find((s2) => s2.id === snack.id), K = SNACK_PICK, t = (performance.now() - snack.eating) / 1000, ease = (x) => x * x * (3 - 2 * x);
    if (sl?.pick && sl.plateFront) {
      const rise = (a) => K.over * Math.min(1, a / K.from);   // (higher the further out: down onto the plate, and up again the same way)
      if (t < K.reach) { const a = K.from * (1 - ease(t / K.reach)); sl.pick.place(sl.plateFront, a, rise(a)); }
      else if (t < K.reach + K.grip) sl.pick.place(sl.plateFront, 0, 0);   // (gripping: still at the plate)
      else { const a = K.out * ease(Math.min(1, (t - K.reach - K.grip) / K.back)); sl.pick.place(sl.plateFront, a, rise(a));
        sl.burger.position.copy(sl.out).multiplyScalar(a).addScaledVector(sl.up, rise(a)); } }
    if (t >= K.reach + K.grip + K.back) { pickRest(sl); snack.eating = null; snackEaten(sl); }
  }
  if (snack.doorSince > 0) { const sl = snackSlots.find((s2) => s2.id === snack.id); if (sl && !snackDoorAt(sl)) snack.doorSince = 0; }   // (its door moving)
  if (snackSlots.length) {               // (a machine pointed at, from the cell before it, off: its card reader brighter -- not while a door opens)
    const mine = snackSlots.some((sl) => sl.cell === here);   // (one before you: no list made a frame)
    const aim = doorBusy() ? false : renderer.xr.isPresenting ? (pointers[lastHand] ? (aimController(pointers[lastHand]), true) : false) : hover && !down ? (ray.setFromCamera(hover, camera), true) : false;
    const at = aim && mine ? snackOnRay() : null;
    for (const sl of snackSlots) {
      // (what a click would use, brighter while pointed at: its card reader (or the card), off or on; on, a button --
      // its reader: off, or the card in it -- or in another machine: then it says so, a click away)
      const live = sl === at && (snackOff() || (snack.state === 'on' && snack.id === sl.id));
      const other = sl === at && snack.state !== 'off' && snack.id !== sl.id;
      const rd = (live || other) && onReader(sl) && !snackBusy(), bk = live && snack.state === 'on' ? onButton(sl) : -1;
      for (const m of sl.reader) m.material.color.setScalar(rd ? sl.bright : 1);
      for (let k = 0; k < sl.buttons.length; k++) sl.buttons[k]?.material.color.setScalar(k === bk ? sl.bright : 1);
    }
  }
  animateDoors();
  animateRoom();
  tickRoomTint();                        // (a room's `.pic` picture by the hour, as the original's)
  tickLiftCard();   // (the lift's card: in, out)
  tickLiftButtons();   // (its buttons going down, coming up)
  const nowS = performance.now() / 1000;
  BELL.bellTime.value = nowS;      // (the doorbells' screens, vr/baked.js)
  FOG_TIME.value = nowS;           // (the fog's drift in cells still loading)
  if (!renderer.xr.isPresenting) {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, innerWidth, innerHeight);
  }
  { const p0 = baked && poseOf(here); if (p0) setFloorAxis(p0.th, p0.x, p0.z); }   // (the floor's square round you: your cell's axes and middle)
  { const out = Boolean(inRoom && inRoom.state === 'in' && !world.visible); kitFog.near = out ? 1e6 : KIT_FOG.near; kitFog.far = out ? 2e6 : KIT_FOG.far; }
  // (the corridor's background its fog's colour: where its built cells end, far down a ring, the gap behind them into
  // nothing faded as the rest -- black, it stood out in the fog every second step, the user's; in a room, black -- its
  // door open on the corridor too: where the room's walls do not close, past a panorama's ends, at its floor's edge, the
  // fog's light came through, the user's)
  if (kitFog.far < 1e5 && !inRoom) scene.background.copy(kitFog.color); else scene.background.set(0x000000);
  renderer.toneMapping = !BAKED.tone ? THREE.NoToneMapping : THREE.NeutralToneMapping;
  renderer.toneMappingExposure = BAKED.exposure;
  // (the Erlebniswelt from the corridor: its room side only -- just before the frame is drawn, after the doors moved and
  // a room was put behind one: a frame with the planes it was left with, whole, showed its lift door's frame -- the user's)
  clipAtria();
  // (a script's fade: in the headset the veil, blended into its frame; on the desktop the post-processing's own pass,
  // and what stands over the dark (layer OVER) drawn after it -- veilTo)
  updateKitTable();                      // (the kit's tables, as they are now -- the tracks just painted -- into their texture: vr/baked.js)
  holdCells();
  veilSafe();
  const mode = veil.visible ? veil.userData.mode : null, post = !renderer.xr.isPresenting && !DESK.was && !XR_FIRST, scripted = mode === 'sub' || mode === 'min';
  veil.material.visible = !(post && scripted);
  const k = scripted ? veil.userData.k ?? 0 : 0;
  kitPost.fade.uniforms.fadeSub.value = post && mode === 'sub' ? k / 63 : 0;
  kitPost.fade.uniforms.fadeCap.value = post && mode === 'min' ? (63 - k) / 63 : 1;
  if (post) {
    camera.layers.disable(OVER);
    kitPost.render();
    camera.layers.enable(OVER);
    // (and the menu, whenever it is open: over any fade -- overVeil)
    if (scripted || menuOpen() || notebook.open) { const mask = camera.layers.mask; camera.layers.set(OVER); const was = renderer.autoClear, bg = scene.background, fog = scene.fog; renderer.autoClear = false; scene.background = null; scene.fog = null; renderer.render(scene, camera); renderer.autoClear = was; scene.background = bg; scene.fog = fog; camera.layers.mask = mask; }   // (every layer back: enable(0) alone lost the lasers' -- HUD_LAYER -- for good, the user's friend's headset)
  } else if (DESK.was) renderDesk(); else renderer.render(scene, camera);
});

// -- music ------------------------------------------------------------------------
// The tunes on the page's FXDRIVER (the sound, above): `song load X` and `play` (or `in`), as the scripts do, looping;
// the corridor's at first. Browsers let a page sound only after a click or a key, so it starts with the first.
// (a room's script switches between them -- `song load X` / `play` / `stop`; nothing else resets it, the corridor keeps
// what a room left playing, as the original's -- shared/engine.js song)
/** The corridor's tune (ROCK.EXE 05FD:0127, web/app.js corridorTune): `rfindust` on floors 0..10, `rfwohnen` from 11 up
 *  -- started only when nothing plays; the demo floor and the Blender scene (no floor of the tower's) `rfindust`. */
const corridorTune = (e) => (e > 10 && e !== DEMO && e !== SCENE ? 'rfwohnen' : 'rfindust');
// (the volumes, 0..100: the music's and the effects', each its own -- Optionen (the user's: two, not the one slider at the
// bottom); kept in the browser; `?volume=` the music's, for checks; the effects at first as loud as the music)
const VOL = (() => { const m = Number(q.get('volume') ?? localStorage.getItem('vr-volume') ?? 30);
  return { music: m, fx: Number(localStorage.getItem('vr-fx-volume') ?? m) }; })();
/** A volume set (kind: 'music' or 'fx'), kept, heard at once. */
function setVolume(kind, v) {
  VOL[kind] = Math.max(0, Math.min(100, Math.round(v)));
  localStorage.setItem(kind === 'music' ? 'vr-volume' : 'vr-fx-volume', String(VOL[kind]));
  chipVolumes(); optionsChanged();
}
let tuneNow = null, heard = false;   // (heard: a click or a key -- the browser lets it sound)
/** The tune `name` playing (null: none), from its start (`song load` / `play`); with `fadeIn`, `song in`: up from
 *  silence, the driver's attenuation 127 down by one a tick. */
function playTune(name, { fadeIn = false, lift = false } = {}) {
  const t = name ? String(name).toLowerCase() : null;
  // (in the lift -- or it taking you to another floor -- its tune only: the Erlebniswelt's script, the corridor's on
  // the way, not heard -- else on its next floor it began anew, the user's; out of it, the place's again: exitLift.
  // `lift`: the lift's own script's -- its jingles)
  if ((inLift || liftMoving) && t !== 'rfjobmus' && !lift) return;
  // (on the way back to the start's menu -- the room left, the demo floor, the pier -- none: each started a song for a
  // moment, its first notes struck and ringing out, a "boing", the user's)
  if (introMenu && t) return;
  if (t === tuneNow) return;
  tuneNow = t;
  if (!t) { chipSound.stop(); return; }
  chipVolumes();
  chipSound.play(t, { fadeIn });
}
// (the corridor's tune at a test start; a plain one opens on the start's menu, no music under it -- begun here and
// hushed by the menu a frame later, its first notes were heard once a click had let the page sound: the zip picked)
if (!BARE) playTune(corridorTune(ETAGE));
/** A script's `song` step (RoomScript read: { tune, fade }) as ROCK.EXE plays it: `out`/`off` the tune faded,
 *  `wait` holding the script till it is silent; else the tune now -- `rflbskln` after `song stop`, then after its
 *  `wait 190` the place's again. Resolves when the script may go on. */
async function scriptTune(st, opts = {}) {
  if (!st.tune && st.fade) { const f = fadeTune(); if (st.fade === 'wait') await f; }
  else playTune(st.tune, opts);
}
/** `song out` / `wait`: the tune faded out by the driver (19h: every note's velocity less one more a tick, to 128,
 *  the song over); resolves when it says so -- or, the page not yet heard (the chip not running), after the fade's
 *  length. */
function fadeTune() {
  const was = tuneNow;
  tuneNow = null;
  if (!was) return Promise.resolve();
  return chipSound.songOut();
}
gamePanel = game.bindPanel(document.getElementById('state-panel'), { newGame: () => startNewGame({ fresh: true }), loaded: (r) => loadSave(r), talk: () => talkSnapshot(), room: () => (inRoom && roomRun?.room ? roomRun.room : null), extra: () => ({ achievements: ach.toSave(), tune: tuneNow, view: viewSnapshot(), notebook: notesNow() }) });
const sound = () => { heard = true; chipVolumes(); };   // (the first click or key: the chip heard -- at 0 % on all the same)
// (the effects -- the lift's, the snack machine's -- at their own volume (Optionen); at first the music's: at full over
// the music's 30 % they came out buzzing, the user's)
liftScreen.fx = chipFx;
liftScreen.tintNow = tintNow;   // (its Erlebniswelt window by the hour: liftscreen.js tinted)
// (the time of day out there -- the windows' sky, the Pier's, the Erlebniswelt's: the game's own clock from now
// on, its hour and minute -- the user's; the intro its own; `?sunhour=H` held at that hour, for trying -- vr/fixtures.js SUN)
const SUN_HELD = SUN.hour !== null;
const skyFromClock = () => { if (SUN_HELD || introJob) return; const h = (Number(game.get('st')) || 0) + (Number(game.get('minute')) || 0) / 60; if (SUN.hour !== h) SUN.hour = h; };
skyFromClock();
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, sound, { once: true });
renderer.xr.addEventListener('sessionstart', sound);

// For headless checks: the state, and a way to move.
globalThis.vr = {
  notebook, get notebookLines() { return notesNow(); },
  get graph() { return graph; }, get etage() { return ETAGE; }, get tune() { return tuneNow; }, setFloor, fadeFloor, get fading() { return Boolean(veilJob); }, get here() { return here; }, snack, get placed() { return placed; },
  get marked() { return marker.visible ? marker.userData.cell : null; }, standOn, step, snapTurn, ahead, rig, camera,
  // (your view's own turn -- the mouse's, layer 3 (docs/vr-view.md) -- read and set as a drag sets it, so what keeps it
  // (a ride, a load) keeps this too: trailer/replay.js; radians. The page's canvas, for its pointer events)
  get look() { return { yaw, pitch }; }, set hideMarks(v) { marksHidden = Boolean(v); }, set fogSegments(n) { KIT_FOG.far = n * 8.1; }, buildAll: () => rebuild(here, { ...poseOf(here) }, true), sludgePrep: () => updateSludgeFields(renderer, camera), get cellBatch() { return cellBatch; },   // (a test's renders: the tanks' fields and blocks for them)
  choices: { snackbar: SNACKBAR, schlafen: SCHLAFEN, treppen: TREPPEN, schalter: SCHALTER }, showOptions: (from = 'start') => showOptions(from), stairs3D: (x, y, d) => stairs3D(graph, graph.cells.get(`${x}/${y}`)?.doors[d]), floorPalette: (e) => { const id = paletteOf(e); usePalette(id); walkers?.setPalette(corr.palettes[id]); }, setLook: (y, p) => { yaw = y; pitch = Math.max(-1.3, Math.min(1.3, p)); camera.rotation.set(pitch, yaw, 0, 'YXZ'); }, get canvas() { return renderer.domElement; },
  get doors() { return doors; }, setOpen, get timing() { return timing; }, get stairTargets() { return stairs.map((t) => `${t.cell}/${t.d}:${t.dir > 0 ? 'up' : 'down'}`); }, renderer, baked, THREE, scene,
  get room() { return inRoom; }, get tint() { return { on: roomShowsPic(), pct: TINT.pct, lin: ROOM_TINT.value.toArray(), st: game.get('st'), minute: game.get('minute') }; }, setClock: (h, m = 0) => { game.set('st', h); game.set('minute', m); }, corridorNightCheck, roomTalk: (res) => roomTalk(res), liftTalk: (t) => liftTalk(t), museumMachine: () => session.run(museumMachine), get world() { return world; }, playSteps, hospital: () => session.run(hospital), liftLeave, liftPress, probeLoad, poseOf: (k) => poseOf(k), get walkers() { return walkers; }, talk, get dialogues() { return dialogues; }, talkState, startTalk, talkAnswer, enterRoom, leaveRoom, roomClick, roomOutcome, wallObjectAt, get objectPicks() { return objectPicks; }, objectPicksInfo: () => objectPicks.map((g) => [g.userData.wallObject.cell, g.userData.wallObject.d, records[g.userData.wallObject.rec]?.name]), get roomRun() { return roomRun; }, get introJob() { return introJob; }, get keyboard() { return vkb; }, keyFromPad: (k) => keyFromPad(k), crtRay: (r) => crtRay(r), menuAt: (r) => menuAt(r), menuClick: (r) => menuClick(r), get viewMode() { return viewMode(); }, get job() { return job; }, viewSnapshot, snackEaten, liftPixels, openRoomDoor, enterLift, get gameRoom() { return gameRoom; }, setVolume, get menu() { return menu; }, openMenu, closeMenu, showMenu, drawMenu, scrollAchievements, loadSave, get achievements() { return ach; }, get notice() { return notice; }, startLoaded, talkSnapshot, enterSaved, get talkNow() { return talkNow; }, game, get inLift() { return inLift; }, get liftRun() { return liftRun; }, liftScreen, liftClick, openDoor, roomZone, erlebnisZone, atriumTarget, gameCursors, liftDoorAt, atriumClick, whereIs, get walkwayJob() { return walkwayJobs[0] ?? null; }, get veil() { return veil; }, erlebnisWayOf,
  playNote, chipFx, playTune, fadeTune, dizzy, get notes() { return { on: [...notesOn], running: chipSound.running, loaded: chipSound.loaded, tune: tuneNow }; },
  get stairs() { return stairs; }, get stairRooms() { return stairRooms; }, get terminalPicks() { return terminalPicks; }, get floorList() { return floorList; }, marker, arrow, takeStairs, stairsTo,
};
pageUp = true;   // (all of it run: input now -- the gate above)
