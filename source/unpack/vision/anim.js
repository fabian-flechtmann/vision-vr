// `.ani` animations -- a fixed-size sprite played as a sequence of frames (eye blinks, mouths, flickering scenery).
// Ported from tools/vision/anim.py, which documents the 11-byte header (how ROCK.EXE plays it, unit 0BB7). Then
// frames to EOF: u16 length (all the frame's bytes), an RLE stream (0xff + u8 count, u8 value), 0xff 0x00.
// Frame 0 is the complete picture, later ones deltas where 0 leaves a pixel: `composite` applies them, as ROCK.EXE
// does once when it loads one (0BB7:0953).

export const TRANSPARENT = 0;
const u16 = (d, p) => d[p] | (d[p + 1] << 8);

/** Each raw frame: [w, h, pixels]; later frames are deltas. Throws if the stream is not the documented layout. */
export function* frames(data) {
  if (data.length < 13) throw new Error('too short for an .ani header');
  const w = data[7], h = data[8], n = w * h;
  if (!(w > 0 && w <= 320 && h > 0 && h <= 320)) throw new Error(`implausible dimensions ${w}x${h}`);
  if (data[0] >= 0x41 && data[0] <= 0x5a) {   // (stored decoded -- kapelle1.ani: raw w*h frames in play order, yielded last first as the decoded ones come out; anim.py)
    const k = data[9] + 1;
    if (data.length !== 11 + k * n) throw new Error(`raw frames: ${data.length} bytes, expected ${11 + k * n}`);
    for (let f = k - 1; f >= 0; f--) yield [w, h, data.slice(11 + f * n, 11 + (f + 1) * n)];
    return;
  }
  let p = 11;
  while (p + 2 <= data.length) {
    const length = u16(data, p);
    if (length < 4 || p + length > data.length) throw new Error(`bad frame length ${length} at ${p}`);
    if (data[p + length - 2] !== 0xff || data[p + length - 1] !== 0x00) throw new Error(`missing frame terminator at ${p + length - 2}`);
    const body = data.subarray(p + 2, p + length - 2), out = new Uint8Array(n);
    let q = 0, o = 0;
    while (q < body.length) {
      const c = body[q++];
      if (c === 0xff) {
        if (q + 1 > body.length) throw new Error('truncated run');
        const k = body[q];
        if (o + k <= n) out.fill(body[q + 1], o, o + k);
        o += k;
        q += 2;
      } else {
        if (o < n) out[o] = c;
        o++;
      }
    }
    if (o !== n) throw new Error(`frame has ${o} pixels, expected ${n}`);
    yield [w, h, out];
    p += length;
  }
}

/** Each frame: [w, h, pixels] with the deltas already applied. */
export function* composite(data) {
  let base = null;
  for (const [w, h, px] of frames(data)) {
    if (base === null) base = px.slice();
    else for (let i = 0; i < px.length; i++) if (px[i] !== TRANSPARENT) base[i] = px[i];
    yield [w, h, base.slice()];
  }
}

const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(' ');

/** The raw 11-byte header, so callers can keep the position fields. */
export function header(data) {
  return {
    width: data[7],
    height: data[8],
    y: data[6],
    x: u16(data, 4),
    mode: String.fromCharCode(data[0]).toUpperCase(),
    end: String.fromCharCode(data[1]),
    wait: String.fromCharCode(data[2]),
    seconds: data[3],
    frames: data[9] + 1,
    ticks: data[10] ? Math.floor(70 / data[10]) : 70,
    raw: hex(data.subarray(0, 11)),
  };
}

/** One frame as an RGBA picture; index 0 is clear. */
export function toImage(w, h, pixels, pal) {
  const n = w * h, out = new Uint8Array(n * 4);
  for (let i = 0, o = 0; i < n; i++, o += 4) {
    const c = pixels[i];
    if (c === TRANSPARENT) continue;
    out[o] = pal[c * 3]; out[o + 1] = pal[c * 3 + 1]; out[o + 2] = pal[c * 3 + 2]; out[o + 3] = 255;
  }
  return { width: w, height: h, channels: 4, data: out };
}
