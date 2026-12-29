// A room's script, what both pages read off it alike: the `x` commands' names and the `.hot` zone maps.

/** An `x` command by the letters ROCK.EXE tells it by (0EC8:4D52, the second letter; `xy`/`xz` a third): `xwrite` is
 *  `xwriteetage`, `xsector` `xsektor`. Lower case; anything else as it is. */
export function xName(op) {
  op = String(op).toLowerCase();
  if (!op.startsWith('x') || op.length < 2) return op;
  const two = { w: 'xwriteetage', s: 'xsektor', a: 'xaufab', i: 'xinit', m: 'xmax', t: 'xtrepp', e: 'xerlebnis' }[op[1]];
  if (two) return two;
  if (op[1] === 'y') return { a: 'xyanklick', d: 'xydisplay', h: 'xyhoch', r: 'xyrunter', i: 'xyinit', w: 'xywaehlen' }[op[2]] || op;
  if (op[1] === 'z') return { i: 'xzinit', h: 'xzhoch', r: 'xzrunter' }[op[2]] || op;
  return op;
}

/** A `.hot`'s zones, expanded from scenes.json's `hots` (run-length: count, zone): the 320 x 200 screen at half its
 *  pixels, 160 x 100, a zone number each 2 x 2. Null without runs. */
export function decodeZones(runs) {
  if (!runs) return null;
  const zones = new Uint8Array(16000);
  let k = 0;
  for (let i = 0; i < runs.length; i += 2) zones.fill(runs[i + 1], k, k += runs[i]);
  return zones;
}

/** A command's argument as the scripts write it: a whole number as itself, anything else a variable's name -- `get`
 *  its value (the name in lower case). */
export const argValue = (a, get) => (/^-?\d+$/.test(String(a)) ? Number(a) : get(String(a).toLowerCase()));
