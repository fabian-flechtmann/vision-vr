// The RESINDX/RESDATA archive pair used by VISION: `NAME.IND` the index, `NAME.PC` the payload (each resource a u24
// size, then its bytes). Ported from tools/vision/archive.py, which documents the layout (docs/format.md too).

import { path, latin1 } from '../files.js';

const INDEX_MAGIC = 'RESINDX\x1a';
const DATA_MAGIC = 'RESDATA\x1a';
const u16 = (d, p) => d[p] | (d[p + 1] << 8);
const u24 = (d, p) => d[p] | (d[p + 1] << 8) | (d[p + 2] << 16);

/** Index of one .IND/.PC pair (their bytes). `files` is a list of [path, ext, offset]. */
export class Archive {
  constructor(d, pc, name = '') {
    if (latin1(d.subarray(0, 8)) !== INDEX_MAGIC) throw new Error(`${name}.IND: not a RESINDX index`);
    if (latin1(pc.subarray(0, 8)) !== DATA_MAGIC) throw new Error(`${name}.PC: not a RESDATA payload`);
    this.pc = pc;

    const nExt = u16(d, 8);
    let p = 10;
    this.exts = [];
    for (let i = 0; i < nExt; i++) { const e = d.subarray(p + 3 * i, p + 3 * i + 3), z = e.indexOf(0); this.exts.push(latin1(z < 0 ? e : e.subarray(0, z))); }
    p += 3 * nExt;

    p += 2;
    const nDir = u16(d, p);
    p += 2;
    const dirs = [];
    for (let i = 0; i < nDir; i++) { const ln = d[p]; dirs.push(latin1(d.subarray(p + 1, p + 1 + ln))); p += 1 + ln; }

    const regionLen = u16(d, p), nBuckets = u16(d, p + 2), table = p + 2 + regionLen;

    let q = p + 4;
    const paths = [];
    for (let i = 0; i < nBuckets; i++) {
      const n = d[q], parts = [];
      for (let j = 0; j < n; j++) parts.push(dirs[d[q + 1 + j] - 1]);
      paths.push(parts.join('/'));
      q += 1 + n;
    }

    // names front-coded against the previous one in the list: a shared-prefix byte only when below 0x20
    this.files = [];
    for (let i = 0; i < nBuckets; i++) {
      let off = u16(d, table + 4 * i);
      const count = u16(d, table + 4 * i + 2);
      let prev = '';
      for (let k = 0; k < count; k++) {
        const reclen = d[off];
        let r = off + 1, rem = reclen - 1, shared = 0;
        if (d[r] < 0x20) { shared = d[r]; r++; rem--; }
        const name = prev.slice(0, shared) + latin1(d.subarray(r, r + rem));
        prev = name;
        r += rem;
        const ext = this.exts[d[r]], dataOff = u24(d, r + 1);
        off = r + 4;
        this.files.push([`${paths[i]}/${name}`, ext, dataOff]);
      }
    }
  }

  read(offset) {
    return this.pc.subarray(offset + 3, offset + 3 + u24(this.pc, offset));
  }

  /** Write every resource under `outdir` of Files `out`. Returns [count, bytes, dups].
   *  A name twice in one bucket: the 1994 archive shadows 1992 originals; a lookup stops at the first, so the
   *  first keeps the name and the older copies are kept beside it as `name.altN.ext`. */
  extract(out, outdir) {
    const seen = new Map();
    let written = 0, total = 0, dups = 0;
    for (const [p, ext, off] of this.files) {
      const key = `${p}.${ext}`, n = seen.get(key) || 0;
      seen.set(key, n + 1);
      let dest;
      if (n) { dups++; dest = path.join(outdir, `${p}.alt${n}.${ext}`); } else dest = path.join(outdir, key);
      const data = this.read(off);
      out.write(dest, data);
      written++;
      total += data.length;
    }
    return [written, total, dups];
  }
}
