// The Blender look's post-processing on the desktop (vr/main.js kitPost): what is left of the photo look of before
// (removed, the user's). In VR none: the frame rendered straight.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/** The desktop's post-processing: bloom (over its threshold only, `knee`; a marked surface's own halo, `marked`),
 *  SMAA, the output's colour space. */
export class PhotoPost {
  constructor(renderer, scene, camera, { bloom = 0.6, radius = 0.5, threshold = 1.0, knee = false, marked = false } = {}) {
    const size = renderer.getSize(new THREE.Vector2());
    // (multisampled, 4x: thin glowing strips far off flickered as they moved
    // across pixels without it)
    const target = new THREE.WebGLRenderTarget(size.x * renderer.getPixelRatio(), size.y * renderer.getPixelRatio(),
      { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(renderer, target);
    this.composer.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(size, bloom, radius, threshold);
    if (knee) {
      // Only what is over the threshold glows (as Blender's bloom): not the
      // whole of a bright pixel, which floods the view from an 8x neon tube.
      const f = this.bloom.materialHighPassFilter;
      f.fragmentShader = f.fragmentShader.replace('gl_FragColor = mix( outputColor, texel, alpha );',
        'gl_FragColor = vec4( texel.rgb * max( v - luminosityThreshold, 0.0 ) / max( v, 1e-4 ), 1.0 );');
      // (marked: a surface whose alpha is over 1 -- vr/baked.js, the yellow
      // strip in its sector's colour -- has a halo of its own colour, as strong
      // whatever the colour (its strongest channel `markedHalo`), the rest as
      // before, by its luminance)
      if (marked) {
        f.uniforms.markedHalo = { value: 0.5 };
        f.fragmentShader = 'uniform float markedHalo;\n' + f.fragmentShader.replace(
          'gl_FragColor = vec4( texel.rgb * max( v - luminosityThreshold, 0.0 ) / max( v, 1e-4 ), 1.0 );',
          `gl_FragColor = vec4( texel.rgb * max( v - luminosityThreshold, 0.0 ) / max( v, 1e-4 ), 1.0 );
      if ( texel.a > 1.5 ) gl_FragColor.rgb = max( gl_FragColor.rgb, texel.rgb * ( markedHalo / max( max( texel.r, texel.g ), max( texel.b, 1e-4 ) ) ) );`);
      }
      f.needsUpdate = true;
    }
    this.composer.addPass(this.bloom);
    this.composer.addPass(new SMAAPass(size.x, size.y));
    this.composer.addPass(new OutputPass());
    // (a script's fade as ROCK.EXE's -- vr/main.js veilTo: after the output's colour space, in the palette's terms, the
    // values clamped: every channel less `fadeSub`, at most `fadeCap`)
    this.fade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, fadeSub: { value: 0 }, fadeCap: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; uniform float fadeSub; uniform float fadeCap; varying vec2 vUv;\n'
        + 'void main() { vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(min(max(clamp(c.rgb, 0.0, 1.0) - fadeSub, 0.0), fadeCap), c.a); }',
    });
    this.composer.addPass(this.fade);
  }
  setSize(w, h) { this.composer.setSize(w, h); }
  render() { this.composer.render(); }
}
