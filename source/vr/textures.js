// A canvas as a texture, the way the page's pictures want it -- one place for what every canvas texture sets.
import * as THREE from 'three';

const FILTER = { nearest: THREE.NearestFilter, linear: THREE.LinearFilter, mipmap: THREE.LinearMipmapLinearFilter };

/** `canvas` as a texture: in sRGB (`srgb` false: as three.js leaves it), `mag` / `min` 'nearest' (the game's pixels kept
 *  square), 'linear' or 'mipmap' (three.js's defaults: linear, mipmap), `mips` false for none made, `anisotropy`. */
export function canvasTexture(canvas, { srgb = true, mag = null, min = null, mips = true, anisotropy = null } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (mag) t.magFilter = FILTER[mag];
  if (min) t.minFilter = FILTER[min];
  if (!mips) t.generateMipmaps = false;
  if (anisotropy) t.anisotropy = anisotropy;
  return t;
}
