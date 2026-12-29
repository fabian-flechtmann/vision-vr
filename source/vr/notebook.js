// The Notizbuch in VR: the original's notebook (shared/notebook.js -- its text, keys and drawing) as a panel before
// you, put where you looked as it opened and left there (not moving with your head -- the user's): 'N' opens it where the game takes keys, ESC closes it, its text then the
// game's (kept with the save: vr/main.js). The keyboard types into it (a virtual one later, if the headset needs it).

import * as THREE from 'three';
import { Notebook, NOTEBOOK, greyBox, drawNotebook } from '../shared/notebook.js';
import { widthOf, drawText } from '../shared/gamefont.js';
import { loadImage } from '../shared/images.js';
import { canvasTexture } from './textures.js';

const BOX = { w: 200, h: 136 };          // grafix\loadsave.blk
const VIEW = { S: 4, wide: 1.9, at: 2.4, y: -0.1 };   // canvas pixels a game pixel; m wide, m before you, m under the eye
// (as high as the game's pixels want: each 1.2 times as high as wide, as on the original's screen)
const HIGH = VIEW.wide * BOX.h * 1.2 / BOX.w;

export class NotebookView {
  /** `font` scenes.json's; `assets` the page's path to assets/ ('../assets/'). */
  constructor(font, assets) {
    this.font = font;
    this.canvas = document.createElement('canvas');
    this.canvas.width = BOX.w * VIEW.S; this.canvas.height = BOX.h * VIEW.S;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(VIEW.wide, HIGH),
      new THREE.MeshBasicMaterial({ map: canvasTexture(this.canvas, { mag: 'nearest' }), depthTest: false, fog: false }));
    this.mesh.visible = false; this.mesh.frustumCulled = false;
    this.nb = null;
    this.art = {};
    const sheet = (n) => (font?.sheets?.[n] ? loadImage(`${assets}game/${font.sheets[n]}`).catch(() => null) : null);
    this.ready = Promise.all([
      loadImage(`${assets}png/ROCKDATA/grafix/loadsave_blk.png`).then((im) => {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height); greyBox(d.data); g.putImageData(d, 0, 0);
        return c;
      }).catch(() => null),
      sheet('white'), sheet('1gelb'),
    ]).then(([box, title, text]) => { this.art = { box, title, text }; if (this.nb) this.draw(); });
  }

  get open() { return this.mesh.visible; }

  /** Opened on `lines` (the game's), the cursor at the top as the original's -- VIEW.at before `camera` the way it
   *  faces, level (its turn only, not its tilt), VIEW.y under the eye, facing you; there till it is closed. */
  show(lines, camera) {
    this.nb = new Notebook(lines, (s) => widthOf(this.font, s, this.font?.widths1));
    if (camera) {
      camera.updateMatrixWorld(true);
      const eye = camera.getWorldPosition(new THREE.Vector3()), dir = camera.getWorldDirection(new THREE.Vector3());
      dir.y = 0; if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1); dir.normalize();
      this.mesh.position.copy(eye).addScaledVector(dir, VIEW.at); this.mesh.position.y += VIEW.y;
      this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.negate());
    }
    this.mesh.visible = true;
    this.draw();
  }

  /** Closed: the text as it is now (saved, as the original wrote its file on ESC). */
  hide() {
    this.mesh.visible = false;
    return this.nb ? this.nb.lines.slice() : null;
  }

  /** A key while open: 'close' for ESC, true if taken (redrawn). */
  key(e) {
    if (!this.open || !this.nb) return false;
    const r = this.nb.key(e);
    if (r === true) this.draw();
    return r;
  }

  draw() {
    const g = this.canvas.getContext('2d');
    g.setTransform(VIEW.S, 0, 0, VIEW.S, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = '#a2a2a2'; g.fillRect(0, 0, BOX.w, BOX.h);
    if (this.nb) drawNotebook(g, this.nb, this.font, this.art, drawText);
    this.mesh.material.map.needsUpdate = true;
  }
}

export { NOTEBOOK };
