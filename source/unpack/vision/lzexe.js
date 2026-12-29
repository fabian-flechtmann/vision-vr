// LZEXE 0.91 -- the packer on the games hall's programs (GAMES\*.EXE). Ported from tools/vision/lzexe.py.
// The loader keeps the original registers at CS:0, the relocations at CS:0158h as byte steps; the packed image is a
// bit stream in little-endian words, read low bit first, interleaved with the bytes it consumes.
// `unpack(data)` returns the load image (addresses as the program sees them at segment 0) and the registers.

const u16 = (d, p) => d[p] | (d[p + 1] << 8);

export class Unpacked {
  constructor(image, cs, ip, ss, sp, relocs) { Object.assign(this, { image, cs, ip, ss, sp, relocs }); }

  /** A plain MZ again (header, relocations, the image). */
  exe() {
    const n = this.relocs.length, paras = (0x1c + 4 * n + 15) >> 4, total = paras * 16 + this.image.length;
    const out = new Uint8Array(total), v = new DataView(out.buffer);
    out[0] = 0x4d; out[1] = 0x5a;
    [total % 512, Math.ceil(total / 512), n, paras, 0, 0xffff, this.ss, this.sp, 0, this.ip, this.cs, 0x1c, 0]
      .forEach((w, i) => v.setUint16(2 + 2 * i, w, true));
    this.relocs.forEach(([off, seg], i) => { v.setUint16(0x1c + 4 * i, off, true); v.setUint16(0x1e + 4 * i, seg, true); });
    out.set(this.image, paras * 16);
    return out;
  }
}

export function unpack(data) {
  if (data[0] !== 0x4d || data[1] !== 0x5a || String.fromCharCode(...data.subarray(0x1c, 0x20)) !== 'LZ91') throw new Error('not an LZEXE 0.91 file');
  const hdr = u16(data, 8) * 16, cs = u16(data, 0x16), loader = hdr + cs * 16;
  const ip = u16(data, loader), rcs = u16(data, loader + 2), sp = u16(data, loader + 4), ss = u16(data, loader + 6);

  // relocations: a byte step; 0 then a word: a jump, 0 the next 64K, 1 the end
  const relocs = [];
  let p = loader + 0x158, seg = 0, off = 0;
  for (;;) {
    let step = data[p++];
    if (step === 0) {
      step = u16(data, p);
      p += 2;
      if (step === 0) { seg += 0x0fff; continue; }
      if (step === 1) break;
    }
    off += step;
    seg += (off & ~0x0f) >> 4;
    off &= 0x0f;
    relocs.push([off, seg]);
  }

  let src = hdr, bits = u16(data, src), left = 16;
  src += 2;
  let out = new Uint8Array(data.length * 2), n0 = 0;   // (grown as it fills)
  const bit = () => {
    const b = bits & 1;
    if (--left === 0) { bits = u16(data, src); src += 2; left = 16; } else bits >>= 1;
    return b;
  };

  for (;;) {
    if (out.length - n0 < 0x10000) { const o = new Uint8Array(out.length * 2); o.set(out.subarray(0, n0)); out = o; }
    if (bit()) { out[n0++] = data[src++]; continue; }
    let n, dist;
    if (!bit()) {   // short: two more bits + 2, a byte distance FFxxh back
      n = ((bit() << 1) | bit()) + 2;
      dist = data[src++] | 0xff00;
    } else {   // long: 13-bit distance, 3-bit length; 0 an extra byte: 0 the end, 1 a segment step, else that + 1
      const lo = data[src], hi = data[src + 1];
      src += 2;
      dist = lo | ((hi & 0xf8) << 5) | 0xe000;
      n = (hi & 7) + 2;
      if (n === 2) {
        n = data[src++];
        if (n === 0) break;
        if (n === 1) continue;
        n += 1;
      }
    }
    dist -= 0x10000;
    for (let i = 0; i < n; i++, n0++) out[n0] = out[n0 + dist];
  }
  return new Unpacked(out.slice(0, n0), rcs, ip, ss, sp, relocs);
}
