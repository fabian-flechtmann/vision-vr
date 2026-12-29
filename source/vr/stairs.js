// Taking the stairs as the original does: their record's script run (corri01.dsc, scenes.json
// corridor.records -- `_TREPPO` `xtrepp 1`, `_TREPPU` `xtrepp 3`, `_TREPPOU` either by the half you
// click, `mausx`; the laser lanes' own setting gangx and gangy first), and where `xtrepp n` puts you
// (ROCK.EXE 0EC8:5A8D, web/app.js climbStairs). No three.js here: tools use it too.

/** What a stairs record's script does, taken up (`up`) or down, with the game's state `get(name)` -- the red
 *  stairwell's `laser$` routing its way down (record 35) -- else a new game's (every variable 0, every string empty:
 *  tools): { n, gangx, gangy, sets } (n: 1 up, 3 down; gangx, gangy the script's own, else undefined; sets the other
 *  variables it sets, [name, value] -- record 35's story at Stufe 4, `se robot 3`), or null (nothing: a dialog, a sign). */
export function stairsScript(script, up, get = null) {
  const words = String(script || '').split('^').map((w) => w.trim()).filter(Boolean);
  const value = (name) => { const n = name.toLowerCase(), str = /\$$/.test(n), v = get ? get(n) : null;
    return str ? String(v ?? '') : Number(v) || 0; };
  const test = (cond) => cond.split(/\s+or\s+/i).some((alt) => alt.split(/\s+and\s+/i).every((term) => {
    const t = term.trim();
    if (/^hot\d+$/i.test(t)) return /^hot6$/i.test(t);          // (the stairs' zone, clicked)
    if (/^cnt\d+$/i.test(t)) return false;
    const m = /^([a-z0-9_$]+)\s*(<=|>=|<>|#|=|<|>)\s*(.+)$/i.exec(t);
    if (!m) return false;
    if (/^mausx$/i.test(m[1])) { const x = up ? 240 : 80; const v = Number(m[3]); return m[2] === '<' ? x < v : m[2] === '>' ? x > v : false; }
    const a = value(m[1]); const b = /\$$/.test(m[1]) ? m[3].trim() : Number(m[3]);
    return { '=': a === b, '#': a !== b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[m[2]];
  }));
  const set = {}, sets = [];
  let i = 0;
  const run = (live) => {                  // (to the end of this block: its `el`/`en` -- what it does if live)
    while (i < words.length) {
      const w = words[i++]; const [op, ...args] = w.split(/\s+/);
      const o = op.toLowerCase();
      if (o === 'en') return 'en';
      if (o === 'el' || o === 'else') return 'el';
      if (o === 'if') {
        const yes = live && test(args.join(' '));
        let end = run(yes);
        if (end === 'xt') return 'xt';
        if (end === 'el') { end = run(live && !yes); if (end === 'xt') return 'xt'; }
        continue;
      }
      if (!live) continue;
      if ((o === 'set' || o === 'se') && /^gang[xy]$/i.test(args[0] || '')) set[args[0].toLowerCase()] = Number(args[1]);
      else if ((o === 'set' || o === 'se') && args[0]) { const v = args.slice(1).join(' '), q = /^'(.*)'$/.exec(v); sets.push([args[0].toLowerCase(), q ? q[1] : Number(v) || 0]); }
      if (o === 'xtrepp' || o === 'xt') { set.n = Number(args[0]) || 1; return 'xt'; }
    }
    return 'end';
  };
  run(true);
  return set.n ? { n: set.n, gangx: set.gangx, gangy: set.gangy, sets } : null;
}

/** Where the stairs put you (xtrepp, 0EC8:5A8D): from (gangx, gangy) facing gangd (0 +y, 1 -y, 2 -x,
 *  3 +x) a step that way -- onto the stairs' cell on the new floor -- then onto each open cell beside
 *  it in turn, -x, +x, -y, +y, the steps adding up, facing the last: { gangx, gangy, gangd }. `cells`
 *  the new floor's (80 x 50, vr/corridor.js floorCells), open a cell of 0. */
export function stairsArrival(cells, gangx, gangy, gangd) {
  let x = gangx; let y = gangy;
  if (gangd === 0) y += 1; else if (gangd === 1) y -= 1; else if (gangd === 2) x = x <= 1 ? 80 : x - 1; else x = x >= 80 ? 1 : x + 1;
  const open = (cx, cy) => cy >= 0 && cy <= 49 && cells[cy * 80 + ((cx - 1 + 80) % 80)] === 0;
  let nx = x; let ny = y; let nd = gangd;
  if (open(x - 1, y)) { nx -= 1; nd = 2; }
  if (open(x + 1, y)) { nx += 1; nd = 3; }
  if (open(x, y - 1)) { ny -= 1; nd = 1; }
  if (open(x, y + 1)) { ny += 1; nd = 0; }
  if (nx === 0) nx = 80;
  if (nx === 81) nx = 1;
  return { gangx: nx, gangy: ny, gangd: nd };
}
