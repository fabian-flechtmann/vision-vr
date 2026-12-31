// The desk the start happens at in a headset (the user's, 2026-12-31): dark all round, a desk dimly lit, on it an old
// CRT, a keyboard, a mouse and two speakers -- only the screen bright: on it the night sea and the start's menu, then the
// intro, as the screen shows them (vr/main.js renders them from a camera of their own into `target`). Modern models in
// the old look, nothing of the game's. All on DESK_LAYER: the headset sees only it while the desk is up (vr/main.js
// renderDesk); the screen's camera never.
import * as THREE from 'three';

export const DESK_LAYER = 7;
const SCREEN = { w: 0.36, h: 0.27, bulge: 0.012 };   // (4:3, a 19-inch tube's picture; its glass bulging out)
const SCALE = 2.025;   // (all of it bigger than life -- the user's, 2026-12-31: the screen easier to read, the desk more there)

/** Where a point of the screen (its uv) shows the picture from: the tube's curve, as the screen's shader bends it. */
export function warp(u, v, k = 0.08) {
  const x = u * 2 - 1, y = v * 2 - 1, r2 = x * x + y * y, f = 1 + k * r2;
  return [(x * f + 1) / 2, (y * f + 1) / 2];
}

function plastic(color, rough = 0.7) { return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }); }
function box(w, h, d, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); return m; }

/** An old German 102-key board (QWERTZ, the user's, 2026-12-31): each key as `[x, y, w, h, label]` in keys (19 mm) from
 *  the board's top left -- the F row, the main block with its ISO Enter (two pieces: its foot under the '#' row's end),
 *  the block above the arrows, the arrows, the number block. */
function keyLayout() {
  const out = [], key = (x, y, w, label = '', h = 1) => out.push([x, y, w, h, label]);
  const row = (y, x, keys) => { for (const k of keys) { const [l, w = 1] = Array.isArray(k) ? k : [k]; if (l !== null) key(x, y, w, l); x += w; } };
  key(0, 0, 1, 'Esc'); for (let i = 0; i < 12; i++) key(2 + i + Math.floor(i / 4) * 0.5, 0, 1, 'F' + (i + 1));
  const Y = 1.5;
  row(Y, 0, ['^', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'ß', '´', ['←', 2]]);
  row(Y + 1, 0, [['Tab', 1.5], 'Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P', 'Ü', '+']);
  row(Y + 2, 0, [['Caps', 1.75], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ö', 'Ä', '#']);
  key(13.5, Y + 1, 1.5, '↵'); key(13.75, Y + 1.6, 1.25, '', 1.4);   // (its foot reaching up under its top: one L)
  row(Y + 3, 0, [['⇧', 1.25], '<', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-', ['⇧', 2.75]]);
  row(Y + 4, 0, [['Strg', 1.5], [null, 1], ['Alt', 1.5], ['', 7], ['AltGr', 1.5], [null, 1], ['Strg', 1.5]]);
  const N = 15.5;
  row(Y, N, ['Einfg', 'Pos1', 'Bild']); row(Y + 1, N, ['Entf', 'Ende', 'Bild']);
  key(N + 1, Y + 3, 1, '↑'); row(Y + 4, N, ['←', '↓', '→']);
  const P = 19;
  row(Y, P, ['Num', '/', '*', '-']); row(Y + 1, P, ['7', '8', '9']); row(Y + 2, P, ['4', '5', '6']); row(Y + 3, P, ['1', '2', '3']);
  key(P + 3, Y + 1, 1, '+', 2); key(P, Y + 4, 2, '0'); key(P + 2, Y + 4, 1, ','); key(P + 3, Y + 3, 1, '↵', 2);
  return out;
}
const KEY = { u: 0.019, cols: 23, rows: 6.5, tall: 0.016, gap: 0.0016, taper: 0.0022 };   // (tall: a cap's height over the plate -- the old boards' long travel)
const KB = { w: KEY.u * KEY.cols + 0.03, d: KEY.u * KEY.rows + 0.03, h: 0.022 };   // (the case: the keys and a rim)

/** The keys as one mesh: each a cap narrowing to its top (a dished old key's outline), its top showing its legend from
 *  a canvas laid out as the board is; sides a darker beige, from a patch of the same canvas. */
function keyCaps() {
  const L = keyLayout(), c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * KEY.rows / KEY.cols) + 64;
  const g = c.getContext('2d'), px = c.width / KEY.cols;
  g.fillStyle = '#d9d1b9'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#9c947f'; g.fillRect(0, c.height - 48, 48, 48);   // (the sides' patch)
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b271f';
  for (const [x, y, w, h, l] of L) if (l) {
    g.font = `bold ${Math.round(px * (l.length > 1 ? 0.26 : 0.42))}px sans-serif`;
    g.fillText(l, (x + w / 2) * px, (y + Math.min(h, 1) / 2) * px);
  }
  const pos = [], nor = [], uv = [], side = [24 / c.width, 24 / c.height];
  for (const [x, y, w, h] of L) {
    const W = w * KEY.u - KEY.gap, D = h * KEY.u - KEY.gap, geo = new THREE.BoxGeometry(W, KEY.tall, D).toNonIndexed();
    const P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { P.setX(i, P.getX(i) - Math.sign(P.getX(i)) * KEY.taper); P.setZ(i, P.getZ(i) - Math.sign(P.getZ(i)) * KEY.taper); }
    geo.computeVertexNormals();
    // (BoxGeometry's faces in order +x -x +y -y +z -z, six vertices each unindexed: +y the top, 12..17)
    for (let i = 0; i < P.count; i++) {
      if (i >= 12 && i < 18) U.setXY(i, (x + (U.getX(i) * (w - 0.1) + 0.05)) / KEY.cols * (KEY.cols * px / c.width), 1 - (y + (1 - U.getY(i)) * (h - 0.1) + 0.05) * px / c.height);
      else U.setXY(i, side[0], side[1]);
    }
    const cx = (x + w / 2) * KEY.u - (KEY.cols * KEY.u) / 2, cz = (y + h / 2) * KEY.u - (KEY.rows * KEY.u) / 2;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i) + cx, P.getY(i) + KEY.tall / 2, P.getZ(i) + cz); uv.push(U.getX(i), U.getY(i)); }
    nor.push(...geo.attributes.normal.array);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 }));
}

/** The screen's glass: the picture bent as a tube's, its lines, darker at the corners, a glow -- unlit, the room's light. */
function screenMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, time: { value: 0 }, power: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float time; uniform float power; varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0; float r2 = dot(p, p); p *= 1.0 + 0.08 * r2; vec2 uv = p * 0.5 + 0.5;
        // (switched on: a bright line opening to the picture -- power 0..1)
        float open = smoothstep(0.0, 0.35, power), lineH = mix(0.004, 1.0, smoothstep(0.25, 1.0, power));
        if (abs(p.y) > lineH || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.012, 0.014, 0.016, 1.0); return; }
        vec3 c = texture2D(map, uv).rgb;
        c *= 0.82 + 0.18 * sin(uv.y * 480.0 * 3.14159);          // (its lines)
        c *= 1.0 - 0.45 * pow(r2 * 0.5, 1.5);                     // (darker towards the corners)
        c += vec3(0.02, 0.025, 0.03);                             // (the glass never black)
        c = mix(vec3(1.0), c, smoothstep(0.25, 0.6, power)) * open; // (the line white while it opens)
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** The desk: `group` (in the rig, placed by `place`), `screen` (the glass: a ray on it, `uvOf`), `target` (the picture's
 *  render target), `tick(dt)` (switching on, the glow's light), `power` (0..1). */
export function makeDesk() {
  const target = new THREE.WebGLRenderTarget(800, 600, { samples: 4 });
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const group = new THREE.Group(); group.name = 'desk'; group.visible = false;
  const all = new THREE.Group(); all.scale.setScalar(SCALE); group.add(all);   // (what follows in it, at life size)
  const beige = plastic(0xb8b09a), dark = plastic(0x2a2a2c, 0.8), wood = plastic(0x3b2a1e, 0.55);

  // (the desk: its top at the group's origin, the user before its front edge)
  const D = { w: 1.3, d: 0.7, t: 0.03, legH: 0.74 };
  const top = box(D.w, D.t, D.d, wood); top.position.set(0, -D.t / 2, -D.d / 2); all.add(top);
  for (const sx of [-1, 1]) for (const sz of [0.06, D.d - 0.06]) { const leg = box(0.05, D.legH, 0.05, dark); leg.position.set(sx * (D.w / 2 - 0.06), -D.t - D.legH / 2, -sz); all.add(leg); }

  // (the monitor: a beige tube's case, its back narrowing; the glass in its front, bulging; a foot)
  const mon = new THREE.Group(); mon.position.set(0, 0, -0.42); all.add(mon);
  const foot = box(0.26, 0.03, 0.24, beige); foot.position.set(0, 0.015, 0); mon.add(foot);
  const neck = box(0.12, 0.05, 0.12, beige); neck.position.set(0, 0.055, 0); mon.add(neck);
  const C = { w: 0.46, h: 0.40, front: 0.10, y: 0.08 + 0.20 };
  const front = box(C.w, C.h, C.front, beige); front.position.set(0, C.y, 0.1); mon.add(front);
  // (the tube's back: a box narrowing to its rear, under the front's outline all round)
  const backGeo = new THREE.BoxGeometry(C.w - 0.04, C.h - 0.04, 0.28), bp = backGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) if (bp.getZ(i) < 0) { bp.setX(i, bp.getX(i) * 0.62); bp.setY(i, (bp.getY(i) + (C.h - 0.04) / 2) * 0.66 - (C.h - 0.04) / 2); }
  backGeo.computeVertexNormals();
  const back = new THREE.Mesh(backGeo, beige); back.position.set(0, C.y, 0.1 - C.front / 2 - 0.14); mon.add(back);
  const bezel = box(SCREEN.w + 0.03, SCREEN.h + 0.03, 0.01, dark); bezel.position.set(0, C.y + 0.01, 0.1 + C.front / 2 + 0.002); mon.add(bezel);
  const glassGeo = new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 24, 18), pos = glassGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / (SCREEN.w / 2), y = pos.getY(i) / (SCREEN.h / 2); pos.setZ(i, SCREEN.bulge * (1 - 0.5 * (x * x + y * y))); }
  glassGeo.computeVertexNormals();
  const screen = new THREE.Mesh(glassGeo, screenMaterial(target.texture)); screen.name = 'crt';
  screen.position.set(0, C.y + 0.01, 0.1 + C.front / 2 + 0.008); mon.add(screen);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.004, 12), new THREE.MeshBasicMaterial({ color: 0x40ff60 })); led.position.set(C.w / 2 - 0.04, C.y - C.h / 2 + 0.025, 0.1 + C.front / 2 + 0.001); mon.add(led);

  // (the keyboard before it, a little slanted; the mouse at its right on a pad)
  const kb = new THREE.Group(); kb.position.set(-0.03, 0, -0.17); kb.rotation.x = 0.07; all.add(kb);
  const kcase = box(KB.w, KB.h, KB.d, beige); kcase.position.y = KB.h / 2; kb.add(kcase);
  const caps = keyCaps(); caps.position.y = KB.h - 0.006; kb.add(caps);   // (sunk a little into the case's top)
  const pad = box(0.2, 0.004, 0.17, plastic(0x1c2433, 0.9)); pad.position.set(0.36, 0.002, -0.17); all.add(pad);
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), beige); mouse.scale.set(1, 0.55, 1.6); mouse.position.set(0.36, 0.016, -0.17); all.add(mouse);

  // (two speakers either side of the monitor: dark boxes, a round grille)
  for (const sx of [-1, 1]) {
    const sp = new THREE.Group(); sp.position.set(sx * 0.42, 0, -0.42); sp.rotation.y = -sx * 0.25; all.add(sp);
    const b = box(0.12, 0.2, 0.13, beige); b.position.y = 0.1; sp.add(b);
    const grille = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), plastic(0x3a3a3a, 0.95)); grille.position.set(0, 0.12, 0.066); sp.add(grille);
    const tweet = new THREE.Mesh(new THREE.CircleGeometry(0.014, 16), plastic(0x2a2a2a, 0.9)); tweet.position.set(0, 0.045, 0.066); sp.add(tweet);
  }

  // (the light: next to none in the room; the screen's own glow on the desk, bluish like the night sea on it; a faint lamp
  // from above, far off, so the desk's edges show)
  const glow = new THREE.PointLight(0x7fa0ff, 0, 2.2 * SCALE, 1.6); glow.position.set(0, C.y + 0.02, 0.1 + C.front / 2 + 0.25); mon.add(glow);
  const lamp = new THREE.SpotLight(0xffe2b0, 0.9, 4, 0.7, 0.9, 1.5); lamp.position.set(-0.6, 1.6, 0.4); lamp.target.position.set(0, 0, -0.3); all.add(lamp, lamp.target);
  all.add(new THREE.AmbientLight(0xffffff, 0.035));
  group.traverse((o) => o.layers.set(DESK_LAYER));

  const st = { power: 0, on: false };
  return {
    group, screen, target,
    get power() { return st.power; },
    /** Switched on (the line opening) or off at once. */
    set on(v) { st.on = Boolean(v); if (!v) st.power = 0; },
    /** Placed in the rig: its front edge `ahead` m before the head along `f` (level), its top `below` m under the eye. */
    place(head, f, { ahead = 0.42, below = 0.8 } = {}) {   // (below: the screen's middle ~12 degrees under the eye, its top just over it -- the user's, 2026-12-31: 10 cm up)
      group.position.copy(head).addScaledVector(f, ahead); group.position.y = head.y - below;
      group.rotation.set(0, Math.atan2(-f.x, -f.z), 0);
    },
    /** The screen's point a ray hits, as the picture's uv (the tube's curve undone: warp); null off it. */
    uvOf(ray) { const had = ray.layers.mask; ray.layers.enable(DESK_LAYER); const hit = ray.intersectObject(screen)[0]; ray.layers.mask = had; if (!hit?.uv) return null;   // (the glass on its layer: a ray sees only its own)
      const [u, v] = warp(hit.uv.x, hit.uv.y); return u < 0 || u > 1 || v < 0 || v > 1 ? null : { u, v }; },
    tick(dt) {
      if (st.on) st.power = Math.min(1, st.power + dt / 0.9);
      screen.material.uniforms.power.value = st.power;
      glow.intensity = 0.55 * st.power;
    },
  };
}
