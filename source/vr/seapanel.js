// The start's panel (vr/sea.js): its measures, and whether a point of the view is on its button -- here on its own, no
// three.js (vr/metrics.js: none either): the page answers a click at once (a file picker opens only in the click) while the sea is drawn elsewhere.

export const FOV = 107;                                  // (vr/main.js FOV_STANDARD: across, whatever the window's shape)
export const MENU = { S: 6, w: 200, pad: 6, m: 2.2, high: 1.3, bx: 22, frame: '#f2f6ff' };   // (vr/main.js MENU)
export const PANEL = { y: -0.15, d: 2.5, top: MENU.pad + 4 };   // (2.5 m before you, a little under the eye: vr/main.js showMenu)
PANEL.h = PANEL.top + 16 + MENU.pad;
PANEL.wide = Math.min(MENU.m, (MENU.high * MENU.w) / (PANEL.h * 1.2));
export const LABEL = 'Datei auswählen';
// (over the button, as an error's lines: what it wants -- the user's)
import { metricsOn } from './metrics.js';
export const NOTE = ['Es wird die DOS-Version von VISION', 'als zip-Datei benötigt.'];   // (not "VR-Port" here and "Spiel" under the button -- the user's, 2026-12-31)
// (and, where the page sends its anonymous statistics -- the hosted one, vr/metrics.js -- a line saying so, as the
// user's x4 page says it in its footer: docs/metrics.md; under the button, small, on the sea -- the user's, 2026-12-31)
export const STATS = metricsOn() ? 'Ab der Auswahl werden anonyme Statistiken gesendet.' : null;
const tanH = Math.tan((FOV * Math.PI) / 360);

/** Whether the point (x, y) of a `w` x `h` view is on the button. */
export function buttonAt(x, y, w, h) {
  const nx = (x / w) * 2 - 1, ny = 1 - (y / h) * 2, tanV = tanH / (w / h);
  const X = nx * PANEL.d * tanH, Y = ny * PANEL.d * tanV - PANEL.y, hi = (PANEL.wide * PANEL.h * 1.2) / MENU.w;
  const px = (X / PANEL.wide + 0.5) * MENU.w, py = (0.5 - Y / hi) * PANEL.h;
  return px >= MENU.bx && px <= MENU.w - MENU.bx && py >= PANEL.top - 4 && py <= PANEL.top + 13;
}
