// The corridors' decorations: the objects of corri01.dsc's records (a wall
// cell's second-layer value is its record + 1), their cels as textures (made
// 3D by vr/fixtures.js). A record names its object's three views; the front one (`.M`, the
// object as you stand before it) is indexed pixels painted over the
// corridor's end view, and the record says where it sits in the 320 x 112
// view (drawn at 160 - x, y). So the backdrop is, pixel by pixel, the colour
// most of a bank's pictures share there -- and a picture's pixel matching it
// is background, cut away here, leaving the object.
//
// How each becomes 3D, by what the cels show -- the records' names do not
// describe them, and the two banks differ under the same name: gmod02 (the
// lower floors) has `_SEULE` as a grey pole, `_FEUER` a red lamp on a stand,
// `_BLUM3` an info terminal; gmod01 (E10..E42) has statues (`TUSSI`,
// `_ISCHE`, `_OSKAR`), vases, a poster (`_FEUER`) and framed pictures:
//   alcove  a niche in the wall (as a door's), the object inside as two
//           crossed cards -- the plants, the vase, the ashtray;
//   stand   crossed cards by the wall -- the lamp, the terminal, a bracket;
//   pole    a grey cylinder from floor to ceiling;
//   wall    a card on the wall -- a light panel, a terminal, a picture;
//   window  a niche whose back is the picture -- the aquarium;
//   box     a box with the picture in front -- the snack machine;
//   niche   an empty niche.
// Left out for now in gmod02: _AMPH1 (the plantation's wall, a picture of its
// own in the original) and _ISCHE (a striped panel seen only from the side).

import * as THREE from 'three';
import { canvasTexture } from './textures.js';

const PLANTS = { _BLUM1: 'alcove', _BLUM5: 'alcove', _BLUM7: 'alcove', _BLUM8: 'alcove', _BLUM9: 'alcove', _BLUME2: 'alcove' };
export const KINDS = {
  gmod02: {
    ...PLANTS, _AMPH2: 'alcove', _ASCHE: 'alcove',
    _FEUER: 'stand', _BLUM3: 'stand', _TEIL1: 'stand',
    _SEULE: 'pole',
    _BLUM6: 'wall', _OSKAR: 'wall',
    _AQUA: 'window',
    SNACK: 'box',
    TUSSI: 'niche',
  },
  gmod01: {
    ...PLANTS, _BLUM6: 'alcove', _AMPH1: 'alcove', _AMPH2: 'alcove',
    // The statues: _OSKAR on its pedestal over the common backdrop, cut out;
    // TUSSI and _ISCHE over a backdrop only they share, so painted as their niche's back.
    _OSKAR: 'alcove', TUSSI: 'window', _ISCHE: 'window',
    _FEUER: 'wall', _AQUA: 'wall', _ASCHE: 'wall', _SEULE: 'wall', _BLUM3: 'wall',   // the poster, pictures, a panel
    _TEIL1: 'stand',
    SNACK: 'box',
  },
};
const VIEW_H = 112;

/**
 * Cels as textures: `corridor` is scenes.json's corridor block, `set` the
 * object bank (gmod01 on E10..E42, gmod02 elsewhere), `palette` the floor's
 * 256 RGB triples (8-bit).
 */
// (what of a bank does not depend on the palette -- its cels' pixels decoded, its backdrop, its end walls -- worked out
// once per bank, not for each of the 18 palettes again: a second of the page's load, the user's)
const BANK_SHARED = new Map();   // set -> { raw: Map key -> Uint8Array, backdrop, endWall, endDoor }
export class CelTextures {
  constructor(corridor, set, palette) {
    this.corr = corridor;
    this.set = set;
    this.pal = palette;
    this.cache = new Map();
    const shared = BANK_SHARED.get(set) ?? BANK_SHARED.set(set, { raw: new Map() }).get(set);
    this.raw = shared.raw;
    shared.backdrop ??= this.findBackdrop();
    shared.endWall ??= this.composeEnd(['wand:FRONTAL5', 'wand:WAND5', 'wand:ECKE5']);
    // A door's cell's object (the ashtrays by the lift's doors) is painted
    // over the end wall's door.
    shared.endDoor ??= this.composeEnd(['wand:FRONTAL5', 'wand:WAND5', 'wand:ECKE5', 'wand:FTUER5']);
    this.backdrop = shared.backdrop; this.endWall = shared.endWall; this.endDoor = shared.endDoor;
  }
  /** A cel's pixels, decoded once (base64 in scenes.json). */
  rawOf(key, e) { return this.raw.get(key) ?? this.raw.set(key, Uint8Array.from(atob(e.p), (ch) => ch.charCodeAt(0))).get(key); }

  /** What a `.M` is painted over: the engine draws it at depth 5, over the
   *  end wall right in front of you (05FD:262C after FRONTAL, WAND and ECKE
   *  at depth 5, the right half at x 160 and the left mirrored at 159). */
  composeEnd(keys) {
    const buf = new Int16Array(320 * VIEW_H).fill(-1);
    for (const key of keys) {
      const e = this.corr.indexed[key];
      if (!e) continue;
      const px = this.rawOf(key, e);
      for (let y = 0; y < e.h; y++) for (let x = 0; x < e.w; x++) {
        const v = px[y * e.w + x];
        const Y = e.y + y;
        if ((!v && !e.opaque) || Y < 0 || Y >= VIEW_H) continue;
        for (const X of [160 + e.x + x, 159 - e.x - x]) if (X >= 0 && X < 320) buf[Y * 320 + X] = v;
      }
    }
    return buf;
  }

  /** Whether a `.M` pixel at view (X, Y) is the background it was painted on. */
  isBack(v, X, Y) {
    if (X < 0 || X >= 320 || Y < 0 || Y >= VIEW_H) return false;
    const i = Y * 320 + X;
    return v === this.endWall[i] || v === this.endDoor[i] || v === this.backdrop[i];
  }

  /** A front view's raw pixels and its place in the view: { e, raw, w, h, sx, sy } or null.
   *  `record`: the one the grid names (two can share a name -- the two
   *  `_FEUER`s stand at different places); else the first of that name. */
  cel(name, record = null) {
    const e = this.corr.indexed[`${this.set}:${name}.M`];
    if (!e) return null;
    const rec = record || this.corr.records.find((r) => r.name === name);
    return { e, raw: this.rawOf(`${this.set}:${name}.M`, e), w: e.w, h: e.h,
      sx: 160 - (rec?.x ?? e.w >> 1), sy: rec?.y ?? 0 };
  }

  /** The backdrop: per view pixel, the colour most of the bank's front views have there (-1: no majority). */
  findBackdrop() {
    const W = 320; const H = VIEW_H;
    const votes = new Array(W * H);
    const names = Object.keys(this.corr.indexed).filter((k) => k.startsWith(`${this.set}:`) && k.endsWith('.M'))
      .map((k) => k.slice(this.set.length + 1, -2));
    for (const name of names) {
      const c = this.cel(name);
      for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
        const X = c.sx + x; const Y = c.sy + y;
        if (X < 0 || X >= W || Y < 0 || Y >= H) continue;
        const v = c.raw[y * c.w + x];
        const m = (votes[Y * W + X] ||= new Map());
        m.set(v, (m.get(v) || 0) + 1);
      }
    }
    const out = new Int16Array(W * H).fill(-1);
    for (let i = 0; i < W * H; i++) {
      const m = votes[i];
      if (!m) continue;
      let best = -1; let n = 0;
      for (const [v, k] of m) if (k > n) { best = v; n = k; }
      if (n >= 3) out[i] = best;
    }
    return out;
  }

  /**
   * The `.M` cel of an object, as a texture: `cut` removes the backdrop and
   * crops to what is left. Returns { tex, w, h, top, left } in pixels (`top`,
   * `left`: rows and columns cut away above and left), or null.
   */
  front(name, cut = true) {
    const key = `${name}|${cut}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const c = this.cel(name);
    let out = null;
    if (c) {
      const { e, raw, w, h } = c;
      const keep = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const X = c.sx + x; const Y = c.sy + y;
        const back = cut && X >= 0 && X < 320 && Y >= 0 && Y < VIEW_H ? this.backdrop[Y * 320 + X] : -1;
        keep[i] = (e.opaque || raw[i]) && raw[i] !== back ? 1 : 0;
      }
      let x0 = w; let y0 = h; let x1 = -1; let y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!keep[y * w + x]) continue;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 >= 0) {
        const cw = x1 - x0 + 1; const ch = y1 - y0 + 1;
        const c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        const g = c.getContext('2d');
        const img = g.createImageData(cw, ch);
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
          const i = (y + y0) * w + (x + x0); const o = (y * cw + x) * 4;
          if (!keep[i]) continue;
          const p = raw[i] * 3;
          img.data[o] = this.pal[p]; img.data[o + 1] = this.pal[p + 1]; img.data[o + 2] = this.pal[p + 2]; img.data[o + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        const tex = canvasTexture(c, { mag: 'nearest', min: 'mipmap' });   // the original's pixels, crisp
        out = { tex, w: cw, h: ch, top: y0, left: x0 };
      }
    }
    this.cache.set(key, out);
    return out;
  }

  /**
   * A view of an object as indices, cropped to what is kept: `view` `M` (the
   * front, flat, `cut` taking the backdrop away) or `R` (the side, a sparse
   * cel: 0 is nothing). Returns { raw, keep, w, h, top } or null.
   */
  mask(name, view = 'M', cut = true, record = null) {
    const key = `mask|${name}|${view}|${cut}|${record ? `${record.x},${record.y}` : ''}`;
    if (this.cache.has(key)) return this.cache.get(key);
    let out = null;
    const c = view === 'M' ? this.cel(name, record) : (() => {
      const e = this.corr.indexed[`${this.set}:${name}.${view}`];
      return e && { e, raw: Uint8Array.from(atob(e.p), (ch) => ch.charCodeAt(0)), w: e.w, h: e.h, sx: e.x, sy: e.y };
    })();
    if (c) {
      const { e, raw, w, h } = c;
      const keepAll = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const X = c.sx + x; const Y = c.sy + y;
        const back = view === 'M' && cut && this.isBack(raw[i], X, Y);
        keepAll[i] = (e.opaque || raw[i]) && !back ? 1 : 0;
      }
      let x0 = w; let y0 = h; let x1 = -1; let y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!keepAll[y * w + x]) continue;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 >= 0) {
        const cw = x1 - x0 + 1; const ch = y1 - y0 + 1;
        const r = new Uint8Array(cw * ch); const k = new Uint8Array(cw * ch);
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
          r[y * cw + x] = raw[(y + y0) * w + x + x0];
          k[y * cw + x] = keepAll[(y + y0) * w + x + x0];
        }
        out = { raw: r, keep: k, w: cw, h: ch, top: y0 };
      }
    }
    this.cache.set(key, out);
    return out;
  }

  dispose() { for (const v of this.cache.values()) v?.tex?.dispose(); this.cache.clear(); }
}
