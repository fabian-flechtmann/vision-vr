// The test steps a headless run plays a game with -- `bplay=` for the
// minigames, `aplay=` for the arcade, `gplay=` in a room (docs/workbench.md):
//
//   m:x:y  the pointer to x, y (game pixels)    c:x:y  a click there
//   d / u  left button down / up                rd / ru  the right one
//   r:dx:dy  a relative move (screen pixels)    w:ms   wait
//   k:Key  a key (`Escape`, `a`, `ArrowUp`, `Numpad4`: the browser's key or code)
//   s      a snapshot into debug.shots           v:N    the volume slider to N
//   restart  the start button again

import { pageMusic } from './berufe/vga.js';

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** `key` and `code` for a `k:` step: a code (`Numpad4`, `KeyA`, `Digit5`) or a key (`a`, `5`, `Escape`). */
export function keyFor(a) {
  const pad = /^Numpad(\d)$/.exec(a);
  if (pad) return { key: pad[1], code: a };
  if (/^Key[A-Z]$/.test(a)) return { key: a[3].toLowerCase(), code: a };
  if (/^Digit\d$/.test(a)) return { key: a[5], code: a };
  if (/^[a-z]$/i.test(a)) return { key: a, code: `Key${a.toUpperCase()}` };
  if (/^\d$/.test(a)) return { key: a, code: `Digit${a}` };
  if (a === ' ' || a === 'Space') return { key: ' ', code: 'Space' };
  return { key: a, code: a };
}

/**
 * Play `steps` on `canvas`; `debug` gets the snapshots (`shots`) and the
 * volumes -- an object, or a function giving the current one (a `restart`
 * makes a new game, and its debug, and the shots go on into that);
 * `restart()` is the start button.
 */
export async function playSteps(steps, canvas, debug, restart = null) {
  const dbg = typeof debug === 'function' ? debug : () => debug;
  let carried = [];                          // the shots taken before a restart
  const at = (x, y) => {
    const r = canvas.getBoundingClientRect();
    return { clientX: r.left + (x + 0.5) * r.width / 320, clientY: r.top + (y + 0.5) * r.height / 200 };
  };
  let px = 0;
  let py = 0;
  let nudge = { x: 0, y: 0 };                 // `r:` steps, in screen pixels
  const where = () => { const c = at(px, py); return { clientX: c.clientX + nudge.x, clientY: c.clientY + nudge.y }; };
  let held = 0;                               // the buttons down, as `buttons` says
  const fire = (type, extra = {}) => {
    const bit = { 0: 1, 1: 4, 2: 2 }[extra.button ?? 0];
    if (type === 'pointerdown') held |= bit;
    if (type === 'pointerup') held &= ~bit;
    canvas.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0, pointerId: 1, ...where(), buttons: held, ...extra }));
  };
  for (const st of String(steps).split(',').filter(Boolean)) {
    const [op, a, b] = st.split(':');
    if (op === 'r') {
      nudge = { x: nudge.x + Number(a), y: nudge.y + Number(b) };
      fire('pointermove', { movementX: Number(a), movementY: Number(b) });
    } else if (op === 'm' || op === 'c') {
      px = Number(a); py = Number(b); nudge = { x: 0, y: 0 };
      fire('pointermove');
      if (op === 'c') { await sleep(60); fire('pointerdown'); await sleep(80); fire('pointerup'); }
    } else if (op === 'd') fire('pointerdown');
    else if (op === 'u') fire('pointerup');
    else if (op === 'rd') fire('pointerdown', { button: 2 });
    else if (op === 'ru') fire('pointerup', { button: 2 });
    else if (op === 'w') await sleep(Number(a));
    else if (op === 's') (dbg().shots ||= []).push(canvas.toDataURL('image/png'));
    else if (op === 'restart') {
      carried = [...(dbg().shots || [])];   // (they hold the ones carried before: not again)
      restart?.();
      await sleep(50);
      dbg().shots = [...carried, ...(dbg().shots || [])];
    }
    else if (op === 'v') {
      const slider = document.getElementById('music-volume');
      if (slider) { slider.value = a; slider.dispatchEvent(new Event('input', { bubbles: true })); }
      (dbg().volumes ||= []).push({ at: Number(a), ...pageMusic.state() });   // (a game's song on the page's driver: vr/chipsound.js)
    }
    else if (op === 'k') document.dispatchEvent(new KeyboardEvent('keydown', { ...keyFor(a), bubbles: true }));
    await sleep(20);
  }
}
