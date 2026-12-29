// Sequences that wait -- a dream's steps, the hospital, a job, the game's end -- written as generators (`function*`,
// `yield` where they wait) and run by a session: each game played is one (vr/main.js endSession, web/app.js
// endSession), and ending it ends every sequence it started, wherever it waits -- no line of it runs after, its
// `finally` blocks do -- and clears its timers. The user's: a load or a new game threw the old game away, but what it
// had set off ran on into the next.
//
// In a sequence: `yield promise` waits for it (its value back; a rejection thrown in there); `yield* other()` runs
// another sequence inline; `yield session.wait(ms)` waits on the session's clock. A plain value yielded goes straight
// back.
//
// The session's clock stops while it is paused (`pause`, `resume`: VR's menu open -- the original's menu holds its
// script, the user's): its timers held with the time they had left, `now()` standing still -- what waits on it, or
// steps by it, holds where it is and goes on from there, not caught up all at once.

/** A sequence running: `done` (its return value, undefined if it was ended -- `cancelled` then), `cancel()`. */
class Task {
  constructor(session, it) {
    this.session = session; this.it = it; this.over = false;
    this.done = new Promise((ok, no) => { this.ok = ok; this.no = no; });
    this.done.catch(() => {});           // (a failure is reported by step; awaiting it is the caller's choice)
  }
  /** On with what it waited for: `value`, or `error` thrown in. */
  step(value, error = null, failed = false) {
    if (this.over) return;
    let r;
    this.running = true;
    try { r = failed ? this.it.throw(error) : this.it.next(value); } catch (e) {
      this.running = false; console.error('sequence:', e);
      if (!this.cancelled) { this.finish(); this.no(e); }
      return;
    }
    this.running = false;
    if (this.cancelled) { if (!r.done) this.close(); return; }   // (it ended its own session meanwhile: ended at the wait it came to)
    if (r.done) { this.finish(); this.ok(r.value); return; }
    const v = r.value;
    if (v && typeof v.then === 'function') v.then((x) => this.step(x), (e) => this.step(undefined, e, true));
    else queueMicrotask(() => this.step(v));
  }
  finish() { this.over = true; this.session.tasks.delete(this); }
  /** Ended where it waits: its `finally` blocks run, nothing after. Ended by itself -- running, it loaded or began a game
   *  (Max's quiz failed: a script's `stop`, the start's menu) -- what it does up to its next wait still runs (a generator
   *  cannot be stopped mid-step: `it.return()` then threw), there it is ended. */
  cancel() {
    if (this.over) return;
    this.finish(); this.cancelled = true;
    if (!this.running) this.close();
    this.ok(undefined);
  }
  close() { try { this.it.return(undefined); } catch (e) { console.error('sequence (ending):', e); } }
}

/** A game's session: the sequences it runs and its timers, ended together (end); its clock paused and resumed. */
export class Session {
  constructor() {
    this.alive = true; this.tasks = new Set();
    this.timers = new Map();             // id -> { fn, due (on the page's clock), left (ms, while paused), h (the browser's) }
    this.ids = 0; this.paused = false; this.pausedAt = 0; this.away = 0;   // (away: ms it was paused, all told)
  }
  /** `gen(...args)` (a generator function) run: started at once, up to its first wait. A Task. */
  run(gen, ...args) {
    const it = typeof gen === 'function' ? gen(...args) : gen;
    const t = new Task(this, it);
    if (!this.alive) { t.cancel(); return t; }
    this.tasks.add(t);
    t.step(undefined);
    return t;
  }
  /** Its clock, ms: the page's, less the time it was paused -- standing still while it is. */
  now() { return (this.paused ? this.pausedAt : performance.now()) - this.away; }
  /** `fn` after `ms` on its clock, unless the session has ended by then. An id for `clear`. */
  timeout(fn, ms = 0) {
    const id = ++this.ids, T = { fn, due: 0, left: Math.max(0, ms), h: null };
    this.timers.set(id, T);
    if (!this.paused) this.arm(id, T);
    return id;
  }
  arm(id, T) {
    T.due = performance.now() + T.left;
    T.h = setTimeout(() => { this.timers.delete(id); if (this.alive) T.fn(); }, T.left);
  }
  /** A timer of `timeout` cleared (`null` none). */
  clear(id) { const T = this.timers.get(id); if (!T) return; clearTimeout(T.h); this.timers.delete(id); }
  /** A promise of `ms` on its clock -- for `yield session.wait(ms)`; never resolves once it has ended. */
  wait(ms) { return new Promise((ok) => this.timeout(ok, ms)); }
  /** Its clock stopped: each timer held with what it had left. */
  pause() {
    if (this.paused || !this.alive) return;
    const t = performance.now();
    this.paused = true; this.pausedAt = t;
    for (const T of this.timers.values()) { clearTimeout(T.h); T.h = null; T.left = Math.max(0, T.due - t); }
  }
  /** On again: each timer with what it had left. */
  resume() {
    if (!this.paused) return;
    this.paused = false; this.away += performance.now() - this.pausedAt;
    if (!this.alive) return;
    for (const [id, T] of this.timers) this.arm(id, T);
  }
  /** Every sequence it runs ended, its timers cleared. */
  end() {
    this.alive = false;
    for (const t of [...this.tasks]) t.cancel();
    for (const T of this.timers.values()) clearTimeout(T.h);
    this.timers.clear();
  }
}

/** A game's start (`start()`: its stop, or a promise of it) begun -- a throw at once a rejection, not out of the caller
 *  before it has a promise to hold (the museum's machine: its script held for good). A promise of its stop. */
export const begin = (start) => Promise.resolve().then(start);
/** The game `starting` (a promise of its stop) stopped once it has started -- at once if it has; a start that failed
 *  nothing to stop. */
export function stopWhenStarted(starting) {
  Promise.resolve(starting).then((stop) => { try { stop?.(); } catch { /* already over */ } }, () => {});
}
/** In a sequence (`yield*`): the stop of a game `starting` -- or, `session` ended while it started, the game stopped
 *  once it has (web/app.js playRoomGame). */
export function* started(starting, session) {
  let stop = null;
  try { stop = yield starting; } finally { if (!session.alive) stopWhenStarted(starting); }
  return stop;
}
