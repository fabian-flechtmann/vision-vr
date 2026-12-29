// Anonymous play statistics (docs/metrics.md, the user's, 2026-12-29): Matomo's tracking API on the user's server, as
// the user's x4_vault_finder sends them -- a request per event, an image's address; nothing kept on the device (no
// cookie, no storage: the session's ID in memory only, gone with the tab), fixed names and numbers only -- never the
// player's name, a save or a variable table. Only from the hosted page (https, not 127.0.0.1 / localhost) and not
// from a browser driven by a program (the tests, the trailer's recorder: navigator.webdriver). Nothing here may break
// the game: every error in it swallowed.
//
// No side effects on import (vr/seapanel.js imports `metricsOn` in the sea's worker too): `init` starts it.

const URL_ = 'https://metrics.flechtmann.net/m.php';
const SITE = 2;   // ("vision-vr" in the user's Matomo)
// (the custom dimensions, scope Action, as set up for site 2)
// (5, once the Stand -- Stufe.robot and Max's hint -- not sent: a spoiler, the numbers there anyway; the user's)
const DIM = { session: 1, build: 2, headset: 3, input: 4, stufe: 6, robot: 7, dream: 8, days: 9, playtime: 10,
  money: 11, muede: 12, kalorie: 13, etage: 14, detail1: 15, detail2: 16 };
const MAX_EVENTS = 3000, MAX_ERRORS = 10;   // (a session's at most: a loop gone wrong sends no flood)

/** Whether this page sends statistics: hosted (https, not this computer), not driven by a program. */
export function metricsOn() {
  try {
    const loc = globalThis.location, nav = globalThis.navigator;
    if (!loc || loc.protocol !== 'https:' || nav?.webdriver) return false;
    return !/^(localhost|127\.|\[?::1\]?$|0\.0\.0\.0)/.test(loc.hostname);
  } catch { return false; }
}

const on = metricsOn();
const t0 = Date.now();
let session = '', build = '', sent = 0, errors = 0;
const errorsSeen = new Set();
let state = () => ({});    // (the page's game state, as numbers: vr/main.js sets it -- `metrics.state`)
let input = 'mouse+keys';
let headset = 'none';

function id16() {
  const b = new Uint8Array(8); crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const clean = (v, n = 80) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n);

function params(extra) {
  const s = (() => { try { return state() || {}; } catch { return {}; } })();
  const p = { idsite: SITE, rec: 1, rand: Math.random().toString(36).slice(2), apiv: 1,
    url: `${location.origin}${location.pathname}`, res: `${screen.width}x${screen.height}` };
  const dims = { session, build, headset, input, playtime: Math.round((Date.now() - t0) / 60000), ...s };
  for (const [k, v] of Object.entries(dims)) if (DIM[k] && v !== undefined && v !== null && v !== '') p[`dimension${DIM[k]}`] = clean(v, 40);
  for (const [k, v] of Object.entries(extra)) {
    if (v === undefined || v === null || v === '') continue;
    if (k === 'detail1' || k === 'detail2') p[`dimension${DIM[k]}`] = clean(v, 120);
    else p[k] = k === 'e_v' ? Number(v) || 0 : clean(v, 200);
  }
  return new URLSearchParams(p);
}

// (each a POST, its parameters in the body -- not in the address, where they were long and plain to read (the user's,
// 2026-12-29): form-encoded, which Matomo takes as its GET's and which needs no preflight; no cookies, no referrer;
// `keepalive` so the page's last one, at pagehide, still goes out -- sendBeacon would have sent the page as referrer)
function send(extra) {
  if (!on || !session || sent >= MAX_EVENTS) return;
  try {
    sent++;
    fetch(URL_, { method: 'POST', body: params(extra), mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true })
      .catch(() => {});
  } catch { /* (statistics never break the game) */ }
}

/** An event: `category` one of docs/metrics.md's events, `action` what happened, `name` and `value` its own, `detail1`,
 *  `detail2` its extras (fixed words and numbers only -- the caller's whitelist). */
export function track(category, action, { name, value, detail1, detail2 } = {}) {
  send({ e_c: category, e_a: action, e_n: name, e_v: value, detail1, detail2 });
}

export const metrics = {
  on,
  track,
  /** The page's game state for every event: `() => ({ stufe, robot, ... })`, docs/metrics.md's fields. */
  set state(f) { state = f; },
  set input(kind) { input = kind; },
  set headset(kind) { headset = kind; },
  /** Started once, at the page's load: the session, the page view, the errors; the frame rate over 3 s. */
  init({ buildId = '' } = {}) {
    if (!on || session) return;
    try {
      session = id16(); build = buildId;
      send({ action_name: 'Vision VR' });
      addEventListener('error', (e) => error(e.message, e.filename, e.lineno));
      addEventListener('unhandledrejection', (e) => error(e.reason?.message ?? e.reason, '', 0));
      addEventListener('keydown', () => { if (headset !== 'in session') input = 'mouse+keys'; }, { passive: true });
      addEventListener('pointerdown', () => { if (headset !== 'in session') input = 'mouse+keys'; }, { passive: true });
      addEventListener('pagehide', () => track('page', 'end', { value: Math.round((Date.now() - t0) / 60000) }));
      let frames = 0; const f0 = performance.now();
      const count = () => { frames++; if (performance.now() - f0 < 3000) requestAnimationFrame(count); else track('page', 'loaded', { value: Math.round(performance.now() / 100) / 10, detail1: `fps ${Math.round(frames / 3)}` }); };
      requestAnimationFrame(count);
    } catch { /* (statistics never break the game) */ }
  },
};

/** An error: its message cut short, the bundle's file and line -- at most MAX_ERRORS a session, the same one once. */
function error(message, file, line) {
  try {
    const m = clean(message, 200), at = `${String(file ?? '').split('/').pop()}:${line ?? 0}`;
    if (errors >= MAX_ERRORS || errorsSeen.has(m + at)) return;
    errorsSeen.add(m + at); errors++;
    track('error', 'error', { name: m, detail1: at });
  } catch { /* (statistics never break the game) */ }
}
