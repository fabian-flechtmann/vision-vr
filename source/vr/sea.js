// The start's sea and its menu (vr/start.js): the Pier's view at night, low across the water with the dolphins
// as under the game's menu (vr/main.js tickIntro, animateRoom), and a panel 2.5 m before you with one line -- the
// button, or the bar in its place. On any canvas: an OffscreenCanvas in a worker (vr/seaworker.js -- the water going
// on while the game's load holds the page), else the page's own.

import * as THREE from 'three';
import { buildPierView, PIER, HAZE, hazeBySun } from './room.js';
import { makeOutlook, makeCalmWater, SUN, skyNow } from './fixtures.js';
import { PhotoPost } from './photo.js';
import { BAKED } from './baked.js';

import { FOV, MENU, PANEL, LABEL, NOTE, STATS } from './seapanel.js';
import { canvasTexture } from './textures.js';

const EYE = 1.6;                                         // (vr/main.js EYE_STANDARD)
const tanH = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);

/** The sea on `canvas` (`width` x `height` CSS pixels, `dpr`); `panel(state)`: { mode: 'button' | 'bar' | 'error', bar
 *  0..1, text, lit, failed, lines (an error's, up to three: over its OK) }; `resize(w, h, dpr)`; `stop()`. */
export function makeSea(canvas, { width, height, dpr = 1 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.localClippingEnabled = true;
  renderer.toneMapping = BAKED.tone ? THREE.NeutralToneMapping : THREE.NoToneMapping; renderer.toneMappingExposure = BAKED.exposure;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
  const camera = new THREE.PerspectiveCamera(75, width / height, 0.0625, 250);
  scene.add(camera);
  let post = null;
  const resize = (w, h, r = dpr) => {
    renderer.setPixelRatio(r); renderer.setSize(w, h, false); post?.setSize?.(w, h);
    camera.aspect = w / h; camera.fov = 2 * Math.atan(tanH / camera.aspect) * 180 / Math.PI; camera.updateProjectionMatrix();
  };
  resize(width, height, dpr);
  // (the Pier's view, as vr/main.js builds it -- at the Pier's door, 31/3 of the demo floor; its hall
  // not there: out over the open sea, as under the game's menu)
  let view = null;
  const above = () => { const F = view?.userData.pier; return F ? Math.max(0.2, camera.position.y - F.wet) : PIER.deck + EYE; };
  view = buildPierView(EYE, (r) => makeOutlook(r, () => ({ gx: 32, d: 1, above: above() })), (w, d, clip) => makeCalmWater(w, d, 0.75, clip));
  scene.add(view);
  const U = view.userData, F = U.pier;
  if (U.hall) U.hall.visible = false;
  SUN.hour = 5.6;                                          // (vr/main.js INTRO.hours: the night, at its start)
  post = new PhotoPost(renderer, scene, camera, { bloom: 0, radius: BAKED.bloomRadius, threshold: BAKED.threshold, knee: true, marked: true });
  // (the menu's panel, as vr/main.js showMenu's -- one line; over it room for an error's lines, as the menu's
  // questions -- the button where it was all the same: seapanel.js buttonAt)
  const E = 6 + 10 * Math.max(3, NOTE.length), B = STATS ? 10 : 0, H = PANEL.h + E + B;   // (the rows over the button: room for an error's three, NOTE's; under it STATS -- the button where it was)
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(MENU.w * MENU.S, H * MENU.S) : Object.assign(document.createElement('canvas'), { width: MENU.w * MENU.S, height: H * MENU.S });
  const tex = canvasTexture(c, { mag: 'nearest' });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, fog: false }));
  const row = (PANEL.wide * 1.2) / MENU.w;                  // (m a panel's row)
  panel.renderOrder = 55; panel.position.set(0, PANEL.y + ((E - B) / 2) * row, -PANEL.d); camera.add(panel);
  panel.scale.set(PANEL.wide, H * row, 1);
  const state = { mode: 'button', bar: 0, text: '', lit: false, failed: false, lines: [] };
  const draw = () => {
    const g = c.getContext('2d'), Sc = MENU.S, x0 = MENU.bx, w = MENU.w - 2 * MENU.bx, top = PANEL.top + E;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.setTransform(Sc, 0, 0, Sc, 0, 0);
    const lit = state.lit && (state.mode === 'button' || state.mode === 'error');
    // (an error: its lines over the button, on the menu's dark blue -- vr/main.js drawMenu's question)
    const lines = state.mode === 'error' ? (state.lines ?? []).slice(0, 3) : state.mode === 'button' ? NOTE : [];   // (waiting: what it wants, NOTE)
    if (lines.length) { g.fillStyle = 'rgba(10, 22, 66, 0.92)'; g.fillRect(MENU.pad, top - 8 - lines.length * 10 - 4, MENU.w - 2 * MENU.pad, lines.length * 10 + 6); }
    // (the bar a pixel inside the frame all round: the frame's inside x0 + 1 .. x0 + w - 1, top - 3 .. top + 12)
    if (state.mode === 'bar') { g.fillStyle = 'rgba(242, 246, 255, 0.28)'; g.fillRect(x0 + 2, top - 2, (w - 4) * Math.min(1, state.bar), 13); }
    else if (lit) { g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(x0, top - 4, w, 17); }
    g.strokeStyle = MENU.frame; g.lineWidth = lit ? 2 : 1;
    g.strokeRect(x0 + 0.5, top - 3.5, w - 1, 16);
    const label = state.mode === 'bar' ? state.text : state.mode === 'error' ? 'OK' : LABEL;
    // (the letters in the game's way: bright, a dark edge round them -- at the canvas's own pixels)
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = `${13 * Sc}px VT323, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const room = (w - 8) * Sc, wide = g.measureText(label).width;
    if (wide > room) g.font = `${(13 * Sc * room) / wide}px VT323, monospace`;   // (a long one smaller, inside its frame)
    const X = (MENU.w / 2) * Sc, Y = (top + 4.5) * Sc;
    g.lineJoin = 'round'; g.lineWidth = 1.6 * Sc; g.strokeStyle = '#0a0c20'; g.strokeText(label, X, Y);
    g.fillStyle = state.failed ? '#ff9a8a' : '#ffffff'; g.fillText(label, X, Y);
    // (waiting: the statistics' line under the button, smaller, on the sea itself)
    if (STATS && state.mode === 'button') {
      g.font = `${8 * Sc}px VT323, monospace`;
      const yy = (top + 12.5 + 7) * Sc;
      g.lineWidth = 1.4 * Sc; g.strokeStyle = '#0a0c20'; g.strokeText(STATS, X, yy); g.fillStyle = '#ffffff'; g.fillText(STATS, X, yy);
    }
    // (the error's lines, each in the middle, a long one smaller to fit)
    lines.forEach((t, i) => {
      g.font = `${11 * Sc}px VT323, monospace`;
      const room2 = (MENU.w - 2 * MENU.pad - 6) * Sc, wide2 = g.measureText(t).width;
      if (wide2 > room2) g.font = `${(11 * Sc * room2) / wide2}px VT323, monospace`;
      const yy = (top - 8 - lines.length * 10 + i * 10 + 3) * Sc;
      g.lineWidth = 1.4 * Sc; g.strokeStyle = '#0a0c20'; g.strokeText(t, X, yy); g.fillStyle = '#ffffff'; g.fillText(t, X, yy);
    });
    tex.needsUpdate = true;
  };
  draw();
  const t0 = performance.now(), dir = new THREE.Vector3(0, -0.08, -1), p = new THREE.Vector3(), at = new THREE.Vector3();   // (each frame's, made once)
  renderer.setAnimationLoop(() => {
    // (low across the water past the open side, left to right with the dolphins at 8 m/s -- vr/main.js tickIntro: as
    // its strafe under the menu, INTRO.boats behind)
    const t = (performance.now() - t0) / 1000; p.set(-PIER.w / 2, F.wet + 0.8, F.zS - 4);
    p.x += 8 * (t - 31);
    U.clouds?.drift(p.x);
    camera.position.copy(p); camera.lookAt(at.copy(p).add(dir));
    // (as vr/main.js animateRoom: the sea's plane for the dolphins' clipping, they under it at the menu; the haze's and
    // the clouds' colours by the sun -- night's)
    if (U.seaClip) { U.seaClip.normal.set(0, 1, 0); U.seaClip.constant = -F.wet; }
    U.pod?.reset();
    const sun = skyNow().sun; hazeBySun(sun);
    U.clouds?.tick(sun, camera.position, HAZE);
    post.render();
  });
  return {
    panel(s) { Object.assign(state, s); draw(); },
    resize,
    stop() { renderer.setAnimationLoop(null); renderer.dispose(); },
  };
}
