// The unpacking's files, in memory: what tools/*.py read and write under `assets/` (raw/, png/, text/, game/, ...),
// here a Map from the same relative paths -- so a port reads as its Python does (os.path.exists, os.listdir, open) --
// and the game's own files the same way (the folder the player picked, its names as they are on the disc).
// A picture is kept as pixels ({ width, height, channels: 3 | 4, data }) till the end, where it becomes its PNG
// (png.js): the export reads some back, as the Python did with PIL.

const enc = new TextEncoder(), dec = new TextDecoder();
const norm = (p) => p.replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^\.\//, '').replace(/\/$/, '');

export class Files {
  constructor() { this.map = new Map(); this.dirs = new Map(); this.sorted = new Map(); }   // dirs: dir -> Set of names (files and dirs); sorted: listdir's, kept till the dir changes
  _link(path) {
    let p = path;
    for (;;) {
      const i = p.lastIndexOf('/'), dir = i < 0 ? '' : p.slice(0, i), name = p.slice(i + 1);
      let s = this.dirs.get(dir);
      if (!s) { s = new Set(); this.dirs.set(dir, s); }
      if (s.has(name)) return;
      s.add(name); this.sorted.delete(dir);
      if (!dir) return;
      p = dir;
    }
  }
  /** Bytes (Uint8Array), text (a string, written as UTF-8) or a picture ({ width, height, channels, data }). */
  write(path, value) { const p = norm(path); this.map.set(p, value); this._link(p); }
  writeJSON(path, value, indent) { this.write(path, JSON.stringify(value, null, indent)); }
  exists(path) { const p = norm(path); return this.map.has(p) || this.dirs.has(p); }
  isFile(path) { return this.map.has(norm(path)); }
  isDir(path) { return this.dirs.has(norm(path)); }
  /** A file's bytes (a text's as UTF-8). */
  read(path) {
    const v = this.map.get(norm(path));
    if (v === undefined) throw new Error(`no such file: ${path}`);
    if (typeof v === 'string') return enc.encode(v);
    if (v instanceof Uint8Array) return v;
    if (v.bytes) return v.bytes;
    throw new Error(`${path}: a picture, not yet a PNG`);
  }
  text(path) { const v = this.map.get(norm(path)); return typeof v === 'string' ? v : dec.decode(this.read(path)); }
  json(path) { return JSON.parse(this.text(path)); }
  /** A picture's pixels (one written as pixels). */
  image(path) {
    const v = this.map.get(norm(path));
    if (!v?.data) throw new Error(`${path}: no picture`);
    return v;
  }
  size(path) { const v = this.map.get(norm(path)); return typeof v === 'string' ? enc.encode(v).length : v?.data ? v.data.length : v.length; }
  /** A directory's names, sorted (os.listdir, then sorted -- as every port uses it). */
  listdir(dir) {
    const d = norm(dir), s = this.dirs.get(d);
    if (!s) throw new Error(`no such directory: ${dir}`);
    let l = this.sorted.get(d);
    if (!l) { l = [...s].sort(); this.sorted.set(d, l); }
    return l.slice();
  }
  /** A directory's names by what comes before their first `@` (a picture's cut-outs, `name@x,y.png`): Map -> the names,
   *  sorted. Kept with listdir's list, made again once the directory changes -- for the scenes' thousands of lookups
   *  in one directory of thousands of files (mix.js celPng, picturePng), each a glob over it before. */
  byStem(dir) {
    const d = norm(dir);
    if (!this.dirs.has(d)) return new Map();
    const l = this.sorted.get(d) ?? (this.listdir(d), this.sorted.get(d));
    const kept = this.stems?.get(d);
    if (kept?.list === l) return kept.map;
    const map = new Map();
    for (const n of l) { const i = n.indexOf('@'); if (i < 0) continue; const k = n.slice(0, i); if (!map.has(k)) map.set(k, []); map.get(k).push(n); }
    (this.stems ??= new Map()).set(d, { list: l, map });
    return map;
  }
  /** os.walk: [dirpath, dirnames, filenames] from `top` down, each list sorted. */
  *walk(top) {
    const t = norm(top);
    if (!this.dirs.has(t)) return;
    const stack = [t];
    while (stack.length) {
      const d = stack.shift(), names = this.listdir(d), sub = [], files = [];
      for (const n of names) (this.dirs.has(d ? `${d}/${n}` : n) ? sub : files).push(n);
      yield [d, sub, files];
      stack.unshift(...sub.map((n) => (d ? `${d}/${n}` : n)));
    }
  }
  /** Every file path under `prefix` (or all), sorted. */
  paths(prefix = '') {
    const p = norm(prefix);
    return [...this.map.keys()].filter((k) => !p || k === p || k.startsWith(`${p}/`)).sort();
  }
  /** glob.glob with `*` and `?` in the last parts (no `**`), sorted: looked for in the directory its plain part names. */
  glob(pattern) {
    const parts = norm(pattern).split('/'), wild = parts.findIndex((x) => /[*?]/.test(x));
    if (wild < 0) return this.exists(pattern) ? [norm(pattern)] : [];
    const re = (x) => new RegExp(`^${x.replace(/[.+^${}()|[\]]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
    let found = [parts.slice(0, wild).join('/')];
    for (let k = wild; k < parts.length; k++) {
      const r = re(parts[k]), next = [];
      for (const d of found) if (this.dirs.has(d)) for (const n of this.listdir(d)) if (r.test(n)) next.push(d ? `${d}/${n}` : n);
      found = next;
    }
    return found.sort();
  }
  /** A file gone -- its bytes and its name in its directory (listdir, glob, exists): before, its name stayed listed.
   *  Its directory kept, empty or not (os.remove's). */
  delete(path) {
    const p = norm(path);
    if (!this.map.delete(p)) return;
    const i = p.lastIndexOf('/'), dir = i < 0 ? '' : p.slice(0, i);
    this.dirs.get(dir)?.delete(p.slice(i + 1)); this.sorted.delete(dir);
  }
}

/** os.path's few helpers, for the ports. */
export const path = {
  join: (...a) => norm(a.filter((s) => s !== '').join('/')),
  dirname: (p) => { const i = norm(p).lastIndexOf('/'); return i < 0 ? '' : norm(p).slice(0, i); },
  basename: (p) => norm(p).slice(norm(p).lastIndexOf('/') + 1),
  /** [root, ext]: ext with its dot, '' if none (os.path.splitext). */
  splitext: (p) => { const b = path.basename(p), i = b.lastIndexOf('.'); return i <= 0 ? [p, ''] : [p.slice(0, p.length - (b.length - i)), b.slice(i)]; },
  relpath: (p, start) => { const a = norm(p), s = norm(start); return a === s ? '.' : a.startsWith(`${s}/`) ? a.slice(s.length + 1) : a; },
};

export const latin1 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return s; };
