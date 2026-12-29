// PNGs: a picture ({ width, height, channels: 3 | 4, data }) written as one (8 bits, RGB or RGBA, no filter -- the
// pixels the same as PIL's, not its bytes), and read back (the checks: tools/unpackcheck.mjs, PIL's PNGs too).
// Deflating is the caller's (the browser's CompressionStream, node's zlib): `deflate(bytes) -> Promise<bytes>`.

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b, c = 0xffffffff) => { for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return c; };
const SIG = [137, 80, 78, 71, 13, 10, 26, 10];

/** zlib deflate with the browser's own (CompressionStream 'deflate' is zlib-wrapped, as PNG wants). */
export async function deflateStream(bytes) {
  const cs = new CompressionStream('deflate');
  const out = new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer();
  return new Uint8Array(await out);
}

export async function encodePNG(img, deflate = deflateStream) {
  const { width: w, height: h, channels: ch, data } = img, row = w * ch;
  const raw = new Uint8Array((row + 1) * h);
  for (let y = 0; y < h; y++) raw.set(data.subarray(y * row, (y + 1) * row), y * (row + 1) + 1);   // (filter 0)
  const idat = await deflate(raw);
  const chunk = (type, body) => {
    const b = new Uint8Array(12 + body.length), v = new DataView(b.buffer);
    v.setUint32(0, body.length); for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i);
    b.set(body, 8); v.setUint32(8 + body.length, (crc32(b.subarray(4, 8 + body.length)) ^ 0xffffffff) >>> 0); return b;
  };
  const ihdr = new Uint8Array(13), hv = new DataView(ihdr.buffer);
  hv.setUint32(0, w); hv.setUint32(4, h); ihdr[8] = 8; ihdr[9] = ch === 4 ? 6 : 2;
  const parts = [new Uint8Array(SIG), chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** A PNG's pixels, as RGBA: 8-bit greyscale, RGB, palette (with tRNS), grey+alpha, RGBA; not interlaced.
 *  `inflate(bytes) -> bytes`, synchronous (node's zlib.inflateSync). */
export function decodePNG(bytes, inflate) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = 8, w = 0, h = 0, depth = 8, type = 0, pal = null, trns = null; const idat = [];
  while (p < bytes.length) {
    const len = v.getUint32(p), type4 = String.fromCharCode(...bytes.subarray(p + 4, p + 8)), body = bytes.subarray(p + 8, p + 8 + len);
    if (type4 === 'IHDR') { w = v.getUint32(p + 8); h = v.getUint32(p + 12); depth = body[8]; type = body[9]; if (body[12]) throw new Error('interlaced PNG'); }
    else if (type4 === 'PLTE') pal = body;
    else if (type4 === 'tRNS') trns = body;
    else if (type4 === 'IDAT') idat.push(body);
    else if (type4 === 'IEND') break;
    p += 12 + len;
  }
  const z = new Uint8Array(idat.reduce((n, b) => n + b.length, 0)); let at = 0; for (const b of idat) { z.set(b, at); at += b.length; }
  const raw = inflate(z);
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], bpp = Math.max(1, (ch * depth) >> 3), row = (w * ch * depth + 7) >> 3;
  const px = new Uint8Array(row * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)], src = raw.subarray(y * (row + 1) + 1, (y + 1) * (row + 1)), o = y * row;
    for (let x = 0; x < row; x++) {
      const a = x >= bpp ? px[o + x - bpp] : 0, b = y ? px[o - row + x] : 0, c = x >= bpp && y ? px[o - row + x - bpp] : 0;
      let pr = 0;
      if (f === 1) pr = a; else if (f === 2) pr = b; else if (f === 3) pr = (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[o + x] = (src[x] + pr) & 0xff;
    }
  }
  const out = new Uint8Array(w * h * 4);
  const sample = (y, i) => { if (depth === 8) return px[y * row + i]; const bit = i * depth; return (px[y * row + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4;
    if (type === 3) { const i = sample(y, x); out[o] = pal[i * 3]; out[o + 1] = pal[i * 3 + 1]; out[o + 2] = pal[i * 3 + 2]; out[o + 3] = trns && i < trns.length ? trns[i] : 255; }
    else if (type === 0) { const g = sample(y, x) * (255 / ((1 << depth) - 1)); out[o] = out[o + 1] = out[o + 2] = g; out[o + 3] = 255; }
    else if (type === 4) { out[o] = out[o + 1] = out[o + 2] = px[y * row + x * 2]; out[o + 3] = px[y * row + x * 2 + 1]; }
    else { const i = y * row + x * ch; out[o] = px[i]; out[o + 1] = px[i + 1]; out[o + 2] = px[i + 2]; out[o + 3] = ch === 4 ? px[i + 3] : 255; }
  }
  return { width: w, height: h, channels: 4, data: out };
}

/** A picture as RGBA (one of 3 channels given its alpha). */
export function rgba(img) {
  if (img.channels === 4) return img;
  const n = img.width * img.height, out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { out[i * 4] = img.data[i * 3]; out[i * 4 + 1] = img.data[i * 3 + 1]; out[i * 4 + 2] = img.data[i * 3 + 2]; out[i * 4 + 3] = 255; }
  return { width: img.width, height: img.height, channels: 4, data: out };
}
